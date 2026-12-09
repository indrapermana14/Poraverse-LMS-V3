// Unggah video dengan kompres di browser: dipakai video singkat dan video materi chapter.
// Alur: periksa berkas → kompres di browser (bila perlu) → unggah. Kompres
// berjalan di perangkat pengguna, jadi tidak ada request server yang menunggu
// lama. Di produk, unggahan dipecah per bagian (resumable) supaya koneksi putus
// tidak mengulang dari awal; prototype hanya menirukan kemajuannya.
import { useEffect, useRef, useState } from 'react';
import { Box, Button, Group, Progress, Text } from '@mantine/core';
import { formatDuration, formatSize } from '@/data/videoStore';

const etaText = (sec) => {
  if (sec < 60) return `${Math.max(1, Math.round(sec))} detik`;
  const m = Math.ceil(sec / 60);
  return m < 60 ? `${m} menit` : `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} menit` : ''}`;
};

// Keterangan berkas yang sudah diunggah, mis. "361.1 MB → 46.8 MB · durasi 1:00 · 3840×2160 · dikompres".
export const videoFileLine = (f) =>
  [
    f.compressed ? `${formatSize(f.originalSize)} → ${formatSize(f.size)}` : formatSize(f.size),
    f.duration ? `durasi ${formatDuration(f.duration)}` : null,
    f.width && `${f.width}×${f.height}`,
    f.compressed ? 'dikompres' : f.originalSize && 'tanpa kompres',
  ]
    .filter(Boolean)
    .join(' · ');

// Metadata yang disimpan bersama data; berkasnya sendiri ada di penyimpanan video.
export const videoMeta = (id, { file, info, blob, compressed }) => ({
  id,
  name: file.name,
  size: blob.size,
  type: blob.type || file.type,
  duration: Math.round(info.duration),
  width: info.width,
  height: info.height,
  originalSize: file.size,
  compressed,
});

// Beberapa proses sekaligus, masing-masing dengan kunci (mis. id chapter). Dipasang
// di komponen yang tetap ada selama proses, sehingga kompres tidak ikut berhenti
// saat form yang memulainya ditutup.
// profile: 'short' | 'lesson' (lihat PROFILES di compressVideo.js).
// run(key, file, save) memeriksa dan mengompres, lalu memanggil
// save({ file, info, blob, compressed }) untuk menyimpan hasilnya. Mengembalikan
// pesan galat, atau null bila berhasil atau dibatalkan.
export function useVideoJobs({ profile, sourceBytes, maxSeconds }) {
  const [jobs, setJobs] = useState({}); // key → { phase: 'check' | 'compress' | 'upload', pct, eta, pass }
  const [problems, setProblems] = useState({});
  const ctrls = useRef({});
  const active = useRef(new Set());
  const stopped = useRef({});

  const cancel = (key) => {
    stopped.current[key] = true;
    ctrls.current[key]?.abort();
  };
  const cancelAll = () => [...active.current].forEach(cancel);

  // Batalkan semua bila komponen ditutup; cegah tab tertutup tanpa sengaja selama proses.
  useEffect(() => cancelAll, []);
  const busy = Object.keys(jobs).length > 0;
  useEffect(() => {
    if (!busy) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy]);

  const setJob = (key, job) =>
    setJobs((all) => {
      const next = { ...all };
      const value = typeof job === 'function' ? job(all[key]) : job;
      if (value) next[key] = value;
      else delete next[key];
      return next;
    });
  const setProblem = (key, msg) => setProblems((all) => ({ ...all, [key]: msg }));

  const run = async (key, file, save) => {
    if (!file || active.current.has(key)) return null;
    setProblem(key, null);
    const end = (msg = null) => {
      active.current.delete(key);
      delete ctrls.current[key];
      setJob(key, null);
      if (msg) setProblem(key, msg);
      return msg;
    };
    if (!/^video\/(mp4|webm|quicktime)$/.test(file.type) && !/\.(mp4|webm|mov)$/i.test(file.name)) return end('Format video harus MP4, WEBM, atau MOV.');
    if (file.size > sourceBytes) return end(`Ukuran video ${formatSize(file.size)}. Berkas asli maksimal ${Math.round(sourceBytes / 1024 ** 3)} GB.`);
    active.current.add(key);
    stopped.current[key] = false;
    setJob(key, { phase: 'check', pct: 0 });
    let info;
    let mod;
    try {
      // Dimuat saat dibutuhkan supaya library kompres tidak menambah muatan awal aplikasi.
      mod = await import('./compressVideo');
      info = await mod.inspectVideo(file);
    } catch {
      return end('Video tidak bisa dibaca. Coba berkas lain.');
    }
    if (stopped.current[key]) return end();
    if (maxSeconds && info.duration > maxSeconds + 0.5) return end(`Durasi video ${formatDuration(Math.round(info.duration))}. Maksimal ${maxSeconds / 60} menit.`);

    const abort = new AbortController();
    ctrls.current[key] = abort;
    const started = Date.now();
    let shown = -1;
    let result;
    try {
      result = await mod.compressVideo(file, info, {
        profile: mod.PROFILES[profile],
        signal: abort.signal,
        onProgress: (p, pass) => {
          // Layar hanya diperbarui saat persennya berubah, bukan tiap potongan video.
          const pct = Math.floor(p * 100) + pass * 1000;
          if (pct === shown) return;
          shown = pct;
          const spent = (Date.now() - started) / 1000;
          setJob(key, { phase: 'compress', pass, pct: Math.floor(p * 100), eta: p > 0.03 ? (spent / p) * (1 - p) : null });
        },
      });
    } catch (e) {
      return end(e instanceof mod.CompressCanceled ? null : e.message || 'Video gagal dikompres.');
    }
    delete ctrls.current[key];
    if (stopped.current[key]) {
      result.dispose?.();
      return end();
    }

    // Kemajuan unggah tiruan; prototype menyimpan berkas di browser (IndexedDB).
    setJob(key, { phase: 'upload', pct: 5 });
    const timer = setInterval(() => setJob(key, (j) => (j?.phase === 'upload' && j.pct < 90 ? { ...j, pct: j.pct + 9 } : j)), 120);
    try {
      await save({ file, info, blob: result.blob, compressed: result.compressed });
      return end();
    } catch (e) {
      return end(e.message || 'Video gagal diunggah.');
    } finally {
      clearInterval(timer);
      result.dispose?.();
    }
  };

  return { jobs, problems, run, cancel, cancelAll };
}

// Satu proses saja, untuk form yang tetap terbuka sampai selesai (video singkat).
export function useVideoCompress(options) {
  const { jobs, problems, run, cancel } = useVideoJobs(options);
  return { job: jobs.one || null, problem: problems.one || null, run: (file, save) => run('one', file, save), cancel: () => cancel('one') };
}

// Status proses: memeriksa, mengompres (dengan perkiraan waktu dan tombol Batal), mengunggah.
export function CompressStatus({ job, onCancel, hint = 'Jangan tutup halaman ini.' }) {
  const title = job.phase === 'check' ? 'Memeriksa video…' : job.phase === 'compress' ? (job.pass === 2 ? 'Menyesuaikan ukuran…' : 'Mengompres video…') : 'Mengunggah video…';
  return (
    <Box>
      <Group position="apart" noWrap spacing="xs">
        <Text size="sm" weight={600}>
          {title}
          {job.phase !== 'check' && ` ${job.pct}%`}
        </Text>
        {job.phase === 'compress' && (
          <Button size="xs" variant="subtle" color="gray" compact onClick={onCancel}>
            Batal
          </Button>
        )}
      </Group>
      <Progress value={job.phase === 'check' ? 100 : job.pct} mt={6} animate={job.phase !== 'compress'} striped={job.phase === 'check'} />
      <Text size="xs" color="dimmed" mt={4}>
        {job.phase === 'compress'
          ? `Resolusi dan durasi tetap. ${job.eta != null ? `Sekitar ${etaText(job.eta)} lagi. ` : ''}${hint}`
          : job.phase === 'check'
            ? 'Membaca durasi dan resolusi.'
            : 'Menyimpan video.'}
      </Text>
    </Box>
  );
}
