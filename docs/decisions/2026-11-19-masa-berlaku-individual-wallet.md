---
type: keputusan
tanggal: 2026-11-19
---

# Masa berlaku saldo Individual Wallet

## Konteks

Peserta perlu melihat masa berlaku saldo. Data Portaverse tidak menyimpan
masa berlaku (`tb_employee.learning_wallet` hanya saldo), sehingga sebelumnya
ditampilkan "belum tersedia". Pemilik proyek menetapkan aturannya.

## Keputusan (pemilik proyek)

- Saldo berlaku satu tahun; pada tahun berikutnya sisa saldo hangus dan
  direset ke saldo awal.
- Saldo awal ditentukan admin di menu Wallet untuk semua karyawan.

## Tafsiran prototype (perlu dikonfirmasi bila berbeda)

- Satu tahun = tahun kalender, reset setiap 1 Januari.
- Admin yang menentukan = Admin Corpu Pusat; Admin Corpu Entitas hanya melihat.
- Perubahan saldo awal berlaku mulai reset berikutnya, tidak mengubah saldo
  tahun berjalan.
- Top up di tengah tahun ikut hangus di akhir tahun.

## Implementasi prototype

- `src/data/iwPolicy.js`: `ensureIwPolicy` (saldo awal 2026 Rp 2.000.000 untuk
  semua pegawai contoh), `rolloverIw` (hangus + reset), `applyIwRollover`
  (otomatis saat data dimuat bila tahun berganti), `iwPolicyView`.
- Admin: kartu "Aturan saldo Individual Wallet" di tab Individual Wallet
  (`WalletPage.jsx`): periode, berlaku sampai, saldo awal, ubah saldo awal,
  "Simulasikan pergantian tahun" (khusus prototype). Tabel pegawai menampilkan
  terpakai tahun ini dan saldo yang hangus saat reset.
- Peserta: `WalletPanel.jsx` menampilkan tanggal berlaku, sisa hari, saldo
  awal tahun depan, dan baris "Saldo hangus" di riwayat.
- "Ganti saldo pegawai" kini dicatat sebagai transaksi penyesuaian.

## Tambahan: peringatan 2 bulan terakhir

- Aturan `iwExpiryWarning` (`src/data/iwPolicy.js`): saldo > 0 dan tanggal
  hari ini sudah di 2 bulan terakhir periode (1 Nov – 31 Des). Merah bila
  ≤ 14 hari.
- Tampil di beranda (`IwExpiryAlert.jsx`, di bawah kartu ringkasan), di atas
  Dashboard Perkembangan Saya, dan sebagai item "Perlu perhatian". Tombol
  "Cari kursus berbayar" membuka Jelajah dengan filter Berbayar (`?harga=paid`).
- Diuji: 31 Okt tidak tampil; 1 Nov tampil (60 hari); 20 Des merah; saldo 0
  tidak tampil.

## Dampak ke produk

Lihat [[05-rekomendasi-struktur-tabel#7.5 Masa berlaku Individual Wallet]].
