---
type: dokumentasi-teknis
tanggal: 2026-11-19
---

# 04. Model data dan ERD

Bagian dari [[README|dokumentasi teknis]]. Kolom lengkap setiap tabel ada di
[[lampiran-a-skema-tb-lms]].

> **Nama tabel (keputusan 2026-11-19):** modul yang diredesign memakai tabel
> baru `tb_lms_v3_*`; modul yang tidak diubah (BAST, wallet, learning credit,
> pengadaan, presensi) tetap memakai tabel lama. Bila dokumen ini menyebut
> tabel lama untuk modul redesign (mis. `tb_lms_class`, `tb_lms_enrollment`),
> artinya kondisi sekarang; padanan v3-nya ada di
> [[05-rekomendasi-struktur-tabel#Modul dan tabelnya]].

> **Catatan relasi:** garis di ERD adalah relasi **logis** yang dipakai kode.
> Di staging hanya ada 57 foreign key fisik untuk 85 tabel `tb_lms_*`;
> 178 kolom `*_id` tidak punya FK. Integritas data saat ini dijaga oleh kode
> service, bukan database.

## 1. Gambaran domain

```mermaid
flowchart LR
  subgraph Katalog
    CR[Permintaan/pengajuan] --> CO[Kursus] --> CL[Kelas = Batch]
  end
  subgraph Materi
    CH[Chapter] & TE[Tes] --> Q[Soal] --> OP[Pilihan]
  end
  subgraph Peserta
    EN[Pendaftaran] --> PR[Progres chapter]
    EN --> TA[Hasil tes]
    EN --> RT[Rating + Evaluasi]
    EN --> CE[Sertifikat]
  end
  subgraph Klasifikasi
    JF[Rumpun] --> FN[Fungsi]
    CP[Kompetensi]
    GM[Organisasi]
  end
  subgraph Keuangan
    WA[Wallet] --> WR[Permintaan bayar] --> TX[Transaksi]
    BA[BAST]
  end
  CL --> CH & TE
  CL --> EN
  CL --> JF & FN & CP
  CO --> GM
  CL --> WA
  CL --> BA
```

## 2. ERD inti yang sudah ada (produksi)

```mermaid
erDiagram
  tb_lms_course_request ||--o{ tb_lms_course : "menjadi"
  tb_lms_course ||--o{ tb_lms_class : "punya batch/kelas"
  tb_group_master ||--o{ tb_lms_course : "penyelenggara (group_master_id)"
  tb_lms_course ||--o{ tb_lms_course_image : ""
  tb_lms_course ||--o{ tb_lms_course_recommendation : "kurasi"
  tb_lms_course ||--o{ tb_lms_mandatory : "wajib"

  tb_lms_class ||--o{ tb_lms_chapter : "berurutan (order)"
  tb_lms_class ||--o{ tb_lms_test : "pre/post/quiz"
  tb_lms_chapter ||--o{ tb_lms_test : "kuis chapter"
  tb_lms_test ||--o{ tb_lms_test_question : ""
  tb_lms_test_question ||--o{ tb_lms_test_question_option : ""

  tb_lms_class ||--o{ tb_lms_class_job_family : ""
  tb_lms_class ||--o{ tb_lms_class_job_function : ""
  tb_lms_class ||--o{ tb_lms_class_competency : ""
  tb_jobfam ||--o{ tb_lms_class_job_family : ""
  tb_job_function ||--o{ tb_lms_class_job_function : ""
  tb_jobfam ||--o{ tb_job_function : ""
  tb_competency ||--o{ tb_lms_class_competency : ""

  tb_lms_class ||--o{ tb_lms_class_trainer : ""
  tb_trainer ||--o{ tb_lms_class_trainer : "kode saat ini (model Trainer)"
  tb_lms_trainer ||--o{ tb_lms_evaluation : "lms_trainer_id"
  tb_lms_class ||--o{ tb_lms_class_target_participant : "target (per pegawai)"
  tb_lms_class ||--o{ tb_lms_class_certificate : "jenis sertifikat"
  tb_course_certificate ||--o{ tb_lms_class_certificate : "template"

  tb_lms_class ||--o{ tb_lms_enrollment : ""
  tb_employee ||--o{ tb_lms_enrollment : ""
  tb_lms_enrollment ||--o{ tb_lms_chapter_progress : "via employee+class"
  tb_lms_chapter ||--o{ tb_lms_chapter_progress : ""
  tb_lms_test ||--o{ tb_lms_test_employee : ""
  tb_lms_test_question ||--o{ tb_lms_test_answer : ""
  tb_lms_class ||--o{ tb_lms_rate : ""
  tb_lms_class ||--o{ tb_lms_evaluation : ""
  tb_lms_evaluation_question ||--o{ tb_lms_evaluation : ""

  tb_lms_wallet ||--o{ tb_lms_class : "dibayar (lms_wallet_id)"
  tb_lms_wallet ||--o{ tb_lms_wallet_request : ""
  tb_lms_wallet ||--o{ tb_lms_transaction : ""
  tb_lms_class ||--o{ tb_lms_bast_class : ""
  tb_lms_bast ||--o{ tb_lms_bast_class : ""

  tb_lms_course {
    int lms_course_id PK
    int lms_course_request_id
    int group_master_id "organisasi penyelenggara"
    varchar title
    varchar status "campuran status pengajuan + kursus"
    tinyint is_pelindo_choose
    tinyint is_mandatory
    tinyint is_fundamental
    datetime publishedAt
  }
  tb_lms_class {
    int lms_class_id PK
    int lms_course_id
    int vendor_id
    int subcon_id
    int lms_wallet_id
    int batch
    int tier "tidak dipakai lagi"
    varchar status "draft published ongoing closed"
    varchar method "osl olv off hyb"
    varchar category "pelatihan seminar ..."
    tinyint is_public
    tinyint is_admin_approval
    int evaluation_level
    tinyint is_pre_test
    tinyint is_post_test
  }
  tb_lms_enrollment {
    int lms_enrollment_id PK
    int lms_class_id
    int employee_id
    varchar status "COMPLETED ONGOING NULL"
    int progress
    int learning_hour "hampir selalu 0"
    varchar certificate_number
    datetime expired_at
  }
  tb_lms_chapter_progress {
    int lms_chapter_progress_id PK
    int lms_chapter_id
    int employee_id
    int time_track "detik, dasar LH"
    tinyint is_finished
  }
  tb_lms_test {
    int lms_test_id PK
    int lms_class_id
    varchar type "pre post quiz"
    int threshold_score
    int retake_opportunity
  }
```

### Tabel pendukung di luar `tb_lms_*` yang dipakai LMS

| Tabel | Service | Dipakai untuk |
|---|---|---|
| `tb_employee`, `tb_employee_job_class_level` | employee | Peserta, kelas jabatan |
| `tb_position_master_v2`, `tb_job_function_position_master` | employee | Jabatan → fungsi → rumpun |
| `tb_employee_definitive_position_history` | employee | Riwayat jabatan (CV) |
| `tb_employee_education_v2`, `tb_employee_training_history`, `tb_employee_certification` | employee | CV |
| `tb_career_aspiration`, `tb_employee_aspiration_data`, `tb_employee_aspiration_jobfam` | employee | Isian awal minat |
| `tb_jobfam`, `tb_job_function`, `tb_competency`, `tb_group_master` | master | Klasifikasi |
| `tb_trainer`, `tb_trainer_competency`, `tb_trainer_jobfam` | lms | Profil dan keahlian trainer saat ini; dimigrasi ke `tb_lms_trainer*` (keputusan 2026-11-19) |
| `tb_course_certificate`, `tb_course_certificate_layout` | lms | Template sertifikat |
| `tb_signature_management`, `tb_signature_token` | lms | Tanda tangan sertifikat |
| `tb_competency_assessment_result` | talent | Hasil asesmen kompetensi |
| `kpi_v3`, `kpi_target_v3`, `kpi_realization_v3` | pms | KPI |
| `tb_vendor`, `tb_subcon`, `tb_subcon_member` | lms | Mitra |

## 3. ERD tabel v3 (modul redesign)

Keputusan 2026-11-19: modul redesign memakai 33 tabel baru `tb_lms_v3_*`.
ERD lengkap, kamus kolom, DDL, view kompatibilitas, dan migrasi ada di
[[05-rekomendasi-struktur-tabel]] (bagian 4–8). Ringkasan hubungannya dengan
tabel lama:

```mermaid
flowchart LR
  subgraph V3["tb_lms_v3_* (baru)"]
    c[course] --> k[class] --> ch[chapter / test]
    k --> en[enrollment] --> pr[chapter_progress]
    sub[submission] --> c
  end
  subgraph LEGACY["Tabel lama, diganti nama tb_lms_legacy_*"]
    oc[tb_lms_legacy_course]
    ok[tb_lms_legacy_class]
    oe[tb_lms_legacy_enrollment]
  end
  subgraph VIEW["View dengan nama lama (hanya baca)"]
    vc[tb_lms_course]
    vk[tb_lms_class]
    ve[tb_lms_enrollment]
  end
  subgraph TETAP["Modul tetap (tabel lama)"]
    bast[tb_lms_bast*]
    wal[tb_lms_wallet*]
    lc[tb_lms_learning_credit*]
  end
  oc -. migrasi, ID sama .-> c
  ok -. migrasi, ID sama .-> k
  oe -. migrasi, ID sama .-> en
  c --> vc
  k --> vk
  en --> ve
  bast & wal & lc -- baca --> VIEW
  bast & wal & lc -- "lms_class_id tetap valid" --> k
```

## 4. Pemetaan objek prototype → tabel produk

Koleksi di `localStorage` prototype (`src/data/seed.js`) dan tabel produk
yang menampungnya.

| Koleksi prototype | Field penting | Tabel produk | Status |
|---|---|---|---|
| `courses` | `title`, `category` (rumpun), `jobFunction`, `organizer`, `level`, `cover`, `outcomes` | `tb_lms_v3_course` (`primary_jobfam_id`, `organizer_group_master_id`); rumpun/fungsi lengkap dari kelas; tingkat dari `tb_lms_v3_class.difficulty` | Baru (v3) |
| `classes` | jadwal, metode, kuota, harga, sertifikat, `contentStatus`, `subconId`, `trainerIds`, `target`, atribut | `tb_lms_v3_class` + `class_jobfam`, `class_job_function`, `class_competency`, `class_target_rule`, `class_target_participant`, `class_trainer`, `class_certificate`, `class_media` | Baru (v3) |
| `classes[].chapters`, `preTest`, `postTest` | — | `tb_lms_v3_chapter`, `tb_lms_v3_test`, `tb_lms_v3_question`, `tb_lms_v3_question_option`, `tb_lms_v3_content_log` | Baru (v3) |
| `submissions` | `type`, `status`, `course`, `classes`, `notes`, `history` | `tb_lms_v3_submission`, `_submission_note`, `_submission_log` | Baru (v3) |
| `enrollments` | `status`, `progress.chapters`, `preTest`, `postTest`, `evaluation`, `certificates`, `learningSeconds` | `tb_lms_v3_enrollment`, `_chapter_progress`, `_test_attempt`, `_test_answer`, `_rating`, `_evaluation_answer`, `_certificate_issued` | Baru (v3) |
| `trainers` | `kind`, `status`, `skills` (tanpa nilai; jam mengajar dihitung), `skillRequests`, riwayat | `tb_lms_v3_trainer` (ID dari `tb_lms_trainer`), `_trainer_competency`, `_trainer_jobfam`, `_class_trainer` | Baru (v3) |
| `vendors`, `subcons` | status, entitas | `tb_vendor`, `tb_subcon` | Ada |
| `lmsWallets`, `wallets`, `topups` | jenis, saldo, ditahan, approver | `tb_lms_wallet`, `tb_lms_wallet_admin`, `tb_lms_wallet_request`, `tb_lms_transaction`; status bayar per kelas di `tb_lms_v3_class` | Tetap (tabel lama) |
| `certTemplates`, `templateVersions` | desain komponen, versi | `tb_course_certificate`, `tb_course_certificate_layout` | Ada |
| `certRecords` | sertifikat terbit + unggahan pegawai | `tb_lms_v3_certificate_issued` (`source` LMS / EMPLOYEE_UPLOAD) | Baru (v3) |
| `signatures` | pemilik, PIN, undangan | `tb_signature_management`, `tb_signature_token` | Ada |
| `curation` | pelindo, wajib, fundamental, rekomendasi, PICA, kemampuan saat ini/masa depan | `tb_lms_v3_curation`, `tb_lms_v3_curation_target` | Baru (v3) |
| `courseRequests` | permintaan kursus Admin → Vendor | `tb_lms_v3_course_request` | Baru (v3) |
| `learnerProfiles` | `interests`, `onboarded` | `tb_lms_v3_employee_interest`, `tb_lms_v3_learner_preference`; isian awal dari tabel aspirasi | Baru (v3) |
| Data jabatan, KPI, CV (`growthApi.js`) | — | employee-service, pms-service | Ada (baca saja) |
