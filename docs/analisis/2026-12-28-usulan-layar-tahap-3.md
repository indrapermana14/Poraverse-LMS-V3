---
type: usulan
tanggal: 2026-12-28
status: disetujui user 2026-12-28, sudah dibangun (versi 1.37.0)
---

# Usulan layar: Tahap 3 dari MoM 23 Desember 2026

> Sudah dibangun sebagai versi 1.37.0. Keputusan dan hal yang berbeda dari usulan ini dicatat di
> [[2026-12-28-tahap-3-kategori-kelas]]. Keadaan "Sekarang" di bawah adalah keadaan sebelum dibangun.

Dasar: Tahap 3 di [[2026-12-24-rencana-perubahan-mom-23-desember]]. Keadaan "Sekarang" dibaca dari
kode pada 2026-12-28 (versi 1.36.0). Bagian bertanda **Usulan** adalah tafsiran saya atas butir yang
di [[context]] masih tercatat "menunggu BPO" (P5); koreksi bila keliru.

## Yang sudah selesai dari Tahap 3

| Bagian | Isi | Status |
|---|---|---|
| 3B (5.1) | Top up Individual Wallet berakhir di Admin Corpu Pusat | Selesai, 1.35.0 |
| 3C (7.2) | PIC dan akun Vendor/Subcon dipilih dari daftar user | Selesai, 1.35.0 |
| 3A (4.2) | "Kategori kelas" lama menjadi Jenis kelas; Kategori kelas baru berisi lima pilihan | Selesai, 1.35.0 |
| 3A (2.1) | Asal kursus (Penugasan, Pendaftaran mandiri, Pelatihan luar LMS) terpisah dari kategori | Selesai, 1.36.0 |

Yang tersisa hanya **3A: kategori dipakai di layar peserta, atasan, dan admin** (butir 2.2 dan 2.3).

## Keadaan sekarang

Ada dua pengelompokan yang berjalan sendiri-sendiri:

| | Kategori kelas (baru) | Kelompok di Pengembangan Saya (lama) |
|---|---|---|
| Isi | Corporate Foundation, Leadership, Business & Operational, Functional, Individual Development Program | Mandatori, Fundamental, Rekomendasi, General |
| Ditentukan | Pembuat kelas, di form kelas (`CLASS_CATEGORIES`, `classOptions.js`) | Dihitung per orang (`CATEGORY` di `CoursesForYou.jsx`, `categoryRule` di `api.js`) |
| Terlihat peserta | Tidak sama sekali | Tab Pengembangan Saya, grafik, unduhan, Beranda |
| Terlihat atasan | Tidak | Grafik "Kursus per kategori" dan "Kursus wajib tim" di Tim Saya |

Kelompok lama mencampur dua hal yang di rapat diminta dipisah:

- **Mandatori** = ditugaskan (Target Wajib Kelas, Penugasan, PICA) **atau** rumpun dan fungsinya sama
  dengan jabatan. Yang pertama soal cara mendapat kursus, yang kedua soal isi kursus.
- **Fundamental** = daftar manual Admin Corpu per kelas (Atur Rekomendasi, "Jadikan Fundamental"),
  dengan alasan dan batas waktu. Sekarang ada juga kategori kelas Corporate Foundation, jadi satu
  hal diisi di dua tempat. Jembatannya baru satu: kelas berkategori Corporate Foundation sudah
  tercentang "Jadikan kelas Fundamental" saat diterbitkan (`ReviewPage.jsx`).
- **Rekomendasi** = aspirasi karier, lalu rumpun sama fungsi lain. **General** = sisanya.

## Yang diusulkan dibangun

| No | Perubahan | Layar |
|---|---|---|
| 1 | Tab Pengembangan Saya mengikuti lima kategori kelas | Pengembangan Saya |
| 2 | Penugasan dan saran menjadi penanda di kartu, bukan kategori | Pengembangan Saya, Beranda peserta |
| 3 | Daftar Fundamental melebur ke Corporate Foundation | Atur Rekomendasi, Review, detail kursus |
| 4 | Grafik, unduhan, dan Tim Saya memakai lima kategori | Pengembangan Saya, Tim Saya |
| 5 | Kategori terlihat di katalog dan bisa disaring | Jelajah, detail kursus, Semua Kursus |
| 6 | Istilah di menu, tutorial, panduan, dan Tanya Jawab | Kartu modul, Panduan |

