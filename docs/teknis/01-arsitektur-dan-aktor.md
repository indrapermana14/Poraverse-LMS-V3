---
type: dokumentasi-teknis
tanggal: 2026-11-19
---

# 01. Arsitektur, aktor, dan hak akses

Bagian dari [[README|dokumentasi teknis]].

## 1. Konteks sistem

LMS bukan aplikasi berdiri sendiri. LMS membaca data pegawai, organisasi, dan
kinerja dari service lain di Portaverse, dan menulis data belajar ke tabel
`tb_lms_*`.

```mermaid
flowchart LR
  subgraph Pengguna
    P[Peserta / pegawai]
    A[Atasan]
    V[Vendor]
    S[Subcon]
    C[Admin Corpu Pusat / Entitas]
    SA[Superadmin]
  end

  FE["LMS Frontend<br/>(lms-v2-frontend, React)"]

  subgraph BE["Backend Portaverse"]
    LMS["lms-service<br/>Express + Sequelize"]
    EMP["employee-service<br/>profil, jabatan, CV, aspirasi"]
    PMS["pms-service<br/>KPI v3, NestJS"]
    AUTH["Hak akses<br/>tb_privilege_*"]
  end

  DB[("MySQL portaverse<br/>tb_lms_*, tb_employee*,<br/>tb_jobfam, kpi_*_v3")]
  SAP[["SAP: sertifikat dan pegawai"]]
  PEO[["PEO: dokumen BAST"]]
  QB[["Qubisa: kursus eksternal"]]

  P & A & V & S & C & SA --> FE
  FE --> LMS
  FE --> EMP
  FE --> PMS
  LMS --> DB
  EMP --> DB
  PMS --> DB
  AUTH --> DB
  LMS -. sinkronisasi .-> SAP
  LMS -. BAST .-> PEO
  LMS -. integrasi .-> QB
```

### Service dan tanggung jawabnya

| Service | Teknologi | Tanggung jawab untuk LMS | Tabel utama |
|---|---|---|---|
| `lms-service` | Node.js, Express, Sequelize | Kursus, kelas, materi, tes, pendaftaran, LH, sertifikat kelas, wallet, BAST, rekomendasi | `tb_lms_*`, `tb_trainer*`, `tb_course_certificate*`, `tb_signature_management` |
| `employee-service` | Node.js, Express, Sequelize | Profil pegawai, jabatan, riwayat jabatan, pendidikan, pelatihan, aspirasi, CV | `tb_employee*`, `tb_position_master_v2`, `tb_career_aspiration*`, `tb_employee_aspiration_*` |
| `pms-service` | NestJS, TypeORM | KPI pegawai (versi 3): target, realisasi, skor kinerja | `kpi_v3`, `kpi_ownership_v3`, `kpi_target_v3`, `kpi_realization_v3`, `kpi_employee_performance_score_v3` |
| `smartplan-kpi` | Node.js | KPI versi lama. **Tidak dipakai** untuk fitur baru | `kpi_*` lama |

