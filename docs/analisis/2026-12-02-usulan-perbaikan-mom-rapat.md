---
type: analisis
tanggal: 2026-12-02
---

# Usulan perbaikan dari MOM rapat 1 Desember 2026

Sumber: [[2026-12-01-mom-rapat]]. Isi dokumen ini adalah usulan flow; belum dibangun.
Status tiap butir dicek di kode prototype pada 2026-12-02.

## 1. Posisi prototype saat ini

| No | Tindak lanjut MOM | Status di prototype | Catatan |
|---|---|---|---|
| 1 | Nama menu Trainer, Sertifikat, Pengembangan Saya | **Sebagian** | "Sertifikat" sudah. "Manajemen Trainer" (`navConfig.js`) dan "Perkembangan Saya" (menu, panduan, FAQ) belum |
| 2 | "Wajib untuk Anda" pindah ke Pengembangan Saya | **Belum** | Masih baris kedua di `LearnerHome.jsx` |
| 3 | Fundamental / Mandatory / Rekomendasi | **Sebagian** | Fundamental sudah lewat Atur Rekomendasi dengan masa tampil. "Untuk jabatan Anda" sudah = rumpun + fungsi sama. Baris otomatis "rumpun sama, fungsi beda" belum ada. Daftar kurasi manual Kemampuan saat ini, Kompetensi Anda, Kemampuan masa depan masih ada |
| 4 | Cuplikan materi di detail kelas | **Belum** | |
| 5a | Periode kelas tanpa batas | **Sudah** | `noEndDate`, [[2026-11-25-kelas-berlaku-selamanya]] |
| 5b | Kuota peserta tanpa batas | **Belum** → **Selesai 2026-12-02** (v1.17.0) | Tercatat "dicatat dulu" di Belum diputuskan. Dibangun: hanya kelas OSL gratis Individual Wallet (`unlimitedAllowed` di `rules.js`) |
| 6 | Minimum peserta, tutup penjualan, batal otomatis, saldo IW kembali | **Sebagian** → **Selesai 2026-12-02** (v1.17.0) | Peserta minimum sudah ada dan divalidasi. Dibangun: isian Penjualan ditutup, batal otomatis, pengembalian saldo, notifikasi (`salesClose.js`) |
| 7 | Kursus penugasan tidak bisa dibeli, harga tidak tampil | **Bertentangan** | Saat ini pegawai di luar target bisa "Ajukan ikut" lalu disetujui admin, dan biayanya ditanggung CW/GW ([[2026-11-25-aturan-cw-gw]]). Harga sudah tampil "Ditanggung perusahaan". Pesan "tidak terdaftar di group wallet" berasal dari LMS lama, tidak ada di prototype |
| 8 | GW Kantor Pusat disetujui admin wallet Corpu | **Sebagian** | GW → GH/DH pemilik wallet; tanpa approver jatuh ke Admin Wallet. Belum ada aturan khusus GW Kantor Pusat |
| 9 | Dokumen konfirmasi pemesanan dan unduh data permintaan | **Belum** | `CourseRequestsPage.jsx` belum punya unduh atau dokumen |
| 10 | Tagihan permintaan mengikuti wallet entitas peminta | **Belum** | Wallet pembayar dipilih bebas di form kelas |
| 11 | Harga Vendor dua opsi; selisih Subcon–Vendor sesuai perjanjian | **Sebagian** | Ada: otomatis dari harga Subcon + margin, impor RAB, tabel rincian. Belum: isi total saja ("teks bebas"), margin dari perjanjian di Master Vendor |
| 12 | Dashboard per rumpun | **Belum** | Dashboard LMS sudah punya Jangkauan pegawai, Tingkat penyelesaian, per bulan, Eval L1, sebaran entitas asal peserta |
| 13 | Ringkasan angka di dashboard kerja admin | **Sudah** | `AdminHome.jsx`: menunggu review, sedang direvisi, pendaftaran, top up, pembayaran |
| 14 | Metode dan kategori kelas | **Sebagian** | Metode sudah: Belajar mandiri (OSL), Online tatap maya, Tatap muka, Hybrid. Kategori masih 5: Seminar, Pelatihan, Workshop, Penjenjangan, Sertifikasi |