---

## 1. Tab Pengembangan Saya

```
Sekarang : Dashboard | Mandatori | Fundamental | Rekomendasi | General | Sertifikat
Usulan   : Dashboard | Corporate Foundation | Leadership | Business & Operational | Functional | Individual Development | Sertifikat
```

- Tiap tab berisi kursus terbit yang punya kelas berkategori itu dan terbuka untuk Anda, ditambah
  kursus berkategori itu yang pernah Anda ikuti. Saringan status (Sedang diikuti, Belum diambil,
  Selesai, Terlewat) tetap.
- Kategori melekat di **kelas**. Kursus yang kelas-kelasnya berbeda kategori muncul di tiap tab
  yang cocok, dan kartu hanya menghitung kelas berkategori tab itu.
- Di layar HP tab digeser ke samping seperti sekarang; label terpanjang disingkat
  "Individual Development".
- Tautan lama (`?tab=mandatori`, `fundamental`, `rekomendasi`, `general`) tetap terbuka: diarahkan
  ke Dashboard dengan saringan yang setara (lihat butir 2), supaya notifikasi lama tidak mati.
- **Usulan:** tidak ada aturan otomatis per kategori. Sebuah kursus masuk Leadership karena
  pembuatnya memilih Leadership, bukan karena jabatan pembacanya. Alasan: definisi dan aturan tiap
  kategori belum diberikan BPO, dan label yang dipilih pembuat kursus adalah satu-satunya data yang
  pasti ada.

## 2. Penugasan dan saran menjadi penanda

Yang dulu membentuk tab Mandatori dan Rekomendasi tidak hilang, hanya pindah tempat.

| Dulu | Usulan |
|---|---|
| Tab Mandatori: ditugaskan | Penanda **Penugasan** dengan batas waktu di kartu, di tab kategori mana pun |
| Tab Mandatori: rumpun dan fungsi sama | Penanda **Sesuai jabatan Anda**, diurutkan paling atas di tabnya. Tidak lagi dihitung wajib |
| Tab Rekomendasi: aspirasi karier | Penanda **Sesuai aspirasi karier** |
| Tab Rekomendasi: rumpun sama, fungsi lain | Tanpa penanda; tetap muncul di Jelajah lewat saringan rumpun |
| Tab General | Tidak ada lagi; tiap kursus sudah punya kategori |

- Tab Dashboard mendapat bagian **Penugasan Anda** paling atas: semua kursus yang ditugaskan dari
  kategori mana pun, dengan batas waktu dan tombol lanjut. Ini pengganti fungsi tab Mandatori:
  satu tempat untuk melihat apa yang harus diselesaikan.
- Beranda peserta: kartu "Kursus ditugaskan" dan pita "n kursus belum selesai" membuka bagian itu.
  Kata "mandatori" dan "fundamental" di pita diganti "kursus penugasan".
- Pengingat dan batas waktu tetap mengikuti Penugasan, tidak mengikuti kategori.
- **Usulan:** kursus "rumpun dan fungsi sama" tidak lagi dihitung sebagai kewajiban. Alasan: di
  rapat, kursus dianggap wajib hanya bila ditugaskan. Akibatnya angka "kursus wajib belum selesai"
  di Beranda dan Tim Saya bisa turun.

## 3. Daftar Fundamental melebur ke Corporate Foundation

**Sekarang.** Admin Corpu memasukkan kelas ke daftar Fundamental (paling banyak 8 per
entitas) dengan alasan dan batas waktu, lewat tiga pintu: centang saat menerbitkan,
tombol "Jadikan Fundamental" di detail kursus, dan Atur Rekomendasi.

**Usulan.**

- Tab Corporate Foundation diisi dari **kategori kelas**, bukan dari daftar manual.
- Daftar Fundamental di Atur Rekomendasi dihapus. Centang "Jadikan kelas Fundamental" di Review dan
  tombol "Jadikan Fundamental" di detail kursus ikut dihapus.
- Kelas yang sekarang ada di daftar Fundamental dipindahkan otomatis: kategorinya menjadi Corporate
  Foundation, dan batas waktunya dipertahankan sebagai **Penugasan** untuk entitas pemilik daftar,
  supaya pengingat yang sudah berjalan tidak hilang.
