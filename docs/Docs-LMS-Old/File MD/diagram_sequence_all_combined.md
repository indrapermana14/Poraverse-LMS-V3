# 📊 Sequence Diagram Lengkap (Part 1 - 3)

# 📊 Diagram Step 5 — Sequence Diagram Part 1
## LMS Portaverse v2

> **Scope Part 1:** Autentikasi SSO, Explore & Checkout Kursus, Learning Journey
> Semua endpoint diambil dari `src/Networks/endpoint.js` (kodebase aktual)

---

## SD 1 — Autentikasi & Login via SSO

```mermaid
sequenceDiagram
    autonumber
    actor User as 👤 Pengguna
    participant Browser as 🌐 Browser
    participant LMS as 🖥️ LMS Frontend :3002
    participant SSO as 🔐 SSO Frontend :3000
    participant AuthAPI as 🔑 Auth API Service

    User->>Browser: Buka URL lms-portaverse.com
    Browser->>LMS: GET /

    LMS->>LMS: Cek cookie token (getUserCookie)
    alt Cookie Tidak Ada / Expired
        LMS-->>Browser: Redirect ke SSO :3000
        Browser->>SSO: GET /login?redirect=lms-portaverse.com
        SSO-->>User: Tampil Form Login
        User->>SSO: Input Username & Password
        SSO->>AuthAPI: POST /auth/login { username, password }
        alt Kredensial Valid
            AuthAPI-->>SSO: 200 OK { token, employee_data, roles }
            SSO->>Browser: Set-Cookie: token=JWT (HttpOnly)
            SSO-->>Browser: Redirect ke LMS :3002
            Browser->>LMS: GET / (dengan cookie token)
        else Kredensial Tidak Valid
            AuthAPI-->>SSO: 401 Unauthorized
            SSO-->>User: Tampil pesan "Kredensial salah"
            User->>SSO: Input ulang
        end
    else Cookie Valid
        LMS->>LMS: Parse token → ambil role & employee_id
    end

    LMS->>LMS: Routing berdasarkan role
    alt Role = Peserta
        LMS-->>Browser: Render /new-dashboard
    else Role = CRPU
        LMS-->>Browser: Render /course-pool
    else Role = Vendor (VNDR)
        LMS-->>Browser: Render /vendor-management
    else Role = Subcon (SBCN)
        LMS-->>Browser: Render /subcon-management
    else Role = SA
        LMS-->>Browser: Render /hq
    end

    Browser-->>User: Tampil Halaman Utama sesuai Role

    Note over LMS,AuthAPI: Token di-decode menggunakan getUserCookie()<br/>untuk mendapatkan employee_id & role
```

---

## SD 2 — Explore & Checkout Kursus

```mermaid
sequenceDiagram
    autonumber
    actor Peserta as 👤 Peserta
    participant FE as 🖥️ LMS Frontend
    participant CourseAPI as 📚 Course API Service
    participant WalletAPI as 💰 Wallet Service
    participant NotifAPI as 🔔 Notification Service

    Peserta->>FE: Buka /explore
    FE->>CourseAPI: GET /course/explore?page=1&size=12&search=&category=
    CourseAPI-->>FE: 200 OK { courses: [...], total, totalPage }
    FE-->>Peserta: Tampil katalog kursus (infinite scroll)

    Peserta->>FE: Klik filter / search
    FE->>CourseAPI: GET /course/explore?search={query}&category={cat}&level={level}
    CourseAPI-->>FE: 200 OK { courses: [...] }
    FE-->>Peserta: Update tampilan katalog

    Peserta->>FE: Klik Detail Kursus
    FE->>CourseAPI: GET /course/{courseId}/detail
    CourseAPI-->>FE: 200 OK { course_info, classes, trainer, price, schedule }
    FE-->>Peserta: Tampil halaman detail kursus

    Peserta->>FE: Klik "Daftar / Checkout"
    FE->>CourseAPI: GET /course/{classId}/checkout-info
    CourseAPI-->>FE: { price, wallet_types_available, requires_approval }
    FE-->>Peserta: Tampil form checkout

    Peserta->>FE: Pilih metode bayar & konfirmasi
    alt Kursus Gratis
        FE->>CourseAPI: POST /course/enroll { class_id, employee_id }
        CourseAPI-->>FE: 200 OK { enrollment_id, status: "ENROLLED" }
    else Bayar dengan Wallet
        FE->>WalletAPI: POST /wallet/deduct { employee_id, amount, class_id }
        WalletAPI->>WalletAPI: Cek saldo mencukupi
        alt Saldo Cukup
            WalletAPI-->>FE: 200 OK { remaining_balance }
            FE->>CourseAPI: POST /course/enroll { class_id, payment_ref }
            CourseAPI-->>FE: 200 OK { enrollment_id, status: "ENROLLED" }
        else Saldo Tidak Cukup
            WalletAPI-->>FE: 400 { error: "Insufficient balance" }
            FE-->>Peserta: Tampil pesan "Saldo tidak mencukupi"
        end
    end

    alt Memerlukan Admin Approval
        CourseAPI->>NotifAPI: POST /notification/send { to: CRPU, type: "ENROLLMENT_REQUEST" }
        NotifAPI-->>CourseAPI: OK
        CourseAPI-->>FE: { status: "PENDING_APPROVAL" }
        FE-->>Peserta: "Menunggu persetujuan admin"
    else Langsung Enrolled
        CourseAPI->>NotifAPI: POST /notification/send { to: Peserta, type: "ENROLLMENT_SUCCESS" }
        FE-->>Peserta: "Berhasil terdaftar di kursus!"
    end

    Note over FE,CourseAPI: Endpoint aktual: COURSE_ENDPOINT.POST.enrollCourse<br/>Service: Networks(BASE_PROXY.course).mutation("post")
```

---

## SD 3 — Learning Journey End-to-End

