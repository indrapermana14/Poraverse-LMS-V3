---
type: usulan
tanggal: 2026-12-28
status: disetujui user 2026-12-28, sudah dibangun (versi 1.36.0)
---

# Usulan layar: Tahap 2 dari MoM 23 Desember 2026

Dasar: Tahap 2 di [[2026-12-24-rencana-perubahan-mom-23-desember]]. Keadaan "Sekarang" dibaca dari
kode pada 2026-12-28. Bagian bertanda **Usulan** adalah pilihan yang belum Anda sebutkan; koreksi
bila keliru.

> **2026-12-28: disetujui dan dibangun.** Butir 1 sampai 6 selesai di versi 1.36.0; butir 7 tidak
> dikerjakan sesuai usulan. User menambah satu permintaan: unggah Excel berisi NIPP untuk daftar
> Individu di dialog Target Wajib Kelas. Penyesuaian saat membangun dan hal yang masih terbuka
> dicatat di [[2026-12-28-tahap-2-mom-23-desember]].

## Yang sudah selesai dari Tahap 2

| Bagian | Isi | Status |
|---|---|---|
| 2A (2.4) | Metode hanya Online dan Offline | Selesai, 1.35.0 |
| 2B (1.4) | Moderasi video singkat | Selesai, 1.35.0 |
| 2C (2.7) | Realisasi hanya kursus: klaim Learning Hour hanya sertifikasi | Selesai, 1.35.0 |

## Yang diusulkan dibangun

| No | Perubahan | Butir MoM | Layar |
|---|---|---|---|
| 1 | Kursus untuk semua rumpun jabatan | 4.3 | Form kursus |
| 2 | Asal kursus tiga kelompok, tahun berjalan | 2.1 | Pengembangan Saya |
| 3 | Ringkasan sertifikat keahlian | 2.8, 2.9 | Beranda peserta, Pengembangan Saya, form sertifikat |
| 4 | Grafik Evaluasi Level 3 per pelatihan | 3.2 | Tim Saya |
| 5 | Kompetensi lewat Excel | 7.1 | Manajemen Kompetensi |
| 6 | Lampiran penagihan per kelas | 6.2 | Detail kelas Admin dan Vendor |
| 7 | Baris kursus beranda tanpa geser (opsional) | 1.2 | Beranda peserta |

---

## 1. Kursus untuk semua rumpun jabatan

**Sekarang.** Rumpun jabatan wajib dan hanya satu (`CourseForm.jsx`, `rules.js`). Fungsi jabatan
opsional dan bergantung pada rumpun. Tidak ada pilihan "semua".

```
Rumpun jabatan *                      Fungsi jabatan (opsional)
[ Semua rumpun jabatan          v ]   [ Berlaku untuk semua fungsi   ] (terkunci)
  Semua rumpun jabatan
  Operasi Terminal
  Keuangan
  ...
```

- Pilihan **Semua rumpun jabatan** di urutan teratas. Bila dipilih, Fungsi jabatan terkunci, dan
  "Rumpun/Fungsi jabatan tambahan" di form kelas disembunyikan.
- Pratinjau "Kursus ini akan muncul untuk peserta" menjadi satu baris: **Semua pegawai**.
- Di Jelajah, kursus ini muncul di saringan rumpun mana pun.
- **Usulan:** di Pengembangan Saya kursus ini masuk tab **General**, bukan Rekomendasi. Alasannya,
  Rekomendasi dihitung dari kecocokan rumpun dan aspirasi; kursus untuk semua orang akan memenuhi
  tab Rekomendasi setiap pegawai.
- **Usulan:** di grafik per rumpun (Dashboard LMS, Bidang yang dipelajari) kursus ini tampil sebagai
  kelompok "Semua rumpun".
- Kursus lama tidak berubah.

## 2. Asal kursus: tiga kelompok, tahun berjalan

**Sekarang.** Grafik pai "Asal kursus" di Pengembangan Saya punya lima kelompok dan menghitung semua
tahun (`growth.js`, `DashboardInsights.jsx`).

| Sekarang | Menjadi |
|---|---|
| Undangan | **Penugasan** |
| Ditugaskan | **Penugasan** |
| Daftar sendiri | **Pendaftaran mandiri** |
| Pelatihan luar LMS | **Pelatihan luar LMS** |
| SAP | **Usulan:** Pelatihan luar LMS |

