---
type: dokumentasi-teknis
tanggal: 2026-11-19
status: arah diputuskan (tabel baru tb_lms_v3_ untuk modul redesign); rincian menunggu review BE
---

# 05. Struktur tabel LMS v3

Bagian dari [[README|dokumentasi teknis]]. Dasar: skema staging
([[lampiran-a-skema-tb-lms]]), kode BE, prototype, dan keputusan pemilik
proyek ([[2026-11-19-keputusan-struktur-tabel-awal]],
[[2026-11-19-struktur-tabel-v3]]). Rekomendasi sebelumnya (tetap memakai
tabel lama) diarsipkan di [[05-rekomendasi-opsi-a-tabel-lama]].

## 1. Keputusan

| No | Keputusan pemilik proyek (2026-11-19) |
|---|---|
| 1 | **Modul yang diredesign memakai tabel baru berawalan `tb_lms_v3_`.** Modul yang tidak diubah (BAST, wallet, learning credit, pengadaan/lumpsum, presensi, forum, SPPD, Evaluasi Level 3, integrasi eksternal) **tetap memakai tabel lama**. |
| 2 | Draft pengajuan disimpan sebagai JSON (sementara). |
| 3 | `waiting shregap` = menunggu Corpu; `waiting stakeholder` = menunggu DH/GH = persetujuan pembayaran wallet. |
| 4 | Sumber trainer: `tb_lms_trainer` (bukan `tb_trainer`). Dengan keputusan no. 1, trainer pindah ke `tb_lms_v3_trainer` dengan data dan ID dari `tb_lms_trainer`, ditambah data `tb_trainer` yang belum ada. ⚠️ Tafsiran; lihat bagian 11. |
| 5 | Minat disimpan di tabel baru; bila ada data aspirasi, dipakai sebagai isian awal. |
| 6 | `ACCEPTED`/`REJECTED` di `tb_lms_course.status` = persetujuan Vendor atas kursus yang diminta Admin. |
| 7 | Soal essay dan unggah file tidak dinilai sistem; penilaian manual di luar sistem. Sistem hanya memeriksa jawaban sudah diisi. |
| 8 | Kirim sertifikat ke SAP belum ada mekanismenya (masih diajukan ke pihak terkait). |
| 9 | Aturan target peserta perlu disimpan, supaya pegawai yang mutasi ikut dihitung ulang. |

## 2. Batas modul: baru vs tetap

```mermaid
flowchart LR
  subgraph V3["Tabel baru tb_lms_v3_* (modul redesign)"]
    S[Pengajuan] --> C[Kursus] --> K[Kelas]
    K --> M["Materi: chapter, tes, soal"]
    K --> T[Trainer]
    K --> E["Pendaftaran, progres, hasil tes"]
    E --> SC[Sertifikat terbit]
    KU[Kurasi beranda]
    MI[Minat peserta]
    PR["Permintaan kursus Admin → Vendor"]
  end
  subgraph OLD["Tabel lama (modul tidak diubah)"]
    B["BAST tb_lms_bast*"]
    W["Wallet tb_lms_wallet*, tb_lms_transaction"]
    LC["Learning credit tb_lms_learning_credit*"]
    LS["Pengadaan tb_lms_class_lumpsum*"]
    PS["Presensi tb_lms_present*"]
    FO["Forum tb_lms_*_forum"]
    L3[Evaluasi Level 3]
    EX["Eksternal/Qubisa tb_lms_external_*"]
  end
  subgraph MASTER["Master di luar LMS (tetap)"]
    EM["tb_employee, tb_group_master"]
    JF["tb_jobfam, tb_job_function, tb_competency"]
    CT["tb_course_certificate, tb_signature_management"]
  end
  OLD -- "membaca kelas/kursus/pendaftaran<br/>lewat view kompatibilitas" --> V3
  V3 --> MASTER
```

### Modul dan tabelnya

| Modul | Tabel lama yang **diganti** | Tabel v3 (awalan `tb_lms_v3_`) |
|---|---|---|
| Pengajuan kursus/kelas | status pengajuan di `tb_lms_course`, `tb_lms_class_revision_log`, `tb_lms_course_request_class`, `_competency`, `_job_family`, `_job_function`, `_target_participant` | `submission`, `submission_note`, `submission_log` |
| Permintaan kursus Admin → Vendor | `tb_lms_course_request` (+ status `ACCEPTED`/`REJECTED` di `tb_lms_course`) | `course_request` |
| Kursus | `tb_lms_course`, `tb_lms_course_image`, `tb_lms_course_competency`, `_job_family`, `_job_function` | `course` |
| Kelas | `tb_lms_class`, `tb_lms_class_job_family`, `_job_function`, `_competency`, `_target_participant`, `_trainer`, `_certificate`, `_image`, `_doc`, `tb_lms_class_superior_approval` | `class`, `class_jobfam`, `class_job_function`, `class_competency`, `class_target_rule`, `class_target_participant`, `class_trainer`, `class_certificate`, `class_media` |
| Materi | `tb_lms_chapter`, `tb_lms_test`, `tb_lms_test_question`, `tb_lms_test_question_option`, `tb_lms_chapter_log`, `tb_lms_test_log` | `chapter`, `test`, `question`, `question_option`, `content_log` |
| Trainer | `tb_lms_trainer` (+ `tb_trainer`, `tb_trainer_competency`, `tb_trainer_jobfam`) | `trainer`, `trainer_competency`, `trainer_jobfam` |
| Peserta | `tb_lms_enrollment`, `tb_lms_chapter_progress`, `tb_lms_test_employee`, `tb_lms_test_answer`, `tb_lms_rate`, `tb_lms_evaluation` (Level 1) | `enrollment`, `chapter_progress`, `test_attempt`, `test_answer`, `rating`, `evaluation_answer` |
| Sertifikat terbit | kolom sertifikat di `tb_lms_enrollment`, `tb_lms_enrollment_external` | `certificate_issued` |
| Kurasi beranda | `tb_lms_course_recommendation`, `tb_lms_course_recom_*`, `tb_lms_mandatory` | `curation`, `curation_target` |
| Personal | (tidak ada) | `employee_interest`, `learner_preference` |

Total **33 tabel v3**.

| Tetap memakai tabel lama | Catatan |
|---|---|
| `tb_lms_bast*` (11 tabel) | Merujuk `lms_class_id`; ID kelas dipertahankan di v3 |
| `tb_lms_wallet`, `_admin`, `_group_child`, `_request`, `tb_lms_transaction` | Status pembayaran per kelas disimpan di `tb_lms_v3_class`; lihat 7.4 |
| `tb_lms_learning_credit*` | Merujuk `lms_class_id`, `lms_course_id` |
| `tb_lms_class_lumpsum`, `_lumpsum_v2`, `tb_lms_course_lumpsum`, `tb_lms_lumpsum_master` | Pengadaan; merujuk `lms_class_id` |
| `tb_lms_present`, `tb_lms_present_trainer` | Merujuk `lms_class_id`, `lms_chapter_id` |
| `tb_lms_*_forum`, `tb_lms_course_seen_history`, `tb_lms_course_share` | |
| `tb_lms_evaluation_question` | Master pertanyaan; jawaban Level 1 pindah ke `tb_lms_v3_evaluation_answer` |
| `tb_lms_class_request`, `_participant`, `tb_lms_class_pic_approval` | ⚠️ Dipakai atau tidak di redesign belum dibahas |
| `tb_lms_external_*`, `lms_external_*` | Integrasi Qubisa **menulis** ke tabel inti; kodenya harus dipindah ke v3 (bagian 7) |
| `tb_lms_skill` | 0 baris, tidak dipakai |

