---
type: dokumentasi-teknis
tanggal: 2026-11-19
status: draft untuk tim developer
---

# Dokumentasi teknis LMS Portaverse (redesign)

Dokumentasi ini menjelaskan LMS hasil redesign (prototype di repo ini) agar
tim developer bisa membangunnya di produk Portaverse. Isinya: aktor, flow,
status, model data, rekomendasi struktur tabel, dan kebutuhan API.

> **Prinsip utama:** pakai data yang sudah ada di Portaverse. Fitur yang belum
> punya sumber data tidak dikarang; di prototype ditandai "Fitur ini menunggu
> sumber data" ([[2026-11-19-data-nyata-rumpun-dan-minat-aspirasi]]).

## Ringkasan struktur data (baca ini dulu)

**Keputusan pemilik proyek (2026-11-19): modul yang diredesign memakai tabel
baru berawalan `tb_lms_v3_`; modul yang tidak diubah tetap memakai tabel lama.**

| Bagian | Tabel |
|---|---|
| Modul redesign (33 tabel baru) | Pengajuan, permintaan kursus, kursus, kelas (+ klasifikasi, aturan target, trainer, sertifikat, media), materi, trainer, pendaftaran, progres, hasil tes, rating, Evaluasi L1, sertifikat terbit, kurasi, minat → `tb_lms_v3_*` |
| Modul tetap (tabel lama) | BAST, wallet, learning credit, pengadaan/lumpsum, presensi, forum, Evaluasi Level 3, integrasi eksternal/Qubisa |
| Master di luar LMS (tetap) | `tb_employee`, `tb_group_master`, `tb_jobfam`, `tb_job_function`, `tb_competency`, `tb_course_certificate(_layout)`, `tb_signature_management` |

Cara keduanya hidup berdampingan:
1. **ID dipertahankan** saat migrasi, jadi `lms_class_id` di BAST, wallet, dan
   learning credit tetap menunjuk kelas yang sama.
2. Tabel lama yang diganti diberi nama `tb_lms_legacy_*`, lalu dibuat **view
   dengan nama lama** (`tb_lms_class`, `tb_lms_enrollment`, …) supaya modul lama
   tetap bisa membaca tanpa diubah.
3. Kode lama yang **menulis** ke tabel inti (integrasi Qubisa, cron status
   kelas, penghapusan pendaftaran di wallet/dashboard) dipindah ke tabel v3
   sebelum cutover.

Rincian, kamus kolom, DDL, view, migrasi, dan risiko:
[[05-rekomendasi-struktur-tabel]]. Rekomendasi sebelumnya (tetap memakai tabel
lama) diarsipkan di [[05-rekomendasi-opsi-a-tabel-lama]].

## Isi

| No | Dokumen | Untuk siapa | Isi |
|---|---|---|---|
| 1 | [[01-arsitektur-dan-aktor]] | Semua | Konteks sistem, service, aktor, peran dan cakupan entitas |
| 2 | [[02-flow-proses]] | BA, FE, BE | Flow diagram dan sequence diagram setiap proses |
| 3 | [[03-status-dan-aturan-bisnis]] | BE, QA | Diagram status, aturan bisnis, pemetaan status lama → baru |
| 4 | [[04-model-data-dan-erd]] | BE, DBA | ERD tabel yang ada, hubungan dengan tabel v3, pemetaan data prototype |
| 5 | [[05-rekomendasi-struktur-tabel]] | BE, DBA, Tech lead | Struktur tabel `tb_lms_v3_*`: batas modul, kamus, DDL, view kompatibilitas, migrasi |
| 6 | [[06-api-dan-pemetaan-layar]] | FE, BE | Layar prototype → endpoint yang ada / perlu dibuat |
| 7 | [[07-rbac-dan-notifikasi]] | BE, FE, QA | Matriks izin per peran, menu, aturan akses; matriks notifikasi (event, penerima, kanal) dan pengingat |
| A | [[lampiran-a-skema-tb-lms]] | BE, DBA | Skema lengkap 85 tabel `tb_lms_*` dari staging |

Dokumen pendukung yang sudah ada:
- [[analisis-data-staging-perkembangan]]: data staging untuk Perkembangan Saya.
- `docs/decisions/`: alasan setiap keputusan desain.
- `docs/context.md`: lingkup, aktor, dan hal yang belum diputuskan.

## Cara membaca

1. Tech lead dan BA: README → 01 → 02 → 05.
2. Backend: 03 → 04 → 05 → 06 → lampiran A.
3. Frontend: 02 → 06, lalu jalankan prototype (`npm run dev`) dan buka layar
   yang disebut di dokumen 06.
4. QA: 02 (skenario per aktor) dan 03 (aturan yang harus diuji).

Diagram ditulis dengan Mermaid. Diagram tampil langsung di Obsidian, GitHub,
dan GitLab. Di editor lain, salin blok `mermaid` ke https://mermaid.live.

## Sumber dan tingkat kepastian

| Sumber | Dipakai untuk | Kepastian |
|---|---|---|
| Database staging Portaverse (read-only, 2026-11-19) | Skema, jumlah baris, nilai status | Tinggi untuk struktur; jumlah baris perlu dicek di produksi |
| Repo BE `lms-service`, `employee-service`, `pms-service`, `smartplan-kpi` | Tabel yang benar-benar dipakai, rumus LH, endpoint | Tinggi |
| Repo FE `lms-v2-frontend` | Istilah layar lama (Rumpun, Fungsi, Organisasi) | Tinggi |
| Prototype repo ini (`src/data/*.js`) | Flow dan aturan baru yang disetujui pemilik proyek | Tinggi (sudah disetujui), kecuali yang ditandai "asumsi" |
| `docs/Docs-LMS-Old/` | Flow lama | Sedang (dokumen lama) |

Hal yang **belum diputuskan** ditandai ⚠️ di setiap dokumen dan dirangkum di
[[05-rekomendasi-struktur-tabel#11. Pertanyaan yang tersisa]].

## Istilah

| Istilah | Arti | Tabel |
|---|---|---|
| Kursus | Judul pelatihan yang tampil di katalog | `tb_lms_course` |
| Kelas / Batch | Satu penyelenggaraan kursus dengan jadwal sendiri. **Batch = kelas** (keputusan 2026-11-18); tier tidak dipakai | `tb_lms_class` |
| Pengajuan | Usulan kursus baru atau kelas baru dari Vendor/Admin yang direview Admin Corpu | `tb_lms_v3_submission` |
| Materi | Chapter dan tes sebuah kelas | `tb_lms_chapter`, `tb_lms_test` |
| Rumpun jabatan | Job family | `tb_jobfam` |
| Fungsi jabatan | Job function | `tb_job_function` |
| Organisasi | Unit penyelenggara kursus | `tb_group_master` |
| LH | Learning Hours, jam belajar, satuan detik di database | `tb_lms_chapter_progress.time_track` |
| Admin Corpu | Admin Corporate University (CRPU): Pusat atau Entitas | peran |
| Subcon | Subkontraktor Vendor yang menyusun materi dan menyediakan trainer | `tb_subcon` |
