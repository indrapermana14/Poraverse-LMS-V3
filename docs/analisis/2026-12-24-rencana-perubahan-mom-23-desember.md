---
type: analisis
tanggal: 2026-12-24
---

# Rencana perubahan prototype dari MoM 23 Desember 2026

Sumber: `docs/mom/MoM Review Prototype LMS 23Des2026.docx`. Nomor butir di bawah mengikuti nomor di MoM.
**Tahap 1 selesai 2026-12-24 (versi 1.34.0).** Enam perubahan dari jawaban P1–P4, P6, dan P7 selesai 2026-12-28 (versi 1.35.0), lihat [[2026-12-28-jawaban-mom-23-desember]]. Sisa Tahap 2 selesai 2026-12-28 (versi 1.36.0), lihat [[2026-12-28-tahap-2-mom-23-desember]]; keadaan "Sekarang" untuk butir-butir itu di dokumen ini adalah keadaan sebelum dibangun. Tahap 3 selesai 2026-12-28 (versi 1.37.0), lihat [[2026-12-28-tahap-3-kategori-kelas]]. Tahap 4 dan seterusnya masih usulan. Tabel di bagian 1 dan 2 adalah
keadaan sebelum Tahap 1, dicek dengan membaca kode pada 2026-12-24.

## 1. Yang perlu diputuskan lebih dulu

Empat hal di rapat berbeda dari isi prototype sekarang:

| Butir | Di rapat | Di prototype | Usulan |
|---|---|---|---|
| 4.1 Sebaran per entitas | Dijelaskan sudah memakai jumlah peserta dan persentase selesai | Hanya diurutkan menurut **jumlah peserta** (`groupBy` di `dashboardApi.js`) | Urutkan menurut persentase selesai; bila sama, jumlah peserta terbanyak di atas |
| 4.3 Rumpun dan fungsi | Dijelaskan boleh dikosongkan, artinya untuk semua | Di form **kursus**, rumpun **wajib** dan hanya bisa satu (`CourseForm.jsx`, `rules.js`). Yang opsional hanya rumpun tambahan di form kelas | Tambah pilihan "Semua rumpun jabatan" di form kursus |
| 5.1 Top up Individual Wallet | Persetujuan akhir di Kantor Pusat | Pegawai anak perusahaan: atasan, lalu **Admin Corpu entitas** ([[2026-12-16-top-up-iw-dua-tahap]]) | Tunggu BPO, jangan diubah dulu |
| 7.2 Akun Vendor dan Subcon | PIC dan anggota diatur di manajemen user TMS | Tab Akun di profil Vendor/Subcon bisa **mengundang dan menonaktifkan akun** dari LMS (dibangun 2026-12-22) | Perlu keputusan Anda (P4) |

Pertanyaan untuk Anda dan BPO:

| No | Pertanyaan | Dijawab | Rekomendasi |
|---|---|---|---|
| P1 | Siapa menyetujui video singkat? Video Vendor ikut dimoderasi? | Anda/BPO | Admin Corpu entitas pengunggah; Pusat bisa semua. Video Vendor ikut, video buatan admin langsung tayang |
| P2 | Metode menjadi Online dan Offline: kelas Hybrid dan "Belajar mandiri" jadi apa? | Anda/BPO | Online punya dua cara: mandiri atau tatap maya terjadwal. Hybrid menjadi Offline dengan materi online |
| P3 | Klaim Learning Hour berjenis Webinar dan Seminar masih boleh? Di rapat, webinar tidak dihitung sebagai realisasi | BPO | Hapus Webinar dari pilihan klaim; klaim lama tetap tersimpan |
| P4 | Tab Akun Vendor/Subcon dihapus atau dijadikan baca saja? | Anda | Baca saja, dengan keterangan "Diatur di manajemen user TMS" |
| P5 | Definisi, aturan, dan sumber data Leadership, Business & Operational, dan IDP Program. Satu kursus boleh lebih dari satu kategori? Apakah IDP melekat ke kursus atau ke orangnya? | BPO | Kategori diisi di kursus, satu kategori per kursus. IDP kemungkinan bergantung pada rencana pengembangan tiap pegawai, jadi perlu aturan sendiri |
| P6 | Top up: perlu tahap SDM? Pegawai anak perusahaan berakhir di Pusat atau di entitasnya? | BPO | Belum ada |
| P7 | Nama baru isian "Kategori kelas" | BPO | "Jenis kelas" |

