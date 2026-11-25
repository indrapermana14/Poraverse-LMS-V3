---
type: decision
project: rebuild-lms-v2
---

# Gambar kelas tampil sebagai banner peserta

- **Konteks:** gambar kelas wajib diunggah tetapi tidak pernah terlihat peserta.
- **Keputusan (disetujui user):** detail kursus memakai gambar batch terpilih (bisa digeser); kartu kursus memakai gambar pertama batch terdekat; ruang belajar dan lanjutkan belajar memakai gambar kelas peserta; tanpa gambar memakai sampul kursus.
- **Bukan** banner beranda, yang tetap tidak dipakai ([[2026-11-25-atur-rekomendasi]]).
- **Kode:** `CoverArt` prop `image` (`ui.jsx`), `ClassBanner.jsx`, `courseBanner` (`LearnerUI.jsx`).
