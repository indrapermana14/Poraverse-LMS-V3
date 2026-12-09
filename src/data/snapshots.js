// Tampilan versi lama yang bisa dibuka di /[versi]/[halaman]. Dibangun ke
// public/[versi]/ oleh `npm run snapshots` dari commit rilisnya.
// Hanya rilis yang punya commit sendiri: nomor versi baru dicatat di git sejak
// 1.10.0, dan 1.12.1 sampai 1.18.0 dirilis dalam satu commit.
export const SNAPSHOTS = {
  '1.10.0': 'dde3d39',
  '1.11.0': 'c5ab793',
  '1.12.0': '462c055',
  '1.18.0': '2a5e785',
  // Commit terakhir yang isinya sesuai catatan 1.19.0 (setelah perbaikan hasil uji 1.19.0).
  '1.19.0': '8a2024f',
  // Commit terakhir sebelum perubahan 1.21.0 (analitik dan unduh data).
  '1.20.0': 'dc7e378',
  // Commit terakhir sebelum 1.22.0 (isi sama dengan rilis eab2b54, ditambah tampilan 1.20.0).
  '1.21.0': '29f8478',
  '1.22.0': 'a7c96ff',
  // Commit terakhir sebelum 1.24.0 (rilis 7e66be3 ditambah tampilan 1.21.0 dan 1.22.0).
  '1.23.0': '2d73858',
};

const num = (v) => v.split('.').map(Number);
const cmp = (a, b) => {
  const [x, y] = [num(a), num(b)];
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i];
  return 0;
};
const sorted = Object.keys(SNAPSHOTS).sort(cmp);

// Snapshot yang memuat versi v: rilis pertama yang >= v, asalkan v lebih baru
// dari rilis sebelumnya. Versi sebelum snapshot pertama tidak punya tampilan.
export function snapshotOf(v) {
  const i = sorted.findIndex((s) => cmp(s, v) >= 0);
  if (i < 0) return null;
  if (cmp(sorted[i], v) === 0) return sorted[i];
  return i > 0 ? sorted[i] : null;
}

// Self-check kecil: dijalankan sekali saat modul dimuat di mode dev.
if (import.meta.env?.DEV) {
  const expect = { '1.9.0': null, '1.10.0': '1.10.0', '1.12.1': '1.18.0', '1.18.0': '1.18.0', '1.19.0': '1.19.0', '1.20.0': '1.20.0', '1.22.0': '1.22.0', '1.23.0': '1.23.0', '99.0.0': null }; // 99.0.0 = versi yang lebih baru dari snapshot terakhir
  Object.entries(expect).forEach(([v, s]) => console.assert(snapshotOf(v) === s, `snapshotOf(${v}) harus ${s}`));
}