**Jawaban (2026-12-28).** Usulan layarnya di [[2026-12-28-usulan-layar-jawaban-mom]]; bila berbeda dengan bagian 2A, 2B, 2C, 3B, atau 3C di bawah, dokumen itu yang berlaku.

| No | Jawaban |
|---|---|
| P1 | Video singkat disetujui admin |
| P2 | Hanya Online dan Offline; Hybrid dan Belajar mandiri dihapus |
| P3 | Klaim Learning Hour hanya untuk sertifikasi |
| P4 | Tab Akun tetap seperti sekarang, tetapi akun yang diundang dan PIC dipilih dari daftar user/karyawan dengan saringan internal/eksternal. Bidang tetap diketik |
| P5 | Menunggu konfirmasi BPO |
| P6 | Berakhir di Admin Corpu Pusat. Anak perusahaan: atasan, lalu Admin Pusat |
| P7 | "Kategori kelas" lama menjadi "Jenis kelas". Kategori kelas baru: Leadership, Business & Operational, IDP Program, Fundamental, General |

## 2. Posisi prototype per butir

| Butir | Permintaan | Status | Catatan |
|---|---|---|---|
| 1.1 | Menu LMS baru di kartu modul | **Sudah** | `moduleMenus.js`. Yang masih lama ada di aplikasi implementasi. Keterangan "Mandatori, Rekomendasi" ikut berubah di tahap 3 |
| 1.2 | Rumpun disusun ke bawah | **Sudah** | Baris kursus (Baru, Populer, minat) masih digeser ke samping |
| 1.3 | Ejaan Sekretariat | **Belum** | `orgData.js`, `qubisaSample.js`. Nama ini diambil dari `tb_jobfam`, jadi database juga perlu diperbaiki |
| 1.4 | Moderasi video singkat | **Belum** | Video pegawai langsung tayang; admin hanya bisa menonaktifkan sesudahnya |
| 1.5 | Minat memakai rumpun terbaru | **Sudah** | |
| 2.1 | Asal kursus tiga kelompok, tahun berjalan | **Belum** | Lima kelompok, semua tahun |
| 2.2, 2.3 | Kategori ILF | **Menunggu BPO** | Menyentuh Pengembangan Saya, Tim Saya, beranda, Atur Rekomendasi, form, tutorial, dan panduan |
| 2.4 | Metode Online dan Offline | **Belum** | Empat metode; dipakai aturan kuota, lokasi, SPPD, dan absensi |
| 2.5 | Status "akan habis" | **Sebagian** | "Segera kadaluarsa" sudah ada, tetapi tidak terlihat bila jumlahnya 0 |
| 2.6 | Semua rumpun di Bidang yang dipelajari | **Sebagian** | Rumpun di luar jabatan sudah masuk, tetapi grafik dibatasi 8 rumpun |
| 2.7 | Realisasi hanya kursus | **Sebagian** | Video singkat tidak dihitung; klaim Webinar masih menambah Learning Hour (P3) |
| 2.8 | Ringkasan sertifikat keahlian | **Belum** | Semua jenis sertifikat dihitung di beranda dan Pengembangan Saya |
| 2.9 | Jenis sertifikat di form | **Sebagian** | Tambah sertifikat sudah punya pilihan Keahlian; klaim Learning Hour belum |
| 3.1 | Group Wallet disembunyikan dari atasan | **Belum** | `GroupWalletCard` di Dashboard Tim Saya |
| 3.2 | Grafik Level 3 per pelatihan | **Belum** | Nilai semua pelatihan dirata-rata per orang |
| 3.3 | Level 3 opsional | **Sudah** | |
| 4.1 | Urutan sebaran entitas | **Belum** | Lihat bagian 1 |
| 4.2 | Isian kategori ILF, ganti nama Kategori kelas | **Menunggu BPO** | |
| 4.3 | Kursus untuk semua rumpun | **Belum** | Lihat bagian 1 |
| 5.1 | Tahap top up | **Menunggu BPO** | |
| 5.2 | Riwayat wallet tahun lalu | **Sudah** | Saringan Tahun anggaran di Log audit |
| 6.1 | BAST dihapus | **Belum** | Isian `needBast` di form kelas, impor, dan Qubisa. Berita acara SPPD adalah hal lain dan tetap |
| 6.2 | Dokumen pendukung penagihan bisa diunduh | **Sebagian** | Data penagihan Qubisa dan absensi sudah bisa diunduh; satu paket per kelas belum ada |
| 6.3 | Tab Pengiriman gagal dihapus | **Belum** | Kirim ulang tetap ada di Integrasi Qubisa (Superadmin) |
| 7.1 | Kompetensi lewat Excel | **Belum** | Masih ada tombol Tambah kompetensi, belum ada unggah |
| 7.2 | Akun mitra di TMS | **Berbeda** | Lihat bagian 1 |
| 7.3 | Rekap entitas lebih ringkas | **Belum** | Dua kolom dan dua kartu angka |
| 7.4 | Sinkronisasi SAP | **Menunggu akses** | Tidak ada perubahan prototype |

