---
type: keputusan
project: rebuild-lms-v2
tanggal: 2026-11-12
topik: lingkup awal, sumber data, basis kode, persetujuan yang digabung
---

# Keputusan: lingkup awal dan dasar prototype

Menjawab empat butir "Belum diputuskan" di [[context]]. Diputuskan pemilik
proyek pada sesi 2026-11-12. Dasar analisis: [[2026-11-12-peran-crpu]].

## Konteks

Repo `Redesign-LMS-v2` baru berisi `docs/`; belum ada kode. Modul acuan
(certificate, trainer, assessment/survey) yang disebut `CLAUDE.md` tidak ada
di repo ini.

## Keputusan

| Hal | Pilihan yang dipertimbangkan | Keputusan | Alasan |
|---|---|---|---|
| Lingkup awal | Pengajuan + review; seluruh Prioritas 1; sisi peserta | **Pengajuan kursus baru + kelas baru (Vendor) dan review/terbit (CRPU)** | Inti Prioritas 1, menjawab Masalah 1–4, paling cepat bisa dicoba |
| Sumber data | Data tiruan; API asli | **Data tiruan** (tanpa backend) | Bisa tayang di Vercel dan dicoba tanpa akses/kredensial |
| Basis kode | Scaffold baru; lanjutkan repo lain | **Scaffold baru di repo ini** (Vite, React 18, Mantine v5, Redux Toolkit, React Query) | Tidak ada kode yang bisa dilanjutkan di sini; pola komponen ditetapkan baru |
| Persetujuan | Gabung review + publikasi; kelas baru jalur cepat; pertahankan semua | **Gabung review pengajuan + publikasi 3 langkah menjadi satu layar**, dan **kelas baru di kursus terbit hanya di-review bagian kelasnya** | Kedua tahap lama memeriksa data yang sama; konten kursus sudah pernah disetujui |

## Perubahan di sesi yang sama: jalur peserta ikut putaran pertama

Lingkup awal diperluas: **dua jalur sekaligus** dalam satu prototype dan satu
data tiruan, yaitu jalur pengelola (di atas) dan jalur peserta (jelajah, beli,
belajar chapter, sertifikat, LH). Alasan: usulan pertama hanya menghasilkan
panel admin; kursus yang diterbitkan CRPU harus terlihat dipakai peserta.

Aturan yang ditetapkan pemilik proyek:

- **Satuan LH:** jam belajar (durasi), bukan poin terpisah.
- **Dua sertifikat per kelas:**
  - Sertifikat Kehadiran: peserta menyelesaikan kursus/kelas.
  - Sertifikat Kelulusan: menyelesaikan kursus/kelas dan lulus pre-test dan/atau post-test.
  - Cocok dengan backend: `certificates[].type` kelas menerima `attendance` dan
    `completion` (`lms-service/src/controllers/lms-course/lmsCourse.dto.js:264`),
    label "Kehadiran"/"Kelulusan" (`services/certificate.service.js:69`). Enum
    juga punya `certification`; tidak dipakai di putaran ini.
- **Kapan LH masuk:** pemilik proyek menyebut "saat kursus/kelas selesai".
  **Kode backend berbeda:** LH = `SUM(time_track)` chapter yang `is_finished = 1`
  (`lms-service/src/repositories/lms-dashboard/learning-hour.repository.js:17`),
  diperbarui tiap chapter selesai
  (`services/lms-class-activity/update-accumulated-learning-hour.service.js`).
  Yang terjadi saat kelas `COMPLETED` adalah pemberian poin karma
  (`COURSE_FINISH_*`, `models/LmsEnrollment.js:210`).
  **Keputusan (2026-11-12): prototype mengikuti backend, LH bertambah tiap
  chapter selesai** dan totalnya dirangkum di layar selesai kelas. Alasan:
  peserta melihat progresnya dan angka prototype sama dengan produk.

Repo backend acuan (hanya dibaca): LMS v1
`/Users/muhammadindrapermana/Documents/src/ilcs/portaverse/BE/course-service`,
LMS v2 `/Users/muhammadindrapermana/Documents/src/ilcs/portaverse/BE/lms-service`.

## Belum tercakup keputusan ini

- Syarat kelulusan pre-test: BPD 2 menyebut peserta boleh lanjut walau tidak
  lulus pre-test; perlu dipastikan apakah pre-test ikut menentukan Sertifikat
  Kelulusan.

- Rantai pengadaan (`waiting shregap`, `waiting stakeholder`) untuk kursus vendor internal.
- Persetujuan peserta dan rantai BAST: tidak diubah.
- Ukuran berhasil prototype.
