---
type: analisis
tanggal: 2026-11-18
---

# Data staging untuk Perkembangan Saya

Hasil cek database staging Portaverse (MySQL 8, 1245
tabel) secara **read-only, hanya agregat**. Tujuannya: apakah data contoh di
`src/data/growthApi.js` bisa diganti data nyata. Lihat
[[2026-11-18-beranda-personal-dan-perkembangan-saya]].

## Ringkasan

| Kebutuhan di layar | Tabel | Kondisi di staging | Bisa dipakai? |
|---|---|---|---|
| Jam belajar (LH) | lihat bagian `tb_lms_*` di bawah | (`tb_course_employee_learning_hour_vw` tidak dipakai: bukan tabel `tb_lms_`) | Sebagian |
| Jabatan sekarang dan grade (kelas jabatan) | `tb_employee` (`job_class_level`, `position_id`), `tb_employee_job_class_level` | Grade terisi untuk 10.234 pegawai | **Ya** |
| Riwayat jabatan (CV) | `tb_employee_definitive_position_history` | 68.750 baris, 5.451 pegawai, 1991–2026, ada grade lama/baru dan jenis mutasi | **Ya** (separuh pegawai) |
| Pendidikan, sertifikasi, pelatihan (CV) | `tb_employee_education_v2`, `tb_employee_certification`, `tb_employee_training_history` | Pendidikan banyak (≈100 rb baris); sertifikasi dan pelatihan sangat sedikit | Sebagian |
| Kompetensi master | `tb_competency`, `tb_competency_kelompok` | 599 kompetensi (Inti, Kepemimpinan, Teknis Generik/Spesifik per bidang); 273 punya indikator per level (entry–expert) | **Ya** |
| Syarat kompetensi per jabatan | `tb_competency_requirement` (per `position_master_id`) | 9.206 jabatan, rata-rata 5,3 kompetensi berlevel 1–5; **65% baris level kosong**; hanya 43 kompetensi dipakai (umumnya kompetensi inti/perilaku) | Sebagian |
| Level kompetensi yang dimiliki pegawai | `tb_competency_assessment_result`, `tb_employee_competency_mapping`, asesmen tipe COMPETENCY | **Hanya 3 pegawai** (data uji 2024); mapping 0 baris | **Tidak** |
| Keahlian (skill) | `tb_skill`, `tb_employee_skill` | 23 skill, 8 pegawai | **Tidak** |
| Jalur karier / jabatan berikutnya | `tb_position_master.jalur_karir`, `parent_id` | `jalur_karir` dan `parent_id` **kosong semua** | **Tidak langsung**; bisa diturunkan (lihat bawah) |
| Aspirasi karier (ECA/SUCA/MACA) | `tb_career_aspiration` | 158 baris, ±78 pegawai, status LONGLISTED | Sedikit |
| KPI pribadi | `kpi_v3`, `kpi_ownership_v3`, `kpi_target_v3`, `kpi_realization_v3` | 2026: 4.517 pegawai punya KPI; realisasi 411 pegawai (rata-rata capaian 96,4%); hanya 13 KPI memakai kamus KPI | **Ya** (realisasi masih sedikit) |
| Skor kinerja | `kpi_employee_performance_score_v3`, `tb_yearly_performance` | 2026: 4.462 pegawai; tahunan 2024: 10.170 pegawai | **Ya** |
| Kursus ↔ kompetensi (untuk saran kursus) | `tb_lms_class_competency` | 531 kelas punya kompetensi, tapi hanya separuh ID cocok dengan master; dari 43 kompetensi yang disyaratkan jabatan, **10** punya kelas | Sebagian |

## Data LMS: hanya dari tabel `tb_lms_*`

Arahan user (2026-11-18): data LMS diambil dari tabel berawalan `tb_lms_`
(88 tabel). Tabel LMS lama (`tb_course_*`, `tb_course_employee_learning_hour_vw`)
tidak dipakai.

