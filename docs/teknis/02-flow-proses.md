---
type: dokumentasi-teknis
tanggal: 2026-11-19
---

# 02. Flow proses

Bagian dari [[README|dokumentasi teknis]]. Setiap proses berisi: ringkasan
perubahan dari flow lama, flowchart, sequence diagram (bila melibatkan lebih
dari satu aktor/service), aturan validasi, dan fungsi prototype yang menjadi
acuan. Status dijelaskan rinci di [[03-status-dan-aturan-bisnis]].

> **Nama tabel (keputusan 2026-11-19):** modul yang diredesign memakai tabel
> baru `tb_lms_v3_*`; modul yang tidak diubah (BAST, wallet, learning credit,
> pengadaan, presensi) tetap memakai tabel lama. Bila dokumen ini menyebut
> tabel lama untuk modul redesign (mis. `tb_lms_class`, `tb_lms_enrollment`),
> artinya kondisi sekarang; padanan v3-nya ada di
> [[05-rekomendasi-struktur-tabel#Modul dan tabelnya]].

| No | Proses | Aktor | Prioritas |
|---|---|---|---|
| P1 | [[#P1. Pengajuan kursus baru]] | Vendor, Admin Corpu | 1 |
| P2 | [[#P2. Pengajuan kelas baru di kursus yang sudah terbit]] | Vendor, Admin Corpu | 1 |
| P3 | [[#P3. Admin Corpu membuat kursus atau kelas sendiri]] | Admin Corpu | 1 |
| P4 | [[#P4. Penyusunan materi (Subcon → Vendor)]] | Subcon, Vendor | 1 |
| P5 | [[#P5. Trainer]] | Vendor, Subcon, Admin Corpu | 1 |
| P6 | [[#P6. Pembayaran kelas dari wallet perusahaan]] | Admin Corpu, approver | 2 |
| P7 | [[#P7. Peserta mendaftar kelas]] | Peserta, Atasan/Admin Corpu | 2 |
| P8 | [[#P8. Peserta belajar sampai sertifikat]] | Peserta | 2 |
| P9 | [[#P9. Sertifikat: template, tanda tangan, verifikasi, SAP]] | Admin Corpu, pemilik tanda tangan, Superadmin | 3 |
| P10 | [[#P10. Beranda personal dan minat]] | Peserta | 2 |
| P11 | [[#P11. Perkembangan Saya]] | Peserta | 2 |
| P12 | [[#P12. Permintaan kursus Admin → Vendor (Fase 3)]] | Admin Corpu, Vendor | 1 (belum dibangun) |

---

## P1. Pengajuan kursus baru

**Lama:** wizard 6 langkah; data kelas tersebar di langkah 3–5; status tidak
jelas menunggu siapa; review lalu publikasi 3 langkah terpisah; revisi lewat
form terpisah (`tb_lms_class_revision_log` dengan ±40 kolom `revise_*`).

**Baru:** 4 langkah (Tentang kursus → Kelas dan jadwal → Materi → Periksa dan
kirim). Admin Corpu memeriksa di satu layar dengan tiga aksi: **Setujui dan
terbitkan**, **Minta revisi** (catatan per bagian), **Tolak**. Review dan
publikasi digabung.

```mermaid
flowchart TD
  A([Vendor: Ajukan kursus]) --> B["Langkah 1: Tentang kursus<br/>judul, rumpun jabatan, tingkat,<br/>dasar pembuatan, tujuan, deskripsi, silabus"]
  B --> C["Langkah 2: Kelas dan jadwal<br/>satu panel per kelas/batch"]
  C --> D["Langkah 3: Materi<br/>susun sendiri atau serahkan ke Subcon"]
  D --> E[Langkah 4: Periksa dan kirim]
  E --> F{Semua isian wajib lengkap?}
  F -- Tidak --> G["Tampilkan jumlah isian kurang<br/>per langkah"] --> B
  F -- Ya --> H[/Status IN_REVIEW<br/>menunggu Admin Corpu/]
  H --> I{Keputusan Admin Corpu}
  I -- Setujui dan terbitkan --> J["Buat kursus + kelas<br/>status PUBLISHED<br/>tampil di katalog"]
  I -- Minta revisi --> K["Status REVISION<br/>catatan menempel di bagiannya"]
  K --> L[Vendor memperbaiki bagian bercatatan] --> E
  I -- Tolak --> M["Status REJECTED<br/>alasan wajib, pengajuan ditutup"]
  J --> N["Materi kelas: lihat P4<br/>peserta sudah bisa mendaftar"]
```

```mermaid
sequenceDiagram
  autonumber
  actor V as Vendor
  participant FE as LMS Frontend
  participant L as lms-service
  participant DB as MySQL
  actor C as Admin Corpu

  V->>FE: Isi langkah 1–4 (draft tersimpan otomatis)
  loop setiap perubahan, debounce
    FE->>L: PUT /submissions/{id}/draft
    L->>DB: UPDATE tb_lms_v3_submission (payload draft)
  end
  V->>FE: Kirim ke Admin Corpu
  FE->>L: POST /submissions/{id}/submit
  L->>L: validasi isian wajib (missingForSubmission)
  L->>DB: status DRAFT/REVISION → IN_REVIEW, log
  L-->>C: notifikasi antrean review
  C->>FE: Buka layar review
  FE->>L: GET /submissions/{id}
  alt Setujui dan terbitkan
    C->>FE: Setujui dan terbitkan
    FE->>L: POST /submissions/{id}/decision {action: publish}
    L->>DB: INSERT/UPDATE tb_lms_v3_course, tb_lms_v3_class (+ atribut), status PUBLISHED
    L->>DB: tahan saldo wallet perusahaan bila CW/GW (P6)
  else Minta revisi
    C->>FE: catatan per bagian
    FE->>L: POST /submissions/{id}/decision {action: revise, notes[]}
    L->>DB: INSERT tb_lms_v3_submission_note, status REVISION
  else Tolak
    FE->>L: POST /submissions/{id}/decision {action: reject, reason}
    L->>DB: status REJECTED
  end
  L-->>V: notifikasi hasil + langkah berikutnya
```

**Aturan:**
- Isian wajib kursus: judul, rumpun jabatan, tingkat, sampul, dasar pembuatan,
  tujuan, hasil belajar (skill/knowledge/behaviour), deskripsi, silabus.
- Isian wajib kelas: lihat [[03-status-dan-aturan-bisnis#Isian wajib kelas]].
- Minta revisi wajib minimal satu catatan; tolak wajib alasan.
- Hanya status `IN_REVIEW` yang bisa diputuskan.
- Halaman status pengajuan selalu menampilkan **tahap, menunggu siapa, langkah
  berikutnya, riwayat** (`STATUS` di `src/data/rules.js`).

**Acuan prototype:** `createSubmission`, `saveSubmissionDraft`,
`submitSubmission`, `reviewDecision`, `missingForSubmission` (`src/data/api.js`,
`src/data/rules.js`); layar `NewCourseStart.jsx`, `SubmissionEditor.jsx`,
`SubmissionDetail.jsx`, `ReviewPage.jsx`.

---

## P2. Pengajuan kelas baru di kursus yang sudah terbit

**Lama:** wizard 6 langkah yang sama dengan kursus baru.
**Baru:** satu layar. Data kursus diwarisi dan tidak diisi ulang; Admin Corpu
hanya mereview bagian kelas.

```mermaid
flowchart TD
  A([Vendor: Ajukan kelas baru]) --> B[Pilih kursus yang sudah terbit]
  B --> C["Ringkasan kursus (hanya baca)<br/>+ panel kelas baru"]
  C --> D{"Kelas sebelumnya punya<br/>materi siap?"}
  D -- Ya --> E["Materi kelas terakhir disalin<br/>kelas langsung 'Materi siap'"]
  D -- Tidak --> F[Pilih: susun sendiri / serahkan ke Subcon]
  E --> G[Kirim] --> H[/IN_REVIEW: review bagian kelas saja/]
  F --> G
  H --> I{Admin Corpu}
  I -- Terbitkan --> J[Kelas PUBLISHED di kursus yang sama]
  I -- Revisi --> C
  I -- Tolak --> K[REJECTED]
```

**Aturan:** kelas baru mewarisi Subcon kelas sebelumnya; materi disalin hanya
dari kelas yang sudah `READY`.
**Acuan:** `createSubmission({type: 'CLASS'})`, `NewClassStart.jsx`.

---

## P3. Admin Corpu membuat kursus atau kelas sendiri

Admin Corpu Pusat/Entitas boleh membuat kursus/kelas tanpa melalui Vendor
(keputusan [[2026-11-13-crpu-akses-admin-penuh]]). Pengajuan buatan Admin
langsung terbit tanpa review; pengajuan buatan Vendor tidak bisa diterbitkan
langsung.

```mermaid
flowchart LR
  A([Admin Corpu: Buat kursus]) --> B[Editor yang sama dengan Vendor]
  B --> C{Isian wajib lengkap?}
  C -- Tidak --> B
  C -- Ya --> D["Terbitkan langsung<br/>publishDirect"]
  D --> E[PUBLISHED + riwayat 'Dibuat dan diterbitkan Admin Corpu']
```

**Acuan:** `publishDirect` (`api.js`), `AdminNewCourse.jsx`. Admin juga bisa
mengubah dan mengarsipkan kursus/kelas (`updateCourse`, `updateClass`,
`setArchived`).

---

## P4. Penyusunan materi (Subcon → Vendor)

**Lama:** status per chapter dan per tes (`vendor_status`, `subcon_status`:
`on_review`, `give_review`, `send_review`, `changed`, `confirmed`); halaman
chapter dan tes terpisah; bolak-balik Subcon–Vendor.

**Baru:** **satu status per kelas** dan satu halaman penyusun materi per kelas
(pre-test, chapter berurutan, post-test). Vendor boleh mengubah langsung lalu
mengonfirmasi; ubahan Vendor dicatat dan terlihat oleh Subcon.

```mermaid
flowchart TD
  A[Kelas terbit] --> B{Penyusun materi}
  B -- Serahkan ke Subcon --> C[/NOT_STARTED<br/>muncul di Tugas Saya Subcon/]
  B -- Susun sendiri --> V1[Vendor menyusun di editor yang sama]
  C --> D["Subcon menyusun: kerangka + isi<br/>simpan otomatis, bisa salin dari kelas lain"]
  D --> E[/IN_PROGRESS/]
  E --> F{Isian wajib lengkap?}
  F -- Tidak --> D
  F -- Ya --> G["Kirim ke Vendor<br/>materi terkunci untuk Subcon"]
  G --> H[/WAITING_VENDOR/]
  H --> I["Vendor memeriksa<br/>boleh mengubah langsung"]
  I --> J[Konfirmasi materi]
  V1 --> J
  J --> K[/READY: peserta bisa belajar/]
  I -. setiap ubahan .-> LOG[("log ubahan, terlihat Subcon")]
```

```mermaid
sequenceDiagram
  autonumber
  actor S as Subcon
  actor V as Vendor
  participant L as lms-service
  participant DB as MySQL
  S->>L: GET /content/classes?subcon_id=me
  L->>DB: tb_lms_class WHERE subcon_id AND content_status
  S->>L: PUT /content/classes/{id} (chapters, pre/post-test, trainer)
  L->>DB: upsert tb_lms_chapter, tb_lms_test, tb_lms_test_question(+option)
  L->>DB: content_status = IN_PROGRESS
  S->>L: POST /content/classes/{id}/submit
  L->>L: validasi kelengkapan
  L->>DB: content_status = WAITING_VENDOR, content_submitted_at
  V->>L: PUT /content/classes/{id} (ubah langsung)
  L->>DB: upsert + INSERT tb_lms_v3_content_log (diff)
  V->>L: POST /content/classes/{id}/confirm
  L->>DB: content_status = READY, content_confirmed_at
```

**Aturan:**
- Tenggat penyusunan = tanggal mulai kelas.
- Setelah dikirim, Subcon tidak bisa mengubah (⚠️ asumsi, belum dikonfirmasi).
- Peserta boleh mendaftar sejak kelas terbit; ruang belajar menampilkan
  "Materi sedang disiapkan" sampai `READY`.
- Kartu kursus menampilkan LH hanya bila materi `READY` ("LH menyusul").
- Kelas tanpa Subcon disusun Vendor; Admin Corpu juga bisa menyusun/mengubah
  materi semua kelas dalam cakupannya.

**Acuan:** `listContentClasses`, `saveContent`, `submitContent`,
`confirmContent`, `getContentCopy`; layar `ContentEditor.jsx`,
`ContentReviewList.jsx`. Keputusan: [[2026-11-13-alur-subcon-dan-trainer]].

---

## P5. Trainer

```mermaid
flowchart TD
  A([Vendor/Subcon: Tambah trainer]) --> B{Jenis}
  B -- Internal --> C["Cari pegawai (Employee Directory)"] --> D[/Aktif, langsung bisa dipakai/]
  B -- Eksternal --> E["Isi nama, kontak, profil,<br/>minimal 3 keahlian"] --> F[/PENDING: verifikasi Admin Corpu/]
  F --> G{Admin Corpu}
  G -- Setujui --> H[/VERIFIED, bisa dipakai/]
  G -- Tolak, alasan wajib --> I[/REJECTED/]
  D & H --> J["Dipilih di kelas<br/>satu kelas bisa banyak trainer"]
  J --> K["Riwayat mengajar + rating<br/>dari pertanyaan trainer di Evaluasi L1"]
```

**Aturan:** trainer eksternal diverifikasi **sekali**, bukan per kelas.
Trainer bisa dinonaktifkan.
**Keahlian (2026-12-22):** tanpa nilai 1–10; yang tampil adalah lama mengajar,
dihitung dari kelas yang sudah selesai (materi siap, tanggal selesai lewat, tidak
batal). Kelas masuk ke keahlian bila kompetensi atau fungsi jabatannya sesuai,
atau nama keahlian ada di judul kursus; satu kelas bisa masuk ke beberapa
keahlian. Trainer mengajukan perubahan keahlian dari Profil Saya, lalu Admin
Corpu Pusat atau Superadmin menyetujui atau menolak (alasan wajib). Vendor,
Subcon, dan Admin Corpu Pusat mengubah langsung, kecuali selama pengajuan
trainer masih menunggu.
**Keahlian otomatis (2026-12-22):** setelah kelas selesai, keahlian kelas yang
belum tercakup keahlian trainernya ditambahkan ke profil tanpa persetujuan, sekali
per kelas dan trainer. Sumbernya kompetensi kelas; bila kosong, fungsi jabatan,
lalu judul kursus. Kelas batal atau yang materinya belum siap tidak dihitung.
Pengajuan keahlian yang masih menunggu ikut memuat keahlian itu. Di BE: job harian.
**Tabel produk:** `tb_lms_v3_trainer` (ID dan data dari `tb_lms_trainer`,
ditambah profil dan verifikasi; data `tb_trainer` digabung),
`tb_lms_v3_trainer_competency` (keahlian tanpa nilai), `tb_lms_v3_trainer_jobfam`,
tabel baru untuk pengajuan keahlian (usulan `tb_lms_v3_trainer_skill_request`),
`tb_lms_v3_class_trainer`.
Lihat [[05-rekomendasi-struktur-tabel#5.4 Trainer]].
**Acuan:** `addTrainer`, `updateTrainer`, `decideTrainer`, `setTrainerActive`, `skillHours`, `addFinishedClassSkills`, `teachingAnalytics` (grafik Dashboard trainer: kelas dihitung pada bulan `endDate`), `requestSkillChange`, `decideSkillChange`;
layar `Trainers.jsx`, `TrainerProfile.jsx`, `TrainerDirectory.jsx`.

---

## P6. Pembayaran kelas dari wallet perusahaan

Kelas dengan metode bayar Corporate Wallet (CW) atau Group Wallet (GW) dibayar
perusahaan untuk peserta target. Keputusan:
[[2026-11-17-wallet-analytics-unduhan-tanda-tangan]].

```mermaid
flowchart TD
  A[Kelas terbit dengan CW/GW] --> B["Harga Vendor ditahan<br/>saldo tersedia = saldo − ditahan"]
  B --> C{Jenis wallet}
  C -- CW --> D[Admin Corpu Pusat memutuskan]
  C -- "GW dengan GH/DH" --> E[Salah satu approver GH atau DH]
  C -- "GW tanpa GH/DH" --> F[Admin Wallet]
  D & E & F --> G{Disetujui?}
  G -- Ya --> H["Saldo dipotong<br/>peserta target otomatis terdaftar"]
  G -- "Tidak, alasan wajib" --> I["Tahanan dilepas<br/>kelas 'Pembayaran ditolak'<br/>pendaftaran target ditutup"]
  I --> J[Admin mengganti wallet di Ubah kelas] --> B
```

**Aturan:** Corporate Wallet hanya dibuat/diubah Admin Corpu Pusat, entitasnya
otomatis PT Pelabuhan Indonesia (Persero). Jenis wallet tidak bisa diganti bila
sudah dipakai. Admin Corpu Entitas melihat status CW tanpa tombol keputusan.
**Tabel produk:** `tb_lms_wallet`, `tb_lms_wallet_admin`,
`tb_lms_wallet_request` (`status`, `status_gh`, `status_dh`),
`tb_lms_transaction`. **Acuan:** `src/data/opsApi.js` (`approvalSteps`,
`chargeClassWallet`, `decideWalletPayment`), `WalletPage.jsx`,
`WalletPayments.jsx`.

---

## P7. Peserta mendaftar kelas

**Lama:** 5 halaman sebelum mulai belajar.
**Baru:** detail kursus satu halaman; jadwal dipilih di halaman itu; daftar dan
bayar di satu panel.

```mermaid
flowchart TD
  A([Peserta: detail kursus]) --> B[Pilih kelas/batch]
  B --> C{Kelas terbuka untuk peserta?}
  C -- "Tidak (privat, bukan target)" --> X[Tidak tampil / ditolak]
  C -- Ya --> D{Sudah terdaftar? Kuota penuh?}
  D -- Ya --> X2[Pesan jelas, tombol nonaktif]
  D -- Tidak --> E{Peserta target dan dibayar CW/GW?}
  E -- Ya --> E1{Pembayaran wallet disetujui?}
  E1 -- Belum --> E2["'Anda terdaftar otomatis setelah<br/>pembayaran disetujui'"]
  E1 -- Ya --> OK
  E -- Tidak --> F{Harga > 0?}
  F -- Tidak --> G
  F -- Ya --> H{Saldo wallet pribadi/grup cukup?}
  H -- Tidak --> I["Minta top up<br/>disetujui Admin Corpu"]
  H -- Ya --> J[Saldo dipotong] --> G
  G{Kelas butuh persetujuan?}
  G -- Ya --> K[/PENDING_APPROVAL/]
  K --> L{Atasan / Admin Corpu}
  L -- Setuju --> OK
  L -- Tolak --> R[/REJECTED/]
  G -- Tidak --> OK[/ONGOING: masuk ruang belajar/]
```

**Aturan:** kelas `isPublic = false` hanya terlihat oleh pegawai target
(individu, organisasi/grup, jabatan). Pesan setelah daftar menyesuaikan status
materi ("Materi sedang disiapkan" bila belum `READY`).
**Acuan:** `enroll`, `requestTopup`, `decideEnrollment`, `decideTopup`;
layar `CourseDetail.jsx`, `Approvals.jsx`.

---

## P8. Peserta belajar sampai sertifikat

```mermaid
flowchart LR
  A[Ruang belajar] --> B{Ada pre-test?}
  B -- Ya --> C[Pre-test sekali] --> D
  B -- Tidak --> D[Chapter berurutan<br/>video, artikel, dokumen, link, kuis]
  D --> E{Semua chapter selesai?}
  E -- Belum --> D
  E -- Ya --> F{Ada post-test?}
  F -- Ya --> G["Post-test<br/>maks 3 percobaan"] --> H
  F -- Tidak --> H["Penilaian: rating + Evaluasi Level 1<br/>satu form"]
  H --> I[/COMPLETED/]
  I --> J[Sertifikat Kehadiran]
  I --> K{"Lulus semua tes yang<br/>punya batas nilai?"}
  K -- Ya --> L[Sertifikat Kelulusan]
  K -- Tidak --> M[Tampilkan syarat yang belum terpenuhi]
```

```mermaid
sequenceDiagram
  autonumber
  actor P as Peserta
  participant L as lms-service
  participant DB as MySQL
  P->>L: POST /enrollments/{id}/pre-test (jawaban)
  L->>DB: tb_lms_test_employee, tb_lms_test_answer
  loop setiap chapter
    P->>L: POST /enrollments/{id}/chapters/{chapterId}/progress (time_track)
    L->>DB: upsert tb_lms_chapter_progress (time_track, is_finished)
  end
  P->>L: POST /enrollments/{id}/post-test
  L->>DB: score, is_passed (threshold_score), percobaan ke-n
  P->>L: POST /enrollments/{id}/evaluation (rating, L1)
  L->>DB: tb_lms_rate, tb_lms_evaluation
  L->>L: cek syarat selesai dan kelulusan
  L->>DB: enrollment COMPLETED, completedAt, learning_hour
  L->>DB: INSERT tb_lms_v3_certificate_issued (kehadiran/kelulusan)
```

**Aturan:** lihat [[03-status-dan-aturan-bisnis#Kelulusan dan sertifikat]].
**Acuan:** `submitPreTest`, `completeChapter`, `submitPostTest`,
`submitEvaluation`, `buildSteps`; layar `Classroom.jsx`.

---

## P9. Sertifikat: template, tanda tangan, verifikasi, SAP

```mermaid
flowchart TD
  subgraph Template
    T1[Admin Corpu membuat template] --> T2["Editor komponen: teks, data dinamis,<br/>logo, QR, tanda tangan"]
    T2 --> T3[Terbitkan versi template]
  end
  subgraph TandaTangan["Tanda tangan"]
    S1[Admin Corpu mengundang pemilik] --> S2[Pemilik mengunggah tanda tangan + PIN]
    S2 --> S3[Tanda tangan aktif, dipakai template]
  end
  subgraph Terbit
    E1[Peserta memenuhi syarat] --> E2["Sertifikat terbit memakai<br/>versi template saat itu (dikunci)"]
  end
  subgraph Eksternal["Sertifikat dari luar LMS"]
    X1[Pegawai mengunggah sertifikat] --> X2{Admin Corpu verifikasi}
    X2 -- Ya --> X3[Terverifikasi, masuk CV]
    X2 -- Tidak --> X4[Ditolak + alasan]
  end
  T3 --> E2
  S3 --> T2
  E2 --> Q["Antrean sinkronisasi SAP<br/>⚠️ menunggu integrasi IT"]
```

**Aturan:** desain sertifikat yang sudah terbit tidak berubah walau template
diubah (versi dikunci). Status sertifikat: Diterbitkan → Segera kadaluarsa →
Kadaluarsa. Sinkronisasi SAP hanya oleh Superadmin.
**Tabel produk:** `tb_course_certificate` (template, `category`,
`signer_type`), `tb_course_certificate_layout` (`layout_data` JSON),
`tb_lms_class_certificate` (sertifikat per kelas),
`tb_signature_management` (+ `_changes`, `_access_history`,
`tb_signature_token`), `tb_lms_enrollment_external` (sertifikat luar).
**Acuan:** `src/data/certApi.js`, `src/modules/certificate/*`,
`src/modules/signature/*`.

---

## P10. Beranda personal dan minat

```mermaid
flowchart TD
  A([Peserta membuka beranda]) --> B{Sudah pernah memilih minat?}
  B -- Belum --> C["Dialog minat: rumpun jabatan<br/>diisi awal dari aspirasi karyawan"]
  C --> D{Simpan / Lewati}
  D --> E[Simpan preferensi]
  B -- Sudah --> F
  E --> F[Susun baris beranda]
  F --> R1[Lanjutkan belajar: enrollment ONGOING/COMPLETED]
  F --> R2["Wajib untuk Anda: target peserta + mandatory"]
  F --> R3["Untuk jabatan Anda: kelas dengan fungsi jabatan sama,<br/>lalu rumpun sama, + kurasi 'Kemampuan saat ini'"]
  F --> R4["Karena Anda tertarik pada {rumpun}: maks 3 baris"]
  F --> R5[Karena Anda menyelesaikan …: tingkat berikutnya di rumpun sama]
  F --> R6["Kursus Pilihan / Wajib / Fundamental / Rekomendasi (kurasi)"]
  F --> R7[Belajar singkat ≤ 2 jam, Baru, Populer, Jelajah per rumpun]
```

```mermaid
sequenceDiagram
  autonumber
  actor P as Peserta
  participant L as lms-service
  participant E as employee-service
  participant DB as MySQL
  P->>L: GET /learner/preferences
  L->>DB: tb_lms_v3_learner_preference, tb_lms_v3_employee_interest
  alt belum pernah memilih
    L->>E: GET aspirasi pegawai
    E->>DB: tb_employee_aspiration_jobfam, tb_career_aspiration → tb_job_function_position_master → tb_job_function.jobfam_id
    L-->>P: usulan rumpun dari aspirasi
  end
  P->>L: PUT /learner/interests {jobfam_ids[], source}
  L->>DB: replace tb_lms_v3_employee_interest, onboarded_at
  P->>L: GET /learner/home
  L->>DB: enrollment, target, recommendation, class_job_function/family
```

**Aturan:** maksimal 5 minat. Minat = rumpun jabatan (`tb_jobfam`). Baris
kosong disembunyikan. Jabatan pegawai = `tb_employee` → posisi →
`tb_job_function_position_master` → fungsi dan rumpun.
**Acuan:** `growthApi.js` (`saveInterests`, `aspirationRumpun`),
`growth.js` (`coursesForPosition`, `coursesFor`), `LearnerHome.jsx`,
`InterestPicker.jsx`.

---

## P11. Perkembangan Saya

Menu Sertifikat digabung dengan analitik diri. Semua angka diambil dari data
yang ada; fitur tanpa sumber data menampilkan catatan.

| Tab | Isi | Sumber data | Status |
|---|---|---|---|
| Ringkasan | LH tahun ini, LH per bulan, kursus selesai, peningkatan pre→post, sertifikat berlaku, riwayat kursus | `tb_lms_chapter_progress`, `tb_lms_enrollment`, `tb_lms_test_employee`, sertifikat | Bisa |
| Jabatan | Jabatan sekarang (kelas jabatan, unit, rumpun, fungsi), riwayat jabatan, kursus untuk jabatan | `tb_employee`, `tb_position_master_v2`, `tb_employee_definitive_position_history`, `tb_lms_class_job_function` | Bisa; jalur karier ⚠️ tidak ada sumber |
| Kompetensi | Kompetensi dari kelas yang selesai, hasil asesmen | `tb_lms_class_competency`, `tb_competency_assessment_result` | Bisa; level keahlian ⚠️ tidak ada sumber |
| KPI | Target dan realisasi per periode | `kpi_v3`, `kpi_target_v3`, `kpi_realization_v3` | Bisa; KPI ↔ kursus ⚠️ tidak ada sumber |
| Sertifikat | Sertifikat LMS dan luar LMS | sertifikat terbit, `tb_lms_enrollment_external` | Bisa |
| CV | Profil, riwayat jabatan, pendidikan, pelatihan, kompetensi, sertifikat; cetak PDF | `employee-service` + LMS | Bisa |

**Acuan:** `MyGrowth.jsx`, `growth.js`, `growthApi.js` (`PENDING_SOURCES`).
Rincian data: [[analisis-data-staging-perkembangan]].

---

## P12. Permintaan kursus Admin → Vendor (Fase 3)

Disetujui, **belum dibangun**. Usulan dari peserta dihapus; Admin Corpu Pusat
dan Entitas meminta kursus ke Vendor.

```mermaid
flowchart LR
  A([Admin Corpu: buat permintaan]) --> B["Judul, rumpun, kebutuhan,<br/>target peserta, Vendor tujuan"]
  B --> C[/SENT: menunggu Vendor/]
  C --> D{Vendor}
  D -- Terima --> E[Vendor membuat pengajuan dari permintaan<br/>data permintaan terisi otomatis] --> F[P1]
  D -- Tolak + alasan --> G[/DECLINED/]
  F --> H[/FULFILLED saat kursus terbit/]
```

Tabel: `tb_lms_v3_course_request` (status `SENT`, `ACCEPTED`, `DECLINED`,
`FULFILLED`, `CANCELLED`), data lama dari `tb_lms_course_request`. Status
`ACCEPTED`/`REJECTED` di `tb_lms_course` lama adalah jawaban Vendor atas
permintaan Admin (keputusan 2026-11-19)
([[05-rekomendasi-struktur-tabel#5.1 Pengajuan dan permintaan]]).
⚠️ Isian permintaan dirinci saat Fase 3.
