---
type: decision
project: rebuild-lms-v2
---

# Vendor menghentikan pengajuan

- **Konteks:** Pengajuan Saya tidak punya aksi batal; hapus draft tidak terjangkau dari daftar; permintaan Admin menggantung bila draft-nya dihapus.
- **Keputusan (disetujui user):** menu ⋯ per baris dan tombol di detail, satu aksi sesuai tahap (`submissionExit`):
  - draft belum pernah dikirim → Hapus draft;
  - draft/revisi dari permintaan Admin → Kembalikan ke Admin (alasan wajib; permintaan jadi DECLINED);
  - revisi atau draft yang pernah dikirim → Batalkan pengajuan (alasan wajib; status baru `CANCELLED`);
  - menunggu review → Tarik kembali (menjadi draft).
- Corpu tetap menolak hanya dari Antrean Review, setelah membaca isinya.
- **Alasan:** draft yang pernah dikirim tidak dihapus supaya riwayat review tetap ada.
- **Kode:** `components/SubmissionExit.jsx`, `SubmissionTable.jsx`, `SubmissionDetail.jsx`, `exitSubmission` (`api.js`).

Terkait: [[2026-11-25-kursus-vendor-sebagai-permintaan]]
