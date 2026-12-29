---
type: context
project: portaverse-lms-v2-prototype
updated: 2026-11-12
---

# Konteks proyek

## Ringkasan

Prototype enhancement untuk Portaverse LMS-v2 (Pelindo Group), dikembangkan
oleh PT Aman Tekno Solusion. Tujuannya meredesain alur dan tampilan LMS
supaya lebih mudah dipakai, sebagai bahan validasi sebelum diterapkan ke
produk utama. Fokus utama ada pada alur pengajuan dan pembuatan kursus,
kelas, dan chapter, serta pengalaman peserta.

## Sumber acuan

| Sumber | Lokasi | Catatan |
|---|---|---|
| Dokumentasi LMS lama | `docs/Docs-LMS-Old/` | Diagram bispro, use case, activity, sequence |
| Dokumentasi modul | `docs/01_...md` s.d. `docs/06_...md` | Fitur aktif/tidak aktif dan penjelasan tiap modul |
| Analisis kebutuhan | `docs/ANALISIS_KEBUTUHAN_ENHANCEMENT_PORTAVERSE_2025.md` | Dasar kebutuhan enhancement |
| Kode LMS-v2 (lama) | `~/Documents/src/ilcs/portaverse/FE/lms-v2-frontend` | Hanya dibaca sebagai referensi; jangan diubah |
| Kode LMS v1 (lama) | `~/Documents/src/ilcs/portaverse/FE/lms-frontend` | Hanya dibaca sebagai referensi; jangan diubah |
| Prototype yang sudah tayang | https://poraverse-lms-v3.vercel.app/ | Prototype Vite ini; proyek Vercel `poraverse-lms-v3`, otomatis deploy dari `main` repo Poraverse-LMS-V3 (sejak 2026-11-17) |
| Prototype acuan Next.js | https://enhancement-lms.vercel.app/ | Proyek `Enhancement-LMS-V2-Nextjs`, bukan prototype ini |
| Selisih fitur v1, v2, v3 | `docs/analisis/2026-12-09-selisih-fitur-v1-v2-v3.md` | Fitur v2 yang belum ada di v3 dan fitur v1 yang hilang di v2; dari pembacaan kode 2026-12-09 |

Urutan membaca saat butuh memahami fitur lama: dokumentasi modul → diagram
teks di `docs/Docs-LMS-Old/File MD/` → kode lama. Gambar PNG hanya dibuka
kalau versi teksnya tidak ada.

## Peran yang diharapkan

Bertindak sebagai tim produk lengkap, sesuai tahap pekerjaan:
- Business/system analyst: memetakan flow lama, menemukan titik sulit
- UX designer: mengusulkan flow dan layout baru beserta alasannya
- Frontend engineer: membangun prototype yang bisa diklik
- QA: memeriksa flow dari sudut pandang pengguna sebelum dianggap selesai

Selalu usulkan flow dulu dan tunggu persetujuan sebelum menulis kode.

## Lingkup

Seluruh fitur yang ada di `lms-v2-frontend` termasuk lingkup, dikerjakan
menurut prioritas berikut.

**Prioritas 1 — alur pembuatan konten**
- Pengajuan kursus baru dan pengajuan kelas baru di kursus yang sudah ada
- Review, revisi, dan publikasi kursus
- Pembuatan chapter, materi, dan soal tes oleh Subcon
- Manajemen trainer

**Prioritas 2 — pengalaman peserta**
- Explore, pembelian, dan mengikuti kursus
- Pengelolaan kursus dan sertifikat milik peserta
- Agenda kursus

**Prioritas 3 — modul pendukung**
- Manajemen sertifikat
- Manajemen user
- Push notification
- Integrasi kursus Qubisa
- Modul lain di `lms-v2-frontend` yang belum disebut di atas

## Pengguna dan aktor

| Aktor | Peran | Tampilan yang dipakai |
|---|---|---|
| Vendor | Mengajukan kursus (saat ini 6 langkah), membuat Subcon | Dashboard vendor |
| Admin Corpu Pusat | Admin/superadmin, entitas PT Pelabuhan Indonesia; melihat dan mengatur semua entitas | Dashboard Corpu |
| Admin Corpu Entitas | Admin entitas selain PT Pelabuhan Indonesia; mengatur entitasnya dan turunannya | Dashboard Corpu |
| Superadmin (SA) | Manajemen user, hak akses, analytics | Dashboard admin |
| Subcon (SBCN) | Menambah trainer, membuat chapter dan soal tes | Dashboard subcon |
| Peserta | Mendaftar, belajar, mengerjakan tes dan evaluasi | Sisi publik / learner |
| Atasan | Mengisi Evaluasi Level 3 untuk bawahannya, pada waktu yang diatur saat kursus dibuat | Dashboard belajar / tim |

Anggap semua pengguna non-teknis: istilah harus jelas, dan setiap layar
harus bisa dipakai tanpa pelatihan.

## Struktur konten