```mermaid
sequenceDiagram
    autonumber
    actor Peserta as 👤 Peserta
    participant FE as 🖥️ LMS Frontend
    participant CourseAPI as 📚 Course API
    participant RepoAPI as 🗄️ Repository Service
    participant CertAPI as 🏅 Certificate Service

    Peserta->>FE: Buka /new-dashboard
    FE->>CourseAPI: GET /course/enrolled?employee_id={id}
    CourseAPI-->>FE: { enrolled_courses: [...], progress: [...] }
    FE-->>Peserta: Tampil daftar kursus + progress bar

    Peserta->>FE: Pilih kursus yang diikuti
    FE->>CourseAPI: GET /course/{classId}/detail-enrolled
    CourseAPI-->>FE: { class_info, chapters, pre_test_id, post_test_id }
    FE-->>Peserta: Tampil halaman belajar

    rect rgb(235, 245, 251)
        Note over Peserta,CourseAPI: 📝 FASE PRE-TEST (jika ada)
        Peserta->>FE: Klik "Mulai Pre-Test"
        FE->>CourseAPI: GET /course/test/{preTestId}/questions
        CourseAPI-->>FE: { questions: [...], duration, passing_grade }
        FE-->>Peserta: Tampil soal pre-test
        Peserta->>FE: Submit jawaban pre-test
        FE->>CourseAPI: POST /course/test/submit { test_id, answers: [...] }
        CourseAPI-->>FE: { score, passed, passing_grade }
        FE-->>Peserta: Tampil hasil pre-test
    end

    rect rgb(234, 250, 241)
        Note over Peserta,CourseAPI: 📚 FASE BELAJAR CHAPTER
        loop Setiap Chapter
            Peserta->>FE: Buka Chapter ke-N
            FE->>CourseAPI: GET /course/chapter/{chapterId}/content
            CourseAPI-->>FE: { content_type, content_url, duration }
            alt Konten Video/Dokumen
                FE->>RepoAPI: GET /repo/file/{fileId}
                RepoAPI-->>FE: Binary file / presigned URL
            end
            FE-->>Peserta: Tampil konten chapter
            Peserta->>FE: Selesai membaca/menonton
            FE->>CourseAPI: PUT /course/chapter/{chapterId}/complete { employee_id }
            CourseAPI-->>FE: { progress_percentage, next_chapter_id }
            FE-->>Peserta: Update progress bar
        end
    end

    rect rgb(254, 249, 231)
        Note over Peserta,CourseAPI: ✅ FASE POST-TEST
        Peserta->>FE: Klik "Mulai Post-Test"
        FE->>CourseAPI: GET /course/test/{postTestId}/questions
        CourseAPI-->>FE: { questions: [...], duration, passing_grade, max_retake }
        FE-->>Peserta: Tampil soal post-test
        Peserta->>FE: Submit jawaban post-test
        FE->>CourseAPI: POST /course/test/submit { test_id, answers: [...] }
        CourseAPI-->>FE: { score, passed, retake_count, max_retake }
        alt Tidak Lulus & Ada Retake
            FE-->>Peserta: "Anda belum lulus. Coba lagi?"
            Peserta->>FE: Klik "Retake"
            Note right of Peserta: Loop kembali ke submit
        else Lulus
            FE-->>Peserta: "Selamat! Anda lulus post-test"
        end
    end

    rect rgb(253, 237, 236)
        Note over Peserta,CourseAPI: 📋 FASE EVALUASI LEVEL 1
        Peserta->>FE: Klik "Isi Evaluasi"
        FE->>CourseAPI: GET /course/evaluation/{classId}/form
        CourseAPI-->>FE: { questions: [...], type: "likert_scale" }
        FE-->>Peserta: Tampil kuesioner kepuasan
        Peserta->>FE: Submit evaluasi
        FE->>CourseAPI: POST /course/evaluation/submit { class_id, answers: [...] }
        CourseAPI-->>FE: 200 OK
        FE-->>Peserta: Evaluasi tersimpan
    end

    rect rgb(232, 245, 233)
        Note over Peserta,CertAPI: 🏅 FASE SERTIFIKAT
        FE->>CourseAPI: PUT /course/class/{classId}/status { status: "COMPLETED" }
        CourseAPI-->>FE: { completion_status: "DONE" }
        FE->>CertAPI: POST /certificate/generate { class_id, employee_id, template_id }
        CertAPI-->>FE: { certificate_id, download_url }
        FE-->>Peserta: Tampil tombol "Download Sertifikat"
        Peserta->>FE: Klik Download Sertifikat
        FE->>CertAPI: GET /certificate/{certId}/download
        CertAPI-->>FE: PDF Binary
        FE-->>Peserta: File PDF terunduh
    end

    Note over FE,CertAPI: Service mapping actuals:<br/>CourseAPI → Networks(BASE_PROXY.course)<br/>RepoAPI → Networks(BASE_PROXY.repository)<br/>CertAPI → Networks(BASE_PROXY.oldCourse)
```

---

## Ringkasan Sequence Diagram Part 1

| SD | Nama | Komponen | API Calls |
|---|---|---|---|
| **SD 1** | Autentikasi SSO | Browser → LMS → SSO → Auth API | POST /auth/login |
| **SD 2** | Explore & Checkout | FE → Course API → Wallet API → Notif API | GET explore, POST enroll, POST deduct |
| **SD 3** | Learning Journey | FE → Course API → Repo API → Cert API | GET/POST test, PUT chapter, POST eval, POST cert |

### Catatan Teknis
| Komponen | BASE_PROXY | Keterangan |
|---|---|---|
| Course Service | `BASE_PROXY.course` | Kursus, kelas, test, chapter |
| Repository | `BASE_PROXY.repository` | Upload & download file |
| Certificate | `BASE_PROXY.oldCourse` | Template & generate sertifikat |
| Wallet | `BASE_PROXY.wallet` | Saldo & transaksi |
| Notification | Via Course API | Notifikasi internal |

> **Part 2** akan mencakup: Pengajuan Kursus Vendor, Proses Publikasi CRPU, dan Manajemen Subcon.


---

# 📊 Diagram Step 6 — Sequence Diagram Part 2
## LMS Portaverse v2

