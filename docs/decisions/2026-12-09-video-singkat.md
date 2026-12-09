---
type: decision
date: 2026-12-09
status: diterima
---

# Video singkat di Beranda peserta

## Konteks

Catatan BPO 2026-12-09: baris "Belajar singkat" di Beranda peserta diganti
video singkat untuk ulasan, kabar peserta, dan hal lain seputar LMS. Dua
pertanyaan user: apakah memungkinkan, dan bagaimana menampilkannya tanpa
membebani server. User juga meminta pengelolaan oleh admin.

## Pilihan yang dipertimbangkan

1. **Siapa mengunggah:** hanya Admin Corpu, atau juga Vendor dan peserta.
2. **Moderasi:** video Vendor dan peserta disetujui Admin dulu, atau langsung
   tayang.
3. **Video lama:** berkas dihapus setelah masa tayang, atau hanya dinonaktifkan.
4. **Beban server:** video dialirkan lewat server aplikasi, atau lewat
   penyimpanan objek + CDN dengan batas ukuran di sisi unggah.

## Keputusan (jawaban BPO dan user)

- **Pengunggah:** Admin Corpu, Vendor, dan peserta. Peserta hanya membuat
  ulasan untuk **kelas yang sudah selesai**, satu ulasan per kelas.
- **Langsung tayang, tanpa persetujuan.** Admin meninjau setelah tayang dan
  menonaktifkan bila tidak sesuai. Admin diberi notifikasi tiap ada video baru
  dari Vendor atau peserta.
- **Sasaran mengikuti pengirim:**
  - Admin Corpu Pusat dan Vendor bebas memilih entitas dan rumpun jabatan.
  - Admin Corpu Entitas hanya entitasnya dan turunannya (anak, cucu, cicit).
  - Video peserta otomatis hanya untuk entitas dan rumpun jabatan yang sama.
- **Pengelola:** Admin Corpu Pusat semua video; Admin Corpu Entitas hanya video
  entitasnya dan turunannya; Vendor hanya videonya sendiri (tidak bisa
  menonaktifkan).
- **Jenis:** Ulasan peserta, Info kelas, Pengumuman, Lainnya.
- **Masa tayang:** video peserta 6 bulan sejak terbit. Video Admin dan Vendor:
  tanggal mulai wajib, tanggal berakhir opsional.
- **Tidak ada hapus fisik.** Video hanya dinonaktifkan Admin Corpu (wajib
  alasan, pengirim diberi tahu) atau berakhir saat masa tayang habis. Berkas
  tetap tersimpan.
- **Pernyataan izin wajib** dicentang sebelum terbit, dan sistem mencatat
  pengunggah (nama, peran, organisasi) untuk semua pengirim, termasuk Admin
  dan Vendor.

## Cara menampilkan supaya server tidak terbebani

- Batas di sisi unggah, diperiksa di browser sebelum berkas dikirim: maksimal
  90 detik, 50 MB, format MP4/WEBM/MOV.
  Diganti [[2026-12-09-kompres-video-singkat]]: maksimal 1 menit, berkas asli
  sampai 1 GB dikompres di browser menjadi maksimal 50 MB.
- Daftar hanya memuat gambar sampul kecil; video baru diminta saat dibuka, dan
  pemutar hanya memuat satu video pada satu waktu.
- Untuk produk: berkas diunggah langsung ke penyimpanan objek, diproses menjadi
  HLS beberapa resolusi, dan disajikan lewat CDN, sehingga server aplikasi
  hanya menyimpan metadata. LMS lama sudah memutar HLS (`hls.js`, opsi `isHLS`
  saat unggah), jadi jalurnya sudah ada. Status "Sedang diproses" di prototype
  menirukan tahap ini.
- Karena berkas tidak dihapus, pemakaian penyimpanan hanya bertambah. Halaman
  Kelola menampilkan jumlah dan ukuran berkas sebagai informasi.

## Yang dibangun

- Data dan aturan: `src/data/shortVideoData.js`, `src/data/shortVideoApi.js`;
  izin `shortvideo` di `src/data/accessApi.js`.
- Tampilan: `src/modules/shortvideo/` (`ShortVideoRow` di Beranda,
  `ShortVideoPage` di `/belajar/video`, `ShortVideoPlayer`, `ShortVideoForm`,
  `ShortVideoManagePage` di `/crpu/video-singkat` dan `/vendor/video-singkat`).
- Menu "Video Singkat" untuk Admin Corpu (di bawah Kursus dan Kelas) dan Vendor.

## Tafsiran prototype (perlu dikonfirmasi)

- Admin bisa mengaktifkan lagi video yang dinonaktifkan.
- Peserta tidak bisa mengubah video setelah terbit.
- Maksimal 3 video disematkan di depan baris Beranda.
- Video Vendor dikelola Admin entitas tempat Vendor terdaftar.
- Batas 90 detik dan 50 MB adalah usulan, belum angka dari BPO.
- Status "Gagal diproses" tidak dibuat di prototype.

## Belum diputuskan

- Penyimpanan dan CDN yang dipakai, serta siapa menanggung biayanya.
- Apakah perlu batas jumlah video per peserta atau per Vendor.
- Apakah peserta boleh menarik sendiri videonya.
