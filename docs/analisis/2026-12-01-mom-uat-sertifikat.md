---
type: analisis
tanggal: 2026-12-01
---

# MOM UAT Manajemen Sertifikat

**Sumber:** rekaman `UAT Manajemen Sertifikat.m4a` (±85 menit). Tanggal rapat tidak tercantum di berkas.
**Pihak:** tim Corpu (pengelola sertifikat) dan tim prototype. Nama yang disebut: Mas Abdi, Mbak Ringga, Pak Niko, Mas Indra. Ejaan nama perlu dicek, dan daftar ini bukan daftar hadir.
**Lingkup:** halaman Sertifikat dari POV pengelola (Admin Corpu), template, tambah/unggah sertifikat, unduh data.

> Disusun dari transkripsi otomatis (Whisper). Kualitas rekaman cukup baik, dan di
> menit 78:37 rapat membacakan rangkumannya sendiri; rangkuman itu dijadikan acuan
> utama. Butir bertanda **(?)** adalah tafsiran. Menit `[mm:ss]` merujuk posisi di
> rekaman. Kolom "Prototype" menunjukkan kondisi saat MOM ini ditulis.

## Keputusan umum

- **Semua perubahan Manajemen Sertifikat dibawa ke LMS baru**, tidak ditambahkan ke LMS lama. Fitur lama yang masih bagus boleh dibawa, tapi bentuknya mengikuti yang baru. [81:02–81:52]
- Alasan dari pengelola: saat ini mereka tidak bisa mengelola atau mengunduh data sendiri dan harus lewat Helpdesk. Data sertifikat sering diminta mendadak, mis. untuk audit atau saat terjadi kecelakaan kerja ("siapa yang belum bersertifikat?"). [13:41–15:08]
- Akun pengelola adalah **akun perorangan**, bukan akun unit kerja. Bila seseorang dicabut dari admin, ia tidak lagi melihat template. [02:50–03:24]

## 1. Halaman awal (landing) Sertifikat

| No | Temuan / permintaan | Prototype |
|---|---|---|
| 1.1 | Halaman awal berisi **analitik saja**. Database pegawai/sertifikat **tidak tampil** di halaman pertama. [01:18–02:06, 04:02–05:00, 78:42–78:49] | Belum sesuai: analitik dan Daftar sertifikat tampil bersama di tab Semua sertifikat |
| 1.2 | Daftar lengkap baru muncul setelah menekan **"Semua sertifikat"**; template baru muncul setelah menekan **"Template"**. [04:19–04:34] | Belum sesuai |
| 1.3 | **"Sertifikat saya" jangan di paling atas**, tapi di bawah analitik. [04:52–05:14, 78:56–79:00] | Belum sesuai: tab ketiga di atas |
| 1.4 | Kartu ringkasan cukup **Total sertifikat** dan **Segera kadaluarsa**. Istilah "Diterbitkan" membingungkan, karena total = diterbitkan + mendekati kadaluarsa. [00:18–00:57] | Belum sesuai: kartu Total, Diterbitkan (aktif), Kadaluarsa, Menunggu persetujuan |
| 1.5 | Klik Total sertifikat → **rincian per jenis/topik** (mis. K3, SMK3) dan per **status pekerja** (Pelindo, TAD, dst.). Klik lagi → daftar pegawai dan kursusnya. [00:00–01:20] | Sebagian: grafik analitik bisa diklik ke daftar pegawai; rincian status pekerja belum ada |
| 1.6 | Pop-up pengingat persetujuan di halaman awal disukai. [75:22–75:37] | Sudah ada |

## 2. Daftar sertifikat (database)

| No | Temuan / permintaan | Prototype |
|---|---|---|
| 2.1 | Data harus bisa dilihat dari **dua arah**: dari kursus (siapa pesertanya) dan dari orang (sudah ikut apa saja). [06:28–06:43] | Sebagian: lewat pencarian |
| 2.2 | Ganti kolom pencarian umum dengan **filter terpisah yang bisa diketik**: nama karyawan, nama kursus, periode. Pencarian umum menampilkan terlalu banyak hasil yang tidak relevan. [08:20–09:31, 79:04–79:11] | Belum: masih satu kolom "Cari nama, NIPP, kursus, atau nomor" |
| 2.3 | Periode dipecah menjadi **tanggal terbit** dan **tanggal berakhir**, masing-masing dengan filternya sendiri. [12:36–13:07, 15:31–15:37, 79:59–80:04] | Sudah (versi 1.12.1) |
| 2.4 | Tabel cukup menampilkan **nama dan NIPP** (NIPP untuk membedakan nama yang sama). **Foto tidak perlu**, jabatan tidak perlu di tampilan. [16:15–17:03] | Perlu dicek |
| 2.5 | Pegawai yang sudah **pensiun, meninggal, atau resign** tetap ada riwayatnya, dengan **keterangan status** di namanya. [22:38–23:20] | Belum |
| 2.6 | Ada pertanyaan apakah peserta satu kelas bisa menerima sertifikat tidak bersamaan; dijawab tidak. [11:03–11:18] | — |

