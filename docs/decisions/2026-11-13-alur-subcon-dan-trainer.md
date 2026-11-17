---
type: keputusan
project: rebuild-lms-v2
tanggal: 2026-11-13
topik: alur Subcon (materi dan tes) dan manajemen trainer, putaran 2
status: flow dan layout disetujui 2026-11-13, dibangun di putaran 2
---

# Keputusan: alur Subcon dan trainer

Melanjutkan [[2026-11-12-flow-dan-layout-putaran-1]]. Menjawab Masalah 1 dan 5
di [[context]].

## Flow lama (hasil analisis)

Sumber: BPD 4, AD 6, SD 6, UC 5, analisis kebutuhan 2025 bagian 4.2, kode
`lms-v2-frontend` dan `lms-service` (hanya dibaca).

- Vendor memilih Subcon per kelas di tabel Atribut Kelas
  (`Modules/Vendor/Components/FormPengajuanKursus/Table/SelectSubcon.jsx`).
- Subcon menyusun chapter per kelas (`Modules/Common/CourseManagement/Pages/CreateChapterPage.jsx`):
  tipe `video`, `article`, `link`, `quiz` (`lms-service/src/models/LmsChapter.js:34`),
  nama, deskripsi, Learning Hour, tanggal dan jam mulai/selesai.
- Pre-test dan post-test disusun di halaman terpisah
  (`Modules/Subcon/Pages/CreateTest/CreateTestPage.jsx`): pilihan ganda, essay,
  unggah file; passing grade dan durasi.
- Review materi bolak-balik dengan dua pihak sama-sama mengubah isi
  (`lms-service/src/services/lms/lmsChapter.service.js:1060`,
  `notifyChapter.service.js:88`): Subcon kirim → Vendor terima atau ubah lalu
  kembalikan (`reject`) → Subcon terima ubahan Vendor (`accept`) atau tolak
  (`reject_revision`) → kembali ke Vendor. Empat status internal per pihak
  (`on_review`, `changed`, `send_review`, `confirmed`).
- Setelah materi diterima, kelas menjadi "siap terbit"
  (`updateClassToReadyPublishRepository`).
- Trainer ditambahkan Subcon: internal dari Employee Directory, atau eksternal
  dengan nama, email, telepon, NPWP, bank, rekening, foto, biodata
  (`Modules/Subcon/Components/CreateTrainer/constants.js`). Direktori trainer
  CRPU menampilkan jam mengajar dan rating (`Modules/Trainer/`).

**Titik sulit:** review bisa berputar tanpa batas; chapter dan tes di halaman
terpisah dengan URL bertingkat dalam; materi harus disusun ulang atau
diduplikasi per kelas; status tidak menjelaskan menunggu siapa; data trainer
eksternal diisi per Subcon.

## Keputusan pemilik proyek (2026-11-13)

| Hal | Pilihan | Keputusan |
|---|---|---|
| Review materi | Vendor hanya beri catatan; Vendor boleh ubah langsung; tanpa review | **Vendor boleh ubah langsung**, lalu mengonfirmasi tanpa dikembalikan ke Subcon |
| Kursus terbit sebelum materi siap | Daftar dibuka, belajar menunggu; tampil setelah materi siap | **Daftar dibuka, belajar menunggu**: ruang belajar menampilkan "Materi sedang disiapkan" sampai materi dikonfirmasi |
| Persetujuan trainer | Hanya eksternal baru; semua per kelas; tanpa persetujuan | **Hanya trainer eksternal baru** diverifikasi CRPU sekali; trainer internal langsung bisa dipakai |

Alasan pilihan pertama (menurut pemilik proyek): lebih cepat. Konsekuensi yang
ditangani di usulan: setiap ubahan Vendor dicatat di riwayat dan tampil ke
Subcon, supaya Subcon tahu apa yang diubah.

## Flow yang disetujui (2026-11-13)

1. Vendor menugaskan Subcon per kelas lewat isian opsional di form kelas;
   kelas baru mewarisi Subcon kelas sebelumnya.
2. Subcon "Tugas Saya": daftar kelas dengan satu status per kelas — Belum mulai,
   Sedang disusun, Menunggu konfirmasi Vendor, Materi siap. Tenggat = tanggal
   mulai kelas.
3. Subcon menyusun materi di satu halaman per kelas: kerangka (pre-test,
   chapter berurutan, post-test) + editor item. Simpan otomatis, salin materi
   dari kelas lain, "Kirim ke Vendor" aktif setelah isian wajib lengkap.
4. Vendor "Review Materi": editor yang sama, boleh mengubah langsung, satu
   tombol "Konfirmasi materi". Ubahan Vendor dicatat dan tampil ke Subcon.
5. Peserta bisa mendaftar sejak kursus terbit; ruang belajar menampilkan
   "Materi sedang disiapkan" sampai materi dikonfirmasi.
6. Trainer internal langsung dipakai; trainer eksternal diverifikasi CRPU
   sekali. CRPU mendapat Direktori Trainer (jam mengajar, rating dari
   pertanyaan trainer di Evaluasi Level 1) dan antrean verifikasi.

Dihapus: putaran bolak-balik Subcon–Vendor, empat status internal, halaman
chapter dan tes yang terpisah.

Asumsi (belum dikonfirmasi, tidak dikoreksi saat persetujuan):
- Setelah dikirim ke Vendor, materi terkunci untuk Subcon; Subcon hanya
  melihat ubahan Vendor.
- Soal essay dan unggah file dihitung "dikerjakan" tanpa nilai otomatis;
  kelulusan hanya dari pilihan ganda.

Di luar putaran 2: pembuatan akun Subcon, profil/portofolio/galeri Subcon,
penilaian essay oleh trainer, notifikasi.

## Keputusan saat membangun (2026-11-13)

- Kelas baru di kursus yang sudah terbit mewarisi materi kelas sebelumnya yang
  sudah "Materi siap" dan langsung berstatus "Materi siap". Alasan: materinya
  sudah pernah dikonfirmasi; prinsip "jangan minta data yang sudah ada".
- Kelas tanpa Subcon disusun Vendor sendiri di editor yang sama lalu langsung
  dikonfirmasi (tab "Tanpa Subcon" di Review Materi). Alasan: isian Subcon di
  form kelas opsional, jadi harus ada yang menyusun materi.
- Kursus baru yang diterbitkan CRPU tidak lagi diberi materi contoh; kelasnya
  "Belum mulai" sampai Subcon menyusun.
- Kartu kursus dan panel daftar peserta menampilkan Learning Hours hanya untuk
  kelas yang materinya sudah siap ("LH menyusul" bila belum).