```
Pengajuan Kursus (dibuat Vendor, direview Admin CRPU)
└── Kursus
    └── Batch
        └── Kelas (detail + atribut kelas)
            ├── Trainer: internal (Employee Directory) atau eksternal
            ├── Chapter (berurutan) → Konten per chapter
            └── Tes: Pre-Test dan Post-Test
                └── Soal dari Bank Soal: pilihan ganda, essay, upload file
```

Status kursus: Draft → (Revisi) → Published → tampil di Katalog

> Hubungan Batch–Kelas dan letak Chapter/Soal (di Kursus atau di Kelas)
> belum dikonfirmasi. Periksa di kode lama sebelum mengandalkannya.

## Flow bisnis lama

Versi teks ada di `docs/Docs-LMS-Old/File MD/`; versi gambar di subfolder
`Bispro/`, `Activity Diagram/`, `Sequence/`, dan `Use Case/`.

| Flow | Aktor utama | Prioritas |
|---|---|---|
| Bispro 1 — Autentikasi & hak akses (SSO) | Semua | 3 |
| Bispro 2 — Pembelajaran peserta end-to-end | Peserta | 2 |
| Bispro 3 — Pengajuan & publikasi kursus | Vendor, CRPU | 1 |
| Bispro 4 — Manajemen Subcon & pembuatan materi | Vendor, Subcon | 1 |
| Bispro 5 — Administrasi BAST | CRPU, pemeriksa, approver | 3 |
| Bispro 6 — Wallet & pembayaran kursus | Peserta, admin | 2 |
| Bispro 7 — Evaluasi Level 3 | Atasan, CRPU | 3 |

## Masalah di flow saat ini

**Pengajuan dan pembuatan konten**
1. Terlalu banyak role terlibat saat membuat kursus, kelas, dan chapter,
   sehingga muncul persetujuan yang sebenarnya tidak perlu.
2. Mengajukan kelas baru di kursus yang sudah ada tetap harus melewati
   banyak langkah, padahal sebagian besar datanya sudah tersedia.
3. Form pengajuan kursus terlalu banyak yang harus diisi.
4. Pengaju tidak mendapat kejelasan status: tidak terlihat pengajuan
   sedang di tahap mana, menunggu siapa, dan apa langkah berikutnya.
5. Alur dari sudut pandang Subcon belum tertata dan perlu dibuatkan
   prototype tersendiri.

**Pengalaman peserta**
6. Tampilan sisi peserta kurang menarik bagi pengunjung.
7. Peserta belum dimudahkan saat membeli kursus, mengikuti kursus, serta
   mengelola kursus dan sertifikat yang dimiliki.

## Prinsip desain

- Lebih sedikit langkah dan perpindahan halaman daripada flow lama
- Hanya minta persetujuan yang benar-benar diperlukan; kurangi serah
  terima antar-role
- Jangan minta data yang sudah ada: kelas baru mewarisi data kursusnya
- Status pengajuan selalu terlihat: tahap sekarang, menunggu siapa, dan
  langkah berikutnya
- Pengguna selalu tahu sedang di tahap mana dan apa yang belum diisi
- Draft tersimpan otomatis; tidak ada pekerjaan yang hilang

## Stack dan gaya visual

- **Frontend:** React 18, Vite, Mantine v5, Redux Toolkit, React Query
- **Kanvas sertifikat:** konva + react-konva (disetujui 2026-11-16, [[2026-11-16-sertifikat-trainer-assessment]])
- **Isian periode:** daterangepicker 4.0.2 (disetujui 2026-11-20, [[2026-11-20-plugin-daterangepicker]])
- **Text editor deskripsi/outline kursus:** tiptap 2.10.3 (disetujui 2026-11-30, [[2026-11-30-catatan-uji-vendor]])
- **Baca dan tulis Excel (.xlsx) di browser:** read-excel-file 9.3.28 dan write-excel-file 4.1.17 (disetujui 2026-12-15, [[2026-12-15-wallet-satu-per-pemilik-dan-tahun-anggaran]])
- **Kompres video di browser (video singkat dan video materi):** mediabunny 1.66.5 (disetujui 2026-12-09, [[2026-12-09-kompres-video-singkat]], [[2026-12-09-kompres-video-materi]])
- **Gaya visual sisi peserta:** mengambil pola dari platform kursus dan
  streaming modern (Coursera, Udemy, Netflix): katalog berbasis kartu,
  baris rekomendasi, "lanjutkan belajar", progres yang jelas. Pola
  tersebut dijadikan acuan interaksi, bukan disalin tampilannya.
- **Gaya visual sisi admin/vendor/subcon:** mengutamakan kejelasan dan
  kecepatan kerja; form bertahap dengan indikator progres.

## Status prototype saat ini

Putaran 1 (2026-11-12) dan 2 (2026-11-13) bisa diklik dengan `npm run dev`;
lihat [[2026-11-12-flow-dan-layout-putaran-1]] dan
[[2026-11-13-alur-subcon-dan-trainer]].

