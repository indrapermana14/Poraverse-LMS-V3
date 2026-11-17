# 📊 Sequence Diagram — MASTER INDEX
## LMS Portaverse v2 | Semua Part (1–3)

> File ini adalah indeks gabungan dari **9 Sequence Diagram** LMS Portaverse v2.
> Detail diagram ada di file terpisah per part.

---

## 📁 File Detail per Part

| File | Scope | SD |
|---|---|---|
| [diagram_step5_sequence_part1.md](diagram_step5_sequence_part1.md) | Auth, Explore, Learning | SD 1, 2, 3 |
| [diagram_step6_sequence_part2.md](diagram_step6_sequence_part2.md) | Vendor, Publikasi, Subcon | SD 4, 5, 6 |
| [diagram_step7_sequence_part3.md](diagram_step7_sequence_part3.md) | BAST, Signature, Analytics | SD 7, 8, 9 |

---

## 🗂️ Daftar Lengkap 9 Sequence Diagram

### PART 1 — Alur Pengguna & Pembelajaran

#### SD 1 — Autentikasi & Login via SSO
- **Aktor:** Pengguna, Browser, LMS :3002, SSO :3000, Auth API
- **Flow:** Buka URL → Cek cookie → Redirect SSO → `POST /auth/login` → JWT token → `Set-Cookie` → Role routing
- **Alt:** Cookie valid vs tidak, Kredensial valid vs tidak, Role-based render (5 role)
- **Key API:** `POST /auth/login { username, password }`

---

#### SD 2 — Explore & Checkout Kursus
- **Aktor:** Peserta, LMS Frontend, Course API, Wallet API, Notification Service
- **Flow:** `GET /course/explore` → Filter → Detail → Checkout → Deduct wallet → Enroll → Notif
- **Alt:** Gratis vs berbayar, Saldo cukup vs tidak, Admin approval vs langsung enrolled
- **Key API:** `GET /course/explore`, `POST /wallet/deduct`, `POST /course/enroll`

---

#### SD 3 — Learning Journey End-to-End
- **Aktor:** Peserta, LMS Frontend, Course API, Repository, Certificate Service
- **5 Fase berwarna:**
  - 🔵 Pre-Test → `GET questions` → `POST /test/submit`
  - 🟢 Chapter → loop `GET content` → `PUT /chapter/complete`
  - 🟡 Post-Test → submit → lulus/retake
  - 🔴 Evaluasi L1 → `POST /evaluation/submit`
  - 🟩 Sertifikat → `POST /certificate/generate` → PDF download
- **Key API:** `GET /course/test/{id}/questions`, `PUT /chapter/{id}/complete`, `POST /certificate/generate`

---

### PART 2 — Alur Vendor & Subcon

#### SD 4 — Pengajuan Kursus Vendor (6 Langkah)
- **Aktor:** Vendor, LMS Frontend, Course API, Repository, Notification
- **Flow:** Step 1-6 → `POST/PUT /vendor/submission` per step → `PUT /submit` → Status SUBMITTED → Notif CRPU
- **6 Fase:** Info Pengajuan → Info Kursus (+upload gambar) → Batch → Detail Kelas → Atribut → Preview & Submit
- **Key API:** `POST /vendor/submission`, `PUT /vendor/submission/{id}`, `PUT .../submit`

---

#### SD 5 — Revisi & Publikasi Kursus (CRPU Flow)
- **Aktor:** CRPU, LMS Frontend, Course API, Notification, Vendor
- **Flow Revisi:** `PUT .../revision { notes }` → Status REVISION → Notif Vendor → Vendor edit → resubmit
- **Flow Publikasi:** 3 step review → `POST .../publish` → Status PUBLISHED → kursus masuk Explore
- **Key API:** `PUT /vendor/submission/{id}/revision`, `POST /vendor/submission/{id}/publish`

---

#### SD 6 — Manajemen Subcon & Pembuatan Materi
- **Aktor:** CRPU/Vendor, LMS Frontend, Course API, Repository, Subcon
- **3 Sub-flow:**
  - Buat Subcon → upload foto+cover → `POST /course/subcon`
  - Tambah Trainer (Internal: GET employees | Eksternal: form + foto) → `POST /course/trainer`
  - Buat Chapter (loop) + Drag & Drop reorder → `POST /chapter`, `PUT /chapter/reorder`
  - Buat Bank Soal (3 tipe: Multiple Choice, Essay, File Upload) → `POST /test/question`
- **Key API:** `POST /course/subcon`, `POST /course/trainer`, `POST /course/chapter`, `POST /course/test/question`

---

### PART 3 — Alur Administrasi

#### SD 7 — Proses BAST End-to-End (Multi-Approval)
- **Aktor:** CRPU, Vendor, Pemeriksa 1, Pemeriksa 2, Approver 1, Approver 2, BAST API, Notif
- **6 Status:** MENUNGGU_PX1 → MENUNGGU_PX2 → MENUNGGU_APR1 → MENUNGGU_APR2 → SELESAI | DIKEMBALIKAN
- **Per level:** `GET /bast/{id}/detail` → `PUT /bast/{id}/approve {level}` atau `PUT /bast/{id}/return {notes}`
- **Revisi Vendor:** Notif → upload revisi → `PUT /bast/{id}/resubmit` → reset ke PX1
- **Key API:** `POST /bast`, `PUT /bast/{id}/approve`, `PUT /bast/{id}/return`, `GET /bast/{id}/download-zip`

