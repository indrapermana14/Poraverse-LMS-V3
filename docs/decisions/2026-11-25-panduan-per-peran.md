---
type: decision
project: rebuild-lms-v2
---

# Panduan penggunaan per peran

- **Keputusan (user):** ikon buku membuka tutorial sesuai peran, dengan gambar, diagram alur, langkah, dan keterangan.
- **Bentuk:** halaman `/…/panduan`; ikon buku langsung membuka topik untuk halaman yang sedang dibuka (`guideLink`). Tiap topik: alur berwarna per pelaku, gambar halaman asli bernomor, keterangan per nomor, tabel arti status, tips.
- **Gambar** dibuat otomatis: `node scripts/panduan-gambar.mjs [id-topik]` (dev server + Chrome, profil sementara). Jalankan ulang bila tampilan berubah; nomor yang elemennya tidak ditemukan dilaporkan.
- **Kode:** `modules/guide/` (`guideContent.js` satu sumber untuk teks dan nomor), `public/panduan/`, `scripts/`.
- **Perubahan (user, 2026-11-25):** panduan dibuka di tab baru `/panduan?peran=…&topik=…` dengan layout dokumentasi (cari, daftar artikel, isi, "Di halaman ini"), menggantikan halaman di dalam aplikasi. Jumlah tayang artikel tidak ditampilkan karena tidak ada datanya.
- **Rincian (user, 2026-11-25):** tiap artikel punya proses bisnis, isian form (Wajib / Wajib bila / Opsional / Otomatis, aturan, contoh), aturan "bila–maka", pesan kesalahan, dan tanya jawab. Isian panjang (kursus, kelas, materi) dipisah ke kategori "Kamus isian form" supaya artikel langkah tetap pendek. Sumber: `modules/guide/guideForms.js`, disusun dari validasi kode; perbarui bila validasi berubah.
- **Pembuatan kursus dan kelas (user, 2026-11-25):** artikel `v-kursus`, `v-kelas`, `a-buat`, `a-vendor`, dan `a-kelas` (baru) memuat langsung daftar isian wajib, gambar dan penjelasan form, kondisi, serta validasi beserta teks yang tampil; saringan Semua/Wajib/Punya aturan. Alasan: pengguna tidak perlu pindah ke artikel kamus. Kelas baru hanya menyalin sebagian isian kelas terakhir (`COPIED` di `guideForms.js` mengikuti `createSubmission`).
- **Pembaruan (2026-11-25):** kelas baru kini menyalin semua isian kecuali nama, batch, dan jadwal; daftar `COPIED` dihitung dari form.
- **Peran mengikuti tautan (2026-12-10):** `GuidePage.jsx` memakai `peran` di alamat, bukan peran aktif. Alasan: tautan Admin yang dibuka saat peran aktif Peserta (atau sudah keluar) diam-diam berubah menjadi panduan Peserta. Isi Panduan bukan data pengguna, jadi aman dibaca peran lain. Menggantikan batasan "hanya panduan peran sendiri" di kode.
- **Semua fitur (user, 2026-11-25: "terapkan ke semua fitur yang ada"; ditafsirkan sebagai rincian Panduan):** isian wajib, form, dan validasi di semua artikel yang punya form (`guideExtra.js`); gambar dialog `{topik}-isian-{n}.jpg` diambil `panduan-gambar.mjs`; artikel baru Akses role (`p-role`).