| Kebutuhan di layar | Tabel `tb_lms_*` | Kondisi di staging | Bisa dipakai? |
|---|---|---|---|
| Kursus yang diikuti, status, selesai | `tb_lms_enrollment` | 7.795 baris, ±1.300 pegawai; status COMPLETED 5.089, ONGOING 728, **1.978 tanpa status** (umumnya migrasi 2023); `completedAt` hanya terisi 73 | Ya, status perlu dibersihkan |
| Jam belajar (LH) | `tb_lms_chapter.learning_hour` (detik) × `tb_lms_chapter_progress.is_finished`; `time_track` | `tb_lms_enrollment.learning_hour` **0 di 7.612 dari 7.795 baris**; progres chapter 720 baris, 107 pegawai; 107 chapter LH > 24 jam (janggal) | Sebagian, dihitung dari chapter |
| LH per bulan | `tb_lms_chapter_progress.updatedAt` untuk chapter selesai | Ada tanggal, tapi datanya sedikit | Sebagian |
| Pre-test vs post-test | `tb_lms_test` (`type` pre/post/quiz) + `tb_lms_test_employee` (`score`, `is_passed`) | Pre 284 pengerjaan (73 pegawai, rata-rata 78,1), post 222 (58 pegawai, 80,5); 139 pasangan pre+post di kelas yang sama | **Ya** |
| Sertifikat dari LMS | `tb_lms_enrollment` (`certificate_number`, `certificate_url`, `expired_at`), `tb_lms_class_certificate` (attendance 922, completion 447) | Hanya 82 enrollment punya sertifikat, 16 punya masa berlaku | Sebagian |
| Kursus ↔ kompetensi | `tb_lms_class_competency` | 531 kelas, 74 kompetensi; 47 cocok dengan `tb_competency` | Sebagian |
| Kursus ↔ job function | `tb_lms_class_job_function` | 449 kelas, 41 job function | Ya |
| Rekomendasi kurasi | `tb_lms_course_recommendation` (+ `_recom_competency`, `_recom_position`) | 12 baris (pelindo 5, fundamental 3, competency 4) | Ya, isinya sedikit |
| Wajib / penugasan | `tb_lms_mandatory`, `tb_lms_class_target_participant` | Mandatory 4 baris; target peserta 11 rb baris (group 9.992 pegawai, individual 546, position 14) | **Ya** |
| Rating dan evaluasi | `tb_lms_rate`, `tb_lms_evaluation` | 157 rating (rata-rata 4,97); evaluasi 39 pegawai | Ya |
| Katalog | `tb_lms_course`, `tb_lms_class` | Kursus published 254 (wajib 6, pilihan 40); kelas published 273, ongoing 120, closed 340 | Ya |
| Keahlian | `tb_lms_skill` | **0 baris** | Tidak |

Satuan `learning_hour` di `tb_lms_chapter` adalah detik (kode lama
`CreateChapterPage.jsx` memakai `secondsFromTimeInput`).

## Tabel yang benar-benar dipakai backend (2026-11-19)

Arahan user: data yang tidak ada tidak boleh diasumsikan atau dibuat-buat;
hanya pakai data yang ada. Acuan: repo BE `lms-service`, `employee-service`,
`pms-service`, `smartplan-kpi` (hanya dibaca).

