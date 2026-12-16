---
type: rencana
tanggal: 2026-12-15
status: usulan, menunggu keputusan tech lead dan BPO
---

# Timeline sprint pengerjaan LMS v3

Rencana membangun LMS hasil redesign (prototype repo ini) di produk
Portaverse. Dasar lingkup: BA POC 10 Des 2026 (`docs/ba-poc/`) dan dokumen
teknis ([[README]], [[05-rekomendasi-struktur-tabel]]).

Rancangan migrasi data ada di catatan terpisah:
[[2026-12-15-rancangan-migrasi-data-lms-v3]].

## Dasar (jawaban pemilik proyek, 2026-12-15)

| Hal | Keputusan |
|---|---|
| Durasi sprint | 1 minggu |
| Tim | 5 fullstack, 1 QA, 1 SA, 1 BA |
| Target selesai | sekitar 1,5 bulan |
| Mulai | Senin, 21 Desember 2026; libur Natal dan tahun baru tetap bekerja |

Hasilnya: 6 sprint, 21 Des 2026 – 31 Jan 2027, go-live Senin 1 Feb 2027.

## Kesimpulan

Enam sprint hanya cukup untuk alur inti, bukan seluruh lingkup BA POC.
BA POC memuat 83 kelompok layar; kapasitas 5 fullstack × 6 minggu = 30
minggu-orang, dan minggu terakhir dipakai untuk stabilisasi dan cutover.
Lingkup dibagi menjadi Rilis 1 (6 sprint ini) dan Rilis 2 (setelah go-live).

## Garis potong Rilis 1 dan Rilis 2

- **Rilis 1:** semua yang menulis ke 33 tabel `tb_lms_v3_*`. Alasan: tabel
  ini pindah sekaligus saat cutover (view kompatibilitas tidak bisa
  ditulis), jadi layarnya tidak bisa dicicil.
- **Rilis 2:** modul yang tetap di tabel lama. Alasan: layar lamanya tetap
  jalan lewat view kompatibilitas, jadi aman ditunda.

## Urutan prioritas modul

| Urutan | Modul | Alasan didahulukan |
|---|---|---|
| 1 | Fondasi: skema v3, SSO dan role, cakupan entitas, data master | Semua modul lain bergantung padanya |
| 2 | Pengajuan kursus dan kelas (Vendor), review dan terbit (Admin Corpu), form kelas | Hulu rantai data; masalah utama di flow lama |
| 3 | Materi (Subcon, review Vendor), trainer, Master Vendor, kompetensi di form kelas | Kelas terbit belum bisa dipelajari tanpa materi |
| 4 | Pembayaran kelas dan halaman Persetujuan (CW, GW, EW, IW) | Syarat pendaftaran peserta |
| 5 | Peserta: beranda, jelajah, daftar, ruang belajar, tes, sertifikat terbit, LH | Hilir; butuh kursus, materi, dan pembayaran |
| 6 | Semua Kursus, Freeze/arsip, Tugas Saya, kelola peserta, penilaian essay, kurasi beranda, notifikasi inti | Pengelolaan setelah kursus terbit |
| 7 | Migrasi data dan cutover | Berjalan paralel sejak Sprint 1, selesai paling akhir |

## Timeline sprint

