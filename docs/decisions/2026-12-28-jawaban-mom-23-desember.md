---
type: decision
date: 2026-12-28
project: rebuild-lms-v2
---

# Enam perubahan dari jawaban atas MoM 23 Desember 2026

## Konteks

Rapat review prototype dengan BPO 23 Desember 2026 menyisakan tujuh pertanyaan (P1–P7) di
[[2026-12-24-rencana-perubahan-mom-23-desember]]. User menjawab enam di antaranya pada
2026-12-28 dan menyetujui [[2026-12-28-usulan-layar-jawaban-mom]]. P5 (aturan Leadership,
Business & Operational, IDP Program, serta tab Pengembangan Saya) menunggu BPO.

## Keputusan

1. **Video singkat dimoderasi.** Video peserta dan Vendor menunggu persetujuan Admin Corpu
   (Entitas untuk cakupannya; Pusat dan Superadmin semua). Video Admin Corpu langsung tayang.
   Menolak wajib beralasan minimal 10 huruf, dan pengirim bisa memperbaiki lalu mengirim ulang.
   Enam bulan masa tayang peserta dihitung sejak disetujui. Vendor yang mengubah judul,
   keterangan, atau berkas video tayang perlu persetujuan lagi; sasaran dan masa tayang tidak.
   Kode: `shortVideoApi.js` (`decideShortVideo`), `shortVideoData.js` (`needsReapproval`),
   `ShortVideoReview.jsx`.
2. **Metode kelas hanya Online dan Offline.** Belajar mandiri dan Online tatap maya menjadi
   Online; Tatap muka dan Hybrid menjadi Offline. Tautan Online opsional.
3. **Klaim Learning Hour hanya untuk sertifikasi.** Sertifikat lain tetap bisa disimpan tanpa
   Learning Hour. Klaim jenis lain yang sudah menunggu tetap bisa diputuskan.
4. **PIC dan akun Vendor/Subcon dari daftar user**, disaring Karyawan internal atau User
   eksternal. Email dan telepon otomatis; Bidang diketik. Undangan diterima lewat tombol
   Terima di notifikasi (atau `/undangan/:id`), tanpa kata sandi baru. Vendor dan Subcon
   mengetik minimal 3 huruf sebelum daftar muncul.
   Kode: `PersonPicker.jsx`, `partnerAccountApi.js`, `partnerSwitch.js`.
5. **Top up Individual Wallet berakhir di Admin Corpu Pusat** untuk semua pegawai. Tahap 1 tetap
   DH/GH (Pusat) atau atasan (anak perusahaan). Admin Corpu Entitas hanya melihat.
6. **Jenis kelas dan Kategori kelas.** "Kategori kelas" lama (Pelatihan, Workshop, Sertifikasi)
   menjadi Jenis kelas (`classKind`). Kategori kelas (`category`) berisi Leadership, Business &
   Operational, IDP Program, Fundamental, General. Data lama: Fundamental bila ada di daftar
   Fundamental, selain itu General.

## Pilihan yang diambil saat membangun

- Karyawan yang menjadi akun mitra tetap punya akses karyawan dan berpindah lewat menu akun.
  Dinonaktifkan di mitra hanya mencabut akses mitranya (`partnerOff`), bukan mengarsipkan
  akun Portaverse-nya.
- Superadmin tetap bisa mengundang orang luar baru lewat email, langsung ke Vendor/Subcon atau
  "Belum ditentukan" (diperiksa di Review Signup). Tanpa jalur ini orang luar yang belum
  terdaftar tidak akan pernah masuk daftar user.
- PIC lama yang tidak ada di daftar user tetap tampil sampai diganti.
  Sama untuk PIC yang akunnya sudah diarsipkan karena digantikan pemegang akun baru: data
  mitra tetap bisa diubah, PIC lama tertulis sampai dipilih yang baru (`savePartner`).
- Karyawan yang sudah dilepas dari satu mitra bisa diundang mitra lain; saat menerima, ikatan
  ke mitra lama dihapus (`bindProblem`, `acceptPartnerInvitation` di `partnerAccountApi.js`).
- Karyawan yang diarsipkan lalu dipulihkan Superadmin selalu pulih sebagai karyawan. Bila
  kursi akun Vendor/Subcon Eksternal-nya sudah dipakai orang lain, hanya akses mitranya yang
  dilepas (`setUserArchived`). User eksternal yang sudah digantikan tetap tidak bisa dipulihkan.
