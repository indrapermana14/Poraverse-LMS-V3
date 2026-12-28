---
type: decision
date: 2026-12-28
project: rebuild-lms-v2
---

# Tahap 3 dari MoM 23 Desember 2026: Kategori kelas di layar peserta, atasan, dan admin

## Konteks

Tahap 3 di [[2026-12-24-rencana-perubahan-mom-23-desember]] berisi tiga butir. Dua sudah selesai di
versi 1.35.0 (top up Individual Wallet berakhir di Admin Corpu Pusat; akun Vendor dan Subcon dari
daftar user), lihat [[2026-12-28-jawaban-mom-23-desember]]. Sisanya: lima Kategori kelas baru
(Corporate Foundation, Leadership, Business & Operational, Functional, Individual Development
Program) baru berupa label di form kelas, sedangkan layar peserta masih memakai Mandatori,
Fundamental, Rekomendasi, dan General. Layarnya diusulkan di [[2026-12-28-usulan-layar-tahap-3]],
disetujui user 2026-12-28, dan dibangun sebagai versi 1.37.0.

## Pilihan yang dipertimbangkan

| Pertanyaan | Pilihan | Dipilih user |
|---|---|---|
| K1. Tab Pengembangan Saya | Ganti dengan lima kategori; atau tambah saringan kategori di tab lama; atau biarkan sampai BPO menjawab | Ganti dengan lima kategori |
| K2. Daftar Fundamental | Hapus dan pakai Kategori kelas; atau pertahankan berdampingan | Hapus, pakai kategori |
| K3. Kursus yang rumpun dan fungsinya sama dengan jabatan | Tetap dihitung wajib; atau hanya saran | Tidak wajib, hanya saran |

## Keputusan

1. **Tab per Kategori kelas.** Pengembangan Saya: Dashboard, Corporate Foundation, Leadership,
   Business & Operational, Functional, Individual Development, Sertifikat
   (`src/modules/learner/pages/MyGrowth.jsx`, `CoursesForYou.jsx`). Isi tab: kursus terbit yang
   punya kelas berkategori itu dan terbuka untuk peserta, ditambah kursus kategori itu yang pernah
   diambil. Kategori melekat di **kelas**: kursus dengan kelas beda kategori muncul di tiap tab yang
   cocok, dan kartunya hanya menghitung kelas kategori tab itu (`forYouRows`).
   Alasan: BPO meminta kategori ini; satu sumber (kelas) lebih mudah dijelaskan daripada aturan
   turunan per orang.
2. **Tidak ada aturan otomatis per kategori.** Kategori dipilih pembuat kelas. Helper bersama di
   `src/data/classOptions.js`: `categoryKey`, `categoryLabel`, `courseCategories`,
   `CATEGORY_COLOR`, `NO_CATEGORY`.
   Alasan: definisi tiap kategori masih menunggu BPO; menebak aturan dilarang di [[context]].
3. **Penugasan menjadi penanda dan satu bagian.** Kartu diberi penanda Penugasan, Penugasan PICA,
   Sesuai jabatan Anda, atau Sesuai aspirasi karier (`SOURCES`, `marksOf`); kursus serumpun dengan
   fungsi lain tidak diberi penanda. Tab Dashboard punya bagian **Penugasan Anda**
   (`AssignedCourses`, anchor `#penugasan-anda`): Target Wajib Kelas, Penugasan, dan PICA dari
   kategori apa pun. Kartu "Kursus ditugaskan" dan pengingat di Beranda
   (`LearnerHome.jsx`) memakai daftar yang sama (`assignedRows`) dan membuka bagian itu.
   Alasan: kewajiban tidak bergantung pada kategori, jadi tidak boleh hilang saat tab berganti.
4. **Sesuai jabatan tidak lagi wajib (K3).** `MANDATORY_KEYS` di `src/data/curationApi.js` kini
   `assignment` dan `pica`. Di baris kurasi beranda, "Sesuai jabatan" pindah ke kelompok Rekomendasi
   (`CuratedCourses.jsx`).
5. **Daftar Fundamental dihapus (K2).** Hilang dari `CURATION_LISTS`, Atur Rekomendasi, dialog
   "Setujui dan terbitkan" (`ReviewPage.jsx`, parameter `fundamental` di `reviewDecision`), dan
   tombol "Jadikan Fundamental" di `AdminCourseDetail.jsx` (diganti lencana kategori kelas).
   Migrasi `foldFundamental` di `src/data/seed.js`: kelas di daftar itu menjadi berkategori
   Corporate Foundation; baris yang punya batas waktu dan belum berakhir dipindah ke Penugasan milik
   entitas yang sama (id `…-tugas`); lalu `db.curation.fundamental` dihapus.
   **Membatalkan** bagian "Fundamental per kelas" di
   [[2026-12-03-aturan-pembayaran-fundamental-rekomendasi]]; aturan pembayaran dan rekomendasi dari
   aspirasi di catatan itu tetap berlaku.
6. **Grafik dan unduhan.** "Kursus per kategori" di Pengembangan Saya dan Tim Saya memakai lima
   kategori (`categoryRule` di `src/data/api.js`: kategori kelas yang diikuti orang itu;
   `catalog.myCategory`). Kursus di luar LMS dan kelas tanpa kategori menjadi "Tanpa kategori",
   hanya tampil bila ada isinya. Unduhan Kursus saya mendapat kolom Asal. "Kursus wajib tim"
   menjadi "Kursus penugasan tim". **Menggantikan** bagian kategori di
   [[2026-12-08-analitik-grafik-dan-unduh-data]] (dulu Mandatori, Fundamental, Rekomendasi, General).
7. **Kategori di katalog.** Jelajah: saringan Kategori (`CourseExplorer.jsx`, parameter URL
   `kategoriKelas`; `kategori` tetap berarti rumpun) dan kategori di kartu (`CourseCard`, prop
   `showCategory`); pilihan batch di `CourseDetail.jsx`. Semua Kursus: saringan Kategori kelas
   (`AdminCourses.jsx`). Dashboard LMS tidak diubah.
8. **Tautan lama tetap terbuka.** `?tab=mandatori`, `wajib`, `untuk-anda`, `kompetensi` ke
   Dashboard bagian Penugasan Anda; `?tab=fundamental` ke tab Corporate Foundation;
   `?tab=rekomendasi`, `general`, `karier` ke Dashboard (`OLD_TABS`).
9. **Istilah.** Pengingat "Batas kursus wajib" menjadi "Batas kursus penugasan"
   (`reminderSettings.js`, `reminders.js`). "Penolakan kursus wajib" (kelas Individual Wallet, keputusan user
   2026-12-16) **tidak** diubah karena itu nama fitur tersendiri.

## Yang berbeda dari usulan

- Tautan lama `?tab=fundamental` diarahkan ke tab Corporate Foundation, bukan ke Dashboard, karena
  itu padanan langsungnya.
- Kelas contoh diberi kategori yang beragam (`spreadSampleCategories` di `seed.js`, sekali jalan,
  hanya kelas yang masih Individual Development Program) supaya kelima tab terisi saat demo. Ini
  data contoh, bukan aturan kategori.
- Baris Fundamental di data contoh tidak punya batas waktu, jadi tidak ada yang berpindah ke
  Penugasan; pemindahan diuji dengan satu baris yang diberi batas waktu lalu datanya dipulihkan.

## Masih menunggu BPO

- Definisi dan aturan tiap kategori.
- Apakah satu kursus boleh punya kelas dengan kategori berbeda (prototype: boleh).
- Apakah Individual Development Program melekat di kursus atau di rencana pengembangan pribadi
  (prototype: label kelas).
