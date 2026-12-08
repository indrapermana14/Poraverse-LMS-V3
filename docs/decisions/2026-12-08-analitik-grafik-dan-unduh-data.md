---
type: decision
date: 2026-12-08
status: diterima
---

# Analitik dengan grafik beragam dan unduh data

## Konteks

Catatan user 2026-12-08: halaman dashboard dan analitik hampir semuanya batang,
peserta dan atasan belum punya ringkasan perkembangan, dan data di balik grafik
tidak bisa diunduh. User juga meminta tab Jabatan dan Kompetensi di Pengembangan
Saya diganti kategori kursus, serta layar minat tidak muncul sendiri.

## Pilihan yang dipertimbangkan

1. **Grafik:** menambah library grafik, atau menggambar sendiri dengan SVG.
2. **Unduh data:** satu tombol per grafik, atau satu tombol per halaman dengan
   pilihan data.
3. **Akumulasi wallet yang turun karena pengembalian dana:** mengubah hitungan
   supaya garis tidak pernah turun, atau menampilkan pengembalian sebagai garis
   sendiri.

## Keputusan

- **Grafik digambar sendiri** (`src/components/charts.jsx`: `PieChart`,
  `LineChart`, `RadarChart`), SVG polos + Mantine, tanpa dependensi baru.
- **Satu tombol "Unduh data" per halaman** (`src/components/DataDownload.jsx`):
  centang data, pilih Excel (.xls) atau CSV, satu file berisi semua data
  terpilih (`exportSheets` di `src/data/exportTable.js`). Isi mengikuti periode
  dan saringan aktif. Daftar rincian sertifikat dan wallet punya "Unduh daftar
  ini". Daftar data per halaman: `dashboardDownloads.js`, `certDownloads.js`,
  `learnerDownloads.js`, serta di `WalletAnalytics.jsx`, `TicketDashboard.jsx`,
  `TeamDashboard.jsx`.
- **Pengembalian dana ditampilkan, hitungan tidak diubah:** grafik bulanan
  wallet punya garis Akumulasi (setelah pengembalian), Terpakai, Pengembalian
  dana, Ditahan, dan keterangan bulan + jumlah pengembalian. Kursus bernilai
  Rp 0 (semua pembayaran dikembalikan) tidak masuk daftar kursus terbesar.
- **Pengembangan Saya:** tab Jabatan dan Kompetensi disembunyikan, diganti
  Mandatori, Fundamental, Rekomendasi (`CoursesForYou.jsx`). Tab Sertifikat
  menjadi riwayat kursus semua tahun dengan sertifikat di baris kursusnya
  (`CourseHistory.jsx`).
  - Mandatori = rumpun dan fungsi jabatan, PICA, penugasan / Target Wajib Kelas.
  - Fundamental = ditetapkan Admin Corpu.
  - Rekomendasi = aspirasi karier (IPD), lalu rumpun sama fungsi berbeda;
    bisa disaring ke rumpun lain.
- **Tim Saya:** tab Dashboard (`src/modules/eval3/TeamDashboard.jsx`) menjadi tab
  pertama; daftar penilaian pindah ke `/tim?tab=evaluasi`.
- **Layar minat** hanya dibuka dari "Pilih minat" / "Ubah minat" atau menu akun
  "Minat saya" (`InterestPicker.jsx`, `LearnerHome.jsx`).
- **Jam belajar di Beranda** hanya tahun berjalan (`api.js`, sama dengan
  `lhByMonth` di `growth.js`); label jam belajar di bilah atas peserta dihapus.

## Alasan

- Aturan proyek: tidak menambah dependensi tanpa bertanya; kebutuhan grafik
  (donat, pai, garis, radar, corong, meteran) cukup dengan SVG.
- Satu tombol per halaman lebih mudah ditemukan dan menghasilkan satu file;
  pilihan data memenuhi "sesuai data yang ingin diunduh".
- Akumulasi wallet harus sama dengan saldo yang benar-benar terpakai; yang
  kurang adalah penjelasan, bukan angkanya. Ini tafsiran atas catatan user
  "update garis akumulasi turun"; belum dikonfirmasi user.
- Dashboard sebagai tab pertama: atasan melihat ringkasan dan hal yang perlu
  ditindaklanjuti sebelum membuka daftar.

## Catatan

- Dashboard Role (Manajemen User) tidak diubah karena sudah punya "Download
  Report".
- Tab Jabatan dan Kompetensi masih ada di kode (`hidden: true` di `MyGrowth.jsx`);
  tautan lama diarahkan ke tab kategori kursus.
- Data contoh baru di `src/data/seed.js`: riwayat kursus peserta sepanjang tahun
  (kursus lampau yang diarsipkan) dan 15 sertifikat SAP berakhir Januari–November
  2027. Data karangan prototype.
- File unduhan `.xls` berbasis HTML; belum dibuka di Excel untuk memastikan
  tampilannya.
