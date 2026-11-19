---
type: dokumentasi-teknis
tanggal: 2026-11-19
status: DIGANTIKAN 2026-11-19 oleh [[05-rekomendasi-struktur-tabel]] (tabel baru tb_lms_v3_)
---

# [Arsip] 05. Rekomendasi struktur tabel: opsi A (tabel lama + tambahan)

> Tidak berlaku lagi. Pemilik proyek memilih tabel baru `tb_lms_v3_` untuk
> modul redesign ([[2026-11-19-struktur-tabel-v3]]). Disimpan sebagai riwayat.

Bagian dari [[README|dokumentasi teknis]]. Dasar: skema staging
([[lampiran-a-skema-tb-lms]]), kode BE, dan prototype.

## 1. Jawaban singkat

**Pakai tabel `tb_lms_*` yang ada (opsi A), dengan 9 tabel baru, 35 kolom
baru di 7 tabel lama, dan normalisasi nilai status.** Tidak perlu membangun skema LMS baru dari
nol.

## 2. Opsi yang dipertimbangkan

| Kriteria | A. Tabel lama + tambahan **(direkomendasikan)** | B. Skema baru (`tb_lms2_*`) | C. Skema baru + view kompatibel |
|---|---|---|---|
| Data produksi (±8.000 pendaftaran, ±1.500 kelas, 650 BAST, 92 rb learning credit) | Tetap di tempat | Harus dimigrasi semua | Dimigrasi, lalu dibuat view untuk service lama |
| Service yang sudah membaca `tb_lms_*` (LH, leaderboard, BAST, wallet, export, SPPD, PEO, learning credit, gamifikasi) | Tetap jalan | Semua harus ditulis ulang | Sebagian; view hanya baca, penulisan tetap ditulis ulang |
| Laporan dan dashboard yang ada | Tetap | Ditulis ulang | Sebagian |
| Kebersihan skema | Sedang: warisan tetap ada | Tinggi | Tinggi, tapi ada lapisan tambahan |
| Risiko migrasi | Rendah | Tinggi | Tinggi |
| Waktu pengerjaan | Paling cepat | Paling lama | Lama |
| Bisa dikerjakan bertahap per modul | Ya | Sulit | Sedang |

**Alasan memilih A:**
1. Hampir semua konsep redesign **sudah punya tabel**: kursus, kelas/batch,
   chapter, tes, soal, pendaftaran, progres, rumpun/fungsi/kompetensi kelas,
   target peserta, trainer (`tb_lms_trainer`, diperluas), template sertifikat,
   tanda tangan, wallet dan approver.
2. Yang benar-benar baru hanya **cara kerja**: pengajuan dengan catatan per
   bagian, satu status materi per kelas, sertifikat lebih dari satu per
   pendaftaran, dan minat. Semua bisa ditambahkan tanpa mengubah tabel lama
   secara merusak.
3. Banyak service di luar layar LMS ikut membaca tabel ini (rumus LH resmi,
   BAST/PEO, learning credit, gamifikasi). Skema baru berarti semua ikut diubah.
4. Perubahan bisa dikirim per modul (pengajuan dulu, lalu materi, lalu peserta)
   tanpa jeda migrasi besar.

**Yang harus dibayar dengan opsi A:** status yang tidak konsisten dan relasi
tanpa foreign key tetap ada sampai dibersihkan. Karena itu bagian 6 (normalisasi)
dan 7 (indeks dan FK) wajib dikerjakan, bukan opsional.

## 3. Keputusan per tabel

Legenda: **Tetap** = dipakai apa adanya; **Ubah** = tambah kolom / normalisasi;
**Baru**; **Tidak dipakai** = tidak ditulis lagi oleh fitur baru (data lama
dibiarkan, tidak dihapus).

### Kursus dan pengajuan

