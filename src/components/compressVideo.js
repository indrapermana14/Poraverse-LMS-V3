// Kompres video di browser sebelum diunggah (catatan user 2026-12-09). Dipakai
// video singkat dan video materi chapter; bedanya ada di PROFILES.
// - Resolusi, frame rate, dan durasi tidak diubah (termasuk 4K); hanya bitrate yang diatur.
// - Video yang bitrate-nya sudah wajar dikirim apa adanya, jadi kualitasnya
//   tidak berubah sama sekali.
// - Encode memakai WebCodecs (akselerasi hardware) lewat mediabunny, sehingga
//   tidak bergantung pada server dan tidak ada request yang bisa time out.
import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, ConversionCanceledError, Input, Mp4OutputFormat, Output, Quality, StreamTarget, canEncodeVideo } from 'mediabunny';
import { VIDEO_LIMITS } from '@/data/shortVideoData';
import { LESSON_VIDEO_LIMITS } from '@/data/videoStore';

// - short: hasil wajib ≤ 50 MB. Durasinya paling lama 1 menit, jadi bitrate yang
//   mengikuti batas itu tetap tajam.
// - lesson: hasil diarahkan ke 100 MB, tetapi bitrate tidak pernah turun di bawah
//   FLOOR_BPS. Video panjang (kelas 2–5 jam) karena itu boleh lebih dari 200 MB;
//   memaksanya ke 200 MB membuat gambar pecah. Hasil ditulis ke disk, bukan memori.
export const PROFILES = {
  short: { aimBytes: VIDEO_LIMITS.bytes, capBytes: VIDEO_LIMITS.bytes, strict: true, audioBps: 128_000 },
  lesson: { aimBytes: LESSON_VIDEO_LIMITS.aimBytes, capBytes: LESSON_VIDEO_LIMITS.capBytes, strict: false, audioBps: 96_000, toDisk: true },
};

// Bitrate video per resolusi (H.264, setara rekomendasi unggah YouTube untuk 30 fps).
// Dipakai sebagai batas atas: di atas ini perbedaan kualitas praktis tidak terlihat.
const QUALITY_BPS = [
  [3840 * 2160, 35_000_000],
  [2560 * 1440, 16_000_000],
  [1920 * 1080, 8_000_000],
  [1280 * 720, 5_000_000],
  [0, 2_500_000],
];
// Bitrate terendah yang gambarnya masih tajam untuk materi belajar (slide, pembicara,
// demo). Kira-kira 10 MB per menit untuk 1080p dan 6 MB per menit untuk 720p.
const FLOOR_BPS = [
  [3840 * 2160, 6_000_000],
  [2560 * 1440, 3_000_000],
  [1920 * 1080, 1_200_000],
  [1280 * 720, 700_000],
  [0, 400_000],
];
// Cadangan 6% untuk kontainer MP4 dan bitrate variabel yang sedikit melewati target.
const MARGIN = 0.94;
// Codec yang bisa diputar di semua browser. HEVC (umum di iPhone) selalu diubah ke H.264.
const PLAYABLE = ['avc', 'vp8', 'vp9', 'av1'];

export class CompressCanceled extends Error {}

const byResolution = (table, width, height, fps) => {
  const px = width * height;
  const [, bps] = table.find(([p]) => px >= p * 0.9);
  return fps > 40 ? bps * 1.5 : bps;
};

// Bitrate video tertinggi yang masih membuat hasil ≤ `bytes` untuk durasi ini.
const budgetBps = (bytes, duration, audioBps) => (bytes * 8 * MARGIN) / Math.max(duration, 1) - audioBps;

const openInput = (file) => new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });

// Membaca durasi, resolusi, fps, codec, dan bitrate tanpa memuat seluruh berkas.
export async function inspectVideo(file) {
  const input = openInput(file);
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) throw new Error('Berkas ini tidak berisi video.');
    const audio = await input.getPrimaryAudioTrack();
    const [duration, codec, audioCodec, width, height, stats, audioStats] = await Promise.all([
      input.computeDuration(),
      video.getCodec(),
      audio ? audio.getCodec() : null,
      video.getDisplayWidth(),
      video.getDisplayHeight(),
      video.computePacketStats(150),
      audio ? audio.computePacketStats(200) : null,
    ]);
    const fps = Number.isFinite(stats.averagePacketRate) ? Math.round(stats.averagePacketRate) : 30;
    const audioBps = audioStats && Number.isFinite(audioStats.averageBitrate) ? Math.min(audioStats.averageBitrate, 320_000) : 0;
    return { duration, codec, audioCodec, width, height, fps, hasAudio: !!audio, audioBps, bps: (file.size * 8) / Math.max(duration, 0.1) };
  } finally {
    input.dispose();
  }
}

// Suara AAC sampai 160 kbps disalin apa adanya (tidak di-encode ulang). Selain itu
// suara diubah ke AAC dengan bitrate profil, karena pada video berjam-jam suara
// ikut menentukan ukuran berkas.
function audioPlan(info, profile) {
  if (!info.hasAudio) return { bps: 0, copy: false };
  const copy = info.audioCodec === 'aac' && info.audioBps > 0 && info.audioBps <= 160_000;
  return { bps: copy ? info.audioBps : profile.audioBps, copy };
}

// Menentukan perlu kompres atau tidak, dan bitrate targetnya.
export function planCompression(file, info, profile) {
  const audio = audioPlan(info, profile);
  const quality = byResolution(QUALITY_BPS, info.width, info.height, info.fps);
  const budget = budgetBps(profile.aimBytes, info.duration, audio.bps);
  const target = profile.strict ? Math.max(600_000, Math.min(quality, budget)) : Math.min(quality, Math.max(budget, byResolution(FLOOR_BPS, info.width, info.height, info.fps)));
  const fits = !profile.strict || file.size <= profile.capBytes;
  const playable = PLAYABLE.includes(info.codec);
  // Toleransi 15%: video yang hampir sama dengan target tidak perlu di-encode ulang.
  const efficient = info.bps <= (target + audio.bps) * 1.15;
  // Batas ukuran hanya ditegakkan bila rencananya memang muat di batas itu.
  const planned = ((target + audio.bps) * info.duration) / 8;
  const limit = profile.strict || planned <= profile.capBytes ? profile.capBytes : null;
  return { compress: !(fits && playable && efficient), videoBps: Math.round(target), audio, fits, playable, limit };
}

const TMP_DIR = 'kompres-video';