> **Scope Part 2:** Pengajuan Kursus Vendor (6 Langkah), Revisi & Publikasi CRPU, Manajemen Subcon & Materi
> Semua endpoint diambil dari `src/Networks/endpoint.js` (kodebase aktual)

---

## SD 4 — Pengajuan Kursus Vendor (6 Langkah)

```mermaid
sequenceDiagram
    autonumber
    actor Vendor as 👔 Vendor
    participant FE as 🖥️ LMS Frontend
    participant CourseAPI as 📚 Course API
    participant RepoAPI as 🗄️ Repository Service
    participant NotifAPI as 🔔 Notification Service

    Vendor->>FE: Buka /vendor-management/pengajuan-kursus
    FE->>CourseAPI: GET /vendor/draft?vendor_id={id}
    CourseAPI-->>FE: { draft_id (jika ada), data_tersimpan }
    FE-->>Vendor: Tampil form Step 1

    rect rgb(235, 245, 251)
        Note over Vendor,CourseAPI: 📝 STEP 1 — Informasi Pengajuan
        Vendor->>FE: Isi judul, deskripsi tujuan, keterangan
        FE->>FE: Validasi field wajib (yupResolver)
        Vendor->>FE: Klik "Selanjutnya"
        FE->>CourseAPI: POST /vendor/submission { step: 1, title, description, purpose }
        CourseAPI-->>FE: { submission_id, status: "DRAFT" }
        FE-->>Vendor: Pindah ke Step 2
    end

    rect rgb(234, 250, 241)
        Note over Vendor,CourseAPI: 📝 STEP 2 — Informasi Kursus
        Vendor->>FE: Isi kategori, metode, learning outcome, level
        Vendor->>FE: Upload gambar kursus
        FE->>RepoAPI: POST /repo/upload { file: gambar_kursus }
        RepoAPI-->>FE: { file_id }
        Vendor->>FE: Klik "Selanjutnya"
        FE->>CourseAPI: PUT /vendor/submission/{id} { step: 2, category, method, image_id: file_id }
        CourseAPI-->>FE: { status: "DRAFT", progress: "step_2_done" }
        FE-->>Vendor: Pindah ke Step 3
    end

    rect rgb(254, 249, 231)
        Note over Vendor,CourseAPI: 📝 STEP 3 — Informasi Batch
        Vendor->>FE: Isi jumlah batch, tanggal mulai-selesai batch
        Vendor->>FE: Klik "Selanjutnya"
        FE->>CourseAPI: PUT /vendor/submission/{id} { step: 3, batch_count, batch_dates: [...] }
        CourseAPI-->>FE: { status: "DRAFT", batches: [...] }
        FE-->>Vendor: Pindah ke Step 4
    end

    rect rgb(253, 237, 236)
        Note over Vendor,CourseAPI: 📝 STEP 4 — Detail Kelas
        loop Setiap Kelas per Batch
            Vendor->>FE: Isi jadwal, lokasi/link, kapasitas, harga, contact person
            FE->>CourseAPI: POST /vendor/class { submission_id, schedule, location, capacity, price }
            CourseAPI-->>FE: { class_id }
        end
        Vendor->>FE: Klik "Selanjutnya"
        FE-->>Vendor: Pindah ke Step 5
    end

    rect rgb(240, 244, 255)
        Note over Vendor,CourseAPI: 📝 STEP 5 — Atribut Kelas
        Vendor->>FE: Pilih kompetensi, rumpun jabatan, target wajib
        Vendor->>FE: Set BAST, pre-test, post-test, sertifikat, metode bayar
        Vendor->>FE: Klik "Selanjutnya"
        FE->>CourseAPI: PUT /vendor/class/{classId}/attributes { competency, target, bast_required, test_config }
        CourseAPI-->>FE: { attributes_saved: true }
        FE-->>Vendor: Pindah ke Step 6 (Preview)
    end

    rect rgb(232, 245, 233)
        Note over Vendor,CourseAPI: 📝 STEP 6 — Preview & Submit
        FE->>CourseAPI: GET /vendor/submission/{id}/preview
        CourseAPI-->>FE: { all_steps_data, is_complete: true }
        FE-->>Vendor: Tampil ringkasan semua informasi
        Vendor->>FE: Konfirmasi & Klik "Submit Pengajuan"
        FE->>CourseAPI: PUT /vendor/submission/{id}/submit { status: "SUBMITTED" }
        CourseAPI->>CourseAPI: Ubah status → SUBMITTED
        CourseAPI->>NotifAPI: POST /notification { to: CRPU, type: "NEW_SUBMISSION", submission_id }
        NotifAPI-->>CourseAPI: OK
        CourseAPI-->>FE: { status: "SUBMITTED", message: "Pengajuan berhasil dikirim" }
        FE-->>Vendor: "Pengajuan berhasil! Menunggu review CRPU"
    end

    Note over FE,CourseAPI: Service: Networks(BASE_PROXY.vendor).mutation("post"/"put")<br/>Step navigasi via URL: ?step=1..6
```

---

## SD 5 — Revisi & Publikasi Kursus (CRPU Flow)

