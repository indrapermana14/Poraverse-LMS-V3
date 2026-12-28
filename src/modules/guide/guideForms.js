// Kamus isian form untuk Panduan, disusun dari validasi di kode (rules.js, api.js,
// ClassEditor, CourseForm). Tanpa impor: dipakai juga scripts/panduan-gambar.mjs.
// Isian: [nama, jenis, cara mengisi, aturan/kondisi (boleh kosong), contoh].
// Jenis: W wajib · O opsional · K wajib pada kondisi tertentu · A otomatis.
const V = '/vendor/pengajuan/PGJ-2026-0044/ubah';

const COURSE_FORM = {
  title: 'Isian: Tentang kursus',
  fields: [
    ['Entitas pemilik / Ajukan ke entitas', 'W', 'Pilih entitas yang memiliki kursus.', 'Vendor: hanya entitas tempat terdaftar dan entitas di atasnya. Admin: entitasnya dan entitas di bawahnya. Pada kursus dari permintaan Admin, entitas tidak bisa diganti Vendor.', 'PT Pelindo Multi Terminal'],
    ['Penyelenggara (Admin saja)', 'W', 'Pilih Corpu (internal) atau Vendor.', 'Bila Vendor: wajib memilih Vendor aktif, dan Admin cukup mengisi dua langkah.', 'Corpu (internal)'],
    ['Nama kursus', 'W', 'Tulis nama yang menggambarkan tema.', '', 'Pengelolaan Limbah B3 di Area Pelabuhan'],
    ['Dasar pembuatan kursus', 'W', 'Alasan kursus ini dibutuhkan.', '', 'Hasil audit merekomendasikan peningkatan kompetensi petugas.'],
    ['Tujuan kursus', 'W', 'Yang bisa dilakukan peserta setelah selesai.', '', 'Peserta mampu menyimpan limbah B3 sesuai prosedur.'],
    ['Hasil yang diharapkan', 'W', 'Centang satu atau lebih: Keterampilan, Pengetahuan, Perilaku.', 'Minimal satu harus dicentang.', 'Pengetahuan dan Keterampilan'],
    ['Deskripsi pembelajaran', 'W', 'Isi kursus, untuk siapa, dan cara belajarnya. Bisa memakai tebal, miring, garis bawah, bullet, penomoran, dan tautan.', 'Tampil di halaman kursus peserta sesuai format yang dipilih.', ''],
    ['Outline kursus', 'W', 'Satu topik per baris atau per poin bullet; bisa diberi format.', 'Setiap baris atau poin tampil sebagai satu poin "Yang akan Anda pelajari".', 'Jenis limbah B3'],
    ['Rumpun jabatan', 'W', 'Pilih rumpun jabatan yang cocok.', 'Menentukan kursus muncul di beranda siapa. Bila rumpun diganti, fungsi yang sudah dipilih dikosongkan.', 'Kepatuhan'],
    ['Fungsi jabatan', 'O', 'Pilih satu atau lebih fungsi.', 'Baru bisa diisi setelah rumpun dipilih.', 'Pengelolaan K3L'],
    ['Tingkat', 'O', 'Dasar, Menengah, atau Lanjutan.', '', 'Dasar'],
    ['Warna sampul', 'O', 'Pilih warna sampul kursus.', 'Dipakai bila kelas belum punya gambar.', ''],
    ['Catatan pengadaan', 'O', 'Hal yang perlu diketahui tim pengadaan.', '', ''],
    ['Kursus eksternal', 'O', 'Centang bila kursus berada di luar Portaverse.', '', ''],
  ],
};

const CLASS_FORMS = [
  { title: 'Isian: Identitas kelas', fields: [
    ['Nama kelas', 'O', 'Boleh dikosongkan.', 'Bila kosong, namanya otomatis "Batch 1", "Batch 2", dan seterusnya.', 'Kelas Surabaya'],
    ['Batch', 'A', 'Nomor urut batch.', 'Mengikuti urutan; satu batch = satu kelas.', 'Batch 1'],
    ['Gambar kelas', 'W', 'Unggah 1 sampai 3 gambar.', 'JPG atau PNG, maksimal 2 MB per gambar. Ukuran disarankan 1600 × 800 piksel (rasio 2:1, minimal 800 × 400); teks atau logo di tengah. Gambar yang terlalu kecil, tinggi, atau lebar diberi peringatan. Tampil ke peserta sebagai banner; gambar pertama dipakai di kartu kursus.', ''],
    ['Kategori kelas', 'W', 'Corporate Foundation, Leadership, Business & Operational, Functional, atau Individual Development Program.', 'Satu kelas satu kategori. Kategori menentukan tab kursus di Pengembangan Saya peserta dan saringan Kategori di Jelajah.', 'Individual Development Program'],
    ['Jenis kelas', 'W', 'Pelatihan, Workshop, atau Sertifikasi.', '', 'Pelatihan'],
    ['Tipe kelas', 'W', 'Internal atau Eksternal.', '', 'Eksternal'],
    ['Tingkat kesulitan', 'W', 'Basic, Intermediate, atau Advanced.', '', 'Basic'],
    ['Deskripsi kelas', 'O', 'Hal khusus tentang kelas ini.', '', 'Jadwal setiap Selasa'],
    ['Keterangan spesifik', 'W', 'Hal khusus kelas, misalnya untuk siapa.', '', 'Untuk operator shift malam'],
    ['Tujuan spesifik', 'W', 'Hasil yang ingin dicapai peserta kelas ini.', '', 'Operator mampu inspeksi harian'],
  ] },
  { title: 'Isian: Metode dan jadwal', fields: [
    ['Metode pembelajaran', 'W', 'Online (lewat materi atau tatap maya) atau Offline (tatap muka di lokasi).', 'Menentukan isian lokasi atau tautan.', 'Offline'],
    ['Tautan pembelajaran', 'O', 'Tautan rapat daring.', 'Hanya tampil untuk Online. Kosongkan bila kelas hanya berisi materi.', ''],
    ['Lokasi pembelajaran', 'K', 'Nama tempat atau alamat.', 'Wajib untuk Offline.', 'Pelindo Learning Center, Surabaya'],
    ['Kota pelaksanaan', 'K', 'Pilih kota kelas.', 'Wajib untuk Offline. Peserta Corporate/Group Wallet yang kota kantornya berbeda perlu izin atasan (SPPD).', 'Makassar'],
    ['Tanggal mulai', 'W', 'Pilih tanggal.', 'Tidak boleh sebelum hari ini.', '12 Januari 2027'],
    ['Waktu mulai', 'W', 'Jam mulai kelas.', '', '08.00'],
    ['Tanggal selesai', 'K', 'Pilih tanggal.', 'Wajib, kecuali Berlaku selamanya dicentang. Tidak boleh sebelum tanggal mulai. Baru bisa diisi setelah tanggal mulai.', '14 Januari 2027'],
    ['Waktu selesai', 'K', 'Jam selesai kelas.', 'Wajib, kecuali Berlaku selamanya. Bila mulai dan selesai di hari yang sama, harus setelah waktu mulai.', '16.00'],
    ['Berlaku selamanya', 'O', 'Centang bila kelas tidak punya tanggal selesai.', 'Mengosongkan tanggal dan waktu selesai.', ''],
  ] },
  { title: 'Isian: Peserta, akses, dan pembayaran', fields: [
    ['Target Wajib Kelas', 'K', 'Klik Atur target, lalu pilih individu, grup (unit kerja), atau jabatan.', 'Wajib untuk Corporate Wallet; tidak wajib untuk Individual, Group, dan Entitas Wallet. Di Corporate Wallet peserta terdaftar otomatis saat kelas terbit dan tidak membayar; di Individual, Group, dan Entitas Wallet peserta target mendaftar sendiri.', '1 grup (31 orang)'],
    ['Akses publik', 'W', 'Ya atau Tidak.', 'Ya: semua pegawai bisa membeli dan mengikuti; pada kelas penugasan (Corporate Wallet), pegawai lain hanya bisa melihat sebagai inspirasi. Tidak: hanya peserta yang ditugaskan yang melihat.', 'Ya'],
    ['Persetujuan admin', 'A', 'Otomatis dari metode pembayaran.', 'Group Wallet: Ya, disetujui Admin Wallet Corpu Pusat lalu Admin Corpu. Entitas Wallet: Ya, disetujui atasan peserta lalu Admin Corpu entitas pemilik wallet. Corporate Wallet: Tidak, hanya peserta wajib yang ikut. Individual Wallet: Tidak.', 'Tidak'],
    ['Peserta minimum', 'W', 'Jumlah paling sedikit supaya kelas berjalan.', 'Lebih dari 0 dan tidak boleh melebihi peserta maksimum. Corporate Wallet dengan target: otomatis 1. Individual Wallet: bila pendaftar masih kurang pada H-1, kelas batal otomatis.', '10'],
    ['Peserta maksimum', 'W', 'Jumlah kursi.', 'Corporate Wallet: otomatis sama dengan jumlah peserta wajib dan terkunci. Lainnya: jumlah kursi yang dijual, minimal sebanyak target.', '40'],
    ['Tanpa batas maksimum peserta', 'O', 'Centang di bawah Peserta maksimum.', 'Hanya Individual Wallet. Peserta maksimum tidak dipakai; peserta minimum, tanggal tutup penjualan, dan pembatalan H-1 tetap berlaku.', ''],
    ['Metode pembayaran', 'W', 'Individual, Corporate, Group, atau Entitas Wallet.', 'Lihat tabel kondisi di bawah.', 'Corporate Wallet'],
    ['Wallet pembayar', 'K', 'Pilih wallet yang menanggung kelas.', 'Wajib untuk Corporate, Group, dan Entitas Wallet. Entitas Wallet hanya berlaku untuk pegawai entitas pemiliknya. Saldo tersedia harus cukup untuk Harga Vendor, bila kurang kelas tidak bisa diterbitkan.', 'CW-2026'],
  ] },
  { title: 'Isian: Harga', fields: [
    ['Harga Subcon', 'K', 'Isi harga, margin (%), dan jenis harga: Per peserta atau Lumpsum (total kelas).', 'Wajib bila materi diserahkan ke Subcon dan kelas tanpa target. Ada target: otomatis Rp 0 dan terkunci. Per peserta menampilkan perkiraan total untuk peserta maksimum.', 'Rp 500.000 per peserta, margin 10%'],
    ['Harga Vendor', 'A', 'Otomatis dari Harga Subcon + margin, atau klik Isi dengan RAB (semua metode pembayaran). Corporate/Group Wallet: klik Atur harga Vendor.', 'RAB: Import (unggah RAB lalu isi total pembulatan, lumpsum) atau Manual (item, jumlah, pajak, Management Fee). Individual Wallet bisa kembali ke harga otomatis lewat Pakai otomatis.', ''],
    ['Harga katalog', 'W', 'Harga yang dibayar peserta. Isi 0 bila gratis.', 'Ada target: otomatis Rp 0 dan terkunci.', 'Rp 750.000'],
  ] },
  { title: 'Isian: Subcon, trainer, dan contact person', fields: [
    ['Nama Subcon', 'K', 'Pilih Subcon, atau Kerjakan sendiri.', 'Wajib bila materi diserahkan ke Subcon. Vendor hanya melihat Subcon miliknya yang aktif.', 'CV Mitra Materi Edukasi'],
    ['Trainer', 'O', 'Pilih dari menu Trainer, boleh lebih dari satu. Setiap trainer bertanda Internal atau Eksternal.', 'Trainer nonaktif tidak bisa dipilih.', 'Rudi Santoso'],
    ['Contact person', 'O', 'Pilih pegawai, atau untuk pihak luar pilih dari daftar tersimpan (Kelola daftar) atau isi nama, email, dan telepon.', 'Pihak luar: email harus benar dan telepon 8 sampai 15 angka. Contact person pihak luar tersimpan otomatis ke daftar Vendor saat pengajuan dikirim.', ''],
  ] },
  { title: 'Isian: Evaluasi, sertifikat, dan tes', fields: [
    ['Level evaluasi', 'O', 'Tidak ada, atau Level 1 sampai 4.', 'Level 1: tanpa tes (terkunci). Level 2 dan 3: tes menyala dan boleh diubah. Level 4: pre-test dan post-test wajib (terkunci).', 'Level 2'],
    ['Tahapan dan Periode', 'K', 'Jumlah tahap dan jarak bulan antar tahap.', 'Wajib hanya untuk Level 3. Contoh 3 tahap, 2 bulan: dinilai bulan ke-2, 4, dan 6 setelah peserta selesai.', '3 tahap, 2 bulan'],
    ['Pertanyaan Evaluasi Level 3', 'K', 'Lima soal Skala setuju bawaan terpasang (poin 5 sampai 1); boleh diubah, ditambah, atau dihapus. Tipe soal: Skala setuju, Pilihan ganda, Pilihan lebih dari satu, Essay, Unggah file. Tiap soal: centang Wajib diisi, poin per pilihan (essay/unggah: poin bila diisi), dan untuk pilihan lebih dari satu batas minimal dan maksimal dipilih.', 'Hanya Level 3. Minimal satu soal, pertanyaan tidak boleh kosong, soal pilihan minimal 2 pilihan, batas 1 ≤ minimal ≤ maksimal ≤ jumlah pilihan, dan total poin maksimal lebih dari 0. Skor = poin didapat ÷ poin maksimal × 100; soal tidak wajib yang kosong tetap dihitung ke poin maksimal.', ''],
    ['Sertifikat', 'W', 'Kehadiran, Kelulusan, atau keduanya.', 'Minimal satu. Memilih Kelulusan otomatis menyalakan post-test, dan tidak bisa bersama Level 1.', 'Kehadiran'],
    ['Template sertifikat', 'O', 'Pilih desain sertifikat.', 'Bila tidak dipilih, dipakai template aktif bawaan Corpu.', ''],
    ['Pre-test dan post-test', 'O', 'Nyalakan bila kelas memakai tes.', 'Terkunci pada Level 1 dan Level 4. Soalnya disusun di langkah Materi.', ''],
    ['Batas nilai lulus', 'K', 'Angka 1 sampai 100.', 'Wajib bila memakai Sertifikat Kelulusan.', '70'],
  ] },
  { title: 'Isian: Kompetensi, administrasi, dan dokumen', fields: [
    ['Kompetensi', 'O', 'Pilih kompetensi yang didapat peserta.', 'Muncul di Pengembangan Saya setelah peserta selesai. Trainer yang belum punya keahlian ini mendapatkannya otomatis di profil setelah kelas selesai.', ''],
    ['Rumpun dan fungsi tambahan', 'O', 'Isi bila kelas ini juga untuk jabatan lain.', 'Bawaannya mengikuti kursus.', ''],
    ['Catatan administrasi', 'O', 'Catatan bebas.', '', ''],
    ['Dokumen pendukung', 'O', 'Unggah sampai 3 berkas.', 'JPG, PNG, PDF, DOC, atau DOCX, maksimal 10 MB per berkas.', ''],
  ] },
];