| Sprint | Tanggal | Sasaran | Bukti selesai |
|---|---|---|---|
| 1 | 21–27 Des 2026 | Fondasi: DDL final, 33 tabel v3 kosong di staging, SSO dan role, cakupan entitas, lapisan API pengganti `src/data/*`, draft pengajuan (simpan otomatis) | Login per peran jalan; draft pengajuan tersimpan di database |
| 2 | 28 Des 2026 – 3 Jan 2027 | Hulu: ajukan kursus 4 langkah, kelas baru 1 layar, status dan revisi, antrean review, "Setujui dan terbitkan", Admin buat kursus langsung | Kursus Vendor terbit dari pengajuan sampai katalog |
| 3 | 4–10 Jan 2027 | Materi dan pembayaran: Tugas Saya Subcon, penyusun chapter dan tes, konfirmasi Vendor, trainer, saldo ditahan saat kelas terbit, halaman Persetujuan, permintaan kursus, Semua Kursus | Kelas berstatus Materi siap dan pembayaran wallet disetujui |
| 4 | 11–17 Jan 2027 | Hilir: pendaftaran semua metode, ruang belajar, pre/post-test, Evaluasi Level 1, penilaian essay, sertifikat otomatis, LH, kelola peserta, notifikasi inti | Peserta daftar sampai menerima sertifikat di staging |
| 5 | 18–24 Jan 2027 | UAT per aktor dengan BPO, gladi migrasi penuh ke-1, uji regresi modul lama, Atur Rekomendasi, Pengembangan Saya | Skenario uji BA POC 2.1–2.7 lulus; rekonsiliasi LH cocok |
| 6 | 25–31 Jan 2027 | Stabilisasi: perbaikan temuan UAT, gladi migrasi ke-2, cutover 30–31 Jan | Go-live 1 Feb 2027; tanpa fitur baru di sprint ini |

**Titik putus 17 Jan 2027:** bila alur ujung ke ujung belum jalan di staging
pada akhir Sprint 4, pilihannya geser go-live atau potong lingkup.

## Pembagian kerja

| Jalur | Isi | Sprint |
|---|---|---|
| Dev 1 | Data: skema, skrip migrasi, view kompatibilitas, pemindahan penulis lama (Qubisa lama, cron status kelas), cutover | 1–6 |
| Dev 2 | Sisi Vendor dan pengelolaan kursus: pengajuan, Semua Kursus, Freeze, permintaan kursus, Tugas Saya, mitra | 1–5 |
| Dev 3 | Kerangka aplikasi, form kelas, trainer, materi, ruang belajar, penilaian tes | 1–5 |
| Dev 4 | Data master dan cakupan entitas, lalu sisi peserta: beranda, jelajah, pendaftaran, Pengembangan Saya | 1–5 |
| Dev 5 | Layanan bersama, review dan terbit, pembayaran kelas, Persetujuan, sertifikat terbit, notifikasi | 1–5 |
| SA | Kontrak API satu sprint lebih awal; memperbarui dokumen teknis untuk fitur setelah 19 Nov 2026 | 1–4 |
| BA | Kriteria terima dari skenario uji BA POC; mengejar keputusan BPO | 1–6 |
| QA | Uji per aktor tiap sprint; regresi modul lama mulai Sprint 4 | 1–6 |

Di Sprint 6 semua dev memperbaiki temuan UAT.

## Rincian per sprint

Rute yang disebut adalah rute prototype (`src/App.jsx`); nama endpoint dan
tabel mengikuti [[06-api-dan-pemetaan-layar]] dan
[[05-rekomendasi-struktur-tabel]].

### Sprint 1 (21–27 Des 2026): fondasi

| Jalur | Modul dan fitur |
|---|---|
| Dev 1 | DDL final 33 tabel `tb_lms_v3_*`, dibuat kosong di dev dan staging; kerangka skrip migrasi (bisa diulang, ID dipertahankan); hitung jumlah baris awal untuk rekonsiliasi |
| Dev 2 | Pengajuan: tabel `submission`, `submission_note`, `submission_log`; buat, simpan otomatis, daftar, detail, hapus draft; layar Pengajuan Saya (`/vendor/pengajuan`) dan langkah 1 "Tentang kursus" |
| Dev 3 | Kerangka aplikasi: tata letak dan menu per peran (`src/layouts/navConfig.js`), masuk lewat SSO, pembacaan role dan izin, penjaga rute, lapisan API pengganti `src/data/*` |
| Dev 4 | Cakupan entitas di query BE (Pusat semua entitas, Entitas + turunannya); data master baca: entitas, pegawai, rumpun, fungsi, organisasi, kompetensi, daftar Vendor dan Subcon |
| Dev 5 | Layanan bersama: unggah berkas dan gambar, kerangka notifikasi (event → penerima), pencatatan log, CI dan lingkungan staging, akun uji per peran |
| SA | Kontrak API Sprint 2 (keputusan review, payload kelas, daftar isian kurang); dokumen teknis untuk Master Vendor, Freeze, Entitas Wallet, status Materi belum siap |
| BA | Backlog Rilis 1; kriteria terima untuk BA POC 2.3.2.2–2.3.2.4 dan 2.5.2.1–2.5.2.2 |
| QA | Rencana uji; uji masuk dan menu per peran |

