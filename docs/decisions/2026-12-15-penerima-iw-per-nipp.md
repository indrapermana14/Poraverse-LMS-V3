# Penerima Individual Wallet dipilih per NIPP

Tanggal: 2026-12-15. Terkait: [[2026-12-15-entitas-wallet]].

## Konteks

Di form Setel anggaran, Individual Wallet (IW) dihitung dari nominal per orang
× "Jumlah pegawai", sebuah angka yang diketik. Saldo IW dibagikan ke semua
pegawai, berapa pun angka itu. Catatan user: jumlah itu diganti dengan memilih
NIPP mana saja yang diberi IW, dan ada unggah daftar NIPP.

## Pilihan yang dipertimbangkan

1. Angka jumlah pegawai tetap, ditambah daftar penerima terpisah. Ditolak: dua
   isian bisa tidak cocok.
2. Daftar penerima saja; jumlahnya dihitung dari daftar. **Dipilih.**

## Keputusan

1. Isian "Jumlah pegawai" diganti "Pegawai penerima Individual Wallet":
   pilihan ganda yang bisa dicari per NIPP atau nama, tombol "Pilih semua
   pegawai", dan "Unggah daftar NIPP" (`BudgetDrawer` di
   `src/modules/wallet/BudgetCard.jsx`).
2. Berkas unggahan CSV atau TXT, satu NIPP per baris (kolom pertama; baris
   judul "NIPP" dilewati). Isi berkas menggantikan pilihan; NIPP yang tidak
   dikenali ditampilkan (`parseNippList` di `src/data/walletBudget.js`).
3. Daftar disimpan di anggaran tahunnya sebagai `iwRecipients` (id pegawai);
   `headcount` = panjang daftar. Anggaran lama tanpa daftar = semua pegawai
   (`iwRecipientIds`).
4. Hanya penerima yang mendapat saldo: perubahan nominal per orang, saldo awal
   saat pergantian tahun (`rolloverIw` di `src/data/iwPolicy.js`), dan jatah IW
   di ringkasan serta analitik hanya menghitung penerima.

5. Penerima diubah di tahun berjalan berlaku langsung (dikonfirmasi user
   2026-12-15, `shiftIwRecipients`): pegawai yang baru dipilih menerima
   nominal per orang dikurangi pemakaiannya tahun ini; sisa saldo pegawai yang
   tidak lagi dipilih ditarik. Sejalan dengan aturan 2026-12-07 bahwa
   perubahan nominal berlaku langsung.

## Tafsiran yang perlu dikonfirmasi

- Pegawai yang tidak dipilih tetap tampil di daftar Individual Wallet dengan
  saldo Rp 0, dan Admin masih bisa menambah saldonya lewat top up.
- Minimal satu penerima.
- Tidak ada notifikasi ke pegawai saat ditambahkan atau dikeluarkan.

## Alasan

- Satu sumber untuk jumlah dan penerima: angka pengali tidak bisa berbeda dari
  pegawai yang benar-benar menerima saldo.
- Unggah berkas dibutuhkan karena memilih ribuan pegawai satu per satu tidak
  praktis. Hanya CSV/TXT karena prototype tidak punya pembaca Excel dan tidak
  menambah dependensi.
