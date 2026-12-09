---
type: keputusan
tanggal: 2026-12-09
---

# Status Freeze untuk kursus dan kelas, dashboard di Semua Kursus

> Diperbarui 2026-12-09: kelas terbit kini bisa diubah tanpa Freeze dan cakupan
> Admin dijaga per entitas, lihat [[2026-12-09-cakupan-admin-ubah-kursus-terbit]].

## Konteks

User meminta dua hal di menu Semua Kursus (Admin Corpu): dashboard, dan aksi
untuk "freeze/non-aktif"-kan kursus atau kelas. Sebelumnya hanya ada
Arsipkan/Pulihkan di halaman detail kursus, tanpa alasan, dan kelas terbit
terkunci penuh ([[2026-11-25-kelas-terbit-terkunci]]). LMS lama hanya punya
arsip kursus (`is_archive`, `archive_at`); tidak ada status sementara.

## Pilihan yang dipertimbangkan

1. Satu status "Nonaktif" yang menggantikan arsip.
2. Freeze + Nonaktif + Arsip (tiga tingkat, seperti Master Vendor).
3. Freeze + Arsipkan. **Dipilih (jawaban user).**

Letak dashboard: halaman terpisah, tab, atau di atas tabel. **Dipilih: di atas
tabel (jawaban user).**

## Keputusan

- **Freeze (catatan user):** sementara. Hilang dari katalog dan tidak bisa
  didaftari, tetapi data kelas, jadwal, peserta, trainer, dan materinya masih
  bisa diubah. Bisa diaktifkan kembali.
- **Arsipkan (catatan user):** hilang dari katalog dan tidak bisa didaftari
  lagi. Data kelas tidak bisa diubah.
- **Peserta terdaftar (jawaban user):** tetap bisa belajar sampai selesai dan
  mendapat sertifikat, baik saat Freeze maupun Arsip. Hanya pendaftaran baru
  yang tertutup.
- Berlaku di dua tingkat: kursus (semua kelasnya ikut) dan kelas (hanya kelas
  itu). Aksi ada di tabel Semua Kursus (titik tiga per baris) dan di halaman
  detail kursus (tombol di kepala halaman, titik tiga per kelas).
- Ini mengubah [[2026-11-25-kelas-terbit-terkunci]]: kelas terbit tetap
  terkunci, **kecuali** kelas atau kursusnya sedang Freeze.
- **Arsip tetap bisa dipulihkan (dikonfirmasi user 2026-12-09).** "Tidak bisa
  didaftarkan kembali" berarti peserta tidak bisa mendaftar, bukan arsip
  permanen. Tombol Pulihkan dipertahankan.

- **Harga dan pembayaran boleh diubah saat Freeze (dikonfirmasi user
  2026-12-09).** Menggantikan tafsiran awal (terkunci). Harga katalog, harga
  Subcon/Vendor, metode pembayaran, dan wallet pembayar ikut `FROZEN_EDIT_FIELDS`.

- **Pembayaran wallet yang sudah disetujui boleh diubah saat Freeze
  (dikonfirmasi user 2026-12-09).** Saldo yang sudah dipotong dikembalikan dulu
  (`refundClassWallet` di `src/data/opsApi.js`).

- **Metode pembayaran terkunci bila kelas sudah punya peserta (dikonfirmasi
  user 2026-12-09).** Alasan: aturan kelas mengikuti metode pembayaran
  ([[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]]), jadi satu kelas
  tidak boleh berisi peserta dari dua metode. Harga dan wallet tetap bisa diubah.

- **Vendor tidak boleh mengajukan kelas baru di kursus Freeze (dikonfirmasi
  user 2026-12-09).** `createSubmission` dan `submitSubmission` menolak
  pengajuan kelas Vendor untuk kursus Freeze; tombol "Ajukan kelas baru" di
  `vendor/pages/VendorCourses.jsx` nonaktif.

- **Pengembalian saldo berjalan otomatis, tanpa persetujuan approver
  (dikonfirmasi user 2026-12-09).** Seluruh Harga Vendor dikembalikan ke wallet
  lama (transaksi `REFUND`, tahun anggaran berjalan), lalu pembayaran baru
  diajukan penuh ke approver, juga bila hanya Harga Vendor yang berubah di
  wallet yang sama. Pengembalian penuh, bukan selisih, juga dikonfirmasi user
  2026-12-09; alasannya jejak di riwayat wallet lebih jelas.

- **Kelas yang sudah selesai tidak mengembalikan saldo wallet (catatan user
  2026-12-09).** Bila kelas sudah melewati tanggal selesai dan pembayaran
  walletnya sudah dipotong (`PAID`), `updateClass` menolak perubahan metode
  pembayaran, wallet pembayar, dan Harga Vendor; `ClassDrawer` mengunci
  isiannya (`lockPayment="paid"` di `ClassEditor.jsx`). Tafsiran saya atas
  catatan itu: karena saldo tidak dikembalikan, isiannya dikunci, bukan
  dibiarkan berubah tanpa pengembalian (wallet akan terpotong dua kali).
  "Selesai" dinilai per kelas dari tanggal selesai sebelum diubah; kelas
  berlaku selamanya tidak pernah dianggap selesai. Pembayaran yang masih
  menunggu approver tidak terkunci karena belum ada saldo yang dipotong.
