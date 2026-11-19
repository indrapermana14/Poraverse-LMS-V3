---
type: keputusan
tanggal: 2026-11-19
---

# Keputusan awal struktur tabel (jawaban pemilik proyek)

## Konteks

Dokumentasi teknis ([[05-rekomendasi-struktur-tabel]]) mengajukan pertanyaan
untuk tim. Tiga di antaranya dijawab pemilik proyek pada 2026-11-19.

## Keputusan

| Pertanyaan | Jawaban | Dampak di dokumentasi |
|---|---|---|
| Tahap `waiting shregap` dan `waiting stakeholder` | `waiting shregap` = menunggu Corpu; `waiting stakeholder` = menunggu DH/GH | `waiting shregap` → `IN_REVIEW`. `waiting stakeholder` = persetujuan pembayaran wallet (P6): kursus terbit, saldo ditahan, DH/GH menyetujui. Dikonfirmasi pemilik proyek |
| Draft pengajuan | JSON (sementara) | `tb_lms_submission.payload` JSON; menulis ke `tb_lms_course`/`tb_lms_class` saat terbit |
| Sumber trainer | `tb_lms_trainer` | `tb_lms_trainer` diperluas 12 kolom + `tb_lms_trainer_competency` + `tb_lms_trainer_jobfam`; data `tb_trainer` dimigrasi lewat `legacy_trainer_id` |

## Pilihan yang dipertimbangkan (trainer)

1. `tb_trainer`: sudah lengkap (tipe, bio, keahlian 1–10) dan dirujuk model
   `LmsClassTrainer` di kode sekarang. Rekomendasi awal dokumentasi.
2. `tb_lms_trainer`: konsisten dengan awalan `tb_lms_*` dan dirujuk
   `tb_lms_evaluation.lms_trainer_id`, tetapi kolomnya minim. **Dipilih.**

## Alasan dan konsekuensi

- Pemilik proyek memilih tabel berawalan `tb_lms_`, sejalan dengan arahan
  "data LMS dari tabel `tb_lms_*`".
- Konsekuensi: kode `lms-service` sekarang menghubungkan
  `tb_lms_class_trainer.trainer_id` ke `tb_trainer`. Perubahan model dan
  migrasi id harus dirilis bersamaan (langkah di dokumen 05).
- Total rekomendasi menjadi 9 tabel baru dan 35 kolom baru.
