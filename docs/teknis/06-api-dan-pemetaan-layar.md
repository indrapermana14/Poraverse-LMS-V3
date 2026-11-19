---
type: dokumentasi-teknis
tanggal: 2026-11-19
---

# 06. API dan pemetaan layar

Bagian dari [[README|dokumentasi teknis]].

> **Nama tabel (keputusan 2026-11-19):** modul yang diredesign memakai tabel
> baru `tb_lms_v3_*`; modul yang tidak diubah (BAST, wallet, learning credit,
> pengadaan, presensi) tetap memakai tabel lama. Bila dokumen ini menyebut
> tabel lama untuk modul redesign (mis. `tb_lms_class`, `tb_lms_enrollment`),
> artinya kondisi sekarang; padanan v3-nya ada di
> [[05-rekomendasi-struktur-tabel#Modul dan tabelnya]].

`lms-service` saat ini punya **464 operasi di 392 path** (sumber:
`lms-service/swagger-output.json`). Sebagian besar layar redesign bisa memakai
endpoint lama; yang baru terutama untuk pengajuan, status materi, minat, dan
sertifikat terbit.

Legenda kolom **Endpoint**: **ada** = sudah ada di `lms-service` (mungkin
perlu penyesuaian respons); **baru** = perlu dibuat; **service lain** = dari
`employee-service` / `pms-service`.

## 1. Konvensi untuk endpoint baru

- Prefix mengikuti modul yang sudah ada (`/lms-course`, `/lms-class`,
  `/learning-explore`, `/lms-dashboard`) atau prefix baru `/lms-submission`,
  `/lms-content`, `/learner`.
- Respons mengikuti `resHandler` yang ada di `lms-service`
  (`commons/exceptions/resHandler`).
- Validasi isian dikembalikan sebagai daftar agar FE bisa menampilkan "N isian
  wajib lagi di langkah ini":
  ```json
  { "message": "Masih ada 3 isian wajib yang belum lengkap.",
    "missing": [ { "section": "class.0", "field": "quota", "label": "Peserta maksimum" } ] }
  ```
- Setiap endpoint yang mengubah status menulis log (`tb_lms_v3_submission_log` /
  `tb_lms_v3_content_log`) dalam transaksi yang sama.
- Setiap endpoint admin menerapkan cakupan entitas
  ([[01-arsitektur-dan-aktor#4. Cakupan entitas]]) di query, bukan di FE.

## 2. Vendor

| Layar (rute prototype) | Fungsi prototype | Endpoint | Tabel |
|---|---|---|---|
| Daftar pengajuan `/vendor/pengajuan` | `getSubmissions` | **baru** `GET /lms-submission?status=&type=` (gantikan `GET /vendor-dashboard/course/all` untuk pengajuan) | `tb_lms_v3_submission` |
| Status pengajuan `/vendor/pengajuan/:id` | `getSubmission` | **baru** `GET /lms-submission/{id}` → status, menunggu siapa, langkah berikutnya, catatan, riwayat | `tb_lms_v3_submission*` |
| Ajukan kursus `/vendor/ajukan/kursus` | `createSubmission({type:'COURSE'})` | **baru** `POST /lms-submission` | `tb_lms_v3_submission` |
| Ajukan kelas `/vendor/ajukan/kelas` | `createSubmission({type:'CLASS', courseId})` | **baru** `POST /lms-submission` (payload berisi data kursus diwarisi) | sama |
| Editor `/vendor/pengajuan/:id/ubah` | `saveSubmissionDraft` | **baru** `PUT /lms-submission/{id}/draft` (simpan otomatis) | sama |
| Kirim | `submitSubmission` | **baru** `POST /lms-submission/{id}/submit`; menggantikan `PUT /vendor-dashboard/course/{id}/send-to-corpu` | sama |
| Hapus draft | `deleteDraft` | **baru** `DELETE /lms-submission/{id}` (hanya `DRAFT`) | sama |
| Kursus saya `/vendor/kursus` | `getCourses` (filter vendor) | **ada** `GET /vendor-dashboard/course/all`, `GET /vendor-dashboard/class/all` | `tb_lms_course`, `tb_lms_class` |
| Review Materi `/vendor/review-materi` | `listContentClasses` | **baru** `GET /lms-content/classes?content_status=` (dasar: `GET /vendor-dashboard/class/action-needed`) | `tb_lms_class` |
| Editor materi `/vendor/review-materi/:classId` | `getContentClass`, `saveContent`, `confirmContent`, `getContentCopy` | **ada** `GET /lms-chapter/class/{id}`, `POST /lms-chapter/bulk`, `GET /lms-test/class/{id}`, `GET /lms-class/course/{id}/eligible-duplicate-material`; **baru** `PUT /lms-content/classes/{id}`, `POST /lms-content/classes/{id}/confirm` | `tb_lms_chapter`, `tb_lms_test*`, `tb_lms_v3_content_log` |
| Trainer `/vendor/trainer` | `getTrainers`, `addTrainer`, `updateTrainer`, `setTrainerActive` | **ada** `GET /trainer/all` (diarahkan ke `tb_lms_v3_trainer`); **baru** `POST /trainer`, `PUT /trainer/{id}`, `PUT /trainer/{id}/active` | `tb_lms_v3_trainer*` |
| Subcon `/vendor/subcon` | `getPartners`, `savePartner` | **ada** `GET /vendor-dashboard/subcon-management` | `tb_subcon*` |
| Sertifikat `/vendor/sertifikat` | `certApi` | **ada** `GET /lms-class/certificate/all` | `tb_course_certificate*` |

## 3. Subcon

| Layar | Fungsi prototype | Endpoint | Tabel |
|---|---|---|---|
| Tugas Saya `/subcon` | `listContentClasses({subconId})` | **ada** dasar `GET /subcon-dashboard/class/action-needed`; **baru** `GET /lms-content/classes?assignee=me` | `tb_lms_class` |
| Penyusun materi `/subcon/materi/:classId` | `saveContent`, `submitContent`, `getContentCopy` | **baru** `PUT /lms-content/classes/{id}`, `POST /lms-content/classes/{id}/submit`; **ada** upload berkas lewat `services/storage` | `tb_lms_chapter`, `tb_lms_test*`, `tb_lms_v3_content_log` |
| Riwayat ubahan Vendor | (bagian `contentHistory`) | **baru** `GET /lms-content/classes/{id}/log` (gantikan `GET /lms-chapter/{id}/log`, `GET /lms-test/{id}/log`) | `tb_lms_v3_content_log` |

## 4. Admin Corpu (Pusat / Entitas)

| Layar | Fungsi prototype | Endpoint | Tabel |
|---|---|---|---|
| Antrean review `/crpu/review` | `getSubmissions({scope})`, `getAdminStats` | **baru** `GET /lms-submission?status=IN_REVIEW`; **ada** `GET /corpu-dashboard/for-review`, `GET /corpu-dashboard/course/action-needed` | `tb_lms_v3_submission` |
| Layar review `/crpu/review/:id` | `reviewDecision` | **baru** `POST /lms-submission/{id}/decision` `{action: publish\|revise\|reject, notes[], reason}`; menggantikan `PUT /lms-course/{id}/review` + `PUT /lms-course/{id}/publish` | `tb_lms_v3_submission*`, `tb_lms_course`, `tb_lms_class` |
| Buat kursus `/crpu/buat` | `createSubmission({actor:'admin'})`, `publishDirect` | **baru** `POST /lms-submission/{id}/publish-direct` | sama |
| Kursus `/crpu/kursus`, detail | `getAdminCourses`, `getAdminCourse`, `updateCourse`, `updateClass`, `setArchived` | **ada** `GET /corpu-dashboard/course/all`, `GET/PUT /lms-course/{id}`, `GET/PUT /lms-class/{id}`; **baru** `PUT /lms-course/{id}/archive`, `PUT /lms-class/{id}/archive` | `tb_lms_course`, `tb_lms_class` |
| Materi semua kelas `/crpu/materi` | `listContentClasses({scope})` | **baru** `GET /lms-content/classes` (cakupan entitas) | `tb_lms_class` |
| Vendor / Subcon `/crpu/vendor`, `/crpu/subcon` | `getPartners`, `setPartnerStatus` | **ada** `GET /vendor-dashboard/`, `GET /subcon-dashboard/` | `tb_vendor`, `tb_subcon` |
| Persetujuan `/crpu/persetujuan` | `getApprovals`, `decideEnrollment`, `decideTopup`, `decideWalletPayment` | **ada** `GET/PUT /lms-dashboard/superior-approval/{id}`, `GET/PUT /lms-dashboard/wallet-approval/{id}`, `GET /lms-class/{id}/list-participant/pic-approval` | `tb_lms_class_superior_approval`, `tb_lms_wallet_request`, `tb_lms_enrollment` |
| Wallet `/crpu/wallet` | `opsApi.js` | **ada** `/lms-wallet/*` (17 operasi); **baru** `POST /lms-wallet/request/{id}/decision` dengan aturan CW → Corpu Pusat | `tb_lms_wallet*`, `tb_lms_transaction` |
| Trainer `/crpu/trainer` | `getTrainers`, `decideTrainer` | **ada** `GET /trainer/all`, `GET /trainer/{id}/eval-detail`; **baru** `POST /trainer/{id}/verification` | `tb_lms_v3_trainer` |
| Sertifikat `/crpu/sertifikat` | `certApi.js` | **ada** `/lms-class/certificate/*`; **baru** `GET /certificate/issued`, `POST /certificate/external/{id}/verification` | `tb_course_certificate*`, `tb_lms_v3_certificate_issued`, `tb_lms_enrollment_external` |
| Tanda tangan `/crpu/tanda-tangan` | `signatureApi` | **ada** di modul tanda tangan (`tb_signature_management`); ⚠️ cek endpoint di service pemiliknya | `tb_signature_*` |
| Analytics `/crpu/analytics` | `AnalyticsPage` | **ada** `GET /lms-class/{id}/analytic/*`, `GET /vendor-dashboard/{id}/analytics/` | — |
| Unduhan `/crpu/unduhan` | `DownloadPage` | **ada** `/download-manager/*`, `/export/*` | — |
| Usulan → permintaan kursus `/crpu/usulan` (Fase 3) | `getCourseRequests`, `decideCourseRequest` | **ada** `/lms-course-request/*`, `/vendor-dashboard/course-request/*` (terima/tolak); disesuaikan status Fase 3 | `tb_lms_course_request` |

## 5. Superadmin

| Layar | Fungsi prototype | Endpoint |
|---|---|---|
| User & Role `/admin/user-role` | `accessApi.js` | service hak akses (`tb_privilege_*`); ⚠️ di luar `lms-service` |
| Sinkronisasi SAP `/admin/sinkronisasi` | `syncCertificates` | **baru** `POST /certificate/sap-sync` (menunggu integrasi IT) |
| Analytics, Unduhan | sama dengan Admin Corpu | **ada** |

## 6. Peserta

| Layar | Fungsi prototype | Endpoint | Tabel / service |
|---|---|---|---|
| Beranda `/belajar` | `getHomeCatalog`, `getMyEnrollments`, `getAchievements`, `getGrowthProfile` | **ada** `GET /learning-explore/course-recommendation/popular`, `/assignment`, `/setting/course-recommendation/*`, `GET /dashboard-learning/my-learning-course`, `GET /lms-dashboard/total-learning-hour`; **baru** `GET /learner/home` (agregasi baris personal) | enrollment, recommendation, class job function/family |
| Dialog minat | `saveInterests`, `aspirationRumpun` | **baru** `GET /learner/preferences`, `PUT /learner/interests`; aspirasi dari **service lain** (employee-service career-aspiration) | `tb_lms_v3_employee_interest`, `tb_lms_v3_learner_preference` |
| Jelajah `/belajar/jelajah` | `getCourses({learner})` + filter rumpun/fungsi/organisasi | **ada** `GET /learning-explore/course`; **ubah**: tambah filter `jobfam_id`, `job_function_id`, `group_master_id`, dan sembunyikan kelas privat yang tidak menargetkan peserta | course, class, taxonomy view |
| Detail kursus `/belajar/kursus/:id` | `getCourse`, `enroll`, `requestTopup` | **ada** `GET /lms-course/{id}`, `GET /lms-class/course/{id}`, `PUT /lms-class-activity/{id}/enrollment/{employee_id}`; **ada** `GET /lms-dashboard/wallet` | enrollment, wallet |
| Ruang belajar `/belajar/kelas/:id` | `submitPreTest`, `completeChapter`, `submitPostTest`, `submitEvaluation` | **ada** `/lms-class-activity/{id}/pretest`, `/chapter/{id}/progress`, `/chapter/{id}/complete`, `/posttest`, `/rating`, `/evaluation`, `/complete` | progress, test_employee, rate, evaluation |
| Perkembangan Saya `/belajar/perkembangan` | `getGrowthProfile`, `useAchievements`, `useMyCertificates` | **ada** `GET /lms-dashboard/total-learning-hour`, `GET /certificate/employee/{employeeId}`; **baru** `GET /learner/learning-hour/monthly`, `GET /learner/test-gains`, `GET /learner/competencies`; **service lain**: jabatan, riwayat jabatan, pendidikan, KPI (pms-service) | lihat [[02-flow-proses#P11. Perkembangan Saya]] |
| Tanda tangan saya | `MySignaturePage` | **ada** (modul tanda tangan) | `tb_signature_management` |

## 7. Spesifikasi ringkas endpoint baru utama

### `POST /lms-submission/{id}/decision`

```json
// request
{ "action": "revise",
  "notes": [ { "section": "course.objective", "sectionLabel": "Tujuan kursus", "text": "Tujuan belum terukur." } ],
  "reason": "" }
// 200
{ "status": "REVISION" }
// 400 bila status ≠ IN_REVIEW, notes kosong (revise), reason kosong (reject)
```

Efek `publish` dalam satu transaksi:
1. Buat/ubah `tb_lms_v3_course` (kursus baru) dari `payload.course`.
2. Buat `tb_lms_v3_class` + tabel anak (`class_jobfam`, `class_job_function`,
   `class_competency`, `class_target_rule`, `class_target_participant`,
   `class_certificate`, `class_trainer`, `class_media`) per kelas di
   `payload.classes`. Rincian harga/RAB ditulis ke tabel pengadaan lama
   (`tb_lms_class_lumpsum_v2`) dengan `lms_class_id` yang sama.
3. Set `content_status` per kelas (`READY` bila menyalin materi siap, selain itu
   `NOT_STARTED`/`IN_PROGRESS`).
4. Kelas CW/GW: tulis `tb_lms_wallet_request` (`PENDING`, tabel wallet lama)
   dan isi `tb_lms_v3_class.wallet_payment_status = PENDING`,
   `wallet_hold_amount`.
5. `tb_lms_v3_submission.status = PUBLISHED`, `lms_course_id` diisi, log ditulis.

### `PUT /lms-content/classes/{id}` dan `POST .../submit|confirm`

- `PUT`: simpan seluruh kerangka (pre-test, chapter berurutan, post-test,
  trainer). Ditolak bila peran Subcon dan `content_status = WAITING_VENDOR`
  atau `READY`. Setiap simpan oleh Vendor/Admin menulis `tb_lms_v3_content_log`
  dengan `summary` yang dibaca Subcon.
- `submit` (Subcon): validasi kelengkapan materi, lalu `WAITING_VENDOR`.
- `confirm` (Vendor/Admin): validasi kelengkapan, lalu `READY`.

### `GET /learner/home`

Satu panggilan untuk semua baris personal, supaya beranda tidak memanggil 10
endpoint.

```json
{ "position": { "title": "...", "jobfam_id": 6, "job_function_id": 12 },
  "interests": [6, 1],
  "rows": [
    { "key": "continue", "items": [ { "lms_enrollment_id": 1, "next_step": "Chapter 3" } ] },
    { "key": "assigned", "items": [ { "lms_course_id": 10, "note": "Ditugaskan Corpu · batas 15 Des 2026" } ] },
    { "key": "for_position", "items": [ { "lms_course_id": 11, "note": "Fungsi Pelayanan Terminal Peti kemas" } ] },
    { "key": "interest:6", "title": "Karena Anda tertarik pada Operasi Terminal", "items": [] }
  ] }
```

### `PUT /learner/interests`

```json
// request
{ "jobfam_ids": [6, 1], "source": "ASPIRATION", "skipped": false }
// 400 bila > 5 rumpun, atau kosong tanpa skipped
```

### `GET /learner/learning-hour/monthly?year=2026`

Mengembalikan 12 angka detik per bulan dari `vw_lms_learning_hour_monthly`
ditambah jam LMS lama, memakai rumus yang sama dengan
`learning-hour.repository.js` agar total sama dengan angka dashboard.

## 8. Checklist QA per aktor

| Aktor | Skenario minimum |
|---|---|
| Vendor | Ajukan kursus 4 langkah (draft tersimpan, isian kurang tampil per langkah) → kirim → terima revisi → perbaiki → kirim ulang; ajukan kelas baru di kursus terbit (data kursus terwarisi); review dan konfirmasi materi Subcon |
| Subcon | Lihat Tugas Saya; susun materi; kirim; tidak bisa mengubah setelah kirim; lihat ubahan Vendor |
| Admin Corpu Pusat | Review: terbitkan, minta revisi (≥1 catatan), tolak (alasan wajib); buat kursus langsung; putuskan pembayaran CW; verifikasi trainer eksternal |
| Admin Corpu Entitas | Hanya melihat entitas sendiri + turunan; tidak bisa memutuskan CW |
| Peserta | Pilih/lewati minat (terisi dari aspirasi); daftar kelas gratis, berbayar, butuh persetujuan, bertarget; belajar sampai sertifikat Kehadiran dan Kelulusan; Perkembangan Saya menampilkan data tanpa angka karangan |
| Superadmin | Kelola role; sinkronisasi SAP hanya oleh Superadmin |
