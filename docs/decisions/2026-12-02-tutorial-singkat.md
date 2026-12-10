---
type: decision
project: rebuild-lms-v2
---

# Tutorial singkat per peran

- **Permintaan user:** tutorial singkat seperti contoh tur bertahap (sorotan + kartu "Langkah x dari n") di setiap peran. Peserta: membeli kursus, melanjutkan kursus, pengembangan diri. Atasan: sama + Tim Saya. Admin Pusat dan Entitas: pembuatan kursus, approval, laporan. Vendor: pengajuan kursus, menerima kursus, approval, laporan. Subcon: mengisi materi, mengajukan kelas, mengajukan kursus, prototype.
- **Keputusan (user, 2026-12-02):**
  - Muncul otomatis sekali per peran di browser (localStorage `lms-tour-seen:<peran>`), lalu bisa diulang dari menu profil "Tutorial singkat".
  - Tur boleh berpindah halaman sendiri dan menyorot elemen sungguhan.
  - "Prototype" untuk Subcon = Portofolio.
- **Tafsiran:** Subcon "mengajukan kelas" = kelas portofolio (Vendor memilihnya saat mengajukan); "mengajukan kursus" = usulan kursus ke Vendor induk. Vendor "menerima kursus" = permintaan kursus dari Admin (dan usulan Subcon) di Tugas Saya; "approval" Vendor = konfirmasi materi Subcon dan perbaikan revisi. Superadmin tidak diberi tutorial (tidak diminta).
- **Alasan:** pengguna non-teknis langsung melihat letak tombol di layar sebenarnya, tanpa membuka dokumen Panduan.
- **Implementasi:** tanpa library baru. `src/modules/tour/tours.js` (isi per peran; `path` bisa fungsi dari data, mis. kursus berbayar yang belum diikuti; langkah tanpa data dilewati), `src/modules/tour/TourHost.jsx` (dipasang sekali di `App.jsx`; sasaran dicari lewat teks/awal teks/placeholder/selector; tidak ketemu → kartu di tengah; lapisan penghalang klik; Esc/panah; ponsel: kartu di bawah, sasaran digulir ke atas). Menu "Tutorial singkat" di `AdminLayout.jsx` (menu profil; drawer ditutup saat dibuka) dan `LearnerLayout.jsx`.
- **Batasan:** sasaran dicari dari teks layar, jadi perubahan teks tombol/judul perlu ikut diubah di `tours.js`. Atasan di data contoh belum mengikuti kursus, sehingga tur "Melanjutkan kursus" untuk Atasan hanya 2 langkah.
- **Pembaruan (user, 2026-12-02):** "Coba langsung di aplikasi" di Panduan menjalankan tutorial lebih dulu. Tautan diberi `?tutorial=<id>` (`withTutorial`, peta `GUIDE_TOURS` di `tours.js`); topik tanpa pasangan memakai `pilih` (daftar tutorial). `TourHost` membaca parameter, menjalankan tutorial, lalu menghapus parameter dari alamat; daftar otomatis tidak ikut muncul. Tautan Panduan di aplikasi tetap dibuka di tab baru (sudah `target="_blank"`).
- **Pembaruan (user, 2026-12-02):** sorotan judul bagian diperluas ke kartu atau bagian beserta isinya supaya jelas yang dimaksud (`areaOf` di `TourHost.jsx`: kartu Paper terdekat, atau blok pertama yang ≥ 2,5× tinggi judul; maks. 70% tinggi layar; tombol/tab/isian tetap apa adanya; `target.area: false` untuk mematikan). Kartu tutorial diletakkan di bawah/atas/kanan/kiri sorotan; sorotan tinggi digulir ke atas layar.
- **Pembaruan (user, 2026-12-10):** daftar tutorial (`pilih`) saat "Coba langsung" dianggap tidak sesuai. Sekarang parameter berisi id artikel dan peran pembacanya; artikel tanpa tutorial khusus memakai langkah dari gambar bernomornya (`src/modules/tour/guideTour.js`), ditutup kartu "Sekarang coba sendiri". Alasan: isi tutorial selalu sama dengan artikel yang dibaca, tanpa menulis ulang langkah.
