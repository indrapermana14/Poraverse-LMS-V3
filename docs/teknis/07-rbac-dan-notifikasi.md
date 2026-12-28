---
type: dokumentasi-teknis
tanggal: 2026-11-26
status: draft untuk tim developer
---

# 07. Mapping RBAC dan matriks notifikasi

Bagian dari [[README|dokumentasi teknis]]. Model hak akses (Tipe Role → Master
Role → Menu/Sub Menu/Permission) dijelaskan di
[[01-arsitektur-dan-aktor#3. Model hak akses]]; dokumen ini merinci isinya.

Sumber: prototype per 2026-11-26, termasuk perubahan Manajemen Trainer yang
belum di-commit saat dokumen ini ditulis.

| Bagian | File |
|---|---|
| Izin bawaan per Tipe Role | `src/data/accessApi.js` (`ROLES`, `FEATURES`, `defaultAccess`) |
| Menu per peran | `src/layouts/navConfig.js`, penyaring `usePermissions` (`src/data/hooks.js`) |
| Cakupan data | `scopeFor`, `inScope` (`src/data/rules.js`) |
| Notifikasi aksi | semua pemanggilan `notify()` di `src/data/*Api.js` dan `api.js` |
| Pengingat terjadwal | `src/data/reminders.js` |
| Email tiket | `send()` di `src/data/ticketApi.js` |

Tanda ⚠️ = belum diputuskan atau tafsiran prototype, perlu dikonfirmasi.

---

## Bagian A. RBAC

### A1. Tipe Role

| Tipe Role | Kode Master Role | Jenis akun | Entitas | Area | Cakupan data |
|---|---|---|---|---|---|
| Super Admin | `HO_SuperAdmin` | Pegawai | Otomatis Pusat | `/admin` + semua `/crpu` | Semua entitas |
| Admin Corpu Pusat | `HO_Admin_LMS` | Pegawai | Otomatis Pusat | `/crpu` | Semua entitas |
| Admin Corpu Entitas | `{ENTITAS}_Admin_LMS` | Pegawai | Dipilih | `/crpu` | Entitasnya + turunannya |
| Atasan | `{ENTITAS}_Atasan_LMS` | Pegawai | Dipilih | `/belajar` + `/tim` | Bawahan langsung (dari TMS) |
| Vendor | `Vendor_LMS` | Mitra (eksternal) | Lintas entitas | `/vendor` | Pengajuan, kursus, kelas, Subcon miliknya |
| Subcon | `Subcon_LMS` | Mitra (eksternal) | Lintas entitas | `/subcon` | Kelas yang ditugaskan + portofolionya |
| Trainer | `Trainer_LMS` | Otomatis: pegawai (dari NIPP) atau eksternal (undangan) | – | `/trainer` | Kelas yang diajar, ulasan tanpa nama, dan profil sendiri |
| User (Peserta) | `USER` | Pegawai | – | `/belajar` | Kelas publik + kelas yang menargetkan dirinya |

Aturan pemberian role:
- Setiap pegawai internal **selalu** punya role `USER`; role lain ditambahkan di atasnya.
  Admin dan Atasan tetap bisa belajar sebagai peserta.
- Role Mitra (Vendor, Subcon) hanya untuk akun eksternal; role Pegawai hanya untuk akun internal.
- Akun Vendor/Subcon dipilih dari daftar user, karyawan internal atau user eksternal (2026-12-28). User eksternal boleh belum terikat mitra; karyawan yang menjadi akun mitra tetap punya role pegawainya. Akun mitra terikat ke satu Vendor atau Subcon (`vendorId`/`subconId`) dengan peran PIC utama atau Anggota; role-nya otomatis, tidak lewat Assign Role. Vendor/Subcon Internal boleh beberapa akun, Eksternal hanya satu akun aktif (pengganti yang menerima undangan otomatis menonaktifkan akun lama). Aturan: `partnerAccountApi.js`.
- Role Trainer (2026-12-22) tidak diberikan manual. Internal: NIPP pegawai ada di tabel trainer, dihitung saat dibaca. Eksternal: akun dari undangan menyimpan `trainerId`, tanpa Review Signup. Aturan: `trainerAccountApi.js`, `trainerOfUser` di `rules.js`.
- Menu dan izin efektif = **gabungan** izin semua Master Role milik user.
- Superadmin selalu lolos pengecekan izin dan tidak bisa mencabut role Super Admin
  atau mengarsipkan akunnya sendiri.

### A2. Matriks izin per fitur

Isi = izin bawaan saat Master Role dibuat dari Tipe Role. Superadmin bisa mengubah
izin tiap Master Role di User & Role Management.

**L** Lihat · **B** Buat · **U** Ubah · **S** Setujui · **D** Unduh · **–** tidak ada akses

| Fitur (Sub Menu) | Kode izin | Super Admin | Corpu Pusat | Corpu Entitas | Atasan | Vendor | Subcon | User |
|---|---|---|---|---|---|---|---|---|
| **Pembelajaran** |||||||||
| Jelajah dan katalog kursus | `learn.explore` | L | L | L | L | L | L | L |
| Kursus Saya dan ruang belajar | `learn.mine` | L | L | L | L | – | – | L |
| Sertifikat saya | `learn.certificate` | LD | LD | LD | LD | LD | LD | LD |
| Akses role saya (ajukan role) | `learn.roleaccess` | LB | LB | LB | LB | – | – | LB |
| Review request role tim | `team.review` | LS | – | – | LS | – | – | – |
| **Pembuatan konten** |||||||||
| Pengajuan kursus dan kelas | `course.submission` | LBU | – | – | – | LBU | – | – |
| Antrean review pengajuan | `course.review` | LS | LS | LS | – | – | – | – |
| Kursus dan kelas | `course.manage` | LBU | LBU | LBU | – | L | – | – |
| Materi kelas (chapter dan tes) | `content.material` | LBUS | LU | LU | – | LBUS | LBU | – |
| Permintaan kursus ke Vendor | `course.request` | LS | LS | LS | – | LS | – | – |
| **Mitra dan pengajar** |||||||||
| Vendor | `partner.vendor` | LBU | LBU | LBU | – | – | – | – |
| Subcon | `partner.subcon` | LBU | LBU | LBU | – | LBU | – | – |
| Manajemen Trainer | `trainer` | LBU | LBU | L | – | LBU | LBU | – |
| **Operasional** |||||||||
| Sertifikat dan template | `certificate` | LBUD | LBUD | LBUD | – | LBUD | L | – |
| Manajemen Wallet | `wallet` | LBUSD | LBUSD | LBUSD | – | – | – | – |
| Manajemen tanda tangan | `signature` | LBU | LBU | LBU | – | – | – | – |
| Persetujuan (peserta, top up, sertifikat) | `approval` | LS | LS | LS | – | – | – | – |
| Kelola tiket bantuan | `help.ticket` | LUD | LUD | LUD | – | – | – | – |
| Kelola tutorial dan tanya jawab | `help.content` | LBU | LBU | – | – | – | – | – |
| **Data** |||||||||
| Learning Analytics / Dashboard | `analytics` | L | L | L | – | L | – | – |
| Unduhan dan laporan | `download` | LD | LD | LD | – | LD | – | – |
| **Administrasi** |||||||||
| User & Role Management | `admin.userrole` | LBUSD | – | – | – | – | – | – |
| Sinkronisasi SAP | `admin.sync` | LB | – | – | – | – | – | – |

Catatan:
- Role Trainer (tidak ada kolomnya di tabel) hanya punya: `teach.class` L, `teach.review` L, `teach.profile` LU. Menunya Dashboard, Jadwal Mengajar, Ulasan Peserta, dan Profil Saya. Trainer tidak mengisi absensi, menilai tes, atau mengelola peserta. Perubahan keahliannya disetujui Admin Corpu Pusat atau Superadmin; Admin Corpu Entitas tidak melihat antreannya. Trainer menulis di forum kelas dan chapter yang ia ajar (bertanda Trainer), tetapi tidak menyembunyikan tulisan orang lain dan tidak menulis di forum kursus.
- Kolom Atasan menampilkan izin Master Role Atasan saja; di praktiknya Atasan juga
  memegang `USER`, jadi izin Pembelajarannya sama dengan User.
- Fitur tanpa izin khusus dan terbuka untuk semua peran yang login: lonceng
  notifikasi, Panduan, Tanya Jawab, dan **kirim tiket bantuan**.
- Menu **Tim Saya** (`/tim`: Evaluasi Level 3, izin SPPD, permintaan role, bawahan) tampil berdasarkan
  Tipe Role Atasan, bukan kode izin. ⚠️ Perlu kode izin sendiri (mis. `team.manage`)
  bila produk ingin mengaturnya lewat Master Role.

### A3. Peran → menu

| Menu | Kode izin | Super Admin | Corpu Pusat | Corpu Entitas | Vendor | Subcon |
|---|---|---|---|---|---|---|
| Dashboard | `analytics` / – | ✓ (`/admin`) | ✓ | ✓ | ✓ | – |
| Tugas Saya (permintaan + materi) | – | ✓ | ✓ | ✓ | ✓ | ✓ (`content.material`) |
| Antrean Review | `course.review` | ✓ | ✓ | ✓ | – | – |
| Pengajuan Saya, Ajukan Baru | `course.submission` | – | – | – | ✓ | – |
| Kursus dan Kelas (Semua Kursus, Buat Kursus, Atur Rekomendasi) | `course.manage` | ✓ | ✓ | ✓ | Kursus Saya (lihat) | – |
| Portofolio | `content.material` | – | – | – | – | ✓ |
| Mitra: Vendor, Subcon | `partner.vendor` | ✓ | ✓ | ✓ | Subcon Saya (`partner.subcon`) | – |
| Manajemen Trainer | `trainer` | ✓ | ✓ | ✓ (lihat saja) | ✓ | ✓ |
| Sertifikat | `certificate` | ✓ | ✓ | ✓ | ✓ | ✓ |
| Wallet | `wallet` | ✓ | ✓ | ✓ | – | – |
| Tanda Tangan | `signature` | ✓ | ✓ | ✓ | – | – |
| Laporan | `download` | ✓ | ✓ | ✓ | ✓ | – |
| Persetujuan | `approval` | ✓ | ✓ | ✓ | – | – |
| Bantuan: Kelola Tutorial | `help.content` | ✓ | ✓ | – | – | – |
| Bantuan: Kelola Tanya Jawab / Tiket, Dashboard Tiket | `help.ticket` | ✓ | ✓ | ✓ (tiket entitasnya) | – | – |
| User & Role Management | `admin.userrole` | ✓ | – | – | – | – |
| Sinkronisasi SAP | `admin.sync` | ✓ | – | – | – | – |

Sisi peserta (`/belajar`): Beranda (`learn.explore`), Perkembangan Saya
(`learn.certificate`), Akses role (`learn.roleaccess`), Tim Saya (Atasan).

### A4. Aturan akses di luar matriks

Izin menu saja tidak cukup; backend juga harus mengecek aturan berikut.

| Aturan | Berlaku untuk | Sumber |
|---|---|---|
| Data dibatasi cakupan entitas: Pusat dan Superadmin semua, Entitas hanya dirinya + turunannya | Semua aksi admin | `scopeFor`, `inScope` |
| Vendor hanya melihat dan mengubah pengajuan, kursus, kelas, dan Subcon miliknya | Vendor | `scopeFor` |
| Subcon hanya melihat kelas yang ditugaskan kepadanya | Subcon | `scopeFor` |
| Vendor **Freeze**: tetap login dan menyelesaikan kelas berjalan, tetapi tidak bisa mengajukan, menerima permintaan, atau menambah Subcon. **Nonaktif**: tidak bisa login. Berlaku juga untuk Subcon di bawahnya | Vendor, Subcon | `VENDOR_STATUS_EFFECT` ([[2026-11-19-fase-4-master-vendor-dan-subcon]]) |
| Masa berlaku Vendor habis → otomatis Freeze; dibuka lagi bila tanggal diperpanjang | Vendor | `vendorMaster.js` |
| Corpu tidak mengubah isi pengajuan Vendor; hanya catatan, minta revisi, tolak, atau setujui dan terbitkan | Admin Corpu | [[2026-11-13-crpu-akses-admin-penuh]] |
| Menolak apa pun wajib beralasan, minimal 10 huruf | Semua penolakan | `MIN_REASON` ([[2026-11-25-penolakan-dan-notifikasi]]) |
| Kelas terbit terkunci; pengecualian hanya "Ganti wallet" setelah pembayaran ditolak | Admin, Vendor | [[2026-11-25-kelas-terbit-terkunci]] |
| Materi terkunci untuk Subcon setelah dikirim ke Vendor ⚠️ | Subcon | `context.md` (belum diputuskan) |
| Corporate Wallet, keputusan pembayaran CW, saldo awal Individual Wallet hanya Corpu Pusat (dan Superadmin) | Admin Corpu | [[2026-11-25-aturan-cw-gw]], [[2026-11-19-superadmin-akses-penuh]] |
| Group Wallet cukup satu approver (GH atau DH) | Approver wallet | `context.md` |
| Kelas Individual Wallet langsung terdaftar bila saldo cukup; persetujuan admin hanya untuk peserta di luar target CW/GW | Peserta | [[2026-11-25-iw-tanpa-persetujuan]] |
| Atasan hanya menilai dan memberi izin SPPD untuk bawahannya (relasi dari TMS) | Atasan | [[2026-11-25-evaluasi-level-3]] |
| Permintaan role: pegawai → Atasan (Tim Saya) → Superadmin; satu permintaan aktif per user; langkah Atasan hanya oleh atasan pemohon | User, Atasan, Superadmin | `requestRole`, `decideRoleRequest`, `TeamRoleTab.jsx` |
| Tiket entitas lain tidak bisa dibuka Admin Entitas | Admin Corpu Entitas | [[2026-11-26-tiket-tutorial-tanya-jawab]] |
| Trainer tidak lagi diverifikasi Corpu; Corpu Entitas hanya melihat trainer | Admin Corpu, Vendor, Subcon | `accessApi.js` (perubahan Manajemen Trainer 2026-11-26, sedang dikerjakan) |

---

## Bagian B. Matriks notifikasi

### B1. Kanal dan cara alamat penerima

| Kanal | Status prototype | Usulan untuk produk ⚠️ |
|---|---|---|
| **Lonceng** (in-app, per kategori) | Dibangun untuk semua event di bawah | Tetap untuk semua event |
| **Push** (web push / aplikasi Portaverse) | Belum dibuat | Hanya event bertanda **Tindakan**, ditambah hasil keputusan untuk pengaju (disetujui/ditolak). Event Info lain cukup di lonceng supaya tidak bising |
| **Email** | Hanya tiket, undangan akun, dan keputusan pendaftaran akun (status "Menunggu integrasi") | Tiket, akun, dan event **Tindakan** untuk Mitra (Vendor/Subcon), karena mereka tidak membuka Portaverse setiap hari |

Penerima ditulis sebagai alamat, lalu backend memecahnya ke user:

| Alamat | Artinya |
|---|---|
| `user` | Satu user tertentu (peserta, atasan, pemohon role, pemilik tanda tangan) |
| `vendor:<id>` | Semua akun Vendor tersebut |
| `subcon:<id>` | Semua akun Subcon tersebut |
| `admin:<entitas>` | Admin di **tingkat terdekat yang punya admin**: entitas itu sendiri, lalu induknya, sampai Pusat. Contoh: kabar PMT ke Admin SPMT bila PMT tidak punya admin; kabar SPSL (tanpa admin) ke Admin Corpu Pusat dan Superadmin. Pusat tidak lagi menerima kabar entitas yang punya admin sendiri; antreannya tetap bisa dilihat (`adminLevelOf`, `notify.js`) |

Status baca, sematkan, dan hapus disimpan per user, karena satu notifikasi bisa
dibaca banyak orang ([[2026-11-25-notifikasi-per-kategori]]). Setiap notifikasi
membawa tautan ke halaman tempat aksinya dikerjakan.

Sifat: **Tindakan** = penerima perlu melakukan sesuatu · **Info** = pemberitahuan hasil.
Kolom P = usulan push, E = usulan email.

### B2. Pengajuan dan permintaan kursus

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-01 | Admin mengirim permintaan kursus | Vendor | Permintaan kursus baru | Tindakan | ✓ | ✓ |
| N-02 | Admin membatalkan permintaan | Vendor | Permintaan kursus dibatalkan Admin | Info | | |
| N-03 | Subcon mengirim usulan kursus (baru / kirim lagi) | Vendor | Usulan kursus baru dari Subcon | Tindakan | ✓ | ✓ |
| N-04 | Subcon membatalkan usulan | Vendor | Usulan kursus dibatalkan Subcon | Info | | |
| N-05 | Vendor menerima permintaan / usulan | Admin pengaju atau Subcon pengusul | Permintaan/Usulan kursus diterima Vendor | Info | ✓ | |
| N-06 | Vendor menolak permintaan / usulan (alasan) | Admin pengaju atau Subcon pengusul | Permintaan/Usulan kursus ditolak Vendor | Info | ✓ | ✓ (Subcon) |
| N-07 | Vendor mengirim pengajuan / revisi | `admin:<entitas tujuan>` | Pengajuan menunggu review / Revisi dikirim ulang | Tindakan | ✓ | |
| N-08 | Vendor menarik kembali atau membatalkan pengajuan | `admin:<entitas tujuan>` | Ditarik kembali / Dibatalkan | Info | | |
| N-09 | Admin meminta revisi | Vendor | Pengajuan perlu direvisi | Tindakan | ✓ | ✓ |
| N-10 | Admin menolak pengajuan (alasan) | Vendor + pengaju permintaan/usulan asal | Pengajuan ditolak Admin Corpu | Info | ✓ | ✓ |
| N-11 | Admin menyetujui dan menerbitkan | Vendor + pengaju permintaan/usulan asal | Pengajuan disetujui dan terbit / Kursus dari usulan Anda masuk portofolio | Info | ✓ | ✓ |
| N-12 | Vendor membuat pengajuan dari portofolio Subcon | Subcon | Kelas portofolio Anda dipakai untuk pengajuan | Info | | |

### B3. Kursus dan kelas (sisi pengelola)

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-13 | Kelas terbit, ada Subcon dan materi belum siap | Subcon | Tugas materi baru | Tindakan | ✓ | ✓ |
| N-14 | Kelas terbit dengan pembayaran CW/GW, atau wallet pembayar diganti | CW: `admin:e0` (Corpu Pusat). GW: `admin:<entitas wallet>`, judul menyebut approver GH/DH ⚠️ | Pembayaran kelas menunggu persetujuan | Tindakan | ✓ | |
| N-15 | Admin membuat dan menerbitkan kelas, penyelenggara Vendor | Vendor | Kelas baru diterbitkan Admin | Info | | ✓ |
| N-16 | Admin mengubah info kursus milik Vendor | Vendor | Info kursus diubah Admin | Info | | |
| N-17 | Kursus/kelas diarsipkan atau dipulihkan | Vendor + peserta yang sedang belajar | Kursus/Kelas diarsipkan, Anda tetap bisa menyelesaikannya | Info | | |
| N-18 | Admin menambah kursus ke daftar kurasi beranda | Peserta sasaran | Kursus wajib baru untuk Anda / Kursus baru di {daftar} | Info | ✓ (Wajib) | |

### B4. Materi

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-19 | Subcon mengirim materi | Vendor (kursus Vendor) atau `admin:<entitas>` (kursus Corpu) | Materi menunggu konfirmasi | Tindakan | ✓ | ✓ |
| N-20 | Vendor/Admin mengonfirmasi materi | Subcon | Materi dikonfirmasi | Info | | |
| N-21 | Materi dikonfirmasi | Peserta yang sudah terdaftar | Materi kelas sudah siap | Info | ✓ | |

### B5. Peserta: pendaftaran dan belajar

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-22 | Kelas terbit, peserta target didaftarkan otomatis | Peserta target | Anda terdaftar di kelas wajib | Info | ✓ | ✓ |
| N-23 | Peserta mendaftar di luar target (CW/GW) | `admin:<entitas kursus>` | Pendaftaran menunggu persetujuan | Tindakan | ✓ | |
| N-24 | Peserta mendaftar / membeli (langsung terdaftar) | Peserta | Pendaftaran/Pembelian kursus berhasil | Info | | |
| N-25 | Admin menyetujui / menolak pendaftaran | Peserta | Pendaftaran kelas disetujui / ditolak | Info | ✓ | |
| N-26 | Peserta mengerjakan post-test | Peserta | Post-test lulus / belum lulus, nilai X | Info | | |
| N-27 | Semua chapter, tes, dan penilaian selesai | Peserta | Kursus selesai | Info | | |

### B6. Sertifikat

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-28 | Kursus selesai, sertifikat KH/KL terbit otomatis | Peserta | Sertifikat terbit | Info | ✓ | |
| N-29 | Admin/Vendor menerbitkan sertifikat manual | Peserta | Sertifikat terbit | Info | ✓ | |
| N-30 | Sinkronisasi SAP menarik sertifikat baru | Pegawai pemilik | Sertifikat masuk dari SAP | Info | | |
| N-31 | Pegawai mengunggah sertifikat luar LMS | `admin:<entitas pegawai>` | Sertifikat menunggu persetujuan | Tindakan | ✓ | |
| N-32 | Admin menyetujui / menolak sertifikat unggahan | Pegawai | Sertifikat disetujui, LH ditambahkan / Sertifikat ditolak | Info | ✓ | |

### B7. Wallet

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-33 | Pegawai meminta top up (tahap akhir) | `admin:e0` (Corpu Pusat) | Permintaan top up | Tindakan | ✓ | |
| N-34 | Admin menyetujui / menolak top up | Pegawai | Top up disetujui / ditolak | Info | ✓ | |
| N-35 | Admin menyesuaikan saldo Individual Wallet | Pegawai | Saldo Individual Wallet disesuaikan | Info | | |
| N-36 | Admin menambah saldo CW/GW | `admin:<entitas wallet>` | Saldo wallet ditambahkan | Info | | |
| N-37 | Admin mengaktifkan / menonaktifkan wallet | `admin:<entitas wallet>` | Wallet diaktifkan / dinonaktifkan | Info | | |
| N-38 | Approver menyetujui pembayaran kelas | `admin:<entitas kursus>` | Pembayaran kelas disetujui | Info | | |
| N-39 | Approver menolak pembayaran kelas | `admin:<entitas kursus>` | Pembayaran kelas ditolak, ganti wallet | Tindakan | ✓ | |

### B8. Trainer, Mitra, tanda tangan

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| ~~N-40~~ | ~~Trainer menunggu verifikasi~~ | – | Dihapus: trainer langsung aktif sejak perubahan Manajemen Trainer 2026-11-26 | – | | |
| ~~N-41~~ | ~~Trainer terverifikasi / ditolak~~ | – | Dihapus bersama N-40 | – | | |
| N-42 | Admin mengubah data Vendor | Vendor | Data Vendor Anda diperbarui | Info | | ✓ |
| N-43 | Admin mengubah data Subcon | Vendor induk | Data Subcon diperbarui Admin | Info | | |
| N-44 | Admin menambah Subcon | Vendor induk | Subcon ditambahkan Admin | Info | | |
| N-45 | Vendor menambah Subcon | `admin:<entitas Vendor>` | Subcon baru ditambahkan Vendor | Info | | |
| N-46 | Admin mengaktifkan / menonaktifkan Subcon | Subcon | Akun Subcon diaktifkan / dinonaktifkan | Info | | ✓ |
| N-47 | Admin mengubah status Vendor (Aktif/Freeze/Nonaktif) | Vendor | Status Vendor menjadi … | Info | ✓ | ✓ |
| N-47a | Sistem membekukan Vendor karena masa berlaku habis | Vendor + `admin:<entitas Vendor>` | Status Vendor menjadi Freeze / Vendor dibekukan otomatis | Info | ✓ | ✓ |
| N-48 | Admin mengundang / mengundang ulang pemilik tanda tangan | Pemilik tanda tangan | Anda diundang mengisi tanda tangan | Tindakan | ✓ | ✓ |
| N-49 | Pemilik mengisi tanda tangan dan PIN | `admin:<entitas>` | Tanda tangan sudah diisi pemilik | Info | | |
| N-49a | Kelas terbit dengan trainer, atau trainer baru dipilih di kelas terbit | `trainer:<id>` | Anda ditugaskan mengajar | Info | ✓ | ✓ |
| N-49b | Jadwal atau lokasi kelas terbit diubah | `trainer:<id>` kelas itu | Jadwal / Lokasi kelas diubah | Info | ✓ | ✓ |
| N-49c | Trainer dilepas dari kelas | `trainer:<id>` | Anda tidak lagi mengajar kelas ini | Info | | |
| N-49d | Tulisan trainer di forum kelas/chapter dibalas atau disembunyikan | `trainer:<id>` | Tulisan Anda di forum … dibalas / disembunyikan | Info | | |
| N-49e | Peserta menulis topik baru di forum kelas/chapter (bukan balasan) | `trainer:<id>` semua trainer kelas itu | Tulisan baru dari peserta di forum … | Info | | |
| N-49f | Trainer mengajukan perubahan keahlian (diingatkan lagi bila belum diputuskan) | `admin:e0` | Perubahan keahlian trainer menunggu persetujuan | Tindakan | | |
| N-49g | Perubahan keahlian disetujui atau ditolak (alasan disertakan) | `trainer:<id>` | Perubahan keahlian disetujui / ditolak | Info | | |
| N-49h | Kelas selesai dan keahliannya belum ada di profil trainer | `trainer:<id>` | Keahlian baru ditambahkan ke profil Anda | Info | | |

`trainer:<id>` sampai ke akun trainer eksternal, atau ke pegawai dengan NIPP trainer itu (satu kotak masuk, tampil di Panel Trainer dan portal peserta).

### B9. Akses dan akun

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-50 | Pegawai mengajukan role | Atasan (dari TMS); tanpa data atasan → semua Superadmin | Bawahan mengajukan role / Permintaan role baru | Tindakan | ✓ | |
| N-50a | Atasan menyetujui permintaan role | Semua Superadmin | Permintaan role disetujui atasan, menunggu keputusan Anda | Tindakan | ✓ | |
| N-51 | Atasan atau Superadmin menolak, atau Superadmin menyetujui | Pemohon | Permintaan role disetujui / ditolak | Info | ✓ | |
| N-52 | Superadmin mengubah role user | User | Role Anda diubah | Info | ✓ | |
| N-53 | Superadmin mengundang user | Calon user | Undangan akun Portaverse (hanya email) | Tindakan | – | ✓ |
| N-53a | PIC utama, Admin Corpu, atau Superadmin mengundang akun Vendor/Subcon | User yang dipilih dari daftar | Undangan menjadi akun Vendor/Subcon; akun langsung aktif setelah menekan Terima. Undangan orang baru oleh Superadmin tetap lewat email | Tindakan | ✓ | ✓ |
| N-53b | Akun baru aktif dari undangan | PIC utama Vendor/Subcon itu | Akun baru sudah aktif | Info | | |
| N-53c | Peran akun diubah | Pemilik akun | Anda sekarang PIC utama / Anggota | Info | | |
| N-53d | Vendor, Subcon, atau Admin Corpu Pusat mengundang trainer eksternal | Calon user | Undangan akun Portaverse sebagai Trainer (hanya email) | Tindakan | – | ✓ |
| N-53e | Trainer eksternal menyelesaikan pendaftaran | Pemilik trainer (Subcon, Vendor, atau `admin:e0`) | Trainer sudah punya akun LMS | Info | | |
| N-54 | Superadmin memutuskan pendaftaran akun | Pendaftar | Pendaftaran diterima / ditolak (hanya email) | Info | – | ✓ |

### B10. Evaluasi Level 3 dan perjalanan dinas (SPPD)

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-55 | Atasan mengirim Evaluasi Level 3 | Peserta (bawahan) | Atasan sudah menilai hasil pelatihan Anda | Info | | |
| N-56 | Peserta terdaftar di kelas luar kota | Atasan | Izin perjalanan dinas bawahan | Tindakan | ✓ | |
| | | Peserta | Menunggu izin atasan untuk kelas di {kota} | Info | | |
| N-57 | Atasan mengizinkan | Peserta | Atasan mengizinkan perjalanan dinas Anda | Info | ✓ | |
| | | `admin:<entitas kursus>` + Vendor | Peserta diizinkan, surat bisa dibuat | Tindakan | ✓ | ✓ (Vendor) |
| N-58 | Atasan menolak (alasan) | Peserta | Atasan menolak perjalanan dinas Anda | Info | ✓ | |
| | | `admin:<entitas kursus>` + Vendor | Perjalanan dinas peserta ditolak atasan | Info | | |
| N-59 | Vendor mengajukan surat | `admin:<entitas kursus>` | Surat perjalanan dinas menunggu diterbitkan | Tindakan | ✓ | |
| N-60 | Admin menerbitkan surat | Peserta, Atasan, Vendor | Surat perjalanan dinas terbit | Info | ✓ | ✓ (Vendor) |
| N-61 | Admin mengembalikan surat (alasan) | Vendor | Surat perjalanan dinas dikembalikan | Tindakan | ✓ | ✓ |
| N-62 | Kota pelaksanaan diubah, izin tidak diperlukan lagi | Peserta | Anda tidak perlu izin perjalanan dinas | Info | | |
| N-63 | Transportasi dan hotel diatur / diubah | Peserta | Transportasi dan hotel perjalanan dinas diatur/diubah | Info | ✓ | |

### B11. Tiket bantuan (lonceng + email)

Penangan = PIC tiket bila sudah ditunjuk; sebelumnya semua admin yang berhak
menangani tiket itu, supaya admin lain tidak kebanjiran.

| ID | Pemicu (aktor) | Penerima | Judul | Sifat | P | E |
|---|---|---|---|---|---|---|
| N-64 | Pelapor mengirim tiket | Pelapor | Tiket Anda sudah kami terima | Info | | ✓ |
| | | Penangan | Tiket baru masuk | Tindakan | ✓ | ✓ |
| N-65 | Pelapor membalas | Penangan | Pelapor membalas tiket | Tindakan | ✓ | ✓ |
| N-66 | Penangan membalas (bukan catatan internal) | Pelapor | Tiket Anda dibalas | Info | ✓ | ✓ |
| N-67 | Penangan mengubah status | Pelapor | Tiket Anda diproses / butuh info / selesai, mohon diverifikasi / dibatalkan | Info; Tindakan untuk "butuh info" dan "selesai" | ✓ | ✓ |
| N-68 | Pelapor memverifikasi (nilai 1–5) atau terverifikasi otomatis | Penangan (+ pelapor bila otomatis) | Tiket diverifikasi pelapor / terverifikasi otomatis | Info | | ✓ |
| N-69 | Pelapor membuka kembali tiket | Penangan | Tiket dibuka kembali | Tindakan | ✓ | ✓ |
| N-70 | Admin menunjuk PIC | PIC baru | Anda menjadi PIC tiket | Tindakan | ✓ | ✓ |

### B12. Pengingat terjadwal

Dihitung dari data (di produk: job harian). Setiap pengingat punya id tetap per
tahap, jadi hanya muncul sekali per tahap. Semua pengingat bersifat Tindakan.
⚠️ Ambang 3 hari, H-7/H-1, dan H-30/H-7 adalah tafsiran prototype
([[2026-11-25-notifikasi-semua-aksi-dan-pengingat]]).

| ID | Kondisi | Jadwal | Penerima | P | E |
|---|---|---|---|---|---|
| R-01 | Kelas akan dimulai | H-7, H-1 | Peserta terdaftar | ✓ | |
| R-02 | Kelas akan berakhir, peserta belum selesai | H-7, H-1 | Peserta | ✓ | |
| R-03 | Materi dan tes selesai, penilaian kelas belum diisi | Sekali | Peserta | ✓ | |
| R-04 | Sertifikat segera kedaluwarsa | Sekali saat status "segera berakhir" | Pemilik | ✓ | ✓ |
| R-05 | Saldo Individual Wallet akan hangus | Peringatan awal + mendesak | Pegawai | ✓ | |
| R-06 | Batas kursus wajib (kurasi) belum selesai | H-30, H-7, H-1 | Peserta sasaran | ✓ | |
| R-07 | Tanda tangan belum diisi | ≥ 3 hari sejak undangan | Pemilik | ✓ | ✓ |
| R-08 | Evaluasi Level 3 tahap dibuka | Saat dibuka, ≥ 14 hari belum diisi, terlambat | Atasan | ✓ | ✓ |
| R-09 | Evaluasi Level 3 terlambat | Saat terlambat | `admin:<entitas kursus>` | | |
| R-10 | Izin SPPD belum dijawab | ≥ 3 hari | Atasan | ✓ | |
| R-11 | Surat SPPD belum diterbitkan | ≥ 3 hari sejak diajukan | `admin:<entitas kursus>` | ✓ | |
| R-12 | Surat SPPD belum terbit, kelas dekat | H-7 s.d. hari H | `admin:<entitas kursus>` + Vendor | ✓ | ✓ (Vendor) |
| R-13 | Materi belum siap, kelas dekat | H-14, H-7, H-1 | Subcon, Vendor, `admin:<entitas kursus>` | ✓ | ✓ (Mitra) |
| R-14 | Materi menunggu konfirmasi Vendor | ≥ 3 hari | Vendor | ✓ | ✓ |
| R-15 | Pengajuan menunggu review | ≥ 3 hari | `admin:<entitas tujuan>` | ✓ | |
| R-16 | Revisi belum dikirim | ≥ 3 hari | Vendor | ✓ | ✓ |
| R-17 | Permintaan kursus belum dijawab | ≥ 3 hari | Vendor | ✓ | ✓ |
| R-18 | Pendaftaran / top up / sertifikat / pembayaran kelas menunggu keputusan | ≥ 3 hari | `admin:<entitas>`; pembayaran CW ke Corpu Pusat | ✓ | |
| R-19 | Permintaan role menunggu | ≥ 3 hari | Pemegang langkah: Atasan, lalu semua Superadmin | ✓ | |
| R-20 | Masa berlaku Vendor berakhir | H-30, H-7 | Vendor + `admin:<entitas Vendor>` | ✓ | ✓ |

### B13. Sengaja tanpa notifikasi

Aksi yang hanya menyangkut pelakunya: simpan draft, ubah template, ubah atau urutkan
kurasi, unduhan, isi minat, tandai notifikasi.

---

## Bagian C. Celah yang ditemukan ⚠️

Ditemukan saat menyusun matriks ini dari kode. Perlu keputusan sebelum dibangun di produk.

C-1 s.d. C-4 diperbaiki di prototype pada 2026-11-26 ([[2026-11-26-perbaikan-celah-notifikasi]]).

| No | Celah | Dampak | Status |
|---|---|---|---|
| C-1 | Permintaan role: langkah pertama Atasan, tetapi notifikasi langsung ke satu akun Superadmin; Atasan tidak punya layar untuk memutuskan | Permintaan menggantung di Atasan | ✅ Atasan dikabari dan memutuskan di Tim Saya → tab Permintaan role; setelah disetujui, semua Superadmin dikabari. Superadmin hanya memutuskan langkah Atasan bila pegawai belum punya data atasan |
| C-2 | Vendor dibekukan otomatis saat masa berlaku habis tanpa notifikasi | Vendor tidak tahu kenapa aksinya ditolak | ✅ N-47a ke Vendor dan admin entitasnya |
| C-3 | Pembayaran kelas CW/GW dikirim ke admin entitas wallet, bukan ke yang memutuskan; tidak ada kabar saat wallet diganti | Approver tidak tahu ada yang menunggu | ✅ CW ke Corpu Pusat; GW ke admin wallet dengan nama approver; juga saat wallet diganti. ⚠️ Di produk, GH/DH perlu akun sendiri agar dikabari langsung |
| C-4 | `admin:<entitas>` diterima semua admin di atas entitas itu | Lonceng Pusat sangat ramai | ✅ Hanya admin di tingkat terdekat. ⚠️ Pengaturan langganan (Pusat ikut menerima entitas tertentu) belum dibuat |
| C-5 | Sisa kode verifikasi trainer: `verifyTrainer` (`api.js`) dan pengingat "Trainer menunggu verifikasi" (`reminders.js`) masih ada walau trainer tidak lagi berstatus menunggu | Tidak terlihat pengguna, tetapi membingungkan developer | Hapus saat perubahan Manajemen Trainer selesai |
| C-6 | Notifikasi kurasi (N-18) dan pengingat kursus wajib (R-06) di prototype hanya untuk satu peserta contoh (data jabatan terbatas) | – | Di produk: kirim ke semua pegawai yang cocok dengan sasaran, secara batch |
| C-7 | Menu Tim Saya tidak punya kode izin | Tidak bisa diatur lewat Master Role | Tambah izin `team.manage` |
| C-8 | Push dan email belum ada; server email belum ditentukan | – | Putuskan kanal mengikuti kolom P/E di atas |

## Pertanyaan untuk diputuskan

1. Apakah usulan kanal push (Tindakan + hasil keputusan) dan email (Mitra, akun, tiket) disetujui?
2. Apakah user boleh mematikan kategori notifikasi tertentu (preferensi per kategori/kanal)?
3. Apakah Corpu Pusat perlu pilihan untuk tetap menerima kabar entitas tertentu (C-4)?
4. Apakah approver GH/DH wallet mendapat akun LMS sendiri (C-3)?