## 3. Urutan pengerjaan

Urutannya mendahulukan alur membuat dan membeli kursus, karena itu target Januari 2027.

### Tahap 1. Perbaikan kecil (selesai, 1.34.0)

| Butir | Perubahan | Tempat |
|---|---|---|
| 1.3 | "Sekertariat" menjadi "Sekretariat", termasuk data yang sudah tersimpan di browser | `orgData.js`, `qubisaSample.js`, migrasi di `db.js` |
| 2.5 | Kelompok status sertifikat selalu tampil walau 0 | `DashboardInsights.jsx` |
| 2.6 | Batas 8 rumpun dihapus; semua rumpun dari kursus yang diikuti tampil | `DashboardInsights.jsx` |
| 3.1 | Kartu Group Wallet dihapus dari Tim Saya, termasuk tutorial dan panduan yang menyebutnya | `TeamDashboard.jsx` |
| 4.1 | Urutan menurut persentase selesai, dengan jumlah peserta tetap tertulis | `dashboardApi.js` |
| 6.1 | Isian BAST dihapus dari form, impor, ringkasan, dan panduan | `ClassEditor.jsx`, `attributeColumns.jsx`, `classImport.js`, `rules.js`, lainnya |
| 6.3 | Tab Pengiriman gagal dihapus dari Katalog Qubisa | `QubisaCatalogPage.jsx` |
| 7.3 | Jam belajar dan Sertifikat terbit dihapus dari Rekap entitas | `ReportsPage.jsx` |

### Tahap 2. Perubahan alur (perlu persetujuan Anda)

**2A. Form kursus dan kelas** (2.4, 4.3)
- Metode: dua pilihan. Memilih **Online** membuka pilihan "Belajar mandiri" atau "Tatap maya terjadwal" (tautan wajib). Memilih **Offline** meminta kota dan lokasi.
- Kuota tanpa batas tetap hanya untuk Belajar mandiri; SPPD tetap hanya untuk Offline.
- Form kursus: pilihan **"Semua rumpun jabatan"** di urutan teratas. Bila dipilih, isian fungsi terkunci dan pratinjau "Tampil untuk siapa" menulis "Semua pegawai".
- Data lama dipetakan otomatis; metode Hybrid menunggu P2.

**2B. Moderasi video singkat** (1.4)

| Langkah | Sekarang | Usulan |
|---|---|---|
| Pegawai mengunggah | Langsung tayang | **Menunggu persetujuan**, pegawai melihat statusnya di halaman video |
| Admin Corpu | Diberi tahu setelah tayang | Kelola Video: tab **Menunggu persetujuan** dengan pemutar, tombol Setujui dan Tolak (alasan wajib) |
| Ditolak | Tidak ada | Pegawai menerima alasan, memperbaiki, lalu mengirim ulang |

Video yang sudah tayang tetap tayang. Keputusan "tanpa persetujuan" di [[2026-12-09-video-singkat]] dibatalkan.

