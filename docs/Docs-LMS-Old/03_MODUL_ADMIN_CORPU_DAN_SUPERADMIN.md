# 🏛️ Modul Admin Corporate University (Corpu) & Super Admin (SA)

Modul-modul berikut dirancang khusus untuk administrator Corporate University (`CRPU`) dan Super Administrator (`SA`) guna mengelola tata kelola pelatihan, kurikulum, standarisasi kompetensi, anggaran pelatihan, sertifikasi, hingga integrasi kursus eksternal.

---

## 🧭 Peta Modul Administratif Corpu & Super Admin

```mermaid
graph LR
    subgraph Tata Kelola Kursus & Kelas
        CP["Course Pool (/course-pool)"]
        CM["Course Management (/course-management)"]
        EC["External Course (/external-course)"]
    end

    subgraph Tata Kelola Kurikulum & Sertifikasi
        KMP["Manajemen Kompetensi (/competency-management)"]
        SRT["Manajemen Sertifikat (/certificate-management)"]
        SIG["Signature Management (/signature-management)"]
    end

    subgraph Manajemen Anggaran & Gamifikasi
        WLT["Manajemen Wallet (/wallet-management)"]
        QZ["Manajemen Kuis Harian (/quiz-management)"]
        GAM["Gamification Center (/gamification-center)"]
    end
```

---

## 1. Modul Dashboard Corpu & Course Pool (`src/Modules/CoursePool/`)

Course Pool adalah pusat kontrol operasional pelatihan korporasi.

### A. Sub-Fitur Utama
1. **Daftar Seluruh Kursus (`Courses.jsx`)**:
   - Master list seluruh kursus internal, virtual, dan eksternal.
   - Filter status penerbitan (*Draft*, *Under Review*, *Published*, *Archived*).
2. **Detail Kursus Corpu (`NewCoursePoolDetailOutlet.jsx`)**:
   - Terdiri dari 17 tab navigasi detail:
     - `DetailStandardInformations.jsx`: Info umum, deskripsi, thumbnail, silabus.
     - `DetailCourseAttribute.jsx`: Rumpun keahlian, durasi, level.
     - `DetailClassInformation.jsx`: Jadwal batch, instruktur, kapasitas peserta.
     - `DetailTargetParticipant.jsx`: Penetapan target jabatan/unit kerja yang wajib mengikuti pelatihan.
     - `DetailAdminRequirement.jsx`: Dokumen prasyarat pendaftaran.
     - `DetailSPPDRegistration.jsx` & `SPPDForm.jsx`: Manajemen surat perintah perjalanan dinas untuk pelatihan offline.
     - `DetailEvaluation.jsx` & `PrintableEvalLevel1Detail.jsx`: Laporan kepuasan peserta (Level 1) yang siap cetak.
     - `DetailAbsent.jsx`: Rekapitulasi presensi kehadiran peserta per sesi.
     - `DetailProcurement.jsx`: Tinjauan dokumen pengadaan dan biaya vendor.
3. **Daftar Pemohon (*List of Requester*) (`ListOfRequester.jsx`)**:
   - Rekap pengajuan pembukaan kelas atau kursus baru dari unit kerja/pegawai.
4. **Kalender Pelatihan (`NewCalendar.jsx`)**:
   - Visualisasi jadwal pelaksanaan seluruh batch kelas dalam format kalender interaktif.
5. **Klaim Kursus Eksternal (`ClaimExtCourse.jsx`)**:
   - Verifikasi pengajuan klaim sertifikat pelatihan eksternal yang diunggah pegawai.
6. **Pembuatan BAST Corpu (`CreateBASTCorpu.jsx` & `ListBastInformation.jsx`)**:
   - Pembuatan dan pemantauan Berita Acara Serah Terima pekerjaan dari pihak Corpu.

---

## 2. Modul Manajemen Kursus Corpu (`src/Modules/Common/CourseManagement/`)

### A. Fitur Utama
- **Dashboard Manajemen (`ManagementDashboard.jsx`)**: Tinjauan metrik pelatihan korporat.
- **Review Pengadaan Kelas & Kursus (`ReviewProcurementCourse.jsx`, `ReviewProcurementClass.jsx`)**:
  - Validasi Rencana Anggaran Biaya (RAB), kurikulum vendor, dan kelayakan instruktur sebelum kelas disetujui.
- **Migrasi Kursus (`CourseMigration.jsx`, `CourseMigrationRevert.jsx`, `CourseMigrationTransfer.jsx`)**:
  - Fitur transfer kepemilikan kursus antar-vendor atau pengembalian data (*revert*) jika terjadi pembaruan silabus.

---

## 3. Modul Manajemen Kompetensi (`src/Modules/Competency/` & `src/Modules/CompetencyManagement/`)

### A. Fitur Utama
1. **Kamus Kompetensi (`CompetencyLanding.jsx`)**:
   - Master data kamus kompetensi teknis (*Hard Competency*) dan perilaku (*Soft/Behavioral Competency*).
2. **Detail Kompetensi & Indikator Perilaku (`CompetencyDetail.jsx`)**:
   - Penjabaran indikator perilaku untuk setiap level kemahiran (Level 1 dasar s/d Level 5 ahli).
3. **Pembuatan Kompetensi & Grup (`CreateCompetency.jsx`, `CreateCompetencyGroup.jsx`)**:
   - Form pembuatan kode kompetensi, definisi, rumpun jabatan terkait, dan grouping klaster kompetensi.

