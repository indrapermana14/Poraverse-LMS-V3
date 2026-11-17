# Graph Report - Redesign-LMS-v2  (2026-11-12)

## Corpus Check
- Corpus is ~32,564 words - fits in a single context window. You may not need a graph.

## Summary
- 597 nodes · 1483 edges · 25 communities
- Extraction: 77% EXTRACTED · 22% INFERRED · 0% AMBIGUOUS · INFERRED: 331 edges (avg confidence: 0.9)
- Token cost: 131,000 input · 66,000 output

## Community Hubs (Navigation)
- Bispro & Use Case Lintas Aktor
- Audit Fitur Aktif LMS Lama
- Pembelajaran Peserta & Wallet
- Subcon, Materi & Evaluasi L3
- Integrasi BAST Hub-PEO
- Integrasi Qubisa
- Matriks RBAC Role
- Analisis Kebutuhan Enhancement 2025
- Modul Vendor & Alur BAST
- Konteks Proyek & Masalah Flow
- Sequence Chapter & Trainer API
- Arsitektur Frontend & SOP
- Struktur Konten Kursus
- Auth SSO & Layanan Mikro
- Memori Proyek & Aturan Kerja
- Prioritas 1 & Prinsip Desain
- Pengajuan Kursus 6 Langkah
- Revisi & Publikasi Kursus
- Indeks Sequence Diagram
- Tanda Tangan Token & PIN
- Routing Role & Sequence BAST
- Aktor Admin & BAST
- Pre/Post-Test & Bank Soal
- Evaluasi Level 3 Atasan
- Checkout & Wallet Service

## God Nodes (most connected - your core abstractions)
1. `Konteks Proyek (docs/context.md)` - 58 edges
2. `Aktor CRPU (Admin Course Pool, role CRPU)` - 33 edges
3. `Integrasi Qubisa (Open API) - Alur End-to-End` - 28 edges
4. `01 - Pemetaan Fitur Aktif vs Tidak Aktif (Audit Codebase LMS V2)` - 26 edges
5. `04 - Modul Vendor & Subkontraktor (Subcon)` - 23 edges
6. `Sequence Diagram Master Index (LMS Portaverse v2, Part 1-3)` - 21 edges
7. `03 - Modul Admin Corpu & Super Admin` - 20 edges
8. `Analisis Kebutuhan Enhancement Portaverse 2025` - 20 edges
9. `LMS Frontend (lms-v2-frontend, :3002)` - 20 edges
10. `02 - Modul Learner & Pengguna Pegawai (USER)` - 19 edges

## Surprising Connections (you probably didn't know these)
- `Alur Kerja per Tugas (Analisis, Usulan flow, Usulan layout, Bangun, Periksa)` --semantically_similar_to--> `Peran yang Diharapkan (analyst, UX designer, frontend engineer, QA)`  [INFERRED] [semantically similar]
  CLAUDE.md → docs/context.md
- `Setup Lokal lms-v2-frontend (Node >= 18, npm/yarn, localhost:5173)` --semantically_similar_to--> `Perintah npm (install, dev, build)`  [INFERRED] [semantically similar]
  docs/Docs-LMS-Old/06_PANDUAN_PENGGUNA_DAN_DEVELOPER.md → CLAUDE.md
- `Stack Prototype (React 18, Vite, Mantine v5, Redux Toolkit, React Query)` --shares_data_with--> `Konteks Proyek (docs/context.md)`  [INFERRED]
  CLAUDE.md → docs/context.md
- `Rencana Pengembangan Frontend (Notification Center, Blast, Survey Engine, Calendar, RBAC, Certificates, Trainers)` --conceptually_related_to--> `Stack Prototype (React 18, Vite, Mantine v5, Redux Toolkit, React Query)`  [INFERRED]
  docs/Docs-LMS-Old/ANALISIS_KEBUTUHAN_ENHANCEMENT_PORTAVERSE_2025.md → CLAUDE.md