## 3. Unduh data

| No | Temuan / permintaan | Prototype |
|---|---|---|
| 3.1 | **Unduhan ada di setiap fitur**, bukan dipusatkan di menu Download Management. [13:15–13:31] | Sebagian: Daftar sertifikat sudah punya "Unduh Excel"; menu Download Management masih ada |
| 3.2 | Unduh **Excel sekaligus** (bukan per sertifikat) mengikuti semua filter: periode, jenis kursus, orang, entitas. [12:06–12:22, 21:54–22:31] | Sudah: berisi baris tersaring |
| 3.3 | Kolom Excel: **No, Nama pekerja, NIPP, Jabatan, Unit kerja (saat ini, bukan riwayat), Entitas, Status pekerja, Nama sertifikat, Tanggal terbit, Tanggal berakhir, Status sertifikat, Sumber**. [17:32–20:30, 79:12–79:26] | Sebagian: Jabatan, Unit kerja, dan Status pekerja belum ada |
| 3.4 | **Status pekerja:** pegawai Pelindo, PKWT, PKWTT anak usaha, TAD, dan seterusnya. Portal sudah bisa menangkap seluruh pekerja meski tanpa akun. [20:52–21:44] | Belum |
| 3.5 | **Kolom yang diunduh bisa dipilih**; tidak harus semua (mis. hanya nama dan sertifikat). [79:28–79:53] | Belum |
| 3.6 | Tautan sertifikat di Excel sempat diusulkan. Tapi tautan sertifikat terbuka untuk umum, jadi bisa disalahgunakan; diputuskan **tidak dicantumkan** **(?)**. [19:35–20:14] | — |

## 4. Tambah sertifikat (pembelajaran mandiri)

| No | Temuan / permintaan | Prototype |
|---|---|---|
| 4.1 | Tombol "Tambah sertifikat eksternal" **diganti "Tambah sertifikat"**, tanpa pembedaan eksternal/internal. [25:16–25:32, 80:15–80:19] | Belum: "Tambah sertifikat dari luar LMS" / "Tambah sertifikat luar LMS" |
| 4.2 | Fungsinya **menggantikan klaim Learning Hour**: untuk pelatihan di luar yang diselenggarakan Portaverse dan di luar yang sudah terhubung API (mis. Coursera), dibayar sendiri, dan ingin dicatat di portofolio. [26:44–28:05] | Sudah ada sebagai sertifikat luar LMS dengan klaim LH |
| 4.3 | LH bertambah di **tahun sertifikat terbit**, bukan tahun saat klaim. [27:24–27:38] | Perlu dicek |
| 4.4 | Platform yang sudah terhubung lewat API **otomatis masuk** ke data sertifikat tanpa tambah manual. [26:15–26:42] | Belum (integrasi) |

## 5. Unggah sertifikat keahlian (BNSP) dan OCR

| No | Temuan / permintaan | Prototype |
|---|---|---|
| 5.1 | Template Portaverse hanya untuk **sertifikat kepesertaan/kehadiran**, yang dibuat otomatis. Sertifikat **keahlian** (BNSP) dikeluarkan pihak luar dan diunggah. [53:46–54:23, 59:05–59:18] | Sesuai |
| 5.2 | Tambahkan **fitur OCR**: unggah hasil scan/foto sertifikat, lalu sistem membaca isinya (nama, judul, tanggal terbit) dan mengisi form otomatis, seperti scan KTP/paspor. Format BNSP seragam, jadi letak data bisa dikenali. [54:30–56:42, 80:23–80:28] | Belum |
| 5.3 | Masa berlaku BNSP biasanya 3 tahun (ada yang 5). Cukup isi tanggal terbit dan masa berlaku, lalu tanggal berakhir dihitung sistem. [70:15–71:06] | Perlu dicek |
| 5.4 | **Unggah dua arah**: admin, Vendor, dan peserta sendiri bisa mengunggah. Hasilnya masuk ke data peserta sekaligus data admin. Alasannya: sertifikat BNSP kini dikirim langsung ke peserta, sering hilang saat dibutuhkan untuk perpanjangan, dan penyimpanan fisik di kantor berisiko. [59:27–61:29] | Sebagian |
| 5.5 | Unggahan ini **khusus kursus di Portaverse yang dibiayai kantor**, dibedakan dari "Tambah sertifikat" untuk pembelajaran mandiri. [60:19–60:37] | Perlu dibedakan |
| 5.6 | Di LMS V1 sudah ada fitur unggah sertifikat oleh Vendor per batch (tanpa membaca isi). [60:37–67:49] | Acuan |
| 5.7 | Usulan menu: dua tombol, **Tambah sertifikat** (isi manual) dan **Unggah sertifikat** (dari berkas yang sudah ada, dengan OCR). [80:30–80:46] | Belum |
| 5.8 | Penempatan menu unggah (tambahan atau di POV Vendor) **dibahas lagi** nanti. [74:00–74:32] | Belum diputuskan |