---

#### SD 8 — Signature Management (Token + PIN Security)
- **Aktor:** Admin CRPU, LMS Frontend, Signature API, Repository, Pegawai
- **3 Alur state:**
  - `ADD_SIGNATURE` → Admin pilih pegawai → upload PNG → `POST /signature/{empId}/create { file_id }`
  - `CREATE_PIN` → Pegawai buka link → Modal PIN 6 digit → `POST /signature/{empId}/create { pin, file_id }`
  - `SAVE_CHANGES` → Verify token → update-access-count → log-visit → upload baru → verify token → submit → `DELETE /token/{token}/destroy`
- **Key API:** `GET /signature/verify-token/{token}`, `PUT /token/{token}/update-access-count`, `DELETE /token/{token}/destroy`

---

#### SD 9 — Analytics & Download Manager
- **Aktor:** SA/CRPU, LMS Frontend, Course API, Employee API
- **Analytics:** `GET /analytics/summary` → 6 card → tab kursus/peserta → drill-down per kursus (30+ kolom) → cetak
- **Download 4 tipe:**
  - Langsung: `GET /employees/all { export: true }` → `saveAs()`
  - Filter periode: Modal → `GET .../course-information { created_at_start, end }` → `saveAs()`
  - Partitioned: hitung total → loop batch → `Promise.all` → `zipFiles()` → ZIP download
  - Direct export: `GET /lms/export/eval-avg` → `saveAs()`
- **Key API:** `GET /analytics/summary`, `GET /lms/export/*`, `GET /employees/total-learning-hour`

---

## 🗺️ Peta Microservice LMS Portaverse v2

```mermaid
graph TD
    FE["🖥️ LMS Frontend :3002"]

    FE --> SSO["🔐 SSO :3000"]
    FE --> COURSE["📚 Course API\nBASE_PROXY.course"]
    FE --> VENDOR["👔 Vendor API\nBASE_PROXY.vendor"]
    FE --> SUBCON["🏭 Subcon\nBASE_PROXY.subcon"]
    FE --> REPO["🗄️ Repository\nBASE_PROXY.repository"]
    FE --> WALLET["💰 Wallet\nBASE_PROXY.wallet"]
    FE --> EMP["👥 Employee API\nBASE_PROXY.employees"]
    FE --> SIG["✍️ Signature\nBASE_PROXY.signature"]
    FE --> BAST["📋 BAST API\nBASE_PROXY.bast"]
    FE --> QUIZ["📝 Daily Quiz\nBASE_PROXY.dailyQuiz"]
    FE --> HQ["🏛️ HQ Service\nBASE_PROXY.hq"]
    FE --> OLD["📁 Old Course\nBASE_PROXY.oldCourse"]

    style FE fill:#2C3E50,color:#fff
    style COURSE fill:#2E86C1,color:#fff
    style VENDOR fill:#7D3C98,color:#fff
    style SUBCON fill:#D68910,color:#fff
    style BAST fill:#C0392B,color:#fff
    style SIG fill:#1E8449,color:#fff
```

---

## 📊 Master Ringkasan — 9 Sequence Diagram

| SD | Nama | Part | Aktor Utama | HTTP Method Utama |
|---|---|---|---|---|
| **SD 1** | Autentikasi SSO | 1 | Pengguna, SSO, Auth API | POST /auth/login |
| **SD 2** | Explore & Checkout | 1 | Peserta, Course API, Wallet | GET explore, POST enroll, POST deduct |
| **SD 3** | Learning Journey | 1 | Peserta, Course API, Cert | GET test, PUT chapter, POST cert |
| **SD 4** | Pengajuan Vendor | 2 | Vendor, Course API | POST/PUT submission step 1-6 |
| **SD 5** | Revisi & Publikasi | 2 | CRPU, Vendor, Course API | PUT revision, POST publish |
| **SD 6** | Subcon & Materi | 2 | Subcon, Course API, Repo | POST subcon/trainer/chapter/question |
| **SD 7** | BAST Multi-Approval | 3 | 7 aktor, BAST API | PUT approve/return per level |
| **SD 8** | Signature + Token+PIN | 3 | Admin, Sig API, Repo | POST/PUT/DELETE signature |
| **SD 9** | Analytics & Download | 3 | SA/CRPU, Course, Employee | GET analytics, GET export, ZIP |

---

## 🔑 Catatan Teknis Penting

| Konsep | Detail |
|---|---|
| **Network Factory** | `Networks(BASE_PROXY.xxx).query()` / `.mutation()` / `.infiniteQuery()` |
| **Upload File** | Selalu via `BASE_PROXY.repository` → dapat `file_id` → dikirim ke service tujuan |
| **Infinite Scroll** | `useOnScrollFetch()` + `infiniteQuery()` dengan cursor `page` |
| **Auto-save Step** | Pengajuan Vendor: setiap step langsung `POST/PUT` ke API |
| **Token Security** | Signature: token sekali pakai, di-destroy setelah submit |
| **Large Data** | Download Manager: data >10K baris → dipecah → `Promise.all` → ZIP |
| **State Management** | Zustand (global state) + React Query (server state) + NiceModal (UI modals) |
