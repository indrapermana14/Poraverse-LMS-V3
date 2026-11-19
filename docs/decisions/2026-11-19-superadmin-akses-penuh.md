---
type: keputusan
tanggal: 2026-11-19
---

# Superadmin bisa melakukan semua hal di LMS

## Konteks

Sejak Fase 1 ([[2026-11-18-catatan-user-dan-fase-1]]) Superadmin hanya punya
Learning Analytics, User & Role Management, Sinkronisasi SAP, dan Unduhan.
Pemilik proyek (2026-11-19): "superadmin bisa melakukan semua hal yang ada di lms".

## Keputusan

- Superadmin mendapat semua menu dan aksi Admin Corpu (review dan terbitkan,
  kursus dan kelas, materi, mitra, trainer, sertifikat, wallet, tanda tangan,
  persetujuan, permintaan kursus) dengan cakupan semua entitas, ditambah menu
  khususnya (User & Role, Sinkronisasi SAP, Laporan).
- Aksi yang khusus Admin Corpu Pusat (Corporate Wallet, keputusan pembayaran CW,
  saldo awal Individual Wallet, simulasi pergantian tahun) juga boleh untuk
  Superadmin.
- Menu Superadmin tidak dibatasi hak menu Master Role.

## Implementasi

- `src/data/rules.js`: `ADMIN_ROLES` termasuk `superadmin`; `isPusatRole`.
- `src/data/hooks.js` `usePermissions`: Superadmin selalu boleh.
- `src/layouts/navConfig.js`: menu Superadmin = Learning Analytics + semua menu
  Admin Corpu (rute `/crpu/...`) + User & Role, Sinkronisasi SAP, Laporan.
- `App.jsx`: area `/crpu` menerima Superadmin tanpa mengganti peran; halaman
  pertama `/admin` = Analytics + "Perlu tindakan".
- `AdminLayout.jsx`, `opsApi.js`, `WalletPage.jsx`, `AddTrainerModal.jsx`:
  pengecekan peran Corpu Pusat menyertakan Superadmin.

## Alasan

Superadmin adalah pengelola tertinggi; membatasi ke fitur sistem saja membuat
Superadmin harus berganti akun untuk menangani pekerjaan LMS.
