# Riwayat Versi

Dibuat otomatis dari `src/data/changelog.js` (`npm run changelog`); jangan diubah manual.
Nomor versi: MINOR naik untuk fitur atau perubahan alur, PATCH naik untuk perbaikan kecil.

## 1.12.0 — 1 Desember 2026

**Unduh daftar sertifikat**

### Baru

- Tombol "Unduh Excel" di Daftar sertifikat: mengunduh semua sertifikat yang sedang tersaring (bukan hanya halaman yang tampil) lengkap dengan entitas, organisasi, rumpun dan fungsi jabatan, kursus/kelas, jenis, sumber, penerbit, nomor, tanggal terbit, masa berlaku, dan status.

## 1.11.1 — 1 Desember 2026

**Contoh sertifikat menunggu persetujuan**

### Perbaikan

- Data contoh: 4 sertifikat unggahan pegawai berstatus Menunggu persetujuan, tampil di Semua sertifikat dan halaman Persetujuan untuk dicoba disetujui atau ditolak.

## 1.11.0 — 1 Desember 2026

**Analitik sertifikat**

### Baru

- Halaman Semua sertifikat langsung menampilkan bagian Analitik sertifikat di atas daftar (bisa disembunyikan): sertifikat kadaluarsa per tahun, dan sertifikat terbit per bulan.
- Sebaran sertifikat per entitas, organisasi, rumpun jabatan, fungsi jabatan, sumber sertifikat (LMS, SAP, unggahan pegawai), jenis sertifikat, dan kursus terbanyak.
- Filter Periode sertifikat: menampilkan sertifikat yang berlaku dalam periode, bawaannya tahun berjalan. Filter Periode terbit tetap ada.
- Klik batang grafik untuk melihat daftar pegawai, entitas/organisasi, kursus atau kelas, periode, dan status sertifikatnya.
- Semua angka analitik mengikuti filter pencarian, status, kanal, entitas, periode sertifikat, dan periode terbit.

### Perubahan

- Kartu Total sertifikat, Diterbitkan, Kadaluarsa, dan Menunggu persetujuan dipindah ke bawah filter.

## 1.10.0 — 30 November 2026

**Catatan uji Vendor, soal berpoin, dan Kursus Saya**

### Baru

- Deskripsi dan outline kursus memakai text editor: tebal, miring, garis bawah, coret, bullet, penomoran, dan tautan. Format ikut tampil di halaman kursus peserta.
- Harga Subcon bisa dipilih Per peserta atau Lumpsum (total kelas), dengan perkiraan total untuk peserta maksimum.
- Harga Vendor bisa diisi lewat RAB (import atau tabel item) di semua metode pembayaran; Individual Wallet bisa kembali ke harga otomatis.
- Daftar contact person milik Vendor: contact person pihak luar tersimpan otomatis saat pengajuan dikirim, lalu tinggal dipilih. Bisa dikelola lewat "Kelola daftar".
- Soal Evaluasi Level 3 punya tipe (Skala setuju, Pilihan ganda, Pilihan lebih dari satu, Essay, Unggah file), centang Wajib diisi, poin per jawaban, dan batas minimal–maksimal pilihan.
- Soal pre-test dan post-test memakai bentuk yang sama: pilihan lebih dari satu, wajib diisi, dan poin per pilihan sebagai pengganti tanda jawaban benar. Nilai tes lama tidak berubah.
- Menu Riwayat Versi berisi daftar perubahan setiap update.

### Perubahan

- Nilai Evaluasi Level 3 menjadi skor 0–100 (poin didapat ÷ poin maksimal × 100), menggantikan rata-rata 1–5 di semua tampilan.
- Pegawai di luar target pada kelas Corporate Wallet disetujui Admin Corpu Pusat; pada Group Wallet disetujui DH atau GH pemilik wallet.
- Menu "Ajukan Baru → Kelas di kursus terbit" digabung ke Kursus Saya; Kursus Saya mendapat pencarian nama kursus/kelas, filter status, dan kolom Status jadwal.
- Pemilih trainer di form kelas menandai setiap trainer Internal atau Eksternal; keterangan Akses publik diperjelas.

## 1.9.0 — 26 November 2026

**Manajemen Trainer, Portofolio Subcon, dan bantuan**

### Baru

- Manajemen Trainer seperti prototype acuan: daftar kartu, tambah trainer internal/eksternal, profil dan riwayat mengajar, detail kursus, chapter, dan peserta trainer.
- Detail Peserta trainer: progres chapter, status kelas bertahap, informasi atasan, pembayaran, sertifikat, dan kirim notifikasi ke peserta.
- Hasil Evaluasi Level 3 tampil di detail kursus trainer.
- Portofolio Subcon: usulan kursus ke Vendor, kelas portofolio, dan pengajuan dari portofolio.
- Tiket bantuan, Dashboard Tiket, Kelola Tutorial, dan Kelola Tanya Jawab.

### Perubahan

- Trainer milik Subcon dengan akses per peran; verifikasi Corpu untuk trainer eksternal dihapus.

### Perbaikan

- Celah notifikasi ditutup dan matriks hak akses serta notifikasi didokumentasikan.

## 1.8.0 — 25 November 2026

**Evaluasi Level 3, SPPD, rekomendasi, dan Panduan**

### Baru

