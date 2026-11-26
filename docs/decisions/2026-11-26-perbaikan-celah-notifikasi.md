---
type: decision
project: rebuild-lms-v2
---

# Perbaikan celah notifikasi (C-1 s.d. C-4)

- **Konteks:** saat menyusun [[07-rbac-dan-notifikasi]] ditemukan empat celah. User meminta diperbaiki (2026-11-26).
- **C-1 Permintaan role:** Atasan dikabari saat bawahan mengajukan role dan memutuskan di Tim Saya → tab **Permintaan role** (`TeamRoleTab.jsx`, `getTeamRoleRequests`). Setelah Atasan setuju, semua Superadmin dikabari (`superadminIds`). Superadmin hanya memutuskan langkah Atasan bila pegawai belum punya data atasan. Alasan: alur sudah pegawai → Atasan → Superadmin, tetapi Atasan tidak punya layar dan tidak diberi tahu.
- **C-2 Freeze otomatis:** saat masa berlaku habis, Vendor dan admin entitasnya mendapat kabar (`applyVendorExpiry`, `vendorMaster.js`). Ditulis tanpa `notify.js` supaya tidak ada import melingkar dengan `seed.js`.
- **C-3 Pembayaran kelas:** kabar dibuat di `chargeClassWallet` (juga saat wallet diganti). CW → Admin Corpu Pusat; GW → admin wallet dengan nama approver GH/DH (`paymentNotice`, `opsApi.js`). GH/DH tetap bukan akun login di prototype.
- **C-4 Alamat admin:** `admin:<entitas>` hanya sampai ke admin di tingkat terdekat yang punya admin (`adminLevelOf`, `notify.js`). Pusat dan Superadmin menerima kabar Pusat dan entitas tanpa admin sendiri. Alasan: lonceng Pusat menerima kabar semua entitas.
- **Belum dibuat:** pengaturan langganan notifikasi untuk Pusat; akun approver GH/DH.
- **Panduan:** tanya jawab Atasan "Permintaan role" dan jawaban pengajuan role peserta (`faqContent.js`).