## 2. Usulan per butir

### A. Perbaikan kecil (tanpa usulan layout)

**A1. Nama menu** (butir 1)
- "Manajemen Trainer" → **Trainer** untuk Vendor, Subcon, Admin.
- "Perkembangan Saya" → **Pengembangan Saya** di menu peserta, judul halaman, panduan, FAQ, tur, dan pesan notifikasi.
- Alamat `/belajar/perkembangan` tetap supaya tautan lama tidak putus.

**A2. Label metode dan kategori** (butir 14)
- Metode diberi kode yang dipakai rapat: "Belajar mandiri (OSL)", "Online tatap maya (live)".
- Kategori menjadi tiga: **Pelatihan, Sertifikasi, Workshop**. Data lama Seminar → Workshop dan Penjenjangan → Pelatihan. *Perlu konfirmasi, lihat P5.*

### B. Pengalaman peserta

**B1. Tiga jenis kursus untuk tiap pekerja** (butir 2 dan 3)

| Jenis | Aturan | Siapa | Tampil di |
|---|---|---|---|
| Fundamental | Kursus yang ditandai Admin Corpu untuk periode tertentu (sudah ada di Atur Rekomendasi) | Admin Corpu Pusat/Entitas | Pengembangan Saya + baris beranda |
| Wajib (Mandatory) | Rumpun **dan** fungsi kursus sama dengan posisi pekerja, **atau** pekerja masuk Target Wajib Kelas | Otomatis | Pengembangan Saya |
| Rekomendasi | Rumpun sama, fungsi berbeda | Otomatis | Beranda |

- Pengembangan Saya mendapat bagian baru di atas: **Kursus untuk Anda** dengan tab Wajib dan Fundamental. Tiap kursus menampilkan status (belum mulai, berjalan, selesai) dan tenggat bila ada.
- Beranda: baris "Wajib untuk Anda" dihapus dan diganti satu kartu ringkas "3 kursus wajib belum selesai → Lihat di Pengembangan Saya", supaya pekerja tetap tahu tanpa memenuhi beranda.
- Baris "Untuk jabatan Anda" diganti **Rekomendasi untuk rumpun Anda** (rumpun sama, fungsi beda).
- Fundamental dengan tenggat bisa diberi pilihan **daftarkan otomatis** di Atur Rekomendasi. Kelas yang dipilih adalah kelas berjalan pertama yang masih punya kursi.
- Alasan: aturan rapat bisa dihitung dari data posisi yang sudah ada; satu-satunya keputusan manual tinggal Fundamental.

**B2. Cuplikan materi** (butir 4)
- Vendor/Subcon menandai satu atau beberapa konten chapter sebagai **Pratinjau gratis** di penyusun chapter (maksimal 2 konten).
- Detail kelas peserta: bagian "Cuplikan materi" berisi daftar konten bertanda pratinjau, bisa dibuka tanpa mendaftar (video/PDF di jendela).
- Kursus tanpa pratinjau tidak menampilkan bagian ini.
- Alasan: pola Udemy/Coursera; tidak menambah langkah wajib untuk Vendor.

### C. Atribut kelas dan penjualan

**C1. Kuota tanpa batas** (butir 5b)
- Kotak centang "Tanpa batas peserta" di samping Peserta maksimum.
- Hanya bisa dipilih untuk kelas **gratis** dengan metode **Belajar mandiri (OSL)**. Kelas lain tetap wajib mengisi angka, karena ada trainer dan ruang.
- Dicentang: Peserta maksimum terkunci dan tampil "Tanpa batas"; peserta minimum tidak wajib; aturan batal otomatis (C2) tidak berlaku.

