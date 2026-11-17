---
type: keputusan
project: rebuild-lms-v2
tanggal: 2026-11-13
topik: Admin CRPU sebagai admin penuh, bukan hanya pemberi persetujuan
status: flow dan layout disetujui 2026-11-13, dibangun
---

# Keputusan: Admin CRPU dengan akses admin penuh

Permintaan pemilik proyek (2026-11-13): role Corpu/Admin harus bisa melakukan
semua hal di prototype, bukan sekadar approval. Mengubah peran CRPU di
[[2026-11-12-flow-dan-layout-putaran-1]] dan [[2026-11-13-alur-subcon-dan-trainer]].

## Dasar di LMS lama (hanya dibaca)

- CRPU bisa membuat kursus langsung dari dashboard Corpu: `Modules/Explore/Pages/CreateCourse.jsx:78`
  (`isCorpu = hasRole(["CRPU"]) && isFromCorpuDashboard`).
- Route `/subcon-management/create` mengizinkan `VNDR` dan `CRPU` (`App.jsx:578`).
- Fitur khusus CRPU: migrasi kursus antar-Vendor (`App.jsx:702-718`), manajemen
  kompetensi, kursus eksternal, gamifikasi, Download Manager (`App.jsx:931-1060`).
- Detail kursus Corpu punya 17 tab: info, atribut, kelas, target peserta,
  presensi, evaluasi, pengadaan, SPPD (`docs/Docs-LMS-Old/03_MODUL_ADMIN_CORPU_DAN_SUPERADMIN.md`).

## Jawaban pemilik proyek

| Hal | Keputusan |
|---|---|
| Cakupan | Semua: buat kursus dan kelas; ubah dan arsipkan; kelola materi semua kelas; kelola trainer dan peserta; **kelola Vendor dan Subcon** (tambahan dari pemilik proyek) |
| Review pengajuan Vendor | **Hanya catatan**: CRPU tidak mengubah isi pengajuan Vendor; perbaikan tetap oleh Vendor lewat "Minta revisi" |

## Revisi dari pemilik proyek (2026-11-13): Corpu dibagi dua dan data berhirarki

- **Corpu Pusat**: admin/superadmin, entitas PT Pelabuhan Indonesia (Persero).
- **Corpu Entitas**: admin biasa, entitas selain PT Pelabuhan Indonesia.
- Data Portaverse berhirarki: hirarki tertinggi melihat dan mengatur seluruh
  hirarki di bawahnya. Admin entitas mengatur turunannya bila punya.
- Berlaku juga untuk Vendor dan Subcon.

### Dasar di sistem lama (hanya dibaca)

- Pohon organisasi `tb_group_master` dengan `parent_id`; daftar Corpu =
  `GroupMaster` `org_type: "Group"`, `org_level: 3`
  (`lms-service/src/services/corpu/corpu.service.js:30`).
- Kursus menyimpan entitas pemilik `group_master_id` dan entitas Corpu tujuan
  `corpu_group_master_id` (`lms-service/src/models/LmsCourse.js:22,164`).
- Penerima notifikasi "kursus dikirim ke Corpu" = admin CRPU yang organisasinya
  berada di bawah Corpu tujuan, berjalan naik lewat `parent_id`
  (`lms-service/src/repositories/get-corpu-notification-recipients.repository.js:49`).
- Matriks RBAC lama: CRPU HO (Admin Modul) vs CRPU Unit (Admin Entitas) dengan
  akses "hanya untuk data di bawah Unit Kerja/Entitas"
  ([[diagram_step8_role_management_complete]]). Di matriks lama Admin Entitas
  tidak boleh membuat dan menerbitkan kursus; permintaan pemilik proyek
  mengubahnya menjadi admin penuh di dalam cakupannya.

## Revisi dari pemilik proyek (2026-11-13): Vendor menyusun materi sendiri

- Vendor bisa membuat kursus, kelas, dan chapter sekaligus dalam satu
  pengajuan, tanpa melibatkan Subcon untuk chapter.
- Pengajuan tersebut tetap perlu persetujuan Corpu.
- Mengubah [[2026-11-13-alur-subcon-dan-trainer]]: Subcon menjadi pilihan,
  bukan jalur wajib, untuk menyusun materi.

## Flow yang disetujui (2026-11-13)

1. **Hirarki:** setiap data punya entitas pemilik (kursus/kelas: entitas
   pemilik; pengajuan: entitas tujuan; Vendor: entitas terdaftar; Subcon: ikut
   Vendor induk; trainer: entitas pendaftar atau unit kerja; peserta: entitas
   kerja). Pengguna melihat dan mengatur miliknya sendiri dan seluruh turunannya,
   tidak induk atau saudara.
2. **Cakupan:** Corpu Pusat = semua; Corpu Entitas = entitasnya dan turunannya;
   Vendor = miliknya dan Subcon di bawahnya; Subcon = kelas yang ditugaskan.
3. **Admin (Pusat dan Entitas, dalam cakupannya):** buat kursus/kelas langsung
   terbit (pilih entitas pemilik), ubah dan arsipkan, kelola materi semua kelas,
   kelola trainer (eksternal dari admin langsung terverifikasi) dan lihat
   peserta, kelola Vendor dan Subcon.
4. **Pengajuan Vendor:** pilih "Ajukan ke entitas" (bawaan entitas terdaftar,
   bisa induknya); masuk antrean admin entitas tujuan dan semua admin di atasnya;
   review tetap hanya catatan.
5. **Pengajuan 4 langkah:** Tentang kursus → Kelas dan jadwal → Materi →
   Periksa dan kirim. Per kelas: "Susun sendiri" (chapter, pre-test, post-test)
   atau "Serahkan ke Subcon". Wajib salah satu. Kelas baru di kursus terbit:
   satu layar + materi berisi salinan kelas terakhir.
6. **Review Corpu** menampilkan materi tiap kelas; catatan bisa per chapter.
   Saat terbit: materi Vendor → "Materi siap"; kelas Subcon → "Belum mulai".
7. **Vendor** mendapat menu "Subcon Saya" dan melihat trainer Subcon-nya.
8. **Materi Subcon** tetap cukup dikonfirmasi Vendor (opsi A, saran yang tidak
   dibantah saat persetujuan).

Asumsi yang ikut disetujui: katalog peserta tidak dibatasi per entitas;
persetujuan peserta dan top up oleh admin entitas pemilik kelas atau di atasnya;
struktur entitas dan akun admin memakai data contoh (bukan modul Superadmin);
tidak ada hapus permanen, hanya arsip; tab Peserta hanya untuk melihat.

## Keputusan saat membangun (2026-11-13)

- Area admin memakai satu rute `/crpu` untuk Corpu Pusat (`crpu`) dan Corpu
  Entitas (`entitas`); cakupan dihitung dari `scopeFor()` di `src/data/rules.js`
  (entitas sendiri + `descendantIds`). Alasan: satu set layar, beda data.
- Subcon dipindah dari form kelas ke langkah Materi ("Serahkan ke Subcon"),
  dan Subcon yang bisa dipilih hanya milik Vendor penyelenggara. Alasan:
  satu tempat untuk keputusan penyusunan materi.
- Kelas baru (Vendor atau admin) di kursus yang sudah ada otomatis memilih
  "Susun sendiri" dengan salinan materi kelas terakhir bila materinya siap.
- Pengajuan buatan Vendor tidak bisa dibuka di editor admin (dialihkan ke
  layar review) karena review tetap hanya catatan.
- Data contoh: chapter contoh kini berisi tautan/isi/berkas dan tes punya
  durasi, supaya materi yang disalin lolos pemeriksaan kelengkapan.