```mermaid
sequenceDiagram
    autonumber
    actor CRPU as 🏢 CRPU / Admin
    participant FE as 🖥️ LMS Frontend
    participant CourseAPI as 📚 Course API
    participant NotifAPI as 🔔 Notification Service
    actor Vendor as 👔 Vendor

    Note over CRPU,Vendor: --- FASE REVIEW PENGAJUAN ---

    CRPU->>FE: Buka /vendor-management
    FE->>CourseAPI: GET /vendor/submissions?status=SUBMITTED&page=1
    CourseAPI-->>FE: { submissions: [...], total }
    FE-->>CRPU: Tampil daftar pengajuan vendor

    CRPU->>FE: Klik detail pengajuan vendor
    FE->>CourseAPI: GET /vendor/submission/{id}/detail
    CourseAPI-->>FE: { step1..6 data, vendor_info, classes }
    FE-->>CRPU: Tampil detail pengajuan lengkap

    alt Perlu Revisi
        CRPU->>FE: Input catatan revisi
        CRPU->>FE: Klik "Kembalikan untuk Revisi"
        FE->>CourseAPI: PUT /vendor/submission/{id}/revision { notes: "catatan revisi" }
        CourseAPI->>CourseAPI: Update status → REVISION
        CourseAPI->>NotifAPI: POST /notification { to: Vendor, type: "REVISION_NEEDED", notes }
        NotifAPI-->>Vendor: Notifikasi "Pengajuan perlu direvisi"
        CourseAPI-->>FE: { status: "REVISION" }
        FE-->>CRPU: "Catatan revisi berhasil dikirim"

        Note over Vendor,CourseAPI: --- VENDOR MELAKUKAN REVISI ---
        Vendor->>FE: Buka pengajuan yang direvisi
        FE->>CourseAPI: GET /vendor/submission/{id}/revision-detail
        CourseAPI-->>FE: { revision_notes, editable_fields }
        FE-->>Vendor: Tampil form revisi + catatan
        Vendor->>FE: Edit & simpan revisi
        FE->>CourseAPI: PUT /vendor/submission/{id}/resubmit
        CourseAPI-->>FE: { status: "SUBMITTED" }

    else Langsung Setuju → Proses Publikasi
        Note over CRPU,CourseAPI: --- FASE PUBLIKASI (3 STEP) ---

        rect rgb(235, 245, 251)
            Note over CRPU,CourseAPI: 📋 PUBLIKASI STEP 1 — Review Pengajuan
            CRPU->>FE: Buka form publikasi
            FE->>CourseAPI: GET /vendor/submission/{id}/publication-data
            CourseAPI-->>FE: { step1_info, step2_info }
            FE-->>CRPU: Tampil review step 1
            CRPU->>FE: Konfirmasi Step 1 → Klik "Selanjutnya"
        end

        rect rgb(234, 250, 241)
            Note over CRPU,CourseAPI: 📋 PUBLIKASI STEP 2 — Review Kursus
            FE-->>CRPU: Tampil review detail kursus
            CRPU->>FE: Konfirmasi Step 2 → Klik "Selanjutnya"
        end

        rect rgb(232, 245, 233)
            Note over CRPU,CourseAPI: 📋 PUBLIKASI STEP 3 — Review & Publish
            FE-->>CRPU: Tampil review kelas + konfirmasi akhir
            CRPU->>FE: Klik "PUBLISH"
            FE->>CourseAPI: POST /vendor/submission/{id}/publish
            CourseAPI->>CourseAPI: Update status → PUBLISHED
            CourseAPI->>CourseAPI: Tambahkan kursus ke katalog Explore
            CourseAPI->>NotifAPI: POST /notification { to: Vendor, type: "COURSE_PUBLISHED" }
            NotifAPI-->>Vendor: Notifikasi "Kursus Anda telah dipublikasikan"
            CourseAPI-->>FE: { status: "PUBLISHED", course_id, explore_url }
            FE-->>CRPU: "Kursus berhasil dipublikasikan!"
        end
    end

    Note over FE,CourseAPI: Service: Networks(BASE_PROXY.vendor).mutation("put"/"post")<br/>Endpoint: VENDOR_ENDPOINT.PUT.revise / POST.publish
```

---

## SD 6 — Manajemen Subcon & Pembuatan Materi

```mermaid
sequenceDiagram
    autonumber
    actor Pembuat as 🏢 CRPU / Vendor
    participant FE as 🖥️ LMS Frontend
    participant CourseAPI as 📚 Course API
    participant RepoAPI as 🗄️ Repository Service
    actor Subcon as 🏭 Subcon

    Note over Pembuat,CourseAPI: --- BUAT SUBCON BARU ---

    Pembuat->>FE: Buka /subcon-management/create
    FE-->>Pembuat: Tampil form 5 seksi

    Pembuat->>FE: Upload foto profil subcon
    FE->>RepoAPI: POST /repo/upload { file: foto_profil }
    RepoAPI-->>FE: { file_id: "profile_photo_id" }

    Pembuat->>FE: Upload foto cover subcon
    FE->>RepoAPI: POST /repo/upload { file: foto_cover }
    RepoAPI-->>FE: { file_id: "cover_photo_id" }

    Pembuat->>FE: Isi semua informasi (nama, NPWP, alamat, sosmed, portofolio)
    Pembuat->>FE: Submit form
    FE->>CourseAPI: POST /course/subcon { name, npwp, address, profile_photo: "id", cover: "id", ... }
    CourseAPI-->>FE: { subcon_id, status: "ACTIVE" }
    FE-->>Pembuat: "Subcon berhasil dibuat!"

    Note over Pembuat,Subcon: --- SUBCON KELOLA MATERI ---

    Subcon->>FE: Login & buka dashboard subcon

    rect rgb(235, 245, 251)
        Note over Subcon,CourseAPI: 🧑‍🏫 TAMBAH TRAINER
        Subcon->>FE: Buka form tambah trainer
        alt Trainer Internal
            FE->>CourseAPI: GET /employees?search={nama}&page=1
            CourseAPI-->>FE: { employees: [...] }
            FE-->>Subcon: Dropdown daftar karyawan
            Subcon->>FE: Pilih karyawan sebagai trainer
        else Trainer Eksternal
            Subcon->>FE: Isi form: nama, email, NPWP, rekening bank
            Subcon->>FE: Upload foto profil
            FE->>RepoAPI: POST /repo/upload { file }
            RepoAPI-->>FE: { file_id }
        end
        FE->>CourseAPI: POST /course/trainer { subcon_id, type, employee_id atau form_data }
        CourseAPI-->>FE: { trainer_id }
        FE-->>Subcon: "Trainer berhasil ditambahkan"
    end

    rect rgb(234, 250, 241)
        Note over Subcon,CourseAPI: 📚 BUAT CHAPTER MATERI
        loop Setiap Chapter
            Subcon->>FE: Klik "Tambah Chapter"
            Subcon->>FE: Isi nama chapter & konten
            FE->>CourseAPI: POST /course/chapter { subcon_id, class_id, name, content, order }
            CourseAPI-->>FE: { chapter_id, order }
            FE-->>Subcon: Chapter ditambahkan ke list
        end
        Note right of Subcon: Reorder via Drag & Drop (@dnd-kit)
        Subcon->>FE: Drag chapter ke posisi baru
        FE->>FE: Update urutan lokal (optimistic UI)
        FE->>CourseAPI: PUT /course/chapter/reorder { chapters: [{id, order}, ...] }
        CourseAPI-->>FE: { success: true }
        FE-->>Subcon: Urutan tersimpan
    end

    rect rgb(254, 249, 231)
        Note over Subcon,CourseAPI: 📝 BUAT BANK SOAL TEST
        Subcon->>FE: Buka form buat soal
        Subcon->>FE: Pilih tipe: Pre-Test / Post-Test
        Subcon->>FE: Set passing grade & durasi
        FE->>CourseAPI: PUT /course/test/config { class_id, type, passing_grade, duration, max_retake }
        CourseAPI-->>FE: { test_id }

        loop Setiap Soal
            Subcon->>FE: Tambah soal baru
            alt Pilihan Ganda
                Subcon->>FE: Isi pertanyaan + 4 opsi jawaban
                Subcon->>FE: Tandai jawaban benar
                FE->>CourseAPI: POST /course/test/question { test_id, type: "MULTIPLE_CHOICE", question, options, answer_key }
            else Essay
                Subcon->>FE: Isi pertanyaan + kriteria penilaian
                FE->>CourseAPI: POST /course/test/question { test_id, type: "ESSAY", question, rubric }
            else Upload File
                Subcon->>FE: Isi pertanyaan + tipe file yang diterima
                FE->>CourseAPI: POST /course/test/question { test_id, type: "FILE_UPLOAD", question, accepted_types }
            end
            CourseAPI-->>FE: { question_id }
            FE-->>Subcon: Soal tersimpan di bank soal
        end
        FE-->>Subcon: "Bank soal berhasil disimpan"
    end

    Note over FE,CourseAPI: Service: Networks(BASE_PROXY.course).mutation("post"/"put")<br/>Endpoint: COURSE_ENDPOINT.POST.createSubcon, createTrainer, createChapter, createQuestion
```