const CLASS_RULES = [
  ['Memilih Individual Wallet', 'Target wajib tidak wajib. Harga Subcon, Vendor, dan katalog wajib diisi. Persetujuan admin terkunci Tidak, peserta langsung terdaftar bila saldo cukup. Pendaftar kurang dari minimum pada H-1: kelas batal otomatis dan saldo dikembalikan.'],
  ['Memilih Corporate Wallet', 'Wajib target dan wallet pembayar. Harga Subcon dan katalog terkunci Rp 0; Harga Vendor tetap diisi. Peserta wajib terdaftar otomatis; semua biaya ditanggung PT Pelabuhan Indonesia (Persero).'],
  ['Memilih Group Wallet', 'Hanya untuk grup di PT Pelabuhan Indonesia. Target wajib tidak wajib; wallet pembayar wajib. Harga Subcon, Vendor, dan katalog wajib diisi. Pendaftaran disetujui dua tahap: Admin Wallet Corpu Pusat, lalu Admin Corpu.'],
  ['Memilih Entitas Wallet', 'Untuk anak perusahaan. Aturan isian sama dengan Group Wallet. Hanya pegawai entitas pemilik wallet yang bisa mendaftar; pendaftaran disetujui atasan peserta, lalu Admin Corpu entitas itu.'],
  ['Mengisi Target Wajib Kelas', 'Peserta maksimum minimal sebanyak target. Di Corporate Wallet peserta maksimum = jumlah target dan peserta minimum otomatis 1.'],
  ['Orang di luar target ingin ikut kelas Corporate Wallet', 'Tidak bisa. Kelas penugasan hanya untuk peserta wajib; bila perlu kelas serupa, Admin Corpu entitasnya membuat permintaan.'],
  ['Kota kelas berbeda dari kota kantor peserta wajib', 'Peserta berstatus Menunggu izin atasan; kursinya ditahan sampai diputuskan.'],
  ['Mencentang Berlaku selamanya', 'Tanggal dan waktu selesai hilang.'],
  ['Memilih Level evaluasi 1', 'Tes mati dan Sertifikat Kelulusan tidak bisa dipilih.'],
  ['Memilih Sertifikat Kelulusan', 'Post-test dan batas nilai lulus wajib.'],
  ['Menyerahkan materi ke Subcon', 'Wajib memilih Subcon; tanpa target juga wajib harga Subcon.'],
  ['Menambah batch', 'Isian batch sebelumnya disalin, kecuali nama dan tanggal.'],
];

const CLASS_ERRORS = [
  ['Peserta maksimum tidak boleh kurang dari Target Wajib Kelas', 'Naikkan peserta maksimum, atau kurangi target.'],
  ['Corporate Wallet wajib mengisi Target Wajib Kelas', 'Klik Atur target, atau ganti ke Individual, Group, atau Entitas Wallet.'],
  ['Level evaluasi 1 tanpa post-test, tidak bisa memakai Sertifikat Kelulusan', 'Ganti level evaluasi, atau pilih Sertifikat Kehadiran saja.'],
  ['Saldo tersedia "…" tidak cukup untuk Harga Vendor', 'Pilih wallet lain atau minta Admin menambah saldo.'],
  ['Tanggal mulai tidak boleh sebelum hari ini', 'Sering terjadi pada draft lama. Pilih tanggal baru.'],
];

export const MATERIAL_FORMS = [
  { title: 'Isian: Chapter', fields: [
    ['Nama chapter', 'W', 'Judul materi.', '', 'Penanganan luka ringan'],
    ['Tipe chapter', 'W', 'Video, Artikel, Dokumen, Link, atau Kuis.', 'Menentukan isian berikutnya.', 'Video'],
    ['Berkas video', 'K', 'Unggah video.', 'Tipe Video. MP4, WEBM, atau MOV, berkas sampai 2 GB. Video dikompres otomatis di perangkat Anda tanpa mengubah resolusi dan durasi. Selama proses Anda bisa mengisi chapter lain, tetapi jangan keluar dari halaman materi. Durasi terbaca otomatis.', ''],
    ['Isi artikel', 'K', 'Tulis materi.', 'Tipe Artikel.', ''],
    ['Berkas dokumen', 'K', 'Unggah PDF, PPTX, atau DOCX.', 'Tipe Dokumen.', ''],
    ['Tautan materi', 'K', 'Alamat halaman di luar Portaverse.', 'Tipe Link.', 'https://…'],
    ['Soal kuis', 'K', 'Susun soal.', 'Tipe Kuis. Minimal satu soal lengkap.', ''],
    ['Learning Hours (menit)', 'W', 'Lama belajar chapter.', 'Lebih dari 0. Dicatat ke peserta saat chapter ditandai selesai.', '30'],
    ['Ringkasan dan poin penting', 'O', 'Ringkasan singkat; satu poin per baris.', 'Tampil di bawah materi.', ''],
  ] },
  { title: 'Isian: Pre-test, post-test, dan soal', fields: [
    ['Durasi (menit)', 'W', 'Waktu pengerjaan.', '1 sampai 240 menit.', '20'],
    ['Pertanyaan', 'W', 'Tulis pertanyaan.', 'Setiap tes minimal satu soal.', ''],
    ['Jenis soal', 'W', 'Pilihan ganda, Pilihan lebih dari satu, Essay, atau Unggah file.', 'Pre/post-test: nilai = poin didapat ÷ poin maksimal × 100. Kuis chapter tetap pilihan ganda dengan satu jawaban benar.', 'Pilihan ganda'],
    ['Wajib diisi', 'O', 'Centang bila soal harus dijawab peserta.', 'Bawaannya wajib. Soal tidak wajib yang dikosongkan tetap dihitung ke poin maksimal.', 'Wajib'],
    ['Pilihan dan poin', 'K', 'Isi pilihan dan poin tiap pilihan.', 'Minimal dua pilihan dan minimal satu pilihan berpoin; pilihan berpoin adalah jawaban benar. Pilihan lebih dari satu: poin yang dicentang dijumlahkan.', ''],
    ['Minimal dan maksimal dipilih', 'K', 'Batas jumlah centang.', 'Pilihan lebih dari satu: 1 ≤ minimal ≤ maksimal ≤ jumlah pilihan.', '1 sampai 2'],
    ['Poin maksimal (essay dan unggah file)', 'W', 'Poin tertinggi yang bisa diberikan penilai.', 'Jawaban dinilai Vendor penyelenggara atau Admin Corpu di menu Penilaian Tes, 0 sampai poin ini. Selama belum dinilai, peserta melihat Menunggu penilaian.', '10'],
    ['Jawaban benar (kuis chapter)', 'K', 'Klik lingkaran di pilihan yang benar.', 'Hanya kuis chapter: wajib ditandai.', ''],
    ['Batas lulus dan kesempatan', 'A', 'Diambil dari pengaturan kelas.', 'Post-test bisa dikerjakan sampai 3 kali; nilai terbaik yang dipakai.', '70, 3 kali'],
  ] },
];

export const TRAINER_FORM = { title: 'Isian: Tambah trainer', fields: [
  ['Jenis trainer', 'W', 'Tambah Trainer Internal (pegawai) atau Eksternal.', 'Keduanya langsung aktif setelah disimpan.', ''],
  ['Pekerja', 'K', 'Cari nama atau NIPP, lalu klik kartunya.', 'Trainer internal. Satu pekerja hanya bisa didaftarkan sekali. Nama dan perusahaan diambil dari data pegawai.', ''],
  ['Foto', 'O', 'PNG atau JPG.', 'Maksimal 2 MB.', ''],
  ['Nama, jabatan', 'W', 'Data trainer.', 'Nama trainer internal tidak bisa diubah.', ''],
  ['Subcon', 'O', 'Subcon pemilik trainer.', 'Subcon: otomatis Subcon Anda. Kosong: trainer milik Vendor atau Admin yang menambahkan.', 'CV Mitra Materi Edukasi'],
  ['Email, telepon', 'W', 'Kontak trainer.', 'Format email harus benar.', ''],
  ['Keahlian', 'W', 'Pilih dari daftar atau ketik keahlian baru.', 'Minimal tiga dan tidak boleh sama. Lama mengajar tidak diisi, dihitung otomatis dari kelas yang sudah selesai di LMS.', 'Keselamatan dan Kesehatan Kerja'],
  ['Instansi, tentang trainer', 'O', 'Latar belakang trainer.', '', ''],
  ['NPWP, bank, rekening', 'O', 'Data pembayaran.', 'Bisa dilengkapi nanti.', ''],
] };