- Karyawan di luar akun contoh yang masuk ke panel mitra tetap punya "Kembali ke akses
  karyawan"; prototype membukanya dengan data peserta contoh.
- Video Vendor yang kembali menunggu persetujuan dilepas dari sematan, supaya batas 3 video
  tersemat tidak terlampaui saat disetujui lagi.
- Kelas di pengajuan lama yang masih direview tetap membawa jenis kelas lamanya (Sertifikasi,
  Workshop) saat data dipindah (`fillSampleClassAttributes`, `splitClassKind` di `seed.js`).

## Alasan

- Video di Beranda dilihat banyak pegawai, jadi isi dari luar tim Corpu diperiksa dulu.
- Data orang diambil dari satu sumber supaya tidak ada email atau nama yang salah ketik.
- Pencarian minimal 3 huruf menjaga data karyawan tidak terbuka seluruhnya untuk pihak luar.
- Anggaran Individual Wallet milik Pusat, jadi penambahannya diputuskan Pusat.

## Menggantikan

- "Langsung tayang, tanpa persetujuan" di [[2026-12-09-video-singkat]].
- Butir 2 dan 7 di [[2026-12-16-top-up-iw-dua-tahap]].
- Metode Hybrid dan Belajar mandiri di [[2026-11-16-atribut-kelas-lms-lama]].

## Susunan Kategori kelas diganti (2026-12-28, setelah dibangun)

Menggantikan daftar di butir 6 di atas. User memberi susunan baru, berurutan:

1. Corporate Foundation (`foundation`)
2. Leadership (`leadership`)
3. Business & Operational (`business`)
4. Functional (`functional`)
5. Individual Development Program (`idp`)

- Data lama: General dan IDP Program menjadi Individual Development Program (permintaan user:
  "General diganti menjadi Individual Development Program"). Fundamental menjadi Corporate
  Foundation. Peta namanya `CATEGORY_NOW` di `src/data/classOptions.js`, dijalankan
  `splitClassKind` di `src/data/seed.js`.
- Corporate Foundation adalah pengganti Fundamental (dikonfirmasi user 2026-12-28). Karena
  itu kelas berkategori Corporate Foundation yang tercentang otomatis di "Jadikan kelas
  Fundamental" saat Admin Corpu meninjau (`ReviewPage.jsx`). Admin tetap bisa melepas centangnya.
- Functional pilihan baru, belum ada data lama dan belum ada aturannya.
- Template impor yang memakai nama General, Fundamental, atau IDP Program tetap dikenali
  (`classImport.js`). Catatan: impor atribut kelas dan tampilan tabel atribut massal
  (`ClassSteps.jsx`, `attributeColumns.jsx`, `classImport.js`) saat ini tidak dipakai halaman
  mana pun, jadi tidak muncul di layar. Kodenya tetap disesuaikan supaya tidak tertinggal bila
  dipakai lagi.
- Isian Kategori kelas di form kelas dilebarkan supaya "Individual Development Program" terbaca
  utuh (`ClassEditor.jsx`, kolom tabel atribut massal di `attributeColumns.jsx`).
- Tab Fundamental dan General di Pengembangan Saya tidak diubah (bagian dari P5).

Dua galat lama yang ikut diperbaiki di hari yang sama, di luar enam perubahan:

- `addParticipants` di `src/data/classOpsApi.js` memakai variabel `route` di luar lingkupnya,
  sehingga menambah peserta ke kelas selalu gagal. Kini `pending` dihitung dari status peserta
  yang ditambahkan.
- Tab Sertifikasi di Laporan (`CertTab`, `src/modules/downloads/ReportsPage.jsx`) memanggil
  `setPerson` yang tidak ada. Kini klik nama membuka Detail pegawai seperti di tab Pegawai.

## Belum diputuskan

- P5: aturan Corporate Foundation, Leadership, Business & Operational, Functional, Individual
  Development Program, dan apakah tab Pengembangan Saya ikut berubah. Sampai dijawab, kelimanya
  hanya label kelas (kecuali centang awal Fundamental untuk Corporate Foundation, yang sudah
  dikonfirmasi).
- Sumber data user di produk (MDM/TMS untuk karyawan, tabel user untuk pihak eksternal).
