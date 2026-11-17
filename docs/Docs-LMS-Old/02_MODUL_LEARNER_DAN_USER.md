# 🎓 Modul Learner & Pengguna Pegawai (User)

Modul ini mencakup seluruh fitur yang dapat diakses oleh pegawai/learner dengan role `USER`. Fokus utamanya adalah eksplorasi katalog pelatihan, pendaftaran kursus, penyelesaian aktivitas materi di dalam LMS, pengisian evaluasi, hingga klaim sertifikat dan inventaris pelatihan.

---

## 🗺️ Alur Perjalanan Belajar Pegawai (Learner Journey)

```mermaid
graph TD
    A["1. Login & Cek Kuis Harian (Daily Quiz Popup)"] --> B["2. Beranda (Home) & Rekomendasi Kursus"]
    B --> C["3. Eksplorasi Katalog Kursus (Explore)"]
    C --> D["4. Detail Kursus & Pilih Jadwal Batch Kelas"]
    D --> E["5. Checkout / Pendaftaran Kelas (CheckoutV2)"]
    E --> F["6. Dashboard Pembelajaran (NewDashboard)"]
    F --> G["7. Pre-Test (Jika Ada)"]
    G --> H["8. Pemutaran Materi LMS (ClassActivity)"]
    H --> I["9. Kuis Materi & Post-Test"]
    I --> J["10. Rating & Evaluasi Level 1 (Reaksi)"]
    J --> K["11. Terbit Sertifikat di Inventory"]
    K --> L["12. Evaluasi Level 3 (Pasca Pelatihan / Atasan)"]
```

---

## 1. Modul Home & Beranda (`src/Modules/Home/`)

### A. Fitur Utama
- **Banner Promosi & Pengumuman**: Slider visual program pelatihan terkini.
- **Rekomendasi Kursus Berdasarkan Profil**: Berdasarkan jabatan, rumpun kompetensi, dan histori belajar.
- **Kursus Populer & Terbaru**: Katalog ringkas kursus yang sedang tren.
- **Permintaan Kelas Kustom (`RequestClass.jsx`)**: Pegawai dapat mengajukan pembukaan kelas baru jika kuota kelas reguler telah penuh atau jadwal belum tersedia.

### B. Routing & Lokasi File
- Halaman Utama: `/` -> [NewHome.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/Home/Pages/NewHome.jsx)
- Request Kelas: `/explore/:courseId/request-class` -> [RequestClass.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/Home/Pages/RequestClass.jsx)

---

## 2. Modul Explore, Katalog & Checkout (`src/Modules/Explore/`)

### A. Fitur Utama
1. **Pencarian Multi-Filter (`SearchPage.jsx`)**:
   - Filter berdasarkan metode pembelajaran (*Self-Paced*, *Virtual Classroom*, *Classroom/Offline*).
   - Filter rumpun kompetensi, kategori keahlian, dan tingkat kesulitan (*Beginner*, *Intermediate*, *Advanced*).
2. **Detail Kursus Learner (`CourseDetailV2.jsx`)**:
   - Silabus lengkap, daftar instruktur, prasyarat peserta, dan ulasan rating.
   - Pilihan batch/jadwal kelas yang tersedia.
3. **Detail Kelas (`ClassDetailV2.jsx`)**:
   - Informasi detail kelas spesifik (tanggal mulai, lokasi/link meeting, instruktur kelas, sisa kuota).
4. **Alur Checkout & Pendaftaran (`CheckoutV2.jsx` & `CheckoutSuccess.jsx`)**:
   - Konfirmasi pendaftaran kelas.
   - Metode pembiayaan (Wallet Perusahaan atau Pembayaran Korporat).
   - Halaman konfirmasi sukses pendaftaran dengan tombol pintas langsung menuju dashboard kelas.
5. **Pengajuan Kursus Baru (`NewRequestCourse.jsx`, `CreateRequestCourse.jsx`)**:
   - Pengajuan kursus dari inisiatif pegawai jika materi yang dicari belum tersedia di katalog.

---

## 3. Modul Dashboard Belajar & LMS Player (`src/Modules/NewDashboard/`)

Dashboard pembelajaran baru (`NewDashboardV3`) adalah sentral aktivitas peserta.

### A. Struktur Halaman & Fitur
- **Tab Kursus Berjalan (*In Progress*)**: Menampilkan kelas yang sedang aktif diikuti beserta persentase progres.
- **Tab Kursus Selesai (*Completed*)**: Riwayat kelas yang telah lulus.
- **Tab Evaluasi Tertunda**: Daftar kelas yang membutuhkan pengisian rating, Evaluasi Level 1, atau Evaluasi Level 3.

