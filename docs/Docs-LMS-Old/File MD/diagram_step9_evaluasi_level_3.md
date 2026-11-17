# 📊 Diagram Step 9 — Evaluasi Level 3 (Penilaian Atasan)
## LMS Portaverse v2

> **Scope:** Dokumentasi Proses Bisnis (BPD), Alur Aktivitas (AD), Diagram Urutan (SD), dan Referensi Kodebase untuk Evaluasi Level 3 (Evaluasi Dampak Pembelajaran oleh Atasan/Manager Peserta).
> Dibuat untuk melengkapi dokumentasi LMS V2 berdasarkan analisis kode aktual.

---

## 💡 Pendahuluan Evaluasi Level 3
Dalam model evaluasi pembelajaran Kirkpatrick, **Evaluasi Level 3 (Behavior)** bertujuan untuk mengukur sejauh mana peserta menerapkan pengetahuan, keterampilan, dan sikap yang baru diperoleh dari pelatihan ke dalam pekerjaan sehari-hari mereka.
Di LMS Portaverse v2, proses ini disebut juga sebagai **"Penilaian dari Atasan"** atau **"Peningkatan Peserta Kursus"**, di mana:
* **Pengisi Evaluasi:** Atasan langsung (Supervisor/Manager) dari peserta kursus.
* **Waktu Pengisian:** Dilakukan setelah peserta menyelesaikan pelatihan (post-test & evaluasi level 1).
* **Fokus Penilaian:** Mengukur peningkatan performa peserta melalui kuesioner terstruktur (*Enhancement Test*).

---

## 1. 📊 BPD 7 — Proses Bisnis Evaluasi Level 3 (End-to-End)

```mermaid
flowchart TD
    START([⚫ Kelas Pelatihan Selesai]) --> A1[Peserta Selesaikan Post-Test & Eval Level 1]
    A1 --> A2[Sistem Deteksi Atasan/Manager Peserta via Employee Directory]
    A2 --> A3[Sistem Kirim Notifikasi ke Atasan untuk Penilaian Level 3]
    A3 --> A4[Atasan Buka Dashboard Belajar / Tim]
    
    A4 --> A5{Sudah Mengisi Evaluasi?}
    A5 -- Belum --> A6[Klik 'Kerjakan Evaluasi Level 3']
    A6 --> A7[Isi Pertanyaan Kuesioner Peningkatan Peserta]
    A7 --> A8[Submit Evaluasi Level 3]
    A8 --> A9[Sistem Simpan Data & Update Status -> Completed]
    
    A5 -- Sudah --> A10[Tampil Status: Selesai / Completed]
    
    A9 --> B1[Admin CRPU Buka Dashboard Corpu]
    B1 --> B2[Akses Menu 'Berita Acara Serah Terima' atau 'Evaluasi']
    B2 --> B3[Monitoring Persentase Kelulusan & Pengisian Eval Level 3]
    B3 --> B4[Unduh Laporan Excel Evaluasi Level 3]
    B4 --> END([🏁 Proses Evaluasi Selesai])

    style START fill:#2C3E50,color:#fff
    style A9 fill:#27AE60,color:#fff
    style END fill:#27AE60,color:#fff
```

---

## 2. 📊 AD 9 — Alur Aktivitas Penilaian & Monitoring (Activity Diagram)

```mermaid
flowchart TD
    START(["⚫ Start"]) --> A1

    subgraph ATASAN ["👤 Atasan / Manager"]
        A1["Terima Notifikasi Pengisian Evaluasi"]
        A2["Buka Halaman Tim / Dashboard Belajar"]
        A3["Klik 'Kerjakan Evaluasi Level 3' Peserta"]
        A4["Isi Esai & Pilihan Ganda (Enhancement Test)"]
        A5["Klik Submit Penilaian"]
    end

    subgraph SISTEM ["🖥️ Sistem / LMS API"]
        S1["Kirim Email / Notifikasi In-App ke Atasan"]
        S2["Tampilkan Form Pertanyaan Penilaian Peserta"]
        S3["POST /evaluation/submit-level3"]
        S4["Update Status Evaluasi Peserta -> Completed"]
        S5["Tampilkan Data Real-Time di Dashboard Corpu"]
        S6["Export Data ke Format Excel (.xlsx)"]
    end

    subgraph CRPU ["🏢 Admin CRPU"]
        C1["Buka Menu Dashboard Corpu"]
        C2["Pilih Kursus & Klik Tab 'Data Level Evaluasi 3'"]
        C3["Klik 'Lihat evaluasi lengkap' (Melihat Kuesioner Atasan)"]
        C4["Klik 'Unduh Data' (Laporan Excel)"]
        C5(["✅ Laporan Excel Tersimpan"])
    end

    A1 --> A2 --> A3
    A3 --> S2 --> A4 --> A5
    A5 --> S3 --> S4 --> S5
    
    S5 --> C1 --> C2 --> C3
    C2 --> C4 --> S6 --> C5

    style START fill:#2C3E50,color:#fff
    style C5 fill:#27AE60,color:#fff
```

