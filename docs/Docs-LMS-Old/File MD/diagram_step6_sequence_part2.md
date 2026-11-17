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
