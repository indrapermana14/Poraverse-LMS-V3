# 14 fitur lanjutan dari selisih v1/v2/v3 (versi 1.25.0)

Tanggal: 2026-12-09

## Konteks

User meminta "tambahkan fitur" dengan 14 butir, diambil dari
[[2026-12-09-selisih-fitur-v1-v2-v3]]: forum kursus/kelas/chapter, klaim
Learning Hour kursus eksternal, Profil Vendor, Profil Subcon, penilaian essay
dan unggah file, absensi kelas, kelola peserta kelas, impor chapter dan soal
dari Excel + duplikat chapter/tes, Kalender Pembelajaran Corpu dan Vendor,
pengaturan notifikasi masa kursus, daftar ulasan dan testimoni, analitik
pengadaan dan pemasukan Subcon + "Kursus Diajukan", kartu Group Wallet di
dashboard tim, isian keputusan klaim LH.

## Pilihan yang dipertimbangkan (dijawab user)

| Pertanyaan | Pilihan | Dipilih |
|---|---|---|
| Siapa menilai essay/unggah file | Trainer; Vendor dan Admin Corpu; tetap di luar sistem | Vendor dan Admin Corpu |
| Klaim LH vs "Tambah sertifikat luar LMS" | Satu alur; menu terpisah | Satu alur |
| Format impor | CSV diisi di Excel; library .xlsx baru | CSV (tanpa dependensi baru) |
| Isi profil mitra | Profil saja; profil + evaluasi | Profil dan evaluasi |

Flow disetujui user ("Setujui, bangun").

## Keputusan

- **Penilaian essay/unggah** (`src/data/gradingApi.js`, `gradingData.js`,
  `src/modules/grading/`): Vendor penyelenggara dan Admin Corpu dalam cakupan
  (Superadmin ikut). Trainer tidak punya akun di prototype, jadi penilai memilih
  nama trainer saat menyimpan. Membatalkan catatan "penilaian manual di luar
  sistem" di [[2026-11-19-struktur-tabel-v3]] (butir 7). Selama menunggu dinilai,
  nilai dan kelulusan kosong dan tidak dihitung "belum lulus" di laporan
  (`opsApi.js`).
- **Klaim LH** (`certApi.js`, `src/modules/certificate/ClaimLH.jsx`): satu alur
  dengan Tambah sertifikat. LH ditambahkan setelah Admin Corpu menerima; Admin
  boleh mengoreksi menit, wajib mengisi kompetensi, tipe, dan sumber
  pelatihan (Workshop selalu Non-Pelindo, aturan LMS lama). Ditolak → alasan
  min. 10 huruf; pegawai memperbaiki rekaman yang sama, riwayat penolakan
  tetap ada.
- **Forum** (`forumApi.js`, `src/modules/forum/`): tiga tingkat (kursus, kelas,
  chapter). Bisa diisi hanya selama kelas berjalan; di luar itu dan saat
  Freeze hanya-baca. Balasan satu tingkat. Penyelenggara menyembunyikan dengan
  alasan (tetap bisa saat hanya-baca).
- **Absensi dan kelola peserta** (`classOpsApi.js`, `src/modules/classops/`):
  diubah Admin Corpu dalam cakupan dan Vendor penyelenggara; Subcon hanya
  melihat. Absensi per chapter (Hadir/Izin/Tidak hadir + catatan), chapter
  selesai = Hadir otomatis.
- **Wallet saat kelola peserta**: tidak ada aturan wallet baru (masih menunggu
  BPO). Memakai pola yang ada (`enroll`, `decideEnrollment`, `salesClose`).
  Bagian tanpa aturan ditandai TAFSIRAN di kode (lihat di bawah).
- **Impor** (`src/modules/content/contentImport.js`, `csv.js`,
  `ImportDialog.jsx`): CSV dengan templat; pratinjau dan galat per baris
  sebelum disimpan; aturan kelengkapan sama dengan editor materi. Chapter
  video/berkas hanya kerangka.
- **Duplikat dan salin** (`contentCopyApi.js`, `CopyToClassDialog.jsx`):
  duplikat chapter di bawahnya; salin chapter/tes ke kelas lain di kursus yang
  sama lewat `saveContent` supaya aturan kunci materi tetap berlaku.
- **Kalender** (`calendarApi.js`, `src/modules/calendar/`): hanya membaca data
  yang ada (jadwal kelas, tutup pendaftaran, tenggat Evaluasi Level 3, masa
  berlaku Vendor).
- **Pengingat** (`reminderSettings.js`): hari pengingat yang tertanam di
  `reminders.js` bisa diatur Admin Corpu Pusat dan Superadmin (1–90 hari atau
  mati). Nilai bawaan = angka lama. Tidak mengatur batas beli kelas atau wallet.
- **Ulasan** (`reviewApi.js`, `CourseReviews.jsx`): dari penilaian akhir kelas;
  kekurangan terhadap angka katalog diisi ulasan contoh tetap (`sample: true`).
  Nama dan entitas, tanpa NIPP.
- **Profil mitra** (`partnerProfileApi.js`, `src/modules/partnerProfile/`):
  pemilik mengisi profil; Admin Corpu menilai Vendor, Vendor menilai Subcon;
  11 pertanyaan skala 1–5, satu evaluasi per bulan, nilai profil = rata-rata
  12 bulan (LMS lama: evaluasi terbaru menimpa yang lama). Master tetap di menu
  Mitra.
- **Dashboard Subcon** (`subconDashApi.js`, `src/modules/subcon/pages/SubconDashboard.jsx`).
- **Kartu Group Wallet** (`teamWalletApi.js`, `GroupWalletCard.jsx`): baca saja.

## Tafsiran yang perlu dikonfirmasi

- Pemasukan Subcon = Harga Subcon × peserta kelas berjalan/selesai; lumpsum
  dihitung sekali per kelas; Corporate Wallet = Rp 0; dicatat di bulan kelas
  mulai. Harga Subcon kosong di data contoh diperkirakan 70% harga katalog.
- Peserta yang ditambahkan admin/Vendor dicatat sebagai penugasan; di kelas
  Group Wallet tetap lewat persetujuan GH/DH lalu Admin Corpu.
- Dikeluarkan dari kelas: Individual Wallet dikembalikan penuh, kecuali kelas
  sudah selesai. Pindah kelas: harga lama dikembalikan penuh, harga kelas
  tujuan dipotong; peserta yang sudah membayar di kelas asal yang selesai
  tidak bisa dipindah. Kelas tujuan harus memakai metode pembayaran yang sama.
  Semua ini menyangkut wallet dan menunggu BPO.
- Atasan contoh (Bambang) dianggap approver GH Group Wallet entitasnya; di
  sistem asli diambil dari daftar admin wallet.
- Berkas unggahan (jawaban, dokumen, galeri) hanya tersimpan di browser yang
  mengunggah (prototype tanpa server).

## Alasan

- Penilai Vendor + Admin: trainer belum punya akun, dan keduanya sudah
  memegang kelas. Klaim satu alur: pegawai tidak perlu membedakan dua menu
  untuk pelatihan luar. CSV: tidak perlu dependensi baru, tetap dibuka di
  Excel. Evaluasi per bulan dengan rata-rata: riwayat tidak hilang seperti di
  LMS lama.
