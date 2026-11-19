---
type: lampiran
tanggal: 2026-11-19
---

# Lampiran: skema tabel `tb_lms_*` (staging)

Dibuat otomatis dari `information_schema` database staging Portaverse
(read-only) pada 2026-11-19. Jumlah baris adalah perkiraan MySQL (`table_rows`),
bukan hitungan pasti. Kolom audit (`createdAt`, `updatedAt`, `deletedAt`,
`createdBy`, `updatedBy`) ada di hampir semua tabel dan tidak diulang di
keterangan. Bagian dari [[README|dokumentasi teknis]].

Total: **85 tabel**, **57 foreign key** terdaftar.

## Daftar tabel

| Tabel | Kelompok | Perkiraan baris | Jumlah kolom |
|---|---|---|---|
| [tb_lms_bast](#tb_lms_bast) | BAST | 654 | 52 |
| [tb_lms_bast_agreement](#tb_lms_bast_agreement) | BAST | 879 | 8 |
| [tb_lms_bast_based_on](#tb_lms_bast_based_on) | BAST | 862 | 7 |
| [tb_lms_bast_class](#tb_lms_bast_class) | BAST | 995 | 9 |
| [tb_lms_bast_class_documentation](#tb_lms_bast_class_documentation) | BAST | 51 | 4 |
| [tb_lms_bast_invoice](#tb_lms_bast_invoice) | BAST | 13 | 4 |
| [tb_lms_bast_kwitansi](#tb_lms_bast_kwitansi) | BAST | 11 | 3 |
| [tb_lms_bast_log](#tb_lms_bast_log) | BAST | 327 | 14 |
| [tb_lms_bast_revision](#tb_lms_bast_revision) | BAST | 13 | 12 |
| [tb_lms_bast_revision_log](#tb_lms_bast_revision_log) | BAST | 12 | 12 |
| [tb_lms_bast_stakeholder](#tb_lms_bast_stakeholder) | BAST | 2339 | 13 |
| [tb_lms_bast_tax](#tb_lms_bast_tax) | BAST | 10 | 4 |
| [tb_lms_class](#tb_lms_class) | Kelas | 1234 | 61 |
| [tb_lms_class_certificate](#tb_lms_class_certificate) | Kelas | 1187 | 7 |
| [tb_lms_class_competency](#tb_lms_class_competency) | Kelas | 1726 | 6 |
| [tb_lms_class_doc](#tb_lms_class_doc) | Kelas | 954 | 6 |
| [tb_lms_class_external_employee](#tb_lms_class_external_employee) | Kelas | 3 | 11 |
| [tb_lms_class_forum](#tb_lms_class_forum) | Kelas | 6 | 9 |
| [tb_lms_class_image](#tb_lms_class_image) | Kelas | 537 | 6 |
| [tb_lms_class_job_family](#tb_lms_class_job_family) | Kelas | 1512 | 6 |
| [tb_lms_class_job_function](#tb_lms_class_job_function) | Kelas | 1539 | 6 |
| [tb_lms_class_lumpsum](#tb_lms_class_lumpsum) | Kelas | 2067 | 17 |
| [tb_lms_class_lumpsum_v2](#tb_lms_class_lumpsum_v2) | Kelas | 281 | 18 |
| [tb_lms_class_pic_approval](#tb_lms_class_pic_approval) | Kelas | 7 | 8 |
| [tb_lms_class_revision_log](#tb_lms_class_revision_log) | Kelas | 840 | 44 |
| [tb_lms_class_superior_approval](#tb_lms_class_superior_approval) | Kelas | 339 | 8 |
| [tb_lms_class_target_participant](#tb_lms_class_target_participant) | Kelas | 11550 | 7 |
| [tb_lms_class_trainer](#tb_lms_class_trainer) | Kelas | 656 | 6 |
| [tb_lms_class_request](#tb_lms_class_request) | Kursus dan pengajuan | 8 | 14 |
| [tb_lms_class_request_participant](#tb_lms_class_request_participant) | Kursus dan pengajuan | 11 | 6 |
| [tb_lms_course](#tb_lms_course) | Kursus dan pengajuan | 749 | 46 |
| [tb_lms_course_competency](#tb_lms_course_competency) | Kursus dan pengajuan | 0 | 6 |
| [tb_lms_course_forum](#tb_lms_course_forum) | Kursus dan pengajuan | 7 | 9 |
| [tb_lms_course_image](#tb_lms_course_image) | Kursus dan pengajuan | 1004 | 6 |
| [tb_lms_course_job_family](#tb_lms_course_job_family) | Kursus dan pengajuan | 0 | 6 |
| [tb_lms_course_job_function](#tb_lms_course_job_function) | Kursus dan pengajuan | 0 | 6 |
| [tb_lms_course_lumpsum](#tb_lms_course_lumpsum) | Kursus dan pengajuan | 29 | 14 |
| [tb_lms_course_recom_competency](#tb_lms_course_recom_competency) | Kursus dan pengajuan | 5 | 2 |
| [tb_lms_course_recom_employee](#tb_lms_course_recom_employee) | Kursus dan pengajuan | 0 | 2 |
| [tb_lms_course_recom_group](#tb_lms_course_recom_group) | Kursus dan pengajuan | 0 | 2 |
| [tb_lms_course_recom_jobfam](#tb_lms_course_recom_jobfam) | Kursus dan pengajuan | 0 | 2 |
| [tb_lms_course_recom_jobfunc](#tb_lms_course_recom_jobfunc) | Kursus dan pengajuan | 0 | 2 |
| [tb_lms_course_recom_position](#tb_lms_course_recom_position) | Kursus dan pengajuan | 3 | 2 |
| [tb_lms_course_recommendation](#tb_lms_course_recommendation) | Kursus dan pengajuan | 26 | 9 |
| [tb_lms_course_request](#tb_lms_course_request) | Kursus dan pengajuan | 1055 | 17 |
| [tb_lms_course_request_class](#tb_lms_course_request_class) | Kursus dan pengajuan | 112 | 9 |
| [tb_lms_course_request_competency](#tb_lms_course_request_competency) | Kursus dan pengajuan | 148 | 7 |
| [tb_lms_course_request_job_family](#tb_lms_course_request_job_family) | Kursus dan pengajuan | 191 | 7 |
| [tb_lms_course_request_job_function](#tb_lms_course_request_job_function) | Kursus dan pengajuan | 360 | 7 |
| [tb_lms_course_request_target_participant](#tb_lms_course_request_target_participant) | Kursus dan pengajuan | 885 | 8 |
| [tb_lms_course_seen_history](#tb_lms_course_seen_history) | Kursus dan pengajuan | 378 | 6 |
| [tb_lms_course_share](#tb_lms_course_share) | Kursus dan pengajuan | 0 | 7 |
| [tb_lms_contact_person_external](#tb_lms_contact_person_external) | Lain-lain | 4 | 8 |
| [tb_lms_corpu_banner](#tb_lms_corpu_banner) | Lain-lain | 2 | 6 |
| [tb_lms_mandatory](#tb_lms_mandatory) | Lain-lain | 18 | 8 |
| [tb_lms_trainer](#tb_lms_trainer) | Lain-lain | 34 | 10 |
| [tb_lms_chapter](#tb_lms_chapter) | Materi dan tes | 732 | 22 |
| [tb_lms_chapter_forum](#tb_lms_chapter_forum) | Materi dan tes | 3 | 10 |
| [tb_lms_chapter_log](#tb_lms_chapter_log) | Materi dan tes | 543 | 6 |
| [tb_lms_chapter_progress](#tb_lms_chapter_progress) | Materi dan tes | 695 | 11 |
| [tb_lms_present](#tb_lms_present) | Materi dan tes | 404 | 11 |
| [tb_lms_present_trainer](#tb_lms_present_trainer) | Materi dan tes | 8 | 8 |
| [tb_lms_test](#tb_lms_test) | Materi dan tes | 1331 | 12 |
| [tb_lms_test_answer](#tb_lms_test_answer) | Materi dan tes | 384 | 11 |
| [tb_lms_test_employee](#tb_lms_test_employee) | Materi dan tes | 523 | 12 |
| [tb_lms_test_log](#tb_lms_test_log) | Materi dan tes | 403 | 6 |
| [tb_lms_test_question](#tb_lms_test_question) | Materi dan tes | 3333 | 11 |
| [tb_lms_test_question_option](#tb_lms_test_question_option) | Materi dan tes | 4411 | 10 |
| [tb_lms_enrollment](#tb_lms_enrollment) | Peserta | 8001 | 26 |
| [tb_lms_enrollment_external](#tb_lms_enrollment_external) | Peserta | 2 | 25 |
| [tb_lms_evaluation](#tb_lms_evaluation) | Peserta | 4436 | 14 |
| [tb_lms_evaluation_question](#tb_lms_evaluation_question) | Peserta | 122 | 9 |
| [tb_lms_learning_credit](#tb_lms_learning_credit) | Peserta | 91935 | 6 |
| [tb_lms_learning_credit_class_check](#tb_lms_learning_credit_class_check) | Peserta | 689 | 3 |
| [tb_lms_learning_credit_class_punishment](#tb_lms_learning_credit_class_punishment) | Peserta | 15 | 10 |
| [tb_lms_learning_credit_periode](#tb_lms_learning_credit_periode) | Peserta | 0 | 3 |
| [tb_lms_learning_credit_transaction](#tb_lms_learning_credit_transaction) | Peserta | 15 | 9 |
| [tb_lms_rate](#tb_lms_rate) | Peserta | 144 | 9 |
| [tb_lms_skill](#tb_lms_skill) | Peserta | 0 | 6 |
| [tb_lms_lumpsum_master](#tb_lms_lumpsum_master) | Wallet | 147 | 12 |
| [tb_lms_transaction](#tb_lms_transaction) | Wallet | 433 | 11 |
| [tb_lms_wallet](#tb_lms_wallet) | Wallet | 45 | 12 |
| [tb_lms_wallet_admin](#tb_lms_wallet_admin) | Wallet | 78 | 9 |
| [tb_lms_wallet_group_child](#tb_lms_wallet_group_child) | Wallet | 33 | 6 |
| [tb_lms_wallet_request](#tb_lms_wallet_request) | Wallet | 334 | 14 |

## BAST

### tb_lms_bast

Perkiraan baris: 654

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_id` | `int` | tidak | PRI |  |  |
| `main_class_id` | `int` | ya |  |  | (tanpa FK) |
| `status` | `enum('DRAFT','NEED_CREATE','PROCESSING_PEO','REJECTED','FINALIZED')` | ya |  |  |  |
| `current_step` | `int` | tidak |  | 0 |  |
| `current_sub_step` | `int` | tidak |  | 1 |  |
| `last_action_step` | `int` | ya |  |  |  |
| `last_action_sub_step` | `int` | ya |  |  |  |
| `created_by` | `int` | ya |  |  |  |
| `updated_by` | `int` | ya |  |  |  |
| `first_party_logo_file_id` | `int` | ya |  |  | (tanpa FK) |
| `second_party_logo_file_id` | `int` | ya |  |  | (tanpa FK) |
| `first_party_user_id` | `int` | ya |  |  | (tanpa FK) |
| `second_party_user_id` | `int` | ya |  |  | (tanpa FK) |
| `first_party_position` | `text` | ya |  |  |  |
| `second_party_position` | `text` | ya |  |  |  |
| `first_party_address` | `text` | ya |  |  |  |
| `second_party_address` | `text` | ya |  |  |  |
| `bast_day` | `text` | ya |  |  |  |
| `bast_date_of_month` | `int` | ya |  |  |  |
| `bast_month` | `int` | ya |  |  |  |
| `bast_year` | `int` | ya |  |  |  |
| `bast_exact_date` | `datetime` | ya |  |  |  |
| `second_party_group_id` | `int` | ya |  |  | (tanpa FK) |
| `first_party_group_id` | `int` | ya |  |  | (tanpa FK) |
| `created_at` | `timestamp` | ya |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `total_price` | `int` | ya |  |  |  |
| `total_stakeholder_step_0` | `int` | tidak |  | 1 |  |
| `total_stakeholder_step_1` | `int` | ya |  |  |  |
| `total_stakeholder_step_2` | `int` | ya |  |  |  |
| `total_stakeholder_step_3` | `int` | ya |  |  |  |
| `invoice_file_id` | `int` | ya |  |  | (tanpa FK) |
| `tax_file_id` | `int` | ya |  |  | (tanpa FK) |
| `tax_code` | `text` | ya |  |  |  |
| `documentation_file_id` | `int` | ya |  |  | (tanpa FK) |
| `other_doc_file_id` | `int` | ya |  |  | (tanpa FK) |
| `bast_doc_file_id` | `int` | ya |  |  | (tanpa FK) |
| `notification_last_sent_at` | `timestamp` | ya |  |  |  |
| `bast_create_date` | `datetime` | ya |  |  |  |
| `bast_finish_date` | `datetime` | ya |  |  |  |
| `invoice_number` | `text` | ya |  |  |  |
| `doc_number` | `text` | ya |  |  |  |
| `doc_string` | `text` | ya |  |  |  |
| `class_attachment_file_id` | `int` | ya |  |  | (tanpa FK) |
| `peo_kode` | `text` | ya |  |  |  |
| `peo_doc_file_url` | `text` | ya |  |  |  |
| `peo_create_body` | `longtext` | ya |  |  |  |
| `peo_approval_log` | `longtext` | ya |  |  |  |
| `doc_index` | `text` | ya |  |  |  |
| `classification` | `text` | ya |  |  |  |
| `faktur_number` | `text` | ya |  |  |  |

### tb_lms_bast_agreement

Perkiraan baris: 879

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_agreement_id` | `int` | tidak | PRI |  |  |
| `type` | `enum('CLASS_LIST','CONTENT')` | ya |  |  |  |
| `content` | `text` | ya |  |  |  |
| `created_at` | `timestamp` | ya |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `order` | `int` | ya |  |  |  |
| `lms_bast_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_bast_based_on

Perkiraan baris: 862

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_based_on_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya |  |  | (tanpa FK) |
| `content` | `text` | ya |  |  |  |
| `created_at` | `timestamp` | ya |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `order` | `int` | ya |  |  |  |

### tb_lms_bast_class

Perkiraan baris: 995

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_class_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `bast_class_type` | `enum('main','added','merged')` | ya |  |  |  |
| `total_price` | `int` | ya |  |  |  |
| `created_at` | `timestamp` | ya |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `source_lms_class_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_bast_class_documentation

Perkiraan baris: 51

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_class_documentation_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya | MUL |  | tb_lms_bast.lms_bast_id |
| `lms_class_id` | `int` | ya | MUL |  | tb_lms_class.lms_class_id |
| `file_id` | `int` | ya | MUL |  | (tanpa FK) |

### tb_lms_bast_invoice

Perkiraan baris: 13

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `tb_lms_bast_invoice_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya | MUL |  | tb_lms_bast.lms_bast_id |
| `file_id` | `int` | ya | MUL |  | (tanpa FK) |
| `nomor_invoice_sap` | `text` | ya |  |  |  |

### tb_lms_bast_kwitansi

Perkiraan baris: 11

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `tb_lms_bast_kwitansi_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya | MUL |  | tb_lms_bast.lms_bast_id |
| `file_id` | `int` | ya | MUL |  | (tanpa FK) |

### tb_lms_bast_log

Perkiraan baris: 327

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_log_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya |  |  | (tanpa FK) |
| `stakeholder_id` | `int` | ya |  |  | (tanpa FK) |
| `action` | `enum('FORWARD','REVISE','FINALIZE')` | ya |  |  |  |
| `action_text` | `text` | ya |  |  |  |
| `created_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `from_step` | `int` | ya |  |  |  |
| `from_sub_step` | `int` | ya |  |  |  |
| `to_step` | `int` | ya |  |  |  |
| `to_sub_step` | `varchar(100)` | ya |  |  |  |
| `from_role` | `enum('CHECKER','APPROVER','CREATOR')` | ya |  |  |  |
| `to_role` | `enum('CHECKER','APPROVER','CREATOR')` | ya |  |  |  |

### tb_lms_bast_revision

Perkiraan baris: 13

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_revision_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya |  |  | (tanpa FK) |
| `bast_revision_content` | `text` | ya |  |  |  |
| `invoice_revision_content` | `text` | ya |  |  |  |
| `tax_revision_content` | `text` | ya |  |  |  |
| `documentation_revision_content` | `varchar(100)` | ya |  |  |  |
| `other_doc_revision_content` | `text` | ya |  |  |  |
| `created_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `stakeholder_id` | `int` | ya |  |  | (tanpa FK) |
| `kwitansi_revision_content` | `text` | ya |  |  |  |

### tb_lms_bast_revision_log

Perkiraan baris: 12

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_revision_log_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya |  |  | (tanpa FK) |
| `bast_revision_content` | `text` | ya |  |  |  |
| `invoice_revision_content` | `text` | ya |  |  |  |
| `tax_revision_content` | `text` | ya |  |  |  |
| `documentation_revision_content` | `varchar(100)` | ya |  |  |  |
| `other_doc_revision_content` | `text` | ya |  |  |  |
| `created_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `stakeholder_id` | `int` | ya |  |  | (tanpa FK) |
| `kwitansi_revision_content` | `text` | ya |  |  |  |

### tb_lms_bast_stakeholder

Perkiraan baris: 2339

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_bast_stakeholder_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya | MUL |  | (tanpa FK) |
| `user_id` | `int` | ya | MUL |  | (tanpa FK) |
| `at_step` | `int` | ya |  |  |  |
| `at_sub_step` | `int` | ya |  |  |  |
| `role` | `enum('CHECKER','APPROVER','CREATOR')` | ya |  |  |  |
| `created_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updated_at` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deleted_at` | `timestamp` | ya |  |  |  |
| `revision_count` | `int` | ya |  |  |  |
| `has_approved` | `int` | ya |  |  |  |
| `approve_at` | `timestamp` | ya |  |  |  |
| `last_reject_at` | `timestamp` | ya |  |  |  |

### tb_lms_bast_tax

Perkiraan baris: 10

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `tb_lms_bast_tax_id` | `int` | tidak | PRI |  |  |
| `lms_bast_id` | `int` | ya | MUL |  | tb_lms_bast.lms_bast_id |
| `file_id` | `int` | ya | MUL |  | (tanpa FK) |
| `tax_code` | `text` | ya |  |  |  |

## Kelas

### tb_lms_class

Perkiraan baris: 1234

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_wallet_id` | `int` | ya |  |  | (tanpa FK) |
| `vendor_id` | `int` | ya |  |  | (tanpa FK) |
| `subcon_id` | `int` | ya |  |  | (tanpa FK) |
| `lumpsum_file_id` | `int` | ya |  |  | (tanpa FK) |
| `batch` | `int` | tidak |  | 1 |  |
| `tier` | `int` | tidak |  | 1 |  |
| `name` | `text` | ya |  |  |  |
| `description` | `text` | ya |  |  |  |
| `information` | `text` | ya |  |  |  |
| `objective` | `text` | ya |  |  |  |
| `category` | `enum('seminar','pelatihan','workshop','penjenjangan','sertifikasi')` | tidak |  | pelatihan |  |
| `type` | `enum('internal','external')` | tidak |  | internal |  |
| `method` | `enum('osl','olv','off','hyb')` | tidak |  | osl |  |
| `additional` | `text` | ya |  |  |  |
| `status` | `enum('draft','ready publish','published','ongoing','closed')` | tidak |  | draft |  |
| `start_date` | `timestamp` | ya |  |  |  |
| `end_date` | `timestamp` | ya |  |  |  |
| `subcon_price` | `float` | tidak |  | 0 |  |
| `is_lumpsum_subcon` | `tinyint` | tidak |  | 0 |  |
| `vendor_price` | `float` | tidak |  | 0 |  |
| `is_lumpsum_vendor` | `tinyint` | tidak |  | 0 |  |
| `catalog_price` | `float` | tidak |  | 0 |  |
| `is_public` | `tinyint` | tidak |  | 1 |  |
| `difficulty` | `enum('basic','intermediate','advanced')` | tidak |  | basic |  |
| `is_admin_approval` | `tinyint` | tidak |  | 0 |  |
| `administration_note` | `text` | ya |  |  |  |
| `min_participant` | `int` | tidak |  | 1 |  |
| `max_participant` | `int` | tidak |  | 100 |  |
| `cp_external_id` | `int` | ya |  |  | (tanpa FK) |
| `cp_employee_id` | `int` | ya |  |  | (tanpa FK) |
| `cp_name` | `varchar(100)` | ya |  |  |  |
| `cp_email` | `varchar(100)` | ya |  |  |  |
| `cp_phone` | `varchar(100)` | ya |  |  |  |
| `is_bast_needed` | `tinyint` | tidak |  | 0 |  |
| `evaluation_level` | `int` | ya |  |  |  |
| `is_pre_test` | `tinyint` | tidak |  | 0 |  |
| `is_post_test` | `tinyint` | tidak |  | 0 |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `is_bast_set` | `int` | tidak |  | 0 |  |
| `old_course_id` | `int` | ya |  |  | (tanpa FK) |
| `old_course_class_id` | `int` | ya |  |  | (tanpa FK) |
| `edit_lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_request_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_course_request_class_id` | `int` | ya |  |  | (tanpa FK) |
| `is_pelindo_choose` | `tinyint` | tidak |  | 0 |  |
| `is_fundamental` | `tinyint` | tidak |  |  |  |
| `publishedAt` | `timestamp` | ya |  |  |  |
| `administration_start_date` | `timestamp` | ya |  |  |  |
| `administration_end_date` | `timestamp` | ya |  |  |  |
| `bast_start_date` | `timestamp` | ya |  |  |  |
| `bast_end_date` | `timestamp` | ya |  |  |  |
| `wallet_type` | `varchar(100)` | ya |  |  |  |
| `is_draft_class` | `tinyint(1)` | ya |  |  |  |
| `tahapan` | `int` | ya |  |  |  |
| `periode` | `int` | ya |  |  |  |

### tb_lms_class_certificate

Perkiraan baris: 1187

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_certificate_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `certificate_id` | `int` | ya |  |  | (tanpa FK) |
| `type` | `enum('attendance','completion','certification')` | tidak |  | attendance |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_class_competency

Perkiraan baris: 1726

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_competency_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `competency_id` | `varchar(50)` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_class_doc

Perkiraan baris: 954

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_doc_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `file_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_class_external_employee

Perkiraan baris: 3

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_external_employee_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya | MUL |  | tb_lms_class.lms_class_id |
| `employee_id` | `int` | ya | MUL |  | tb_employee_29172026.employee_id |
| `grade_pretest` | `int` | ya |  |  |  |
| `grade_posttest` | `int` | ya |  |  |  |
| `learning_hour` | `int` | ya |  | 0 |  |
| `certificate_file_id` | `int` | ya | MUL |  | tb_file.file_id |
| `createdAt` | `datetime` | tidak |  |  |  |
| `updatedAt` | `datetime` | tidak |  |  |  |
| `deletedAt` | `datetime` | ya |  |  |  |
| `monthly_learning_hours` | `json` | ya |  |  |  |

### tb_lms_class_forum

Perkiraan baris: 6

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_forum_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `content` | `text` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_class_image

Perkiraan baris: 537

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_image_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `file_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_class_job_family

Perkiraan baris: 1512

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_job_family_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `jobfam_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_class_job_function

Perkiraan baris: 1539

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_job_function_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `job_function_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_class_lumpsum

Perkiraan baris: 2067

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_lumpsum_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `item` | `varchar(100)` | ya |  |  |  |
| `category` | `varchar(100)` | ya |  |  |  |
| `unit` | `varchar(100)` | ya |  |  |  |
| `total_batch` | `int` | tidak |  | 0 |  |
| `total_unit` | `int` | tidak |  | 1 |  |
| `lumpsum_unit` | `varchar(100)` | tidak |  | class |  |
| `total_lumpsum_unit` | `int` | tidak |  | 1 |  |
| `tax` | `int` | tidak |  | 0 |  |
| `unit_price` | `float` | tidak |  | 0 |  |
| `management_fee` | `int` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_class_lumpsum_v2

Perkiraan baris: 281

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_lumpsum_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `category` | `varchar(100)` | tidak |  |  |  |
| `sub_category` | `varchar(100)` | ya |  |  |  |
| `item` | `varchar(100)` | ya |  |  |  |
| `first_quantity` | `int` | ya |  |  |  |
| `first_unit` | `varchar(100)` | ya |  |  |  |
| `second_quantity` | `int` | ya |  |  |  |
| `second_unit` | `varchar(100)` | ya |  |  |  |
| `third_quantity` | `int` | ya |  |  |  |
| `third_unit` | `varchar(100)` | ya |  |  |  |
| `tax_fee` | `int` | ya |  |  |  |
| `price` | `float` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_class_pic_approval

Perkiraan baris: 7

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_pic_approval_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | tidak | MUL |  | tb_lms_class.lms_class_id |
| `employee_id` | `int` | ya | MUL |  | tb_employee_29172026.employee_id |
| `status` | `enum('REJECTED','PENDING','ACCEPTED')` | ya |  |  |  |
| `approval_admin_id` | `int` | ya | MUL |  | tb_user_11082026.user_id |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_class_revision_log

Perkiraan baris: 840

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_revision_log_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `file_id` | `int` | ya |  |  | (tanpa FK) |
| `revise_additional` | `text` | ya |  |  |  |
| `revise_image` | `text` | ya |  |  |  |
| `revise_category` | `text` | ya |  |  |  |
| `revise_type` | `text` | ya |  |  |  |
| `revise_competency` | `text` | ya |  |  |  |
| `revise_job_family` | `text` | ya |  |  |  |
| `revise_job_function` | `text` | ya |  |  |  |
| `revise_target_participant` | `text` | ya |  |  |  |
| `revise_description` | `text` | ya |  |  |  |
| `revise_information` | `text` | ya |  |  |  |
| `revise_objective` | `text` | ya |  |  |  |
| `revise_start_date` | `text` | ya |  |  |  |
| `revise_start_time` | `text` | ya |  |  |  |
| `revise_end_date` | `text` | ya |  |  |  |
| `revise_end_time` | `text` | ya |  |  |  |
| `revise_subcon_price` | `text` | ya |  |  |  |
| `revise_vendor_price` | `text` | ya |  |  |  |
| `revise_catalog_price` | `text` | ya |  |  |  |
| `revise_method` | `text` | ya |  |  |  |
| `revise_is_public` | `text` | ya |  |  |  |
| `revise_difficulty` | `text` | ya |  |  |  |
| `revise_is_admin_approval` | `text` | ya |  |  |  |
| `revise_administration_note` | `text` | ya |  |  |  |
| `revise_subcon` | `text` | ya |  |  |  |
| `revise_trainer` | `text` | ya |  |  |  |
| `revise_min_participant` | `text` | ya |  |  |  |
| `revise_max_participant` | `text` | ya |  |  |  |
| `revise_cp` | `text` | ya |  |  |  |
| `revise_is_bast_needed` | `text` | ya |  |  |  |
| `revise_evaluation_level` | `text` | ya |  |  |  |
| `revise_is_pre_test` | `text` | ya |  |  |  |
| `revise_is_post_test` | `text` | ya |  |  |  |
| `revise_doc` | `text` | ya |  |  |  |
| `revise_certificate` | `text` | ya |  |  |  |
| `revise_payment_method` | `text` | ya |  |  |  |
| `vendor_note` | `text` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_class_superior_approval

Perkiraan baris: 339

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_superior_approval_id` | `int` | tidak | PRI |  |  |
| `requestor` | `int` | tidak |  |  |  |
| `lms_class_id` | `int` | tidak | MUL |  | tb_lms_class.lms_class_id |
| `status` | `enum('ACCEPTED','PENDING','REJECTED')` | tidak |  | PENDING |  |
| `approver` | `int` | ya | MUL |  | tb_employee_29172026.employee_id |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_class_target_participant

Perkiraan baris: 11550

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_target_participant_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `type` | `varchar(100)` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_class_trainer

Perkiraan baris: 656

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_trainer_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `trainer_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

## Kursus dan pengajuan

### tb_lms_class_request

Perkiraan baris: 8

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_request_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | tidak |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `class_name` | `varchar(255)` | ya |  |  |  |
| `subcon_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | tidak |  |  | (tanpa FK) |
| `requester_group_master_id` | `int` | ya |  |  | (tanpa FK) |
| `is_admin` | `tinyint` | tidak |  | 0 |  |
| `reason` | `text` | tidak |  |  |  |
| `status` | `enum('waiting','draft','accepted')` | tidak |  |  |  |
| `expectedAt` | `datetime` | tidak |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_class_request_participant

Perkiraan baris: 11

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_request_participant_id` | `int` | tidak | PRI |  |  |
| `lms_class_request_id` | `int` | tidak |  |  | (tanpa FK) |
| `employee_id` | `int` | tidak |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course

Perkiraan baris: 749

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_id` | `int` | tidak | PRI |  |  |
| `lms_course_request_id` | `int` | ya |  |  | (tanpa FK) |
| `lumpsum_file_id` | `int` | ya |  |  | (tanpa FK) |
| `group_master_id` | `int` | ya |  |  | (tanpa FK) |
| `manager_employee_id` | `int` | ya |  |  | (tanpa FK) |
| `submission_revise` | `text` | ya |  |  |  |
| `course_revise` | `text` | ya |  |  |  |
| `title` | `text` | ya |  |  |  |
| `objective` | `text` | ya |  |  |  |
| `fundamental` | `text` | ya |  |  |  |
| `is_skill` | `tinyint` | tidak |  | 0 |  |
| `is_knowledge` | `tinyint` | tidak |  | 0 |  |
| `is_behavior` | `tinyint` | tidak |  | 0 |  |
| `description` | `text` | ya |  |  |  |
| `outline` | `text` | ya |  |  |  |
| `status` | `varchar(19)` | tidak |  | draft |  |
| `procurement_note` | `text` | ya |  |  |  |
| `is_external_course` | `tinyint` | tidak |  | 0 |  |
| `is_bast_unified` | `tinyint` | tidak |  | 0 |  |
| `is_pelindo_choose` | `tinyint` | tidak |  | 0 |  |
| `is_mandatory` | `tinyint` | tidak |  | 0 |  |
| `is_fundamental` | `tinyint` | tidak |  | 0 |  |
| `subcon_price` | `float` | tidak |  | 0 |  |
| `is_lumpsum_subcon` | `tinyint` | tidak |  | 0 |  |
| `vendor_price` | `float` | tidak |  | 0 |  |
| `is_lumpsum_vendor` | `tinyint` | tidak |  | 0 |  |
| `catalog_price` | `float` | tidak |  | 0 |  |
| `acceptedBy` | `int` | ya |  |  |  |
| `acceptedAt` | `timestamp` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `publishedAt` | `timestamp` | ya |  |  |  |
| `is_migration` | `tinyint(1)` | ya |  |  |  |
| `corpu_group_master_id` | `int` | ya |  |  | (tanpa FK) |
| `is_shregap_to_corpu` | `int` | ya |  |  |  |
| `corpu_manager_employee_id` | `int` | ya |  |  | (tanpa FK) |
| `edit_lms_course_id` | `int` | ya | MUL |  | tb_lms_course.lms_course_id |
| `is_open_api` | `tinyint` | ya |  |  |  |
| `revise_iteration` | `int` | tidak |  | 0 |  |
| `recom_start_date` | `datetime` | ya |  |  |  |
| `recom_end_date` | `datetime` | ya |  |  |  |
| `old_course_id` | `int` | ya | UNI |  | (tanpa FK) |
| `edit_draft_payload` | `json` | ya |  |  |  |

### tb_lms_course_competency

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_competency_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `competency_id` | `varchar(50)` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_forum

Perkiraan baris: 7

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_forum_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `content` | `text` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_image

Perkiraan baris: 1004

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_image_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `file_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_course_job_family

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_job_family_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `jobfam_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_job_function

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_job_function_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `job_function_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_lumpsum

Perkiraan baris: 29

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_lumpsum_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `item` | `varchar(100)` | ya |  |  |  |
| `category` | `varchar(30)` | ya |  |  |  |
| `unit` | `varchar(100)` | ya |  |  |  |
| `total_unit` | `int` | tidak |  | 1 |  |
| `lumpsum_unit` | `varchar(100)` | tidak |  | class |  |
| `total_lumpsum_unit` | `int` | tidak |  | 1 |  |
| `unit_price` | `float` | tidak |  | 0 |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_recom_competency

Perkiraan baris: 5

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_recommendation_id` | `int` | tidak | PRI |  | tb_lms_course_recommendation.lms_course_recommendation_id |
| `competency_id` | `varchar(100)` | tidak | PRI |  | tb_competency.competency_id |

### tb_lms_course_recom_employee

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_recommendation_id` | `int` | tidak | PRI |  | tb_lms_course_recommendation.lms_course_recommendation_id |
| `employee_id` | `int` | tidak | PRI |  | tb_employee_29172026.employee_id |

### tb_lms_course_recom_group

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_recommendation_id` | `int` | tidak | PRI |  | tb_lms_course_recommendation.lms_course_recommendation_id |
| `group_master_id` | `int` | tidak | PRI |  | tb_group_master_12082025.group_master_id |

### tb_lms_course_recom_jobfam

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_recommendation_id` | `int` | tidak | PRI |  | tb_lms_course_recommendation.lms_course_recommendation_id |
| `jobfam_id` | `int` | tidak | PRI |  | tb_jobfam.jobfam_id |

### tb_lms_course_recom_jobfunc

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_recommendation_id` | `int` | tidak | PRI |  | tb_lms_course_recommendation.lms_course_recommendation_id |
| `job_function_id` | `int` | tidak | PRI |  | tb_job_function.job_function_id |

### tb_lms_course_recom_position

Perkiraan baris: 3

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_recommendation_id` | `int` | tidak | PRI |  | tb_lms_course_recommendation.lms_course_recommendation_id |
| `position_master_id` | `int` | tidak | PRI |  | tb_position_master_v2_12082025.position_master_id |

### tb_lms_course_recommendation

Perkiraan baris: 26

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_recommendation_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | tidak | MUL |  | tb_lms_course.lms_course_id |
| `lms_class_id` | `int` | ya | MUL |  | tb_lms_class.lms_class_id |
| `type` | `enum('pelindo','fundamental','competency')` | tidak |  | pelindo |  |
| `start_date` | `timestamp` | ya |  |  |  |
| `end_date` | `timestamp` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_request

Perkiraan baris: 1055

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_request_id` | `int` | tidak | PRI |  |  |
| `title` | `text` | ya |  |  |  |
| `is_idp` | `tinyint` | tidak |  | 0 |  |
| `is_admin` | `tinyint` | tidak |  | 0 |  |
| `description` | `text` | ya |  |  |  |
| `objective` | `text` | ya |  |  |  |
| `status` | `enum('draft','approved')` | tidak |  | draft |  |
| `brochure_file_id` | `int` | ya |  |  | (tanpa FK) |
| `vendor_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `requester_group_master_id` | `int` | ya |  |  | (tanpa FK) |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `legacy_course_req_id` | `int` | ya | UNI |  | (tanpa FK) |

### tb_lms_course_request_class

Perkiraan baris: 112

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_request_class_id` | `int` | tidak | PRI |  |  |
| `lms_course_request_id` | `int` | ya | MUL |  | tb_lms_course_request.lms_course_request_id |
| `lms_class_request_id` | `int` | ya | MUL |  | tb_lms_class_request.lms_class_request_id |
| `name` | `varchar(255)` | tidak |  |  |  |
| `batch` | `int` | tidak |  |  |  |
| `tier` | `int` | tidak |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_course_request_competency

Perkiraan baris: 148

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_request_competency_id` | `int` | tidak | PRI |  |  |
| `lms_course_request_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_course_request_class_id` | `int` | ya |  |  | (tanpa FK) |
| `competency_id` | `varchar(50)` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_request_job_family

Perkiraan baris: 191

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_request_job_family_id` | `int` | tidak | PRI |  |  |
| `lms_course_request_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_course_request_id` | `int` | ya |  |  | (tanpa FK) |
| `jobfam_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_request_job_function

Perkiraan baris: 360

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_request_job_function_id` | `int` | tidak | PRI |  |  |
| `lms_course_request_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_course_request_id` | `int` | ya |  |  | (tanpa FK) |
| `job_function_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_course_request_target_participant

Perkiraan baris: 885

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_request_target_participant_id` | `int` | tidak | PRI |  |  |
| `lms_course_request_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_course_request_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `type` | `enum('individual','group','position')` | tidak |  | individual |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_course_seen_history

Perkiraan baris: 378

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_seen_history_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | tidak | MUL |  | tb_lms_course.lms_course_id |
| `subcon_id` | `int` | ya | MUL |  | tb_subcon.subcon_id |
| `vendor_id` | `int` | ya | MUL |  | tb_vendor.vendor_id |
| `group_master_id` | `int` | ya | MUL |  | tb_group_master_24072025.group_master_id |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_course_share

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_course_share_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

## Lain-lain

### tb_lms_contact_person_external

Perkiraan baris: 4

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_contact_person_external_id` | `int` | tidak | PRI |  |  |
| `user_id` | `int` | ya | MUL |  | tb_user_11082026.user_id |
| `name` | `varchar(100)` | tidak |  |  |  |
| `email` | `varchar(100)` | ya |  |  |  |
| `phone_number` | `varchar(100)` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_corpu_banner

Perkiraan baris: 2

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_corpu_banner_id` | `int` | tidak | PRI |  |  |
| `group_master_id` | `int` | tidak | MUL |  | tb_group_master_24072025.group_master_id |
| `file_id` | `int` | tidak | MUL |  | tb_file.file_id |
| `target_link` | `varchar(255)` | tidak |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_mandatory

Perkiraan baris: 18

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_mandatory_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `competency_id` | `varchar(25)` | ya |  |  | (tanpa FK) |
| `group_master_id` | `int` | ya |  |  | (tanpa FK) |
| `position_master_id` | `int` | ya |  |  | (tanpa FK) |
| `createdAt` | `datetime` | tidak |  |  |  |
| `updatedAt` | `datetime` | tidak |  |  |  |
| `deletedAt` | `datetime` | ya |  |  |  |

### tb_lms_trainer

Perkiraan baris: 34

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_trainer_id` | `int` | tidak | PRI |  |  |
| `subcon_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `user_id` | `int` | ya |  |  | (tanpa FK) |
| `name` | `varchar(100)` | ya |  |  |  |
| `email` | `varchar(100)` | ya |  |  |  |
| `phone` | `varchar(100)` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

## Materi dan tes

### tb_lms_chapter

Perkiraan baris: 732

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_chapter_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `file_id` | `int` | ya |  |  | (tanpa FK) |
| `name` | `text` | ya |  |  |  |
| `description` | `text` | ya |  |  |  |
| `start_date` | `timestamp` | ya |  |  |  |
| `end_date` | `timestamp` | ya |  |  |  |
| `order` | `int` | ya |  |  |  |
| `type` | `enum('video','article','link','quiz')` | tidak |  | video |  |
| `learning_hour` | `float` | tidak |  | 0 |  |
| `is_downloadable` | `tinyint` | tidak |  | 0 |  |
| `article_title` | `text` | ya |  |  |  |
| `article_text` | `text` | ya |  |  |  |
| `external_link` | `text` | ya |  |  |  |
| `vendor_status` | `varchar(11)` | ya |  |  |  |
| `subcon_status` | `varchar(9)` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_course_chapter_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_chapter_forum

Perkiraan baris: 3

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_chapter_forum_id` | `int` | tidak | PRI |  |  |
| `lms_chapter_id` | `int` | ya | MUL |  | tb_lms_chapter.lms_chapter_id |
| `lms_class_id` | `int` | ya | MUL |  | tb_lms_class.lms_class_id |
| `employee_id` | `int` | ya | MUL |  | tb_employee_29172026.employee_id |
| `content` | `text` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_chapter_log

Perkiraan baris: 543

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_chapter_log_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | tidak | MUL |  | tb_lms_class.lms_class_id |
| `message` | `text` | tidak |  |  |  |
| `subcon_id` | `int` | ya | MUL |  | tb_subcon.subcon_id |
| `vendor_id` | `int` | ya | MUL |  | tb_vendor.vendor_id |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_chapter_progress

Perkiraan baris: 695

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_chapter_progress_id` | `int` | tidak | PRI |  |  |
| `old_chapter_employee_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_chapter_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `time_track` | `float` | ya |  |  |  |
| `is_finished` | `tinyint` | tidak |  | 0 |  |
| `is_external` | `tinyint` | tidak |  | 0 |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_present

Perkiraan baris: 404

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_present_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_chapter_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_trainer_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `is_present` | `tinyint` | ya |  | 0 |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_course_absent_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_present_trainer

Perkiraan baris: 8

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_present_trainer_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_chapter_id` | `int` | ya |  |  | (tanpa FK) |
| `trainer_id` | `int` | ya |  |  | (tanpa FK) |
| `is_present` | `tinyint(1)` | tidak |  | 0 |  |
| `createdAt` | `datetime` | tidak |  |  |  |
| `updatedAt` | `datetime` | tidak |  |  |  |
| `deletedAt` | `datetime` | ya |  |  |  |

### tb_lms_test

Perkiraan baris: 1331

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_test_id` | `int` | tidak | PRI |  |  |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_chapter_id` | `int` | ya |  |  | (tanpa FK) |
| `type` | `enum('quiz','pre','post')` | tidak |  | quiz |  |
| `threshold_score` | `int` | tidak |  | 0 |  |
| `retake_opportunity` | `int` | tidak |  | 0 |  |
| `vendor_status` | `varchar(11)` | ya |  |  |  |
| `subcon_status` | `varchar(9)` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_course_test_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_test_answer

Perkiraan baris: 384

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_test_answer_id` | `int` | tidak | PRI |  |  |
| `lms_test_question_id` | `int` | tidak | MUL |  | tb_lms_test_question.lms_test_question_id |
| `employee_id` | `int` | tidak | MUL |  | (tanpa FK) |
| `free_answer` | `text` | ya |  |  |  |
| `option_answer` | `int` | ya |  |  |  |
| `answer_file` | `int` | ya |  |  |  |
| `take_time` | `int` | tidak |  |  |  |
| `score` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_test_employee

Perkiraan baris: 523

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_test_employee_id` | `int` | tidak | PRI |  |  |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_test_id` | `int` | ya |  |  | (tanpa FK) |
| `is_finished` | `tinyint` | tidak |  | 0 |  |
| `take_time` | `int` | tidak |  | 0 |  |
| `score` | `float` | tidak |  | 0 |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_course_test_employee_id` | `int` | ya |  |  | (tanpa FK) |
| `is_under_review` | `tinyint` | ya |  | 0 |  |
| `is_passed` | `tinyint` | ya |  | 0 |  |

### tb_lms_test_log

Perkiraan baris: 403

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_test_log_id` | `int` | tidak | PRI |  |  |
| `lms_test_id` | `int` | tidak | MUL |  | tb_lms_test.lms_test_id |
| `message` | `text` | tidak |  |  |  |
| `subcon_id` | `int` | ya | MUL |  | tb_subcon.subcon_id |
| `vendor_id` | `int` | ya | MUL |  | tb_vendor.vendor_id |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |

### tb_lms_test_question

Perkiraan baris: 3333

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_test_question_id` | `int` | tidak | PRI |  |  |
| `lms_test_id` | `int` | ya |  |  | (tanpa FK) |
| `question_file_id` | `int` | ya |  |  | (tanpa FK) |
| `question` | `text` | ya |  |  |  |
| `question_link` | `text` | ya |  |  |  |
| `type` | `enum('multiple','essay','upload')` | tidak |  | multiple |  |
| `score` | `int` | tidak |  | 0 |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_course_test_question_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_test_question_option

Perkiraan baris: 4411

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_test_question_option_id` | `int` | tidak | PRI |  |  |
| `lms_test_question_id` | `int` | ya |  |  | (tanpa FK) |
| `option_file_id` | `int` | ya |  |  | (tanpa FK) |
| `option_link` | `text` | ya |  |  |  |
| `option` | `text` | ya |  |  |  |
| `is_correct` | `tinyint` | tidak |  | 0 |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_course_test_question_option_id` | `int` | ya |  |  | (tanpa FK) |

## Peserta

### tb_lms_enrollment

Perkiraan baris: 8001

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_enrollment_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya | MUL |  | (tanpa FK) |
| `lms_wallet_id` | `int` | ya |  |  | (tanpa FK) |
| `wallet_type` | `varchar(100)` | ya |  |  |  |
| `cost_center_code` | `varchar(100)` | ya |  |  |  |
| `progress` | `int` | ya |  | 0 |  |
| `status` | `varchar(9)` | ya |  |  |  |
| `old_course_employee_id` | `int` | ya |  |  | (tanpa FK) |
| `learning_hour` | `float` | ya |  |  |  |
| `completedAt` | `timestamp` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya | MUL |  |  |
| `certificate_generatedAt` | `timestamp` | ya |  |  |  |
| `certificate_downloadedAt` | `timestamp` | ya |  |  |  |
| `source_type` | `enum('PORTAVERSE','EXTERNAL_PORTAVERSE','SAP','THANOS_PDS','ISMA','SIMPANDA')` | tidak | MUL | PORTAVERSE |  |
| `course_certificate_id` | `int` | ya | MUL |  | tb_course_certificate.course_certificate_id |
| `external_reference_id` | `varchar(100)` | ya |  |  | (tanpa FK) |
| `certificate_url` | `varchar(500)` | ya |  |  |  |
| `certificate_title` | `varchar(255)` | ya |  |  |  |
| `certificate_number` | `varchar(100)` | ya | MUL |  |  |
| `expired_at` | `date` | ya | MUL |  |  |
| `owner_company_id` | `int` | ya | MUL |  | tb_company_in.company_in_id |
| `deletedBy` | `bigint` | ya |  |  |  |

### tb_lms_enrollment_external

Perkiraan baris: 2

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_enrollment_external_id` | `int` | tidak | PRI |  |  |
| `lms_enrollment_id` | `int` | tidak | MUL |  | tb_lms_enrollment.lms_enrollment_id |
| `course_name` | `varchar(255)` | tidak |  |  |  |
| `class_name` | `varchar(255)` | ya |  |  |  |
| `course_start_date` | `date` | tidak |  |  |  |
| `course_end_date` | `date` | ya |  |  |  |
| `course_location` | `varchar(255)` | tidak |  |  |  |
| `course_link` | `varchar(500)` | ya |  |  |  |
| `certificate_name` | `varchar(255)` | tidak |  |  |  |
| `certificate_type` | `enum('attendance','completion','certification')` | tidak |  |  |  |
| `institution` | `varchar(255)` | tidak |  |  |  |
| `certificate_number` | `varchar(100)` | tidak | MUL |  |  |
| `certificate_number_value` | `varchar(100)` | ya |  |  |  |
| `certificate_name_value` | `varchar(255)` | ya |  |  |  |
| `issued_date` | `date` | tidak |  |  |  |
| `is_lifetime` | `tinyint(1)` | tidak |  | 0 |  |
| `expired_at` | `date` | ya |  |  |  |
| `certificate_file_id` | `int` | tidak | MUL |  | tb_file.file_id |
| `description` | `varchar(200)` | ya |  |  |  |
| `createdBy` | `int` | ya | MUL |  | tb_employee.employee_id |
| `updatedBy` | `int` | ya |  |  |  |
| `createdAt` | `datetime` | tidak |  |  |  |
| `updatedAt` | `datetime` | tidak |  |  |  |
| `deletedAt` | `datetime` | ya |  |  |  |
| `deletedBy` | `bigint` | ya |  |  |  |

### tb_lms_evaluation

Perkiraan baris: 4436

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_evaluation_id` | `int` | tidak | PRI |  |  |
| `lms_evaluation_question_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_trainer_id` | `int` | ya |  |  | (tanpa FK) |
| `scale` | `int` | ya |  |  |  |
| `value` | `text` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_evaluation_lv1_id` | `int` | ya |  |  | (tanpa FK) |
| `tahap` | `int` | ya |  |  |  |
| `employee_bottom_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_evaluation_question

Perkiraan baris: 122

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_evaluation_question_id` | `int` | tidak | PRI |  |  |
| `question` | `varchar(255)` | ya |  |  |  |
| `category` | `varchar(10)` | ya |  |  |  |
| `tier` | `varchar(100)` | ya |  |  |  |
| `grouping_question` | `varchar(20)` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_evaluation_lv1_question_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_learning_credit

Perkiraan baris: 91935

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_learning_credit_id` | `int` | tidak | PRI |  |  |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `periode` | `int` | ya |  |  |  |
| `year` | `year` | ya |  |  |  |
| `credit` | `int` | ya |  |  |  |
| `is_under_half` | `tinyint` | ya |  |  |  |

### tb_lms_learning_credit_class_check

Perkiraan baris: 689

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_id` | `int` | tidak |  |  | (tanpa FK) |
| `check_time` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `lms_learning_credit_class_check_id` | `int` | tidak | PRI |  |  |

### tb_lms_learning_credit_class_punishment

Perkiraan baris: 15

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_class_id` | `int` | tidak |  |  | (tanpa FK) |
| `employee_id` | `int` | tidak |  |  | (tanpa FK) |
| `total` | `int` | tidak |  |  |  |
| `periode` | `int` | tidak |  |  |  |
| `year` | `int` | tidak |  |  |  |
| `punishment_type` | `enum('INCOMPLETE_COURSE_FUNDAMENTAL','INCOMPLETE_COURSE_GENERAL')` | tidak |  |  |  |
| `is_lifted` | `tinyint` | tidak |  | 0 |  |
| `punishment_time` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `lifted_time` | `datetime` | ya |  |  |  |
| `lms_learning_credit_class_punishment_id` | `int` | tidak | PRI |  |  |

### tb_lms_learning_credit_periode

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_learning_credit_periode_id` | `int` | tidak | PRI |  |  |
| `periode` | `int` | ya |  |  |  |
| `year` | `year` | ya |  |  |  |

### tb_lms_learning_credit_transaction

Perkiraan baris: 15

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_learning_credit_transaction_id` | `int` | tidak | PRI |  |  |
| `employee_id` | `int` | tidak |  |  | (tanpa FK) |
| `periode` | `int` | tidak |  |  |  |
| `year` | `int` | tidak |  |  |  |
| `total` | `int` | tidak |  |  |  |
| `action` | `varchar(100)` | tidak |  |  |  |
| `type` | `enum('reduce','add')` | tidak |  |  |  |
| `transaction_time` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_rate

Perkiraan baris: 144

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_rate_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `point` | `int` | ya |  |  |  |
| `testimonial` | `text` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_skill

Perkiraan baris: 0

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_skill_id` | `int` | tidak | PRI |  |  |
| `skill_group_id` | `int` | tidak |  |  | (tanpa FK) |
| `title` | `varchar(50)` | tidak |  |  |  |
| `deletedAt` | `datetime` | ya |  |  |  |
| `createdAt` | `datetime` | tidak |  |  |  |
| `updatedAt` | `datetime` | tidak |  |  |  |

## Wallet

### tb_lms_lumpsum_master

Perkiraan baris: 147

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_lumpsum_master_id` | `int` | tidak | PRI |  |  |
| `item` | `varchar(100)` | ya |  |  |  |
| `category` | `varchar(100)` | ya |  |  |  |
| `first_unit` | `varchar(100)` | ya |  |  |  |
| `second_unit` | `varchar(100)` | ya |  |  |  |
| `unit_price` | `float` | tidak |  | 0 |  |
| `management_fee` | `float` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_transaction

Perkiraan baris: 433

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_transaction_id` | `int` | tidak | PRI |  |  |
| `lms_course_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_class_id` | `int` | ya |  |  | (tanpa FK) |
| `lms_wallet_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `debit` | `float` | ya |  |  |  |
| `action` | `enum('reduction','addition')` | tidak |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `old_course_transaction_id` | `int` | ya |  |  | (tanpa FK) |

### tb_lms_wallet

Perkiraan baris: 45

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_wallet_id` | `int` | tidak | PRI |  |  |
| `group_master_id` | `int` | ya |  |  | (tanpa FK) |
| `cost_center_code` | `varchar(100)` | ya |  |  |  |
| `name` | `varchar(100)` | tidak |  |  |  |
| `type` | `varchar(2)` | tidak |  | GW |  |
| `balance` | `text` | ya |  |  |  |
| `is_freeze` | `tinyint` | ya |  | 0 |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `updatedBy` | `int` | ya |  |  |  |

### tb_lms_wallet_admin

Perkiraan baris: 78

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_wallet_admin_id` | `int` | tidak | PRI |  |  |
| `lms_wallet_id` | `int` | ya |  |  | (tanpa FK) |
| `employee_id` | `int` | ya |  |  | (tanpa FK) |
| `type` | `enum('COMMON','DH','GH')` | ya |  |  |  |
| `createdBy` | `int` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedBy` | `int` | ya |  |  |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_wallet_group_child

Perkiraan baris: 33

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_wallet_group_child_id` | `int` | tidak | PRI |  |  |
| `lms_wallet_id` | `int` | tidak | MUL |  | tb_lms_wallet.lms_wallet_id |
| `group_master_id` | `int` | tidak | MUL |  | tb_group_master.group_master_id |
| `createdAt` | `timestamp` | ya |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | ya |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |

### tb_lms_wallet_request

Perkiraan baris: 334

| Kolom | Tipe | Null | Kunci | Default | Relasi |
|---|---|---|---|---|---|
| `lms_wallet_request_id` | `int` | tidak | PRI |  |  |
| `requestor` | `int` | tidak |  |  |  |
| `lms_wallet_id` | `int` | tidak |  |  | (tanpa FK) |
| `lms_class_id` | `int` | tidak | MUL |  | tb_lms_class.lms_class_id |
| `status` | `enum('ACCEPTED','PENDING','REJECTED')` | tidak |  | PENDING |  |
| `approver` | `int` | ya | MUL |  | tb_employee_29172026.employee_id |
| `status_dh` | `enum('ACCEPTED','PENDING','REJECTED')` | ya |  |  |  |
| `approver_dh` | `int` | ya | MUL |  | tb_employee_29172026.employee_id |
| `status_gh` | `enum('ACCEPTED','PENDING','REJECTED')` | ya |  |  |  |
| `approver_gh` | `int` | ya |  |  |  |
| `is_event_idp` | `tinyint` | ya |  |  |  |
| `createdAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `updatedAt` | `timestamp` | tidak |  | CURRENT_TIMESTAMP |  |
| `deletedAt` | `timestamp` | ya |  |  |  |
