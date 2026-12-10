---
type: analisis
tanggal: 2026-12-10
modul: Integrasi Qubisa (External Course / Open API)
---

# Analisis flow Qubisa (langkah 1)

Sumber: [[qubisa-integration]] (snapshot kode 15 Okt 2026), dicek ulang ke
`lms-v2-frontend/src/Modules/ExternalCourse` dan `lms-service` (commit
`1c8a646e`, 2026-12-08). [[Qubisa_Integration_Overview]] tidak akurat
(menyebut LMS memanggil Qubisa saat peserta mencari kursus; katalog
sebenarnya dari database hasil sinkronisasi).

Di prototype belum ada apa pun untuk Qubisa (`src/` tidak memuat kata
"qubisa").

## Aktor

| Aktor | Yang dikerjakan |
|---|---|
| Admin Corpu | Sinkronisasi, konfigurasi 5 langkah, ajukan, review, publish, pantau log |
| Stakeholder (DH/GH) | Menyetujui pengadaan (`waiting stakeholder`) |
| Peserta | Daftar di LMS, belajar di Qubisa lewat SSO |
| Approver pendaftaran | Admin/PIC, wallet, atasan (bila kelas memerlukan) |
| Qubisa (sistem) | Katalog, materi, tes; mengirim hasil belajar ke LMS |

Vendor dan Subcon tidak terlibat. Qubisa terdaftar sebagai Subcon di
`tb_subcon` hanya sebagai wadah konfigurasi API.

## Langkah saat ini

| # | Langkah | Aktor | Layar lama |
|---|---|---|---|
| 1 | Pilih Qubisa, klik **Synchronize Course**. Kursus baru masuk berstatus `synchronized` | Corpu | `/external-course` (tab Baru / Lama) |
| 2 | Konfigurasi 5 langkah: info kursus (nama, tujuan, outline, skill/knowledge/behavior, gambar) → info kelas (tujuan dan keterangan spesifik) → daftar kelas (diambil live dari Qubisa) dengan isian per kelas: metode pembayaran, target peserta, trainer internal/eksternal, sertifikat kehadiran/kelulusan, kompetensi, rumpun, fungsi jabatan, gambar, dokumen → ringkasan (harga katalog/Subcon/Vendor, catatan procurement, dasar pembuatan, konsolidasi BAST) | Corpu | `DetailKursus1–5.jsx`, `TabelPengajuan.jsx` |
| 3 | **Ajukan** → `waiting corpu`. LMS membuat kursus (`is_open_api = 1`), kelas, chapter (dari Qubisa), lalu mengirim kompetensi/rumpun/fungsi ke Qubisa | Corpu | sama |
| 4 | Review pengadaan: `waiting corpu` → `waiting shregap` → `waiting stakeholder` → `proposal accepted` | Corpu → Stakeholder | `ProcurementCourseTable.jsx` (label "Open API - Qubisa") |
| 5 | **Publish** (muncul di langkah 5 saat `proposal accepted`) → kursus dan kelas `published`, tampil di Explore | Corpu | `DetailKursus5.jsx` |
| 6 | Peserta mendaftar; approval bila perlu. LMS **langsung** mendaftarkan peserta ke Qubisa beserta harga (`registerParticipant`) | Peserta, approver | Explore → checkout |
| 7 | Peserta klik **Play** → SSO → Qubisa terbuka di tab baru. Pre/post-test LMS dilewati; tes milik Qubisa | Peserta | `ClassActivity.jsx`, `LinkContentType.jsx` |
| 8 | Qubisa mengirim hasil (LH, nilai pre/post) → pendaftaran `COMPLETED`, progres 100%, sertifikat terbit | Qubisa | `POST /lms-external-class/result` |
| 9 | Sertifikat dan LH di dashboard peserta; Corpu memantau log | Peserta, Corpu | `/log-external-course` |

## Titik sulit: alur dan tampilan

