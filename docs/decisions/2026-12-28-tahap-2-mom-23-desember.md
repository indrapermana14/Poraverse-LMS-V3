---
type: decision
date: 2026-12-28
project: rebuild-lms-v2
---

# Tahap 2 dari MoM 23 Desember 2026

## Konteks

Tahap 2 di [[2026-12-24-rencana-perubahan-mom-23-desember]] berisi perubahan alur yang perlu
persetujuan user. Layarnya diusulkan di [[2026-12-28-usulan-layar-tahap-2]] dan disetujui user
2026-12-28, dengan satu tambahan: unggah Excel untuk peserta di Target Wajib Kelas. Dibangun
sebagai versi 1.36.0. Enam jawaban P1–P7 sudah lebih dulu selesai
([[2026-12-28-jawaban-mom-23-desember]]).

## Keputusan

1. **Semua rumpun jabatan.** Rumpun jabatan di form kursus punya pilihan "Semua rumpun jabatan"
   (`ALL_RUMPUN`, `isAllRumpun`, `inRumpun`, `COURSE_RUMPUN_OPTIONS` di `src/data/orgData.js`).
   Fungsi jabatan dikunci, rumpun dan fungsi tambahan di kelas disembunyikan (`ClassEditor.jsx`,
   prop `allRumpun`). Kursus seperti ini cocok dengan saringan rumpun mana pun di Jelajah, tidak
   masuk Wajib sesuai jabatan maupun Rekomendasi, dan jatuh ke tab General.
   Alasan: kursus untuk semua pegawai tidak boleh dipaksa memilih satu rumpun, tetapi juga tidak
   boleh membanjiri baris rekomendasi tiap orang.
2. **Asal kursus tiga kelompok.** Penugasan (Target Wajib Kelas dan ditambahkan Admin atau
   Vendor), Pendaftaran mandiri, Pelatihan luar LMS (unggahan, klaim, SAP). `SOURCE` dan
   `rowOverlaps` di `src/modules/learner/growth.js`; grafik (`SourcePie` di
   `DashboardInsights.jsx`) hanya tahun berjalan dan tidak menghitung unggahan yang menunggu
   atau ditolak. Alasan: BPO meminta sumber yang bisa dibaca sekilas, bukan lima label teknis.
3. **Ringkasan sertifikat = sertifikat keahlian.** `isSkillCert`, `skillCerts`, `SKILL_GROUPS` di
   `src/data/certApi.js`: Aktif, Segera kadaluarsa, Kadaluarsa, Tanpa masa berlaku. Dipakai di
   `CertificateSummary.jsx`, `MyGrowth.jsx`, `DashboardInsights.jsx`, `HomeAnalytics.jsx`, dan
   kartu serta saringan Keahlian/Lainnya di `MyCertificates.jsx`. Sertifikat keahlian = jenis
   keahlian, kompetensi, atau sertifikasi, dan sertifikat kelulusan kelas berjenis Sertifikasi.
   Form (`CertUpload.jsx`, `ClaimLH.jsx`) memakai pilihan "Tanpa masa berlaku"; tanggal tidak
   boleh kosong tanpa memilihnya. Alasan: sertifikat kehadiran tidak punya masa berlaku sehingga
   mengaburkan angka "berlaku", dan tanggal kosong selama ini bermakna ganda.
4. **Grafik Evaluasi Level 3 per pelatihan** (`src/modules/eval3/TeamDashboard.jsx`). Tanpa
   pilihan: batang nilai tahap terakhir yang sudah dinilai, per bawahan dan pelatihan. Satu
   pelatihan dipilih: garis per tahap. "Pelatihan" = kelas. Saringan pelatihan diletakkan di
   dalam kartu grafik, bukan di bilah atas, karena hanya mengubah grafik itu.
5. **Kompetensi lewat Excel** (`src/data/competencyImport.js`, `importCompetencies` di
   `competencyApi.js`, `src/modules/competency/CompetencyImport.jsx`). Tombol Tambah kompetensi
   dihapus; Ubah dan Arsipkan tetap. Pratinjau menandai Baru, Berubah, Tidak berubah, Salah;
   baris Salah tidak disimpan; kompetensi yang tidak ada di berkas tidak disentuh. Berkas format
   berisi semua kompetensi aktif. Alasan: isi baris menggantikan data lama termasuk sel kosong,
   jadi berkas yang lengkap mencegah data terhapus tanpa sengaja. Hanya Pusat dan Superadmin.
   Ini menjawab "perlu unggah Excel atau tidak" di [[2026-12-09-manajemen-kompetensi]].
6. **Lampiran penagihan per kelas** (`src/data/billingAttachment.js`,
   `src/modules/classops/BillingDownload.jsx`). Satu berkas Excel: Ringkasan, Peserta, Kehadiran,
   Penyelesaian; untuk Admin Corpu (detail kursus, tab Peserta) dan Vendor (Peserta dan absensi).
   Total biaya = harga kelas × peserta berstatus Sedang berjalan atau Selesai. Pembantu absensi
   dipindah ke `classOpsApi.js` supaya layar absensi dan lampiran memakai hitungan yang sama.
7. **Unggah Excel di Target Wajib Kelas** (`TargetUpload` di
   `src/modules/vendor/components/ClassAttributeInputs.jsx`). NIPP di kolom pertama, dibaca
   `parseNippList` (`src/data/walletBudget.js`) seperti penerima Individual Wallet. Hasil unggahan
   **ditambahkan** ke daftar Individu, tidak menggantikannya. Alasan: daftar sering disusun
   bertahap, dan menggantikan diam-diam bisa menghapus pilihan yang sudah dibuat.

Tidak dikerjakan: baris kursus beranda (butir 7 usulan) dan sinkronisasi SAP.

## Pilihan yang dipertimbangkan

- Semua rumpun: menyimpan daftar semua rumpun di kursus. Ditolak, karena kursus akan muncul
  sebagai rekomendasi bagi semua orang dan rumpun baru tidak ikut otomatis.
- Kompetensi: format berisi dua baris contoh (rancangan awal). Diganti semua kompetensi aktif,
  alasannya di butir 5.
- Lampiran penagihan: empat berkas terpisah. Ditolak, satu berkas lebih mudah dilampirkan.

## Masih terbuka

- Dokumen yang benar-benar diminta P2P untuk penagihan perlu dipastikan BPO; isi lampiran
  sekarang adalah usulan.
- Saringan rumpun di Semua Kursus (Admin) mencocokkan persis, jadi kursus "Semua rumpun jabatan"
  hanya muncul bila pilihan itu yang disaring. Di Dashboard LMS ia menjadi kelompok tersendiri.
- Aturan impor kompetensi yang ditafsirkan sendiri: Kode yang belum ada dicocokkan lewat nama;
  kompetensi yang diarsipkan harus dipulihkan dulu; baris kembar di berkas, yang pertama dipakai.
- Kata "Seumur hidup" masih dipakai di layar sertifikat Admin dan unduhannya.
- Kategori kelas dan tab Pengembangan Saya (P5) tetap menunggu BPO.

## Yang diperiksa

Di layar per peran (Peserta, Atasan, Vendor, Admin Corpu Pusat, Admin Corpu Entitas, Superadmin)
pada 1360 px dan 375 px, serta `npm run build`. Tanya Jawab ditambah untuk tiap fitur. Gambar
Panduan diambil ulang untuk `p-sertifikat`, `p-beranda`, `v-peserta`, dan `a-peserta`; gambar form
kursus, form kelas, dan Tim Saya belum, dan belum ada topik Panduan untuk menu Kompetensi.
