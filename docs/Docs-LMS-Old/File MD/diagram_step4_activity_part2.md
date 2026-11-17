# 📊 Diagram Step 4 — Activity Diagram Part 2
## LMS Portaverse v2

> **Scope Part 2:** Revisi & Publikasi Kursus, Manajemen Subcon & Materi, Proses BAST, Wallet & Saldo

---

## AD 5 — Proses Revisi & Publikasi Kursus

```mermaid
flowchart TD
    START(["⚫ Start — Pengajuan Sudah Disubmit"]) --> P1

    subgraph CRPU ["🏢 CRPU / Admin"]
        P1["Buka Daftar Pengajuan Vendor"]
        P2["Pilih Pengajuan untuk Direview"]
        P3{Keputusan\nReview}
        P4["Input Catatan Revisi"]
        P5["Kirim Catatan ke Vendor"]
        P8["Mulai Proses Publikasi"]
        PUB1["Publikasi Step 1:\nReview Informasi Pengajuan"]
        PUB2["Publikasi Step 2:\nReview Informasi Kursus"]
        PUB3["Publikasi Step 3:\nReview Detail Kelas"]
        PUB4{Konfirmasi\nPublish?}
        PUB5["Klik PUBLISH"]
        P_DONE(["✅ Kursus PUBLISHED"])
    end

    subgraph VENDOR ["👔 Vendor"]
        V1["Terima Notifikasi Revisi"]
        V2["Buka Form Revisi Kursus"]
        V3["Edit Informasi Kursus"]
        V4["Edit Detail Kelas\n(jika ada perubahan kelas)"]
        V5{Semua\nRevisi Selesai?}
        V6["Re-submit Pengajuan"]
    end

    subgraph SISTEM ["🖥️ Sistem"]
        S1["Tampil Detail Pengajuan"]
        S2["Update Status → REVISI"]
        S3["Kirim Notifikasi ke Vendor"]
        S4["Update Status → UNDER_REVIEW"]
        S5["Update Status → PUBLISHED"]
        S6["Kursus Tampil di Katalog Explore"]
    end

    START --> P1 --> P2
    P2 --> S1 --> P3
    P3 -- Butuh Revisi --> P4
    P4 --> P5
    P5 --> S2 --> S3 --> V1
    V1 --> V2 --> V3 --> V4
    V4 --> V5
    V5 -- Belum --> V3
    V5 -- Selesai --> V6
    V6 --> S4 --> P1

    P3 -- Setuju --> P8
    P8 --> PUB1 --> PUB2 --> PUB3
    PUB3 --> PUB4
    PUB4 -- Tidak --> P8
    PUB4 -- Ya --> PUB5
    PUB5 --> S5 --> S6 --> P_DONE

    style START fill:#2C3E50,color:#fff
    style P_DONE fill:#27AE60,color:#fff
    style S2 fill:#E67E22,color:#fff
```

---

## AD 6 — Manajemen Subcon & Pembuatan Materi Kursus

