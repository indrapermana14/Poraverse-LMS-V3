---
type: decision
date: 2026-11-18
status: fase 1 dibangun; fase 2–4 disetujui, belum dibangun
---

# Catatan user setelah demo, rencana 4 fase, dan Fase 1

## Konteks

Prototype didemokan ke user. User memberi 19 catatan, ditambah tiga permintaan:
- manajemen user dan role;
- "Kursus dan Kelas Pilihan" tetap ada;
- peserta target otomatis memiliki kelas.

Pemilik proyek memberi acuan untuk User & Role Management, dan semuanya hanya dibaca:
- desain Figma "User Role Management 23 Oktober 2026";
- kode `tms-frontend/src/Modules/UserRoleManagement` (dengan halaman staging TMS `/user-role-management`, tidak dibuka karena perlu login);
- prototype user eksternal `cel-grant-77177940.figma.site`.

## Keputusan (jawaban pemilik proyek)

| Hal | Keputusan |
|---|---|
| Batch | **Batch = kelas.** Kursus punya banyak batch; di dalam batch tidak ada kelas lagi. Istilah Tier dihapus. |
| Usulan kursus | Admin Corpu Pusat dan Admin Corpu Entitas meminta kursus ke Vendor; usulan dari peserta dihapus. |
| Superadmin | Peran baru di pemilih peran. |
| Mobile | Sisi peserta dulu. |
| Vendor dan Subcon | Vendor boleh mengelola akun Subcon **dan** mengerjakan tugas Subcon. |
| Master Vendor | Tipe + status Active/Freeze/Inactive + masa berlaku. Pemahaman (perlu dikonfirmasi): Vendor internal mengambil masa berlaku dari tanggal akhir kontrak; Vendor eksternal diisi manual. |
| Model role | Mengikuti aplikasi Portaverse yang berjalan: **Tipe Role tetap** (Super Admin, Admin Corpu Pusat, Admin Corpu Entitas, Atasan, Vendor, Subcon, User). Di bawahnya ada **Master Role bernama** (mis. `SPMT_Admin_LMS`) dengan Package Entitas dan akses Menu → Sub Menu → Permission. Ini menggantikan jawaban sebelumnya ("7 role tetap, akses diatur"). |
| Alur user | Keempatnya masuk: dashboard, undangan + review signup, request role + log, arsip. |
| Peserta target | Otomatis memiliki kelas **setelah pembayaran wallet disetujui**. Peserta maksimum = jumlah peserta target bila target diisi (Fase 2). |
| Form kelas | Tiga sub-langkah "Kelas dan jadwal" digabung jadi satu form batch (Fase 3). |

## Rencana fase

1. **Fase 1 (dibangun, lihat di bawah):** Superadmin, User & Role Management, sinkronisasi SAP, hapus Assessment dan leaderboard, wallet pakai entitas, filter dropdown.
2. **Fase 2:** beranda/jelajah/detail kursus peserta baru, Kursus dan Kelas Pilihan, kepemilikan otomatis peserta target, versi mobile.
3. **Fase 3:** batch = kelas + form batch satu halaman, permintaan kursus Admin → Vendor, Analytics sebagai halaman pertama, dashboard laporan.
4. **Fase 4:** Vendor mengerjakan tugas dan mengelola akun Subcon, Master Vendor.

## Keputusan yang dibatalkan

- [[2026-11-16-atribut-kelas-lms-lama]]: penamaan Tier dan 3 sub-langkah + tabel (berlaku mulai Fase 3).
- [[2026-11-16-beranda-peserta-kategori-dan-usulan-kursus]]: usulan dari peserta dan Learning Leaderboard.
- [[2026-11-16-sertifikat-trainer-assessment]]: modul Assessment (menu dan rute dihapus; kode modul disimpan) dan kanal THANOS/ISMA.
- [[2026-11-17-wallet-analytics-unduhan-tanda-tangan]]: admin dan approver wallet tidak lagi orang, tetapi peran + entitas.

## Yang dibangun di Fase 1

- **Superadmin**
  - `USERS.superadmin` (Arif Nugroho, e0) dengan `scopeFor` berjenis admin untuk semua entitas.
  - Area `/admin`: Learning Analytics, User & Role Management, Sinkronisasi SAP, Unduhan.
- **User & Role Management**
  - Kode: `src/data/accessApi.js`, `src/modules/admin/UserRoleManagement.jsx`, dan `src/modules/admin/userRole/*`.
  - Tab **Dashboard**: grafik Super Admin/Admin/User per entitas, User List, Download Report.
  - Tab **Role Management**:
    - Master Role: tambah, ubah, lihat. Nama dibuat otomatis `{ENTITAS}_{tipe}`. Deskripsi wajib, maksimal 150 karakter. Minimal 1 Sub Menu dan 1 Permission. Nama tidak boleh ganda.
    - Review Request Role: langkah Atasan lalu Superadmin. Alasan reject 10–150 karakter.
    - Log Request Role.
  - Tab **User Management**:
    - Undangan: Internal = NIPP divalidasi MDM; External = nama + email. Berlaku 7 hari, bisa dikirim ulang.
    - Review Signup: tanggal masa aktif SK wajib untuk internal; alasan wajib saat reject.
    - User List: Assign Role (role mitra hanya untuk user eksternal), log aktivitas, arsip.
    - Archive.
- **Akses role saya** (`/belajar/akses-role`): pegawai melihat role dan mengajukan role.
- **Menu mengikuti akses:** menu setiap persona mengikuti gabungan akses Master Role user persona itu. Contoh: mencabut Wallet dari `HO_Admin_LMS` menghilangkan menu Wallet Admin Corpu Pusat.
- **Sinkronisasi SAP:**
  - hanya Superadmin (`syncCertificates` menolak peran lain), hanya SAP;
  - tombol sinkronisasi di sertifikat Corpu dan peserta dihapus;
  - sertifikat Portaverse diantrekan "Menunggu integrasi";
  - data THANOS/ISMA diubah ke SAP.
- **Pembersihan:**
  - Assessment dihapus dari menu dan rute semua peran.
  - Leaderboard dan peringkat LH dihapus dari beranda dan Pencapaian.
  - Sub-kategori Kursus Pilihan memakai dropdown.
- **Wallet:**
  - admin/approver dipilih sebagai peran + entitas;
  - riwayat transaksi lama dimigrasi (`migrateWalletActors` di `seed.js`);
  - Individual Wallet tetap per pegawai.

## Alasan

- Model Master Role mengikuti aplikasi yang sudah berjalan, supaya prototype bisa langsung dibandingkan dan diterapkan.
- Peran Atasan belum ada di pemilih peran, jadi Superadmin bisa memutuskan langkah Atasan atas namanya (sama seperti GH/DH di wallet).
- Kode Assessment disimpan karena `AnalyticsPage` memakai komponen grafiknya.

## Belum diputuskan

- Mekanisme kirim sertifikat ke SAP (menunggu IT).
- Arti tipe dan masa berlaku Vendor internal vs eksternal (lihat tabel).
- Apakah limit "maks. 2 modul per role" dari TMS berlaku. Prototype hanya punya modul LMS.
