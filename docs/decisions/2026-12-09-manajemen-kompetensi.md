---
type: keputusan
tanggal: 2026-12-09
---

# Manajemen Kompetensi dengan pemetaan ke fungsi jabatan

## Konteks

User meminta modul Manajemen Kompetensi untuk Admin yang bisa dipetakan ke
rumpun. LMS lama punya menu "Manajemen Kompetensi" (`Modules/Competency`,
`Modules/CompetencyManagement`): `tb_competency` (kode, nama, definisi,
klasifikasi Inti/Kepemimpinan/Teknis, kelompok, indikator 5 level) dan
`tb_competency_kelompok`; kompetensi dan kelompok dibuat di halaman terpisah.
Staging: 599 kompetensi, 273 punya indikator. **Tidak ada hubungan
kompetensi ↔ rumpun atau fungsi jabatan** di FE maupun BE. Di prototype
kompetensi hanya daftar 15 nama yang dipilih bebas di form kelas.

## Pilihan yang dipertimbangkan

1. Kompetensi dipetakan ke rumpun jabatan (usulan awal).
2. Kompetensi dipetakan ke fungsi jabatan; rumpun ikut dari fungsinya. **Dipilih**
   (koreksi user: "kompetensi harusnya nempel dengan fungsi jabatannya").
3. Kompetensi umum (Inti, Kepemimpinan): dipetakan manual satu per satu, atau
   pilihan "Berlaku untuk semua fungsi jabatan". **Dipilih: pilihan semua fungsi.**
4. Pengelola: Pusat + Entitas + SA, hanya SA, atau Pusat + SA dengan Entitas
   melihat. **Dipilih: Admin Corpu Pusat + Superadmin mengelola, Admin Corpu
   Entitas hanya melihat dan mengunduh.**

## Keputusan

- Menu **Kompetensi** (`/crpu/kompetensi`, `src/modules/competency/CompetencyPage.jsx`)
  dengan tab Daftar Kompetensi dan Pemetaan Fungsi Jabatan; izin `competency`
  di Master Role (`accessApi.js`).
- Satu panel tambah/ubah: kode, nama, klasifikasi, kelompok (bisa langsung
  membuat kelompok baru), definisi, fungsi jabatan atau "semua fungsi",
  indikator 5 level (opsional). Menggantikan dua halaman lama.
- Pemetaan many-to-many kompetensi ↔ fungsi jabatan, bisa diatur dari sisi
  kompetensi atau dari sisi fungsi (tambah/lepas beberapa sekaligus).
  Kompetensi tanpa fungsi ditandai "Belum dipetakan".
- Tanpa persetujuan (data master). Hapus diganti Arsipkan; kompetensi arsip
  tetap tercatat di kelas lama tetapi tidak bisa dipilih untuk kelas baru.
- Ganti nama kompetensi ikut mengganti nama di kelas dan draft pengajuan
  (kelas menyimpan nama, seperti `tb_lms_class_competency` lama).
- Form kelas (`CompetencyField.jsx`): kompetensi yang sesuai fungsi jabatan
  kursus/kelas tampil paling atas, lalu kompetensi umum, lalu lainnya. Bila
  memilih kompetensi fungsi lain, ada tombol menambah fungsi dan rumpunnya ke
  kelas.
- **Diperbarui (user, 2026-12-10):** pilihan kompetensi di form kelas dikelompokkan
  menurut fungsi jabatan, menggantikan kelompok "Sesuai fungsi jabatan kelas /
  Kompetensi umum / Lainnya". Bila fungsi jabatan kursus atau kelas diisi, hanya
  kompetensi fungsi itu dan kompetensi umum yang bisa dipilih; bila kosong, semua
  tampil. Pilihan lama di luar fungsi itu tetap tersimpan. Kompetensi dengan beberapa fungsi tampil di tiap
  kelompoknya. Alasan: pengguna langsung melihat kompetensi itu milik fungsi mana.
- Data: `src/data/competencyApi.js`, `src/data/competencyData.js`. Nama dari
  `tb_competency`; kode, kelompok, indikator, dan pemetaan adalah data contoh.
  Usulan tabel baru: `tb_lms_v3_competency_job_function`
  (competency_id, job_function_id) dan kolom `all_functions` di kompetensi.

## Alasan

- Fungsi jabatan lebih spesifik dari rumpun, sehingga saran kompetensi di
  form kelas lebih tepat; rumpun tetap bisa diturunkan dari fungsinya.
- Kompetensi Inti/Kepemimpinan dibutuhkan semua pegawai; memetakan ke
  ±50 fungsi satu per satu tidak praktis.
- Kamus kompetensi berlaku untuk seluruh grup, jadi pengelolanya dipusatkan.
- Satu panel mengurangi perpindahan halaman dibanding LMS lama.

## Belum diputuskan

- Unggah Excel kompetensi/kelompok seperti LMS lama (belum dibangun).
- Apakah syarat kompetensi per jabatan (`tb_competency_requirement`) ikut
  dikelola di sini.
- Rumpun "Satuan Pengawas Intern" belum punya daftar fungsi di prototype,
  sehingga belum bisa dipetakan.
