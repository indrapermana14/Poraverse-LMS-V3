---
type: decision
date: 2026-12-09
status: diterima
---

# Kompres video singkat di browser sebelum diunggah

Menggantikan batas unggah di [[2026-12-09-video-singkat]] (90 detik, 50 MB berkas asli).

> Pembaruan 2026-12-09: modul kompres dipindah ke `src/components/compressVideo.js`
> dan dipakai juga untuk video materi; lihat [[2026-12-09-kompres-video-materi]].
> Koreksi: suara selama ini selalu di-encode ulang ke AAC 128 kbps, bukan
> disalin. Sejak pembaruan ini suara AAC sampai 160 kbps benar-benar disalin.

## Konteks

User meminta video dikompres di FE sebelum diunggah, dengan syarat: resolusi
tidak turun, kualitas tidak turun, dan prosesnya tidak membuat time out.
Video 1 menit dari HP biasanya 150–600 MB (1080p/4K), jauh di atas batas lama.

## Pilihan yang dipertimbangkan

1. **Arti batas ukuran:** batas berkas asli, atau batas hasil kompres.
2. **Video 4K:** resolusi tetap dengan bitrate disesuaikan, atau diturunkan ke 1080p.
3. **Cara kompres:**
   - WebCodecs + library pembungkus MP4 (`mediabunny`): encode memakai hardware,
     biasanya lebih cepat dari durasi video, hasil MP4 H.264.
   - ffmpeg.wasm: berkas WASM besar dan lambat; mode cepatnya butuh header
     COOP/COEP (mengubah konfigurasi Vercel).
   - MediaRecorder tanpa library: harus memutar ulang video secara real time,
     hasil WebM, kualitas kurang terkendali.

## Keputusan (jawaban user)

- Berkas asli maksimal **1 GB**, hasil yang diunggah maksimal **50 MB**, durasi
  maksimal **1 menit**.
- Resolusi dan frame rate asli dipertahankan, **termasuk 4K**; yang diatur hanya
  bitrate.
- Library **mediabunny** (MIT) disetujui sebagai dependensi baru.

## Aturan kompres (`src/modules/shortvideo/compressVideo.js`)

- Bitrate video = yang lebih kecil dari:
  - target kualitas per resolusi (setara rekomendasi unggah YouTube, 30 fps):
    4K 35 Mbps, 1440p 16, 1080p 8, 720p 5, lainnya 2,5; ×1,5 untuk >40 fps;
  - anggaran supaya hasil ≤ 50 MB untuk durasinya (cadangan 6%, suara AAC 128 kbps).
- **Tidak dikompres** bila berkas ≤ 50 MB, codec bisa diputar semua browser
  (H.264/VP8/VP9/AV1), dan bitrate-nya ≤ target + 15%. Berkas dikirim apa
  adanya, jadi kualitasnya tidak berubah.
- HEVC (umum di iPhone) selalu diubah ke H.264 supaya bisa diputar di semua browser.
- Hasil masih > 50 MB → diulang sekali dengan bitrate disesuaikan.
  Hasil lebih besar dari aslinya → pakai berkas asli bila muat.
- Suara AAC disalin apa adanya; selain itu diubah ke AAC. Bila suara tidak bisa
  diolah, kompres dibatalkan dengan pesan, bukan diam-diam tanpa suara.
- Browser tanpa encoder: berkas ≤ 50 MB yang bisa diputar tetap boleh diunggah
  tanpa kompres; selain itu diminta memakai Chrome/Edge terbaru atau Safari 17+.

## Supaya tidak time out

- Kompres berjalan di perangkat pengguna; tidak ada request server yang
  menunggu selama proses.
- Tampil dua tahap ("Mengompres… %", "Mengunggah… %") dengan perkiraan sisa
  waktu, tombol Batal, peringatan saat menutup tab, dan pembatalan otomatis
  bila form ditutup.
- Modul kompres dimuat saat dibutuhkan (±166 kB gzip), tidak menambah muatan
  awal aplikasi.
- Untuk produk: unggahan dipecah per bagian (multipart/resumable ke
  penyimpanan objek) supaya koneksi putus tidak mengulang dari awal. Prototype
  hanya menirukan kemajuan unggah.

## Hasil uji (Chrome 156, video sintetis)

| Berkas | Hasil | Waktu |
|---|---|---|
| 1080×1920, 45 dtk, H.264 25 Mbps, 136 MB | 43,6 MB, H.264 ±8 Mbps, resolusi dan 30 fps tetap, suara ada | ±16 dtk |
| 3840×2160, 60 dtk, HEVC .mov 50 Mbps, 361 MB | 46,8 MB, H.264 ±6,5 Mbps, 4K tetap, bisa diputar dan digeser | ±30 dtk |
| 1280×720, 20 dtk, 3 Mbps, 7,5 MB | dikirim tanpa kompres | <1 dtk |
| 70 dtk | ditolak: maksimal 1 menit | – |
| 1,1 GB | ditolak: berkas asli maksimal 1 GB | – |

## Catatan

- 4K 1 menit dalam 50 MB berarti ±6,5 Mbps; resolusi tetap tetapi detail halus
  sedikit berkurang dibanding aslinya (sesuai pilihan user).
- Belum diuji di Safari/iOS dan Firefox, juga belum dengan rekaman HP asli
  (HDR/Dolby Vision bisa tampak sedikit pucat setelah diubah ke H.264 SDR).
