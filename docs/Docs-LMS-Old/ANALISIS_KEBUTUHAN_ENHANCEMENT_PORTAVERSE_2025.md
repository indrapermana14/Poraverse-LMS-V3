# Analisis Kebutuhan Enhancement Portaverse 2025
**Dokumen Referensi:** Nota Dinas Nomor `DL.01/2/6/1/PSBL/PGLS-25` & Business Requirement Document (BRD) Mei 2025 Versi 1.0  
**Project:** Portaverse Enhancement Phase 3 (General Feature & Learning Management System / LMS)  
**Target Pengguna:** 10.944 User (PT Pelabuhan Indonesia (Persero) Group)  

---

## 1. Ringkasan Eksekutif & Latar Belakang

### 1.1 Informasi Nota Dinas
* **Nomor Surat:** DL.01/2/6/1/PSBL/PGLS-25
* **Tanggal:** 02 Juni 2025 (BRD disusun Mei 2025, v1.0)
* **Pengirim:** Group Head Pengelolaan SDM (Reini Delfianti)
* **Penerima:** Group Head Teknologi Informasi (Heru Satrio)
* **Disposisi / Catatan TI:** Disposisikan ke *Department Head Perencanaan Enterprise* (Hugo Toni Seputro) dengan instruksi:  
  > *"Siapkan RFP ke ILCS untuk pengembangan modul ini"*

### 1.2 Dasar Pengajuan & Tujuan Pekerjaan
1. **Inisiatif Strategis SDM:** Nomor `IS-31-SDMA-08` terkait Enhancement Aplikasi Portaverse Learning & Knowledge Fase 3 di lingkungan PT Pelabuhan Indonesia (Persero).
2. **Surat Edaran KBUMN:** Nomor `SE-1/MBU/02/2021` mengenai Transformasi Fungsi Learning Center/Corporate University, Research Center, dan Innovation Center BUMN.
3. **Tujuan Utama:** Memperkuat Portaverse sebagai *One Stop Learning Platform* yang terintegrasi dengan *Knowledge Management System* (KMS), *Talent Management System* (TMS), *Culture Management System* (CMS), dan *Innovation Management System*.

---

## 2. Hasil Analisis Kebutuhan Modul (Requirement Analysis)

