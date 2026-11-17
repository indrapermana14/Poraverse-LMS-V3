# 🔐 Role Access Management — LMS Portaverse v2

Berikut adalah matriks hak akses (RBAC) berdasarkan struktur menu dan role yang ada pada sistem LMS Portaverse v2, mengikuti format yang Anda berikan.

> **Keterangan:**
> ✅ = Diizinkan
> ❌ = Tidak diizinkan
> 👁️ = Hanya melihat
> *Note: Admin menggunakan akun user pekerja*

---

## 📊 Matriks Hak Akses

| Sub Menu | Sub Sub Menu | Detail Menu | Permission | Super Admin | Admin Modul (HO) | Admin Entitas/Unit kerja |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| **Learning Explore** | Rekomendasi Kursus | | Beli Kursus Rekomendasi | ✅ | ✅ | ✅ |
| | Request Kursus | Request Kursus Baru | Buat Request Kursus | ✅ | ✅ | ✅ (khusus assignment unit) |
| | | | Upload Request Kursus Baru | ✅ | ✅ | ✅ (khusus assignment unit) |
| | Daftar Kursus | | Beli Kursus Daftar | ✅ | ✅ | ✅ |
| **Dashboard Learning** | My Learning Dashboard | Learning Wallet | e-Statement | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | | Penghargaan | Unduh Penghargaan | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | | Klaim Learning Hour | Buat Klaim | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | | | Unduh (?) | | | |
| | | Sertifikat | Lihat Sertifikat | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | | Individual Learning | Lihat Materi | ✅ | ✅ | ✅ |
| | | | Lanjutkan Kursus | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | | | Lihat E-Tiket | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | | Group Learning | Lihat Materi | ✅ | ✅ | ✅ |
| | | | Lanjutkan Kursus | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | | | Lihat E-Tiket | ✅ (individu) | ✅ (individu) | ✅ (individu) |
| | My Team Dashboard | Pendaftaran Kursus | Terima Pendaftaran Kursus | | ✅ (data individu) | ✅ (data individu) |
| | | | Tolak Pendaftaran Kursus | | ✅ (data individu) | ✅ (data individu) |
| | | Persetujuan Group Wallet | | ✅ (jika admin wallet) | ✅ (jika admin wallet) | ✅ (jika admin wallet) |
| | | Persetujuan SPPD | | ✅ | ✅ (unitnya) | ✅ (unitnya) |
| **Dashboard Corpu** | Pengaturan Dashboard Corpu | | Simpan Pengaturan | | | |
| | | | Batal Pengaturan | | | |
| | Manajemen Kursus | | | ✅ | ❌ | ❌ |
| | Kalender Pembelajaran | | View Kalender Pembelajaran | ✅ | ✅ | ✅ |
| | Pengadaan Kursus | | View Pengadaan Kursus | ✅ | ✅ (unitnya) | ✅ (unitnya) |
| | Berita Acara Serah Terima | | | ✅ | ✅ (unitnya) | ✅ (unitnya) |
| | Klaim Learning Hour Pegawai | | Terima Klaim LH Pegawai | ✅ | ❌ | ❌ |
| | | | Tolak Klaim LH Pegawai | ✅ | ❌ | ❌ |
| | | | Unduh Sertifikat Klaim LH | ✅ | ✅ (unitnya) | ✅ (unitnya) |
| **Manajemen Kompetensi** | Label Kompetensi | | Tambah Label Kompetensi | | | |
| | | | Upload Label Kompetensi | | | |
| | | | Download Label Kompetensi | | | |
| | Kelompok Kompetensi | | Tambah Kelompok Kompetensi | | | |
| | | | Upload Kelompok Kompetensi | | | |

---

## 🔑 Catatan Implementasi Teknis (Frontend)

1. **Role Filtering**: Implementasi pada `src/Components/Private/RoleRoute.jsx` harus memastikan pengecekan role sesuai dengan matriks di atas.
2. **Action Icons**: Tombol aksi (Edit/Delete/Approve) pada tabel harus di-*disable* atau di-*hidden* jika user tidak memiliki permission (misal: Admin Entitas tidak bisa akses Manajemen Kursus Pool).
3. **Data Scoping**: Backend API akan mengirimkan data berdasarkan scope (individu/unit), namun Frontend harus menangani tampilan pesan "Akses Dibatasi" jika mencoba mengakses URL di luar scope.