---

## Ringkasan Sequence Diagram Part 2

| SD | Nama | Komponen | Flow Utama |
|---|---|---|---|
| **SD 4** | Pengajuan Kursus Vendor 6 Langkah | Vendor → FE → Course API → Repo → Notif | Step 1-6 → DRAFT → SUBMITTED → Notif CRPU |
| **SD 5** | Revisi & Publikasi Kursus CRPU | CRPU → FE → Course API → Notif → Vendor | Review → Revisi/Publikasi 3 Step → PUBLISHED |
| **SD 6** | Manajemen Subcon & Materi | Subcon → FE → Course API → Repo | Buat Subcon → Trainer → Chapter → Bank Soal |

### Catatan Teknis

| Aksi | HTTP Method | Service Proxy |
|---|---|---|
| Buat Subcon | `POST /course/subcon` | `BASE_PROXY.course` |
| Upload File (foto, cover) | `POST /repo/upload` | `BASE_PROXY.repository` |
| Submit Pengajuan | `PUT /vendor/submission/{id}/submit` | `BASE_PROXY.vendor` |
| Publikasi Kursus | `POST /vendor/submission/{id}/publish` | `BASE_PROXY.vendor` |
| Tambah Chapter | `POST /course/chapter` | `BASE_PROXY.course` |
| Reorder Chapter | `PUT /course/chapter/reorder` | `BASE_PROXY.course` |
| Tambah Soal | `POST /course/test/question` | `BASE_PROXY.course` |

> **Part 3** akan mencakup: Proses BAST (multi-approval), Signature Management (token + PIN), Analytics & Download Manager.


---

# 📊 Diagram Step 7 — Sequence Diagram Part 3 (Final)
## LMS Portaverse v2

> **Scope Part 3:** Proses BAST Multi-Approval, Signature Management (Token + PIN), Analytics & Download Manager
> Semua endpoint diambil dari `src/Networks/endpoint.js` (kodebase aktual)

---

## SD 7 — Proses BAST End-to-End (Multi-Approval)