## 3. Prinsip desain skema v3

1. **ID dipertahankan.** Tabel v3 untuk kursus, kelas, chapter, tes, soal,
   pilihan, pendaftaran, dan trainer memakai nilai primary key yang sama dengan
   tabel lama. `AUTO_INCREMENT` lalu diset ke `MAX(id) + 1`. Dengan begitu
   `tb_lms_bast_class.lms_class_id`, `tb_lms_wallet_request.lms_class_id`,
   `tb_lms_present.lms_chapter_id`, dan rujukan lain di modul lama tetap benar.
2. **Nama kolom primary key sama dengan tabel lama** (`lms_course_id`,
   `lms_class_id`, `lms_enrollment_id`, …) supaya join lintas modul jelas.
3. **Satu arti per kolom status.** Status pengajuan, status kursus, status
   jadwal kelas, dan status materi dipisah.
4. **Foreign key sejak awal** antar-tabel v3. Ke tabel master di luar LMS
   (`tb_employee`, `tb_jobfam`, dst.) FK dipasang bila tipe kolomnya cocok.
5. **Kolom audit seragam:** `createdAt`, `createdBy`, `updatedAt`, `updatedBy`,
   `deletedAt` (soft delete), mengikuti konvensi Sequelize di `lms-service`.
6. **Enum huruf besar** untuk status baru (`DRAFT`, `PUBLISHED`), sesuai
   prototype (`src/data/rules.js`).
7. **Data pengadaan tidak dipindah.** Harga yang tampil di layar redesign
   disimpan di kelas v3; rincian lumpsum/RAB tetap di tabel lama.

## 4. ERD tabel v3

```mermaid
erDiagram
  tb_lms_v3_course_request ||--o| tb_lms_v3_submission : "dikerjakan Vendor"
  tb_lms_v3_submission ||--o{ tb_lms_v3_submission_note : ""
  tb_lms_v3_submission ||--o{ tb_lms_v3_submission_log : ""
  tb_lms_v3_submission }o--o| tb_lms_v3_course : "terbit menjadi"
  tb_lms_v3_course ||--o{ tb_lms_v3_class : "batch/kelas"
  tb_lms_v3_class ||--o{ tb_lms_v3_class_jobfam : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_class_job_function : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_class_competency : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_class_target_rule : "aturan target"
  tb_lms_v3_class_target_rule ||--o{ tb_lms_v3_class_target_participant : "hasil per pegawai"
  tb_lms_v3_class ||--o{ tb_lms_v3_class_trainer : ""
  tb_lms_v3_trainer ||--o{ tb_lms_v3_class_trainer : ""
  tb_lms_v3_trainer ||--o{ tb_lms_v3_trainer_competency : ""
  tb_lms_v3_trainer ||--o{ tb_lms_v3_trainer_jobfam : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_class_certificate : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_class_media : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_chapter : "berurutan"
  tb_lms_v3_class ||--o{ tb_lms_v3_test : "pre/post"
  tb_lms_v3_chapter ||--o| tb_lms_v3_test : "kuis chapter"
  tb_lms_v3_test ||--o{ tb_lms_v3_question : ""
  tb_lms_v3_question ||--o{ tb_lms_v3_question_option : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_content_log : ""
  tb_lms_v3_class ||--o{ tb_lms_v3_enrollment : ""
  tb_lms_v3_enrollment ||--o{ tb_lms_v3_chapter_progress : ""
  tb_lms_v3_enrollment ||--o{ tb_lms_v3_test_attempt : ""
  tb_lms_v3_test_attempt ||--o{ tb_lms_v3_test_answer : ""
  tb_lms_v3_enrollment ||--o| tb_lms_v3_rating : ""
  tb_lms_v3_enrollment ||--o{ tb_lms_v3_evaluation_answer : ""
  tb_lms_v3_enrollment ||--o{ tb_lms_v3_certificate_issued : ""
  tb_lms_v3_course ||--o{ tb_lms_v3_curation : ""
  tb_lms_v3_curation ||--o{ tb_lms_v3_curation_target : ""
  tb_employee ||--o{ tb_lms_v3_employee_interest : ""
  tb_employee ||--o| tb_lms_v3_learner_preference : ""
```

## 5. Kamus tabel v3

Kolom audit (`createdAt`, `createdBy`, `updatedAt`, `updatedBy`, `deletedAt`)
ada di semua tabel kecuali tabel log (hanya `createdAt`, `createdBy`) dan tidak
diulang di daftar.

### 5.1 Pengajuan dan permintaan

**`tb_lms_v3_course_request`**: permintaan kursus dari Admin Corpu ke Vendor (Fase 3).

| Kolom | Tipe | Keterangan |
|---|---|---|
| `lms_course_request_id` PK | INT | Dipertahankan dari `tb_lms_course_request` |
| `title` | VARCHAR(255) | |
| `jobfam_id` | INT NULL | Rumpun jabatan |
| `need_description` | TEXT | Kebutuhan dan alasan |
| `target_note` | TEXT NULL | Gambaran peserta |
| `requester_role` | ENUM('crpu','entitas') | |
| `requester_company_id` | INT | Entitas peminta |
| `requester_group_master_id` | INT NULL | |
| `vendor_id` | INT | Vendor tujuan |
| `status` | ENUM('SENT','ACCEPTED','DECLINED','FULFILLED','CANCELLED') | `ACCEPTED`/`DECLINED` = jawaban Vendor (keputusan no. 6) |
| `decline_reason` | VARCHAR(500) NULL | Wajib saat `DECLINED` |
| `decided_at`, `decided_by` | DATETIME, INT | Keputusan Vendor |
| `lms_submission_id` | BIGINT NULL | Pengajuan yang dibuat Vendor dari permintaan ini |