const MODE_FORM = { title: 'Isian: Cara penyusunan materi', fields: [
  ['Cara penyusunan', 'W', 'Pilih Kerjakan sendiri atau Serahkan ke Subcon.', 'Kerjakan sendiri: chapter dan tes wajib lengkap sekarang. Subcon: materi disusun setelah kelas terbit.', 'Kerjakan sendiri'],
  ['Subcon', 'K', 'Pilih Subcon.', 'Wajib bila diserahkan ke Subcon. Dikosongkan otomatis bila kembali ke Kerjakan sendiri.', 'CV Mitra Materi Edukasi'],
] };

// Validasi saat dikirim/diterbitkan: [isian, ditolak bila, pesan yang tampil].
// Cerminan missingCourseFields, missingClass*, missingChapter/Test di rules.js.
const COURSE_CHECKS = { title: 'Validasi data kursus', rows: [
  ['Entitas', 'Belum dipilih', 'Entitas tujuan'],
  ['Nama kursus', 'Kosong', 'Nama kursus'],
  ['Rumpun jabatan', 'Belum dipilih', 'Rumpun jabatan'],
  ['Dasar pembuatan', 'Kosong', 'Dasar pembuatan kursus'],
  ['Tujuan kursus', 'Kosong', 'Tujuan kursus'],
  ['Hasil yang diharapkan', 'Tidak ada yang dicentang', 'Hasil yang diharapkan'],
  ['Deskripsi pembelajaran', 'Kosong', 'Deskripsi pembelajaran'],
  ['Outline', 'Kosong', 'Outline kursus'],
  ['Kelas', 'Belum ada satu pun kelas', 'Belum ada kelas'],
] };
const CLASS_BASIC = [
  ['Gambar kelas', 'Belum ada gambar', 'Gambar kelas'],
  ['Kategori, jenis, tipe, tingkat kesulitan', 'Salah satunya belum dipilih', 'Kategori kelas / Jenis kelas / Tipe kelas / Tingkat kesulitan'],
  ['Keterangan dan tujuan spesifik', 'Salah satunya kosong', 'Keterangan spesifik / Tujuan spesifik'],
  ['Metode pembelajaran', 'Belum dipilih', 'Metode pembelajaran'],
  ['Lokasi pembelajaran', 'Kosong padahal Offline', 'Lokasi pembelajaran'],
  ['Kota pelaksanaan', 'Kosong padahal Offline', 'Kota pelaksanaan'],
  ['Tanggal mulai', 'Kosong', 'Tanggal mulai'],
  ['Tanggal mulai', 'Sebelum hari ini', 'Tanggal mulai tidak boleh sebelum hari ini'],
  ['Tanggal selesai', 'Kosong dan tidak Berlaku selamanya', 'Tanggal selesai'],
  ['Tanggal selesai', 'Sebelum tanggal mulai', 'Tanggal selesai lebih awal dari tanggal mulai'],
  ['Waktu mulai', 'Kosong', 'Waktu mulai kelas'],
  ['Waktu selesai', 'Kosong dan tidak Berlaku selamanya', 'Waktu selesai kelas'],
  ['Waktu selesai', 'Hari sama, tetapi tidak setelah waktu mulai', 'Waktu selesai harus setelah waktu mulai'],
  ['Akses publik', 'Belum dipilih', 'Akses publik'],
  ['Peserta minimum', 'Kosong atau 0', 'Peserta minimum'],
  ['Peserta minimum', 'Lebih besar dari maksimum', 'Peserta minimum melebihi peserta maksimum'],
  ['Peserta maksimum', 'Kosong atau 0', 'Peserta maksimum'],
  ['Peserta maksimum', 'Kurang dari jumlah target', 'Peserta maksimum tidak boleh kurang dari Target Wajib Kelas'],
  ['Metode pembayaran', 'Belum dipilih', 'Metode pembayaran'],
  ['Target Wajib Kelas', 'Corporate Wallet, tetapi target kosong', 'Corporate Wallet wajib mengisi Target Wajib Kelas'],
  ['Wallet pembayar', 'Corporate/Group Wallet, tetapi wallet kosong', 'Wallet pembayar'],
];
const CLASS_MORE = [
  ['Harga Subcon', 'Kosong padahal memakai Subcon dan tanpa target', 'Harga Subcon'],
  ['Harga katalog', 'Kosong atau minus', 'Harga katalog (isi 0 bila gratis)'],
  ['Sertifikat', 'Tidak ada yang dipilih', 'Jenis sertifikat'],
  ['Post-test', 'Mati padahal memakai Sertifikat Kelulusan', 'Post-test (wajib untuk Sertifikat Kelulusan)'],
  ['Batas nilai lulus', 'Sertifikat Kelulusan, tetapi kosong atau di luar 1–100', 'Batas nilai lulus (1–100)'],
  ['Level evaluasi', 'Level 1 bersama Sertifikat Kelulusan', 'Level evaluasi 1 tanpa post-test, tidak bisa memakai Sertifikat Kelulusan'],
  ['Evaluasi Level 3', 'Tahapan atau periode kosong', 'Tahapan Evaluasi Level 3 / Periode Evaluasi Level 3'],
  ['Pertanyaan Evaluasi Level 3', 'Tidak ada soal, pertanyaan kosong, soal pilihan kurang dari 2 pilihan, batas pilihan salah, atau semua poin 0', 'Pertanyaan Evaluasi Level 3'],
  ['Email contact person', 'Pihak luar, format email salah', 'Email contact person tidak valid'],
  ['Telepon contact person', 'Pihak luar, bukan 8–15 angka', 'Nomor telepon contact person tidak valid'],
];
const CLASS_CHECKS = { title: 'Validasi kelas dan jadwal', rows: [...CLASS_BASIC, ...CLASS_MORE] };
export const MATERIAL_CHECKS = { title: 'Validasi materi', rows: [
  ['Cara penyusunan', 'Belum dipilih', 'Pilih cara penyusunan materi'],
  ['Subcon', 'Diserahkan ke Subcon, tetapi Subcon kosong', 'Pilih Subcon penyusun materi'],
  ['Chapter', 'Kerjakan sendiri, tetapi belum ada chapter', 'Minimal satu chapter'],
  ['Isi chapter', 'Nama, tipe, Learning Hours, atau isi sesuai tipe kosong', 'Nama chapter / Tipe chapter / Learning Hours / Berkas video / Isi artikel / Berkas dokumen / Tautan materi'],
  ['Kuis', 'Belum ada soal, atau soalnya belum lengkap', 'Minimal satu soal kuis / Soal kuis belum lengkap'],
  ['Pre-test dan post-test', 'Dinyalakan, tetapi tanpa soal, soal belum lengkap, atau tanpa durasi', 'Minimal satu soal / Ada soal yang belum lengkap / Durasi'],
  ['Soal pilihan', 'Pertanyaan kosong, kurang dari dua pilihan, tidak ada pilihan berpoin (pre/post-test), batas pilihan salah, atau jawaban benar kuis belum ditandai', 'Ada soal yang belum lengkap'],
] };
const WALLET_CHECK = ['Saldo wallet', 'Saldo tersedia kurang dari total Harga Vendor semua kelas di wallet itu', 'Saldo tersedia "…" tidak cukup untuk Harga Vendor'];
const publishChecks = (title) => ({ title, rows: [
  WALLET_CHECK,
  ['Wallet pembayar', 'Wallet dinonaktifkan', 'Wallet "…" nonaktif. Pilih wallet lain.'],
] });
const VENDOR_SEND = ['Kirim', 'Vendor berstatus Freeze, Nonaktif, atau masa berlakunya habis', 'Tombol kirim tidak bisa dipakai'];
const VENDOR_CHECK = { title: 'Pemeriksaan saat dikirim', rows: [VENDOR_SEND] };

// Form per langkah beserta gambarnya (gambar milik artikel kamus isian).
const at = (step, form, shot, n) => ({ ...form, title: `${step}: ${form.title.replace('Isian: ', '')}`, shot: shot && { topic: shot, n } });
const courseForms = () => [at('Langkah 1', { ...COURSE_FORM, title: 'data kursus' }, 'f-kursus', 1)];
const SHOT_OF = [1, 2, 3, 4, 7, 5, 6];
const classForms = (step) => CLASS_FORMS.map((x, i) => at(step, x, 'f-kelas', SHOT_OF[i]));
const materialForms = (step) => [at(step, MODE_FORM, 'v-kursus', 3), at(step, MATERIAL_FORMS[0], 'f-materi', 2), at(step, MATERIAL_FORMS[1], 'f-materi', 1)];
const MATERIAL_RULES = [
  ['Memilih Kerjakan sendiri', 'Semua chapter dan tes wajib lengkap sebelum dikirim.'],
  ['Memilih Serahkan ke Subcon', 'Cukup memilih Subcon; materi disusun setelah kelas terbit.'],
  ['Pre-test atau post-test dinyalakan', 'Soalnya wajib disusun di bagian materi.'],
];
const COURSE_RULES = [
  ['Rumpun jabatan diganti', 'Fungsi jabatan yang sudah dipilih dikosongkan.'],
  ['Ada isian wajib kosong', 'Tetap boleh pindah langkah; tombol akhir menolak dan menampilkan daftar Lengkapi.'],
];
// createSubmission (type CLASS): semua isian disalin kecuali nama, batch, dan jadwal.
const NOT_COPIED = ['Nama kelas', 'Batch', 'Tanggal mulai', 'Waktu mulai', 'Tanggal selesai', 'Waktu selesai', 'Berlaku selamanya'];
const COPIED = [...CLASS_FORMS.flatMap((x) => x.fields.map((y) => y[0])).filter((n) => !NOT_COPIED.includes(n)), 'Cara penyusunan', 'Subcon'];
const newClass = (done, sendRows) => ({
  copied: COPIED,
  forms: [...classForms('Kelas'), ...materialForms('Materi')],
  rules: [
    ['Materi kelas terakhir sudah siap', 'Chapter, pre-test, dan post-test ikut disalin, dan cara penyusunan menjadi Kerjakan sendiri.'],
    ['Materi kelas terakhir belum siap', 'Materi tidak disalin. Bila kelas itu memakai Subcon, Subconnya disalin.'],
    ['Data kursus', 'Diwarisi dan tidak bisa diubah di sini.'],
    ['Nomor batch', 'Otomatis melanjutkan batch terakhir.'],
    ...CLASS_RULES.filter(([a]) => a !== 'Menambah batch'), ...MATERIAL_RULES,
  ],
  checks: [CLASS_CHECKS, MATERIAL_CHECKS, ...sendRows],
  table: ['Yang disalin dan yang harus diisi', [
    ['Disalin, boleh diubah', 'Semua isian kelas terakhir, termasuk gambar, target, wallet pembayar, harga, sertifikat, dan dokumen. Materi ikut bila sudah siap.'],
    ['Wajib diisi', 'Tanggal mulai, waktu mulai, tanggal selesai, dan waktu selesai (atau centang Berlaku selamanya).'],
    ['Opsional', 'Nama kelas. Bila kosong, otomatis "Batch" dan nomornya.'],
    ['Perlu diperiksa', 'Target Wajib Kelas dan wallet pembayar: peserta di target didaftarkan lagi saat terbit, dan saldo wallet harus cukup.'],
    ['Kelas lama yang datanya belum lengkap', 'Isian yang kosong di kelas terakhir tetap kosong dan harus diisi.'],
  ]],
  faq: [['Kenapa tombol kirim menolak padahal isian sudah disalin?', 'Jadwal selalu harus diisi, dan isian yang kosong di kelas terakhir ikut kosong. Lihat nama isian di bilah bawah, lalu lengkapi.'], ['Bisa dua pengajuan kelas di satu kursus?', done]],
});

