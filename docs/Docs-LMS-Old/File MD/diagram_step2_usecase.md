# 📊 Diagram Step 2 — Use Case Diagram
## LMS Portaverse v2

---

## Definisi Aktor

| Aktor | Kode Role | Deskripsi |
|---|---|---|
| **Peserta** | — | Pegawai PT Pelindo yang belajar melalui platform |
| **CRPU** | `CRPU` | Admin Course Pool — mengelola dan mereview kursus |
| **Vendor** | `VNDR` | Penyedia kursus eksternal — mengajukan kursus |
| **Subcon** | `SBCN` | Subkontraktor — membuat materi & trainer kursus |
| **SA** | `SA` | Super Admin / HQ — akses penuh semua fitur |
| **Approver** | — | Pejabat yang menyetujui dokumen BAST (Pemeriksa/Approver) |

---

## UC 1 — Autentikasi & Manajemen Akses

```mermaid
graph LR
    PESERTA(["👤 Peserta"])
    CRPU(["🏢 CRPU"])
    VENDOR(["👔 Vendor"])
    SUBCON(["🏭 Subcon"])
    SA(["🔑 SA"])

    subgraph SYS ["🖥️ Sistem LMS — Autentikasi"]
        UC1["Login via SSO"]
        UC2["Redirect ke auth-frontend"]
        UC3["Validasi Kredensial Perusahaan"]
        UC4["Generate Token Akses"]
        UC5["Simpan Token di Cookie"]
        UC6["Routing Berdasarkan Role"]
        UC7["Logout & Hapus Token"]
    end

    PESERTA --> UC1
    CRPU --> UC1
    VENDOR --> UC1
    SUBCON --> UC1
    SA --> UC1

    UC1 -.->|include| UC2
    UC2 -.->|include| UC3
    UC3 -.->|include| UC4
    UC4 -.->|include| UC5
    UC5 -.->|include| UC6
    UC1 -.->|include| UC7

    style SYS fill:#EBF5FB,stroke:#2E86C1
```

---

## UC 2 — Modul Pembelajaran Peserta

```mermaid
graph LR
    PESERTA(["👤 Peserta"])
    CRPU(["🏢 CRPU"])

    subgraph SYS ["🖥️ Sistem — Pembelajaran & Katalog"]
        direction TB

        subgraph EXPLORE ["Explore & Enrollment"]
            UC1["Cari Kursus"]
            UC2["Filter Kursus"]
            UC3["Lihat Detail Kursus"]
            UC4["Checkout / Beli Kursus"]
            UC5["Bayar dengan Wallet"]
            UC6["Klaim Kursus Eksternal"]
        end

        subgraph BELAJAR ["Proses Belajar"]
            UC7["Akses Dashboard Belajar"]
            UC8["Kerjakan Pre-Test"]
            UC9["Tonton Materi / Chapter"]
            UC10["Kerjakan Post-Test"]
            UC11["Isi Evaluasi Level 1"]
            UC12["Lihat Nilai & Progress"]
        end

        subgraph HASIL ["Hasil Belajar"]
            UC13["Unduh Sertifikat"]
            UC14["Lihat Riwayat Kursus"]
            UC15["Rating Kursus"]
        end

        subgraph ADMIN_KELAS ["Administrasi Kelas"]
            UC16["Setujui Pendaftaran Peserta"]
            UC17["Lihat Daftar Peserta Kelas"]
        end
    end

    PESERTA --> UC1
    PESERTA --> UC3
    PESERTA --> UC4
    PESERTA --> UC6
    PESERTA --> UC7
    PESERTA --> UC9
    PESERTA --> UC11
    PESERTA --> UC12
    PESERTA --> UC13
    PESERTA --> UC14
    PESERTA --> UC15

    CRPU --> UC16
    CRPU --> UC17

    UC1 -.->|include| UC2
    UC4 -.->|include| UC5
    UC7 -.->|extend| UC8
    UC9 -.->|include| UC12
    UC10 -.->|extend| UC8

    style SYS fill:#EAFAF1,stroke:#1E8449
```

---

## UC 3 — Modul CRPU (Course Pool Management)