// Tujuan tulis hasil kompres. Video materi ditulis langsung ke penyimpanan
// browser (OPFS) dengan ruang metadata dipesan di awal berkas, sehingga hasil
// 1 GB lebih tidak ditampung di memori. Browser tanpa OPFS memakai memori.
async function openTarget(toDisk) {
  if (toDisk && navigator.storage?.getDirectory && navigator.locks) {
    try {
      const root = await navigator.storage.getDirectory();
      const dir = await root.getDirectoryHandle(TMP_DIR, { create: true });
      // Setiap berkas sementara memegang kunci selama dipakai. Berkas tanpa kunci
      // adalah sisa kompres yang terputus (tab ditutup), jadi dihapus di sini.
      const lockOf = (n) => `${TMP_DIR}/${n}`;
      for await (const old of dir.keys()) {
        await navigator.locks.request(lockOf(old), { ifAvailable: true }, (lock) => lock && dir.removeEntry(old).catch(() => {}));
      }
      const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.mp4`;
      const handle = await dir.getFileHandle(name, { create: true });
      const writable = await handle.createWritable();
      let release;
      navigator.locks.request(lockOf(name), () => new Promise((done) => (release = done)));
      return {
        target: new StreamTarget(writable, { chunked: true }),
        fastStart: 'reserve',
        read: async () => (await handle.getFile()).slice(0, undefined, 'video/mp4'),
        drop: async () => {
          await writable.abort().catch(() => {});
          // Saat dibatalkan, berkas baru bisa dihapus setelah penulisnya tertutup; coba beberapa kali.
          for (let i = 0; i < 5; i++) {
            const gone = await dir.removeEntry(name).then(() => true, (e) => e.name === 'NotFoundError');
            if (gone) break;
            await new Promise((wait) => setTimeout(wait, 300));
          }
          release?.();
        },
      };
    } catch {
      // Lanjut ke memori.
    }
  }
  const target = new BufferTarget();
  return { target, fastStart: 'in-memory', read: async () => new Blob([target.buffer], { type: 'video/mp4' }), drop: async () => {} };
}

// Mengembalikan { blob, drop }; drop menghapus berkas sementara di disk.
async function convertOnce(file, videoBps, plan, profile, { onProgress, signal }) {
  const input = openInput(file);
  const out = await openTarget(profile.toDisk);
  try {
    const output = new Output({ format: new Mp4OutputFormat({ fastStart: out.fastStart }), target: out.target });
    const conversion = await Conversion.init({
      input,
      output,
      tracks: 'primary',
      showWarnings: false,
      // Tanpa width/height/frameRate: resolusi dan fps mengikuti video asli.
      video: { codec: 'avc', quality: new Quality({ bitrate: videoBps, bitrateMode: 'variable' }), forceTranscode: true },
      // Tanpa `quality`, mediabunny menyalin paket suara apa adanya.
      audio: plan.audio.copy ? { codec: 'aac' } : { codec: 'aac', quality: new Quality(profile.audioBps) },
    });
    const lostAudio = conversion.discardedTracks.some((d) => d.track.type === 'audio');
    if (!conversion.isValid || lostAudio)
      throw new Error(lostAudio ? 'Suara video ini tidak bisa diolah di browser ini. Coba Chrome atau Edge versi terbaru.' : 'Video ini tidak bisa dikompres di browser ini. Coba Chrome atau Edge versi terbaru.');
    const abort = () => conversion.cancel();
    signal?.addEventListener('abort', abort);
    conversion.onProgress = (p) => onProgress?.(p);
    try {
      await conversion.execute();
    } finally {
      signal?.removeEventListener('abort', abort);
    }
    return { blob: await out.read(), drop: out.drop };
  } catch (e) {
    await out.drop();
    if (e instanceof ConversionCanceledError || signal?.aborted) throw new CompressCanceled('Kompres dibatalkan.');
    throw e;
  } finally {
    input.dispose();
  }
}

// Mengembalikan { blob, compressed, videoBps, dispose }. onProgress menerima
// (0..1, putaran); putaran 2 hanya terjadi bila hasil pertama sedikit di atas batas.
// dispose dipanggil setelah blob selesai disimpan.
export async function compressVideo(file, info, { profile = PROFILES.short, onProgress, signal } = {}) {
  const plan = planCompression(file, info, profile);
  if (!plan.compress) return { blob: file, compressed: false };

  const supported = await canEncodeVideo('avc', { width: info.width, height: info.height, bitrate: plan.videoBps }).catch(() => false);
  if (!supported) {
    // Browser lama tanpa encoder: berkas yang sudah muat dan bisa diputar tetap boleh diunggah.
    if (plan.fits && plan.playable) return { blob: file, compressed: false };
    throw new Error(`Browser ini belum bisa mengompres video ${info.width}×${info.height}. Pakai Chrome atau Edge versi terbaru, atau Safari 17 ke atas.`);
  }

  let bps = plan.videoBps;
  let out = await convertOnce(file, bps, plan, profile, { signal, onProgress: (p) => onProgress?.(p, 1) });
  // Encoder kadang sedikit melewati target; ulangi sekali dengan bitrate yang disesuaikan.
  if (plan.limit && out.blob.size > plan.limit) {
    await out.drop();
    bps = Math.round(bps * ((plan.limit * 0.9) / out.blob.size));
    out = await convertOnce(file, bps, plan, profile, { signal, onProgress: (p) => onProgress?.(p, 2) });
  }
  if (profile.strict && out.blob.size > profile.capBytes) {
    await out.drop();
    throw new Error(`Video masih lebih dari ${Math.round(profile.capBytes / 1024 ** 2)} MB setelah dikompres. Coba potong videonya.`);
  }
  // Hasil lebih besar dari aslinya (jarang): pakai berkas asli bila muat dan bisa diputar.
  if (out.blob.size >= file.size && plan.fits && plan.playable) {
    await out.drop();
    return { blob: file, compressed: false };
  }
  return { blob: out.blob, compressed: true, videoBps: bps, dispose: out.drop };
}