| Area | Status |
|---|---|
| Vendor: ajukan kursus (3 langkah), kelas baru (1 layar), status, revisi | Selesai |
| Admin CRPU: antrean, "Setujui dan terbitkan", catatan per bagian, tolak | Selesai |
| Admin CRPU: persetujuan pendaftaran peserta dan top up wallet | Selesai |
| Peserta: jelajah, daftar/bayar wallet, ruang belajar, tes, penilaian, sertifikat, LH | Selesai |
| Peserta: beranda kategori (Umum/Wajib/Fundamental/Rekomendasi), leaderboard, Learning Explore | Selesai (2026-11-16) |
| Usulan kursus: halaman Usulan peserta (status, dukungan), Admin Corpu memutuskan | Selesai (2026-11-16) |
| Corpu: atur kurasi beranda (Atur Rekomendasi), tanpa banner | Selesai (2026-11-25, [[2026-11-25-atur-rekomendasi]]) |
| Sertifikat: terbit lintas kanal, sinkronisasi, rekap Desember, template kanvas, verifikasi unggahan pegawai (semua POV) | Selesai (2026-11-16) |
| Sertifikat: analitik (kadaluarsa per tahun, terbit per bulan, sebaran entitas/organisasi/jabatan/sumber/jenis/kursus) | Selesai (2026-12-01) |
| Aturan kelas per metode pembayaran (CW/GW/IW), persetujuan GW dua tahap, batal otomatis IW H-1, Fundamental per kelas, rekomendasi dari aspirasi TMS | Selesai (2026-12-03, [[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]]); bagian Fundamental per kelas dibatalkan 2026-12-28 ([[2026-12-28-tahap-3-kategori-kelas]]) |
| Tutorial singkat per peran (tur bertahap di layar, muncul sekali, menu profil) | Selesai (2026-12-02, [[2026-12-02-tutorial-singkat]]) |
| Sertifikat: tambah/unggah tanpa wajib kelas, Sinkronisasi SAP untuk Admin Corpu sesuai cakupan, Sertifikat saya = Riwayat kursus | Selesai (2026-12-10, [[2026-12-10-sertifikat-tanpa-kelas-dan-sinkronisasi-admin]]) |
| Trainer: profil, keahlian 1–10, riwayat mengajar; banyak trainer per kelas | Selesai (2026-11-16) |
| Assessment: builder 4 langkah, hasil dan analisis, pengisian peserta/Vendor/Subcon | Selesai (2026-11-16) |
| Subcon: Tugas Saya, penyusun chapter/pre-test/post-test, kirim ke Vendor | Selesai (putaran 2) |
| Vendor: Review Materi (ubah langsung, konfirmasi), materi tanpa Subcon | Selesai (putaran 2) |
| Trainer: internal/eksternal, verifikasi CRPU, Direktori Trainer | Selesai (putaran 2) |
| Corpu Pusat/Entitas dengan cakupan hirarki entitas (admin, Vendor, Subcon) | Selesai (putaran 3) |
| Admin: buat/ubah/arsip kursus dan kelas, materi semua kelas, Vendor, Subcon, trainer, peserta | Selesai (putaran 3) |
| Vendor menyusun chapter dan tes di pengajuan (tetap disetujui Corpu) | Selesai (putaran 3) |
| Manajemen Wallet (wallet pembayar kelas), Learning Analytics, Download Management, Manajemen Tanda Tangan (dipakai di template) | Selesai (2026-11-17); PIN dan gambar tanda tangan diganti QR Code sejak 2026-12-07 (baris di bawah) |
| Penandatangan sertifikat (`/crpu/tanda-tangan`): Admin Corpu cukup mengisi nama, NIPP, jabatan, dan instansi, lalu memilihnya di template; tanda tangan berupa QR Code yang dibuat otomatis saat sertifikat terbit dan membuka halaman verifikasi; tanpa gambar, PIN, atau undangan ke pemilik | Selesai (2026-12-07, [[2026-12-10-form-template-dua-versi]]) |
| Penerima Individual Wallet dipilih per NIPP di Setel anggaran (pilih atau unggah daftar NIPP), menggantikan angka jumlah pegawai | Selesai (2026-12-15, [[2026-12-15-penerima-iw-per-nipp]]) |
| Wallet satu per pemilik dengan nama otomatis tanpa tahun, Group Wallet hanya Group di Kantor Pusat, anggaran selalu tahun berjalan (saldo 0 di awal tahun), penerima IW manual atau unggah Excel, saringan tahun dan saldo per tahun di Log audit, analitik pemanfaatan IW | Selesai (2026-12-15, [[2026-12-15-wallet-satu-per-pemilik-dan-tahun-anggaran]]) |
| Entitas Wallet (EW) anak perusahaan: anggaran entitas disetel admin entitas atau Pusat, kelas EW (aturan seperti GW), persetujuan atasan peserta lalu Admin Corpu entitas; Group Wallet hanya grup di PT Pelabuhan Indonesia | Selesai (2026-12-15, [[2026-12-15-entitas-wallet]]) |
| Entitas Wallet tanpa batas anggaran (Setel anggaran entitas dihapus): admin entitas menambah dan mengurangi saldo kapan saja di tahun berjalan; laporan saldo masuk dan keluar (kartu Saldo Entitas Wallet, Unduh laporan, tabel per tahun di Log audit); centang Anggaran tambahan untuk Corporate, Group, Individual Wallet | Selesai (2026-12-15, [[2026-12-15-entitas-wallet-tanpa-batas-anggaran]]) |
| Top up Individual Wallet dua tahap: DH/GH lalu Admin Corpu Pusat (pegawai Pusat), atasan lalu Admin Corpu entitas (anak perusahaan); tab Top up wallet di Tim Saya; pemutus dan alasan penolakan tercatat di Log audit | Selesai (2026-12-16, [[2026-12-16-top-up-iw-dua-tahap]]); sejak 2026-12-28 tahap akhir semua pegawai di Admin Corpu Pusat ([[2026-12-28-jawaban-mom-23-desember]]) |
| Top up Individual Wallet diambil dari anggaran yang belum dibagi (tombol Setujui nonaktif bila kurang) dan ditolak otomatis saat Individual Wallet tutup buku | Selesai (2026-12-29, [[2026-12-29-top-up-anggaran-dan-tutup-buku]]) |
| Jawaban MoM 23 Desember: moderasi video singkat (peserta dan Vendor), metode hanya Online/Offline, Klaim LH hanya sertifikasi, PIC dan akun Vendor/Subcon dari daftar user (Terima di notifikasi, pindah lewat menu akun), Jenis kelas dan Kategori kelas baru (Corporate Foundation, Leadership, Business & Operational, Functional, Individual Development Program) | Selesai (2026-12-28, [[2026-12-28-jawaban-mom-23-desember]]) |
| Tahap 2 MoM 23 Desember: kursus Semua rumpun jabatan, Asal kursus tiga kelompok, ringkasan sertifikat keahlian (Aktif, Segera kadaluarsa, Kadaluarsa, Tanpa masa berlaku), grafik Evaluasi Level 3 per pelatihan, kompetensi lewat unggah Excel, Unduh lampiran penagihan per kelas, unggah Excel NIPP di Target Wajib Kelas | Selesai (2026-12-28, [[2026-12-28-tahap-2-mom-23-desember]]) |
| Tahap 3 MoM 23 Desember: Pengembangan Saya dengan lima tab Kategori kelas, bagian Penugasan Anda di tab Dashboard, penanda Penugasan/Sesuai jabatan Anda/Sesuai aspirasi karier, daftar Fundamental dihapus (Corporate Foundation = Kategori kelas), saringan Kategori di Jelajah dan Semua Kursus, grafik dan unduhan per Kategori kelas | Selesai (2026-12-28, [[2026-12-28-tahap-3-kategori-kelas]]) |
| Editor template sertifikat berbasis komponen seperti prototype acuan (data dinamis dari database) | Selesai (2026-11-16) |
| Atribut kelas lengkap LMS lama + validasi/kondisi, Target Wajib Kelas dan wallet di sisi peserta | Selesai (2026-11-16) |
| Penilaian essay/unggah oleh trainer, profil Subcon, struktur entitas dan akun admin (Superadmin) | Penilaian essay/unggah dan profil Subcon selesai 2026-12-09 (baris di bawah); struktur entitas dan akun admin belum |
| Dari selisih v2: forum kursus/kelas/chapter, Penilaian Tes essay/unggah (Vendor + Admin Corpu), absensi, kelola peserta (tambah/keluarkan/pindah), impor CSV + duplikat + salin ke kelas, Kalender Pembelajaran + Atur pengingat, ulasan kursus, Profil Vendor/Subcon + evaluasi, Dashboard Subcon, klaim LH kursus eksternal, kartu Group Wallet di Tim Saya | Selesai (2026-12-09, [[2026-12-09-fitur-lanjutan-dari-selisih-v2]]) |
| Evaluasi Level 3: form atasan, hasil per kelas, dashboard Admin/Vendor | Selesai (2026-11-25, [[2026-11-25-evaluasi-level-3]]) |
| SPPD: izin atasan, surat perjalanan dinas, tab SPPD dan Bawahan di Tim Saya | Selesai (2026-11-25, [[2026-11-25-sppd-dan-tim-saya]]) |
| Tiket bantuan, Dashboard Tiket, Kelola Tutorial, Kelola Tanya Jawab | Selesai (2026-11-26, [[2026-11-26-tiket-tutorial-tanya-jawab]]) |
| Portofolio Subcon: usulan kursus ke Vendor, kelas portofolio, pengajuan dari portofolio | Selesai (2026-11-26, [[2026-11-26-portofolio-subcon]]) |
| Portofolio Subcon: pengajuan kursus baru (min. 1 kelas) atau kelas baru untuk kursus terbit, lewat Vendor lalu Admin Corpu (menggantikan usulan dan kelas lepas) | Selesai (2026-12-03, [[2026-12-03-pengajuan-portofolio-subcon]]) |
| Manajemen Trainer seperti acuan: trainer milik Subcon, akses per role, tanpa verifikasi, detail kelas/peserta/chapter dari riwayat mengajar | Selesai (2026-11-26, [[2026-11-26-manajemen-trainer-acuan]]) |
| BAST, pengadaan | Belum |
| Kursus Qubisa: Katalog Qubisa, Terbitkan satu layar (Vendor direview Corpu), belajar di situs Qubisa, sertifikat + LH dari Qubisa, unggah manual, perubahan ditandai, Integrasi Qubisa (Superadmin), label "Dibuat oleh Qubisa" | Selesai (2026-12-10, [[2026-12-10-integrasi-qubisa]]) |
| Analitik Katalog Qubisa: kursus dipakai, penagihan, pendapatan, pertumbuhan peserta, keterisian kelas, hasil belajar, sebaran, kondisi katalog; Unduh data | Selesai (2026-12-10, [[2026-12-10-analitik-katalog-qubisa]]) |
| Catatan user Fase 1: Superadmin, User & Role Management (Master Role, request role, undangan, signup, arsip), sinkronisasi hanya SAP, Assessment dan leaderboard dihapus, wallet pakai entitas | Selesai (2026-11-18, [[2026-11-18-catatan-user-dan-fase-1]]) |
| Catatan user Fase 2: beranda peserta baru (Kursus Pilihan, baris kursus, lanjutan), Jelajah dengan dropdown + Kursus saya, pilihan batch, kepemilikan otomatis peserta target, versi mobile peserta | Selesai (2026-11-18) |
| Beranda personal (minat, jabatan, jabatan berikutnya), Perkembangan Saya (LH, karier, keahlian, KPI, sertifikat, CV) | Selesai (2026-11-18, [[2026-11-18-beranda-personal-dan-perkembangan-saya]]) |
| Data nyata saja: kategori = rumpun jabatan, filter fungsi/organisasi, minat dari aspirasi, fitur tanpa sumber diberi catatan | Selesai (2026-11-19, [[2026-11-19-data-nyata-rumpun-dan-minat-aspirasi]]) |
| Catatan user Fase 3: batch = kelas (form satu halaman), permintaan kursus Admin → Vendor, Analytics halaman pertama, dashboard laporan | Selesai (2026-11-19, [[2026-11-19-fase-3-analytics-dan-permintaan-kursus]]) |
| Dashboard LMS (pengganti Learning Analytics): filter periode, entitas, pegawai, kursus; perbandingan periode | Selesai (2026-11-19, [[2026-11-19-dashboard-lms]]) |
| Kursus: "Tampil untuk siapa" (rumpun, fungsi) dan pratinjau baris beranda | Selesai (2026-11-25, [[2026-11-25-tampil-untuk-siapa]]) |
| Kursus buatan Admin dengan penyelenggara Vendor dikirim sebagai permintaan (2 langkah), Vendor boleh mengubah | Selesai (2026-11-25, [[2026-11-25-kursus-vendor-sebagai-permintaan]]) |
| Catatan user Fase 4: Master Vendor (tipe, masa berlaku, Aktif/Freeze/Nonaktif), Vendor "Kerjakan sendiri"; menu Tugas Saya (permintaan + materi) untuk Vendor, Admin Corpu, Superadmin | Selesai (2026-11-19, [[2026-11-19-fase-4-master-vendor-dan-subcon]]) |
| Beranda Portaverse (`/`): kartu modul KMS–EM, statistik, agenda, pemberitahuan, proses kursus; pemilih peran di `/masuk` | Selesai (2026-12-07, [[2026-12-07-beranda-portaverse]]) |
| Analitik peserta (Beranda, Pengembangan Saya: Dashboard, Mandatori, Fundamental, Rekomendasi, General, Sertifikat; General sejak 2026-12-09) dan Dashboard Tim Saya untuk atasan | Selesai (2026-12-08, [[2026-12-08-analitik-grafik-dan-unduh-data]]) |
| Manajemen Kompetensi: kamus kompetensi, pemetaan ke fungsi jabatan (rumpun ikut), Inti/Kepemimpinan semua fungsi; Pusat + SA kelola, Entitas lihat; saran kompetensi di form kelas | Selesai (2026-12-09, [[2026-12-09-manajemen-kompetensi]]) |
| Video singkat di Beranda peserta: ulasan peserta, Kelola Video Admin Corpu/Vendor, sasaran entitas/rumpun, masa tayang, kompres di browser (1 GB → maks. 50 MB, maks. 1 menit) | Selesai (2026-12-09, [[2026-12-09-video-singkat]], [[2026-12-09-kompres-video-singkat]]); sejak 2026-12-28 video peserta dan Vendor perlu persetujuan |
| Video materi chapter: kompres di browser sebelum diunggah (asli sampai 2 GB; hasil < 100 MB bila bisa, maks. 200 MB selama masih tajam; video panjang boleh lebih; resolusi dan durasi tetap) | Selesai (2026-12-09, [[2026-12-09-kompres-video-materi]]) |
| Grafik beragam (garis, donat, pai, radar, corong, meteran) dan "Unduh data" di Dashboard LMS, Analitik sertifikat, Analitik wallet, Dashboard Tiket | Selesai (2026-12-08, [[2026-12-08-analitik-grafik-dan-unduh-data]]) |
| Semua Kursus: dashboard di atas tabel (ringkasan + grafik) dan status Freeze/Arsipkan untuk kursus dan kelas (alasan wajib) | Selesai (2026-12-09, [[2026-12-09-freeze-dan-dashboard-semua-kursus]]) |
| Semua Kursus: memuat pengajuan kursus dan kelas, filter Status kursus dan filter Kelas (pengajuan kelas baru, materi) | Selesai (2026-12-10, [[2026-12-10-semua-kursus-memuat-pengajuan]]) |
| Semua Kursus: status Materi belum siap bila belum ada kelas bermateri siap (bukan Terbit) | Selesai (2026-12-10, [[2026-12-10-status-materi-belum-siap]]) |
| Admin mengubah kursus dan kelas terbit tanpa Freeze, termasuk buatan Vendor; Pusat semua kursus, Entitas hanya entitasnya dan turunannya | Selesai (2026-12-09, [[2026-12-09-cakupan-admin-ubah-kursus-terbit]]) |
| Halaman masuk (email + OTP, SSO, lupa kata sandi, status pendaftaran), aktivasi akun pegawai (alur TMS tetap), registrasi undangan eksternal → Review Signup; panel peta dunia Pelindo | Selesai (2026-12-10, [[2026-12-10-masuk-aktivasi-undangan]]) |