```mermaid
sequenceDiagram
    autonumber
    actor CRPU as 🏢 CRPU
    participant FE as 🖥️ LMS Frontend
    participant BastAPI as 📋 BAST API Service
    participant NotifAPI as 🔔 Notification Service
    actor Vendor as 👔 Vendor
    actor PX1 as 🔍 Pemeriksa 1
    actor PX2 as 🔍 Pemeriksa 2
    actor APR1 as ✅ Approver 1
    actor APR2 as ✅ Approver 2

    Note over CRPU,BastAPI: --- BUAT DOKUMEN BAST ---

    CRPU->>FE: Buka /vendor-management/bast
    FE->>BastAPI: GET /bast/list?vendor_id={id}&page=1
    BastAPI-->>FE: { bast_list: [...], status_counts }
    FE-->>CRPU: Tampil dashboard BAST per cost center

    CRPU->>FE: Klik "Buat BAST" untuk kelas tertentu
    FE->>BastAPI: GET /bast/class/{classId}/info
    BastAPI-->>FE: { class_info, participants, cost_center }
    FE-->>CRPU: Tampil form buat BAST
    CRPU->>FE: Isi & submit dokumen BAST
    FE->>BastAPI: POST /bast { class_id, cost_center_id, documents: [...] }
    BastAPI->>BastAPI: Set status → MENUNGGU_PEMERIKSA_1
    BastAPI->>NotifAPI: Kirim notifikasi ke Pemeriksa 1
    BastAPI-->>FE: { bast_id, status: "MENUNGGU_PEMERIKSA_1" }
    FE-->>CRPU: "BAST berhasil dibuat"

    rect rgb(235, 245, 251)
        Note over PX1,BastAPI: 🔍 REVIEW PEMERIKSA 1
        NotifAPI-->>PX1: Notifikasi "BAST menunggu review Anda"
        PX1->>FE: Buka detail BAST
        FE->>BastAPI: GET /bast/{bastId}/detail
        BastAPI-->>FE: { documents, class_info, participants }
        FE-->>PX1: Tampil dokumen BAST

        alt Pemeriksa 1 Setuju
            PX1->>FE: Klik "Setujui"
            FE->>BastAPI: PUT /bast/{bastId}/approve { reviewer_level: 1 }
            BastAPI->>BastAPI: Set status → MENUNGGU_PEMERIKSA_2
            BastAPI->>NotifAPI: Kirim notifikasi ke Pemeriksa 2
            BastAPI-->>FE: { status: "MENUNGGU_PEMERIKSA_2" }
        else Pemeriksa 1 Kembalikan
            PX1->>FE: Isi catatan → Klik "Kembalikan"
            FE->>BastAPI: PUT /bast/{bastId}/return { reviewer_level: 1, notes: "catatan" }
            BastAPI->>BastAPI: Set status → DIKEMBALIKAN
            BastAPI->>NotifAPI: Kirim notifikasi ke Vendor
            BastAPI-->>FE: { status: "DIKEMBALIKAN" }
        end
    end

    rect rgb(234, 250, 241)
        Note over PX2,BastAPI: 🔍 REVIEW PEMERIKSA 2
        NotifAPI-->>PX2: Notifikasi review BAST
        PX2->>FE: Review dokumen BAST
        FE->>BastAPI: GET /bast/{bastId}/detail
        BastAPI-->>FE: { documents, history }

        alt Pemeriksa 2 Setuju
            PX2->>FE: Klik "Setujui"
            FE->>BastAPI: PUT /bast/{bastId}/approve { reviewer_level: 2 }
            BastAPI->>BastAPI: Set status → MENUNGGU_APPROVER_1
            BastAPI->>NotifAPI: Kirim notifikasi ke Approver 1
            BastAPI-->>FE: { status: "MENUNGGU_APPROVER_1" }
        else Pemeriksa 2 Kembalikan
            PX2->>FE: Isi catatan → Klik "Kembalikan"
            FE->>BastAPI: PUT /bast/{bastId}/return { reviewer_level: 2, notes }
            BastAPI->>BastAPI: Set status → DIKEMBALIKAN
            BastAPI->>NotifAPI: Kirim notifikasi ke Vendor
        end
    end

    rect rgb(254, 249, 231)
        Note over APR1,BastAPI: ✅ APPROVAL LEVEL 1
        NotifAPI-->>APR1: Notifikasi approval
        APR1->>FE: Review BAST
        FE->>BastAPI: GET /bast/{bastId}/detail
        BastAPI-->>FE: { documents, reviewer_history }

        alt Approver 1 Setuju
            APR1->>FE: Klik "Approve"
            FE->>BastAPI: PUT /bast/{bastId}/approve { approver_level: 1 }
            BastAPI->>BastAPI: Set status → MENUNGGU_APPROVER_2
            BastAPI->>NotifAPI: Kirim notifikasi ke Approver 2
            BastAPI-->>FE: { status: "MENUNGGU_APPROVER_2" }
        else Approver 1 Kembalikan
            APR1->>FE: Kembalikan + catatan
            FE->>BastAPI: PUT /bast/{bastId}/return { approver_level: 1, notes }
            BastAPI->>BastAPI: Set status → DIKEMBALIKAN
        end
    end

    rect rgb(232, 245, 233)
        Note over APR2,BastAPI: ✅ FINAL APPROVAL
        NotifAPI-->>APR2: Notifikasi final approval
        APR2->>FE: Review & pertimbangkan BAST
        FE->>BastAPI: GET /bast/{bastId}/detail
        BastAPI-->>FE: { full_documents, complete_history }

        alt Approver 2 (Final) Setuju
            APR2->>FE: Klik "Approve Final"
            FE->>BastAPI: PUT /bast/{bastId}/approve { approver_level: 2 }
            BastAPI->>BastAPI: Set status → SELESAI ✅
            BastAPI->>NotifAPI: Notifikasi semua pihak "BAST Selesai"
            BastAPI-->>FE: { status: "SELESAI" }
            FE-->>APR2: "BAST telah disetujui final"
        else Approver 2 Kembalikan
            APR2->>FE: Kembalikan + catatan
            FE->>BastAPI: PUT /bast/{bastId}/return { approver_level: 2, notes }
            BastAPI->>BastAPI: Set status → DIKEMBALIKAN
        end
    end

    rect rgb(253, 237, 236)
        Note over Vendor,BastAPI: 🔄 REVISI OLEH VENDOR (jika dikembalikan)
        NotifAPI-->>Vendor: Notifikasi "BAST dikembalikan"
        Vendor->>FE: Buka BAST yang dikembalikan
        FE->>BastAPI: GET /bast/{bastId}/revision-notes
        BastAPI-->>FE: { notes_history, returned_by, reason }
        FE-->>Vendor: Tampil catatan revisi
        Vendor->>FE: Upload dokumen revisi
        FE->>BastAPI: PUT /bast/{bastId}/resubmit { documents: [...] }
        BastAPI->>BastAPI: Reset ke MENUNGGU_PEMERIKSA_1
        BastAPI-->>FE: { status: "MENUNGGU_PEMERIKSA_1" }
    end

    Note over CRPU,BastAPI: --- DOWNLOAD BAST ---
    CRPU->>FE: Klik "Download ZIP BAST"
    FE->>BastAPI: GET /bast/{bastId}/download-zip
    BastAPI-->>FE: ZIP Binary (semua dokumen BAST)
    FE-->>CRPU: File ZIP terunduh

    Note over FE,BastAPI: Service: Networks(BASE_PROXY.bast)<br/>Endpoint: BAST_ENDPOINT.GET/PUT/POST
```

---