### Sprint 2 (28 Des 2026 – 3 Jan 2027): pengajuan sampai terbit

| Jalur | Modul dan fitur |
|---|---|
| Dev 1 | Skrip migrasi kursus, kelas beserta tabel anaknya, dan pengajuan (pemetaan status lama → baru); dijalankan di salinan staging |
| Dev 2 | Ajukan Kursus langkah 2–4 (Kelas dan jadwal, Materi: pilih Subcon atau Kerjakan sendiri, Periksa dan kirim); jumlah isian kurang per langkah; Ajukan kelas baru satu layar (`/vendor/ajukan/kelas`); Status pengajuan (tahap, menunggu siapa, langkah berikutnya, riwayat); revisi per bagian; tarik kembali dan batalkan dengan alasan |
| Dev 3 | Form kelas: jadwal, metode belajar (termasuk Hybrid), peserta minimum dan maksimum, Target Wajib Kelas, Tampil untuk siapa, kompetensi, Evaluasi Level, jenis sertifikat dan template, metode pembayaran dan harga, kelas berlaku selamanya. Trainer: daftar, tambah internal (direktori pegawai) dan eksternal, banyak trainer per kelas |
| Dev 4 | Peserta (baca): Beranda (`/belajar`), Jelajah dengan filter rumpun, fungsi, organisasi (`/belajar/jelajah`), Detail kursus (`/belajar/kursus/:id`) |
| Dev 5 | Admin Corpu: Antrean Review (`/crpu/review`); layar "Setujui dan terbitkan" (terbit dalam satu transaksi, minta revisi dengan catatan per bagian, tolak dengan alasan); kelas baru hanya direview bagian kelasnya; Buat Kursus terbit langsung (`/crpu/buat`); notifikasi pengajuan |
| SA | Kontrak API Sprint 3: `lms-content`, penahanan saldo, permintaan kursus |
| BA | Kriteria terima materi dan pembayaran (BA POC 1.2.5–1.2.6, 2.4.2.1–2.4.2.2, 2.6) |
| QA | Uji alur Vendor mengajukan → Admin menerbitkan, termasuk revisi dan tolak |

### Sprint 3 (4–10 Jan 2027): materi dan pembayaran kelas