## Belum diputuskan

Tanyakan dulu sebelum mengasumsikan salah satu dari ini:

- ~~SPPD: kota kantor, penerbit, penandatangan, arti "BA"~~ → TMS + koreksi Admin; Vendor mengajukan, Admin Corpu menerbitkan; tanda tangan lewat PEO; BA = berita acara per kelas; biaya tetap bila ditolak ([[2026-11-25-keputusan-sppd-lanjutan]])
- ~~Fitur peserta unlimited (kuota tanpa batas)~~ → hanya Individual Wallet, tanpa batas maksimum, minimum tetap ([[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]])
- Server email untuk notifikasi tiket (prototype: Menunggu integrasi)
- Penerima Individual Wallet per NIPP (perubahan di tahun berjalan berlaku langsung, dikonfirmasi user): pegawai yang tidak dipilih boleh di-top up atau tidak (prototype: boleh); unggahan kini Excel .xlsx ([[2026-12-15-penerima-iw-per-nipp]], [[2026-12-15-wallet-satu-per-pemilik-dan-tahun-anggaran]])
- Wallet: sumber daftar Group di Kantor Pusat untuk Group Wallet (prototype: data contoh); arti "tidak menyelesaikan kursus" di analitik IW (prototype: belum berstatus Selesai, termasuk kelas yang masih berjalan); group pengguna Corporate Wallet (prototype: Kantor Pusat dan Regional) ([[2026-12-15-wallet-satu-per-pemilik-dan-tahun-anggaran]])
- Top up Individual Wallet dua tahap (dikonfirmasi user: Pusat = DH/GH lalu Admin Corpu Pusat; anak perusahaan = atasan lalu Admin Corpu Pusat sejak 2026-12-28, [[2026-12-28-jawaban-mom-23-desember]]): sumber data DH/GH (prototype: data atasan contoh) dan pegawai tanpa data atasan (prototype: langsung ke Admin Corpu Pusat) ([[2026-12-16-top-up-iw-dua-tahap]])
- Admin wallet (semua jenis) diatur di Role Management modul TMS: cara LMS membaca penetapan itu dan role TMS mana yang dipakai (prototype: tidak ditampilkan; approver Group Wallet di Tim Saya masih data contoh) ([[2026-12-15-entitas-wallet]])
- Entitas Wallet: apakah pegawai entitas turunan boleh ikut kelas EW induknya dan apakah admin entitas induk boleh mengelola EW turunan (prototype: tidak, hanya melihat); pegawai tanpa data atasan (prototype: langsung ke Admin Corpu entitas); Individual Wallet pegawai anak perusahaan tetap dari anggaran Pusat atau tidak (prototype: ya) ([[2026-12-15-entitas-wallet]])
- Qubisa: biaya Corporate/Group Wallet (prototype: harga Qubisa × kuota), cara peserta masuk ke situs Qubisa, unduh berkas sertifikat, API pembatalan dan jadwal (prototype: Menunggu integrasi) ([[2026-12-10-integrasi-qubisa]])
- Rumusan visi/strategi Pelindo di panel peta halaman masuk dan aturan kata sandi resmi lintas modul (prototype: 12 karakter, kapital, angka, simbol) ([[2026-12-10-masuk-aktivasi-undangan]])
- Kategori kelas (P5, menunggu BPO): definisi dan aturan Corporate Foundation, Leadership, Business & Operational, Functional, Individual Development Program; apakah satu kursus boleh punya kelas dengan kategori berbeda (prototype: boleh); apakah Individual Development Program melekat di kursus atau di rencana pengembangan pribadi (prototype: label kelas). Sudah diputuskan user 2026-12-28: tab Mandatori/Fundamental/Rekomendasi/General diganti lima tab kategori, daftar Fundamental dihapus, kursus sesuai jabatan hanya saran ([[2026-12-28-jawaban-mom-23-desember]], [[2026-12-28-tahap-3-kategori-kelas]])
- SPPD: mekanisme integrasi PEO (termasuk nomor surat) dan Pelindo Travel
- Mekanisme kirim sertifikat Portaverse ke SAP (belum ada, masih diajukan ke pihak terkait; prototype: "Menunggu integrasi")
- ~~Tipe dan masa berlaku Vendor~~ → Internal/Eksternal, tanggal kontrak diisi manual; habis → otomatis Freeze;
  Freeze = login tetap tanpa pekerjaan baru, Nonaktif = tidak bisa login ([[2026-11-19-fase-4-master-vendor-dan-subcon]])