| Tabel | Keputusan | Catatan |
|---|---|---|
| `tb_lms_course` | **Ubah** | Tambah `owner_company_id`, `is_archived`. Tingkat kursus tidak perlu kolom: diturunkan dari `tb_lms_class.difficulty` (basic/intermediate/advanced); `status` hanya untuk siklus kursus (`DRAFT`, `PUBLISHED`, `ARCHIVED`). Kolom `submission_revise`, `course_revise`, `revise_iteration`, `edit_draft_payload`, `edit_lms_course_id` tidak dipakai fitur baru (digantikan `tb_lms_submission`) |
| `tb_lms_course_image` | Tetap | Sampul kursus |
| `tb_lms_course_request` | **Ubah** | Dipakai ulang untuk permintaan Admin → Vendor (Fase 3). Lihat [[#Permintaan kursus]] |
| `tb_lms_course_request_class`, `_competency`, `_job_family`, `_job_function`, `_target_participant` | Tetap (sementara) | Dipakai flow lama; data pengajuan baru disimpan di `tb_lms_submission.payload` sampai terbit |
| `tb_lms_class_revision_log` | **Tidak dipakai** | 40 kolom `revise_*` diganti `tb_lms_submission_note` (catatan per bagian) |
| `tb_lms_class_request`, `_participant` | Tetap | Permintaan kelas oleh pegawai/admin (8 baris); ⚠️ apakah tetap dipakai di redesign belum diputuskan |
| `tb_lms_course_seen_history` | Tetap | |
| `tb_lms_course_competency`, `tb_lms_course_job_family`, `tb_lms_course_job_function` | **Tidak dipakai** | 0 baris. Klasifikasi ada di level kelas; level kursus dihitung (view `vw_lms_course_taxonomy`) |
| **`tb_lms_submission`** | **Baru** | Pengajuan kursus/kelas: status, payload draft, pembuat |
| **`tb_lms_submission_note`** | **Baru** | Catatan revisi per bagian |
| **`tb_lms_submission_log`** | **Baru** | Riwayat status (siapa, kapan, dari → ke) |

### Kelas dan materi

| Tabel | Keputusan | Catatan |
|---|---|---|
| `tb_lms_class` | **Ubah** | Tambah `content_status`, `content_submitted_at`, `content_confirmed_at`, `material_mode`, `is_archived`, `wallet_payment_status`, `wallet_hold_amount`. `tier` tidak dipakai (batch = kelas); isi 1 |
| `tb_lms_class_job_family`, `_job_function`, `_competency` | Tetap | **Sumber utama** rumpun, fungsi, kompetensi |
| `tb_lms_class_target_participant` | Tetap | Per pegawai (11 rb baris). ⚠️ Aturan target (organisasi/jabatan) tidak tersimpan, hanya hasil per pegawai; bila perlu dihitung ulang saat pegawai mutasi, tambah tabel aturan (lihat bagian 9) |
| `tb_lms_class_certificate` | Tetap | Jenis sertifikat per kelas + template |
| `tb_lms_class_trainer` | Tetap | Banyak trainer per kelas |
| `tb_lms_class_image`, `_doc`, `_lumpsum(_v2)`, `_pic_approval`, `_superior_approval` | Tetap | |
| `tb_lms_chapter` | Tetap | `vendor_status`/`subcon_status` tidak ditulis lagi; status pindah ke kelas. `learning_hour` (detik) = durasi rencana |
| `tb_lms_test`, `_question`, `_question_option` | Tetap | `threshold_score` = batas lulus, `retake_opportunity` = 3 untuk post-test |
| `tb_lms_chapter_log`, `tb_lms_test_log` | **Tidak dipakai** | Diganti `tb_lms_content_log` (satu log per kelas, dengan diff) |
| **`tb_lms_content_log`** | **Baru** | Ubahan materi oleh Subcon/Vendor/Admin, terlihat oleh Subcon |
| `tb_lms_present`, `tb_lms_present_trainer` | Tetap | Presensi kelas tatap muka |

### Peserta

| Tabel | Keputusan | Catatan |
|---|---|---|
| `tb_lms_enrollment` | **Ubah** | Status jadi `PENDING_APPROVAL`, `ONGOING`, `COMPLETED`, `REJECTED`; isi 1.973 baris NULL; tambah `decided_by`, `decided_at`, `reject_reason`. Kolom sertifikat lama tetap untuk data lama |
| `tb_lms_chapter_progress` | Tetap | `time_track` = dasar LH |
| `tb_lms_test_employee`, `tb_lms_test_answer` | Tetap | |
| `tb_lms_rate`, `tb_lms_evaluation`, `tb_lms_evaluation_question` | Tetap | Rating + Evaluasi L1 dikirim bersamaan |
| `tb_lms_enrollment_external` | Tetap | Sertifikat/pelatihan dari luar LMS; tambah status verifikasi (bagian 4) |
| **`tb_lms_certificate_issued`** | **Baru** | Satu baris per sertifikat terbit; satu pendaftaran bisa dapat 2 (Kehadiran + Kelulusan). Kolom sertifikat di `tb_lms_enrollment` hanya muat satu |
| **`tb_lms_employee_interest`** | **Baru** | Minat (rumpun) pegawai |
| **`tb_lms_learner_preference`** | **Baru** | Sudah memilih minat atau melewati |
| `tb_lms_skill` | **Tidak dipakai** | 0 baris; level keahlian tidak punya sumber |
| `tb_lms_learning_credit*` | Tetap | Di luar lingkup redesign |

### Kurasi, trainer, sertifikat, wallet, BAST

| Tabel | Keputusan | Catatan |
|---|---|---|
| `tb_lms_course_recommendation` + `_recom_*` | **Ubah** | Tambah nilai `type`: `pica`, `current`, `future` (sub-kategori Kursus Pilihan) |
| `tb_lms_mandatory` | Tetap | |
| `tb_lms_trainer` | **Ubah** (keputusan tim 2026-11-19: sumber trainer) | Diperluas dengan profil, tipe, verifikasi. Lihat [[#Trainer]] |
| **`tb_lms_trainer_competency`** | **Baru** | Keahlian trainer 1–10 per kompetensi |
| **`tb_lms_trainer_jobfam`** | **Baru** | Rumpun jabatan yang diajarkan trainer |
| `tb_trainer`, `tb_trainer_competency`, `tb_trainer_jobfam` | **Tidak dipakai untuk data baru** | Datanya (50 trainer) digabung ke `tb_lms_trainer` saat migrasi |
| `tb_course_certificate`, `tb_course_certificate_layout` | Tetap | Template dan desain (`layout_data` JSON). Setiap terbit = baris layout baru (versi) |
| `tb_signature_management`, `_changes`, `_access_history`, `tb_signature_token` | Tetap | Tanda tangan + PIN + undangan sudah ada |
| `tb_lms_wallet`, `_admin`, `_group_child` | Tetap | |
| `tb_lms_wallet_request` | **Ubah** | Tambah `reject_reason`, `decided_by`, `decided_at`; CW diputuskan Admin Corpu Pusat |
| `tb_lms_transaction` | **Ubah** | Nilai `action` ditambah `hold`, `release` (saldo ditahan saat kelas terbit) |
| `tb_lms_bast*` (11 tabel) | Tetap | Di luar lingkup redesign (prioritas 3) |

## 4. Perubahan kolom (ALTER)

Semua kolom baru boleh NULL atau punya default, sehingga service lama tidak
rusak. Sintaks MySQL 8.

```sql
-- Kursus
-- Tingkat kursus (Dasar/Menengah/Lanjutan di layar) = tb_lms_class.difficulty
-- (basic/intermediate/advanced); tidak perlu kolom baru.
ALTER TABLE tb_lms_course
  ADD COLUMN owner_company_id INT NULL COMMENT 'entitas pemilik; awalnya dari tb_group_master.company_id',
  ADD COLUMN is_archived TINYINT(1) NOT NULL DEFAULT 0;

-- Kelas
ALTER TABLE tb_lms_class
  ADD COLUMN material_mode ENUM('subcon','self') NULL COMMENT 'serahkan ke Subcon atau susun sendiri',
  ADD COLUMN content_status ENUM('NOT_STARTED','IN_PROGRESS','WAITING_VENDOR','READY') NOT NULL DEFAULT 'NOT_STARTED',
  ADD COLUMN content_submitted_at DATETIME NULL,
  ADD COLUMN content_confirmed_at DATETIME NULL,
  ADD COLUMN content_confirmed_by INT NULL,
  ADD COLUMN is_archived TINYINT(1) NOT NULL DEFAULT 0,
  ADD COLUMN wallet_payment_status ENUM('PENDING','PAID','REJECTED') NULL,
  ADD COLUMN wallet_hold_amount DECIMAL(15,2) NULL,
  ADD INDEX idx_class_content (content_status, subcon_id),
  ADD INDEX idx_class_course (lms_course_id, status);

-- Pendaftaran
ALTER TABLE tb_lms_enrollment
  ADD COLUMN decided_by INT NULL COMMENT 'user penyetuju/penolak',
  ADD COLUMN decided_at DATETIME NULL,
  ADD COLUMN reject_reason VARCHAR(255) NULL,
  ADD INDEX idx_enr_employee (employee_id, status),
  ADD INDEX idx_enr_class (lms_class_id, status);

-- Sertifikat luar LMS: verifikasi Admin Corpu
ALTER TABLE tb_lms_enrollment_external
  ADD COLUMN verification_status ENUM('PENDING','VERIFIED','REJECTED') NOT NULL DEFAULT 'PENDING',
  ADD COLUMN verified_by INT NULL,
  ADD COLUMN verified_at DATETIME NULL,
  ADD COLUMN reject_reason VARCHAR(255) NULL;

-- Kurasi: sub-kategori baru
ALTER TABLE tb_lms_course_recommendation
  MODIFY COLUMN type ENUM('pelindo','fundamental','competency','pica','current','future') NOT NULL;

-- Wallet
ALTER TABLE tb_lms_wallet_request
  ADD COLUMN decided_by INT NULL,
  ADD COLUMN decided_at DATETIME NULL,
  ADD COLUMN reject_reason VARCHAR(255) NULL;
ALTER TABLE tb_lms_transaction
  MODIFY COLUMN action ENUM('reduction','addition','hold','release') NOT NULL;
```

### Trainer

Keputusan tim (2026-11-19): **sumber trainer = `tb_lms_trainer`**.

Kondisi sekarang yang harus diperhatikan:
- `tb_lms_trainer` (34 baris) hanya punya `subcon_id`, `employee_id`,
  `user_id`, `name`, `email`, `phone`.
- `tb_trainer` (50 baris) lebih lengkap: `trainer_type`, `bio`, `position`,
  `status`, `vendor_id`, `owner_company_id`, plus `tb_trainer_competency`
  (`proficiency_rate` 1–10) dan `tb_trainer_jobfam`.
- **Kode `lms-service` saat ini menghubungkan `tb_lms_class_trainer.trainer_id`
  ke `tb_trainer`** (model `LmsClassTrainer` → `models.Trainer`), sedangkan
  `tb_lms_evaluation.lms_trainer_id` merujuk `tb_lms_trainer`. Di staging,
  `trainer_id` di `tb_lms_class_trainer` cocok dengan id di kedua tabel
  (594 vs 596 dari 656 baris), jadi id saja tidak cukup untuk menentukan
  rujukannya; pakai rujukan model (`tb_trainer`).

Perluasan `tb_lms_trainer`:

```sql
ALTER TABLE tb_lms_trainer
  ADD COLUMN trainer_type ENUM('internal','external') NOT NULL DEFAULT 'external'
    COMMENT 'internal = pegawai (employee_id terisi)',
  ADD COLUMN vendor_id INT NULL,
  ADD COLUMN owner_company_id INT NULL,
  ADD COLUMN position VARCHAR(150) NULL,
  ADD COLUMN bio TEXT NULL,
  ADD COLUMN photo_file_id INT NULL,
  ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1,
  ADD COLUMN verification_status ENUM('NOT_REQUIRED','PENDING','VERIFIED','REJECTED') NOT NULL DEFAULT 'NOT_REQUIRED'
    COMMENT 'internal = NOT_REQUIRED; eksternal baru mulai PENDING',
  ADD COLUMN verified_by INT NULL,
  ADD COLUMN verified_at DATETIME NULL,
  ADD COLUMN reject_reason VARCHAR(255) NULL,
  ADD COLUMN legacy_trainer_id INT NULL COMMENT 'id lama di tb_trainer, untuk migrasi',
  ADD INDEX idx_trainer_owner (vendor_id, subcon_id, is_active);

CREATE TABLE tb_lms_trainer_competency (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lms_trainer_id INT NOT NULL,
  competency_id INT NOT NULL,
  proficiency_rate DECIMAL(3,1) NOT NULL COMMENT '1–10',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_trainer_comp (lms_trainer_id, competency_id),
  CONSTRAINT fk_tc_trainer FOREIGN KEY (lms_trainer_id) REFERENCES tb_lms_trainer(lms_trainer_id)
);

CREATE TABLE tb_lms_trainer_jobfam (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lms_trainer_id INT NOT NULL,
  jobfam_id INT NOT NULL,
  UNIQUE KEY uq_trainer_jf (lms_trainer_id, jobfam_id),
  CONSTRAINT fk_tj_trainer FOREIGN KEY (lms_trainer_id) REFERENCES tb_lms_trainer(lms_trainer_id)
);
```

Migrasi trainer (urutan):
1. Untuk setiap baris `tb_trainer`: cari padanan di `tb_lms_trainer` (sama
   `employee_id`, atau sama `email`/`name` + `subcon_id`). Bila ada, isi kolom
   baru dan `legacy_trainer_id`; bila tidak, INSERT baris baru.
2. Salin `tb_trainer_competency` → `tb_lms_trainer_competency` dan
   `tb_trainer_jobfam` → `tb_lms_trainer_jobfam` lewat `legacy_trainer_id`.
   ⚠️ `tb_trainer_competency.competency_id` bertipe VARCHAR; ubah ke INT dan
   buang yang tidak ada di `tb_competency`.
3. Ubah `tb_lms_class_trainer.trainer_id` dari id `tb_trainer` ke
   `tb_lms_trainer.lms_trainer_id` (join lewat `legacy_trainer_id`), dalam satu
   transaksi bersama perubahan model `LmsClassTrainer` → `LmsTrainer`.
4. Trainer eksternal lama yang sudah dipakai kelas: `verification_status =
   VERIFIED` (dianggap sudah disetujui). Trainer internal: `NOT_REQUIRED`.
5. `tb_trainer` dibiarkan (baca saja) sampai semua service berhenti memakainya.

Rating trainer dihitung dari `tb_lms_evaluation.lms_trainer_id`, jam mengajar
dari kelas di `tb_lms_class_trainer`. Tidak perlu kolom tersimpan.

### Permintaan kursus

`tb_lms_course_request` sudah punya `vendor_id`, `is_admin`,
`requester_group_master_id`, `description`, `objective`. Untuk Fase 3:

```sql
ALTER TABLE tb_lms_course_request
  MODIFY COLUMN status ENUM('draft','approved','SENT','ACCEPTED','DECLINED','FULFILLED') NOT NULL DEFAULT 'draft',
  ADD COLUMN jobfam_id INT NULL COMMENT 'rumpun jabatan',
  ADD COLUMN decline_reason VARCHAR(255) NULL,
  ADD COLUMN lms_submission_id BIGINT NULL COMMENT 'pengajuan yang dibuat Vendor dari permintaan ini';
```

⚠️ Nilai `draft`/`approved` lama dipertahankan sampai data lama dipetakan;
status Fase 3 dirinci saat flow Fase 3 disetujui.

## 5. Tabel baru (CREATE)

```sql
-- 1. Pengajuan kursus/kelas (pengganti status campuran di tb_lms_course
--    dan tb_lms_class_revision_log)
CREATE TABLE tb_lms_submission (
  lms_submission_id BIGINT AUTO_INCREMENT PRIMARY KEY,
  type ENUM('COURSE','CLASS') NOT NULL,
  status ENUM('DRAFT','IN_REVIEW','REVISION','PUBLISHED','REJECTED') NOT NULL DEFAULT 'DRAFT',
  lms_course_id INT NULL COMMENT 'kelas baru: kursus tujuan; kursus baru: terisi setelah terbit',
  lms_course_request_id INT NULL COMMENT 'bila dibuat dari permintaan Admin',
  created_by_role ENUM('vendor','crpu','entitas') NOT NULL,
  vendor_id INT NULL,
  owner_company_id INT NULL COMMENT 'entitas tujuan',
  payload JSON NOT NULL COMMENT 'draft kursus + daftar kelas (bentuk = form)',
  reject_reason VARCHAR(500) NULL,
  submitted_at DATETIME NULL,
  decided_at DATETIME NULL,
  decided_by INT NULL,
  createdBy INT NOT NULL, updatedBy INT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  deletedAt DATETIME NULL,
  INDEX idx_sub_status (status, owner_company_id),
  INDEX idx_sub_vendor (vendor_id, status),
  CONSTRAINT fk_sub_course FOREIGN KEY (lms_course_id) REFERENCES tb_lms_course(lms_course_id)
);

-- 2. Catatan revisi per bagian
CREATE TABLE tb_lms_submission_note (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lms_submission_id BIGINT NOT NULL,
  section VARCHAR(100) NOT NULL COMMENT 'kunci bagian form, mis. course.objective, class.2.schedule',
  section_label VARCHAR(150) NOT NULL COMMENT 'label yang dibaca Vendor',
  note TEXT NOT NULL,
  is_resolved TINYINT(1) NOT NULL DEFAULT 0,
  round INT NOT NULL DEFAULT 1 COMMENT 'putaran revisi ke-n',
  createdBy INT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_note_sub (lms_submission_id, round),
  CONSTRAINT fk_note_sub FOREIGN KEY (lms_submission_id) REFERENCES tb_lms_submission(lms_submission_id)
);

-- 3. Riwayat status pengajuan (sumber "riwayat" di layar status)
CREATE TABLE tb_lms_submission_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lms_submission_id BIGINT NOT NULL,
  from_status VARCHAR(20) NULL,
  to_status VARCHAR(20) NOT NULL,
  action VARCHAR(50) NOT NULL COMMENT 'create, submit, revise, publish, reject, publish_direct',
  note VARCHAR(500) NULL,
  actor_user_id INT NOT NULL,
  actor_role VARCHAR(20) NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_log_sub (lms_submission_id, createdAt),
  CONSTRAINT fk_log_sub FOREIGN KEY (lms_submission_id) REFERENCES tb_lms_submission(lms_submission_id)
);

-- 4. Log ubahan materi kelas (pengganti tb_lms_chapter_log / tb_lms_test_log)
CREATE TABLE tb_lms_content_log (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lms_class_id INT NOT NULL,
  actor_user_id INT NOT NULL,
  actor_role ENUM('subcon','vendor','crpu','entitas') NOT NULL,
  action ENUM('save','submit','edit','confirm','copy') NOT NULL,
  target_type ENUM('chapter','pre_test','post_test','quiz','question','trainer','class') NULL,
  target_id INT NULL,
  summary VARCHAR(255) NOT NULL COMMENT 'kalimat yang dibaca Subcon',
  diff JSON NULL COMMENT 'nilai sebelum/sesudah',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_content_class (lms_class_id, createdAt),
  CONSTRAINT fk_content_class FOREIGN KEY (lms_class_id) REFERENCES tb_lms_class(lms_class_id)
);

-- 5. Sertifikat terbit (bisa lebih dari satu per pendaftaran)
CREATE TABLE tb_lms_certificate_issued (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  lms_enrollment_id INT NOT NULL,
  employee_id INT NOT NULL,
  type ENUM('attendance','completion','certification') NOT NULL,
  certificate_number VARCHAR(100) NOT NULL,
  course_certificate_id INT NOT NULL COMMENT 'template',
  course_certificate_layout_id BIGINT NOT NULL COMMENT 'versi desain yang dikunci saat terbit',
  file_url VARCHAR(500) NULL,
  issued_at DATETIME NOT NULL,
  expired_at DATETIME NULL,
  sap_sync_status ENUM('WAITING_INTEGRATION','QUEUED','SENT','FAILED') NOT NULL DEFAULT 'WAITING_INTEGRATION',
  sap_synced_at DATETIME NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_cert_number (certificate_number),
  UNIQUE KEY uq_cert_enr_type (lms_enrollment_id, type),
  INDEX idx_cert_employee (employee_id, expired_at),
  CONSTRAINT fk_cert_enr FOREIGN KEY (lms_enrollment_id) REFERENCES tb_lms_enrollment(lms_enrollment_id)
);

-- 6. Minat pegawai (rumpun jabatan)
CREATE TABLE tb_lms_employee_interest (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT NOT NULL,
  jobfam_id INT NOT NULL,
  source ENUM('ASPIRATION','MANUAL') NOT NULL COMMENT 'ASPIRATION = diisi awal dari aspirasi lalu dikonfirmasi',
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_interest (employee_id, jobfam_id),
  INDEX idx_interest_emp (employee_id)
);

-- 7. Preferensi peserta
CREATE TABLE tb_lms_learner_preference (
  employee_id INT PRIMARY KEY,
  onboarded_at DATETIME NULL COMMENT 'pertama kali menyimpan atau melewati pilihan minat',
  interest_skipped TINYINT(1) NOT NULL DEFAULT 0,
  updatedAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

Batas maksimal 5 minat divalidasi di service, bukan di database.

### Kenapa `tb_lms_submission.payload` berupa JSON

Pengajuan berisi kursus + banyak kelas dengan ±50 isian, dan sering berubah
saat draft (simpan otomatis). Menulis ke `tb_lms_course`/`tb_lms_class`
sebelum terbit akan memunculkan kursus "draft" di laporan (saat ini ada 304
kursus `draft` dan 778 kelas `draft` di staging). Dengan payload JSON:
- draft tidak mengotori tabel katalog;
- saat **diterbitkan**, service menulis ke tabel normal dalam satu transaksi;
- catatan revisi menunjuk kunci bagian di payload (`section`).

Konsekuensi: pencarian di isi draft tidak bisa memakai indeks. Dapat diterima
karena antrean review difilter berdasarkan status dan entitas, bukan isi.

⚠️ Alternatif yang bisa dipilih tech lead: tetap menulis ke `tb_lms_course`/
`tb_lms_class` sejak draft dengan `status = 'DRAFT'` (seperti sekarang), dan
`tb_lms_submission` hanya menyimpan status + catatan. Lebih sedikit kode
transformasi, tetapi draft ikut terbaca di semua query katalog.

## 6. Normalisasi data dan migrasi

Urutan eksekusi. Setiap langkah idempoten dan bisa diulang.

```mermaid
flowchart TD
  M1["1. Backup + jalankan di staging dulu"] --> M2["2. ALTER kolom baru (nullable/default)"]
  M2 --> M3["3. CREATE 9 tabel baru<br/>+ migrasi trainer"]
  M3 --> M4["4. Isi tb_lms_submission dari tb_lms_course<br/>status ≠ published"]
  M4 --> M5["5. Normalisasi tb_lms_course.status<br/>DRAFT / PUBLISHED / ARCHIVED"]
  M5 --> M6["6. Isi tb_lms_class.content_status<br/>dari vendor_status chapter/tes"]
  M6 --> M7["7. Isi tb_lms_enrollment.status NULL"]
  M7 --> M8["8. Salin sertifikat lama ke tb_lms_certificate_issued"]
  M8 --> M9["9. owner_company_id kursus dari tb_group_master"]
  M9 --> M10["10. Laporan selisih: hitung baris sebelum/sesudah"]
```

| Langkah | Aturan |
|---|---|
| 4 | Satu `tb_lms_submission` per kursus yang belum terbit; `status` dipetakan memakai tabel di [[03-status-dan-aturan-bisnis#Pemetaan dari status lama]]; `payload` dibangun dari kursus + kelasnya |
| 5 | `published` dan `waiting stakeholder` → `PUBLISHED` (untuk `waiting stakeholder`, kelasnya diberi `wallet_payment_status = PENDING`, menunggu DH/GH); `proposal rejected`/`REJECTED` → `ARCHIVED`; sisanya `DRAFT`. Ubah tipe ke `ENUM('DRAFT','PUBLISHED','ARCHIVED')` **setelah** semua service memakai nilai baru (lihat bagian 8) |
| 6 | Semua chapter + tes kelas `confirmed` → `READY`; ada `send_review`/`on_review`/`give_review` → `WAITING_VENDOR`; ada chapter → `IN_PROGRESS`; tidak ada → `NOT_STARTED`. Kelas `closed`/`ongoing` dengan chapter → `READY` |
| 7 | `status` NULL/kosong: ada `completedAt` atau `progress = 100` → `COMPLETED`; ada `tb_lms_chapter_progress` → `ONGOING`; ada `tb_lms_class_superior_approval.status = 'PENDING'` → `PENDING_APPROVAL`; sisanya ditinjau manual (sebagian besar migrasi 2023) |
| 8 | Baris enrollment dengan `certificate_number` → satu `tb_lms_certificate_issued` (`type` dari `tb_lms_class_certificate`; bila tidak jelas `attendance`) |
| 9 | `owner_company_id = tb_group_master.company_id` dari `group_master_id` atau `corpu_group_master_id` |

Data bermasalah yang perlu dibersihkan (ditemukan di staging):

| Masalah | Jumlah | Tindakan |
|---|---|---|
| `tb_lms_enrollment.status` NULL/kosong | 1.978 | Langkah 7 |
| `tb_lms_course.status` huruf besar (`ACCEPTED`, `REJECTED`) | 3 | Langkah 5, cek manual |
| Chapter dengan LH rencana > 24 jam | 107 | Periksa bersama Vendor; kemungkinan salah input. Tambah validasi batas wajar di form chapter |
| `tb_lms_enrollment.learning_hour` = 0 | 7.612 | Jangan dipakai; LH dihitung dari `time_track` |
| `tb_lms_class_target_participant.type` NULL | 14 | Isi `individual` |
| Kompetensi kelas yang tidak ada di `tb_competency` | 27 dari 74 ID | Petakan atau hapus relasinya |

## 7. Indeks dan foreign key

Saat ini 178 kolom `*_id` di `tb_lms_*` tanpa foreign key. Rekomendasi
bertahap (tambahkan setelah data dibersihkan, karena FK gagal bila ada data
yatim):

1. Tabel baru: FK sejak awal (sudah di DDL di atas).
2. Relasi yang dipakai layar baru: `tb_lms_class.lms_course_id`,
   `tb_lms_chapter.lms_class_id`, `tb_lms_test.lms_class_id`,
   `tb_lms_enrollment.lms_class_id`, `tb_lms_chapter_progress.lms_chapter_id`,
   `tb_lms_class_job_family.jobfam_id`, `tb_lms_class_job_function.job_function_id`.
3. Sebelum menambah FK, jalankan query data yatim, contoh:
   ```sql
   SELECT COUNT(*) FROM tb_lms_chapter c
   LEFT JOIN tb_lms_class k ON k.lms_class_id = c.lms_class_id
   WHERE k.lms_class_id IS NULL;
   ```

Indeks untuk query beranda dan Perkembangan Saya:

```sql
CREATE INDEX idx_progress_emp ON tb_lms_chapter_progress (employee_id, is_finished, updatedAt);
CREATE INDEX idx_test_emp ON tb_lms_test_employee (employee_id, lms_test_id);
CREATE INDEX idx_target_emp ON tb_lms_class_target_participant (employee_id, lms_class_id);
CREATE INDEX idx_classfn ON tb_lms_class_job_function (job_function_id, lms_class_id);
CREATE INDEX idx_classjf ON tb_lms_class_job_family (jobfam_id, lms_class_id);
```

View yang disarankan:

```sql
-- Rumpun/fungsi/kompetensi per kursus (gabungan dari kelas published)
CREATE VIEW vw_lms_course_taxonomy AS
SELECT k.lms_course_id, 'jobfam' AS kind, jf.jobfam_id AS ref_id
  FROM tb_lms_class k JOIN tb_lms_class_job_family jf ON jf.lms_class_id = k.lms_class_id
 WHERE k.deletedAt IS NULL
UNION
SELECT k.lms_course_id, 'job_function', fn.job_function_id
  FROM tb_lms_class k JOIN tb_lms_class_job_function fn ON fn.lms_class_id = k.lms_class_id
 WHERE k.deletedAt IS NULL
UNION
SELECT k.lms_course_id, 'competency', cc.competency_id
  FROM tb_lms_class k JOIN tb_lms_class_competency cc ON cc.lms_class_id = k.lms_class_id
 WHERE k.deletedAt IS NULL;

-- LH per pegawai per bulan (LMS v2; jam LMS lama ditambahkan di service)
CREATE VIEW vw_lms_learning_hour_monthly AS
SELECT employee_id, DATE_FORMAT(updatedAt, '%Y-%m') AS ym, SUM(time_track) AS seconds
  FROM tb_lms_chapter_progress
 WHERE is_finished = 1
 GROUP BY employee_id, DATE_FORMAT(updatedAt, '%Y-%m');
```

## 8. Rencana penerapan bertahap

| Tahap | Isi | Tabel | Bisa jalan berdampingan dengan flow lama? |
|---|---|---|---|
| 1 | Pengajuan baru (P1–P3) | `tb_lms_submission*`, ALTER course | Ya: pengajuan lama tetap di status lama sampai selesai |
| 2 | Materi per kelas (P4) | ALTER class, `tb_lms_content_log` | Ya: kelas lama dimigrasi langkah 6 |
| 3 | Trainer (P5) | ALTER `tb_lms_trainer`, 2 tabel trainer baru, migrasi dari `tb_trainer` | Ya, setelah model `LmsClassTrainer` diarahkan ke `tb_lms_trainer` |
| 4 | Peserta + sertifikat (P7–P9) | ALTER enrollment, `tb_lms_certificate_issued` | Ya: kolom sertifikat lama tetap diisi selama transisi |
| 5 | Beranda personal + Perkembangan Saya (P10–P11) | `tb_lms_employee_interest`, `tb_lms_learner_preference`, view | Ya (hanya baca + data baru) |
| 6 | Wallet hold (P6) | ALTER class, wallet_request, transaction | Perlu koordinasi dengan laporan keuangan |
| 7 | Permintaan kursus (P12, Fase 3) | ALTER course_request | Ya |
| 8 | Ubah tipe `status` ke ENUM final, tambah FK | — | Setelah semua service memakai nilai baru |

## 9. Risiko

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Service lain membaca `tb_lms_course.status` dengan nilai lama (`waiting corpu`, dst.) | Laporan/endpoint lama salah | Cari semua pemakaian `status` di semua repo sebelum langkah 5; tahap transisi tulis kedua nilai lewat view |
| Pindah sumber trainer ke `tb_lms_trainer`, padahal `tb_lms_class_trainer` saat ini merujuk `tb_trainer` | Trainer kelas salah orang bila id tertukar | Migrasi lewat `legacy_trainer_id` dalam satu rilis bersama perubahan model; cek jumlah trainer per kelas sebelum/sesudah |
| Target peserta hanya tersimpan per pegawai | Pegawai mutasi tidak ikut/tidak keluar dari target | Bila perlu, tambah `tb_lms_class_target_rule (lms_class_id, type, ref_id)` dan job hitung ulang |
| Payload JSON pengajuan | Skema payload berubah antar versi FE | Simpan `payload_version`, validasi di service |
| Kursus lama `waiting stakeholder` dimigrasi menjadi terbit dengan pembayaran wallet `PENDING` | Kelasnya tampil di katalog sebelum DH/GH menyetujui | Sesuai aturan redesign (peserta target baru terdaftar setelah pembayaran disetujui); cek 7 kursus itu satu per satu saat migrasi |

## 10. Keputusan yang dibutuhkan dari tim

| No | Pertanyaan | Rekomendasi | Pemilik |
|---|---|---|---|
| 1 | Opsi A (tabel lama + tambahan) disetujui? | Ya | Tech lead |
| 2 | Draft pengajuan di `payload` JSON atau langsung di `tb_lms_course`/`tb_lms_class`? | **Diputuskan 2026-11-19: JSON (sementara)** | Tech lead |
| 3 | Tahap `waiting shregap` dan `waiting stakeholder`? | **Dijawab 2026-11-19:** `waiting shregap` = menunggu Corpu (`IN_REVIEW`); `waiting stakeholder` = menunggu DH/GH. Persetujuan DH/GH = persetujuan pembayaran wallet (P6), setelah kelas terbit dengan saldo ditahan (dikonfirmasi) | Pemilik proyek |
| 4 | Sumber trainer: `tb_trainer` atau `tb_lms_trainer`? | **Diputuskan 2026-11-19: `tb_lms_trainer`**, diperluas + migrasi dari `tb_trainer` | BE lead |
| 5 | Minat disimpan di tabel LMS baru atau ditulis ke `tb_employee_aspiration_jobfam`? | Tabel LMS baru; aspirasi hanya dibaca. Minat belajar ≠ aspirasi karier, dan LMS tidak boleh mengubah data talenta | Pemilik proyek + tim Talent |
| 6 | Status `ACCEPTED` (2) dan `REJECTED` (1) huruf besar di `tb_lms_course` | Cek manual sebelum migrasi | BE |
| 7 | Penilai soal essay/unggah | Belum diputuskan (prototype: tidak dinilai) | Pemilik proyek |
| 8 | Mekanisme kirim sertifikat ke SAP | Menunggu IT; kolom `sap_sync_status` sudah disiapkan | IT |
| 9 | Perlukah aturan target disimpan (mutasi pegawai)? | Ya bila kelas wajib berjalan lama | Pemilik proyek |
