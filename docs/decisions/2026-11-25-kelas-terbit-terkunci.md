---
type: decision
project: rebuild-lms-v2
---

# Kelas terbit tidak bisa diubah

- **Keputusan (catatan user):** kelas hanya bisa diubah sebelum terbit. Tombol Ubah dihapus dan `updateClass` menolak perubahan.
- **Pengecualian (tafsiran):** wallet yang ditolak approver boleh diganti ("Ganti wallet"), karena tanpa itu pendaftaran peserta target buntu.
- **Tetap bisa:** arsip/pulihkan, menyusun materi, Ubah info kursus. Kelas diarsipkan tetap terkunci karena pernah terbit.
- **Dampak:** Subcon, trainer, jadwal, dan gambar kelas terbit tidak bisa diganti.
- **Kelas belum terbit:** tampil di tab Kelas (draft Admin dan pengajuan Vendor yang sudah dikirim).
- **Peserta wajib:** Detail kelas → "Lihat daftar peserta" (`TargetPeople.jsx`, `targetPeople`); nama hanya dari direktori contoh.
- Membatalkan sebagian [[2026-11-25-data-kursus-terbit]]: kelas tidak lagi diubah dari halaman detail.
