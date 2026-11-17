# 📊 Diagram Step 3 — Activity Diagram Part 1
## LMS Portaverse v2

> **Scope Part 1:** Autentikasi, Explore & Checkout, Proses Belajar, Pengajuan Kursus Vendor

---

## AD 1 — Autentikasi & Login via SSO

```mermaid
flowchart TD
    START(["⚫ Start"]) --> A1

    subgraph PENGGUNA ["👤 Pengguna"]
        A1["Buka URL Aplikasi LMS\n:3002"]
        A3["Input Username & Password\nKredensial Perusahaan"]
        A4["Klik Login"]
        A_DONE(["✅ Akses Aplikasi"])
    end

    subgraph SSO ["🔐 SSO / auth-frontend :3000"]
        B1["Tampilkan Halaman Login"]
        B2{Validasi\nKredensial}
        B3["Generate JWT Token"]
        B_ERR["Tampil Pesan Error\nKredensial Salah"]
    end

    subgraph SISTEM ["🖥️ Sistem LMS"]
        C1{Cek Token\ndi Cookie}
        C2["Parse Role dari Token"]
        C3{Routing\nBerdasarkan Role}
        C4["/new-dashboard\n(Peserta)"]
        C5["/course-pool\n(CRPU)"]
        C6["/vendor-management\n(Vendor)"]
        C7["/subcon-management\n(Subcon)"]
        C8["/hq\n(SA)"]
    end

    START --> C1
    C1 -- Token Valid --> C2
    C1 -- Tidak Ada Token --> B1
    B1 --> A3
    A3 --> A4 --> B2
    B2 -- Gagal --> B_ERR --> A3
    B2 -- Berhasil --> B3
    B3 --> C2
    C2 --> C3
    C3 -- Peserta --> C4
    C3 -- CRPU --> C5
    C3 -- Vendor --> C6
    C3 -- Subcon --> C7
    C3 -- SA --> C8
    C4 & C5 & C6 & C7 & C8 --> A_DONE

    style START fill:#2C3E50,color:#fff
    style A_DONE fill:#27AE60,color:#fff
    style B_ERR fill:#E74C3C,color:#fff
```

---

## AD 2 — Explore & Checkout Kursus

```mermaid
flowchart TD
    START(["⚫ Start"]) --> A1

    subgraph PESERTA ["👤 Peserta"]
        A1["Buka Halaman Explore"]
        A2["Cari / Filter Kursus"]
        A3["Pilih Kursus"]
        A4["Lihat Detail Kursus"]
        A5{Ingin\nMendaftar?}
        A6["Klik Checkout / Enroll"]
        A7{Pilih Metode\nPembayaran}
        A8["Bayar Individual Wallet"]
        A9["Bayar Group / Corp Wallet"]
        A10["Gratis / Tanpa Bayar"]
        A11{Konfirmasi\nPembayaran}
        A12(["✅ Kursus Terdaftar"])
        A_CANCEL(["❌ Batal"])
        A13["Tunggu Persetujuan Admin"]
    end

    subgraph SISTEM ["🖥️ Sistem"]
        S1["Tampil Katalog Kursus\n(Filter: Kategori, Harga, Level)"]
        S2["Tampil Detail:\nDeskripsi, Jadwal, Harga, Trainer"]
        S3{Kursus\nGratis?}
        S4{Admin\nApproval?}
        S5["Kurangi Saldo Wallet"]
        S6["Update Status: TERDAFTAR"]
        S7["Kirim Notifikasi ke Peserta"]
    end

    subgraph ADMIN ["🏢 Admin CRPU"]
        AD1{Review\nPendaftaran}
        AD2["Setujui Pendaftaran"]
        AD3["Tolak Pendaftaran"]
    end

    START --> A1 --> A2
    A2 --> S1 --> A3
    A3 --> S2 --> A4
    A4 --> A5
    A5 -- Tidak --> A_CANCEL
    A5 -- Ya --> A6
    A6 --> S3
    S3 -- Ya --> A10 --> S4
    S3 -- Tidak --> A7
    A7 -- Individual --> A8 --> A11
    A7 -- Group/Corp --> A9 --> A11
    A11 -- Batal --> A_CANCEL
    A11 -- Konfirmasi --> S5 --> S4
    A10 --> S4
    S4 -- Tidak Perlu --> S6
    S4 -- Diperlukan --> A13
    A13 --> AD1
    AD1 -- Setuju --> AD2 --> S6
    AD1 -- Tolak --> AD3
    AD3 --> A_CANCEL
    S6 --> S7 --> A12

    style START fill:#2C3E50,color:#fff
    style A12 fill:#27AE60,color:#fff
    style A_CANCEL fill:#E74C3C,color:#fff
```

---

## AD 3 — Proses Belajar End-to-End (Learning Journey)

