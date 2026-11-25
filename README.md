# Redesign Portaverse LMS-v2

Prototype enhancement Portaverse LMS-v2 untuk Pelindo Group. Dipakai untuk memvalidasi alur dan tampilan baru sebelum diterapkan ke produk utama.

Semua data adalah **data tiruan** yang disimpan di browser (localStorage). Prototype tidak tersambung ke backend, SAP, PEO, Pelindo Travel, atau Qubisa.

Tayang di https://poraverse-lms-v3.vercel.app

## Menjalankan

Butuh Node.js 18 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Prototype tidak membutuhkan file `.env`.

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Server pengembangan |
| `npm run build` | Build produksi ke `dist/` |
| `npm run preview` | Membuka hasil build |
| `node scripts/panduan-gambar.mjs [id-topik]` | Mengambil ulang gambar Panduan; butuh server pengembangan dan Google Chrome |

## Mencoba sebagai peran lain

Tidak ada login. Pilih peran di halaman awal, lalu ganti kapan saja lewat pemilih peran di bilah atas.

| Peran | Halaman awal | Kegunaan |
|---|---|---|
| Superadmin | `/admin` | User, hak akses, dashboard |
| Admin Corpu Pusat | `/crpu` | Mengelola semua entitas |
| Admin Corpu Entitas | `/crpu` | Mengelola entitasnya dan turunannya |
| Vendor | `/vendor` | Mengajukan kursus, materi, perjalanan dinas |
| Subcon | `/subcon` | Menyusun chapter dan soal tes |
| Peserta | `/belajar` | Mencari, membeli, dan mengikuti kursus |
| Atasan | `/belajar` | Seperti Peserta, ditambah Tim Saya (`/tim`) |

Untuk mengembalikan data contoh, pilih atur ulang data di menu pemilih peran. Penjelasan setiap layar ada di **Panduan** (`/panduan`) dan ikon **?**.

## Fitur utama

- Pengajuan, review, dan publikasi kursus; kelas baru menyalin isian kelas terakhir
- Materi, pre-test, dan post-test oleh Vendor atau Subcon
- Sisi peserta: beranda, pembelian, ruang belajar, perkembangan, sertifikat
- Wallet, Target Wajib Kelas, dan persetujuan peserta
- Sertifikat dan tanda tangan
- Evaluasi Level 3 oleh atasan
- Perjalanan dinas (SPPD): izin, surat, berita acara, transportasi, dan hotel
- Notifikasi, dashboard, dan laporan

Status lengkap dan hal yang belum diputuskan ada di [docs/context.md](docs/context.md).

## Teknologi

React 18, Vite, Mantine v5, React Query (data), Redux Toolkit (state klien global), Konva (kanvas sertifikat). Jangan menambah dependensi tanpa persetujuan.

## Struktur

```
src/
├── App.jsx        rute dan pembatas peran
├── app/           tema dan sesi
├── components/    komponen bersama
├── data/          "backend" tiruan: data contoh, aturan bisnis, API, hook
├── layouts/       kerangka halaman dan menu
└── modules/       layar per fitur
docs/
├── context.md     tujuan, lingkup, dan status
├── progress.md    log pekerjaan
├── decisions/     keputusan dan alasannya
├── teknis/        arsitektur, alur, model data
└── Docs-LMS-Old/  dokumentasi LMS lama
public/panduan/    gambar Panduan
scripts/           alat bantu pengambil gambar
```

## Aturan kerja

- Baca [CLAUDE.md](CLAUDE.md) dan [docs/context.md](docs/context.md) sebelum mengubah alur.
- Usulkan alur dan layout lebih dulu untuk perubahan besar.
- Catat keputusan di `docs/decisions/` dan pekerjaan di `docs/progress.md`.
- Teks antarmuka memakai Bahasa Indonesia yang mudah dipahami.
- Jangan menyimpan kredensial atau data pribadi di repo.
- Kerjakan di branch. Perubahan di `main` otomatis di-deploy ke Vercel.