```mermaid
graph LR
    CRPU(["🏢 CRPU"])
    SA(["🔑 SA"])

    subgraph SYS ["🖥️ Sistem — Course Pool Admin"]
        direction TB

        subgraph KURSUS ["Manajemen Kursus"]
            UC1["Lihat Daftar Semua Kursus"]
            UC2["Filter & Cari Kursus"]
            UC3["Lihat Detail Kursus & Kelas"]
            UC4["Edit Informasi Kursus"]
            UC5["Approve / Reject Peserta"]
        end

        subgraph KALENDER ["Kalender & Jadwal"]
            UC6["Lihat Kalender Kursus"]
            UC7["Filter Kursus by Bulan"]
            UC8["Lihat Detail Kelas dari Kalender"]
        end

        subgraph REVIEW ["Review Pengajuan Vendor"]
            UC9["Terima Pengajuan Kursus Vendor"]
            UC10["Review Informasi Pengajuan"]
            UC11["Kirim Catatan Revisi"]
            UC12["Publikasi Kursus 3 Langkah"]
        end

        subgraph BAST_CRPU ["Manajemen BAST"]
            UC13["Buat Dokumen BAST"]
            UC14["Monitor Status BAST per Cost Center"]
            UC15["Download ZIP BAST"]
        end

        subgraph KOMPETENSI ["Data Master"]
            UC16["Buat Kelompok Kompetensi"]
            UC17["Buat Kompetensi Bulk"]
            UC18["Kelola Template Sertifikat"]
        end
    end

    CRPU --> UC1
    CRPU --> UC3
    CRPU --> UC4
    CRPU --> UC5
    CRPU --> UC6
    CRPU --> UC9
    CRPU --> UC10
    CRPU --> UC11
    CRPU --> UC12
    CRPU --> UC13
    CRPU --> UC14
    CRPU --> UC15
    CRPU --> UC16
    CRPU --> UC17
    CRPU --> UC18

    SA --> UC1
    SA --> UC12
    SA --> UC14

    UC1 -.->|include| UC2
    UC9 -.->|include| UC10
    UC10 -.->|extend| UC11
    UC10 -.->|extend| UC12
    UC12 -.->|include| UC9

    style SYS fill:#FEF9E7,stroke:#B7950B
```

---

## UC 4 — Modul Vendor Management

```mermaid
graph LR
    VENDOR(["👔 Vendor"])
    CRPU(["🏢 CRPU"])

    subgraph SYS ["🖥️ Sistem — Vendor Management"]
        direction TB

        subgraph DASHBOARD ["Dashboard Vendor"]
            UC1["Lihat Dashboard Vendor"]
            UC2["Lihat Statistik Kursus"]
            UC3["Edit Banner Vendor"]
        end

        subgraph PENGAJUAN ["Pengajuan Kursus"]
            UC4["Buat Pengajuan Kursus Baru"]
            UC5["Isi Step 1: Info Pengajuan"]
            UC6["Isi Step 2: Info Kursus"]
            UC7["Isi Step 3: Info Batch"]
            UC8["Isi Step 4: Detail Kelas"]
            UC9["Isi Step 5: Atribut Kelas"]
            UC10["Step 6: Preview & Submit"]
        end

        subgraph REVISI ["Revisi Kursus"]
            UC11["Buka Kursus yang Direvisi"]
            UC12["Edit Informasi Kursus"]
            UC13["Re-submit setelah Revisi"]
        end

        subgraph PUBLIKASI ["Publikasi Kursus"]
            UC14["Step 1: Review Pengajuan"]
            UC15["Step 2: Review Kursus"]
            UC16["Step 3: Review Kelas"]
            UC17["Klik Publish Final"]
        end

        subgraph BAST_VENDOR ["BAST Vendor"]
            UC18["Lihat BAST per Cost Center"]
            UC19["Upload Revisi Dokumen BAST"]
            UC20["Download ZIP Dokumen BAST"]
        end

        subgraph MIGRASI ["Migrasi Kursus"]
            UC21["Pilih Kursus Lama"]
            UC22["Mapping ke Topik Baru 2025"]
            UC23["Submit Migrasi"]
        end

        subgraph SUBCON_MGMT ["Manajemen Subcon"]
            UC24["Buat Subcon Baru"]
            UC25["Lihat Daftar Subcon"]
        end
    end

    VENDOR --> UC1
    VENDOR --> UC3
    VENDOR --> UC4
    VENDOR --> UC11
    VENDOR --> UC18
    VENDOR --> UC19
    VENDOR --> UC20
    VENDOR --> UC21
    VENDOR --> UC24

    CRPU --> UC14
    CRPU --> UC17

    UC4 -.->|include| UC5
    UC5 -.->|include| UC6
    UC6 -.->|include| UC7
    UC7 -.->|include| UC8
    UC8 -.->|include| UC9
    UC9 -.->|include| UC10
    UC11 -.->|include| UC12
    UC12 -.->|include| UC13
    UC14 -.->|include| UC15
    UC15 -.->|include| UC16
    UC16 -.->|include| UC17
    UC21 -.->|include| UC22
    UC22 -.->|include| UC23

    style SYS fill:#F4ECF7,stroke:#7D3C98
```

---

## UC 5 — Modul Subcon Management

