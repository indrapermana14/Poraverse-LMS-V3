# Fase 4: Master Vendor dan Vendor menangani Subcon

Tanggal: 2026-11-19. Catatan user no. 18 dan 19 ([[2026-11-18-catatan-user-demo]]).

## Konteks

- LMS lama dan staging tidak punya status, tipe, atau masa berlaku Vendor.
  `tb_vendor` hanya berisi nama, bidang, PIC, poin, `join_date` (16 Vendor,
  tidak ada yang dihapus). Kolom freeze yang ada hanya milik wallet
  (`tb_employee.learning_wallet_is_freeze`, `tb_lms_wallet.is_freeze`).
- Staging: 20 Subcon di bawah 5 Vendor; 4 akun tercatat sebagai anggota
  Vendor sekaligus anggota Subcon (`tb_vendor_member` dan `tb_subcon_member`).
  Satu orang memegang dua peran sudah terjadi di data nyata.
- Prototype sebelumnya: status Vendor hanya ACTIVE/INACTIVE
  (`src/modules/partners/Partners.jsx`), Vendor sudah bisa membuat Subcon dan
  mengisi materi tanpa Subcon, tetapi tidak punya layar kerja Subcon.

## Pilihan yang dipertimbangkan

| Hal | Pilihan | Dipilih |
|---|---|---|
| Freeze vs Nonaktif | A. Freeze = dibekukan (login tetap, tidak bisa mulai pekerjaan baru), Nonaktif = tidak bisa login · B. Freeze = blokir sementara, Nonaktif = permanen | A |
| Tipe dan masa berlaku | A. Internal/Eksternal, tanggal kontrak diisi manual untuk keduanya · B. Internal tanpa batas, hanya Eksternal bertanggal | A |
| Masa berlaku habis | A. Otomatis Freeze · B. Otomatis Nonaktif · C. Hanya peringatan | A |
| Vendor menangani Subcon | A. "Kerjakan sendiri" di dashboard Vendor · B. Akun Vendor beralih peran menjadi Subcon | A |

## Keputusan

1. Master Vendor punya **tipe** (Internal = grup Pelindo, Eksternal),
   **masa berlaku** (mulai–berakhir, diisi admin dari kontrak), dan **status**
   Aktif / Freeze / Nonaktif dengan alasan dan riwayat perubahan.
2. **Freeze:** Vendor dan Subcon-nya tetap bisa login dan menyelesaikan kelas
   yang sedang berjalan (materi, peserta), tetapi tidak bisa mengajukan kursus
   atau kelas baru, menerima permintaan kursus, atau menambah Subcon.
3. **Nonaktif:** Vendor dan Subcon-nya tidak bisa login.
4. Masa berlaku habis → status otomatis menjadi Freeze. Memperpanjang tanggal
   mengembalikan ke Aktif.
5. Vendor bisa memilih **"Kerjakan sendiri"** sebagai pembuat materi kelas dan
   mengerjakannya di dashboard Vendor dengan penyusun chapter/tes yang sama
   dengan Subcon. Langkah "kirim ke Vendor → konfirmasi" dilewati.

## Alasan

- Freeze sebagai "dibekukan" tidak memutus kelas yang sudah berjalan; peserta
  tidak dirugikan saat kontrak Vendor bermasalah.
- Belum ada sumber data kontrak di sistem, jadi tanggal diisi manual (sesuai
  aturan: data yang tidak ada tidak diasumsikan).
- Otomatis Freeze mencegah Vendor dengan kontrak habis menerima pekerjaan
  baru tanpa perlu admin memantau tanggal.
- "Kerjakan sendiri" menghapus satu serah terima (Subcon → Vendor) dan tidak
  menambah akun atau perpindahan peran.

## Dampak struktur tabel

Kolom baru di master Vendor (tabel v3 atau tambahan di `tb_vendor`, ikut
keputusan [[2026-11-19-struktur-tabel-v3]]): `vendor_type`, `valid_from`,
`valid_until`, `status`, `status_reason`, serta tabel riwayat status.

## Pembaruan 2026-11-19: menu digabung menjadi Tugas Saya

Atas permintaan user, menu Vendor **Permintaan Kursus**, **Review Materi**, dan
**Tugas Materi** digabung menjadi satu menu **Tugas Saya** (`/vendor/tugas`,
`src/modules/vendor/pages/VendorTasks.jsx`).

- Alasan: ketiganya sama-sama pekerjaan yang menunggu Vendor; satu tempat
  mengurangi perpindahan menu. Nama mengikuti menu Subcon "Tugas Saya".
- Susunan: tiga kartu jenis (bisa diklik untuk menyaring), tab Perlu tindakan /
  Sedang berjalan / Selesai, pencarian, daftar tugas satu format dengan satu
  tombol utama (Jawab, Lanjutkan pengajuan, Periksa, Mulai kerjakan, Lanjutkan).
- "Perlu tindakan" untuk permintaan = menunggu Vendor: belum dijawab, pengajuan
  sedang disusun, atau direvisi. Urutan: tenggat terdekat (kelas mulai atau
  tanggal dibutuhkan).
- Penyusun materi pindah ke `/vendor/tugas/materi/:classId`; rute lama
  dialihkan. Badge sidebar `vendorTasks` = permintaan menunggu Vendor + materi
  Subcon menunggu konfirmasi + materi dikerjakan sendiri.
- ~~Admin Corpu tidak berubah~~ → lihat pembaruan berikut.

## Pembaruan 2026-11-19: Tugas Saya juga untuk Admin Corpu dan Superadmin

Atas permintaan user, Admin Corpu Pusat, Admin Corpu Entitas, dan Superadmin
juga memakai **Tugas Saya** (`/crpu/tugas`) yang menggantikan menu Permintaan
Kursus dan Materi Kelas. Halaman dipakai bersama:
`src/modules/tasks/TaskCenter.jsx` (konfigurasi per peran di `ROLE`).

- Jenis tugas Admin: Permintaan kursus, Materi Subcon, Materi Vendor.
- "Perlu tindakan" Admin: permintaan ditolak Vendor (tombol **Minta ke Vendor
  lain** membuka form yang terisi dari permintaan lama, Vendor yang menolak
  tidak bisa dipilih), permintaan yang pengajuannya menunggu review (langsung ke
  halaman review), dan materi yang belum siap padahal kelas mulai ≤ 14 hari.
  Alasan: Admin tidak menyusun materi; yang perlu ditindaklanjuti adalah
  risiko kelas mulai tanpa materi.
- Filter entitas dan tombol "Buat permintaan kursus" ada di kepala halaman.
- Rute lama `/crpu/permintaan`, `/crpu/usulan`, `/crpu/materi(/:id)` dialihkan;
  penyusun materi Admin di `/crpu/tugas/materi/:classId`. Badge `adminTasks`.
- `ContentReviewList.jsx` dihapus; `CourseRequestsPage.jsx` kini hanya berisi
  form, dialog tolak, dan laci detail.
