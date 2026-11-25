---
type: decision
project: rebuild-lms-v2
---

# Data lengkap kursus dan kelas terbit

- **Keputusan (catatan user):** Semua Kursus, detail kursus, dan detail kelas menampilkan status, periode pelaksanaan, total Learning Hour, dasar, hasil, tujuan, catatan procurement, dibuat/diupdate/diterima oleh, tanggal diterima, tanggal publikasi.
- **Sumber (tidak dikarang, kosong = "-"):** pelaku dan tanggal dari riwayat pengajuan (`by`) dan `changeLog`; periode dan LH dari kelas aktif; LH = jumlah durasi chapter semua kelas aktif.
- **Tafsiran:** diterima = disetujui Corpu di review; kursus buatan Admin tidak direview sehingga "-". Review dan publikasi digabung, jadi tanggalnya sama.
- **Kode:** `recordFacts`, `courseFacts`, `classFacts` (`api.js`), `components/CourseFacts.jsx`, `useUserMutation` (`hooks.js`), `AdminCourses`, `AdminCourseDetail`.
- **Ikut diperbaiki:** catatan procurement dan kursus eksternal kini tersimpan lewat "Ubah info".
