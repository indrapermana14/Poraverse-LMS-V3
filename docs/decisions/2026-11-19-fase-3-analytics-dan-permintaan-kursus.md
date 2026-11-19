---
type: keputusan
tanggal: 2026-11-19
---

# Fase 3: Analytics, permintaan kursus, batch = kelas, dashboard laporan

Usulan flow Fase 3 disetujui pemilik proyek 2026-11-19 (urutan C → B → A → D).
Catatan user asal: [[2026-11-18-catatan-user-demo]] no. 11, 13, 14, 15.

## C. Learning Analytics sebagai halaman pertama (catatan no. 13)

- Admin Corpu (Pusat/Entitas) dan Vendor: halaman pertama `/crpu` dan
  `/vendor` = Learning Analytics (`src/modules/analytics/AdminHome.jsx`).
- Beranda lama dipindah menjadi baris "Perlu tindakan" di bawah judul Analytics:
  - Admin: menunggu review, sedang direvisi, pendaftaran peserta, top up, pembayaran wallet.
  - Vendor: permintaan kursus masuk, perlu tindakan, menunggu review, materi perlu dikonfirmasi + tombol ajukan kursus/kelas.
- Menu "Beranda" → "Learning Analytics"; menu Analytics terpisah dihapus,
  `/crpu/analytics` dan `/vendor/analytics` dialihkan ke halaman pertama.
- `CrpuHome.jsx` dan `VendorHome.jsx` tidak dipakai lagi (file disimpan).

## B. Permintaan kursus Admin → Vendor (catatan no. 11)

- Usulan dari peserta (dengan dukungan) dihapus. Admin Corpu membuat permintaan:
  judul, rumpun jabatan, kebutuhan/alasan, tujuan, perkiraan peserta, tanggal
  yang diharapkan, Vendor tujuan.
- Vendor: menu "Permintaan Kursus" (badge = permintaan menunggu). Terima →
  draft pengajuan kursus otomatis dibuat dan terisi (judul, rumpun, dasar
  pembuatan = kebutuhan, tujuan), lalu dibuka di editor; tetap direview Admin
  Corpu. Tolak → alasan wajib (≥ 10 huruf).
- Status permintaan mengikuti pengajuannya: Menunggu Vendor → Vendor menyusun
  pengajuan → Menunggu review Admin Corpu / Direvisi Vendor → Kursus terbit;
  atau Ditolak Vendor / Dibatalkan / Pengajuan ditolak. Admin bisa membatalkan
  selama menunggu Vendor. Detail permintaan menampilkan riwayat.
- Kode: `src/data/api.js` (`REQUEST_STAGE`, `getCourseRequests`,
  `createCourseRequest`, `cancelCourseRequest`, `respondCourseRequest`),
  `src/modules/requests/CourseRequestsPage.jsx` (`/crpu/permintaan`,
  `/vendor/permintaan`; `/crpu/usulan` dialihkan). `CourseRequests.jsx` lama
  dihapus. Data contoh: migrasi `seedCourseRequestsV2`.
- Penanda "IDP Event Talent" dari form lama tidak dibawa.
- Produk: `tb_lms_v3_course_request` ([[05-rekomendasi-struktur-tabel]]).

## A. Satu batch = satu kelas (catatan no. 14)

Layout disetujui 2026-11-19.
- Langkah "Kelas dan jadwal" pada pengajuan kursus: daftar kartu batch
  (jadwal, metode, kuota, harga, jumlah isian kurang; menu salin/hapus) +
  "Tambah batch" (menyalin batch sebelumnya kecuali nama dan tanggal), lalu satu
  form batch (ClassEditor) dengan navigasi bagian di kanan beserta jumlah isian
  kurang per bagian. Tiga sub-langkah lama (Batch → Detail → Atribut) dihapus.
- Nomor batch otomatis mengikuti urutan (`renumberBatches`); nama bawaan
  "Batch N"; isian Batch di ClassEditor hanya-baca. Istilah Tier dihapus.
- Migrasi `oneClassPerBatch`: kelas lama yang berbagi batch dinomori ulang
  berurutan per kursus dan per pengajuan.
- Kode: `src/modules/vendor/components/BatchStep.jsx`, `SubmissionEditor.jsx`,
  `ClassEditor.jsx`, `rules.js` (`defaultClassName`, `renumberBatches`).
  `ClassSteps.jsx` tidak dipakai lagi oleh pengajuan (file disimpan).

## D. Dashboard laporan (catatan no. 15)

Layout disetujui 2026-11-19.
- Menu "Unduhan" → "Laporan" (`/crpu|vendor|admin/laporan`; `/unduhan` dialihkan).
- Tab Pegawai (pegawai × kursus), Sertifikasi (LMS, SAP, unggahan pegawai),
  Rekap entitas, Laporan lain (kartu laporan lama, `DownloadPage embedded`).
- Tiap tab: kartu angka yang ikut filter, filter langsung (periode, entitas,
  rumpun, kursus, status, cari), tabel dengan pilihan kolom, centang baris,
  paginasi 15, unduh Excel/CSV untuk baris terpilih atau semua hasil filter.
- Cakupan: Superadmin semua, Admin Corpu entitasnya, Vendor kursusnya.
- Filter unit kerja belum ada: data peserta contoh tidak punya unit.
- Kode: `src/data/reportApi.js` (`getReportDashboard`),
  `src/modules/downloads/ReportsPage.jsx`, `ReportTable.jsx`.

## Alasan

- Admin Corpu langsung melihat kinerja dan pekerjaan yang menunggu di satu layar.
- Permintaan dari Admin (pengelola unit) ke Vendor sesuai catatan user; data
  permintaan tidak diketik ulang Vendor (prinsip "jangan minta data yang sudah ada").
