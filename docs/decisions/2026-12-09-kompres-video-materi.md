---
type: decision
date: 2026-12-09
status: diterima
---

# Kompres video materi chapter di browser sebelum diunggah

Lanjutan [[2026-12-09-kompres-video-singkat]]: proses yang sama dipakai untuk
video materi chapter. Menggantikan batas lama video materi (500 MB, tanpa kompres).

## Konteks

User meminta unggah video materi memakai proses yang sama dengan video
singkat: berkas asli maksimal 2 GB, hasil kompres maksimal 200 MB, lebih baik
lagi di bawah 100 MB. Video materi tidak punya batas durasi dan ada kelas
berdurasi 2–5 jam.

Masalahnya: video 1080p 2 jam di 200 MB hanya mendapat ±150 kbps, sekitar
sepersepuluh dari yang dibutuhkan supaya gambar tidak pecah.

## Pilihan yang dipertimbangkan

1. Turunkan resolusi otomatis untuk video panjang (1080p → 720p → 480p).
2. Resolusi tetap, video yang tidak muat ditolak dan diminta dibagi per chapter.
3. Resolusi tetap, semua dipaksa ke 200 MB (video panjang jadi buram).
4. Resolusi tetap, ukuran boleh lebih dari 200 MB untuk video panjang.

## Keputusan (jawaban user)

- Resolusi **tidak diubah**, durasi **tidak diubah** (tidak dipotong, tidak ditolak
  karena panjang).
- Batas 200 MB **boleh dilewati** untuk video panjang (pilihan 4). Alasan: user
  punya kelas 2–5 jam dan tidak mau gambar pecah atau resolusi turun.
- Berkas asli maksimal **2 GB**.

## Aturan kompres (`src/components/compressVideo.js`, profil `lesson`)

Modul kompres dipindah dari `src/modules/shortvideo/` ke `src/components/` dan
punya dua profil (`PROFILES.short`, `PROFILES.lesson`). Batas video materi ada
di `LESSON_VIDEO_LIMITS` (`src/data/videoStore.js`).

- Bitrate video = `min(kualitas, max(anggaran 100 MB, lantai))`:
  - **kualitas** per resolusi (sama dengan video singkat): 4K 35 Mbps, 1440p 16,
    1080p 8, 720p 5, lainnya 2,5;
  - **anggaran** supaya hasil ≤ 100 MB untuk durasinya (cadangan 6%);
  - **lantai** (bitrate terendah yang masih tajam untuk materi belajar): 4K 6 Mbps,
    1440p 3, 1080p 1,2, 720p 0,7, lainnya 0,4; ×1,5 untuk >40 fps.
- Akibatnya untuk 1080p: sampai ±10 menit hasil ≤ 100 MB; ±10–20 menit hasil
  100–200 MB; lebih panjang dari itu ±10 MB per menit (2 jam ≈ 1,1 GB).
  Untuk 720p: ±6 MB per menit setelah ±17 menit.
- **Tidak dikompres** bila codec bisa diputar semua browser dan bitrate-nya
  ≤ target + 15%. Contoh: video 5 jam 2 GB (±0,9 Mbps) dikirim apa adanya.
- Hasil yang direncanakan ≤ 200 MB tetapi keluar > 200 MB diulang sekali dengan
  bitrate disesuaikan. Hasil lebih besar dari aslinya → pakai berkas asli.
- Suara AAC sampai 160 kbps disalin apa adanya; selain itu diubah ke AAC 96 kbps
  (video singkat: 128 kbps). Koreksi atas catatan video singkat: sebelumnya
  suara selalu di-encode ulang, bukan disalin.
- HEVC tetap selalu diubah ke H.264.

## Supaya video berjam-jam tidak gagal

- Hasil kompres ditulis langsung ke penyimpanan browser (OPFS) lewat
  `StreamTarget`, bukan ditampung di memori; metadata MP4 dipesan di awal berkas
  (`fastStart: 'reserve'`) supaya video langsung bisa diputar dan digeser.
  Browser tanpa OPFS memakai memori seperti video singkat.
- Berkas sementara dihapus setelah video tersimpan atau kompres dibatalkan.
  Sisa dari tab yang ditutup di tengah proses dihapus saat kompres berikutnya.
- Alur dan tampilannya sama dengan video singkat (`src/components/VideoCompress.jsx`:
  `useVideoCompress`, `CompressStatus`): Memeriksa → Mengompres (persen,
  perkiraan sisa waktu, Batal) → Mengunggah; peringatan saat menutup tab.
- Hasil kompres dikirim ke isian chapter terbaru, jadi nama chapter atau isian
  lain yang diubah selama menunggu tidak tertimpa.

## Kompres tetap berjalan saat pindah chapter (disetujui user 2026-12-09)

Awalnya kompres berhenti saat pengguna pindah chapter, karena form chapter
ditutup. Untuk video berjam-jam itu berarti menunggu di satu chapter.

- Proses kompres dipegang editor materi, bukan form chapter:
  `useVideoJobs` (`src/components/VideoCompress.jsx`) menyimpan proses per kunci;
  `useLessonVideoJobs` + `VideoJobsContext` (`src/modules/content/VideoUpload.jsx`)
  dipasang di `ContentEditor.jsx` dan `MaterialWorkspace.jsx` dengan id chapter
  sebagai kunci.
- Beberapa chapter bisa diproses sekaligus. Daftar chapter (`Outline`) menampilkan
  persen tiap proses.
- Selesai atau gagal saat pengguna di chapter lain → pemberitahuan (di
  `ContentEditor`). Pesan gagal tetap tampil di chapter itu saat dibuka.
- Menghapus chapter membatalkan prosesnya; "Salin dari kelas lain" membatalkan semua.
- Tombol kembali di `ContentEditor` meminta konfirmasi bila masih ada proses.

## Batasan yang diketahui

- Kompres hanya hidup selama halaman materi terbuka. Keluar lewat menu samping,
  pindah langkah di "Buat kursus"/pengajuan, atau pindah kelas di langkah Materi
  **membatalkan** proses tanpa konfirmasi (hanya tombol kembali di editor materi
  dan menutup tab yang memberi peringatan).
- Kecepatan bergantung perangkat. Di MacBook uji ±8–13× durasi video; laptop
  kantor tanpa encoder hardware bisa jauh lebih lambat.
- Untuk produk: unggahan hasil (bisa > 1 GB) harus dipecah per bagian dan bisa
  dilanjutkan (multipart/resumable).

## Hasil uji

Lihat entri 2026-12-09 "Kompres video materi" di [[progress]].
