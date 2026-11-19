# 2026-11-18 — Beranda personal dan Perkembangan Saya

## Konteks
User ingin sisi peserta senyaman Coursera/Udemy: banyak pilihan sesuai minat
dan jabatan, membuat peserta betah, dan peserta bisa melihat hasil kursus serta
analitik pengembangan dirinya. Uji sebagai pengguna awam juga menemukan
peserta tidak punya kotak cari.

## Pilihan yang dipertimbangkan
- Minat: dipilih peserta / disimpulkan dari riwayat / keduanya.
- Analitik diri: halaman sendiri / di beranda / digabung dengan Sertifikat.
- Pemicu betah: target LH / lencana-streak / tanpa pemicu.

## Keputusan
- Minat **dipilih peserta sendiri** (maks. 5 topik = kategori kursus) di layar
  pertama masuk; bisa dilewati; diubah lewat menu akun "Minat saya".
- Menu Sertifikat diganti **Perkembangan Saya** (`/belajar/perkembangan`), tab:
  Ringkasan, Jenjang Karier, Keahlian, KPI, Sertifikat, CV.
  `/belajar/sertifikat` dialihkan ke tab Sertifikat.
- Pemicu: **LH (jumlah jam, tanpa target; koreksi user 2026-11-18), jenjang karier, KPI, CV, dan keahlian**. Tanpa
  leaderboard (catatan user sebelumnya tetap berlaku).
- KPI: ditampilkan beserta kursus pendukung; nilai KPI tetap diisi di Portaverse
  Performance.
- CV: dilihat di halaman, "Unduh PDF" memakai cetak browser (tanpa library baru).
- Dikerjakan sebelum Fase 3.

## Alasan
- Minat yang dipilih sendiri jelas bagi peserta dan langsung mengisi beranda.
- Sertifikat adalah bagian dari bukti perkembangan, jadi satu menu lebih sederhana
  daripada dua menu.
- Target pribadi membuat betah tanpa membandingkan dengan pekerja lain.

## Data contoh (sumber belum diputuskan)
Jenjang karier, keahlian per jabatan, KPI, dan data CV ada di
`src/data/growthApi.js`. Sumber asli: Portaverse Talent dan Performance.
