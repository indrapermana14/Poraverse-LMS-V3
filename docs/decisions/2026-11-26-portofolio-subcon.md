---
type: decision
project: rebuild-lms-v2
---

# Portofolio Subcon dan usulan kursus

- **Permintaan user:** modul portofolio untuk Subcon; Subcon dapat mengusulkan kursus baru, dan kursus yang disetujui dan diproses menjadi portofolio kursus dan kelasnya.
- **LMS lama:** Subcon mengisi kelas portofolio (nama, gambar, deskripsi, keterangan dan tujuan spesifik, harga Subcon); Vendor memilih kelas itu untuk membuat draft pengajuan (`createCourseFromPortfolio`, satu kelas = satu batch).
- **Keputusan (user, 2026-11-26):**
  - Usulan dikirim ke Vendor induk. Diterima: draft pengajuan Vendor terisi, Subcon otomatis penyusun materi; tetap direview Admin Corpu. Ditolak: alasan wajib; Subcon boleh memperbaiki lalu mengirim lagi, atau membatalkan (alasan wajib) sebelum diterima.
  - Kursus masuk portofolio saat terbit. Portofolio otomatis berisi semua kursus terbit dengan kelas yang materinya disusun Subcon itu.
  - Kelas portofolio manual seperti LMS lama ikut dibuat; Vendor membuat pengajuan dari kelas terpilih.
- **Tafsiran:** usulan memakai alur permintaan kursus (`courseRequests` dengan `fromSubcon`) supaya Vendor menanganinya di Tugas Saya; Admin baru melihat usulan setelah diterima; gambar kelas portofolio tidak ikut ke draft (format berbeda, disimpan di browser); Admin hanya melihat portofolio; Subcon atau Vendor tidak aktif tidak bisa mengusulkan atau memakai portofolio.
- **Kode:** `data/subconApi.js`, `canSeeRequest`/`requesterId`/`requestLink` (`api.js`), `modules/subcon/pages/SubconPortfolio.jsx` (`PortfolioView` dipakai Vendor dan Admin), tombol Lihat portofolio di `Partners.jsx`, menu `/subcon/portofolio`.
- **Pembaruan (user, 2026-11-26):** Vendor mencari kelas portofolio di langkah Kelas dan jadwal, bukan di Subcon Saya. Ditambah tombol "Dari portofolio Subcon" di daftar batch (`BatchStep.jsx`, `getVendorPortfolioItems`): semua kelas portofolio Subcon aktif milik Vendor, saringan per Subcon, setiap kelas menjadi satu batch; batch pertama yang masih kosong diganti. Tidak muncul untuk kursus Corpu atau permintaan Admin ke Vendor. Kelas portofolio tidak terkait kursus (sama dengan LMS lama).