- ~~Sumber data prototype~~ → data tiruan di localStorage
  ([[2026-11-12-lingkup-awal-dan-dasar-prototype]])
- Hal yang tidak boleh diubah dari LMS lama (aturan bisnis, role wajib,
  tahapan approval yang diwajibkan regulasi)
- Ukuran berhasil prototype (mis. jumlah langkah, waktu pengisian)
- Persetujuan mana pada flow lama yang boleh dihapus atau digabung. Sudah
  diputuskan untuk prototype: review + publikasi digabung; kelas baru hanya
  direview bagian kelasnya. Rantai pengadaan, persetujuan peserta, dan BAST
  belum diputuskan.
- ~~Freeze/Arsip: arsip permanen atau tidak, harga dan pembayaran saat Freeze, kelas baru di kursus Freeze~~ → arsip tetap bisa dipulihkan; harga dan pembayaran boleh diubah saat Freeze, termasuk yang sudah disetujui (saldo dikembalikan penuh dan otomatis, kecuali kelas yang sudah selesai: saldo tidak dikembalikan, jadwal dan isian pembayarannya terkunci); metode pembayaran terkunci bila kelas sudah punya peserta; tidak ada kelas baru di kursus Freeze dari Vendor, Subcon, maupun Admin, dan pengajuan kelas yang menunggu review ditahan ([[2026-12-09-freeze-dan-dashboard-semua-kursus]])
- Apakah pre-test ikut menentukan Sertifikat Kelulusan (prototype: hanya bila
  diberi batas nilai)