## 6. Template sertifikat

| No | Temuan / permintaan | Prototype |
|---|---|---|
| 6.1 | **Pengguna tidak membuat template, tetapi membuat sertifikat dari template** yang sudah disediakan. [28:31–29:09, 31:10] | Perlu ditinjau: editor template masih terbuka |
| 6.2 | Desain/latar **dibuat default dan seragam**; admin **tidak mengunggah JPG latar sendiri**. Alasannya, gaya tiap orang akan berbeda-beda dan Corpu harus membuat aturan tambahan. [30:39–32:11, 46:21–47:16, 50:23–50:31] | Belum sesuai: latar masih bisa diunggah |
| 6.3 | Yang boleh berubah hanya komponen: **logo, penanda tangan, alamat/footer**. Perubahan desain jarang (3–4 tahun sekali). [46:30–46:45, 48:32–48:45] | Sebagian |
| 6.4 | Template lama tetap dipakai sertifikat yang sudah terbit (riwayat tidak hilang). Sertifikat baru memakai template baru. [32:39–33:02] | Sudah (versi template) |
| 6.5 | **Font harus modern**, jangan terkesan jadul. [48:45–48:55] | Perlu ditinjau |
| 6.6 | Tambahkan **pernyataan keabsahan**, mis. "Dokumen digital ini merupakan sertifikat yang valid dan terverifikasi, dikeluarkan oleh [nama instansi]". [49:32–51:07] | Belum |
| 6.7 | Tanda tangan **digital**. [49:58–50:10] | Sudah (Manajemen Tanda Tangan) |
| 6.8 | Sertifikat kehadiran Portaverse tidak memakai masa berlaku. Kolom tanggal mulai/berakhir boleh ada di template, tapi **tidak wajib** (disiapkan bila nanti punya LSP). [51:29–53:43] | Perlu dicek |
| 6.9 | Sertifikat **otomatis terbit** saat peserta lulus/selesai. Template dipilih Vendor saat membuat kursus, lalu diperiksa reviewer. [45:08–45:50] | Sudah |

## Tindak lanjut

| No | Tindak lanjut | Area prototype | Status (2026-12-02) |
|---|---|---|---|
| 1 | Halaman awal Sertifikat = analitik saja; daftar dan template dibuka lewat tombol; "Sertifikat saya" di bawah analitik | `CertificatesPage.jsx`, `CertRecordsTab.jsx` | Selesai, v1.14.0 |
| 2 | Kartu ringkasan: Total sertifikat dan Segera kadaluarsa, dengan rincian bertingkat (jenis → status pekerja → orang) | `CertRecordsTab.jsx`, `CertAnalytics.jsx` | Selesai; rincian per sertifikat → status pekerja → orang |
| 3 | Ganti pencarian umum dengan filter nama karyawan dan nama kursus yang bisa diketik | `CertRecordsTab.jsx` | Selesai |
| 4 | Tabel: nama + NIPP tanpa foto; keterangan pegawai pensiun/meninggal/resign | `CertRecordsTab.jsx` | Selesai (Pensiun/Resign, data contoh) |
| 5 | Excel: tambah Jabatan, Unit kerja (saat ini), Status pekerja; pilihan kolom yang diunduh | `downloadList` di `CertRecordsTab.jsx` | Selesai |
| 6 | Ganti nama tombol "Tambah sertifikat (dari/luar LMS)" → "Tambah sertifikat" | `CertDialogs.jsx`, `MyCertificates.jsx` | Selesai |
| 7 | Tombol "Unggah sertifikat" dengan OCR (simulasi di prototype) untuk sertifikat keahlian, oleh admin, Vendor, dan peserta | Modul sertifikat | Selesai (OCR simulasi; Subcon tidak mengunggah) |
| 8 | Template: latar default terkunci; yang bisa diubah hanya logo, penanda tangan, footer; pernyataan keabsahan; font modern | `TemplateEditorPage.jsx`, `CertificateEditor.jsx` | Selesai; Pusat tetap editor penuh + pengingat |
| 9 | Tinjau ulang menu Download Management, karena unduhan diminta ada di tiap fitur | Navigasi | Tetap (di luar lingkup) |

## Perlu dikonfirmasi

- Tanggal rapat UAT dan daftar hadir.
- Tautan sertifikat di Excel: benar-benar tidak dicantumkan?
- Tempat menu unggah sertifikat keahlian (dibahas lagi nanti) dan apakah Subcon juga boleh mengunggah.
- OCR: cukup disimulasikan di prototype, atau perlu diuji dengan contoh sertifikat BNSP asli?
- Apakah editor template tetap ada untuk Admin Corpu Pusat saja (saat desain resmi berganti), atau dihapus sama sekali?
- Menu Download Management dihapus, atau tetap ada sebagai riwayat unduhan?
- Daftar status pekerja yang resmi (Pelindo, PKWT, PKWTT anak usaha, TAD, dan lainnya) beserta sumber datanya.
