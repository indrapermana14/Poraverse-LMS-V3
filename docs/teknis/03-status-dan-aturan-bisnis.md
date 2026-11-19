---
type: dokumentasi-teknis
tanggal: 2026-11-19
---

# 03. Status dan aturan bisnis

Bagian dari [[README|dokumentasi teknis]]. Aturan di sini harus divalidasi di
**backend**, tidak cukup di frontend. Di prototype, aturan ini adalah fungsi
murni di `src/data/rules.js` dan bisa dipakai sebagai spesifikasi uji.

> **Nama tabel (keputusan 2026-11-19):** modul yang diredesign memakai tabel
> baru `tb_lms_v3_*`; modul yang tidak diubah (BAST, wallet, learning credit,
> pengadaan, presensi) tetap memakai tabel lama. Bila dokumen ini menyebut
> tabel lama untuk modul redesign (mis. `tb_lms_class`, `tb_lms_enrollment`),
> artinya kondisi sekarang; padanan v3-nya ada di
> [[05-rekomendasi-struktur-tabel#Modul dan tabelnya]].

## 1. Status pengajuan (kursus baru / kelas baru)

```mermaid
stateDiagram-v2
  [*] --> DRAFT: Vendor/Admin membuat
  DRAFT --> IN_REVIEW: Kirim (isian wajib lengkap)
  DRAFT --> PUBLISHED: Admin Corpu terbitkan langsung (buatan Admin)
  IN_REVIEW --> PUBLISHED: Setujui dan terbitkan
  IN_REVIEW --> REVISION: Minta revisi (≥1 catatan)
  IN_REVIEW --> REJECTED: Tolak (alasan wajib)
  REVISION --> IN_REVIEW: Kirim ulang
  REVISION --> PUBLISHED: Admin Corpu terbitkan langsung (buatan Admin)
  DRAFT --> [*]: Hapus draft
  PUBLISHED --> [*]
  REJECTED --> [*]
```

| Status | Label layar | Menunggu | Langkah berikutnya |
|---|---|---|---|
| `DRAFT` | Draft | Vendor | Lengkapi isian lalu kirim ke Admin Corpu |
| `IN_REVIEW` | Menunggu review | Admin Corpu | Admin Corpu memeriksa |
| `REVISION` | Perlu revisi | Vendor | Perbaiki bagian bercatatan lalu kirim ulang |
| `PUBLISHED` | Terbit | — | Tampil di katalog peserta |
| `REJECTED` | Ditolak | — | Pengajuan ditutup; buat pengajuan baru |

### Pemetaan dari status lama

Di produksi, status pengajuan dan status kursus bercampur di satu kolom
`tb_lms_course.status` (nilai di staging, 2026-11-19):

| Nilai lama `tb_lms_course.status` | Jumlah | Status pengajuan baru | Status kursus baru |
|---|---|---|---|
| `draft` | 304 | `DRAFT` | `DRAFT` |
| `waiting corpu` | 189 | `IN_REVIEW` | `DRAFT` |
| `waiting shregap` | 7 | `IN_REVIEW` (menunggu Corpu) | `DRAFT` |
| `waiting stakeholder` | 7 | `PUBLISHED` + pembayaran wallet `PENDING` (menunggu DH/GH) | `PUBLISHED` |
| `proposal revised` | 9 | `REVISION` | `DRAFT` |
| `proposal accepted` | 36 | `IN_REVIEW` ⚠️ (diterima, belum terbit) | `DRAFT` |
| `ready publish` | 2 | `IN_REVIEW` ⚠️ | `DRAFT` |
| `ACCEPTED`, `REJECTED` | 3 | Bukan pengajuan Vendor: persetujuan Vendor atas kursus yang **diminta Admin** (keputusan 2026-11-19) → `tb_lms_v3_course_request` `ACCEPTED`/`DECLINED` | sesuai kursusnya |
| `published` | 254 | `PUBLISHED` | `PUBLISHED` |
| `proposal rejected` | 2 | `REJECTED` | `ARCHIVED` |

**Jawaban pemilik proyek (2026-11-19):** `waiting shregap` = menunggu Corpu,
`waiting stakeholder` = menunggu DH/GH. Jadi tidak ada tahap persetujuan
tambahan di luar Corpu dan DH/GH:
- `waiting shregap` sama dengan `IN_REVIEW` (keputusan Admin Corpu).
- Persetujuan DH/GH di redesign adalah **persetujuan pembayaran wallet**
  ([[02-flow-proses#P6. Pembayaran kelas dari wallet perusahaan]]): kelas
  terbit, saldo ditahan, lalu DH atau GH menyetujui (Group Wallet) atau Admin
  Corpu Pusat (Corporate Wallet).

Dikonfirmasi pemilik proyek (2026-11-19): persetujuan DH/GH di flow lama
adalah persetujuan pembayaran wallet. Tidak ada status persetujuan tambahan
di `tb_lms_v3_submission`.

## 2. Status kursus dan kelas

```mermaid
stateDiagram-v2
  state Kursus {
    [*] --> K_DRAFT
    K_DRAFT --> K_PUBLISHED: pengajuan diterbitkan
    K_PUBLISHED --> K_ARCHIVED: Admin arsipkan
    K_ARCHIVED --> K_PUBLISHED: Admin pulihkan
  }
  state Kelas {
    [*] --> draft
    draft --> published: pengajuan diterbitkan
    published --> ongoing: tanggal mulai tiba
    ongoing --> closed: tanggal selesai lewat
    published --> archived: Admin arsipkan
  }
```

Nilai `tb_lms_class.status` di staging: `draft` 778, `closed` 340, `published`
273, `ongoing` 121, `ready publish` 1. Nilai ini dipertahankan; arsip memakai
`deletedAt` atau kolom baru `is_archived` (lihat dokumen 05).

## 3. Status materi kelas (baru)

Menggantikan status per chapter/tes `vendor_status` dan `subcon_status`.

```mermaid
stateDiagram-v2
  [*] --> NOT_STARTED: kelas terbit, diserahkan ke Subcon
  [*] --> IN_PROGRESS: Vendor menyusun sendiri
  [*] --> READY: kelas baru menyalin materi kelas sebelumnya yang READY
  NOT_STARTED --> IN_PROGRESS: Subcon mulai menyusun
  IN_PROGRESS --> WAITING_VENDOR: Subcon kirim (isian lengkap)
  WAITING_VENDOR --> READY: Vendor konfirmasi (boleh ubah dulu)
  IN_PROGRESS --> READY: Vendor/Admin konfirmasi materi susunan sendiri
  READY --> [*]
```

| Status | Label | Menunggu | Peserta |
|---|---|---|---|
| `NOT_STARTED` | Belum mulai | Subcon | Bisa daftar; ruang belajar "Materi sedang disiapkan" |
| `IN_PROGRESS` | Sedang disusun | Subcon / Vendor | Sama |
| `WAITING_VENDOR` | Menunggu konfirmasi Vendor | Vendor | Sama |
| `READY` | Materi siap | — | Bisa belajar; LH tampil di kartu |

Pemetaan dari data lama: kelas yang semua chapter dan tesnya
`vendor_status = confirmed` → `READY`; ada yang `send_review`/`on_review` →
`WAITING_VENDOR`; ada isi tapi belum dikirim → `IN_PROGRESS`; tanpa chapter →
`NOT_STARTED`.

## 4. Status pendaftaran peserta

```mermaid
stateDiagram-v2
  [*] --> PENDING_APPROVAL: kelas butuh persetujuan, bukan peserta target
  [*] --> ONGOING: kelas tanpa persetujuan / peserta target setelah wallet disetujui
  PENDING_APPROVAL --> ONGOING: disetujui
  PENDING_APPROVAL --> REJECTED: ditolak
  ONGOING --> COMPLETED: semua syarat selesai
  REJECTED --> [*]
  COMPLETED --> [*]
```

`tb_lms_enrollment.status` di staging: `COMPLETED` 5.112, `ONGOING` 924,
**NULL 1.973**, string kosong 5. Persetujuan saat ini tersimpan terpisah di
`tb_lms_class_superior_approval` (`PENDING` 331, `ACCEPTED` 9) dan
`tb_lms_wallet_request`. Usulan: tambah nilai `PENDING_APPROVAL` dan
`REJECTED`, isi NULL berdasarkan progres (lihat dokumen 05).

## 5. Status lain

| Objek | Status | Catatan |
|---|---|---|
| Trainer | `NOT_REQUIRED` (internal) / `PENDING` → `VERIFIED` atau `REJECTED`; aktif/nonaktif lewat `is_active` | `tb_lms_v3_trainer.verification_status`; eksternal diverifikasi sekali oleh Admin Corpu |
| Pembayaran kelas wallet | `PENDING` → `PAID` atau `REJECTED` | Saldo ditahan selama `PENDING` |
| Top up wallet | `PENDING` → `APPROVED` / `REJECTED` | Admin Corpu |
| Sertifikat terbit | `ACTIVE` → `EXPIRING` (≤30 hari) → `EXPIRED` | Dihitung dari `expired_at` |
| Sertifikat unggahan pegawai | `PENDING` → `VERIFIED` / `REJECTED` | Alasan wajib saat tolak |
| Tanda tangan | diundang → aktif (dengan PIN) → nonaktif | `tb_signature_management.status` |
| Template sertifikat | `ACTIVE` / `INACTIVE`; setiap terbit = versi baru | Versi lama dipakai sertifikat yang sudah terbit |
| Vendor / Subcon | `ACTIVE` / `INACTIVE` (Fase 4: Active, Freeze, Inactive + masa berlaku) | ⚠️ tipe dan masa berlaku Vendor belum diputuskan |

## 6. Aturan bisnis

### Isian wajib kursus

Nama kursus, rumpun jabatan, tingkat, sampul, dasar pembuatan, tujuan, hasil
yang diharapkan (skill/knowledge/behaviour), deskripsi, outline.
(`missingCourseFields`)

### Isian wajib kelas

| Kelompok | Aturan | Fungsi prototype |
|---|---|---|
| Jadwal | Metode belajar; tanggal mulai dan selesai; selesai ≥ mulai; tanggal mulai ≥ hari ini (pengajuan); jam mulai dan selesai; bila hari yang sama, selesai > mulai | `missingClassFields`, `missingClassAttributes` |
| Lokasi | Wajib bila metode `olv` (tatap maya) atau `off` (tatap muka); dikosongkan otomatis untuk `osl`/`hyb` | `applyClassRules` |
| Peserta | Peserta maksimum > 0; peserta minimum > 0 dan ≤ maksimum; bila ada Target Wajib Kelas: maksimum = jumlah target, minimum ≥ jumlah target | sama |
| Harga | Harga katalog ≥ 0 (0 = gratis); harga Subcon wajib bila materi diserahkan ke Subcon dan kelas tidak bertarget | sama |
| Pembayaran | `IW` tidak boleh untuk kelas bertarget; `CW`/`GW` wajib punya target dan wallet pembayar | sama |
| Kelas bertarget | Otomatis: tidak publik, tanpa persetujuan admin, harga katalog dan Subcon 0 | `applyClassRules` |
| Sertifikat | Minimal satu jenis. Sertifikat Kelulusan wajib post-test dan batas nilai 1–100; tidak boleh dengan Evaluasi Level 1 | `missingClassFields` |
| Evaluasi | Level 1: tanpa tes. Level 4: pre dan post-test wajib. Level 2/3: bawaan ya. Level 3: tahapan dan periode wajib | `applyClassRules` |
| Atribut | Gambar kelas, kategori kelas (seminar, pelatihan, workshop, penjenjangan, sertifikasi), tipe (internal/eksternal), tingkat kesulitan, akses publik, keterangan dan tujuan spesifik | `missingClassAttributes`, `missingClassDetail` |
| Kontak | Email dan telepon contact person eksternal harus valid (telepon 8–15 digit) | sama |
| BAST | Bila batch memakai BAST, kelas terakhir di batch wajib BAST | sama |

### Isian wajib materi

| Bagian | Aturan |
|---|---|
| Chapter | Nama, tipe, LH > 0 menit; isi sesuai tipe (video: berkas, artikel: isi, dokumen: berkas, link: tautan, kuis: minimal satu soal lengkap) |
| Tes | Minimal satu soal, semua soal lengkap, durasi > 0 |
| Soal pilihan ganda | Teks soal, minimal 2 pilihan terisi, satu jawaban benar |
| Soal essay / unggah file | Teks soal. Tidak dinilai sistem; sistem hanya memeriksa jawaban terisi. Penilaian dilakukan manual di luar sistem (keputusan 2026-11-19) |

### LH

- **Rumus resmi produk:** `SUM(time_track)` dari `tb_lms_chapter_progress`
  dengan `is_finished = 1`, ditambah `SUM(DISTINCT learning_hours)` dari
  `tb_course_employee_learning_hour_vw` (jam LMS lama). Satuan **detik**.
  Sumber: `lms-service/src/repositories/lms-dashboard/learning-hour.repository.js`.
- `tb_lms_enrollment.learning_hour` bernilai 0 di ±98% baris, jadi **jangan**
  dipakai untuk menghitung LH.
- LH per bulan: kelompokkan chapter selesai menurut `updatedAt`.
- `tb_lms_chapter.learning_hour` adalah durasi rencana chapter (detik), dipakai
  untuk menampilkan perkiraan LH kursus, bukan LH peserta.
- LH tidak punya target (keputusan 2026-11-18).
- ⚠️ 107 chapter di staging punya LH rencana > 24 jam; perlu dibersihkan.

### Kelulusan dan sertifikat

- Kelas selesai = semua chapter selesai **dan** tes yang ada sudah dikerjakan
  **dan** penilaian (rating + Evaluasi L1) diisi.
- Sertifikat Kehadiran terbit saat kelas selesai.
- Sertifikat Kelulusan terbit bila semua tes yang punya batas nilai
  (`tb_lms_test.threshold_score`) lulus.
- Post-test bisa diulang sampai 3 kali (`retake_opportunity`).
- ⚠️ Pre-test menentukan kelulusan hanya bila diberi batas nilai (asumsi).

### Masa berlaku Individual Wallet

Keputusan pemilik proyek 2026-11-19 ([[2026-11-19-masa-berlaku-individual-wallet]]):

- Saldo Individual Wallet berlaku **satu tahun kalender** (1 Januari – 31 Desember).
- Pada **1 Januari**, sisa saldo tahun sebelumnya **hangus**, lalu saldo setiap
  pegawai **direset ke saldo awal**.
- Saldo awal ditetapkan **Admin Corpu Pusat** di menu Wallet, **sama untuk
  semua pegawai**, dan berlaku mulai reset berikutnya.
- Top up yang disetujui di tengah tahun ikut hangus di akhir tahun yang sama.
- Permintaan top up yang masih menunggu saat reset tetap menunggu; bila disetujui
  sesudah reset, masuk ke saldo tahun baru.
- Peserta selalu melihat tanggal berlaku, sisa hari, dan saldo awal tahun depan.
- **Peringatan ke pegawai** (2026-11-19): bila saldo > 0 dan masa berlaku
  sudah masuk **2 bulan terakhir** (mulai 1 November), tampil peringatan
  "Saldo … akan hangus dalam N hari" di beranda, Dashboard Perkembangan Saya,
  dan daftar "Perlu perhatian". Warna oranye; merah bila ≤ 14 hari. Tidak tampil
  bila saldo 0. ⚠️ Notifikasi (email/push) belum dibahas; modul notifikasi
  belum dibangun.

```mermaid
sequenceDiagram
  autonumber
  participant J as Job 1 Januari
  participant DB as Data wallet
  J->>DB: ambil saldo awal tahun baru (pengaturan Admin Corpu Pusat)
  loop setiap pegawai
    J->>DB: catat transaksi "Sisa saldo {tahun lalu} hangus" sebesar saldo tersisa
    J->>DB: catat transaksi "Saldo awal {tahun baru}" sebesar saldo awal
    J->>DB: saldo = saldo awal
  end
```

### Visibilitas kelas

Kelas `is_public = 0` hanya tampil untuk pegawai di `tb_lms_class_target_participant`
(individu, organisasi, jabatan). Peserta target dengan CW/GW terdaftar otomatis
setelah pembayaran wallet disetujui; tidak membayar sendiri.

### Rekomendasi beranda

| Baris | Aturan |
|---|---|
| Untuk jabatan Anda | Kelas yang `tb_lms_class_job_function` = fungsi jabatan pegawai; lalu `tb_lms_class_job_family` = rumpun pegawai; urut tingkat terendah lalu rating; ditambah kurasi "Kemampuan saat ini" |
| Karena Anda tertarik pada … | Satu baris per rumpun minat (maks 3), kursus yang belum diikuti |
| Karena Anda menyelesaikan … | Tingkat berikutnya di rumpun sama, lalu rumpun sama, lalu penyelenggara sama |
| Belajar singkat | Kursus dengan total LH rencana ≤ 120 menit |
| Kursus Pilihan / Wajib / Fundamental / Rekomendasi | Kurasi Admin Corpu (`tb_lms_course_recommendation.type`, `tb_lms_mandatory`) |
