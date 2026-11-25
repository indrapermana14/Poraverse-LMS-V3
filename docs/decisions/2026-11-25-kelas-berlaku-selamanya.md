# Kelas berlaku selamanya

Tanggal: 2026-11-25. Permintaan user: ada kursus/kelas tanpa tanggal selesai.

## Keputusan

- Isian `noEndDate` di **kelas** (batch), bukan kursus, karena jadwal ada di kelas. Pilihan lain (tanggal jauh seperti 2099) ditolak: menyesatkan di laporan.
- Dicentang: tanggal dan waktu selesai dikosongkan, terkunci, dan tidak wajib. Berlaku untuk semua metode.
- Fase tidak pernah "Selesai"; masuk semua periode Dashboard dan Laporan sejak tanggal mulai; tampil "{mulai} – selamanya".

- **Tidak bisa BAST** (jawaban user 2026-11-25; alternatif: tanggal BAST manual). Alasan: BAST dihitung dari tanggal selesai. Isian terkunci Tidak, dan aturan "kelas terakhir wajib BAST" melewati kelas ini.

## Belum diputuskan

- Jam mengajar trainer dihitung setelah kelas selesai, jadi kelas selamanya belum menambahnya.