```mermaid
flowchart TD
    START(["⚫ Start — Kursus Terdaftar"]) --> A1

    subgraph PESERTA ["👤 Peserta"]
        A1["Buka Dashboard Belajar\n/new-dashboard"]
        A2["Pilih Kursus yang Diikuti"]
        A3{Ada\nPre-Test?}
        A4["Kerjakan Pre-Test"]
        A5{Lulus\nPre-Test?}
        A6["Akses Materi Chapter"]
        A7["Baca / Tonton Materi"]
        A8{Semua Chapter\nSelesai?}
        A9{Ada\nPost-Test?}
        A10["Kerjakan Post-Test"]
        A11{Lulus\nPost-Test?}
        A12{Masih Ada\nKesempatan Retake?}
        A13["Isi Evaluasi Level 1\n(Kuesioner Kepuasan)"]
        A14["Beri Rating Kursus"]
        A15(["✅ Kursus Selesai"])
        A_GAGAL(["❌ Tidak Lulus — Kursus Berakhir"])
    end

    subgraph SISTEM ["🖥️ Sistem"]
        S1["Tampil Progress Belajar"]
        S2["Simpan Progress Chapter"]
        S3["Hitung Nilai Pre-Test"]
        S4["Hitung Nilai Post-Test"]
        S5{BAST\nDiperlukan?}
        S6["Tunggu Proses BAST Selesai"]
        S7["Generate Sertifikat"]
        S8["Update Status:\nKURSUS SELESAI"]
    end

    START --> A1 --> A2
    A2 --> S1 --> A3
    A3 -- Tidak --> A6
    A3 -- Ya --> A4
    A4 --> S3 --> A5
    A5 -- Lulus --> A6
    A5 -- Tidak Lulus --> A6

    A6 --> A7
    A7 --> S2 --> A8
    A8 -- Belum --> A6
    A8 -- Selesai --> A9
    A9 -- Tidak --> A13
    A9 -- Ya --> A10
    A10 --> S4 --> A11
    A11 -- Lulus --> A13
    A11 -- Tidak Lulus --> A12
    A12 -- Masih Ada --> A10
    A12 -- Habis --> A_GAGAL

    A13 --> A14
    A14 --> S5
    S5 -- Ya --> S6 --> S7
    S5 -- Tidak --> S7
    S7 --> S8 --> A15

    style START fill:#2C3E50,color:#fff
    style A15 fill:#27AE60,color:#fff
    style A_GAGAL fill:#E74C3C,color:#fff
```

---

## AD 4 — Pengajuan Kursus oleh Vendor (6 Langkah)

```mermaid
flowchart TD
    START(["⚫ Start"]) --> A1

    subgraph VENDOR ["👔 Vendor"]
        A1["Buka Menu 'Pengajuan Kursus'"]
        A2["Step 1 — Informasi Pengajuan\n(Judul, Deskripsi, Tujuan)"]
        A3{Validasi\nStep 1}
        A4["Step 2 — Informasi Kursus\n(Kategori, Learning Outcome, Metode)"]
        A5{Validasi\nStep 2}
        A6["Step 3 — Informasi Batch\n(Tanggal, Jumlah Batch)"]
        A7{Validasi\nStep 3}
        A8["Step 4 — Detail Kelas\n(Jadwal, Lokasi, Kapasitas, Harga)"]
        A9{Validasi\nStep 4}
        A10["Step 5 — Atribut Kelas\n(Kompetensi, Target, Metode, BAST, Test)"]
        A11{Validasi\nStep 5}
        A12["Step 6 — Preview & Submit\n(Review semua informasi)"]
        A13{Konfirmasi\nSubmit?}
        A14["Kursus Disubmit"]
        A_BATAL(["❌ Batal / Simpan Draft"])
    end

    subgraph SISTEM ["🖥️ Sistem"]
        S1["Simpan Data Step (Auto-save)"]
        S2["Validasi Semua Field Wajib"]
        S3["Ubah Status → DRAFT"]
        S4["Kirim Notifikasi ke CRPU"]
    end

    subgraph CRPU ["🏢 CRPU / Admin"]
        C1["Terima Notifikasi Pengajuan Baru"]
        C2{Review\nPengajuan}
        C3["Kirim Catatan Revisi ke Vendor"]
        C4["Lanjut ke Proses Publikasi"]
        C5(["✅ Kursus Menunggu Publikasi"])
        C_REVISI(["🔄 Vendor Melakukan Revisi"])
    end

    START --> A1 --> A2
    A2 --> S1 --> A3
    A3 -- Tidak Valid --> A2
    A3 -- Valid --> A4
    A4 --> S1 --> A5
    A5 -- Tidak Valid --> A4
    A5 -- Valid --> A6
    A6 --> S1 --> A7
    A7 -- Tidak Valid --> A6
    A7 -- Valid --> A8
    A8 --> S1 --> A9
    A9 -- Tidak Valid --> A8
    A9 -- Valid --> A10
    A10 --> S1 --> A11
    A11 -- Tidak Valid --> A10
    A11 -- Valid --> A12
    A12 --> A13
    A13 -- Tidak --> A_BATAL
    A13 -- Ya --> A14
    A14 --> S2 --> S3 --> S4
    S4 --> C1 --> C2
    C2 -- Revisi --> C3 --> C_REVISI
    C_REVISI --> A2
    C2 -- Setuju --> C4 --> C5

    style START fill:#2C3E50,color:#fff
    style C5 fill:#27AE60,color:#fff
    style A_BATAL fill:#E74C3C,color:#fff
    style C_REVISI fill:#F39C12,color:#fff
```

---

## Ringkasan Activity Diagram Part 1

| AD | Nama | Aktor Utama | Swimlane |
|---|---|---|---|
| **AD 1** | Autentikasi & Login SSO | Pengguna, SSO, Sistem | 3 lane |
| **AD 2** | Explore & Checkout Kursus | Peserta, Sistem, Admin | 3 lane |
| **AD 3** | Proses Belajar End-to-End | Peserta, Sistem | 2 lane |
| **AD 4** | Pengajuan Kursus Vendor 6 Langkah | Vendor, Sistem, CRPU | 3 lane |

> **Part 2** akan mencakup: Proses Revisi Kursus, Publikasi Kursus, Manajemen Subcon & Materi, dan Proses BAST.
