# 📊 Modul Analytics, Reporting & Management Tools

Modul ini mencakup alat-alat manajerial pendukung seperti analisis data pembelajaran, pelaporan siap cetak, manajemen antrean unduhan dokumen, tanda tangan digital dengan proteksi OTP SMS, dan basis data instruktur.

---

## 1. Modul Learning Analytics (`src/Modules/Analytics/`)

Modul Learning Analytics memberikan wawasan mendalam (*learning intelligence*) kepada Corpu, Super Admin, dan Vendor mengenai efektivitas program pembelajaran, tingkat kelulusan, dan perkembangan kompetensi pegawai.

### A. Fitur & Halaman Utama

1. **Dashboard Utama Analitik (`AnalyticsLanding.jsx`)**:
   - Ringkasan KPI: Total jam pelatihan (*Total Training Hours*), persentase partisipasi karyawan, rata-rata skor evaluasi kelas, dan tren kursus terpopuler.
   - Grafik tren pendaftaran bulanan dan distribusi metode pelatihan.

2. **Daftar Kursus Terbit (`AnalyticsPublishedCourseList.jsx`)**:
   - Tabel seluruh kursus aktif beserta metrik jumlah peserta terdaftar, tingkat penyelesaian (*completion rate*), dan skor rating rata-rata.

3. **Analitik Detail Kursus (`AnalyticsCourseDetail.jsx`)**:
   - Breakdown performa per kursus di seluruh batch kelas yang pernah diselenggarakan.

4. **Analitik Detail Kelas (`AnalyticsClassDetail.jsx`)**:
   - Analisis spesifik pada satu batch kelas:
     - Distribusi nilai Pre-Test vs Post-Test (*Learning Gain*).
     - Rekap kepuasan Evaluasi Level 1 (materi, narasumber, sarana).
     - Tingkat kehadiran dan keaktifan peserta.

5. **Analitik Detail Pegawai (`AnalyticsDetailEmployee.jsx`) & Partisipan (`ParticipantAnalyticDetail.jsx`)**:
   - Kartu Rapor Pembelajaran Pegawai (*Employee Learning Transcript*):
     - Total jam pelatihan yang telah ditempuh per individu.
     - Riwayat kursus yang diselesaikan, status sertifikat, dan skor evaluasi.

6. **Format Siap Cetak / Export (`PrintableAnalyticsCourseDetail.jsx`, `PrintableAnalyticsClassDetail.jsx`)**:
   - Template laporan PDF resmi berorientasi cetak (A4) yang rapi untuk lampiran laporan eksekutif dan audit manajemen.

---

## 2. Modul Download Manager (`src/Modules/DownloadManager/`)

Untuk mencegah pemblokiran UI browser saat mengunduh berkas laporan bervolume besar (seperti rekap data ribuan peserta atau arsip sertifikat zip), sistem menggunakan antrean asinkron.

### A. Mekanisme Kerja
- Saat pengguna mengklik tombol **Unduh Laporan Masal** di halaman analitik atau BAST, backend akan membuat job antrean pengunduhan.
- Pengguna dapat terus bekerja tanpa menunggu proses selesai.
- Halaman **Download Manager** (`/download-manager`) menampilkan daftar file yang siap diunduh lengkap dengan status progres, ukuran file, tanggal kedaluwarsa tautan, dan tombol **Download File**.

---

## 3. Modul Signature Management (`src/Modules/SignatureManagement/`)

Tanda tangan digital pejabat perusahaan digunakan pada sertifikat kelulusan resmi dan dokumen BAST V2.

### A. Alur Keamanan OTP SMS
1. Saat pengguna dengan hak akses membuka menu **Signature Management**, modal verifikasi SMS OTP otomatis muncul.
2. Kode OTP 6-digit dikirimkan ke nomor ponsel pejabat yang terdaftar di basis data.
3. Setelah OTP valid, sesi tanda tangan aktif selama jangka waktu tertentu.

### B. Pengelolaan Berkas Tanda Tangan
- **Unggah Aset Tanda Tangan (`CreateSignature.jsx`)**: Unggah gambar tanda tangan transparan (.PNG), stempel resmi, data nama lengkap, gelar, NIP, serta jabatan.
- **Pengaturan Penempatan Sertifikat**: Menentukan orientasi dan ukuran tanda tangan pada template sertifikat.

---

## 4. Modul Manajemen Trainer (`src/Modules/Trainer/`)

### A. Fitur Utama
- **Database Instruktur (`Trainer.jsx`, `TrainerOutlet.jsx`)**:
  - Katalog profil instruktur internal perusahaan (*Internal Trainer*) dan instruktur dari lembaga mitra (*External Trainer*).
  - Riwayat pengajaran kelas, spesialisasi keilmuan, sertifikasi pengajar (TOT), dan rating kepuasan peserta dari kelas-kelas sebelumnya.

---

## 📖 Panduan Penggunaan Singkat

1. **Mengekspor Laporan Analisis Kelas**:
   - Buka menu **Learning Analytics** -> Pilih tab **Daftar Kursus**.
   - Klik salah satu kursus -> Pilih batch kelas yang ingin dianalisis.
   - Klik tombol **Cetak Laporan** di pojok kanan atas untuk membuka tampilan cetak PDF resmi (*Printable View*).

2. **Memantau dan Mengunduh File dari Download Manager**:
   - Klik ikon **Download Manager** pada sidebar navigasi.
   - Periksa daftar berkas yang telah selesai diproses (berstatus *Completed*).
   - Klik ikon panah unduh untuk menyimpan file langsung ke perangkat lokal Anda.