- Apakah materi terkunci untuk Subcon setelah dikirim ke Vendor (prototype: ya)
- ~~Siapa menilai soal essay dan unggah file~~ → Vendor penyelenggara dan Admin Corpu menilai di sistem, nama trainer dipilih penilai (2026-12-09, [[2026-12-09-fitur-lanjutan-dari-selisih-v2]]; menggantikan "penilaian manual di luar sistem" di [[2026-11-19-struktur-tabel-v3]])
- Aturan wallet saat Admin/Vendor menambah, mengeluarkan, atau memindahkan peserta (prototype: pengembalian penuh kecuali kelas selesai; pindah = kembalikan harga lama, potong harga tujuan; metode pembayaran harus sama) — menunggu BPO ([[2026-12-09-fitur-lanjutan-dari-selisih-v2]])
- Definisi pemasukan Subcon (prototype: Harga Subcon × peserta kelas berjalan/selesai, lumpsum sekali per kelas, Corporate Wallet Rp 0) dan siapa atasan yang menjadi approver Group Wallet (prototype: data contoh)
- ~~Siapa mengelola data penandatangan sertifikat~~ → Admin Corpu lewat menu Penandatangan. Sejak 2026-12-07 tanda tangan berupa QR Code otomatis, jadi undangan ke pemilik dan PIN di [[2026-11-17-wallet-analytics-unduhan-tanda-tangan]] tidak berlaku lagi
- ~~Persetujuan approver GH/DH atas pemotongan saldo wallet~~ → saldo ditahan saat kelas terbit; Corporate Wallet disetujui Admin Corpu Pusat; Group Wallet cukup satu approver (GH atau DH); pendaftaran peserta kelas Group Wallet: dua tahap GH/DH lalu Admin Corpu ([[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]])
- Isi pilihan "Modul" di assessment (prototype: LMS, KMS, TMS, Performance, EM) dan
  apakah admin juga bisa menjadi responden (prototype: Pegawai, Vendor, Subcon)
