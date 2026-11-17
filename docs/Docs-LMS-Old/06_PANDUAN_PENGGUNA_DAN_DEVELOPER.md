# 📘 Panduan Pengguna (User Manual) & Panduan Pengembang (Developer Guide)

Dokumen ini memuat standar operasional prosedur penggunaan sistem untuk setiap role, serta panduan teknis bagi pengembang software yang akan memelihara atau menambahkan fitur baru pada aplikasi Frontend LMS Portaverse V2.

---

# BAGIAN 1: PANDUAN PENGGUNA BERDASARKAN PERAN (USER SOP)

## 1. Peran: Pegawai / Learner (`USER`)

### A. Alur Mendaftar dan Mengikuti Kelas
1. **Login ke Sistem**: Masuk menggunakan akun SSO Portaverse. Jika kuis harian muncul, kerjakan terlebih dahulu.
2. **Cari Kursus**: Buka menu **Learning Explore**, ketik kata kunci pada kolom pencarian atau filter berdasarkan topik.
3. **Pilih Kelas & Checkout**: Klik kursus -> Pilih jadwal batch pada tab **Kelas Tersedia** -> Klik **Daftar Kelas** -> Pada halaman checkout, klik **Konfirmasi Pendaftaran**.
4. **Mulai Belajar**: Buka menu **Dashboard Learning**, klik kelas yang ingin dipelajari -> Klik **Lanjutkan Belajar**.
5. **Kerjakan Evaluasi**: Selesaikan materi video/dokumen -> Kerjakan **Post-Test** -> Isi **Rating & Ulasan** -> Isi **Evaluasi Level 1**.
6. **Unduh Sertifikat**: Setelah dinyatakan lulus, buka tab **Inventory** pada dashboard untuk mengunduh e-sertifikat resmi.

---

## 2. Peran: Administrator Corpu (`CRPU`)

### A. Alur Review & Penerbitan Kursus Baru
1. Buka menu **Corpu Management** (`/course-management`) atau **Course Pool** (`/course-pool/courses`).
2. Masuk ke tab filter **Menunggu Review**.
3. Buka detail kursus dan periksa kelengkapan:
   - Silabus dan materi bab.
   - Bank soal Pre-Test & Post-Test.
   - Proposal Rencana Anggaran Biaya (RAB) dari vendor.
4. Jika sesuai, klik **Setujui & Publikasikan**. Kursus akan langsung tayang di katalog Explore pegawai.

### B. Alur Approval BAST Pelatihan
1. Buka menu **Corpu Management** -> Submenu **BAST**.
2. Pilih pengajuan BAST dari vendor yang berstatus *Pending Approval*.
3. Cocokkan data rekap peserta hadir dan kelulusan dengan berkas invoice yang diunggah.
4. Klik **Approve BAST**. Sistem akan menerbitkan dokumen BAST digital yang sah.

---

## 3. Peran: Mitra Pelatihan / Vendor (`VNDR`)

### A. Alur Pengajuan Kursus Baru
1. Buka menu **Vendor Dashboard** -> Klik **Pengajuan Kursus**.
2. Isi formulir informasi kursus (Judul, Deskripsi, Kategori, Target Peserta, Prasyarat).
3. Masukkan rincian komponen biaya pada form **RAB**.
4. Tambahkan batch kelas baru beserta tanggal pelaksanaan dan instruktur pengampu.
5. Klik **Kirim Pengajuan** dan tunggu review dari Corpu.

### B. Alur Pengajuan BAST Setelah Pelatihan
1. Setelah seluruh sesi kelas selesai, buka menu **BAST Vendor**.
2. Klik **Ajukan BAST** pada kelas terkait.
3. Masukkan nomor surat pengantar, lampirkan rekap presensi, foto kegiatan, dan berkas tagihan.
4. Klik **Submit Pengajuan BAST**.

---

## 4. Peran: Subkontraktor Materi / Trainer (`SBCN`)