- `Aktor Admin CRPU (monitoring & unduh data Evaluasi Level 3)` --semantically_similar_to--> `Aktor CRPU (Admin Course Pool, role CRPU)`  [INFERRED] [semantically similar]
  docs/Docs-LMS-Old/File MD/diagram_step9_evaluasi_level_3.md → docs/Docs-LMS-Old/File MD/diagram_step2_usecase.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Alur Pengajuan, Review, Revisi & Publikasi Kursus (Subcon, Vendor, Corpu)** — docs_docs_lms_old_04_modul_vendor_dan_subcon_authoring_tools, docs_docs_lms_old_04_modul_vendor_dan_subcon_previewrab, docs_docs_lms_old_04_modul_vendor_dan_subcon_pengajuankursus, docs_docs_lms_old_03_modul_admin_corpu_dan_superadmin_reviewprocurement, docs_docs_lms_old_04_modul_vendor_dan_subcon_revisioncourse, docs_docs_lms_old_04_modul_vendor_dan_subcon_publikasikursus, docs_context_bispro_3 [EXTRACTED 1.00]
- **Learner Journey: Kuis Harian, Explore, Checkout, Belajar, Tes, Evaluasi, Sertifikat** — docs_docs_lms_old_02_modul_learner_dan_user_dailyquizroute, docs_docs_lms_old_02_modul_learner_dan_user_newhome, docs_docs_lms_old_02_modul_learner_dan_user_searchpage, docs_docs_lms_old_02_modul_learner_dan_user_coursedetailv2, docs_docs_lms_old_02_modul_learner_dan_user_checkoutv2, docs_docs_lms_old_02_modul_learner_dan_user_newdashboardv3, docs_docs_lms_old_02_modul_learner_dan_user_classpretest, docs_docs_lms_old_02_modul_learner_dan_user_classactivity, docs_docs_lms_old_02_modul_learner_dan_user_classposttest, docs_docs_lms_old_02_modul_learner_dan_user_myclassrating, docs_docs_lms_old_02_modul_learner_dan_user_myclassevaluatelevel1, docs_docs_lms_old_02_modul_learner_dan_user_inventory, docs_docs_lms_old_02_modul_learner_dan_user_myclassevaluatelevel3 [EXTRACTED 1.00]
- **Alur End-to-End Integrasi Qubisa (8 Fase)** — docs_docs_lms_old_qubisa_integration_fase_1_sinkronisasi_katalog, docs_docs_lms_old_qubisa_integration_fase_2_review_konfigurasi_kursus, docs_docs_lms_old_qubisa_integration_fase_3_approval_pengadaan, docs_docs_lms_old_qubisa_integration_fase_4_publikasi, docs_docs_lms_old_qubisa_integration_fase_5_pendaftaran_peserta, docs_docs_lms_old_qubisa_integration_fase_6_belajar_di_qubisa, docs_docs_lms_old_qubisa_integration_fase_7_callback_hasil, docs_docs_lms_old_qubisa_integration_fase_8_pasca_selesai [EXTRACTED 1.00]
- **Rantai Persetujuan BAST Multi-Aktor (CRPU, Vendor, 2 Pemeriksa, 2 Approver)** — docs_docs_lms_old_file_md_diagram_step2_usecase_crpu, docs_docs_lms_old_file_md_diagram_step2_usecase_vendor, docs_docs_lms_old_file_md_diagram_step2_usecase_pemeriksa_1, docs_docs_lms_old_file_md_diagram_step2_usecase_pemeriksa_2, docs_docs_lms_old_file_md_diagram_step2_usecase_approver_1, docs_docs_lms_old_file_md_diagram_step2_usecase_approver_2, docs_docs_lms_old_file_md_diagram_step2_usecase_bast_review_approval_berjenjang, docs_docs_lms_old_file_md_diagram_step2_usecase_upload_dokumen_revisi_bast [EXTRACTED 1.00]
- **Alur Pengajuan → Revisi → Publikasi Kursus (Vendor ↔ CRPU)** — docs_docs_lms_old_file_md_diagram_step1_bispro_bpd_3_pengajuan_publikasi_kursus, docs_docs_lms_old_file_md_diagram_step3_activity_part1_ad_4_pengajuan_kursus_vendor_6_langkah, docs_docs_lms_old_file_md_diagram_step4_activity_part2_ad_5_revisi_publikasi_kursus, docs_docs_lms_old_file_md_diagram_step2_usecase_pengajuan_kursus_6_step, docs_docs_lms_old_file_md_diagram_step2_usecase_revisi_kursus, docs_docs_lms_old_file_md_diagram_step2_usecase_publikasi_kursus_3_step, docs_docs_lms_old_file_md_diagram_step4_activity_part2_status_revisi, docs_docs_lms_old_file_md_diagram_step4_activity_part2_status_under_review, docs_docs_lms_old_file_md_diagram_step4_activity_part2_status_published [INFERRED 0.85]
- **Alur Evaluasi Level 3: Atasan Mengisi, Sistem Menyimpan, Admin CRPU Memonitor** — docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_atasan_manager, docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_admin_crpu, docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_enhancement_test, docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_lms_frontend, docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_course_api_service, docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_employee_api_service, docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_monitoring_dashboard_corpu, docs_docs_lms_old_file_md_diagram_step9_evaluasi_level_3_laporan_excel_evaluasi_level_3 [EXTRACTED 1.00]
- **Pipeline integrasi BAST: Portaverse ke Pelindo Hub ke PEO** — docs_docs_lms_old_file_md_diagram_sequence_all_bast_api, docs_docs_lms_old_file_md_diagram_bast_integration_architecture_hub_api_gateway, docs_docs_lms_old_file_md_diagram_bast_integration_architecture_hub_integration_engine, docs_docs_lms_old_file_md_diagram_bast_integration_architecture_hub_message_queue, docs_docs_lms_old_file_md_diagram_bast_integration_architecture_hub_data_transformer, docs_docs_lms_old_file_md_diagram_bast_integration_architecture_peo_external_api [EXTRACTED 1.00]
- **Enam langkah pengajuan kursus Vendor** — docs_docs_lms_old_file_md_diagram_step6_sequence_part2_step1_informasi_pengajuan, docs_docs_lms_old_file_md_diagram_step6_sequence_part2_step2_informasi_kursus, docs_docs_lms_old_file_md_diagram_step6_sequence_part2_step3_informasi_batch, docs_docs_lms_old_file_md_diagram_step6_sequence_part2_step4_detail_kelas, docs_docs_lms_old_file_md_diagram_step6_sequence_part2_step5_atribut_kelas, docs_docs_lms_old_file_md_diagram_step6_sequence_part2_step6_preview_submit [EXTRACTED 1.00]
- **Rantai multi-approval BAST (CRPU, Pemeriksa 1-2, Approver 1-2, Vendor)** — docs_docs_lms_old_file_md_diagram_step5_sequence_part1_role_crpu, docs_docs_lms_old_file_md_diagram_step7_sequence_part3_pemeriksa_1, docs_docs_lms_old_file_md_diagram_step7_sequence_part3_pemeriksa_2, docs_docs_lms_old_file_md_diagram_step7_sequence_part3_approver_1, docs_docs_lms_old_file_md_diagram_step7_sequence_part3_approver_2, docs_docs_lms_old_file_md_diagram_step5_sequence_part1_role_vendor [EXTRACTED 1.00]

