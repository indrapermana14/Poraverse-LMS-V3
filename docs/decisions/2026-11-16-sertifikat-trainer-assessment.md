---
type: decision
date: 2026-11-16
status: dibangun
---

# Modul Sertifikat, Trainer, dan Assessment untuk semua POV

## Konteks

Pemilik proyek meminta manajemen sertifikat, manajemen trainer, dan manajemen
assessment "seperti yang sudah pernah dibuat", dengan sertifikat dan trainer
bisa dipilih saat membuat kelas. Acuan: prototype Vercel
`Enhancement-LMS-V2-Nextjs` (`CertificateModule.tsx`, `TrainerModule.tsx`,
`AssessmentManagement.tsx`, `LandingAssessmentModule.tsx`) — hanya dibaca,
ditulis ulang dengan Mantine. Kode LMS lama: kelas punya banyak trainer
(`trainer_ids`) dan memilih template sertifikat (`CertificateSelectionModal`).

## Pilihan yang dipertimbangkan

- Desain template: form + pratinjau tanpa library, atau kanvas drag-and-drop (Konva).
- Assessment: bisa dipilih di kelas, atau berdiri sendiri.
- Database sertifikat: dari LMS saja, atau lengkap seperti Vercel (kanal SAP/THANOS/ISMA).
- Template Vendor: hanya kelas Vendor itu, atau semua setelah disetujui Corpu.

## Keputusan

- Berlaku untuk semua POV (Admin Corpu, Vendor, Subcon, Peserta).
- Kanvas drag-and-drop memakai `konva@9.3.22` + `react-konva@18.2.16`
  (dependensi baru, disetujui pemilik proyek).
- Assessment berdiri sendiri (tidak ditautkan ke kelas).
- Database sertifikat lengkap: kanal LMS, SAP, THANOS, ISMA, dan unggahan
  pegawai; sinkronisasi; rekap kadaluarsa Desember (unduh CSV).
- Template Vendor hanya muncul di kelas Vendor tersebut; template Corpu aktif
  untuk semua.
- Kelas memakai `trainerIds` (banyak trainer) dan `certTemplates` per jenis
  sertifikat. Template dikunci saat kelas terbit; data lama dikunci ke template
  bawaan (`isDefault`: tpl1 kehadiran, tpl2 kelulusan).
- Sertifikat luar LMS dari pegawai perlu verifikasi Admin Corpu; tolak wajib alasan.
- Keahlian trainer: minimal 3 kategori, nilai 1–10.

## Alasan

- Kelas lama ikut berubah tampilan bila default mengikuti template terbaru;
  penguncian mencegah sertifikat terbit berubah diam-diam.
- Template Vendor dibatasi agar identitas penyelenggara tidak dipakai pihak lain
  tanpa persetujuan.
- Assessment berdiri sendiri sesuai alur Vercel dan jawaban pemilik proyek.

## Tambahan (sesi yang sama): desain sertifikat terbit dikunci

Pemilik proyek memilih menyimpan salinan desain. Dibuat sebagai **versi template**
(`db.templateVersions`, `src/data/templateVersions.js`): setiap kali tampilan
template berubah, versi baru disimpan; sertifikat menyimpan `templateVersionId`
saat terbit (kelas LMS di `finishIfReady`, penerbitan manual di `issueCertificates`).
Alasan memakai versi, bukan salinan per sertifikat: gambar latar dan tanda tangan
tidak tersalin ribuan kali di penyimpanan. Data lama dikunci ke versi saat migrasi.
Detail sertifikat memberi keterangan bila template sudah berubah sejak terbit.

## Belum diputuskan

- Siapa mengelola daftar penandatangan (prototype: daftar tetap `SIGNER_PRESETS`).
- Sumber nyata kanal SAP/THANOS/ISMA dan TMS (prototype: data contoh).
