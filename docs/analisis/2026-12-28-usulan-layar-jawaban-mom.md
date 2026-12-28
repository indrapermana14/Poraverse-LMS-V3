---
type: usulan
tanggal: 2026-12-28
status: disetujui dan dibangun 2026-12-28 (versi 1.35.0)
---

# Usulan layar: enam perubahan dari jawaban P1–P7

Dasar: jawaban user 2026-12-28 atas pertanyaan di [[2026-12-24-rencana-perubahan-mom-23-desember]].
**Disetujui user 2026-12-28 dan sudah dibangun di versi 1.35.0**; keputusannya di [[2026-12-28-jawaban-mom-23-desember]]. Bagian bertanda **Usulan** adalah tafsiran yang belum Anda sebutkan.

| No | Perubahan | Jawaban Anda |
|---|---|---|
| 1 | Moderasi video singkat | Disetujui admin |
| 2 | Metode kelas | Hanya Online dan Offline; Hybrid dan Belajar mandiri dihapus |
| 3 | Klaim Learning Hour | Hanya untuk sertifikasi |
| 4 | Form Vendor/Subcon dan undang akun | PIC dan akun diambil dari daftar user/karyawan, dengan saringan internal/eksternal; Bidang tetap diketik |
| 5 | Top up Individual Wallet | Berakhir di Admin Corpu Pusat: atasan, lalu Admin Pusat |
| 6 | Jenis kelas dan Kategori kelas | "Kategori kelas" lama menjadi "Jenis kelas"; Kategori kelas baru berisi lima pilihan |

Menunggu BPO (P5): aturan Leadership, Business & Operational, dan IDP Program, serta tab di Pengembangan Saya.

---

## 1. Moderasi video singkat

**Alur**

| Pengirim | Sekarang | Menjadi |
|---|---|---|
| Peserta | Langsung tayang | Menunggu persetujuan |
| Vendor | Langsung tayang | Menunggu persetujuan |
| Admin Corpu | Langsung tayang | Tetap langsung tayang |

Pemutus: Admin Corpu entitas pengirim. Admin Corpu Pusat dan Superadmin bisa memutuskan semua video.

**Kelola Video Singkat (Admin Corpu)**

```
Kelola Video Singkat                                     [+ Tambah video]
[Menunggu persetujuan 3] [Tayang 9] [Terjadwal 1] [Ditolak 1] [Berakhir 2] ...

Video               Pengirim            Tampil untuk     Status       Aksi
[>] Pengalaman K3   Dewi · Peserta      PT Pelindo ...   Menunggu     [Tinjau]
```

**Tinjau** membuka satu jendela:

```
+----------------+  Pengalaman ikut kelas K3
|                |  Dewi Anggraini · Peserta · PT Pelabuhan Indonesia
|   video 0:48   |  Kursus: Dasar Keselamatan Kerja · Batch 2
|                |  Tampil untuk: entitas dan rumpun yang sama
+----------------+  Dikirim 28 Des 2026, 09.10
                                          [Tolak]  [Setujui dan tayangkan]
```

- Tolak wajib beralasan, minimal 10 huruf. Pengirim menerima alasannya.
- Pengirim melihat status **Menunggu persetujuan** atau **Ditolak** beserta alasannya, dengan tombol **Perbaiki dan kirim ulang**.
- Tombol di form peserta dan Vendor menjadi **Kirim untuk disetujui**.
- **Usulan:** masa tayang 6 bulan video peserta dihitung sejak disetujui.
- **Usulan:** bila Vendor mengganti berkas, judul, atau keterangan video yang sudah tayang, video menunggu persetujuan lagi.
- Video yang sekarang tayang tetap tayang.

Membatalkan "langsung tayang, tanpa persetujuan" di [[2026-12-09-video-singkat]].

## 2. Metode kelas: Online dan Offline

```
Metode pembelajaran *
[ Online                       ]  [ Offline                      ]
[ Lewat materi atau tatap maya ]  [ Tatap muka di lokasi         ]

Online  -> Tautan pembelajaran (opsional)
Offline -> Kota pelaksanaan *   Lokasi pembelajaran *
```

| Data lama | Menjadi |
|---|---|
| Belajar mandiri, Online tatap maya | Online |
| Tatap muka, Hybrid | Offline |

- **Usulan:** tautan Online **opsional**, karena sebagian kelas Online hanya berisi materi tanpa rapat daring.
- Kelas Hybrid lama tidak punya isian lokasi. Kelas yang sudah terbit tetap jalan; draft akan diminta mengisi lokasi.
- SPPD tetap hanya untuk Offline. Kelas Qubisa menjadi Online.
- Label "Belajar mandiri" pada kelas tanpa jadwal (Kursus Vendor dan Panel Trainer) menjadi "Tanpa jadwal".
- Ikut berubah: tabel atribut, template impor CSV, ringkasan pengajuan, saringan, grafik metode, laporan, panduan.

## 3. Klaim Learning Hour: hanya sertifikasi

**Form pegawai**

```
Klaim Learning Hour
(i) Klaim hanya untuk sertifikasi, misalnya sertifikat keahlian, profesi,
    atau lisensi. Pelatihan, webinar, dan seminar tidak menambah Learning Hour.

Nama sertifikasi *        Penyelenggara *
...
Jenis sertifikat: Sertifikasi (tetap, bukan pilihan)
```