## Communities (25 total, 0 thin omitted)

### Community 0 - "Bispro & Use Case Lintas Aktor"
Cohesion: 0.06
Nodes (79): BPD 1 — Proses Autentikasi & Hak Akses, BPD 3 — Proses Pengajuan & Publikasi Kursus (Vendor → CRPU), BPD 5 — Proses Administrasi BAST, Buat BAST untuk Cost Center Terkait, Catatan Revisi ke Vendor, Download ZIP Dokumen BAST, Kursus Tampil di Katalog Explore, Pengajuan Kursus Vendor 6 Step (+71 more)

### Community 1 - "Audit Fitur Aktif LMS Lama"
Cohesion: 0.07
Nodes (55): 01 - Pemetaan Fitur Aktif vs Tidak Aktif (Audit Codebase LMS V2), Modul Analytics (aktif), Modul Certificate (aktif), Modul ClassEvaluation - Popup ModalClassEvaluationList (aktif), Modul Competency & CompetencyManagement (aktif), Modul CoursePool Corpu Portal (sebagian aktif, sebagian stub), Halaman Stub CoursePool (Monitoring.jsx, RequestLearning.jsx, Calendar.jsx), Modul CourseRecommendation (aktif) (+47 more)

### Community 2 - "Pembelajaran Peserta & Wallet"
Cohesion: 0.08
Nodes (46): Diagram Step 1 — Business Process Diagram (BPD) LMS Portaverse v2, Admin Approval Pendaftaran Peserta oleh CRPU, Belajar Chapter per Chapter, BPD 2 — Proses Pembelajaran Peserta (End-to-End), BPD 6 — Proses Wallet & Pembayaran Kursus, Enroll / Checkout Kursus (gratis atau wallet), Evaluasi Level 1, Halaman Explore (cari, filter, detail kursus) (+38 more)