| Jalur | Modul dan fitur |
|---|---|
| Dev 1 | Migrasi materi (chapter, tes, soal, status materi), trainer (gabung `tb_trainer` dan `tb_lms_trainer`); view kompatibilitas kursus, kelas, materi diuji terhadap modul lama |
| Dev 2 | Semua Kursus (`/crpu/kursus`, tabel memuat pengajuan dan kelas, tanpa grafik); Detail kursus: ubah kursus dan kelas terbit, tambah kelas, Freeze dan Arsipkan dengan alasan; Kursus Saya Vendor; Permintaan kursus Admin → Vendor (terima menjadi draft terisi, tolak dengan alasan) |
| Dev 3 | Materi: penyusun satu halaman (pre-test, chapter berurutan, post-test; soal pilihan ganda, essay, unggah file), simpan otomatis; Tugas Saya Subcon (`/subcon`) dengan 4 status; Vendor mengubah langsung lalu konfirmasi, riwayat ubahan; Kerjakan sendiri; salin materi dari kelas lain; unggah dan kompres video materi |
| Dev 4 | Detail kursus lengkap (pilih batch, harga, saldo); Kursus saya; dialog minat (isian awal dari aspirasi); Atur Rekomendasi (`/crpu/rekomendasi`) dan baris beranda Wajib, Fundamental, Rekomendasi, Umum |
| Dev 5 | Pembayaran kelas: saldo ditahan saat kelas terbit, persetujuan Corporate Wallet (Admin Corpu Pusat) dan Group Wallet (satu approver GH/DH), pengembalian saldo penuh otomatis; halaman Persetujuan (`/crpu/persetujuan`). Entitas Wallet hanya bila diputuskan ikut Rilis 1 |
| SA | Kontrak API Sprint 4: pendaftaran per metode, sertifikat terbit, notifikasi |
| BA | Kriteria terima pendaftaran dan belajar (BA POC 1.2.7–1.2.8, 2.1.2.4–2.1.2.5, 2.1.2.9) |
| QA | Uji Subcon menyusun → Vendor konfirmasi → Materi siap; uji penahanan dan persetujuan saldo |

### Sprint 4 (11–17 Jan 2027): daftar sampai sertifikat

| Jalur | Modul dan fitur |
|---|---|
| Dev 1 | Migrasi pendaftaran, progres chapter, hasil tes, rating, Evaluasi Level 1, sertifikat terbit, kurasi; rekonsiliasi LH per pegawai; pemindahan penulis lama ke v3 (integrasi Qubisa lama, cron status kelas, penghapusan pendaftaran) |
| Dev 2 | Tugas Saya Vendor dan Admin (`/vendor/tugas`, `/crpu/tugas`); kelola peserta kelas (tambah, keluarkan, pindah); Master Vendor (tipe, masa kontrak, Aktif/Freeze/Nonaktif, Freeze otomatis saat kontrak habis); kelola akun Subcon |
| Dev 3 | Ruang belajar (`/belajar/kelas/:enrollmentId`): pre-test, chapter dengan progres dan jam belajar, post-test, "Materi sedang disiapkan"; Evaluasi Level 1 dan rating; Penilaian Tes essay dan unggah file (`/vendor/penilaian`, `/crpu/penilaian`) |
| Dev 4 | Pendaftaran: gratis, Individual Wallet (potong saldo), Group Wallet (dua tahap persetujuan), Corporate Wallet (terdaftar otomatis dari Target Wajib Kelas); kursi minimum dan maksimum; batal otomatis H-1 kelas Individual Wallet; permintaan top up |
| Dev 5 | Sertifikat terbit otomatis (Kehadiran, Kelulusan) memakai template dan penandatangan yang ada; Sertifikat saya; halaman verifikasi; notifikasi inti (pendaftaran, persetujuan, materi siap, jadwal atau lokasi berubah, sertifikat terbit) dan pengingat tenggat |
| SA | Runbook cutover dan rollback bersama Dev 1 |
| BA | Jadwal dan skenario UAT per aktor; undangan BPO |
| QA | Uji ujung ke ujung per aktor di staging; mulai regresi modul lama |

### Sprint 5 (18–24 Jan 2027): UAT dan pelengkap