Rumus jam belajar resmi ada di `lms-service`
`repositories/lms-dashboard/learning-hour.repository.js` dan harus dipakai
ulang, bukan ditulis ulang (lihat [[03-status-dan-aturan-bisnis#LH]]).

### Prototype vs produk

| Aspek | Prototype (repo ini) | Produk |
|---|---|---|
| Penyimpanan | Objek JSON di `localStorage` (`lms-proto-v4`), lewat `src/data/db.js` | MySQL `tb_lms_*` |
| API | Fungsi async di `src/data/api.js`, `growthApi.js`, `certApi.js`, `accessApi.js`, dll. Setiap fungsi = satu kandidat endpoint | REST di `lms-service` |
| State server | React Query (`src/data/hooks.js`, kunci `['db', ...]`) | Sama: React Query |
| Aturan bisnis | Fungsi murni di `src/data/rules.js` | Harus dipindah ke service (validasi ulang di backend) |
| Login | Pemilih peran di header | SSO Portaverse |

Fungsi di `src/data/api.js` sengaja ditulis seperti endpoint (validasi →
mutasi → hasil), sehingga bisa dipakai sebagai spesifikasi. Pemetaannya di
[[06-api-dan-pemetaan-layar]].

## 2. Aktor

| Aktor | Kode peran | Area di prototype | Tugas utama |
|---|---|---|---|
| Peserta | `peserta` (tipe role User) | `/belajar` | Mencari kursus, mendaftar, belajar, tes, penilaian, sertifikat, melihat perkembangan |
| Atasan | (tipe role Atasan) | belum ada layar | Menyetujui pendaftaran bawahan; mengisi Evaluasi Level 3 ⚠️ belum dibangun |
| Vendor | `vendor` | `/vendor` | Mengajukan kursus dan kelas, menyusun atau mereview materi, mengelola trainer dan Subcon |
| Subcon | `subcon` | `/subcon` | Menyusun chapter, pre-test, post-test; mengirim ke Vendor |
| Admin Corpu Pusat | `crpu` | `/crpu` | Review dan terbitkan pengajuan, kelola kursus semua entitas, wallet korporat, sertifikat, trainer |
| Admin Corpu Entitas | `entitas` | `/crpu` (cakupan terbatas) | Sama dengan Pusat, hanya entitasnya dan turunannya |
| Superadmin | `superadmin` | `/admin` | User & Role Management, sinkronisasi SAP, analytics |

### Peran → menu

```mermaid
flowchart TB
  subgraph Peserta
    p1[Beranda] --- p2[Jelajah] --- p3[Detail kursus] --- p4[Ruang belajar] --- p5[Perkembangan Saya]
  end
  subgraph Vendor
    v1[Pengajuan] --- v2[Kursus saya] --- v3[Review Materi] --- v4[Trainer] --- v5[Subcon] --- v6[Sertifikat]
  end
  subgraph Subcon
    s1[Tugas Saya] --- s2[Penyusun materi] --- s3[Trainer]
  end
  subgraph AdminCorpu["Admin Corpu"]
    c1[Antrean review] --- c2[Kursus] --- c3[Materi] --- c4[Vendor/Subcon] --- c5[Persetujuan] --- c6[Wallet] --- c7[Sertifikat] --- c8[Tanda tangan] --- c9[Analytics]
  end
  subgraph Superadmin
    a1[User & Role] --- a2[Sinkronisasi SAP] --- a3[Analytics] --- a4[Unduhan]
  end
```

Menu lengkap per peran ada di `src/layouts/navConfig.js`.

## 3. Model hak akses

Keputusan 2026-11-18 ([[2026-11-18-catatan-user-dan-fase-1]]): mengikuti
aplikasi Portaverse yang berjalan.

```mermaid
flowchart LR
  T["Tipe Role (tetap)<br/>Super Admin, Admin Corpu Pusat,<br/>Admin Corpu Entitas, Atasan,<br/>Vendor, Subcon, User"]
  M["Master Role (bernama)<br/>mis. SPMT_Admin_LMS"]
  PE[Package Entitas]
  MN[Menu → Sub Menu → Permission]
  U[User]
  T --> M
  M --> PE
  M --> MN
  U -- "assign role" --> M
```

- Nama Master Role dibuat otomatis `{KODE_ENTITAS}_{tipe}`, deskripsi wajib
  (≤150 karakter), minimal 1 Sub Menu dan 1 Permission, nama unik.
- Menu yang tampil = gabungan permission semua Master Role milik user.
- Pengajuan role: pegawai mengajukan → Atasan → Superadmin.
- Tabel produk yang relevan: `tb_privilege`, `tb_privilege_group`,
  `tb_privilege_group_user`, `tb_privilege_privilege_group`,
  `tb_privilege_type` (ada di staging). ⚠️ Pemetaan Master Role ke tabel ini
  perlu dikonfirmasi tim auth; di luar lingkup tabel `tb_lms_*`.

Prototype: `src/data/accessApi.js`, `src/modules/admin/userRole/*`.

## 4. Cakupan entitas

Admin Corpu Pusat (entitas PT Pelabuhan Indonesia) melihat semua entitas.
Admin Corpu Entitas melihat entitasnya dan turunannya.

```mermaid
flowchart TB
  e0["PT Pelabuhan Indonesia (Persero)<br/>Admin Corpu Pusat: semua"]
  e1[Subholding A]
  e2[Subholding B]
  e11[Anak usaha A1]
  e21[Anak usaha B1]
  e0 --> e1 --> e11
  e0 --> e2 --> e21
```

Aturan (prototype: `scopeFor()` dan `descendantIds()` di `src/data/rules.js`):

| Peran | Melihat data milik |
|---|---|
| Superadmin, Admin Corpu Pusat | Semua entitas |
| Admin Corpu Entitas | Entitas sendiri + semua turunannya |
| Vendor | Pengajuan, kursus, dan kelas yang ia selenggarakan |
| Subcon | Kelas yang ditugaskan kepadanya |
| Peserta | Kelas publik + kelas yang menargetkan dirinya |

Di produk, entitas = `owner_company_id` / `company_id` (sudah ada di
`tb_lms_enrollment`, `tb_trainer`, `tb_course_certificate_layout`) dan
organisasi = `tb_group_master` (`parent_id`, `company_id`). `tb_lms_course`
dan `tb_lms_class` tidak punya kolom entitas langsung; entitas diturunkan dari
`tb_lms_course.group_master_id → tb_group_master.company_id`. Usulan kolom
langsung ada di [[05-rekomendasi-struktur-tabel]].