### Community 3 - "Subcon, Materi & Evaluasi L3"
Cohesion: 0.08
Nodes (45): Bank Soal, BPD 4 — Proses Manajemen Subcon & Pembuatan Materi Kursus, Buat Chapter Materi (drag & drop urutan, konten per chapter), Buat Soal Test (Pilihan Ganda, Essay, Upload File), Buat Subcon Baru (Form 5 Seksi), Employee Directory, Endpoint POST /course/subcon, Tambah Trainer (Internal dari Employee Directory / Eksternal dengan NPWP & Rekening Bank) (+37 more)

### Community 4 - "Integrasi BAST Hub-PEO"
Cohesion: 0.10
Nodes (39): Architecture Diagram: Integrasi BAST (Portaverse, Pelindo Hub, PEO), Backward Flow: PEO ke Pelindo Hub ke Portaverse, Mapping Table portaverse_bast_id dan peo_bast_id, Field state integrasi di tabel BAST: integration_status, peo_bast_id, hub_correlation_id, peo_confirmed_at, Status Lifecycle BAST Integration (DRAFT ... SELESAI, HUB_PROCESSING, PEO_RECEIVED, PEO_PROCESSING, PEO_SELESAI, PEO_REJECTED), Dead Letter Queue (alert Tim Integrasi, manual intervention), Forward Flow: Portaverse ke Pelindo Hub ke PEO, Hub API Gateway (auth, routing, rate limiting, IP whitelist) (+31 more)

### Community 5 - "Integrasi Qubisa"
Cohesion: 0.12
Nodes (39): Qubisa (penyedia kursus eksternal), Berkas Duplikasi ExternalCourse (DetailKursus2-5.jsx, OldCourseTab.jsx), Modul ExternalCourse (sebagian aktif, sebagian mock/staging), Modul Kursus Eksternal (NewExternalCourse.jsx, SyncTab, LogExternalCourse, ListKursusDiajukan), Integrasi Qubisa (Open API) - Alur End-to-End, Checklist Uji End-to-End Qubisa (13 langkah), Fase 1 - Sinkronisasi Katalog (POST /lms-external-course/synchronize), Fase 2 - Review & Konfigurasi Kursus (draft / waiting corpu) (+31 more)

### Community 6 - "Matriks RBAC Role"
Cohesion: 0.11
Nodes (33): Role Access Management — LMS Portaverse v2 (Matriks RBAC), Role: Admin Entitas / Unit Kerja, Role: Admin Modul (HO), Comprehensive Role Access Management (RBAC) — LMS Portaverse v2, Permission: Create BAST / Dokumen Penagihan (hanya VNDR), Permission: Ajukan Kursus 6 Step & Edit Pengajuan REVISION (SA, HO, VNDR), Role CRPU — Admin Modul (HO), Role CRPU (Unit) — Admin Entitas (+25 more)

### Community 7 - "Analisis Kebutuhan Enhancement 2025"
Cohesion: 0.17
Nodes (26): Pelindo Group, Prototype Enhancement Portaverse LMS-v2, Prioritas 3 - Modul Pendukung, Prototype Tayang (enhancement-lms.vercel.app), PT Aman Tekno Solusion, Analisis Kebutuhan Enhancement Portaverse 2025, Spesifikasi API Backend /api/v1 (notifications, blast-messages, surveys, calendar, roles, lms/certificates, lms/trainers), Fitur Blast Message (segmentasi, penjadwalan, template) (+18 more)

### Community 8 - "Modul Vendor & Alur BAST"
Cohesion: 0.18
Nodes (25): Modul Common - BAST & Course Management (aktif), Modul Vendor (aktif), Manajemen Kursus Corpu (ManagementDashboard.jsx), Review Pengadaan Kelas & Kursus (ReviewProcurementCourse.jsx, ReviewProcurementClass.jsx), 04 - Modul Vendor & Subkontraktor (Subcon), Alur Kolaborasi Kursus & BAST (Subcon, Vendor, Corpu; 3 tahap), Editor Artikel Interaktif (ArticleForm.jsx, TipTap), Authoring Tools Subcon (pembuatan konten materi & tes) (+17 more)