```mermaid
flowchart TD
    START(["⚫ Start"]) --> A1

    subgraph CRPU_VENDOR ["🏢 CRPU / Vendor"]
        A1["Buka Menu 'Buat Subcon'"]
        A2["Isi 5 Seksi Form Subcon\n(Profil, Foto, Cover, Info Perusahaan,\nSosmed, Portofolio)"]
        A3{Validasi\nForm}
        A4["Submit Buat Subcon"]
        A5(["✅ Subcon Terdaftar"])
    end

    subgraph SUBCON ["🏭 Subcon"]
        B1["Login sebagai SBCN"]
        B2["Buka Dashboard Subcon"]

        B3["🧑‍🏫 Tambah Trainer"]
        B4{Internal atau\nEksternal?}
        B5["Pilih dari Employee\nDirectory Perusahaan"]
        B6["Isi Form Eksternal:\nNama, Email, NPWP, No. Rekening"]
        B7(["✅ Trainer Ditambahkan"])

        B8["📚 Buat Chapter Materi"]
        B9["Isi Nama & Urutan Chapter"]
        B10["Tambah Chapter Berikutnya"]
        B11{Semua Chapter\nSelesai?}
        B12["Atur Urutan via\nDrag & Drop"]
        B13(["✅ Chapter Tersimpan"])

        B14["📝 Buat Soal Test\n(Pre-Test / Post-Test)"]
        B15{Tipe Soal}
        B16["Pilihan Ganda:\nIsi Opsi A-D, Tandai Jawaban"]
        B17["Essay:\nIsi Pertanyaan + Kriteria Penilaian"]
        B18["Upload File:\nKonfigurasi Tipe File yang Diterima"]
        B19["Set Passing Grade & Durasi"]
        B20{Tambah Soal\nLagi?}
        B21(["✅ Bank Soal Tersimpan"])
    end

    subgraph SISTEM ["🖥️ Sistem"]
        S1["POST /course/subcon\nSimpan Data Subcon"]
        S2["Simpan Profil Trainer"]
        S3["Simpan Chapter dengan Urutan"]
        S4["Simpan Soal ke Bank Soal"]
    end

    START --> A1 --> A2
    A2 --> A3
    A3 -- Tidak Valid --> A2
    A3 -- Valid --> A4 --> S1 --> A5

    A5 --> B1 --> B2

    B2 --> B3
    B3 --> B4
    B4 -- Internal --> B5 --> S2 --> B7
    B4 -- Eksternal --> B6 --> S2 --> B7

    B2 --> B8
    B8 --> B9 --> B10
    B10 --> B11
    B11 -- Belum --> B8
    B11 -- Selesai --> B12
    B12 --> S3 --> B13

    B2 --> B14
    B14 --> B15
    B15 -- Pilihan Ganda --> B16
    B15 -- Essay --> B17
    B15 -- Upload --> B18
    B16 & B17 & B18 --> B19
    B19 --> B20
    B20 -- Ya --> B14
    B20 -- Tidak --> S4 --> B21

    style START fill:#2C3E50,color:#fff
    style A5 fill:#27AE60,color:#fff
    style B7 fill:#27AE60,color:#fff
    style B13 fill:#27AE60,color:#fff
    style B21 fill:#27AE60,color:#fff
```

---

## AD 7 — Proses BAST End-to-End (Berita Acara Serah Terima)

```mermaid
flowchart TD
    START(["⚫ Start — Kelas Selesai Dilaksanakan"]) --> C1

    subgraph CRPU ["🏢 CRPU"]
        C1["Buka Manajemen BAST"]
        C2["Cek Kelas yang Butuh BAST"]
        C3{BAST Sudah\nDibuat?}
        C4["Buat Dokumen BAST\nuntuk Cost Center"]
        C5["Monitor Status BAST\nDashboard"]
        C_DONE(["✅ BAST Selesai"])
        C6["Download ZIP Dokumen BAST"]
    end

    subgraph VENDOR ["👔 Vendor"]
        V1["Terima Notifikasi BAST Dikembalikan"]
        V2["Buka Detail BAST"]
        V3["Baca Catatan Revisi"]
        V4["Upload Dokumen Revisi"]
        V5["Re-submit BAST"]
    end

    subgraph PX1 ["🔍 Pemeriksa 1"]
        P1A["Terima Notifikasi Review BAST"]
        P1B["Periksa Dokumen BAST"]
        P1C{Keputusan}
        P1D["Approve → Lanjut ke Pemeriksa 2"]
        P1E["Kembalikan + Catatan"]
    end

    subgraph PX2 ["🔍 Pemeriksa 2"]
        P2A["Terima Notifikasi Review BAST"]
        P2B["Periksa Dokumen BAST"]
        P2C{Keputusan}
        P2D["Approve → Lanjut ke Approver 1"]
        P2E["Kembalikan + Catatan"]
    end

    subgraph APR1 ["✅ Approver 1"]
        A1A["Terima Notifikasi Approval"]
        A1B["Review & Pertimbangkan"]
        A1C{Keputusan}
        A1D["Approve → Lanjut ke Approver 2"]
        A1E["Kembalikan + Catatan"]
    end

    subgraph APR2 ["✅ Approver 2 (Final)"]
        A2A["Terima Notifikasi Final Approval"]
        A2B["Review Akhir Dokumen"]
        A2C{Keputusan\nFinal}
        A2D["Approve FINAL"]
        A2E["Kembalikan + Catatan"]
    end

    subgraph SISTEM ["🖥️ Sistem"]
        S1["Status: Menunggu Pemeriksa 1"]
        S2["Status: Menunggu Pemeriksa 2"]
        S3["Status: Menunggu Approver 1"]
        S4["Status: Menunggu Approver 2"]
        S5["Status: SELESAI ✅"]
        S6["Update Status: DIKEMBALIKAN"]
        S7["Kirim Notifikasi ke Vendor"]
    end

    START --> C1 --> C2
    C2 --> C3
    C3 -- Sudah --> C5
    C3 -- Belum --> C4
    C4 --> S1

    S1 --> P1A --> P1B --> P1C
    P1C -- Setuju --> P1D --> S2
    P1C -- Kembalikan --> P1E --> S6

    S2 --> P2A --> P2B --> P2C
    P2C -- Setuju --> P2D --> S3
    P2C -- Kembalikan --> P2E --> S6

    S3 --> A1A --> A1B --> A1C
    A1C -- Setuju --> A1D --> S4
    A1C -- Kembalikan --> A1E --> S6

    S4 --> A2A --> A2B --> A2C
    A2C -- Setuju --> A2D --> S5
    A2C -- Kembalikan --> A2E --> S6

    S6 --> S7 --> V1
    V1 --> V2 --> V3 --> V4 --> V5 --> S1

    S5 --> C6 --> C_DONE

    style START fill:#2C3E50,color:#fff
    style C_DONE fill:#27AE60,color:#fff
    style S6 fill:#E74C3C,color:#fff
    style A2D fill:#27AE60,color:#fff
```