- Panel Admin: **Tipe pelatihan** tetap "Sertifikasi", tidak perlu dipilih. Sumber dan kompetensi tetap diisi.
- Sertifikat selain sertifikasi tetap bisa **disimpan** lewat Unggah sertifikat, tanpa menambah Learning Hour.
- Klaim lama yang sudah diterima tidak berubah.
- **Usulan:** klaim jenis lain yang sedang menunggu tetap bisa diputuskan admin. Klaim yang ditolak hanya bisa dikirim ulang bila memang sertifikasi.

## 4. Vendor dan Subcon: PIC dan akun dari daftar user

**Form Tambah/Ubah Vendor dan Subcon**

```
PIC
( Karyawan internal | User eksternal )
[ Cari nama, NIPP, atau email                      v ]
   Rizky Pratama · 117251 · Kantor Pusat
   Hendra Saputra · 110482 · Regional 1 Belawan

Email    rizky.pratama@...   (otomatis)
Telepon  +62 812 ...         (otomatis)
Bidang   [ Contoh: Materi K3 ]   <- tetap diketik
```

- Saringan awal mengikuti Tipe Vendor/Subcon (Internal atau Eksternal) dan boleh diganti.
- Email dan Telepon tidak bisa diketik; perubahan dilakukan di data user.
- Form Subcon mendapat isian Telepon supaya sama dengan Vendor.
- **Usulan:** PIC tetap boleh dikosongkan, seperti sekarang.
- PIC lama yang tidak ada di daftar user tetap tampil sampai diganti.
- **Usulan:** saat Vendor yang mengisi (Subcon Saya), daftar baru muncul setelah mengetik minimal 3 huruf, supaya seluruh data karyawan tidak terbuka untuk pihak luar.

**Tab Akun: undang dari daftar yang sama**

```
Undang akun PMLI
( Karyawan internal | User eksternal )
[ Cari nama, NIPP, atau email                      v ]
Email dan Jabatan   (otomatis)
Peran   (o) PIC utama   ( ) Anggota
                                        [Batal] [Kirim undangan]
```

- Nama, email, dan jabatan tidak lagi diketik. Mengundang, membatalkan, dan menonaktifkan akun tetap ada.
- Orang yang dipilih sudah punya akun Portaverse, jadi ia cukup menekan **Terima** di notifikasi, tanpa membuat kata sandi baru.
- **Usulan:** karyawan internal yang menjadi akun Vendor tetap punya akses pesertanya.
- User yang sudah terikat ke Vendor/Subcon lain tampil tetapi tidak bisa dipilih, dengan keterangan nama mitranya.
- Tetap berlaku: Vendor/Subcon Eksternal hanya satu akun, dan satu akun hanya untuk satu mitra.

**Akibat yang perlu Anda setujui:** Vendor tidak bisa lagi mengundang orang baru lewat email. Orang luar yang belum
terdaftar harus ditambahkan dulu sebagai user eksternal di manajemen user, baru bisa dipilih.

## 5. Top up Individual Wallet berakhir di Admin Pusat

| Pegawai | Tahap 1 | Tahap 2 |
|---|---|---|
| PT Pelabuhan Indonesia | DH/GH | Admin Corpu Pusat (tetap) |
| Anak perusahaan | Atasan (tetap) | **Admin Corpu Pusat** (sebelumnya Admin Corpu entitas) |

- Layar tidak berubah susunannya. Admin entitas tetap melihat antrean pegawainya, tanpa tombol, dengan keterangan "Menunggu Admin Corpu Pusat".
- Pengajuan yang sedang menunggu admin entitas dialihkan ke Admin Pusat. Riwayat lama tidak berubah.
- Pegawai tanpa data atasan langsung ke Admin Pusat.
- Tidak ada tahap SDM.

Menggantikan butir 2 dan 7 di [[2026-12-16-top-up-iw-dua-tahap]].

## 6. Jenis kelas dan Kategori kelas

```
Kategori kelas *     Jenis kelas *      Tipe kelas *     Tingkat kesulitan *
[ Leadership   v ]   [ Pelatihan  v ]   [ Internal v ]   [ Basic         v ]
```

| Isian | Pilihan |
|---|---|
| **Kategori kelas** (baru) | Leadership, Business & Operational, IDP Program, Fundamental, General |
| **Jenis kelas** (nama baru) | Pelatihan, Workshop, Sertifikasi |

- Satu kelas satu kategori. Isian ada di kelas, bukan di kursus, mengikuti gambar Anda.
- Data lama: isi "Kategori kelas" pindah ke Jenis kelas. Kategori baru terisi Fundamental untuk kelas yang ada di daftar Fundamental, selain itu General. Admin bisa mengubahnya.
- **Usulan:** kelas berkategori Fundamental otomatis tercentang di "Jadikan kelas Fundamental" saat Admin meninjau. Admin tetap mengisi alasan dan batas waktunya, jadi hanya ada satu daftar Fundamental.
- Sampai P5 dijawab, Leadership, Business & Operational, dan IDP Program baru berupa label kelas. Tab Mandatori, Fundamental, Rekomendasi, dan General di Pengembangan Saya belum berubah.
- Ikut berubah: tabel atribut, template impor CSV, ringkasan pengajuan, permintaan kursus, form kelas Qubisa, unduhan, panduan.

---

## Urutan pengerjaan

1. Top up (5) dan klaim Learning Hour (3): kecil, aturannya jelas.
2. Metode (2) dan jenis/kategori kelas (6): menyentuh form kelas yang sama, jadi dikerjakan bersama.
3. Moderasi video (1).
4. Form dan akun Vendor/Subcon (4).