### Community 9 - "Konteks Proyek & Masalah Flow"
Cohesion: 0.17
Nodes (16): Konteks Proyek (docs/context.md), Belum Diputuskan (sumber data, aturan wajib, ukuran berhasil, persetujuan yang boleh dihapus), Bispro 1 - Autentikasi & Hak Akses (SSO), Bispro 2 - Pembelajaran Peserta End-to-End, Bispro 6 - Wallet & Pembayaran Kursus, Dokumentasi LMS Lama (docs/Docs-LMS-Old/, diagram teks di File MD/), Evaluasi Level 1 (diisi peserta setelah kursus), Masalah 2: Pengajuan Kelas Baru di Kursus yang Ada Tetap Banyak Langkah (+8 more)

### Community 10 - "Sequence Chapter & Trainer API"
Cohesion: 0.13
Nodes (19): Course API (BASE_PROXY.course), Employee API (BASE_PROXY.employees), Fase Belajar Chapter (loop konten, progress bar), Fase Evaluasi Level 1 (kuesioner likert), POST /course/evaluation/submit, PUT /course/chapter/{chapterId}/complete, Superadmin / SA (role, /hq), Buat Chapter Materi (loop per chapter) (+11 more)

### Community 11 - "Arsitektur Frontend & SOP"
Cohesion: 0.17
Nodes (16): Stack Prototype (React 18, Vite, Mantine v5, Redux Toolkit, React Query), 06 - Panduan Pengguna (User SOP) & Developer Guide, API Query Factory (Networks/factory.js, Networks/endpoint.js, BASE_PROXY), NewSidebar.jsx (sideMenus, shown: hasRole), Konvensi Menambahkan Modul Baru (Modules/X/Components + Pages), RoleRoute / PrivateRoute (pembatas hak akses route), SOP Corpu: Approval BAST Pelatihan, SOP Corpu: Review & Penerbitan Kursus Baru (+8 more)

### Community 12 - "Struktur Konten Kursus"
Cohesion: 0.22
Nodes (14): Bank Soal (pilihan ganda, essay, upload file), Batch (periode penyelenggaraan kursus), Chapter (berurutan, konten per chapter), Kelas, Tes: Pre-Test dan Post-Test, Status Kursus (Draft, Revisi, Published, Katalog), Struktur Konten (Pengajuan Kursus, Kursus, Batch, Kelas, Chapter, Tes), Trainer (internal dari Employee Directory atau eksternal) (+6 more)

### Community 13 - "Auth SSO & Layanan Mikro"
Cohesion: 0.18
Nodes (13): Daily Quiz Service (BASE_PROXY.dailyQuiz), HQ Service (BASE_PROXY.hq), LMS Frontend (lms-v2-frontend, :3002), Old Course Service (BASE_PROXY.oldCourse), Subcon API (BASE_PROXY.subcon), Auth API Service, Certificate Service (via BASE_PROXY.oldCourse), Fase Sertifikat (generate & download PDF) (+5 more)

### Community 14 - "Memori Proyek & Aturan Kerja"
Cohesion: 0.24
Nodes (10): CLAUDE.md - Instruksi Proyek Prototype Enhancement Portaverse LMS-v2, Catatan Keputusan (docs/decisions/YYYY-MM-DD-judul.md), Perintah npm (install, dev, build), Kode LMS v1 lama (lms-frontend, referensi baca saja), Kode LMS-v2 lama (lms-v2-frontend, referensi baca saja), Setup Lokal lms-v2-frontend (Node >= 18, npm/yarn, localhost:5173), Progress Log (docs/progress.md), Entri 2026-11-12 - Setup Memori Proyek (+2 more)

### Community 15 - "Prioritas 1 & Prinsip Desain"
Cohesion: 0.26
Nodes (10): Bispro 3 - Pengajuan & Publikasi Kursus, Bispro 4 - Manajemen Subcon & Pembuatan Materi, Masalah 5: Alur Subcon Belum Tertata, Masalah 3: Form Pengajuan Kursus Terlalu Banyak Isian, Prioritas 1 - Alur Pembuatan Konten, Subcon (SBCN), Vendor (VNDR), Admin Unit (Subholding/Regional) (+2 more)