1. **Corpu mengajukan ke dirinya sendiri.** Corpu mengisi, mengajukan,
   mereview, lalu mempublish kursus yang sama: 4 kali sentuh plus 1
   persetujuan stakeholder. Di prototype, kursus buatan Admin langsung
   terbit (`AdminNewCourse.jsx`), dan `waiting stakeholder` sudah
   diputuskan sama dengan persetujuan pembayaran wallet
   ([[2026-11-19-keputusan-struktur-tabel-awal]]).
2. **Meminta ulang data yang sudah ada.** Judul, tujuan, outline, hasil
   yang diharapkan, gambar, harga, jadwal, dan chapter sudah datang dari
   Qubisa, tetapi ditampilkan lagi di 5 langkah form.
3. **Isian yang tidak relevan untuk Qubisa.** Trainer (materi diajarkan di
   Qubisa), harga Vendor, konsolidasi BAST, dokumen, dan "dasar pembuatan
   kursus" ikut ditanyakan.
4. **Data membeku setelah dikonfigurasi.** Sinkronisasi hanya memperbarui
   kursus berstatus `synchronized`. Perubahan jadwal/harga atau kelas baru
   di Qubisa tidak masuk ke kursus yang sudah dikonfigurasi. Kursus yang
   dihapus di Qubisa tetap tampil.
5. **Status tersebar.** Corpu berpindah antara tab Baru, tab Lama, Kursus
   Diajukan, dan tabel Pengadaan untuk tahu posisi satu kursus. Tidak ada
   notifikasi di seluruh alur.
6. **Peserta kehilangan jejak.** Setelah klik Play, peserta pindah ke situs
   lain tanpa penjelasan. LMS tidak menerima progres per chapter, jadi
   progres tetap 0% sampai Qubisa mengirim hasil. Tidak ada keterangan
   kapan sertifikat muncul.
7. **Bahasa campur.** "Open API Configuration", "Synchronize Course",
   "Log", "Play".

## Titik sulit: aturan bisnis yang salah di kode lama

