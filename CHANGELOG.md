# Riwayat Versi

Dibuat otomatis dari `src/data/changelog.js` (`npm run changelog`); jangan diubah manual.
Nomor versi: MINOR naik untuk fitur atau perubahan alur, PATCH naik untuk perbaikan kecil.

## 1.38.0 — 29 Desember 2026

**Top up mengikuti sisa anggaran dan tutup buku**

### Perubahan

- Top up Individual Wallet kini diambil dari anggaran yang belum dibagi. Bila sisanya kurang, tombol Setujui di menu Persetujuan tidak bisa diklik dan jumlah kekurangannya disebutkan, dengan tautan ke Manajemen Wallet untuk menyesuaikan pembagian anggaran.
- Permintaan top up yang belum diputuskan saat Individual Wallet tutup buku otomatis ditolak sistem, dan pegawai diberi tahu beserta alasannya. Sebelumnya hanya terjadi saat tahun berganti.

### Perbaikan

- Keterangan di Jadwal Tutup Buku, form Minta top up, Panduan, dan Tanya Jawab disesuaikan dengan aturan top up yang baru.

## 1.37.0 — 28 Desember 2026

**Tab kursus per Kategori kelas dan bagian Penugasan Anda**

### Baru

- Bagian Penugasan Anda di tab Dashboard memuat semua kursus yang ditugaskan kepada Anda, dari kategori apa pun, lengkap dengan batas waktu dan tombol Lanjutkan atau Daftar. Kartu Kursus ditugaskan dan pengingat di Beranda membuka bagian ini.
- Jelajah punya saringan Kategori, dan kategori tampil di kartu kursus serta di pilihan batch. Semua Kursus (Admin Corpu) punya saringan Kategori kelas, dan tabel kelas di detail kursus menampilkan kategorinya.

### Perubahan

- Pengembangan Saya kini punya lima tab kategori: Corporate Foundation, Leadership, Business & Operational, Functional, dan Individual Development. Tab Mandatori, Fundamental, Rekomendasi, dan General dihapus; tautan lama tetap terbuka dan diarahkan ke tempat yang baru.
- Kartu kursus di tab kategori diberi penanda Penugasan, Sesuai jabatan Anda, atau Sesuai aspirasi karier, dan bisa disaring lewat pilihan Penanda. Kursus yang sesuai jabatan kini berupa saran, tidak lagi dihitung wajib.
- Daftar Fundamental dihapus dari Atur Rekomendasi, dialog Setujui dan terbitkan, dan detail kursus. Corporate Foundation kini dipilih sebagai Kategori kelas di form kelas. Kelas di daftar Fundamental yang punya batas waktu dipindahkan ke Penugasan.
- Grafik Kursus per kategori di Pengembangan Saya dan Tim Saya, serta kolom Kategori di unduhan, memakai lima Kategori kelas. Unduhan Kursus saya mendapat kolom Asal. Kursus wajib tim menjadi Kursus penugasan tim.
- Pengingat Batas kursus wajib menjadi Batas kursus penugasan. Kelas contoh diberi kategori yang beragam supaya kelima tab terisi.

## 1.36.0 — 28 Desember 2026

**Kursus untuk semua rumpun, sertifikat keahlian, dan unggah Excel**

### Baru

- Rumpun jabatan di form kursus punya pilihan Semua rumpun jabatan untuk kursus bagi semua pegawai. Fungsi jabatan tidak perlu diisi; kursus muncul di Jelajah untuk rumpun mana pun dan di tab General (Pengembangan Saya).
- Target Wajib Kelas: daftar Individu bisa diisi lewat Unggah Excel berisi NIPP, dengan Unduh format Excel. Pegawai yang ditemukan ditambahkan ke daftar; NIPP yang tidak dikenal disebutkan.
- Unduh lampiran penagihan di daftar peserta kelas (Admin Corpu dan Vendor): satu berkas Excel berisi ringkasan biaya, daftar peserta, kehadiran, dan penyelesaian.

### Perubahan

- Asal kursus di Pengembangan Saya dibagi tiga: Penugasan, Pendaftaran mandiri, dan Pelatihan luar LMS (termasuk catatan SAP). Grafiknya hanya menghitung tahun berjalan, dan saringan Riwayat kursus mengikuti.
- Ringkasan sertifikat di Beranda dan Pengembangan Saya kini menghitung sertifikat keahlian saja, dibagi Aktif, Segera kadaluarsa, Kadaluarsa, dan Tanpa masa berlaku. Tab Sertifikat punya saringan Keahlian dan Lainnya.
- Form Unggah sertifikat, Isi manual, dan Klaim Learning Hour punya pilihan Tanpa masa berlaku. Tanggal berlaku tidak lagi boleh dikosongkan tanpa memilihnya.
- Grafik Nilai Evaluasi Level 3 di Tim Saya menampilkan nilai per pelatihan untuk tiap bawahan. Pilih satu pelatihan untuk melihat perkembangan nilai tiap tahap.
- Kompetensi ditambah dan diperbarui lewat Unggah Excel, dengan pratinjau Baru, Berubah, Tidak berubah, dan Salah sebelum disimpan. Tombol Tambah kompetensi dihapus; Ubah dan Arsipkan tetap ada.

## 1.35.0 — 28 Desember 2026

**Persetujuan video singkat, akun mitra dari daftar user, dan kategori kelas baru**

### Baru

- Video singkat dari peserta dan Vendor tayang setelah disetujui Admin Corpu. Admin menonton videonya di Video Singkat lewat tombol Tinjau, lalu menyetujui atau menolak dengan alasan. Video buatan Admin Corpu tetap langsung tayang.
- Pengirim melihat status videonya, menerima pemberitahuan keputusan, dan bisa memperbaiki lalu mengirim ulang video yang ditolak. Masa tayang 6 bulan untuk video peserta dihitung sejak disetujui.
- Karyawan yang juga akun Vendor atau Subcon berpindah lewat menu akun: Panel Vendor atau Panel Subcon, dan Kembali ke akses karyawan.
- Superadmin bisa mengundang user eksternal yang belum punya Vendor atau Subcon (Belum ditentukan). Setelah disetujui di Review Signup, orangnya bisa dipilih sebagai PIC atau diundang.

### Perubahan

- Vendor yang mengubah judul, keterangan, atau berkas video yang sudah tayang perlu menunggu persetujuan lagi. Mengubah sasaran dan masa tayang tidak perlu.
- PIC Vendor dan Subcon dipilih dari daftar user Portaverse, dengan pilihan Karyawan internal atau User eksternal. Email dan telepon terisi otomatis; bidang tetap diketik.
- Undang akun Vendor dan Subcon juga memilih orang dari daftar user. Penerima cukup menekan Terima di notifikasinya dan memakai akun Portaverse yang sekarang, tanpa mendaftar ulang.
- Metode kelas hanya Online dan Offline. Kelas Belajar mandiri menjadi Online, dan kelas Hybrid menjadi Offline.
- Isian Kategori kelas yang lama (Pelatihan, Workshop, Sertifikasi) kini bernama Jenis kelas. Kategori kelas berisi Corporate Foundation, Leadership, Business & Operational, Functional, dan Individual Development Program.
- Klaim Learning Hour hanya untuk sertifikasi. Sertifikat pelatihan, webinar, atau seminar tetap bisa disimpan, tanpa tambahan Learning Hour.
- Top up Individual Wallet semua pegawai diputuskan terakhir oleh Admin Corpu Pusat, setelah disetujui DH/GH atau atasan. Admin Corpu Entitas hanya melihat antreannya.

### Perbaikan

- Tombol Tambah peserta di daftar peserta kelas kini berhasil menambahkan pegawai; sebelumnya selalu gagal.
- Di Laporan, tab Sertifikasi: klik nama pegawai kini membuka Detail pegawai; sebelumnya memunculkan galat.

## 1.34.0 — 24 Desember 2026

**Perbaikan dari rapat BPO 23 Desember 2026**

### Perubahan

- Isian BAST dihapus dari form kelas, tabel atribut kelas, format impor CSV, ringkasan pengajuan, dan kelas Qubisa. Berita acara perjalanan dinas (SPPD) tetap ada.
- Kartu Group Wallet tidak lagi tampil di Tim Saya. Saldo dan riwayat Group Wallet dilihat Admin Corpu di Manajemen Wallet.
- Sebaran peserta per entitas di Dashboard LMS diurutkan dari persentase selesai tertinggi; bila sama, dari jumlah peserta terbanyak. Panjang batangnya mengikuti persentase selesai.
- Status sertifikat di Pengembangan Saya selalu menampilkan semua kelompok, termasuk Segera kadaluarsa, walau jumlahnya 0.
- Bidang yang Anda pelajari menampilkan semua rumpun dari kursus yang Anda ikuti. Sebelumnya paling banyak delapan.
- Tab Pengiriman gagal dihapus dari Katalog Qubisa. Superadmin mengirim ulang data yang gagal di menu Integrasi Qubisa.
- Rekap entitas di Laporan tidak lagi memuat Jam belajar dan Sertifikat terbit.

### Perbaikan

- Ejaan rumpun jabatan "Sekertariat Perusahaan" diperbaiki menjadi "Sekretariat Perusahaan", termasuk pada data yang sudah tersimpan.

## 1.33.1 — 16 Desember 2026

**Pengajuan contoh di Antrean Review bisa disetujui lagi**

### Perbaikan

- Tombol Setujui dan terbitkan di Antrean Review kembali aktif untuk tiga pengajuan contoh yang menunggu review. Sebelumnya terkunci karena kelasnya belum punya Tanggal penjualan ditutup dan satu kelas sudah melewati tanggal mulainya. Tanggal kelas contoh ini kini menyesuaikan hari ini selama masih menunggu review.

## 1.33.0 — 15 Desember 2026

**Wallet satu per pemilik, anggaran tahun berjalan, dan analitik pemanfaatan Individual Wallet**

### Baru