### Community 16 - "Pengajuan Kursus 6 Langkah"
Cohesion: 0.21
Nodes (11): Repository Service (BASE_PROXY.repository), Buat Subcon Baru (form 5 seksi, foto profil + cover), GET /vendor/draft (lanjutkan draft tersimpan), POST /course/subcon (createSubcon), POST/PUT /vendor/submission (simpan per step), SD 4: Pengajuan Kursus Vendor (6 Langkah), Step 1: Informasi Pengajuan (judul, deskripsi tujuan, keterangan), Step 2: Informasi Kursus (kategori, metode, learning outcome, level, gambar) (+3 more)

### Community 17 - "Revisi & Publikasi Kursus"
Cohesion: 0.20
Nodes (12): Vendor API (BASE_PROXY.vendor), GET /course/explore (katalog, filter, search), Katalog Explore (kursus PUBLISHED tampil di sini), POST /vendor/submission/{id}/publish (VENDOR_ENDPOINT.POST.publish), Publikasi 3 Step: Review Pengajuan, Review Kursus, Review & Publish, PUT /vendor/submission/{id}/resubmit, PUT /vendor/submission/{id}/revision { notes } (VENDOR_ENDPOINT.PUT.revise), PUT /vendor/submission/{id}/submit (+4 more)

### Community 18 - "Indeks Sequence Diagram"
Cohesion: 0.44
Nodes (9): Sequence Diagram Master Index (LMS Portaverse v2, Part 1-3), Sequence Diagram Lengkap (Part 1-3, gabungan), Peta Microservice LMS Portaverse v2, Diagram Step 5: Sequence Diagram Part 1 (Auth, Explore, Learning), src/Networks/endpoint.js (sumber endpoint kodebase aktual), SD 2: Explore & Checkout Kursus, Diagram Step 6: Sequence Diagram Part 2 (Vendor, Publikasi, Subcon), SD 5: Revisi & Publikasi Kursus (CRPU Flow) (+1 more)

### Community 19 - "Tanda Tangan Token & PIN"
Cohesion: 0.39
Nodes (8): Signature API (BASE_PROXY.signature), DELETE /signature/token/{token}/destroy, GET /signature/verify-token/{token}, Pegawai (pemilik e-signature), POST /signature/{employeeId}/create { pin, file_id }, SD 8: Signature Management (Token + PIN Security Flow), Signature buttonState: ADD_SIGNATURE, CREATE_PIN, SAVE_CHANGES, PIN Tanda Tangan (6 digit)

### Community 20 - "Routing Role & Sequence BAST"
Cohesion: 0.33
Nodes (8): Enrollment Admin Approval (PENDING_APPROVAL vs langsung ENROLLED), CRPU / Admin Corpu (role, /course-pool), Peserta (role, /new-dashboard), Subcon / SBCN (role, /subcon-management), Vendor / VNDR (role, /vendor-management), SD 6: Manajemen Subcon & Pembuatan Materi, POST /bast (buat dokumen BAST per kelas & cost center), SD 7: Proses BAST End-to-End (Multi-Approval)

### Community 21 - "Aktor Admin & BAST"
Cohesion: 0.38
Nodes (7): Admin CRPU / Corpu (Corporate University), BAST (Berita Acara Serah Terima), Bispro 5 - Administrasi BAST, Superadmin (SA), Modul GamificationCentre (aktif terbatas), Pembuatan BAST Corpu (CreateBASTCorpu.jsx, ListBastInformation.jsx), Role & Responsibility Qubisa (Employee, CRPU, Vendor Qubisa, SuperAdmin)

### Community 22 - "Pre/Post-Test & Bank Soal"
Cohesion: 0.43
Nodes (7): Fase Post-Test (passing grade, retake sampai max_retake), Fase Pre-Test, POST /course/test/submit (jawaban pre/post-test), SD 3: Learning Journey End-to-End, Bank Soal Test (Pilihan Ganda, Essay, Upload File), POST /course/test/question (createQuestion), Konfigurasi Test: Pre-Test/Post-Test, passing grade, durasi, max retake

### Community 23 - "Evaluasi Level 3 Atasan"
Cohesion: 0.70
Nodes (5): Atasan, Bispro 7 - Evaluasi Level 3, Evaluasi Level 3 (penilaian atasan atas peningkatan peserta), Evaluasi Level 3 - Perubahan Perilaku (MyClassEvaluateLevel3.jsx, EntryEvaluationLevelThree.jsx), Pembuat Kuesioner Evaluasi Level 3 (CreateEvaluationLevelThreePage.jsx)