---

## 4. Modul Manajemen Sertifikat (`src/Modules/Certificate/`)

### A. Fitur Utama
1. **Template Sertifikat Digital (`CertificateLanding.jsx`, `CertificateCreation.jsx`)**:
   - Desain layout sertifikat dengan variabel dinamis:
     - `{{participant_name}}` -> Nama lengkap peserta.
     - `{{course_name}}` -> Judul kursus.
     - `{{completion_date}}` -> Tanggal kelulusan.
     - `{{certificate_number}}` -> Nomor registrasi unik sertifikat.
     - `{{qr_code}}` -> QR Code verifikasi integritas sertifikat.
   - Penempatan letak tanda tangan digital pejabat Corpu.

---

## 5. Modul Signature Management (`src/Modules/SignatureManagement/`)

### A. Proteksi Keamanan SMS OTP
- Dilindungi oleh komponen [PrivateSMSAuthChecker.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/SignatureManagement/Components/PrivateSMSAuthChecker.jsx).
- Setiap kali administrator mengakses menu ini, sistem mengirimkan kode verifikasi OTP via SMS ke nomor HP pejabat terdaftar untuk mencegah penyalahgunaan aset tanda tangan resmi.

### B. Pengelolaan Tanda Tangan
- **Landing List (`SignatureManagementLanding.jsx`)**: Daftar master tanda tangan digital aktif.
- **Upload & Penyesuaian (`CreateSignature.jsx`)**: Upload gambar tanda tangan transparan, nama pejabat, NIP/Jabatan, dan penetapan masa berlaku.

---

## 6. Modul Manajemen Wallet & Anggaran (`src/Modules/Wallet/`)

### A. Fitur Utama
- **Monitoring Saldo Wallet (`Wallet.jsx`)**: Saldo plafon anggaran pelatihan per unit bisnis/anak perusahaan.
- **Pembuatan / Top-Up Wallet (`WalletCreation.jsx`)**: Alokasi anggaran baru untuk periode tahun anggaran berjalan.
- **Detail & Riwayat Mutasi (`WalletDetail.jsx`)**: Log pemotongan saldo wallet setiap kali peserta dari unit terkait mendaftar kelas berbayar.

---

## 7. Modul Manajemen Kuis Harian (`src/Modules/DailyQuiz/`)

### A. Fitur CMS Soal Kuis Harian
- **Katalog Soal (`QuizManagementLanding.jsx`)**: Bank soal kuis harian seluruh korporat.
- **Detail & Editor Soal (`QuestionDetail.jsx`)**: Mengedit pertanyaan, opsi jawaban, penjelasan materi, serta tingkat kesulitan.
- **Koleksi Kuis (`CreateCollection.jsx`)**: Mengelompokkan soal ke dalam kumpulan tema mingguan/bulanan.

---

## 8. Modul Kursus Eksternal (`src/Modules/ExternalCourse/`)

### A. Fitur Utama
- **Integrasi Kursus Mitra (`NewExternalCourse.jsx`)**: Katalog kursus dari platform pihak ketiga (Coursera, Udemy, LinkedIn Learning, dsb.).
- **Tab Sinkronisasi (`SyncTab.jsx`)**: Eksekusi sinkronisasi API data kursus eksternal.
- **Log Sinkronisasi (`LogExternalCourse.jsx`)**: Riwayat status sinkronisasi, jumlah kursus berhasil diimpor, dan rekonsiliasi error.
- **Persetujuan Kursus Diajukan (`ListKursusDiajukan.jsx`)**: Validasi usulan kursus eksternal yang diajukan oleh pegawai.

---

## 9. Modul Gamification Center (`src/Modules/GamificationCentre/`)

### A. Fitur Utama
- **Leaderboard Korporat (`GamificationLanding.jsx`)**: Peringkat keaktifan belajar pegawai berdasarkan akumulasi poin kuis harian, penyelesaian kursus, dan review materi.
- **Konfigurasi Aturan Poin**: Menetapkan bobot reward poin untuk setiap aktivitas belajar.

---

## 📖 Panduan Operasional Singkat untuk Corpu Admin

1. **Memvalidasi & Mempublikasikan Kursus dari Vendor**:
   - Buka menu **Corpu Management** (`/course-management`) atau **Course Pool** (`/course-pool/courses`).
   - Pilih kursus berstatus *Under Review*.
   - Periksa silabus, bab materi, instrumen tes, serta proposal RAB pengadaan.
   - Klik **Approve** untuk menerbitkan kursus ke katalog umum (*Publish*).

2. **Membuat Template Sertifikat Baru**:
   - Buka menu **Manajemen Sertifikat** -> Klik **Buat Sertifikat**.
   - Unggah background sertifikat resolusi tinggi (PNG/JPG).
   - Atur posisi teks variabel dinamis dan placeholder tanda tangan digital.
   - Simpan dan hubungkan template tersebut ke kursus yang sesuai.

3. **Mengalokasikan Anggaran Pelatihan (Wallet)**:
   - Buka menu **Manajemen Wallet** -> Klik **Buat Wallet**.
   - Pilih Unit Kerja / Entitas Perusahaan, tentukan nominal plafon anggaran (contoh: Rp 500.000.000), dan tentukan periode berlakunya.