## SD 8 — Signature Management (Token + PIN Security Flow)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as 🏢 Admin CRPU
    participant FE as 🖥️ LMS Frontend
    participant SigAPI as ✍️ Signature API
    participant RepoAPI as 🗄️ Repository Service
    actor Pegawai as 👤 Pegawai

    Note over Admin,SigAPI: --- TAMBAH E-SIGNATURE UNTUK PEGAWAI ---

    Admin->>FE: Buka /signature-management
    FE->>SigAPI: GET /signature/all?tab=verified&page=1&size=15
    SigAPI-->>FE: { signatures: [...], count }
    FE-->>Admin: Tampil daftar e-signature (tab Terverifikasi)

    Admin->>FE: Klik "Tambah Tanda Tangan"
    FE->>SigAPI: GET /signature/eligible-employees?page=1&size=10
    SigAPI-->>FE: { employees: [{ employee_id, name, has_user_invited, signature_id }] }
    FE-->>Admin: Dropdown searchable daftar pegawai eligible

    Admin->>FE: Pilih pegawai dari dropdown
    FE->>SigAPI: GET /signature/is-already-created-pin
    SigAPI-->>FE: { is_already_created_pin: false }
    Note right of FE: buttonState = "ADD_SIGNATURE"

    Admin->>FE: Upload file PNG tanda tangan (maks 100MB)
    Admin->>FE: Klik "Tambah Tanda Tangan"
    FE-->>Admin: Modal konfirmasi muncul
    Admin->>FE: Konfirmasi "Ya"

    FE->>RepoAPI: POST /repo/upload { file: signature.png }
    RepoAPI-->>FE: { file_id: "sig_file_id" }

    FE->>SigAPI: POST /signature/{employeeId}/create { file_id, signature_management_id }
    SigAPI-->>FE: 200 OK
    FE->>SigAPI: Invalidate queries (list + eligible)
    FE-->>Admin: "Tanda tangan berhasil ditambahkan"

    Note over Admin,Pegawai: --- PEGAWAI BUAT PIN (CREATE_PIN state) ---

    Pegawai->>FE: Buka form signature (link dari notifikasi)
    FE->>SigAPI: GET /signature/is-already-created-pin
    SigAPI-->>FE: { is_already_created_pin: false }
    FE->>SigAPI: GET /signature/has-accepted-invitation/{signatureId}
    SigAPI-->>FE: { has_accepted_invitation: true }
    Note right of FE: buttonState = "CREATE_PIN"

    Pegawai->>FE: Upload tanda tangan
    Pegawai->>FE: Klik "Buat Pin"
    FE-->>Pegawai: Modal Input PIN (6 digit)
    Pegawai->>FE: Input PIN baru
    FE->>RepoAPI: POST /repo/upload { file: signature.png }
    RepoAPI-->>FE: { file_id }
    FE->>SigAPI: POST /signature/{employeeId}/create { pin: "123456", file_id }
    SigAPI-->>FE: 200 OK
    FE-->>Pegawai: "PIN & tanda tangan berhasil dibuat"

    Note over Admin,Pegawai: --- EDIT SIGNATURE (SAVE_CHANGES + Token) ---

    Admin->>FE: Klik "Edit" pada kartu pegawai di dashboard
    FE->>SigAPI: GET /signature/verify-token/{token}
    alt Token Valid
        SigAPI-->>FE: 200 OK { valid: true }
        FE->>SigAPI: PUT /signature/token/{token}/update-access-count
        SigAPI-->>FE: OK
        FE->>SigAPI: POST /signature/{signatureId}/page-visit-history
        SigAPI-->>FE: OK
        Note right of FE: buttonState = "SAVE_CHANGES"
        FE-->>Admin: Tampil form edit signature
    else Token Tidak Valid / Expired
        SigAPI-->>FE: 401 { error: "Token invalid" }
        FE->>SigAPI: DELETE /signature/token/{token}/destroy
        FE-->>Admin: Redirect ke /signature-management
    end

    Admin->>FE: Upload tanda tangan baru
    Admin->>FE: Klik "Simpan Perubahan"
    FE-->>Admin: Modal Input PIN
    Admin->>FE: Input PIN
    FE->>SigAPI: GET /signature/verify-token/{token}
    SigAPI-->>FE: { valid: true }
    FE->>RepoAPI: POST /repo/upload { file: new_signature.png }
    RepoAPI-->>FE: { file_id }
    FE->>SigAPI: POST /signature/{employeeId}/create { pin, file_id, signature_management_id }
    SigAPI-->>FE: 200 OK
    FE->>SigAPI: DELETE /signature/token/{token}/destroy
    SigAPI-->>FE: OK
    FE->>FE: Invalidate semua queries terkait signature
    FE-->>Admin: "Perubahan tanda tangan berhasil disimpan"

    Note over FE,SigAPI: Service: Networks(BASE_PROXY.signature)<br/>SIGNATURE_ENDPOINT.GET/POST/PUT/DELETE
