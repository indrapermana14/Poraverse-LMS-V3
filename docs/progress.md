---
type: log
project: rebuild-lms-v2
---

# Progress

## Status saat ini

> Bagian ini selalu ditimpa dengan kondisi terbaru. Riwayat ada di log di bawah.

- **Sedang dikerjakan:** catatan user setelah demo, 4 fase ([[2026-11-18-catatan-user-dan-fase-1]]). Fase 1–4 selesai (Fase 4: [[2026-11-19-fase-4-master-vendor-dan-subcon]]).
- **Langkah berikutnya:**
  - Top up Individual Wallet dibatasi anggaran yang belum dibagi dan ditolak otomatis saat tutup buku selesai sebagai 1.38.0 ([[2026-12-29-top-up-anggaran-dan-tutup-buku]]), di branch `fitur/rilis-1.12.1-1.18.0`, belum masuk `main`. Sisa kecil: penanda nomor 1 di gambar pertama Panduan Jadwal Tutup Buku menunjuk label di tabel histori, bukan pilihan tahun.
  - Catatan "belum di-commit" untuk versi 1.24.0–1.33.0 di bawah sudah tidak berlaku: semuanya sampai 1.37.0 sudah di `main` (PR #42, dicek 2026-12-29).
  - BA POC (`docs/ba-poc/`, Word + PDF, 151 halaman) memuat Manajemen Wallet sampai Entitas Wallet tanpa batas anggaran (PoC-WL-01 s.d. WL-04). **Belum** memuat top up IW dua tahap (2026-12-16), dan bagian wallet di luar bab 2.9/3.9 (diagram 1.2.6 dan 1.2.8, metode pembayaran Entitas Wallet di form kelas, persetujuan pendaftaran kelas EW, tab Tim Saya) belum diperbarui; user memilih "cukup dulu". Dokumen CR (`docs/cr/`) tidak diubah.
  - Top up Individual Wallet dua tahap (DH/GH atau atasan, lalu Admin Corpu Pusat atau entitas) selesai dalam 1.33.0 ([[2026-12-16-top-up-iw-dua-tahap]]), **belum di-commit**. Dikonfirmasi user: Admin Corpu Pusat boleh memutuskan top up anak perusahaan. Masih tafsiran: sumber data DH/GH, pegawai tanpa atasan langsung ke Admin Corpu.
  - Wallet satu per pemilik, anggaran tahun berjalan, penerima IW manual/Excel, saringan tahun di Log audit, dan analitik pemanfaatan IW selesai sebagai 1.33.0 ([[2026-12-15-wallet-satu-per-pemilik-dan-tahun-anggaran]]), **belum di-commit**. Masih tafsiran: daftar Group di Kantor Pusat (data contoh), arti "tidak menyelesaikan kursus", group pengguna Corporate Wallet.
  - Penerima Individual Wallet dipilih per NIPP selesai sebagai 1.32.0 ([[2026-12-15-penerima-iw-per-nipp]]), **belum di-commit**. Masih tafsiran: pegawai yang tidak dipilih masih bisa di-top up, tanpa notifikasi ke pegawai.
  - Entitas Wallet dan Group Wallet khusus PT Pelabuhan Indonesia selesai sebagai 1.31.0 ([[2026-12-15-entitas-wallet]]), **belum di-commit**. Konfirmasi tafsiran: EW hanya untuk pegawai entitas pemilik (bukan entitas turunan), admin entitas induk hanya melihat EW turunan, pegawai tanpa data atasan langsung ke admin entitas, IW pegawai anak perusahaan tetap dari anggaran Pusat.
  - Tambah sertifikat tanpa kelas, Sinkronisasi untuk Admin Corpu, dan Sertifikat saya seperti Pengembangan Saya selesai sebagai 1.29.0 ([[2026-12-10-sertifikat-tanpa-kelas-dan-sinkronisasi-admin]]), dirilis ke `main` 2026-12-10. Termasuk Semua Kursus yang memuat pengajuan dan kelas ([[2026-12-10-semua-kursus-memuat-pengajuan]]; draft Vendor disembunyikan, dikonfirmasi user) dan status kursus Materi belum siap ([[2026-12-10-status-materi-belum-siap]]; tetap tampil di katalog, dikonfirmasi user); tanyakan apakah absensi tatap muka dicatat per hari.
  - Analitik Katalog Qubisa selesai sebagai 1.28.0 ([[2026-12-10-analitik-katalog-qubisa]]). Cara hitung penagihan dan pendapatan sudah dikonfirmasi user.
  - Integrasi Qubisa selesai sebagai 1.27.0 ([[2026-12-10-integrasi-qubisa]]). Konfirmasi tafsiran: biaya wallet = harga Qubisa × kuota, cara masuk peserta ke Qubisa, unduh berkas sertifikat.
  - Halaman masuk, aktivasi akun, dan registrasi undangan baru selesai sebagai 1.26.0 ([[2026-12-10-masuk-aktivasi-undangan]]). Tunggu masukan user atas tampilan peta; minta rumusan strategi resmi Pelindo untuk panel kanan.
  - 14 fitur dari selisih v2 (forum, penilaian essay, absensi, kelola peserta, impor CSV, salin ke kelas, kalender, pengingat, ulasan, profil mitra, dashboard Subcon, klaim LH, kartu Group Wallet) selesai sebagai 1.25.0 ([[2026-12-09-fitur-lanjutan-dari-selisih-v2]]), **belum di-commit**. Tafsiran wallet saat kelola peserta dan definisi pemasukan Subcon menunggu konfirmasi (wallet: BPO).
  - Kompres video materi ([[2026-12-09-kompres-video-materi]]), termasuk proses yang tetap berjalan saat pindah chapter, perbaikan layout sertifikat peserta, tab General, pemisahan sudah/belum diambil di tab kategori, dan grafik pai Kursus per kategori (dengan modal daftar kursus) di Pengembangan Saya dan Dashboard Tim Saya selesai sebagai 1.24.0, **belum di-commit dan belum dirilis**. Masih perlu diuji dengan video 2–5 jam sungguhan.
  - Video singkat + kompres di browser ([[2026-12-09-video-singkat]], [[2026-12-09-kompres-video-singkat]]) dirilis sebagai 1.23.0. Masih perlu diuji di Safari/iOS dan dengan rekaman HP asli (HDR).
  - Manajemen Kompetensi selesai ([[2026-12-09-manajemen-kompetensi]], versi 1.22.0, sudah di `main` lewat PR #23). Tunggu masukan user; tanyakan perlu unggah Excel dan syarat kompetensi per jabatan atau tidak.
  - Analitik, grafik beragam, dan unduh data selesai ([[2026-12-08-analitik-grafik-dan-unduh-data]]); sudah di `main` lewat PR #20. Tunggu masukan user; tanyakan apakah garis akumulasi wallet memang boleh turun saat ada pengembalian dana.
  - Beranda Portaverse (`/`) selesai ([[2026-12-07-beranda-portaverse]]). Tunggu masukan user atas tampilannya.
  - Tampilan versi 1.20.0 sudah dibangun (`public/1.20.0/`, dari commit `dc7e378`). Tampilan 1.21.0 (`29f8478`) dan 1.22.0 (`a7c96ff`) sudah dibangun ke `public/`. Tampilan 1.23.0 dibangun saat versi berikutnya dirilis.
  - Dashboard Semua Kursus dan status Freeze selesai ([[2026-12-09-freeze-dan-dashboard-semua-kursus]]), belum di-commit. Arsip tetap bisa dipulihkan (dikonfirmasi user). Harga dan pembayaran boleh diubah saat Freeze (dikonfirmasi user). Pembayaran wallet yang sudah disetujui juga boleh diubah (dikonfirmasi user; saldo dikembalikan dulu). Metode pembayaran terkunci bila kelas sudah punya peserta (dikonfirmasi user). Vendor tidak boleh mengajukan kelas baru di kursus Freeze (dikonfirmasi user). Pengembalian saldo wallet otomatis tanpa approver (dikonfirmasi user). Admin Corpu juga tidak boleh menambah kelas di kursus Freeze (dikonfirmasi user). Pengajuan kelas yang menunggu review ditahan selama kursusnya Freeze (dikonfirmasi user). Pengembalian saldo selalu penuh, bukan selisih (dikonfirmasi user). Semua tafsiran utama sudah dikonfirmasi; sisanya tercatat di catatan keputusan.
  - Tunggu catatan user berikutnya; semua 19 catatan demo sudah dibangun.
  - Dokumen teknis perlu ditambah kolom Master Vendor (tipe, masa berlaku, status, riwayat).
  - Dokumentasi teknis draft pertama selesai di `docs/teknis/` ([[README]]); menunggu keputusan tech lead di dokumen 05 bagian 10.
- **Blocker / menunggu:**
  - mekanisme kirim sertifikat ke SAP (IT);
  - status `UNDER_REVIEW` vs `READY_PUBLISH`.
- **Prototype tayang:** https://poraverse-lms-v3.vercel.app (deploy otomatis dari `main`).
- **Figma:** file "Portaverse LMS – Redesign UI": fondasi, 11 komponen, layar 01–06. Ikon SVG ada di `design/icons/`. Layar 07–10 tertunda karena batas Figma MCP Starter.
- **Versi prototype:** lihat `CHANGELOG.md` / menu Riwayat Versi ([[2026-11-30-versioning]]).
- **Terakhir diperbarui:** 2026-12-29 (top up mengikuti sisa anggaran dan tutup buku, versi 1.38.0)

## Log

> Entri terbaru di paling atas. Satu entri per sesi kerja. Salin template di bawah.

<!-- TEMPLATE ENTRI

### YYYY-MM-DD — judul singkat sesi

**Tujuan:** apa yang ingin dicapai di sesi ini.

**Dikerjakan:**
- perubahan 1 (`path/ke/file.jsx`)
- perubahan 2

**Keputusan:**
- keputusan + alasannya. Rujuk [[YYYY-MM-DD-judul-keputusan]] kalau ada catatan terpisah.

**Belum selesai / catatan untuk sesi berikutnya:**
- hal yang perlu dilanjutkan
- hal yang perlu ditanyakan ke tim/klien

-->

### 2026-12-29 — Top up mengikuti sisa anggaran dan tutup buku (1.38.0)

**Tujuan:** menguji dan merilis perubahan top up yang belum di-commit.

**Dikerjakan:**
- Persetujuan top up mengecek anggaran yang belum dibagi (`src/data/api.js`, `src/modules/crpu/pages/Approvals.jsx`).
- Top up yang belum diputuskan ditolak sistem saat Individual Wallet tutup buku (`src/data/walletBudget.js`).
- Teks Jadwal Tutup Buku (`src/modules/wallet/BookClosingPage.jsx`), Panduan, Tanya Jawab, form top up, dan empat gambar panduan disesuaikan.

**Dicek:** anggaran kurang, pas, dan habis (layar dan lewat fungsi langsung); saldo dan anggaran berubah sesuai jumlah; Admin entitas tidak bisa memutuskan; tutup buku kemarin, hari ini, dan hanya wallet lain; pergantian tahun; penolakan tampil di riwayat pegawai dan Log audit; lebar ponsel; build.

**Keputusan:** [[2026-12-29-top-up-anggaran-dan-tutup-buku]].

**Belum selesai / catatan untuk sesi berikutnya:**
- `docs/sosialisasi/` (PowerPoint, 36 MB) sengaja tidak di-commit atas permintaan user.
- Versi 1.34.0–1.37.0 belum punya entri di log ini; rinciannya ada di catatan keputusan 2026-12-28 dan `CHANGELOG.md`.

### 2026-12-16 — Pengajuan contoh di Antrean Review bisa disetujui lagi (1.33.1)

- **Masalah:** tiga pengajuan contoh berstatus Menunggu review (PGJ-2026-0041, 0042, 0043) tidak bisa disetujui Admin Corpu Pusat: tombol Setujui dan terbitkan nonaktif dengan pesan isian wajib belum lengkap.
- **Penyebab:** data contohnya bertanggal tetap dan dibuat sebelum aturan Tanggal penjualan ditutup. Tanggal tutupnya kosong, dan kelas PGJ-2026-0043 (mulai 14 Des 2026) sudah lewat. Aturannya sendiri tidak salah dan tidak diubah.
- **Perbaikan:** `refreshReviewSamples` di `src/data/salesClose.js`, dipanggil di `upgradeDb` (`src/data/seed.js`) tiap data dimuat. Hanya untuk tiga pengajuan contoh itu dan hanya selama statusnya IN_REVIEW: tanggal mulai dan selesai digeser ke depan per minggu bila kurang dari 8 hari lagi, dan tanggal tutup penjualan diisi 7 hari sebelum mulai.
- **Dicek:** data lama dan data baru, ketiganya 0 isian kurang; tombol aktif di ketiga halaman review; PGJ-2026-0042 diterbitkan sampai tampil sebagai kursus terbit; simulasi hari ini = 30 Des 2026, 20 Jan 2027, 1 Mar 2027 tetap lolos dan pemanggilan kedua tidak mengubah apa-apa.
- **Catatan:** nama kelas contoh ("Batch 2 — Desember") tidak ikut berubah saat tanggalnya bergeser ke bulan lain. Pengajuan contoh di Vendor (PGJ-2026-0038, revisi) tidak disentuh; tanggal mulainya juga sudah lewat dan harus diperbaiki Vendor saat merevisi.

### 2026-12-16 — BA POC: diagram Subcon dan update Manajemen Wallet

**Tujuan:** perbaiki Gambar 2 dan 3 BA POC (peran Subcon) dan tambahkan update Manajemen Wallet 1.30–1.33 ke BA POC.

**Dikerjakan:**
- Gambar 2 (1.2.2) dan Gambar 3 (1.2.3) digambar ulang: lajur Subcon di bawah, cabang "Materi oleh Subcon?" setelah kursus terbit → Subcon menyusun materi → Gambar 5. Pilih Subcon tetap langkah Vendor/Admin Corpu.
- Bab 2.9: WL-01 menjadi Anggaran Pembelajaran, WL-02 Wadah Wallet diperbarui, baru WL-03 Saldo Entitas Wallet dan WL-04 Analitik dan Log Audit Wallet; mockup baru dari prototype; Testing Scenario dan Summary BRD 3.9 ditambah. Tabel sesudahnya bergeser +2 (113 tabel), halaman +2 (PDF 151 halaman); Daftar Isi dan Daftar Tabel disesuaikan dan dicek cocok dengan halaman isi.
- Berkas: `docs/ba-poc/BA POC ILCS-HO Enhancement LMS 10Des2026.docx` dan `.pdf` (cadangan "(dengan Berita Acara)" tetap ada).

**Keputusan:**
- PDF diubah langsung (redaksi + gambar ulang halaman, huruf Times) karena sumber HTML-nya sudah tidak ada; Word diubah lewat XML dan lolos validasi.
- Update wallet ditunda sampai sesi Management Wallet selesai (atas permintaan user) supaya mockup tidak usang.

**Belum selesai / catatan untuk sesi berikutnya:**
- Top up IW dua tahap (2026-12-16) belum masuk BA POC.
- Bagian wallet di luar bab 2.9/3.9 belum diperbarui (lihat Status saat ini).
- Word belum dibuka di Word/Google Docs untuk dicek tampilannya.

### 2026-12-16 — Top up Individual Wallet dua tahap dan data contoh Log audit (1.33.0)

**Tujuan:** catatan user: top up IW disetujui dua tahap menurut entitas pegawai, dan Log audit punya contoh transaksi beserta siapa yang menyetujui.

**Dikerjakan:**
- Rute dua tahap `topupApproval` dan migrasi/contoh `ensureTopupApprovals` (`src/data/walletBudget.js`); `requestTopup`, `decideTopup`, `getTeamTopups`, `getApprovals` (`src/data/api.js`); hook `useTeamTopups`, `useDecideTeamTopup` (`src/data/hooks.js`).
- Tab Top up wallet di Tim Saya (`src/modules/eval3/TeamTopupTab.jsx`, `TeamPage.jsx`); kolom Tahap persetujuan dan alasan penolakan di `src/modules/crpu/pages/Approvals.jsx`; status tahap di `src/modules/learner/components/WalletPanel.jsx`, `CourseDetail.jsx`, `MyGrowth.jsx`.
- Log audit: pemutus tiap tahap dan baris "Top up disetujui tahap 1" (`topupRequestRows`); data contoh `seedWalletLogSamples` (pembelian kursus IW, top up, pembayaran kelas EW).
- Panduan, tanya jawab, tur, dan changelog 1.33.0.
- Kartu ringkasan Dana pembelajaran untuk Admin Corpu Entitas (`EntitySummary` di `src/modules/wallet/BudgetCard.jsx`): Individual Wallet pegawai dalam cakupan + saldo Entitas Wallet; jatah IW cakupan entitas dihitung dari riwayat saldo (`budgetSummary`), catatan user.
- Admin Corpu Pusat dan Superadmin: tombol Ubah saldo untuk semua entitas; entitas tanpa Entitas Wallet dibuatkan otomatis (saldo Rp 0) lewat `createLmsWallet` saat tombol diklik (`src/modules/wallet/EntityBudgetCard.jsx`), catatan user.
- Perbaikan dari hal yang belum dicek: tabel pemanfaatan IW tidak lagi melebarkan halaman di mobile (`src/modules/wallet/WalletAnalytics.jsx`); pemberitahuan awal top up ke atasan (`src/data/notifBackfill.js`); Admin Corpu Entitas tanpa Entitas Wallet bisa Ubah saldo (wallet dibuat otomatis, `openEntity` di `WalletPage.jsx`); baris log tahap top up memakai tahun keputusannya.
- Sudah diuji: tampilan mobile layar baru, pengingat ke atasan, simulasi pergantian tahun 2027 (data dan layar), Ganti saldo pegawai dengan Anggaran tambahan, Unduh format Excel, Unduh laporan dengan saringan, minta top up dari wallet peserta.
- Daftar Saldo Entitas Wallet dipindah ke tab baru Saldo Entitas Wallet (`TABS` di `src/modules/wallet/WalletPage.jsx`, di sebelah Analitik) dengan saringan Entitas untuk tabel dan Unduh laporan (`src/modules/wallet/EntityBudgetCard.jsx`), catatan user.

**Keputusan:**
- Pusat: DH/GH lalu Admin Corpu Pusat; anak perusahaan: atasan lalu Admin Corpu entitas; saldo bertambah di tahap akhir; menolak wajib beralasan ([[2026-12-16-top-up-iw-dua-tahap]]).

**Belum selesai / catatan untuk sesi berikutnya:**
- Dikonfirmasi user: Admin Corpu Pusat boleh memutuskan top up anak perusahaan.
- Tafsiran: DH/GH memakai data atasan contoh, pegawai tanpa atasan langsung ke Admin Corpu.
- Belum dicek: tombol Minta top up dari halaman kursus (hanya teksnya yang diubah), berkas Excel besar.
- Susulan (dicek 2026-12-16): Minta top up dari halaman kursus ternyata masih menawarkan Wallet grup dan menyebut "dikirim ke Admin CRPU"; diperbaiki di `TopupModal` (`src/modules/learner/pages/CourseDetail.jsx`), dan `requestTopup` (`src/data/api.js`) menolak wallet selain Individual Wallet. Lolos tanpa perubahan: simpan saldo di Entitas Wallet yang baru dibuat otomatis (satu wallet, klik ganda ditolak), unggah Excel 50.000 baris (742 KB, terbaca kurang dari 1 detik), berkas rusak, NIPP berupa angka, berkas kosong.
- Jangan jalankan `prettier --write` di repo ini: tidak ada konfigurasi Prettier, gaya bawaan memformat ulang seluruh berkas.
- Belum di-commit.

### 2026-12-15 — Entitas Wallet tanpa batas anggaran dan laporan saldo masuk/keluar (1.33.0)

**Tujuan:** koreksi user: admin entitas menambah dan mengurangi saldo Entitas Wallet sendiri tanpa batas, asal ada laporan saldo masuk dan keluar.

**Dikerjakan:**
- Total anggaran entitas dihapus: `needFree` tidak membatasi EW, `applyEntityBudget`/`saveEntityBudget`/`useSaveEntityBudget` dihapus, `db.entityBudgets` tidak dipakai (`src/data/walletBudget.js`, `src/data/opsApi.js`, `src/data/hooks.js`).
- Kartu "Saldo Entitas Wallet" menggantikan "Anggaran Entitas Wallet": saldo masuk, keluar, terpakai, sisa per entitas dan "Unduh laporan" (`src/modules/wallet/EntityBudgetCard.jsx`, `entityWalletRows`).
- Ubah saldo EW: Tambah tanpa batas, Kurangi, tanpa Pindahkan dan tanpa centang Anggaran tambahan (`BalanceChange` di `src/modules/wallet/WalletPage.jsx`).
- Tabel saldo per tahun di Log audit memisahkan Saldo masuk dan Saldo keluar (`walletYearRows`, `src/modules/wallet/WalletAuditLog.jsx`).
- Panduan, Tanya Jawab, changelog 1.33.0. Keputusan: [[2026-12-15-entitas-wallet-tanpa-batas-anggaran]].

**Dicek:** data (tambah Rp 900 jt tanpa batas, kurangi, kurangi melebihi saldo ditolak, entitas lain dan Corporate Wallet ditolak, sisa laporan = saldo wallet untuk semua wallet), layar Admin Corpu Entitas (kartu, isi CSV, Ubah saldo) dan Admin Corpu Pusat (kartu, Log audit), `npm run build`.

**Lanjutan 2026-12-16:** tombol Buat wallet disembunyikan untuk Admin Corpu Entitas yang sudah punya EW; tombol Ubah wallet dihilangkan dari EW; tombol "Ubah saldo" di kartu Saldo Entitas Wallet (`EntityBudgetCard.jsx`, `WalletPage.jsx`); Log audit memuat pengajuan top up IW (`topupRequestRows`) beserta pemutusnya (`decidedBy`), dan data contoh log untuk PT Pelindo Multi Terminal (`seedWalletLogSamples` di `src/data/walletBudget.js`). Dicek di data dan layar Admin Corpu Pusat/Entitas.

**Belum dicek:** tampilan mobile; pergantian tahun setelah perubahan ini.

### 2026-12-15 — Wallet satu per pemilik, anggaran tahun berjalan, analitik pemanfaatan IW (1.33.0)

**Tujuan:** enam catatan user atas Manajemen Wallet setelah 1.32.0.

**Dikerjakan:**
- Lanjutan (catatan user berikutnya, masuk 1.33.0): centang "Anggaran tambahan" di Ubah saldo dan Ganti saldo pegawai menaikkan total anggaran tahun berjalan (`raiseBudgetTotal` di `src/data/walletBudget.js`, `adjustLmsWalletBalance` dan `setIndividualBalances` di `src/data/opsApi.js`, `BalanceChange` dan `IndividualTab` di `src/modules/wallet/WalletPage.jsx`); kolom Tahun di tabel Wadah Wallet. Dicek: data (Pusat, Entitas, penolakan lintas cakupan) dan layar Admin Corpu Entitas.
- Group Wallet hanya Group di Kantor Pusat: `HO_GROUPS` (`src/data/classOptions.js`), `gwRecipients` dan migrasi di `ensureEntityWallets` (`src/data/walletBudget.js`), `walletProblems` (`src/data/opsApi.js`), `WalletFormDrawer` (`src/modules/wallet/WalletPage.jsx`).
- Nama wallet otomatis tanpa tahun dan satu wallet per pemilik: `defaultWalletName`, `createLmsWallet`, `updateLmsWallet`; data contoh di `src/data/seedExtra.js` (CW 2025 dilebur ke riwayat wallet yang sama).
- Setel anggaran tanpa pilihan tahun, pergantian tahun mengosongkan saldo: `BudgetDrawer` (`src/modules/wallet/BudgetCard.jsx`), `applyBudgetInput`, `rolloverBudget`, `rolloverIw` (`src/data/iwPolicy.js`).
- Penerima IW manual atau unggah Excel: komponen baru `src/modules/wallet/IwRecipientPicker.jsx`; `parseNippList` menerima baris Excel.
- Saringan tahun dan saldo per tahun di Log audit: `walletYearRows`, `getWalletYearBalances`, `useWalletYearBalances`, `src/modules/wallet/WalletAuditLog.jsx`.
- Analitik pemanfaatan IW: `iwParticipation`, `IwUsage` di `src/modules/wallet/WalletAnalytics.jsx`.
- Panduan dan Tanya Jawab (`src/modules/guide/`), `src/data/changelog.js` 1.33.0.

**Keputusan:**
- Lihat [[2026-12-15-wallet-satu-per-pemilik-dan-tahun-anggaran]]. Dependensi baru disetujui user: read-excel-file 9.3.28 dan write-excel-file 4.1.17.

**Sudah dicek** (origin terpisah, data baru dan data lama hasil migrasi): nama dan group hasil migrasi; wallet kedua untuk pemilik yang sama ditolak; form Buat wallet (nama otomatis, peringatan ganda); Setel anggaran tanpa pilihan tahun; combo box (mouse dan papan ketik), hapus baris, unggah .xlsx dengan NIPP tidak dikenal; terapkan anggaran (saldo pegawai yang dilepas ditarik); saringan tahun Log audit (2025, 2026, 2027); simulasi pergantian tahun (semua saldo 0) lalu setel anggaran 2027; analitik IW sebagai Pusat dan Admin Corpu Entitas; `npm run build`.

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum dicek: tombol "Unduh format Excel" (berkasnya dibuat lewat library yang sama dan terbaca kembali, tetapi tombolnya tidak diklik), tampilan mobile, berkas Excel berisi ribuan baris.
- Data contoh belum punya pegawai "membeli, semua selesai" di analitik IW.
- Tanyakan sumber daftar Group di Kantor Pusat dan arti "tidak menyelesaikan kursus".

### 2026-12-15 — Penerima Individual Wallet dipilih per NIPP (versi 1.32.0)

**Tujuan:** catatan user: "Jumlah pegawai" di Setel anggaran diganti pilihan NIPP penerima IW, ditambah unggah daftar NIPP.

**Dikerjakan:**
- Isian "Pegawai penerima Individual Wallet" (pilihan ganda + "Pilih semua pegawai" + "Unggah daftar NIPP") menggantikan angka jumlah pegawai (`src/modules/wallet/BudgetCard.jsx`).
- `iwRecipients` di anggaran tahunan, `iwRecipientIds`, `parseNippList`, `shiftIwRecipients` (`src/data/walletBudget.js`); `rolloverIw` hanya mengisi saldo penerima (`src/data/iwPolicy.js`); analitik menghitung penerima saja (`src/data/opsApi.js`).
- Panduan, tanya jawab, changelog 1.32.0.

**Keputusan:**
- Lihat [[2026-12-15-penerima-iw-per-nipp]]. Perubahan penerima di tahun berjalan berlaku langsung (saldo diberi atau ditarik), dikonfirmasi user.

**Diperiksa (tab terpisah):** `npm run build` lolos; form Setel anggaran sebagai Admin Corpu Pusat, unggah CSV (3 dipakai, 1 tidak ditemukan), dialog konfirmasi, terapkan; lewat fungsi data: keluarkan lalu masukkan lagi pegawai, daftar kosong ditolak, rencana tahun depan dan simulasi pergantian tahun.

**Belum selesai / catatan untuk sesi berikutnya:**
- Konfirmasi tafsiran di catatan keputusan. Belum dicek: tampilan ponsel, daftar pegawai berjumlah ribuan.
- Semua perubahan 1.31.0 dan 1.32.0 **belum di-commit**.

### 2026-12-15 — Entitas Wallet dan Group Wallet khusus PT Pelabuhan Indonesia (versi 1.31.0)

**Tujuan:** catatan user: GW hanya untuk grup di PT Pelabuhan Indonesia (HO); tambah Entitas Wallet (EW) yang anggarannya dikelola admin entitas sendiri, Admin Corpu Pusat tetap bisa mengelola.

**Dikerjakan:**
- Jenis wallet `EW` dan anggaran entitas `db.entityBudgets`; migrasi GW anak perusahaan → EW (`ensureEntityWallets`, `applyEntityBudget`, `entityBudgetRows` di `src/data/walletBudget.js`; contoh `wl5`, `wl6` di `src/data/seedExtra.js`).
- Hak kelola per wallet `canManageWallet`, saldo dari anggaran yang menaungi (`needFree`), larangan pindah saldo lintas anggaran, `saveEntityBudget`, langkah persetujuan pembayaran `ENTITY` (`src/data/opsApi.js`).
- Rute pendaftaran dipindah ke `src/data/enrollRoute.js`: GW = Admin Wallet Corpu Pusat → Admin Corpu; EW = atasan peserta (`SUPERIOR`) → Admin Corpu entitas pemilik (`ENTITY`). `enroll`, `decideEnrollment`, `getApprovals`, `getTeamEnrollments` (`src/data/api.js`); Kelola peserta (`src/data/classOpsApi.js`).
- Layar: form Buat wallet 3 jenis dan detail wallet (`src/modules/wallet/WalletPage.jsx`), kartu Anggaran Entitas Wallet (`EntityBudgetCard.jsx`), `BudgetCard.jsx` hanya untuk Pusat, tab Pendaftaran kelas di Tim Saya (`src/modules/eval3/TeamEnrollTab.jsx`, `TeamPage.jsx`), Persetujuan (`src/modules/crpu/pages/Approvals.jsx`), detail kursus peserta (`CourseDetail.jsx`), form kelas (`ClassAttributeInputs.jsx`, `ClassEditor.jsx`, `attributeColumns.jsx`).
- Koreksi user di hari yang sama: nama EW dibuat sistem `EW-[kode entitas]-[tahun]` (`ewDefaultName`), dan admin wallet semua jenis (CW, GW, EW) tidak lagi diisi di LMS karena diatur di Role Management modul TMS; isian, kolom Admin, dan `updateLmsWalletAdmins` dihapus (`WalletPage.jsx`, `opsApi.js`).
- Koreksi user berikutnya: nama Corporate Wallet juga dibuat sistem, `CW-[tahun]`; `ewDefaultName` menjadi `defaultWalletName(type, entityId, year, taken)`. CW kedua di tahun yang sama `CW-2026-2`; Group Wallet yang diubah menjadi Corporate Wallet diberi nama baru.
- Kelas contoh `k79-ew` (`EW-SPMT-2026`) dengan dua pendaftaran menunggu; `d1` diberi atasan contoh (`src/data/eval3Data.js`). `personById` mencari juga di direktori pegawai (`src/data/api.js`).
- Panduan, tanya jawab, tur, dan changelog 1.31.0.

**Keputusan:**
- Lihat [[2026-12-15-entitas-wallet]] (jawaban user: anggaran entitas sendiri; aturan kelas sama dengan GW; EW dibuat manual dan hanya berlaku untuk entitasnya; penyetuju atasan peserta dan admin entitas).

**Diperiksa (tab terpisah, data baru):** `npm run build` lolos; Admin Corpu Pusat (kartu anggaran, Anggaran Entitas Wallet, Buat wallet EW, Setel anggaran entitas); Admin Corpu Entitas (hanya EW entitasnya, detail dan Ubah saldo, Persetujuan, form Ubah/Tambah kelas dengan EW); Atasan (Tim Saya → Pendaftaran kelas); Peserta HO (kelas EW terkunci). Aturan izin, batas anggaran, pembayaran `ENTITY`, dan rute atasan → admin diuji lewat pemanggilan fungsi data di browser.

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum diperiksa lewat klik: Vendor/Subcon memilih EW di pengajuan, impor CSV kelas dengan EW, kelas Qubisa EW, pergantian tahun anggaran entitas, Kelola peserta (tambah/pindah) di kelas EW, tampilan mobile.
- Konfirmasi tafsiran di catatan keputusan.
- `docs/` belum punya catatan keputusan untuk anggaran wallet 2026-12-07 dan versi 1.30.0.

### 2026-12-10 — Simpan draft dan label Kerjakan sendiri (versi 1.29.2)

**Dikerjakan:**
- Judul baris beranda peserta "Baru di Portaverse" → "Baru di Portaverse Learning" (`LearnerHome.jsx`; permintaan user).
- "Tersimpan otomatis" + "Simpan dan keluar" di kepala form → satu tombol "Simpan draft" di bilah bawah sebelah Lanjut/Kirim/Terbitkan (`SaveDraftButton` di `SubmissionEditor.jsx`, dipakai juga `QubisaDraftPage.jsx`; permintaan user). Tombol menyimpan tanpa pindah halaman; simpan otomatis tetap berjalan di belakang layar supaya isian tidak hilang (tafsiran). Form Subcon dan penyusun materi belum diubah.
- Label "Kerjakan sendiri (…)" dan "Dikerjakan … · n chapter" mengikuti akun pembuat lewat `makerName` (`src/data/rules.js`, `MaterialStep.jsx`, `ClassAttributeInputs.jsx`). Admin yang mengubah kelas terbit milik Vendor tetap melihat "Vendor" (`AdminCourseDetail.jsx`).

### 2026-12-10 — Daftar kelas di Semua Kursus tertutup (versi 1.29.1)

**Dikerjakan:**
- Bawaan "Tampilkan kelas" dimatikan (`src/modules/crpu/pages/AdminCourses.jsx`). Dirilis ke `main`.

### 2026-12-10 — Semua Kursus memuat pengajuan dan kelas (versi 1.29.0)

**Tujuan:** semua kursus dan kelas, apa pun statusnya, tampil di Semua Kursus dan bisa disaring.

**Dikerjakan:**
- Baris pengajuan kursus (termasuk Qubisa) dan baris kelas di bawah kursusnya (`src/data/api.js`, `src/data/qubisaApi.js`, `src/modules/crpu/pages/AdminCourses.jsx`).
- Filter Status kursus (pengganti tab) dan filter Kelas (pengajuan kelas baru, materi); kartu Pengajuan di dashboard (`CourseDashboard.jsx`).
- Panduan, tanya jawab, dan sasaran tur disesuaikan; warna `orange` ditambahkan di `StatCard` (`src/components/ui.jsx`).

**Keputusan:**
- [[2026-12-10-semua-kursus-memuat-pengajuan]]. Draft Vendor yang belum dikirim tidak tampil (dikonfirmasi user).

**Belum selesai / catatan untuk sesi berikutnya:**
- Gambar panduan Semua Kursus belum dibuat ulang (`scripts/panduan-gambar.mjs`).

### 2026-12-10 — Status kursus Materi belum siap (versi 1.29.0)

**Tujuan:** kursus yang materinya belum siap tidak lagi berstatus Terbit.

**Dikerjakan:**
- Status Materi belum siap: tab, kartu, dan grafik di Semua Kursus, detail kursus/kelas, Kursus Saya Vendor (`src/data/rules.js`, `src/data/api.js`, `src/components/CourseFacts.jsx`, `AdminCourses.jsx`, `CourseDashboard.jsx`, `AdminCourseDetail.jsx`, `VendorCourses.jsx`).
- Kartu lama "Materi belum siap" (jumlah kelas) diganti kartu status (jumlah kursus); jumlah kelas tetap di kolom Materi.

**Keputusan:**
- Terbit bila minimal satu kelas berjalan/akan datang materinya siap: [[2026-12-10-status-materi-belum-siap]].
- Kursus Materi belum siap tetap tampil di katalog dan bisa didaftari (dikonfirmasi user).

**Belum selesai / catatan untuk sesi berikutnya:**
- Absensi kelas tatap muka per hari atau per chapter belum dijawab.

### 2026-12-10 — Tambah sertifikat, Sinkronisasi Admin, Sertifikat saya (versi 1.29.0)

**Dikerjakan:**
- `CertUpload.jsx`: `AddCertificateMenu`, modal unggah tanpa wajib kelas, mode isi manual; `certApi.js` (`isLhClaim`, `getCertPeople`, `noLearningHour`); label di `CertDialogs.jsx`, `Approvals.jsx`, `growth.js`.
- `CertRecordsTab.jsx`: bilah satu baris, tombol Sinkronisasi, menu Tambah sertifikat (`CertificateMenu`: Buat dan Unggah sertifikat); `syncCertificates` terbuka untuk Admin Corpu sesuai cakupan.
- `MyCertificates.jsx`: memakai `CertificateHistory` (dipindah dari `MyGrowth.jsx`); kartu sertifikat lama dan `LearnerCertificatesPage` (tidak terpakai) dihapus.
- Filter Periode di Sertifikat dan Semua sertifikat memakai `PeriodPicker` dan menyaring menurut tanggal terbit saja (disetujui user). Diperiksa: Tahun ini 27 dari 51 sertifikat (Pusat), 12 dari 17 (Entitas).
- Kategori template sertifikat menjadi tiga (`TEMPLATE_CATEGORIES` di `seedExtra.js`); satu kategori per template; data lama dipindah oleh `splitOldTemplates` (template Pelatihan dipecah jadi dua).
- Panduan, FAQ, dan tur disesuaikan.

**Keputusan:** [[2026-12-10-sertifikat-tanpa-kelas-dan-sinkronisasi-admin]].

**Diperiksa (browser):** Peserta unggah tanpa kelas → Admin Pusat menyetujui; Admin Pusat isi manual dan unggah untuk pegawai tanpa kelas; sinkronisasi Pusat (+5) dan Entitas (+1, hanya entitasnya); Sertifikat saya Pusat dan Entitas; 375 px tanpa gulir samping; `vite build` lolos.

Lewat fungsi data: nomor ganda ditolak, unggah ulang setelah ditolak, klaim LH atas sertifikat yang sudah dicatat tidak menggandakan. Vendor wajib memilih kelas; Vendor dan Subcon tidak punya tombol Sinkronisasi.

**Catatan:** Admin Entitas contoh (Sari) belum punya sertifikat sehingga Sertifikat saya kosong.

### 2026-12-10 — Penandatangan template sertifikat Versi 1 (versi 1.28.0)

- **Diubah:** Input Manual dan data penandatangan sama-sama menampilkan Nama, NIPP, Jabatan, Instansi; tanda tangan selalu QR Code, unggah gambar dihapus (`src/modules/certificate/TemplateFormV1.jsx`, `src/data/certDesign.js`). Dikerjakan di sesi lain.

### 2026-12-10 — Analitik Katalog Qubisa (versi 1.28.0)

- **Ditambah:** analitik di atas daftar kursus Katalog Qubisa: lima angka utama dengan pertumbuhan, empat kelompok grafik yang bisa disembunyikan, daftar peserta saat grafik diklik, dan Unduh data (`src/modules/qubisa/QubisaAnalytics.jsx`, `src/data/qubisaAnalytics.js`, `src/data/qubisaSample.js`). Keputusan dan cara hitung: [[2026-12-10-analitik-katalog-qubisa]].
- **Panduan:** artikel Qubisa Admin dan Vendor ditambah gambar Analitik dan arti penagihan, pendapatan, selisih.
- **Dicek:** Admin Corpu Pusat, Admin Corpu Entitas, Vendor, dan lebar ponsel.

### 2026-12-10 — Panduan: peran sesuai tautan dan artikel Qubisa (versi 1.27.0)

- **Perbaikan:** tautan `/panduan?peran=crpu&…` membuka panduan Peserta bila peran aktif bukan Admin; sekarang mengikuti tautan ([[2026-11-25-panduan-per-peran]]).
- **Ditambah:** `src/modules/guide/guideQubisa.js`: 4 artikel (Peserta, Vendor, Admin Corpu, Superadmin), 10 gambar, dan tanya jawab Qubisa. Label "Dibuat oleh Qubisa" di tabel Semua Kursus (`AdminCourses.jsx`).
- **Menu peran di Panduan:** label peran menjadi menu (`RoleMenu` di `GuidePage.jsx`); hanya mengganti isi Panduan, bukan peran aktif. Di ponsel ada di daftar artikel.
- **"Coba langsung di aplikasi":** tautan membawa `?tutorial=<id artikel>&peran=<peran>`; peran dipakai di `sessionSlice.js`. Artikel tanpa tutorial khusus memakai langkah dari gambar bernomornya sendiri (`src/modules/tour/guideTour.js`); gambar yang butuh klik dulu dilewati supaya tidak membuat draft, dan langkah yang bagiannya tidak ada di layar dilewati. Tutorial khusus baru: Kursus Qubisa (Admin, Vendor, Peserta/Atasan).
- **Pilihan Kompetensi di form kelas:** dikelompokkan menurut fungsi jabatan; bila fungsi jabatan diisi, hanya fungsi itu dan kompetensi umum yang tampil (`CompetencyField.jsx`, [[2026-12-09-manajemen-kompetensi]]).
- **Form template sertifikat dua versi:** drop down di kanan atas; Versi 1 form isian (`TemplateFormV1.jsx`), Versi 2 kanvas ([[2026-12-10-form-template-dua-versi]]).
- **Form kelas Qubisa:** Subcon dihilangkan, trainer dan contact person hanya pratinjau (`src/modules/qubisa/QubisaPeople.jsx`, [[2026-12-10-integrasi-qubisa]]). Kolom Harga Subcon dibiarkan (pilihan user). Kelas Qubisa yang terbit sebelumnya belum punya data ini.
- **Dicek:** 7 panduan × 3 peran aktif (Peserta, Vendor, tanpa peran), semua gambar artikel ada, build.

### 2026-12-10 — Integrasi kursus Qubisa (versi 1.27.0)

**Tujuan:** menganalisis flow Qubisa lama, mengusulkan flow dan layout baru, lalu membangunnya.

**Dikerjakan:**
- Analisis, usulan flow, layout, dan revisi lingkup di `docs/analisis/2026-12-10-flow-qubisa.md`.
- Data dan aturan: `src/data/qubisaData.js`, `qubisaApi.js`, `qubisaHooks.js`; kaitan di `api.js` (daftar/tolak), `classOpsApi.js` (keluarkan peserta), `rules.js` (`buildSteps`), `certApi.js` + `seedExtra.js` (kanal sertifikat QUBISA), `accessApi.js` (izin `qubisa`, `admin.qubisa`), `navConfig.js`, `App.jsx`.
- Layar baru di `src/modules/qubisa/`: Katalog Qubisa, Terbitkan (juga untuk review), kursus Qubisa Vendor, Integrasi Qubisa, status kelas peserta, halaman simulasi situs Qubisa.
- Ubah: `AdminCourseDetail.jsx` (cabang Qubisa), `ReviewQueue.jsx`, `VendorCourses.jsx`, `Partners.jsx` (sakelar Qubisa), kartu dan halaman kursus peserta, `Classroom.jsx`, `CourseHistory.jsx`.
- Diperiksa di browser: Admin Pusat (terbit, tinjau perubahan, tambah kelas), Vendor (ajukan, kelola), Admin Corpu (review dan setujui), Admin Entitas (lihat saja kursus Pusat), Peserta (label, daftar, halaman kelas, simulasi hasil gagal/berhasil, riwayat sertifikat), Superadmin (kirim ulang, simulasi perubahan).

**Keputusan:**
- Lihat [[2026-12-10-integrasi-qubisa]]: belajar sepenuhnya di Qubisa; LMS mengatur kursus, jadwal, harga, pembayaran, menerima sertifikat + LH.

**Belum selesai / catatan untuk sesi berikutnya:**
- Uji lanjutan (sesi yang sama) lolos: sakelar Qubisa di Master Vendor (Vendor tanpa izin hanya bisa melihat), ubah jadwal/kuota kelas, unggah sertifikat manual, minta revisi lalu kirim ulang, tolak dengan alasan, terbit dengan Corporate Wallet (target wajib terdaftar otomatis) dan Group Wallet + Evaluasi Level 3, tolak saat saldo wallet kurang.
- Perbaikan dari uji: label biaya wallet kelas Qubisa menjadi "Biaya Qubisa" (prop `costLabel` di `WalletPicker`, catatan transaksi wallet), penjelasan metode pembayaran tanpa harga Subcon, status draft yang direvisi/ditolak (beserta alasan) untuk Admin, izin Qubisa tampil di detail Vendor.
- Belum dicoba: pendaftaran peserta ke kelas Qubisa Group Wallet sampai disetujui, dan tahap Evaluasi Level 3 yang terbuka setelah sertifikat Qubisa diterima.
- Tafsiran yang perlu dikonfirmasi ada di catatan keputusan.

### 2026-12-10 — Redesign halaman masuk, aktivasi akun, dan registrasi undangan (versi 1.26.0)

**Tujuan:** redesign login, aktivasi akun, dan registrasi undangan Portaverse lama ke gaya prototype; panel kanan diganti peta dunia Pelindo dan strateginya.

**Dikerjakan:**
- Layout bersama dan ilustrasi: `src/modules/auth/AuthLayout.jsx` (panel kanan + slide strategi), `WorldMap.jsx` (peta titik SVG, rute, pelabuhan berdenyut), `worldShapes.js` (poligon garis pantai sederhana).
- Masuk `/masuk` (`LoginPage.jsx`): email + kata sandi → OTP, SSO simulasi, lupa kata sandi, status pendaftaran (ditinjau/ditolak/undangan belum selesai/tanpa role), daftar akun contoh.
- Aktivasi `/aktivasi` (`ActivationPage.jsx`): 4 langkah lama dengan tampilan baru → Review Signup.
- Undangan `/undangan/:code` (`InvitationSignupPage.jsx`): form eksternal → Review Signup; layar kedaluwarsa/terpakai/tidak valid/undangan internal.
- Data: `src/data/authApi.js`; `ensureAccess` di `accessApi.js` diekspor.
- Superadmin: status undangan "Sudah registrasi", menu "Buka tautan registrasi", detail Review Signup lebih lengkap, `?sub=` membuka sub-tab (`UserTab.jsx`, `shared.jsx`).
- Pemilih peran pindah ke `/masuk/peran` (`Landing.jsx`, `PortalHome.jsx`); tur tidak muncul di halaman auth (`TourHost.jsx`).
- Changelog 1.26.0.

**Keputusan:**
- Registrasi ranah TMS: alur tidak diubah, Review Signup tidak diperluas; undangan eksternal tetap lewat review ([[2026-12-10-masuk-aktivasi-undangan]]).

**Diperiksa (browser pane, server uji port 5176/5177, data contoh terpisah):**
- Masuk Peserta lewat OTP (kode salah → sisa percobaan, kode benar → Beranda Portaverse).
- Registrasi undangan: validasi kosong, isi lengkap → status ditinjau; masuk dengan email itu → status ditinjau; Superadmin Approve → masuk menampilkan "belum punya role"; daftar undangan "Sudah registrasi".
- Aktivasi NIPP 108377 (email manual) → kode email → kata sandi lemah ditolak → dokumen (file diisi lewat skrip uji) → terkirim.
- Lupa kata sandi sampai pesan berhasil; ponsel 375 px tanpa gulir samping; `vite build` lolos.

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum dicek: SSO di ponsel, alur ditolak → "Ajukan aktivasi ulang", Safari (animasi `r` lingkaran pelabuhan tidak jalan di Safari).
- Panduan/FAQ belum diperbarui untuk halaman masuk baru.

### 2026-12-09 — 14 fitur dari selisih v2 (versi 1.25.0)

**Tujuan:** user meminta 14 fitur dari [[2026-12-09-selisih-fitur-v1-v2-v3]].

**Dikerjakan:**
- Forum kursus/kelas/chapter: `src/data/forumApi.js`, `forumHooks.js`, `src/modules/forum/`; dipasang di `CourseDetail.jsx`, `Classroom.jsx` (`ClassroomForum`), `AdminCourseDetail.jsx`, `TrainerClassPage.jsx`, `TrainerChapterPage.jsx`.
- Penilaian essay/unggah: `gradingData.js`, `gradingApi.js`, `gradingHooks.js`, `src/modules/grading/GradingPage.jsx`; menu Penilaian Tes (`/crpu/penilaian`, `/vendor/penilaian`); status "Menunggu penilaian" di `Classroom.jsx`; `opsApi.js` tidak menghitung jawaban yang belum dinilai sebagai belum lulus; teks `QuestionsEditor.jsx`.
- Absensi dan kelola peserta (Tambah, Keluarkan, Pindahkan): `classOpsApi.js`, `classOpsHooks.js`, `src/modules/classops/` (`AttendancePanel` dan daftar peserta); di tab Peserta `AdminCourseDetail.jsx`, `VendorCourses.jsx`, dan `TrainerClassPage.jsx`.
- Impor CSV + duplikat + salin ke kelas lain: `src/modules/content/{csv.js,contentImport.js,ImportDialog.jsx,CopyToClassDialog.jsx}`, `contentCopyApi.js`, `contentCopyHooks.js`; `ContentEditor.jsx`, `MaterialWorkspace.jsx`, `QuestionsEditor.jsx`.
- Kalender Pembelajaran + Atur pengingat: `calendarApi.js`, `calendarHooks.js`, `src/modules/calendar/`, `reminderSettings.js`, `reminders.js`.
- Ulasan di halaman kursus: `reviewApi.js`, `reviewHooks.js`, `learner/components/CourseReviews.jsx`.
- Profil Vendor/Subcon + evaluasi: `partnerProfileApi.js`, `partnerProfileHooks.js`, `src/modules/partnerProfile/`; tombol "Lihat profil" di `Partners.jsx`.
- Dashboard Subcon: `subconDashApi.js`, `subconDashHooks.js`, `subcon/pages/SubconDashboard.jsx`, `subconDashBits.jsx`.
- Klaim LH + isian keputusan: `certApi.js`, `claimHooks.js`, `certificate/ClaimLH.jsx`, `CertDialogs.jsx`, `CertRecordsTab.jsx`, `MyCertificates.jsx`, `growth.js`, `MyGrowth.jsx`, `Approvals.jsx`.
- Kartu Group Wallet di Dashboard Tim Saya: `teamWalletApi.js`, `teamWalletHooks.js`, `eval3/GroupWalletCard.jsx`, `TeamDashboard.jsx`.
- Wiring: `App.jsx`, `accessApi.js` (izin `grading`, `calendar`, `partner.profile`, `partner.dashboard`), `navConfig.js`, `hooks.js` (`useApiMutation` diekspor), `api.js`, `rules.js`.
- Changelog 1.25.0 (`src/data/changelog.js`, `npm run changelog`).

**Keputusan:**
- Penilai essay = Vendor dan Admin Corpu; klaim LH satu alur dengan Tambah sertifikat; impor = CSV diisi di Excel; profil mitra termasuk evaluasi (jawaban user). Rincian dan tafsiran di [[2026-12-09-fitur-lanjutan-dari-selisih-v2]]; membatalkan butir 7 [[2026-11-19-struktur-tabel-v3]].
- Tidak ada aturan wallet baru; bagian kelola peserta yang menyentuh saldo ditandai TAFSIRAN dan menunggu BPO.

**Diperiksa (browser pane, server uji port 5176, data contoh terpisah):**
- Putaran 1: semua 14 fitur dibuka dan dicoba per peran.
- Putaran 2: pindah 2 peserta sekaligus (kursi, status, notifikasi), tujuan tidak sah ditolak; tambah peserta ke kelas Group Wallet → menunggu dua persetujuan; tolak klaim (alasan min. 10 huruf) lalu kirim ulang; ubah profil, logo, galeri, dokumen, kontak Vendor; Atur pengingat (120 hari ditolak, H-5/H-1 dan mematikan tersimpan); Salin ke kelas lain; impor soal CSV (4 masuk, 2 ditolak, baris contoh dilewati); forum hanya-baca saat kelas selesai dan saat Freeze; Superadmin (Kalender, Penilaian, profil Subcon, tab Peserta); ponsel 375 px (tab Peserta, Kalender, Penilaian, Profil Vendor, Dashboard Subcon, kartu Group Wallet) tanpa gulir samping.
- Diperbaiki saat uji: form galeri/kontak profil membuat halaman gagal tampil (`partnerProfile/Sections.jsx`, nilai event dibaca sebelum `setState`); kotak konfirmasi keputusan klaim digulir ke layar (`ClaimLH.jsx`); "Kelas Kelas tatap muka" di kartu Group Wallet; laporan tidak menghitung jawaban belum dinilai sebagai belum lulus.

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum diuji: pindah peserta kelas Individual Wallet (pengembalian + potongan; tidak ada data contoh), edit Profil Subcon sendiri (komponen sama dengan Vendor), pesan untuk berkas dokumen bertipe salah dan email kontak tidak sah di layar, laci penilaian dan dialog form di lebar ponsel.
- Celah: Review Materi Vendor dan Tugas Saya Subcon belum punya jalan masuk ke daftar peserta; lencana Riwayat Kursus dan teks panduan belum disesuaikan dengan alur klaim; baris video di impor hanya kerangka; belum ada "Salin ke kelas lain" di dalam pengajuan materi; audit wallet menamai pengembalian "Pengembalian, kelas batal".
- Tanyakan: definisi pemasukan Subcon (tafsiran Harga Subcon × peserta, perkiraan 70%); aturan wallet saat tambah/keluarkan/pindah peserta (BPO); penetapan atasan sebagai approver Group Wallet.
- Belum di-commit.

### 2026-12-09 — Dashboard Semua Kursus dan status Freeze untuk kursus/kelas

**Tujuan:** user meminta dashboard di menu Semua Kursus dan aksi untuk freeze/non-aktifkan kursus atau kelas.

**Dikerjakan:**
- Data dan aturan (`src/data/rules.js`, `src/data/api.js`, `src/data/hooks.js`)
  - `offCatalog`, `publishState`, `PUBLISH_STATE` (Terbit, Freeze, Diarsipkan).
  - `setFrozen({ kind, id, frozen, reason })` + `useSetFrozen`; `setArchived` kini menerima alasan dan melepas Freeze.
  - `updateClass` boleh saat kelas/kursus Freeze, hanya `FROZEN_EDIT_FIELDS` (termasuk harga dan pembayaran sejak konfirmasi user; `WALLET_HOLD_FIELDS` memicu batal + tahan ulang saldo wallet, diperiksa sebelum data diubah); perbandingan perubahan dinormalkan supaya riwayat tidak mencatat isian yang tidak diubah.
  - Katalog dan pendaftaran tertutup saat Freeze: `learnerCourse`, `getCourses({ learner })`, beranda peserta, `enroll` ("Pendaftaran kelas ini sedang ditutup sementara."). Kelas Freeze tetap terlihat oleh peserta yang terdaftar.
  - `getAdminCourses` mengembalikan `state` dan `frozenClassCount`.
  - Ikut menutup: `curationApi.js` (status `FROZEN`, label di `Recommendations.jsx`), `salesClose.js` (batal otomatis dijeda), `shortVideoApi.js`, `learner/pages/CourseDetail.jsx`.
- Layar Admin Corpu
  - `src/components/PublishState.jsx` (baru): `StateMenu` (titik tiga) dan `StateDialog` (penjelasan + alasan wajib).
  - `src/modules/crpu/pages/CourseDashboard.jsx` (baru): 7 kartu ringkasan (Terbit/Freeze/Diarsipkan menyaring tabel) dan 3 grafik yang bisa disembunyikan (per status, rumpun jabatan, penyelenggara); mengikuti filter entitas.
  - `AdminCourses.jsx`: tab status Terbit/Freeze/Diarsipkan, titik tiga per baris di kolom yang menempel, alasan di kolom Status.
  - `AdminCourseDetail.jsx`: tombol Freeze/Aktifkan kembali/Arsipkan/Pulihkan, peringatan saat Freeze/arsip, titik tiga per kelas, tombol Ubah + `ClassDrawer` saat Freeze.
  - `CourseFacts.jsx`: `PublishStatus` mengenal Freeze.
- Vendor: `vendor/components/ClassEditor.jsx` (`lockPayment`), `vendor/pages/VendorCourses.jsx` (badge Freeze + alasan di kursus dan kelas).
- Panduan: `guideContent.js` (`a-kursus`: 3 gambar, tabel "Freeze atau Arsipkan?", tips), `guideForms.js`, `guideExtra.js`, `faqContent.js` (2 pertanyaan baru), `tour/tours.js`; gambar `public/panduan/a-kursus-*.jpg` dibuat ulang (tambah `a-kursus-3.jpg`).

**Keputusan:**
- Freeze + Arsipkan, peserta terdaftar tetap belajar, dashboard di atas tabel (jawaban user). Rincian dan tafsiran di [[2026-12-09-freeze-dan-dashboard-semua-kursus]]; mengubah [[2026-11-25-kelas-terbit-terkunci]] (kelas terbit boleh diubah saat Freeze).

**Diperiksa (Chrome, data contoh):**
- Admin Corpu Pusat: dashboard 1440 dan 375 px tanpa gulir samping; Freeze kursus dari tabel (alasan kosong ditolak), Freeze dari detail, Freeze satu kelas, Ubah kelas saat Freeze (nama tersimpan, pembayaran tidak berubah), Aktifkan kembali, Arsipkan saat Freeze, Pulihkan; tombol Ubah hilang setelah aktif lagi.
- Peserta: kursus Freeze hilang dari Jelajah (9 → 7), kelas Freeze hilang dari halaman kursus, kursus tetap ada di Kursus saya dan ruang belajarnya terbuka.
- Vendor: badge Freeze dan alasan tampil di Kursus Saya; notifikasi ke Vendor dan peserta ONGOING terkirim.

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum dicek: Admin Corpu Entitas dan Superadmin, tab Fundamental/Atur Rekomendasi dengan kursus Freeze, video singkat yang menaut ke kursus Freeze, batal otomatis penjualan saat Freeze, ubah jadwal/trainer/target lewat laci (baru nama kelas yang diuji), peserta yang belum terdaftar membuka tautan langsung kursus Freeze.
- Dikonfirmasi user: arsip tetap bisa dipulihkan (tombol Pulihkan dipertahankan).
- Dikonfirmasi user: harga dan pembayaran boleh diubah saat Freeze. Diuji: ubah harga katalog lewat laci (tersimpan, riwayat hanya mencatat "harga"); lewat `updateClass`: ganti ke Group Wallet + Harga Vendor (permintaan PENDING dibuat), ubah Harga Vendor (lama CANCELLED, baru PENDING), saldo kurang/wallet salah jenis/CW tanpa target ditolak tanpa mengubah data, pembayaran PAID menolak ubah Harga Vendor tetapi harga katalog tetap bisa, kelas berpeserta menolak ganti metode, kelas tidak Freeze ditolak. Kunci laci saat PAID terlihat; kunci laci "sudah punya peserta" belum dilihat di layar.
- Dikonfirmasi user: pembayaran wallet yang sudah disetujui boleh diubah. `refundClassWallet` (`src/data/opsApi.js`) mengembalikan seluruh Harga Vendor ke wallet lama sebagai transaksi `REFUND`, lalu `chargeClassWallet` mengajukan yang baru; kunci `'paid'` di `ClassEditor` dihapus (tersisa kunci metode bila sudah ada peserta). Diuji lewat `updateClass` + `decideWalletPayment`: 5 jt disetujui → ubah ke 6 jt (saldo kembali 5 jt, PENDING 6 jt) → disetujui → pindah ke wallet bersaldo kurang ditolak tanpa perubahan → kembali ke Individual Wallet (6 jt kembali, saldo akhir sama dengan awal); riwayat kursus mencatat jumlah yang dikembalikan; keterangan di laci tampil.
- Belum dicek: tampilan transaksi Pengembalian di Manajemen Wallet dan Analitik wallet; pengembalian lintas tahun anggaran.
- Dikonfirmasi user: metode pembayaran tetap terkunci bila kelas sudah punya peserta (tidak ada perubahan kode).
- Dikonfirmasi user: Vendor tidak boleh mengajukan kelas baru di kursus Freeze. `createSubmission` (diperiksa sebelum nomor pengajuan dipakai) dan `submitSubmission` menolak; usulan kelas Subcon untuk kursus Freeze ikut ditolak (`subconApi.js`); tombol "Ajukan kelas baru" di `VendorCourses.jsx` nonaktif dengan keterangan. Diuji: Vendor buat/kirim ditolak dengan pesan Freeze, draft tetap DRAFT, kursus terbit lain tetap bisa, Admin tetap bisa; tombol nonaktif terlihat di Kursus Saya. Belum dicek: pesan gagal kirim di layar ubah pengajuan, alur usulan Subcon, Vendor menerima usulan Subcon untuk kursus Freeze.
- Dikonfirmasi user: pengembalian saldo wallet cukup otomatis, tanpa approver (tidak ada perubahan kode).
- Dikonfirmasi user: Admin Corpu tidak boleh menambah kelas di kursus Freeze. `createSubmission` menolak semua pelaku (pesan berbeda untuk Vendor dan Admin), `publishDirect` menolak draft kelas Admin, `reviewDecision` menolak aksi terbit untuk pengajuan kelas (revisi/tolak tetap bisa), tombol "Tambah kelas" di `AdminCourseDetail.jsx` nonaktif. Diuji lewat fungsi: keempat penolakan, kursus baru tetap bisa, tambah kelas bisa lagi setelah diaktifkan, nomor pengajuan tidak terlompat; di layar: tombol nonaktif dan peringatan Freeze. Belum dicek: pesan gagal di layar review dan di layar buat kelas Admin.
- Dikonfirmasi user: pengajuan kelas yang menunggu review tetap ditahan selama kursusnya Freeze (tidak ada perubahan kode).
- Dikonfirmasi user: pengembalian saldo wallet tetap penuh, bukan selisih (tidak ada perubahan kode).
- Catatan user: kelas/kursus Freeze yang sudah selesai tidak mengembalikan saldo wallet. Dibangun sebagai kunci: kelas lewat tanggal selesai dengan pembayaran `PAID` menolak perubahan metode, wallet pembayar, dan Harga Vendor (`updateClass` di `api.js`; `lockPayment="paid"` di `ClassEditor.jsx`; teks di `ClassDrawer`). Diuji: kelas belum selesai tetap dikembalikan penuh (saldo wl2 kembali ke awal); kelas selesai menolak ubah harga, pindah wallet, ganti metode, dan geser tanggal + harga sekaligus, saldo dan pembayaran tidak berubah; ubah kuota tetap bisa; di layar isian terkunci dengan keterangan. Belum dicek: kelas Corporate Wallet, kursus yang di-freeze seluruhnya (bukan per kelas), Admin Corpu Entitas. Tafsiran: dikunci (bukan diubah tanpa pengembalian).
- Dikonfirmasi user: tanggal kelas selesai yang sudah dibayar ikut dikunci. `PAID_DONE_LOCK` (tanggal mulai/selesai, waktu, berlaku selamanya) di `updateClass`; blok jadwal di `ClassEditor.jsx` terkunci dengan keterangan. Diuji: kelas belum selesai tetap bisa geser tanggal; kelas selesai + dibayar menolak ubah tanggal mulai, tanggal selesai, dan berlaku selamanya; kuota dan nama tetap bisa; kelas selesai tanpa pembayaran wallet tetap bisa geser tanggal; di layar blok jadwal terkunci.
- Catatan user: Admin Pusat mengubah semua kursus/kelas terbit (termasuk buatan Vendor), Admin Entitas hanya entitasnya dan turunannya. Daftar sudah disaring; yang ditambah: `assertCourseScope` di `getAdminCourse`, `updateCourse`, `updateClass`, `setFrozen`, `setArchived` (`api.js`), hook mengirim `scope` (`hooks.js`), pesan "Kursus tidak bisa dibuka" di `AdminCourseDetail.jsx`. Diuji: Entitas (e1) ditolak membuka/mengubah/freeze/arsip kursus e0 dan datanya tidak berubah; bisa untuk kursus e1 buatan Vendor dan kursus anak e11; Pusat bisa semua; Vendor ditolak; di layar Entitas: pesan untuk c6, tombol lengkap untuk c55 (e11), daftar 10 kursus. Belum dicek: Superadmin di layar, tab Materi dan Tambah kelas dengan cakupan. Lihat [[2026-12-09-cakupan-admin-ubah-kursus-terbit]].
- Dikonfirmasi user: kelas terbit diubah tanpa Freeze. `updateClass` hanya menolak yang diarsipkan; tombol Ubah tampil untuk semua kelas tidak diarsipkan; Vendor diberi notifikasi "Kelas diubah Admin"; peserta target baru langsung didaftarkan bila kelas sedang tampil. Diuji: Pusat ubah kelas terbit buatan Vendor (tetap tampil di katalog, log dan notifikasi tercatat), Entitas ubah kelas entitasnya dan ditolak untuk entitas lain, kelas berpeserta menolak ganti metode tetapi harga katalog bisa, GW + setujui + ubah harga mengembalikan saldo; di layar: tombol Ubah pada kelas terbit, simpan kuota berhasil. Belum dicek: kelas diarsipkan ditolak (tidak ada di data contoh), pendaftaran otomatis peserta target, Superadmin.
- Dikonfirmasi user: peserta terdaftar diberi tahu saat jadwal atau lokasi kelas diubah (`SCHEDULE_FIELDS`, `PLACE_FIELDS` di `updateClass`). Diuji: ubah kuota tidak mengirim; ubah tanggal, lokasi, dan keduanya mengirim ke 3 peserta aktif (dari 4 pendaftaran) dengan isi jadwal/tempat baru; tampil di lonceng notifikasi peserta. Belum dicek: tautan notifikasi untuk pendaftaran yang menunggu persetujuan.
- Rilis 1.24.0 di-commit; tampilan 1.23.0 dibangun ke `public/1.23.0/` dari commit 2d73858 (`src/data/snapshots.js`).
- Data uji tertinggal di localStorage sesi ini: riwayat dan notifikasi Freeze/arsip di c19, c78, c88 (status sudah dikembalikan ke Terbit).

### 2026-12-09 — Panduan: beda Antrean Review dan Tugas Saya, gambar disesuaikan

**Tujuan:** user menanyakan beda kedua menu dan apakah sudah ada di Panduan; belum ada, lalu disetujui untuk ditambahkan.

**Dikerjakan:**
- `src/modules/guide/guideContent.js`
  - `a-review`: tabel "Antrean Review atau Tugas Saya?" (Antrean Review, Tugas Saya, Muncul di keduanya), tanda baru di gambar langkah 1 (Semua pengajuan, Semua tanggal dikirim, kolom Dikirim), dua tips filter.
  - `a-tugas`: dua tips yang merujuk ke Antrean Review.
  - `p-daftar`: keterangan saringan tidak lagi menyebut organisasi dan metode.
  - `p-sertifikat`: tanda dan `prep` memakai tombol "Tambah sertifikat" → "Tambah pelatihan luar LMS". Tanda lama ("Tambah sertifikat luar LMS") sudah tidak cocok dengan tombol sejak sebelum hari ini.
- `src/modules/guide/faqContent.js`: dua pertanyaan baru Admin Corpu ("Apa bedanya Antrean Review dengan Tugas Saya?", "Bagaimana menyaring Antrean Review?"); jawaban "menambah sertifikat dari luar LMS" disesuaikan.
- `guideExtra.js` (`prep` form sertifikat) dan `guideForms.js` (judul isian).
- Gambar dibuat ulang dengan `BASE=http://localhost:5176 node scripts/panduan-gambar.mjs <id>` untuk `a-review`, `p-daftar`, `p-sertifikat`, dan `p-beranda` (berkas di `public/panduan/`). Semua tanda ditemukan.

**Sudah dicek** (Chrome): Panduan Admin Corpu topik `a-review` menampilkan tabel, tanda, tips, dan gambar baru; `a-tugas` menampilkan tips; Tanya Jawab menemukan kedua pertanyaan baru; Panduan peserta `p-daftar` memakai teks baru.

**Belum dikerjakan:** gambar Panduan topik lain tidak dibuat ulang; hanya empat topik di atas yang layarnya berubah hari ini.

### 2026-12-09 — Filter jenis pengajuan dan periode di Antrean Review

**Tujuan:** catatan user: tambah filter pengajuan (Kursus baru, Kelas baru) dan periode di Antrean Review.

**Dikerjakan:** `src/modules/crpu/pages/ReviewQueue.jsx`:
- `Select` "Semua pengajuan" (pilihan dari `SUBMISSION_TYPES`: Kursus baru, Kelas baru).
- `PeriodPicker` "Semua periode", menyaring tanggal **Diperbarui** (`updatedAt`). Alasan: itu tanggal yang tampil di tabel, jadi hasilnya bisa dicocokkan langsung. Tanggal dikirim (`submittedAt`) tidak dipakai; belum ditanyakan ke user.
- Tombol "Hapus filter", baris "Menampilkan N dari M pengajuan di tab ini", dan keadaan kosong khusus saat filter tidak menemukan apa pun.
- Angka di tab tetap jumlah seluruh pengajuan per status (tidak ikut filter), sama seperti perilaku pencarian sebelumnya. Filter tetap terpasang saat pindah tab.

**Sudah dicek** (Admin Corpu Pusat, Chrome, 1440 px): Kelas baru → 1 dari 3; periode 10/11/2026 saja + Kelas baru → 0 dengan pesan "Tidak ada pengajuan yang cocok"; periode itu tanpa jenis → 1 (Pengelolaan Limbah B3, 10 Nov); Hapus filter → 3. 375 px tanpa geser mendatar.

**Belum dicek:** filter di tab selain Menunggu review; Admin Corpu Entitas dan Superadmin.

**Diubah di hari yang sama (keputusan user: "Tanggal dikirim"):** periode sekarang menyaring `submittedAt`, bukan `updatedAt`. Placeholder menjadi "Semua tanggal dikirim". Supaya bisa dicocokkan, `src/components/SubmissionTable.jsx` (mode `crpu`: Antrean Review dan Beranda Admin Corpu) menampilkan "Dikirim {tanggal}" di bawah tanggal Diperbarui. `submittedAt` ditimpa saat Vendor mengirim ulang setelah revisi, jadi artinya tanggal kirim terakhir. Dicek di tab Di Vendor (revisi): PGJ-2026-0038 diperbarui 9 Nov, dikirim 3 Nov → periode 3 Nov menampilkannya, 4–30 Nov tidak.

**Kolom Dikirim (catatan user berikutnya: "tambahkan kolom tanggal pengajuan/kirim"):** baris kecil "Dikirim …" diganti kolom **Dikirim** (tanggal saja) di sebelah kiri Diperbarui, hanya untuk mode `crpu` di `SubmissionTable.jsx`; lebar minimum tabel mode itu 1020 px. Tabel Vendor tidak berubah (ada draft yang belum dikirim). Dicek: Antrean Review 1440 px tanpa geser mendatar, tab revisi menampilkan dikirim 3 Nov / diperbarui 9 Nov, tabel Vendor tetap 5 kolom. Belum dicek: tabel mode `crpu` di `CrpuHome.jsx` (tidak tampil di `/crpu` saat diuji), layar sempit.

### 2026-12-09 — Baris Video singkat pindah ke bawah Analitik Anda

**Tujuan:** catatan user: baris Video singkat di Beranda peserta dipindah ke bawah Analitik Anda.

**Dikerjakan:** `src/modules/learner/pages/LearnerHome.jsx`: `<ShortVideoRow />` dipindah dari bawah "Jelajah per rumpun jabatan" ke tepat setelah "Analitik Anda". Urutan Beranda sekarang: Analitik Anda → Video singkat → Lanjutkan belajar → baris minat / "Karena Anda menyelesaikan …" → Jelajah per rumpun jabatan → Baru di Portaverse → Populer di Pelindo Group.

**Sudah dicek** (peserta, Chrome): urutan sesuai, 6 kartu video tampil, tidak ada geser mendatar.

### 2026-12-09 — Filter organisasi, metode, dan sertifikat dikeluarkan dari Jelajah kursus

**Tujuan:** catatan user: filter metode, organisasi, dan sertifikat di Jelajah kursus dikeluarkan.

**Dikerjakan:**
- `src/modules/learner/components/CourseExplorer.jsx`: tiga `Select` beserta state, aturan saring, dan hitungan "Hapus filter"-nya dihapus. Tersisa rumpun jabatan, fungsi jabatan, harga, dan urutan: satu baris di layar lebar, 2 kolom di bawah `md`.
- `src/modules/learner/pages/Explore.jsx`: `initialCert` (dari `?sertifikat=`) tidak lagi dikirim; tidak ada tautan di aplikasi yang memakainya.

**Tidak diubah:** kotak pencarian tetap mencocokkan penyelenggara, Vendor, dan Subcon; dropdown "Tampilkan" (Semua kursus / Kursus saya). Kartu kursus tetap menampilkan metode dan jumlah sertifikat.

**Sudah dicek** (peserta, Chrome): 1440 px empat filter sebaris; rumpun Kepatuhan → 3 dari 9 kursus, "Hapus filter" mengembalikan 9; tautan lama `?sertifikat=completion&harga=free` tetap terbuka (harga Gratis terpakai, sertifikat diabaikan); 375 px dua kolom tanpa geser mendatar.

### 2026-12-09 — Baris "Rekomendasi untuk Anda" dikeluarkan dari Beranda peserta

**Tujuan:** catatan user: daftar kategori di Beranda dikeluarkan karena sudah ada di menu Pengembangan Saya.

**Dikerjakan:**
- `src/modules/learner/pages/LearnerHome.jsx`: baris `CourseRow` "Rekomendasi untuk Anda" dihapus. Itu satu-satunya daftar kategori yang tersisa di Beranda; Mandatori dan Fundamental sudah pindah sejak MOM 2026-12-01 (tinggal kartu pengingat).
- Teks tur (`src/modules/tour/tours.js`) tidak lagi menyebut baris rekomendasi.

**Tidak diubah:** kartu pengingat kursus mandatori/fundamental, kartu "Kursus ditugaskan", baris minat ("Karena Anda tertarik pada …"), "Karena Anda menyelesaikan …", "Baru di Portaverse", "Populer di Pelindo Group". Alasan: bukan daftar kategori dan tidak ada di Pengembangan Saya. Halaman Jelajah dengan `?pilihan=recommended` juga tetap ada.

**Sudah dicek** (peserta, Chrome): Beranda tanpa baris Rekomendasi; baris lain tetap tampil; tidak ada galat di konsol.

### 2026-12-09 — Tombol sertifikat di Riwayat kursus digabung menjadi satu menu

**Tujuan:** catatan user: dua tombol "Unggah sertifikat keahlian" dan "Tambah pelatihan luar LMS" digabung menjadi dropdown menu.

**Dikerjakan:**
- `CertificateHistory` di `src/modules/learner/pages/MyGrowth.jsx`: satu tombol "Tambah sertifikat" (Mantine `Menu`) dengan dua pilihan, masing-masing diberi keterangan singkat. Nama pilihan sama dengan nama tombol lama supaya tetap dikenali; modalnya tidak berubah (`AddExternalModal`, `UploadCertificateModal`).
- Teks tur (`src/modules/tour/tours.js`) menyebut tombol Tambah sertifikat.

**Sudah dicek** (Chrome, 875 px dan 375 px): menu terbuka dan muat di layar, tiap pilihan membuka modalnya ("Tambah sertifikat" dan "Unggah sertifikat keahlian"), dua tombol lama sudah tidak ada.

**Belum dicek:** mengisi dan mengirim kedua form (tidak diubah).

### 2026-12-09 — Grafik pai kursus per kategori di Dashboard Tim Saya

**Tujuan:** catatan user: grafik "Kursus per kategori" dan modal daftarnya juga ada di Dashboard Tim Saya (atasan).

**Dikerjakan:**
- `categoryRule(db, userId)` di `src/data/api.js`: satu aturan kategori per pekerja (Mandatori, Fundamental, Rekomendasi, General). Dipakai `getHomeCatalog` untuk `pastCategory` dan `getCourseCategories({ userId, courseIds })` yang baru.
- `getTeamMembers` (`src/data/travelApi.js`) menyertakan `courseId`; `useTeamMembers` (`src/data/hooks.js`) menambah `category` ke tiap kursus bawahan.
- `TeamCategoryPie` dan `TeamCategoryModal` di `src/modules/eval3/TeamDashboard.jsx`, di baris yang sama dengan "Kursus per bawahan" dan "Kursus wajib tim" (baris itu kini 4 kolom; 2 kolom di bawah 1200 px, 1 kolom di bawah 992 px). Modal dikelompokkan per bawahan: kursus, kelas, tanggal, progres, status. Tanpa tombol buka kelas, karena atasan tidak masuk ke ruang belajar bawahan.
- `CATEGORY_COLOR` dipindah ke `CoursesForYou.jsx` supaya warna di Pengembangan Saya dan Tim Saya sama. Unduhan "Kursus bawahan" mendapat kolom Kategori.

**Keputusan:**
- Kategori dihitung dari sudut tiap bawahan (jabatan, penugasan, aspirasinya), bukan dari sudut atasan. Alasan: angka seorang bawahan di Tim Saya harus sama dengan angka di Pengembangan Saya miliknya.
- Satu kursus dihitung sekali per orang; kursus yang sama diambil dua bawahan dihitung dua. Alasan: yang dihitung keikutsertaan tiap orang.
- Status di modal memakai label Dashboard Tim (`COURSE_STATUS`), bukan label Riwayat kursus. Akibatnya kelas yang sudah lewat tetapi belum selesai tertulis "Sedang berjalan" di sini dan "Terlewat" di sisi peserta; ini perilaku Dashboard Tim yang sudah ada.

**Sudah dicek** (atasan, Chrome, 1440 px dan 375 px):
- 3 bawahan, 18 kursus: Mandatori 12, Fundamental 1, Rekomendasi 1, General 4. Bawahan yang sama dengan peserta contoh: Mandatori 6 dan General 4, sama dengan grafik di Pengembangan Saya.
- Modal Mandatori: 12 kursus · 16 kelas · 3 orang; modal General: 4 kursus · 1 orang. Memilih satu bawahan: grafik dan modal hanya berisi orang itu (4 kursus · 5 kelas).
- Tidak ada geser mendatar di modal dan kartu pada 375 px.

**Belum dicek / ditemukan:**
- Isi berkas unduhan (kolom Kategori).
- Di 1440 px halaman Tim Saya bisa digeser mendatar ±57 px. Sumbernya lapisan penunjuk di grafik "Tren Evaluasi Level 3" (`Eval3Trend`/`LineChart`), bukan grafik baru; belum diperbaiki karena `src/components/charts.jsx` sedang diubah sesi lain.
- **Diperbaiki di hari yang sama (diminta user):** area hover `LineChart` (`src/components/charts.jsx`) dibungkus lapisan `overflow: hidden` selebar grafik. Penyebab: dengan sedikit titik dan `inset` (3 tahap, `inset` 60) tepi kiri/kanan area hover bernilai negatif sehingga keluar dari kartu. Dicek: `/tim` tanpa geser mendatar di 1440 px dan 375 px, keterangan hover tetap muncul di ketiga titik; grafik 12 titik di Pengembangan Saya tetap menampilkan keterangan di titik pertama dan terakhir. Belum dicek: grafik garis lain (Analitik sertifikat, Analitik wallet, Dashboard LMS, Dampak Evaluasi Level 3); komponennya sama.

### 2026-12-09 — Sudah/belum diambil di tab kategori dan modal daftar kursus di grafik pai

**Tujuan:** catatan user: (1) daftar di tab kategori berisi kursus yang sudah dan belum diambil, harus dibedakan; (2) grafik "Kursus per kategori" berisi kursus yang diambil peserta, dan klik kategori membuka modal daftar kursus/kelas yang diikuti.

**Dikerjakan:**
- `src/modules/learner/components/CoursesForYou.jsx`: baris mendapat `taken` (peserta punya pendaftaran yang tidak ditolak/dibatalkan). Daftar dibagi dua bagian (`PARTS`): "Belum Anda ambil" lalu "Sudah Anda ambil", masing-masing dengan jumlah. Filter baru "Keikutsertaan" (Semua / Sudah diambil / Belum diambil). Ringkasan: "N kursus · X sudah Anda ambil · Y belum diambil". Label status "Belum mulai" menjadi "Belum diambil".
- `src/modules/learner/components/DashboardInsights.jsx`: `CategoryCoursesModal` (satu kartu per kursus, satu baris per kelas yang diikuti: nama kelas, status, metode, tanggal, tombol). `CategoryPie` memakai mode pilih `PieChart` (`selected` + `onSelect`), jadi klik irisan atau legenda membuka modal. Ini menggantikan klik yang berpindah ke tab (entri sebelumnya); tautan "Lihat semua kursus …" di modal tetap membuka tabnya.
- Status dan tombol di modal sama dengan Riwayat kursus: `courseHistory`/`TIMELINE` (`src/modules/learner/growth.js`) dan `actionOf` (diekspor dari `CourseHistory.jsx`).

**Keputusan:**
- "Sudah diambil" = ada pendaftaran, termasuk menunggu persetujuan, berjalan, selesai, dan terlewat. Alasan: sama dengan dasar hitungan grafik pai, supaya angka di tab dan grafik tidak bertentangan.
- Bagian "Belum Anda ambil" di atas. Alasan: itu yang butuh tindakan peserta.
- Undangan Target Wajib Kelas yang belum menjadi pendaftaran tidak masuk modal (belum diikuti).

**Sudah dicek** (peserta, Chrome, 1440 px dan 375 px):
- Mandatori 7 kursus: 2 belum diambil, 5 sudah. Fundamental 3 sudah. Rekomendasi 2 belum, 1 sudah. General 1 sudah. Filter Keikutsertaan "Belum diambil" menyisakan 2 kartu dan jumlah di filter Status ikut berubah.
- Modal Mandatori: 6 kursus · 8 kelas (Kepemimpinan Lini Pertama 3 kelas). Modal General: 4 kursus · 4 kelas. Jumlah kursus sama dengan angka di pai.
- "Lihat hasil" di modal membuka `/belajar/kelas/:id` dan menutup modal; "Tutup" menutup; klik legenda juga membuka modal. Tidak ada geser mendatar di 375 px.

**Belum dicek:**
- Tombol "Lihat kursus" untuk kursus yang sudah diarsipkan dengan pendaftaran belum selesai (data contoh tidak punya kasus ini).
- Tangkapan layar modal di 375 px gagal diambil; hanya ukurannya yang diperiksa (lebar 343 px, tanpa geser mendatar).

### 2026-12-09 — Grafik pai kursus per kategori (Dashboard Pengembangan Saya)

**Tujuan:** catatan user: grafik pai jumlah kursus yang pernah diambil peserta menurut Mandatori, Fundamental, Rekomendasi, dan General.

**Dikerjakan:**
- `CategoryPie` di `src/modules/learner/components/DashboardInsights.jsx`, kartu pertama di baris grafik kedua (baris itu kini 4 kolom; 2 kolom di bawah 1200 px, 1 kolom di bawah 992 px). Klik irisan membuka tab kategorinya.
- `courseCategoryOf(catalog)` dan `CATEGORY_LABEL` di `src/modules/learner/components/CoursesForYou.jsx`: kategori satu kursus.
- `getHomeCatalog` (`src/data/api.js`) menambah `pastCategory`: kategori kursus yang pernah diambil tetapi sudah tidak tayang (diarsipkan), dihitung dengan aturan yang sama.
- Unduhan "Kursus saya" (`src/modules/learner/learnerDownloads.js`) mendapat kolom Kategori; `catalog` diteruskan dari `MyGrowth.jsx` dan `LearnerHome.jsx`.

**Keputusan:**
- Satu kursus dihitung sekali walau diikuti di beberapa kelas, dan pendaftaran ditolak/dibatalkan tidak dihitung. Alasan: yang diminta jumlah kursus, bukan jumlah pendaftaran.
- Kursus yang masuk lebih dari satu kategori dihitung di kategori pertama menurut urutan Mandatori, Fundamental, Rekomendasi (disetujui user 2026-12-09). Alasan: pai butuh kategori yang tidak tumpang tindih; di tab, kursus yang sama tetap muncul di semua kategorinya.
- Kursus arsip ikut dikategorikan. Alasan: tanpa itu 5 dari 12 kursus peserta contoh jatuh ke General hanya karena kursusnya sudah tidak tayang. Untuk kursus arsip, Fundamental dan PICA dibaca dari daftar kurasi tanpa melihat masa berlakunya.
- Sertifikat dari luar LMS tidak dihitung (bukan kursus LMS dan tidak punya kategori).

**Sudah dicek** (peserta, Chrome, 875, 1100, dan 1440 px):
- 12 kursus: Mandatori 6, Fundamental 1, Rekomendasi 1, General 4; jumlahnya sama dengan kursus unik di pendaftaran peserta.
- Klik irisan General membuka `?tab=general`. Tidak ada geser mendatar di ketiga lebar.

**Belum dicek:**
- Isi berkas unduhan (kolom Kategori); hanya dialog unduh yang dibuka.
- Peserta tanpa kursus (teks "Belum ada data" bawaan `PieChart`).

### 2026-12-09 — Tab General di Pengembangan Saya

**Tujuan:** catatan user: tambah tab General di sebelah Rekomendasi untuk kursus yang tidak masuk Mandatori, Fundamental, atau Rekomendasi.

**Dikerjakan:**
- `CATEGORY.general` dan cabang `general` di `forYouRows` (`src/modules/learner/components/CoursesForYou.jsx`): isinya kursus terbit (`useLearnerCourses`, punya kelas) yang id-nya tidak ada di daftar `assignment`, `mandatory`, `pica`, `fundamental`, `recommended` milik peserta. Tidak ada data baru; General adalah sisa dari tiga kategori lain.
- Tab `general` di `TABS` (`src/modules/learner/pages/MyGrowth.jsx`), urutan: Dashboard, Mandatori, Fundamental, Rekomendasi, General, Sertifikat.
- Filter Status seperti tab lain; filter Rumpun muncul bila kursus General berasal dari lebih dari satu rumpun.
- Teks kepala halaman dan tur (`src/modules/tour/tours.js`) menyebut General. Masuk changelog 1.24.0.

**Keputusan:**
- General dihitung dari sisa, bukan daftar kurasi baru. Alasan: permintaan user adalah "kursus yang tidak masuk ke 3 kategori", dan Admin tidak perlu mengatur apa pun.
- Filter rumpun di tab Rekomendasi tetap menampilkan "kursus terbit lain di rumpun itu"; kursus itu juga muncul di General. Dibiarkan, karena filter itu untuk menjelajah rumpun lain.

**Sudah dicek** (peserta, Chrome, 375 px dan desktop):
- 9 kursus terbit: Mandatori 7, Fundamental 3, Rekomendasi 3, General 1 (Analisis Data untuk Pengambilan Keputusan). Tidak ada kursus General yang juga muncul di tiga tab lain, dan tidak ada kursus terbit yang hilang dari keempat tab.
- Tab bisa digeser di layar 375 px; `?tab=general` membuka tab langsung.

**Belum dicek:**
- Filter Rumpun di General: data contoh hanya punya satu kursus General, jadi filternya tidak muncul.
- Keadaan kosong (semua kursus sudah masuk tiga kategori lain).

### 2026-12-09 — Kompres video materi dan perbaikan layout sertifikat peserta

**Tujuan:** unggah video materi chapter memakai proses kompres yang sama dengan video singkat (asli maks. 2 GB, hasil maks. 200 MB, lebih baik < 100 MB); merapikan dua layar sertifikat peserta.

**Dikerjakan:**
- Modul kompres dipindah ke `src/components/compressVideo.js` dengan dua profil (`PROFILES.short`, `PROFILES.lesson`); batas video materi di `LESSON_VIDEO_LIMITS` (`src/data/videoStore.js`).
- Alur dan tampilan proses dijadikan milik bersama di `src/components/VideoCompress.jsx` (`useVideoCompress`, `CompressStatus`, `videoFileLine`, `videoMeta`); dipakai `ClipUpload` (`src/modules/shortvideo/ShortVideoForm.jsx`) dan `VideoUpload` (`src/modules/content/VideoUpload.jsx`).
- Hasil kompres video materi ditulis ke OPFS (`StreamTarget`, `fastStart: 'reserve'`) supaya hasil besar tidak ditampung di memori; berkas sementara dihapus setelah selesai atau batal.
- Kompres tetap berjalan saat pindah chapter: proses dipegang editor materi lewat `useVideoJobs` (per id chapter), `useLessonVideoJobs` dan `VideoJobsContext` (`src/modules/content/VideoUpload.jsx`), dipasang di `ContentEditor.jsx` dan `MaterialWorkspace.jsx`; `Outline` menampilkan persen per chapter; tombol kembali meminta konfirmasi bila masih ada proses.
- Teks panduan dan tanya jawab yang menyebut "maksimal 500 MB" diperbarui (`src/modules/guide/faqContent.js`, `guideForms.js`, `guideExtra.js`).
- Layout: pratinjau sertifikat di Kelas selesai mengikuti lebar kartu (`EarnedCertificate` di `src/modules/certificate/CertDialogs.jsx`, `CompletionView` di `src/modules/learner/pages/Classroom.jsx`); kartu ringkasan sertifikat rata (`StatCard` di `src/modules/certificate/MyCertificates.jsx`).
- Self-check `snapshotOf` di `src/data/snapshots.js` disesuaikan setelah tampilan 1.21.0 dan 1.22.0 dibangun.

**Keputusan:**
- Resolusi dan durasi video materi tidak diubah; batas 200 MB boleh dilewati untuk video panjang karena ada kelas 2–5 jam dan user tidak mau gambar pecah. Lihat [[2026-12-09-kompres-video-materi]].

**Sudah dicek (Chrome, video sintetis, MacBook):**

| Berkas | Hasil | Waktu |
|---|---|---|
| 1080p, 1 menit, 134 MB | 58 MB, 1080p dan 30 fps tetap, bisa diputar dan digeser | ±8 dtk |
| 1080p, 12 menit, 270 MB | 117 MB (1,2 Mbps), durasi tetap 12:00 | ±94 dtk |
| 720p, 40 menit, 468 MB | 247 MB (0,7 Mbps), durasi tetap 40:00, ditulis lewat OPFS | ±160 dtk |
| 720p, 10 menit, 63 MB (sudah hemat) | dikirim tanpa kompres | <1 dtk |
| 2,1 GB | ditolak: berkas asli maksimal 2 GB | – |
| PDF | ditolak: format harus MP4, WEBM, atau MOV | – |

- Lewat editor chapter Admin Corpu (`/crpu/tugas/materi/k79`): unggah, Learning Hours terisi dari durasi, nama chapter yang diubah saat kompres tidak tertimpa, video tetap ada setelah halaman dimuat ulang.
- Batal saat "Ganti video": video lama tetap, berkas sementara terhapus.
- Video singkat setelah refaktor (diuji ulang setelah proses dijadikan per chapter): 1080×1920 30–40 dtk, 67 MB → 29 MB dan 90 MB → 39 MB; Batal bekerja.
- Pindah chapter saat kompres (editor materi Admin Corpu dan langkah Materi di "Buat kursus"): proses lanjut, persen tampil di daftar chapter, video terpasang dan Learning Hours terisi saat selesai, isian chapter lain yang diubah selama menunggu tidak tertimpa, pemberitahuan muncul.
- Dua chapter diproses sekaligus; menghapus chapter yang sedang diproses membatalkan prosesnya dan menghapus berkas sementara; tombol kembali menampilkan konfirmasi.
- Layout sertifikat di lebar 375, 878, 1120, 1280, 1440 px, termasuk kelas dengan satu sertifikat terkunci.

**Belum dicek:**
- Video sungguhan 2–5 jam dan berkas mendekati 2 GB (uji terpanjang 40 menit).
- Rekaman kamera atau slide asli: lantai bitrate (1080p 1,2 Mbps, 720p 0,7 Mbps) ditetapkan dari perkiraan, belum dinilai dengan mata pada materi nyata.
- Safari/iOS, Firefox, dan laptop tanpa encoder hardware.
- Editor materi sebagai Vendor dan Subcon (komponennya sama dengan Admin).
- Keluar lewat menu samping atau pindah langkah pengajuan saat kompres berjalan membatalkan proses tanpa konfirmasi (batasan yang diketahui).

**Langkah berikutnya:**
- Tunggu keputusan user untuk rilis 1.24.0; bangun tampilan versi 1.23.0 (`npm run snapshots`) saat rilis.

### 2026-12-09 — Kompres video singkat di browser

**Tujuan:** batas unggah video singkat baru dengan kompres di FE tanpa menurunkan resolusi dan tanpa time out.

**Dikerjakan:**
- Modul kompres `src/modules/shortvideo/compressVideo.js` (mediabunny, WebCodecs): periksa berkas, tentukan perlu kompres atau tidak, encode H.264 dengan resolusi dan fps asli, ulang sekali bila hasil > 50 MB.
- `ShortVideoForm.jsx` (`ClipUpload`): tahap Memeriksa → Mengompres (persen, perkiraan sisa waktu, Batal) → Mengunggah; peringatan saat menutup tab; ringkasan "ukuran asli → hasil · durasi · resolusi". Modul kompres dimuat saat dibutuhkan.
- `VIDEO_LIMITS`: durasi 60 detik, hasil 50 MB, berkas asli 1 GB; teks "90 detik" di `ShortVideoPage.jsx` dan `ShortVideoRow.jsx` jadi "1 menit".
- Perbaikan layout kotak unggah (teks turun per huruf karena `Group` Mantine).

**Keputusan:**
- Berkas asli ≤ 1 GB, hasil ≤ 50 MB, durasi ≤ 1 menit, resolusi asli tetap termasuk 4K, library mediabunny disetujui ([[2026-12-09-kompres-video-singkat]]).

**Belum selesai / catatan untuk sesi berikut:**
- Diuji di Chrome dengan video sintetis (1080p 136 MB → 43,6 MB ±16 dtk; 4K HEVC 361 MB → 46,8 MB ±30 dtk; 720p kecil tanpa kompres; tolak 70 dtk dan 1,1 GB; Batal). Belum diuji di Safari/iOS, Firefox, dan rekaman HP asli (HDR).
- Dirilis sebagai 1.23.0 atas persetujuan user (commit, PR, merge ke `main`).
- Susulan: tampilan versi 1.21.0 (commit `29f8478`, isi sama dengan rilis `eab2b54` ditambah tampilan 1.20.0) dan 1.22.0 (`a7c96ff`) dibangun ke `public/` dan dicatat di `src/data/snapshots.js`. Dicek: `/1.21.0/belajar` masih punya "Lihat semua" di rumpun; `/1.22.0/belajar` kisi rumpun tanpa Video singkat; `/1.22.0/crpu/kompetensi` terbuka; Riwayat Versi mengaktifkan "Lihat versi" untuk keduanya; `dist/` ikut menyalin keduanya.

### 2026-12-09 — Manajemen Kompetensi dan pemetaan fungsi jabatan (versi 1.22.0)

- Keputusan: [[2026-12-09-manajemen-kompetensi]]. Kompetensi dipetakan ke **fungsi jabatan** (koreksi user atas usulan rumpun); rumpun ikut dari fungsi. Inti/Kepemimpinan bisa "semua fungsi". Admin Corpu Pusat + Superadmin mengelola, Entitas hanya melihat.
- Halaman `src/modules/competency/CompetencyPage.jsx` (`/crpu/kompetensi`, menu "Kompetensi"): kartu per klasifikasi + "Belum dipetakan", tab Daftar Kompetensi (cari, saring, detail, ubah, arsip, Unduh data) dan Pemetaan Fungsi Jabatan (tambah/lepas per fungsi).
- Data dan API: `competencyData.js`, `competencyApi.js` (dibuat lazy di `db.competency`, tanpa ubah `seed.js`); hooks di `hooks.js`; izin `competency` + upgrade Master Role lama sekali (`sampleFlags.competencyPerms`) di `accessApi.js`.
- Form kelas: `src/modules/vendor/components/CompetencyField.jsx` menggantikan MultiSelect kompetensi di `ClassEditor.jsx`; prop `courseFunctions` diteruskan dari `BatchStep.jsx` dan `SubmissionEditor.jsx` (draft lama memakai `jobFunction` tunggal).
- Dicek di browser (port 5176, 1440 px): Admin Pusat tambah kompetensi (validasi kosong, kode jadi huruf besar, kelompok baru, rumpun otomatis), petakan dan lepas dari sisi fungsi; Admin Entitas hanya lihat (tanpa tombol ubah, panel detail tanpa aksi); Superadmin bisa mengelola; Vendor di form kelas: urutan grup pilihan, saran tambah fungsi + rumpun. Lewat konsol: ganti nama ikut ke 2 kelas lalu dikembalikan, nama ganda ditolak, Entitas ditolak menyimpan, arsip hilang dari pilihan kelas. Ponsel 375: tanpa gulir samping. Build lolos.
- Beranda peserta: "Jelajah per rumpun jabatan" menampilkan 12 rumpun dalam kisi (4/3/2 kolom), baris geser dan tombol "Lihat semua"/"Ringkas" dihapus (`LearnerHome.jsx`, catatan user). Dicek 1440 px (3 baris) dan ponsel 375 (2 kolom, tanpa gulir samping).
- Cek susulan (klik di browser, Admin Corpu Pusat): Ubah dari panel detail (form terisi lengkap, ganti nama ikut ke 2 kelas dan draft PGJ-2026-0044, indikator tetap); Arsipkan (hilang dari daftar aktif, kartu turun, kelas lama tetap menyimpan, tombol Ubah nonaktif di arsip) lalu Pulihkan; Unduh data (2 lembar, kolom benar); form kelas Buat Kursus Admin (fungsi kursus Pengelolaan K3L → HSMS paling atas); pengajuan kelas baru dari kursus c31 (fungsi Manajemen Risiko dikenali, kompetensi warisan tetap).
- Perbaikan saat cek: Unduh data Kompetensi kini mengikuti filter tab Daftar dan menulis keterangan filternya (sebelumnya selalu semua data, padahal popover bilang mengikuti filter).
- Perbaikan (atas persetujuan user): tanggal nama file unduhan memakai tanggal lokal (`dayjs().format`) di `DataDownload.jsx` dan `ReportTable.jsx`; sebelumnya UTC (`toISOString`), sehingga unduhan pukul 00.00–07.00 WIB bertanggal kemarin. Dicek pukul 01.07 WIB: `kompetensi-2026-12-09.xls`, `laporan-pegawai-2026-12-09.xls`.
- Perbaikan (atas persetujuan user): `missingClassAttributes` dan `certRecordStatus` di `rules.js` memakai `todayIso()` (tanggal lokal) alih-alih UTC; batas "segera kadaluarsa" 60 hari dihitung dengan tanggal lokal. Dicek pukul 01.09 WIB (UTC 8 Des): habis 8 Des → Kadaluarsa, habis 9 Des → Segera kadaluarsa, +60 hari → Segera, +61 → Diterbitkan; tanggal mulai kelas 8 Des ditolak, 9 Des diterima. `expiryFrom` dan `certDesign.js` tetap UTC karena masukan dan keluarannya sama-sama UTC.
- Masih UTC (cap waktu, bukan tanggal "hari ini"): `seed.js`, `targets.js`, `contactApi.js`; tidak memengaruhi aturan.
- Belum: unggah Excel belum dibangun; file unduhan belum dibuka di Excel. Di-commit dan di-merge tanpa Video singkat (atas pilihan user): bagian Video singkat dari sesi lain di `App.jsx`, `navConfig.js`, `accessApi.js`, `api.js`, `hooks.js`, `LearnerHome.jsx`, `seed.js` dan berkas `shortvideo` tetap belum di-commit.

### 2026-12-08 — Analitik, grafik beragam, dan unduh data (versi 1.21.0)

- Keputusan: [[2026-12-08-analitik-grafik-dan-unduh-data]]. Grafik digambar sendiri (`src/components/charts.jsx`: `PieChart`, `LineChart`, `RadarChart`), tanpa dependensi baru.
- Peserta: baris "Analitik Anda" di Beranda (`HomeAnalytics.jsx`); Pengembangan Saya punya tab Dashboard, Mandatori, Fundamental, Rekomendasi, Sertifikat (`MyGrowth.jsx`, `CoursesForYou.jsx`, `CourseHistory.jsx`, `DashboardCharts.jsx`, `DashboardInsights.jsx`). Tab Jabatan dan Kompetensi disembunyikan. Layar minat tidak muncul sendiri (`InterestPicker.jsx`). Kartu "Jabatan Anda" → "Kursus ditugaskan"; jam belajar Beranda hanya tahun berjalan (`api.js`); label LH di bilah atas dihapus (`LearnerLayout.jsx`).
- Atasan: tab Dashboard di Tim Saya (`src/modules/eval3/TeamDashboard.jsx`), jadi tab pertama; tautan dan tur daftar penilaian memakai `/tim?tab=evaluasi` (`tours.js`, `Eval3FormPage.jsx`, panduan).
- Admin: grafik Dashboard LMS beragam (`DashboardPage.jsx`, `Eval3Impact.jsx`), Analitik sertifikat disusun ulang (`CertAnalytics.jsx`, `certAnalytics.js`), Analitik wallet dengan garis Pengembalian dana (`WalletAnalytics.jsx`).
- Unduh data di semua dashboard dan analitik (`DataDownload.jsx`, `exportSheets` di `exportTable.js`, `dashboardDownloads.js`, `certDownloads.js`, `learnerDownloads.js`, `TicketDashboard.jsx`).
- Data contoh: riwayat kursus peserta sepanjang tahun dan 15 sertifikat SAP berakhir Januari–November 2027 (`seed.js`).
- Beranda Portaverse: footer diringkas (`PortalHome.jsx`).
- Dicek di browser: tiap halaman sebagai Admin Corpu Pusat, Atasan, dan Peserta di 1440 px, sisi peserta juga di ponsel; isi file unduhan diperiksa (termasuk pilihan sebagian dan CSV di Dashboard LMS). Build lolos di tiap commit. Sudah digabung ke `main` lewat PR #20 (commit `f721eb0`, `ada109c`, `dde8045`, `c19fba5`).
- Belum: file unduhan belum dibuka di Excel; tombol "Unduh daftar ini" di rincian sertifikat dan tampilan Vendor tidak diklik; tur atasan tidak dijalankan ulang setelah tab Dashboard ditambah; tampilan versi 1.20.0 belum dibangun. Garis akumulasi wallet yang turun dijelaskan lewat garis Pengembalian dana (tafsiran, belum dikonfirmasi user).
- Susulan 2026-12-09: tampilan versi 1.20.0 dibangun dari commit `dc7e378` (`public/1.20.0/`, `src/data/snapshots.js`). Dicek di browser: `/1.20.0/` dan `/1.20.0/belajar/perkembangan` menampilkan versi lama (tab Jabatan dan Kompetensi, tanpa Unduh data); di Riwayat Versi, memilih 1.20.0 mengaktifkan "Lihat versi". Build lolos dan `dist/1.20.0/` ikut tersalin.

### 2026-12-07 — Beranda Portaverse dengan kartu modul (versi 1.20.0)

- Keputusan: [[2026-12-07-beranda-portaverse]]. `/` kini Beranda Portaverse (`src/modules/portal/PortalHome.jsx`); pemilih peran pindah ke `/masuk` (`Landing.jsx`, tautan kembali ke portal).
- 7 kartu modul (ikon + singkatan + nama); LMS → `/belajar` sebagai peserta, modul lain → dialog "belum ada di prototype". Cari modul: kartu tak cocok diredupkan, Enter membuka bila satu cocok.
- Bagian lain: sapaan + profil, pengingat bergeser (6 detik, berhenti saat disorot), pengumuman bisa ditutup, Statistik Penting dengan angka beranimasi, kalender agenda (filter jenis, klik tanggal, Buat Agenda → localStorage `portal-agenda`), Pemberitahuan (`NotificationList`), Proses Kursus (`MyCourseCard`), footer.
- Keluar di `AdminLayout`/`LearnerLayout` → `/masuk`; `TourHost` tidak muncul di `/masuk`; `AppsPopover` punya "Beranda Portaverse".
- Dicek di browser (port 5174): desktop 1440 dan ponsel 375 (tanpa gulir samping; tombol pengingat sempat terpotong, diperbaiki), dialog KMS, cari "talent" + Enter → TMS, kartu LMS → `/belajar` peran peserta, Portaverse Apps → `/`, `/masuk` → kembali, Buat Agenda tersimpan. Build lolos.
- Belum: Nilai Kinerja, Point, KPI, dan agenda Komunitas masih data contoh; Keluar dari LMS tidak diklik langsung (hanya perubahan tujuan navigasi). Belum commit.

### 2026-12-03 — Pengajuan dari portofolio Subcon, filter Dashboard (versi 1.19.0)

- Keputusan: [[2026-12-03-pengajuan-portofolio-subcon]]. Subcon mengajukan kursus baru (min. 1 kelas) atau kelas baru untuk kursus terbitnya; Vendor memproses atau mengembalikan; Admin Corpu mereview. Tab Usulan dan kelas portofolio lepas diganti; data lama jadi draft.
- Form Subcon satu halaman (`SubconRequestForm.jsx`), simpan otomatis 800 ms, jumlah isian kurang, status selalu terlihat.
- Perbaikan: saringan Dashboard LMS sticky `top: 106` di bawah bilah atas (`DashboardPage.jsx`), sebelumnya menimpa header.
- Dicek di browser: Subcon buat draft kursus baru → isi → ajukan; Vendor "Proses jadi pengajuan" → draft PGJ berisi kursus, kelas, Harga Subcon, Subcon penyusun; kelas baru: kembalikan → perbaiki → ajukan → proses jadi pengajuan CLASS batch 2 (lewat API di konsol); draft tidak terlihat Vendor; tombol "Ajukan kelas baru" dari kursus terbit. Vendor v1 sempat diaktifkan sementara di data lokal untuk uji, lalu dikembalikan Freeze. Build lolos.
- Belum: Vendor contoh v1 berstatus Freeze (kontrak habis 21 Nov 2026), jadi di data contoh tombol Ajukan/Proses nonaktif; gambar kelas Subcon belum ikut ke draft Vendor; alur Admin Corpu setelah dikirim tidak diuji ulang (memakai alur review yang sama).

### 2026-12-03 — Aturan kelas per metode pembayaran, Fundamental per kelas, rekomendasi aspirasi (versi 1.18.0)

- Keputusan: [[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]]. Validasi kelas ikut metode pembayaran: CW wajib target dan harga Subcon/katalog Rp 0; IW/GW target opsional, harga wajib. Ganti dari CW mengosongkan harga yang dikunci (`paymentPatch`).
- Persetujuan pendaftaran GW dua tahap (GH/DH → Admin Corpu entitas kursus); halaman Persetujuan menampilkan tahap. CW: auto-daftar peserta target saja; IW: tanpa persetujuan.
- Perbaikan: `enroll` di `api.js` memakai variabel `outside` yang sudah dihapus (perubahan MOM 1 Des yang belum di-commit), sehingga pendaftaran apa pun gagal. Kini `outside` = ada persetujuan GW.
- Pembatalan otomatis hanya IW, dicek H-1 (`salesClose.js`); kelas lama tanpa metode dianggap IW.
- Fundamental per kelas: dialog Setujui dan terbitkan, tombol "Jadikan Fundamental" di detail kursus, pilihan kelas di Atur Rekomendasi; baris lama dipindah ke kelas aktif pertama.
- Rekomendasi: aspirasi karier TMS dulu (`aspirationOf`), lalu rumpun sama fungsi beda.
- Gambar kelas: ukuran disarankan 1600 × 800 (2:1, sesuai kartu kursus 280 × 140), peringatan bila kecil/tinggi/lebar (`ClassImages`, `imageTools.js` mengembalikan ukuran asli). Kelas CW bertarget: peserta minimum otomatis 1.
- Tanpa batas maksimum peserta: kotak centang di bawah Peserta maksimum, hanya IW; minimum tetap (`unlimitedAllowed`, `applyClassRules`).
- Dicek di browser (port 5174, data uji lokal diubah): GW peserta "Ajukan pendaftaran" → tahap 1 → tahap 2 → terdaftar; IW daftar dan bayar langsung terdaftar; form Vendor CW/GW/IW; H-1: kelas IW batal, GW tidak; Fundamental dari detail kursus dan dialog terbit (validasi batas waktu menahan terbit); rekomendasi "Aspirasi SUCA". Build lolos.
- Belum: pengajuan contoh yang sudah dikirim (PGJ-2026-0041/42/43) belum punya "Tanggal penjualan ditutup" dari perubahan 1 Des, jadi tidak bisa diterbitkan tanpa revisi; Harga Vendor IW/GW tidak divalidasi terpisah (otomatis dari Subcon + margin atau RAB). Belum commit; perubahan ini bercampur dengan perubahan MOM 1 Des yang belum di-commit di `main`.

### 2026-11-26 — RBAC, matriks notifikasi, dan perbaikan celah notifikasi

- `docs/teknis/07-rbac-dan-notifikasi.md`: matriks izin per peran, menu, aturan akses; 68 event notifikasi, 20 pengingat, usulan kanal push/email (belum diputuskan).
- Celah C-1 s.d. C-4 diperbaiki: [[2026-11-26-perbaikan-celah-notifikasi]]. Tab baru Tim Saya → Permintaan role (`TeamRoleTab.jsx`).
- Dicek di browser (port sendiri): Atasan menerima, membuka, menyetujui dan menolak; Superadmin menerima setelah Atasan; Superadmin ditolak memutuskan langkah Atasan; alamat admin per entitas (e0, e1, e11, e3, e21); pembayaran CW/GW; Freeze otomatis; Tim Saya 375 px; build lolos. Belum commit.

### 2026-12-02 — Tutorial singkat per peran (versi 1.13.0)

- Keputusan: [[2026-12-02-tutorial-singkat]]. `tours.js` + `TourHost.jsx` (di `App.jsx`), menu "Tutorial singkat" di admin dan peserta.
- Topik: Peserta 3, Atasan 4, Admin Pusat/Entitas 3, Vendor 4, Subcon 4 (2–6 langkah).
- Dicek (data contoh segar, port 5174): semua topik semua peran dijalankan otomatis langkah demi langkah; semua langkah menyorot sasaran kecuali Atasan "Kursus yang sedang diikuti" (tidak ada kursus berjalan; kartu di tengah). Muncul otomatis sekali per peran. Ponsel: kartu di bawah, sasaran terlihat. Perbaikan saat uji: efek reset peran menimpa pemilih otomatis; drawer menutupi sorotan.
- "Coba langsung di aplikasi" (Panduan) → tab baru + tutorial topik itu (`?tutorial=`); topik tanpa tutorial → daftar. Dicek: `/subcon?tutorial=materi` mulai di langkah 1 dan parameter hilang; `?tutorial=pilih` membuka daftar; semua pasangan topik→tutorial valid per peran.
- Sorotan judul diperluas ke kartu/bagian beserta isinya (permintaan user); dicek di Subcon (Kerangka kelas 930×377), Peserta, Admin, Vendor: tidak ada kartu tutorial yang menutupi sorotan setelah guliran selesai.
- Filter Periode sertifikat (1.12.1) ikut di versi ini, belum di-commit sebelumnya. Belum commit.

### 2026-12-01 — Periode sertifikat = tanggal terbit s.d. tanggal berakhir (versi 1.12.1)

- User mengoreksi dua kali: periode sertifikat = satu rentang, tanggal awal = terbit (startdate), tanggal akhir = berakhir (enddate). Membatalkan filter "berlaku dalam periode" dan filter Periode terbit terpisah di entri analitik sertifikat di bawah.
- `CertRecordsTab.jsx`: satu `DateRangePicker` "Periode sertifikat"; tampil bila terbit >= awal dan berakhir <= akhir; seumur hidup tidak masuk bila tanggal akhir diisi.
- Bawaan kosong (semua), dipilih user: bawaan tahun ini membuat daftar 0 karena tidak ada sertifikat yang terbit dan berakhir di tahun yang sama.
- Dicek: tanpa filter 24 sertifikat; periode 2026 → 0. Belum commit.

### 2026-12-01 — Unduh Daftar sertifikat (versi 1.12.0)

- Tombol "Unduh Excel (n)" di judul Daftar sertifikat (`downloadList` di `CertRecordsTab.jsx`, memakai `downloadXls`). Isi = semua baris tersaring; kolom organisasi/rumpun/fungsi dari `employeeDims` (data contoh).
- Dicek: berkas `daftar-sertifikat-YYYY-MM-DD.xls` berisi judul, 16 kolom, dan jumlah baris sesuai filter. Belum commit.

### 2026-12-01 — Contoh sertifikat menunggu persetujuan (versi 1.11.1)

- Permintaan user: data contoh berstatus Menunggu persetujuan. `seedPendingCertSamples` (`seed.js`, flag `certPendingV1`) menambah 4 sertifikat unggahan pegawai (`cr-pend1`–`cr-pend4`: Dewi Anggraini, Andi Saputra, Siti Rahmawati, Dedi Kurniawan) dengan verifikasi PENDING, berkas, klaim LH, dan waktu kirim. Data karangan prototype dari pegawai yang sudah ada.
- Dicek: kartu Menunggu persetujuan = 4, daftar menampilkan keempatnya, halaman Persetujuan memuat keempatnya. Belum commit.

### 2026-12-01 — Analitik di Semua sertifikat (versi 1.11.0)

- Permintaan user: analitik di halaman Semua sertifikat (jabatan, organisasi, entitas, kadaluarsa per tahun, dan lainnya).
- Bagian "Analitik sertifikat" tampil langsung di atas "Daftar sertifikat" di `CertRecordsTab.jsx`, dengan tombol Sembunyikan/Tampilkan grafik (awalnya tombol Daftar/Analitik; diganti karena user tidak menemukan grafiknya); tampilan `CertAnalytics.jsx`, perhitungan `certAnalytics(rows)` di `src/data/certAnalytics.js` dari baris yang sudah difilter.
- Isi (counter ringkasan Analitik dihapus atas permintaan user karena angkanya bisa berbeda dari kartu atas yang tidak ikut filter): kadaluarsa per tahun (sudah lewat / tahun ini / berikutnya), terbit per bulan (12 bulan), sebaran per entitas, organisasi, rumpun, fungsi, sumber, jenis, dan kursus terbanyak (lebih dari 8 digabung "Lainnya").
- Organisasi, rumpun, fungsi jabatan memakai data contoh per NIPP (`employeeDims`, sama dengan Dashboard LMS); diberi catatan di layar. "Sumber jabatan" ditafsirkan sebagai rumpun dan fungsi jabatan.
- Kartu Total/Diterbitkan/Kadaluarsa/Menunggu persetujuan dipindah ke bawah filter, di atas Analitik (permintaan user).
- Filter Periode sertifikat (user memilih "berlaku dalam periode"): sertifikat dengan terbit ≤ akhir periode dan berakhir ≥ awal periode (seumur hidup selalu masuk); bawaan 1 Jan–31 Des tahun berjalan; Hapus filter mengembalikan ke tahun ini. Periode terbit tetap terpisah.
- Klik batang grafik (`DetailModal` di `CertAnalytics.jsx`) menampilkan daftar pegawai, entitas · organisasi · fungsi, kursus/kelas, sumber, periode, status. Kolom pertama tabel perlu `td:first-of-type:not(#x)` untuk mengalahkan min-width 200px di `src/app/theme.js`.
- Dicek tambahan: bawaan 2026 → 19 sertifikat (1 berakhir 2025 tersaring), klik Entitas PT Pelabuhan Indonesia → 7 sertifikat/3 pegawai, klik tahun 2030 → 6.
- Dicek: Admin Corpu Pusat, jumlah cocok (14 bermasa berlaku + 6 seumur hidup = 20), filter Kadaluarsa → 2, tampilan ponsel (label di atas batang). Belum commit.

### 2026-11-30 — Versioning dan Riwayat Versi

- Keputusan: [[2026-11-30-versioning]]. Versi sekarang 1.10.0; riwayat 1.0.0–1.10.0 disusun dari log ini (satu versi per tanggal/putaran).
- `src/data/changelog.js` (sumber), `ChangelogModal.jsx` (menu "Riwayat Versi" di admin dan peserta), `npm run changelog` → `CHANGELOG.md` + versi `package.json`/`package-lock.json`. Aturan tambah versi masuk `CLAUDE.md`.

### 2026-11-30 — Catatan uji Vendor: text editor, harga per peserta, RAB, contact person

- Keputusan lengkap: [[2026-11-30-catatan-uji-vendor]].
- Deskripsi dan outline kursus memakai text editor tiptap (`RichText.jsx`); tampilan peserta, ringkasan pengajuan, dan permintaan kursus merender formatnya. Library baru tiptap 2.10.3 (disetujui user).
- Harga Subcon: Per peserta / Lumpsum (total kelas). Harga Vendor: "Isi dengan RAB" di semua metode pembayaran, "Pakai otomatis" untuk kembali.
- Master contact person milik Vendor (`contactApi.js`, `ContactBookModal.jsx`), tersimpan otomatis saat pengajuan dikirim.
- Pegawai di luar target di kelas CW/GW: penyetuju ikut aturan wallet (CW Admin Corpu Pusat, GW GH/DH). Tag Internal/Eksternal di pemilih trainer. Keterangan Akses publik diperjelas.
- Dicek di browser: editor menyimpan HTML dan kosong = '' (validasi wajib), dialog Harga Subcon, tombol RAB di Individual Wallet, tambah/pilih/hapus contact person (bug isian dialog diperbaiki), tag trainer, halaman kursus peserta dengan teks lama, rute persetujuan CW (Pusat, Entitas ditolak) dan GW (atas nama approver GH). Data uji dikembalikan. Belum dicek: ponsel, simpan RAB di Individual Wallet sampai terbit. Belum commit.

### 2026-11-30 — Soal pre/post-test: wajib, poin, pilihan lebih dari satu

- User meminta form pre/post-test sama dengan Level 3. `QuestionsEditor.jsx` punya mode `scoring` (dipakai `TestForm`): tipe Pilihan lebih dari satu, centang Wajib diisi, poin per pilihan (pengganti tanda jawaban benar; pilihan berpoin = benar), batas minimal/maksimal, poin essay/unggah bila diisi. Kuis chapter tidak berubah (tetap satu jawaban benar).
- Nilai tes (`scoreTest`, `rules.js`) = poin didapat ÷ poin maksimal × 100; soal tidak wajib yang kosong tetap dihitung ke maksimal. `testQuestion` membaca soal lama: jawaban benar = 1 poin, essay/unggah 0 poin, jadi nilai tes lama tidak berubah. Validasi `missingTestQuestion`.
- Peserta (`TestRunner`, `LearnerUI.jsx`): kotak centang dengan batas, tanda "(tidak wajib)", penghitung soal wajib. Ringkasan pengajuan menampilkan pilihan berpoin dan poin maksimal.
- Dicek: hitungan (tes lama 100/0 tetap, contoh baru 60), editor pre-test, peserta mencentang maks 2. Belum dicek: tampilan ponsel, kirim tes sampai nilai tersimpan. Belum commit.

### 2026-11-30 — Soal Level 3: wajib, poin, batas pilihan; skor 0–100

- Per soal: centang "Wajib diisi" (bawaan wajib), poin per pilihan (skala bawaan 5–1, pilihan ganda/lebih dari satu per opsi, essay/unggah poin bila diisi), batas minimal/maksimal dipilih untuk pilihan lebih dari satu (`Eval3QuestionsEditor.jsx`).
- Nilai penilaian berganti dari rata-rata 1–5 menjadi skor 0–100 = poin didapat ÷ poin maksimal × 100 (`eval3Score`, `maxPoints`, `pointsOf` di `eval3Data.js`); soal tidak wajib yang kosong tetap dihitung ke poin maksimal. Pilihan user; [[2026-11-25-evaluasi-level-3]].
- Baris penilaian memakai `score` (bukan `average`); ringkasan, Hasil per soal (persen poin per soal per tahap), Dashboard LMS, Perkembangan Saya, Tim Saya, Detail Peserta trainer, dan Excel ikut berganti ke skor.
- Form atasan: tanda * / "(tidak wajib)", "Pilih x sampai y jawaban", centang dibatasi maksimal, penghitung hanya soal wajib; `saveEval3` hanya mewajibkan soal wajib.
- Dicek: hitungan poin (contoh 18/20 = 90), editor, atasan mengirim tanpa soal tidak wajib, hasil Corpu. Belum dicek: tampilan ponsel. Belum commit.

### 2026-11-30 — Tipe soal Evaluasi Level 3 seperti pre/post-test

- User meminta form pertanyaan Level 3 disamakan dengan soal pre/post-test, termasuk pilihan tipe, plus jawaban lebih dari satu (checkbox). Keputusan: [[2026-11-25-evaluasi-level-3]] (pembaruan 2026-11-30).
- `Eval3QuestionsEditor.jsx`: kartu "Soal n" + pilihan tipe (Skala setuju, Pilihan ganda, Pilihan lebih dari satu, Essay, Unggah file), opsi bisa ditambah/dihapus, tombol tambah per tipe. Validasi `missingEval3Question` (`eval3Data.js`, dipakai `rules.js`).
- Form atasan (`Eval3FormPage.jsx`) menampilkan jawaban sesuai tipe; `saveEval3` menyimpan per tipe (`eval3Answered`). Rata-rata hanya dari soal skala (`eval3Average`, juga Dashboard LMS).
- Hasil (`Eval3Results.jsx`, "Hasil per soal"): skala per tahap, pilihan dihitung per opsi, essay/unggah jumlah jawaban; isi per penilaian di `Eval3Answers.jsx`; Excel ikut.
- Dicek di browser: editor (tambah tipe), atasan mengisi semua tipe dan mengirim, hasil di detail kelas trainer (Corpu). Pre/post-test tidak diubah (belum ada checkbox di sana). Belum commit.

### 2026-11-30 — Menu Ajukan kelas digabung ke Kursus Saya

- User memilih menggabungkan: menu Vendor "Ajukan Baru" menjadi satu item "Ajukan Kursus Baru"; kelas baru diajukan dari Kursus Saya (`VendorCourses.jsx`). Alasan: dua jalan menuju form yang sama membingungkan.
- Aturan halaman lama dipindah ke Kursus Saya: tombol nonaktif saat Vendor Freeze (`StartBlocked`), dan "Ada pengajuan kelas berjalan · Buka" bila kursus masih punya pengajuan kelas Draft/Review/Revisi. `NewClassStart.jsx` dihapus; `/vendor/ajukan/kelas` diarahkan ke `/vendor/kursus`; tombol Beranda Vendor dan Admin ikut diarahkan.
- Panduan `v-kelas` dan FAQ disesuaikan, gambarnya diambil ulang.
- Kursus Saya: cari nama kursus atau kelas, filter status (jadwal kelas: Akan datang/Berjalan/Selesai/Belajar mandiri; status materi; Ada pengajuan kelas berjalan). Kolom Status jadwal ditambahkan ke tabel kelas (`CourseClassTable`, juga tampil di Kursus Corpu). Belum commit.

### 2026-11-26 — Evaluasi Level 3 di Manajemen Trainer

- Tab Evaluasi detail kursus trainer: pilihan "Level 1 · Penilaian peserta" / "Level 3 · Penilaian atasan" bila kelas memakai Level 3; Level 3 memakai `Eval3Results` (catatan atasan hanya Admin). Akses lewat trainer: `getTrainerClassEval3` (`trainerApi.js`), `classEval3View` dipisah dari `getClassEval3` (`eval3Api.js`) supaya Subcon juga bisa melihat.
- Detail Peserta: status Level 3 per tahap (tanggal dibuka/dinilai, rata-rata). Level 3 tidak dihitung ke rating trainer/kursus.
- Aturan dikonfirmasi user: atasan tetap bisa menilai setelah periode kelas berakhir; lewat 30 hari ditandai Terlambat, tanpa ditutup ([[2026-11-25-evaluasi-level-3]]). Belum commit.

### 2026-11-26 — Detail Peserta trainer seperti acuan

- Modal Detail Peserta (`TrainerClassPage.jsx`) mengikuti gambar user: kartu identitas + nilai akhir, ringkasan pre-test/post-test/LH/rating, Progress Chapter dengan tanggal selesai, Progress Kelas, Status Kelas bertahap dengan tanggal, Informasi Atasan, Pembayaran Kelas (metode dan nama wallet dari data kelas), Status Sertifikat per jenis.
- Fungsional: Kirim Notifikasi (`remindParticipant`, `trainerApi.js`) dengan 3 templat pesan, masuk ke lonceng peserta dan tercatat di `enrollment.reminders`. Hanya peserta nyata; Corpu Entitas hanya melihat.
- Tidak dibuat: "Informasi Admin Wallet" per orang dan status unduh sertifikat (tidak ada datanya). Belum commit.

### 2026-11-26 — Manajemen Trainer disamakan ulang dengan acuan

- User melihat halaman chapter rusak: data lama di cache (tanpa `trainers`) membuat `TrainerChapterPage` error; diberi pengaman.
- Acuan ditelusuri ulang (daftar, profil, detail kursus, tab peserta/evaluasi, detail peserta, chapter). Disamakan: breadcrumb di semua halaman, kartu trainer (badge jenis, jam, rating, Kompetensi Utama + jumlah katalog), bar halaman "Tampilkan · a–b dari n · Sebelumnya/Berikutnya", profil (Edit Profile, Tentang, Katalog & Rate Keahlian dengan label tingkat, 4 ringkasan termasuk setara hari dan sesi mengajar, riwayat dengan No dan baris bisa diklik), detail kursus (kategori, batch, rating, deskripsi kursus, instruktur, 4 ringkasan, Struktur Kurikulum, kolom peserta seperti acuan, evaluasi dengan persentase bintang), status peserta 4 tahap (Menunggu persetujuan, Belum mulai, Sedang belajar, Selesai).
- Nonaktifkan trainer pindah ke Edit Profile (sakelar Trainer aktif); kartu Ulasan dan Data pembayaran di profil dihapus seperti acuan.
- Asumsi: label tingkat keahlian 9–10 Expert/Master, 7–8 Proficient, 5–6 Intermediate, <5 Basic (acuan hanya menampilkan 9 dan 8); setara hari = jam ÷ 8 (cocok dengan acuan 128 jam = 16 hari). Belum commit.

### 2026-11-26 — Detail chapter trainer dilengkapi

- `TrainerChapterPage.jsx` mengikuti susunan acuan tanpa audio: status sesi (dari jadwal kelas), instruktur, Pelaksanaan/Learning Hour/Tipe, deskripsi + pokok bahasan, isi per tipe (artikel, berkas PDF/DOCX, soal kuis dengan kunci jawaban), panel Detail Chapter (video, link Salin/Buka), progres peserta per chapter, navigasi sebelumnya/berikutnya.
- Data awal belum punya chapter Link dan Kuis: `seedChapterTypeSamples` (`seed.js`) menambah dua chapter contoh di kelas k44-sby (belum dimulai, progres peserta tidak berubah). Lampiran tambahan per chapter tidak ada di data, jadi tidak dibuat.
- Layout diringkas sesuai gambar acuan user: breadcrumb, kartu Deskripsi + Materi & Bahan Bacaan (dokumen) atau Soal Kuis di kiri, satu kartu Detail Chapter (tipe, link, video) di kanan; kartu progres peserta dan tombol chapter sebelumnya dihapus. Dicek desktop 1440 px dan ponsel 390 px. Belum commit.

### 2026-11-26 — Data contoh Manajemen Trainer

- Atas permintaan user: `seedTrainerSamples` (`seed.js`) mengisi jabatan, instansi, email, telepon, dan Subcon trainer lama; menambah 4 trainer contoh (t7–t10, `sample: true`) untuk Subcon s2 dan s3 serta menempatkannya di kelas (k20, k44, k44-past, k44-sby, k56; t5 di k67).
- `trainerApi.js`: peserta contoh mendapat progres chapter sesuai persen progres, atasan, dan ulasan dari daftar contoh; ulasan ditampilkan 10 terbaru. Semua ini data contoh, bukan dari sumber nyata. Belum commit.

### 2026-11-26 — Manajemen Trainer seperti acuan

- [[2026-11-26-manajemen-trainer-acuan]]. Trainer milik Subcon; akses per role (Entitas hanya lihat); verifikasi Corpu dihapus; tambah/ubah jadi halaman; riwayat mengajar bisa dibuka ke Detail Kursus (silabus, peserta + Detail Peserta + Export Excel, evaluasi) dan halaman chapter.
- Panduan (`v-mitra`, `s-trainer`, `a-mitra`, `a-setuju`), kamus isian, dan FAQ disesuaikan; gambarnya diambil ulang.
- Dicek per role: daftar (Superadmin/Pusat 6, Entitas 4 tanpa tombol tambah/ubah, Vendor 3, Subcon 2, peserta tanpa menu), tambah internal lewat klik (Vendor, Subcon dipilih), ubah profil, validasi keahlian, detail kelas 318 peserta (halaman 10), Detail Peserta nyata (progres chapter, atasan), evaluasi, chapter, ponsel 390 px. Trainer eksternal lama tidak punya jabatan; jabatan wajib diisi saat diubah. Belum commit.

### 2026-11-26 — Portofolio Subcon

- [[2026-11-26-portofolio-subcon]]. Diuji: usulan, tolak, kirim lagi, terima (draft dengan Subcon), cakupan peran, kelas portofolio, pengajuan dari portofolio, notifikasi, ponsel. Diperbaiki: kabar ke pengaju permintaan tidak sampai (`requesterId`).
- Vendor bisa mengambil kelas portofolio langsung di langkah Kelas dan jadwal (tombol Dari portofolio Subcon). Belum commit.

### 2026-11-26 — Request Form (CR) diperbarui

- `docs/cr/` (tidak masuk git): 17 modul disesuaikan, 7 modul baru, semua gambar To Be diambil ulang. Versi 20 Nov disimpan terpisah. Kondisi As Is yang tidak ada di dokumentasi ditulis apa adanya dan perlu dikonfirmasi.

### 2026-11-26 — Tiket, Kelola Tutorial, Kelola Tanya Jawab

- [[2026-11-26-tiket-tutorial-tanya-jawab]]. Alur tiket diuji (kirim, proses, butuh info, selesai, buka kembali).
- Notifikasi lonceng dan email tiket, izin Master Role, Panduan, FAQ, dan gambarnya ditambahkan. Aturan diuji lewat API, layar utama lewat klik.
- Dicek: unduh lampiran, gambar langkah, isi CSV dan Excel, klik notifikasi. Diperbaiki: tautan tiket di luar cakupan membuka tiket lain; teks diawali `=` di CSV/Excel tidak lagi dibaca sebagai rumus (`data/sheetSafe.js`, dipakai semua unduhan CSV/Excel; template kelas dikembalikan ke teks asli saat diunggah). Belum commit.

### 2026-11-25 — SPPD: berita acara, Admin menerbitkan, koreksi kota

- [[2026-11-25-keputusan-sppd-lanjutan]]. Cacat teman sekamar setelah terkirim diperbaiki. Panduan, FAQ, dan gambar SPPD diperbarui.
- Dicek lewat layar: terbit massal, perbarui berita acara, koreksi kota, PDF berita acara 3 dan 43 peserta. Diperbaiki: kolom PDF terpotong, latar abu-abu saat cetak (`theme.js`), alasan tombol terbit nonaktif.
- Dicek: kembalikan massal, cetak berita acara, surat, tab Perjalanan dinas (Chrome dan Firefox), Panduan (Chrome). Diperbaiki: ajukan ulang massal menampilkan alasan dan isian lama, cetak tab (`ClassTravel.jsx`), menu samping dan notifikasi tidak ikut tercetak (`AdminLayout.jsx`, `theme.js`).
- Dicek cetak sebagai Vendor, Admin Pusat, Superadmin (Chrome) dan mesin Safari (WebKit). Diperbaiki: panel samping dicetak sebagai halaman biasa, surat dengan transportasi/hotel tetap satu halaman, lebar minimum tabel dilepas saat cetak (`theme.js`, `LetterPage.jsx`). Tabel lebar lain (Semua Kursus, Sertifikat, dll.) masih terpotong; memakai Unduh Excel. Belum commit.

### 2026-11-25 — SPPD: transportasi, hotel, Pelindo Travel, contoh Vendor

- `TripModals.jsx`, `saveTrip`, `sendTravel`, `seedVendorTravel`: [[2026-11-25-sppd-dan-tim-saya]]. Dicek: PDF, isi Excel, Vendor 390 px. Belum commit.

### 2026-11-25 — SPPD dan tab Tim Saya

- Izin atasan, surat perjalanan dinas, tab SPPD dan Bawahan, isian Kota pelaksanaan: [[2026-11-25-sppd-dan-tim-saya]].
- Dicek: klik sebagai Atasan, Admin, Peserta; alur terbit, tolak, daftar ulang, massal, di luar target, lewat jadwal lewat API; Vendor; 390 px. Belum commit.

### 2026-11-25 — Evaluasi Level 3: ganti/tetapkan atasan dihapus

- Atasan diatur di TMS: [[2026-11-25-evaluasi-level-3]]. Panduan, tanya jawab, dan gambarnya disesuaikan. Belum commit.

### 2026-11-25 — Semua Kursus: filter dan kolom Level evaluasi

- `AdminCourses.jsx`, `getAdminCourses` (`evalLevels` per kelas aktif). Kursus cocok bila salah satu kelasnya memakai level itu. Tab Diarsipkan diuji; kursus arsip menghitung semua kelasnya, termasuk yang diarsipkan (sebelumnya levelnya hilang). Belum commit.

### 2026-11-25 — Uji kuota habis saat konfirmasi terbuka

- Kuota habis, saldo berkurang, kursus diarsipkan saat jendela terbuka: pembayaran ditolak, saldo dan pendaftaran tidak berubah, jendela tertutup. Perbaikan: panel kursus dimuat ulang setelah ditolak (`refetchOnError` di `hooks.js`, hanya pendaftaran). Belum commit.

### 2026-11-25 — Konfirmasi sebelum membayar kursus

- `CourseDetail.jsx`: kursus berbayar menampilkan konfirmasi (harga, saldo, sisa) sebelum saldo dipotong; gratis dan ajukan ikut tidak. Keputusan user: "Ya, tambahkan". Alasan: mencegah bayar tidak sengaja. Panduan dan tanya jawab diperbarui. Belum commit.

### 2026-11-25 — Uji Atasan: beli kursus berbayar dan belajar sampai selesai

- Lewat klik (data sementara): saldo kurang ditolak, beli Rp 450.000 (saldo 2.000.000 → 1.550.000, kursi bertambah), pre-test, 4 chapter, post-test gagal lalu lulus, penilaian kelas, 2 sertifikat atas nama sendiri, LH 2 jam 30 menit; muncul benar di Admin (peserta, laporan, sertifikat). Tidak ada perubahan kode.
- Catatan: pembelian langsung diproses tanpa dialog konfirmasi (perilaku semua peserta); menunggu keputusan user.

### 2026-11-25 — Atasan sebagai pegawai biasa, header tabel Tim Saya

- Menu Beranda dan Perkembangan Saya untuk Atasan, header Tim Saya bisa diurutkan (`components/SortHead.jsx`, dipakai juga `Eval3Results`): [[2026-11-25-evaluasi-level-3]]. Cache dikosongkan saat peran diganti. Belum commit.

### 2026-11-25 — Panduan: arti status Evaluasi Level 3

- Tabel arti lima status dan contoh perhitungan di `t-nilai`, `a-eval3`, `v-eval3` (`guideExtra.js`) dan tanya jawab (?). Batas 30 hari masih tafsiran. Belum commit.

### 2026-11-25 — Evaluasi Level 3: filter dan urutan tabel peserta

- `Eval3Results.jsx`: kolom dan filter Company, filter Tahap, header bisa diurutkan (naik, turun, awal); Excel mengikuti saringan dan urutan. Dicek lewat klik di Admin dan Vendor, 390 px. Belum commit.

### 2026-11-25 — Evaluasi Level 3: ringkasan per kelas

- Tab Evaluasi Level 3 di detail kursus: ringkasan semua kelas, lalu pilih kelas: [[2026-11-25-evaluasi-level-3]]. Dicek dengan 1 dan 3 kelas (data sementara), 1440 dan 390 px. Belum commit.

### 2026-11-25 — Evaluasi Level 3: peserta contoh, tetapkan atasan, Excel, ponsel

- Tiga sisa pekerjaan ditutup: [[2026-11-25-evaluasi-level-3]]. 28 layar/kondisi Vendor dan peserta dicek di 390 px tanpa melebar.
- Isi berkas Excel diperiksa (baris, kolom, tipe angka); belum dibuka di aplikasi Excel. Belum commit.

### 2026-11-25 — Evaluasi Level 3

- Form atasan (Tim Saya), hasil per kelas, dashboard Admin/Vendor, sisi peserta, notifikasi, Panduan dan tanya jawab: [[2026-11-25-evaluasi-level-3]].
- Dicek lewat klik: validasi, draft, kirim, hasil di Admin/Vendor/peserta; 1440 dan 390 px. Belum commit.

### 2026-11-25 — Tanya jawab di ikon (?)

- Panel tanya jawab per peran dengan pencarian, kategori, "Halaman ini", tautan halaman dan Panduan: [[2026-11-25-tanya-jawab-ikon-bantuan]]. Ikon (?) juga ditambahkan di sisi peserta.
- Dicek: build, lima peran, lebar 1440/1024/768/390. Belum commit.

### 2026-11-25 — Panduan: semua form bergambar

- Semua form di artikel Panduan punya gambar (kamus `f-*` memakai gambar bernomor di atasnya). `panduan-gambar.mjs` mendukung `setup` (keadaan khusus, hanya di profil Chrome sementara), `clip`, dan langkah `js:`.
- Menutup catatan "Belum bergambar" di entri di bawah. Belum commit.

### 2026-11-25 — Panduan rinci untuk semua fitur

- `src/modules/guide/guideExtra.js`: isian, kondisi, dan validasi untuk peserta, Vendor, Subcon, Admin, Superadmin; artikel baru `p-role`; 25 gambar form (total 94 gambar, 8,4 MB): [[2026-11-25-panduan-per-peran]].
- Dicek: build; 44 artikel di 1440 dan 390 px; teks pesan validasi dicocokkan dengan kode (sisanya pesan berparameter atau tombol mati).
- Belum bergambar: form yang butuh kondisi khusus (persetujuan sertifikat dan pembayaran, ganti wallet, status Vendor, penilaian kelas, review pendaftaran). Belum commit.

### 2026-11-25 — Kelas baru menyalin semua isian kelas terakhir

- `createSubmission` (type CLASS) di `api.js` menyalin semua atribut kelas terakhir kecuali nama, batch, dan jadwal (keputusan user: "Ya, salin semua"). Alasan: prinsip jangan minta data yang sudah ada. Target dan wallet ikut disalin, jadi teks layar meminta pengguna memeriksanya.
- Teks `SubmissionEditor.jsx` dan Panduan (`v-kelas`, `a-kelas`) disesuaikan; menggantikan temuan di entri di bawah.
- Draft kelas yang sudah dibuat sebelumnya tidak berubah. Belum commit.

### 2026-11-25 — Panduan: form wajib, kondisi, validasi saat membuat kursus dan kelas

- Lima artikel (Vendor: kursus baru, kelas baru; Admin: buat kursus, serahkan ke Vendor, tambah kelas) memuat isian wajib, kondisi, dan validasi per langkah: [[2026-11-25-panduan-per-peran]].
- Koreksi isi: kelas baru tidak menyalin semua isian; Harga Vendor tidak diperiksa saat kirim; aturan BAST per batch dihapus dari panduan karena satu batch = satu kelas.
- Temuan: teks di `SubmissionEditor.jsx` ("Isian dan materi di bawah sudah disalin dari kelas terakhir") tidak sesuai; 14 isian wajib masih kosong pada contoh. Menunggu keputusan user: ubah teks atau salin semua isian.
- Dicek: build, kelima artikel di 1440 dan 390 px, daftar isian kurang di aplikasi cocok dengan panduan. Belum commit.

### 2026-11-25 — Panduan rinci sampai isian form

- `guideForms.js`: 3 artikel kamus isian (data kursus, kelas dan jadwal, materi dan soal) + rincian proses, isian, aturan, kesalahan, tanya jawab di artikel lain; `GuidePage.jsx` menampilkan dan mencarinya. Alasan: [[2026-11-25-panduan-per-peran]].
- `panduan-gambar.mjs` menerima `#id` dan menutup Chrome bila gagal; 10 gambar form baru.
- Dicek: build, semua artikel tiap peran di 1440 dan 390 px (judul, jumlah bagian, gambar, tanpa geser samping). Belum dibaca satu per satu oleh pengguna.

### 2026-11-25 — Panduan layout dokumentasi

- **Dikerjakan:** tab baru, sidebar kategori, cari, artikel terkait ([[2026-11-25-panduan-per-peran]]).
- **Dicek:** enam peran, cari, ponsel, build.

### 2026-11-25 — Panduan per peran

- **Dikerjakan:** [[2026-11-25-panduan-per-peran]].
- **Dicek:** semua gambar dan nomor, ikon buku tiap peran, ponsel, build.

### 2026-11-25 — Counter dan grafik notifikasi

- **Dikerjakan:** `NotificationStats.jsx` di halaman Notifikasi: total, belum, sudah dibaca; grafik per kategori, porsi, dan 6 bulan ([[2026-11-25-notifikasi-per-kategori]]).
- **Dicek:** Peserta desktop dan ponsel, build.

### 2026-11-25 — Responsif dan notifikasi semua aksi

- **Dikerjakan:** [[2026-11-25-notifikasi-semua-aksi-dan-pengingat]].
- **Dicek:** pemeriksaan otomatis lebar 375/800/1100 px di halaman semua peran; 21 aksi lewat API; klik pengingat Peserta; build.

### 2026-11-25 — Notifikasi per kategori

- **Dikerjakan:** [[2026-11-25-notifikasi-per-kategori]].
- **Dicek:** klik semua notifikasi sebagai Admin Pusat, Vendor, Peserta; ponsel; build.

### 2026-11-25 — LH sertifikat luar LMS

- **Dikerjakan:** [[2026-11-25-lh-sertifikat-luar]].
- **Dicek:** ajukan, setujui, tolak lewat klik; LH peserta; laporan (API); ponsel; build.

### 2026-11-25 — Uji klik IW/CW dan ponsel

- **Dicek lewat klik:** form IW dan CW + target, pendaftaran IW saldo cukup/kurang, tolak pendaftaran; ponsel 375 px.
- **Diperbaiki:** tombol harga bertumpuk di layar sempit, bilah bawah form terlalu tinggi, posisi isian Akses publik/Persetujuan admin, pilihan wallet grup dihapus dari kelas IW ([[2026-11-25-iw-tanpa-persetujuan]]).

### 2026-11-25 — IW tanpa persetujuan

- **Dikerjakan:** [[2026-11-25-iw-tanpa-persetujuan]].
- **Dicek:** pendaftaran IW saldo cukup dan kurang, aturan form (API), build.

### 2026-11-25 — Penolakan pendaftaran peserta

- **Dikerjakan:** alasan wajib dan notifikasi ke peserta (lonceng di sisi peserta); kolom Pembayaran menampilkan CW/GW/IW; contoh k87 memakai CW. Memperluas [[2026-11-25-penolakan-dan-notifikasi]].
- **Dicek:** tolak dan notifikasi, ponsel, build.

### 2026-11-25 — Aturan CW dan GW

- **Dikerjakan:** penanggung CW/GW, peserta di luar wajib kelas lewat persetujuan admin, kursi luar = maksimum − peserta wajib ([[2026-11-25-aturan-cw-gw]]).

### 2026-11-25 — Peserta wajib terdaftar saat kelas terbit

- **Dikerjakan:** pendaftaran otomatis saat terbit tanpa menunggu approver; data contoh bertarget memakai Corporate Wallet ([[2026-11-25-peserta-wajib-otomatis]]).

### 2026-11-25 — Kelas terbit terkunci dan daftar peserta wajib

- **Dikerjakan:** gambar dan daftar peserta wajib di Detail kelas; kelas terbit tidak bisa diubah ([[2026-11-25-kelas-terbit-terkunci]]).
- **Dicek:** Admin Pusat, API, build. **Belum dicek:** mobile.

### 2026-11-25 — Gambar kelas jadi banner peserta

- **Dikerjakan:** [[2026-11-25-gambar-kelas-jadi-banner]].
- **Dicek:** detail kursus, kartu, beranda, ruang belajar (Peserta), ponsel untuk detail kursus, build.

### 2026-11-25 — Data lengkap di Semua Kursus

- **Dikerjakan:** kolom baru di Semua Kursus, tab Informasi, dan laci Detail kelas; pencatatan nama pelaku ([[2026-11-25-data-kursus-terbit]]).
- **Dicek:** tampilan Admin Pusat, pencatatan pelaku, build. **Belum dicek:** mobile.

### 2026-11-25 — Tolak dan notifikasi penolakan

- **Dikerjakan:** aksi Tolak Vendor di Pengajuan Saya dan Tugas Saya, alasan wajib minimal 10 huruf, lonceng notifikasi ([[2026-11-25-penolakan-dan-notifikasi]]).
- **Dicek:** Vendor menolak (sebelum/sesudah terima), penerima Admin Entitas dan Superadmin, Corpu menolak ke Vendor, build.

### 2026-11-25 — Vendor menghentikan pengajuan

- **Dikerjakan:** hapus draft, kembalikan ke Admin, batalkan, tarik kembali; status `CANCELLED`; label Permintaan Admin ([[2026-11-25-vendor-hentikan-pengajuan]]).
- **Dicek:** keempat aksi sebagai Vendor, tampilan Admin Pusat, build. **Belum dicek:** mobile.

### 2026-11-25 — Kursus Admin dengan penyelenggara Vendor

- **Dikerjakan:** Admin mengisi dua langkah lalu mengirim permintaan lengkap ke Vendor; Vendor menerima dan bisa mengubah isian ([[2026-11-25-kursus-vendor-sebagai-permintaan]]).
- **Dicek:** kirim dan validasi (Admin Pusat), terima dan ubah (Vendor), tolak lalu kirim ulang, build.
- **Belum dicek:** klik sebagai Admin Entitas/Superadmin, review sampai terbit dari permintaan lengkap, mobile.

### 2026-11-25 — Kelas berlaku selamanya

**Dikerjakan:** [[2026-11-25-kelas-berlaku-selamanya]] (`ClassEditor.jsx`, `rules.js`, `format.js`, API Dashboard/Laporan).

**Dicek:** validasi, form Vendor, kartu batch, simpan draft, Laporan, Dashboard periode Juni 2027, riwayat peserta. Data uji dikembalikan.

**Belum:** ubah kelas terbit oleh Admin lewat klik, unduhan. `ClassSteps`/`attributeColumns`/`classImport` tidak diubah karena tidak lagi dipakai.

### 2026-11-25 — Atur Rekomendasi

**Dikerjakan:** [[2026-11-25-atur-rekomendasi]]. Beranda, Jelajah, dan Perkembangan Saya membaca kurasi yang sama.

**Dicek:** 8 penolakan (hak, cakupan, duplikat, batas 8, batas waktu kosong, fungsi), sasaran, urutan, jadwal, Terlewat; Admin Pusat, Entitas, Superadmin, Peserta. Data uji dikembalikan.

**Belum:** simpan/hapus lewat klik di form (diuji lewat API), ponsel.

### 2026-11-25 — Tampil untuk siapa dan pratinjau beranda

**Dikerjakan:** [[2026-11-25-tampil-untuk-siapa]] (`CourseForm.jsx`, `ShownIn.jsx`, `orgData.js`, `seed.js`, `SubmissionSummary.jsx`, `ClassEditor.jsx`).

**Dicek:** kursus baru tanpa fungsi tetap kosong; 9 kursus contoh tetap sama; fungsi mengikuti rumpun dan tersimpan; kursus tampil di baris jabatan dan minat; pratinjau di form Vendor dan review Admin. Data uji dikembalikan.

**Belum:** fungsi tebakan yang telanjur tersalin ke kelas buatan pengguna tidak dibersihkan. `organizer` kursus baru masih diisi otomatis `ORGANIZERS[0]` (dipakai filter organisasi). Atur Rekomendasi menunggu konteks user.

### 2026-11-20 — Laporan: tab Kursus dan kelas, Wallet

**Dikerjakan:** `reportApi.js` menambah `classes` (satu baris per kelas: kursus, penyelenggara, metode, jadwal, status, kuota, peserta, selesai %, jam belajar, materi, harga) dan `wallet` (Admin saja: transaksi Corporate/Group Wallet dan Individual Wallet, bertanda +/−, status persetujuan). `ReportsPage.jsx`: tab Kursus dan kelas (semua peran) dan Wallet (Admin), dengan kartu angka, filter (periode, rumpun/status, jenis wallet/transaksi, cari), dan unduh lewat `ReportTable`.

**Dicek di browser:** Admin Corpu Pusat (9 kelas, 19 transaksi, dana masuk Rp 562,7 jt, keluar Rp 22,7 jt), Vendor (7 kelas, tanpa tab Wallet).

**Detail peserta kelas (2026-11-20):** tab Kursus dan kelas punya kolom Aksi "Detail" dan nama kursus yang bisa diklik; membuka `ClassDrawer` (sama dengan Dashboard): peserta, entitas, status, progres, pre/post-test (lulus/belum), jam belajar, Eval. L1, sertifikat. Dicek: Dasar Keselamatan Kerja Pelabuhan (318 peserta). Revisi: judul dan kartu tetap, hanya tabel yang tergulir (judul kolom menempel), pagination 20 peserta per halaman, lebar laci dibatasi lebar layar (`ClassDrawer.jsx`, juga berlaku di Dashboard).

**Revisi Wallet (2026-11-20):** filter di atas kartu + filter Company/entitas; kartu Total dana, Sisa dana, Dana terpakai, Peserta yang menggunakan, Jumlah transaksi (nominal ringkas, angka lengkap di keterangan); kolom Karyawan (avatar inisial, nama, NIPP), Jabatan (hanya bila ada di data pegawai), Company. Peserta pembayaran Corporate/Group dicocokkan lewat kelas (`walletPayment.txId`, `classId`, atau nama kelas); transaksi contoh CW/GW tidak terhubung ke kelas yang ada, jadi saat ini hanya pengguna Individual Wallet yang terhitung.

### 2026-11-20 — Isian Periode kelas memakai plugin daterangepicker

**Dikerjakan:** [[2026-11-20-plugin-daterangepicker]]. `PeriodPicker.jsx` dipakai di Dashboard, Laporan > Pegawai, Laporan lain; bawaan tahun berjalan. Perbaikan: periode pembanding Dashboard untuk rentang bulan penuh dihitung per bulan (sebelumnya meleset 1 hari di tahun kabisat).

**Dicek di browser:** buka kalender, pilihan cepat Tahun lalu dan Triwulan ini memperbarui Dashboard dan pembanding, kalender muat di layar 915 px, kosongkan periode di Laporan > Pegawai. Build berhasil.

### 2026-11-20 — Laporan Pegawai: detail kelas per pegawai

**Dikerjakan:** kolom Aksi "Detail" dan nama pegawai yang bisa diklik di Laporan > Pegawai membuka `EmployeeDetailDrawer.jsx`: ringkasan (kelas diikuti, selesai, rata-rata progres, jam belajar, sertifikat) dan kartu per kelas (status pendaftaran, status jadwal, progres, pre/post-test, jam belajar, sertifikat, tanggal daftar/selesai) dengan filter Semua/Berjalan/Selesai/Menunggu. Daftar kelas mengikuti cakupan peran, tidak terbatas filter tabel. `ReportTable` mendukung `noExport` sehingga kolom Aksi tidak ikut diunduh.

**Dicek di browser:** Admin Corpu Pusat (Dewi Anggraini: 7 kelas, filter Selesai), Vendor (6 kelas, hanya kursus Vendor).

Juga hari ini: Request Form As Is/To Be di `docs/cr/` (17 modul, gambar diagram LMS lama dan tangkapan layar prototype).

### 2026-11-20 — Perbaikan UI di semua tampilan

**Dikerjakan:**
- Kolom `flex: 1` di dalam `Group` Mantine bisa menyusut ke lebar 0 (nama trainer hilang di penyusun materi). Ditambah `flexGrow: '1 !important'` di 45 tempat.
- Tabel: aturan global di `src/app/theme.js` (judul kolom tidak patah, sel min. 130 px, kolom judul min. 200 px); pembungkus `overflow: hidden` diganti gulir ke samping (Mitra, Trainer, Persetujuan, detail kursus); `minWidth` tabel di Persetujuan, Sertifikat, Mitra, detail kursus; tabel kelas Kursus Saya tidak lagi melebarkan halaman; kolom judul di tabel laporan 220 px.
- `DonutChart`: legenda turun ke bawah bila sempit (label status kelas di Dashboard sebelumnya tidak terlihat).
- Buat kursus (Admin): kartu langkah mengikuti lebar kartu, panel kanan turun di layar < 1280 px.
- Tanda tangan: badge status di bawah nama, gambar mengikuti lebar kotak, huruf contoh tanda tangan mengecil untuk nama panjang (migrasi `fitSampleSignatures`).
- Tugas Saya di ponsel tidak melebar; Perkembangan Saya > Jabatan: judul kursus utuh.

**Dicek:** pemindai otomatis (teks patah per kata, teks lebar 0, halaman melebar) di 42 halaman 5 peran pada lebar 915 px dan 20 halaman pada 375 px: bersih. Build berhasil.

**Belum dicek:** isi modal dan laci (drawer) satu per satu; layar > 1440 px.

### 2026-11-19 — Merapikan docs sebelum push

**Dikerjakan:** nama database staging diganti "staging Portaverse" (`docs/teknis/README.md`, lampiran A, analisis data staging); host staging TMS dihapus dari [[2026-11-18-catatan-user-dan-fase-1]]; path lokal `/Users/...` diganti `~` di semua `.md` di `docs/`; `docs/.obsidian/workspace*.json` ditambahkan ke `.gitignore` dan dikeluarkan dari indeks git (berkas lokal tetap ada).

**Dicek:** pindai ulang semua berkas repo: host, password, nama database, host staging, path lokal di `docs/` = 0. Build Vercel tidak memuat kredensial atau isi `docs/`.

**Aturan:** jangan menulis nama database, host, atau URL staging internal ke `docs/`; sebut "staging Portaverse".

### 2026-11-19 — Dashboard LMS (pengganti Learning Analytics)

**Dikerjakan:** [[2026-11-19-dashboard-lms]]. API `getDashboard` (filter pegawai + kursus, perbandingan periode, corong, sebaran, kualitas, penyelenggaraan, biaya wallet, tabel), halaman `DashboardPage.jsx`, menu diganti "Dashboard" untuk semua peran admin dan Vendor. Perbaikan bawaan: bilah filter hanya menempel di layar lebar; daftar rating tertinggi/terendah tidak tumpang tindih; tanpa pembanding tidak menampilkan perubahan.

**Dicek di browser:** Admin Pusat (semua bagian terisi, klik baris Sebaran → filter rumpun, periode Triwulan ini, chip dan Reset), Vendor (tanpa entitas dan biaya, Kursi terisi), Admin Entitas (cakupan lebih sempit, Filter kursus → Metode). Build berhasil.

**Belum dicek:** rentang tanggal sendiri, unduh tabel, tampilan ponsel, Superadmin di `/admin`.

### 2026-11-19 — Tugas Saya untuk Admin Corpu dan Superadmin

**Dikerjakan:** halaman dipindah ke `src/modules/tasks/TaskCenter.jsx` dan dipakai Vendor serta Admin (Pusat, Entitas, Superadmin); menu Permintaan Kursus dan Materi Kelas Admin digabung. Detail: [[2026-11-19-fase-4-master-vendor-dan-subcon]] bagian Pembaruan kedua. Stat baru `adminTasks`; `CreateModal` menerima isian awal.

**Dicek di browser:** Admin Pusat (pengalihan rute lama, kartu, badge 4, Minta ke Vendor lain → form terisi, Buka materi → penyusun dengan kembali ke Tugas Saya), Superadmin (menu dan isi), Admin Entitas (cakupan lebih sempit). Tidak ada error di console.

**Belum dicek:** mengirim permintaan ulang sampai selesai, tampilan ponsel.

### 2026-11-19 — Menu Vendor digabung: Tugas Saya

**Dikerjakan:** Permintaan Kursus + Review Materi + Tugas Materi → satu menu Tugas Saya (`VendorTasks.jsx`); detail di [[2026-11-19-fase-4-master-vendor-dan-subcon]] bagian Pembaruan. `DetailDrawer` dan `DeclineModal` di `CourseRequestsPage.jsx` diekspor dan dipakai ulang (tombol Tolak di laci). Stat baru `vendorRequestAction` di `getAdminStats`. `VendorMaterialTasks.jsx` dihapus. Perbaikan tata letak `NewCourseStart.jsx` di layar sempit.

**Dicek di browser:** pengalihan rute lama, kartu jenis + filter, tiga tab, badge sidebar cocok, Periksa → penyusun materi dengan tombol kembali "Tugas Saya", Lanjutkan pengajuan → editor pengajuan, laci permintaan, Jawab → Tolak (dengan permintaan uji yang lalu dihapus).

**Belum dicek:** Terima permintaan dari menu baru (alur sama dengan sebelumnya), tampilan ponsel.

### 2026-11-19 — Fase 4: Master Vendor dan Vendor menangani Subcon

**Dikerjakan:** keputusan di [[2026-11-19-fase-4-master-vendor-dan-subcon]].
- Data: `src/data/vendorMaster.js` (sisa hari, Freeze otomatis), `rules.js` (`VENDOR_TYPE`, `VENDOR_STATUS_EFFECT`, `vendorAccess`, `assertVendorCanStartNew`, status FREEZE), migrasi `seedVendorMaster` + `seedVendorSelfTask` di `seed.js`.
- API (`api.js`): `savePartner` wajib tipe + masa berlaku, perpanjangan membuka Freeze otomatis; `setPartnerStatus` vendor dengan status + alasan + riwayat; `getMyVendorAccess`; penjaga Freeze di `createSubmission`, `submitSubmission`, `respondCourseRequest`, `createCourseRequest`, tambah Subcon.
- Layar: `Partners.jsx` (kartu status, filter tipe, kolom tipe/masa berlaku, dialog Ubah status, riwayat), `components/VendorAccess.jsx` (banner Freeze, peringatan 30 hari, layar Akses ditutup, dipasang di `AdminLayout`), tombol ajukan/terima/tambah Subcon dinonaktifkan saat Freeze.
- Kerjakan sendiri: label "Kerjakan sendiri (Vendor)", menu baru Tugas Materi (`VendorMaterialTasks.jsx`, `/vendor/tugas-materi`), tombol "Tandai materi siap", tab "Tanpa Subcon" pindah dari Review Materi Vendor (Admin tetap punya).

**Dicek di browser:** daftar Vendor sebagai Admin Corpu Pusat (kartu, Freeze otomatis CV Samudra, akan habis 21 hari), ubah status ke Freeze lewat dialog, banner dan tombol terkunci di sisi Vendor, penjaga data (4 aksi ditolak), perpanjangan → Aktif, Nonaktif → Akses ditutup untuk Vendor dan Subcon, Tugas Materi + penyusun + validasi kelengkapan. Data uji dikembalikan ke kondisi demo.

**Belum dicek:** form Ubah data Vendor lewat klik DatePicker (diuji lewat API), tandai materi siap sampai sukses, tampilan ponsel.

### 2026-11-19 — Superadmin akses penuh LMS

**Dikerjakan:** [[2026-11-19-superadmin-akses-penuh]]. Dicek di browser sebagai Superadmin: menu lengkap, halaman pertama dengan Perlu tindakan, area `/crpu/wallet` tetap Superadmin, tombol saldo awal IW tampil.

**Belum dicek:** semua aksi Admin Corpu satu per satu sebagai Superadmin (review, terbitkan, materi, dst.).

### 2026-11-19 — Fase 3: batch = kelas (A) dan dashboard laporan (D)

**Dikerjakan:** lihat [[2026-11-19-fase-3-analytics-dan-permintaan-kursus]] bagian A dan D. Dicek di browser: tambah/hapus batch, navigasi bagian, kartu batch (perbaikan tombol bersarang); Laporan sebagai Vendor (1.042 baris) dan Admin Corpu Pusat (1.206 baris), tab Sertifikasi/Rekap entitas/Laporan lain, pilih baris, filter status, pengalihan `/unduhan`.

**Belum dicek:** unduh file Excel/CSV (tidak ditekan), tampilan ponsel halaman Laporan dan form batch, Superadmin.

**Fase 3 selesai** (A, B, C, D). Berikutnya: Fase 4 (Vendor menangani Subcon, Master Vendor).

### 2026-11-19 — Fase 3: Analytics halaman pertama (C) dan permintaan kursus (B)

**Dikerjakan:** lihat [[2026-11-19-fase-3-analytics-dan-permintaan-kursus]]. Dicek di browser sebagai Admin Corpu Pusat dan Vendor: baris Perlu tindakan, tolak permintaan (alasan), terima permintaan (draft PGJ-2026-0046 terisi), status di sisi Admin, validasi form.

**Catatan data demo:** pengujian mengubah data contoh: permintaan "Pelayanan Kapal Pandu" ditolak, "Ship-to-Shore Crane" diterima (draft PGJ-2026-0046). Pulihkan lewat menu peran → atur ulang data contoh bila perlu.

**Berikutnya:** usulan layout A (batch = kelas, form satu halaman) dan D (dashboard laporan), tunggu persetujuan.

### 2026-11-19 — peringatan saldo Individual Wallet akan hangus

**Dikerjakan:** `iwExpiryWarning` + `IwExpiryAlert.jsx`: peringatan bila saldo masih ada dan masa berlaku masuk 2 bulan terakhir; tampil di beranda, Dashboard, dan "Perlu perhatian"; tombol ke Jelajah berbayar (`CourseExplorer` menerima `?harga=`). Dicek di browser dan diuji batas tanggal.

**Belum:** notifikasi email/push (modul notifikasi belum ada).

### 2026-11-19 — aturan masa berlaku Individual Wallet

**Dikerjakan:** saldo berlaku per tahun kalender; 1 Januari sisa hangus dan direset ke saldo awal dari Admin Corpu Pusat (`src/data/iwPolicy.js`, `opsApi.js`: `getIwPolicy`, `setIwInitialBalance`, `simulateIwRollover`; kartu aturan di `WalletPage.jsx`; info masa berlaku dan baris "Saldo hangus" di `WalletPanel.jsx`). Saldo awal contoh 2026 = Rp 2.000.000 untuk semua pegawai; saldo peserta contoh kini Rp 1.000.000. Dokumen teknis 03 dan 05 diperbarui.

**Keputusan:** [[2026-11-19-masa-berlaku-individual-wallet]] (tafsiran: tahun kalender, Admin Corpu Pusat).

**Belum dicek:** tombol "Ubah saldo awal" dan "Simulasikan pergantian tahun" tidak ditekan di browser (supaya data demo tidak berubah); logika reset diuji pada salinan data.

### 2026-11-19 — riwayat kursus detail (asal + status waktu)

**Dikerjakan:**
- `CourseHistory.jsx` (baru) menggantikan kartu "Riwayat kursus" di Dashboard: asal kursus (Undangan Target Wajib Kelas dari Admin Corpu/Vendor, termasuk "didaftarkan otomatis"; Ditugaskan; Daftar sendiri), status waktu (Segera dimulai ≤ 14 hari, Terjadwal, Sedang berlangsung, Sedang dikerjakan, Undangan belum terdaftar, Menunggu persetujuan, Selesai, Terlewat, Ditolak) dengan keterangan (mis. "Mulai 4 hari lagi", "Berakhir 105 hari lalu · 1/4 materi"), jadwal, progres materi, nilai, sertifikat, tombol aksi; chip status yang bisa diklik, filter asal, cari, unduh Excel/CSV.
- Aturan di `growth.js` (`courseHistory`, `TIMELINE`, `SOURCE`). Undangan tanpa pendaftaran diambil dari kelas `assignedToMe`.
- Data contoh (`seedLearnerHistory`, sekali jalan): undangan Kepemimpinan Lini Pertama (Vendor, didaftarkan otomatis) + batch Agustus yang terlewat (kelas baru `k44-past`), undangan Komunikasi Radio Operasional (Admin Corpu, belum terdaftar), dua kursus dibeli dengan Individual Wallet (Operasional Terminal Peti Kemas, Analisis Data; tercatat di riwayat wallet), Dasar Kepabeanan menunggu persetujuan (kelas `k87` diberi `needApproval`).

**Catatan:** sumber produk asal undangan = `tb_lms_class_target_participant` (dan aturan target baru `tb_lms_v3_class_target_rule`); pembuat target = penyelenggara kelas (Admin Corpu/Vendor).

### 2026-11-19 — Dashboard Perkembangan Saya + Individual Wallet

**Dikerjakan:**
- Tab "Ringkasan" → "Dashboard" (`MyGrowth.jsx`, nilai tab `dashboard`): 5 kartu berwarna (LH, kursus selesai, peningkatan nilai, sertifikat berlaku → tab Sertifikat, Individual Wallet → bagian wallet), panel "Perlu perhatian" (wajib belum selesai, sertifikat segera kadaluarsa, pendaftaran menunggu, top up menunggu), LH per bulan + LH per rumpun jabatan, unduh riwayat kursus (Excel/CSV).
- `WalletPanel.jsx` (baru): saldo, status aktif/beku, saldo masuk dan dipakai tahun ini, top up menunggu, top up terakhir, riwayat (saldo masuk, pembelian kursus, permintaan top up) dengan saldo berjalan, filter jenis, unduh Excel/CSV, dialog "Minta top up".
- Data: `db.walletTx` (bentuk `tb_lms_transaction`), dicatat otomatis saat bayar kelas dengan wallet (`enroll`) dan saat top up disetujui (`decideTopup`); migrasi `seedWalletHistory` (alokasi awal + 1 top up disetujui + 1 menunggu). `src/data/exportTable.js` (unduh CSV/.xls tanpa dependensi).

**Keputusan:**
- Sumber produk: saldo `tb_employee.learning_wallet` (6.510 pegawai bersaldo di staging), beku `learning_wallet_is_freeze`, riwayat `tb_lms_transaction` (`addition`/`reduction`), ekspor sudah ada di `GET /lms-dashboard/wallet-transaction?is_download`.
- **Tanggal kadaluarsa saldo tidak ada di data Portaverse** → ditampilkan sebagai catatan "menunggu sumber data", bukan dikarang.
- Riwayat pembelian contoh kosong karena pendaftaran peserta contoh gratis; pembelian tercatat saat peserta membayar kelas dengan wallet.

**Belum selesai:** pembelian dengan wallet dan unduhan file belum dicoba di browser (supaya data demo tidak berubah dan tidak mengunduh file). Usulan flow Fase 3 menunggu perubahan dari user.

### 2026-11-19 — tab Sertifikat Perkembangan Saya

**Dikerjakan:**
- `MyCertificates.jsx`: filter asal dan kanal jadi dropdown; kartu ringkasan (Total, Aktif, Segera kadaluarsa, Kadaluarsa) berwarna dan bisa diklik untuk memfilter daftar di bawahnya; filter selebar layar di ponsel.
- `MyGrowth.jsx`: tab KPI dan CV disembunyikan (kode tetap ada, `hidden: true` di `TABS`).
- CV menampilkan jenis sertifikat; tab Kompetensi, KPI, CV, dan filter Jelajah dicek di browser.
- Catatan 19 butir user disimpan di `docs/analisis/2026-11-18-catatan-user-demo.md`.

**Belum selesai:** usulan flow Fase 3 menunggu perubahan dari user.

### 2026-11-19 — struktur tabel diganti: tb_lms_v3_ untuk modul redesign

**Dikerjakan:**
- `docs/teknis/05-rekomendasi-struktur-tabel.md` ditulis ulang: batas modul (baru vs tetap), 33 tabel `tb_lms_v3_*` dengan kamus kolom, DDL tabel inti, view kompatibilitas, integrasi wallet/LH, migrasi + cutover, aturan target/mutasi, risiko. Versi opsi A diarsipkan di `docs/teknis/arsip/`.
- Pemeriksaan kode `lms-service`: modul tetap yang membaca/menulis tabel inti (Qubisa menulis banyak; cron, wallet, dashboard menulis sedikit).
- README, 02, 03, 04, 06 diselaraskan (nama tabel v3, essay tidak dinilai, `ACCEPTED`/`REJECTED` = permintaan Admin → Vendor).

**Keputusan:** [[2026-11-19-struktur-tabel-v3]].

**Belum selesai / catatan:**
- Konfirmasi: trainer `tb_lms_v3_trainer` dengan ID dari `tb_lms_trainer`; penahanan saldo dihitung dari kelas v3; aturan mutasi pegawai; nasib `tb_lms_class_request`.
- Pemeriksaan penulis/pembaca tabel inti baru di `lms-service`; repo BE lain belum.
- DDL lengkap baru untuk tabel inti; tabel lain mengikuti kamus.

### 2026-11-19 — jawaban tim atas pertanyaan struktur tabel

**Dikerjakan:** dokumen `docs/teknis/` 02–06 dan README diperbarui: trainer pakai `tb_lms_trainer` (+ 2 tabel baru, migrasi dari `tb_trainer`), pemetaan `waiting shregap`/`waiting stakeholder`, draft JSON. Total 9 tabel baru, 35 kolom baru.

**Keputusan:** [[2026-11-19-keputusan-struktur-tabel-awal]].

**Belum selesai / catatan:**
- Dikonfirmasi: persetujuan DH/GH (`waiting stakeholder`) = persetujuan pembayaran wallet.
- Sisa pertanyaan di dokumen 05 bagian 10: no. 1, 5–9.

### 2026-11-19 — dokumentasi teknis untuk tim developer

**Tujuan:** dokumentasi teknis lengkap (flow, diagram, rekomendasi struktur tabel) agar developer cepat paham.

**Dikerjakan:**
- `docs/teknis/README.md` (indeks, ringkasan rekomendasi, istilah), `01-arsitektur-dan-aktor.md`, `02-flow-proses.md` (P1–P12, flowchart + sequence), `03-status-dan-aturan-bisnis.md` (state diagram, pemetaan status lama), `04-model-data-dan-erd.md` (ERD lama + usulan, pemetaan koleksi prototype), `05-rekomendasi-struktur-tabel.md` (opsi, keputusan per tabel, ALTER/CREATE, migrasi, indeks, risiko), `06-api-dan-pemetaan-layar.md` (layar → endpoint lama/baru, QA).
- `lampiran-a-skema-tb-lms.md` dibuat otomatis dari `information_schema` staging (85 tabel).
- Minat diisi awal dari aspirasi karyawan (`InterestPicker.jsx`, `growthApi.js`).

**Keputusan:**
- Rekomendasi: tetap pakai `tb_lms_*` + 7 tabel baru + 28 kolom baru; alasannya di dokumen 05. Belum disetujui tech lead.
- Tabel lama yang dipakai ulang: `tb_trainer` + `tb_trainer_competency` (sudah ada tipe dan keahlian 1–10), `tb_course_certificate(_layout)`, `tb_signature_management`.

**Belum selesai / catatan:**
- Diagram Mermaid hanya dicek dengan lint lokal; render di browser ditolak pengaman otomatis (memuat skrip dari CDN). Cek tampilan di Obsidian.
- 9 keputusan untuk tim di dokumen 05 bagian 10.

### 2026-11-19 — data nyata saja: rumpun, fungsi, organisasi; minat dari aspirasi

**Tujuan:** arahan user: data yang tidak ada jangan dikarang; pasangkan dengan tabel yang benar-benar dipakai BE (`lms-service`, `employee-service`, `pms-service`, `smartplan-kpi`).

**Dikerjakan:**
- Pemetaan tabel BE dan staging (read-only) di [[analisis-data-staging-perkembangan]]. LH resmi = `SUM(time_track)` chapter selesai.
- `src/data/orgData.js` (baru): 11 rumpun jabatan, fungsi jabatan, organisasi penyelenggara, kompetensi; nama dari staging.
- `seed.js`: `CATEGORIES` = rumpun jabatan; migrasi `alignTaxonomy` (kursus, kelas, pengajuan, usulan, minat). `classOptions.js` pakai daftar asli.
- `growthApi.js`: dihapus jalur karier, level keahlian, KPI ↔ kursus; ditambah jabatan, riwayat jabatan, pendidikan, asesmen kompetensi (kosong), KPI berbentuk kpi_v3 (`polarity`), aspirasi. `PENDING_SOURCES` + `PendingSource.jsx` untuk catatan "menunggu sumber data".
- `MyGrowth.jsx`: tab Jabatan, Kompetensi (dari kelas selesai), KPI (target/realisasi), CV tanpa keahlian karangan.
- Beranda: kartu "Jabatan Anda", "Untuk jabatan Anda" via fungsi/rumpun, baris "Persiapan menjadi…" dihapus, Jelajah per rumpun.
- Jelajah: filter rumpun, fungsi, organisasi (`CourseExplorer.jsx`); detail kursus menampilkan ketiganya.
- Minat diisi awal dari aspirasi karyawan (`InterestPicker.jsx`).
- Label "Kategori" kursus → "Rumpun jabatan" di Vendor, Admin, ringkasan pengajuan.

**Keputusan:** [[2026-11-19-data-nyata-rumpun-dan-minat-aspirasi]].

**Belum selesai / catatan:**
- Belum dicek di browser: tab Kompetensi, KPI, CV, halaman Jelajah (tab Jabatan, beranda, dan dialog minat sudah).
- Dokumentasi teknis untuk developer (lihat Status saat ini).
- Belum di-commit.

### 2026-11-18 — beranda personal, Perkembangan Saya, perbaikan UX peserta/Vendor/Corpu

**Tujuan:** sisi peserta senyaman Coursera/Udemy (minat, jabatan, analitik diri) dan perbaikan 5 temuan UX prioritas tinggi dari uji sebagai pengguna awam.

**Dikerjakan:**
- Data: `src/data/growthApi.js` (minat tersimpan di `db.learnerProfiles`; jenjang karier, keahlian, KPI, CV = data contoh), hooks `useGrowthProfile`, `useSaveInterests`; perhitungan di `src/modules/learner/growth.js`.
- Pilih minat: `InterestPicker.jsx`, muncul saat pertama masuk, bisa dilewati; menu akun "Minat saya" (`/belajar?minat=1`).
- Beranda (`LearnerHome.jsx`): hero dengan kotak cari + chip minat; kartu LH vs target, Sertifikat, Jenjang karier; baris: Lanjutkan belajar (dengan materi berikutnya), Wajib untuk Anda, Untuk jabatan Anda, Persiapan jabatan berikutnya, Karena Anda tertarik pada …, Karena Anda menyelesaikan …, Kursus dan kelas pilihan, Belajar singkat, Baru, Populer, Kategori.
- Perkembangan Saya (`MyGrowth.jsx`, `/belajar/perkembangan`) menggantikan menu Sertifikat: Ringkasan (LH per bulan, hasil tes pre/post, riwayat), Jenjang Karier, Keahlian, KPI, Sertifikat, CV (cetak/PDF).
- Jelajah menerima `?q=` dari kotak cari beranda (`CourseExplorer` `initialQuery`).
- Perbaikan UX: pesan daftar tidak lagi bilang ruang belajar terbuka bila materi belum siap (`CourseDetail.jsx`); "Kembali ke Kursus Saya" → "Kembali ke beranda" (`Classroom.jsx`); halaman Ajukan kursus jadi 4 langkah tanpa rujukan sistem lama (`NewCourseStart.jsx`); penghitung isian kosong per langkah (`SubmissionEditor.jsx`); Review Corpu menampilkan isian yang kurang (`ReviewPage.jsx`); migrasi `fillSampleClassAttributes` (`seed.js`) supaya pengajuan contoh bisa disetujui; kartu sertifikat tidak lagi berkedip "0".
- `RowHeader`: judul tidak terhimpit saat tanpa dropdown.

**Keputusan:** [[2026-11-18-beranda-personal-dan-perkembangan-saya]].

**Belum selesai / catatan:**
- Dicek di browser 1440 px dan 375 px; alur daftar kelas yang materinya belum siap hanya dicek lewat kode.
- Temuan UX prioritas sedang (istilah CRPU/LH/bahasa Inggris di User & Role, legenda grafik terpotong, tombol ajukan ganda Vendor) belum dikerjakan.
- Belum di-commit.

### 2026-11-18 — ruang belajar: kursus lanjutan dan terkait

- **Detail kursus** (`CourseDetail.jsx`): baris "Kursus lanjutan dan terkait" di bagian bawah, memakai urutan yang sama. Dicek di Inspeksi Keselamatan Kapal Sandar.
- **Ruang belajar** (`Classroom.jsx`): di bagian bawah ada baris kursus.
  - Judulnya "Kursus lanjutan dan terkait" selama kelas berjalan, dan "Lanjutkan ke kursus berikutnya" setelah kelas selesai.
  - "Lihat semua" membuka Jelajah dengan kategori kursus itu.
- **Urutan isi** (`relatedCourses` dan `RelatedCourses` di `HomeRows.jsx`):
  1. tingkat berikutnya di kategori yang sama;
  2. kursus lain di kategori yang sama;
  3. kursus dari penyelenggara yang sama.
  - Kursus yang sudah diikuti tidak tampil.
- **Dicek di browser (1440 px):**
  - kelas selesai (Layanan Pelanggan): tidak ada kursus lain sekategori, jadi yang tampil kursus dari Vendor yang sama;
  - kelas berjalan (Dasar K3): "Lanjutan · tingkat Menengah" tampil lebih dulu.
- Build lolos.

### 2026-11-18 — beranda peserta: menu Jelajah dihapus, kartu sertifikat

- **Menu peserta:** tinggal Beranda · Sertifikat. Jelajah tetap bisa dibuka dari "Lihat semua" dan kartu kategori di beranda.
- **Kartu Sertifikat di beranda** (`CertificateSummary.jsx`): menampilkan total, jumlah aktif, dan jumlah segera kadaluarsa (≤ 60 hari).
  - Diklik → popup "Sertifikat saya" dengan tab Aktif, Segera kadaluarsa, Kadaluarsa, Menunggu verifikasi.
  - Angka "segera kadaluarsa" langsung membuka tab itu.
  - Klik sertifikat → detail sertifikat.
  - Data dari semua kanal (`useMyCertificates`).
- **Dicek di browser (1440 px):** kartu 4 / 3 aktif / 1 segera kadaluarsa, popup per tab, dan detail sertifikat. Build lolos.

### 2026-11-18 — Fase 2: pengalaman peserta

**Dikerjakan:**
- **Menu peserta:** Beranda · Jelajah · Sertifikat (`navConfig.js`). Rute lama `/kursus-saya`, `/pencapaian`, `/usulan` dialihkan. Halaman Achievements, MyCourses, CourseRequestsPage, HomeBanner, LearningLeaderboard, dan CourseRequestDrawer dihapus.
- **Beranda** (`LearnerHome.jsx`, `HomeRows.jsx`), berisi:
  - rangkuman LH, sertifikat, dan kursus aktif;
  - "Lanjutkan penjelajahan Anda" (ringkasan tanpa progress bar) dan "Lanjutan dari kursus Anda";
  - Kursus dan Kelas Pilihan dengan dropdown kategori dan sub-kategori;
  - baris Baru, Sesuai jabatan, Sertifikat paling populer, dan Kursus populer;
  - kategori.
  - Baris kartu bisa digeser.
- **Jelajah** (`Explore.jsx`, `CourseExplorer.jsx`):
  - dropdown Tampilkan (Semua kursus / Kursus saya / daftar pilihan);
  - filter dropdown kategori, metode, harga, sertifikat, dan urutan;
  - membaca parameter dari tautan beranda.
- **Detail kursus** (`CourseDetail.jsx`):
  - pilih batch: batch Anda atau batch terdekat yang masih dibuka tampil dulu;
  - lebih dari 3 batch: sisanya di dropdown per bulan;
  - status "terdaftar otomatis" dan "menunggu persetujuan pembayaran perusahaan".
- **Kepemilikan otomatis:**
  - `autoEnrollTargets` di `opsApi.js` dipanggil saat pembayaran wallet disetujui, atau saat Harga Vendor 0;
  - `enroll` menolak daftar manual untuk kelas bertarget yang dibayar wallet;
  - `applyClassRules` mengunci Peserta maksimum = jumlah target (input dinonaktifkan di form dan tabel).
- **Ponsel:**
  - bilah menu bawah berikon dan header ringkas (`LearnerLayout.jsx`);
  - ruang belajar satu kolom dengan laci daftar materi (`Classroom.jsx`);
  - detail kursus satu kolom dengan panel daftar di atas.

**Dicek:**
- Lewat API: kelas uji bertarget CW → pembayaran PENDING → daftar manual ditolak → disetujui Corpu Pusat → Dewi dan Andi otomatis terdaftar. Kuota = jumlah target.
- Di browser 1440 px dan 375 px: beranda, Kursus Pilihan, Jelajah per kategori, Kursus saya (alih dari `/kursus-saya`), daftar pilihan, detail kursus terdaftar otomatis, ruang belajar dan laci materi.
- Data contoh di panel pratinjau diatur ulang setelah uji. Build lolos.

**Belum selesai:** Fase 3–4. Belum di-commit.

### 2026-11-18 — catatan user, Fase 1: Superadmin dan User & Role Management

**Tujuan:** menindaklanjuti 19 catatan user setelah demo, dimulai dari Fase 1.

**Dikerjakan:**
- **Superadmin:** peran baru `superadmin` (`seed.js`, `rules.js`, `RoleSwitcher`, `Landing`); area `/admin` di `App.jsx` dan `navConfig.js`.
- **User & Role Management** (`accessApi.js`, `modules/admin/UserRoleManagement.jsx`, `modules/admin/userRole/*`):
  - acuan Figma, kode `tms-frontend`, dan prototype user eksternal;
  - Master Role, review dan log request role, undangan, review signup, user list, arsip, dashboard.
- **Akses role saya:** `/belajar/akses-role` (`MyRoleAccess.jsx`).
- **Menu mengikuti akses:** `usePermissions` di `AdminLayout` dan `LearnerLayout`.
- **Sinkronisasi SAP:** `SapSyncPage.jsx`, `syncCertificates` khusus Superadmin, `getSapSyncOverview`; kanal THANOS/ISMA dihapus.
- **Pembersihan:** Assessment dihapus dari menu dan rute; leaderboard dan peringkat dihapus; sub-kategori Kursus Pilihan memakai dropdown.
- **Wallet:** admin/approver = peran + entitas (`WalletPage`, `opsApi`, migrasi `migrateWalletActors`).
- Deploy ke Vercel proyek baru `poraverse-lms-v3` (+ `vercel.json` rewrite SPA). Deck presentasi + diagram alur. Figma: fondasi, komponen, layar 01–06. Ikon SVG di `design/icons/`.

**Dicek:**
- Validasi form Master Role tampil di browser.
- Lewat API:
  - role ganda ditolak; non-Superadmin ditolak;
  - Wallet dicabut dari `HO_Admin_LMS` → menu Wallet Admin Corpu hilang;
  - undangan NIPP salah ditolak; undangan internal dan eksternal tersimpan;
  - signup internal tanpa tanggal SK ditolak;
  - request role: Atasan → Superadmin → role bertambah; alasan reject terlalu pendek ditolak;
  - role mitra ke Vendor ditolak; arsip diri sendiri ditolak;
  - sinkronisasi oleh Corpu ditolak; oleh Superadmin menarik 6 data;
  - riwayat wallet tanpa nama orang.
- Beranda peserta tanpa leaderboard/asesmen.
- Data uji dikembalikan. Build lolos.

**Keputusan:** [[2026-11-18-catatan-user-dan-fase-1]].

**Belum selesai:**
- Fase 2–4.
- Layar sempit untuk halaman User & Role Management belum dicek.

### 2026-11-17 — entitas Corporate Wallet otomatis PT Pelabuhan Indonesia (Persero)

- `opsApi.js`: `CORPORATE_ENTITY_ID` + `walletEntityId` (CW → `e0`) dipakai di `createLmsWallet` dan `updateLmsWallet` (baru). CW hanya untuk Admin Corpu Pusat. Jenis wallet terkunci bila sudah ada pembayaran kelas. `walletProblems(w, editing)` tidak mewajibkan saldo awal saat mengubah.
- `WalletPage.jsx`: `WalletFormDrawer` untuk buat dan ubah. Memilih Corporate Wallet mengisi entitas PT Pelabuhan Indonesia (Persero) dan menguncinya, dengan keterangan. Opsi Corporate dinonaktifkan untuk Corpu Entitas. Ada tombol "Ubah wallet" di detail wallet.
- Dicek:
  - buat wallet → Corporate: entitas e0 terkunci;
  - ubah Group Wallet Regional 3 (PT Pelindo Multi Terminal) → Corporate: entitas berganti ke PT Pelabuhan Indonesia (Persero) dan terkunci (dibatalkan);
  - API memaksa e0 walau dikirim e1 (dikembalikan ke GW/e1);
  - Corpu Entitas tidak bisa membuat CW;
  - jenis wallet yang sudah dipakai tidak bisa diganti.
  - Tidak ada error console. Build lolos.

### 2026-11-17 — Corporate Wallet disetujui Admin Corpu Pusat

- `opsApi.js`: `approvalSteps` CW → langkah `CORPU` (Admin Corpu Pusat), GW tetap satu approver GH/DH; `canDecideStep` membatasi langkah `CORPU` ke peran Corpu Pusat; `getWalletPayments` mengirim `canDecide`.
- `WalletPayments.jsx`: tanpa tombol Setujui/Tolak bila bukan pemutus; teks menyesuaikan. Keterangan di `Approvals.jsx` diperbarui.
- Dicek lewat modul dengan kelas uji Rp 2 juta:
  - langkah "Admin Corpu Pusat", approver Bagus Prasetyo;
  - Corpu Entitas `canDecide=false` dan ditolak API;
  - Corpu Pusat menyetujui dan saldo terpotong.
  - Data uji (PGJ-2026-0052) dibersihkan. Build lolos.
- Rujukan: [[2026-11-17-wallet-analytics-unduhan-tanda-tangan]].

### 2026-11-17 — Corporate Wallet cukup satu approver

- Atas konfirmasi pemilik proyek, `approvalSteps` di `opsApi.js` kini memberi satu langkah (GH atau DH) untuk Corporate maupun Group Wallet. Teks di halaman Persetujuan disesuaikan.
- Dicek lewat modul: Corporate Wallet dengan GH+DH menghasilkan satu langkah "Approver GH atau DH". Build lolos.
- Rujukan: [[2026-11-17-wallet-analytics-unduhan-tanda-tangan]].

### 2026-11-17 — persetujuan GH/DH sebelum saldo wallet dipotong

- Saat kelas berbayar Corporate/Group Wallet terbit, Harga Vendor kini **ditahan** (transaksi `PENDING`, `cls.walletPayment`), tidak langsung dipotong.
- **Group Wallet:** cukup satu approver (GH atau DH). **Corporate Wallet:** berjenjang GH lalu DH.
- **Setuju** memotong saldo. **Tolak** (alasan wajib) melepas tahanan, menandai kelas "Pembayaran ditolak", dan memblokir pendaftaran peserta target sampai wallet diganti.
- Bagian baru "Pembayaran kelas dari wallet" di Persetujuan (ikut dihitung di badge). Detail wallet menampilkan Tersedia/Ditahan dan status transaksi. Badge status ada di daftar kelas Admin, peringatan di Ubah kelas, dan pesan di detail kursus peserta. Wallet pembayar menampilkan saldo tersedia.
- Dicek:
  - Penerbitan GW (Rp 3 juta) dan CW (Rp 2 juta) membuat 2 permintaan; saldo GW tersedia turun ke Rp 33 juta, saldo tetap Rp 36 juta.
  - Setujui GW dari halaman Persetujuan: dipotong, kelas PAID.
  - Tolak CW: tanpa alasan ditolak; dengan alasan berstatus REJECTED, saldo utuh.
  - Pendaftaran peserta target ke kelas CW diblokir.
  - Ajukan ulang dengan GH ditambahkan: langkah 1 dari 2 (GH) lalu 2 dari 2 (DH), dipotong Rp 2 juta, kedua approver tercatat.
  - Riwayat transaksi di detail wallet menampilkan badge Ditolak dan alasan.
  - Tidak ada error console. Build lolos.
- Data uji dibersihkan: kelas, pengajuan PGJ-2026-0050/0051, transaksi, dan admin GH tambahan; saldo kembali seperti semula.
- Rujukan: [[2026-11-17-wallet-analytics-unduhan-tanda-tangan]].

### 2026-11-17 — modul Wallet, Learning Analytics, Download Management, Tanda Tangan

**Tujuan:** menambah empat modul pendukung. Wallet dipakai saat membuat kelas, dan tanda tangan dipakai di template sertifikat.

**Dikerjakan:**
- Data dan API:
  - `seedExtra.js`: `buildLmsWallets` (4 wadah wallet), `buildSignatures` (5 penandatangan, Dewi berstatus diundang), konstanta jenis wallet, peran admin, tipe transaksi, status tanda tangan.
  - `src/data/opsApi.js` (baru): API wallet, tanda tangan + PIN, analytics, dan laporan unduhan; `classParticipants` (peserta nyata + contoh).
  - `api.js`: ekspor ulang, `precheckWallets` + `chargeClassWallet` saat terbit, field `walletId`.
  - `rules.js`: `walletId` wajib untuk Corporate/Group Wallet.
  - `seed.js`: migrasi `lmsWallets`, `signatures`, dan saldo Individual Wallet pegawai direktori.
- Halaman:
  - `modules/wallet/WalletPage.jsx`
  - `modules/signature/SignaturePages.jsx` + `SignatureInput.jsx` (unggah/gambar, PIN)
  - `modules/analytics/AnalyticsPage.jsx`
  - `modules/downloads/DownloadPage.jsx`
  - `components/download.js` (CSV/Excel)
- Integrasi:
  - Isian Wallet pembayar di `ClassEditor.jsx`, tabel atribut (`attributeColumns.jsx`), dan `SubmissionSummary.jsx`.
  - `TemplateEditorPage.jsx` memakai data tanda tangan + dialog PIN.
  - Banner undangan di `LearnerHome.jsx`.
  - Menu dan rute baru untuk Admin Corpu (Wallet, Tanda Tangan, Learning Analytics, Unduhan), Vendor (Learning Analytics, Unduhan), dan peserta (`/belajar/tanda-tangan`).
- Dicek di browser:
  - Wallet: ringkasan; validasi buat wallet (4 pesan); buat wallet; top up (saldo dan riwayat).
  - Tanda tangan: daftar; tambah dengan gambar kanvas + PIN; pemilik (Dewi) mengisi lewat undangan (PIN tidak sama ditolak); template memakai tanda tangan Dewi (PIN salah ditolak, PIN benar mengisi form + gambar).
  - Analytics: ringkasan, grafik, dan detail kelas (21 peserta contoh).
  - Unduhan: Excel 1.182 baris dan riwayat; 8 laporan tersusun; laporan wallet ditolak untuk Vendor; analytics Vendor hanya 6 kursus miliknya.
  - Penerbitan kelas Group Wallet: saldo kurang ditolak tanpa perubahan data; saldo cukup memotong Rp 3.000.000 dan mencatat transaksi.
  - Wallet pembayar di form kelas Vendor.
  - Tidak ada error console. Build lolos.
- Data uji dibersihkan: kelas/pengajuan uji, transaksi, wallet uji, tanda tangan uji, isian Dewi dikembalikan ke status diundang, dan riwayat unduhan.
- Perbaikan saat uji: lebar isian Catatan top up.

**Keputusan:** lihat [[2026-11-17-wallet-analytics-unduhan-tanda-tangan]].

**Belum selesai / catatan:**
- Draft PGJ-2026-0046 (Kelas pagi) kini berisi Group Wallet + wallet pembayar Regional 2 dari uji UI.
- Persetujuan approver GH/DH atas pemotongan saldo belum dibuat.
- Tampilan layar sempit keempat halaman baru belum dicek.

### 2026-11-16 — editor sertifikat: cek sisi Vendor dan layar sempit

- Sisi Vendor:
  - daftar template menampilkan template Corpu aktif dan template milik Vendor;
  - editor tpl6 (milik Vendor) terbuka normal, dan tambah komponen (Social Media Links) berjalan;
  - template Corpu (tpl1) ditolak dengan pesan "tidak bisa Anda ubah";
  - tanda tangan script "Andi Pratama, S.T." muat utuh setelah ukuran huruf menyesuaikan panjang nama.
- Tata letak `CertificateEditor.jsx` diperbaiki untuk layar sempit:
  - ≤ 1180 px: palet (200 px) + kanvas berdampingan, dan panel Properti/Layer/Halaman selebar penuh di bawah (tinggi 540 px). Sebelumnya semua bertumpuk dan panel properti hanya 219 px.
  - ≤ 760 px: semua bertumpuk; palet 300 px, area kanvas 250 px, preset background 5 kolom.
  - Grid preset di tab Halaman 5 kolom mulai 1180 px.
- Dicek di 1000 px dan 375 px: tidak ada luberan horizontal dan tidak ada error console. Build lolos.

### 2026-11-16 — editor template sertifikat berbasis komponen (mengikuti prototype acuan)

**Tujuan:** desain template sertifikat seperti proyek acuan, dengan komponen siap pakai dan data dinamis dari database.

**Dikerjakan:**
- `src/data/certDesign.js` (baru): model desain v2, preset background SVG, `PALETTE`, `VARIABLES`, `fillVars` (format tanggal + masa aktif), `createDefaultDesign` (sertifikat PMLI per kategori), `convertLegacyDesign`, sinkron penandatangan.
- `certRender.jsx` ditulis ulang: renderer Konva untuk semua jenis elemen (teks berlatar/padding, penandatangan, logo/gambar contain/cover, tanda tangan script, QR, kotak/lingkaran, garis, sosial media), background preset/unggahan, `certVars`/`sampleVars` menghasilkan konteks `{ data, issueIso, expiryIso, validity }`.
- `CertificateEditor.jsx` ditulis ulang:
  - toolbar: undo/redo, zoom ± dan sesuaikan layar, grid, snap + garis bantu, margin aman, pratinjau data peserta, Background, Unduh PNG 2×, petunjuk pintasan, reset;
  - palet kiri: background unggah/preset dan komponen, yang sudah dipakai ditandai ✓;
  - kanvas: seret, ubah ukuran, putar, pilih banyak (Shift+klik / seret area), klik 2× untuk edit teks atau unggah gambar, Ctrl+D/Del/panah, letakkan gambar dengan seret file;
  - panel kanan Properti (posisi/ukuran, isi teks + chip data dinamis, tanggal & masa aktif, latar teks, tipografi, warna, sosial media, ratakan banyak elemen), Layer, Halaman.
- `TemplateEditorPage.jsx`: sinkron dua arah form Penandatangan ↔ kanvas, notifikasi, tombol "Edit di form Penandatangan". Diperbaiki juga pesan "Periksa isian yang ditandai merah" yang muncul padahal tidak ada error.
- `certApi.js`: catatan sertifikat LMS menambah `penyelenggara`, `tempat`, `pendukung`, `nilai`. `seed.js` `upgradeDb` mengonversi desain template dan versi ke v2. `seedExtra.js`: template contoh = desain lama yang dikonversi, dan `defaultDesign` = desain PMLI.
- Dicek di browser (Admin Corpu, 1600 px):
  - template baru tampil sebagai desain PMLI;
  - pilih elemen, edit teks langsung, Undo, pratinjau data;
  - form → kanvas dan kanvas → form penandatangan;
  - tambah komponen, komponen tunggal tidak digandakan, seret elemen;
  - template lama tpl1 hasil konversi tampil sama dan semua versi sudah v2;
  - detail sertifikat LMS dan ISMA tergambar;
  - simpan template baru tersimpan v2, lalu dihapus lagi;
  - tidak ada error console. Build lolos.

**Keputusan:** lihat [[2026-11-16-editor-template-sertifikat-komponen]].

**Belum selesai / catatan:**
- Sisi Vendor dan layar sempit sudah dicek (lihat entri di atas).

### 2026-11-16 — tab bar Sertifikat dan Hasil Assessment selebar konten

- Batas `maxWidth` di sekitar `SegmentTabs` dihapus: `CertificatesPage.jsx` (640 px) dan `AssessmentResult.jsx` (520 px). Sekarang semua halaman memakai tab bar selebar konten.
- Dicek di Sertifikat (Admin, 1440 px): tab bar 1300 px, sejajar kartu statistik. Hasil Assessment tidak dibuka di browser karena perubahannya sama. Build lolos.

### 2026-11-16 — latar tab bar putih

- `SegmentTabs` (`src/components/ui.jsx`):
  - latar diganti dari abu-abu `#EDF0F4` ke putih dengan garis tepi `ui.border` (#E4E8EE), supaya kontras dengan latar halaman abu-abu;
  - tepi pudar ikut putih, dan tombol panah diberi garis tepi;
  - hover tab tidak aktif memakai abu muda (`gray[0]`), karena putih tidak lagi terlihat.
- Dicek di Materi Kelas (Admin) pada 1440 px dan 375 px. Berlaku di semua halaman yang memakai `SegmentTabs`. Build lolos.

### 2026-11-16 — tab bar digeser horizontal (menggantikan turun baris)

- Atas permintaan pemilik proyek, `SegmentTabs` (`src/components/ui.jsx`) tidak lagi turun ke baris berikutnya saat layar sempit. Baris tab sekarang bisa digeser ke kiri/kanan. Ini menggantikan pendekatan flex-wrap di entri "tab bar (SegmentTabs) responsif".
- Perilaku:
  - Layar lebar: tab dibagi rata (`flex: 1 0 0`, `minWidth: max-content`).
  - Bila tidak muat: tab tetap satu baris dan bisa digeser (scrollbar disembunyikan).
  - Tepi memudar dan tombol panah bulat ("Geser tab ke kiri/kanan") muncul hanya di sisi yang masih punya tab tersembunyi.
  - Tab aktif otomatis digeser ke area terlihat, hanya di dalam baris tab (halaman tidak ikut tergulir).
  - Animasi gulir memakai CSS `scroll-behavior: smooth`. Penanda tepi diperbarui lewat `onScroll`, `ResizeObserver`, dan pengukuran ulang setelah geser.
- Dicek di Materi Kelas (Admin):
  - 375 px: tinggi 48 px, satu baris. Panah kanan menggeser 213 px dan memunculkan panah kiri. Memilih "Materi siap" menggeser tab itu ke area terlihat dan menyembunyikan panah kanan. Memilih tab pertama kembali ke awal. Halaman tidak meluber.
  - 900 px: satu baris, panah kanan tampil.
  - 1440 px: 4 tab rata 318 px, tanpa panah.
  - Build lolos.
  - Catatan uji: animasi gulir tidak berjalan di tab browser latar yang dipakai untuk uji, jadi logikanya diuji dengan animasi dimatikan sementara di tab itu.

### 2026-11-16 — tata letak admin responsif (ponsel dan layar sedang)

- `src/layouts/AdminLayout.jsx` (dipakai Admin Corpu, Vendor, Subcon):
  - ≤ 768 px: sidebar disembunyikan dan diganti tombol menu (☰) di bilah atas. Tombol itu membuka sidebar lengkap sebagai `Drawer` dari kiri (lebar 300 px, tinggi layar, menu bisa digulir). Laci tertutup sendiri saat halaman berpindah.
  - Bilah atas lebih pendek (64 px), salam dan jabatan diperkecil, dan tombol Panduan/Bantuan disembunyikan.
  - ≤ 1100 px: kotak pencarian jadi ikon (tetap membuka Spotlight), dan pemilih peran jadi ikon (`RoleSwitcher` prop `compact`).
  - Jarak tepi halaman 10 px di ponsel.
- Dicek:
  - 375 px: tidak ada luberan horizontal. Laci berisi semua menu dan bisa digulir. Memilih Semua Kursus membuka `/crpu/kursus` dan laci menutup.
  - 900 px: sidebar ciut tetap tampil, bilah atas ringkas, tidak meluber.
  - 1440 px: tampilan seperti semula.
  - Build lolos.
- Catatan: tabel lebar di dalam halaman (mis. Semua Kursus) tetap digulir di dalam kartunya. Tata letak peserta (`LearnerLayout.jsx`) tidak diubah.

### 2026-11-16 — tab bar (SegmentTabs) responsif

- `src/components/ui.jsx` (`SegmentTabs`, dipakai di 12 halaman): dulu memakai grid dengan kolom rata dan tinggi tetap 44 px, sehingga di layar sempit label terbungkus dua baris dan keluar dari latar tombol.
- Sekarang memakai flex-wrap:
  - lebar rata bila muat (`flex: 1 1 0`), tidak pernah lebih sempit dari labelnya (`minWidth: max-content`);
  - label satu baris, dan tab yang tidak muat turun ke baris berikutnya di dalam latar yang sama;
  - di ≤ 576 px tab sedikit lebih kecil;
  - ditambah `role="tablist"`/`tab` dan `aria-selected`.
- Dicek di Materi Kelas (Admin):
  - 1440 px: 4 tab satu baris, lebar sama 318 px;
  - 900 px: 3 + 1 tab, semua di dalam latar;
  - 375 px: tab bertumpuk, tidak ada teks keluar dan halaman tidak meluber.
  - Build lolos.
- Catatan: tata letak admin di lebar ponsel (bilah atas meluber, sidebar tetap tampil) belum responsif. Ini di luar perbaikan ini.

### 2026-11-16 — sidebar ciut: menu bertingkat tetap bisa dibuka dan dipilih

- `src/layouts/AdminLayout.jsx` (`NavItem`): saat sidebar diciutkan, menu yang punya turunan (mis. Kursus dan Kelas) dulu langsung membuka turunan pertama, jadi turunan lain tidak bisa dipilih.
- Sekarang turunannya tampil sebagai menu melayang di kanan ikon (Mantine `Menu`, terbuka saat disentuh kursor atau diklik, lewat portal). Isinya judul menu induk dan semua turunan, dengan turunan aktif ditandai.
- Ikon induk ikut tampak aktif bila salah satu turunannya sedang dibuka.
- Menu tanpa turunan tetap memakai tooltip label.
- Dicek sebagai Admin Corpu: hover ikon Kursus dan Kelas menampilkan Semua Kursus, Buat Kursus, dan Materi Kelas. Memilih Buat Kursus membuka `/crpu/buat`, dan ikon induk aktif. Build lolos.
- Tampilan sidebar terbuka tidak diubah dan tidak diuji ulang.

### 2026-11-16 — perbaikan tooltip menu sidebar saat diciutkan

- `src/layouts/AdminLayout.jsx` (`NavItem`): label menu saat sidebar diciutkan terpotong oleh `ScrollArea` sidebar, sehingga yang terlihat hanya potongan gelap di tepi kiri. Diperbaiki dengan menambah `withinPortal`, `offset={12}`, dan `zIndex={400}` pada Tooltip.
- Dicek sebagai Admin Corpu: hover ikon Trainer menampilkan label "Trainer" utuh di kanan ikon. Build lolos.

### 2026-11-16 — Target Wajib Kelas wajib saat Corporate/Group Wallet (tampil langsung)

- Aturannya sudah ada di `missingClassAttributes`, tetapi pesannya baru muncul setelah tombol kirim ditekan. Sekarang `TargetField` (di `ClassAttributeInputs.jsx`) menerima `required`, diisi `vendorPriceEditable(cls)`.
- Saat Corporate/Group Wallet dipilih dan target masih kosong:
  - label bertanda *, keterangan "Wajib diisi karena metode pembayaran Corporate/Group Wallet.";
  - tombol berubah menjadi "Atur target (wajib)" berwarna merah, dan pesan merah tampil langsung;
  - di tabel atribut, tombolnya juga merah dan tooltip kolom diperbarui.
- Dicek di PGJ-2026-0046 (Kelas sore): pilih Group Wallet → tanda wajib dan pesan muncul tanpa kirim. Metode pembayaran dikembalikan kosong setelah uji. Build lolos.
- Koreksi catatan sebelumnya: data uji Harga Vendor (Corporate Wallet, Rp 2.500.000) di Kelas pagi tidak tersimpan karena tab uji ditutup sebelum simpan otomatis (jeda 700 ms) berjalan. Draft itu kini tanpa metode pembayaran.

### 2026-11-16 — Harga Vendor aktif saat Corporate/Group Wallet (Import/Manual)

- `VendorPriceField.jsx` (baru): dialog Harga Vendor seperti LMS lama.
  - Import: template CSV, unggah RAB, total pembulatan (otomatis dari kolom "Total Harga RAB" untuk CSV), lumpsum.
  - Manual: cari item dari katalog atau tambah baris, pajak, Management Fee akademik, total per kategori, Reset form.
- `classOptions.js`: `VENDOR_PRICE_CATEGORIES/UNITS/ITEMS`, `vendorItemTotal`, `vendorPriceTotals`, `vendorPriceEditable`.
- `rules.js`: Harga Vendor hanya dihitung otomatis (Subcon + margin) bila bukan Corporate/Group Wallet. Field baru: `vendorPriceMode`, `vendorPriceItems`, `vendorMgmtFee`, `vendorLumpsum`, `vendorPriceFile`.
- Dipakai di `ClassEditor.jsx` dan kolom tabel `attributeColumns.jsx`. `api.js` menyimpan field baru saat terbit.
- Dicek di PGJ-2026-0046 (Kelas pagi):
  - Belum ada metode pembayaran: Harga Vendor tidak aktif.
  - Corporate Wallet: tombol aktif.
  - Manual dengan 2 item + fee 10% = Rp 1.770.000, tersimpan.
  - Import kosong menampilkan "File tidak boleh kosong" dan "Total harga tidak boleh kosong". CSV RAB terisi otomatis Rp 2.500.000 (lumpsum).
  - Individual Wallet menghitung ulang dari Subcon + margin (diuji lewat modul).
  - Pencarian item dikosongkan setelah item dipilih (perbaikan saat uji). Build lolos.
- Rujukan: [[2026-11-16-atribut-kelas-lms-lama]].

### 2026-11-16 — Level evaluasi 2 dan 3: pre-test/post-test bisa dipilih

- `rules.js`: `evalLocksTests` (hanya Level 1 dan 4 yang mengunci) dan `evalLevelPatch` (Level 2/3 mulai dengan Ya). `applyClassRules` hanya memaksa nilai untuk Level 1 (Tidak) dan 4 (Ya).
- `ClassEditor.jsx` dan `attributeColumns.jsx`: switch pre-test/post-test aktif untuk Level 2/3, dan tooltip diperbarui.
- Dicek lewat modul: Level 2/3 bawaan Ya dan bisa dimatikan, tetap mati setelah isian lain diubah; Level 1 terkunci Tidak; Level 4 terkunci Ya. Build lolos. Klik di UI belum dicek karena pane sedang dipakai pemilik proyek.
- Rujukan: [[2026-11-16-atribut-kelas-lms-lama]].

### 2026-11-16 — seluruh atribut kelas LMS lama beserta validasi dan kondisinya

**Tujuan:** menambahkan semua kolom Atribut Kelas LMS lama ke prototype, lengkap dengan validasi dan kondisinya.

**Dikerjakan:**
- `src/data/classOptions.js` (baru): pilihan kategori, tipe, tingkat kesulitan, metode pembayaran, level/tahapan/periode evaluasi, kompetensi, rumpun/fungsi jabatan, grup/jabatan target beserta jumlah pegawai, batas berkas, `targetCount`, `isTargeted`.
- `rules.js`: metode Hybrid, field baru di `emptyClass`, `applyClassRules` (kuncian otomatis), `missingClassAttributes` (validasi pengajuan, termasuk aturan BAST kelas terakhir per batch), dipakai di `missingForSubmission`.
- `ClassEditor.jsx` ditulis ulang per bagian: Identitas, Metode dan jadwal (waktu mulai/selesai), Peserta/akses/pembayaran, Harga (Subcon/Vendor/Katalog), Subcon/trainer/contact person, Evaluasi/sertifikat/tes, Kompetensi dan jabatan, Administrasi (BAST, catatan, dokumen). Tooltip mengikuti teks LMS lama.
- `ClassAttributeInputs.jsx` (baru): unggah gambar, dokumen pendukung (IndexedDB), dialog Target Wajib Kelas, dialog Harga Subcon (margin/lumpsum), pilihan Subcon (sinkron dengan langkah Materi), contact person internal/eksternal.
- `attributeColumns.jsx` (baru): tabel atribut memuat semua kolom LMS lama. Kartu dan status kelengkapan memakai validasi penuh (`classMissing`).
- Import CSV mendapat kolom kategori, tipe, tingkat, waktu, peserta min/maks, akses publik, dan metode pembayaran.
- `api.js`: atribut baru ikut disimpan saat terbit (`ATTR_FIELDS`). Katalog peserta (`getCourses({ learner: true })`, `getHomeCatalog`, `getCourse`) menyembunyikan kelas tertutup kecuali bagi pegawai target. Kelas target masuk ke Penugasan. `enroll` membebaskan biaya kelas target ber-wallet perusahaan.
- `CourseDetail.jsx` (peserta): "Ditanggung perusahaan" dan label "Kelas wajib untuk Anda".
- `SubmissionSummary.jsx` menampilkan atribut baru. Migrasi `normalizeClass`: `competency` → `competencies`, `evaluationL3Months` → Level 3 + periode.
- Dicek:
  - Semua isian tampil di laci kelas.
  - Target 52 orang mengunci akses publik, persetujuan, dan harga katalog.
  - Pesan validasi tampil di langkah Periksa.
  - Aturan Hybrid, Level 1/2/3, Wallet, BAST, email/telepon, dan margin Vendor (Rp 500.000 + 10% = Rp 550.000) diuji lewat modul.
  - Sisi peserta: kelas tertutup tersembunyi dari non-target, tampil dan masuk Penugasan bagi target, dan tampil "Ditanggung perusahaan".
  - Kelas uji k89 dikembalikan seperti semula. Build lolos.

**Keputusan:** lihat [[2026-11-16-atribut-kelas-lms-lama]].

**Belum selesai / catatan untuk sesi berikutnya:**
- Draft PGJ-2026-0046 (Kelas pagi) masih berisi target uji 1 grup (52 orang).
- Pendaftaran gratis kelas target belum diklik sampai selesai di UI; yang dicek baru tampilan dan aturan `enroll`.
- Jumlah pegawai per grup/jabatan adalah data contoh; sumber data sebenarnya belum diputuskan.

### 2026-11-16 — Atribut kelas: pilihan tampilan Kartu atau Tabel

- `AttributePart` di `ClassSteps.jsx` punya pilihan tampilan **Kartu | Tabel** (bawaan Kartu; pilihan diingat di localStorage `lms-proto-class-view`).
- Kartu (`ClassCard`) bergaya daftar pertanyaan assessment: nomor bulat, nama kelas, label Batch · Tipe, metode, tanggal, kuota, harga, sertifikat, trainer, isian yang belum lengkap, dan tombol "Isi/Ubah atribut kelas" yang membuka form kelas (laci `ClassEditor`).
- Tabel tetap tersedia untuk mengisi banyak kelas sekaligus.
- Alasan: pemilik proyek lebih suka form input biasa daripada tabel; tabel dipertahankan sebagai pilihan.
- Dicek di PGJ-2026-0046: kartu tampil, tombol membuka form kelas yang benar, dan perpindahan Tabel/Kartu tersimpan.

### 2026-11-16 — form kelas mengikuti LMS lama: Batch → Detail → Atribut

**Tujuan:** menyamakan form kelas di pengajuan dengan alur LMS lama (Batch Kursus, Informasi Detail Kelas, Atribut Kelas), sesuai permintaan pemilik proyek.

**Dikerjakan:**
- Langkah 2 "Kelas dan jadwal" dipecah menjadi 3 bagian dengan penanda progres (`?bagian=batch|detail|atribut`). Komponen ada di `src/modules/vendor/components/ClassSteps.jsx` (`BatchPart`, `DetailPart`, `AttributePart`, `ClassPartBar`). Tombol Lanjut/Kembali melewati tiap bagian.
- **Batch dan kelas:** kartu per batch dengan Duplikat, Tambah batch, dan Hapus. Baris kelas bisa digeser (drag native, tanpa library). Ada Tambah kelas dan hapus kelas. Nomor batch dirapikan otomatis setelah hapus, duplikat, atau geser.
- **Detail kelas:** daftar kelas di kiri (Terisi/Belum diisi), isian Keterangan Spesifik dan Tujuan Spesifik, "Salin ke kelas lain" (modal centang), dan "Kelas berikutnya".
- **Atribut kelas:** tabel satu baris per kelas dengan kolom No/Nama/Batch/Tipe yang menempel di kiri. Bisa diisi langsung: metode, lokasi, tanggal, kuota, harga, sertifikat, pre-test/post-test, batas lulus, persetujuan admin, BAST. Tombol Ubah membuka laci `ClassEditor` untuk trainer, template sertifikat, dan isian lanjutan. Ada Unduh template dan Import CSV (`classImport.js`, pemisah ";", dicocokkan lewat kolom No; nilai yang tidak dikenali dilaporkan).
- Field baru kelas `specificInfo` dan `specificGoal` (`emptyClass`, `toClass`, `CLASS_FIELDS`), ditampilkan juga di `SubmissionSummary` dan `ClassEditor`.
- "Lengkapi" di langkah 4 mengarah ke Detail kelas (untuk isian spesifik) atau ke tabel Atribut dengan laci kelas terbuka dan isian terfokus.
- Dihapus: `ClassList` lama di `SubmissionEditor.jsx`.
- Dicek di PGJ-2026-0046 (Vendor): tambah/duplikat/hapus batch, penamaan otomatis, salin detail, import 2 baris (1 nilai salah dilaporkan), isi metode di tabel, laci Ubah, dan lompatan "Lengkapi". Build lolos.

**Keputusan:**
- Aturan nama otomatis diganti atas permintaan pemilik proyek. Satu kelas dalam batch bernama "Kelas"; lebih dari satu bernama "Tier 1", "Tier 2" (mulai lagi di tiap batch). Ini menggantikan aturan "Tier / Kelas 1, 2" di entri di bawah.
- Keterangan dan Tujuan Spesifik wajib di pengajuan (`missingClassDetail`), tetapi tidak wajib saat Admin mengubah kelas terbit (`requireDetail={false}`), supaya kelas lama yang belum punya isian ini tetap bisa diubah.
- Tabel atribut hanya memuat kolom yang dipakai prototype. Kolom lama seperti harga Subcon/Vendor/Katalog, rumpun/fungsi jabatan, tingkat kesulitan, dan dokumen pendukung tidak dimasukkan (pilihan "3 sub-langkah + tabel").

**Belum selesai / catatan untuk sesi berikutnya:**
- Layar "kelas baru di kursus terbit" (satu layar) tetap memakai `ClassEditor`, yang kini juga berisi isian spesifik. Sudah dicek sebagai Admin Corpu (Tambah kelas di c6 → PGJ-2026-0047): tampil "Batch 2 · Kelas", isian spesifik wajib.
- Import memakai CSV, bukan .xlsx asli, karena tidak ada library Excel.

### 2026-11-16 — banyak batch dan kelas per batch di pengajuan

- `SubmissionEditor.jsx` (langkah Kelas dan jadwal): tombol **Tambah batch** (batch berikutnya + satu kelas), tombol **Kelas di batch ini** di tiap kelompok, judul kelompok menampilkan jumlah kelas, keterangan arti batch.
- `ClassEditor.jsx`: isian Batch jadi pilihan batch yang ada + "Batch N (baru)", bukan angka bebas.
- Dicek di PGJ-2026-0044 (Vendor): Tambah batch → Batch 2 · 1 kelas; Kelas di batch ini → Batch 1 · 2 kelas.
- Nama bawaan kelas (bila nama belum diisi) dihitung per batch (`defaultClassName`/`classDisplayName` di `rules.js`): satu kelas dalam batch = "Tier"; lebih dari satu = "Kelas 1", "Kelas 2" (mulai lagi dari 1 di tiap batch). Dipakai di daftar kelas, form kelas, langkah Materi, ringkasan, review Corpu, dan panel kelengkapan. Dicek: batch baru tampil "Tier", jadi "Kelas 1/Kelas 2" setelah ditambah kelas.
- Nama kelas kini opsional: kosong = nama otomatis; saat terbit disimpan sebagai "Batch N · Tier" / "Batch N · Kelas 1" (`toClass` di `api.js`). Kelas baru di kursus terbit tidak lagi dinamai "Batch N"; placeholder form diganti "Otomatis: …". Draft lama bernama persis "Batch N" dikosongkan lewat migrasi. Mengubah kelas terbit dengan nama kosong tetap memakai nama lama.

### 2026-11-16 — pop-up survey dan halaman isi survey peserta

**Dikerjakan:**
- Pop-up "Survey" di beranda peserta (`AssessmentInvitation` di `src/modules/assessment/RespondentPages.jsx`): kiri banner (atau ilustrasi "Isi survey") + tiga manfaat, kanan judul + deskripsi rich text + batas waktu; tombol Tutup / Isi survey sekarang; penomoran "1 dari N survey" bila lebih dari satu. Muncul sekali per sesi (sessionStorage) untuk survey aktif yang belum diisi.
- Halaman isi survey sesuai acuan: breadcrumb Beranda › Asesmen saya › Isi survey, judul + deskripsi, kartu bernomor, gambar pertanyaan berbingkai, pilihan bergambar (grid), pilihan "Lainnya" dengan isian bebas (mengetik otomatis memilih), isian teks dengan batas karakter dan penghitung.
- Builder: gambar per pilihan jawaban, sakelar "Lainnya", batas karakter (bawaan 500) untuk isian.
- Data/aturan (`assessmentApi.js`): `OTHER` + `otherKey`, `isAnswered` memeriksa teks "Lainnya", `tooLong` menolak jawaban melebihi batas; analitik menampilkan baris "Lainnya" dan daftar teksnya; ekspor menulis "Lainnya: …".
- Dicek: pop-up (3 survey, banner dan tanpa banner, tutup tersimpan per sesi), isi survey KPI (pilihan bergambar, Lainnya, 47/500, validasi Lainnya kosong, kirim), hasil admin menampilkan "Lainnya".

### 2026-11-16 — chapter video: unggah berkas, bukan tautan

**Dikerjakan:**
- Chapter tipe Video kini mengunggah berkas (`src/modules/content/VideoUpload.jsx`): seret atau pilih berkas MP4/WEBM/MOV maks. 500 MB, progres unggah, durasi terbaca otomatis (mengisi Learning Hours bila kosong), pratinjau pemutar, Ganti/Hapus. Berlaku di semua penyusun materi (Subcon, Vendor, Admin) karena memakai `ChapterForm`.
- Berkas disimpan di IndexedDB browser (`src/data/videoStore.js`); data chapter hanya menyimpan metadata `video: { id, name, size, type, duration }`. Alasan: localStorage terlalu kecil untuk video.
- Ruang belajar peserta memutar video dengan pemutar asli (`VideoPlayer`); video contoh lama tampil sebagai pratinjau.
- `CHAPTER_TYPES.video` kini wajib "Berkas video"; ringkasan pengajuan menampilkan nama dan durasi video; riwayat ubah Vendor mengenali isian video.
- Migrasi: tautan video contoh di data lama menjadi video contoh (`sample: true`) tanpa menghapus data.
- Dicek: unggah video uji (webm 3 detik) di kelas k7 → tersimpan, pratinjau jalan, peserta Dewi melihat dan bisa memutar video di ruang belajar; validasi chapter video tanpa berkas.

**Catatan:** berkas video hanya ada di browser tempat diunggah (prototype tanpa server). Di produk nyata perlu layanan unggah/streaming.

### 2026-11-16 — halaman Usulan Kursus peserta

**Tujuan:** peserta bisa melihat daftar usulan kursus dan status keputusannya (pengganti halaman "Request Kursus" LMS lama).

**Dikerjakan:**
- Halaman baru `src/modules/learner/pages/CourseRequestsPage.jsx` (`/belajar/usulan`, menu "Usulan"): ringkasan usulan saya (menunggu/masuk rencana/ditolak), tab Sedang dibuka · Usulan saya · Masuk rencana · Ditolak, cari, urutkan (terbaru/dukungan), chip kategori, filter pengusul (Admin/Pegawai) dan dukungan saya, kartu dengan pengusul + NIPP + unit, label Admin/Pegawai, total pendukung, tombol Dukung/batalkan, catatan Corpu, dan progres Diajukan → Ditinjau Corpu → Keputusan di tab Usulan saya.
- Panel form (`CourseRequestDrawer.jsx`) kini hanya form + usulan mirip yang bisa langsung didukung; setelah kirim, peserta diarahkan ke tab Usulan saya. Beranda: tombol "Lihat semua usulan".
- Data: `requesterRole`, `requesterNipp`; contoh usulan dari admin (rq5, rq6) ditambahkan tanpa menghapus data lama.
- Header peserta: menu jadi 7, baris kedua mulai ≤1180px (dicek 1280, 1200, 915: tanpa geser horizontal).

**Keputusan:**
- Lebih dari LMS lama: status keputusan dan catatan Corpu terlihat langsung di kartu, plus progres per usulan; "Ikuti Pengajuan" diganti "Dukung usulan".

### 2026-11-16 — penyempurnaan Sertifikat dan Assessment (masukan pemilik proyek)

**Tujuan:** menyesuaikan Sertifikat dan builder/analitik Assessment dengan tangkapan layar acuan.

**Dikerjakan:**
- Sertifikat › Semua Sertifikat: filter periode jadi rentang tanggal (`DateRangePicker`), tombol **Unduh** PNG per baris (`DownloadCertButton` di `CertDialogs.jsx`).
- Template: isian orientasi, ukuran kertas, dan margin dihapus dari halaman template (A4 landscape tetap).
- Assessment builder 5 langkah (`AssessmentBuilder.jsx`): (1) judul, kategori, inisiator otomatis, pilih modul (LMS/KMS/TMS/Performance/EM), unggah banner (dikompres, `components/imageTools.js`), deskripsi dengan editor teks (`components/RichTextEditor.jsx`, tanpa library, HTML disaring); (2) kartu pertanyaan buka-tutup, jenis soal, gambar pendukung, wajib, pilihan grafik (Pie/Bar/Likert/Table), opsi + poin; (3) target role, entitas, organization, user; (4) jadwal, pengingat, wajib, anonim, satu kali isi; (5) pratinjau seperti responden + ringkasan, lalu publish.
- Analitik per assessment (`AssessmentAnalytics.jsx`): total responden, tingkat respon, skor/indeks + predikat, durasi + NPS, grafik donut distribusi, grafik aspek, sebaran entitas, kesimpulan otomatis; tombol download Excel (.xls), PDF (cetak), CSV (`assessmentExport.js`). Dibuka dari tombol "Analitik" di kartu; "Unduh data" di kartu dan halaman hasil.
- Halaman hasil: grafik per pertanyaan mengikuti pilihan builder (`QuestionChart`: donut, batang, Likert, tabel).
- Data: `upgradeAssessment` melengkapi assessment lama (modul, banner, grafik, target organisasi/user); penargetan responden berdasarkan role + entitas + organisasi, atau user langsung.
- Dicek di browser: rentang 1–15 Nov (8 sertifikat), unduh PNG, builder lengkap (banner, teks tebal, 2 pertanyaan, Table terkunci untuk isian, target Regional 2 + user Andi, draft tersimpan walau sesi terputus, publish), Dewi menerima survei baru, modal analitik as1 (footer terlihat), unduh Excel/CSV/PDF, grafik Likert.

**Keputusan:**
- Editor teks dan grafik dibuat tanpa library baru. Pilihan "Modul" diasumsikan modul Portaverse (LMS, KMS, TMS, Performance, EM); perlu konfirmasi.

**Belum selesai / catatan:**
- Role responden baru Pegawai/Vendor/Subcon (acuan menampilkan role sistem seperti Admin_LMS; halaman isi untuk admin belum ada).
- Data uji: survei "Survey Pengalaman Pengisian KPI Terbaru" (terbit), grafik Likert pada as1 pertanyaan 4.

### 2026-11-16 — modul Sertifikat, Trainer, Assessment (semua POV)

**Tujuan:** manajemen sertifikat, trainer, dan assessment seperti prototype Vercel; sertifikat dan trainer bisa dipilih saat membuat kelas.

**Dikerjakan:**
- Data: `src/data/seedExtra.js` (template, kanal sertifikat, keahlian trainer, assessment + jawaban), `src/data/certApi.js`, `src/data/assessmentApi.js` (diekspor ulang dari `api.js`), aturan template/masa berlaku di `src/data/rules.js`. `upgradeDb` melengkapi localStorage lama (`trainerId` → `trainerIds`, `certTemplates`, keahlian trainer) tanpa menghapus data.
- Sertifikat (`src/modules/certificate/`): Semua Sertifikat (statistik, filter status/kanal/entitas/periode, sinkronisasi multi-kanal, buat sertifikat manual, rekap kadaluarsa Desember + CSV, verifikasi unggahan pegawai), Template (kartu pratinjau, salin, aktif/nonaktif, hapus bila tidak dipakai), editor template dengan kanvas Konva (`CertificateEditor.jsx`: tambah teks/variabel/logo/QR/tanda tangan/gambar/kotak/garis, seret, ubah ukuran, putar, Shift+klik, ratakan, lapisan, latar, urungkan, unduh PNG), Sertifikat Saya (peserta dan Admin).
- Form kelas: `CertTemplatePicker.jsx` per jenis sertifikat, `TrainerPicker.jsx` (banyak trainer, kartu skill) di `ClassEditor.jsx` dan `ContentEditor.jsx`; ringkasan pengajuan menampilkan template dan trainer.
- Trainer: `TrainerProfile.jsx` (statistik, tentang, keahlian 1–10, riwayat mengajar, ulasan), `SkillEditor.jsx`, `EditTrainerModal.jsx`, tambah trainer wajib ≥3 keahlian.
- Assessment (`src/modules/assessment/`): daftar kartu dengan ringkasan hasil, builder 4 langkah (draft otomatis), hasil (analisis per pertanyaan, sebaran entitas, jawaban responden, CSV), halaman Asesmen Saya + isi (draft otomatis) untuk peserta/Vendor/Subcon, banner asesmen wajib di beranda.
- Header peserta: titik patah baris kedua naik ke 1024px karena menu jadi 6.
- `StepBar` dipindah ke `src/components/StepBar.jsx`.
- Dicek di browser per POV: sinkronisasi (+4 Admin, +2 peserta), buat sertifikat manual, kanvas (tambah, seret, ratakan, simpan), pilih template Vendor + 2 trainer di kelas c6 (tercatat di riwayat), profil trainer, builder assessment (validasi langkah, terbit), hasil as1, isi as1 sebagai peserta (draft bertahan setelah muat ulang, validasi wajib, kirim), tambah sertifikat luar LMS → verifikasi Admin, tab dan izin Vendor/Subcon.

**Keputusan:**
- Lihat [[2026-11-16-sertifikat-trainer-assessment]] (Konva disetujui, assessment berdiri sendiri, kanal lengkap, template Vendor hanya kelasnya, template dikunci saat terbit).

**Belum selesai / catatan untuk sesi berikutnya:**
- ~~Snapshot desain per sertifikat terbit belum ada~~ → dibuat di sesi yang sama sebagai versi template (`src/data/templateVersions.js`); sertifikat terbit menyimpan `templateVersionId`. Dicek: ubah judul tpl1 → sertifikat Dewi tetap "SERTIFIKAT" dengan keterangan, sertifikat baru memakai "SERTIFIKAT KEHADIRAN".
- Bundle JS 1,5 MB (Konva); pemecahan chunk belum dilakukan.
- Data uji di localStorage: template "Kehadiran K3 Dermaga 2026", assessment "Evaluasi Kelas Komunikasi Radio", 2 sertifikat manual, jawaban as1 peserta, kelas c6 dengan 2 trainer dan template Vendor.

### 2026-11-16 — beranda peserta: kategori, leaderboard, usulan kursus

**Tujuan:** beranda peserta memuat semua kategori beranda LMS lama dan Learning Leaderboard.

**Dikerjakan:**
- Beranda baru (`src/modules/learner/pages/LearnerHome.jsx`): banner promo (`HomeBanner.jsx`), kursus pilihan 4 tab + sub-kategori (`CuratedCourses.jsx`), leaderboard dengan baris peserta disematkan (`LearningLeaderboard.jsx`), ajakan usulan kursus, Learning Explore (`CourseExplorer.jsx`).
- `CourseExplorer` dipakai juga di halaman Jelajah (`Explore.jsx`): cari judul/Vendor/Subcon, filter kategori/metode/harga, urutan, muat lebih banyak.
- Usulan kursus: panel peserta (`CourseRequestDrawer.jsx`) dengan validasi, peringatan usulan mirip, dukungan; halaman Admin Corpu `src/modules/crpu/pages/CourseRequests.jsx` (`/crpu/usulan`, menu "Usulan Kursus" dengan badge).
- Data: `db.curation`, `db.courseRequests`, leaderboard 12 pekerja dengan NIPP/jabatan (`src/data/seed.js`); `upgradeDb` melengkapi data localStorage lama tanpa menghapusnya (`src/data/db.js`). API `getHomeCatalog`, `getCourseRequests`, `createCourseRequest`, `toggleSupportRequest`, `decideCourseRequest`; `createSubmission` menerima `prefill` dan `requestId`.
- `CourseCard` menerima `note` (alasan di kategori) dan `status` (sudah diikuti/selesai).
- Dicek di browser: 10 sub-kategori, leaderboard, pencarian Subcon, filter, urutan harga, validasi form usulan, dukung, tolak (wajib alasan), masuk rencana, buat kursus dari usulan (draft terisi), status terlihat di sisi peserta.

**Keputusan:**
- Label Bahasa Indonesia, data contoh untuk semua sub-kategori, usulan kursus sampai sisi Admin Corpu. Lihat [[2026-11-16-beranda-peserta-kategori-dan-usulan-kursus]].

**Belum selesai / catatan untuk sesi berikutnya:**
- Layar Corpu untuk mengatur daftar kurasi ("Atur Rekomendasi") dan banner belum ada.
- ~~Header peserta melebar di layar < ~930px~~ → diperbaiki di sesi yang sama (`src/layouts/LearnerLayout.jsx`): label menu tidak patah baris; ≤1100px jarak dirapatkan dan label "LH tahun ini" disembunyikan; ≤768px menu pindah ke baris kedua yang bisa digeser; ≤480px hanya ikon logo dan chip LH disembunyikan. Dicek di 1280, 1024, 915, 700, dan 375px: tidak ada geser horizontal.
- Data uji di localStorage: usulan "Pengoperasian Reach Stacker", draft PGJ-2026-0045 dari usulan STS crane.

### 2026-11-13 — uji klik form putaran 3 dan perbaikan

**Diuji lewat klik:** tambah/ubah Vendor dan Subcon (admin, cakupan Admin Entitas, Subcon Saya Vendor), ubah trainer, panel ubah info kursus, Buat Kursus admin 4 langkah sampai terbit dan muncul di katalog, salin materi antar-kelas di pengajuan Vendor.

**Diperbaiki:**
- Form ubah Vendor/Subcon dan ubah trainer tertutup panel detail → `zIndex={300}` (`Partners.jsx`, `TrainerDirectory.jsx`).
- Validasi langsung di isian: nama, entitas/Vendor induk, format email (`Partners.jsx`); keahlian, email, telepon (`TrainerDirectory.jsx`).
- Kursus/kelas terbit bisa disimpan dengan isian wajib kosong → panel memeriksa `missingCourseFields`/`missingClassFields`, API ikut menolak (`AdminCourseDetail.jsx`, `api.js`).
- Salin materi menimpa chapter tanpa peringatan → konfirmasi bila kelas sudah berisi materi (`MaterialWorkspace.jsx`).

- Konfirmasi salin materi sudah dicek lewat klik (nama kelas sumber tampil, Batal tidak mengubah materi).
- Layar Materi/Kelas/penyusun materi rusak di lebar 1024px (kolom editor terlalu sempit, daftar kelas menutupi kerangka) → kolom bertumpuk dan sticky dimatikan di layar sempit (`MaterialStep.jsx`, `MaterialWorkspace.jsx`, `SubmissionEditor.jsx`, `ContentEditor.jsx`).

**Belum:** ringkasan langkah 4 dan konfirmasi terbit belum menampilkan entitas pemilik.

**Tambahan (sesi yang sama):** kartu "Kepemilikan" di langkah 4 dan baris kepemilikan di dialog konfirmasi (`src/modules/vendor/pages/SubmissionEditor.jsx`). Vendor: "Diajukan ke entitas". Admin: "Entitas pemilik" + "Penyelenggara" (Corpu internal atau nama Vendor). Kelas baru: entitas pemilik diambil dari kursus induk (`entityById(baseCourse.entityId)`). Dicek di browser: PGJ-2026-0038/0044 (Vendor), PGJ-2026-0046 (kelas baru admin, dialog), PGJ-2026-0047 (kursus baru admin, penyelenggara Corpu lalu Vendor). Tombol "Ubah" di kartu kembali ke langkah 1. Draft uji PGJ-2026-0046 dan 0047 tertinggal di localStorage.

### 2026-11-13 — prototype putaran 3: Corpu Pusat/Entitas, hirarki, admin penuh

**Tujuan:** Admin Corpu bisa melakukan semua hal (bukan hanya approval) dengan data berhirarki entitas; Vendor menyusun materi langsung di pengajuan.

**Dikerjakan:**
- Data: `ENTITIES` (pohon Pelindo Group contoh), `db.vendors`, `db.subcons`, `PEOPLE`, entitas pada kursus/pengajuan/trainer/pekerja, materi di draft kelas, kunci `lms-proto-v4` (`src/data/seed.js`, `db.js`).
- Aturan: `descendantIds`, `entityTree`, `scopeFor`, `missingClassMaterial`, `draftContent` (`src/data/rules.js`); API sadar cakupan, `publishDirect`, kelola kursus/kelas/arsip, mitra, trainer (`src/data/api.js`, `hooks.js` dengan `useScope`).
- Pengajuan 4 langkah dengan langkah Materi (`src/modules/vendor/pages/SubmissionEditor.jsx`, `components/MaterialStep.jsx`, `src/modules/content/MaterialWorkspace.jsx`); review Corpu menampilkan materi dan catatan per chapter (`SubmissionSummary.jsx`, `ReviewPage.jsx`).
- Admin: `AdminCourses.jsx`, `AdminCourseDetail.jsx` (tab Informasi/Kelas/Peserta/Materi/Riwayat), `AdminNewCourse.jsx`, Materi Kelas (`ContentReviewList` mode admin), penyusun materi mode admin, `src/modules/partners/Partners.jsx` (Vendor, Subcon, Subcon Saya), Trainer admin (tambah, ubah, nonaktifkan), `src/components/EntityFilter.jsx`.
- Kerangka: lima peran di pemilih peran dan halaman awal, label peran dan entitas di bilah atas, menu admin bergrup (`navConfig.js`, `AdminLayout.jsx`, `App.jsx`).
- Ditelusuri di browser: cakupan Admin Entitas (5 kursus, 2 pengajuan) vs Pusat (semua, 3 pengajuan); catatan Corpu per chapter sampai ke Vendor; terbit pengajuan dengan materi Vendor → "Materi siap"; Buat Kursus admin (pilihan entitas terbatas cakupan); ubah kelas tercatat di riwayat. Diuji lewat API di browser: arsip/pulihkan, kelas baru admin terbit langsung dengan salinan materi, cakupan Vendor/Subcon/trainer, trainer eksternal admin terverifikasi, Vendor nonaktif ditolak. 28 halaman di 5 peran dimuat tanpa galat.

**Keputusan:**
- [[2026-11-13-crpu-akses-admin-penuh]] (permintaan, revisi hirarki, materi Vendor, flow dan keputusan saat membangun).

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum diuji lewat klik penuh: mengisi seluruh kursus baru admin sampai terbit, form tambah/ubah Vendor dan Subcon, panel ubah info kursus, salin materi antar-kelas di langkah Materi.
- Struktur entitas memakai data contoh; perlu daftar entitas sebenarnya dari tim.

### 2026-11-13 — prototype putaran 2: Subcon, review materi, trainer

**Tujuan:** menyusun alur Subcon (chapter, pre-test, post-test), review materi oleh Vendor, dan manajemen trainer.

**Dikerjakan:**
- Analisis alur lama (BPD 4, AD 6, SD 6, UC 5, kode `CreateChapterPage.jsx`, `CreateTestPage.jsx`, `lmsChapter.service.js`); flow dan layout disetujui.
- Data: peran Subcon, `SUBCONS`, `EMPLOYEES`, trainer contoh, status materi per kelas, 3 kursus contoh dengan materi belum siap (`src/data/seed.js`); kunci penyimpanan naik ke `lms-proto-v2` (`src/data/db.js`).
- Aturan materi dan trainer: `CONTENT_STATUS`, `contentSections`, `canEditContent`, penilaian hanya pilihan ganda (`src/data/rules.js`); API materi dan trainer (`src/data/api.js`, `hooks.js`).
- Penyusun materi bersama untuk Subcon dan Vendor: `src/modules/content/ContentEditor.jsx`, `QuestionsEditor.jsx`, `ContentTable.jsx`.
- Subcon: `src/modules/subcon/pages/SubconTasks.jsx`. Vendor: `src/modules/vendor/pages/ContentReviewList.jsx`. Trainer: `src/modules/trainer/` (halaman Trainer, Direktori Trainer, modal tambah, laci detail).
- Form kelas Vendor: pemilih Subcon dan trainer (`ClassEditor.jsx`); antrean verifikasi trainer di `Approvals.jsx`; ruang belajar menunggu materi, tipe Link/Kuis, soal essay/unggah (`Classroom.jsx`, `LearnerUI.jsx`, `CourseDetail.jsx`).
- Ditelusuri di browser: Subcon validasi kurang lengkap → tambah soal pilihan ganda + essay → kirim; Vendor ubah judul (tertanda "Diubah Vendor") → konfirmasi; Subcon melihat ubahan dalam mode baca; peserta daftar saat materi belum siap → "Materi sedang disiapkan" → terbuka setelah konfirmasi → post-test dengan essay lulus 100; Subcon tambah trainer internal; CRPU verifikasi trainer eksternal; CRPU terbitkan kursus baru → kelasnya masuk Tugas Saya "Belum mulai". 22 halaman dimuat tanpa galat.

**Keputusan:**
- [[2026-11-13-alur-subcon-dan-trainer]] (flow, layout, dan keputusan saat membangun).

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum diuji di browser: geser urutan chapter (drag and drop), salin materi dari kelas lain, unggah berkas dokumen, chapter tipe Kuis di sisi peserta, tolak trainer, tambah trainer eksternal lewat form.
- Asumsi menunggu konfirmasi: materi terkunci untuk Subcon setelah dikirim; essay dan unggah file tidak dinilai.

### 2026-11-12 — prototype putaran 1: pengajuan, review, dan jalur peserta

**Tujuan:** membangun prototype yang bisa diklik untuk alur pengajuan kursus/kelas (Vendor), review dan terbit (Admin CRPU), serta pengalaman peserta sampai sertifikat dan Learning Hours.

**Dikerjakan:**
- Scaffold Vite + React 18 + Mantine 5.10.5 + Redux Toolkit + React Query 4 (`package.json`, `vite.config.js`, `src/main.jsx`, `src/App.jsx`).
- Data tiruan di localStorage: `src/data/seed.js`, `db.js`, `api.js`, `hooks.js`; aturan bisnis murni di `src/data/rules.js`.
- Kerangka pengelola gaya Portaverse Performance: `src/layouts/AdminLayout.jsx` (sidebar kartu + rel ikon, bilah atas, palet ⌘K, Portaverse Apps, menu profil), `navConfig.js`.
- Vendor: beranda, Pengajuan Saya, editor 3 langkah dengan simpan otomatis, kelas baru 1 layar, detail dengan status/riwayat (`src/modules/vendor/`).
- Admin CRPU: beranda, antrean, layar tunggal "Setujui dan terbitkan" dengan catatan per bagian, katalog, persetujuan peserta dan top up (`src/modules/crpu/`).
- Peserta: beranda, jelajah, detail kursus + panel daftar/bayar, ruang belajar, Kursus Saya, Pencapaian Saya (`src/modules/learner/`, `src/layouts/LearnerLayout.jsx`).
- Pemilih peran dan "Atur ulang data contoh" (`src/components/RoleSwitcher.jsx`), halaman masuk `src/modules/Landing.jsx`.
- Ditelusuri di browser: Vendor buat-isi-kirim; CRPU terbitkan, minta revisi, terbitkan kelas baru; peserta daftar-bayar, 4 chapter, gagal lalu lulus post-test, penilaian, 2 sertifikat; kelas dengan persetujuan + top up.

**Keputusan:**
- Lingkup, sumber data, basis kode, dan persetujuan yang digabung: [[2026-11-12-lingkup-awal-dan-dasar-prototype]].
- Flow, aturan LH/sertifikat, dan layout: [[2026-11-12-flow-dan-layout-putaran-1]].

**Belum selesai / catatan untuk sesi berikutnya:**
- Belum diuji di browser: kirim pengajuan kelas baru dari Vendor sampai terbit (bagian CRPU sudah diuji dengan data contoh), hapus draft, tolak pengajuan, tampilan lebar ponsel.
- Mantine v5 `Group` memaksa anak tidak melebar; komponen yang perlu melebar di dalam `Group` memakai `flexGrow: '1 !important'`.
- Tanyakan ke tim: pre-test ikut menentukan kelulusan atau tidak; materi contoh untuk kelas dari kursus baru.

### 2026-11-12 — setup memori proyek

**Tujuan:** menyiapkan `docs/` sebagai vault Obsidian dan memori untuk Claude Code.

**Dikerjakan:**
- Menambahkan `CLAUDE.md` di root repo
- Membuat `docs/context.md` dan `docs/progress.md`

**Keputusan:**
- Vault disimpan di dalam repo (`docs/`) dan disinkronkan lewat git, supaya catatan selalu berdampingan dengan kodenya.

**Belum selesai / catatan untuk sesi berikutnya:**
- Lengkapi bagian bertanda "(lengkapi)" di `CLAUDE.md` dan `docs/context.md`