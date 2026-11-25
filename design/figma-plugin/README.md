# Plugin Figma: bangun prototype Portaverse LMS

Plugin lokal untuk file Figma **"Portaverse LMS – Redesign UI"**
(https://www.figma.com/design/A83FVQAtSyejDY2OqkoGQZ). Dibuat karena kuota
Figma MCP paket Starter habis; plugin lokal tidak terkena batas itu.

## Yang dibuat

Di halaman **Layar**, memakai komponen dari halaman **Komponen**:

| Layar | Isi | Klik yang tersambung |
|---|---|---|
| 00 · Pilih peran | Kartu Admin Corpu, Vendor, Subcon, Peserta + daftar alur yang bisa dicoba | Kartu → 01 / 05 / 06 / 07 |
| 07 · Peserta — Beranda | Sapaan + cari + minat, ringkasan (LH, jabatan, sertifikat), Lanjutkan belajar, Wajib untuk Anda, Untuk jabatan Anda | Kartu kursus → 08 (yang 90% → 09), ringkasan dan "Lihat semua" → 10 |
| 08 · Peserta — Detail kursus | Info kursus, "Yang Anda dapat", panel pilih jadwal, ditanggung perusahaan | "Daftar sekarang" → 09, "Kembali ke Beranda" → 07 |
| 09 · Peserta — Ruang belajar | Daftar materi (pre-test, 6 chapter, post-test), hasil post-test | "Beri penilaian kelas" → jendela 09b, "Keluar" → 07 |
| 09b · Penilaian kelas (jendela) | Rating bintang, ulasan | "Nanti saja" menutup jendela, "Kirim dan lihat sertifikat" → 10 |
| 10 · Peserta — Perkembangan Saya | Pemberitahuan sertifikat terbit, tab, ringkasan, jam belajar per bulan, sertifikat, kursus untuk jabatan | Kartu kursus → 08 |

Layar 01–06 (Admin Corpu, Vendor, Subcon) tidak diubah; plugin hanya menambah
**hotspot** transparan di atas menu dan tombolnya:

- 01 Beranda Corpu: Antrean Review / Lihat semua → 02, Manajemen Wallet → 03
- 02 Review: Beranda → 01, Manajemen Wallet → 03, Setujui dan terbitkan → 01
- 03 Wallet: Beranda → 01, Antrean Review → 02
- 04 Ajukan kursus: Pengajuan Kursus / Simpan dan keluar → 05
- 05 Status pengajuan: Perbaiki pengajuan → 04
- Semua layar: "Ganti peran" → 00. Menu peserta: Beranda → 07, Perkembangan Saya → 10

Flow untuk mode Present: **Mulai di sini**, Admin Corpu, Vendor, Subcon, Peserta.

## Cara menjalankan (sekali, ±1 menit)

1. Buka **Figma Desktop** (plugin lokal tidak bisa diimpor dari browser).
2. Buka file "Portaverse LMS – Redesign UI".
3. Menu **Plugins → Development → Import plugin from manifest…**, pilih
   `design/figma-plugin/manifest.json` di repo ini.
4. Menu **Plugins → Development → Portaverse LMS – Bangun prototype**.
5. Tunggu pesan "Selesai: … layar dibuat, … sambungan klik, … flow." di bawah layar.
   Kalau ada "Tidak ditemukan: …", teks tersebut tidak ada di layar 01–06 dan
   sambungannya dilewati; layar lain tetap jadi.
6. Buka halaman **Layar**, pilih flow **Mulai di sini** di panel kanan
   (tab Prototype), lalu klik **Present** (▶).

Di mode Present: tekan **R** untuk mulai ulang, **←** untuk kembali.

## Catatan

- Aman dijalankan ulang. Frame bernama `00 ·`, `07 ·`, `08 ·`, `09 ·`, `09b ·`,
  `10 ·` dan layer `Hotspot → …` dihapus lalu dibuat ulang, jadi **jangan
  mengedit layar tersebut secara manual** kalau plugin akan dijalankan lagi.
- Menu peserta mengikuti aplikasi saat ini (`src/layouts/navConfig.js`):
  Beranda dan Perkembangan Saya. Tiga tautan sisa di komponen Top Nav disembunyikan
  di instance, komponennya tidak diubah.
- Data di layar (nama, nilai, tanggal, kursus) adalah data contoh, sama seperti
  prototype di `npm run dev`.
- Plugin tidak mengakses internet (`networkAccess: none`).
