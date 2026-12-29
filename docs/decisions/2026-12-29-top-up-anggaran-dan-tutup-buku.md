---
type: decision
date: 2026-12-29
project: rebuild-lms-v2
---

# Top up Individual Wallet dibatasi anggaran dan tutup buku

Melengkapi [[2026-12-16-top-up-iw-dua-tahap]] dan [[2026-12-28-jawaban-mom-23-desember]].
Aturannya diputuskan user 2026-12-28 (tercatat di komentar kode), dirilis sebagai 1.38.0.

## Konteks

- Top up yang disetujui menambah jatah Individual Wallet, tetapi tidak dicek terhadap anggaran
  yang belum dibagi. Total yang dibagi bisa melebihi anggaran tahun berjalan.
- Pengajuan yang belum diputuskan saat Individual Wallet tutup buku tetap menggantung sampai
  pergantian tahun.

## Keputusan

1. Persetujuan tahap akhir (Admin Corpu Pusat) mengambil dari anggaran yang belum dibagi. Bila
   kurang, tombol Setujui nonaktif dan kekurangannya disebutkan. Admin menyesuaikan pembagian
   anggaran di Manajemen Wallet atau menolak (`topupShort` dan `decideTopup` di `src/data/api.js`,
   `src/modules/crpu/pages/Approvals.jsx`).
2. Pengajuan yang belum diputuskan sesudah tanggal tutup buku Individual Wallet ditolak sistem,
   pada tahap mana pun, dan pegawai diberi tahu (`expireTopups` di `src/data/walletBudget.js`).
   Pada tanggal tutupnya sendiri pengajuan masih bisa diputuskan.
3. Hanya tutup buku Individual Wallet yang berpengaruh. Keputusan pembayaran kelas dan pendaftaran
   peserta yang masuk sebelum tutup buku tetap bisa dibuat sampai 31 Desember.

## Alasan

- Jatah yang dibagi tidak boleh melebihi anggaran.
- Saldo sudah terkunci setelah tutup buku, jadi top up yang disetujui sesudahnya tidak berguna.

## Pilihan yang tidak diambil

- Top up tetap disetujui dan anggaran menjadi minus: tidak dipilih, pembagian disesuaikan dulu.