---

## 3. 📊 SD 10 — Diagram Urutan Teknis Evaluasi Level 3 (Sequence Diagram)

```mermaid
sequenceDiagram
    autonumber
    actor Mgr as 👤 Atasan / Manager
    actor Admin as 🏢 Admin CRPU
    participant FE as 🖥️ LMS Frontend
    participant CourseAPI as 📚 Course API Service
    participant EmpAPI as 👥 Employee API Service

    Note over Mgr,CourseAPI: --- PROSES PENGISIAN OLEH ATASAN ---
    
    Mgr->>FE: Buka Dashboard Tim / Class Activity Sidebar
    FE->>CourseAPI: GET /lms/class/{classId}/evaluation-level-3/info
    CourseAPI-->>FE: { has_completed: false, trainee_info, questions }
    FE-->>Mgr: Tampil Opsi "Kerjakan Evaluasi Level 3"
    
    Mgr->>FE: Klik "Kerjakan" & Isi Kuesioner (Enhancement Test)
    Mgr->>FE: Klik "Submit"
    FE->>CourseAPI: POST /lms/evaluation/level-3 { trainee_id, answers: [...] }
    CourseAPI->>CourseAPI: Simpan jawaban & set status -> Completed
    CourseAPI-->>FE: 200 OK (Evaluasi Berhasil Disubmit)
    FE-->>Mgr: Tampil Notifikasi Sukses

    Note over Admin,CourseAPI: --- PROSES MONITORING & UNDUH DATA OLEH ADMIN ---

    Admin->>FE: Buka Dashboard Corpu /course-pool/course/{id}/evaluation
    FE->>CourseAPI: GET /course/analytic/evaluation/{courseId}?level=3&page=1&size=10
    CourseAPI->>EmpAPI: Ambil Informasi Peserta & Manager
    EmpAPI-->>CourseAPI: { employee_details, manager_details }
    CourseAPI-->>FE: { pages: [{ course_evaluation_analytic: [...] }], total_employee, total_employee_has_completed }
    FE-->>Admin: Tampil Tabel Data Level Evaluasi 3

    Admin->>FE: Klik "Lihat evaluasi lengkap"
    FE->>FE: Panggil Modal (MODAL_IDS.POOL_COURSES.EVALUATION_LEVEL_3)
    FE-->>Admin: Tampil Kuesioner detail (Enhancement Test) yang diisi Atasan

    Admin->>FE: Klik "Unduh Data"
    FE->>CourseAPI: GET /course/analytic/evaluation/{courseId}?level=3&is_download=true
    CourseAPI-->>FE: Excel Binary (Blob)
    FE->>FE: saveAs(blob, "Data Level Evaluasi 3.xlsx")
    FE-->>Admin: File Excel terunduh
```

---

## 4. 🗄️ Referensi Kodebase & Pemetaan Fitur Aktual

Berdasarkan struktur kode nyata di LMS Frontend, berikut adalah pemetaan modul dan file yang menangani fitur Evaluasi Level 3:

| Komponen UI / Fitur | Lokasi File Aktual | Detail Teknis |
|---|---|---|
| **Daftar Evaluasi (Tabel)** | [EvalLevel3.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/CoursePool/Pages/CoursePoolDetail/NewMenu/DetailEvalLevel/EvalLevel3.jsx) | Menampilkan tabel status evaluasi dengan data peserta & manajer. Memanggil API `COURSE_ENDPOINT.GET.adminCourseAnalyticEvaluation(courseId, 3)`. |
| **Modal Detail Evaluasi** | [ModalEvalLevel3.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/CoursePool/Pages/CoursePoolDetail/NewMenu/DetailEvalLevel/ModalEvalLevel3.jsx) | Membuka modal dengan ID `MODAL_IDS.POOL_COURSES.EVALUATION_LEVEL_3` untuk melihat form detail penilaian. |
| **Form Penilaian Atasan** | [EnhancementTest.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/CoursePool/Pages/CoursePoolDetail/NewMenu/DetailEvalLevel/EnhancementTest.jsx) | Komponen yang merender daftar pertanyaan esai & pilihan ganda untuk mengevaluasi peningkatan performa peserta. |
| **Sidebar Pembelajaran** | [TraineeClassActivitySidebar.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/NewDashboard/Components/ClassDetails/TraineeClassActivitySidebar.jsx) | Merender tombol navigasi untuk mengarahkan pengguna menyelesaikan evaluasi Level 3. |
| **ID Modal Terdaftar** | [modalIds.js](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Components/Modals/modalIds.js) | Mendaftarkan ID Modal: `EVALUATION_LEVEL_3: "pool-courses-event-level-3"`. |

---
*Dokumen ini dirancang khusus untuk memandu pengembang dan analis bisnis (system analyst) dalam memahami, memelihara, dan mengembangkan alur Evaluasi Level 3 di LMS Portaverse v2.*