**C2. Periode penjualan, minimum peserta, batal otomatis** (butir 6)
- Penjualan dibuka **sejak kelas terbit** (tanpa isian). Vendor bisa menerbitkan beberapa kelas sekaligus jauh sebelum mulai.
- Isian baru **Penjualan ditutup** (wajib untuk kelas berbayar Individual Wallet dengan peserta minimum). Bawaannya 7 hari sebelum tanggal mulai, dan tidak boleh lebih dari tanggal itu (*P3*).
- Pada tanggal tutup, sistem mengecek jumlah pendaftar:
  - **≥ minimum:** kelas berjalan; tombol daftar berubah "Pendaftaran ditutup".
  - **< minimum:** kelas **Dibatalkan otomatis**. Saldo IW tiap pembeli dikembalikan (riwayat wallet: "Pengembalian, kelas batal"). Notifikasi ke peserta, Vendor, dan Admin Corpu. Saldo CW/GW yang ditahan dilepas.
- Detail kelas peserta menampilkan "Dijual sampai 18 Des · butuh minimal 10 peserta, saat ini 8".
- Prototype: pengecekan berjalan saat data dimuat (pola `reminders.js`), dengan contoh satu kelas yang batal.
- Kelas berlaku selamanya dan kelas tanpa batas peserta tidak punya tanggal tutup.

**C3. Kursus penugasan** (butir 7) — *bertentangan dengan keputusan lama, lihat P1*
- Kelas dengan Target Wajib Kelas = **kursus penugasan**. Harga tidak tampil di katalog (sudah), wallet peserta tidak terpotong (sudah).
- Akses publik **Ya**: non-target melihat kelas dengan label "Khusus peserta penugasan". Tombol daftar diganti **"Usulkan kelas serupa"** (membuka Usulan kursus berisi judul kursus ini).
- Akses publik **Tidak**: tidak tampil (sudah).
- Jalur "Ajukan ikut" untuk non-target dihapus, beserta kursi luar target dan persetujuannya.
- Alasan rapat: kursus penugasan bukan untuk dijual; non-target cukup terinspirasi untuk meminta kelas sendiri.

### D. Wallet, permintaan kursus, dan harga

**D1. Persetujuan Group Wallet Kantor Pusat** (butir 8)
- GW milik unit/grup di entitas PT Pelabuhan Indonesia (Persero) → langsung ke **Admin Wallet Corpu Pusat**, tanpa GH/DH.
- GW anak usaha → tetap ke GH/DH lalu admin anak usaha (sudah).
- Halaman Persetujuan menampilkan label "GW Kantor Pusat · diputuskan Admin Wallet Corpu".

**D2. Dokumen konfirmasi pemesanan** (butir 9)
- Saat Admin mengirim permintaan kursus ke Vendor, sistem membuat **Konfirmasi Pemesanan Kursus**: data peminta dan entitas, kursus, jadwal, jumlah peserta, wallet pembayar, perkiraan biaya, dan tanda tangan peminta (dari Manajemen Tanda Tangan, konfirmasi PIN).
- Tanpa nomor dan tanpa PO, sesuai rapat.
- Bisa dilihat dan dicetak/PDF oleh Admin dan Vendor dari detail permintaan.
- Daftar permintaan mendapat tombol **Unduh Excel** (pola `exportTable.js`) dengan filter yang sedang aktif.

**D3. Tagihan mengikuti peminta** (butir 10)
- Wallet pembayar di permintaan kursus terisi otomatis dengan wallet entitas peminta dan terkunci. Contoh: Admin PSL → GW PSL.
- Target Wajib Kelas tetap boleh pekerja entitas lain.
- Form menampilkan "Tagihan ke: Group Wallet PSL (entitas Anda)".