// ---- Artikel kamus isian (gambar diambil dari draft contoh Vendor) ----
export const formTopics = (coursePath, materialPath = `${V}?langkah=3`) => [
  {
    id: 'f-kursus', title: 'Kamus isian: data kursus', path: coursePath,
    intro: 'Arti setiap isian di langkah 1 (Tentang kursus), mana yang wajib, dan apa akibatnya.',
    flow: [['Anda', 'Isi data wajib'], ['Anda', 'Pilih rumpun jabatan'], ['Sistem', 'Menampilkan pratinjau beranda'], ['Anda', 'Lanjut ke langkah 2']],
    shots: [
      { title: 'Bagian Wajib diisi', path: `${V}?langkah=1`, marks: [['#field-title', 'Nama kursus', 'Judul yang dilihat peserta.'], ['#field-fundamental', 'Dasar pembuatan', 'Alasan kursus dibutuhkan.'], ['#field-objective', 'Tujuan', 'Kemampuan setelah selesai.'], ['Keterampilan', 'Hasil yang diharapkan', 'Pilih minimal satu.']] },
      { title: 'Bagian Tampil untuk siapa', path: `${V}?langkah=1`, scroll: '#field-category', marks: [['#field-category', 'Rumpun jabatan', 'Menentukan muncul di beranda siapa.'], ['Fungsi jabatan', 'Fungsi jabatan', 'Mempersempit sasaran.'], ['Kursus ini akan muncul', 'Pratinjau', 'Penjelasan otomatis kursus muncul di baris mana.']] },
    ],
    forms: [COURSE_FORM],
    rules: [['Rumpun jabatan diganti', 'Fungsi jabatan yang sudah dipilih dikosongkan.'], ['Penyelenggara = Vendor (Admin)', 'Hanya langkah 1 dan 2; tombol akhir menjadi Kirim ke Vendor.'], ['Pindah halaman sebelum selesai', 'Aman, draft tersimpan otomatis.']],
    errors: [['Isian berwarna merah', 'Isian wajib masih kosong. Tombol Lengkapi di langkah terakhir membawa Anda ke isian itu.'], ['Vendor tidak muncul di pilihan', 'Vendor sedang Freeze atau Nonaktif, atau di luar cakupan entitas Anda.']],
  },
  {
    id: 'f-kelas', title: 'Kamus isian: kelas dan jadwal', path: coursePath,
    intro: 'Arti semua isian kelas di langkah 2, lengkap dengan kondisi yang mengunci atau mewajibkan isian lain.',
    flow: [['Anda', 'Tambah batch'], ['Anda', 'Isi identitas dan jadwal'], ['Anda', 'Pilih pembayaran dan target'], ['Sistem', 'Mengunci isian yang otomatis'], ['Anda', 'Isi evaluasi dan sertifikat']],
    shots: [
      { title: 'Identitas kelas', path: `${V}?langkah=2`, scroll: '#field-images', marks: [['#field-images', 'Gambar kelas', 'Wajib, 1 sampai 3 gambar.'], ['#field-category', 'Kategori', 'Corporate Foundation sampai Individual Development Program.'], ['#field-classKind', 'Jenis', 'Pelatihan, Workshop, atau Sertifikasi.'], ['#field-classType', 'Tipe', 'Internal atau eksternal.'], ['#field-difficulty', 'Tingkat kesulitan', 'Basic sampai Advanced.']] },
      { title: 'Metode dan jadwal', path: `${V}?langkah=2`, scroll: '#field-startDate', marks: [['#field-method', 'Metode pembelajaran', 'Online atau Offline. Offline wajib mengisi kota dan lokasi.'], ['#field-startDate', 'Tanggal mulai', 'Mulai hari ini atau setelahnya.'], ['#field-endDate', 'Tanggal selesai', 'Aktif setelah tanggal mulai diisi.'], ['Berlaku selamanya', 'Berlaku selamanya', 'Untuk kelas tanpa tanggal selesai.']] },
      { title: 'Peserta, akses, dan pembayaran', path: `${V}?langkah=2`, scroll: '#field-quota', marks: [['Atur target', 'Target Wajib Kelas', 'Siapa yang wajib ikut.'], ['#field-isPublic', 'Akses publik', 'Siapa yang bisa melihat kelas.'], ['#field-minParticipants', 'Peserta minimum', 'Tidak boleh di bawah target.'], ['#field-quota', 'Peserta maksimum', 'Jumlah kursi.'], ['#field-paymentMethod', 'Metode pembayaran', 'Penentu banyak aturan lain.']] },
      { title: 'Harga dan penyelenggara', path: `${V}?langkah=2`, scroll: '#field-subconId', marks: [['Masukkan harga', 'Harga Subcon', 'Wajib bila memakai Subcon.'], ['#field-price', 'Harga katalog', 'Harga untuk peserta.'], ['#field-subconId', 'Nama Subcon', 'Atau kerjakan sendiri.']] },
      { title: 'Evaluasi, sertifikat, dan tes', path: `${V}?langkah=2`, scroll: '#field-certificates', marks: [['#field-evaluationLevel', 'Level evaluasi', 'Bisa mengunci tes.'], ['#field-certificates', 'Sertifikat', 'Pilih minimal satu dan templatenya.'], ['Ada pre-test', 'Tes', 'Nyalakan bila perlu.']] },
      { title: 'Administrasi', path: `${V}?langkah=2`, scroll: '#field-documents', marks: [['#field-documents', 'Dokumen pendukung', 'Maksimal tiga berkas.']] },
      { title: 'Subcon, trainer, dan contact person', path: `${V}?langkah=2`, scroll: 'Contact person', marks: [['#field-subconId', 'Nama Subcon', 'Atau kerjakan sendiri.'], ['Contact person', 'Contact person', 'Pegawai atau pihak luar.']] },
    ],
    forms: CLASS_FORMS,
    rules: CLASS_RULES,
    errors: CLASS_ERRORS,
    faq: [
      ['Kenapa harga katalog tidak bisa diisi?', 'Karena kelas punya Target Wajib Kelas. Biayanya ditanggung wallet perusahaan, jadi katalog Rp 0.'],
      ['Kenapa tes tidak bisa dinyalakan?', 'Level evaluasi 1 mengunci tes mati. Pilih Level 2 atau 3.'],
      ['Apakah bisa diubah setelah terbit?', 'Vendor dan Subcon tidak bisa. Admin Corpu bisa mengubahnya lewat tombol Ubah di tab Kelas pada detail kursus. Periksa semuanya sebelum mengirim.'],
    ],
  },
  ...materialTopic(materialPath),
];

export const materialTopic = (path, shotPath = '/vendor/tugas/materi/k87') => [
  {
    id: 'f-materi', title: 'Kamus isian: materi dan soal', path,
    intro: 'Cara mengisi chapter, video, dokumen, dan soal tes, beserta syarat lengkapnya.',
    flow: [['Anda', 'Pilih bagian'], ['Anda', 'Isi sampai bertanda centang'], ['Anda', 'Ulangi untuk semua bagian'], ['Anda', 'Kirim atau konfirmasi']],
    shots: [
      { title: 'Soal tes', path: shotPath, scroll: 'Pilihan 1', marks: [['Durasi (menit)', 'Durasi', 'Lama pengerjaan tes.'], ['Pilihan 1', 'Pilihan jawaban', 'Minimal dua pilihan.'], ['Tambah pilihan', 'Tambah pilihan', 'Menambah pilihan jawaban.']] },
      { title: 'Chapter', path: shotPath, prep: ['1. Peran Bea Cukai'], marks: [['Nama chapter', 'Nama chapter', 'Judul materi.'], ['Learning Hours (menit)', 'Learning Hours', 'Dicatat ke peserta.'], ['Tambah chapter', 'Tambah chapter', 'Menambah materi baru.']] },
    ],
    forms: MATERIAL_FORMS,
    rules: [
      ['Tipe chapter diganti', 'Isian wajibnya ikut berganti, misalnya dari video menjadi dokumen.'],
      ['Kelas memakai pre-test/post-test', 'Tes itu wajib punya minimal satu soal lengkap dan durasi.'],
      ['Masih ada bagian belum lengkap', 'Tombol kirim/konfirmasi ditolak dan jumlah kekurangannya disebut.'],
      ['Sudah dikirim ke Vendor', 'Subcon tidak bisa mengubah sampai Vendor memutuskan. Vendor boleh langsung mengubah.'],
    ],
    errors: [['Berkas asli maksimal 2 GB', 'Bagi video menjadi beberapa chapter, atau ekspor ulang dengan ukuran lebih kecil.'], ['Ada soal yang belum lengkap', 'Periksa pertanyaan, minimal dua pilihan, poin pilihan (pre/post-test) atau jawaban benar (kuis), dan batas pilihan.'], ['Masih ada … isian materi yang belum lengkap', 'Buka bagian yang belum bertanda centang di daftar isi.']],
  },
];