- Log audit punya saringan Tahun anggaran (bawaan tahun berjalan) dan tabel saldo tiap wallet pada tahun itu: jatah, terpakai, dan sisa. Catatan dan sisa saldo tahun sebelumnya tetap bisa dilihat.
- Analitik wallet menampilkan pemanfaatan Individual Wallet: pegawai yang membeli kursus tetapi belum menyelesaikannya dan pegawai yang belum memakai saldonya, dengan grafik donat, sebaran per entitas, daftar pegawai, dan Unduh data.
- Tambah saldo dari anggaran tambahan di tahun berjalan: di Ubah saldo (Detail wallet) dan Ganti saldo pegawai ada pilihan Anggaran tambahan. Saldo bertambah dan total anggaran tahun itu ikut naik, tanpa membuka Setel anggaran. Untuk Corporate, Group, dan Individual Wallet oleh Admin Corpu Pusat.
- Laporan saldo masuk dan keluar: kartu Saldo Entitas Wallet menampilkan saldo masuk, saldo keluar, terpakai untuk kelas, dan sisa per anak perusahaan, dengan Unduh laporan berisi rincian tiap transaksi. Tabel saldo per tahun di Log audit kini memisahkan Saldo masuk dan Saldo keluar untuk semua wallet.
- Admin Corpu Entitas punya kartu ringkasan Dana pembelajaran di atas Manajemen Wallet, seperti kartu Anggaran pembelajaran milik Pusat: jatah Individual Wallet pegawainya, saldo Entitas Wallet, terpakai, ditahan, sisa saldo, dan tombol Ubah saldo.
- Log audit mencatat pengajuan top up Individual Wallet: saat diajukan (menunggu, disetujui, atau ditolak) dan saat ditolak, dengan jenis aktivitas Pengajuan. Sebelumnya hanya top up yang disetujui yang tampil.
- Log audit menampilkan siapa yang menyetujui atau menolak top up, dan alasan penolakannya. Data contoh ditambah untuk PT Pelindo Multi Terminal: pembelian kursus dari Individual Wallet, pengajuan top up yang disetujui, ditolak, dan menunggu, serta pembayaran kelas dari Entitas Wallet.

### Perubahan

- Nama semua wallet dibuat otomatis, tanpa tahun: Corporate Wallet PT Pelabuhan Indonesia (Persero), Wallet Group [nama group], Wallet Entitas [nama entitas], dan Individual Wallet. Tiap pemilik hanya punya satu wallet; yang membedakan anggarannya adalah tahun anggaran. Wallet yang sudah ada ikut berganti nama.
- Group Wallet hanya untuk Group di Kantor Pusat PT Pelabuhan Indonesia. Pembagian Group Wallet di Setel anggaran kini berisi daftar Group itu, bukan Regional.
- Setel anggaran selalu untuk tahun berjalan; pilihan tahun dan rencana tahun depan dihapus. Di awal tahun semua saldo wallet kembali Rp 0 dan disetel lagi setelah SK anggaran pembelajaran turun.
- Penerima Individual Wallet dipilih dengan dua cara: Pilih manual lewat kotak pilihan yang menampilkan NIPP, nama, dan entitas; atau Unggah Excel dengan tombol Unduh format Excel. Hasil unggahan tampil sebagai pratinjau yang masih bisa dihapus atau ditambah.
- Entitas Wallet tidak lagi dibatasi total anggaran entitas. Admin Corpu Entitas menambah dan mengurangi saldo Entitas Wallet entitasnya kapan saja di tahun berjalan; Setel anggaran entitas dihapus.
- Tabel Wadah Wallet punya kolom Tahun di sebelah Jatah.
- Admin Corpu Entitas yang entitasnya belum punya Entitas Wallet juga bisa langsung klik Ubah saldo; wallet-nya dibuatkan otomatis dengan saldo Rp 0.
- Admin Corpu Pusat dan Superadmin bisa klik Ubah saldo untuk semua entitas di tab Saldo Entitas Wallet. Entitas yang belum punya Entitas Wallet dibuatkan otomatis dengan saldo Rp 0, lalu form Tambah dan Kurangi saldo langsung terbuka.
- Daftar Saldo Entitas Wallet pindah dari bagian atas halaman Manajemen Wallet ke tab baru Saldo Entitas Wallet, di sebelah tab Analitik. Tab ini punya saringan Entitas yang berlaku untuk tabel dan berkas Unduh laporan.
- Kartu Saldo Entitas Wallet punya tombol Ubah saldo per anak perusahaan yang langsung membuka form Tambah dan Kurangi saldo. Tombol Ubah wallet dihilangkan dari Entitas Wallet karena tidak ada isian yang bisa diubah.
- Top up Individual Wallet disetujui dua tahap. Pegawai PT Pelabuhan Indonesia: DH/GH, lalu Admin Corpu Pusat. Pegawai anak perusahaan dan turunannya: atasan, lalu Admin Corpu entitas. DH/GH dan atasan memutuskan di Tim Saya, tab Top up wallet. Menolak wajib diberi alasan, dan saldo baru bertambah setelah tahap akhir.

### Perbaikan

- Tombol Buat wallet tidak lagi tampil untuk Admin Corpu Entitas yang entitasnya sudah punya Entitas Wallet, karena tiap entitas hanya punya satu wallet dan form-nya selalu menolak.
- Di layar HP, tab Analitik pada Manajemen Wallet tidak lagi melebar ke samping karena tabel pemanfaatan Individual Wallet; tabelnya kini digeser di dalam kartunya.
- Pemberitahuan pengajuan top up yang masih di tahap pertama dikirim ke DH/GH atau atasan, bukan ke Admin Corpu.
- Minta top up dari halaman kursus kini hanya untuk Individual Wallet (pilihan Wallet grup dihapus) dan menjelaskan dua tahap persetujuannya.

## 1.32.0 — 15 Desember 2026

**Penerima Individual Wallet dipilih per NIPP**

### Baru

- Unggah daftar NIPP: berkas CSV atau TXT berisi satu NIPP per baris. Isi berkas menggantikan pilihan, dan NIPP yang tidak dikenali ditampilkan.

### Perubahan

- Di Setel anggaran, isian Jumlah pegawai diganti Pegawai penerima Individual Wallet. Admin Corpu Pusat memilih NIPP pegawai yang menerima saldo; jumlah orang dihitung dari pilihan itu.
- Hanya pegawai terpilih yang menerima saldo Individual Wallet. Bila daftar diubah di tahun berjalan, pegawai yang baru dipilih langsung menerima saldo dan sisa saldo pegawai yang tidak lagi dipilih ditarik.

## 1.31.0 — 15 Desember 2026

**Entitas Wallet untuk anak perusahaan**

### Baru

- Entitas Wallet: wallet milik satu anak perusahaan. Dibuat Admin Corpu entitas itu sendiri atau Admin Corpu Pusat, dan hanya berlaku untuk entitas pemiliknya: menjadi wallet pembayar kelas entitas itu, dan hanya pegawainya yang bisa mendaftar. Namanya dibuat otomatis, EW-[kode entitas]-[tahun].
- Anggaran Entitas Wallet di Manajemen Wallet. Setiap anak perusahaan menyetel total anggaran tahunannya sendiri, terpisah dari anggaran pembelajaran Pusat. Admin Corpu Entitas menyetel anggaran, membuat wallet, serta menambah, mengurangi, dan memindahkan saldo Entitas Wallet entitasnya. Admin Corpu Pusat bisa melakukan semuanya untuk semua entitas.
- Kelas bisa memakai metode pembayaran Entitas Wallet. Aturan isiannya sama dengan Group Wallet: Target Wajib Kelas tidak wajib, harga wajib diisi, dan peserta mendaftar sendiri lalu menunggu persetujuan.
- Pendaftaran ke kelas Entitas Wallet disetujui dua tahap: atasan peserta di Tim Saya, tab Pendaftaran kelas, lalu Admin Corpu entitas pemilik wallet di menu Persetujuan. Pegawai yang belum punya data atasan langsung ke Admin Corpu entitas.

### Perubahan

- Nama Corporate Wallet juga dibuat otomatis, CW-[tahun]. Corporate Wallet yang sudah ada ikut berganti nama, misalnya menjadi CW-2026. Nama Group Wallet tetap diketik sendiri.
- Admin wallet tidak lagi diisi di Manajemen Wallet. Untuk semua jenis wallet (Corporate, Group, dan Entitas), admin wallet diatur di menu Role Management pada modul TMS.
- Group Wallet kini hanya untuk grup di PT Pelabuhan Indonesia (Persero): Kantor Pusat dan Regional. Group Wallet lama milik anak perusahaan otomatis menjadi Entitas Wallet, dan bagian Group Wallet di anggaran Pusat tidak lagi dibagi ke anak perusahaan.
- Pembayaran kelas dari Entitas Wallet diputuskan Admin Corpu entitas pemilik wallet atau Admin Corpu Pusat. Pembayaran dari Corporate dan Group Wallet tetap diputuskan Admin Corpu Pusat.

## 1.30.0 — 14 Desember 2026

**Bagian Corporate Wallet dalam persen atau rupiah**

### Perubahan

- Di panel Setel anggaran pembelajaran, Bagian Corporate Wallet kini bisa diisi dalam persentase atau nominal rupiah. Hasilnya langsung terlihat: nominal untuk persentase, atau persentase untuk nominal, beserta sisa untuk Group Wallet. Nominal tidak boleh melebihi sisa anggaran setelah Individual Wallet.

## 1.29.2 — 10 Desember 2026

**Tombol Simpan draft dan label Kerjakan sendiri**

### Perubahan

- Di form kursus, kelas, dan kursus Qubisa, keterangan Tersimpan otomatis dan tombol Simpan dan keluar diganti satu tombol Simpan draft di sebelah Lanjut. Anda tetap di halaman yang sama setelah menyimpan.
- Baris Baru di Portaverse di Beranda peserta kini bernama Baru di Portaverse Learning.

### Perbaikan

- Pilihan Kerjakan sendiri di langkah Materi dan di isian Nama Subcon kini menyebut pembuat kursusnya: Admin Corpu, Superadmin, atau Vendor. Sebelumnya selalu tertulis Vendor.