- **Jadwal kelas selesai yang sudah dibayar ikut terkunci (dikonfirmasi user
  2026-12-09).** Tanggal mulai, tanggal selesai, waktu, dan "berlaku
  selamanya" (`PAID_DONE_LOCK` di `api.js`) tidak bisa diubah, supaya kunci
  pembayaran tidak terbuka lagi dengan menggeser tanggal. Waktu ikut dikunci
  sebagai tafsiran saya (satu blok jadwal). Kelas selesai tanpa pembayaran
  wallet yang dipotong tetap bisa diubah jadwalnya.

- **Admin Corpu juga tidak boleh menambah kelas di kursus Freeze
  (dikonfirmasi user 2026-12-09).** `createSubmission` menolak untuk semua
  pelaku; `publishDirect` menolak menerbitkan draft kelas Admin; tombol
  "Tambah kelas" di `AdminCourseDetail.jsx` nonaktif.

- **Pengajuan kelas yang menunggu review ditahan selama kursusnya Freeze
  (dikonfirmasi user 2026-12-09).** `reviewDecision` menolak aksi terbit karena
  menyetujui berarti menerbitkan kelas baru; revisi dan tolak tetap bisa.

## Tafsiran yang perlu dikonfirmasi user

- **Batas saat mengubah pembayaran** (dibuat supaya saldo dan aturan kelas
  tetap konsisten):
  - Wallet pembayar, metode, atau Harga Vendor berubah → permintaan pembayaran
    lama dibatalkan dan yang baru dikirim ke approver; saldo wallet diperiksa
    sebelum disimpan.
  - Harga katalog baru hanya berlaku untuk pendaftar berikutnya; peserta
    terdaftar tidak ditagih ulang atau dikembalikan selisihnya.

- **Alasan wajib** (minimal 10 huruf) untuk Freeze dan Arsipkan, dikirim ke
  Vendor penyelenggara dan tercatat di riwayat kursus. Mengikuti pola tolak
  pengajuan dan status Vendor.
- **Penjualan dijeda saat Freeze:** kelas Individual Wallet tidak dibatalkan
  otomatis H-1 selama kelas atau kursusnya Freeze.
- **Peserta target baru** (kelas Corporate Wallet) didaftarkan otomatis saat
  diaktifkan kembali, bukan saat disimpan.
- **Vendor hanya melihat** status Freeze dan alasannya di Kursus Saya; hanya
  Admin Corpu yang bisa Freeze, Arsipkan, dan mengubah kelas.
- **Turunan dari larangan pengajuan kelas Vendor:** usulan kelas baru dari
  Subcon untuk kursus Freeze juga ditolak (`subconApi.js`), karena akan buntu
  di Vendor. Draft pengajuan kelas yang dibuat sebelum Freeze tetap tersimpan
  dan bisa dibuka, hanya belum bisa dikirim atau diterbitkan. Larangan hanya
  untuk kursus Freeze, bukan untuk kursus yang salah satu kelasnya Freeze.

- Kursus/kelas Freeze tetap dihitung di laporan, Dashboard LMS, dan pengingat.

## Alasan

- Freeze menjawab kebutuhan yang selama ini buntu: jadwal, trainer, atau
  Subcon kelas terbit tidak bisa diganti sama sekali.
- Kunci kelas terbit tetap dipertahankan di luar Freeze supaya peserta tidak
  melihat data kelas berubah saat pendaftaran masih dibuka.
- Dashboard di atas tabel: satu halaman, kartu ringkasan sekaligus menjadi
  penyaring tabel, tidak menambah menu.

## Penerapan

- Data: `frozen`, `stateReason`, `frozenAt`, `frozenBy` di kursus dan kelas.
  `offCatalog`, `publishState`, `PUBLISH_STATE` di `src/data/rules.js`.
- `src/data/api.js`: `setFrozen`, `setArchived` (alasan; arsip melepas
  Freeze), `updateClass` (boleh saat Freeze, hanya `FROZEN_EDIT_FIELDS`; `WALLET_HOLD_FIELDS` memicu tahan ulang saldo),
  `learnerCourse`/`getCourses`/`enroll` (tertutup saat Freeze; kelas Freeze
  tetap terlihat peserta yang terdaftar), `getAdminCourses` (`state`,
  `frozenClassCount`).
- Ikut menutup: `curationApi.js` (status `FROZEN`), `salesClose.js`,
  `shortVideoApi.js`, `learner/pages/CourseDetail.jsx`.
- Layar: `src/components/PublishState.jsx` (`StateMenu`, `StateDialog`),
  `src/modules/crpu/pages/CourseDashboard.jsx`, `AdminCourses.jsx`,
  `AdminCourseDetail.jsx` (`ClassDrawer`), `CourseFacts.jsx`,
  `vendor/components/ClassEditor.jsx` (`lockPayment`: `'paid'` atau `'method'`),
  `vendor/pages/VendorCourses.jsx` (badge Freeze).
