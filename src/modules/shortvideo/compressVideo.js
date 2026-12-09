// Kompres video singkat di browser sebelum diunggah (catatan user 2026-12-09).
// Berkas asli boleh sampai 1 GB; hasil yang diunggah maksimal 50 MB.
// - Resolusi dan frame rate tidak diubah (termasuk 4K); hanya bitrate yang diatur.
// - Video yang bitrate-nya sudah wajar dan ukurannya muat dikirim apa adanya,
//   jadi kualitasnya tidak berubah sama sekali.
// - Encode memakai WebCodecs (akselerasi hardware) lewat mediabunny, sehingga
//   biasanya lebih cepat dari durasi videonya dan tidak bergantung pada server.
import { ALL_FORMATS, BlobSource, BufferTarget, Conversion, ConversionCanceledError, Input, Mp4OutputFormat, Output, Quality, canEncodeVideo } from 'mediabunny';
import { VIDEO_LIMITS } from '@/data/shortVideoData';

const AUDIO_BPS = 128_000;
// Bitrate video per resolusi (H.264, setara rekomendasi unggah YouTube untuk 30 fps).
// Dipakai sebagai batas atas: di bawah ini perbedaan kualitas praktis tidak terlihat.
const QUALITY_BPS = [
  [3840 * 2160, 35_000_000],
  [2560 * 1440, 16_000_000],
  [1920 * 1080, 8_000_000],
  [1280 * 720, 5_000_000],
  [0, 2_500_000],
];
// Cadangan 6% untuk kontainer MP4 dan bitrate variabel yang sedikit melewati target.
const MARGIN = 0.94;
// Codec yang bisa diputar di semua browser. HEVC (umum di iPhone) selalu diubah ke H.264.
const PLAYABLE = ['avc', 'vp8', 'vp9', 'av1'];

export class CompressCanceled extends Error {}

function qualityBps(width, height, fps) {
  const px = width * height;
  const [, bps] = QUALITY_BPS.find(([p]) => px >= p * 0.9);
  return fps > 40 ? bps * 1.5 : bps;
}

// Bitrate video tertinggi yang masih membuat hasil ≤ batas unggah untuk durasi ini.
function budgetBps(duration, audioBps) {
  return (VIDEO_LIMITS.bytes * 8 * MARGIN) / Math.max(duration, 1) - audioBps;
}

const openInput = (file) => new Input({ formats: ALL_FORMATS, source: new BlobSource(file) });

// Membaca durasi, resolusi, fps, codec, dan bitrate tanpa memuat seluruh berkas.
export async function inspectVideo(file) {
  const input = openInput(file);
  try {
    const video = await input.getPrimaryVideoTrack();
    if (!video) throw new Error('Berkas ini tidak berisi video.');
    const audio = await input.getPrimaryAudioTrack();
    const [duration, codec, width, height, stats, audioStats] = await Promise.all([
      input.computeDuration(),
      video.getCodec(),
      video.getDisplayWidth(),
      video.getDisplayHeight(),
      video.computePacketStats(150),
      audio ? audio.computePacketStats(200) : null,
    ]);
    const fps = Number.isFinite(stats.averagePacketRate) ? Math.round(stats.averagePacketRate) : 30;
    const audioBps = audioStats && Number.isFinite(audioStats.averageBitrate) ? Math.min(audioStats.averageBitrate, 320_000) : 0;
    return { duration, codec, width, height, fps, hasAudio: !!audio, audioBps, bps: (file.size * 8) / Math.max(duration, 0.1) };
  } finally {
    input.dispose();
  }
}

// Menentukan perlu kompres atau tidak, dan bitrate targetnya.
export function planCompression(file, info) {
  const audioBps = info.hasAudio ? AUDIO_BPS : 0;
  const target = Math.max(600_000, Math.min(qualityBps(info.width, info.height, info.fps), budgetBps(info.duration, audioBps)));
  const fits = file.size <= VIDEO_LIMITS.bytes;
  const playable = PLAYABLE.includes(info.codec);
  // Toleransi 15%: video yang hampir sama dengan target tidak perlu di-encode ulang.
  const efficient = info.bps <= (target + audioBps) * 1.15;
  return { compress: !(fits && playable && efficient), videoBps: Math.round(target), fits, playable };
}

async function convertOnce(file, videoBps, { onProgress, signal }) {
  const input = openInput(file);
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: 'in-memory' }), target: new BufferTarget() });
  try {
    const conversion = await Conversion.init({
      input,
      output,
      tracks: 'primary',
      showWarnings: false,
      // Tanpa width/height/frameRate: resolusi dan fps mengikuti video asli.
      video: { codec: 'avc', quality: new Quality({ bitrate: videoBps, bitrateMode: 'variable' }), forceTranscode: true },
      // AAC disalin apa adanya bila sudah AAC; selain itu diubah ke AAC 128 kbps.
      audio: { codec: 'aac', quality: new Quality(AUDIO_BPS) },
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
    return new Blob([output.target.buffer], { type: 'video/mp4' });
  } catch (e) {
    if (e instanceof ConversionCanceledError || signal?.aborted) throw new CompressCanceled('Kompres dibatalkan.');
    throw e;
  } finally {
    input.dispose();
  }
}

// Mengembalikan { blob, compressed, videoBps }. onProgress menerima (0..1, putaran);
// putaran 2 hanya terjadi bila hasil pertama masih sedikit di atas batas.
export async function compressVideo(file, info, { onProgress, signal } = {}) {
  const plan = planCompression(file, info);
  if (!plan.compress) return { blob: file, compressed: false };

  const supported = await canEncodeVideo('avc', { width: info.width, height: info.height, bitrate: plan.videoBps }).catch(() => false);
  if (!supported) {
    // Browser lama tanpa encoder: berkas yang sudah muat dan bisa diputar tetap boleh diunggah.
    if (plan.fits && plan.playable) return { blob: file, compressed: false };
    throw new Error(`Browser ini belum bisa mengompres video ${info.width}×${info.height}. Pakai Chrome atau Edge versi terbaru, atau Safari 17 ke atas.`);
  }

  let bps = plan.videoBps;
  let blob = await convertOnce(file, bps, { signal, onProgress: (p) => onProgress?.(p, 1) });
  // Encoder kadang sedikit melewati target; ulangi sekali dengan bitrate yang disesuaikan.
  if (blob.size > VIDEO_LIMITS.bytes) {
    bps = Math.round(bps * ((VIDEO_LIMITS.bytes * 0.9) / blob.size));
    blob = await convertOnce(file, bps, { signal, onProgress: (p) => onProgress?.(p, 2) });
  }
  if (blob.size > VIDEO_LIMITS.bytes) throw new Error('Video masih lebih dari 50 MB setelah dikompres. Coba potong videonya.');
  // Hasil lebih besar dari aslinya (jarang): pakai berkas asli bila muat dan bisa diputar.
  if (blob.size >= file.size && plan.fits && plan.playable) return { blob: file, compressed: false };
  return { blob, compressed: true, videoBps: bps };
}