## 1.29.1 — 10 Desember 2026

**Daftar kelas di Semua Kursus tertutup**

### Perubahan

- Kelas di Semua Kursus kini tertutup saat halaman dibuka. Klik panah di samping kursus untuk melihat kelasnya, atau nyalakan Tampilkan kelas untuk membuka semuanya.

## 1.29.0 — 10 Desember 2026

**Tambah sertifikat dan Sinkronisasi SAP untuk Admin Corpu**

### Baru

- Tombol Sinkronisasi di Semua sertifikat untuk Admin Corpu Pusat dan Entitas, menarik sertifikat dari SAP. Admin Entitas hanya menarik data entitasnya dan turunannya.
- Semua Kursus kini memuat semua kursus beserta kelasnya, termasuk yang masih pengajuan: Draft, Menunggu review, Perlu revisi, Ditolak, dan Dibatalkan. Draft Vendor yang belum dikirim tidak ikut tampil. Kelas tampil di bawah kursusnya dengan status dan materinya masing-masing.
- Filter Status kursus dan filter Kelas di Semua Kursus. Filter Kelas mencari pengajuan kelas baru atau kelas menurut status materinya.

### Perubahan

- Tambah sertifikat kembali tersedia sebagai satu tombol dengan tiga pilihan: Unggah sertifikat (data dibaca dari berkas), Isi manual, dan Klaim Learning Hour.
- Sertifikat tidak lagi harus terkait kelas di Portaverse. Pegawai langsung mengunggah berkasnya, dan kelas Portaverse hanya isian opsional. Admin Corpu juga bisa mengunggah sertifikat untuk pegawai tanpa memilih kelas. Learning Hour tidak bertambah; untuk itu pakai Klaim Learning Hour.
- Tab Sertifikat saya milik Admin Corpu kini sama dengan tab Sertifikat di Pengembangan Saya: kartu ringkasan dan tabel Riwayat kursus.
- Semua sertifikat punya satu baris berisi pencarian, Status, Kanal, Perusahaan, Periode, Sinkronisasi, dan Tambah sertifikat (berisi Buat sertifikat dan Unggah sertifikat). Nama karyawan dan nama kursus kini dicari dari satu kolom.
- Filter Periode di Sertifikat dan Semua sertifikat kini memakai pemilih periode yang sama dengan halaman lain: dua kalender dan pilihan cepat seperti Bulan ini atau Tahun ini. Sertifikat disaring menurut tanggal terbit, kapan pun masa berlakunya berakhir.
- Kategori template sertifikat kini hanya tiga: Kehadiran, Kelulusan, dan Sertifikasi. Template Pelatihan dipecah menjadi Kehadiran dan Kelulusan, Webinar menjadi Kehadiran, dan Kompetensi menjadi Sertifikasi.
- Semua Kursus punya status baru Materi belum siap. Kursus yang sudah disetujui tetapi belum punya kelas bermateri siap tidak lagi berstatus Terbit; statusnya menjadi Terbit setelah materi minimal satu kelas siap. Label yang sama tampil di detail kursus dan Kursus Saya milik Vendor.

### Perbaikan

- Sertifikat yang ditolak bisa diunggah ulang dengan nomor yang sama.

## 1.28.0 — 10 Desember 2026

**Analitik Katalog Qubisa dan penandatangan template sertifikat**

### Baru

- Katalog Qubisa punya analitik di atas daftar kursus: kursus yang dipakai, peserta, penagihan Qubisa, pendapatan, dan selisihnya, lengkap dengan pertumbuhan dibanding periode sebelumnya. Bisa disaring menurut periode, entitas, dan metode pembayaran.
- Grafiknya terbagi empat kelompok dan bisa disembunyikan: Keuangan, Peserta dan hasil, Kursus dan kelas, serta Kondisi katalog. Klik grafik atau baris tabel untuk melihat daftar pesertanya. Semua angka bisa diunduh lewat Unduh data.
- Admin Corpu Pusat melihat semua kursus Qubisa, Admin Corpu Entitas melihat entitasnya dan turunannya, dan Vendor melihat kursusnya sendiri. Riwayat Januari–November 2026 adalah data contoh yang hanya dipakai grafik ini.

### Perubahan

- Template sertifikat Versi 1: penandatangan diisi dengan Nama, NIPP, Jabatan, dan Instansi. Pada Input Manual isiannya diketik sendiri; bila dipilih dari data penandatangan, isiannya terisi otomatis. Tanda tangan selalu berupa QR Code, jadi unggah gambar tanda tangan dihapus.

## 1.27.0 — 10 Desember 2026

**Kursus Qubisa: pilih dari katalog, atur kelas, terima sertifikat**

### Baru

- Menu Katalog Qubisa untuk Admin Corpu Pusat, Admin Corpu Entitas, dan Vendor yang diberi izin. Kursus Qubisa tampil sebagai kartu dengan status Baru, Sedang disiapkan, Sudah terbit, Ada perubahan, atau Dihapus di Qubisa. Katalog diperbarui otomatis tiap hari dan bisa diperbarui sekarang.
- Menerbitkan kursus Qubisa cukup tiga langkah: tentang kursus, kelas dan jadwal, lalu periksa. Data dari Qubisa (judul, deskripsi, outline, jadwal, kuota) sudah terisi dan terkunci; trainer dan contact person tampil sebagai pratinjau. Pengelola hanya mengisi rumpun jabatan, memilih kelas yang dibuka, lalu mengatur target, metode pembayaran, harga peserta, sertifikat, dan kompetensi. Draft tersimpan otomatis.
- Admin Corpu langsung menerbitkan. Vendor mengajukan ke Admin Corpu, yang menyetujui, meminta revisi, atau menolak dari Antrean Review (bagian Kursus Qubisa dari Vendor).
- Peserta belajar di situs Qubisa, bukan di ruang belajar LMS. Halaman kelas berisi tombol Belajar di Qubisa dan tahapnya: terdaftar, belajar di Qubisa, sertifikat diterima. Peserta didaftarkan ke Qubisa saat mendaftar; pendaftaran yang ditolak atau dibatalkan dikirim sebagai pembatalan.
- Kursus Qubisa berbaur di Beranda, Jelajah, dan Kursus Saya dengan label Dibuat oleh Qubisa; label yang sama tampil di tabel Semua Kursus milik admin. Sertifikat dan learning hour dari Qubisa masuk ke Sertifikat Saya dengan kanal Qubisa.
- Di detail kursus Qubisa, pengelola mengubah jadwal, kuota, dan harga peserta tiap kelas. Jadwal baru dikirim ke Qubisa dan peserta terdaftar diberi tahu. Tab Peserta menampilkan status di Qubisa dan sertifikatnya, dengan Unggah manual bila hasil dari Qubisa tidak masuk.
- Perubahan di Qubisa ditandai, tidak langsung diterapkan: pengelola membandingkan data lama dan baru lalu memilih Terapkan. Kelas Qubisa yang belum dibuka bisa ditambahkan tanpa mengisi ulang data kursus. Kursus yang dihapus di Qubisa diberi peringatan supaya di-Freeze atau diarsipkan.
- Menu Integrasi Qubisa untuk Superadmin: koneksi Open API, tes koneksi, pengiriman yang gagal dengan Kirim ulang, data yang menunggu integrasi, dan riwayat. Ada simulasi perubahan dan penghapusan kursus di Qubisa untuk mencoba prototype.
- Master Vendor punya sakelar Boleh kelola kursus Qubisa. Evaluasi Level 3 bisa dinyalakan per kelas Qubisa; tahap pertamanya dihitung sejak sertifikat dari Qubisa diterima.
- Panduan dan Tanya Jawab kursus Qubisa untuk Peserta, Vendor, Admin Corpu, dan Superadmin.
- Label peran di kanan atas Panduan menjadi menu untuk pindah ke panduan peran lain.
- Form template sertifikat punya dua versi yang dipilih lewat drop down di kanan atas: Versi 1 berupa form isian berurutan dengan tombol Pratinjau, Versi 2 berupa editor kanvas. Isian tetap terbawa saat berpindah versi.

### Perubahan

- Pilihan Kompetensi di form kelas dikelompokkan menurut fungsi jabatan. Bila fungsi jabatan kursus atau kelas diisi, yang tampil hanya kompetensi fungsi itu dan kompetensi umum. Kompetensi juga bisa dicari lewat nama fungsinya.

### Perbaikan

- Tautan Panduan selalu membuka panduan peran yang dituju, walau peran aktif sudah berganti atau pengguna sudah keluar.
- Tombol "Coba langsung di aplikasi" menjalankan langkah sesuai artikel yang dibaca, sebagai peran panduan itu, tidak lagi membuka daftar tutorial.

## 1.26.0 — 10 Desember 2026

**Halaman masuk, aktivasi akun, dan registrasi undangan baru**

### Baru

- Halaman masuk Portaverse bergaya baru: form di kiri, peta dunia di kanan yang menyorot Indonesia, pelabuhan Pelindo, dan jalur ke simpul perdagangan dunia, dengan pesan visi dan strategi Pelindo yang berganti otomatis. Di ponsel peta tampil sebagai pita di atas form.
- Masuk memakai email dan kata sandi, lalu kode 6 digit yang dikirim ke email (berlaku 3 menit, 3 kali percobaan, kirim ulang setelah waktu habis). Tersedia juga Masuk dengan SSO Pelindo dan Ingat saya. Di prototype, email tidak benar-benar dikirim: kodenya ditampilkan di layar.
- Lupa kata sandi cukup dua tahap di kartu yang sama: isi email, buka tautan, lalu buat kata sandi baru. Pesan yang tampil sama untuk email terdaftar maupun tidak.
- Pendaftar yang masih ditinjau atau ditolak melihat statusnya saat mencoba masuk: tahap sekarang, siapa yang memeriksa, langkah berikutnya, dan alasan penolakan bila ada. Pengguna undangan yang belum menyelesaikan registrasi diarahkan ke form undangannya.
- Di User & Role Management, undangan yang sudah diisi berstatus Sudah registrasi dan undangan eksternal aktif bisa dibuka lewat Buka tautan registrasi. Detail Review Signup menampilkan asal pendaftaran, unit kerja, atasan, tanggal lahir, alamat, dan dokumen yang diunggah.

