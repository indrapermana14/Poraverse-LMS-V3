# Wallet satu per pemilik, anggaran tahun berjalan, dan analitik pemanfaatan IW

Tanggal: 2026-12-15. Terkait: [[2026-12-15-entitas-wallet]],
[[2026-12-15-penerima-iw-per-nipp]]. Menggantikan sebagian keduanya (lihat
"Yang digantikan").

## Konteks

Enam catatan user atas Manajemen Wallet setelah 1.32.0:

1. Pembagian Group Wallet hanya untuk Group/Organisasi di PT Pelabuhan
   Indonesia (Kantor Pusat), bukan Regional.
2. Anggaran disetel Februari sampai Maret, jadi tidak perlu pilihan tahun.
3. Penerima Individual Wallet (IW): dua cara, manual atau unggah Excel.
4. Nama wallet CW, GW, EW, IW dibuat sistem; tiap pemilik hanya punya satu
   wallet, yang membedakan anggarannya adalah tahun anggaran.
5. Log audit punya saringan tahun (bawaan tahun berjalan) dan sisa saldo
   tahun itu. Tahun berikutnya saldo otomatis 0 dan disetel lagi setelah SK
   anggaran pembelajaran turun.
6. Analitik menampilkan pegawai yang membeli kursus tetapi tidak
   menyelesaikannya dan pegawai yang sama sekali tidak memakai IW, dengan
   grafik.

## Pilihan yang dipertimbangkan

- Unggah Excel: (a) tetap CSV dengan nama "format Excel", (b) menambah
  library pembaca dan penulis .xlsx. **Dipilih (b)**, disetujui user:
  `read-excel-file` 9.3.28 dan `write-excel-file` 4.1.17, dimuat hanya saat
  dipakai (`import()`).
- Penerima Group Wallet: (a) satu baris "Kantor Pusat", (b) daftar Group di
  Kantor Pusat. **Dipilih (b)**, dikonfirmasi user.
- Nama wallet: format diberikan user (lihat Keputusan 2).

## Keputusan

1. **Group Wallet hanya Group di Kantor Pusat.** Daftar `HO_GROUPS` di
   `src/data/classOptions.js` (data contoh: Pengelolaan SDM, Teknologi
   Informasi, Keuangan Korporat, Operasi dan Komersial, Hukum dan Kepatuhan).
   Dipakai `gwRecipients` (tabel Pembagian Group Wallet), `walletProblems`,
   dan pilihan group di form Buat wallet. `TARGET_GROUPS` (Kantor Pusat +
   Regional) tetap dipakai Target Wajib Kelas dan group pengguna Corporate
   Wallet. Group Wallet lama milik Kantor Pusat/Regional dipindah ke Group
   contoh menurut urutan (`ensureEntityWallets`).
2. **Nama wallet dibuat sistem, tanpa tahun** (`defaultWalletName`):
   - IW: Individual Wallet
   - CW: Corporate Wallet PT Pelabuhan Indonesia (Persero)
   - GW: Wallet Group [nama group]
   - EW: Wallet Entitas [nama entitas]

   Tiap pemilik hanya punya satu wallet: membuat wallet kedua untuk pemilik
   yang sama ditolak (`createLmsWallet`, `updateLmsWallet`, dan peringatan di
   `WalletFormDrawer`). Wallet ganda yang sudah tersimpan diberi akhiran
   "(2)". Di data contoh, Corporate Wallet 2025 dilebur menjadi riwayat tahun
   2025 pada wallet yang sama.
3. **Anggaran selalu tahun berjalan.** Pilihan "Tahun anggaran" dan rencana
   tahun depan dihapus (`BudgetDrawer`, `applyBudgetInput`).
4. **Pergantian tahun** (`rolloverBudget`): sisa saldo semua wallet ditutup
   (yang ditahan untuk kelas terbit tetap), saldo IW hangus, nominal per
   orang menjadi 0, anggaran tahun lalu berstatus CLOSED. Tidak ada setelan
   yang disalin, termasuk anggaran entitas. Sampai anggaran disetel, tahun itu
   belum punya penerima IW (`iwRecipientIds`).
