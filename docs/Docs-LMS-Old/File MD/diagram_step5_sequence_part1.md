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