Masih ada di `lms-service` per 2026-12-08 (dicek: #1 dan #2). Prototype
tidak boleh meniru perilaku ini.

| # | Perilaku lama | Akibat |
|---|---|---|
| 1 | Callback `/result` dan `/validation-order` tanpa autentikasi | Siapa pun bisa menandai kursus selesai dan membaca data pegawai |
| 2 | Hasil satu peserta menutup **seluruh kelas** (`status = "closed"`) | Peserta lain tidak bisa lanjut |
| 3 | Peserta didaftarkan dan ditagih ke Qubisa **sebelum** approval selesai | Tagihan tetap jalan walau pendaftaran ditolak |
| 4 | Pendaftaran lewat approval wallet/atasan atau penugasan gagal (`res` tidak dikirim) | Peserta target wajib tidak bisa masuk kelas Qubisa |
| 5 | Admin yang mendaftarkan pegawai lain → yang terdaftar di Qubisa admin itu | Data peserta salah |
| 6 | Callback berulang membuat progres dan sertifikat ganda; nilai 0 tidak tersimpan; batas lulus 80 di-hardcode | Data tidak konsisten |
| 7 | Kelas langsung `published`, tidak pernah otomatis berjalan (`ongoing`) | Status kelas tidak akurat |

## Hubungan dengan keputusan prototype yang sudah ada

- Metode pembayaran per kelas (CW/GW/IW), saldo ditahan saat kelas terbit,
  persetujuan GW satu approver: [[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]].
- Kursus buatan Admin langsung terbit: [[2026-11-13-crpu-akses-admin-penuh]], `src/modules/crpu/pages/AdminNewCourse.jsx`.
- Klaim LH kursus eksternal (unggah sertifikat luar) sudah ada:
  `src/modules/certificate/ClaimLH.jsx`. Ini jalur berbeda dari Qubisa.
- Kode integrasi Qubisa menulis ke tabel inti, jadi harus dipindah ke
  tabel v3 saat cutover ([[05-rekomendasi-struktur-tabel]] bagian 7).
- Data prototype tiruan di localStorage: Qubisa, SSO, dan callback hasil
  perlu disimulasikan.

## Yang perlu ditanyakan sebelum usulan flow

1. Kursus Qubisa cukup dipilih dan diterbitkan Admin Corpu (seperti kursus
   buatan Admin), atau tetap butuh persetujuan pengadaan selain persetujuan
   wallet?
2. Kapan peserta didaftarkan dan ditagih ke Qubisa: setelah semua approval
   selesai (usulan), atau tetap saat mendaftar?
3. Siapa boleh mengelola Qubisa: Corpu Pusat saja, atau Corpu Entitas juga
   (untuk entitasnya)?
4. Sertifikat kursus Qubisa: template LMS (Kehadiran/Kelulusan seperti
   sekarang) atau sertifikat dari Qubisa?
5. Perubahan dari Qubisa (jadwal, harga, kelas baru, kursus dihapus)
   setelah terbit: masuk otomatis, atau Corpu meninjaunya dulu?
6. Tab "externals" di detail kursus v1 (`CoursePool/.../DetailExternalCourse`:
   isi manual kehadiran, kelulusan, nilai, LH, unggah sertifikat) dipakai
   untuk Qubisa sebagai jalan cadangan bila callback gagal, atau untuk
   kursus eksternal lain? Belum dipastikan dari kode.

## Jawaban user (2026-12-10)

| # | Pertanyaan | Jawaban |
|---|---|---|
| 1 | Persetujuan sebelum terbit | Admin Corpu langsung terbit; tanpa persetujuan pengadaan DH/GH. Persetujuan wallet tetap berlaku seperti kelas lain |
| 2 | Kapan didaftarkan dan ditagih ke Qubisa | **Saat mendaftar** (seperti lama), sebelum persetujuan selesai |
| 2a | Pendaftaran ditolak setelah ditagih | LMS mengirim pembatalan ke Qubisa; mekanismenya "Menunggu integrasi" di prototype |
| 3 | Pengelola | Corpu Pusat, Corpu Entitas, **dan Vendor** |
| 3a | Kursus Qubisa dari Vendor | Diajukan Vendor, direview Admin Corpu ("Setujui dan terbitkan") seperti pengajuan Vendor lain |
| 4 | Sertifikat | **Sertifikat dari Qubisa**; LMS menyimpan dan menampilkannya, tidak memakai template LMS |
| 5 | Perubahan dari Qubisa setelah terbit | Ditandai "Ada perubahan dari Qubisa"; pengelola meninjau bedanya lalu menerapkan; kelas baru ditambah tanpa isi ulang data kursus |
| 6 | Hasil dari Qubisa gagal masuk | Ada jalan cadangan: admin mengisi hasil manual per peserta (LH, nilai, unggah sertifikat Qubisa), tercatat siapa yang mengisi |

Catatan untuk usulan flow:
- Dengan jawaban 2, pendaftaran Qubisa tetap bisa membuat tagihan untuk
  peserta yang akhirnya ditolak; pembatalan (2a) yang menutupnya.
- Dengan jawaban 4, Kehadiran/Kelulusan template LMS tidak dipakai untuk
  kelas Qubisa; Sertifikat Saya peserta perlu menampilkan berkas dari Qubisa.
- Cakupan Entitas mengikuti hirarki entitas yang sudah ada; Vendor hanya
  kursus Qubisa yang ia ajukan.

## Usulan flow (langkah 2, menunggu persetujuan)

### Aktor

| Aktor | Yang dikerjakan |
|---|---|
| Superadmin | Menyambungkan Qubisa sekali (alamat API, akun), tes koneksi |
| Pengelola: Admin Corpu Pusat/Entitas, Vendor | Memilih kelas Qubisa, melengkapi isian LMS, terbitkan/ajukan, meninjau perubahan dari Qubisa |
| Admin Corpu | Mereview kursus Qubisa yang diajukan Vendor |
| Peserta | Daftar di LMS, belajar di Qubisa |
| Approver pendaftaran, approver wallet | Sama dengan kelas lain (tanpa aturan baru) |
| Qubisa (sistem) | Katalog, materi, tes, hasil belajar, sertifikat |

### Langkah

| # | Langkah | Aktor | Lama → baru |
|---|---|---|---|
| 1 | Sambungkan Qubisa (sekali) | Superadmin | Baris konfigurasi di database → layar "Integrasi Qubisa" |
| 2 | Katalog Qubisa diperbarui otomatis tiap hari; tombol "Perbarui sekarang" tetap ada. Tiap kursus berlabel: Baru, Sudah terbit, Ada perubahan, Dihapus di Qubisa | Sistem | Sinkron manual + 4 daftar terpisah → 1 katalog berstatus |
| 3 | Pilih kursus → **1 layar**: data Qubisa hanya-baca (judul, deskripsi, outline, gambar, jadwal, harga, chapter); pengelola mengisi entitas pemilik, Tampil untuk siapa, kompetensi (dengan saran), lalu centang kelas yang dibuka dan isi per kelas: metode pembayaran, kuota, harga peserta (awal = harga Qubisa), target wajib (opsional), Fundamental | Pengelola | Form 5 langkah → 1 layar. Trainer, tes, template sertifikat, harga Vendor, BAST, dokumen tidak ditanyakan |
| 4a | Admin Corpu: **Terbitkan** | Admin Corpu | Ajukan → review Corpu → DH/GH → Publish digabung |
| 4b | Vendor: **Ajukan ke Corpu** → Antrean Review (label "Qubisa") → "Setujui dan terbitkan" / minta revisi / tolak | Vendor → Admin Corpu | Pola pengajuan Vendor yang sudah ada |
| 5 | Kelas terbit → aturan wallet yang berlaku (saldo ditahan, persetujuan CW/GW) | Sistem, approver wallet | Tanpa perubahan |
| 6 | Peserta mendaftar → LMS langsung mendaftarkan dan menagihkan ke Qubisa; persetujuan pendaftaran berjalan seperti biasa. Bila ditolak: pembatalan otomatis ke Qubisa ("Menunggu integrasi"), saldo dikembalikan sesuai aturan yang ada | Peserta, approver | Sama dengan lama + pembatalan |
| 7 | Ruang belajar kelas Qubisa: tombol "Mulai belajar di Qubisa" (tab baru, masuk otomatis tanpa akun baru), aktif setelah pendaftaran disetujui; daftar chapter hanya-baca; keterangan "Progres dicatat di Qubisa. Hasil dan sertifikat muncul di sini setelah kamu selesai." Forum kelas tetap ada | Peserta | Tombol "Play" tanpa penjelasan → panel dengan status jelas |
| 8 | Qubisa mengirim hasil → peserta Selesai, LH masuk Pengembangan Saya, sertifikat Qubisa muncul di Sertifikat Saya (label "Dibuat oleh Qubisa"), notifikasi ke peserta. Kelas tidak ditutup; kiriman berulang memperbarui, tidak menggandakan | Qubisa | Perbaikan aturan #2 dan #6 |
| 9 | Hasil belum masuk setelah kelas berakhir → "Isi hasil manual" per peserta (LH, nilai, unggah sertifikat Qubisa), tercatat siapa yang mengisi | Pengelola, Admin Corpu | Baru |
| 10 | Ada perubahan dari Qubisa → spanduk di detail kursus → bandingkan lama/baru → **Terapkan**. Jadwal/harga/kuota: langsung, peserta terdaftar diberi tahu. Kelas baru: dipilih dari katalog tanpa isi ulang data kursus; dari Vendor direview bagian kelasnya saja. Dihapus di Qubisa: pengelola memilih Freeze atau Arsipkan | Pengelola (+ Admin Corpu untuk kelas baru Vendor) | Data membeku → ditinjau |
| 11 | Log integrasi hanya menampilkan yang gagal, dengan "Kirim ulang" | Superadmin, Admin Corpu Pusat | Log semua request → daftar kegagalan |

### Persetujuan yang dihapus/digabung

- Ajukan → review Corpu → `waiting stakeholder` → Publish: digabung menjadi
  **Terbitkan** untuk Admin Corpu (jawaban 1).
- Kursus Qubisa dari Vendor: satu review Admin Corpu, sama dengan pengajuan
  Vendor lain.
- Persetujuan wallet dan pendaftaran: tetap, tanpa aturan baru.

### Tafsiran yang perlu dikonfirmasi

1. Satu kursus Qubisa hanya bisa diterbitkan **sekali** di LMS. Pengelola
   lain melihat "Sudah diterbitkan oleh …". Alasan: mencegah kursus kembar
   di katalog peserta.
2. Vendor yang boleh mengambil kursus Qubisa hanya yang diberi izin
   "Kelola kursus Qubisa" oleh Admin Corpu di Master Vendor.
3. Kelulusan ditentukan Qubisa (sertifikat terbit = lulus); LMS tidak
   memakai batas nilai 80.
4. Peserta baru bisa masuk ke Qubisa setelah pendaftarannya disetujui,
   walau sudah terdaftar di Qubisa sejak mendaftar.
5. Kontrak API Qubisa saat ini belum mengirim berkas sertifikat; di
   prototype ditandai "Menunggu integrasi".

Usulan flow disetujui user 2026-12-10, termasuk 5 tafsiran di atas.

## Usulan layout (langkah 3, menunggu persetujuan)

| # | Layar | Route | Pola yang dipakai ulang |
|---|---|---|---|
| L1 | Integrasi Qubisa (Superadmin) | `/admin/integrasi-qubisa`, menu di samping Sinkronisasi SAP | `SapSyncPage.jsx` |
| L2 | Katalog Qubisa (Admin Corpu, Vendor berizin) | `/crpu/qubisa`, `/vendor/qubisa` | `SegmentTabs`, kartu `CoverArt` |
| L3 | Terbitkan kursus Qubisa (1 layar) | `/crpu/qubisa/:id`, `/vendor/qubisa/:id` | `CourseForm` (Tampil untuk siapa), `CompetencyField`, `ClassAttributeInputs` (metode pembayaran, wallet, `TargetField`) |
| L4 | Review pengajuan Qubisa dari Vendor | Antrean Review yang ada | `ReviewPage.jsx` + label "Qubisa" |
| L5 | Detail kursus Qubisa (pengelola) | detail kursus yang ada | `AdminCourseDetail.jsx`, `VendorCourses.jsx` |
| L6 | Halaman kursus, ruang belajar, Sertifikat Saya (peserta) | yang ada | `CourseDetail.jsx`, `Classroom.jsx`, `MyCertificates.jsx` |
| L7 | Izin Vendor | Master Vendor | `Partners.jsx` |
| L8 | Simulasi situs penyedia (khusus prototype) | `/simulasi/qubisa/:classId` | Halaman polos berlabel "Simulasi", tanpa merek Qubisa |

**L1 Integrasi Qubisa.** Kartu status (Terhubung, terakhir diperbarui,
"Tes koneksi"); form alamat API dan akun (isi tiruan); bagian "Pengiriman
gagal" (jenis, peserta/kursus, waktu, alasan, "Kirim ulang"); tombol
"Simulasikan perubahan dari Qubisa" untuk demo.

**L2 Katalog Qubisa.** Kepala halaman: "Diperbarui otomatis tiap hari ·
terakhir 06.00 · Perbarui sekarang". Tab filter dengan jumlah: Semua, Baru,
Ada perubahan, Sudah terbit, Dihapus di Qubisa. Kartu: gambar, judul,
jumlah kelas, rentang jadwal dan harga, label status; bila sudah terbit
"Diterbitkan oleh …". Satu tombol sesuai status: "Pilih dan terbitkan",
"Tinjau perubahan", atau "Buka kursus". Corpu Pusat juga melihat tab
"Pengiriman gagal".

**L3 Terbitkan kursus Qubisa.** Dua kolom di desktop, satu kolom di ponsel.
- Kiri:
  1. "Dari Qubisa" (hanya-baca, bisa diciutkan): gambar, judul, deskripsi,
     outline, hasil yang diharapkan.
  2. "Data LMS": entitas pemilik (Admin; Vendor otomatis), Tampil untuk
     siapa, kompetensi dengan saran.
  3. "Kelas yang dibuka": tiap kelas Qubisa satu baris berkotak centang.
     Baris yang dicentang terbuka: jadwal dan harga Qubisa (hanya-baca),
     harga peserta, kuota, metode pembayaran + wallet, target wajib
     (opsional), Fundamental; daftar chapter diciutkan.
- Kanan (menempel): "Yang belum diisi", "Tersimpan otomatis", tombol
  utama **Terbitkan** (Admin) atau **Ajukan ke Corpu** (Vendor), dan
  keterangan langkah berikutnya (mis. "Kelas Corporate Wallet menunggu
  persetujuan Admin Corpu Pusat"). Di ponsel tombol menempel di bawah.

**L4 Review.** Layar review yang ada. Bagian "Dari Qubisa" hanya-baca dan
tanpa catatan; catatan hanya untuk isian LMS.

**L5 Detail kursus Qubisa.**
- Label "Qubisa" di judul.
- Spanduk "Ada 3 perubahan dari Qubisa · Tinjau" → modal tabel bagian |
  sekarang | dari Qubisa, "Terapkan" dengan keterangan berapa peserta
  diberi tahu.
- "1 kelas baru di Qubisa · Tambahkan" → modal berisi baris kelas L3.
- Kursus dihapus di Qubisa: spanduk merah dengan Freeze / Arsipkan
  (dialog yang ada).
- Tab Peserta: kolom "Hasil dari Qubisa" (Menunggu, Masuk tanggal …,
  Diisi manual oleh …) dan aksi "Isi hasil manual" (LH, nilai pre/post
  opsional, lulus/tidak, unggah sertifikat PDF).
- Tab Materi hanya-baca ("Materi dikelola Qubisa"); trainer, tes, dan
  template sertifikat tidak tampil.

**L6 Peserta.**
- **Koreksi user 2026-12-10:** kursus Qubisa **berbaur** dengan kursus
  buatan LMS di semua tempat peserta melihat kursus (beranda dan barisnya,
  Jelajah, hasil cari, rekomendasi, Kursus saya, kalender). Tidak ada
  bagian atau halaman terpisah untuk Qubisa.
- Pembedanya label "Dibuat oleh Qubisa" yang sama di semua tempat itu:
  di kartu kursus (di atas gambar) dan di kepala halaman kursus, ruang
  belajar, serta kartu Sertifikat Saya.
- Halaman kursus: pita info "Belajar di situs Qubisa. Kamu masuk otomatis
  tanpa akun baru. Sertifikat diterbitkan Qubisa." Sisanya sama.
- Ruang belajar: panel utama berganti sesuai keadaan:
  Menunggu persetujuan (tombol nonaktif + menunggu siapa) → Siap ("Mulai
  belajar di Qubisa" + "Progres dicatat di Qubisa…") → Selesai (LH,
  nilai, "Lihat sertifikat") → Ditolak ("Pendaftaran di Qubisa
  dibatalkan"). Daftar chapter hanya-baca di samping (laci di ponsel).
  Forum tetap.
- Sertifikat Saya: kartu berlabel "Dibuat oleh Qubisa"; berkas yang belum
  ada → "Menunggu integrasi".

**L7 Master Vendor.** Sakelar "Boleh kelola kursus Qubisa" di form Vendor.

**L8 Simulasi.** "Mulai belajar di Qubisa" membuka halaman simulasi polos
di tab baru: judul kelas, daftar chapter, tombol "Selesaikan (simulasi)"
dengan isian LH dan nilai. Dipakai untuk mendemokan hasil masuk.

## Revisi: lingkup LMS untuk kursus Qubisa (koreksi user 2026-12-10)

> "Saat proses pembelajaran nanti akan dilempar ke website Qubisa itu
> sendiri, jadi di LMS hanya mengatur kursus, jadwal kelas, atur harga,
> menerima sertifikat dan pembayaran kursus yang digunakan."

Bagian ini **menggantikan** isian yang bertentangan di "Usulan flow" dan
"Usulan layout" di atas.

### Jawaban user

| Hal | Jawaban |
|---|---|
| Jadwal kelas | Diatur di LMS (awal dari Qubisa, boleh diubah), lalu dikirim ke Qubisa. API lama belum punya → "Menunggu integrasi" |
| Tagihan Qubisa | Harga kontrak Qubisa tetap; harga peserta di LMS boleh berbeda |
| Learning hour | Dikirim Qubisa bersama hasil/sertifikat |
| Ruang belajar LMS | Dihapus (chapter, forum, nilai pre/post, Evaluasi Level 1). Kecuali kursus yang memakai Evaluasi Level 3, yang jarang |

### Yang dikerjakan LMS untuk kursus Qubisa

1. Mengatur kursus: entitas pemilik, Tampil untuk siapa, kompetensi.
2. Mengatur kelas: kelas mana yang dibuka, jadwal, kuota, target wajib,
   Fundamental.
3. Mengatur harga peserta dan metode pembayaran (wallet).
4. Pendaftaran + tagihan/pembatalan ke Qubisa.
5. Menerima sertifikat dan LH dari Qubisa.
6. Opsional: Evaluasi Level 3 oleh atasan.

### Perubahan dari usulan sebelumnya

| Bagian | Sebelumnya | Sekarang |
|---|---|---|
| L3 kelas | Jadwal hanya-baca, daftar chapter diciutkan | Jadwal **bisa diubah** (awal dari Qubisa); tanpa daftar chapter. Ditampilkan "Harga Qubisa (tagihan ke Pelindo)" hanya-baca di samping "Harga peserta" |
| L3 kelas | — | Sakelar "Pakai Evaluasi Level 3" (bawaan mati) → editor pertanyaan Level 3 yang ada (`Eval3QuestionsEditor`) |
| Langkah 7 / L6 ruang belajar | Panel di ruang belajar + chapter + forum | **Tidak ada ruang belajar.** Di halaman kursus dan Kursus saya cukup kartu status + tombol "Belajar di Qubisa" (aktif setelah disetujui) |
| Langkah 8 hasil | LH, nilai pre/post, sertifikat | **Sertifikat + LH** saja; nilai tidak disimpan. Status peserta: Terdaftar → Selesai (sertifikat masuk) |
| Langkah 9 cadangan | Isi LH, nilai, lulus/tidak, sertifikat | "Unggah sertifikat manual": berkas + LH |
| Langkah 10 perubahan | Jadwal/harga/kuota dari Qubisa diterapkan | Jadwal milik LMS, jadi tidak ditimpa Qubisa. Yang ditinjau: harga Qubisa berubah, kelas baru, deskripsi/gambar, kursus dihapus |
| L5 detail kursus | Tab Materi hanya-baca | Tab Materi **tidak tampil**. Tab Peserta: kolom "Sertifikat dari Qubisa" (Belum / Masuk tanggal … / Diunggah manual oleh …). Tab Evaluasi Level 3 hanya bila dipakai |
| Evaluasi Level 3 | — | Tahap dihitung dari tanggal sertifikat Qubisa masuk (setara "peserta menyelesaikan kelas" di [[2026-11-25-evaluasi-level-3]]); atasan mengisi di Tim Saya seperti biasa |
| Pengiriman ke Qubisa | Daftar, batal, kompetensi | Daftar, batal, **jadwal**. Kompetensi/rumpun tidak dikirim (Qubisa tidak lagi perlu untuk materi) |
| L8 simulasi | Isi LH dan nilai | Isi LH + "Terbitkan sertifikat (simulasi)" |

### Tafsiran yang perlu dikonfirmasi

1. "Kecuali kursus yang menggunakan Evaluasi Level 3" ditafsirkan: hanya
   Evaluasi Level 3 yang tetap ada di LMS (diisi atasan di Tim Saya);
   peserta tetap tidak punya ruang belajar di LMS.
2. Evaluasi Level 1 (penilaian peserta setelah kursus) dihapus untuk
   kursus Qubisa, karena dikerjakan di Qubisa.
3. Kompetensi/rumpun tetap diatur di LMS untuk rekomendasi dan laporan,
   tetapi tidak dikirim ke Qubisa.
