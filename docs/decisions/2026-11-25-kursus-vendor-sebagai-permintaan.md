---
type: decision
project: rebuild-lms-v2
---

# Kursus Admin dengan penyelenggara Vendor = permintaan ke Vendor

- **Konteks:** Admin Corpu/Superadmin yang memilih penyelenggara Vendor harus mengisi semua langkah dan langsung menerbitkan (catatan user 2026-11-25).
- **Keputusan:**
  - Admin hanya mengisi langkah 1–2 lalu "Kirim ke Vendor". Disembunyikan: harga, Subcon/trainer/contact person, evaluasi/sertifikat/tes, kompetensi dan jabatan tambahan, administrasi dan dokumen, materi.
  - Draft Admin berubah menjadi permintaan kursus (`courseRequests` dengan `course` dan `classes`); tidak bisa diterbitkan langsung.
  - Vendor menerima → draft pengajuan terisi dan semua isian kursus/kelas bisa diubah; entitas pemilik tetap pilihan Admin. Vendor melengkapi sisanya, lalu Corpu mereview seperti biasa.
  - Ditolak/dibatalkan → "Minta ke Vendor lain" membuka lagi data yang sama sebagai draft Admin.
- **Alasan:** data harga, trainer, dan sertifikat ada di Vendor; review Corpu dipertahankan karena Vendor boleh mengubah isian.
- **Tafsiran:** bagian Subcon, pre/post-test, dan materi ikut diserahkan ke Vendor; metode pembayaran tetap diisi Admin; form singkat "Buat permintaan kursus" tetap ada.
- **Kode:** `isVendorRequest`, `requestClass`, `missingRequestClass` (`rules.js`); `sendDraftAsRequest`, `reopenRequestAsDraft` (`api.js`); `SubmissionEditor`, `ClassEditor`, `BatchStep`, `CourseRequestsPage`.

Terkait: [[2026-11-19-fase-3-analytics-dan-permintaan-kursus]]
