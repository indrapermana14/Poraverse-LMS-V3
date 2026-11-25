# Tampil untuk siapa: rumpun dan fungsi jabatan kursus

Tanggal: 2026-11-25. Disetujui user (nomor 1–3 dari rekomendasi).

## Konteks

- Baris beranda "Untuk jabatan Anda" dan "Karena Anda tertarik pada …" dicocokkan dari rumpun dan fungsi jabatan kursus/kelas, tetapi form tidak menjelaskannya.
- `alignTaxonomy` mengisi fungsi pertama rumpun ke kursus baru dan menyalinnya ke kelas, sehingga kursus bisa tampil untuk jabatan yang salah.

## Pilihan

- Kelas menyalin isian kursus, atau gabungan dihitung saat tampil. Dipilih: **dihitung**, supaya perubahan kursus langsung berlaku ke semua kelas.
- Fungsi wajib atau opsional. Dipilih: **opsional**; rumpun tetap wajib.

## Keputusan

1. Fungsi tidak diisi otomatis untuk kursus baru. Tebakan lama di kursus buatan pengguna dibuang saat data dimuat (kursus contoh `c` + angka tetap).
2. Form kursus punya bagian "Tampil untuk siapa": rumpun (wajib) dan `jobFunctions` (mengikuti rumpun). Isian di kelas menjadi tambahan.
3. `ShownIn.jsx` menampilkan baris beranda tujuan di form, ringkasan pengajuan, review, dan detail kursus Admin. Aturannya sama dengan beranda (`courseRumpun`, `courseFunctions` di `orgData.js`).

## Belum diputuskan

Halaman Atur Rekomendasi (kurasi): pengelola, cakupan, masa tampil, urutan, kriteria tiap daftar.