- Grafik hanya menghitung **tahun berjalan**, dengan keterangan "Tahun 2026" di kartunya.
- Saringan asal di Riwayat kursus mengikuti tiga kelompok yang sama.
- Tab Sertifikat tetap memuat semua tahun; hanya nama kelompoknya yang ikut berubah.
- **Usulan:** pelatihan luar LMS yang masih menunggu atau ditolak tidak dihitung di grafik. Sekarang
  keduanya ikut terhitung.

## 3. Ringkasan sertifikat keahlian

**Sekarang.** Semua sertifikat dihitung, termasuk kehadiran, kelulusan, yang menunggu, dan yang
ditolak. "Tanpa masa berlaku" tidak punya kelompok sendiri; dihitung sebagai Aktif.

**Yang dihitung sebagai sertifikat keahlian (Usulan):**

| Sumber | Syarat |
|---|---|
| Kelas Portaverse | Jenis kelas Sertifikasi, atau template berkategori Sertifikasi |
| Unggahan dan isian manual | Jenis "Keahlian (BNSP/LSP)" atau "Uji kompetensi", sudah disetujui |
| Klaim Learning Hour | Sudah disetujui (selalu sertifikasi) |
| SAP | Asal "Keahlian" |

```
Sertifikat keahlian                                  [Lihat semua]
  7 sertifikat
  [ Aktif 4 ] [ Segera kadaluarsa 1 ] [ Kadaluarsa 1 ] [ Tanpa masa berlaku 1 ]
```

| Tempat | Sekarang | Menjadi |
|---|---|---|
| Beranda peserta, kartu "Sertifikat" | Semua sertifikat | "Sertifikat keahlian", empat kelompok |
| Pengembangan Saya, kotak "Sertifikat berlaku" | Aktif + segera kadaluarsa, semua jenis | "Sertifikat keahlian berlaku": Aktif + Segera kadaluarsa + Tanpa masa berlaku |
| Pengembangan Saya, donat "Status sertifikat" | 5 status, semua jenis | "Status sertifikat keahlian", empat kelompok |
| Tab Sertifikat, kartu angka | Semua jenis | Empat kelompok keahlian |
| Tab Sertifikat, daftar | Semua sertifikat | Tetap semua, ditambah saringan **Jenis: Keahlian / Lainnya** |

- Sertifikat yang menunggu persetujuan atau ditolak tetap terlihat di daftar dan di jendela
  "Sertifikat saya", tetapi tidak masuk angka ringkasan.
- Form Unggah sertifikat, Isi manual, dan Klaim Learning Hour: keterangan "Kosongkan bila seumur
  hidup" diganti centang **Tanpa masa berlaku**. Bila tidak dicentang, tanggal berlaku wajib diisi
  untuk jenis keahlian.
- Sertifikat kehadiran dan kelulusan tidak hilang; hanya tidak dihitung di ringkasan keahlian.

## 4. Grafik Evaluasi Level 3 per pelatihan

**Sekarang.** Tim Saya menggambar satu garis per bawahan. Nilai semua pelatihan dirata-rata per
tahap, jadi tidak terlihat pelatihan mana yang nilainya naik atau turun (`TeamDashboard.jsx`).
Saringan hanya "Semua bawahan".

```
Nilai Evaluasi Level 3
[ Semua pelatihan      v ]  [ Semua bawahan  v ]

Semua pelatihan  : batang. Sumbu datar = bawahan, satu batang per pelatihan,
                   tinggi = nilai tahap terakhir yang sudah dinilai.
Satu pelatihan   : garis per bawahan dari Tahap 1 sampai tahap terakhir (seperti sekarang),
                   dengan garis putus-putus rata-rata tim.
```

- Saringan baru **Pelatihan**. Daftarnya hanya pelatihan yang punya Evaluasi Level 3 untuk tim itu.
- Arahkan kursor ke batang: nama pelatihan, kelas, tahap, nilai, tanggal dinilai.
- Lencana di bawah grafik ("Nama: 60 → 75, naik 15") tampil setelah satu pelatihan dipilih.
- Tabel di bawahnya tidak berubah.
- Alasan memakai batang untuk "Semua pelatihan": garis per orang per pelatihan sekaligus terlalu
  ramai untuk tim besar.

## 5. Kompetensi lewat Excel

**Sekarang.** Kompetensi ditambah satu per satu lewat tombol "Tambah kompetensi". Unduh data sudah
ada, unggah belum (`CompetencyPage.jsx`).

