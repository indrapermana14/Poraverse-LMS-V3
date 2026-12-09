---
type: analisis
tanggal: 2026-12-09
---

# Selisih fitur LMS v1, v2, dan v3

Perbandingan fitur yang terlihat pengguna antara LMS v1 (`lms-frontend`,
commit `61864e00`, 2026-07-02), LMS v2 (`lms-v2-frontend`, commit `224c56f9`,
2026-12-08), dan prototype v3 (repo ini, working tree 2026-12-09).

**Cara:** pembacaan kode saja, tidak ada yang dijalankan. Dua repo lama hanya
dibaca. Rute dari `src/App.jsx`, menu v2 dari
`Components/Navigation/NewSidebar/NewSidebar.jsx`, v3 dari `src/App.jsx`,
`src/layouts/navConfig.js`, dan pencarian kata kunci di `src/`.

**Batas:**
- Peran per halaman di v2 ditentukan backend (`GET /api/role/me`); yang dibaca
  hanya pemeriksaan di frontend.
- Navbar v2 dimuat dari aplikasi terpisah (`navbarApp`), jadi pencarian,
  notifikasi, dan bantuan di v2 tidak bisa diperiksa dari repo itu.
- "Tidak ditemukan" di v3 berarti tidak ada di kode saat dicek, belum tentu
  keputusan untuk tidak membuatnya.

## Ada di v2, belum ada di v3

| # | Fitur di v2 | Letak di v2 | Keadaan di v3 |
|---|---|---|---|
| 1 | Kuis Harian: popup sekali sehari, Manajemen Kuis Harian (koleksi, bank pertanyaan, target per unit/rumpun/fungsi, unduh analitik) | `Modules/DailyQuiz`, `/quiz-management` | Tidak ada |
| 2 | Forum di kursus, kelas, dan chapter | `Home/Components/V2/TabContentCourseForum.jsx`, `TabContentClassForum.jsx`, `ClassContentTabsV2.jsx` | Tidak ada |
| 3 | Klaim Learning Hour kursus eksternal: peserta membuat klaim, Admin menyetujui/menolak dengan pemetaan kompetensi | `/create-claim-ext-course-lms`, `/course-pool/claim-course` | Sebagian: unggah sertifikat luar LMS dengan LH yang diverifikasi (`src/modules/certificate/`); form klaim belum |
| 4 | External Course (Qubisa): sinkronisasi, kurasi 5 langkah, log Open API | `Modules/ExternalCourse`, `/external-course` | Belum (tercatat di [[context]]) |
| 5 | BAST V2: pengajuan Vendor, pemeriksa 1/2, approver 1/2, tanda tangan PIN, hasil PDF dan log | `Common` (BAST V2), `/bast/:bastId/*` | Belum (tercatat) |
| 6 | Pengadaan & TNA: daftar pengadaan, review pengadaan kursus/kelas oleh Corpu dan atasan | `/course-management/review-procurement/*`, `/dashboard/group/review-procurement/*` | Belum; baru Harga Vendor dan impor RAB (`src/modules/vendor/components/VendorPriceField.jsx`) |
| 7 | Migrasi kursus: transfer antar-Vendor dan revert | `/course-management/course-migration/*`, `/vendor-management/:vendorId/course-migration/*` | Tidak ada |
| 8 | Profil Vendor (tentang, anggota, rumpun/bidang terkait, galeri, dokumen) dan Evaluasi Vendor oleh Corpu | `Vendor/Pages/VendorProfile.jsx`, `.../profile/evaluate` | Tidak ada (hanya Master Vendor, `src/modules/partners/`) |
| 9 | Profil Subcon (anggota, PIC, galeri) dan Evaluasi Subcon oleh Vendor | `Subcon/Pages/SubconProfile.jsx` | Belum (tercatat) |
| 10 | Penilaian essay dan unggah file, review kuis chapter, review jawaban pre/post-test per peserta | `CoursePool/Pages/ReviewTest.jsx`, `ReviewQuiz.jsx`, `Common/CourseManagement/Pages/Review*Activity.jsx` | Belum |
| 11 | Absensi kelas: ubah kehadiran peserta dan trainer, unduh XLSX | tab Absensi di informasi kelas | Tidak ada |
| 12 | Kelola peserta kelas: tambah, keluarkan, pindahkan | `Vendor/Components/ClassParticipant` | Tab Peserta ada (`AdminCourseDetail.jsx`), aksinya tidak ditemukan |
| 13 | Impor chapter dan soal dari Excel, duplikat chapter/tes | `ModalCreateChapterImport`, `ModalCreateTestImport` | Impor hanya untuk kelas dan RAB |
| 14 | Kalender Pembelajaran Corpu (kalender deadline) dan "Agenda Terdekat" di dashboard peserta | `/course-pool/calendar`, `MyLearningDashboard.jsx` | Hanya agenda di Beranda Portaverse (`src/modules/portal/`) |
| 15 | Request Kelas oleh peserta dan papan Request Kursus (ikuti pengajuan) | `/explore/request-class`, `/explore/request` | Pernah dibuat (Usulan, 2026-11-16); rute `/belajar/usulan` kini dialihkan ke Beranda |
| 16 | Pengaturan notifikasi masa kursus dan Status Periode (tanggal tambahan) | `ModalCoursePeriodSetting.jsx`, sub-halaman `status-periode` | Tidak ditemukan |

