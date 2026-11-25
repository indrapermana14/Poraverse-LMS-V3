---
type: decision
project: rebuild-lms-v2
---

# SPPD: berita acara, penerbit, kota, dan biaya

- **Konteks:** pertanyaan terbuka di [[2026-11-25-sppd-dan-tim-saya]], dijawab user 2026-11-25. Membatalkan bagian "surat oleh Admin atau Vendor" di sana.
- **Keputusan user:**
  - BA = berita acara, satu per kelas, berisi peserta yang bepergian. Dibuat Admin atau Vendor.
  - Vendor mengisi dan mengajukan surat; Admin Corpu menerbitkan. Penandatangan diserahkan ke PEO karena seluruh surat-menyurat ada di PEO; nanti diintegrasikan dengan PEO dan Pelindo Travel.
  - Kota kantor dari TMS; Admin bisa membetulkan.
  - Atasan menolak: biaya tetap, karena Harga Vendor per kelas.
- **Tafsiran yang dipakai:** Admin bisa menerbitkan tanpa pengajuan Vendor dan bisa mengembalikan pengajuan dengan alasan; berita acara juga menunggu PEO; koreksi kota per pegawai, menghitung ulang kelas yang belum mulai, tidak mengubah surat terbit; nomor surat dan berita acara sementara dibuat sistem.
- **Sekamar:** dikirim bersama ke Pelindo Travel, supaya data terkirim tidak berubah lewat pasangannya. Atur massal mempertahankan pasangan yang sama-sama dipilih.
- **Kode:** `submitLetters`, `issueLetters`, `returnLetters`, `fixCity`, `saveTravelBA` di `data/travelApi.js`; `ClassTravel.jsx`, `TravelBAPage.jsx` (`/berita-acara/:id`).
