---
type: analisis
project: rebuild-lms-v2
tanggal: 2026-11-12
topik: peran CRPU di flow lama
sumber: graphify (graphify-out/graph.json), diverifikasi ke teks dokumen
---

# Analisis: peran CRPU di flow lama

Terkait [[context]] Masalah 1 (terlalu banyak role dan persetujuan) dan Masalah 2
(kelas baru di kursus lama tetap banyak langkah).

> Dasar: knowledge graph dari 26 dokumen teks (`graphify-out/`, dibuat 2026-11-12).
> Gambar PNG tidak ikut diekstrak. Pertentangan BAST, Subcon, dan HO/Unit sudah
> dicek ke kode `lms-v2-frontend`; bagian lain belum.

## Ringkasan

- Node `Aktor CRPU` adalah penghubung lintas flow: 33 relasi, 32 tertulis langsung
  di dokumen.
- CRPU muncul di 6 dari 7 bispro (semua kecuali Bispro 7, dan di Bispro 7 pun ia
  memantau data Evaluasi Level 3).
- Untuk satu kursus, CRPU memegang 4 titik persetujuan: konten, pengadaan, peserta, BAST.

## Peran CRPU per flow

| Flow | Peran CRPU | Sumber |
|---|---|---|
| Bispro 1 — Autentikasi | Diarahkan ke `/course-pool` setelah login | [[diagram_step1_bispro]] BPD 1 |
| Bispro 2 — Pembelajaran | Menyetujui/menolak pendaftaran peserta | BPD 2, [[diagram_step3_activity_part1]] AD 2, [[diagram_step2_usecase]] UC 2 |
| Bispro 3 — Pengajuan kursus | Review, kirim catatan revisi, publikasi 3 langkah | BPD 3, AD 4, [[diagram_step4_activity_part2]] AD 5, UC 3/4 |
| Bispro 4 — Subcon | Menurut dokumen ikut membuat Subcon; **di kode tidak** (lihat cek kode) | BPD 4, AD 6 |
| Bispro 5 — BAST | Menurut dokumen membuat BAST; **di kode hanya memantau dan memeriksa** (lihat cek kode) | BPD 5, AD 7, UC 3 |
| Bispro 6 — Wallet | Top-up dan edit saldo wallet grup | BPD 6, AD 8 |
| Bispro 7 — Evaluasi L3 | Memantau dan mengunduh data | [[diagram_step9_evaluasi_level_3]] |
| Administrasi | Analytics, Download Manager, Data Master, Signature | UC 6 |

## Empat titik persetujuan CRPU

1. **Konten.** Vendor ajukan → CRPU review → (revisi berulang) → CRPU review lagi
   lewat publikasi 3 langkah (Review Pengajuan → Review Kursus → Review & Publish)
   → PUBLISH.
2. **Pengadaan.** Di [[qubisa-integration]]: `waiting corpu` → `waiting shregap` →
   `waiting stakeholder` → `proposal accepted` → Corpu publish. Untuk kursus vendor
   internal hanya disebut "Review Pengadaan" (`ReviewProcurement`) di
   [[04_MODUL_VENDOR_DAN_SUBCON]]; belum pasti rantainya sama.
3. **Peserta.** Pendaftaran bisa `PENDING_APPROVAL` menunggu CRPU. Menurut SD 3
   ([[diagram_step5_sequence_part1]]) ini opsional: peserta bisa langsung `ENROLLED`.
4. **BAST.** Menurut dokumen: CRPU membuat BAST → Pemeriksa 1 → Pemeriksa 2 →
   Approver 1 → Approver 2. Menurut kode: Vendor yang membuat BAST, lalu dokumen
   melewati pemeriksa dan approver yang ditetapkan per BAST.

## Pertentangan antardokumen (perlu dikonfirmasi)

| Hal | Versi A | Versi B |
|---|---|---|
| Pembuat BAST | CRPU (BPD 5, AD 7, UC 3) | Hanya VNDR ([[diagram_step8_role_management_complete]]); Vendor mengajukan BAST ([[04_MODUL_VENDOR_DAN_SUBCON]]) |
| Pembuat Subcon | Vendor ([[context]]) | "CRPU / Vendor" (AD 6); ada peran "Admin Subcon" terpisah (UC 5) |
| Jenis CRPU | Satu aktor ([[context]]) | Dua role: CRPU HO (Admin Modul) dan CRPU Unit (Admin Entitas) ([[diagram_step8_role_management_complete]]) |

