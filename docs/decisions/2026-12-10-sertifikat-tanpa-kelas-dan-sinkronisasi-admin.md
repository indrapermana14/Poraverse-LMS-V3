---
type: decision
date: 2026-12-10
---

# Sertifikat tanpa kelas dan Sinkronisasi untuk Admin Corpu

## Konteks

Catatan user (POV Admin Corpu Pusat dan Entitas):

- Tombol Tambah sertifikat hilang: sejak 1.25.0 berganti nama menjadi Klaim Learning Hour.
- Unggah sertifikat tidak harus menempel ke kursus di LMS ini. Sebelumnya wajib memilih kelas yang sudah diselesaikan.
- Tombol Sinkronisasi di Semua sertifikat hilang, dan bilah aksinya diminta seperti gambar acuan.
- Tab Sertifikat saya diminta seperti tab Sertifikat di Pengembangan Saya.

## Keputusan

- **Tambah sertifikat:** satu menu (`AddCertificateMenu` di `CertUpload.jsx`): Unggah sertifikat, Isi manual, Klaim Learning Hour. Dipakai di Pengembangan Saya dan Sertifikat saya.
- **Kelas opsional.** Dengan kelas: sumber `KEAHLIAN` (seperti semula). Tanpa kelas: sumber `EKSTERNAL` + `noLearningHour`, LH tidak bertambah, tetap disetujui Admin Corpu. Admin Corpu boleh mengunggah untuk pegawai di cakupannya tanpa kelas; Vendor tetap wajib memilih kelasnya. Mengganti butir 5.5 [[2026-12-01-mom-uat-sertifikat]].
- **Klaim setelah dicatat:** sertifikat yang hanya dicatat tetap boleh diklaim LH-nya. Saat klaim diterima, catatan dengan nomor yang sama digantikan klaim itu supaya tidak ganda.
- **Sinkronisasi SAP** dibuka lagi untuk Admin Corpu Pusat (semua entitas) dan Entitas (entitasnya dan turunannya), selain Superadmin. Membatalkan "hanya Superadmin" di [[2026-11-18-catatan-user-dan-fase-1]]; sumbernya tetap hanya SAP.
- **Bilah Semua sertifikat** satu baris: pencarian, Status, Kanal, Perusahaan, Periode, Sinkronisasi, Tambah sertifikat. Dua filter nama dari UAT (butir 2.2) digabung menjadi satu pencarian. Buat sertifikat dan Unggah sertifikat digabung dalam menu Tambah sertifikat (`CertificateMenu`), seperti di Sertifikat saya. Unduh Excel di baris bawahnya.
- **Sertifikat saya** memakai `CertificateHistory` yang sama dengan Pengembangan Saya. Datanya milik admin yang masuk; undangan dan penugasan tidak ikut karena di prototype hanya dihitung untuk akun peserta contoh, dan tombol ke ruang belajar disembunyikan karena `/belajar` hanya untuk Peserta dan Atasan.

- **Filter Periode** di `CertOverview.jsx` dan `CertRecordsTab.jsx` memakai `PeriodPicker` ([[2026-11-20-plugin-daterangepicker]]), bukan kalender Mantine. Saringannya menurut **tanggal terbit saja** (disetujui user 2026-12-10), menggantikan aturan 1.12.1 (terbit >= awal dan berakhir <= akhir). Alasan: masa berlaku umumnya 3 sampai 5 tahun atau seumur hidup, sehingga pilihan cepat selalu menghasilkan 0 sertifikat. Akibatnya tidak ada lagi filter menurut tanggal berakhir (UAT butir 2.3); yang akan habis dilihat lewat Status "Segera kadaluarsa" dan grafik Jadwal kadaluarsa.
- **Kategori template** tinggal tiga (permintaan user): Kehadiran, Kelulusan, Sertifikasi; berlaku untuk filter dan form template. Satu template satu kategori. Pelatihan → Kehadiran dan Kelulusan (dipecah jadi dua template oleh `splitOldTemplates` di `seed.js`), Webinar → Kehadiran, Kompetensi → Sertifikasi. Sempat dicoba satu template dengan beberapa kategori; ditolak user, input kategori harus satu pilihan. Teks tercetak kategori Sertifikasi tetap "Sertifikat Kompetensi".
- **Template berdiri sendiri** (penegasan user): tidak terikat ke kursus. Admin atau Vendor memilihnya saat membuat kelas, jadi tidak perlu pemetaan kategori ke jenis kursus. Nama peserta, nama kursus, dan nomor diisi sistem saat peserta menyelesaikan kursus.

## Perlu dikonfirmasi

- Arti "cuman kurang filter periode": ditafsirkan filter Periode tetap ada di bilah.
