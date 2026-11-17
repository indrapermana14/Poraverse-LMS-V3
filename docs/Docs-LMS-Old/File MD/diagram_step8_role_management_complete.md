# 🔐 Comprehensive Role Access Management (RBAC) — LMS Portaverse v2

Dokumen ini memetakan seluruh hak akses secara mendalam untuk setiap menu dan fitur terkecil di LMS Portaverse v2, mencakup semua role yang teridentifikasi dalam sistem.

## 👥 Definisi Role

| Kode Role | Nama Role | Deskripsi |
| :--- | :--- | :--- |
| **SA** | Super Admin | Akses penuh ke seluruh sistem, termasuk konfigurasi HQ dan manajemen user. |
| **CRPU** | Admin Modul (HO) | Pengelola utama konten, pengadaan kursus, dan manajemen vendor tingkat pusat. |
| **CRPU (Unit)** | Admin Entitas | Admin dengan lingkup terbatas pada Unit Kerja atau Entitas tertentu. |
| **MNGR** | Manager (Atasan) | Atasan langsung yang memiliki akses ke *My Team Dashboard* untuk approval. |
| **VNDR** | Vendor | Penyedia kursus eksternal yang mengelola pengajuan dan BAST. |
| **SBCN** | Subcon | Pengelola materi teknis, chapter, dan bank soal di bawah vendor/admin. |
| **USER** | Peserta (Employee) | User umum yang mengakses katalog pembelajaran dan dashboard pribadi. |

---

## 📊 Matriks Hak Akses Komprehensif

### 1. Learning & Explore (Peserta & Katalog)

| Sub Menu | Sub Sub Menu | Detail Menu | Permission | SA | HO | Unit | MNGR | VNDR | SBCN | USER |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Explore** | Katalog Kursus | Search & Filter | Cari & filter kursus | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| | | Detail Kursus | Lihat deskripsi & silabus | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| | | Checkout | Beli kursus (Free/Wallet) | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| | Request Kursus | Form Request | Buat permintaan kursus baru | ✅ | ✅ | ✅* | ✅ | ❌ | ❌ | ✅ |
| | | List Request | Lihat status request sendiri | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |

### 2. Dashboard Learning (Personal & Team)

| Sub Menu | Sub Sub Menu | Detail Menu | Permission | SA | HO | Unit | MNGR | VNDR | SBCN | USER |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **My Learning** | Inventory | My Courses | Lihat daftar kursus aktif | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| | | Certificate | Download Sertifikat Lulus | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| | | Wallet | Lihat saldo & e-statement | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| | Activity | Pre/Post Test | Mengerjakan ujian | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| | | Evaluation | Isi evaluasi Level 1 | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| | | Learning Hour | Klaim jam belajar mandiri | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ |
| **My Team** | Dashboard Atasan | Team Progress | Pantau progress belajar tim | ❌ | ❌ | ✅* | ✅ | ❌ | ❌ | ❌ |
| | | Approval | Approve pendaftaran kursus | ❌ | ❌ | ✅* | ✅ | ❌ | ❌ | ❌ |

### 3. Course Pool & Management (Corpu Admin)

| Sub Menu | Sub Sub Menu | Detail Menu | Permission | SA | HO | Unit | MNGR | VNDR | SBCN | USER |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Course Pool** | Courses | Pool List | Lihat semua kursus di pool | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| | | Create Course | Buat master kursus baru | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| | | Publish | Publikasi kursus ke Explore | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| | Monitoring | Dashboard | Lihat statistik kursus aktif | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ | ❌ |
| | BAST | BAST List | Lihat riwayat BAST pusat | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ | ❌ |
| **Procurement** | Review | Course Review | Review pengadaan kursus | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ | ❌ |
| | | Class Review | Review pengadaan kelas | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ | ❌ |

### 4. Vendor & Subcon Management

| Sub Menu | Sub Sub Menu | Detail Menu | Permission | SA | HO | Unit | MNGR | VNDR | SBCN | USER |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Vendor** | Submission | Create Submission| Ajukan kursus (6 Step) | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| | | Revision | Edit pengajuan (REVISION) | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| | BAST | Create BAST | Buat dokumen penagihan | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| **Subcon** | Management | Create Subcon | Buat profil subcon baru | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ | ❌ |
| | | Manage Material | Kelola chapter & bank soal | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ |
| | Trainer | Add Trainer | Tambah trainer (Int/Ext) | ✅ | ✅ | ❌ | ❌ | ✅ | ✅ | ❌ |

### 5. Analytics & Supporting Modules

| Sub Menu | Sub Sub Menu | Detail Menu | Permission | SA | HO | Unit | MNGR | VNDR | SBCN | USER |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Analytics** | Summary | General Stats | Lihat dashboard analitik | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ | ❌ |
| | Course Detail | Deep Analytics | Lihat detail nilai/absensi | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ | ❌ |
| **Signature** | Management | Create PIN | Buat PIN tanda tangan | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| | | Manage Sig | Kelola ttd (Admin) | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **Download** | Export Manager | Export Excel | Download data masif | ✅ | ✅ | ❌ | ❌ | ✅* | ❌ | ❌ |
| **Gamification**| Leaderboard | Center | Lihat poin & peringkat | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| | Management | Setting | Atur poin & reward | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

### 6. Core Administration (HQ & External)

| Sub Menu | Sub Sub Menu | Detail Menu | Permission | SA | HO | Unit | MNGR | VNDR | SBCN | USER |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **HQ** | Users | User Management | Kelola akun & role | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| | Config | System Config | Atur banner & global setting| ✅ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **External** | Sync | Sync Tab | Tarik data dari API luar | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| | Logs | API Logs | Lihat log sinkronisasi | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |

---

## 🛠️ Catatan Teknis Pemetaan Role (Frontend)

1. **Atasan (MNGR)**: Tidak memiliki `role_code` khusus di beberapa sistem, namun diidentifikasi melalui flag `is_atasan` atau `has_subordinates: true` pada profil employee.
2. **Admin Entitas (Unit)**: Menggunakan `role_code: CRPU`, namun UI melakukan filtering data berdasarkan `user.unit_kerja_id` (Scoping).
3. **Pemeriksa BAST**: Role dinamis yang ditunjuk per dokumen. Bisa dipegang oleh USER (Pegawai) atau Admin.
4. **Bypass SA**: Developer/Super Admin dengan `user_id: 43177` memiliki akses bypass ke seluruh route di `App.jsx`.

---
*Note: ✅* (Unit) berarti akses diizinkan namun hanya untuk data yang berada di bawah Unit Kerja/Entitas admin tersebut.*