Selisih kecil:
- Unduhan "Aktivasi & Gamification", "Post Article SME", "Post Hashtag
  Pekerja", dan "Jabatan/Unit/Atasan" tidak ada di v3.
- Pencarian global v2 mencakup pegawai, trainer, dan dokumen; v3 hanya kursus,
  pengajuan, dan menu.

### Sengaja dihapus di v3

- Gamification Center, leaderboard, tab Penghargaan
  ([[2026-11-18-catatan-user-dan-fase-1]]).
- Banner Beranda dan CMS-nya ([[2026-11-25-atur-rekomendasi]]).
- "Terbitkan ke katalog" oleh Vendor, digabung ke persetujuan Corpu
  ([[2026-11-12-flow-dan-layout-putaran-1]]).

### Sedang dikerjakan

- Manajemen Kompetensi ([[2026-12-09-manajemen-kompetensi]]).

### Ada di kode v2 tetapi tidak aktif (tidak dihitung sebagai selisih)

- HQ (`/hq`): menu dikomentari, sebagian memakai data tiruan.
- Kelola testimoni (`/testimonial`): tanpa pintu masuk.
- Halaman profil, tambah, dan ubah trainer: data tiruan.
- Inventory dan voucher: tidak terjangkau, voucher kosong.
- Popup evaluasi kelas yang belum selesai: tidak pernah terbuka karena galat
  di `DailyQuiz/Route.jsx:78`.
- Push notification Firebase: konfigurasi ada, tidak dipakai.

## Ada di v1, hilang atau dimatikan di v2

v2 bercabang dari v1 di commit `971be9ad` (2024-11-06). Setelah itu v1
mendapat 13 commit yang tidak masuk ke v2.

### Hilang

1. Menu samping dinamis untuk pengguna eksternal (`is_external_user`,
   `Utils/Hooks/useGetExternalUserMenu.ts`).
2. Kartu saldo dan riwayat Group Wallet untuk admin wallet di dashboard tim
   (persetujuannya masih ada).
3. Melihat dashboard bawahan (`/dashboard/profile/:employeeId`): rute masih
   ada, halaman tinggal judul. Tampaknya regresi.
4. Sapaan dan carousel testimoni di Beranda.
5. Filter katalog (rumpun, tipe, metode, kompetensi, critical knowledge,
   fungsi jabatan, tanggal mulai): `FilterAside.jsx` masih ada di v2 tetapi
   tidak lagi dipakai `CourseSearchSection.jsx`.
6. Manajemen Trainer: ringkasan, filter, dan detail dari data nyata.
7. Analitik detail kursus: daftar peserta dan "Unduh Berupa PDF" (masih ada di
   tingkat kelas).
8. Isian keputusan klaim LH: tipe dan sumber pelatihan, status "Menunggu
   Peninjauan" (ditambahkan ke v1 setelah bercabang).
9. Critical Knowledge di form dan daftar request kursus.
10. Unduh dan hapus template sertifikat (diganti aktif/nonaktif).

Hal kecil: urutkan ulasan, cari pegawai di leaderboard, filter "Kelas Jabatan"
dan kolom "Group" di analitik kelas, kolom Personal Area di wallet individual.

### Dimatikan (kode masih ada)

11. Unduhan "User & Last Login" (`DownloadManager.jsx:182`; di v1 sudah
    diaktifkan lagi).
12. Tab kosong atau dikomentari: "Pengaturan Masa Kursus" di Analytics;
    Analytics dan Laporan Bulanan di profil Subcon; Kalender Vendor; filter
    tipe transaksi di detail wallet.

### Diganti alur lain (bukan kehilangan)

- Alur peserta per kursus menjadi per kelas (`/explore/:courseId/class/:classId`,
  `/dashboard/class/:classId/...`).
- Dashboard Vendor dan Subcon dipecah menjadi dashboard, profil, dan detail
  informasi.
- Template sertifikat HTML/CSS menjadi perancang kanvas; terbit massal dan
  sertifikat eksternal ditambahkan.
- Akses berbasis kode peran menjadi berbasis izin (RBAC).
- Pembagian IL/GL dihapus, diganti tampilan per jenis kelas.

