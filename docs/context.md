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
| Kode LMS-v2 (lama) | `/Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend` | Hanya dibaca sebagai referensi; jangan diubah |
| Kode LMS v1 (lama) | `/Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-frontend` | Hanya dibaca sebagai referensi; jangan diubah |
| Prototype yang sudah tayang | https://poraverse-lms-v3.vercel.app/ | Prototype Vite ini; proyek Vercel `poraverse-lms-v3`, otomatis deploy dari `main` repo Poraverse-LMS-V3 (sejak 2026-11-17) |
| Prototype acuan Next.js | https://enhancement-lms.vercel.app/ | Proyek `Enhancement-LMS-V2-Nextjs`, bukan prototype ini |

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
| Corpu: atur kurasi beranda (Atur Rekomendasi) dan banner | Belum |
| Sertifikat: terbit lintas kanal, sinkronisasi, rekap Desember, template kanvas, verifikasi unggahan pegawai (semua POV) | Selesai (2026-11-16) |
| Trainer: profil, keahlian 1–10, riwayat mengajar; banyak trainer per kelas | Selesai (2026-11-16) |
| Assessment: builder 4 langkah, hasil dan analisis, pengisian peserta/Vendor/Subcon | Selesai (2026-11-16) |
| Subcon: Tugas Saya, penyusun chapter/pre-test/post-test, kirim ke Vendor | Selesai (putaran 2) |
| Vendor: Review Materi (ubah langsung, konfirmasi), materi tanpa Subcon | Selesai (putaran 2) |
| Trainer: internal/eksternal, verifikasi CRPU, Direktori Trainer | Selesai (putaran 2) |
| Corpu Pusat/Entitas dengan cakupan hirarki entitas (admin, Vendor, Subcon) | Selesai (putaran 3) |
| Admin: buat/ubah/arsip kursus dan kelas, materi semua kelas, Vendor, Subcon, trainer, peserta | Selesai (putaran 3) |
| Vendor menyusun chapter dan tes di pengajuan (tetap disetujui Corpu) | Selesai (putaran 3) |
| Manajemen Wallet (wallet pembayar kelas), Learning Analytics, Download Management, Manajemen Tanda Tangan (PIN, dipakai di template) | Selesai (2026-11-17) |
| Editor template sertifikat berbasis komponen seperti prototype acuan (data dinamis dari database) | Selesai (2026-11-16) |
| Atribut kelas lengkap LMS lama + validasi/kondisi, Target Wajib Kelas dan wallet di sisi peserta | Selesai (2026-11-16) |
| Penilaian essay/unggah oleh trainer, profil Subcon, struktur entitas dan akun admin (Superadmin) | Belum |
| BAST, pengadaan, Evaluasi Level 3, Qubisa, notifikasi | Belum |

## Belum diputuskan

Tanyakan dulu sebelum mengasumsikan salah satu dari ini:

- ~~Sumber data prototype~~ → data tiruan di localStorage
  ([[2026-11-12-lingkup-awal-dan-dasar-prototype]])
- Hal yang tidak boleh diubah dari LMS lama (aturan bisnis, role wajib,
  tahapan approval yang diwajibkan regulasi)
- Ukuran berhasil prototype (mis. jumlah langkah, waktu pengisian)
- Persetujuan mana pada flow lama yang boleh dihapus atau digabung. Sudah
  diputuskan untuk prototype: review + publikasi digabung; kelas baru hanya
  direview bagian kelasnya. Rantai pengadaan, persetujuan peserta, dan BAST
  belum diputuskan.
- Apakah pre-test ikut menentukan Sertifikat Kelulusan (prototype: hanya bila
  diberi batas nilai)
- Apakah materi terkunci untuk Subcon setelah dikirim ke Vendor (prototype: ya)
- Siapa menilai soal essay dan unggah file (prototype: tidak dinilai, dihitung
  dikerjakan)
- ~~Siapa mengelola data penandatangan sertifikat~~ → Admin Corpu lewat Manajemen Tanda Tangan, pemilik mengisi sendiri lewat undangan + PIN ([[2026-11-17-wallet-analytics-unduhan-tanda-tangan]])
- ~~Persetujuan approver GH/DH atas pemotongan saldo wallet~~ → saldo ditahan saat kelas terbit; Corporate Wallet disetujui Admin Corpu Pusat; Group Wallet cukup satu approver (GH atau DH)
- Isi pilihan "Modul" di assessment (prototype: LMS, KMS, TMS, Performance, EM) dan
  apakah admin juga bisa menjadi responden (prototype: Pegawai, Vendor, Subcon)
- Sumber data jumlah pegawai per grup/jabatan untuk Target Wajib Kelas (prototype: data contoh)
- Siapa mengatur daftar kurasi beranda (Pilihan Pelindo, Wajib, Fundamental)
  dan banner; sumber data PICA dan sistem talenta (prototype: data contoh)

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
- **Wallet:** saldo untuk membayar kursus (individual, group, corporate)
- **Qubisa:** penyedia kursus eksternal yang diintegrasikan ke LMS
- **SSO:** Single Sign-On
- **BRD:** Business Requirements Document
- **FGD:** Forum Group Discussion