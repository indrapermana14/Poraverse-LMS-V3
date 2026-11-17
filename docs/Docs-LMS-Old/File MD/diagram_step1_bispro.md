# 📊 Diagram Step 1 — Business Process Diagram (BPD)
## LMS Portaverse v2

> Dibuat berdasarkan analisis bispro modul-modul LMS Portaverse v2.
> Menggunakan **Mermaid Flowchart** untuk visualisasi proses bisnis.

---

## BPD 1 — Proses Autentikasi & Hak Akses

```mermaid
flowchart TD
    A([Pengguna Buka Aplikasi]) --> B{Sudah Login?}
    B -- Tidak --> C[Redirect ke SSO / auth-frontend :3000]
    C --> D[Input Username & Password Perusahaan]
    D --> E{Kredensial Valid?}
    E -- Tidak --> F[Tampil Pesan Error] --> D
    E -- Ya --> G[SSO Generate Token]
    G --> H[Token Disimpan di Cookie]
    H --> I{Cek Role Pengguna}

    B -- Ya --> I

    I -- Peserta/Pekerja --> J[Dashboard Belajar /new-dashboard]
    I -- CRPU --> K[Course Pool /course-pool]
    I -- Vendor --> L[Vendor Management /vendor-management]
    I -- Subcon --> M[Subcon Management /subcon-management]
    I -- SA --> N[HQ & Analytics /hq]

    J & K & L & M & N --> O([Pengguna Mengakses Fitur])

    style A fill:#4A90D9,color:#fff
    style O fill:#27AE60,color:#fff
    style F fill:#E74C3C,color:#fff
```

---

## BPD 2 — Proses Pembelajaran Peserta (End-to-End)

```mermaid
flowchart TD
    A([Peserta Login]) --> B[Buka Halaman Explore]
    B --> C[Cari / Filter Kursus]
    C --> D[Lihat Detail Kursus]
    D --> E{Kursus Gratis?}

    E -- Ya --> F[Langsung Enroll / Checkout Gratis]
    E -- Tidak --> G{Punya Wallet?}

    G -- Tidak --> H[Hubungi Admin untuk Top Up Wallet]
    H --> G
    G -- Ya --> I[Pilih Metode Pembayaran Wallet]
    I --> J{Admin Approval Diperlukan?}

    J -- Ya --> K[Kirim Request ke Admin CRPU]
    K --> L{Admin Setuju?}
    L -- Tidak --> M[Ditolak — Notifikasi ke Peserta]
    L -- Ya --> N[Status: Terdaftar]
    J -- Tidak --> N

    F --> N

    N --> O[Akses Kursus di Dashboard Belajar]
    O --> P{Ada Pre-Test?}
    P -- Ya --> Q[Kerjakan Pre-Test]
    Q --> R{Lulus Pre-Test?}
    R -- Tidak --> S[Boleh Lanjut sesuai Policy]
    R -- Ya --> S
    P -- Tidak --> S

    S --> T[Belajar Chapter per Chapter]
    T --> U{Ada Post-Test?}
    U -- Ya --> V[Kerjakan Post-Test]
    V --> W{Lulus?}
    W -- Tidak --> X[Retake sesuai Batas]
    X --> V
    W -- Ya --> Y
    U -- Tidak --> Y

    Y --> Z[Isi Evaluasi Level 1]
    Z --> AA{BAST Diperlukan?}
    AA -- Ya --> AB[Tunggu BAST Selesai]
    AA -- Tidak --> AC
    AB --> AC[Kursus Selesai — Sertifikat Tersedia]
    AC --> AD([Peserta Mendapat Sertifikat])

    style A fill:#4A90D9,color:#fff
    style AD fill:#27AE60,color:#fff
    style M fill:#E74C3C,color:#fff
```

---

## BPD 3 — Proses Pengajuan & Publikasi Kursus (Vendor → CRPU)

```mermaid
flowchart LR
    subgraph VENDOR ["👔 VENDOR"]
        V1([Vendor Login]) --> V2[Buka Pengajuan Kursus]
        V2 --> V3[Step 1: Info Pengajuan]
        V3 --> V4[Step 2: Info Kursus]
        V4 --> V5[Step 3: Informasi Batch]
        V5 --> V6[Step 4: Detail Kelas]
        V6 --> V7[Step 5: Atribut Kelas]
        V7 --> V8[Step 6: Preview & Submit]
        V8 --> V9[Status: DRAFT]
    end

    subgraph CRPU ["🏢 CRPU / ADMIN"]
        C1[Terima Notifikasi Pengajuan] --> C2{Review Pengajuan}
        C2 -- Revisi --> C3[Kirim Catatan Revisi ke Vendor]
        C2 -- Setuju --> C4[Proses Publikasi]
        C4 --> C5[Step 1: Review Pengajuan]
        C5 --> C6[Step 2: Review Kursus]
        C6 --> C7[Step 3: Review Kelas]
        C7 --> C8[Klik PUBLISH]
        C8 --> C9[Status: PUBLISHED]
    end

    subgraph SISTEM ["🖥️ SISTEM"]
        S1[Kursus Tampil di Katalog Explore]
        S2[Peserta Bisa Mendaftar]
    end

    V9 --> C1
    C3 --> V2
    C9 --> S1
    S1 --> S2

    style VENDOR fill:#EBF5FB,stroke:#2E86C1
    style CRPU fill:#EAFAF1,stroke:#1E8449
    style SISTEM fill:#FEF9E7,stroke:#B7950B
```