### Perubahan

- Aktivasi akun pegawai baru tampil dengan gaya baru tanpa mengubah alurnya: NIPP dicek ke MDM, verifikasi kode email, buat kata sandi, lalu unggah foto profil, foto KTP, dan SK. Pengajuan masuk ke Review Signup Superadmin.
- Registrasi undangan user eksternal tampil dengan gaya baru: nama dan email terisi dari undangan, lalu isi tanggal lahir, alamat, kata sandi, dan foto (opsional). Setelah dikirim, pendaftaran masuk ke Review Signup Superadmin. Tautan yang kedaluwarsa, sudah dipakai, atau tidak valid diberi penjelasan.
- Satu aturan kata sandi untuk masuk, aktivasi, undangan, dan lupa kata sandi: minimal 12 karakter, huruf kapital, angka, dan simbol, diperiksa langsung saat mengetik.
- Pilihan peran prototype pindah ke Pilih peran tanpa masuk (di daftar Akun contoh prototype pada halaman masuk, dan menu profil Coba sebagai peran lain). Keluar kini kembali ke halaman masuk.

## 1.25.0 — 9 Desember 2026

**Forum, penilaian essay, absensi, kelola peserta, kalender, dan profil mitra**

### Baru

- Forum diskusi di tiga tingkat: forum kursus (dibaca peserta semua kelasnya), forum kelas, dan forum per chapter. Peserta terdaftar dan penyelenggara (Admin Corpu, Vendor, Subcon kelas itu) bisa menulis dan membalas. Forum hanya bisa diisi selama kelas berjalan; setelah kelas selesai atau saat Freeze, forum tetap bisa dibaca. Penyelenggara bisa menyembunyikan tulisan dengan alasan, dan penulis diberi tahu saat tulisannya dibalas atau disembunyikan.
- Menu Penilaian Tes untuk Vendor dan Admin Corpu: daftar jawaban essay dan unggah file dari pre-test dan post-test yang perlu dinilai, diurutkan dari yang paling lama menunggu. Penilai mengisi poin per soal dan memilih nama trainer yang menilai. Nilai masih bisa diubah setelah disimpan.
- Absensi kelas per chapter untuk peserta dan trainer: Hadir, Izin, atau Tidak hadir beserta catatan. Chapter yang sudah diselesaikan peserta terisi Hadir otomatis dan bisa diubah. Ada di tab Peserta (Admin Corpu dan Vendor) dan di halaman kelas trainer.
- Kelola peserta kelas: Admin Corpu dan Vendor bisa menambah peserta, mengeluarkan peserta dengan alasan, dan memindahkan satu atau beberapa peserta ke kelas lain di kursus yang sama. Kelas tujuan harus masih berjalan atau belum mulai, tidak penuh, tidak Freeze, dan memakai metode pembayaran yang sama; peserta yang sudah terdaftar di kelas tujuan tidak ikut dipindah. Peserta dan pihak penyelenggara lain diberi tahu.
- Peserta yang ditambahkan ke kelas Group Wallet tetap menunggu persetujuan approver wallet lalu Admin Corpu, sama dengan pendaftaran biasa. Saldo Individual Wallet peserta yang dikeluarkan atau dipindahkan dikembalikan penuh, kecuali kelas yang sudah selesai.
- Impor chapter dan soal dari berkas CSV yang diisi di Excel. Unduh templatenya, isi, lalu unggah: tiap baris diperiksa dan ditampilkan dalam pratinjau beserta alasan baris yang ditolak sebelum apa pun disimpan. Chapter video dan berkas diimpor kerangkanya, isinya diunggah sesudahnya.
- Chapter bisa diduplikat tepat di bawahnya. Chapter dan tes (pre-test atau post-test) juga bisa disalin ke kelas lain di kursus yang sama lewat tombol Salin ke kelas lain.
- Kalender Pembelajaran untuk Admin Corpu dan Vendor: jadwal kelas mulai dan selesai, tutup pendaftaran, tenggat Evaluasi Level 3, dan masa berlaku Vendor dalam satu kalender bulanan. Bisa disaring per Vendor, entitas, dan metode kelas, dan tiap agenda menaut ke halamannya.
- Atur pengingat (di Kalender, untuk Admin Corpu Pusat dan Superadmin): pengingat otomatis seperti kelas akan dimulai, kelas akan berakhir, batas kursus wajib, materi belum siap, dan Evaluasi Level 3 belum diisi bisa diatur harinya (1 sampai 90 hari) atau dimatikan. Tanpa perubahan, pengingat berjalan seperti sebelumnya.
- Halaman kursus peserta punya daftar ulasan: rata-rata, sebaran bintang yang bisa diklik untuk menyaring, urutan terbaru atau terlama, dan Muat lagi. Yang tampil nama dan entitas peserta, tanpa NIPP.
- Profil Vendor dan Profil Subcon: logo, tentang perusahaan, galeri, dokumen, dan kontak, diisi sendiri oleh Vendor atau Subcon. Admin Corpu dan Vendor membuka profil ini dari menu Mitra.
- Evaluasi mitra di profil: Admin Corpu menilai Vendor dan Vendor menilai Subcon miliknya dengan 11 pertanyaan skala 1 sampai 5, satu evaluasi per bulan. Nilai di profil adalah rata-rata 12 bulan terakhir, dan riwayatnya tetap tersimpan.
- Dashboard Subcon: pemasukan dari kelas yang materinya disusun Subcon (berjalan atau selesai, menunggu, dan batal), grafik per bulan, ringkasan pengadaan dari pengajuan sampai terbit, serta daftar Kursus Diajukan. Bisa disaring per tahun dan bulan, lalu diunduh.
- Klaim Learning Hour kursus eksternal masuk ke alur Tambah sertifikat: pegawai mengisi data kursus, sertifikat, dan flyer. LH baru ditambahkan setelah Admin Corpu menerima klaim, dan Admin boleh mengoreksi jumlah jamnya. Klaim yang ditolak bisa diperbaiki dan dikirim ulang, dengan riwayat penolakan tetap terlihat.
- Saat menerima klaim LH, Admin Corpu mengisi kompetensi terkait, tipe pelatihan, dan sumber pelatihan (Pelindo atau Non-Pelindo; Workshop selalu Non-Pelindo). Penolakan wajib diberi alasan minimal 10 huruf.
- Dashboard Tim Saya punya kartu Group Wallet untuk atasan yang menjadi approver wallet: saldo, dana ditahan, dana tersedia, dan riwayat transaksi per bulan. Kartu ini hanya untuk dilihat; persetujuan tetap di menu Persetujuan.

### Perubahan

- Peserta yang mengirim jawaban essay atau unggah file melihat status Menunggu penilaian. Nilai dan sertifikat keluar setelah jawabannya dinilai, dan selama menunggu peserta tidak dihitung belum lulus di laporan.
- Keterangan soal essay dan unggah file di editor soal kini menyebut penilainya (Vendor atau Admin Corpu), dan isian poinnya bernama Poin maksimal.

## 1.24.0 — 9 Desember 2026

**Video materi dikompres otomatis sebelum diunggah**

### Baru

- Selama video materi diproses tampil persentase, perkiraan sisa waktu, dan tombol Batal. Keterangan berkas menampilkan ukuran sebelum dan sesudah kompres serta resolusinya.
- Proses video materi tetap berjalan saat Anda pindah ke chapter lain, dan beberapa chapter bisa diproses sekaligus. Daftar chapter menampilkan persentasenya, dan ada pemberitahuan saat video selesai atau gagal. Keluar dari halaman materi saat video masih diproses meminta konfirmasi lebih dulu.
- Pengembangan Saya punya tab General di sebelah Rekomendasi. Isinya kursus terbit yang tidak termasuk mandatori, fundamental, atau rekomendasi Anda, dengan filter status dan filter rumpun bila kursusnya dari beberapa rumpun.
- Dashboard Pengembangan Saya punya grafik pai Kursus per kategori: jumlah kursus yang pernah Anda ambil menurut Mandatori, Fundamental, Rekomendasi, dan General. Klik salah satu kategori untuk membuka daftar kursus dan kelas yang Anda ikuti di kategori itu, lengkap dengan status dan tombol untuk membukanya. Unduhan Kursus saya mendapat kolom Kategori.
- Dashboard Tim Saya punya grafik pai Kursus per kategori untuk bawahan Anda. Klik salah satu kategori untuk melihat kursus dan kelas yang diikuti tiap bawahan beserta statusnya; grafik mengikuti pilihan bawahan. Unduhan Kursus bawahan mendapat kolom Kategori.
- Semua Kursus (Admin Corpu) punya dashboard di atas tabel: jumlah kursus Terbit, Freeze, dan Diarsipkan, jumlah kelas, peserta, dan materi yang belum siap, serta grafik kursus per status, rumpun jabatan, dan penyelenggara. Klik kartu atau status di grafik untuk menyaring tabel; grafik bisa disembunyikan.
- Kursus dan kelas bisa di-Freeze (ditutup sementara) atau diarsipkan langsung dari tabel Semua Kursus lewat tombol titik tiga, juga dari halaman detail kursus. Keduanya meminta alasan, yang dikirim ke Vendor penyelenggara dan tercatat di riwayat.
- Selama Freeze, kursus atau kelas hilang dari katalog dan tidak bisa didaftari. Peserta yang sudah terdaftar tetap bisa belajar sampai selesai.
- Saat kelas terbit diubah, harga katalog baru hanya berlaku untuk pendaftar berikutnya. Bila wallet pembayar atau Harga Vendor diubah, permintaan pembayaran lama dibatalkan dan yang baru dikirim ke approver. Bila pembayaran lama sudah disetujui, saldo yang sudah dipotong dikembalikan ke wallet lama dan tercatat sebagai Pengembalian. Metode pembayaran terkunci bila kelas sudah punya peserta.
- Kelas yang sudah selesai tidak mengembalikan saldo wallet: bila pembayarannya sudah dipotong, jadwal, metode pembayaran, wallet pembayar, dan Harga Vendor terkunci. Data lain tetap bisa diubah.
- Selama kursus Freeze, tidak ada kelas baru di kursus itu. Vendor dan Subcon tidak bisa mengajukan kelas (tombol Ajukan kelas baru nonaktif), Admin Corpu tidak bisa menambah atau menerbitkan kelas (tombol Tambah kelas nonaktif), dan pengajuan kelas yang menunggu review baru bisa disetujui setelah kursus diaktifkan kembali. Draft yang sudah ada tetap tersimpan.
- Peserta yang sedang mengikuti kelas atau menunggu persetujuan mendapat notifikasi saat jadwal atau lokasi kelasnya diubah, lengkap dengan jadwal atau tempat yang baru.
- Antrean Review bisa disaring menurut jenis pengajuan (Kursus baru atau Kelas baru) dan periode tanggal dikirim, dengan tombol Hapus filter. Tabelnya mendapat kolom Dikirim di sebelah Diperbarui.