### A. Alur Pembuatan Materi Kursus
1. Buka menu **Subcon Dashboard** -> Pilih kursus yang ditugaskan.
2. Masuk ke detail kelas -> Klik **Tambah Chapter**.
3. Unggah video (.mp4), dokumen panduan (.pdf), atau gunakan **Editor Artikel** untuk menyusun bacaan interaktif.
4. Masuk ke menu **Manajemen Tes** -> Buat pertanyaan pilihan ganda untuk Pre-Test, Quiz Antar-Bab, dan Post-Test.
5. Simpan draft materi dan serahkan kepada vendor penanggung jawab.

---

# BAGIAN 2: PANDUAN PENGEMBANG (DEVELOPER TECHNICAL GUIDE)

## 1. Prasyarat Lingkungan Pengembangan
- **Node.js**: Versi `>= 18.x` (Direkomendasikan Node.js 20 LTS)
- **Package Manager**: `npm` atau `yarn` (Proyek ini menggunakan Yarn berry / npm lock)
- **Git**: Versi terbaru

## 2. Instalasi & Menjalankan Proyek Secara Lokal

```bash
# 1. Clone repositori
git clone <repository_url>
cd lms-v2-frontend

# 2. Salin environment variables
cp .env.example .env

# 3. Instal dependensi
npm install
# atau
yarn install

# 4. Jalankan development server
npm run dev
# atau
yarn dev
```
Aplikasi akan aktif secara lokal di `http://localhost:5173`.

---

## 3. Konfigurasi Environment & Network Proxy

Aplikasi menggunakan lapisan abstraksi API Factory di [Networks/factory.js](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Networks/factory.js) dan definisi endpoint di [Networks/endpoint.js](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/Networks/endpoint.js).

### Pola Konsumsi API Menggunakan Query Factory:
```javascript
import { BASE_PROXY, COURSE_ENDPOINT } from "../../../Networks/endpoint";
import { Networks } from "../../../Networks/factory";

export default function useGetCourseDetail(courseId) {
  const courseService = Networks(BASE_PROXY.course);
  
  return courseService.query(
    COURSE_ENDPOINT.GET.courseDetail(courseId),
    ["courseDetail", courseId],
    {
      enabled: !!courseId,
      select: (res) => res?.data?.data,
    }
  );
}
```

---

## 4. Panduan Menambahkan Modul Baru

Jika Anda ingin menambahkan halaman atau modul baru, ikuti konvensi arsitektur berikut:

### Langkah 1: Buat Folder Modul di `src/Modules/`
```
src/Modules/NamaFiturBaru/
├── Components/         # Komponen privat internal fitur
│   ├── SubKomponen.jsx
│   └── index.js
└── Pages/              # Komponen halaman (routed pages)
    ├── NamaFiturLanding.jsx
    └── NamaFiturDetail.jsx
```

### Langkah 2: Daftarkan Route di `src/App.jsx`
Gunakan wrapper `RoleRoute` atau `PrivateRoute` untuk membatasi hak akses:
```jsx
import NamaFiturLanding from "./Modules/NamaFiturBaru/Pages/NamaFiturLanding";

// Di dalam <Routes>:
<Route
  path="nama-fitur-baru"
  element={
    <RoleRoute roles={["CRPU", "SA"]}>
      <NamaFiturLanding />
    </RoleRoute>
  }
/>
```

### Langkah 3: Daftarkan Menu di `src/Components/Navigation/NewSidebar/NewSidebar.jsx`
Tambahkan item menu ke dalam state `sideMenus`:
```javascript
{
  label: "Fitur Baru",
  key: "nama-fitur-baru",
  route: "/nama-fitur-baru",
  icon: <Icon icon="lucide:sparkles" width={25} />,
  shown: hasRole(["CRPU", "SA"]),
}
```

---

## 5. Standar Kualitas & Linter

Pastikan kode mematuhi aturan linting dan formatting sebelum membuat pull request:
```bash
# Menjalankan ESLint
npm run lint

# Menjalankan Prettier code formatting
npx prettier --write "src/**/*.{js,jsx,ts,tsx}"
```
