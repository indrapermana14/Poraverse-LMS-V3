---
type: decision
project: rebuild-lms-v2
---

# LH sertifikat luar LMS lewat persetujuan Admin

- **Keputusan (user):** sertifikat yang ditambahkan peserta disetujui Admin dulu, baru LH-nya ditambahkan.
- **Alur:** peserta mengisi jumlah LH (wajib) → menu Persetujuan atau Sertifikat → Admin menyetujui (boleh mengoreksi jumlah) atau menolak (alasan minimal 10 huruf) → peserta mendapat notifikasi.
- **Cakupan:** Admin hanya memutuskan pegawai di entitasnya dan turunannya.
- **Tafsiran:** LH dihitung pada tahun dan bulan terbit sertifikat; sertifikat tahun lain tidak menambah LH tahun ini. Batas 0,5–500 jam. Sertifikat lama yang sudah disetujui tanpa jumlah LH tidak menambah LH.
- **Belum:** Dashboard LMS (filter kelas/kursus) hanya menghitung LH dari kelas; berkas asli tidak disimpan di prototype sehingga Admin hanya melihat namanya.
- **Kode:** `certApi.js`, `notify.js`, `getAchievements`, `lhByMonth`, `CertDialogs`, `Approvals`, `reportApi.js`.
- **Perubahan (user, 2026-11-25):** isian LH peserta dan Admin dalam menit (1–30.000); ditampilkan jam:menit di detail, kartu, dan Persetujuan. Batas 0,5–500 jam di atas tidak berlaku lagi.
- **Format tampilan (user, 2026-11-25):** "10 jam 5 menit 20 detik" menggantikan jam:menit; bagian nol tidak ditulis.
