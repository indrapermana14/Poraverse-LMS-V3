---
type: decision
date: 2026-11-16
status: dibangun
---

# Beranda peserta: kategori kursus, leaderboard, dan usulan kursus

## Konteks

Pemilik proyek meminta beranda peserta memuat semua kategori yang ada di
beranda LMS lama (tangkapan layar Portaverse): Kursus dan Kelas Pilihan dengan
tab General/Mandatory/Fundamental/Recommended, Learning Leaderboard, ajakan
Request Kursus, dan Learning Explore. Sebelumnya beranda prototype hanya punya
"Rekomendasi untuk Anda" dan "Paling banyak diikuti".

Acuan kode lama (hanya dibaca): `lms-v2-frontend/src/Modules/Home/Pages/NewHome.jsx`,
`Components/RecommendedCourseSection.jsx`, `Components/V2/TopLearnerSection/LearningLeaderboard.jsx`,
`Components/CourseSearchSection/`.

## Pilihan yang dipertimbangkan

- Label tab: sama persis dengan LMS lama (Inggris) atau Bahasa Indonesia.
- Sub-kategori tanpa sumber data di LMS lama (PICA, Current Capability,
  Future Capability; di kode lama `enabled: false`): data contoh atau keterangan kosong.
- Request Kursus: tombol saja, form saja, atau form + sisi Admin Corpu.

## Keputusan

- Susunan beranda: sapaan + LH → banner promo → lanjutkan belajar → kursus
  pilihan (4 tab) → leaderboard → ajakan usulan kursus → Learning Explore.
- Label Bahasa Indonesia: Umum (Pilihan Pelindo, Terpopuler, Terbaru, Segera
  mulai), Wajib (Penugasan, PICA, Kemampuan saat ini), Fundamental, Rekomendasi
  (Kompetensi Anda, Kemampuan masa depan).
- Semua sub-kategori diisi data contoh (`db.curation`), dengan catatan alasan
  per kartu (mis. "Ditugaskan atasan · batas 31 Jan 2027").
- Terpopuler = rating tertinggi (sama dengan LMS lama), Terbaru = tanggal
  terbit, Segera mulai = kelas dengan tanggal mulai terdekat ke depan.
- Request Kursus dibangun sebagai "Usulan Kursus": form singkat (judul,
  kategori, alasan) + dukungan dari pekerja lain + halaman Admin Corpu
  (`/crpu/usulan`) dengan keputusan Buat kursus / Masuk rencana / Tolak.

## Alasan

- Label Indonesia mengikuti aturan teks antarmuka untuk pengguna non-teknis.
- Data contoh supaya semua tab terlihat saat validasi; sumber aslinya
  (penugasan, PICA, sistem talenta) menunggu integrasi.
- Dukungan menggantikan "follower" di LMS lama dan mencegah usulan ganda;
  peringatan usulan mirip muncul saat mengetik judul.
- "Buat kursus" dari usulan langsung membuat draft dengan judul dan kategori
  terisi, dan status usulan berubah menjadi "Masuk rencana" (prinsip: jangan
  minta data yang sudah ada, status selalu terlihat).
- Tolak wajib beralasan supaya pengusul memahami keputusan.

## Belum diputuskan

- Siapa mengatur daftar Pilihan Pelindo/Wajib/Fundamental (di LMS lama "Atur
  Rekomendasi" milik Corpu) — layar pengaturannya belum dibuat.
- Banner promo masih statis (`HOME_BANNERS`); pengelolaan banner oleh Corpu belum dibuat.
- Apakah usulan kursus terlihat lintas entitas (prototype: semua peserta
  melihat semua usulan; admin melihat sesuai cakupan entitas).
