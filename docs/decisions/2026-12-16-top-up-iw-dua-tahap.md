---
type: decision
date: 2026-12-16
project: rebuild-lms-v2
---

# Top up Individual Wallet disetujui dua tahap

## Konteks

Pengajuan top up hanya ada untuk Individual Wallet. Sebelumnya satu tahap:
Admin Corpu memutuskan di Persetujuan Peserta, tanpa alasan penolakan dan
tanpa catatan siapa pemutusnya. Catatan user 2026-12-16: persetujuan dibagi
dua tahap menurut entitas pegawai.

## Keputusan

1. Pegawai PT Pelabuhan Indonesia (Persero): DH/GH, lalu Admin Corpu Pusat.
2. Pegawai anak perusahaan dan turunannya: atasan, lalu Admin Corpu entitas.
3. Rute dibuat `topupApproval` (`src/data/walletBudget.js`) dan disimpan di
   `topup.approval` (`step`, `label`, `bossId`, `steps`, `approvals`).
   `decideTopup` (`src/data/api.js`) memeriksa giliran: tahap 1 hanya oleh
   `bossId`, tahap 2 hanya oleh Admin Corpu yang cakupannya memuat entitas
   pegawai. Saldo dan jatah IW tahun berjalan baru bertambah di tahap akhir.
4. Tahap 1 diputuskan di Tim Saya, tab Top up wallet
   (`src/modules/eval3/TeamTopupTab.jsx`). Admin Corpu melihat seluruh
   antrean di Persetujuan Peserta dengan kolom Tahap persetujuan; tombolnya
   baru muncul saat giliran admin.
5. Menolak wajib beralasan (minimal 10 huruf) di kedua tahap; alasan dikirim
   ke pegawai dan tampil di riwayat wallet serta Log audit.
6. Log audit: baris "Pengajuan top up" menyebut menunggu siapa atau
   diputuskan siapa saja, ditambah baris "Top up disetujui tahap 1".
7. Admin Corpu Pusat boleh memutuskan tahap 2 top up pegawai anak
   perusahaan (dikonfirmasi user 2026-12-16), karena cakupannya memuat
   semua entitas. Admin Corpu Entitas tidak bisa memutuskan top up pegawai
   Pusat.

## Alasan

- Mengikuti pola dua tahap pendaftaran kelas Entitas Wallet
  ([[2026-12-15-entitas-wallet]]) supaya atasan memakai layar yang sama.
- Saldo tidak bertambah di tahap 1 supaya anggaran hanya berubah setelah
  Admin Corpu memutuskan.

## Tafsiran yang perlu dikonfirmasi

- DH/GH dan atasan sama-sama dibaca dari data atasan contoh (`supervisorOf`);
  sumber DH/GH dari TMS belum ada.
- Pegawai tanpa data atasan langsung ke Admin Corpu (satu tahap).
- Pegawai entitas turunan diputuskan admin yang cakupannya memuat entitas itu
  (mis. admin entitas induk).

Menggantikan butir 8 di [[2026-12-15-entitas-wallet-tanpa-batas-anggaran]]
untuk bagian "siapa pemutus top up".