```mermaid
graph LR
    SUBCON(["🏭 Subcon"])
    CRPU(["🏢 CRPU"])
    VENDOR(["👔 Vendor"])

    subgraph SYS ["🖥️ Sistem — Subcon Management"]
        direction TB

        subgraph PROFIL ["Profil & Dashboard"]
            UC1["Lihat Dashboard Subcon"]
            UC2["Edit Banner Subcon"]
            UC3["Lihat & Edit Profil Subcon"]
            UC4["Tambah Portofolio"]
            UC5["Upload Galeri Foto"]
        end

        subgraph TRAINER ["Manajemen Trainer"]
            UC6["Tambah Trainer Internal"]
            UC7["Tambah Trainer Eksternal"]
            UC8["Lihat Daftar Trainer"]
        end

        subgraph MATERI ["Pembuatan Materi"]
            UC9["Buat Chapter Materi"]
            UC10["Susun Urutan Chapter Drag & Drop"]
            UC11["Edit Konten Chapter"]
            UC12["Hapus Chapter"]
        end

        subgraph TEST ["Pembuatan Test"]
            UC13["Buat Soal Pre-Test"]
            UC14["Buat Soal Post-Test"]
            UC15["Tambah Soal Pilihan Ganda"]
            UC16["Tambah Soal Essay"]
            UC17["Tambah Soal Upload File"]
            UC18["Set Passing Grade & Durasi"]
        end

        subgraph ADMIN_SUBCON ["Admin Subcon"]
            UC19["Buat Subcon Baru"]
            UC20["Lihat Semua Subcon"]
            UC21["Lihat Evaluasi Subcon"]
        end
    end

    SUBCON --> UC1
    SUBCON --> UC2
    SUBCON --> UC3
    SUBCON --> UC4
    SUBCON --> UC5
    SUBCON --> UC6
    SUBCON --> UC7
    SUBCON --> UC9
    SUBCON --> UC13
    SUBCON --> UC14

    CRPU --> UC19
    CRPU --> UC20
    CRPU --> UC21
    VENDOR --> UC19

    UC6 -.->|extend| UC7
    UC9 -.->|include| UC10
    UC9 -.->|include| UC11
    UC13 -.->|extend| UC15
    UC13 -.->|extend| UC16
    UC13 -.->|extend| UC17
    UC13 -.->|include| UC18

    style SYS fill:#FEF5E7,stroke:#D68910
```

---

## UC 6 — Modul Administrasi & Analytics (SA / CRPU)

```mermaid
graph LR
    SA(["🔑 SA"])
    CRPU(["🏢 CRPU"])

    subgraph SYS ["🖥️ Sistem — Administrasi & Analytics"]
        direction TB

        subgraph ANALYTICS ["Analytics"]
            UC1["Lihat Dashboard Analytics"]
            UC2["Lihat Summary Pengguna"]
            UC3["Lihat Daftar Kursus Published"]
            UC4["Lihat Daftar Peserta Kelas"]
            UC5["Lihat Detail Analitik Per Kursus"]
            UC6["Cetak Laporan Analitik"]
        end

        subgraph WALLET ["Wallet Management"]
            UC7["Lihat Dashboard Wallet"]
            UC8["Buat Group / Corporate Wallet"]
            UC9["Lihat Individual Wallet"]
            UC10["Edit Saldo Pegawai"]
            UC11["Bulk Update Saldo"]
            UC12["Download E-Statement"]
        end

        subgraph GAMIFIKASI ["Gamification Centre"]
            UC13["Atur Poin Knowledge Gamification"]
            UC14["Atur Poin Learning Gamification"]
            UC15["Lihat Leaderboard"]
        end

        subgraph QUIZ ["Daily Quiz"]
            UC16["Buat Koleksi Kuis"]
            UC17["Buat Soal Quiz"]
            UC18["Lihat Statistik Kuis"]
        end

        subgraph DOWNLOAD ["Download Manager"]
            UC19["Download Data Jabatan & Unit"]
            UC20["Download Data Kursus"]
            UC21["Download Data Peserta"]
            UC22["Download Learning Hour"]
            UC23["Download Data Evaluasi"]
        end

        subgraph SIGNATURE ["Signature Management"]
            UC24["Lihat Daftar E-Signature"]
            UC25["Tambah E-Signature Pegawai"]
            UC26["Edit E-Signature via Token & PIN"]
        end

        subgraph HQ ["HQ Management"]
            UC27["Lihat User Management HQ"]
            UC28["Lihat Course Management HQ"]
            UC29["Lihat Course Need Analysis"]
        end
    end

    SA --> UC1
    SA --> UC5
    SA --> UC7
    SA --> UC8
    SA --> UC11
    SA --> UC13
    SA --> UC15
    SA --> UC16
    SA --> UC19
    SA --> UC24
    SA --> UC25
    SA --> UC27
    SA --> UC28
    SA --> UC29

    CRPU --> UC1
    CRPU --> UC3
    CRPU --> UC4
    CRPU --> UC6
    CRPU --> UC7
    CRPU --> UC9
    CRPU --> UC10
    CRPU --> UC12
    CRPU --> UC16
    CRPU --> UC17
    CRPU --> UC19
    CRPU --> UC24

    UC2 -.->|include| UC1
    UC5 -.->|extend| UC3
    UC10 -.->|extend| UC11
    UC22 -.->|include| UC20

    style SYS fill:#EAFAF1,stroke:#1E8449
```

