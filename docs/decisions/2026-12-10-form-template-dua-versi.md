# Form template sertifikat: dua versi lewat drop down

Tanggal: 2026-12-10 · Terkait: [[2026-11-16-editor-template-sertifikat-komponen]]

## Konteks

User meminta form pembuatan template dibuat dua versi dan dipilih lewat drop down: Versi 1 = form isian LMS-v2 (`CertificateTemplateCreation.jsx`), Versi 2 = editor kanvas yang sudah ada.

## Keputusan

| Hal | Keputusan | Alasan |
|---|---|---|
| Data | Kedua versi mengubah desain yang sama (`t.design`, `t.signer`) | Pindah versi tidak menghilangkan isian; sertifikat dirender dari satu model |
| Versi awal | Versi 1; pilihan terakhir diingat (`lms-proto-template-form`) | Urutan yang disebut user |
| Logo | Wajib hanya Kiri Atas dan Kanan Atas; dua logo bawah opsional | Koreksi user (LMS-v2 mewajibkan keempatnya) |
| Gunakan Template | Lima background bawaan yang sama dengan Versi 2 | LMS-v2 menyalin background template lain karena bergantung OCR; prototype tidak |
| Tanda tangan | Gambar opsional di kiri QR; QR tetap ada | QR dipakai verifikasi (keputusan 2026-12-07); di gambar unggahan tidak bertanda wajib |
| Company | Mengisi instansi di atas tanda tangan (`signer.heading`) | Satu sumber dengan Versi 2 |
| Admin Entitas dan Vendor | Background tidak tampil | Aturan UAT 1 Des: hanya logo, penandatangan, footer |
| Validasi OCR background | Tidak dibuat | Data dinamis ditempatkan sistem, bukan dibaca dari gambar |

Footer berformat disimpan di elemen footer sebagai `html` + `text` (`src/data/certRich.js`). Bila teksnya diubah di kanvas, format dari Versi 1 tidak dipakai lagi.

## Tambahan

- Masa aktif tidak ada di gambar Versi 1, tetapi ditambahkan di Informasi Template atas persetujuan user (2026-12-10): tercetak di sertifikat, jadi harus bisa diisi tanpa pindah versi.