| Kebutuhan | Dipakai BE | Lokasi kode BE |
|---|---|---|
| LH total | `SUM(time_track)` dari `tb_lms_chapter_progress` dengan `is_finished = 1`, ditambah `tb_course_employee_learning_hour_vw` (jam belajar LMS lama); satuan detik | `lms-service` `repositories/lms-dashboard/learning-hour.repository.js` |
| Progres kursus | `tb_lms_enrollment.progress` | `repositories/employee-course-progress.repository.js` |
| Kursus saya | `tb_lms_enrollment` → `tb_lms_class` → `tb_lms_class_competency` | `getMyLearningCourseService` |
| Rekomendasi kompetensi dan jabatan | `tb_competency_assessment_result` (per `employee_number`), `tb_job_function_position_master` → `tb_job_function`; dicocokkan ke `tb_lms_course_recom_*` | `lmsCourse.service.js` (rekomendasi Pelindo, wajib) |
| Kursus populer, wajib, fundamental | `tb_lms_course_recommendation`, `tb_lms_mandatory`, `tb_lms_class_target_participant` | `learningExplore.routes.js` |
| CV dan riwayat | `tb_employee`, `tb_employee_definitive_position_history`, `tb_employee_education_v2`, `tb_employee_training_history`, `tb_employee_certification`, `tb_employee_seminar_history`, `tb_career_aspiration_bumn(_v2)` | `employee-service` `handler/v2/*`, ekspor CV |
| KPI | `kpi_v3`, `kpi_ownership_v3`, `kpi_target_v3`, `kpi_realization_v3`, `kpi_employee_performance_score_v3` (`smartplan-kpi` adalah versi lama) | `pms-service` |

**Tidak dipakai di BE mana pun:** jalur karier/jabatan berikutnya
(`jalur_karir`), syarat kompetensi per jabatan untuk peserta
(`tb_competency_requirement` hanya dipakai filter admin), level keahlian
pegawai (`tb_employee_skill`, `tb_lms_skill`), hubungan KPI ↔ kursus, dan minat
peserta. Bagian prototype yang bergantung pada data ini dihapus atau ditandai
sebagai data baru.

Koreksi: LH resmi memakai `time_track` (waktu yang benar-benar dihabiskan),
bukan `tb_lms_chapter.learning_hour` (durasi rencana chapter).

## Catatan teknis

- **Kelas jabatan:** angka kecil = jabatan lebih tinggi (mis. KJ 6 Administrator III, KJ 11 Junior Officer I).
- **Pegawai → jabatan master (untuk syarat kompetensi):**
  - Jalur `tb_employee.position_id → tb_position.position_master_id` kosong di staging (0 pegawai).
  - Jalur `tb_employee_position_master_sync → tb_position_master_variant → tb_position_master` baru tersambung untuk 163 pegawai.
- **Jabatan berikutnya** bisa diturunkan dari jabatan dengan nama/bidang sama dan kelas jabatan satu tingkat di atasnya. Contoh: Junior Officer I → Administrator III Operasi Umum dan Terminal Penumpang. Ini aturan perkiraan, bukan data resmi.
- Asesmen terbesar adalah tipe AKHLAK (360°, ±18 rb assignment), bukan per kompetensi teknis.

## Kesimpulan untuk prototype

- **Langsung bisa nyata:** hasil pre/post-test, kursus yang diikuti, penugasan/target, katalog (`tb_lms_*`); grade dan jabatan sekarang, riwayat jabatan, pendidikan, KPI (target dan realisasi), skor kinerja.
- **LH:** dihitung dari chapter selesai (`tb_lms_chapter_progress` × `tb_lms_chapter`), karena LH di enrollment hampir selalu 0; datanya masih sedikit di staging.
- **Bisa dengan aturan turunan:** syarat kompetensi jabatan sekarang dan berikutnya, untuk jabatan yang levelnya terisi; saran kursus untuk 10 kompetensi.
- **Belum ada datanya:** level kompetensi/keahlian yang dimiliki pegawai, sehingga "Kesiapan X%" dan selisih keahlian belum bisa dihitung dari data nyata. Perlu sumber asesmen kompetensi (Portaverse Talent atau hasil asesmen ECA/SUCA/MACA).
- Perlu dikonfirmasi ke tim: apakah staging mewakili produksi, dan tabel mana yang resmi (banyak tabel salinan bertanggal dan `_v2`/`_v3`).