---

## UC 7 — Proses BAST (Multi-Aktor)

```mermaid
graph LR
    CRPU(["🏢 CRPU"])
    VENDOR(["👔 Vendor"])
    PEMERIKSA1(["🔍 Pemeriksa 1"])
    PEMERIKSA2(["🔍 Pemeriksa 2"])
    APPROVER1(["✅ Approver 1"])
    APPROVER2(["✅ Approver 2"])

    subgraph SYS ["🖥️ Sistem — Proses BAST"]
        direction TB
        UC1["Buat Dokumen BAST"]
        UC2["Lihat Status BAST per Cost Center"]
        UC3["Upload Dokumen Revisi"]
        UC4["Review Dokumen BAST - Pemeriksa 1"]
        UC5["Setujui BAST - Pemeriksa 1"]
        UC6["Kembalikan BAST - Pemeriksa 1"]
        UC7["Review Dokumen BAST - Pemeriksa 2"]
        UC8["Setujui BAST - Pemeriksa 2"]
        UC9["Kembalikan BAST - Pemeriksa 2"]
        UC10["Approve BAST - Approver 1"]
        UC11["Tolak / Kembalikan - Approver 1"]
        UC12["Approve Final BAST - Approver 2"]
        UC13["Tolak / Kembalikan - Approver 2"]
        UC14["Download ZIP Dokumen BAST"]
        UC15["Monitor Status BAST Dashboard"]
    end

    CRPU --> UC1
    CRPU --> UC2
    CRPU --> UC15
    CRPU --> UC14

    VENDOR --> UC2
    VENDOR --> UC3
    VENDOR --> UC14

    PEMERIKSA1 --> UC4
    PEMERIKSA1 --> UC5
    PEMERIKSA1 --> UC6

    PEMERIKSA2 --> UC7
    PEMERIKSA2 --> UC8
    PEMERIKSA2 --> UC9

    APPROVER1 --> UC10
    APPROVER1 --> UC11

    APPROVER2 --> UC12
    APPROVER2 --> UC13

    UC1 -.->|include| UC2
    UC6 -.->|extend| UC3
    UC9 -.->|extend| UC3
    UC11 -.->|extend| UC3
    UC13 -.->|extend| UC3
    UC12 -.->|include| UC14

    style SYS fill:#FDEDEC,stroke:#C0392B
```

---

## Matriks Hak Akses Aktor vs Use Case (RACI)

| Use Case | Peserta | CRPU | Vendor | Subcon | SA | Approver |
|---|:---:|:---:|:---:|:---:|:---:|:---:|
| Login via SSO | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Explore & Beli Kursus | ✅ | — | — | — | ✅ | — |
| Belajar (Chapter, Test) | ✅ | — | — | — | — | — |
| Unduh Sertifikat | ✅ | — | — | — | — | — |
| Review Pengajuan Kursus | — | ✅ | — | — | ✅ | — |
| Publikasi Kursus | — | ✅ | — | — | ✅ | — |
| Ajukan Kursus (6 Langkah) | — | — | ✅ | — | — | — |
| Buat Subcon | — | ✅ | ✅ | — | ✅ | — |
| Buat Chapter/Materi | — | — | — | ✅ | — | — |
| Buat Soal Test | — | — | — | ✅ | — | — |
| Tambah Trainer | — | — | — | ✅ | — | — |
| Buat BAST | — | ✅ | — | — | ✅ | — |
| Review BAST | — | — | — | — | — | ✅ |
| Approve BAST Final | — | — | — | — | — | ✅ |
| Dashboard Analytics | — | ✅ | — | — | ✅ | — |
| Kelola Wallet | — | ✅ | — | — | ✅ | — |
| Download Manager | — | ✅ | — | — | ✅ | — |
| Gamification Centre | — | ✅ | — | — | ✅ | — |
| Daily Quiz Management | — | ✅ | — | — | ✅ | — |
| Signature Management | — | ✅ | — | — | ✅ | — |
| HQ Management | — | — | — | — | ✅ | — |