- Sumber data jumlah pegawai per grup/jabatan untuk Target Wajib Kelas (prototype: data contoh)
- Kompetensi: ~~perlu unggah Excel seperti LMS lama atau tidak~~ → ya, kompetensi ditambah dan diperbarui lewat unggah Excel ([[2026-12-28-tahap-2-mom-23-desember]]); syarat kompetensi per jabatan (`tb_competency_requirement`) dikelola di menu Kompetensi atau tidak ([[2026-12-09-manajemen-kompetensi]])
- Lampiran penagihan per kelas: dokumen yang benar-benar diminta P2P (prototype: satu Excel berisi Ringkasan, Peserta, Kehadiran, Penyelesaian; total = harga × peserta Sedang berjalan atau Selesai), menunggu BPO ([[2026-12-28-tahap-2-mom-23-desember]])
- ~~Sumber data jenjang karier, keahlian, KPI~~ → hanya data yang ada di BE; jalur karier, level keahlian, KPI ↔ kursus belum ada sumbernya ([[2026-11-19-data-nyata-rumpun-dan-minat-aspirasi]]). LH tidak punya target
- ~~Tempat menyimpan minat peserta~~ → tabel baru; aspirasi dipakai sebagai isian awal ([[2026-11-19-struktur-tabel-v3]])
- ~~Struktur tabel LMS~~ → modul redesign memakai tabel baru `tb_lms_v3_*`, modul lain tetap tabel lama; draft pengajuan JSON (sementara); `waiting shregap` = menunggu Corpu, `waiting stakeholder` = menunggu DH/GH ([[05-rekomendasi-struktur-tabel]], [[2026-11-19-struktur-tabel-v3]])
- Trainer: `tb_lms_v3_trainer` dengan ID dari `tb_lms_trainer` (tafsiran, perlu dikonfirmasi)
- Kelas terbit diubah Admin (peserta terdaftar diberi tahu saat jadwal/lokasi berubah, dikonfirmasi user): notifikasi ke Vendor tiap perubahan perlu atau tidak (prototype: ya) ([[2026-12-09-cakupan-admin-ubah-kursus-terbit]])
- Jam mengajar trainer untuk kelas berlaku selamanya ([[2026-11-25-kelas-berlaku-selamanya]])
- Aturan mutasi pegawai untuk target kelas (usulan di dokumen 05 bagian 9)
- Permintaan kelas (`tb_lms_class_request`) dan persetujuan PIC tetap dipakai atau tidak
- ~~Persetujuan DH/GH (`waiting stakeholder`)~~ → persetujuan pembayaran wallet ([[2026-11-19-keputusan-struktur-tabel-awal]])
- ~~Siapa mengatur daftar kurasi beranda dan banner~~ → Corpu Pusat dan Entitas; tanpa banner; PICA dan talenta diatur manual ([[2026-11-25-atur-rekomendasi]])
- ~~Draft Vendor yang belum dikirim terlihat Admin Corpu di Semua Kursus atau tidak~~ → disembunyikan ([[2026-12-10-semua-kursus-memuat-pengajuan]])
- ~~Kursus berstatus Materi belum siap: tampil di katalog atau disembunyikan~~ → tetap tampil dan bisa didaftari ([[2026-12-10-status-materi-belum-siap]])

