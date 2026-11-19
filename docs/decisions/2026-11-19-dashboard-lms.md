# Dashboard LMS menggantikan Learning Analytics

Tanggal: 2026-11-19. Permintaan user: "Learning Analytics" diganti menjadi
**Dashboard** yang merangkum seluruh LMS secara ringkas, dengan filter entitas,
organisasi, rumpun, fungsi, periode, dan filter lain yang dibutuhkan.

## Konteks

- Halaman lama: 8 angka, 4 grafik (tren 6 bulan, status kelas, kategori,
  metode), tabel kursus/kelas; filter hanya periode.
- Staging `tb_employee` punya `company_id` (entitas), `group_id` (organisasi,
  `tb_group_master`), `work_unit`, `position_id` (jabatan → rumpun/fungsi).
- Data contoh prototype: peserta hanya punya entitas.

## Pilihan yang dipertimbangkan

| Hal | Pilihan | Dipilih |
|---|---|---|
| Dasar filter organisasi/rumpun/fungsi | Data pegawai peserta · data kursus · keduanya | Keduanya |
| Susunan | Usulan 9 bagian (filter, perlu tindakan, 6 angka, partisipasi, sebaran, kualitas, penyelenggaraan, biaya, tabel) | Disetujui |

## Keputusan

1. Menu "Learning Analytics" → **Dashboard** untuk Vendor, Admin Corpu Pusat,
   Entitas, dan Superadmin (`/vendor`, `/crpu`, `/admin`).
2. Filter: periode (Bulan ini, Triwulan ini, Tahun ini [bawaan], 12 bulan
   terakhir, Tahun lalu, rentang sendiri), Entitas/company (Admin), filter
   pegawai (Organisasi, Rumpun jabatan, Fungsi jabatan mengikuti rumpun), dan
   **Filter kursus** (rumpun kursus, fungsi target, organisasi penyelenggara,
   penyelenggara Corpu/Vendor [Admin], metode). Filter aktif tampil sebagai chip.
3. Angka utama dibandingkan dengan periode sebelumnya yang sama panjang; bila
   periode pembanding tidak punya pendaftaran, tampil "Belum ada pembanding".
4. Jangkauan pegawai (Admin) = pegawai dalam filter yang ikut minimal satu kelas.
   Vendor melihat "Kursi terisi" sebagai gantinya, tanpa bagian biaya.
5. Materi kelas, pengajuan, permintaan, dan biaya wallet ikut diringkas supaya
   satu halaman mewakili seluruh LMS.

## Alasan

- Filter pegawai menjawab "bagaimana pembelajaran pegawai di organisasi/rumpun X";
  filter kursus menjawab "bagaimana kinerja kursus untuk rumpun X". Keduanya
  dibutuhkan untuk analisis.
- Perbandingan periode dan corong menunjukkan arah dan titik berhenti peserta,
  bukan hanya angka mentah.

## Catatan data

- Prototype: organisasi/rumpun/fungsi peserta adalah contoh dari daftar nyata
  (`ORGANIZERS` = `tb_group_master`, `RUMPUN_JABATAN`), deterministik per NIPP
  (`employeeDims` di `src/data/dashboardApi.js`). Produk: ambil dari
  `tb_employee` + jabatan.
- Direktori pegawai untuk jangkauan masih contoh kecil (10 pegawai).

## File

`src/data/dashboardApi.js` (`getDashboard`), `src/modules/analytics/DashboardPage.jsx`,
`src/modules/analytics/ClassDrawer.jsx`; `AnalyticsPage.jsx` dihapus.