// ---- Rincian tambahan untuk artikel yang sudah ada ----
export const DETAILS = {
  'p-beranda': {
    process: [['Anda', 'Klik Pilih minat di beranda', 'Beranda menyesuaikan kursus', 'Tidak wajib dan bisa diubah kapan saja'], ['Anda', 'Lihat Lanjutkan belajar', 'Langsung ke langkah terakhir', 'Kosong bila belum ikut kursus'], ['Anda', 'Buka Pengembangan Saya', 'Melihat LH, kompetensi, sertifikat, dan CV', '']],
    forms: [{ title: 'Isian: Minat', fields: [['Rumpun jabatan', 'O', 'Pilih sampai 5 rumpun.', 'Dipilihkan lebih dulu dari aspirasi karier Anda, boleh diubah.', 'Kepatuhan'], ] }],
    faq: [['Kenapa kursus saya berbeda dengan teman?', 'Beranda mengikuti jabatan, minat, dan kursus yang diwajibkan untuk Anda.']],
  },
  'p-daftar': {
    process: [
      ['Anda', 'Pilih kursus dan batch', 'Harga dan kursi terlihat', 'Kelas tidak terlihat bila Akses publik Tidak dan Anda bukan peserta wajib'],
      ['Sistem', 'Memeriksa jenis pembayaran', 'Individual Wallet: cek saldo. Corporate Wallet: hanya peserta wajib. Group dan Entitas Wallet: menunggu persetujuan', ''],
      ['Anda', 'Klik Daftar dan bayar (IW)', 'Muncul konfirmasi harga dan sisa saldo', 'Saldo kurang: tombol mati, minta top up'],
      ['Anda', 'Klik Ya, bayar', 'Saldo dipotong, langsung terdaftar', 'Batal: saldo tidak berubah'],
      ['Anda', 'Klik Ajukan pendaftaran (GW atau EW)', 'Status Menunggu persetujuan', 'GW: Admin Wallet Corpu Pusat, lalu Admin Corpu. EW: atasan Anda, lalu Admin Corpu entitas pemilik wallet'],
      ['Sistem', 'Mendaftarkan peserta wajib (CW)', 'Otomatis saat kelas terbit, Rp 0', ''],
      ['Anda', 'Batalkan pendaftaran (IW, daftar sendiri, sebelum kelas mulai)', 'Langsung batal, kursi dilepas, saldo dikembalikan penuh', 'Admin Corpu dan Vendor penyelenggara diberi tahu'],
      ['Anda', 'Ajukan penolakan (IW, kelas wajib untuk Anda, sebelum kelas mulai)', 'Menunggu keputusan Admin Corpu; Anda tetap terdaftar dan bisa belajar', 'Disetujui: pendaftaran batal, saldo yang dibayar kembali penuh. Ditolak: tetap terdaftar, alasannya dikirim ke Anda'],
    ],
    forms: [{ title: 'Isian: Minta top up', fields: [['Jumlah', 'W', 'Nominal yang diminta.', 'Lebih dari 0.', 'Rp 500.000'], ['Keperluan', 'O', 'Untuk apa.', 'Membantu Admin memutuskan.', 'Kursus Manajemen Risiko']] }],
    rules: [['Kelas Individual Wallet', 'Hanya bisa dibayar dari wallet pribadi.'], ['Membatalkan kelas Individual Wallet', 'Hanya sebelum kelas mulai. Daftar sendiri: langsung batal. Kelas wajib untuk Anda: ajukan penolakan ke Admin Corpu. Saldo yang dibayar kembali penuh.'], ['Membatalkan kelas Corporate, Group, atau Entitas Wallet', 'Tidak bisa dari sisi peserta dan tidak ada pengembalian saldo. Hanya Admin Corpu atau Vendor yang bisa mengeluarkan peserta.'], ['Kelas sudah mulai', 'Tombol Batalkan pendaftaran dan Ajukan penolakan hilang. Hubungi Admin Corpu atau Vendor penyelenggara.'], ['Kuota habis', 'Tombol Kuota penuh. Pilih batch lain.'], ['Kelas penugasan, Anda di luar target', 'Hanya bisa dilihat; tombol bertuliskan Khusus peserta penugasan.'], ['Kursus diarsipkan', 'Tidak bisa didaftari lagi; yang sudah terdaftar tetap bisa belajar.']],
    errors: [['Saldo wallet tidak cukup', 'Minta top up, lalu daftar lagi setelah disetujui.'], ['Kuota kelas sudah penuh', 'Pilih batch lain.'], ['Kelas ini khusus peserta penugasan', 'Anda bukan peserta wajib kelas ini. Minta Admin Corpu entitas Anda bila butuh kelas serupa.'], ['Anda sudah terdaftar di kelas ini', 'Buka lewat Lanjutkan belajar.'], ['Kelas sudah dimulai. Hubungi Admin Corpu atau Vendor penyelenggara bila perlu membatalkan.', 'Pembatalan sendiri hanya sebelum kelas mulai.'], ['Pengajuan penolakan Anda masih menunggu keputusan Admin Corpu.', 'Tunggu keputusannya; Anda diberi tahu lewat lonceng.']],
  },
  'p-belajar': {
    process: [
      ['Anda', 'Kerjakan pre-test', 'Nilai awal tercatat', 'Dilewati bila kelas tanpa pre-test'],
      ['Anda', 'Pelajari chapter satu per satu', 'Klik Tandai selesai, LH bertambah', 'Chapter berikutnya terkunci sampai selesai'],
      ['Anda', 'Kerjakan post-test', 'Nilai terbaik dipakai', 'Belum lulus: ulangi, maksimal 3 kali'],
      ['Vendor / Admin Corpu', 'Menilai jawaban essay dan unggah file (bila ada)', 'Nilai akhir keluar, Anda diberi tahu', 'Selama belum dinilai: Menunggu penilaian'],
      ['Anda', 'Isi penilaian kelas', 'Rating dan semua pertanyaan evaluasi', 'Tanpa ini kelas tidak selesai'],
      ['Sistem', 'Menerbitkan sertifikat', 'Kehadiran, dan Kelulusan bila nilai cukup', 'Nilai kurang: hanya Kehadiran'],
    ],
    forms: [{ title: 'Isian: Penilaian kelas', fields: [['Rating bintang', 'W', 'Beri 1 sampai 5 bintang.', '', ''], ['Pertanyaan evaluasi', 'W', 'Jawab semua pertanyaan.', 'Tidak bisa dikirim bila ada yang kosong.', ''], ['Ulasan', 'O', 'Tulis kesan Anda.', '', '']] }],
    errors: [['Selesaikan semua chapter terlebih dulu', 'Post-test terbuka setelah semua chapter ditandai selesai.'], ['Kesempatan mengerjakan post-test sudah habis', 'Sertifikat Kelulusan tidak bisa didapat di kelas ini.'], ['Materi sedang disiapkan', 'Anda sudah terdaftar; tunggu notifikasi materi siap.']],
  },
  'p-sertifikat': {
    process: [
      ['Anda', 'Tambah sertifikat, pilih Klaim Learning Hour', 'Formulir tiga bagian: kursus, sertifikat dan LH, dokumen', ''],
      ['Anda', 'Isi lalu klik Lanjut', 'Ringkasan klaim tampil untuk diperiksa', 'Ada yang salah: klik Kembali'],
      ['Anda', 'Kirim klaim', 'Status Menunggu peninjauan Admin Corpu', 'Klaim ganda ditolak sistem'],
      ['Admin Corpu', 'Meninjau: menentukan menit LH, kompetensi, dan sumber pelatihan', 'Disetujui: LH bertambah sebesar menit yang disetujui', 'Ditolak: catatan dikirim, LH tidak bertambah'],
      ['Anda', 'Klaim ditolak: Perbaiki dan kirim ulang', 'Kembali menunggu peninjauan; riwayat penolakan tetap tersimpan', ''],
      ['Sistem', 'Mengingatkan 60 hari sebelum kadaluarsa', 'Status Segera kadaluarsa', ''],
    ],
    forms: [{ title: 'Isian: Klaim Learning Hour', fields: [
      ['Nama sertifikasi', 'W', 'Sesuai sertifikat.', '', 'Sertifikasi K3 Umum'],
      ['Penyelenggara', 'W', 'Lembaga penyelenggara.', '', 'BNSP'],
      ['Trainer', 'O', 'Nama pengajar.', '', ''],
      ['Tanggal mulai dan selesai kursus', 'W', 'Periode kursus.', 'Selesai tidak boleh sebelum mulai, dan tidak setelah hari ini (hanya kursus yang sudah selesai).', '2–6 Nov 2026'],
      ['Deskripsi kursus', 'W', 'Apa yang dipelajari.', 'Dibaca Admin saat meninjau.', 'Identifikasi bahaya dan pengendalian risiko di area kerja.'],
      ['Jenis sertifikat', 'A', 'Selalu Sertifikasi.', 'Pelatihan, webinar, dan seminar tidak menambah Learning Hour.', 'Sertifikasi'],
      ['Nomor sertifikat', 'O', 'Nomor di sertifikat.', 'Nomor yang sudah pernah diklaim ditolak.', ''],
      ['Tanggal terbit sertifikat', 'W', 'Tanggal di sertifikat.', 'Tidak boleh sebelum kursus dimulai. LH masuk ke bulan dan tahun ini.', ''],
      ['Berlaku hingga', 'K', 'Tanggal kadaluarsa sertifikat. Centang Tanpa masa berlaku bila tidak ada.', 'Tidak boleh sebelum tanggal terbit.', ''],
      ['Jumlah Learning Hour (menit)', 'W', 'Lama belajar dalam menit.', '1 sampai 30.000 menit. Admin bisa mengoreksinya.', '90 untuk 1,5 jam'],
      ['Sertifikat', 'W', 'Berkas sertifikat.', 'PDF, PNG, atau JPG, maksimal 5 MB.', ''],
      ['Flyer atau bukti pendaftaran', 'O', 'Bukti tambahan.', 'Membantu Admin memeriksa.', ''],
    ] }],
    rules: [['Yang bisa diklaim', 'Hanya sertifikasi. Sertifikat pelatihan, webinar, atau seminar bisa disimpan lewat Unggah sertifikat atau Isi manual, tanpa menambah LH.'], ['Sertifikat terbit tahun lalu', 'Tetap tercatat, tetapi tidak menambah LH tahun ini.'], ['Kadaluarsa kurang dari 60 hari', 'Status Segera kadaluarsa dan muncul pengingat.'], ['Satu kursus satu klaim', 'Klaim dengan nomor sertifikat sama, atau nama sama di tanggal yang bertumpuk, ditolak. Klaim yang ditolak Admin tidak dihitung.'], ['LH yang bertambah', 'Sebesar menit yang disetujui Admin, bisa berbeda dari yang Anda ajukan.']],
    faq: [['Kenapa klaim saya ditolak sistem padahal belum pernah dikirim?', 'Ada klaim lain dengan nomor sertifikat yang sama, atau nama sama di tanggal yang bertumpuk.'], ['Bisakah mengklaim kursus yang masih berjalan?', 'Tidak. Klaim hanya untuk kursus yang tanggal selesainya sudah lewat atau hari ini.']],
  },
  'p-wallet': {
    process: [['Admin', 'Mengatur saldo awal tahun', 'Saldo masuk ke semua pegawai', ''], ['Anda', 'Membeli kursus', 'Saldo berkurang, tercatat di riwayat', ''], ['Anda', 'Minta top up', 'Menunggu DH/GH atau atasan, lalu Admin Corpu Pusat', 'Ditolak: saldo tetap, alasan dikirim ke Anda'], ['Sistem', 'Akhir tahun', 'Sisa saldo hangus, saldo awal baru masuk 1 Januari', '']],
    rules: [['Dua bulan sebelum akhir tahun', 'Muncul peringatan saldo akan hangus.'], ['Pendaftaran berbayar ditolak', 'Saldo dikembalikan.']],
  },
  'v-mulai': { process: [['Vendor', 'Terima permintaan atau ajukan sendiri', 'Draft pengajuan', ''], ['Vendor', 'Kirim', 'Menunggu review Admin Corpu', ''], ['Admin Corpu', 'Memutuskan', 'Terbit', 'Revisi: perbaiki lalu kirim ulang. Tolak: ditutup'], ['Subcon / Vendor', 'Siapkan materi', 'Vendor mengonfirmasi', 'Belum siap 14 hari sebelum kelas: pengingat'], ['Peserta', 'Belajar dan menilai', 'Muncul di laporan', '']], rules: [['Status Freeze', 'Anda bisa masuk, tetapi tidak bisa mengajukan atau menerima pekerjaan baru.'], ['Masa berlaku habis', 'Otomatis Freeze sampai Admin memperpanjang.']] },
  'v-kursus': {
    process: [
      ['Vendor', 'Isi Tentang kursus', 'Langkah 1 hijau', ''],
      ['Vendor', 'Isi kelas per batch', 'Langkah 2 hijau', ''],
      ['Vendor', 'Pilih cara menyusun materi', 'Kerjakan sendiri: susun sekarang. Subcon: setelah terbit', ''],
      ['Vendor', 'Periksa ringkasan', 'Semua isian wajib lengkap', 'Klik Lengkapi pada isian yang kurang'],
      ['Vendor', 'Kirim ke Admin Corpu', 'Pengajuan terkunci selama direview', 'Bisa ditarik kembali sebelum diputuskan'],
      ['Admin Corpu', 'Memutuskan', 'Terbit, peserta wajib langsung terdaftar', 'Revisi atau ditolak dengan alasan'],
    ],
    forms: [...courseForms(), ...classForms('Langkah 2'), ...materialForms('Langkah 3')],
    checks: [COURSE_CHECKS, CLASS_CHECKS, MATERIAL_CHECKS, VENDOR_CHECK, publishChecks('Pemeriksaan saat Admin menerbitkan')],
    rules: [...COURSE_RULES, ...CLASS_RULES, ...MATERIAL_RULES, ['Draft', 'Hanya Anda yang melihat; tersimpan otomatis setiap perubahan.'], ['Menunggu review', 'Tidak bisa diubah. Gunakan Tarik kembali bila perlu.'], ['Saldo wallet pembayar kurang', 'Pengajuan tidak bisa diterbitkan.']],
    faq: [['Bagaimana bila salah kirim?', 'Buka Pengajuan Saya, menu titik tiga, Tarik kembali.'], ['Berapa lama direview?', 'Tidak ada batas waktu tetap. Setelah tiga hari, Admin mendapat pengingat.']],
  },
  'v-kelas': { process: [['Vendor', 'Pilih kursus terbit', 'Semua isian kelas terakhir disalin, kecuali nama dan jadwal', 'Bila masih ada pengajuan kelas di kursus itu, tombolnya menjadi Buka'], ['Vendor', 'Isi jadwal dan periksa isian lain', 'Satu layar: kelas, lalu materi', 'Bilah bawah menyebut isian yang masih kurang'], ['Vendor', 'Kirim ke Admin Corpu', 'Menunggu review', ''], ['Admin Corpu', 'Memeriksa kelas saja', 'Kursus tidak direview ulang', '']], ...newClass('Tidak untuk Vendor. Selesaikan atau buka pengajuan kelas yang masih berjalan lebih dulu.', [VENDOR_CHECK, publishChecks('Pemeriksaan saat Admin menerbitkan')]) },
  'v-permintaan': { process: [['Admin', 'Mengirim permintaan (singkat atau lengkap dua langkah)', 'Masuk Tugas Saya', ''], ['Vendor', 'Terima', 'Draft terisi; semua data kursus dan kelas boleh diubah, kecuali entitas pemilik', 'Tolak: alasan wajib'], ['Vendor', 'Lengkapi harga, trainer, sertifikat, dokumen, materi', 'Kirim untuk review', 'Batal sanggup: Tolak permintaan di menu titik tiga'], ['Admin', 'Review', 'Terbit', '']], forms: [{ title: 'Isian: Tolak permintaan', fields: [['Alasan', 'W', 'Kenapa tidak bisa.', 'Minimal 10 huruf; dikirim ke Admin yang mengajukan.', 'Belum ada trainer bersertifikat']] }] },
  'v-status': { rules: [['Draft belum pernah dikirim', 'Bisa dihapus.'], ['Draft atau revisi dari permintaan Admin', 'Tolak permintaan (alasan wajib).'], ['Revisi buatan sendiri', 'Batalkan pengajuan (alasan wajib).'], ['Menunggu review', 'Tarik kembali menjadi draft.'], ['Terbit, ditolak, dibatalkan', 'Tidak bisa diubah lagi.']] },
  'v-materi': { process: [['Subcon', 'Mengirim materi', 'Menunggu konfirmasi', ''], ['Vendor', 'Memeriksa dan mengubah', 'Perubahan dicatat dan terlihat Subcon', ''], ['Vendor', 'Konfirmasi', 'Materi siap, peserta diberi tahu', 'Ditolak bila masih ada yang belum lengkap']] },
  'v-mitra': { forms: [{ title: 'Isian: Subcon', fields: [['Nama Subcon', 'W', 'Nama lembaga.', '', ''], ['Tipe Subcon', 'W', 'Internal atau Eksternal.', 'Internal boleh beberapa akun; Eksternal hanya satu akun.', ''], ['PIC', 'O', 'Pilih dari daftar user: karyawan internal atau user eksternal.', 'Ketik minimal 3 huruf. Email dan telepon terisi otomatis.', ''], ['Bidang', 'O', 'Bidang keahlian, diketik sendiri.', '', 'Materi K3'], ['Berlaku mulai dan sampai', 'W', 'Masa kontrak Subcon.', 'Sampai harus sesudah mulai, atau centang Berlaku selamanya. Habis = otomatis Nonaktif.', '']] }, TRAINER_FORM], errors: [['Lengkapi masa berlaku Subcon.', 'Isi Berlaku mulai, lalu Berlaku sampai atau centang Berlaku selamanya.'], ['Masa berlaku Subcon sudah habis. Isi tanggal berakhir yang baru.', 'Saat mengaktifkan kembali, isi tanggal berakhir baru di dialog Ubah status.']] },
  'v-laporan': { rules: [['Saringan diubah', 'Angka ringkasan dan tabel ikut berubah.'], ['Centang baris', 'Hanya baris tercentang yang diunduh; tanpa centang, semua.']] },
  's-tugas': { process: [['Vendor', 'Memilih Anda di kelas', 'Tugas muncul setelah kursus terbit', ''], ['Subcon', 'Menyusun', 'Tersimpan otomatis', ''], ['Subcon', 'Kirim', 'Menunggu Vendor', 'Ditolak bila belum lengkap'], ['Vendor', 'Konfirmasi', 'Materi siap', '']], rules: [['Kelas mulai kurang dari 14 hari', 'Anda mendapat pengingat H-14, H-7, dan H-1.']] },
  's-materi': { faq: [['Bisa mengubah setelah dikirim?', 'Tidak, sampai Vendor memutuskan.'], ['Bisa memakai materi lama?', 'Bisa, klik Salin dari kelas lain.'], ['Bagaimana mengisi banyak chapter sekaligus?', 'Klik Impor chapter dari berkas, unduh templat, isi di Excel, simpan sebagai CSV UTF-8, lalu pilih berkasnya.'], ['Kenapa video tidak ikut terimpor?', 'Video harus diunggah dari perangkat. Impor hanya membuat kerangkanya; unggah videonya di chapter itu.'], ['Siapa menilai soal essay?', 'Vendor penyelenggara atau Admin Corpu, di menu Penilaian Tes.']] },
  's-trainer': { forms: [TRAINER_FORM] },
  'a-mulai': { process: [['Vendor', 'Mengajukan kursus', 'Antrean Review', ''], ['Admin', 'Memutuskan', 'Terbit', 'Revisi atau tolak'], ['Sistem', 'Mendaftarkan peserta wajib', 'Peserta diberi tahu', ''], ['Admin', 'Menyetujui pendaftaran, top up, sertifikat', 'Pengaju diberi tahu', ''], ['Admin', 'Memantau Dashboard dan Laporan', '', '']], rules: [['Admin Corpu Pusat', 'Melihat dan mengatur semua entitas.'], ['Admin Corpu Entitas', 'Hanya entitasnya dan entitas di bawahnya.'], ['Superadmin', 'Semua yang Admin Pusat bisa, ditambah user dan role.']] },
  'a-review': { process: [['Admin', 'Baca semua bagian', 'Data kursus, kelas, materi', ''], ['Admin', 'Beri catatan per bagian', 'Catatan tersimpan sampai diputuskan', ''], ['Admin', 'Setujui dan terbitkan', 'Kelas terbit, peserta wajib terdaftar, saldo wallet ditahan', 'Gagal bila saldo wallet kurang'], ['Admin', 'Minta revisi', 'Kembali ke Vendor', 'Minimal satu catatan'], ['Admin', 'Tolak', 'Pengajuan ditutup', 'Alasan minimal 10 huruf']], errors: [['Tulis minimal satu catatan revisi', 'Klik Beri catatan di bagian yang kurang.'], ['Tuliskan alasan penolakan, minimal 10 huruf', 'Jelaskan supaya Vendor paham.'], ['Pengajuan ini tidak sedang menunggu review', 'Vendor sudah menariknya kembali.']] },
  'a-buat': { process: [['Admin', 'Isi langkah 1 sampai 4', 'Sama dengan form Vendor', ''], ['Admin', 'Terbitkan', 'Langsung tampil tanpa review', ''], ['Sistem', 'Peserta wajib terdaftar', 'Subcon mendapat tugas bila dipilih', '']], forms: [...courseForms(), ...classForms('Langkah 2'), ...materialForms('Langkah 3')], checks: [COURSE_CHECKS, CLASS_CHECKS, MATERIAL_CHECKS, publishChecks('Pemeriksaan saat menerbitkan')], rules: [...COURSE_RULES, ...CLASS_RULES, ...MATERIAL_RULES] },
  'a-kelas': { process: [['Admin', 'Buka detail kursus, klik Tambah kelas', 'Draft kelas baru', ''], ['Admin', 'Isi jadwal dan periksa isian lain', 'Satu layar: kelas, lalu materi', ''], ['Admin', 'Terbitkan', 'Langsung tampil tanpa review; peserta wajib terdaftar', 'Gagal bila saldo wallet kurang']], ...newClass('Bisa untuk Admin: setiap klik Tambah kelas membuat draft baru.', [publishChecks('Pemeriksaan saat menerbitkan')]) },
  'a-vendor': { process: [['Admin', 'Langkah 1: data kursus, pilih Vendor', 'Form menjadi dua langkah', ''], ['Admin', 'Langkah 2: identitas, jadwal, peserta, pembayaran', 'Harga, trainer, kontak, sertifikat, evaluasi, kompetensi, administrasi, dokumen tidak perlu diisi', ''], ['Admin', 'Kirim ke Vendor', 'Draft berubah menjadi permintaan', 'Bisa dibatalkan sebelum dijawab'], ['Vendor', 'Menjawab', 'Terima: melengkapi', 'Tolak: Minta ke Vendor lain'], ['Admin', 'Review', 'Terbit', '']], forms: [...courseForms(), ...classForms('Langkah 2').slice(0, 3)], checks: [{ ...COURSE_CHECKS, rows: [...COURSE_CHECKS.rows, ['Vendor', 'Belum dipilih', 'Vendor penyelenggara']] }, { ...CLASS_CHECKS, rows: CLASS_BASIC }], rules: [...COURSE_RULES, ...CLASS_RULES.slice(0, 6), ['Ganti penyelenggara dari Corpu ke Vendor', 'Isian harga dan lain-lain yang sudah diisi tidak ikut terkirim.'], ['Vendor Freeze atau Nonaktif', 'Tidak bisa dipilih.']] },
  'a-tugas': { forms: [{ title: 'Isian: Buat permintaan kursus', fields: [['Judul kursus', 'W', 'Nama kursus yang diminta.', 'Minimal 5 huruf.', ''], ['Rumpun jabatan', 'W', 'Pilih rumpun.', '', ''], ['Vendor tujuan', 'W', 'Pilih Vendor.', 'Hanya Vendor aktif.', ''], ['Kebutuhan dan alasan', 'W', 'Masalah di unit Anda.', '', ''], ['Tujuan kursus', 'W', 'Hasil yang diinginkan.', '', ''], ['Perkiraan peserta', 'O', 'Jumlah dan unit.', '', '25 operator Regional 1'], ['Tanggal yang diharapkan', 'O', 'Kapan dibutuhkan.', 'Mulai hari ini.', '']] }] },
  'a-kursus': { rules: [['Kelas sudah terbit', 'Bisa diubah lewat tombol Ubah di tab Kelas, tanpa perlu Freeze. Semua isian kelas bisa diubah, termasuk harga dan pembayaran. Perubahan langsung berlaku dan Vendor penyelenggara diberi tahu.'], ['Jadwal atau lokasi kelas diubah', 'Peserta yang sedang mengikuti atau menunggu persetujuan mendapat notifikasi berisi jadwal atau tempat yang baru.'], ['Kelas atau kursus Freeze', 'Tetap bisa diubah. Peserta target baru didaftarkan setelah diaktifkan kembali.'], ['Kelas atau kursus diarsipkan', 'Tidak bisa diubah. Pulihkan dulu.'], ['Kelas sudah punya peserta', 'Metode pembayaran terkunci. Harga baru hanya berlaku untuk pendaftar berikutnya.'], ['Pembayaran wallet sudah disetujui', 'Tetap bisa diubah. Saldo yang sudah dipotong dikembalikan ke wallet lama (tercatat sebagai Pengembalian), lalu permintaan pembayaran baru dikirim ke approver.'], ['Wallet atau Harga Vendor diubah', 'Permintaan pembayaran lama dibatalkan dan yang baru dikirim ke approver. Saldo wallet harus cukup.'], ['Siapa yang bisa mengubah', 'Admin Corpu Pusat: semua kursus dan kelas terbit, termasuk buatan Vendor. Admin Corpu Entitas: hanya kursus entitasnya dan anak perusahaannya (sampai cucu dan cicit). Kursus entitas lain tidak tampil dan tidak bisa dibuka.'], ['Freeze dan Arsipkan', 'Alasan wajib diisi, minimal 10 huruf.'], ['Kursus Freeze', 'Tombol Tambah kelas nonaktif. Draft kelas belum bisa diterbitkan dan pengajuan kelas belum bisa disetujui sampai kursus diaktifkan kembali.'], ['Kelas belum terbit', 'Tampil terpisah dan masih bisa diubah atau direview.'], ['Pembayaran wallet ditolak', 'Muncul tombol Ganti wallet.'], ['Kursus Freeze atau diarsipkan', 'Hilang dari katalog; peserta terdaftar tetap bisa selesai.'], ['Dibuat/diupdate/diterima oleh', 'Diisi otomatis dari riwayat; "-" berarti tidak ada catatannya.']] },
  'a-setuju': {
    process: [['Peserta', 'Ajukan penolakan kelas wajib Individual Wallet, sebelum kelas mulai', 'Muncul di Penolakan kursus wajib; peserta tetap terdaftar', ''], ['Admin', 'Setujui atau Tolak penolakan', 'Setujui: pendaftaran batal, saldo yang dibayar kembali penuh, peserta dan Vendor diberi tahu', 'Tolak: alasan minimal 10 huruf; peserta tetap terdaftar'],['Pegawai', 'Mengajukan Klaim Learning Hour, sertifikat, top up, atau pendaftaran', 'Muncul di halaman ini', ''], ['Admin', 'Klik Periksa, baca rincian dan berkas', 'Isi keputusan', ''], ['Admin', 'Setujui dan tambahkan LH, Setujui, atau Tolak', 'Klaim disetujui: LH pegawai bertambah sebesar menit yang Anda setujui', 'Tolak: catatan minimal 10 huruf; pegawai bisa memperbaiki dan kirim ulang'], ['Sistem', 'Memberi tahu pengaju', '', 'Belum diputuskan: pengingat sesuai Atur pengingat (bawaan 3 hari)']],
    forms: [{ title: 'Isian: Keputusan Klaim Learning Hour', fields: [['Learning Hour disetujui (menit)', 'W', 'Boleh dikoreksi.', '1 sampai 30.000 menit.', '120'], ['Kompetensi terkait', 'W', 'Kompetensi yang dilatih.', 'Minimal satu.', ''], ['Tipe pelatihan', 'A', 'Selalu Sertifikasi.', 'Klaim lama berjenis lain masih memilih tipenya.', 'Sertifikasi'], ['Sumber pelatihan', 'W', 'Pelindo atau Non-Pelindo.', '', ''], ['Catatan untuk pegawai', 'K', 'Catatan untuk pegawai.', 'Wajib minimal 10 huruf bila ditolak.', '']] }, { title: 'Isian: Tolak pendaftaran', fields: [['Alasan', 'W', 'Kenapa ditolak.', 'Minimal 10 huruf, dikirim ke peserta.', '']] }],
    rules: [['Corporate Wallet', 'Hanya diputuskan Admin Corpu Pusat.'], ['Group Wallet', 'Diputuskan Admin Wallet Corpu Pusat.'], ['Entitas Wallet', 'Pembayaran kelas diputuskan Admin Corpu entitas pemilik wallet atau Admin Corpu Pusat. Pendaftaran peserta disetujui atasan peserta di Tim Saya lebih dulu, lalu Admin Corpu entitas itu.'], ['Pembayaran kelas ditolak', 'Saldo yang ditahan dilepas; peserta tetap terdaftar; ganti wallet di detail kursus.'], ['Pendaftaran ditolak', 'Kursi dan uang dikembalikan.'], ['Penolakan kursus wajib', 'Hanya kelas Individual Wallet, diajukan peserta sebelum kelas mulai. Diputuskan Admin Corpu dalam cakupan entitas kursus. Keputusan tercatat di Riwayat kursus.']],
  },
  'a-banner': {
    forms: [{ title: 'Isian: Tambah banner', fields: [
      ['Gambar banner', 'W', 'Unggah gambar iklan.', 'PNG atau JPG, maksimal 5 MB, minimal 1200 × 390 piksel. Lebih lebar dari 1600 piksel: diperkecil otomatis. Ukuran piksel, besar berkas, dan pratinjau tampil setelah diunggah.', ''],
      ['Judul', 'W', 'Nama acara atau pengumuman.', 'Maksimal 70 karakter.', 'Lomba Inovasi Pelindo 2027'],
      ['Keterangan singkat', 'O', 'Satu sampai dua kalimat.', 'Maksimal 160 karakter.', ''],
      ['Penyelenggara', 'W', 'Unit pemasang.', 'Maksimal 60 karakter.', 'Divisi Pengembangan SDM'],
      ['Mulai tayang', 'W', 'Tanggal mulai tampil.', '', ''],
      ['Berakhir tayang', 'W', 'Tanggal berhenti tampil.', 'Tidak boleh sebelum Mulai tayang.', ''],
    ] }, { title: 'Isian: Nonaktifkan banner', fields: [['Alasan', 'W', 'Kenapa dihentikan.', 'Minimal 10 karakter. Tercatat di tabel.', '']] }],
    rules: [['Banner tayang lebih dari 8', 'Hanya 8 teratas yang tampil bergantian; sisanya menunggu giliran.'], ['Siapa yang mengelola', 'Superadmin dan Admin Corpu Pusat. Admin Corpu Entitas hanya melihat.']],
  },
  'a-rekomendasi': { forms: [{ title: 'Isian: Tambah kursus rekomendasi', fields: [['Kursus', 'W', 'Pilih kursus terbit.', 'Tidak boleh sama dalam satu daftar. Maksimal 8 kursus aktif per daftar.', ''], ['Alasan yang tampil', 'W', 'Dibaca peserta.', '', 'Pilihan Corpu bulan ini'], ['Entitas, rumpun, fungsi', 'O', 'Sasaran peserta.', 'Kosong = semua. Fungsi harus dari rumpun yang dipilih. Entitas harus dalam cakupan daftar.', ''], ['Mulai tampil', 'W', 'Tanggal mulai.', '', ''], ['Selesai tampil', 'O', 'Tanggal berhenti.', 'Harus sesudah tanggal mulai.', ''], ['Batas waktu', 'K', 'Tenggat peserta.', 'Wajib untuk daftar Penugasan dan PICA.', '']] }] },
  'a-mitra': { forms: [{ title: 'Isian: Vendor', fields: [['Nama Vendor', 'W', 'Nama perusahaan.', '', ''], ['Terdaftar di entitas', 'W', 'Entitas pengelola.', 'Admin entitas ini dan di atasnya bisa mengatur.', ''], ['Tipe Vendor', 'W', 'Internal atau Eksternal.', 'Internal boleh beberapa akun; Eksternal hanya satu akun.', 'Internal'], ['Berlaku mulai dan sampai', 'W', 'Masa kontrak.', 'Sampai harus sesudah mulai, atau centang Berlaku selamanya. Habis = otomatis Freeze.', ''], ['PIC', 'O', 'Pilih dari daftar user: karyawan internal atau user eksternal.', 'Email dan telepon terisi otomatis.', ''], ['Bidang', 'O', 'Bidang keahlian, diketik sendiri.', '', 'Materi K3']] }, { title: 'Isian: Ubah status Vendor', fields: [['Alasan', 'K', 'Kenapa diubah.', 'Wajib minimal 5 huruf untuk Freeze dan Nonaktif; dibaca Vendor.', '']] }, TRAINER_FORM], errors: [['Masa berlaku Vendor sudah habis. Isi tanggal berakhir yang baru.', 'Di dialog Ubah status, pilih Aktif lalu isi Berlaku sampai. Masa berlaku langsung diperpanjang.'], ['Masa berlaku Subcon sudah habis. Isi tanggal berakhir yang baru.', 'Sama seperti Vendor: isi tanggal berakhir baru saat mengaktifkan kembali.'], ['Lengkapi masa berlaku Subcon.', 'Isi Berlaku mulai, lalu Berlaku sampai atau centang Berlaku selamanya.']] },
  'a-wallet': {
    process: [['Admin Pusat', 'Setel anggaran tahunan', 'Individual Wallet diisi per orang; sisanya dibagi ke Corporate dan Group Wallet', 'Tahun depan: disimpan sebagai rencana, berlaku 1 Januari'], ['Admin Pusat', 'Tambah, Kurangi, atau Pindahkan saldo wallet kapan saja', 'Tercatat di log audit', 'Melebihi anggaran yang belum dibagi atau saldo tersedia: ditolak'], ['Admin Entitas atau Pusat', 'Tambah atau Kurangi saldo Entitas Wallet kapan saja di tahun berjalan', 'Tanpa batas anggaran; tercatat sebagai saldo masuk atau keluar di tab Saldo Entitas Wallet dan Log audit', 'Kurangi melebihi saldo tersedia: ditolak'], ['Admin', 'Buat wallet', 'Siap dipilih di kelas', 'Admin Entitas hanya Entitas Wallet entitasnya'], ['Sistem', 'Kelas terbit', 'Harga Vendor ditahan', 'Saldo kurang: kelas tidak bisa terbit'], ['Approver', 'Menyetujui', 'Saldo dipotong', 'Menolak: saldo dilepas']],
    forms: [{ title: 'Isian: Buat wallet', fields: [['Nama wallet', 'A', 'Nama wallet.', 'Dibuat otomatis, tidak diketik: Corporate Wallet PT Pelabuhan Indonesia (Persero), Wallet Group [nama group], atau Wallet Entitas [nama entitas]. Tiap pemilik hanya punya satu wallet; yang membedakan anggarannya adalah tahun anggaran.', ''], ['Jenis wallet', 'W', 'Corporate, Group, atau Entitas.', 'Corporate dan Group hanya Admin Pusat. Admin Entitas hanya Entitas Wallet. Jenis terkunci setelah dipakai membayar.', ''], ['Entitas', 'A', 'Pemilik wallet.', 'Corporate dan Group otomatis PT Pelabuhan Indonesia (Persero). Entitas Wallet: anak perusahaan pemilik; Admin Entitas otomatis entitasnya.', ''], ['Group pemegang', 'W', 'Pemilik anggaran.', 'Group Wallet: Group di Kantor Pusat.', 'Keuangan Korporat'], ['Group pengguna', 'W', 'Yang boleh memakai.', 'Minimal satu.', ''], ['Saldo awal', 'W', 'Nominal awal.', 'Tidak boleh minus. Corporate dan Group: dari anggaran Pusat yang belum dibagi. Entitas Wallet: tidak dibatasi, tercatat sebagai saldo masuk. Setelah dibuat, ubah lewat Ubah saldo.', ''], ['Admin wallet', 'A', 'Tidak diisi di sini.', 'Semua jenis wallet: diatur di menu Role Management pada modul TMS.', '']] }],
    rules: [['Wallet nonaktif', 'Tidak bisa dipilih dan tidak bisa ditambah saldonya.'], ['Sudah dipakai membayar kelas', 'Jenis wallet tidak bisa diubah.'], ['Saldo sedang ditahan untuk kelas terbit', 'Tidak bisa dikurangi atau dipindahkan.'], ['Pergantian tahun', 'Sisa saldo Corporate, Group, dan Entitas Wallet ditutup (kecuali yang ditahan). Semua saldo kembali Rp 0: Corporate dan Group diisi lagi saat anggaran tahun itu disetel, Entitas Wallet saat Admin Corpu entitasnya menambah saldo.'], ['Tahun baru sebelum anggaran disetel', 'Saldo Corporate, Group, dan Individual Wallet Rp 0 sampai Admin Pusat menyetelnya.'], ['Admin Corpu Entitas', 'Mengelola Entitas Wallet entitasnya sendiri: buat wallet serta tambah dan kurangi saldo tanpa batas anggaran. Entitas Wallet entitas turunan hanya bisa dilihat.'], ['Saldo Entitas Wallet', 'Tidak bisa dipindahkan ke Corporate/Group Wallet atau ke Entitas Wallet entitas lain.']],
  },
  'a-sertifikat': { forms: [{ title: 'Isian: Template sertifikat', fields: [['Nama template', 'W', 'Nama yang mudah dikenali.', '', 'Kelulusan K3 2026'], ['Deskripsi', 'O', 'Keterangan.', 'Maksimal 200 karakter.', ''], ['Kategori', 'W', 'Kehadiran, Kelulusan, atau Sertifikasi.', '', 'Kelulusan'], ['Masa aktif', 'W', 'Jangka waktu atau seumur hidup.', 'Angka lebih dari 0 bila berjangka.', '4 tahun'], ['Penandatangan', 'W', 'Pilih dari menu Penandatangan atau isi manual.', 'Nama dan jabatan wajib. Tanda tangan berupa QR Code yang dibuat sistem.', '']] }, { title: 'Isian: Buat sertifikat manual', fields: [['Template', 'W', 'Pilih template aktif.', '', ''], ['Nama kursus', 'W', 'Judul di sertifikat.', '', ''], ['Tanggal terbit', 'W', 'Tanggal sertifikat.', '', ''], ['Peserta', 'W', 'Pilih penerima.', 'Minimal satu.', '']] }, { title: 'Isian: Penandatangan', fields: [['Penandatangan', 'W', 'Pegawai terdaftar atau pejabat eksternal.', '', ''], ['NIPP', 'K', 'Nomor pegawai.', 'Otomatis untuk pegawai terdaftar; boleh kosong untuk pejabat eksternal.', ''], ['Jabatan', 'W', 'Jabatan di sertifikat.', '', '']] }], rules: [['Template dipakai kelas', 'Tidak bisa dihapus, hanya dinonaktifkan.'], ['Template diubah', 'Sertifikat yang sudah terbit tidak ikut berubah.'], ['Tanda tangan', 'Berupa QR Code yang dibuat sistem saat sertifikat terbit. Tidak perlu gambar tanda tangan, PIN, atau persetujuan penandatangan.'], ['QR dipindai', 'Membuka halaman verifikasi berisi data sertifikat dan penandatangan (nama, NIPP, jabatan).'], ['Sertifikat lama', 'Yang terbit sebelum perubahan ini tetap memakai gambar tanda tangan.'], ['Penandatangan dinonaktifkan', 'Tidak bisa dipilih di template baru. Template dan sertifikat yang sudah ada tidak berubah.']] },
  'a-laporan': { rules: [['Saringan diubah', 'Ringkasan dan tabel ikut berubah.'], ['Kolom', 'Pilih kolom yang tampil dan ikut terunduh.'], ['Bertanda contoh', 'Data pelengkap prototype, bukan pegawai sungguhan.']] },
  'x-role': { process: [['Superadmin', 'Buat role dan hak akses', 'Role siap dipakai', ''], ['Superadmin', 'Undang user atau setujui pendaftaran', 'User aktif', 'Tolak: alasan wajib'], ['Pegawai', 'Minta role', 'Disetujui atasan lalu Superadmin', 'Tolak: alasan minimal 10 huruf']], forms: [{ title: 'Isian: Undang user', fields: [['Tipe user', 'W', 'Internal atau External.', '', ''], ['NIPP', 'K', 'Nomor pegawai.', 'Internal: nama terisi dari data MDM.', ''], ['Vendor atau Subcon, dan peran akun', 'K', 'Perusahaan tempat orang itu bekerja.', 'Untuk External. Pilih Belum ditentukan bila perusahaannya belum ada; orangnya diperiksa di Review Signup. Peran PIC utama atau Anggota dipilih bila perusahaannya Internal.', ''], ['Nama dan jabatan', 'K', 'Nama lengkap dan jabatan.', 'External: diisi sendiri.', ''], ['Email', 'W', 'Alamat email.', 'Format benar dan belum punya akun atau undangan aktif.', '']] }, { title: 'Isian: Master role', fields: [['Tipe role', 'W', 'Pilih tipe.', 'Menentukan pilihan entitas.', ''], ['Package entitas', 'K', 'Entitas role.', 'Hanya tipe role per entitas.', ''], ['Deskripsi', 'W', 'Penjelasan role.', 'Maksimal 150 karakter.', ''], ['Hak akses', 'W', 'Centang per menu.', '', '']] }], errors: [['User ini sudah punya akun Portaverse', 'Cari di daftar user.'], ['Undangan untuk email ini masih aktif', 'Kirim ulang undangan yang ada.']] },
  'x-sap': { rules: [['Data sudah ada', 'Tidak digandakan.'], ['Sertifikat Portaverse ke SAP', 'Diantrekan, menunggu integrasi.']] },
  'n-peserta': { rules: [['Jadwal pengingat', 'Hari di bawah ini adalah bawaan. Admin Corpu Pusat bisa mengubahnya lewat Atur pengingat.'], ['Kelas akan dimulai atau berakhir', 'Diingatkan H-7 dan H-1.'], ['Kursus penugasan mendekati batas', 'Diingatkan H-30, H-7, dan H-1.'], ['Nilai tes keluar atau diperbarui', 'Diberi tahu setelah essay dan unggah file dinilai.'], ['Klaim Learning Hour diputuskan', 'Diberi tahu disetujui atau ditolak beserta catatannya.'], ['Video ulasan diputuskan', 'Diberi tahu tayang atau ditolak beserta alasannya.'], ['Diundang menjadi akun Vendor atau Subcon', 'Klik Terima di notifikasinya. Undangan berlaku 7 hari.'], ['Ditambahkan, dikeluarkan, atau dipindahkan dari kelas', 'Diberi tahu beserta alasannya.'], ['Tulisan forum dibalas atau disembunyikan', 'Diberi tahu.'], ['Materi selesai tetapi belum dinilai', 'Diingatkan mengisi penilaian.'], ['Sertifikat segera berakhir', 'Diingatkan satu kali.'], ['Saldo wallet akan hangus', 'Diingatkan mulai dua bulan sebelum akhir tahun.'], ['Undangan tanda tangan belum diisi 3 hari', 'Diingatkan mengisi.']] },
  'n-vendor': { rules: [['Jadwal pengingat', 'Hari di bawah ini adalah bawaan. Admin Corpu Pusat bisa mengubahnya lewat Atur pengingat.'], ['Evaluasi Admin Corpu disimpan atau diperbarui', 'Diberi tahu beserta nilainya.'], ['Video singkat Anda diputuskan', 'Diberi tahu tayang atau ditolak beserta alasannya.'], ['Tulisan forum Anda dibalas atau disembunyikan', 'Diberi tahu.'], ['Surat perjalanan dinas belum terbit, kelas mulai 7 hari lagi', 'Diingatkan menyelesaikan surat.'], ['Kelas mulai kurang dari 14 hari, materi belum siap', 'Diingatkan H-14, H-7, dan H-1.'], ['Materi Subcon menunggu konfirmasi 3 hari', 'Diingatkan memeriksa.'], ['Permintaan Admin belum dijawab 3 hari', 'Diingatkan menjawab.'], ['Revisi belum dikirim 3 hari', 'Diingatkan memperbaiki.'], ['Masa berlaku hampir habis', 'Diingatkan H-30 dan H-7.'], ['Status Vendor Anda atau Subcon Anda diubah menjadi Freeze atau Nonaktif', 'Diberi tahu beserta alasannya.']] },
  'n-atasan': { rules: [['Izin perjalanan dinas menunggu 3 hari', 'Diingatkan memutuskan.'], ['Tahap penilaian dibuka', 'Anda diberi tahu.'], ['14 hari belum diisi', 'Diingatkan.'], ['30 hari belum diisi', 'Ditandai terlambat dan diingatkan.']] },
  'n-subcon': { rules: [['Jadwal pengingat', 'Hari di bawah ini adalah bawaan. Admin Corpu Pusat bisa mengubahnya lewat Atur pengingat.'], ['Kelas mulai kurang dari 14 hari, materi belum dikirim', 'Diingatkan H-14, H-7, dan H-1.'], ['Evaluasi dari Vendor atau Admin Corpu disimpan', 'Diberi tahu.'], ['Status Anda diubah menjadi Aktif, Freeze, atau Nonaktif', 'Diberi tahu beserta alasannya.']] },
  'n-crpu': { rules: [['Jadwal pengingat', 'Hari di bawah ini adalah bawaan. Admin Corpu Pusat dan Superadmin mengubahnya lewat Kalender Pembelajaran, Atur pengingat.'], ['Klaim Learning Hour masuk atau diperbaiki pegawai', 'Diberi tahu untuk ditinjau di Persetujuan.'], ['Video singkat dikirim peserta atau Vendor', 'Diberi tahu untuk ditinjau di Video Singkat.'], ['Vendor menambah, mengeluarkan, atau memindahkan peserta', 'Diberi tahu.'], ['Surat perjalanan dinas belum terbit, kelas mulai 7 hari lagi', 'Diingatkan menyelesaikan surat.'], ['Pengajuan, pendaftaran, top up, sertifikat, trainer, atau pembayaran kelas menunggu 3 hari', 'Diingatkan memutuskan.'], ['Materi belum siap mendekati kelas', 'Diingatkan H-14, H-7, dan H-1.'], ['Masa berlaku Vendor hampir habis', 'Diingatkan H-30 dan H-7.'], ['Vendor atau Subcon masih Freeze', 'Admin Corpu Pusat dan Entitas diingatkan setiap Senin dan Rabu.'], ['Vendor atau Subcon diubah menjadi Freeze atau Nonaktif', 'Admin Corpu Pusat diberi tahu beserta alasannya.'], ['Permintaan role menunggu 3 hari', 'Superadmin diingatkan.']] },
};