### Hasil cek kode `lms-v2-frontend` (2026-11-12, hanya baca)

**Pembuat BAST: Vendor. CRPU hanya memeriksa dan menyetujui.** Versi B benar;
BPD 5, AD 7, dan UC 3 tidak sesuai kode.
- BAST v1: tombol "Buat BAST" dinonaktifkan untuk CRPU
  (`Modules/Vendor/Pages/BastVendor.jsx:591`, `disabled: ... || hasRole(["CRPU"])`).
  Pembuatan memanggil `POST /course/vendor/bast` dari `CreateBASTVendor.jsx`.
- BAST v2: tabel di sisi Corpu menyaring status `NOT_CREATED`, `DRAFT`, `NEED_CREATE`
  (`Components/BastV2/ClassListTable.jsx:97`), jadi aksi "Buat BAST" hanya muncul
  di sisi Vendor. Draft dibuat lewat `POST /lms-bast` dari `BastV2Pengajuan.jsx`.
- `Modules/CoursePool/Pages/CreateBASTCorpu.jsx` bukan halaman pembuatan, melainkan
  halaman pemeriksa/approver: pilih "Revisi Dokumen" atau "Terima Dokumen", lalu
  tanda tangan (`approveBAST`, `reviseBAST`).
- Pemeriksa dan approver ditentukan per dokumen BAST (`inspectors`, `approvers`),
  bukan oleh role CRPU.

**Pembuat Subcon: praktis hanya Vendor.** Versi A ([[context]]) benar.
- Route `/subcon-management/create` mengizinkan `VNDR` dan `CRPU` (`App.jsx:567-573`).
- Tombol "Buat Subcon" hanya tampil untuk Vendor di profil vendor
  (`Modules/Vendor/Components/VendorDetail/SectionManagementSubconVendor.jsx:64`,
  `isVendor &&`). Di halaman daftar Subcon tombol disembunyikan untuk CRPU dan SA
  (`Modules/Subcon/Pages/Subcon.jsx:119`).
- CRPU hanya bisa membuka form lewat URL langsung. Lane "CRPU / Vendor" di AD 6
  mencerminkan izin route, bukan alur yang dipakai.

**CRPU HO vs Unit: tidak terlihat di frontend.** Role yang dipakai di `hasRole`
dan `RoleRoute` hanya `VNDR`, `CRPU`, `SA`, `SBCN`, `USER` (`SME` hanya badge
gamifikasi). Kalau pembedaan HO/Unit ada, letaknya di backend atau data; belum
dicek.

## Kandidat penyederhanaan (belum diputuskan)

Kandidat ini menyentuh "Persetujuan mana yang boleh dihapus atau digabung" yang
masih tercatat di bagian "Belum diputuskan" [[context]]. Perlu persetujuan tim/klien.

- **Gabung review pengajuan dan publikasi 3 langkah** menjadi satu layar
  "Setujui & terbitkan". Alasan: keduanya memeriksa data yang sama.
- **Daftar langsung sebagai bawaan** untuk kursus gratis; persetujuan peserta
  hanya bila diaktifkan. Alasan: sistem lama sudah mendukung `ENROLLED` langsung.
- **Kelas baru di kursus yang sudah terbit tidak melewati review konten penuh.**
  Alasan: konten kursus sudah pernah disetujui (Masalah 2).

## Langkah berikutnya

- ~~Cek pertentangan pembuat BAST dan Subcon di kode~~ (selesai, lihat di atas).
- Tanyakan ke tim: apakah CRPU HO dan CRPU Unit punya hak berbeda di backend,
  dan siapa yang menjadi pemeriksa/approver BAST pada umumnya.
- Tanyakan ke tim: apakah rantai pengadaan (`shregap`, `stakeholder`) juga berlaku
  untuk kursus vendor internal, dan apakah perlu dipertahankan karena regulasi.
