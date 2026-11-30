// Tulis CHANGELOG.md dari src/data/changelog.js dan samakan versi package.json.
// Jalankan: npm run changelog
import { readFileSync, writeFileSync } from 'node:fs';
import { CHANGELOG, CHANGE_TYPES } from '../src/data/changelog.js';

const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const tanggal = (d) => {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${BULAN[m - 1]} ${y}`;
};

// Cek dasar supaya riwayat tidak rusak: nomor unik, format benar, urut menurun.
const num = (v) => v.split('.').map(Number);
const newer = (a, b) => { const [x, y] = [num(a), num(b)]; for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] > y[i]; return false; };
CHANGELOG.forEach((v, i) => {
  if (!/^\d+\.\d+\.\d+$/.test(v.version)) throw new Error(`Nomor versi salah: ${v.version}`);
  if (!v.changes?.length) throw new Error(`Versi ${v.version} belum punya perubahan`);
  v.changes.forEach((c) => { if (!CHANGE_TYPES[c.type]) throw new Error(`Tipe tidak dikenal di ${v.version}: ${c.type}`); });
  if (i > 0 && !newer(CHANGELOG[i - 1].version, v.version)) throw new Error(`Urutan versi salah: ${CHANGELOG[i - 1].version} harus lebih baru dari ${v.version}`);
});

const lines = [
  '# Riwayat Versi',
  '',
  'Dibuat otomatis dari `src/data/changelog.js` (`npm run changelog`); jangan diubah manual.',
  'Nomor versi: MINOR naik untuk fitur atau perubahan alur, PATCH naik untuk perbaikan kecil.',
  '',
];
for (const v of CHANGELOG) {
  lines.push(`## ${v.version} — ${tanggal(v.date)}`, '', `**${v.title}**`, '');
  for (const type of Object.keys(CHANGE_TYPES)) {
    const items = v.changes.filter((c) => c.type === type);
    if (!items.length) continue;
    lines.push(`### ${CHANGE_TYPES[type].label}`, '', ...items.map((c) => `- ${c.text}`), '');
  }
}
writeFileSync(new URL('../CHANGELOG.md', import.meta.url), lines.join('\n'));

const pkgUrl = new URL('../package.json', import.meta.url);
const pkg = JSON.parse(readFileSync(pkgUrl, 'utf8'));
if (pkg.version !== CHANGELOG[0].version) {
  pkg.version = CHANGELOG[0].version;
  writeFileSync(pkgUrl, `${JSON.stringify(pkg, null, 2)}\n`);
}
const lockUrl = new URL('../package-lock.json', import.meta.url);
const lock = JSON.parse(readFileSync(lockUrl, 'utf8'));
if (lock.version !== CHANGELOG[0].version) {
  lock.version = CHANGELOG[0].version;
  if (lock.packages?.['']) lock.packages[''].version = CHANGELOG[0].version;
  writeFileSync(lockUrl, `${JSON.stringify(lock, null, 2)}\n`);
}
console.log(`CHANGELOG.md ditulis (${CHANGELOG.length} versi), versi sekarang ${CHANGELOG[0].version}`);
