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