```
Manajemen Kompetensi           [Unduh format Excel] [Unggah Excel] [Unduh data]

Setelah berkas dipilih:
+-------------------------------------------------------------------+
| Pratinjau unggahan: kompetensi-2027.xlsx                           |
| [ Baru 12 ]  [ Berubah 3 ]  [ Tidak berubah 40 ]  [ Salah 2 ]      |
|                                                                   |
| Baris  Kompetensi           Klasifikasi    Status   Keterangan    |
| 5      Manajemen Risiko     Teknis Generik Baru                   |
| 9      Keselamatan Kerja    Inti           Berubah  Definisi      |
| 14     Analisis Data        Teknis X       Salah    Klasifikasi   |
|                                             tidak dikenal         |
|                                [Batal] [Simpan 15 kompetensi]      |
+-------------------------------------------------------------------+
```

- Kolom format: Kode, Nama kompetensi, Klasifikasi, Kelompok kompetensi, Definisi, Fungsi jabatan
  (dipisah titik koma, atau "Semua"), dan indikator per level.
- Baris dicocokkan dengan data lama lewat Kode; bila Kode kosong, lewat nama.
- Baris salah tidak ikut disimpan dan alasannya tertulis. Baris lain tetap bisa disimpan.
- Unggahan tidak pernah mengarsipkan atau menghapus kompetensi yang tidak ada di berkas.
- **Usulan:** tombol "Tambah kompetensi" dihapus sesuai rapat. **Ubah** dan **Arsipkan** per
  kompetensi tetap ada untuk koreksi cepat.
- Yang boleh mengunggah tetap Admin Corpu Pusat dan Superadmin.
- Memakai pustaka Excel yang sudah ada dan pola pratinjau dari unggah penerima Individual Wallet.
  Tanpa dependensi baru.

## 6. Lampiran penagihan per kelas

**Sekarang.** Unduhan per kelas terpisah-pisah: absensi, Evaluasi Level 3, perjalanan dinas. Daftar
peserta tidak bisa diunduh, dan tidak ada satu berkas yang memuat semuanya.

Tombol **Unduh lampiran penagihan** di tab Peserta pada detail kursus (Admin) dan Kursus Saya
(Vendor), di sebelah "Daftar peserta | Absensi". Hasilnya satu berkas Excel:

| Lembar | Isi |
|---|---|
| Ringkasan | Kursus, kelas, jadwal, metode, penyelenggara, metode pembayaran, harga, jumlah peserta, total biaya |
| Peserta | Nama, NIPP, entitas, tanggal daftar, status, cara terdaftar, harga dibayar, wallet pembayar |
| Kehadiran | Hadir atau tidak per chapter, jumlah hadir |
| Penyelesaian | Progres, nilai pre-test dan post-test, lulus atau tidak, sertifikat |

- Total biaya = harga kelas × peserta berstatus berjalan atau selesai. Peserta yang menunggu
  persetujuan, ditolak, atau dikeluarkan tercantum tetapi tidak dihitung.
- Vendor hanya bisa mengunduh kelas miliknya. Admin Corpu mengikuti cakupan entitasnya.
- **Usulan:** isi lembar di atas dibangun sekarang sebagai bahan diskusi; daftar dokumen yang
  benar-benar diminta P2P tetap perlu dipastikan BPO.

## 7. Baris kursus di beranda (opsional)

**Sekarang.** Rumpun jabatan sudah disusun ke bawah dalam kisi. Baris kursus (Lanjutkan belajar,
Baru, Populer, minat) menampilkan 4 kartu dan bisa digeser sampai 8 kartu, dengan tautan "Lihat
semua".

- Rapat hanya meminta rumpun disusun ke bawah, dan itu sudah selesai.
- **Usulan: tidak dikerjakan.** Bila tetap ingin seragam, baris kursus menampilkan 4 kartu tanpa
  geser (2 di HP), sisanya lewat "Lihat semua".

---

## Urutan dan cara memeriksa

1. Form kursus (1), lalu Pengembangan Saya (2, 3), Tim Saya (4), Kompetensi (5), lampiran (6).
2. Tiap layar ditelusuri sebagai peran yang memakainya (Peserta, Atasan, Admin Corpu Pusat, Admin
   Corpu Entitas, Vendor), di ukuran desktop dan HP.
3. Data lama di browser harus tetap terbuka.
4. Panduan, tutorial, dan Riwayat Versi diperbarui untuk layar yang berubah.

## Tidak termasuk

- Kategori ILF dan tab Pengembangan Saya (Tahap 3, menunggu BPO, P5).
- Sinkronisasi SAP (7.4, menunggu akses).