### Perubahan

- Unggah video materi chapter kini memakai proses yang sama dengan video singkat: video diperiksa, dikompres otomatis di perangkat, lalu diunggah. Berkas asli boleh sampai 2 GB (sebelumnya 500 MB tanpa kompres).
- Resolusi dan durasi video materi tidak diubah. Hasil kompres diusahakan di bawah 100 MB dan paling besar 200 MB selama gambar masih tajam; video panjang (misalnya kelas 2 sampai 5 jam) boleh lebih besar supaya gambar tidak pecah. Video yang sudah hemat dikirim apa adanya.
- Tab Mandatori, Fundamental, Rekomendasi, dan General kini memisahkan kursus menjadi dua bagian, Belum Anda ambil dan Sudah Anda ambil, dengan jumlah masing-masing dan filter Keikutsertaan.
- Di Riwayat kursus (Pengembangan Saya, tab Sertifikat), tombol Unggah sertifikat keahlian dan Tambah pelatihan luar LMS digabung menjadi satu tombol Tambah sertifikat dengan dua pilihan.
- Baris Rekomendasi untuk Anda dikeluarkan dari Beranda peserta, karena daftarnya sudah ada di Pengembangan Saya, tab Rekomendasi.
- Di Jelajah kursus, filter organisasi, metode, dan sertifikat dikeluarkan. Tersisa rumpun jabatan, fungsi jabatan, harga, dan urutan dalam satu baris; penyelenggara tetap bisa dicari lewat kotak pencarian.
- Di Beranda peserta, baris Video singkat pindah ke tepat di bawah Analitik Anda.
- Kelas yang sudah terbit bisa diubah Admin Corpu langsung lewat tombol Ubah di tab Kelas, tanpa harus Freeze dulu: data kelas, jadwal, peserta target, trainer, harga, dan pembayaran. Perubahan langsung berlaku dan Vendor penyelenggara mendapat notifikasi. Kelas yang diarsipkan harus dipulihkan dulu.
- Cakupan Admin untuk kursus dan kelas terbit (termasuk buatan Vendor) kini dijaga di semua aksi: Admin Corpu Pusat mengelola semua kursus; Admin Corpu Entitas hanya kursus entitasnya dan anak perusahaannya. Kursus entitas lain yang dibuka lewat tautan langsung menampilkan penjelasan dan tidak bisa diubah, di-freeze, atau diarsipkan.
- Vendor melihat tanda Freeze dan alasannya di Kursus Saya. Panduan dan Tanya Jawab Admin Corpu menjelaskan beda Freeze dengan Arsipkan.
- Panduan dan Tanya Jawab Admin Corpu menjelaskan beda Antrean Review dengan Tugas Saya serta cara menyaring Antrean Review. Panduan Jelajah kursus dan Sertifikat peserta disesuaikan dengan tampilan terbaru.

### Perbaikan

- Di layar Kelas selesai, pratinjau sertifikat tidak lagi keluar dari kartunya di layar sempit, dan kartu sertifikat yang belum didapat rata tengah.
- Halaman Tim Saya tidak lagi bisa digeser ke samping di layar lebar; penyebabnya grafik Perkembangan nilai Evaluasi Level 3.
- Kartu ringkasan sertifikat (Total, Aktif, Segera kadaluarsa, Kadaluarsa) kini sejajar walau judulnya dua baris.

## 1.23.0 — 9 Desember 2026

**Video singkat di Beranda peserta**

### Baru

- Baris "Video singkat" di Beranda peserta menggantikan baris "Belajar singkat": ulasan peserta, info kelas, pengumuman, dan video lain berdurasi maksimal 1 menit. Halaman Video menampilkan semuanya dan memutarnya satu per satu.
- Peserta bisa membuat video ulasan untuk kelas yang sudah selesai, satu ulasan per kelas. Ulasan tampil untuk pegawai di entitas dan rumpun jabatan yang sama selama 6 bulan.
- Menu Video Singkat untuk Admin Corpu (di bawah Kursus dan Kelas) dan Vendor: tambah video, atur sasaran entitas dan rumpun jabatan, atur masa tayang, dan sematkan sampai 3 video di depan. Admin Corpu bisa menonaktifkan video yang tidak sesuai dengan alasan.
- Video langsung tayang tanpa menunggu persetujuan. Pengirim wajib menyatakan semua orang di video sudah memberi izin, dan Admin Corpu mendapat pemberitahuan setiap ada video baru dari Vendor atau peserta.
- Video dikompres otomatis di perangkat sebelum diunggah: berkas asli sampai 1 GB menjadi maksimal 50 MB tanpa mengubah resolusi (termasuk 4K). Video yang sudah kecil dikirim apa adanya. Selama proses tampil persentase, perkiraan sisa waktu, dan tombol Batal.

## 1.22.0 — 9 Desember 2026

**Manajemen Kompetensi dengan pemetaan ke fungsi jabatan**

### Baru

- Menu Kompetensi untuk Admin Corpu dan Superadmin: daftar kompetensi beserta kode, klasifikasi (Inti, Kepemimpinan, Teknis Generik, Teknis Spesifik), kelompok, definisi, indikator per level, dan jumlah kelas yang memakainya. Bisa dicari, disaring per klasifikasi, kelompok, rumpun, atau status, dan diunduh.
- Setiap kompetensi dipetakan ke satu atau lebih fungsi jabatan; rumpun jabatan terisi otomatis dari fungsinya. Kompetensi Inti dan Kepemimpinan bisa ditandai "Berlaku untuk semua fungsi jabatan". Kompetensi yang belum punya fungsi ditandai "Belum dipetakan".
- Tab Pemetaan Fungsi Jabatan: pilih fungsi jabatan per rumpun, lalu tambah atau lepas beberapa kompetensi sekaligus.
- Tambah dan ubah kompetensi dalam satu panel, termasuk membuat kelompok baru langsung dari isian kelompok. Kompetensi yang tidak dipakai lagi diarsipkan, bukan dihapus. Ganti nama kompetensi ikut memperbarui kelas yang memakainya.

### Perubahan

- Admin Corpu Entitas bisa melihat dan mengunduh daftar kompetensi, tetapi perubahan diatur Admin Corpu Pusat.
- Isian Kompetensi di form kelas kini mendahulukan kompetensi yang sesuai fungsi jabatan kursus dan kelas, lalu kompetensi umum. Bila memilih kompetensi untuk fungsi lain, ada tombol untuk menambahkan fungsi dan rumpunnya ke kelas.
- Bagian "Jelajah per rumpun jabatan" di Beranda peserta kini menampilkan semua rumpun sekaligus dalam kisi, tanpa perlu digeser dan tanpa tombol "Lihat semua".

### Perbaikan

- Tanggal di nama file unduhan (Unduh data di dashboard dan analitik, serta Laporan) kini mengikuti tanggal setempat. Sebelumnya file yang diunduh antara pukul 00.00 dan 07.00 WIB tertulis tanggal kemarin.
- Status sertifikat (Kadaluarsa, Segera kadaluarsa) dan pengecekan tanggal mulai kelas kini memakai tanggal setempat. Sebelumnya antara pukul 00.00 dan 07.00 WIB sertifikat yang habis kemarin belum terbaca kadaluarsa, dan tanggal mulai kemarin masih diterima.

## 1.21.0 — 8 Desember 2026

**Analitik dengan grafik beragam dan unduh data di setiap dashboard**

### Baru

- Setiap halaman dashboard dan analitik punya tombol "Unduh data": Dashboard LMS, Analitik sertifikat, Analitik wallet, Dashboard Tiket, Dashboard Tim Saya, Beranda peserta, dan Pengembangan Saya. Centang data yang ingin diunduh (atau "Pilih semua"), pilih Excel atau CSV, dan semuanya masuk ke satu file. Isi file mengikuti periode dan saringan yang sedang dipakai. Daftar rincian di Analitik sertifikat dan wallet punya "Unduh daftar ini".
- Beranda peserta punya baris "Analitik Anda": kursus yang diambil tahun ini per bulan, saldo Individual Wallet yang terpakai dan sisanya, serta sertifikat yang akan kadaluarsa dalam 12 bulan ke depan.
- Dashboard Pengembangan Saya bertambah grafik: Kursus per bulan menurut status (batang atau garis, tahun bisa digeser), Jam belajar per bulan beserta akumulasinya, Asal kursus, Metode belajar, Status sertifikat, Bidang yang Anda pelajari (per rumpun), Saldo Individual Wallet per bulan, dan Kursus yang akan berakhir per bulan. Jam belajar per rumpun kini berupa donat.
- Tim Saya punya tab Dashboard sebagai tab pertama: hal yang perlu perhatian, perkembangan nilai Evaluasi Level 3 per tahap, status penilaian, kursus per bawahan, kursus wajib tim, kursus tim per bulan, serta jam belajar dan sertifikat tiap bawahan. Bisa disaring ke satu bawahan.