```

---

## SD 9 — Analytics & Download Manager

```mermaid
sequenceDiagram
    autonumber
    actor User as 🔑 SA / CRPU
    participant FE as 🖥️ LMS Frontend
    participant CourseAPI as 📚 Course API
    participant EmpAPI as 👥 Employee API
    participant DLMgr as 📥 Download Manager

    Note over User,CourseAPI: --- ANALYTICS DASHBOARD ---

    User->>FE: Buka /analytics
    FE->>CourseAPI: GET /analytics/summary
    CourseAPI-->>FE: { total_users, daily_users, active_users, non_active, buyer, non_buyer }
    FE-->>User: Tampil 6 summary card

    User->>FE: Klik Tab "Daftar Kursus"
    FE->>CourseAPI: GET /analytics/courses?tab=courses&page=1&size=10
    CourseAPI-->>FE: { courses: [...], total }
    FE-->>User: Tampil tabel daftar kursus

    User->>FE: Klik Detail Kursus → /analytics/course/{courseId}
    FE->>CourseAPI: GET /analytics/course/{courseId}/classes?page=1&size=8
    CourseAPI-->>FE: { classes: [{ nama, jadwal, harga, trainer, bast, test, ... }], total }
    Note right of FE: Tabel horizontal scroll 30+ kolom
    FE-->>User: Tampil tabel detail per kelas

    User->>FE: Klik "Cetak Laporan"
    FE->>CourseAPI: GET /analytics/course/{courseId}/print
    CourseAPI-->>FE: { printable_data }
    FE-->>User: Buka halaman PrintableAnalyticsCourseDetail

    User->>FE: Klik Summary Card "Pengguna Aktif"
    FE->>CourseAPI: GET /analytics/participants?status=active&page=1
    CourseAPI-->>FE: { participants: [...], total }
    FE-->>User: Tampil daftar peserta dengan status aktif

    Note over User,DLMgr: --- DOWNLOAD MANAGER ---

    User->>FE: Buka /download-manager
    FE-->>User: Tampil 11 kartu modul download

    rect rgb(235, 245, 251)
        Note over User,EmpAPI: 📥 Download: Jabatan, Unit & Atasan
        User->>FE: Klik "Unduh Data" → Jabatan & Unit
        FE-->>User: Modal konfirmasi
        User->>FE: Konfirmasi download
        FE->>EmpAPI: GET /employees/all { export: true }
        EmpAPI-->>FE: Excel Binary (Blob)
        FE->>FE: saveAs(blob, "data-Jabatan, Unit & Atasan.xlsx")
        FE-->>User: File Excel terunduh
    end

    rect rgb(234, 250, 241)
        Note over User,CourseAPI: 📥 Download: Informasi Kursus (Filter Periode)
        User->>FE: Klik "Unduh Data" → Informasi Kursus
        FE-->>User: Modal "Filter Data Informasi Kursus"
        User->>FE: Pilih periode (created_at_start, created_at_end)
        User->>FE: Klik Download
        FE->>CourseAPI: GET /lms/export/course-information { export: true, created_at_start, created_at_end }
        CourseAPI-->>FE: Excel Binary (Blob)
        FE->>FE: saveAs(blob, "data-Informasi Kursus.xlsx")
        FE-->>User: File Excel terunduh
    end

    rect rgb(254, 249, 231)
        Note over User,EmpAPI: 📥 Download: Learning Hour Pekerja (Partitioned)
        User->>FE: Klik "Unduh Data" → Learning Hour
        FE->>EmpAPI: GET /employees/total-learning-hour
        EmpAPI-->>FE: { totalData: 45000 }
        FE-->>User: Modal "Pilih Pegawai" + info total 45,000 data

        User->>FE: Konfirmasi download semua data
        Note right of FE: totalData=45000, ROW_PER_FILE=10000<br/>→ 5 batch file
        loop Setiap Batch (i=1 sampai 5)
            FE->>EmpAPI: GET /lms/export/learning-hour { page: i, size: 10000, export: true }
            EmpAPI-->>FE: Excel Binary batch ke-i
        end
        FE->>FE: Promise.all → Tunggu semua selesai
        FE->>FE: zipFiles([file1, file2, ...], "data-Learning Hour Pekerja")
        FE-->>User: File ZIP berisi 5 file Excel terunduh
    end

    rect rgb(240, 244, 255)
        Note over User,CourseAPI: 📥 Download: Evaluasi Level 1
        User->>FE: Klik "Unduh Data" → Evaluasi Level 1 Avg
        FE->>CourseAPI: GET /lms/export/eval-avg { export: true }
        CourseAPI-->>FE: Excel Binary
        FE->>FE: saveAs(blob, "data-Evaluasi Level 1 Avg.xlsx")
        FE-->>User: File Excel terunduh
    end

    Note over FE,EmpAPI: Service: Networks(BASE_PROXY.employees) & Networks(BASE_PROXY.course)<br/>Helper: downloadFile() → saveAs() / zipFiles()
```

---

## 🎉 Ringkasan Lengkap Semua Sequence Diagram

| SD | Nama | Part | Komponen Utama | HTTP Calls |
|---|---|---|---|---|
| **SD 1** | Autentikasi SSO | Part 1 | Browser→LMS→SSO→Auth API | POST /auth/login |
| **SD 2** | Explore & Checkout | Part 1 | FE→Course→Wallet→Notif | GET explore, POST enroll, POST deduct |
| **SD 3** | Learning Journey | Part 1 | FE→Course→Repo→Cert | GET test, PUT chapter, POST eval, POST cert |
| **SD 4** | Pengajuan Vendor 6 Step | Part 2 | Vendor→FE→Course→Repo→Notif | PUT submission step 1-6 |
| **SD 5** | Revisi & Publikasi | Part 2 | CRPU→FE→Course→Notif→Vendor | PUT revision, POST publish |
| **SD 6** | Manajemen Subcon & Materi | Part 2 | Subcon→FE→Course→Repo | POST subcon, trainer, chapter, question |
| **SD 7** | Proses BAST Multi-Approval | Part 3 | 7 aktor→BAST API→Notif | PUT approve/return per level |
| **SD 8** | Signature + Token + PIN | Part 3 | Admin→FE→Sig API→Repo | POST/PUT/DELETE signature, token |
| **SD 9** | Analytics & Download Mgr | Part 3 | SA/CRPU→FE→Course→Employee | GET analytics, GET export, ZIP |

---

## 🗺️ Peta Microservice LMS Portaverse v2

```mermaid
graph TD
    FE["🖥️ LMS Frontend :3002"]

    FE --> SSO["🔐 SSO Service :3000"]
    FE --> COURSE["📚 Course API\nBASE_PROXY.course"]
    FE --> VENDOR["👔 Vendor API\nBASE_PROXY.vendor"]
    FE --> SUBCON["🏭 Subcon API\nBASE_PROXY.subcon"]
    FE --> REPO["🗄️ Repository\nBASE_PROXY.repository"]
    FE --> WALLET["💰 Wallet Service\nBASE_PROXY.wallet"]
    FE --> EMP["👥 Employee API\nBASE_PROXY.employees"]
    FE --> SIG["✍️ Signature API\nBASE_PROXY.signature"]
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

> 🎉 **SEMUA DIAGRAM SELESAI!**
> Total: 6 BPD + 7 Use Case + 4 Activity + 4 Activity + 9 Sequence = **30 Diagram**


---