- Evaluasi Level 3: form atasan, hasil per kelas, ringkasan per kursus, dan dashboard Admin/Vendor.
- SPPD: izin atasan, surat perjalanan dinas, berita acara, serta tab SPPD dan Bawahan di Tim Saya.
- Atur Rekomendasi untuk kurasi beranda peserta, dan "Tampil untuk siapa" dengan pratinjau baris beranda.
- Panduan per peran sampai isian form bergambar, serta tanya jawab di ikon (?).
- Notifikasi per kategori dengan penghitung, status dibaca, dan grafik.

### Perubahan

- Kursus buatan Admin dengan penyelenggara Vendor dikirim sebagai permintaan; kelas bisa berlaku selamanya; kelas baru menyalin isian kelas terakhir.
- Aturan Corporate/Group Wallet, Individual Wallet tanpa persetujuan, penolakan pendaftaran, dan peserta wajib terdaftar saat kelas terbit.

### Perbaikan

- Konfirmasi sebelum membayar kursus, uji kuota habis, dan tampilan ponsel.

## 1.7.0 — 20 November 2026

**Laporan dan perbaikan tampilan**

### Baru

- Laporan: tab Kursus dan kelas, Wallet, serta detail kelas per pegawai.

### Perubahan

- Isian periode kelas memakai pemilih rentang tanggal.

### Perbaikan

- Perbaikan tampilan di semua halaman.

## 1.6.0 — 19 November 2026

**Fase 3 dan 4: Dashboard LMS, permintaan kursus, Master Vendor**

### Baru

- Dashboard LMS dengan filter periode, entitas, pegawai, kursus, dan perbandingan periode.
- Permintaan kursus dari Admin ke Vendor dan menu Tugas Saya untuk Vendor, Admin Corpu, dan Superadmin.
- Master Vendor: tipe, masa berlaku, status Aktif/Freeze/Nonaktif; Vendor bisa mengerjakan materi sendiri.
- Perkembangan Saya: dashboard, tab Sertifikat, riwayat kursus, dan Individual Wallet dengan peringatan saldo hangus.

### Perubahan

- Batch sama dengan kelas (form satu halaman); Superadmin mendapat akses penuh LMS.
- Hanya data nyata yang dipakai: kategori = rumpun jabatan, filter fungsi/organisasi, minat dari aspirasi.

## 1.5.0 — 18 November 2026

**Fase 1 dan 2: Superadmin dan pengalaman peserta**

### Baru

- Superadmin dan User & Role Management: Master Role, permintaan role, undangan, pendaftaran, arsip.
- Beranda peserta baru: Kursus Pilihan, baris kursus, lanjutan belajar; Jelajah dengan dropdown dan Kursus saya; versi ponsel.
- Beranda personal (minat, jabatan, jabatan berikutnya) dan ruang belajar dengan kursus lanjutan dan terkait.

### Perubahan

- Pilihan batch saat mendaftar dan kepemilikan kursus otomatis untuk peserta target; Assessment dan leaderboard dihapus.

## 1.4.0 — 17 November 2026

**Wallet, analytics, unduhan, dan tanda tangan**

### Baru

- Manajemen Wallet (wallet pembayar kelas), Learning Analytics, Download Management, dan Manajemen Tanda Tangan dengan PIN.

### Perubahan

- Pembayaran Corporate Wallet disetujui Admin Corpu Pusat; Group Wallet cukup satu approver GH atau DH sebelum saldo dipotong.

## 1.3.0 — 16 November 2026

**Sertifikat, trainer, assessment, dan atribut kelas**

### Baru

- Modul Sertifikat (terbit lintas kanal, editor template berbasis komponen), Trainer, dan Assessment untuk semua peran.
- Beranda peserta dengan kategori dan halaman Usulan Kursus.
- Seluruh atribut kelas LMS lama beserta validasinya, banyak batch per pengajuan, dan Harga Vendor lewat RAB untuk Corporate/Group Wallet.

### Perubahan

- Chapter video memakai unggah berkas; level evaluasi 2 dan 3 bisa memilih pre-test/post-test.

### Perbaikan

- Tata letak admin responsif, sidebar ciut, dan tab bar yang bisa digeser.

## 1.2.0 — 13 November 2026

**Putaran 3: Corpu Pusat/Entitas dan admin penuh**

### Baru

- Corpu Pusat dan Entitas dengan cakupan hirarki entitas untuk admin, Vendor, dan Subcon.
- Admin bisa membuat, mengubah, dan mengarsipkan kursus dan kelas, serta mengelola Vendor, Subcon, trainer, dan peserta.
- Vendor menyusun chapter dan tes di pengajuan (tetap disetujui Corpu).

## 1.1.0 — 13 November 2026

**Putaran 2: Subcon, review materi, trainer**

### Baru

- Subcon: Tugas Saya, penyusun chapter, pre-test, dan post-test, lalu kirim ke Vendor.
- Vendor: Review Materi (ubah langsung dan konfirmasi), atau menyusun materi tanpa Subcon.
- Trainer internal/eksternal dan Direktori Trainer.

## 1.0.0 — 12 November 2026

**Putaran 1: pengajuan, review, dan jalur peserta**

### Baru

- Vendor mengajukan kursus dalam 3 langkah dan kelas baru dalam 1 layar, dengan status dan revisi yang terlihat.
- Admin Corpu: antrean review, "Setujui dan terbitkan", catatan per bagian, dan tolak.
- Peserta: jelajah, daftar/bayar dengan wallet, ruang belajar, tes, penilaian, dan sertifikat.
