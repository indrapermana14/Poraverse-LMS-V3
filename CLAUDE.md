# Prototype Enhancement Portaverse LMS-v2

Prototype redesign LMS-v2 untuk Pelindo Group. Konteks lengkap proyek
(tujuan, lingkup, aktor, masalah, prinsip desain) dimuat dari file berikut:

@docs/context.md

## Memori proyek (wajib)

Folder `docs/` adalah memori proyek ini (juga dibuka sebagai vault
Obsidian). Anda tidak mengingat sesi sebelumnya; semua yang perlu diingat
harus tertulis di sana.

**Di awal setiap sesi**

1. Baca bagian "Status saat ini" dan 3 entri terakhir di `docs/progress.md`.
2. Kalau tugas menyentuh keputusan desain atau arsitektur, cek
   `docs/decisions/` lebih dulu.
3. Sebutkan dalam 2-3 kalimat apa yang terakhir dikerjakan dan apa langkah
   berikutnya, lalu mulai bekerja.

**Di akhir setiap sesi** (saat saya bilang "selesai", "cukup", atau
"tutup sesi")

1. Tambahkan entri baru di paling atas log `docs/progress.md` memakai
   format yang ada di file itu.
2. Perbarui bagian "Status saat ini" di `docs/progress.md`.
3. Kalau ada keputusan penting, buat `docs/decisions/YYYY-MM-DD-judul-singkat.md`
   berisi: konteks, pilihan yang dipertimbangkan, keputusan, alasan.
4. Kalau ada modul yang selesai atau lingkup berubah, perbarui
   `docs/context.md` (terutama "Status prototype saat ini" dan
   "Belum diputuskan").
5. Kalau ada perubahan yang terlihat pengguna, tambahkan versi baru di
   paling atas `src/data/changelog.js` (MINOR untuk fitur/perubahan alur,
   PATCH untuk perbaikan kecil), tulis perubahannya dalam bahasa pengguna,
   lalu jalankan `npm run changelog` (menulis `CHANGELOG.md` dan versi di
   `package.json`). Lihat [[2026-11-30-versioning]].

**Aturan menulis catatan**

- Tulis fakta dan keputusan, bukan narasi proses. Singkat dan bisa dipindai.
- Selalu sertakan alasan di balik keputusan.
- Sebut path file dan nama komponen yang relevan.
- Jangan menghapus entri lama. Kalau keputusan dibatalkan, tulis entri baru
  yang merujuk yang lama.
- Jangan menulis kredensial, token, atau data pribadi pengguna ke `docs/`.
- Pakai tautan Obsidian `[[nama-file]]` saat merujuk catatan lain.

## Alur kerja per tugas

Kerjakan berurutan dan berhenti di tiap gerbang persetujuan:

1. **Analisis.** Pelajari flow lama dari dokumentasi (`docs/`), lalu kode
   lama bila perlu. Tulis ringkas: langkah saat ini, siapa terlibat, dan
   titik sulitnya.
2. **Usulan flow.** Ajukan flow baru: langkah, aktor, persetujuan yang
   dihapus atau digabung, dan alasannya. **Tunggu persetujuan.**
3. **Usulan layout.** Jelaskan susunan layar dan komponen utama.
   **Tunggu persetujuan** untuk perubahan besar.
4. **Bangun.** Implementasi di prototype mengikuti pola yang sudah ada.
5. **Periksa.** Jalankan prototype dan telusuri flow sebagai tiap aktor
   yang terlibat. Laporkan apa yang sudah dicek dan apa yang belum.

Untuk perbaikan kecil (teks, spasi, bug tampilan) langsung kerjakan tanpa
melewati langkah 1–3.

## Sumber acuan dan batasannya

- Dokumentasi di `docs/` adalah sumber utama. Baca versi teks di
  `docs/Docs-LMS-Old/File MD/` sebelum membuka gambar PNG.
- Dua repo lama (path ada di `docs/context.md`) **hanya dibaca** untuk
  memahami perilaku dan aturan bisnis. Jangan mengubah, menjalankan
  perintah tulis, atau commit di sana.
- Jangan menyalin kode lama mentah-mentah; ambil aturan bisnisnya, lalu
  tulis ulang mengikuti pola prototype.
- Kalau dokumentasi dan kode lama bertentangan, sampaikan perbedaannya
  dan tanyakan mana yang berlaku.

## Stack

- React 18, Vite, Mantine v5, Redux Toolkit, React Query
- Server state lewat React Query; Redux Toolkit hanya untuk state klien
  global.
- Komponen UI memakai Mantine v5. Jangan menambah library UI atau
  dependensi baru tanpa bertanya.

## Perintah

Cek `package.json` untuk memastikan; sesuaikan bagian ini bila berbeda.

- Install: `npm install`
- Dev server: `npm run dev`
- Build: `npm run build`

## Aturan prototype

- Ikuti pola komponen, struktur folder, dan gaya dari modul yang sudah ada
  (certificate, trainer, assessment/survey) sebelum membuat pola baru.
- Jangan menebak hal yang tercantum di "Belum diputuskan" pada
  `docs/context.md`; tanyakan.
- Jangan mengubah file di luar lingkup tugas tanpa bertanya.
- Prototype tayang di Vercel. Jangan push, deploy, atau mengubah
  konfigurasi deployment kecuali diminta.
- Teks antarmuka memakai Bahasa Indonesia yang jelas untuk pengguna
  non-teknis.