Enhancement Portaverse Fase 3 berfokus pada 2 pilar utama: **General Feature** dan **Learning Management System (LMS)**.

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                    ENHANCEMENT PORTAVERSE FASE 3 (2025)                         │
├────────────────────────────────────────┬────────────────────────────────────────┤
│        1. GENERAL FEATURE              │        2. LMS ENHANCEMENT              │
├────────────────────────────────────────┼────────────────────────────────────────┤
│ • Push Notification (Real-time)        │ • Certificate Management               │
│ • Blast Message                        │ • Internal Trainer Management          │
│ • Survey / Assessment                  │                                        │
│ • Calendar / Agenda                    │                                        │
│ • Role, Authority & Akun Management    │                                        │
└────────────────────────────────────────┴────────────────────────────────────────┘
```

---

### 2.1 Modul General Feature Enhancement

#### A. Fitur Push Notification
* **Fungsi Utama:** Pengiriman notifikasi otomatis secara real-time dan ter-segmentasi berdasarkan struktur organisasi, fungsi jabatan, dan peran di Portaverse.
* **Fitur Kunci:**
  - Penyesuaian jenis & klasifikasi notifikasi sesuai aktivitas pengguna.
  - Dashboard Analitik Notifikasi (memantau efektivitas pesan, data keterbacaan, klik, dan tingkat respon).
  - Penyelarasan dengan Kalender Korporat (agenda nasional, CoP, pelatihan).

#### B. Fitur Blast Message
* **Fungsi Utama:** Komunikasi terpusat untuk menyampaikan informasi penting/prioritas ke seluruh atau sebagian pekerja.
* **Fitur Kunci:**
  - Pengaturan segmentasi penerima (unit kerja, jabatan, aktivitas, peran).
  - Penjadwalan pengiriman pesan otomatis.
  - Manajemen Template Pesan yang siap pakai.
  - Statistik & Evaluasi Efektivitas Komunikasi (pencatatan status pesan dan interaktivitas aksi pengguna).

#### C. Fitur Survey / Assessment
* **Fungsi Utama:** Antarmuka pembuatan survey dan assessment yang fleksibel dan interaktif untuk evaluasi pembelajaran & kebutuhan organisasi.
* **Fitur Kunci:**
  - Form builder survey/assessment yang *user-friendly*.
  - Otomasi pengiriman survey berbasis aktivitas pengguna.
  - Pengelolaan segmentasi responden (jabatan, unit, peran).
  - Penyimpanan aman sesuai standar perlindungan data.
  - Visualisasi hasil analisis dalam bentuk grafik dan ringkasan eksekutif.

#### D. Fitur Calendar / Agenda
* **Fungsi Utama:** Kalender terpadu untuk menampilkan jadwal pembelajaran, pelatihan, agenda CoP, dan kolaborasi lainnya.
* **Fitur Kunci:**
  - Sinkronisasi dengan fitur notifikasi dan kalender eksternal (Google Calendar, Outlook).
  - Pengingat otomatis (*active reminder*) sebelum kegiatan berlangsung.
  - Tampilan agenda personal dan kolektif berbasis peran/unit kerja.
  - Pembaruan jadwal *real-time* dari admin.

#### E. Fitur Role, Authority, dan Akun Management
* **Fungsi Utama:** Otorisasi fleksibel berbasis peran (RBAC) dan audit kelayakan akses.
* **Fitur Kunci:**
  - Pengelompokan hak akses sesuai jabatan, unit kerja, dan fungsi pengguna.
  - Integrasi otorisasi dengan sistem autentikasi dan keamanan.
  - Merekam riwayat perubahan akses (*Audit Trail*) untuk pelacakan dan keamanan.
  - Manajemen akun khusus untuk Admin Unit (Subholding / Regional) untuk validasi lokal.

---

### 2.2 Modul LMS Enhancement

#### A. Fitur Certificate Management
* **Fungsi Utama:** Pengelolaan sertifikat digital hasil pelatihan/kursus internal maupun lembaga eksternal.
* **Fitur Kunci:**
  - Form penginputan data sertifikat oleh Vendor/Admin: Jenis sertifikat, judul, hasil/nilai, tanggal terbit, masa berlaku, tanggal kadaluwarsa, nama lembaga penerbit.
  - Unggah dokumen softcopy sertifikat.
  - Peringatan Otomatis Expired: Notifikasi berkala sejak 1 bulan sebelum tanggal kadaluwarsa sertifikat.
  - Integrasi dengan Talent Management System (TMS) untuk memperbarui *historical learning profile* pekerja.

#### B. Fitur Internal Trainer Management
* **Fungsi Utama:** Direktori dan pengelolaan data tenaga pengajar internal (Internal Trainer).
* **Fitur Kunci:**
  - Profil Tenaga Pengajar terintegrasi dengan data pekerja TMS.
  - Rekapitulasi jam mengajar per trainer dan rekapitulasi penilaian/feedback dari peserta & observer.
  - Penyajikan daftar tenaga pengajar lengkap untuk identifikasi ketersediaan pengajar di setiap bidang ilmu (SME).
  - Rekomendasi sistem untuk mengoptimalkan pemanfaatan internal trainer.

---

## 3. Matriks Peran & Hak Akses (RBAC Matrix)

| Peran (Role) | Hak Akses & Tanggung Jawab Utama |
| :--- | :--- |
| **Sistem Portaverse** | Mengirimkan notifikasi/reminder otomatis, mengelola sinkronisasi kalender, menyimpan audit trail, memproses integrasi data ke TMS. |
| **Corpu Admin (Group SDM)** | Menyusun strategi komunikasi/blast, membuat survey/assessment, menyetujui penugasan trainer, memantau dashboard analitik, dan mengelola hak akses global. |
| **Pekerja / User** | Menerima notifikasi & blast, mengisi survey/assessment, melihat kalender personal, mengikuti pelatihan, mengunduh sertifikat, serta memberikan feedback trainer. |
| **Vendor (Penyelenggara)** | Mengelola data trainer eksternal/pengajar, mengajukan kelas/chapter, mengunggah softcopy sertifikat peserta, dan memproses sertifikasi. |
| **Subcon** | Melengkapi informasi detail kelas/chapter, mendukung pelaksanaan ujian/sertifikasi, dan membantu koordinasi pengajar. |
| **Admin Unit (Subholding/Regional)** | Memvalidasi kebutuhan akses pengguna di wilayahnya, memantau aktivitas lokal, dan melaporkan anomali akses ke Corpu Admin. |

---

## 4. Analisis Alur Kerja (Workflow Process)

### 4.1 Workflow Certificate Management
1. **Perencanaan:** Corpu merencanakan & mengajukan permintaan kursus sertifikasi.
2. **Pelaksanaan & Sertifikasi:** Vendor/Subcon menyiapkan materi, menyelenggarakan ujian/sertifikasi.
3. **Penerbitan:** Vendor mengunggah softcopy sertifikat & mengisi metadata sertifikat di Portaverse.
4. **Distribusi:** Sertifikat terdistribusi otomatis ke akun Pekerja.
5. **Monitoring Expired:** Sistem mengirim notifikasi H-30 sebelum sertifikat kadaluwarsa ke Pekerja & Corpu.
6. **Integrasi:** Data sertifikat tersinkronisasi otomatis ke profil pembelajaran TMS.

### 4.2 Workflow Internal Trainer Management
1. **Pengajuan:** Vendor/Subcon mengajukan nama Tenaga Pengajar untuk suatu modul/kursus.
2. **Verifikasi & Approval:** Corpu memverifikasi kualifikasi trainer dan memberikan persetujuan.
3. **Pelaksanaan:** Trainer mengajar sesuai jadwal pada sistem.
4. **Evaluasi:** Pekerja memberikan feedback & rating terhadap performa trainer.
5. **Rekapitulasi:** Sistem mencatat jam mengajar dan akumulasi skor evaluasi ke database internal trainer.

---

## 5. Rencana & Detail Pengembangan Ke Depan (Technical Implementation Plan)

Berdasarkan arsitektur teknologi frontend yang digunakan (`React 18 + Vite + TypeScript + Mantine UI + Redux Toolkit / Zustand + React Query`), berikut adalah detail teknis pekerjaan yang harus dibuat:

### 5.1 Pengembangan Modul Frontend (Client-side)

#### A. General Feature Components
1. **Notification Center Component (`src/components/notification/`)**
   - Panel popover notifikasi real-time (integrasi Firebase Cloud Messaging / Socket.io).
   - Halaman `Notification Management Dashboard` untuk Admin Corpu (kategori, segmentasi, status keterbacaan).
   - Widget statistik keterbacaan notifikasi menggunakan `Chart.js` / `Recharts`.

2. **Blast Message Module (`src/pages/blast-message/`)**
   - Rich Text Editor menggunakan `@mantine/tiptap` untuk penyusunan pesan.
   - Component `RecipientSegmentSelector` (filter berdasarkan unit kerja, fungsi, jabatan).
   - Scheduler picker untuk penjadwalan blast message.
   - Halaman histori & analytics blast message.

3. **Survey & Assessment Engine (`src/pages/survey/`)**
   - Dynamic Form Builder Component (drag-and-drop / form builder untuk berbagai tipe pertanyaan: skala, pilihan ganda, essay).
   - View Responden untuk Pekerja dengan UI responsif.
   - Analytics Dashboard dengan visualisasi hasil survei & tombol ekspor data (Excel via `exceljs` / PDF via `jspdf`).

4. **Calendar & Agenda View (`src/pages/calendar/`)**
   - Tampilan Kalender Interaktif (Month, Week, Day View).
   - Filter agenda: LMS, CoP, Agenda Korporat, Personal.
   - Integrasi tombol "Add to External Calendar" (generate `.ics` file atau URL Google Calendar/Outlook).

5. **RBAC & User Management (`src/pages/role-management/`)**
   - Matrix Hak Akses (Tabel granular permission per role/jabatan).
   - Audit Trail Log Table dengan filter tanggal, user, dan jenis aksi.
   - Interface approval penyesuaian role untuk Admin Regional/Subholding.

#### B. LMS Enhancement Components
1. **Certificate Management Module (`src/pages/lms/certificates/`)**
   - Form Upload & Metadata Certificate oleh Vendor (`@mantine/dropzone` + form metadata).
   - Digital Certificate Viewer & Downloader (`@react-pdf/renderer` atau `pdfobject`).
   - Peringatan sertifikat kadaluwarsa (badge status: Active, Expiring Soon, Expired).
   - Halaman sinkronisasi ke profil TMS.

2. **Internal Trainer Management Module (`src/pages/lms/trainers/`)**
   - Directory Card & Table List Internal Trainer (search, filter bidang keahlian SME).
   - Profil Detail Trainer (Scorecard: total jam mengajar, average rating, feedback list).
   - Workflow Approval Component untuk Corpu (Approve/Reject usulan trainer dari vendor).

---

### 5.2 Kebutuhan Backend & API Specs (RFP Requirements)

Untuk penyusunan RFP ke pihak ILCS, berikut kebutuhan API backend yang harus disiapkan:

| Endpoint Group | Method | Path | Deskripsi |
| :--- | :--- | :--- | :--- |
| **Notification** | `GET/POST` | `/api/v1/notifications` | Fetch & kirim push notification real-time. |
| **Notification** | `GET` | `/api/v1/notifications/analytics` | Data statistik keterbacaan notifikasi. |
| **Blast Message**| `POST` | `/api/v1/blast-messages` | Buat & jadwalkan blast message massal. |
| **Survey** | `POST/GET` | `/api/v1/surveys` | CRUD Template Survey & pengumpulan respons. |
| **Calendar** | `GET` | `/api/v1/calendar/events` | Sync agenda korporat, CoP, dan jadwal kelas. |
| **RBAC & Audit** | `GET/PUT` | `/api/v1/roles/permissions` | Pengaturan matriks otorisasi & audit log. |
| **Certificates** | `POST/GET` | `/api/v1/lms/certificates` | Upload sertifikat & sync status expired. |
| **Certificates** | `POST` | `/api/v1/lms/certificates/sync-tms` | Trigger push data sertifikat ke TMS. |
| **Trainers** | `GET/POST` | `/api/v1/lms/trainers` | Data pengajar, jam mengajar & rating evaluasi. |

---

### 5.3 Tahapan Implementasi & Roadmap (Usulan Work Breakdown Structure)

```
Phase 1: Preparation & RFP (Juni 2025)
 ├── Finalisasi RFP ke ILCS & Penetapan Arsitektur
 └── Design UI/UX Component System (Mantine UI)

