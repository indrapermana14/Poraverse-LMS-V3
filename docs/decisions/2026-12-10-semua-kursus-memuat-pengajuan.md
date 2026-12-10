---
type: keputusan
tanggal: 2026-12-10
---

# Semua Kursus memuat pengajuan dan kelas

> Mengubah tab status di [[2026-12-09-freeze-dan-dashboard-semua-kursus]] menjadi
> filter; melengkapi [[2026-12-10-status-materi-belum-siap]].

## Konteks

Semua Kursus hanya memuat kursus terbit; pengajuan hanya ada di Antrean Review
dan kelas hanya di detail kursus. User meminta semua kursus dan kelas dengan
status apa pun tampil di Semua Kursus, ditambah filter status kursus dan filter
kelas (pengajuan kelas baru dan materi).

## Keputusan

- Baris kursus: kursus disetujui + pengajuan kursus (Draft, Menunggu review,
  Perlu revisi, Ditolak, Dibatalkan), termasuk Qubisa. Urut dari yang terbaru.
- Baris kelas di bawah kursusnya (kelas terbit, diarsipkan, dan pengajuan kelas
  baru). Bawaan tertutup (permintaan user 2026-12-10); dibuka lewat panah atau
  "Tampilkan kelas".
- Tab status diganti filter **Status kursus**; bawaan semua status. Filter
  **Kelas**: pengajuan kelas baru per status, atau status materi. Kelas yang
  diarsipkan tidak ikut filter materi. Bila filter Kelas dipakai, hanya kelas
  yang cocok yang tampil.
- Draft Vendor yang belum dikirim **tidak** terlihat Admin Corpu (dikonfirmasi
  user 2026-12-10), sama seperti Antrean Review. Yang berstatus Draft di tabel
  ini hanya draft buatan Admin Corpu.
- Permintaan kursus yang belum diterima Vendor tetap di Tugas Saya, karena belum
  menjadi pengajuan.
- Kolom Materi dipindah ke sebelah Status. Dashboard mendapat kartu Pengajuan;
  grafik rumpun dan penyelenggara tetap hanya kursus disetujui.

## Kode

`getAdminCourses` (`kind`, `state`, `classes`, `link`) di `src/data/api.js`;
`qubisaOpenDrafts` di `src/data/qubisaApi.js`; `COURSE_STATE`,
`matchesCourseState` di `src/data/rules.js`; `AdminCourses.jsx`,
`CourseDashboard.jsx`.
