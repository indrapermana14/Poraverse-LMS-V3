---
type: log
project: rebuild-lms-v2
---

# Progress

## Status saat ini

> Bagian ini selalu ditimpa dengan kondisi terbaru. Riwayat ada di log di bawah.

- **Sedang dikerjakan:** modul Sertifikat (terbit lintas kanal, template kanvas), Trainer (profil, keahlian), dan Assessment (builder, hasil, pengisian) untuk semua POV; template sertifikat dan banyak trainer dipilih di form kelas. Sebelumnya: beranda peserta lengkap dan putaran 3.
- **Langkah berikutnya:** tinjauan pemilik proyek; putuskan pengelola data penandatangan, dan pengaturan kurasi/banner beranda ([[2026-11-16-sertifikat-trainer-assessment]], [[2026-11-16-beranda-peserta-kategori-dan-usulan-kursus]]).
- **Blocker / menunggu:** konfirmasi tim untuk status `UNDER_REVIEW` vs `READY_PUBLISH`, rantai pengadaan, dan CRPU HO vs Unit.
- **Terakhir diperbarui:** 2026-11-16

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