---

## BPD 4 — Proses Manajemen Subcon & Pembuatan Materi Kursus

```mermaid
flowchart TD
    subgraph VENDOR_OR_CRPU ["👔 Vendor / CRPU"]
        A1([Buat Subcon Baru]) --> A2[Isi 5 Seksi Form]
        A2 --> A3[Submit → POST /course/subcon]
        A3 --> A4[Subcon Terdaftar di Sistem]
    end

    subgraph SUBCON ["🏭 Subcon"]
        B1([Login sebagai SBCN]) --> B2[Akses Dashboard Subcon]
        B2 --> B3[Tambah Trainer]
        B3 --> B4{Trainer Internal atau Eksternal?}
        B4 -- Internal --> B5[Pilih dari Employee Directory]
        B4 -- Eksternal --> B6[Isi Form + NPWP + Rekening Bank]
        B5 & B6 --> B7[Submit Trainer]

        B2 --> B8[Buat Chapter Materi]
        B8 --> B9[Drag & Drop Urutan Chapter]
        B9 --> B10[Isi Konten per Chapter]

        B2 --> B11[Buat Soal Test]
        B11 --> B12{Tipe Soal?}
        B12 -- Pilihan Ganda --> B13[Isi Opsi + Tandai Jawaban]
        B12 -- Essay --> B14[Isi Pertanyaan Essay]
        B12 -- Upload --> B15[Konfigurasi Upload File]
        B13 & B14 & B15 --> B16[Soal Tersimpan di Bank]
    end

    A4 --> B1

    style VENDOR_OR_CRPU fill:#EBF5FB,stroke:#2E86C1
    style SUBCON fill:#FEF5E7,stroke:#D68910
```

---

## BPD 5 — Proses Administrasi BAST (Berita Acara Serah Terima)

```mermaid
flowchart TD
    A([Kelas Selesai Dilaksanakan]) --> B[CRPU Buka Manajemen BAST]
    B --> C[Cek Kelas yang Memerlukan BAST]
    C --> D{BAST Sudah Dibuat?}
    D -- Belum --> E[Buat BAST untuk Cost Center terkait]
    D -- Sudah --> F

    E --> F[Status: Menunggu Pemeriksa 1]
    F --> G{Pemeriksa 1 Review}
    G -- Kembalikan --> H[Status: Dikembalikan]
    H --> I[Vendor / CRPU Revisi Dokumen]
    I --> F

    G -- Setuju --> J[Status: Menunggu Pemeriksa 2]
    J --> K{Pemeriksa 2 Review}
    K -- Kembalikan --> H
    K -- Setuju --> L[Status: Menunggu Approver 1]

    L --> M{Approver 1 Review}
    M -- Kembalikan --> H
    M -- Setuju --> N[Status: Menunggu Approver 2]

    N --> O{Approver 2 / Final Approver}
    O -- Kembalikan --> H
    O -- Setuju --> P[Status: SELESAI ✅]

    P --> Q[Download ZIP Dokumen BAST]
    Q --> R([Proses BAST Selesai])

    style A fill:#4A90D9,color:#fff
    style P fill:#27AE60,color:#fff
    style R fill:#27AE60,color:#fff
    style H fill:#E74C3C,color:#fff
```

---

## BPD 6 — Proses Wallet & Pembayaran Kursus

```mermaid
flowchart TD
    subgraph ADMIN ["🏢 Admin CRPU/SA"]
        AA1[Buat Group / Corporate Wallet] --> AA2[Set Saldo Awal]
        AA2 --> AA3[Assign Admin Wallet]
        AA3 --> AA4[Wallet Aktif]
        AA5[Edit Saldo Individual Wallet]
    end

    subgraph PESERTA ["👤 Peserta"]
        P1([Pilih Kursus di Explore]) --> P2{Kursus Berbayar?}
        P2 -- Tidak --> P3[Enroll Gratis]
        P2 -- Ya --> P4{Tipe Pembayaran?}
        P4 -- Individual Wallet --> P5[Bayar dari Saldo Pribadi]
        P4 -- Group Wallet --> P6[Bayar dari Wallet Grup]
        P4 -- Corporate --> P7[Bayar dari Corporate Wallet]
        P5 & P6 & P7 --> P8{Saldo Cukup?}
        P8 -- Tidak --> P9[Minta Top Up ke Admin]
        P9 --> AA5
        AA5 --> P8
        P8 -- Ya --> P10[Transaksi Berhasil]
        P3 & P10 --> P11([Akses Kursus Terbuka])
    end

    AA4 --> P6
    AA4 --> P7

    style ADMIN fill:#EAFAF1,stroke:#1E8449
    style PESERTA fill:#EBF5FB,stroke:#2E86C1
```

---

## Ringkasan Proses Bisnis Utama

| # | Proses Bisnis | Aktor Utama | Output |
|---|---|---|---|
| 1 | Autentikasi & Akses | Semua Pengguna | Token + Role-based Access |
| 2 | Pembelajaran Peserta | Peserta, Admin | Sertifikat Kelulusan |
| 3 | Pengajuan & Publikasi Kursus | Vendor, CRPU | Kursus Published |
| 4 | Pembuatan Materi Kursus | Subcon, Vendor | Chapter + Soal Tersedia |
| 5 | Administrasi BAST | CRPU, Vendor, Approver | Dokumen BAST Selesai |
| 6 | Wallet & Pembayaran | Peserta, Admin | Akses Kursus Terbuka |