### Dari daftar v1 di atas, yang sudah ada di v3

- Manajemen Trainer dengan data lengkap (`src/modules/trainer/`).
- Filter di Jelajah (rumpun, fungsi/organisasi).
- Tab Bawahan di Tim Saya (`src/modules/eval3/TeamPage.jsx`).

## Ada di v1, belum ada di v3

Gabungan dua bagian di atas, dilihat dari v1. Keberadaan di v1 dicek dari rute
`lms-frontend/src/App.jsx` dan pencarian kata kunci.

### Masih ada di v2 juga

| # | Fitur v1 | Keadaan di v3 |
|---|---|---|
| 1 | Kuis Harian dan Manajemen Kuis Harian (`quiz-management`) | Tidak ada |
| 2 | Klaim Learning Hour kursus eksternal (`create-claim-ext-course`, `claim-course`) | Sebagian (sertifikat luar LMS dengan LH) |
| 3 | BAST versi lama: buat BAST, unggah dokumen, review Corpu (`create-bast`, `upload-bast`, `/course-pool/bast`) | Belum |
| 4 | Pengadaan Kursus: daftar pengaju dan pembayaran per wallet (`request`, `procurement`) | Belum |
| 5 | Profil Vendor: anggota, galeri, Evaluasi Vendor (`:vendorId/evaluate`) | Tidak ada |
| 6 | Profil Subcon: PIC, galeri, Evaluasi Subcon (`:subconId/evaluate`) | Belum |
| 7 | Penilaian essay dan unggah file, review kuis (`evaluation-review`, `evaluation-quiz`) | Belum |
| 8 | Absensi (`absent`, `attendance`) | Tidak ada |
| 9 | Kalender Pembelajaran Corpu (`calendar`) | Tidak ada |
| 10 | Papan Request Kursus dengan "ikuti pengajuan" (`request`, `request/create`) | Dicabut (rute dialihkan) |
| 11 | Pengaturan masa kursus dan Status Periode (`status-periode`) | Tidak ditemukan |
| 12 | Daftar ulasan dan testimoni di halaman kursus (`rating`, `reviews`) | Hanya nilai rata-rata dan jumlah ulasan yang ditemukan |
| 13 | Unduhan Aktivasi & Gamification, Post Article SME, Post Hashtag Pekerja, Jabatan/Unit/Atasan, User & Last Login | Tidak ada |

Sengaja dihapus di v3: Gamification Center dan leaderboard, banner Beranda.

### Sudah hilang di v2, dan juga tidak ada di v3

- Menu samping dinamis untuk pengguna eksternal.
- Carousel testimoni di Beranda dan halaman kelola testimoni.
- Critical Knowledge (saringan katalog, form request kursus).
- Kalender Vendor.
- Analitik pengadaan dan pemasukan Subcon, "Kursus Diajukan" di dashboard
  Subcon (Laporan Bulanan di v1 hanya kerangka kosong).
- "Unduh Berupa PDF" di analitik kursus (v3: unduh data Excel/CSV).
- Kartu saldo dan riwayat Group Wallet untuk admin wallet di dashboard tim
  (v3: hanya lewat Manajemen Wallet).
- Isian keputusan klaim LH (ikut nomor 2).

### Sudah hilang di v2, tetapi ada di v3

- Manajemen Trainer dengan data lengkap.
- Hapus template sertifikat (`TemplatesTab.jsx`).
- Saringan tipe transaksi di detail wallet (`WalletPage.jsx`).
- Tab Bawahan di Tim Saya.

### Tidak ada di v1 (baru di v2), jadi tidak masuk daftar ini

Forum (v1 hanya punya endpoint, tanpa layar), External Course/Qubisa, BAST V2,
review pengadaan dan TNA, migrasi kursus, Request Kelas, kelola peserta kelas,
impor chapter dan soal dari Excel.

### Belum dipastikan

- Inventory dan voucher (`inventory`): rutenya ada di v1, belum dicek aktif
  atau tidak.
- HQ: dimatikan lewat flag `hq: false` di sidebar v1.

## Perlu diputuskan atau dikonfirmasi

- **Penilaian essay.** [[context]] mencatat "penilaian manual di luar sistem"
  ([[2026-11-19-struktur-tabel-v3]]), tetapi v2 punya layar penilaian essay
  dan unggah file yang aktif (`CoursePool/Pages/ReviewTest.jsx`). Mana yang
  berlaku?
- **Usulan kursus peserta.** [[context]] masih menandainya "Selesai", padahal
  rute `/belajar/usulan` dialihkan ke Beranda. Sengaja dicabut atau tidak?
- Fitur nomor 1, 2, 7, 11, 12, 13, 14, dan 16 belum pernah dibahas: masuk
  lingkup v3 atau tidak?
