// Riwayat versi prototype. Sumber satu-satunya: tampil di menu "Riwayat Versi"
// dan ditulis ke CHANGELOG.md lewat `npm run changelog`.
// Aturan nomor (MAJOR.MINOR.PATCH): MINOR naik untuk update berisi fitur atau
// perubahan alur; PATCH naik untuk perbaikan kecil (teks, tampilan, bug).
// Versi terbaru selalu di paling atas. Tipe: baru | ubah | perbaikan.
// Tampilan versi lama: src/data/snapshots.js (npm run snapshots).
export const CHANGELOG = [
  {
    version: '1.20.0',
    date: '2026-12-07',
    title: 'Beranda Portaverse baru dengan kartu modul',
    changes: [
      { type: 'baru', text: 'Halaman awal prototype kini Beranda Portaverse: sapaan dan profil pegawai, pengingat yang bergeser otomatis, Statistik Penting, Agenda, Pemberitahuan, dan Proses Kursus.' },
      { type: 'ubah', text: 'Modul Portaverse (KMS, LMS, TMS, IMS, CMS, PMS, EM) tampil sebagai kartu berisi ikon dan nama modul saja, tanpa daftar menu di dalamnya. Klik kartu langsung masuk ke modul: LMS membuka Beranda peserta; modul lain belum ada di prototype dan menampilkan penjelasan singkat.' },
      { type: 'baru', text: 'Kotak "Cari modul" di bilah atas meredupkan kartu yang tidak cocok; bila hanya satu modul cocok, tekan Enter untuk langsung membukanya.' },
      { type: 'baru', text: 'Agenda berupa kalender bulanan: titik berwarna per jenis agenda (Pribadi, Komunitas, Learning), klik tanggal untuk melihat agendanya, klik label jenis untuk menyembunyikannya, dan "Buat Agenda" untuk menambah agenda pribadi. Agenda Learning diambil dari jadwal kelas yang diikuti.' },
      { type: 'ubah', text: 'Pemilih peran pindah ke alamat /masuk (dibuka dari menu profil "Coba sebagai peran lain" atau tombol Keluar) dan punya tautan kembali ke Beranda Portaverse. Menu Portaverse Apps di LMS kini punya "Beranda Portaverse".' },
    ],
  },
  {
    version: '1.19.0',
    date: '2026-12-03',
    title: 'Pengajuan kursus dan kelas dari portofolio Subcon',
    changes: [
      { type: 'ubah', text: 'Portofolio Subcon kini punya dua tab: Kursus terbit dan Pengajuan. Subcon bisa mengajukan kursus baru beserta minimal satu kelas, atau kelas baru untuk kursus terbit miliknya (tombol "Ajukan kelas baru" di setiap kursus). Data kursus diwariskan, tidak perlu diisi ulang.' },
      { type: 'baru', text: 'Form pengajuan Subcon satu halaman dengan draft tersimpan otomatis, jumlah isian wajib yang belum lengkap, dan status yang selalu terlihat: Draft, Di Vendor, Perlu perbaikan, Di Admin Corpu, Terbit.' },
      { type: 'ubah', text: 'Vendor menerima pengajuan Subcon di Tugas Saya. "Proses jadi pengajuan" membuat draft berisi kursus, kelas, Harga Subcon, dan Subcon sebagai penyusun materi; Vendor melengkapi harga, jadwal, dan pembayaran lalu mengirim ke Admin Corpu. "Kembalikan ke Subcon" meminta perbaikan dengan catatan.' },
      { type: 'ubah', text: 'Kelas portofolio lepas dan tab Usulan kursus diganti alur pengajuan baru. Data lama dipindah menjadi draft pengajuan. Tombol "Dari portofolio Subcon" di langkah Kelas dan jadwal dihapus.' },
      { type: 'baru', text: 'Riwayat kursus dan Riwayat Individual Wallet di Pengembangan Saya kini punya filter periode (dengan pilihan cepat Bulan ini, Triwulan ini, Tahun ini, dan lainnya) dan halaman per 10 baris. Riwayat kursus memakai jadwal kelas yang beririsan dengan periode; Riwayat Wallet memakai tanggal transaksi. Jumlah di tiap status ikut periode yang dipilih.' },
      { type: 'baru', text: 'Riwayat Versi punya pilihan versi untuk melihat perubahan satu versi saja, dan tombol "Lihat versi" yang membuka halaman yang sama di versi itu pada tab baru (alamat /[versi]/[halaman], mis. /1.18.0/belajar). Tampilan tersedia untuk 1.10.0, 1.11.0, 1.12.0, dan 1.12.1–1.18.0 (satu rilis); data contoh tiap versi terpisah.' },
      { type: 'perbaikan', text: 'Tabel Bawahan di Tim Saya tidak lagi keluar dari kartunya di layar sedang; tabel bisa digeser ke samping, dan di ponsel tetap tampil sebagai kartu per bawahan.' },
      { type: 'baru', text: 'Evaluasi Level 3 di Tim Saya kini punya filter status, tahap, dan periode jadwal penilaian, serta tombol "Hapus filter". Kartu status di atas tetap bisa diklik dan selaras dengan filter status.' },
      { type: 'ubah', text: 'Tab SPPD dan Permintaan role di Tim Saya disembunyikan sementara. Tautan lama ke kedua tab membuka tab Evaluasi Level 3.' },
      { type: 'ubah', text: 'Jam belajar per rumpun jabatan kini menampilkan jam yang sudah dijalani dari total durasi kursus yang diikuti (mis. "1,3 jam / 4,0 jam"), dan batangnya menunjukkan persentase tersebut.' },
      { type: 'ubah', text: 'Kartu "Kursus selesai" di Dashboard Pengembangan Saya bisa diklik dan langsung menggulir ke Riwayat kursus.' },
      { type: 'perbaikan', text: 'Tab di Pengembangan Saya kini bergaya sama dengan Tim Saya: kotak tab dengan tab yang sedang dibuka bertanda jelas.' },
      { type: 'perbaikan', text: 'Saringan Dashboard LMS tidak lagi menimpa bilah atas saat halaman digulir.' },
      { type: 'ubah', text: 'Tab "Kursus untuk Anda" di Pengembangan Saya digabung ke tab Kompetensi: daftar kursus Wajib, Fundamental, dan rekomendasi kini tampil di bawah kompetensi. Tautan lama dan pengingat kursus wajib di Beranda membuka tab Kompetensi.' },
      { type: 'ubah', text: 'Kartu "Hasil tes" (perbandingan pre-test dan post-test per kursus) dan ubin "Peningkatan nilai" di Pengembangan Saya peserta dihapus.' },
      { type: 'ubah', text: 'Bagian "Kursus dan kelas pilihan" di Beranda peserta diganti "Jelajah per rumpun jabatan": kartu bergaya banner untuk 12 rumpun jabatan (jumlah kursus atau "Belum ada kursus", dan tanda "Rumpun Anda") dalam satu baris yang bisa digeser seperti baris lain; "Lihat semua" menampilkan semua rumpun sekaligus, "Ringkas" mengembalikannya. Daftar rumpun di bawah halaman dihapus karena sudah dipindah ke atas.' },
      { type: 'ubah', text: 'Rumpun jabatan Satuan Pengawas Intern (tb_jobfam id 0) ditambahkan, jadi daftar rumpun kini 12 sesuai database.' },
      { type: 'ubah', text: 'Kotak pencarian di sapaan Beranda peserta dihapus. Kursus tetap bisa dicari di halaman Jelajah, yang dibuka lewat chip minat, "Lihat semua", atau kartu rumpun jabatan.' },
    ],
  },
  {
    version: '1.18.0',
    date: '2026-12-03',
    title: 'Aturan kelas per metode pembayaran, Fundamental per kelas, rekomendasi dari aspirasi',
    changes: [
      { type: 'ubah', text: 'Isian kelas mengikuti metode pembayaran. Corporate Wallet: Target Wajib Kelas wajib, harga Subcon dan katalog terkunci Rp 0, Harga Vendor tetap diisi. Individual dan Group Wallet: Target Wajib Kelas tidak wajib, harga Subcon, Vendor, dan katalog wajib diisi. Aturan lama "ada target berarti tidak bisa Individual Wallet" dihapus.' },
      { type: 'ubah', text: 'Pendaftaran kelas Group Wallet disetujui dua tahap: approver GH/DH pemilik wallet, lalu Admin Corpu entitas kursus. Tombol peserta menjadi "Ajukan pendaftaran", dan halaman Persetujuan menampilkan tahap ke berapa serta tahap yang sudah disetujui.' },
      { type: 'ubah', text: 'Pembatalan otomatis hanya untuk kelas Individual Wallet dan dicek H-1 sebelum kelas mulai (bukan saat penjualan ditutup). Tanggal penutupan penjualan tetap diatur Vendor. Kelas Group dan Corporate Wallet tidak dibatalkan otomatis.' },
      { type: 'baru', text: 'Fundamental diatur per kelas: centang "Jadikan kelas Fundamental" di dialog Setujui dan terbitkan, atau tombol "Jadikan Fundamental" di detail kursus. Atur Rekomendasi meminta pilihan kelas untuk daftar Fundamental.' },
      { type: 'ubah', text: 'Isian Gambar kelas menyebutkan ukuran yang disarankan (1600 × 800 piksel, rasio 2:1, minimal 800 × 400) dan memberi peringatan bila gambar terlalu kecil, terlalu tinggi, atau terlalu lebar sehingga akan terpotong. Pratinjau gambar memakai rasio kartu kursus.' },
      { type: 'ubah', text: 'Kelas Corporate Wallet dengan Target Wajib Kelas: peserta minimum otomatis 1 (sebelumnya sama dengan jumlah peserta wajib); peserta maksimum tetap sama dengan jumlah peserta wajib.' },
      { type: 'ubah', text: 'Kotak centang "Tanpa batas maksimum peserta" ada di bawah Peserta maksimum dan berlaku untuk semua kelas Individual Wallet (sebelumnya hanya Belajar mandiri gratis). Hanya peserta maksimum yang dihapus; peserta minimum, tanggal tutup penjualan, dan pembatalan H-1 tetap berlaku.' },
      { type: 'ubah', text: 'Rekomendasi peserta kini mendahulukan kursus sesuai aspirasi karier dari profil Talent (ECA/SUCA/MACA dan rumpun yang diminati), lalu kursus rumpun sama dengan fungsi berbeda.' },
    ],
  },
  {
    version: '1.17.0',
    date: '2026-12-02',
    title: 'Tindak lanjut rapat review 1 Desember (gelombang 3)',
    changes: [
      { type: 'baru', text: 'Kelas punya isian "Penjualan ditutup" (bawaan 7 hari sebelum mulai). Penjualan dibuka sejak kelas terbit sampai tanggal itu. Bila pendaftar kurang dari peserta minimum, kelas batal otomatis: pendaftaran dibatalkan, saldo Individual Wallet dikembalikan, dan peserta, Vendor, serta Admin Corpu mendapat notifikasi.' },
      { type: 'baru', text: 'Pilihan "Tanpa batas peserta" untuk kelas Belajar mandiri (OSL) yang gratis dengan Individual Wallet: tanpa peserta minimum, maksimum, dan tanggal tutup penjualan.' },
      { type: 'ubah', text: 'Detail kursus peserta menampilkan "Dijual sampai … · butuh minimal N peserta, saat ini M". Kelas yang ditutup atau dibatalkan tidak bisa didaftari, ditandai "Penjualan ditutup" atau "Dibatalkan", dan peserta yang terdampak melihat keterangan pengembalian saldo.' },
      { type: 'ubah', text: 'Daftar kelas Vendor dan detail kursus Admin menandai kelas yang "Dibatalkan otomatis". Kelas tanpa batas peserta tidak dihitung dalam keterisian kursi di Dashboard LMS.' },
    ],
  },
  {
    version: '1.16.0',
    date: '2026-12-02',
    title: 'Tindak lanjut rapat review 1 Desember (gelombang 2)',
    changes: [
      { type: 'baru', text: 'Pengembangan Saya punya tab "Kursus untuk Anda": daftar Wajib (Penugasan, Sesuai jabatan, PICA) dan Fundamental, lengkap dengan status belajar dan batas waktu.' },
      { type: 'ubah', text: 'Beranda peserta: baris "Wajib untuk Anda" diganti kartu pengingat jumlah kursus wajib dan fundamental yang belum selesai. Baris "Untuk jabatan Anda" diganti "Rekomendasi untuk rumpun Anda" (rumpun sama, fungsi berbeda).' },
      { type: 'ubah', text: 'Kursus Wajib sesuai jabatan (rumpun dan fungsi sama) dan Rekomendasi rumpun kini dihitung otomatis. Daftar manual Kemampuan saat ini, Kompetensi Anda, dan Kemampuan masa depan dihapus dari Atur Rekomendasi; Penugasan, PICA, dan Fundamental tetap diatur Admin Corpu.' },
      { type: 'ubah', text: 'Kursus penugasan (kelas dengan Target Wajib Kelas) tidak bisa dibeli atau diikuti pegawai lain. Bila akses publik Ya, pegawai lain hanya melihatnya dengan tanda "Khusus peserta penugasan"; tombol "Ajukan ikut" dihapus. Peserta minimum dan maksimum otomatis sama dengan jumlah peserta wajib, tanpa persetujuan admin.' },
    ],
  },
  {
    version: '1.15.0',
    date: '2026-12-02',
    title: 'Tindak lanjut rapat review 1 Desember (gelombang 1)',
    changes: [
      { type: 'ubah', text: 'Nama menu "Manajemen Trainer" menjadi "Trainer", dan "Perkembangan Saya" menjadi "Pengembangan Saya" (termasuk panduan dan tanya jawab).' },
      { type: 'ubah', text: 'Kategori kelas tinggal tiga: Pelatihan, Sertifikasi, Workshop. Kelas lama berkategori Seminar menjadi Workshop, Penjenjangan menjadi Pelatihan. Metode kelas diberi keterangan "Belajar mandiri (OSL)" dan "Online tatap maya (live)".' },
      { type: 'ubah', text: 'Pembayaran kelas dari Group Wallet Kantor Pusat (PT Pelabuhan Indonesia) langsung diputuskan Admin Wallet Corpu Pusat, tanpa GH/DH. Group Wallet anak usaha tetap cukup satu approver GH atau DH.' },
      { type: 'ubah', text: 'Permintaan kursus Admin ke Vendor: wallet pembayar hanya bisa dipilih dari wallet entitas peminta (terpilih otomatis bila hanya satu), sehingga tagihan masuk ke entitas yang meminta. Target Wajib Kelas tetap boleh dari entitas lain. Detail permintaan menampilkan "Tagihan ke", dan Vendor tidak bisa mengganti wallet itu.' },
    ],
  },
  {
    version: '1.14.0',
    date: '2026-12-02',
    title: 'Tindak lanjut UAT Manajemen Sertifikat',
    changes: [
      { type: 'ubah', text: 'Halaman Sertifikat (Admin Corpu, Vendor, Subcon) dibuka di Ringkasan: kartu Total dan Segera kadaluarsa (klik untuk rincian per sertifikat dan per status pekerja), analitik, dan rekap kadaluarsa Desember. Semua sertifikat, Template, dan Sertifikat saya dibuka dari kartu "Buka"; tab di atas dihapus.' },
      { type: 'ubah', text: 'Semua sertifikat: pencarian diganti dua isian, Nama karyawan dan Nama kursus atau sertifikat. Pegawai yang sudah pensiun atau resign diberi tanda.' },
      { type: 'baru', text: 'Unduh Excel kini bisa memilih kolom: No, Nama, NIPP, Jabatan, Unit kerja, Entitas, Status pekerja, Nama sertifikat, Tanggal terbit, Tanggal berakhir, Status sertifikat, Sumber.' },
      { type: 'baru', text: '"Unggah sertifikat" untuk sertifikat keahlian (BNSP/LSP) hasil kelas Portaverse: pilih kelas (dan peserta untuk Vendor/Admin), unggah berkas, lalu nama, nomor, dan tanggal terisi otomatis dari berkas untuk diperiksa. Masa berlaku 3 atau 5 tahun dengan tanggal berakhir dihitung otomatis. Nama yang berbeda dengan peserta diberi peringatan. Unggahan peserta disetujui Admin Corpu; unggahan Vendor/Admin langsung tercatat. Tidak menambah Learning Hour.' },
      { type: 'ubah', text: '"Tambah sertifikat luar LMS" menjadi "Tambah sertifikat", khusus pelatihan mandiri di luar Portaverse; LH dihitung di tahun sertifikat terbit.' },
      { type: 'ubah', text: 'Template sertifikat: Admin Corpu Entitas dan Vendor hanya bisa mengubah logo, penandatangan, dan footer; bagian lain terkunci mengikuti desain resmi. Admin Corpu Pusat tetap bisa mengubah semua, dengan pengingat bahwa perubahan hanya berlaku untuk sertifikat baru.' },
      { type: 'baru', text: 'Desain resmi template baru memakai huruf modern (Plus Jakarta Sans) dan pernyataan keabsahan: "Dokumen digital ini merupakan sertifikat yang valid dan terverifikasi, dikeluarkan oleh [penyelenggara]". Masa aktif template ditandai opsional.' },
    ],
  },
  {
    version: '1.13.0',
    date: '2026-12-02',
    title: 'Tutorial singkat per peran',
    changes: [
      { type: 'baru', text: 'Tutorial singkat langkah demi langkah di layar untuk setiap peran: menyorot tombol, atau seluruh kartu/bagian (judul beserta isinya), berpindah halaman sendiri, dengan tombol Kembali, Lanjut, dan Selesai.' },
      { type: 'baru', text: 'Peserta: membeli kursus, melanjutkan kursus, pengembangan diri. Atasan: ditambah Tim Saya. Admin Corpu Pusat dan Entitas: pembuatan kursus, persetujuan, laporan. Vendor: pengajuan kursus, menerima kursus, persetujuan, laporan. Subcon: mengisi materi, mengajukan kelas, mengajukan kursus, portofolio.' },
      { type: 'baru', text: 'Tutorial muncul otomatis sekali saat peran pertama kali dibuka, dan bisa dibuka lagi dari menu profil "Tutorial singkat".' },
      { type: 'baru', text: 'Tombol "Coba langsung di aplikasi" di Panduan membuka aplikasi di tab baru dan langsung menjalankan tutorial yang sesuai topiknya; topik tanpa tutorial khusus membuka daftar tutorial.' },
    ],
  },
  {
    version: '1.12.1',
    date: '2026-12-01',
    title: 'Periode sertifikat: tanggal terbit sampai tanggal berakhir',
    changes: [
      { type: 'ubah', text: 'Filter Periode sertifikat menjadi satu rentang tanggal: tanggal awal membatasi tanggal terbit, tanggal akhir membatasi tanggal berakhir. Bawaannya kosong (semua sertifikat). Bila tanggal akhir diisi, sertifikat seumur hidup tidak ikut. Menggantikan filter "berlaku dalam periode" dan filter Periode terbit terpisah.' },
    ],
  },
  {
    version: '1.12.0',
    date: '2026-12-01',
    title: 'Unduh daftar sertifikat',
    changes: [
      { type: 'baru', text: 'Tombol "Unduh Excel" di Daftar sertifikat: mengunduh semua sertifikat yang sedang tersaring (bukan hanya halaman yang tampil) lengkap dengan entitas, organisasi, rumpun dan fungsi jabatan, kursus/kelas, jenis, sumber, penerbit, nomor, tanggal terbit, masa berlaku, dan status.' },
    ],
  },
  {
    version: '1.11.1',
    date: '2026-12-01',
    title: 'Contoh sertifikat menunggu persetujuan',
    changes: [
      { type: 'perbaikan', text: 'Data contoh: 4 sertifikat unggahan pegawai berstatus Menunggu persetujuan, tampil di Semua sertifikat dan halaman Persetujuan untuk dicoba disetujui atau ditolak.' },
    ],
  },
  {
    version: '1.11.0',
    date: '2026-12-01',
    title: 'Analitik sertifikat',
    changes: [
      { type: 'baru', text: 'Halaman Semua sertifikat langsung menampilkan bagian Analitik sertifikat di atas daftar (bisa disembunyikan): sertifikat kadaluarsa per tahun, dan sertifikat terbit per bulan.' },
      { type: 'baru', text: 'Sebaran sertifikat per entitas, organisasi, rumpun jabatan, fungsi jabatan, sumber sertifikat (LMS, SAP, unggahan pegawai), jenis sertifikat, dan kursus terbanyak.' },
      { type: 'ubah', text: 'Kartu Total sertifikat, Diterbitkan, Kadaluarsa, dan Menunggu persetujuan dipindah ke bawah filter.' },
      { type: 'baru', text: 'Filter Periode sertifikat: menampilkan sertifikat yang berlaku dalam periode, bawaannya tahun berjalan. Filter Periode terbit tetap ada.' },
      { type: 'baru', text: 'Klik batang grafik untuk melihat daftar pegawai, entitas/organisasi, kursus atau kelas, periode, dan status sertifikatnya.' },
      { type: 'baru', text: 'Semua angka analitik mengikuti filter pencarian, status, kanal, entitas, periode sertifikat, dan periode terbit.' },
    ],
  },
  {
    version: '1.10.0',
    date: '2026-11-30',
    title: 'Catatan uji Vendor, soal berpoin, dan Kursus Saya',
    changes: [
      { type: 'baru', text: 'Deskripsi dan outline kursus memakai text editor: tebal, miring, garis bawah, coret, bullet, penomoran, dan tautan. Format ikut tampil di halaman kursus peserta.' },
      { type: 'baru', text: 'Harga Subcon bisa dipilih Per peserta atau Lumpsum (total kelas), dengan perkiraan total untuk peserta maksimum.' },
      { type: 'baru', text: 'Harga Vendor bisa diisi lewat RAB (import atau tabel item) di semua metode pembayaran; Individual Wallet bisa kembali ke harga otomatis.' },
      { type: 'baru', text: 'Daftar contact person milik Vendor: contact person pihak luar tersimpan otomatis saat pengajuan dikirim, lalu tinggal dipilih. Bisa dikelola lewat "Kelola daftar".' },
      { type: 'baru', text: 'Soal Evaluasi Level 3 punya tipe (Skala setuju, Pilihan ganda, Pilihan lebih dari satu, Essay, Unggah file), centang Wajib diisi, poin per jawaban, dan batas minimal–maksimal pilihan.' },
      { type: 'ubah', text: 'Nilai Evaluasi Level 3 menjadi skor 0–100 (poin didapat ÷ poin maksimal × 100), menggantikan rata-rata 1–5 di semua tampilan.' },
      { type: 'baru', text: 'Soal pre-test dan post-test memakai bentuk yang sama: pilihan lebih dari satu, wajib diisi, dan poin per pilihan sebagai pengganti tanda jawaban benar. Nilai tes lama tidak berubah.' },
      { type: 'ubah', text: 'Pegawai di luar target pada kelas Corporate Wallet disetujui Admin Corpu Pusat; pada Group Wallet disetujui DH atau GH pemilik wallet.' },
      { type: 'ubah', text: 'Menu "Ajukan Baru → Kelas di kursus terbit" digabung ke Kursus Saya; Kursus Saya mendapat pencarian nama kursus/kelas, filter status, dan kolom Status jadwal.' },
      { type: 'ubah', text: 'Pemilih trainer di form kelas menandai setiap trainer Internal atau Eksternal; keterangan Akses publik diperjelas.' },
      { type: 'baru', text: 'Menu Riwayat Versi berisi daftar perubahan setiap update.' },
    ],
  },
  {
    version: '1.9.0',
    date: '2026-11-26',
    title: 'Manajemen Trainer, Portofolio Subcon, dan bantuan',
    changes: [
      { type: 'baru', text: 'Manajemen Trainer seperti prototype acuan: daftar kartu, tambah trainer internal/eksternal, profil dan riwayat mengajar, detail kursus, chapter, dan peserta trainer.' },
      { type: 'baru', text: 'Detail Peserta trainer: progres chapter, status kelas bertahap, informasi atasan, pembayaran, sertifikat, dan kirim notifikasi ke peserta.' },
      { type: 'baru', text: 'Hasil Evaluasi Level 3 tampil di detail kursus trainer.' },
      { type: 'baru', text: 'Portofolio Subcon: usulan kursus ke Vendor, kelas portofolio, dan pengajuan dari portofolio.' },
      { type: 'baru', text: 'Tiket bantuan, Dashboard Tiket, Kelola Tutorial, dan Kelola Tanya Jawab.' },
      { type: 'ubah', text: 'Trainer milik Subcon dengan akses per peran; verifikasi Corpu untuk trainer eksternal dihapus.' },
      { type: 'perbaikan', text: 'Celah notifikasi ditutup dan matriks hak akses serta notifikasi didokumentasikan.' },
    ],
  },
  {
    version: '1.8.0',
    date: '2026-11-25',
    title: 'Evaluasi Level 3, SPPD, rekomendasi, dan Panduan',
    changes: [
      { type: 'baru', text: 'Evaluasi Level 3: form atasan, hasil per kelas, ringkasan per kursus, dan dashboard Admin/Vendor.' },
      { type: 'baru', text: 'SPPD: izin atasan, surat perjalanan dinas, berita acara, serta tab SPPD dan Bawahan di Tim Saya.' },
      { type: 'baru', text: 'Atur Rekomendasi untuk kurasi beranda peserta, dan "Tampil untuk siapa" dengan pratinjau baris beranda.' },
      { type: 'baru', text: 'Panduan per peran sampai isian form bergambar, serta tanya jawab di ikon (?).' },
      { type: 'baru', text: 'Notifikasi per kategori dengan penghitung, status dibaca, dan grafik.' },
      { type: 'ubah', text: 'Kursus buatan Admin dengan penyelenggara Vendor dikirim sebagai permintaan; kelas bisa berlaku selamanya; kelas baru menyalin isian kelas terakhir.' },
      { type: 'ubah', text: 'Aturan Corporate/Group Wallet, Individual Wallet tanpa persetujuan, penolakan pendaftaran, dan peserta wajib terdaftar saat kelas terbit.' },
      { type: 'perbaikan', text: 'Konfirmasi sebelum membayar kursus, uji kuota habis, dan tampilan ponsel.' },
    ],
  },
  {
    version: '1.7.0',
    date: '2026-11-20',
    title: 'Laporan dan perbaikan tampilan',
    changes: [
      { type: 'baru', text: 'Laporan: tab Kursus dan kelas, Wallet, serta detail kelas per pegawai.' },
      { type: 'ubah', text: 'Isian periode kelas memakai pemilih rentang tanggal.' },
      { type: 'perbaikan', text: 'Perbaikan tampilan di semua halaman.' },
    ],
  },
  {
    version: '1.6.0',
    date: '2026-11-19',
    title: 'Fase 3 dan 4: Dashboard LMS, permintaan kursus, Master Vendor',
    changes: [
      { type: 'baru', text: 'Dashboard LMS dengan filter periode, entitas, pegawai, kursus, dan perbandingan periode.' },
      { type: 'baru', text: 'Permintaan kursus dari Admin ke Vendor dan menu Tugas Saya untuk Vendor, Admin Corpu, dan Superadmin.' },
      { type: 'baru', text: 'Master Vendor: tipe, masa berlaku, status Aktif/Freeze/Nonaktif; Vendor bisa mengerjakan materi sendiri.' },
      { type: 'baru', text: 'Perkembangan Saya: dashboard, tab Sertifikat, riwayat kursus, dan Individual Wallet dengan peringatan saldo hangus.' },
      { type: 'ubah', text: 'Batch sama dengan kelas (form satu halaman); Superadmin mendapat akses penuh LMS.' },
      { type: 'ubah', text: 'Hanya data nyata yang dipakai: kategori = rumpun jabatan, filter fungsi/organisasi, minat dari aspirasi.' },
    ],
  },
  {
    version: '1.5.0',
    date: '2026-11-18',
    title: 'Fase 1 dan 2: Superadmin dan pengalaman peserta',
    changes: [
      { type: 'baru', text: 'Superadmin dan User & Role Management: Master Role, permintaan role, undangan, pendaftaran, arsip.' },
      { type: 'baru', text: 'Beranda peserta baru: Kursus Pilihan, baris kursus, lanjutan belajar; Jelajah dengan dropdown dan Kursus saya; versi ponsel.' },
      { type: 'baru', text: 'Beranda personal (minat, jabatan, jabatan berikutnya) dan ruang belajar dengan kursus lanjutan dan terkait.' },
      { type: 'ubah', text: 'Pilihan batch saat mendaftar dan kepemilikan kursus otomatis untuk peserta target; Assessment dan leaderboard dihapus.' },
    ],
  },
  {
    version: '1.4.0',
    date: '2026-11-17',
    title: 'Wallet, analytics, unduhan, dan tanda tangan',
    changes: [
      { type: 'baru', text: 'Manajemen Wallet (wallet pembayar kelas), Learning Analytics, Download Management, dan Manajemen Tanda Tangan dengan PIN.' },
      { type: 'ubah', text: 'Pembayaran Corporate Wallet disetujui Admin Corpu Pusat; Group Wallet cukup satu approver GH atau DH sebelum saldo dipotong.' },
    ],
  },
  {
    version: '1.3.0',
    date: '2026-11-16',
    title: 'Sertifikat, trainer, assessment, dan atribut kelas',
    changes: [
      { type: 'baru', text: 'Modul Sertifikat (terbit lintas kanal, editor template berbasis komponen), Trainer, dan Assessment untuk semua peran.' },
      { type: 'baru', text: 'Beranda peserta dengan kategori dan halaman Usulan Kursus.' },
      { type: 'baru', text: 'Seluruh atribut kelas LMS lama beserta validasinya, banyak batch per pengajuan, dan Harga Vendor lewat RAB untuk Corporate/Group Wallet.' },
      { type: 'ubah', text: 'Chapter video memakai unggah berkas; level evaluasi 2 dan 3 bisa memilih pre-test/post-test.' },
      { type: 'perbaikan', text: 'Tata letak admin responsif, sidebar ciut, dan tab bar yang bisa digeser.' },
    ],
  },
  {
    version: '1.2.0',
    date: '2026-11-13',
    title: 'Putaran 3: Corpu Pusat/Entitas dan admin penuh',
    changes: [
      { type: 'baru', text: 'Corpu Pusat dan Entitas dengan cakupan hirarki entitas untuk admin, Vendor, dan Subcon.' },
      { type: 'baru', text: 'Admin bisa membuat, mengubah, dan mengarsipkan kursus dan kelas, serta mengelola Vendor, Subcon, trainer, dan peserta.' },
      { type: 'baru', text: 'Vendor menyusun chapter dan tes di pengajuan (tetap disetujui Corpu).' },
    ],
  },
  {
    version: '1.1.0',
    date: '2026-11-13',
    title: 'Putaran 2: Subcon, review materi, trainer',
    changes: [
      { type: 'baru', text: 'Subcon: Tugas Saya, penyusun chapter, pre-test, dan post-test, lalu kirim ke Vendor.' },
      { type: 'baru', text: 'Vendor: Review Materi (ubah langsung dan konfirmasi), atau menyusun materi tanpa Subcon.' },
      { type: 'baru', text: 'Trainer internal/eksternal dan Direktori Trainer.' },
    ],
  },
  {
    version: '1.0.0',
    date: '2026-11-12',
    title: 'Putaran 1: pengajuan, review, dan jalur peserta',
    changes: [
      { type: 'baru', text: 'Vendor mengajukan kursus dalam 3 langkah dan kelas baru dalam 1 layar, dengan status dan revisi yang terlihat.' },
      { type: 'baru', text: 'Admin Corpu: antrean review, "Setujui dan terbitkan", catatan per bagian, dan tolak.' },
      { type: 'baru', text: 'Peserta: jelajah, daftar/bayar dengan wallet, ruang belajar, tes, penilaian, dan sertifikat.' },
    ],
  },
];

export const CURRENT_VERSION = CHANGELOG[0].version;

export const CHANGE_TYPES = {
  baru: { label: 'Baru', color: 'teal' },
  ubah: { label: 'Perubahan', color: 'blue' },
  perbaikan: { label: 'Perbaikan', color: 'orange' },
};
