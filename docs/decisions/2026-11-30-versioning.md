---
type: decision
project: rebuild-lms-v2
---

# Versioning setiap update

- **Konteks:** user meminta versioning untuk setiap update beserta deskripsi perubahannya.
- **Pilihan:** (1) tampil di aplikasi + CHANGELOG.md, (2) CHANGELOG.md + tag git saja, (3) GitHub Releases. Riwayat: disusun dari log progress, atau mulai dari sekarang.
- **Keputusan (user, 2026-11-30):** tampil di aplikasi + CHANGELOG.md; riwayat disusun dari `docs/progress.md`.
- **Aturan nomor (MAJOR.MINOR.PATCH):** 1.0.0 = putaran 1 (2026-11-12). MINOR naik untuk update berisi fitur atau perubahan alur, PATCH untuk perbaikan kecil (teks, tampilan, bug). Versi saat dibuat: 1.10.0 (2026-11-30).
- **Alasan:** penguji dan pemilik proyek langsung melihat apa yang baru tanpa membuka repo; satu sumber data mencegah CHANGELOG.md dan tampilan aplikasi berbeda.
- **Implementasi:**
  - Sumber: `src/data/changelog.js` (`CHANGELOG`, `CURRENT_VERSION`, `CHANGE_TYPES`: Baru, Perubahan, Perbaikan).
  - Tampilan: `src/components/ChangelogModal.jsx`, dibuka dari menu profil admin dan menu pengguna peserta ("Riwayat Versi · x.y.z").
  - `npm run changelog` (`scripts/changelog.mjs`): cek format/urutan versi, tulis `CHANGELOG.md`, samakan versi di `package.json` dan `package-lock.json`.
  - Aturan tambah versi di akhir sesi dicatat di `CLAUDE.md`.
- **Batasan:** pengelompokan versi 1.0.0–1.9.0 per tanggal kerja di log; isinya ringkasan, bukan daftar lengkap setiap entri log. Belum ada tag git per versi.
