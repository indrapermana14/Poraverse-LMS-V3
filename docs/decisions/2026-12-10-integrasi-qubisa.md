---
type: decision
date: 2026-12-10
status: diterapkan (versi 1.27.0)
---

# Integrasi kursus Qubisa

Analisis flow lama, usulan flow, dan usulan layout: [[2026-12-10-flow-qubisa]] (`docs/analisis/2026-12-10-flow-qubisa.md`).

## Konteks

LMS lama menerbitkan kursus Qubisa lewat 9 langkah dan beberapa role, lalu peserta belajar di Qubisa. Peran LMS tidak jelas: sebagian form kursus LMS biasa tetap diminta walau datanya sudah ada di Qubisa, dan status hasil belajar tidak terlihat oleh pengelola.

## Keputusan (dijawab user 2026-12-10)

| Hal | Keputusan |
|---|---|
| Siapa mengelola | Admin Corpu Pusat, Admin Corpu Entitas, dan Vendor yang diberi izin |
| Persetujuan | Admin Corpu langsung terbit; Vendor direview Admin Corpu (setujui, minta revisi, tolak) |
| Peran LMS | Hanya kursus, jadwal kelas, harga, pembayaran, dan menerima sertifikat + LH. Belajar sepenuhnya di situs Qubisa; tidak ada ruang belajar LMS |
| Jadwal | Diatur di LMS lalu dikirim ke Qubisa |
| Harga | Harga Qubisa (tagihan ke Pelindo) tetap; harga peserta Individual Wallet diatur LMS |
| Tagih Qubisa | Saat peserta mendaftar (seperti lama) |
| Ditolak / dibatalkan | LMS mengirim pembatalan ke Qubisa |
| Perubahan di Qubisa | Ditandai, pengelola meninjau lalu menerapkan |
| Sertifikat | Sertifikat dari Qubisa; tanpa template LMS |
| LH | Dikirim Qubisa |
| Cadangan | Pengelola bisa mengunggah sertifikat dan LH secara manual |
| Evaluasi Level 3 | Opsional per kelas (jarang); tahap pertama dihitung sejak sertifikat diterima |
| Sisi peserta | Kursus Qubisa berbaur dengan kursus LMS, diberi label "Dibuat oleh Qubisa" |

## Alasan

- Data kursus sudah ada di Qubisa; meminta ulang hanya menambah langkah (prinsip "jangan minta data yang sudah ada").
- Satu layar Terbitkan menggantikan 9 langkah lama.
- Perubahan dari Qubisa tidak diterapkan otomatis supaya kursus yang sudah dibeli peserta tidak berubah diam-diam.

## Penerapan

- Data: `src/data/qubisaData.js` (katalog contoh), `src/data/qubisaApi.js`, `src/data/qubisaHooks.js`. Kursus terbit = `db.courses` dengan `source: 'QUBISA'`; kelas = `db.classes` dengan `qubisa: { classId, price, scheduleSent }`, metode `osl`, tanpa chapter/tes. Draft disimpan terpisah di `db.qubisa.drafts`.
- Kaitan: `api.enroll` dan `decideEnrollment` (daftar/batal ke Qubisa), `classOpsApi.removeParticipant` (batal), `rules.buildSteps` (langkah "Belajar di Qubisa"), `certApi.lmsRecords` (kanal `QUBISA`), `seedExtra.CERT_CHANNELS.QUBISA`.
- Layar: `src/modules/qubisa/` (Katalog, Terbitkan/review, detail Vendor, Integrasi, status kelas peserta, simulasi). Detail kursus Admin: cabang `qb` di `AdminCourseDetail.jsx` (tab Materi dan Forum disembunyikan; Ubah info dan Tambah kelas diganti alur Qubisa).
- Izin: fitur `qubisa` (Admin + Vendor) dan `admin.qubisa` (Superadmin) di `accessApi.js`; Vendor juga butuh sakelar "Boleh kelola kursus Qubisa" di Master Vendor (`vendor.qubisa`).

## Tafsiran (belum dikonfirmasi)

- Biaya Corporate/Group Wallet yang ditahan = harga Qubisa × kuota kelas.
- Satu kursus Qubisa hanya diterbitkan sekali (oleh satu pengelola).
- Kelulusan ditentukan Qubisa; LMS tidak menilai.
- Berkas sertifikat dari Qubisa belum bisa diunduh (menunggu integrasi).
- API Qubisa belum punya pembatalan dan pengiriman jadwal; keduanya ditandai "Menunggu integrasi".
- Peserta tidak perlu mendaftar ulang di Qubisa; cara masuk ke situs Qubisa (SSO atau akun sendiri) belum diputuskan.
- Form kelas Qubisa (permintaan user 2026-12-10): pilihan Subcon dihilangkan karena Qubisa tidak memakai Subcon; trainer dan contact person hanya pratinjau (`QubisaPeople.jsx`) karena datanya dari Qubisa. Contact person selalu Eksternal. Data contoh: `QUBISA_TRAINERS` dan `QUBISA_CONTACT` di `qubisaData.js`.