### Perubahan

- Tab Jabatan dan Kompetensi di Pengembangan Saya diganti tiga tab kategori kursus: Mandatori (sesuai rumpun dan fungsi jabatan, PICA, penugasan dan Target Wajib Kelas), Fundamental (ditetapkan Admin Corpu), dan Rekomendasi (aspirasi karier, lalu rumpun sama dengan fungsi berbeda; bisa disaring ke rumpun lain). Kursus tampil sebagai kartu seperti di Beranda, dengan saringan status. Tautan lama membuka tab yang sesuai.
- Tab Sertifikat di Pengembangan Saya kini berupa riwayat kursus semua tahun: sertifikat tampil di baris kursusnya, sedangkan pelatihan luar LMS dan data SAP menjadi baris sendiri. Kartu ringkasan di atas menyaring baris, dan sumber serta status dipilih lewat dropdown. Riwayat kursus di tab Dashboard hanya menampilkan tahun berjalan.
- Grafik Dashboard LMS dibuat beragam: Partisipasi per bulan berupa garis (bisa diganti ke Learning Hours), Corong pembelajaran, meteran penilaian skala 1–5, donat Kelulusan post-test, donat Status kelas, pai Metode belajar, dan donat biaya per jenis wallet. Rata-rata nilai Evaluasi Level 3 per tahap berupa garis, ditambah donat Status penilaian.
- Analitik sertifikat disusun ulang: kartu ringkas, donat Status masa berlaku, Jadwal kadaluarsa per tahun atau 12 bulan ke depan, Sertifikat terbit per bulan menurut sumber, donat Sumber, pai Jenis, serta sebaran per entitas, organisasi, rumpun, fungsi, dan kursus yang ditumpuk menurut status. Unggahan yang belum disetujui dipisah dari masa berlaku, dan sertifikat tanpa tanggal berakhir dihitung berlaku seumur hidup.
- Analitik wallet: grafik bulanan menampilkan Akumulasi (setelah pengembalian), Terpakai, Pengembalian dana, dan Ditahan sebagai garis terpisah, dengan keterangan bulan dan jumlah pengembalian, sehingga jelas mengapa akumulasi bisa turun. Kursus yang seluruh pembayarannya sudah dikembalikan (Rp 0) tidak masuk daftar kursus terbesar.
- Layar pilih minat tidak lagi muncul sendiri saat LMS dibuka. Layar itu hanya dibuka dari tombol "Pilih minat" atau "Ubah minat" di Beranda, atau menu akun "Minat saya"; tombol "Lewati" diganti "Batal".
- Beranda peserta: kartu "Jabatan Anda" diganti "Kursus ditugaskan" (jumlah yang belum selesai dan batas waktu terdekat), "Lanjutkan belajar" hanya berisi kursus yang sedang diikuti, dan jam belajar hanya menghitung tahun berjalan. Label jam belajar di bilah atas peserta dihapus karena sudah ada di Beranda.
- Data contoh ditambah supaya grafik terisi: riwayat kursus peserta sepanjang tahun dengan berbagai status (termasuk dua kursus di 2025), dan 15 sertifikat SAP yang berakhir Januari–November 2027.
- Bagian bawah Beranda Portaverse diringkas: deskripsi panjang dan alamat Kantor Pusat dihapus.

## 1.20.0 — 7 Desember 2026

**Beranda Portaverse baru dengan kartu modul**

### Baru

- Halaman awal prototype kini Beranda Portaverse: sapaan dan profil pegawai, pengingat yang bergeser otomatis, Statistik Penting, Agenda, Pemberitahuan, dan Proses Kursus.
- Kotak "Cari modul" di bilah atas meredupkan kartu yang tidak cocok; bila hanya satu modul cocok, tekan Enter untuk langsung membukanya.
- Agenda berupa kalender bulanan: titik berwarna per jenis agenda (Pribadi, Komunitas, Learning), klik tanggal untuk melihat agendanya, klik label jenis untuk menyembunyikannya, dan "Buat Agenda" untuk menambah agenda pribadi. Agenda Learning diambil dari jadwal kelas yang diikuti.

### Perubahan

- Modul Portaverse (KMS, LMS, TMS, IMS, CMS, PMS, EM) tampil sebagai kartu berisi ikon dan nama modul saja, tanpa daftar menu di dalamnya. Klik kartu langsung masuk ke modul: LMS membuka Beranda peserta; modul lain belum ada di prototype dan menampilkan penjelasan singkat.
- Pemilih peran pindah ke alamat /masuk (dibuka dari menu profil "Coba sebagai peran lain" atau tombol Keluar) dan punya tautan kembali ke Beranda Portaverse. Menu Portaverse Apps di LMS kini punya "Beranda Portaverse".

## 1.19.0 — 3 Desember 2026

**Pengajuan kursus dan kelas dari portofolio Subcon**

### Baru

- Form pengajuan Subcon satu halaman dengan draft tersimpan otomatis, jumlah isian wajib yang belum lengkap, dan status yang selalu terlihat: Draft, Di Vendor, Perlu perbaikan, Di Admin Corpu, Terbit.
- Riwayat kursus dan Riwayat Individual Wallet di Pengembangan Saya kini punya filter periode (dengan pilihan cepat Bulan ini, Triwulan ini, Tahun ini, dan lainnya) dan halaman per 10 baris. Riwayat kursus memakai jadwal kelas yang beririsan dengan periode; Riwayat Wallet memakai tanggal transaksi. Jumlah di tiap status ikut periode yang dipilih.
- Riwayat Versi punya pilihan versi untuk melihat perubahan satu versi saja, dan tombol "Lihat versi" yang membuka halaman yang sama di versi itu pada tab baru (alamat /[versi]/[halaman], mis. /1.18.0/belajar). Tampilan tersedia untuk 1.10.0, 1.11.0, 1.12.0, dan 1.12.1–1.18.0 (satu rilis); data contoh tiap versi terpisah.
- Evaluasi Level 3 di Tim Saya kini punya filter status, tahap, dan periode jadwal penilaian, serta tombol "Hapus filter". Kartu status di atas tetap bisa diklik dan selaras dengan filter status.

### Perubahan

- Portofolio Subcon kini punya dua tab: Kursus terbit dan Pengajuan. Subcon bisa mengajukan kursus baru beserta minimal satu kelas, atau kelas baru untuk kursus terbit miliknya (tombol "Ajukan kelas baru" di setiap kursus). Data kursus diwariskan, tidak perlu diisi ulang.
- Vendor menerima pengajuan Subcon di Tugas Saya. "Proses jadi pengajuan" membuat draft berisi kursus, kelas, Harga Subcon, dan Subcon sebagai penyusun materi; Vendor melengkapi harga, jadwal, dan pembayaran lalu mengirim ke Admin Corpu. "Kembalikan ke Subcon" meminta perbaikan dengan catatan.
- Kelas portofolio lepas dan tab Usulan kursus diganti alur pengajuan baru. Data lama dipindah menjadi draft pengajuan. Tombol "Dari portofolio Subcon" di langkah Kelas dan jadwal dihapus.
- Tab SPPD dan Permintaan role di Tim Saya disembunyikan sementara. Tautan lama ke kedua tab membuka tab Evaluasi Level 3.
- Jam belajar per rumpun jabatan kini menampilkan jam yang sudah dijalani dari total durasi kursus yang diikuti (mis. "1,3 jam / 4,0 jam"), dan batangnya menunjukkan persentase tersebut.
- Kartu "Kursus selesai" di Dashboard Pengembangan Saya bisa diklik dan langsung menggulir ke Riwayat kursus.
- Tab "Kursus untuk Anda" di Pengembangan Saya digabung ke tab Kompetensi: daftar kursus Wajib, Fundamental, dan rekomendasi kini tampil di bawah kompetensi. Tautan lama dan pengingat kursus wajib di Beranda membuka tab Kompetensi.
- Kartu "Hasil tes" (perbandingan pre-test dan post-test per kursus) dan ubin "Peningkatan nilai" di Pengembangan Saya peserta dihapus.
- Bagian "Kursus dan kelas pilihan" di Beranda peserta diganti "Jelajah per rumpun jabatan": kartu bergaya banner untuk 12 rumpun jabatan (jumlah kursus atau "Belum ada kursus", dan tanda "Rumpun Anda") dalam satu baris yang bisa digeser seperti baris lain; "Lihat semua" menampilkan semua rumpun sekaligus, "Ringkas" mengembalikannya. Daftar rumpun di bawah halaman dihapus karena sudah dipindah ke atas.
- Rumpun jabatan Satuan Pengawas Intern (tb_jobfam id 0) ditambahkan, jadi daftar rumpun kini 12 sesuai database.
- Kotak pencarian di sapaan Beranda peserta dihapus. Kursus tetap bisa dicari di halaman Jelajah, yang dibuka lewat chip minat, "Lihat semua", atau kartu rumpun jabatan.

### Perbaikan

- Tabel Bawahan di Tim Saya tidak lagi keluar dari kartunya di layar sedang; tabel bisa digeser ke samping, dan di ponsel tetap tampil sebagai kartu per bawahan.
- Tab di Pengembangan Saya kini bergaya sama dengan Tim Saya: kotak tab dengan tab yang sedang dibuka bertanda jelas.
- Saringan Dashboard LMS tidak lagi menimpa bilah atas saat halaman digulir.

## 1.18.0 — 3 Desember 2026

**Aturan kelas per metode pembayaran, Fundamental per kelas, rekomendasi dari aspirasi**

### Baru

- Fundamental diatur per kelas: centang "Jadikan kelas Fundamental" di dialog Setujui dan terbitkan, atau tombol "Jadikan Fundamental" di detail kursus. Atur Rekomendasi meminta pilihan kelas untuk daftar Fundamental.

### Perubahan