Phase 2: General Features Core (Juli - Agustus 2025)
 ├── Role, Authority & Audit Trail Management
 ├── Push Notification Engine (Firebase/Socket.io Integration)
 ├── Blast Message Scheduler & Template Manager
 └── Calendar / Agenda View & Survey/Assessment Builder

Phase 3: LMS Enhancement Core (September - Oktober 2025)
 ├── Certificate Management & Auto-notification Expired (H-30)
 ├── Sync Sertifikat ke Talent Management System (TMS)
 └── Internal Trainer Directory, Scorecard & Approval Workflow

Phase 4: QA, Testing & Deployment (November - Desember 2025)
 ├── Load Testing (Support 10.944 Concurrent Users)
 ├── System Integration Testing (SIT) & User Acceptance Testing (UAT)
 └── Rollout & Go-Live
```

---

## 6. Kesimpulan & Rekomendasi Langkah Selanjutnya

1. **Langkah Segera (Immediate Action):**
   - Finalisasi dokumen RFP berdasarkan rincian teknis pada dokumen analisis ini untuk dikirimkan ke pihak ILCS.
   - Menyiapkan *mockup / wireframe* UI untuk komponen baru (Certificate Manager, Internal Trainer Directory, Push Notification Analytics).
2. **Kunci Sukses Implementasi:**
   - Memastikan API integrasi ke Talent Management System (TMS) sudah siap untuk sinkronisasi data sertifikat dan profil trainer.
   - Pengujian beban (*load testing*) untuk pengiriman Blast Message & Push Notification secara simultan ke 10.944 pengguna.
