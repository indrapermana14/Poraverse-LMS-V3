---
type: keputusan
project: rebuild-lms-v2
tanggal: 2026-11-12
topik: flow dan layout putaran pertama (jalur pengelola + jalur peserta)
---

# Keputusan: flow dan layout putaran pertama

Melanjutkan [[2026-11-12-lingkup-awal-dan-dasar-prototype]]. Dasar analisis:
[[2026-11-12-peran-crpu]], BPD 2, BPD 3, AD 4, AD 5, dan kode lama
`lms-v2-frontend` + `lms-service` (hanya dibaca).

## Flow jalur pengelola

| Flow | Lama | Baru | Alasan |
|---|---|---|---|
| Vendor ajukan kursus | 6 langkah; data kelas terpecah di langkah 3, 4, 5 | 3 langkah: Tentang kursus → Kelas dan jadwal → Periksa dan kirim | Satu kelas diisi di satu panel; isian wajib dipisah dari opsional |
| Vendor ajukan kelas baru di kursus terbit | Wizard 6 langkah yang sama | 1 layar: ringkasan kursus (diwarisi) + panel kelas | Data kursus sudah ada (Masalah 2) |
| Status pengajuan | Tidak terlihat menunggu siapa | Tahap, menunggu siapa, langkah berikutnya, riwayat | Masalah 4 |
| CRPU review + publikasi | Review, lalu publikasi 3 langkah | Satu layar "Setujui dan terbitkan"; aksi: terbitkan, minta revisi (catatan per bagian), tolak | Data yang diperiksa sama |
| Vendor revisi | Form revisi terpisah | Catatan CRPU tampil di bagian yang dimaksud, lalu kirim ulang | Tidak perlu mencari apa yang harus diubah |

Status pengajuan di prototype: `DRAFT` → `IN_REVIEW` → (`REVISION`) → `PUBLISHED`,
atau `REJECTED`. Kode lama memakai `DRAFT`, `REVISION`, `READY_PUBLISH`,
`PUBLISHED`, `REJECTED`; AD 5 menyebut `UNDER_REVIEW`. Perlu dikonfirmasi
sebelum diterapkan ke produk.

Isian kelas mendapat dua tambahan karena jalur peserta: jenis sertifikat
(Kehadiran, Kelulusan) dan batas nilai lulus.

## Flow jalur peserta

1. Beranda: lanjutkan belajar, rekomendasi, ringkasan LH dan sertifikat.
2. Jelajah → detail kursus satu halaman; jadwal kelas dipilih di halaman itu.
3. Daftar dan bayar dalam satu panel. Gratis langsung terdaftar; berbayar
   memakai wallet; saldo kurang → "Minta top up"; kelas dengan persetujuan →
   status "Menunggu persetujuan CRPU".
4. Ruang belajar satu halaman: Pre-test → Chapter → Post-test → Penilaian →
   Sertifikat. Progres dan LH terkumpul selalu terlihat.
5. Penilaian: rating dan Evaluasi Level 1 dalam satu form.
6. Layar selesai: total LH kelas, Sertifikat Kehadiran, Sertifikat Kelulusan
   beserta syarat yang belum terpenuhi.
7. "Pencapaian Saya" menggantikan "Inventory": sertifikat, riwayat LH,
   peringkat LH tahunan.

Lama: 5 halaman sebelum mulai belajar, rating dan Evaluasi L1 terpisah,
sertifikat di menu "Inventory".

## Aturan yang dipakai prototype

- LH bertambah tiap chapter selesai, sebesar LH chapter. Backend memakai
  `time_track`; prototype memakai LH chapter karena tidak ada pelacakan waktu.
- Kelas selesai = semua chapter selesai, tes yang ada sudah dikerjakan, dan
  penilaian diisi.
- Sertifikat Kehadiran terbit saat kelas selesai. Sertifikat Kelulusan terbit
  bila semua tes yang punya batas nilai lulus sudah lulus. Post-test bisa
  diulang sampai 3 kali.
- Kelas dengan Sertifikat Kelulusan wajib punya post-test dan batas nilai lulus.
- **Asumsi (belum dikonfirmasi):** pre-test hanya menentukan kelulusan bila
  diberi batas nilai.
- **Asumsi (belum dikonfirmasi):** kelas yang diterbitkan lewat prototype
  otomatis diberi chapter dan tes bertanda "materi contoh", karena pembuatan
  chapter oleh Subcon belum masuk putaran ini.

## Layout

**Sisi pengelola (Vendor, Admin CRPU) mengikuti kerangka Portaverse
Performance** (permintaan pemilik proyek, dengan tangkapan layar
`pms-portaverse.pelindo.co.id` sebagai acuan minimal). Alasan: konsisten dengan
aplikasi Portaverse lain yang sudah dikenal pengguna.

- Latar halaman abu muda; sidebar dan bilah atas berupa kartu putih bersudut
  membulat dengan garis tipis.
- Sidebar: logo "Portaverse"; tiap menu punya ikon, judul, dan subjudul; menu
  aktif berlatar biru penuh; grup menu bisa dibuka dengan sub-menu (aktif:
  latar biru muda bergaris biru); bagian bawah berisi tautan area lain dan
  baris profil dengan popover ("Profil Saya", "Keluar"); bisa diciutkan
  menjadi rel ikon.
- Bilah atas: tombol ciutkan sidebar, sapaan "Hey, {nama}" + kalimat selamat
  datang, kotak pencarian yang membuka palet perintah (⌘K), pemilih aplikasi
  "Portaverse Apps", ikon panduan dan bantuan.
- Konten: judul besar + subjudul miring, tab segmen selebar konten, kartu
  ringkasan dan kartu statistik berlabel huruf besar, tabel di dalam kartu.

**Sisi peserta** memakai menu atas dan katalog berbasis kartu (tanpa sidebar).

**Khusus prototype:** pemilih peran (Vendor, Admin CRPU, Peserta) di bilah atas
menggantikan login, dan tombol "Atur ulang data contoh".

## Struktur kode

- `src/data/`: `seed.js` (data contoh), `db.js` (localStorage), `rules.js`
  (aturan bisnis murni), `api.js` (fungsi async), `hooks.js` (React Query).
- `src/layouts/`: `AdminLayout.jsx`, `LearnerLayout.jsx`, `navConfig.js`.
- `src/components/`: komponen bersama.
- `src/modules/{vendor,crpu,learner}/pages/`: halaman per peran.
- Redux Toolkit hanya menyimpan peran aktif dan status sidebar
  (`src/app/sessionSlice.js`).

## Di luar putaran ini

Rantai pengadaan, RAB/TNA, harga Subcon, pembuatan chapter dan soal oleh
Subcon, BAST, klaim LH eksternal, poin karma, kuis harian, Evaluasi Level 3,
request kelas, Qubisa, unduhan PDF sertifikat.
