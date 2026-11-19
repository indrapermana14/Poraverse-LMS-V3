---
type: keputusan
tanggal: 2026-11-19
---

# Hanya data nyata; kategori = rumpun jabatan; minat dari aspirasi

## Konteks

User: data yang tidak ada di Portaverse jangan diasumsikan atau dibuat-buat.
Hasil baca BE (`lms-service`, `employee-service`, `pms-service`,
`smartplan-kpi`) dan staging: lihat [[analisis-data-staging-perkembangan]].
`tb_lms_course` tidak punya kolom kategori.

## Pilihan yang dipertimbangkan

1. Pertahankan fitur dengan data contoh (jalur karier, level keahlian, KPI ↔ kursus).
2. Hapus fitur tanpa sumber, beri catatan "menunggu sumber data". **Dipilih.**
3. Penggolongan kursus: job family, kompetensi, atau hapus minat. **Dipilih:
   rumpun jabatan (job family), ditambah fungsi dan organisasi** (arahan user).

## Keputusan

- Kategori kursus = Rumpun Jabatan (`tb_jobfam`), fungsi = `tb_job_function`,
  organisasi = penyelenggara (`tb_group_master` di `tb_lms_course.group_master_id`).
  Istilah mengikuti LMS lama: "Rumpun", "Fungsi", "Organisasi".
- Dihapus: kesiapan naik jabatan, jabatan berikutnya, level keahlian,
  kursus per KPI. Diganti catatan `PendingSource`.
- Minat: diisi awal dari aspirasi karyawan (`tb_employee_aspiration_jobfam`,
  rumpun jabatan di `tb_career_aspiration` ECA/SUCA/MACA), lalu dikonfirmasi
  peserta. Pilihan akhir disimpan LMS; di produk butuh tabel baru (mis.
  `tb_lms_employee_interest`) atau ditulis ke aspirasi. Diputuskan saat
  dokumentasi teknis.

## Alasan

- Prototype jadi acuan developer; fitur tanpa sumber data menyesatkan.
- Rumpun jabatan sudah dipakai kelas di produksi (457 kelas di staging) dan
  dipahami pengguna; kompetensi terlalu banyak untuk dipilih peserta.
- Aspirasi sudah diisi pegawai di Portaverse Talent; minat tidak perlu ditanya
  dari nol. Datanya masih sedikit di staging (aspirasi jabatan ±78 pegawai,
  aspirasi rumpun 0), jadi peserta tetap bisa memilih sendiri.