- Admin yang ingin kelas Corporate Foundation wajib diselesaikan memakai jalur yang sama dengan
  kategori lain: Target Wajib Kelas atau Penugasan di Atur Rekomendasi.
- Alasan: dua tempat mengisi hal yang sama membuat datanya bisa berbeda. Sifat "wajib dan punya
  batas waktu" adalah Penugasan, bukan kategori.
- Akibat: [[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]] bagian "Fundamental per kelas"
  dibatalkan lewat catatan keputusan baru.

## 4. Grafik, unduhan, dan Tim Saya

| Layar | Sekarang | Usulan |
|---|---|---|
| Pengembangan Saya, Dashboard: "Kursus per kategori" | Pai 4 kelompok lama | Pai 5 kategori kelas, menurut kelas yang diikuti |
| Unduh data peserta: kolom Kategori | Kelompok lama | Kategori kelas, ditambah kolom Asal |
| Tim Saya: "Kursus per kategori" | Pai 4 kelompok lama | Pai 5 kategori kelas |
| Tim Saya: "Kursus wajib tim" | Kursus yang ditugaskan ke bawahan | Isi tetap, judul menjadi "Kursus penugasan tim" |
| Tim Saya, unduhan: kolom Kategori | Kelompok lama | Kategori kelas |

Kursus luar LMS (unggahan, klaim, SAP) tidak punya kategori kelas dan tampil sebagai
"Tanpa kategori" di grafik.

## 5. Kategori terlihat di katalog

- Jelajah: saringan **Kategori** di samping saringan rumpun; kartu kursus menampilkan kategori
  kelasnya.
- Detail kursus dan pilihan kelas: kategori tiap kelas tertulis di samping jenis dan metodenya.
- Semua Kursus (Admin): saringan Kategori kelas.
- **Usulan:** Dashboard LMS tidak diubah di tahap ini. Alasan: sebarannya sekarang per entitas dan
  rumpun; menambah satu dimensi lagi lebih baik setelah BPO memastikan definisi kategorinya.

## 6. Istilah yang ikut berubah

- Kartu modul LMS di Beranda Portaverse: "Dashboard, kursus Mandatori, Fundamental, Rekomendasi,
  dan General" menjadi "Dashboard, kursus per kategori, dan sertifikat".
- Atur Rekomendasi: keterangan tentang "Wajib sesuai jabatan" dan "Rekomendasi" disesuaikan. Nama
  menunya tetap, karena isinya masih kurasi beranda dan Penugasan.
- Tutorial singkat, Panduan, dan Tanya Jawab yang menyebut tab lama.

## Yang tidak berubah

- Aturan wallet dan persetujuan pendaftaran.
- Baris kurasi di Beranda (Pilihan Pelindo, Terpopuler, Terbaru, Segera mulai) dan Penugasan/PICA
  sebagai sumber Penugasan.
- Isian Kategori kelas dan Jenis kelas di form.
- Data lama di browser: dipindahkan otomatis lewat `upgradeDb`.

## Yang diputuskan user (2026-12-28)

Ketiganya termasuk P5 yang di catatan proyek masih menunggu BPO, jadi ditanyakan lebih dulu:

| No | Pertanyaan | Jawaban user |
|---|---|---|
| K1 | Tab Pengembangan Saya diganti lima kategori, atau tab lama dipertahankan dan kategori hanya menjadi saringan? | **Diganti lima kategori** (butir 1) |
| K2 | Daftar Fundamental dihapus dan diganti kategori Corporate Foundation, atau dipertahankan dengan nama baru? | **Dihapus, pakai kategori kelas**; batas waktu pindah ke Penugasan (butir 3) |
| K3 | Kursus "rumpun dan fungsi sama dengan jabatan" masih dihitung wajib atau tidak? | **Tidak wajib**, hanya penanda "Sesuai jabatan Anda" (butir 2) |

Ketiga jawaban sama dengan usulan di butir 1, 2, dan 3, jadi isi dokumen ini tidak berubah.

Yang tetap menunggu BPO walau tahap ini dibangun: definisi tiap kategori, apakah satu kursus boleh
lebih dari satu kategori, dan apakah Individual Development Program melekat ke kursus atau ke
rencana pengembangan tiap pegawai. Prototype memakai jawaban paling sederhana: label pilihan
pembuat kelas, satu kategori per kelas.