- Isian kelas mengikuti metode pembayaran. Corporate Wallet: Target Wajib Kelas wajib, harga Subcon dan katalog terkunci Rp 0, Harga Vendor tetap diisi. Individual dan Group Wallet: Target Wajib Kelas tidak wajib, harga Subcon, Vendor, dan katalog wajib diisi. Aturan lama "ada target berarti tidak bisa Individual Wallet" dihapus.
- Pendaftaran kelas Group Wallet disetujui dua tahap: approver GH/DH pemilik wallet, lalu Admin Corpu entitas kursus. Tombol peserta menjadi "Ajukan pendaftaran", dan halaman Persetujuan menampilkan tahap ke berapa serta tahap yang sudah disetujui.
- Pembatalan otomatis hanya untuk kelas Individual Wallet dan dicek H-1 sebelum kelas mulai (bukan saat penjualan ditutup). Tanggal penutupan penjualan tetap diatur Vendor. Kelas Group dan Corporate Wallet tidak dibatalkan otomatis.
- Isian Gambar kelas menyebutkan ukuran yang disarankan (1600 × 800 piksel, rasio 2:1, minimal 800 × 400) dan memberi peringatan bila gambar terlalu kecil, terlalu tinggi, atau terlalu lebar sehingga akan terpotong. Pratinjau gambar memakai rasio kartu kursus.
- Kelas Corporate Wallet dengan Target Wajib Kelas: peserta minimum otomatis 1 (sebelumnya sama dengan jumlah peserta wajib); peserta maksimum tetap sama dengan jumlah peserta wajib.
- Kotak centang "Tanpa batas maksimum peserta" ada di bawah Peserta maksimum dan berlaku untuk semua kelas Individual Wallet (sebelumnya hanya Belajar mandiri gratis). Hanya peserta maksimum yang dihapus; peserta minimum, tanggal tutup penjualan, dan pembatalan H-1 tetap berlaku.
- Rekomendasi peserta kini mendahulukan kursus sesuai aspirasi karier dari profil Talent (ECA/SUCA/MACA dan rumpun yang diminati), lalu kursus rumpun sama dengan fungsi berbeda.

## 1.17.0 — 2 Desember 2026

**Tindak lanjut rapat review 1 Desember (gelombang 3)**

### Baru

- Kelas punya isian "Penjualan ditutup" (bawaan 7 hari sebelum mulai). Penjualan dibuka sejak kelas terbit sampai tanggal itu. Bila pendaftar kurang dari peserta minimum, kelas batal otomatis: pendaftaran dibatalkan, saldo Individual Wallet dikembalikan, dan peserta, Vendor, serta Admin Corpu mendapat notifikasi.
- Pilihan "Tanpa batas peserta" untuk kelas Belajar mandiri (OSL) yang gratis dengan Individual Wallet: tanpa peserta minimum, maksimum, dan tanggal tutup penjualan.

### Perubahan

- Detail kursus peserta menampilkan "Dijual sampai … · butuh minimal N peserta, saat ini M". Kelas yang ditutup atau dibatalkan tidak bisa didaftari, ditandai "Penjualan ditutup" atau "Dibatalkan", dan peserta yang terdampak melihat keterangan pengembalian saldo.
- Daftar kelas Vendor dan detail kursus Admin menandai kelas yang "Dibatalkan otomatis". Kelas tanpa batas peserta tidak dihitung dalam keterisian kursi di Dashboard LMS.

## 1.16.0 — 2 Desember 2026

**Tindak lanjut rapat review 1 Desember (gelombang 2)**

### Baru

- Pengembangan Saya punya tab "Kursus untuk Anda": daftar Wajib (Penugasan, Sesuai jabatan, PICA) dan Fundamental, lengkap dengan status belajar dan batas waktu.

### Perubahan

- Beranda peserta: baris "Wajib untuk Anda" diganti kartu pengingat jumlah kursus wajib dan fundamental yang belum selesai. Baris "Untuk jabatan Anda" diganti "Rekomendasi untuk rumpun Anda" (rumpun sama, fungsi berbeda).
- Kursus Wajib sesuai jabatan (rumpun dan fungsi sama) dan Rekomendasi rumpun kini dihitung otomatis. Daftar manual Kemampuan saat ini, Kompetensi Anda, dan Kemampuan masa depan dihapus dari Atur Rekomendasi; Penugasan, PICA, dan Fundamental tetap diatur Admin Corpu.
- Kursus penugasan (kelas dengan Target Wajib Kelas) tidak bisa dibeli atau diikuti pegawai lain. Bila akses publik Ya, pegawai lain hanya melihatnya dengan tanda "Khusus peserta penugasan"; tombol "Ajukan ikut" dihapus. Peserta minimum dan maksimum otomatis sama dengan jumlah peserta wajib, tanpa persetujuan admin.

## 1.15.0 — 2 Desember 2026

**Tindak lanjut rapat review 1 Desember (gelombang 1)**

### Perubahan

- Nama menu "Manajemen Trainer" menjadi "Trainer", dan "Perkembangan Saya" menjadi "Pengembangan Saya" (termasuk panduan dan tanya jawab).
- Kategori kelas tinggal tiga: Pelatihan, Sertifikasi, Workshop. Kelas lama berkategori Seminar menjadi Workshop, Penjenjangan menjadi Pelatihan. Metode kelas diberi keterangan "Belajar mandiri (OSL)" dan "Online tatap maya (live)".
- Pembayaran kelas dari Group Wallet Kantor Pusat (PT Pelabuhan Indonesia) langsung diputuskan Admin Wallet Corpu Pusat, tanpa GH/DH. Group Wallet anak usaha tetap cukup satu approver GH atau DH.
- Permintaan kursus Admin ke Vendor: wallet pembayar hanya bisa dipilih dari wallet entitas peminta (terpilih otomatis bila hanya satu), sehingga tagihan masuk ke entitas yang meminta. Target Wajib Kelas tetap boleh dari entitas lain. Detail permintaan menampilkan "Tagihan ke", dan Vendor tidak bisa mengganti wallet itu.

## 1.14.0 — 2 Desember 2026

**Tindak lanjut UAT Manajemen Sertifikat**

### Baru

- Unduh Excel kini bisa memilih kolom: No, Nama, NIPP, Jabatan, Unit kerja, Entitas, Status pekerja, Nama sertifikat, Tanggal terbit, Tanggal berakhir, Status sertifikat, Sumber.
- "Unggah sertifikat" untuk sertifikat keahlian (BNSP/LSP) hasil kelas Portaverse: pilih kelas (dan peserta untuk Vendor/Admin), unggah berkas, lalu nama, nomor, dan tanggal terisi otomatis dari berkas untuk diperiksa. Masa berlaku 3 atau 5 tahun dengan tanggal berakhir dihitung otomatis. Nama yang berbeda dengan peserta diberi peringatan. Unggahan peserta disetujui Admin Corpu; unggahan Vendor/Admin langsung tercatat. Tidak menambah Learning Hour.
- Desain resmi template baru memakai huruf modern (Plus Jakarta Sans) dan pernyataan keabsahan: "Dokumen digital ini merupakan sertifikat yang valid dan terverifikasi, dikeluarkan oleh [penyelenggara]". Masa aktif template ditandai opsional.

### Perubahan

- Halaman Sertifikat (Admin Corpu, Vendor, Subcon) dibuka di Ringkasan: kartu Total dan Segera kadaluarsa (klik untuk rincian per sertifikat dan per status pekerja), analitik, dan rekap kadaluarsa Desember. Semua sertifikat, Template, dan Sertifikat saya dibuka dari kartu "Buka"; tab di atas dihapus.
- Semua sertifikat: pencarian diganti dua isian, Nama karyawan dan Nama kursus atau sertifikat. Pegawai yang sudah pensiun atau resign diberi tanda.
- "Tambah sertifikat luar LMS" menjadi "Tambah sertifikat", khusus pelatihan mandiri di luar Portaverse; LH dihitung di tahun sertifikat terbit.
- Template sertifikat: Admin Corpu Entitas dan Vendor hanya bisa mengubah logo, penandatangan, dan footer; bagian lain terkunci mengikuti desain resmi. Admin Corpu Pusat tetap bisa mengubah semua, dengan pengingat bahwa perubahan hanya berlaku untuk sertifikat baru.

## 1.13.0 — 2 Desember 2026

**Tutorial singkat per peran**

### Baru

- Tutorial singkat langkah demi langkah di layar untuk setiap peran: menyorot tombol, atau seluruh kartu/bagian (judul beserta isinya), berpindah halaman sendiri, dengan tombol Kembali, Lanjut, dan Selesai.
- Peserta: membeli kursus, melanjutkan kursus, pengembangan diri. Atasan: ditambah Tim Saya. Admin Corpu Pusat dan Entitas: pembuatan kursus, persetujuan, laporan. Vendor: pengajuan kursus, menerima kursus, persetujuan, laporan. Subcon: mengisi materi, mengajukan kelas, mengajukan kursus, portofolio.
- Tutorial muncul otomatis sekali saat peran pertama kali dibuka, dan bisa dibuka lagi dari menu profil "Tutorial singkat".
- Tombol "Coba langsung di aplikasi" di Panduan membuka aplikasi di tab baru dan langsung menjalankan tutorial yang sesuai topiknya; topik tanpa tutorial khusus membuka daftar tutorial.

## 1.12.1 — 1 Desember 2026

**Periode sertifikat: tanggal terbit sampai tanggal berakhir**

### Perubahan

- Filter Periode sertifikat menjadi satu rentang tanggal: tanggal awal membatasi tanggal terbit, tanggal akhir membatasi tanggal berakhir. Bawaannya kosong (semua sertifikat). Bila tanggal akhir diisi, sertifikat seumur hidup tidak ikut. Menggantikan filter "berlaku dalam periode" dan filter Periode terbit terpisah.

## 1.12.0 — 1 Desember 2026

**Unduh daftar sertifikat**

### Baru

- Tombol "Unduh Excel" di Daftar sertifikat: mengunduh semua sertifikat yang sedang tersaring (bukan hanya halaman yang tampil) lengkap dengan entitas, organisasi, rumpun dan fungsi jabatan, kursus/kelas, jenis, sumber, penerbit, nomor, tanggal terbit, masa berlaku, dan status.

