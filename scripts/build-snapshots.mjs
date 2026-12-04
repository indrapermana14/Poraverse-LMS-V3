// Bangun tampilan versi lama ke public/[versi]/ supaya bisa dibuka di
// /[versi]/[halaman] (tombol "Lihat versi" di Riwayat Versi).
// Jalankan: npm run snapshots            (hanya versi yang belum ada)
//           npm run snapshots -- 1.18.0  (bangun ulang versi tertentu)
// Kode diambil dari commit rilis lewat `git archive`, jadi riwayat git tidak
// berubah. Hasilnya di-commit: Vercel cukup menyalin public/, tanpa butuh
// riwayat git saat build.
import { execSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SNAPSHOTS } from '../src/data/snapshots.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit' });
const read = (cmd) => execSync(cmd, { cwd: root, encoding: 'utf8' });

// Data contoh tiap versi disimpan terpisah: semua versi berjalan di alamat yang
// sama, jadi tanpa awalan ini versi lama bisa menimpa data versi terbaru.
const storagePrefix = (v) =>
  `<script>(function(){var p='versi-${v}:';var s=Storage.prototype;['getItem','setItem','removeItem'].forEach(function(m){var o=s[m];s[m]=function(k){var a=[].slice.call(arguments);a[0]=p+k;return o.apply(this,a);};});})();</script>`;

const only = process.argv.slice(2);
const todo = Object.entries(SNAPSHOTS).filter(([v]) => (only.length ? only.includes(v) : !existsSync(join(root, 'public', v, 'index.html'))));
if (!todo.length) console.log('Semua snapshot sudah ada. Tulis nomor versi untuk membangun ulang.');

for (const [version, commit] of todo) {
  const pkg = JSON.parse(read(`git show ${commit}:package.json`));
  if (pkg.version !== version) throw new Error(`Commit ${commit} berisi versi ${pkg.version}, bukan ${version}`);
  const dir = mkdtempSync(join(tmpdir(), `lms-${version}-`));
  const out = join(root, 'public', version);
  try {
    console.log(`\n== ${version} (${commit})`);
    run(`git -C "${root}" archive ${commit} | tar -x -C "${dir}"`);
    const main = join(dir, 'src/main.jsx');
    const src = readFileSync(main, 'utf8');
    if (!src.includes('<BrowserRouter>')) throw new Error(`${version}: <BrowserRouter> tidak ditemukan di src/main.jsx`);
    writeFileSync(main, src.replace('<BrowserRouter>', `<BrowserRouter basename="/${version}">`));
    run('npm ci --no-audit --no-fund --loglevel=error', dir);
    // Tanpa folder public: gambar panduan tetap dipakai dari situs utama, tidak diduplikasi.
    rmSync(join(dir, 'public'), { recursive: true, force: true });
    rmSync(out, { recursive: true, force: true });
    run(`npx vite build --base=/${version}/ --outDir "${out}" --emptyOutDir --logLevel warn`, dir);
    const html = join(out, 'index.html');
    writeFileSync(html, readFileSync(html, 'utf8').replace('<head>', `<head>\n    ${storagePrefix(version)}`));
    console.log(`Selesai: public/${version}/`);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
