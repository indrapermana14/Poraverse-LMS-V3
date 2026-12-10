---
type: decision
date: 2026-12-10
---

# Halaman masuk, aktivasi akun, dan registrasi undangan

## Konteks

User meminta redesign tiga halaman Portaverse lama (`auth-frontend`, hanya dibaca): login, registrasi (aktivasi akun pegawai), dan registrasi undangan. Halaman login diubah ke gaya prototype, dan panel kanan (carousel KMS/LMS/TMS) diganti ilustrasi peta dunia yang menggambarkan Pelindo dan strateginya.

Alur lama:

- **Login `/login`:** email + password → OTP email 6 digit (3 menit, 3 percobaan, lalu diblokir) → `/landing`. Vendor/Subcon langsung ke LMS. Captcha muncul setelah 3 kali salah. SSO ada di halaman terpisah.
- **Aktivasi `/activate-account`:** 4 langkah: NIPP (MDM) → kode email (180 detik) → password (12 karakter, kapital, angka, simbol) → foto profil, KTP, SK → review admin.
- **Undangan eksternal `/sign-up-user-external/:kode`:** isi foto, tanggal lahir, alamat, password. Akun langsung aktif, tanpa review.

## Pilihan yang dipertimbangkan

1. Undangan eksternal langsung aktif (sesuai kode lama), atau lewat review.
2. Review Signup diperluas dengan pengisian entitas, jabatan, rumpun, fungsi, dan varian jabatan.
3. Aktivasi akun pegawai tidak dibangun, atau dibangun dengan tampilan baru dan alur tetap.

## Keputusan (dikonfirmasi user)

- **Registrasi adalah ranah TMS.** LMS tidak mengubah alurnya. Review Signup **tidak** diperluas (pilihan 2 ditolak).
- **Aktivasi akun pegawai:** tampilan baru, alur dan isian tetap 4 langkah (`/aktivasi`). Hasilnya masuk Review Signup.
- **Registrasi undangan eksternal:** isian sama dengan yang lama, lalu masuk **Review Signup** yang sudah ada (bukan langsung aktif), karena data perlu diverifikasi. Undangan berstatus `REGISTERED` ("Sudah registrasi").
- **Masuk (`/masuk`):** satu kartu untuk email + kata sandi → OTP. SSO Pelindo (simulasi, masuk sebagai peserta contoh), lupa kata sandi (2 tahap), dan status pendaftaran yang ditinjau atau ditolak ada di kartu yang sama.
- Pemilih peran prototype pindah ke `/masuk/peran`.
- Akun contoh: kata sandi apa pun diterima, dan kode email ditampilkan di layar sebagai "Email simulasi".
- **Satu aturan kata sandi** untuk semua alur: 12 karakter, kapital, angka, simbol (aturan aktivasi lama; lupa password lama hanya 8 karakter). Diusulkan dan tidak dikoreksi user.
- **Captcha:** tidak dibangun di prototype; hanya dicatat di sini.
- **Tujuan setelah masuk:**
  - Peserta dan Atasan ke Beranda Portaverse `/`.
  - Peran admin, Vendor, dan Subcon ke beranda perannya (sesuai [[2026-12-07-beranda-portaverse]]).
  - Akun disetujui yang bukan persona: pegawai memakai data peserta contoh. User eksternal tanpa role melihat pesan "belum punya role".
- **Peta:** SVG titik-titik dari poligon garis pantai sederhana (`worldShapes.js`), tanpa library baru. Indonesia disorot; 8 pelabuhan Pelindo dan 8 simbol dunia (contoh) dihubungkan garis rute.

## Alasan

- Registrasi dan data jabatan dikelola TMS. LMS hanya memakai hasilnya, jadi menambah pengisian jabatan di LMS akan menduplikasi tanggung jawab.
- Undangan eksternal tetap perlu diverifikasi admin (data dan dokumen) sebelum akun aktif.
- Kartu tunggal mengurangi perpindahan halaman: login, OTP, dan lupa password lama tersebar di 5 rute.

## Perlu dikonfirmasi

- Rumusan visi, misi, dan strategi di panel peta (sementara: "Pemimpin ekosistem maritim terintegrasi dan berkelas dunia", empat subholding, "Konektivitas jaringan dan integrasi layanan"). Teks ada di `SLIDES` pada `src/modules/auth/AuthLayout.jsx`.
- Aturan kata sandi resmi lintas modul (12 vs 8 karakter).
- Data MDM contoh (email, status, atasan) di `MDM_EXTRA` pada `src/data/authApi.js` adalah data tiruan.

## Berkas

`src/modules/auth/{AuthLayout,WorldMap,worldShapes,authBits,LoginPage,ActivationPage,InvitationSignupPage}.jsx|js`, `src/data/authApi.js`, `src/modules/admin/userRole/{UserTab,shared}.jsx`, `src/App.jsx`, `src/modules/Landing.jsx`.