## 1.11.1 — 1 Desember 2026

**Contoh sertifikat menunggu persetujuan**

### Perbaikan

- Data contoh: 4 sertifikat unggahan pegawai berstatus Menunggu persetujuan, tampil di Semua sertifikat dan halaman Persetujuan untuk dicoba disetujui atau ditolak.

## 1.11.0 — 1 Desember 2026

**Analitik sertifikat**

### Baru

- Halaman Semua sertifikat langsung menampilkan bagian Analitik sertifikat di atas daftar (bisa disembunyikan): sertifikat kadaluarsa per tahun, dan sertifikat terbit per bulan.
- Sebaran sertifikat per entitas, organisasi, rumpun jabatan, fungsi jabatan, sumber sertifikat (LMS, SAP, unggahan pegawai), jenis sertifikat, dan kursus terbanyak.
- Filter Periode sertifikat: menampilkan sertifikat yang berlaku dalam periode, bawaannya tahun berjalan. Filter Periode terbit tetap ada.
- Klik batang grafik untuk melihat daftar pegawai, entitas/organisasi, kursus atau kelas, periode, dan status sertifikatnya.
- Semua angka analitik mengikuti filter pencarian, status, kanal, entitas, periode sertifikat, dan periode terbit.

### Perubahan

- Kartu Total sertifikat, Diterbitkan, Kadaluarsa, dan Menunggu persetujuan dipindah ke bawah filter.

## 1.10.0 — 30 November 2026

**Catatan uji Vendor, soal berpoin, dan Kursus Saya**

### Baru

- Deskripsi dan outline kursus memakai text editor: tebal, miring, garis bawah, coret, bullet, penomoran, dan tautan. Format ikut tampil di halaman kursus peserta.
- Harga Subcon bisa dipilih Per peserta atau Lumpsum (total kelas), dengan perkiraan total untuk peserta maksimum.
- Harga Vendor bisa diisi lewat RAB (import atau tabel item) di semua metode pembayaran; Individual Wallet bisa kembali ke harga otomatis.
- Daftar contact person milik Vendor: contact person pihak luar tersimpan otomatis saat pengajuan dikirim, lalu tinggal dipilih. Bisa dikelola lewat "Kelola daftar".
- Soal Evaluasi Level 3 punya tipe (Skala setuju, Pilihan ganda, Pilihan lebih dari satu, Essay, Unggah file), centang Wajib diisi, poin per jawaban, dan batas minimal–maksimal pilihan.
- Soal pre-test dan post-test memakai bentuk yang sama: pilihan lebih dari satu, wajib diisi, dan poin per pilihan sebagai pengganti tanda jawaban benar. Nilai tes lama tidak berubah.
- Menu Riwayat Versi berisi daftar perubahan setiap update.

### Perubahan

- Nilai Evaluasi Level 3 menjadi skor 0–100 (poin didapat ÷ poin maksimal × 100), menggantikan rata-rata 1–5 di semua tampilan.
- Pegawai di luar target pada kelas Corporate Wallet disetujui Admin Corpu Pusat; pada Group Wallet disetujui DH atau GH pemilik wallet.
- Menu "Ajukan Baru → Kelas di kursus terbit" digabung ke Kursus Saya; Kursus Saya mendapat pencarian nama kursus/kelas, filter status, dan kolom Status jadwal.
- Pemilih trainer di form kelas menandai setiap trainer Internal atau Eksternal; keterangan Akses publik diperjelas.

## 1.9.0 — 26 November 2026

**Manajemen Trainer, Portofolio Subcon, dan bantuan**

### Baru

- Manajemen Trainer seperti prototype acuan: daftar kartu, tambah trainer internal/eksternal, profil dan riwayat mengajar, detail kursus, chapter, dan peserta trainer.
- Detail Peserta trainer: progres chapter, status kelas bertahap, informasi atasan, pembayaran, sertifikat, dan kirim notifikasi ke peserta.
- Hasil Evaluasi Level 3 tampil di detail kursus trainer.
- Portofolio Subcon: usulan kursus ke Vendor, kelas portofolio, dan pengajuan dari portofolio.
- Tiket bantuan, Dashboard Tiket, Kelola Tutorial, dan Kelola Tanya Jawab.

### Perubahan

- Trainer milik Subcon dengan akses per peran; verifikasi Corpu untuk trainer eksternal dihapus.

### Perbaikan

- Celah notifikasi ditutup dan matriks hak akses serta notifikasi didokumentasikan.

## 1.8.0 — 25 November 2026

**Evaluasi Level 3, SPPD, rekomendasi, dan Panduan**

### Baru

- Evaluasi Level 3: form atasan, hasil per kelas, ringkasan per kursus, dan dashboard Admin/Vendor.
- SPPD: izin atasan, surat perjalanan dinas, berita acara, serta tab SPPD dan Bawahan di Tim Saya.
- Atur Rekomendasi untuk kurasi beranda peserta, dan "Tampil untuk siapa" dengan pratinjau baris beranda.
- Panduan per peran sampai isian form bergambar, serta tanya jawab di ikon (?).
- Notifikasi per kategori dengan penghitung, status dibaca, dan grafik.

### Perubahan

- Kursus buatan Admin dengan penyelenggara Vendor dikirim sebagai permintaan; kelas bisa berlaku selamanya; kelas baru menyalin isian kelas terakhir.
- Aturan Corporate/Group Wallet, Individual Wallet tanpa persetujuan, penolakan pendaftaran, dan peserta wajib terdaftar saat kelas terbit.

### Perbaikan

- Konfirmasi sebelum membayar kursus, uji kuota habis, dan tampilan ponsel.

## 1.7.0 — 20 November 2026

**Laporan dan perbaikan tampilan**

### Baru

- Laporan: tab Kursus dan kelas, Wallet, serta detail kelas per pegawai.

### Perubahan

- Isian periode kelas memakai pemilih rentang tanggal.

### Perbaikan

- Perbaikan tampilan di semua halaman.

## 1.6.0 — 19 November 2026

**Fase 3 dan 4: Dashboard LMS, permintaan kursus, Master Vendor**

### Baru

- Dashboard LMS dengan filter periode, entitas, pegawai, kursus, dan perbandingan periode.
- Permintaan kursus dari Admin ke Vendor dan menu Tugas Saya untuk Vendor, Admin Corpu, dan Superadmin.
- Master Vendor: tipe, masa berlaku, status Aktif/Freeze/Nonaktif; Vendor bisa mengerjakan materi sendiri.
- Perkembangan Saya: dashboard, tab Sertifikat, riwayat kursus, dan Individual Wallet dengan peringatan saldo hangus.

### Perubahan

- Batch sama dengan kelas (form satu halaman); Superadmin mendapat akses penuh LMS.
- Hanya data nyata yang dipakai: kategori = rumpun jabatan, filter fungsi/organisasi, minat dari aspirasi.

## 1.5.0 — 18 November 2026

**Fase 1 dan 2: Superadmin dan pengalaman peserta**

### Baru

- Superadmin dan User & Role Management: Master Role, permintaan role, undangan, pendaftaran, arsip.
- Beranda peserta baru: Kursus Pilihan, baris kursus, lanjutan belajar; Jelajah dengan dropdown dan Kursus saya; versi ponsel.
- Beranda personal (minat, jabatan, jabatan berikutnya) dan ruang belajar dengan kursus lanjutan dan terkait.

### Perubahan

- Pilihan batch saat mendaftar dan kepemilikan kursus otomatis untuk peserta target; Assessment dan leaderboard dihapus.

## 1.4.0 — 17 November 2026

**Wallet, analytics, unduhan, dan tanda tangan**

### Baru

- Manajemen Wallet (wallet pembayar kelas), Learning Analytics, Download Management, dan Manajemen Tanda Tangan dengan PIN.

### Perubahan

- Pembayaran Corporate Wallet disetujui Admin Corpu Pusat; Group Wallet cukup satu approver GH atau DH sebelum saldo dipotong.

## 1.3.0 — 16 November 2026

**Sertifikat, trainer, assessment, dan atribut kelas**

### Baru

- Modul Sertifikat (terbit lintas kanal, editor template berbasis komponen), Trainer, dan Assessment untuk semua peran.
- Beranda peserta dengan kategori dan halaman Usulan Kursus.
- Seluruh atribut kelas LMS lama beserta validasinya, banyak batch per pengajuan, dan Harga Vendor lewat RAB untuk Corporate/Group Wallet.

### Perubahan

- Chapter video memakai unggah berkas; level evaluasi 2 dan 3 bisa memilih pre-test/post-test.

### Perbaikan

- Tata letak admin responsif, sidebar ciut, dan tab bar yang bisa digeser.

## 1.2.0 — 13 November 2026

**Putaran 3: Corpu Pusat/Entitas dan admin penuh**

### Baru

- Corpu Pusat dan Entitas dengan cakupan hirarki entitas untuk admin, Vendor, dan Subcon.
- Admin bisa membuat, mengubah, dan mengarsipkan kursus dan kelas, serta mengelola Vendor, Subcon, trainer, dan peserta.
- Vendor menyusun chapter dan tes di pengajuan (tetap disetujui Corpu).

## 1.1.0 — 13 November 2026

**Putaran 2: Subcon, review materi, trainer**

### Baru

- Subcon: Tugas Saya, penyusun chapter, pre-test, dan post-test, lalu kirim ke Vendor.
- Vendor: Review Materi (ubah langsung dan konfirmasi), atau menyusun materi tanpa Subcon.
- Trainer internal/eksternal dan Direktori Trainer.

## 1.0.0 — 12 November 2026

**Putaran 1: pengajuan, review, dan jalur peserta**

### Baru

- Vendor mengajukan kursus dalam 3 langkah dan kelas baru dalam 1 layar, dengan status dan revisi yang terlihat.
- Admin Corpu: antrean review, "Setujui dan terbitkan", catatan per bagian, dan tolak.
- Peserta: jelajah, daftar/bayar dengan wallet, ruang belajar, tes, penilaian, dan sertifikat.