---

## AD 8 — Manajemen Wallet & Distribusi Saldo

```mermaid
flowchart TD
    START(["⚫ Start"]) --> A1

    subgraph SA_CRPU ["🔑 SA / CRPU"]
        A1["Buka Wallet Management"]
        A2{Tipe Aksi}

        A3["Buat Wallet Baru\n(Group / Corporate)"]
        A4["Isi Nama, Tipe, Grup, Admin"]
        A5["Set Saldo Awal"]
        A6(["✅ Wallet Aktif"])

        A7["Lihat Individual Wallet"]
        A8["Cari Pegawai"]
        A9{Aksi Saldo}
        A10["Edit Saldo Individual\n(Inline Edit)"]
        A11["Bulk Update Saldo\n(Pilih Banyak Pegawai)"]
        A12["Input Nominal Saldo Baru"]
        A13["Konfirmasi Perubahan"]
        A14(["✅ Saldo Diperbarui"])

        A15["Download E-Statement\nExcel"]
        A16(["✅ File Excel Terunduh"])
    end

    subgraph SISTEM ["🖥️ Sistem"]
        S1["POST /wallet\nSimpan Wallet Baru"]
        S2["GET /wallet/employees\nDaftar Pegawai + Saldo"]
        S3["PUT /wallet/balance\nUpdate Saldo"]
        S4["GET /wallet/statement\nGenerate Excel"]
        S5["Kirim Notifikasi ke Pegawai"]
    end

    subgraph PESERTA ["👤 Peserta"]
        P1["Terima Notifikasi Saldo Diperbarui"]
        P2["Gunakan Saldo untuk\nBeli Kursus"]
    end

    START --> A1 --> A2

    A2 -- Buat Wallet --> A3
    A3 --> A4 --> A5 --> S1 --> A6

    A2 -- Kelola Saldo --> A7
    A7 --> S2 --> A8 --> A9
    A9 -- Individual --> A10
    A9 -- Bulk --> A11
    A10 & A11 --> A12 --> A13
    A13 --> S3 --> S5 --> A14
    A14 --> P1 --> P2

    A2 -- Statement --> A15
    A15 --> S4 --> A16

    style START fill:#2C3E50,color:#fff
    style A6 fill:#27AE60,color:#fff
    style A14 fill:#27AE60,color:#fff
    style A16 fill:#27AE60,color:#fff
```

---

## Ringkasan Activity Diagram Part 2

| AD | Nama | Aktor Utama | Swimlane |
|---|---|---|---|
| **AD 5** | Revisi & Publikasi Kursus | Vendor, Sistem, CRPU | 3 lane |
| **AD 6** | Manajemen Subcon & Materi | CRPU/Vendor, Subcon, Sistem | 3 lane |
| **AD 7** | Proses BAST End-to-End | CRPU, Vendor, 2 Pemeriksa, 2 Approver, Sistem | 7 lane |
| **AD 8** | Wallet & Distribusi Saldo | SA/CRPU, Sistem, Peserta | 3 lane |

> **Sequence Diagram Part 1** akan mencakup interaksi teknis antar komponen sistem (Frontend ↔ API ↔ Backend) untuk proses Auth, Explore, dan Learning.