**`tb_lms_v3_submission`**: pengajuan kursus baru atau kelas baru.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `lms_submission_id` PK | BIGINT | |
| `type` | ENUM('COURSE','CLASS') | |
| `status` | ENUM('DRAFT','IN_REVIEW','REVISION','PUBLISHED','REJECTED') | Lihat [[03-status-dan-aturan-bisnis#1. Status pengajuan (kursus baru / kelas baru)]] |
| `lms_course_id` | INT NULL | `CLASS`: kursus tujuan. `COURSE`: terisi setelah terbit |
| `lms_course_request_id` | INT NULL | Bila berasal dari permintaan Admin |
| `created_by_role` | ENUM('vendor','crpu','entitas') | Buatan admin boleh terbit langsung |
| `vendor_id` | INT NULL | |
| `owner_company_id` | INT | Entitas tujuan, dasar cakupan antrean review |
| `payload` | JSON | Draft kursus + kelas (keputusan no. 2) |
| `payload_version` | SMALLINT | Versi bentuk payload, untuk validasi di service |
| `review_round` | INT DEFAULT 0 | Putaran revisi |
| `reject_reason` | VARCHAR(500) NULL | |
| `submitted_at`, `decided_at`, `decided_by` | DATETIME, DATETIME, INT | |

**`tb_lms_v3_submission_note`**: catatan revisi per bagian.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` PK | BIGINT | |
| `lms_submission_id` | BIGINT FK | |
| `round` | INT | Putaran revisi ke-n |
| `section` | VARCHAR(100) | Kunci bagian di payload, mis. `course.objective`, `classes.2.schedule` |
| `section_label` | VARCHAR(150) | Label yang dibaca Vendor |
| `note` | TEXT | |
| `is_resolved` | BOOLEAN | |

**`tb_lms_v3_submission_log`** (log): `id`, `lms_submission_id`, `from_status`,
`to_status`, `action` (create, submit, revise, publish, reject,
publish_direct), `note`, `actor_role`. Sumber "riwayat" di layar status.

### 5.2 Kursus dan kelas

**`tb_lms_v3_course`**

| Kolom | Tipe | Asal kolom lama | Keterangan |
|---|---|---|---|
| `lms_course_id` PK | INT | `lms_course_id` | Dipertahankan |
| `title` | VARCHAR(255) | `title` (TEXT) | |
| `cover_file_id` | INT NULL | `tb_lms_course_image` (pertama) | Sampul |
| `fundamental` | TEXT | `fundamental` | Dasar pembuatan |
| `objective` | TEXT | `objective` | |
| `outcome_skill`, `outcome_knowledge`, `outcome_behavior` | BOOLEAN | `is_skill`, `is_knowledge`, `is_behavior` | Hasil yang diharapkan |
| `description` | TEXT | `description` | |
| `outline` | TEXT | `outline` | |
| `primary_jobfam_id` | INT | (baru) | Rumpun utama untuk katalog; rumpun lengkap dari kelas |
| `organizer_group_master_id` | INT | `group_master_id` / `corpu_group_master_id` | Organisasi penyelenggara |
| `owner_company_id` | INT | dari `tb_group_master.company_id` | Entitas, dasar cakupan admin |
| `vendor_id` | INT NULL | dari kelas | Penyelenggara Vendor |
| `status` | ENUM('DRAFT','PUBLISHED','ARCHIVED') | `status` | Siklus kursus saja |
| `published_at` | DATETIME NULL | `publishedAt` | |
| `lms_submission_id` | BIGINT NULL | (baru) | Pengajuan asal |
| `legacy_status` | VARCHAR(19) NULL | `status` | Nilai lama, untuk audit migrasi |

Tidak dibawa: `submission_revise`, `course_revise`, `revise_iteration`,
`edit_draft_payload`, `edit_lms_course_id` (diganti pengajuan);
`is_pelindo_choose`, `is_mandatory`, `is_fundamental`, `recom_*` (diganti
kurasi); harga dan lumpsum tingkat kursus (pengadaan, tetap di tabel lama).

**`tb_lms_v3_class`**

| Kolom | Tipe | Asal kolom lama | Keterangan |
|---|---|---|---|
| `lms_class_id` PK | INT | `lms_class_id` | Dipertahankan |
| `lms_course_id` | INT FK | `lms_course_id` | |
| `batch` | INT | `batch` | Batch = kelas; `tier` tidak dibawa |
| `name` | VARCHAR(255) | `name` | |
| `specific_info`, `specific_goal` | TEXT | `information`, `objective` | Keterangan dan tujuan spesifik |
| `description` | TEXT NULL | `description` | |
| `category` | ENUM('seminar','pelatihan','workshop','penjenjangan','sertifikasi') | `category` | |
| `class_type` | ENUM('internal','external') | `type` | |
| `method` | ENUM('osl','olv','off','hyb') | `method` | |
| `difficulty` | ENUM('basic','intermediate','advanced') | `difficulty` | Tingkat (Dasar/Menengah/Lanjutan) |
| `start_at`, `end_at` | DATETIME | `start_date`, `end_date` | Tanggal + jam |
| `location` | VARCHAR(500) NULL | `additional` | Lokasi atau tautan |
| `min_participant`, `max_participant` | INT | sama | |
| `catalog_price` | DECIMAL(15,2) | `catalog_price` | 0 = gratis |
| `subcon_price`, `vendor_price` | DECIMAL(15,2) NULL | sama | |
| `payment_method` | ENUM('IW','GW','CW') | `wallet_type` | |
| `lms_wallet_id` | INT NULL | `lms_wallet_id` | Wallet pembayar (tabel lama) |
| `wallet_payment_status` | ENUM('PENDING','PAID','REJECTED') NULL | (baru) | Persetujuan DH/GH atau Corpu Pusat |
| `wallet_hold_amount` | DECIMAL(15,2) NULL | (baru) | Saldo yang ditahan |
| `wallet_reject_reason` | VARCHAR(255) NULL | (baru) | |
| `is_public` | BOOLEAN | `is_public` | |
| `need_approval` | BOOLEAN | `is_admin_approval` | |
| `evaluation_level` | TINYINT NULL | `evaluation_level` | 1–4 |
| `eval_l3_stages`, `eval_l3_period_month` | TINYINT NULL | `tahapan`, `periode` | Evaluasi Level 3 |
| `has_pre_test`, `has_post_test` | BOOLEAN | `is_pre_test`, `is_post_test` | |
| `need_bast` | BOOLEAN | `is_bast_needed` | |
| `vendor_id`, `subcon_id` | INT NULL | sama | |
| `material_mode` | ENUM('subcon','self') | (baru) | Penyusun materi |
| `content_status` | ENUM('NOT_STARTED','IN_PROGRESS','WAITING_VENDOR','READY') | dari `vendor_status` chapter/tes | Satu status materi per kelas |
| `content_submitted_at`, `content_confirmed_at`, `content_confirmed_by` | DATETIME, DATETIME, INT | (baru) | |
| `contact_kind` | ENUM('internal','external') NULL | dari `cp_*` | |
| `contact_employee_id` | INT NULL | `cp_employee_id` | |
| `contact_name`, `contact_email`, `contact_phone` | VARCHAR | `cp_name`, `cp_email`, `cp_phone` | |
| `schedule_status` | ENUM('DRAFT','PUBLISHED','ONGOING','CLOSED') | `status` | Diperbarui job harian |
| `is_archived` | BOOLEAN | (baru) | |
| `published_at` | DATETIME NULL | `publishedAt` | |
| `administration_start_at`, `administration_end_at`, `bast_start_at`, `bast_end_at` | DATETIME NULL | sama | Dipakai modul BAST lewat view |

**Klasifikasi kelas** (sumber rumpun, fungsi, kompetensi):
`tb_lms_v3_class_jobfam (lms_class_id, jobfam_id)`,
`tb_lms_v3_class_job_function (lms_class_id, job_function_id)`,
`tb_lms_v3_class_competency (lms_class_id, competency_id)`. Unik per pasangan.

**Target peserta** (keputusan no. 9):

`tb_lms_v3_class_target_rule`

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` PK | BIGINT | |
| `lms_class_id` | INT FK | |
| `type` | ENUM('INDIVIDUAL','GROUP','POSITION') | Individu, organisasi (`tb_group_master`), jabatan (`tb_position_master_v2`) |
| `ref_id` | INT | `employee_id` / `group_master_id` / `position_master_id` |
| `include_descendants` | BOOLEAN | Untuk `GROUP`: termasuk unit di bawahnya |

`tb_lms_v3_class_target_participant`: hasil perhitungan aturan.

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` PK | BIGINT | |
| `lms_class_id` | INT FK | |
| `employee_id` | INT | Unik bersama `lms_class_id` |
| `rule_id` | BIGINT FK NULL | Aturan yang membuat baris ini |
| `status` | ENUM('ACTIVE','REMOVED') | `REMOVED` bila pegawai keluar dari aturan |
| `added_at`, `removed_at` | DATETIME | |

**`tb_lms_v3_class_trainer`**: `(lms_class_id, lms_trainer_id)`, unik.

**`tb_lms_v3_class_certificate`**: `lms_class_id`, `type`
ENUM('attendance','completion'), `course_certificate_id` (template di
`tb_course_certificate`), `pass_threshold` TINYINT NULL (batas lulus untuk
Kelulusan).

**`tb_lms_v3_class_media`**: `lms_class_id`, `kind` ENUM('image','document'),
`file_id`, `sort_order`. Menggantikan `tb_lms_class_image` dan `tb_lms_class_doc`.

### 5.3 Materi

**`tb_lms_v3_chapter`**

| Kolom | Tipe | Asal | Keterangan |
|---|---|---|---|
| `lms_chapter_id` PK | INT | dipertahankan | |
| `lms_class_id` | INT FK | | |
| `sort_order` | INT | `order` | |
| `title` | VARCHAR(255) | `name` | |
| `type` | ENUM('video','article','document','link','quiz') | `type` | `document` baru (prototype) |
| `planned_seconds` | INT | `learning_hour` | Durasi rencana; dasar LH kartu kursus. Validasi ≤ 24 jam |
| `file_id` | INT NULL | `file_id` | Video/dokumen |
| `article_body` | MEDIUMTEXT NULL | `article_text` | |
| `external_url` | VARCHAR(1000) NULL | `external_link` | |
| `is_downloadable` | BOOLEAN | sama | |

**`tb_lms_v3_test`**: `lms_test_id` PK (dipertahankan), `lms_class_id` FK,
`lms_chapter_id` NULL (kuis chapter), `type` ENUM('pre','post','quiz'),
`duration_minutes` INT, `pass_threshold` TINYINT NULL (dari `threshold_score`),
`max_attempts` TINYINT (dari `retake_opportunity`; post-test 3).

**`tb_lms_v3_question`**: `lms_question_id` PK (dari `lms_test_question_id`),
`lms_test_id` FK, `sort_order`, `type` ENUM('multiple','essay','upload'),
`text` TEXT, `file_id` NULL, `link` NULL, `score` INT NULL.

**`tb_lms_v3_question_option`**: `lms_question_option_id` PK, `lms_question_id`
FK, `sort_order`, `text`, `file_id` NULL, `is_correct` BOOLEAN.

**`tb_lms_v3_content_log`** (log): `lms_class_id`, `actor_role`
ENUM('subcon','vendor','crpu','entitas'), `action`
ENUM('save','submit','edit','confirm','copy'), `target_type`, `target_id`,
`summary` (kalimat untuk Subcon), `diff` JSON.

### 5.4 Trainer

**`tb_lms_v3_trainer`**

| Kolom | Tipe | Asal | Keterangan |
|---|---|---|---|
| `lms_trainer_id` PK | INT | `tb_lms_trainer.lms_trainer_id` | Dipertahankan (dirujuk `tb_lms_evaluation.lms_trainer_id`) |
| `trainer_type` | ENUM('internal','external') | `employee_id` terisi = internal | |
| `employee_id` | INT NULL | `employee_id` | Internal |
| `user_id` | INT NULL | `user_id` | |
| `vendor_id`, `subcon_id` | INT NULL | `subcon_id`; `tb_trainer.vendor_id` | Pemilik trainer eksternal |
| `owner_company_id` | INT NULL | `tb_trainer.owner_company_id` | |
| `name`, `email`, `phone` | VARCHAR | sama | |
| `position` | VARCHAR(150) NULL | `tb_trainer.position` | |
| `bio` | TEXT NULL | `tb_trainer.bio` | |
| `photo_file_id` | INT NULL | (baru) | |
| `is_active` | BOOLEAN | `tb_trainer.status` | |
| `verification_status` | ENUM('NOT_REQUIRED','PENDING','VERIFIED','REJECTED') | (baru) | Internal = `NOT_REQUIRED` |
| `verified_at`, `verified_by`, `reject_reason` | | (baru) | |
| `legacy_trainer_id` | INT NULL | `tb_trainer.trainer_id` | Untuk memetakan `tb_lms_class_trainer` lama |

`tb_lms_v3_trainer_competency (lms_trainer_id, competency_id, proficiency_rate
DECIMAL(3,1))` dan `tb_lms_v3_trainer_jobfam (lms_trainer_id, jobfam_id)`.
Rating dan jam mengajar dihitung, tidak disimpan.

### 5.5 Peserta

**`tb_lms_v3_enrollment`**

| Kolom | Tipe | Asal | Keterangan |
|---|---|---|---|
| `lms_enrollment_id` PK | INT | dipertahankan | |
| `lms_class_id` | INT FK | sama | |
| `lms_course_id` | INT FK | sama | Denormalisasi untuk query beranda |
| `employee_id` | INT | sama | |
| `status` | ENUM('PENDING_APPROVAL','ONGOING','COMPLETED','REJECTED','CANCELLED') | `status` (+ isi NULL) | |
| `is_assigned` | BOOLEAN | dari target | Peserta target |
| `payment_source` | ENUM('FREE','IW','GW','CW') | `wallet_type` | |
| `lms_wallet_id` | INT NULL | sama | |
| `price_paid` | DECIMAL(15,2) | (baru) | |
| `decided_by`, `decided_at`, `reject_reason` | | dari `tb_lms_class_superior_approval` | Persetujuan pendaftaran |
| `enrolled_at`, `completed_at` | DATETIME | `createdAt`, `completedAt` | |
| `learning_seconds` | INT | dihitung | Cache dari `chapter_progress` |
| `cost_center_code`, `owner_company_id` | | sama | |
| `source_type` | ENUM('PORTAVERSE','EXTERNAL_PORTAVERSE','SAP','THANOS_PDS','ISMA','SIMPANDA') | sama | |

**`tb_lms_v3_chapter_progress`**: `lms_enrollment_id` FK, `lms_chapter_id` FK,
`employee_id`, `time_track_seconds` INT (dasar LH), `is_finished`,
`finished_at`. Unik `(lms_enrollment_id, lms_chapter_id)`.

**`tb_lms_v3_test_attempt`**: `lms_enrollment_id`, `lms_test_id`, `attempt_no`,
`started_at`, `submitted_at`, `score` DECIMAL(5,2) (pilihan ganda saja),
`is_passed`, `all_answered` BOOLEAN.

**`tb_lms_v3_test_answer`**: `lms_test_attempt_id`, `lms_question_id`,
`option_id` NULL, `free_text` NULL, `file_id` NULL, `is_correct` NULL. Untuk
essay/unggah **tidak ada nilai**; sistem hanya memeriksa sudah terisi, dan
penilaian dilakukan manual di luar sistem (keputusan no. 7).

**`tb_lms_v3_rating`**: `lms_enrollment_id` (unik), `point` 1–5, `testimonial`.

**`tb_lms_v3_evaluation_answer`**: `lms_enrollment_id`,
`lms_evaluation_question_id` (master lama), `lms_trainer_id` NULL, `scale`,
`value`. Hanya Evaluasi Level 1; Level 3 tetap di modul lama.

**`tb_lms_v3_certificate_issued`**

| Kolom | Tipe | Keterangan |
|---|---|---|
| `id` PK | BIGINT | |
| `employee_id` | INT | |
| `lms_enrollment_id` | INT NULL | NULL untuk sertifikat unggahan pegawai |
| `source` | ENUM('LMS','EMPLOYEE_UPLOAD','SAP') | |
| `type` | ENUM('attendance','completion','certification','external') | |
| `title`, `institution` | VARCHAR | Untuk sertifikat luar LMS |
| `certificate_number` | VARCHAR(100) | Unik untuk `source = LMS` |
| `course_certificate_id`, `course_certificate_layout_id` | INT, BIGINT NULL | Template dan versi desain yang dikunci |
| `file_id`, `file_url` | | |
| `issued_at`, `expired_at` | DATETIME, DATE NULL | |
| `verification_status` | ENUM('NOT_REQUIRED','PENDING','VERIFIED','REJECTED') | Unggahan pegawai diverifikasi Admin Corpu |
| `verified_by`, `verified_at`, `reject_reason` | | |
| `sap_sync_status` | ENUM('WAITING_INTEGRATION','QUEUED','SENT','FAILED') | Default `WAITING_INTEGRATION`; mekanisme SAP belum ada (keputusan no. 8) |

### 5.6 Kurasi dan personal

**`tb_lms_v3_curation`**: `id`, `type`
ENUM('PELINDO_CHOICE','MANDATORY','FUNDAMENTAL','COMPETENCY','PICA','CURRENT','FUTURE','ASSIGNMENT'),
`lms_course_id`, `lms_class_id` NULL, `note` (alasan yang dibaca peserta),
`start_at`, `end_at`, `sort_order`, `owner_company_id`.

**`tb_lms_v3_curation_target`**: `curation_id`, `type`
ENUM('ALL','EMPLOYEE','GROUP','JOBFAM','JOB_FUNCTION','POSITION','COMPETENCY'),
`ref_id` NULL. Menggantikan `tb_lms_course_recom_*` dan `tb_lms_mandatory`.

**`tb_lms_v3_employee_interest`**: `employee_id`, `jobfam_id`, `source`
ENUM('ASPIRATION','MANUAL'). Unik `(employee_id, jobfam_id)`; maks 5 dicek di
service. Isian awal dibaca dari `tb_employee_aspiration_jobfam` dan rumpun
jabatan di `tb_career_aspiration`; tabel aspirasi **tidak ditulis** (keputusan
no. 5).

**`tb_lms_v3_learner_preference`**: `employee_id` PK, `onboarded_at`,
`interest_skipped`.

## 6. DDL tabel inti

DDL tabel lain mengikuti pola yang sama dari kamus di bagian 5.

```sql
CREATE TABLE tb_lms_v3_course (
  lms_course_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  cover_file_id INT NULL,
  fundamental TEXT NOT NULL,
  objective TEXT NOT NULL,
  outcome_skill BOOLEAN NOT NULL DEFAULT 0,
  outcome_knowledge BOOLEAN NOT NULL DEFAULT 0,
  outcome_behavior BOOLEAN NOT NULL DEFAULT 0,
  description TEXT NOT NULL,
  outline TEXT NOT NULL,
  primary_jobfam_id INT NULL,
  organizer_group_master_id INT NULL,
  owner_company_id INT NOT NULL,
  vendor_id INT NULL,
  status ENUM('DRAFT','PUBLISHED','ARCHIVED') NOT NULL DEFAULT 'DRAFT',
  published_at DATETIME NULL,
  lms_submission_id BIGINT NULL,
  legacy_status VARCHAR(19) NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  createdBy INT NULL,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updatedBy INT NULL,
  deletedAt DATETIME NULL,
  INDEX idx_course_status (status, owner_company_id),
  INDEX idx_course_jobfam (primary_jobfam_id)
);

CREATE TABLE tb_lms_v3_class (
  lms_class_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  lms_course_id INT NOT NULL,
  batch INT NOT NULL DEFAULT 1,
  name VARCHAR(255) NOT NULL,
  specific_info TEXT NULL,
  specific_goal TEXT NULL,
  description TEXT NULL,
  category ENUM('seminar','pelatihan','workshop','penjenjangan','sertifikasi') NULL,
  class_type ENUM('internal','external') NULL,
  method ENUM('osl','olv','off','hyb') NOT NULL,
  difficulty ENUM('basic','intermediate','advanced') NULL,
  start_at DATETIME NOT NULL,
  end_at DATETIME NOT NULL,
  location VARCHAR(500) NULL,
  min_participant INT NULL,
  max_participant INT NOT NULL,
  catalog_price DECIMAL(15,2) NOT NULL DEFAULT 0,
  subcon_price DECIMAL(15,2) NULL,
  vendor_price DECIMAL(15,2) NULL,
  payment_method ENUM('IW','GW','CW') NULL,
  lms_wallet_id INT NULL,
  wallet_payment_status ENUM('PENDING','PAID','REJECTED') NULL,
  wallet_hold_amount DECIMAL(15,2) NULL,
  wallet_reject_reason VARCHAR(255) NULL,
  is_public BOOLEAN NOT NULL DEFAULT 1,
  need_approval BOOLEAN NOT NULL DEFAULT 0,
  evaluation_level TINYINT NULL,
  eval_l3_stages TINYINT NULL,
  eval_l3_period_month TINYINT NULL,
  has_pre_test BOOLEAN NOT NULL DEFAULT 0,
  has_post_test BOOLEAN NOT NULL DEFAULT 0,
  need_bast BOOLEAN NOT NULL DEFAULT 0,
  vendor_id INT NULL,
  subcon_id INT NULL,
  material_mode ENUM('subcon','self') NULL,
  content_status ENUM('NOT_STARTED','IN_PROGRESS','WAITING_VENDOR','READY') NOT NULL DEFAULT 'NOT_STARTED',
  content_submitted_at DATETIME NULL,
  content_confirmed_at DATETIME NULL,
  content_confirmed_by INT NULL,
  contact_kind ENUM('internal','external') NULL,
  contact_employee_id INT NULL,
  contact_name VARCHAR(100) NULL,
  contact_email VARCHAR(100) NULL,
  contact_phone VARCHAR(30) NULL,
  schedule_status ENUM('DRAFT','PUBLISHED','ONGOING','CLOSED') NOT NULL DEFAULT 'DRAFT',
  is_archived BOOLEAN NOT NULL DEFAULT 0,
  published_at DATETIME NULL,
  administration_start_at DATETIME NULL,
  administration_end_at DATETIME NULL,
  bast_start_at DATETIME NULL,
  bast_end_at DATETIME NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  createdBy INT NULL,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  updatedBy INT NULL,
  deletedAt DATETIME NULL,
  INDEX idx_class_course (lms_course_id, schedule_status),
  INDEX idx_class_content (content_status, subcon_id),
  INDEX idx_class_vendor (vendor_id, schedule_status),
  CONSTRAINT fk_v3_class_course FOREIGN KEY (lms_course_id) REFERENCES tb_lms_v3_course(lms_course_id)
);

CREATE TABLE tb_lms_v3_class_target_rule (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  lms_class_id INT NOT NULL,
  type ENUM('INDIVIDUAL','GROUP','POSITION') NOT NULL,
  ref_id INT NOT NULL,
  include_descendants BOOLEAN NOT NULL DEFAULT 1,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  createdBy INT NULL,
  deletedAt DATETIME NULL,
  UNIQUE KEY uq_rule (lms_class_id, type, ref_id),
  CONSTRAINT fk_v3_rule_class FOREIGN KEY (lms_class_id) REFERENCES tb_lms_v3_class(lms_class_id)
);

CREATE TABLE tb_lms_v3_class_target_participant (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  lms_class_id INT NOT NULL,
  employee_id INT NOT NULL,
  rule_id BIGINT NULL,
  status ENUM('ACTIVE','REMOVED') NOT NULL DEFAULT 'ACTIVE',
  added_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  removed_at DATETIME NULL,
  UNIQUE KEY uq_target (lms_class_id, employee_id),
  INDEX idx_target_emp (employee_id, status),
  CONSTRAINT fk_v3_tp_class FOREIGN KEY (lms_class_id) REFERENCES tb_lms_v3_class(lms_class_id),
  CONSTRAINT fk_v3_tp_rule FOREIGN KEY (rule_id) REFERENCES tb_lms_v3_class_target_rule(id)
);

CREATE TABLE tb_lms_v3_enrollment (
  lms_enrollment_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  lms_class_id INT NOT NULL,
  lms_course_id INT NOT NULL,
  employee_id INT NOT NULL,
  status ENUM('PENDING_APPROVAL','ONGOING','COMPLETED','REJECTED','CANCELLED') NOT NULL,
  is_assigned BOOLEAN NOT NULL DEFAULT 0,
  payment_source ENUM('FREE','IW','GW','CW') NOT NULL DEFAULT 'FREE',
  lms_wallet_id INT NULL,
  price_paid DECIMAL(15,2) NOT NULL DEFAULT 0,
  decided_by INT NULL,
  decided_at DATETIME NULL,
  reject_reason VARCHAR(255) NULL,
  enrolled_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at DATETIME NULL,
  learning_seconds INT NOT NULL DEFAULT 0,
  cost_center_code VARCHAR(100) NULL,
  owner_company_id INT NULL,
  source_type ENUM('PORTAVERSE','EXTERNAL_PORTAVERSE','SAP','THANOS_PDS','ISMA','SIMPANDA') NOT NULL DEFAULT 'PORTAVERSE',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt DATETIME NULL,
  INDEX idx_enr_class (lms_class_id, status),
  INDEX idx_enr_emp (employee_id, status),
  CONSTRAINT fk_v3_enr_class FOREIGN KEY (lms_class_id) REFERENCES tb_lms_v3_class(lms_class_id)
);

CREATE TABLE tb_lms_v3_chapter_progress (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  lms_enrollment_id INT NOT NULL,
  lms_chapter_id INT NOT NULL,
  employee_id INT NOT NULL,
  time_track_seconds INT NOT NULL DEFAULT 0,
  is_finished BOOLEAN NOT NULL DEFAULT 0,
  finished_at DATETIME NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_progress (lms_enrollment_id, lms_chapter_id),
  INDEX idx_progress_emp (employee_id, is_finished, finished_at),
  CONSTRAINT fk_v3_prog_enr FOREIGN KEY (lms_enrollment_id) REFERENCES tb_lms_v3_enrollment(lms_enrollment_id)
);
```

Aturan "satu pendaftaran aktif per pegawai per kelas" dicek di service
(pendaftaran yang ditolak atau dibatalkan boleh diulang).

## 7. Integrasi dengan modul yang tetap memakai tabel lama

### 7.1 Siapa membaca dan menulis tabel inti

Hasil pemeriksaan kode `lms-service` (2026-11-19):

| Modul tetap | Membaca | **Menulis** | Tindakan |
|---|---|---|---|
| BAST | `tb_lms_class`, `tb_lms_course`, `tb_lms_enrollment` | — | Cukup view kompatibilitas |
| Wallet | `LmsClass`, `LmsCourse`, `LmsEnrollment` | `LmsEnrollment.destroy` (1 tempat) | View + pindahkan penghapusan ke service v3 |
| Learning credit | `LmsClass`, `LmsCourse`, `LmsEnrollment` | — | View |
| Ekspor / unduhan | course, class, enrollment, evaluation, class_trainer, trainer | — | View |
| Dashboard LH | class, course, enrollment, chapter_progress, target_participant, course_recommendation | `LmsEnrollment.destroy` (2 tempat) | View + pindahkan penghapusan |
| Cron | `tb_lms_class`, `tb_lms_course` | `UPDATE tb_lms_class` (status jadwal) | Diganti job v3 (`schedule_status`) |
| Eksternal / Qubisa | course, class, test, enrollment, test_employee, class_trainer, chapter, evaluation, chapter_progress | **Membuat dan mengubah** course, class, chapter, class_trainer, enrollment, test, test_employee, chapter_progress, evaluation | **Harus dipindah ke tabel v3** (view tidak bisa ditulis) |

Pemeriksaan ini baru mencakup `lms-service`. ⚠️ Repo BE lain yang membaca
`tb_lms_*` harus dicek dengan cara yang sama sebelum cutover.

### 7.2 View kompatibilitas

Saat cutover, tabel lama yang diganti **diganti nama** menjadi
`tb_lms_legacy_*` (tidak dihapus), lalu dibuat view dengan **nama dan kolom
lama** di atas tabel v3. Modul lama yang hanya membaca tidak perlu diubah.

```sql
RENAME TABLE tb_lms_class TO tb_lms_legacy_class;

CREATE VIEW tb_lms_class AS
SELECT
  k.lms_class_id,
  k.lms_course_id,
  k.lms_wallet_id,
  k.vendor_id,
  k.subcon_id,
  k.batch,
  1 AS tier,
  k.name,
  k.description,
  k.specific_info AS information,
  k.specific_goal AS objective,
  k.category,
  k.class_type AS type,
  k.method,
  k.location AS additional,
  LOWER(k.schedule_status) AS status,
  k.start_at AS start_date,
  k.end_at AS end_date,
  k.subcon_price,
  k.vendor_price,
  k.catalog_price,
  k.is_public,
  k.difficulty,
  k.need_approval AS is_admin_approval,
  k.min_participant,
  k.max_participant,
  k.contact_employee_id AS cp_employee_id,
  k.contact_name AS cp_name,
  k.contact_email AS cp_email,
  k.contact_phone AS cp_phone,
  k.need_bast AS is_bast_needed,
  k.evaluation_level,
  k.has_pre_test AS is_pre_test,
  k.has_post_test AS is_post_test,
  k.published_at AS publishedAt,
  k.administration_start_at AS administration_start_date,
  k.administration_end_at AS administration_end_date,
  k.bast_start_at AS bast_start_date,
  k.bast_end_at AS bast_end_date,
  k.payment_method AS wallet_type,
  k.eval_l3_stages AS tahapan,
  k.eval_l3_period_month AS periode,
  k.createdAt, k.createdBy, k.updatedAt, k.updatedBy, k.deletedAt
FROM tb_lms_v3_class k;
```

View yang sama dibuat untuk `tb_lms_course`, `tb_lms_enrollment`,
`tb_lms_chapter`, `tb_lms_chapter_progress`, `tb_lms_test`,
`tb_lms_test_employee` (percobaan terakhir dari `test_attempt`),
`tb_lms_class_trainer`, `tb_lms_trainer`, `tb_lms_evaluation` (Level 1 dari
`evaluation_answer`, digabung `UNION ALL` dengan Level 3 di tabel lama),
`tb_lms_class_target_participant`, dan `tb_lms_course_recommendation`.
Kolom yang tidak punya padanan diisi `NULL`.

Aturan view:
- Hanya untuk dibaca. Setiap `INSERT/UPDATE/DELETE` dari modul lama ke nama
  ini akan gagal, jadi titik tulis di 7.1 harus dipindah sebelum cutover.
- `status` dikembalikan ke nilai lama (huruf kecil) agar `WHERE status =
  'published'` di modul lama tetap jalan.
- Model Sequelize lama tetap memakai nama tabel lama, sehingga kode baca di
  modul lama tidak berubah.

### 7.3 LH

Rumus resmi (`learning-hour.repository.js`) menjumlahkan `time_track` chapter
selesai + jam LMS lama. Lewat view `tb_lms_chapter_progress`
(`time_track_seconds AS time_track`), rumus lama tetap jalan tanpa perubahan
kode. Rumus yang setara langsung di v3:

```sql
SELECT employee_id, SUM(time_track_seconds) AS sec
  FROM tb_lms_v3_chapter_progress
 WHERE is_finished = 1
 GROUP BY employee_id
UNION ALL
SELECT employee_id, SUM(DISTINCT learning_hours)
  FROM tb_course_employee_learning_hour_vw
 GROUP BY employee_id;
```

Uji rekonsiliasi wajib: total LH per pegawai sebelum dan sesudah cutover harus
sama.

### 7.4 Wallet

Tabel wallet tetap. Integrasinya:
- Kelas CW/GW terbit: service v3 menulis `tb_lms_wallet_request` (status
  `PENDING`) dan mengisi `tb_lms_v3_class.wallet_payment_status = PENDING`,
  `wallet_hold_amount`.
- DH/GH (GW) atau Admin Corpu Pusat (CW) memutuskan di modul wallet; service v3
  memperbarui `wallet_payment_status` dan mendaftarkan peserta target bila
  `PAID`.
- Penahanan saldo dihitung dari `wallet_hold_amount` kelas yang `PENDING`
  (saldo tersedia = saldo − total tahanan). Pilihan lain: tambah nilai
  `hold`/`release` ke `tb_lms_transaction.action`; ⚠️ ini mengubah tabel modul
  yang tetap, perlu persetujuan pemilik modul wallet.

### 7.5 Masa berlaku Individual Wallet

Aturan di [[03-status-dan-aturan-bisnis#Masa berlaku Individual Wallet]].
Data saat ini tidak punya masa berlaku (`tb_employee.learning_wallet` hanya
saldo). Usulan:

| Kebutuhan | Usulan |
|---|---|
| Saldo awal per tahun dan riwayat perubahannya | Tabel baru `tb_lms_v3_iw_period` (`year` PK, `initial_balance`, `set_by`, `set_at`, `reset_at`, `reset_status`) |
| Catatan saldo hangus | Nilai baru `expire` di `tb_lms_transaction.action` (⚠️ tabel modul wallet yang tetap; perlu persetujuan pemilik modul) atau tabel v3 `tb_lms_v3_iw_transaction` bila tabel lama tidak boleh diubah |
| Reset tahunan | Job terjadwal 1 Januari 00:00 di `lms-service`: per pegawai tulis transaksi hangus + saldo awal, set `tb_employee.learning_wallet = initial_balance`; idempoten per tahun (`reset_status`) |

Prototype: `src/data/iwPolicy.js`, kartu "Aturan saldo Individual Wallet" di
menu Wallet (`WalletPage.jsx`), informasi masa berlaku di `WalletPanel.jsx`.

## 8. Migrasi

```mermaid
flowchart TD
  A["1. Buat 33 tabel v3 (kosong)"] --> B["2. Salin data dengan ID dipertahankan<br/>skrip idempoten, bisa diulang"]
  B --> C["3. Uji rekonsiliasi: jumlah baris, LH per pegawai,<br/>status pendaftaran, trainer per kelas"]
  C --> D["4. Pindahkan kode penulis lama ke v3<br/>Qubisa, cron, penghapusan pendaftaran"]
  D --> E["5. Cutover di jendela pemeliharaan:<br/>salin ulang selisih, RENAME lama ke tb_lms_legacy_*, CREATE VIEW"]
  E --> F[6. Aktifkan layar redesign]
  F --> G["7. Pantau 1–2 bulan, lalu arsipkan tb_lms_legacy_*"]
```

| Data | Aturan pemetaan |
|---|---|
| Kursus | `status`: `published` → `PUBLISHED`; `waiting stakeholder` → `PUBLISHED` (kelasnya `wallet_payment_status = PENDING`); `proposal rejected` → `ARCHIVED`; lainnya → `DRAFT`. Nilai lama di `legacy_status` |
| Pengajuan | Satu `tb_lms_v3_submission` per kursus lama yang belum terbit: `draft` → `DRAFT`; `waiting corpu`, `waiting shregap`, `proposal accepted`, `ready publish` → `IN_REVIEW`; `proposal revised` → `REVISION`; `proposal rejected` → `REJECTED`. `payload` dibangun dari kursus + kelasnya |
| `ACCEPTED`/`REJECTED` (3 kursus) | Kursus permintaan Admin → Vendor (keputusan no. 6): buat `tb_lms_v3_course_request` berstatus `ACCEPTED`/`DECLINED`, dihubungkan ke kursusnya |
| Kelas | `status` → `schedule_status` (huruf besar); `tier` dibuang; `content_status` dari `vendor_status` chapter/tes (semua `confirmed` → `READY`; ada `send_review`/`on_review`/`give_review` → `WAITING_VENDOR`; ada chapter → `IN_PROGRESS`; kosong → `NOT_STARTED`) |
| Target | Baris lama per pegawai → `target_participant` dengan `rule_id` NULL. Aturan organisasi/jabatan tidak bisa direkonstruksi pasti dari data lama; ⚠️ untuk kelas wajib yang masih berjalan, Admin Corpu mengisi ulang aturannya |
| Trainer | Dari `tb_lms_trainer` (ID dipertahankan); `tb_trainer` digabung: cocokkan `employee_id`, atau email/nama + Subcon; isi profil dan `legacy_trainer_id`. `tb_lms_class_trainer.trainer_id` lama merujuk `tb_trainer` (model `LmsClassTrainer` → `Trainer`), jadi dipetakan lewat `legacy_trainer_id` |
| Pendaftaran | `status` NULL: ada `completedAt` atau `progress = 100` → `COMPLETED`; ada progres chapter → `ONGOING`; ada `tb_lms_class_superior_approval` `PENDING` → `PENDING_APPROVAL`; sisanya ditinjau manual (1.978 baris, sebagian besar migrasi 2023) |
| Progres chapter | `time_track` → `time_track_seconds`; `lms_enrollment_id` dicari dari `(lms_class_id, employee_id)` |
| Tes | `tb_lms_test_employee` → `test_attempt` (`attempt_no = 1`); jawaban → `test_answer` |
| Rating + Evaluasi L1 | `tb_lms_rate` → `rating`; `tb_lms_evaluation` Level 1 → `evaluation_answer` |
| Sertifikat | Kolom sertifikat di `tb_lms_enrollment` → `certificate_issued` (`source = LMS`); `tb_lms_enrollment_external` → `certificate_issued` (`source = EMPLOYEE_UPLOAD`, `verification_status = VERIFIED`) |
| Kurasi | `tb_lms_course_recommendation` (`pelindo`, `fundamental`, `competency`) dan `tb_lms_mandatory` → `curation` + `curation_target` |

Data bermasalah di staging yang harus diputuskan saat migrasi: 1.978
pendaftaran tanpa status, 107 chapter dengan durasi > 24 jam, 14 target tanpa
tipe, 27 dari 74 kompetensi kelas yang tidak ada di `tb_competency`.

## 9. Aturan target dan mutasi pegawai (keputusan no. 9)

```mermaid
sequenceDiagram
  autonumber
  participant J as Job harian lms-service
  participant E as employee-service / tb_employee
  participant DB as tb_lms_v3_*
  J->>DB: ambil aturan target kelas yang belum CLOSED
  loop setiap aturan
    J->>E: pegawai yang cocok (organisasi + turunan / jabatan / individu)
    J->>DB: bandingkan dengan target_participant
    alt pegawai baru cocok
      J->>DB: INSERT target_participant ACTIVE
      J->>DB: bila pembayaran kelas PAID, daftarkan otomatis (enrollment ONGOING)
    else pegawai tidak cocok lagi
      J->>DB: status REMOVED, removed_at
      Note over J,DB: pendaftaran yang sudah berjalan tidak dihapus
    end
  end
```

Usulan aturan (⚠️ perlu dikonfirmasi):
- Pegawai yang masuk aturan setelah kelas terbit ikut menjadi target dan
  terdaftar otomatis bila pembayaran wallet sudah disetujui dan kuota masih ada.
- Pegawai yang keluar dari aturan ditandai `REMOVED`; bila sudah mulai belajar,
  pendaftarannya tetap.
- Kuota (`max_participant`) dan saldo yang ditahan dihitung ulang saat jumlah
  target berubah. ⚠️ Tambahan biaya wallet karena target bertambah perlu aturan
  dari pemilik modul wallet.

## 10. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Ada penulis lama ke tabel inti yang terlewat | Error setelah cutover (view tidak bisa ditulis) | Cari semua `create/update/destroy/INSERT/UPDATE/DELETE` ke tabel yang diganti di semua repo BE; uji di staging setelah RENAME |
| Service lain membaca kolom yang tidak ada di view | Query gagal | Grep semua repo BE untuk nama tabel; tambahkan kolom ke view |
| ID bentrok setelah migrasi | Relasi salah | `AUTO_INCREMENT = MAX(id)+1` per tabel; larang INSERT ke tabel legacy |
| Angka LH berubah | Laporan LH berbeda | Uji rekonsiliasi per pegawai sebelum cutover |
| Trainer kelas tertukar (`tb_trainer` vs `tb_lms_trainer`) | Trainer salah di kelas | Petakan lewat `legacy_trainer_id`; bandingkan daftar trainer per kelas |
| Aturan target lama tidak tersimpan | Kelas wajib lama tidak ikut hitung ulang saat mutasi | Admin mengisi ulang aturan untuk kelas aktif |
| Payload JSON pengajuan berubah antar versi FE | Draft lama gagal dibuka | `payload_version` + migrasi payload di service |
| Dua skema berjalan bersamaan selama transisi | Data ganda | Cutover sekali (bukan dua arah); tabel legacy hanya baca |

## 11. Pertanyaan yang tersisa

| No | Pertanyaan | Usulan |
|---|---|---|
| 1 | Keputusan no. 4 (sumber trainer `tb_lms_trainer`) dibuat sebelum keputusan tabel v3. Benar bahwa trainer kini di `tb_lms_v3_trainer` dengan ID dari `tb_lms_trainer`? | Ya |
| 2 | Penahanan saldo: hitung dari kelas v3, atau tambah `hold`/`release` di `tb_lms_transaction`? | Hitung dari kelas v3 (tabel wallet tidak berubah) |
| 3 | Aturan mutasi pegawai di bagian 9 | Setuju |
| 4 | Permintaan kelas (`tb_lms_class_request`) dan persetujuan PIC (`tb_lms_class_pic_approval`) tetap dipakai? | Tanyakan ke Corpu |
| 5 | Siapa pemilik pemindahan kode integrasi Qubisa ke v3 | Tim BE LMS |
| 6 | Saldo hangus dicatat di `tb_lms_transaction` (tambah nilai `expire`) atau tabel v3 baru? | Tabel v3 bila tabel wallet tidak boleh diubah |
