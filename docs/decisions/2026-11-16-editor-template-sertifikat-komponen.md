# Editor template sertifikat berbasis komponen (mengikuti prototype acuan)

Tanggal: 2026-11-16 · Terkait: [[2026-11-16-sertifikat-trainer-assessment]]

## Konteks

Pemilik proyek meminta desain template sertifikat dibuat seperti di proyek acuan (`Enhancement-LMS-V2-Nextjs/components/CertificateKonvaEditor.tsx` dan `CertificateCanvasEditor.tsx`). Di sana komponen sudah disiapkan sehingga membuat template lebih mudah dan datanya diambil otomatis dari database.

Editor prototype sebelumnya hanya punya tombol tambah teks/tanda tangan/gambar/kotak/garis dan tab Elemen/Lapisan/Latar.

## Pilihan dan keputusan

| Hal | Pilihan | Keputusan |
|---|---|---|
| Cakupan | Seperti acuan / tambah palet saja | **Seperti acuan** (toolbar, palet komponen, panel Properti/Layer/Halaman, desain bawaan PMLI) |
| `{{pendukung}}` | Entitas pemilik kursus / diisi tetap / Subcon | **Entitas pemilik kursus** |
| Template lama | Konversi otomatis / ganti contoh dengan desain PMLI | **Konversi otomatis** (tampilan sama; sertifikat terbit tetap memakai salinan versinya) |

## Hasil

- Model desain versi 2 di `src/data/certDesign.js`:
  - jenis elemen: logo, text, signer, image, social, qr, shape, line, dengan `slot` untuk komponen tunggal;
  - preset background SVG: Ornamen Samping, Guilloche, Bingkai Klasik, Gradasi Biru. Yang disimpan hanya id preset, gambarnya dibuat ulang sesuai ukuran halaman;
  - palet komponen per grup: Logo, Konten Sertifikat, Masa Aktif, Penandatangan, Footer, Elemen Bebas;
  - desain bawaan PMLI, format tanggal, dan masa aktif.
- Data dinamis dari data sertifikat (`certVars` di `certRender.jsx` dan `lmsRecords` di `certApi.js`):
  - Nama Peserta, NIPP;
  - Judul Pelatihan (nama kursus), Nama Kelas, Jenis Sertifikat;
  - Penyelenggara (Vendor penyelenggara atau "Pelindo Corporate University"), Tempat (lokasi kelas tatap muka), Pendukung (entitas pemilik kursus);
  - No. Sertifikat, Tanggal Terbit, Tanggal Berakhir (terbit + masa aktif), Masa Aktif;
  - Durasi (Learning Hours), Nilai (nilai post-test).
  - Variabel lama `nama_kursus` dan `learning_hours` tetap terbaca sebagai alias.
- Komponen penandatangan (Instansi, Nama & Jabatan, Tanda Tangan) tersambung dua arah dengan form Penandatangan (`applySignerToDesign` / `signerFromDesign`).
- Migrasi: `upgradeDb` mengonversi desain template dan semua `templateVersions` ke versi 2 (`convertLegacyDesign`, id elemen dipertahankan). Seed template contoh memakai desain lama yang dikonversi. Template baru dimulai dari desain PMLI.

## Alasan

- Komponen siap pakai dan data dinamis mengurangi kerja manual Admin/Vendor saat membuat template, dan mengurangi salah ketik variabel.
- Konversi (bukan ganti desain) menjaga sertifikat yang sudah terbit tetap tampil sama.

## Batasan prototype

- Sertifikat kanal lain (SAP, THANOS, ISMA, eksternal) memakai desain bawaan PMLI dengan preset berbeda per kanal.
- Ikon sosial media di kanvas memakai simbol teks, bukan ikon merek.
