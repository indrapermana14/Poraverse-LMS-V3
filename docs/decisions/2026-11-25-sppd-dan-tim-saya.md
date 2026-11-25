---
type: decision
project: rebuild-lms-v2
---

# SPPD, izin atasan, dan tab Tim Saya

- **Konteks:** LMS lama: penanda "memerlukan SPPD" di kelas, form 4 bagian (data, peserta, transportasi, hotel), sampai 5 approver untuk seluruh SPPD, dikirim ke Pelindo Travel. Permintaan user: peserta wajib kelas offline di luar kota perlu izin atasan dulu, lalu Admin/Vendor membuat surat.
- **Keputusan (user: "Setuju, bangun"):**
  - Tim Saya tiga tab: Evaluasi Level 3, SPPD, Bawahan.
  - Perlu izin: kelas Tatap muka/Hybrid, dibayar CW/GW, kota kantor berbeda dari kota kelas (isian wajib baru `city`). Kota belum diketahui tetap minta izin. Sekota langsung terdaftar. Individual Wallet tidak.
  - Status pendaftaran baru `PENDING_TRAVEL`, kursi ditahan. **Mengubah** aturan "peserta wajib langsung terdaftar saat terbit" untuk kelas di kota lain.
  - Satu persetujuan (atasan), per orang, bisa massal. Ditolak: kursi dilepas; boleh mendaftar lagi (izin diminta ulang).
  - Surat satu halaman per peserta, oleh Admin atau Vendor, setelah diizinkan. Tanpa transportasi dan hotel. Pelindo Travel menunggu integrasi.
- **Perlu dikonfirmasi:** sumber kota kantor (TMS; prototype dari Regional), kewenangan Vendor menerbitkan surat, penandatangan surat, apakah "BA" yang dimaksud user sama dengan surat ini, nasib biaya bila ditolak, Hybrid memakai isian lokasi atau tidak.
- **Kode:** `data/travelData.js`, `data/travelApi.js`, `modules/travel/`; surat `/surat/:id`; tab Perjalanan dinas di detail kursus Admin, tombol di Kursus Saya Vendor.
- Terkait: [[2026-11-25-evaluasi-level-3]].
- **Pembaruan (user, 2026-11-25: daftar sisa pekerjaan diminta diselesaikan):** transportasi, hotel, dan antrean Pelindo Travel dibangun mengikuti isian LMS lama (COVID dan approver 2–5 tidak dipakai), diatur setelah surat terbit, bisa massal. Moda dan travel agent aslinya dari Pelindo Travel; di prototype moda = daftar umum (tafsiran), agen = isian bebas. Kirim wajib dokumen dasar SPPD (seperti LMS lama), status Menunggu integrasi, lalu terkunci. Contoh kelas offline Vendor: `k44-sby` (Harga Vendor kosong).