**D4. Harga Vendor dan selisih Subcon** (butir 11)
- Harga Vendor punya dua cara: **Isi total** (satu angka + keterangan teks) atau **Rincian** (tabel item/impor RAB yang sudah ada).
- Master Vendor mendapat isian **Selisih harga Subcon sesuai perjanjian (%)** per Vendor.
- Kelas Individual Wallet: margin terisi dari Master Vendor. Bila harga Vendor menyimpang dari harga Subcon + selisih perjanjian, form dan halaman review Corpu menampilkan peringatan "Selisih 12%, perjanjian 7%" (tidak memblokir, supaya pengecualian tetap bisa diajukan dengan catatan).
- Alasan: menjawab temuan audit tanpa menambah persetujuan.

### E. Dashboard

**E1. Pelatihan sesuai rumpun** (butir 12)
- Bagian baru di Dashboard LMS: untuk tiap rumpun pekerja, **persentase pekerja yang mengikuti minimal satu kelas di rumpunnya sendiri**, beserta jumlah yang ikut di luar rumpun.
- 10 teratas, bisa diurutkan; mengikuti filter periode dan entitas yang sudah ada.
- Data rumpun pekerja memakai direktori contoh.

## 3. Perlu keputusan sebelum dibangun

| No | Pertanyaan | Usulan saya |
|---|---|---|
| P1 | Kursus penugasan: hapus "Ajukan ikut" untuk non-target? Ini membalik [[2026-11-25-aturan-cw-gw]] | Ya, ikuti rapat |
| P2 | Daftar kurasi manual Kemampuan saat ini, Kompetensi Anda, Kemampuan masa depan, dan PICA: tetap atau dihapus setelah Wajib/Rekomendasi otomatis? | PICA dan Penugasan tetap (manual, bertenggat); tiga lainnya dihapus |
| P3 | Jeda tanggal tutup penjualan sebelum mulai | Bawaan 7 hari, boleh diubah Vendor, minimal 1 hari |
| P4 | MOM bagian 5: "kursus terbuka dengan wallet butuh persetujuan atasan dan admin wallet". Saat ini Individual Wallet tanpa persetujuan ([[2026-11-25-iw-tanpa-persetujuan]]) | Tetap tanpa persetujuan; kalimat rapat dianggap untuk GW. Perlu konfirmasi |
| P5 | Kategori Seminar dan Penjenjangan dihapus? | Ya, dipetakan ke Workshop dan Pelatihan |
| P6 | Bagian jabatan di Pengembangan Saya dihapus? | Tunda sampai ada jawaban |

## 4. Tidak masuk usulan ini

- Integrasi PMS/TMS dan 10-20-70: di luar prototype; cukup dicatat.
- Kelas live virtual dan peserta terlambat: menunggu jawaban rapat.
- Kursus migrasi V1 tanpa pembagian biaya: urusan migrasi data.

## 5. Urutan kerja yang diusulkan

| Gelombang | Isi | Alasan urutan |
|---|---|---|
| 1 | A1, A2, D1, D3 | Kecil dan tidak bergantung keputusan besar. **Selesai 2026-12-02, v1.15.0** (P5 diputuskan: Seminar → Workshop, Penjenjangan → Pelatihan) |
| 2 | B1, C3 | Mengubah apa yang dilihat peserta; butuh P1 dan P2. **Selesai 2026-12-02, v1.16.0** (P1: Ajukan ikut dihapus; P2: tiga daftar manual dihapus). Belum: daftarkan otomatis Fundamental; tombol "Usulkan kelas serupa" diganti kalimat arahan karena halaman Usulan peserta sudah tidak ada |
| 3 | C1, C2 | Atribut kelas dan proses otomatis; butuh P3. **Selesai 2026-12-02, v1.17.0** (P3 diputuskan: tutup penjualan bawaan 7 hari sebelum mulai; tanpa batas hanya untuk OSL gratis). Proses batal otomatis berjalan saat data dimuat (`src/data/salesClose.js`); di produk perlu job terjadwal harian |
| 4 | D2, D4, E1, B2 | Fitur baru yang berdiri sendiri |
