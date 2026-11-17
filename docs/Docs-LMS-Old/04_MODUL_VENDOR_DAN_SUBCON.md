# 🏢 Modul Vendor & Subkontraktor (Subcon)

Modul ini memfasilitasi kolaborasi antara pengelola LMS dengan mitra eksternal penyedia pelatihan, yaitu **Lembaga Pelatihan / Vendor (`VNDR`)** dan **Subkontraktor / Pengembang Konten (`SBCN`)**.

---

## 🔄 Alur Kolaborasi Kursus & BAST Antara Vendor, Subcon, dan Corpu

```mermaid
sequenceDiagram
    autonumber
    actor Subcon as Subcon (SBCN)
    actor Vendor as Vendor (VNDR)
    actor Corpu as Corpu Admin (CRPU)

    Note over Subcon,Vendor: Tahap 1: Authoring & Pembuatan Konten
    Subcon->>Subcon: Buat Bab/Materi, Video, Artikel & Bank Soal Ujian
    Subcon->>Vendor: Serahkan Draft Kursus ke Vendor

    Note over Vendor,Corpu: Tahap 2: Pengajuan & Review Kursus
    Vendor->>Vendor: Input Rincian Biaya / RAB (PreviewRAB)
    Vendor->>Corpu: Ajukan Kursus Baru (PengajuanKursus)
    Corpu->>Corpu: Review Pengadaan & Kelayakan Materi (ReviewProcurement)
    Corpu-->>Vendor: Setujui Kursus / Minta Revisi (RevisionCourse)
    Corpu->>Corpu: Publikasikan Kursus ke Katalog (PublikasiKursus)

    Note over Vendor,Corpu: Tahap 3: Pelaksanaan Kelas & BAST
    Vendor->>Vendor: Laksanakan Kelas Pelatihan
    Vendor->>Corpu: Ajukan BAST V2 Pelatihan Selesai (BastV2Pengajuan)
    Corpu->>Corpu: Review & Approval BAST (BastV2Approval)
    Corpu-->>Vendor: Penerbitan Dokumen BAST Sah (BastV2Result)
```

---

## 1. Modul Manajemen Vendor (`src/Modules/Vendor/`)

### A. Profil & Keanggotaan Lembaga
- **Daftar & Detail Vendor (`Vendor.jsx`, `VendorDetail.jsx`)**: Katalog mitra lembaga pelatihan resmi yang terdaftar.
- **Profil Vendor (`VendorProfile.jsx`)**: Kelengkapan legalitas, bidang spesialisasi, kontak resmi, dan portofolio lembaga.
- **Manajemen Anggota / Instruktur Vendor (`CreateVendorMember.jsx`)**: Menambahkan akun instruktur dan staf operasional di bawah naungan vendor.
- **Evaluasi Vendor (`VendorEvaluation.jsx`)**: Penilaian performa vendor berdasarkan kepuasan peserta dan ketepatan SLA.

### B. Pengajuan, Revisi & Publikasi Kursus
- **Pengajuan Kursus Baru (`PengajuanKursus.jsx`)**: Form inisiasi program pelatihan baru, deskripsi kompetensi, dan target audiens.
- **Preview Rencana Anggaran Biaya (`PreviewRAB.jsx`)**: Estimasi kalkulasi biaya per peserta, honor instruktur, materi, dan total pagu pengadaan.
- **Revisi Kursus (`RevisionCourse.jsx`)**: Form penyesuaian materi berdasarkan catatan perbaikan dari Corpu.
- **Publikasi Kursus (`PublikasiKursus.jsx`)**: Finalisasi jadwal batch dan aktivasi kursus ke portal Explore.

### C. Migrasi Kursus Antar-Vendor (`CourseMigration.jsx`)
- **Transfer Kursus (`CourseMigrationTransfer.jsx`)**: Pengalihan hak cipta/pengelolaan kursus dari satu vendor ke vendor lainnya.
- **Revert Migrasi (`CourseMigrationRevert.jsx`)**: Pembatalan transfer jika terjadi kekeliruan administrasi.

### D. Tinjauan Aktivitas Peserta Kelas
- **Review Quiz Peserta (`ReviewQuizActivity.jsx`)**: Evaluasi hasil kuis per peserta.
- **Review Pre-Test & Post-Test (`ReviewPretestActivity.jsx`, `ReviewPosttestActivity.jsx`)**: Analisis capaian nilai ujian sebelum dan sesudah pelatihan.

---

