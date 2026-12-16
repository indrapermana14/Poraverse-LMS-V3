# Entitas Wallet tanpa batas anggaran, dengan laporan saldo masuk dan keluar

Tanggal: 2026-12-15

## Konteks

Di [[2026-12-15-entitas-wallet]] tiap anak perusahaan punya "total anggaran
entitas" (`db.entityBudgets`) yang disetel Admin Corpu entitas atau Pusat;
saldo Entitas Wallet (EW) hanya bisa ditambah dari bagian yang belum dibagi.
User bertanya asal angka "belum dibagi Rp 20 jt" lalu mengoreksi: Admin Corpu
entitas menambah dan mengurangi saldo wallet entitasnya sendiri, jadi tidak ada
batas saldo EW; saldo bisa ditambah kapan saja selama tahun anggaran berjalan,
asal ada laporan saldo masuk dan keluar supaya pelaporan wallet cocok dengan
data.

## Pilihan yang dipertimbangkan

1. Pertahankan total anggaran entitas, tambah centang "Anggaran tambahan"
   (dibangun sesaat sebelumnya). Ditolak: tetap ada angka batas yang harus
   diurus dan asalnya membingungkan.
2. Hapus batas; total hanya hasil hitung dari transaksi. **Dipilih.**

## Keputusan

1. EW tidak punya total anggaran dan tidak ada "belum dibagi". "Setel anggaran
   entitas" dihapus (`applyEntityBudget`, `saveEntityBudget`,
   `useSaveEntityBudget`); `db.entityBudgets` tidak dipakai lagi dan tidak
   diisi untuk data baru.
2. Admin Corpu entitas (atau Pusat) memakai Detail wallet → Ubah saldo:
   **Tambah** tanpa batas, **Kurangi** paling banyak saldo tersedia (yang
   ditahan untuk kelas terbit tidak bisa dikurangi). "Pindahkan" disembunyikan
   untuk EW karena tiap entitas hanya punya satu EW. Saldo awal saat membuat EW
   juga tidak dibatasi. Alasan tetap wajib dan tercatat di Log audit.
3. Centang "Anggaran tambahan" hanya untuk Corporate, Group, dan Individual
   Wallet (menaikkan total anggaran Pusat, `raiseBudgetTotal`). Menggantikan
   butir 8 [[2026-12-15-wallet-satu-per-pemilik-dan-tahun-anggaran]] untuk
   bagian EW.
4. Laporan saldo masuk dan keluar:
   - Kartu "Saldo Entitas Wallet {tahun}" (`src/modules/wallet/EntityBudgetCard.jsx`,
     data `entityWalletRows` di `src/data/walletBudget.js`): per anak
     perusahaan Saldo masuk, Saldo keluar, Terpakai kelas (ditahan), Sisa
     saldo. Sisa = masuk − keluar − terpakai − ditahan.
   - "Unduh laporan": CSV rincian tiap transaksi EW tahun berjalan dengan
     kolom Saldo masuk dan Saldo keluar; pembayaran yang ditolak atau
     dibatalkan tidak ikut.
   - Tabel saldo per tahun di Log audit (`walletYearRows`) memisahkan Saldo
     masuk dan Saldo keluar untuk semua wallet, termasuk tahun sebelumnya.
5. Saldo masuk = saldo awal, alokasi, tambah saldo, pindahan masuk. Saldo
   keluar = pengurangan dan pindahan keluar. Pembayaran kelas dihitung
   terpisah sebagai "terpakai" (`walletIn`, `walletOut`, `walletUsed`).

6. Kartu "Saldo Entitas Wallet" punya tombol "Ubah saldo" per entitas yang
   bisa dikelola (membuka Detail wallet); ini pengganti tombol "Setel
   anggaran" bagi Admin Corpu entitas. Tombol "Ubah wallet" dan "Buat
   wallet" disembunyikan bila tidak ada yang bisa diubah atau dibuat (EW:
   nama otomatis, jenis dan pemilik terkunci, satu wallet per entitas).

7. Log audit memuat pengajuan top up Individual Wallet (2026-12-16, user
   menyetujui): baris "Pengajuan top up" saat diajukan dengan keterangan
   menunggu/disetujui/ditolak, dan baris "Pengajuan top up ditolak" saat
   ditolak; jenis aktivitas baru "Pengajuan" (`topupRequestRows` di
   `src/data/walletBudget.js`). Baris ini tidak mengubah saldo; yang
   disetujui tetap tercatat sebagai "Top up disetujui". Pengajuan baru
   menyimpan tahun anggarannya (`requestTopup` di `src/data/api.js`).
9. Admin Corpu Pusat dan Superadmin bisa mengubah saldo Entitas Wallet semua
   entitas dari tab Saldo Entitas Wallet (catatan user 2026-12-16). Entitas
   yang belum punya wallet dibuatkan otomatis dengan saldo Rp 0 saat tombol
   Ubah saldo diklik, supaya tidak perlu lewat form Buat wallet dulu.
   Admin Corpu Entitas mendapat hal yang sama untuk entitasnya sendiri
   (`openEntity` di `src/modules/wallet/WalletPage.jsx`).
8. Keputusan top up mencatat pemutusnya (`decidedBy` dari `walletActor`,
   `decideTopup`); log menampilkan "Disetujui/Ditolak oleh …". Label
   pemutus memakai peran dan entitas (mis. "Admin Corpu Entitas · PT Pelindo
   Multi Terminal"), sama seperti persetujuan pembayaran wallet, bukan nama
   orang. Data contoh log: `seedWalletLogSamples` (hanya dijalankan bila
   tahun anggaran 2026).

## Alasan

- User menyatakan EW dikelola entitasnya sendiri dan yang penting adalah
  jejak saldo masuk dan keluar untuk pelaporan, bukan batas.
- Semua angka laporan dihitung dari riwayat transaksi yang sama dengan Log
  audit, jadi tidak ada angka kedua yang bisa berbeda.

## Tafsiran yang perlu dikonfirmasi

- "Selama masih dalam anggaran tahun berjalan" ditafsirkan sebagai: transaksi
  dicatat pada tahun anggaran berjalan dan sisa saldo ditutup saat pergantian
  tahun, bukan sebagai batas nominal.
- Admin Corpu Pusat tetap boleh menambah dan mengurangi saldo EW semua
  entitas (sama seperti sebelumnya).