## Struktur repo

```
docs/
├── context.md, progress.md, decisions/   memori proyek
├── 01–06_*.md                            dokumentasi modul LMS lama
├── ANALISIS_KEBUTUHAN_ENHANCEMENT_PORTAVERSE_2025.md
├── Qubisa_Integration_Overview.md, qubisa-integration.md
└── Docs-LMS-Old/
    ├── File MD/           diagram versi teks (sumber utama)
    ├── Bispro/            proses bisnis 1–7 + peta LMS (PNG)
    ├── Activity Diagram/  activity diagram 1–9 (PNG)
    ├── Sequence/          sequence diagram (PNG)
    └── Use Case/          use case 1–7 (PNG)
```

## Istilah

- **CRPU / Corpu:** Corporate University; admin pengelola kursus
- **SA:** Superadmin
- **SBCN / Subcon:** subkontraktor vendor yang menyiapkan materi dan trainer
- **BAST:** Berita Acara Serah Terima
- **Batch:** periode penyelenggaraan sebuah kursus
- **Evaluasi Level 1:** evaluasi yang diisi peserta setelah kursus
- **Evaluasi Level 3:** penilaian atasan atas peningkatan peserta, dilakukan
  pada waktu yang ditentukan Corpu/Vendor saat pembuatan kursus
- **Wallet:** saldo untuk membayar kursus (individual, group, entitas, corporate). Group Wallet = Group di Kantor Pusat PT Pelabuhan Indonesia; Entitas Wallet = anak perusahaan. Tiap pemilik punya satu wallet, anggarannya dibedakan per tahun
- **Qubisa:** penyedia kursus eksternal yang diintegrasikan ke LMS
- **SSO:** Single Sign-On
- **BRD:** Business Requirements Document
- **FGD:** Forum Group Discussion