| Jalur | Modul dan fitur |
|---|---|
| Dev 1 | Gladi migrasi penuh ke-1 di staging (durasi dicatat); laporan rekonsiliasi: jumlah baris, LH, status pendaftaran, trainer per kelas |
| Dev 2 | Temuan UAT Vendor dan Admin; dashboard ringkas Vendor (`/vendor`) dan Admin (`/crpu`) berisi angka antrean |
| Dev 3 | Temuan UAT materi dan ruang belajar; uji video 2–5 jam; impor chapter dan soal dari Excel bila sempat |
| Dev 4 | Pengembangan Saya (`/belajar/perkembangan`: LH, Mandatori, Fundamental, Rekomendasi, General, Sertifikat); tampilan mobile peserta; temuan UAT peserta |
| Dev 5 | Temuan UAT pembayaran dan persetujuan; regresi modul lama lewat view (BAST, wallet, learning credit, presensi, forum, Evaluasi Level 3, unduhan); Manajemen Kompetensi (`/crpu/kompetensi`) bila sempat, kalau tidak masuk Rilis 2 |
| BA + QA | UAT bersama BPO untuk BA POC 2.1–2.7; pencatatan dan pengurutan temuan |

### Sprint 6 (25–31 Jan 2027): stabilisasi dan cutover

| Hari | Kegiatan |
|---|---|
| Sen–Rab, 25–27 Jan | Perbaikan temuan UAT prioritas tinggi, uji ulang, regresi penuh; kode dibekukan Rabu |
| Kam–Jum, 28–29 Jan | Gladi migrasi ke-2; persetujuan UAT; keputusan lanjut atau tunda |
| Sab–Min, 30–31 Jan | Cutover: salin ulang selisih, tabel lama menjadi `tb_lms_legacy_*`, buat view, aktifkan layar baru, uji singkat per peran |
| Sen, 1 Feb | Go-live dan pendampingan |

Tanpa fitur baru di sprint ini.

## Rilis 2 (mulai Februari 2027)

- **Tabel lama, layar lama tetap jalan:** Manajemen Wallet versi baru
  (anggaran tahunan, penerima IW per NIPP, saldo EW, log audit), Manajemen
  Sertifikat dan template, Evaluasi Level 3 dan Tim Saya, forum, absensi,
  User & Role.
- **Fitur baru:** Katalog Qubisa dan analitiknya, video singkat, kalender
  dan pengingat, tiket bantuan, tutorial, Portofolio Subcon, profil dan
  evaluasi mitra, Dashboard LMS dan laporan, Beranda Portaverse, halaman
  masuk baru.
- **Menunggu pihak lain:** Sinkronisasi SAP, SPPD (PEO dan Pelindo Travel),
  email tiket.
- **Belum ada prototype:** BAST dan pengadaan.

Urutan dan sprint Rilis 2 belum disusun.

## Risiko

| Risiko | Dampak | Tindakan |
|---|---|---|
| Kelas Entitas Wallet butuh wallet entitas dari Manajemen Wallet versi baru (Rilis 2) | Metode EW tidak bisa dipakai di Rilis 1 | Putuskan: EW ikut Rilis 1 (naik ke Sprint 3, modul lain turun) atau ditunda |
| BPO sulit dihubungi 24 Des – 1 Jan | Keputusan tertunda | Sprint 1–2 hanya berisi pekerjaan yang keputusannya sudah ada |
| Data staging bermasalah: 1.978 pendaftaran tanpa status, aturan target lama tidak bisa direkonstruksi | Migrasi tertahan | Putuskan sebelum gladi ke-1 (Sprint 5) |
| Ada penulis lama ke tabel inti yang terlewat | Error setelah cutover | Lihat [[05-rekomendasi-struktur-tabel#10. Risiko]] |

## Harus diputuskan sebelum 21 Des 2026

- Enam pertanyaan tech lead di [[05-rekomendasi-struktur-tabel#11. Pertanyaan yang tersisa]],
  ditambah status `UNDER_REVIEW` vs `READY_PUBLISH`.
- Apakah kode layar prototype dipakai ulang di produk. **Asumsi rencana
  ini: ya.** Bila layar ditulis ulang di `lms-v2-frontend`, 6 sprint tidak
  cukup.
- Aturan wallet saat peserta ditambah, dikeluarkan, atau dipindah (menunggu
  BPO, lihat [[context]] bagian "Belum diputuskan"); dipakai di Sprint 4.