## 2. Modul Manajemen Subkontraktor (`src/Modules/Subcon/`)

Subcon bertindak sebagai spesialis konten materi dan instruktur teknis independen.

### A. Profil & Portofolio Subcon
- **Daftar & Detail Subcon (`Subcon.jsx`, `SubconDetail.jsx`)**: Master data subkontraktor.
- **Profil Subcon (`SubconProfile.jsx`)**: Pengalaman, sertifikasi keahlian, dan PIC penghubung.
- **Manajemen Portofolio Proyek (`CreatePortfolio.jsx`, `PortfolioDetail.jsx`)**: Rekam jejak proyek pelatihan dan modul yang pernah dikembangkan.
- **Galeri & Trainer Subcon (`CreateGallery.jsx`, `CreateTrainer.jsx`, `EditPIC.jsx`)**: Dokumentasi visual kegiatan dan biodata instruktur.

### B. Authoring Tools (Pembuatan Konten Materi & Tes)
1. **Pembuat Bab & Materi (`CreateChapterPage.jsx`)**:
   - Struktur hirarki bab (*Chapters*), sub-bab (*Modules*), durasi belajar, dan lampiran materi.
2. **Editor Artikel Interaktif (`ArticleForm.jsx`)**:
   - Rich text editor TipTap untuk menyusun modul bacaan interaktif di dalam browser.
3. **Pembuat Tes & Kuis (`CreateTestPage.jsx`)**:
   - Pembuatan soal pilihan ganda, kunci jawaban, bobot nilai, batas waktu (*timer*), dan *passing grade*.
4. **Pembuat Kuesioner Evaluasi Level 3 (`CreateEvaluationLevelThreePage.jsx`)**:
   - Penyusunan instrumen kuesioner dampak perilaku pasca-pelatihan untuk diisi oleh atasan/peserta.

---

## 3. Modul Berita Acara Serah Terima (BAST V2)

Sistem BAST V2 terintegrasi penuh antara Vendor (`src/Modules/Vendor`) dan Komponen Bersama (`src/Modules/Common/BAST/`).

### A. Alur dan Halaman BAST V2:
1. **Pengajuan BAST (`BastV2Pengajuan.jsx` / `UploadBastDocuments.jsx`)**:
   - Vendor memilih kelas yang telah selesai diselenggarakan.
   - Mengunggah berkas bukti pelaksanaan: rekap presensi, laporan kegiatan, dokumentasi foto, dan invoice/kuitansi.
2. **Draft & Edit BAST (`BastV2EditDraft.jsx`)**:
   - Vendor atau Corpu dapat memperbaiki draft nilai realisasi sebelum pengesahan final.
3. **Approval BAST Corpu (`BastV2Approval.jsx`)**:
   - Pihak Corpu memeriksa kesesuaian data peserta lulus, nilai realisasi biaya, dan dokumen lampiran.
   - Memberikan persetujuan (*Approve*) atau penolakan dengan catatan perbaikan (*Reject*).
4. **Hasil Akhir BAST Sah (`BastV2Result.jsx`)**:
   - Menampilkan dokumen BAST resmi yang telah ditandatangani digital lengkap dengan nomor register BAST untuk keperluan pencairan dana.

---

## 📖 Panduan Operasional Singkat

### Untuk Vendor (Mitra Pelatihan):
1. **Mengajukan Program Kursus Baru**:
   - Buka menu **Vendor Dashboard** -> **Pengajuan Kursus**.
   - Lengkapi nama kursus, silabus, dan upload proposal RAB.
   - Tambahkan jadwal kelas dan instruktur pengampu.
   - Kirim pengajuan untuk direview oleh Corpu Admin.
2. **Mengajukan BAST Setelah Kelas Selesai**:
   - Buka menu **BAST Vendor** -> Pilih kelas yang telah berstatus *Selesai*.
   - Klik **Ajukan BAST**, lengkapi data realisasi peserta dan upload dokumen pendukung.
   - Pantau status approval hingga terbit dokumen BAST resmi di halaman **Bast Result**.

### Untuk Subcon (Pengembang Materi):
1. **Menyusun Modul & Ujian Kelas**:
   - Buka menu **Subcon Dashboard** -> Pilih Kursus & Kelas yang ditugaskan.
   - Klik **Tambah Chapter** untuk mengunggah materi video/PDF atau klik **Buat Artikel**.
   - Masuk ke tab **Manajemen Tes** -> Klik **Buat Pre/Post Test** untuk menyusun bank soal pilihan ganda.
