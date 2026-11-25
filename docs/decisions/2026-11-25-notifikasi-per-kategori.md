---
type: decision
project: rebuild-lms-v2
---

# Notifikasi per kategori

- **Keputusan (user):** lonceng menampilkan notifikasi per kategori dan mengarahkan ke halaman terkait, mengikuti pola lonceng Portaverse.
- **Kategori:** Pengajuan, Kursus, Materi, Sertifikat, Wallet; chip hanya muncul bila ada isinya. Filter status, pilih banyak, tandai dibaca/belum, hapus, sematkan, halaman "Lihat semua" (`/…/notifikasi`).
- **Status per user:** dibaca, disematkan, dihapus disimpan per user karena notifikasi Admin/Vendor/Subcon dibagi.
- **Isi awal** dibuat dari data nyata (`notifBackfill.js`), bukan karangan.
- **Tidak dibuat:** tab modul Pemberitahuan/KMS/TMS, kategori BAST, Social, Signature (tidak ada datanya di prototype), email dan push.
- **Kode:** `data/notify.js`, `components/NotificationList.jsx`, `NotificationBell.jsx`, `NotificationPage.jsx`, `useHashScroll.js`.

Memperluas [[2026-11-25-penolakan-dan-notifikasi]].
