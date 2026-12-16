---
type: decision
project: rebuild-lms-v2
date: 2026-12-15
---

# Entitas Wallet dan Group Wallet khusus PT Pelabuhan Indonesia

## Konteks

Catatan user 2026-12-15 untuk Manajemen Wallet:

- Group Wallet (GW) hanya untuk grup di PT Pelabuhan Indonesia (Persero) / HO.
- Tambah Entitas Wallet (EW). Anggarannya dikelola admin entitas itu sendiri,
  tetapi Admin Corpu Pusat tetap bisa mengelolanya.

Sebelumnya ([[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]] dan
pekerjaan anggaran 2026-12-07): GW bisa dimiliki anak perusahaan, bagian GW
di anggaran Pusat dibagi rata ke grup HO dan anak perusahaan, dan semua saldo
hanya diatur Admin Corpu Pusat.

## Pilihan yang dipertimbangkan

| Hal | Pilihan | Dipilih |
|---|---|---|
| Sumber dana EW | (a) anggaran entitas sendiri; (b) bagian dari anggaran Pusat | (a), jawaban user |
| Aturan kelas EW | (a) sama dengan GW; (b) sama dengan CW (penugasan) | (a), jawaban user |
| Jumlah EW per entitas | satu otomatis per entitas, atau dibuat manual | manual, boleh lebih dari satu (jawaban user) |
| Penyetuju | Admin entitas saja, atau atasan + admin entitas | atasan peserta dan admin entitas (jawaban user) |

## Keputusan

1. **GW** hanya untuk grup di `TARGET_GROUPS` (Kantor Pusat, Regional 1–4),
   selalu milik entitas `e0`. Bagian GW di anggaran Pusat tidak lagi memuat
   anak perusahaan.
2. **EW** (`type: 'EW'` di `db.lmsWallets`) milik satu anak perusahaan. Dibuat
   manual oleh Admin Corpu entitas itu (untuk entitasnya) atau Admin Corpu
   Pusat (memilih entitas). Satu entitas boleh punya beberapa EW.
3. **Anggaran entitas** (`db.entityBudgets`, per entitas per tahun) terpisah
   dari anggaran Pusat. Disetel Admin Corpu entitas itu atau Pusat. Saldo EW
   (saldo awal, Tambah) diambil dari anggaran entitas yang belum dibagi; total
   tidak boleh di bawah saldo yang sudah dibagikan.
4. **Hak kelola** (`canManageWallet` di `src/data/opsApi.js`): CW dan GW hanya
   Pusat; EW oleh Pusat atau Admin Corpu entitas pemilik.
5. **Kelas EW** = metode pembayaran keempat, aturan isian sama dengan GW
   (`needsEnrollApproval` di `src/data/classOptions.js`).
6. **Persetujuan pembayaran kelas** dari EW: langkah `ENTITY`, diputuskan
   Admin Corpu entitas pemilik atau Pusat.
7. **Persetujuan pendaftaran** kelas EW: atasan peserta (`SUPERIOR`, di Tim
   Saya → Pendaftaran kelas), lalu Admin Corpu entitas pemilik (`ENTITY`, di
   menu Persetujuan). Rute ada di `src/data/enrollRoute.js`.
8. **Migrasi** (`ensureEntityWallets` di `src/data/walletBudget.js`): GW lama
   di anak perusahaan menjadi EW (kelas, pengajuan, dan pendaftarannya ikut);
   GW Regional yang tercatat di anak perusahaan dipindah ke `e0`.

9. **Nama EW dibuat sistem** (koreksi user 2026-12-15): `EW-[kode entitas]-[tahun]`,
   kode dari `short` di `ENTITIES` (mis. `EW-SPMT-2026`). Tidak bisa diketik
   atau diubah (`ewDefaultName` di `src/data/walletBudget.js`).
10. **Admin wallet tidak diisi di LMS, untuk semua jenis wallet** (koreksi user
    2026-12-15, awalnya EW saja lalu dikonfirmasi "semua jenis"): diatur di
    menu Role Management modul TMS. Form dan detail wallet hanya menampilkan
    keterangannya; isian, kolom Admin di daftar, `updateLmsWalletAdmins`, dan
    field `admins` di `db.lmsWallets` dihapus. Persetujuan tidak terpengaruh
    karena langkahnya dari jenis wallet (`approvalSteps` di `opsApi.js`).
11. **Nama CW dibuat sistem** (koreksi user 2026-12-15): `CW-[tahun]`. Fungsi
    yang sama dengan EW, `defaultWalletName` di `src/data/walletBudget.js`
    (menggantikan `ewDefaultName`). CW lama ikut berganti nama dari tahun
    `createdAt` (`CW-2026`, `CW-2025`). Nama Group Wallet tetap diketik.

## Alasan

- Anak perusahaan punya anggaran pembelajaran sendiri, jadi tidak tepat bila
  saldonya menunggu Pusat. Pusat tetap bisa mengelola sebagai pengawas.
- Menyamakan aturan kelas EW dengan GW membuat form kelas tidak bertambah
  aturan baru; hanya penyetujunya yang berbeda.
- Atasan menyetujui lebih dulu karena ia yang tahu kebutuhan dan beban kerja
  bawahannya; admin entitas menjaga anggarannya.

## Tafsiran yang perlu dikonfirmasi

- "EW hanya berlaku untuk entitas bersangkutan" ditafsirkan: (a) hanya pegawai
  entitas pemilik yang bisa mendaftar atau didaftarkan (pegawai entitas turunan
  tidak); (b) Admin Corpu entitas induk hanya **melihat** EW entitas turunannya,
  tidak mengelola.
- Pegawai tanpa data atasan langsung ke Admin Corpu entitas.
- Admin tidak bisa memutuskan tahap atasan (hanya melihat "Menunggu keputusan
  Atasan peserta").
- Saldo tidak bisa dipindahkan antara anggaran Pusat (CW/GW) dan EW, maupun
  antar-EW entitas berbeda.
- Individual Wallet pegawai anak perusahaan tetap dari anggaran Pusat.
- Pergantian tahun: anggaran entitas tahun lalu dipakai lagi sampai disetel
  ulang; sisa saldo EW ditutup seperti CW/GW.
- Persetujuan pendaftaran GW sekarang selalu Admin Wallet Corpu Pusat lalu
  Admin Corpu (GW anak usaha dengan GH/DH tidak ada lagi).
- Wallet kedua dan seterusnya di entitas dan tahun yang sama diberi nomor urut
  (`EW-SPMT-2026-2`), karena satu entitas boleh punya beberapa EW.
- LMS tidak menampilkan siapa admin tiap wallet, karena prototype belum
  membaca penetapan dari Role Management TMS.
- Hubungan atasan–bawahan lintas entitas di data contoh (`d1` → `u-atasan` di
  `src/data/eval3Data.js`) hanya supaya peran Atasan bisa mencoba alurnya.

## File utama

`src/data/enrollRoute.js`, `src/data/walletBudget.js`, `src/data/opsApi.js`,
`src/data/api.js`, `src/data/classOpsApi.js`, `src/data/classOptions.js`,
`src/modules/wallet/WalletPage.jsx`, `src/modules/wallet/EntityBudgetCard.jsx`,
`src/modules/wallet/BudgetCard.jsx`, `src/modules/eval3/TeamEnrollTab.jsx`,
`src/modules/crpu/pages/Approvals.jsx`,
`src/modules/learner/pages/CourseDetail.jsx`.