**2C. Pengembangan Saya: asal kursus dan sertifikat** (2.1, 2.7, 2.8, 2.9)
- Asal kursus: Penugasan, Pendaftaran mandiri, Pelatihan luar LMS, hanya tahun berjalan. Saringan Riwayat kursus sama; data SAP tetap muncul di riwayat tanpa saringan sendiri.
- Kartu sertifikat menjadi **"Jumlah sertifikat keahlian"** dengan empat kelompok: Aktif, Segera kadaluarsa, Kadaluarsa, Tanpa masa berlaku.
- Yang dihitung: template berkategori Sertifikasi dan sertifikat berjenis Keahlian yang sudah disetujui.
- Klaim Learning Hour mendapat jenis "Keahlian, profesi, atau lisensi", dengan isian masa berlaku atau centang "Tanpa masa berlaku".

**2D. Grafik Evaluasi Level 3** (3.2)
- Grafik batang per pegawai, satu batang per pelatihan, berisi nilai terakhir. Saringan pelatihan dan pegawai di atasnya.
- Setelah satu pelatihan dipilih, grafik berganti menjadi garis perkembangan per tahap seperti sekarang.
- Alasan: garis per orang per pelatihan sekaligus akan terlalu ramai untuk tim yang besar.

**2E. Kompetensi lewat Excel** (7.1)
- Tombol Tambah kompetensi diganti **Unggah Excel** dan **Unduh format Excel**, dengan pratinjau: baru, berubah, dan baris yang salah. Ubah dan arsip tetap ada.
- Memakai pustaka Excel yang sudah disetujui, tanpa dependensi baru.

**2F. Paket dokumen penagihan** (6.2)
- Detail kelas (Admin dan Vendor): **Unduh lampiran penagihan**, satu Excel berisi data kelas, daftar peserta, kehadiran, penyelesaian, dan biaya. BPO perlu memastikan isi yang diminta P2P.

**2G. Baris kursus di beranda** (1.2, opsional)
- Rapat hanya meminta rumpun disusun ke bawah. Bila ingin seragam, baris kursus menampilkan 4 kartu tanpa geser dengan tautan "Lihat semua".

### Tahap 3. Menunggu BPO

**3A. Kategori ILF** (2.2, 2.3, 4.2). Ini perubahan terbesar.
- Usulan dasar: memisahkan dua hal yang di rapat dinilai tercampur. **Kategori** = jenis program menurut ILF (lima pilihan). **Asal** = cara pegawai mendapat kursus (Penugasan atau mandiri). Kursus yang ditugaskan tidak lagi otomatis menjadi "Mandatori".
- Pengembangan Saya: tab Mandatori dan Rekomendasi diganti tiga tab ILF; Fundamental dan General tetap.
- Form kursus: isian wajib "Kategori ILF". "Kategori kelas" berganti nama.
- Dashboard Tim Saya, unduhan, dan Dashboard LMS mengikuti lima kategori itu.
- Atur Rekomendasi: Penugasan dan PICA tetap sebagai sumber Penugasan. Nama menunya perlu disesuaikan.
- Pengingat kursus wajib dan batas waktunya mengikuti Penugasan, bukan kategori.
- Membatalkan sebagian [[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]] dan kategori di [[2026-12-08-analitik-grafik-dan-unduh-data]].

**3B. Top up Individual Wallet** (5.1): mengubah rute di `topupApproval` (`walletBudget.js`) setelah P6 dijawab.

**3C. Akun mitra** (7.2): setelah P4 dijawab.

### Tahap 4. Pengembangan berikutnya
- Coaching dan mentoring di Tim Saya (3.4): bahas konsep dulu.
- Penyedia API baru lewat PMLI, misalnya LinkedIn (6.4): rapat BPO, PMLI, dan ILCS.

## 4. Cara memeriksa

- Tiap tahap ditelusuri sebagai Peserta, Atasan, Admin Corpu Pusat, Admin Corpu Entitas, dan Vendor sesuai layar yang berubah, di ukuran desktop dan HP.
- Data lama di browser harus tetap terbuka setelah metode, rumpun, dan kategori berubah.
- Setiap tahap dicatat di Riwayat Versi, dan tutorial serta panduan yang menyebut istilah lama ikut diperbarui.