5. **Penerima IW** (`src/modules/wallet/IwRecipientPicker.jsx`): "Pilih
   manual" = combo box (NIPP · nama · entitas) yang menambah ke tabel
   penerima; "Unggah Excel" = tombol unggah dan "Unduh format Excel", lalu
   pratinjau yang bisa dihapus per baris atau ditambah lewat combo box yang
   sama. NIPP dibaca dari kolom pertama (`parseNippList` menerima baris
   Excel).
6. **Log audit** (`WalletAuditLog.jsx`): saringan "Tahun anggaran" (bawaan
   tahun berjalan) dan tabel "Saldo wallet tahun anggaran": jatah, terpakai,
   sisa per wallet, IW digabung satu baris (`walletYearRows`). Tahun tiap
   catatan diambil dari tahun anggaran transaksinya, bukan tanggal, karena
   setelah simulasi pergantian tahun tanggalnya tetap tanggal hari ini.
7. **Analitik pemanfaatan IW** (`iwParticipation`, `IwUsage` di
   `WalletAnalytics.jsx`): donat tiga kelompok (membeli belum selesai, belum
   memakai, membeli semua selesai), batang per entitas, tabel pegawai per
   kelompok, dan ikut "Unduh data". Mengikuti saringan entitas; selalu tahun
   anggaran berjalan.
8. **Anggaran tambahan di tahun berjalan** (catatan user lanjutan, hari yang
   sama): di "Ubah saldo → Tambah" (`BalanceChange`) dan "Ganti saldo
   pegawai" ada centang "Anggaran tambahan". Saldo bertambah dan total
   anggaran tahun itu ikut naik sebesar jumlah yang sama
   (`raiseBudgetTotal` di `src/data/walletBudget.js`), tercatat di Log audit.
   Admin Corpu Pusat: Corporate, Group, Individual Wallet (anggaran Pusat).
   Entitas Wallet tidak memakai centang ini: sejak
   [[2026-12-15-entitas-wallet-tanpa-batas-anggaran]] saldonya tidak dibatasi. Tanpa centang, Tambah tetap mengambil dari
   bagian yang belum dibagi. Alasan: setelan anggaran hanya sekali setahun,
   tambahan di tengah tahun tidak perlu membuka Setel anggaran lagi.
9. Tabel Wadah Wallet punya kolom "Tahun" (tahun anggaran berjalan).

## Alasan

- Nama tanpa tahun: user menyatakan tiap nama hanya ada satu dan pembedanya
  tahun anggaran, sehingga wallet yang sama dipakai lintas tahun dan riwayat
  tahun lalu tetap menempel di wallet itu.
- Tanpa salin setelan: jumlah anggaran baru diketahui setelah SK turun;
  menyalin angka tahun lalu memberi saldo yang belum disahkan.
- Library Excel: user meminta berkas Excel dan format yang bisa diunduh.

## Yang digantikan

- Nama `CW-[tahun]` dan `EW-[kode entitas]-[tahun]` serta nama Group Wallet
  yang diketik ([[2026-12-15-entitas-wallet]] butir 9 dan 11).
- Group Wallet untuk "Kantor Pusat dan Regional"
  ([[2026-12-15-entitas-wallet]]).
- Unggah CSV/TXT, rencana anggaran tahun depan, dan saldo awal otomatis untuk
  penerima saat pergantian tahun ([[2026-12-15-penerima-iw-per-nipp]] butir 2
  dan 4).

## Tafsiran yang perlu dikonfirmasi

- Daftar Group di Kantor Pusat masih data contoh; sumber aslinya belum ada.
- "Menambahkan saldo pada tahun tersebut" ditafsirkan sebagai anggaran
  tambahan yang menaikkan total anggaran tahun berjalan, tanpa persetujuan
  pihak lain.
- "Tidak menyelesaikan" = pendaftaran yang dibayar IW belum berstatus
  Selesai, termasuk kelas yang masih berjalan. Belum dibedakan dari kelas
  yang sudah lewat tanggalnya.
- "Tidak memakai IW" dihitung dari pegawai penerima tahun berjalan saja.
- Corporate Wallet hanya satu. Group pengguna Corporate Wallet masih Kantor
  Pusat dan Regional.
- Saldo yang ditahan untuk kelas terbit tidak ikut ditutup saat pergantian
  tahun (aturan lama, tidak diubah).
