# 📚 Dokumentasi Lengkap & Arsitektur LMS Portaverse V2 Frontend

Selamat datang di pusat dokumentasi resmi **LMS (Learning Management System) Portaverse V2 Frontend**. Dokumen ini dirancang sebagai panduan komprehensif bagi Developer, Product Manager, Quality Assurance (QA), dan Pengguna Sistem untuk memahami arsitektur, modul, status fitur aktif/non-aktif, serta cara pengoperasian aplikasi.

---

## 🧭 Daftar Isi Dokumentasi

Dokumentasi ini dibagi menjadi beberapa bagian tematik yang dapat diakses secara modular:

1. **[01. Pemetaan Fitur Aktif vs Tidak Aktif](./01_FITUR_AKTIF_DAN_TIDAK_AKTIF.md)**
   - Audit status fungsionalitas seluruh modul (Aktif, Deprecated/Dead Code, Stub/Placeholder, Hidden Routes).
   - Rekomendasi teknis pembersihan dan refactoring codebase.
2. **[02. Modul Learner & User (Pegawai)](./02_MODUL_LEARNER_DAN_USER.md)**
   - Home & Explore (Katalog Kursus, Request Kursus/Kelas, Checkout).
   - Dashboard Pembelajaran (`NewDashboardV3`), Player Materi LMS (`ClassActivity`), Pre-Test, Post-Test, Kuis Harian, Evaluasi Level 1 & Level 3, Inventory & Testimonial.
3. **[03. Modul Admin Corporate University (Corpu) & Super Admin](./03_MODUL_ADMIN_CORPU_DAN_SUPERADMIN.md)**
   - Dashboard Corpu & Course Pool (Manajemen Kursus, Review Procurement, Alokasi Periode, Klaim Kursus Eksternal).
   - Manajemen Kompetensi (Kamus Kompetensi, Level Kompetensi, Grouping).
   - Manajemen Sertifikat, Wallet/Anggaran Pelatihan, Bank Soal Kuis Harian, Kursus Eksternal, dan Gamifikasi.
4. **[04. Modul Vendor & Subkontraktor (Subcon)](./04_MODUL_VENDOR_DAN_SUBCON.md)**
   - Manajemen Profil Mitra, Member/Instruktur, Portofolio Subcon.
   - Pengajuan Kursus Baru, Estimasi/Preview RAB, Revisi & Publikasi Kursus.
   - Authoring Tool: Pembuatan Chapter Materi, Ujian/Kuis, dan Evaluasi Level 3.
   - Alur Lengkap BAST V2 (Berita Acara Serah Terima) dari pengajuan, review/approval hingga cetak dokumen.
5. **[05. Modul Analytics, Reporting & Management Tools](./05_MODUL_ANALYTICS_DAN_MANAGEMENT.md)**
   - Learning Analytics (Dashboard Analitik Pembelajaran, Detail Pegawai, Analitik Kelas/Kursus, Cetak Laporan).
   - Signature Management (Tanda Tangan Digital & Proteksi Keamanan OTP/SMS).
   - Download Manager (Antrean Unduhan Asinkron Berkas Laporan & Sertifikat).
   - Trainer Management (Database Instruktur).
6. **[06. Panduan Pengguna (User SOP) & Developer Technical Guide](./06_PANDUAN_PENGGUNA_DAN_DEVELOPER.md)**
   - Panduan operasional langkah-demi-langkah berdasarkan Peran/Role.
   - Panduan Pengembang (Arsitektur Teknis, Setup Lokal, Proxy Endpoint, State Management, Standar Koding).

---

## 🏗️ Arsitektur Teknologi Frontend

Aplikasi dibangun di atas fondasi teknologi web modern berbasis Single Page Application (SPA):

```
┌─────────────────────────────────────────────────────────────┐
│                       React 18 + Vite                       │
├──────────────────────────────┬──────────────────────────────┤
│ UI Framework & Styling       │ Mantine UI + Tailwind CSS    │
├──────────────────────────────┼──────────────────────────────┤
│ Routing & Auth Guards        │ React Router DOM v6          │
├──────────────────────────────┼──────────────────────────────┤
│ State & API Query Factory    │ TanStack Query (React Query) │
│                              │ + Custom Axios Network Proxy │
├──────────────────────────────┼──────────────────────────────┤
│ Form & Validation            │ React Hook Form + Yup / Zod  │
├──────────────────────────────┼──────────────────────────────┤
│ Rich Text & Media Editing    │ TipTap / Custom RTE          │
└──────────────────────────────┴──────────────────────────────┘
```

---

## 👥 Matriks Hak Akses (Role-Based Access Control / RBAC)

Aplikasi mengimplementasikan RBAC ketat berdasarkan token/cookie pengguna (`getUserCookie()`) dan helper `hasRole()`:

| Kode Role | Nama Peran | Hak Akses Utama |
|---|---|---|
| **`USER`** | Employee / Learner | Akses Home, Explore, Pendaftaran Kelas, Dashboard Belajar, Mengikuti Materi LMS, Mengisi Evaluasi/Rating/Kuis. |
| **`CRPU`** | Corporate University Admin | Mengelola Course Pool, Evaluasi Vendor/Subcon, BAST Approval, Manajemen Kompetensi, Sertifikat, Wallet, Analitik. |
| **`SA`** | Super Admin | Akses administratif penuh termasuk Manajemen Kuis Harian, Konfigurasi Sistem, Signature, dan Sinkronisasi Kursus Eksternal. |
| **`VNDR`** | Vendor (Mitra Lembaga Pelatihan) | Mengelola Profil Lembaga, Member Instruktur, Pengajuan Kursus, Migrasi Kursus, Pengajuan BAST, dan Review Ujian. |
| **`SBCN`** | Subcon (Penyedia Konten / Instruktur) | Mengelola Profil Subcon, Portofolio Proyek, Authoring Materi Kursus (Chapter, Test, Evaluasi Level 3). |

---

## 🌐 Struktur Direktori Proyek

```
src/
├── App.jsx                     # Definisi Master Routing & Role Guards
├── main.jsx                    # Root Application Entry & Providers
├── Components/                 # Reusable UI Components & Layouts
│   ├── Layouts/                # MainLayout, AuthLayout, MobileBanner
│   ├── Navigation/             # NewNavbar, NewSidebar, ActionContainer
│   ├── Modals/                 # ModalPortal, Confirmation Modals
│   ├── Table/                  # Generic Data Tables & Pagination
│   └── Cards/                  # Course Cards, Status Badges
├── Configs/                    # App Constants, Color Palettes, Configurations
├── Mocks/                      # Mock Data untuk Development & Staging
├── Modules/                    # Domain Features (22 Modul Bisnis)
├── Networks/                   # API Factory, Axios Clients & Endpoint Definitions
├── Stores/                     # Global State Management
└── Utils/                      # Helpers, Custom Hooks, Formatter & Validations
```
