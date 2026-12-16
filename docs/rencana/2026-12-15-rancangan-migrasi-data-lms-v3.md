---
type: rencana
tanggal: 2026-12-15
status: usulan, menunggu keputusan tech lead
---

# Rancangan migrasi data LMS v3

Cara memindahkan data dari tabel lama `tb_lms_*` ke 33 tabel `tb_lms_v3_*`
dalam 6 sprint di [[2026-12-15-timeline-sprint-lms-v3]]. Aturan pemetaan per
kolom tidak diulang di sini; sumbernya
[[05-rekomendasi-struktur-tabel#8. Migrasi]]. Pelaksana: Dev 1, dibantu SA.

## Prinsip

| Prinsip | Alasan |
|---|---|
| ID dipertahankan; `AUTO_INCREMENT = MAX(id) + 1` setelah muat | BAST, wallet, learning credit, dan presensi tetap menunjuk kelas dan pendaftaran yang sama |
| Skrip bisa diulang kapan saja tanpa menggandakan data | Dijalankan berkali-kali: tiap sprint, dua gladi, dan cutover |
| Satu arah, cutover sekali | Dua skema yang sama-sama ditulis menghasilkan data ganda |
| Tabel lama diganti nama menjadi `tb_lms_legacy_*`, tidak dihapus | Bisa dikembalikan dan dibandingkan selama 1–2 bulan |
| View dengan nama lama hanya untuk dibaca | Modul lama (BAST, wallet, unduhan) tetap jalan tanpa diubah |
| Baris yang gagal dipetakan dicatat, tidak dibuang diam-diam | Selisih jumlah baris harus bisa dijelaskan satu per satu |

## Ukuran data

Perkiraan di staging (2026-11-19, [[lampiran-a-skema-tb-lms]]): tabel
terbesar `tb_lms_class_target_participant` 11.550 baris, `tb_lms_enrollment`
8.001, `tb_lms_test_question_option` 4.411, `tb_lms_evaluation` 4.436,
`tb_lms_class` 1.234, `tb_lms_course` 749.

Dengan ukuran ini lama migrasi ditentukan oleh pemeriksaan, bukan oleh
penyalinan. **Jumlah baris produksi belum diketahui** dan harus dihitung di
Sprint 1.

## Urutan muat

Urutan mengikuti ketergantungan foreign key. Gelombang berikutnya baru
dijalankan setelah gelombang sebelumnya lolos pemeriksaan.

| Gelombang | Tabel v3 (awalan `tb_lms_v3_`) | Sumber | Sprint |
|---|---|---|---|
| 0 | (tidak ada; pemeriksaan data master) | `tb_employee`, `tb_jobfam`, `tb_job_function`, `tb_competency`, `tb_group_master`, `tb_vendor`, `tb_subcon` | 1 |
| 1 | `course` | `tb_lms_course` + `_image`, `_competency`, `_job_family`, `_job_function` | 2 |
| 2 | `class`, `class_jobfam`, `class_job_function`, `class_competency`, `class_target_participant`, `class_certificate`, `class_media` | `tb_lms_class` dan tabel anaknya | 2 |
| 3 | `submission`, `submission_note`, `submission_log`, `course_request` | kursus lama yang belum terbit, `tb_lms_class_revision_log`, `tb_lms_course_request` | 2 |
| 4 | `trainer`, `trainer_competency`, `trainer_jobfam`, `class_trainer` | `tb_lms_trainer` (ID dipertahankan), `tb_trainer*`, `tb_lms_class_trainer` | 3 |
| 5 | `chapter`, `test`, `question`, `question_option`, `content_log`; lalu `class.content_status` dihitung | `tb_lms_chapter`, `tb_lms_test*`, `tb_lms_chapter_log`, `tb_lms_test_log` | 3 |
| 6 | `enrollment`, `chapter_progress`, `test_attempt`, `test_answer`, `rating`, `evaluation_answer` | `tb_lms_enrollment`, `tb_lms_chapter_progress`, `tb_lms_test_employee`, `tb_lms_test_answer`, `tb_lms_rate`, `tb_lms_evaluation` (Level 1) | 4 |
| 7 | `certificate_issued` | kolom sertifikat di `tb_lms_enrollment`, `tb_lms_enrollment_external` | 4 |
| 8 | `curation`, `curation_target` | `tb_lms_course_recommendation`, `tb_lms_mandatory` | 4 |

Mulai kosong (tidak ada sumber di data lama): `class_target_rule`,
`employee_interest`, `learner_preference`.

Tidak dimigrasikan (tetap di tabel lama): BAST, wallet dan transaksi,
learning credit, pengadaan/lumpsum, presensi, forum, Evaluasi Level 3,
tabel eksternal Qubisa.

## Cara kerja skrip (usulan)

- Satu skrip per gelombang di repo `lms-service`, dijalankan lewat satu
  perintah dengan pilihan gelombang.
- Muat dengan `INSERT ... SELECT ... ON DUPLICATE KEY UPDATE` supaya aman
  diulang.
- Tabel `tb_lms_v3_migration_run`: gelombang, waktu mulai dan selesai,
  jumlah baris sumber, masuk, dan ditolak.
- Tabel `tb_lms_v3_migration_reject`: tabel sumber, ID lama, alasan. Dipakai
  BA untuk meminta keputusan atas data bermasalah.
- Nilai lama yang diubah artinya disimpan di kolom `legacy_*`
  (`legacy_status`, `legacy_trainer_id`) seperti di dokumen 05.

## Data bermasalah yang butuh keputusan

Angka dari staging; hitung ulang di produksi pada Sprint 1.

| Temuan | Usulan | Pemutus | Paling lambat |
|---|---|---|---|
| 1.978 pendaftaran tanpa status | Terapkan aturan otomatis di dokumen 05 (selesai, berjalan, menunggu persetujuan); sisanya masuk daftar tinjauan Admin Corpu | BPO | akhir Sprint 3 |
| 107 chapter berdurasi lebih dari 24 jam | Salin apa adanya agar LH tidak berubah; tandai untuk diperbaiki setelah go-live | Tech lead + BPO | akhir Sprint 2 |
| 14 target peserta tanpa tipe | Masuk daftar tolak, diputuskan per baris | BA | akhir Sprint 2 |
| 27 dari 74 kompetensi kelas tidak ada di `tb_competency` | Tidak disalin ke `class_competency`; dicatat di daftar tolak | BPO | akhir Sprint 2 |
| Aturan Target Wajib Kelas lama tidak bisa direkonstruksi | Daftar pegawai disalin dengan `rule_id` kosong; BA menyiapkan daftar kelas wajib yang masih berjalan, Admin Corpu mengisi ulang aturannya setelah go-live | BPO | akhir Sprint 5 |
| Trainer kelas merujuk `tb_trainer`, bukan `tb_lms_trainer` | Petakan lewat `legacy_trainer_id`; trainer yang tidak cocok masuk daftar tolak | Tech lead | akhir Sprint 3 |

## Penulis lama yang harus dipindah sebelum cutover

View tidak bisa ditulis, jadi setiap kode lama yang menulis ke tabel inti
harus diarahkan ke v3. Hasil pemeriksaan `lms-service` (dokumen 05 bagian 7.1):

| Kode | Yang ditulis | Tindakan | Sprint |
|---|---|---|---|
| Integrasi Qubisa | membuat dan mengubah kursus, kelas, chapter, trainer kelas, pendaftaran, tes, progres, evaluasi | Dipindah ke tabel v3 | 4 |
| Cron status kelas | `UPDATE tb_lms_class` | Diganti job v3 (`schedule_status`) | 4 |
| Wallet | menghapus pendaftaran (1 tempat) | Dialihkan ke service v3 | 4 |
| Dashboard LH | menghapus pendaftaran (2 tempat) | Dialihkan ke service v3 | 4 |

**Belum diperiksa:** repo BE lain yang membaca atau menulis `tb_lms_*`
(`employee-service`, `pms-service`, dan lainnya). Dicari di Sprint 2,
diperbaiki paling lambat Sprint 4.

## Pekerjaan migrasi per sprint

| Sprint | Pekerjaan | Hasil |
|---|---|---|
| 1 (21–27 Des) | 33 tabel v3 kosong; kerangka skrip, tabel `migration_run` dan `migration_reject`; hitung baris dan data bermasalah di produksi; minta salinan data produksi untuk gladi | Laporan profil data produksi |
| 2 (28 Des – 3 Jan) | Gelombang 1–3; cari penulis dan pembaca `tb_lms_*` di semua repo BE | Kursus, kelas, pengajuan termuat di salinan staging; daftar penulis lama lengkap |
| 3 (4–10 Jan) | Gelombang 4–5; view kompatibilitas kursus, kelas, materi, trainer; uji modul lama terhadap view | Modul lama membaca kursus dan kelas lewat view |
| 4 (11–17 Jan) | Gelombang 6–8; view sisi peserta; rekonsiliasi LH; penulis lama dipindah | Semua gelombang jalan berurutan dari awal sampai akhir |
| 5 (18–24 Jan) | Gladi ke-1 di salinan produksi: muat penuh, rekonsiliasi, ganti nama, view, uji regresi; catat lamanya; tulis runbook | Laporan gladi ke-1 dan daftar perbaikan |
| 6 (25–31 Jan) | Gladi ke-2 (28–29 Jan) dengan runbook final; cutover 30–31 Jan | Go-live 1 Feb 2027 |

## Pemeriksaan rekonsiliasi

Dijalankan setelah tiap gelombang, di kedua gladi, dan saat cutover.
Cutover hanya lanjut bila semuanya lolos.

| Pemeriksaan | Lolos bila |
|---|---|
| Jumlah baris per tabel | lama = v3 + daftar tolak |
| Primary key | himpunan ID lama dan v3 sama |
| Sebaran status kursus, kelas, pengajuan, pendaftaran | sesuai tabel pemetaan status di dokumen 05 |
| LH per pegawai (rumus `learning-hour.repository.js`) | selisih 0 detik untuk semua pegawai |
| Peserta per kelas dan jumlah yang selesai | sama |
| Nilai pre-test dan post-test per peserta | sama |
| Trainer per kelas | daftar sama |
| Sertifikat | jumlah pendaftaran bersertifikat = `certificate_issued` bersumber LMS |
| Foreign key yatim di tabel v3 | 0 |
| View vs tabel legacy (kolom lama) | jumlah baris dan nilai kolom kunci sama |
| Modul lama lewat view: BAST, wallet, learning credit, unduhan, dashboard LH | uji singkat lolos |

## Urutan cutover (Sabtu–Minggu, 30–31 Jan 2027)

Jam pastinya ditentukan bersama IT Pelindo setelah lamanya gladi ke-1
diketahui.

| No | Langkah | Bisa dibatalkan |
|---|---|---|
| 1 | Pengumuman ke pengguna (paling lambat H-3) | — |
| 2 | Mode pemeliharaan: layar LMS ditutup, cron dihentikan, callback Qubisa ditahan | Ya |
| 3 | Cadangan penuh database | Ya |
| 4 | Muat penuh gelombang 1–8 dari data terakhir | Ya, tabel lama belum disentuh |
| 5 | Rekonsiliasi; **titik putus ke-1** | Ya |
| 6 | Ganti nama tabel lama menjadi `tb_lms_legacy_*`, buat view, setel `AUTO_INCREMENT` | Ya, lihat rollback |
| 7 | Pasang `lms-service` v3 dan layar baru | Ya |
| 8 | Uji singkat per peran dan regresi modul lama; **titik putus ke-2** | Ya |
| 9 | Buka akses, aktifkan cron v3 dan callback Qubisa | Tidak tanpa kehilangan data baru |

## Rollback

| Saat | Cara | Akibat |
|---|---|---|
| Sebelum langkah 6 | Hentikan; buka kembali sistem lama | Tidak ada; tabel v3 terpisah |
| Langkah 6–8 | Hapus view, kembalikan nama tabel legacy, pasang kembali versi lama | Sistem lama kembali seperti sebelum pemeliharaan |
| Setelah langkah 9 | Tidak di-rollback; perbaiki di versi baru | Data yang ditulis setelah akses dibuka hanya ada di v3 |

## Setelah go-live

- Hak tulis ke `tb_lms_legacy_*` dicabut.
- LH per pegawai dibandingkan dengan angka sebelum cutover setiap hari
  selama minggu pertama.
- Admin Corpu mengisi ulang aturan Target Wajib Kelas untuk kelas wajib
  yang masih berjalan.
- `tb_lms_legacy_*` diarsipkan setelah 1–2 bulan tanpa masalah.

## Prasyarat dan pertanyaan terbuka

- Akses ke salinan data produksi untuk dua gladi (IT Pelindo).
- Jendela pemeliharaan 30–31 Jan 2027 disetujui Pelindo.
- Apakah callback Qubisa yang masuk saat pemeliharaan bisa dikirim ulang
  atau harus ditampung.
- Enam pertanyaan di [[05-rekomendasi-struktur-tabel#11. Pertanyaan yang tersisa]],
  terutama sumber trainer dan cara mencatat penahanan saldo.