### B. Pemutar Materi LMS (`ClassActivity.jsx`)
Komponen pemutar materi interaktif yang mendukung berbagai format media:
- **Video Pembelajaran**: Pemutaran video materi dengan pelacakan durasi tonton.
- **Dokumen & PDF**: Penampil dokumen interaktif (*in-app PDF viewer*).
- **Artikel Interaktif**: Konten berbasis web teks kaya.
- **Kuis Antar-Bab (Quiz Activity)**: Kuis penguji pemahaman sebelum membuka bab selanjutnya.

### C. Alur Evaluasi & Ujian
1. **Pre-Test (`ClassPreTest.jsx`)**:
   - Tes diagnostik awal sebelum materi dibuka untuk mengukur pengetahuan dasar peserta.
2. **Post-Test (`ClassPostTest.jsx`)**:
   - Tes akhir penentu kelulusan kelas dengan batas nilai minimum (*passing grade*).
3. **Rating & Ulasan Kelas (`MyClassRating.jsx`)**:
   - Pemberian bintang (1-5) dan ulasan tertulis terhadap materi dan instruktur.
4. **Evaluasi Level 1 - Reaksi Peserta (`MyClassEvaluateLevel1.jsx`)**:
   - Kuesioner kepuasan terhadap penyelenggaraan kelas, fasilitas, dan relevansi modul.
5. **Evaluasi Level 3 - Perubahan Perilaku Pasca Pelatihan (`MyClassEvaluateLevel3.jsx` & `EntryEvaluationLevelThree.jsx`)**:
   - Evaluasi dampak pelatihan terhadap kinerja kerja nyata (diisi oleh peserta dan/atau atasan setelah 1-3 bulan pelatihan selesai).

---

## 4. Modul Kuis Harian Peserta (`src/Modules/DailyQuiz/`)

### A. Mekanisme Kerja
- Saat pengguna login dan membuka halaman apa pun, [DailyQuizRoute.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Modules/DailyQuiz/Route.jsx) mengecek status apakah peserta memiliki kuis harian aktif untuk hari tersebut.
- Jika kuis tersedia dan belum dikerjakan, modal kuis akan muncul di layar.
- Peserta menjawab pertanyaan pilihan ganda secara singkat, mendapatkan poin gamifikasi harian, dan penjelasan kunci jawaban langsung ditampilkan.

---

## 5. Modul Inventory & Testimonial (`src/Modules/NewDashboard/`)

### A. Inventory Sertifikat (`Inventory.jsx`)
- Lokasi: `/dashboard/inventory`
- Menampilkan seluruh sertifikat digital resmi yang telah diraih peserta.
- Fitur unduh sertifikat PDF resmi dan verifikasi keaslian via nomor seri / QR Code.

### B. Testimonial (`Testimonial.jsx` & `CreateTestimonial.jsx`)
- Lokasi: `/testimonial` dan `/testimonial/create`
- Peserta dapat membagikan testimoni dan kesan belajar untuk ditampilkan pada beranda portal.

---

## 📖 Panduan Penggunaan Singkat untuk Learner

1. **Mencari dan Mendaftar Kelas**:
   - Buka menu **Learning Explore** pada sidebar.
   - Gunakan kolom pencarian untuk menemukan kursus yang diinginkan.
   - Klik kartu kursus, pilih jadwal kelas pada tab **Kelas Tersedia**, lalu klik **Daftar Kelas**.
   - Pada halaman **Checkout**, periksa kembali detail pelatihan dan klik **Konfirmasi Pendaftaran**.

2. **Mengikuti Pembelajaran di LMS**:
   - Buka menu **Dashboard Learning** pada sidebar.
   - Pada kartu kelas yang sedang aktif, klik **Lanjutkan Belajar**.
   - Kerjakan **Pre-Test** terlebih dahulu (jika ada).
   - Selesaikan setiap materi pada panel silabus kiri secara berurutan.
   - Kerjakan **Post-Test** dan pastikan nilai melewati batas kelulusan.

3. **Mengklaim Sertifikat**:
   - Isi form **Rating & Ulasan** serta **Evaluasi Level 1**.
   - Setelah status kelas menjadi *Lulus*, buka submenu **Inventory** untuk melihat dan mengunduh sertifikat digital Anda.
