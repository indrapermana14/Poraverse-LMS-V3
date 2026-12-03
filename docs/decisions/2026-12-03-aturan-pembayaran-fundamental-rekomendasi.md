---
type: decision
date: 2026-12-03
---

# Aturan kelas per metode pembayaran, Fundamental per kelas, rekomendasi dari aspirasi

## Konteks

Catatan user 2026-12-03 tentang kategori beranda (Mandatori, Fundamental,
Rekomendasi) dan pembuatan kursus. Sebelumnya (MOM rapat 2026-12-01) aturan
kelas ditentukan oleh ada/tidaknya Target Wajib Kelas: ada target → kelas
penugasan, Individual Wallet tidak boleh, CW/GW wajib target.

## Pilihan yang dipertimbangkan

- "Ada target → pasti CW" (catatan awal user) vs validasi per metode
  pembayaran. User memilih validasi per metode pembayaran.
- Harga Vendor di CW: ikut dikunci vs tetap diisi. Dipilih tetap diisi (RAB),
  sesuai MOM 2026-12-01.
- Pembatalan otomatis: tanggal tutup penjualan diganti H-1 tetap vs tanggal
  tutup tetap ada dan pembatalan dicek H-1. Dipilih yang kedua.
- Persetujuan dua tahap GH/DH lalu Admin: hanya GW, GW dan IW, atau semua
  metode. Dipilih hanya GW.
- Fundamental: per kursus vs per kelas. User mengoreksi: per kelas.

## Keputusan

| Metode | Target Wajib Kelas | Harga Subcon / Vendor / katalog | Persetujuan peserta |
|---|---|---|---|
| CW | Wajib; peserta wajib terdaftar otomatis, pegawai lain tidak bisa ikut; maksimum = jumlah target, minimum otomatis 1 | Subcon dan katalog Rp 0 (terkunci), Vendor tetap diisi | Tidak ada |
| GW | Tidak wajib | Wajib | Dua tahap: approver GH/DH pemilik wallet (tanpa GH/DH → Admin Wallet; GW Kantor Pusat → Admin Wallet Corpu Pusat), lalu Admin Corpu entitas kursus |
| IW | Tidak wajib | Wajib | Tidak ada (saldo cukup) |

- Peserta target di IW/GW tidak didaftarkan otomatis; mereka mendaftar
  sendiri dan kelasnya tetap tampil di daftar Wajib (penugasan).
- Pembatalan otomatis hanya kelas IW: dicek H-1 sebelum mulai; pendaftar <
  peserta minimum → batal, saldo dikembalikan. "Penjualan ditutup" hanya
  menutup pendaftaran. GW dan CW tidak dibatalkan otomatis.
- Fundamental diatur per kelas: di dialog "Setujui dan terbitkan", tombol
  "Jadikan Fundamental" di detail kursus Admin, atau Atur Rekomendasi (wajib
  pilih kelas). Baris lama dipasang ke kelas aktif pertama kursusnya.
- Rekomendasi: kursus sesuai aspirasi karier dari profil TMS
  (`tb_career_aspiration` ECA/SUCA/MACA dan rumpun yang diminati,
  talent-portaverse /my-profile/career-aspiration) didahulukan, lalu rumpun
  sama fungsi beda. Aspirasi jabatan hanya menyimpan rumpun, jadi dicocokkan
  per rumpun.
- Tanpa batas maksimum peserta: hanya IW (semua metode belajar dan harga),
  kotak centang di bawah Peserta maksimum. Hanya maksimum yang dihapus;
  minimum, tanggal tutup penjualan, dan batal H-1 tetap. Mengganti aturan MOM
  1 Des (hanya OSL gratis, minimum ikut dihapus).
- Mandatori tetap: rumpun + fungsi sama, PICA, Penugasan/Target Wajib Kelas.

Menggantikan sebagian [[2026-11-19-keputusan-struktur-tabel-awal]] /
"Belum diputuskan" di context.md: persetujuan pendaftaran GW tidak lagi cukup
satu approver. Persetujuan *pembayaran kelas dari wallet* (saldo ditahan saat
terbit) tidak berubah.

## Alasan

- Metode pembayaran yang menentukan siapa menanggung biaya, jadi isian yang
  wajib dan terkunci ikut metode, bukan target.
- GW memakai uang anak usaha untuk pegawai yang mendaftar sendiri, sehingga
  perlu persetujuan pemilik wallet dan Admin Corpu.

## File

`src/data/rules.js` (`applyClassRules`, `missingClassAttributes`,
`salesCloseApplies`, `paymentPatch`), `src/data/targets.js`,
`src/data/api.js` (`enrollApproval`, `enrollRoute`, `enroll`,
`decideEnrollment`, `reviewDecision`, `getHomeCatalog`),
`src/data/salesClose.js`, `src/data/curationApi.js` (`upsertCurationRow`),
`src/data/growthApi.js` (`aspirationOf`), `ClassEditor.jsx`,
`attributeColumns.jsx`, `ClassAttributeInputs.jsx`, `ReviewPage.jsx`,
`AdminCourseDetail.jsx`, `Recommendations.jsx`, `Approvals.jsx`,
`CourseDetail.jsx` (peserta), panduan dan FAQ.
