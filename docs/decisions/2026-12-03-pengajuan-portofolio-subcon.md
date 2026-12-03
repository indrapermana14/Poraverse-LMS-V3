---
type: decision
project: rebuild-lms-v2
---

# Pengajuan kursus dan kelas dari portofolio Subcon

Menggantikan sebagian [[2026-11-26-portofolio-subcon]] (kelas portofolio lepas dan usulan kursus tanpa kelas).

- **Konteks (catatan user 2026-12-03):** portofolio Subcon hanya berisi kelas lepas; seharusnya Subcon bisa mengajukan kursus baru (minimal satu kelas) atau kelas baru untuk kursus terbit miliknya.
- **Pilihan:**
  - tujuan pengajuan: Vendor dulu lalu Admin Corpu, atau langsung ke Admin Corpu;
  - fitur lama: diganti, atau dipertahankan di samping alur baru.
- **Keputusan (user):** Vendor dulu lalu Admin Corpu; tab Usulan dan kelas portofolio lepas diganti alur baru.
- **Alasan:** Subcon berada di bawah Vendor, dan harga Vendor/katalog, jadwal, serta pembayaran tetap urusan Vendor. Satu tempat pengajuan lebih mudah dipahami daripada tiga (kelas lepas, usulan, pilih dari portofolio).
- **Alur:** Subcon Draft (simpan otomatis) → Ajukan → Vendor "Proses jadi pengajuan" (draft Vendor terisi kursus, kelas, Harga Subcon, Subcon sebagai penyusun materi) atau "Kembalikan ke Subcon" (catatan wajib, status Perlu perbaikan) → Vendor kirim → Admin Corpu review → Terbit.
- **Kelas baru:** hanya untuk kursus terbit yang kelasnya disusun Subcon itu dan penyelenggaranya Vendor induknya. Diproses sebagai pengajuan kelas baru (`type: 'CLASS'`), isian lain mewarisi kelas terakhir; materi dikosongkan karena Subcon yang menyusun.
- **Data:** tetap memakai `courseRequests` (`fromSubcon`) ditambah `kind` (COURSE/CLASS), `courseId`, `description`, `subconClasses`, status `DRAFT` (tidak terlihat Vendor). Migrasi `migrateSubconRequests` (`seed.js`): kelas portofolio lepas dan usulan SENT/DECLINED menjadi draft; dua contoh pengajuan s1 menunggu Vendor.
- **Tafsiran:** gambar kelas Subcon belum ikut ke draft Vendor (format penyimpanan berbeda, sama seperti sebelumnya); Vendor boleh mengubah semua isian dari Subcon sebelum mengirim.
- **Kode:** `data/subconApi.js` (`saveSubconRequest`, `deleteSubconRequest`, `SUBCON_STAGE`), `respondCourseRequest` di `api.js`, `modules/subcon/pages/SubconPortfolio.jsx`, `SubconRequestForm.jsx` (rute `/subcon/portofolio/pengajuan/:id`), `CourseRequestsPage.jsx` (drawer Vendor), `BatchStep.jsx` (tombol portofolio dihapus).
