# Cakupan Admin untuk mengubah kursus dan kelas terbit

Tanggal: 2026-12-09

## Konteks

Catatan user: Admin Pusat dan Admin Entitas dapat mengupdate kursus dan kelas
yang sudah terbit, termasuk yang dibuat Vendor. Admin Pusat = semua kursus dan
kelas; Admin Entitas = hanya kursus dan kelas entitasnya atau milik anak, cucu,
dan cicit perusahaannya.

Sebelumnya daftar Semua Kursus (`getAdminCourses`) sudah disaring per cakupan,
tetapi halaman detail dan aksi ubah tidak memeriksanya: Admin Entitas bisa
membuka `/crpu/kursus/:id` kursus entitas lain lewat tautan langsung lalu
mengubah, mem-freeze, atau mengarsipkannya.

## Keputusan

- `assertCourseScope(scope, course)` di `src/data/api.js` dipakai oleh
  `getAdminCourse`, `updateCourse`, `updateClass`, `setFrozen`, `setArchived`.
  Pusat (`isPusatRole`: Admin Corpu Pusat dan Superadmin) lolos untuk semua
  kursus; Admin Entitas hanya bila `course.entityId` ada di cakupannya
  (`descendantIds`: entitas sendiri dan semua turunannya). Peran selain admin
  ditolak.
- Hook `useAdminCourse`, `useUpdateCourse`, `useUpdateClass`, `useSetFrozen`,
  `useSetArchived` (`src/data/hooks.js`) mengirim `scope` pengguna.
- `AdminCourseDetail.jsx` menampilkan "Kursus tidak bisa dibuka" beserta
  alasannya, bukan diam-diam kembali ke daftar.
- Kursus buatan Vendor diperlakukan sama dengan buatan Admin: yang menentukan
  adalah entitas kursus (`entityId` = entitas tujuan pengajuan), bukan pembuatnya.

## Alasan

Aturan cakupan sudah berlaku di daftar; tanpa pemeriksaan di aksi, aturan itu
bisa dilewati lewat tautan langsung.

## Kelas terbit diubah tanpa Freeze (dikonfirmasi user 2026-12-09)

Membatalkan sebagian [[2026-12-09-freeze-dan-dashboard-semua-kursus]]: di sana
kelas terbit hanya bisa diubah saat Freeze. Sekarang:

- `updateClass` hanya menolak kelas atau kursus yang diarsipkan ("Pulihkan
  dulu"); kelas terbit dan kelas Freeze sama-sama bisa diubah. Tombol Ubah di
  tab Kelas (`AdminCourseDetail.jsx`) tampil untuk semua kelas yang tidak
  diarsipkan; `ClassDrawer` menampilkan "Kelas sudah terbit: perubahan
  langsung berlaku".
- Aturan pembayaran tetap: metode terkunci bila kelas sudah punya peserta;
  wallet/Harga Vendor berubah → permintaan lama dibatalkan atau saldo
  dikembalikan penuh, lalu diajukan lagi; kelas selesai yang sudah dibayar
  terkunci jadwal dan pembayarannya.
- Freeze kini hanya berarti ditutup sementara dari katalog dan pendaftaran
  (dan tidak ada kelas baru di kursus Freeze).

Tafsiran saya yang perlu dikonfirmasi:

- Vendor penyelenggara mendapat notifikasi "Kelas diubah Admin" setiap ada
  perubahan (mengikuti pola "Info kursus diubah Admin").
- Peserta target baru pada kelas yang sedang tampil langsung didaftarkan saat
  disimpan; pada kelas Freeze tetap menunggu diaktifkan kembali.

Dikonfirmasi user 2026-12-09: peserta terdaftar diberi tahu saat jadwal atau
lokasi kelas diubah. `updateClass` mengirim notifikasi "Jadwal kelas diubah",
"Lokasi kelas diubah", atau "Jadwal dan lokasi kelas diubah" berisi nilai
baru. Tafsiran saya: penerimanya pendaftaran berstatus `ONGOING` dan
`PENDING_APPROVAL`; jadwal = tanggal, waktu, berlaku selamanya; lokasi =
metode, lokasi, kota; berlaku juga saat kelas Freeze.

## Belum dicakup

- Tab Materi di detail kursus dan "Tambah kelas" belum diberi pemeriksaan
  cakupan tersendiri; keduanya hanya terjangkau dari halaman detail yang
  sekarang sudah tertutup untuk entitas lain.
