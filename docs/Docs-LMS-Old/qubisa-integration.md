# Integrasi Qubisa (Open API) — Alur End-to-End

> Snapshot kode per 15 Okt 2026. Sumber: `BE/lms-service` (`lmsExternalCourse.service.js`, `lmsExternalClass.service.js`, `lmsEnrollment.service.js`) dan `FE/lms-v2-frontend` (`Modules/ExternalCourse`, `Modules/NewDashboard`).
> Versi interaktif: [qubisa-integration.html](./qubisa-integration.html)
>
> Dokumen ini menggantikan `Qubisa_Integration_Overview.md` di root repo. Dokumen lama itu tidak akurat: misalnya disebutkan LMS memanggil API Qubisa saat user mencari kursus, padahal katalog diambil dari database hasil sinkronisasi.

## Daftar Isi

1. [Ringkasan](#1-ringkasan)
2. [Aktor & Komponen](#2-aktor--komponen)
3. [Konfigurasi Integrasi](#3-konfigurasi-integrasi)
4. [Alur End-to-End (8 Fase)](#4-alur-end-to-end-8-fase)
5. [Sequence Diagram](#5-sequence-diagram)
6. [Kontrak API](#6-kontrak-api)
7. [Status & Pemetaan Data](#7-status--pemetaan-data)
8. [Logging & Monitoring](#8-logging--monitoring)
9. [Temuan & Risiko](#9-temuan--risiko)
10. [Checklist Uji End-to-End](#10-checklist-uji-end-to-end)

---

## 1. Ringkasan

Qubisa adalah penyedia kursus eksternal yang terhubung ke LMS lewat **Open API**. Di LMS, Qubisa terdaftar sebagai **subcon**. Kursus Qubisa ditandai dengan `LmsCourse.is_open_api = 1` dan diberi label **"Open API - Qubisa"** di tabel pengadaan.

Pembagian tanggung jawab:

| Bagian | Di mana terjadi |
|---|---|
| Katalog kursus & kelas | Qubisa (diambil LMS lewat sinkronisasi) |
| Konfigurasi kelas, target peserta, wallet, sertifikat | LMS (oleh Corpu) |
| Approval pengadaan & publikasi | LMS (alur pengadaan v2 yang sama dengan kursus vendor) |
| Pendaftaran & pembayaran peserta | LMS mendaftarkan peserta ke Qubisa (`registerParticipant`) |
| **Materi & proses belajar** | **Qubisa** (peserta diarahkan lewat SSO) |
| Nilai, jam belajar, status selesai | Qubisa mengirim balik ke LMS (`POST /lms-external-class/result`) |
| Sertifikat, learning hour, dashboard | LMS |

**Satu kalimat:** Corpu menyinkronkan katalog Qubisa, lalu mengonfigurasi dan menerbitkan kursus di LMS. Setelah itu peserta mendaftar di LMS, belajar di Qubisa lewat SSO, dan Qubisa mengirim hasil belajar kembali ke LMS untuk menandai kursus selesai.

---

## 2. Aktor & Komponen

### Aktor

| Aktor | Peran |
|---|---|
| **Corpu / Admin LMS** | Sinkronisasi katalog, konfigurasi kursus & kelas, pengajuan, publikasi, monitoring log |
| **Stakeholder / Manager** | Approval pengadaan (tahap `waiting stakeholder`) |
| **Peserta (Karyawan)** | Mendaftar, belajar di Qubisa, menerima sertifikat & learning hour |
| **Approver enrollment** | Admin/PIC, Admin Wallet, Atasan (jika kelas memerlukan approval) |
| **Qubisa** | Penyedia katalog & materi, menerima pendaftaran, mengirim hasil belajar |

### Halaman FE (lms-v2-frontend)

| Route | Komponen | Fungsi |
|---|---|---|
| `/external-course` | `NewExternalCourse.jsx` (`SyncTab`, `NewCourseTab`, `OldCourseTab`) | Daftar kursus Qubisa & tombol sinkronisasi |
| `/external-course/detail-kursus/:courseId` | `DetailKursusPage.jsx` → `DetailKursus2–5.jsx` | Form konfigurasi kursus & kelas (bertahap), simpan draft / ajukan, publish |
| `/list-kursus-diajukan` | `ListKursusDiajukan.jsx` | Daftar kursus yang sudah diajukan (badge **Qubisa**) |
| `/log-external-course` | `LogExternalCourse.jsx` | Log integrasi (request/response ke Qubisa) |
| Halaman pengadaan Corpu | `ProcurementCourseTable.jsx` | Label "Open API - Qubisa" vs "Internal" |
| Aktivitas kelas peserta | `ClassActivity.jsx`, `LinkContentType.jsx` | Melewati pre/post test LMS, tombol **Play** → SSO ke Qubisa |

### Endpoint lms-service

Prefix: `/lms-external-course` dan `/lms-external-class`.

| Method & Path | Auth | Fungsi |
|---|---|---|
| `POST /lms-external-course/synchronize` | kmsMiddleware | Tarik katalog dari Qubisa |
| `GET /lms-external-course/get-all` | kmsMiddleware | Daftar kursus eksternal |
| `GET /lms-external-course/get-detail` | kmsMiddleware | Detail kursus + daftar kelas **live** dari Qubisa |
| `PUT /lms-external-course/update` | kmsMiddleware | Simpan konfigurasi (draft / waiting corpu) |
| `PUT /lms-external-course/publish` | kmsMiddleware | Publikasikan kursus & kelas |
| `GET /lms-external-course/get-integration-log` | kmsMiddleware | Log integrasi |
| `GET /lms-external-course/get-result` | kmsMiddleware | Daftar hasil callback |
| `GET /lms-external-course/learning-hour` | kmsMiddleware | Unduh award/learning hour karyawan |
| `GET /lms-external-course/export-course-published` | kmsMiddleware | Export kursus terbit (.xlsx) |
| `POST /lms-external-class/participant` | kmsMiddleware | Daftarkan peserta ke Qubisa |
| `POST /lms-external-class/direct-subcon` | kmsMiddleware | SSO: ambil `redirectURL` ke Qubisa |
| `GET /lms-external-class/chapter/get-by-class` | kmsMiddleware | Tarik chapter kelas dari Qubisa |
| `POST /lms-external-class/update-data-subcon` | kmsMiddleware | Kirim kompetensi/job family/job function ke Qubisa |
| `POST /lms-external-class/result` | ⚠️ **tidak ada** (middleware dikomentari) | **Callback dari Qubisa**: hasil belajar peserta |
| `POST /lms-external-class/validation-order` | ⚠️ **tidak ada** (middleware dikomentari) | **Dipanggil Qubisa**: validasi `orderId` |

### Tabel utama

| Tabel / Model | Isi |
|---|---|
| `LmsExternalIntegrasiService` | Konfigurasi URL API Qubisa per `subcon_id` + `type`, termasuk kredensial (`authorization`) |
| `LmsExternalIntegrasiLog` | Log setiap request/response integrasi |
| `LmsExternalCourse` (+ `LmsExternalCourseImage`) | Kursus hasil sinkronisasi (`external_course_id` = ID di Qubisa, `tb_lms_course_id` = ID di LMS) |
| `LmsExternalClass` (+ `Chapter`, `Competency`, `Jobfam`, `Jobfunction`, `TargetParticipant`, `Trainer`, `Certificate`, `Image`, `Doc`) | Kelas Qubisa & konfigurasinya (`external_class_id` = ID di Qubisa, `tb_lms_class_id` = ID di LMS) |
| `LmsCourse` (`is_open_api = 1`), `LmsClass`, `LmsChapter` | Representasi kursus Qubisa di LMS |
| `LmsEnrollment`, `LmsTest`, `LmsTestEmployee`, `LmsChapterProgress`, `LmsClassCertificate` | Pendaftaran & hasil belajar peserta |

---

## 3. Konfigurasi Integrasi

URL API Qubisa **tidak** disimpan di `.env`. Semua URL disimpan di tabel `LmsExternalIntegrasiService`, satu baris per `subcon_id` + `type`.

| `type` | Dipakai di | Kegunaan |
|---|---|---|
| `getTokenSynchronize` | Semua call | Ambil access token. Kolom `authorization` berisi `{ userName, password }` |
| `listCourses` | Sinkronisasi | Daftar kursus |
| `listClassByCourse` | Detail kursus | Daftar kelas per kursus |
| `listChapterByClass` | Konfigurasi kelas | Daftar chapter per kelas |
| `updateDataCourseClass` | Konfigurasi kelas | Kirim kompetensi, job family, job function ke Qubisa |
| `registerParticipant` | Enrollment | Daftarkan peserta (beserta harga & orderId) |
| `loginSso` | Mulai belajar | Ambil `redirectURL` SSO untuk peserta |

**Pola autentikasi (sama untuk semua call):**

1. `POST {getTokenSynchronize.service}` dengan header `Authorization: Basic base64(userName:password)`.
2. Ambil `response.data.data.accessToken`.
3. Panggil API tujuan dengan header `Authorization: Bearer {accessToken}`.

Token diminta ulang di setiap call (tidak di-cache).

**Yang perlu disiapkan saat onboarding Qubisa (atau subcon Open API lain):**

- [ ] Data subcon Qubisa ada di `tb_subcon` dan muncul di `GET /lms-external-course/subcon/get-all`.
- [ ] 7 baris `LmsExternalIntegrasiService` untuk subcon tersebut, dengan URL environment yang benar (staging/production).
- [ ] Kredensial di kolom `authorization` dari baris `getTokenSynchronize`.
- [ ] Qubisa diberi URL callback LMS: `POST {LMS_SERVICES}/lms-external-class/result` dan `POST {LMS_SERVICES}/lms-external-class/validation-order`.
- [ ] Role Corpu memiliki permission `SYNC_EXTERNAL_COURSE`, `VIEW_EXTERNAL_COURSE_LIST`, `VIEW_EXTERNAL_COURSE_DETAIL`, `EXPORT_EXTERNAL_COURSE`.

---

## 4. Alur End-to-End (8 Fase)

### Fase 1 — Sinkronisasi katalog

**Aktor:** Corpu · **Halaman:** `/external-course` (tab Sinkronisasi) · **Endpoint:** `POST /lms-external-course/synchronize`

1. Corpu memilih subcon (Qubisa) dan klik **Sinkronisasi**.
2. lms-service mengambil token (`getTokenSynchronize`) lalu memanggil `listCourses`.
3. Untuk setiap kursus dari Qubisa (`courseId`):
   - **Belum ada** di `LmsExternalCourse`: dibuat baru dengan `status = "synchronized"` dan `is_new = 1`, lalu gambar disimpan ke `LmsExternalCourseImage`.
   - **Sudah ada dan masih `synchronized`**: data diperbarui (judul, deskripsi, outline, gambar, dll.).
   - **Sudah ada dan sudah dikonfigurasi** (status lain): **tidak diubah**.
4. Hasil dicatat di `LmsExternalIntegrasiLog` (type `token` dan `synchronize`, status `SUKSES`/`GAGAL`).

Data yang diambil: `title`, `objective`, `fundamental`, `description`, `outline`, `procurementNote`, `expectedResults.{skill,knowledge,behavior}`, `coverImage`, `courseImages[]`, `lowestPrice`, `highestPrice`, `startClass`, `endClass`.

### Fase 2 — Review & konfigurasi kursus

**Aktor:** Corpu · **Halaman:** `/external-course/detail-kursus/:courseId` → `detail-kursus2…5`

1. **Lihat detail** (`GET /lms-external-course/get-detail`). Jika kursus masih `synchronized`, daftar kelas diambil **live** dari Qubisa (`listClassByCourse`). Field kelas yang tersedia antara lain: `classId`, `name`, `startDate`, `endDate`, `subconPrice`, `catalogPrice`, `minParticipant`, `maxParticipant`, `method`, `tier`, `isPreTest`, `isPostTest`, `linkClass`, `competency`, `jobFamily`, `jobFunction`, `picName/Email/Contact`, `wallet`.
2. **Konfigurasi** per kelas di form bertahap: wallet, target peserta (employee/position/group), trainer, sertifikat, kompetensi, job family, job function, gambar, dokumen.
3. **Simpan** (`PUT /lms-external-course/update`):
   - **Simpan Draft**: `status = "draft"`.
   - **Ajukan**: `status = "waiting corpu"`. Pada status ini lms-service **membuat representasi LMS**:
     - `LmsCourse` dengan `is_open_api = 1` dan `status = "waiting corpu"`.
     - `LmsClass` per kelas (wallet, tanggal, `max_participant`, default 999999).
     - Relasi `LmsExternalClass.tb_lms_class_id` dan `LmsExternalCourse.tb_lms_course_id`.
     - Kompetensi, job family/function, gambar, dokumen, trainer, dan sertifikat kelas.
4. **Chapter** diambil dari Qubisa (`GET /lms-external-class/chapter/get-by-class` → `listChapterByClass`), lalu disimpan ke `LmsExternalClassChapter` dan dibuat `LmsChapter`.
5. **Data balik ke Qubisa** (`POST /lms-external-class/update-data-subcon` → `updateDataCourseClass`): kompetensi, job family, dan job function hasil mapping LMS dikirim ke Qubisa.
6. Target peserta di-sync ke LMS via `PUT /lms-class/:id/target-participant/bulk/revision`.

### Fase 3 — Approval pengadaan

**Aktor:** Corpu → Stakeholder · **Halaman:** Course Management / Procurement (label "Open API - Qubisa")

Kursus Qubisa memakai **alur pengadaan v2 yang sama** dengan kursus vendor (`corpuProcurementStatusLmsCourseService`):

`waiting corpu` → (`waiting shregap`) → `waiting stakeholder` → `proposal accepted`

> Belum ada notifikasi di alur ini. Lihat rekomendasi `LMS_COURSE_NEED_STAKEHOLDER_APPROVAL` dan `LMS_COURSE_PROPOSAL_ACCEPTED` di [notification-trigger-mapping.md](./notification-trigger-mapping.md).

### Fase 4 — Publikasi

**Aktor:** Corpu · **Halaman:** `detail-kursus5` (tombol **Publish** muncul saat status `proposal accepted`) · **Endpoint:** `PUT /lms-external-course/publish`

Dalam satu transaksi, status diubah menjadi `published` pada:
`LmsExternalCourse`, semua `LmsExternalClass`, `LmsCourse`, dan semua `LmsClass` kursus tersebut.

Setelah ini kursus tampil di **Learning Explore** seperti kursus lain (data diambil dari DB LMS, bukan live dari Qubisa).

### Fase 5 — Pendaftaran peserta

**Aktor:** Peserta (+ approver bila diperlukan) · **Halaman:** Explore → detail kelas → checkout

1. Peserta mendaftar. `createLmsEnrollmentService` membuat `LmsEnrollment` (`status = "ONGOING"`), serta approval Admin/PIC, wallet, atau atasan bila diperlukan (`PENDING`).
2. Karena `LmsCourse.is_open_api == 1`, lms-service memanggil dirinya sendiri: `POST /lms-external-class/participant` dengan `{ class_id, user_id: res.locals.user_id, course_id }`.
3. `createParticipantService` membuat `orderId` lalu memanggil Qubisa `registerParticipant`:

   ```
   orderId = {lms_course_id}-{lms_class_id}-{DDMMYY}-{employee_number}
   ```

   Payload: `email`, `phone`, `fullname`, `position`, `workUnit`, `subWorkUnit`, `employeeId` (employee_id LMS), `courseId` & `classId` (ID Qubisa), `amount` (= `subcon_price` kelas), `orderId`.
4. Qubisa dapat memanggil balik `POST /lms-external-class/validation-order` dengan `{ order_id }`. LMS mem-parsing `order_id`, mencari kelas dan karyawan, lalu mengembalikan data peserta dan `amount`.

> ⚠️ Pendaftaran ke Qubisa dilakukan **langsung saat enrollment dibuat**, sebelum approval selesai dan sebelum transaksi DB di-commit. Lihat [Temuan #4](#9-temuan--risiko).

### Fase 6 — Belajar di Qubisa

**Aktor:** Peserta · **Halaman:** Dashboard → aktivitas kelas (`ClassActivity.jsx`)

1. Untuk kelas `is_open_api`, **pre-test & post-test LMS dilewati**. Peserta langsung diarahkan ke chapter pertama.
2. Chapter Qubisa bertipe link. `LinkContentType.jsx` menampilkan tombol **Play** (bukan "Lihat Materi").
3. Klik **Play** → `POST /lms-external-class/direct-subcon { class_id }` → lms-service memanggil Qubisa `loginSso` dengan data peserta (`employeeId`, `fullname`, `email`, `phone`, `workUnit`, `subWorkUnit`, `position`, `callbackUrl = LmsExternalClass.url`).
4. Qubisa mengembalikan `redirectURL`, lalu FE membukanya di **tab baru**. Peserta belajar di Qubisa, termasuk pre/post test milik Qubisa.

> Selama belajar, LMS **tidak** menerima progres per chapter. Progres hanya diperbarui saat callback hasil (Fase 7).

### Fase 7 — Kursus selesai (callback hasil)

**Aktor:** Qubisa → LMS · **Endpoint:** `POST /lms-external-class/result`

Payload dari Qubisa:

```json
{
  "employee_id": 12345,      // employee_id LMS (dikirim LMS saat registerParticipant / loginSso)
  "course_id": 678,          // external_course_id (ID Qubisa)
  "class_id": 910,           // external_class_id (ID Qubisa)
  "learning_hour": 4,
  "pre_test": 70,            // boleh null
  "post_test": 90            // boleh null
}
```

Yang dilakukan LMS dalam satu transaksi:

| # | Aksi | Detail |
|---|---|---|
| 1 | Cari kelas | `LmsExternalClass` berdasarkan `external_class_id`, lalu ke `LmsClass` via `tb_lms_class_id` |
| 2 | ⚠️ Tutup kelas | `LmsClass.status = "closed"` (untuk **seluruh kelas**, lihat Temuan #2) |
| 3 | Enrollment | Bila belum ada: buat `LmsEnrollment` baru. Bila sudah ada: update. Hasilnya `progress = 100`, `status = "COMPLETED"`, `learning_hour`, `certificate_generatedAt = now` |
| 4 | Nilai | Buat/update `LmsTest` (pre & post, `threshold_score = 100`) dan `LmsTestEmployee` (`score`, `is_passed = score >= 80`) |
| 5 | Progres chapter | `LmsChapterProgress` untuk setiap chapter (`is_finished = 1`, `is_external = 1`) |
| 6 | Sertifikat | Salin `LmsExternalClassCertificate` → `LmsClassCertificate` |
| 7 | Log | `LmsExternalIntegrasiLog` dengan service `/lms-external-class/result` |

### Fase 8 — Pasca selesai

- **Sertifikat** tersedia di dashboard peserta (`certificate.service`, kolom `external_course_certificate`).
- **Learning hour** dari Qubisa masuk ke `LmsEnrollment.learning_hour` dan dihitung di dashboard learning hour / award (`GET /lms-external-course/learning-hour`).
- **Analitik**: `is_open_api` ikut di laporan analytics & export kursus terbit.
- **Monitoring**: Corpu memantau semua request/response di `/log-external-course`.
- Belum ada notifikasi ke peserta. Lihat rekomendasi `LMS_CLASS_COMPLETED` di mapping notifikasi.

---

## 5. Sequence Diagram

```mermaid
sequenceDiagram
    autonumber
    actor C as Corpu
    actor S as Stakeholder
    actor P as Peserta
    participant FE as LMS FE
    participant BE as lms-service
    participant Q as Qubisa

    rect rgb(239,246,255)
    Note over C,Q: Fase 1 — Sinkronisasi
    C->>FE: Klik Sinkronisasi
    FE->>BE: POST /lms-external-course/synchronize
    BE->>Q: getTokenSynchronize (Basic)
    Q-->>BE: accessToken
    BE->>Q: listCourses (Bearer)
    Q-->>BE: daftar kursus
    BE->>BE: upsert LmsExternalCourse (synchronized)
    end

    rect rgb(240,253,244)
    Note over C,Q: Fase 2–4 — Konfigurasi, approval, publikasi
    C->>FE: Buka detail kursus
    FE->>BE: GET /get-detail
    BE->>Q: listClassByCourse
    C->>FE: Isi konfigurasi & Ajukan
    FE->>BE: PUT /update (waiting corpu)
    BE->>BE: buat LmsCourse(is_open_api=1), LmsClass
    BE->>Q: listChapterByClass / updateDataCourseClass
    S->>FE: Approve (waiting stakeholder → proposal accepted)
    C->>FE: Publish
    FE->>BE: PUT /publish → semua status published
    end

    rect rgb(255,251,235)
    Note over P,Q: Fase 5–6 — Daftar & belajar
    P->>FE: Daftar kelas
    FE->>BE: createLmsEnrollment
    BE->>Q: registerParticipant (orderId, amount)
    Q->>BE: POST /validation-order (order_id)
    BE-->>Q: data peserta & amount
    P->>FE: Klik Play
    FE->>BE: POST /direct-subcon
    BE->>Q: loginSso
    Q-->>BE: redirectURL
    FE-->>P: buka Qubisa (tab baru)
    P->>Q: Belajar, pre/post test
    end

    rect rgb(254,242,242)
    Note over P,Q: Fase 7 — Selesai
    Q->>BE: POST /lms-external-class/result
    BE->>BE: Enrollment COMPLETED, nilai, progres, sertifikat
    P->>FE: Lihat sertifikat & learning hour
    end
```

---

## 6. Kontrak API

### 6.1 Outbound (LMS → Qubisa)

URL dari `LmsExternalIntegrasiService.service`. Semua call memakai `POST` dan header `Authorization: Bearer {token}`, kecuali pengambilan token.

| `type` | Request body | Response yang dipakai LMS |
|---|---|---|
| `getTokenSynchronize` | `{}` + header `Authorization: Basic …` | `data.accessToken` |
| `listCourses` | `{}` | `data[]`: `courseId`, `title`, `objective`, `fundamental`, `description`, `outline`, `procurementNote`, `expectedResults`, `coverImage`, `courseImages[]`, `lowestPrice`, `highestPrice`, `startClass`, `endClass` |
| `listClassByCourse` | `{ courseId }` | daftar kelas (`classId`, `name`, `startDate`, `endDate`, `subconPrice`, `catalogPrice`, `min/maxParticipant`, `isPreTest`, `isPostTest`, `linkClass`, `competency`, `jobFamily`, `jobFunction`, `pic*`, `wallet`, …) |
| `listChapterByClass` | `{ courseId, classId }` | `data.chapter[]`: `chapterId`, `name`, `description`, `startDate`, `endDate`, `type`, `learningHour` |
| `updateDataCourseClass` | `{ courseId, class: [{ classId, competency[{competencyId}], jobFamily[{jobFamId}], jobFunction[{jobFunctionId}] }] }` | (dicatat di log) |
| `registerParticipant` | `{ email, phone, amount, classId, orderId, courseId, fullname, position, workUnit, employeeId, subWorkUnit }` | (dicatat di log) |
| `loginSso` | `{ employeeId, fullname, email, phone, workUnit, subWorkUnit, position, callbackUrl }` | `data.redirectURL` |

### 6.2 Inbound (Qubisa → LMS)

| Endpoint | Body | Response |
|---|---|---|
| `POST /lms-external-class/result` | `{ employee_id, course_id, class_id, learning_hour, pre_test, post_test }` (`course_id`/`class_id` = ID Qubisa) | sukses / 500 |
| `POST /lms-external-class/validation-order` | `{ order_id }` | `{ employeeId, fullname, email, phone, workUnit, subWorkUnit, position, courseId, classId, amount, order_id }` |

---

## 7. Status & Pemetaan Data

### Siklus status kursus

| Tahap | `LmsExternalCourse.status` | `LmsCourse.status` | Dipicu oleh |
|---|---|---|---|
| Sinkronisasi | `synchronized` | (belum ada) | `POST /synchronize` |
| Draft | `draft` | (belum ada) | `PUT /update` (Simpan Draft) |
| Diajukan | `waiting corpu` | `waiting corpu` (dibuat, `is_open_api = 1`) | `PUT /update` (Ajukan) |
| Review | — | `waiting shregap` / `waiting stakeholder` | Alur pengadaan v2 |
| Disetujui | — | `proposal accepted` | Alur pengadaan v2 |
| Terbit | `published` | `published` (kelas juga `published`) | `PUT /publish` |

### Siklus status peserta

| Tahap | `LmsEnrollment` | Di Qubisa |
|---|---|---|
| Mendaftar | `ONGOING`, `progress = 0` | `registerParticipant` (orderId) |
| Belajar | tidak berubah | progres di Qubisa |
| Selesai | `COMPLETED`, `progress = 100`, `learning_hour`, `certificate_generatedAt` | callback `/result` |

### Pemetaan ID

| Konsep | ID di LMS | ID di Qubisa | Penghubung |
|---|---|---|---|
| Kursus | `LmsCourse.lms_course_id` | `courseId` | `LmsExternalCourse.tb_lms_course_id` ↔ `external_course_id` |
| Kelas | `LmsClass.lms_class_id` | `classId` | `LmsExternalClass.tb_lms_class_id` ↔ `external_class_id` |
| Chapter | `LmsChapter` | `chapterId` | `LmsExternalClassChapter.external_class_chapter_id` |
| Peserta | `employee_id` | `employeeId` | LMS mengirim `employee_id` saat register/SSO, dan Qubisa mengembalikannya di `/result` |
| Order | `orderId` | `orderId` | `{lms_course_id}-{lms_class_id}-{DDMMYY}-{employee_number}` |

---

## 8. Logging & Monitoring

Semua interaksi dicatat di `LmsExternalIntegrasiLog`: `type`, `payload`, `service`, `response_data`, `send_time`, `response_time`, `user_id`, `subcon_id`, `status` (`SUKSES`/`GAGAL`).

| `type` di log | Sumber |
|---|---|
| `token`, `synchronize` | Sinkronisasi |
| `callback` | `listClassByCourse`, `listChapterByClass`, `updateDataCourseClass` |
| `login` | Hampir semua yang lain: SSO, registerParticipant, validation-order, **dan** callback `/result` (label kurang tepat) |

Dapat dilihat di `/log-external-course` (`GET /lms-external-course/get-integration-log`) dan `GET /lms-external-course/get-result`.

---

## 9. Temuan & Risiko

| # | Prioritas | Temuan | Dampak | Lokasi |
|---|---|---|---|---|
| 1 | 🔴 Tinggi | `POST /lms-external-class/result` dan `/validation-order` **tanpa autentikasi** (`kmsMiddleware` dikomentari), tanpa API key/signature | Siapa pun yang tahu URL bisa menandai kursus peserta selesai (+ learning hour & sertifikat). `validation-order` mengembalikan nama, email, telepon karyawan hanya berdasarkan `order_id` yang formatnya mudah ditebak | `routes/lmsExternalClass.routes.js` |
| 2 | 🔴 Tinggi | Callback `/result` mengubah `LmsClass.status = "closed"` **setiap kali** ada hasil satu peserta | Kelas tertutup untuk semua peserta lain begitu peserta pertama selesai | `lmsExternalClass.service.js` (`createResultService`) |
| 3 | 🔴 Tinggi | Enrollment kelas Qubisa memakai `res.locals.user_id`, tapi pemanggil dari approval wallet/atasan, penugasan peserta, dan auto-enroll kelas lanjutan **tidak mengirim `res`** | `TypeError`. Enrollment kelas Qubisa lewat approval/penugasan gagal dan di-rollback | `lmsEnrollment.service.js` (blok `is_open_api`) + `put-wallet-approval`, `put-superior-approval`, `lmsClassTargetParticipant`, `complete-class` |
| 4 | 🔴 Tinggi | Peserta didaftarkan ke Qubisa (`registerParticipant`, beserta `amount`) **saat enrollment dibuat**, sebelum approval selesai dan sebelum commit | Peserta bisa terdaftar/tertagih di Qubisa walau approval ditolak atau transaksi LMS gagal | `lmsEnrollment.service.js` |
| 5 | 🔴 Tinggi | Tombol **Publish** memanggil hook `usePermissions()` (berisi `useQuery`) di dalam handler klik | Kemungkinan besar error "Invalid hook call" sehingga publish gagal dari UI (perlu dites) | `DetailKursus5.jsx` (`HandlePublish`) |
| 6 | 🟠 Sedang | Enrollment memakai `user_id` **pemanggil**, bukan pemilik `employee_id` | Bila admin mendaftarkan karyawan lain, yang didaftarkan ke Qubisa adalah admin | `lmsEnrollment.service.js` |
| 7 | 🟠 Sedang | Callback berulang membuat **duplikat** `LmsChapterProgress` dan `LmsClassCertificate` (selalu `create`) | Data ganda, sertifikat/progres terhitung dobel | `createResultService` |
| 8 | 🟠 Sedang | Saat update nilai, `if (pre_test)` / `if (post_test)` → nilai **0 tidak tersimpan**. Batas lulus di-hardcode `>= 80` sementara `threshold_score = 100` | Nilai tidak konsisten | `createResultService` |
| 9 | 🟠 Sedang | Log `GAGAL` ditulis memakai transaksi yang sudah di-rollback. Catch di `validation-order` mencatat status `SUKSES` | Kegagalan tidak terlihat di halaman log | `lmsExternalClass.service.js` |
| 10 | 🟠 Sedang | `direct-subcon` mendeklarasikan `transaction` kedua di dalam `try`, sehingga transaksi pertama tidak pernah di-commit/rollback | Koneksi DB bocor setiap peserta klik Play | `createDirectSubconService` |
| 11 | 🟠 Sedang | Kelas Qubisa langsung `published`, bukan `ready publish`. Cron `class-to-ongoing` hanya memproses `ready publish` | Kelas Qubisa tidak pernah otomatis `ongoing` (perlu konfirmasi apakah disengaja) | `publishExternalCourseService`, `cron.service.js` |
| 12 | 🟡 Rendah | Kredensial Qubisa (`userName`/`password`) disimpan di kolom DB `authorization`. Token diminta ulang tiap call | Risiko kebocoran bila DB/log diakses; beban call bertambah | `LmsExternalIntegrasiService` |
| 13 | 🟡 Rendah | Sinkronisasi tidak mendeteksi kursus yang dihapus/nonaktif di Qubisa | Kursus usang tetap tampil di daftar sinkronisasi | `createSynchronizeService` |
| 14 | 🟡 Rendah | Sisa kode uji: `BuyCourse` dengan `user_id: 1223` hardcoded (tombol disembunyikan), icon `mdi/play-circle` (seharusnya `mdi:play-circle`) | Kebersihan kode | `DetailKursusPage.jsx`, `LinkContentType.jsx` |
| 15 | 🟡 Rendah | Tidak ada notifikasi di seluruh alur (pengajuan, approval, publish, terdaftar, selesai) | Peserta & Corpu harus mengecek manual | Lihat [notification-trigger-mapping.md](./notification-trigger-mapping.md) |

---

## 10. Checklist Uji End-to-End

| # | Langkah | Hasil yang diharapkan | Cek di |
|---|---|---|---|
| 1 | Corpu klik Sinkronisasi | Kursus Qubisa muncul dengan status `synchronized` | `/external-course`, log `token` & `synchronize` = SUKSES |
| 2 | Buka detail kursus | Daftar kelas live dari Qubisa tampil | Log `callback` (listClassByCourse) |
| 3 | Isi konfigurasi, Simpan Draft | Status `draft` | `LmsExternalCourse.status` |
| 4 | Ajukan | `LmsCourse` dibuat (`is_open_api = 1`, `waiting corpu`), `LmsClass` dibuat, chapter tersimpan | DB + log `listChapterByClass`, `updateDataCourseClass` |
| 5 | Approval stakeholder | Status `proposal accepted` | Halaman pengadaan (label "Open API - Qubisa") |
| 6 | Publish | Semua status `published`, kursus tampil di Explore | Explore |
| 7 | Peserta daftar (tanpa approval) | `LmsEnrollment ONGOING`, `registerParticipant` SUKSES | Log `login` + data di Qubisa |
| 8 | Peserta daftar (dengan approval wallet/atasan) | Enrollment berhasil setelah di-approve | ⚠️ Temuan #3 |
| 9 | Qubisa panggil `validation-order` | Data peserta & amount dikembalikan | Log `validationOrder` |
| 10 | Peserta klik **Play** | Tab baru terbuka ke Qubisa (SSO) | Log `loginSso` |
| 11 | Peserta selesai di Qubisa → callback `/result` | Enrollment `COMPLETED`, nilai & learning hour terisi, sertifikat tersedia | Dashboard peserta, `/log-external-course` |
| 12 | Callback dikirim dua kali | Tidak ada data ganda | ⚠️ Temuan #7 |
| 13 | Peserta kedua masih belajar setelah peserta pertama selesai | Kelas tetap bisa diakses | ⚠️ Temuan #2 |