### Community 24 - "Checkout & Wallet Service"
Cohesion: 0.50
Nodes (4): Wallet Service (BASE_PROXY.wallet), Checkout Kursus (gratis vs bayar dengan Wallet, saldo cukup vs tidak), POST /course/enroll (COURSE_ENDPOINT.POST.enrollCourse), POST /wallet/deduct (cek saldo & potong wallet)

## Ambiguous Edges - Review These
- `Vendor (VNDR)` → `SOP Vendor: Pengajuan Kursus Baru (5 langkah)`  [AMBIGUOUS]
  docs/Docs-LMS-Old/06_PANDUAN_PENGGUNA_DAN_DEVELOPER.md · relation: conceptually_related_to
- `Batch (periode penyelenggaraan kursus)` → `Kelas`  [AMBIGUOUS]
  docs/context.md · relation: conceptually_related_to
- `Business Process Qubisa versi Overview (panggil API Qubisa saat pencarian)` → `Fase 1 - Sinkronisasi Katalog (POST /lms-external-course/synchronize)`  [AMBIGUOUS]
  docs/Docs-LMS-Old/qubisa-integration.md · relation: conceptually_related_to
- `Manajemen BAST CRPU (buat, monitor per cost center, download ZIP)` → `Permission: Create BAST / Dokumen Penagihan (hanya VNDR)`  [AMBIGUOUS]
  docs/Docs-LMS-Old/File MD/diagram_step8_role_management_complete.md · relation: conceptually_related_to
- `Submit Pengajuan → Status DRAFT + Notifikasi ke CRPU` → `Status Pengajuan: UNDER_REVIEW`  [AMBIGUOUS]
  docs/Docs-LMS-Old/File MD/diagram_step4_activity_part2.md · relation: conceptually_related_to
- `Endpoint POST /lms/evaluation/level-3` → `Endpoint POST /evaluation/submit-level3 (versi AD 9)`  [AMBIGUOUS]
  docs/Docs-LMS-Old/File MD/diagram_step9_evaluasi_level_3.md · relation: semantically_similar_to
- `Employee API (BASE_PROXY.employees)` → `Tambah Trainer (Internal dari karyawan / Eksternal via form)`  [AMBIGUOUS]
  docs/Docs-LMS-Old/File MD/diagram_step6_sequence_part2.md · relation: references

## Knowledge Gaps
- **17 isolated node(s):** `PT Aman Tekno Solusion`, `Modul CourseRecommendation (aktif)`, `Peta Modul Administratif Corpu & Super Admin`, `SPPD Registration (DetailSPPDRegistration.jsx, SPPDForm.jsx)`, `Standar Kualitas (ESLint, Prettier)` (+12 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 17 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Konteks Proyek (docs/context.md)` connect `Konteks Proyek & Masalah Flow` to `Audit Fitur Aktif LMS Lama`, `Integrasi Qubisa`, `Analisis Kebutuhan Enhancement 2025`, `Arsitektur Frontend & SOP`, `Struktur Konten Kursus`, `Memori Proyek & Aturan Kerja`, `Prioritas 1 & Prinsip Desain`, `Aktor Admin & BAST`, `Evaluasi Level 3 Atasan`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Aktor CRPU (Admin Course Pool, role CRPU)` (e.g. with `Role CRPU — Admin Modul (HO)` and `Aktor Admin CRPU (monitoring & unduh data Evaluasi Level 3)`) actually correct?**
  _`Aktor CRPU (Admin Course Pool, role CRPU)` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `PT Aman Tekno Solusion`, `Modul CourseRecommendation (aktif)`, `Peta Modul Administratif Corpu & Super Admin` to the rest of the system?**
  _17 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Bispro & Use Case Lintas Aktor` be split into smaller, more focused modules?**
  _Cohesion score 0.05917721518987342 - nodes in this community are weakly interconnected._
- **Why does `Aktor CRPU (Admin Course Pool, role CRPU)` connect `Bispro & Use Case Lintas Aktor` to `Pembelajaran Peserta & Wallet`, `Subcon, Materi & Evaluasi L3`, `Matriks RBAC Role`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `Vendor (VNDR)` and `SOP Vendor: Pengajuan Kursus Baru (5 langkah)`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Batch (periode penyelenggaraan kursus)` and `Kelas`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._