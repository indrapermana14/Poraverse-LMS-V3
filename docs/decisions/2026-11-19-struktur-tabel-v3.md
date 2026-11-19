---
type: keputusan
tanggal: 2026-11-19
---

# Struktur tabel: tabel baru `tb_lms_v3_` untuk modul redesign

Melanjutkan [[2026-11-19-keputusan-struktur-tabel-awal]]. Rincian teknis:
[[05-rekomendasi-struktur-tabel]].

## Konteks

Dokumentasi teknis awal merekomendasikan tetap memakai tabel `tb_lms_*` lama
dengan tambahan (opsi A, kini di [[05-rekomendasi-opsi-a-tabel-lama]]).
Pemilik proyek menjawab 6 pertanyaan terbuka.

## Pilihan yang dipertimbangkan (struktur)

1. Tabel lama + tambahan (rekomendasi awal).
2. Skema baru penuh, semua service lama diubah.
3. Skema baru + view kompatibilitas untuk semua modul.
4. **Tabel baru hanya untuk modul yang diredesign; modul lain tetap di tabel
   lama. Dipilih**, dengan awalan `tb_lms_v3_`.

## Keputusan

| No | Pertanyaan | Jawaban |
|---|---|---|
| 1 | Pakai tabel lama atau baru | Tabel baru untuk modul redesign, awalan `tb_lms_v3_`; BAST, wallet, learning credit, dll. tetap tabel lama |
| 5 | Tempat menyimpan minat | Tabel baru (`tb_lms_v3_employee_interest`); data aspirasi dipakai sebagai isian awal bila ada |
| 6 | `ACCEPTED`/`REJECTED` di `tb_lms_course` | Persetujuan Vendor atas kursus yang diajukan Admin ke Vendor → `tb_lms_v3_course_request` |
| 7 | Penilai essay/unggah | Belum ada; penilaian manual di luar sistem; sistem hanya mengecek form terisi |
| 8 | Kirim sertifikat ke SAP | Belum ada mekanisme, masih diajukan ke pihak terkait; `sap_sync_status = WAITING_INTEGRATION` |
| 9 | Simpan aturan target (mutasi pegawai) | Ya → `tb_lms_v3_class_target_rule` + job harian |

## Konsekuensi yang dicatat di dokumen 05

- 33 tabel `tb_lms_v3_*`; ID lama dipertahankan saat migrasi supaya rujukan
  `lms_class_id` di BAST, wallet, learning credit, presensi tetap valid.
- Tabel lama yang diganti → `tb_lms_legacy_*`; view bernama lama untuk modul
  yang hanya membaca.
- Kode yang **menulis** ke tabel inti dari modul tetap harus dipindah ke v3:
  integrasi eksternal/Qubisa (banyak), cron status kelas, penghapusan
  pendaftaran di wallet dan dashboard (hasil pemeriksaan `lms-service`).
- Keputusan trainer (`tb_lms_trainer`) ditafsirkan menjadi
  `tb_lms_v3_trainer` dengan ID dari `tb_lms_trainer`. ⚠️ Perlu dikonfirmasi.

## Alasan

Pemilik proyek memilih skema bersih untuk bagian yang diredesign tanpa
menyentuh modul yang berjalan (BAST, wallet, learning credit). Mempertahankan
ID dan memakai view menjaga modul lama tetap jalan selama transisi.
