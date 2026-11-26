---
type: decision
project: rebuild-lms-v2
---

# Manajemen Trainer mengikuti prototype acuan

- **Permintaan user:** semua aksi Manajemen Trainer di prototype acuan (enhancement-lms.vercel.app) ada juga di prototype ini, termasuk membuka detail kelas dari riwayat mengajar.
- **Acuan:** daftar kartu (cari, filter kompetensi dan kategori, halaman 8/16), Tambah Trainer Internal (pilih pegawai, lalu form) dan Eksternal, Edit Profile, riwayat mengajar (cari, filter, urut, Buka Detail), Detail Kursus (Chapter & Silabus, List Peserta & Progress + Export Excel + Detail Peserta, Evaluasi & Ulasan), halaman chapter. Di acuan menu ini sama untuk semua role dan tanpa verifikasi.
- **Keputusan (user, 2026-11-26):**
  - Trainer milik Subcon. Superadmin dan Corpu Pusat: semua aksi, semua trainer. Corpu Entitas: hanya melihat trainer Subcon dalam cakupan entitasnya. Vendor dan Subcon: semua aksi untuk trainer milik Subcon-nya. Peserta dan Atasan: tanpa menu.
  - Trainer tanpa Subcon (pegawai yang ditambah Admin, trainer Vendor "Kerjakan sendiri") tetap milik Vendor atau Admin yang menambahkannya (usulan Claude, disetujui bersama usulan layout).
  - Verifikasi Corpu untuk trainer eksternal dihapus; trainer baru langsung aktif. Membatalkan bagian verifikasi di [[2026-11-13-alur-subcon-dan-trainer]].
  - Halaman chapter hanya memakai data yang ada (deskripsi, pokok bahasan, berkas, tautan Salin/Buka, Bagikan = salin tautan). Podcast, level keahlian "Expert/Master", jam setara hari, dan info admin wallet tidak dibuat karena tidak ada datanya.
- **Alasan:** menyamakan alur dengan acuan yang dipakai user; kepemilikan per Subcon sesuai cara Vendor bekerja lewat Subcon.
- **Implementasi:**
  - Data: `trainer.subconId`, `trainerManaged`, `canManageTrainer` (`src/data/api.js`), `getTrainers({ manage })` untuk daftar; pilihan trainer di form kelas tetap memakai cakupan lama. `getTrainerClass` (`src/data/trainerApi.js`). Data lama: `upgradeTrainersV2` (`seed.js`) mengubah PENDING menjadi aktif dan memberi Subcon contoh.
  - Layar: `Trainers.jsx` (satu daftar untuk semua role), `EmployeePickerModal.jsx`, `TrainerForm.jsx` (tambah dan ubah), `TrainerProfile.jsx` (riwayat), `TrainerClassPage.jsx`, `TrainerChapterPage.jsx`. Bagian verifikasi trainer di Persetujuan dihapus. `TrainerDirectory`, `AddTrainerModal`, `EditTrainerModal` dihapus.
  - Izin Master Role `trainer`: lihat untuk Superadmin, Corpu, Vendor, Subcon; tambah/ubah tanpa Corpu Entitas.
- **Batasan prototype:** foto trainer disimpan di browser (IndexedDB). Progres per chapter dan atasan dari data nyata hanya ada untuk pendaftaran nyata; untuk peserta contoh diisi data contoh (lihat di bawah).
- **Data contoh (user, 2026-11-26):** user meminta data contoh supaya layar tidak kosong. Trainer t7–t10, kontak/jabatan trainer lama, atasan dan ulasan peserta contoh adalah data karangan prototype (`seedTrainerSamples`, `trainerApi.js`), bukan dari sumber nyata.
