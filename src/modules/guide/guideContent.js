// Isi Panduan per peran. Hanya mengimpor berkas data: dipakai halaman Panduan dan
// scripts/panduan-gambar.mjs, yang mengambil gambar dan menempel nomor dari `marks`.
// marks: [teks/label/placeholder elemen yang dinomori, judul, keterangan]
// prep: teks tombol yang diklik dulu sebelum gambar diambil.
import { DETAILS, formTopics, materialTopic } from './guideForms.js';
import { EXTRA } from './guideExtra.js';

const N = 'Lonceng di kanan atas berubah merah bila ada kabar baru.';

const PESERTA = [
  {
    id: 'p-beranda', title: 'Mengenal Beranda', path: '/belajar',
    intro: 'Beranda adalah halaman pertama Anda. Dari sini Anda bisa memilih kursus menurut minat, melanjutkan belajar, dan melihat hal yang perlu segera dikerjakan.',
    flow: [['Anda', 'Masuk'], ['Anda', 'Lihat Beranda'], ['Anda', 'Pilih kursus atau lanjutkan belajar'], ['Anda', 'Dapat sertifikat dan LH']],
    shots: [
      { title: 'Bagian-bagian Beranda', path: '/belajar', prep: ['Lewati'], marks: [
        ['Pilih minat', 'Pilih minat', 'Pilih topik yang Anda suka supaya kursus yang muncul lebih cocok.'],
        ['Jam belajar', 'Jam belajar (LH)', 'Total jam belajar Anda tahun ini. Klik untuk melihat rinciannya.'],
        ['Sertifikat', 'Sertifikat', 'Jumlah sertifikat dan yang segera kadaluarsa.'],
        ['Notifikasi', 'Lonceng', N],
        ['DA', 'Akun Anda', 'Menu minat, akses role, dan keluar.'],
      ] },
    ],
    tips: ['LH (Learning Hour) adalah jumlah jam belajar Anda.', 'Baris "Lanjutkan belajar" menampilkan kursus yang belum selesai.'],
  },
  {
    id: 'p-daftar', title: 'Mencari dan mendaftar kursus', path: '/belajar/jelajah', match: '/belajar/kursus',
    intro: 'Ada tiga cara ikut kursus: terdaftar otomatis karena wajib, membeli dengan Individual Wallet, atau mengajukan ikut ke kelas yang ditanggung perusahaan.',
    flow: [['Anda', 'Cari kursus'], ['Anda', 'Pilih batch'], ['Anda', 'Daftar (kelas penugasan: terdaftar otomatis)'], ['Anda', 'Masuk ruang belajar']],
    shots: [
      { title: 'Langkah 1: Cari kursus', path: '/belajar/jelajah', marks: [
        ['Tampilkan', 'Semua atau milik saya', 'Pilih semua kursus atau hanya kursus yang sedang Anda ikuti.'],
        ['Semua rumpun jabatan', 'Saring kursus', 'Saring menurut rumpun jabatan, fungsi jabatan, atau harga.'],
        ['Menampilkan', 'Daftar kursus', 'Klik salah satu kartu kursus untuk membuka rinciannya.'],
      ] },
      { title: 'Langkah 2: Baca rincian dan daftar', path: '/belajar/kursus/c78', marks: [
        ['Wallet pribadi', 'Saldo Anda', 'Kelas berbayar dipotong dari Individual Wallet. Pastikan saldonya cukup.'],
        ['Daftar dan bayar', 'Daftar dan bayar', 'Klik, lalu periksa harga dan sisa saldo di jendela konfirmasi. Anda langsung terdaftar setelah Ya, bayar.'],
        ['Pilih batch', 'Pilih batch', 'Bila ada beberapa jadwal, pilih yang paling cocok.'],
      ] },
    ],
    table: ['Arti tulisan di tombol', [['Daftar dan bayar', 'Bayar dari Individual Wallet. Ada konfirmasi, lalu langsung terdaftar.'], ['Daftar gratis', 'Tidak ada biaya, langsung terdaftar.'], ['Khusus peserta penugasan', 'Kelas penugasan untuk pegawai tertentu; tidak dijual ke pegawai lain.'], ['Masuk ruang belajar', 'Anda sudah terdaftar.'], ['Kuota penuh', 'Kursi habis, coba batch lain.']]],
    tips: ['Kelas wajib otomatis masuk ke daftar Anda dan tidak perlu dibayar.', 'Saldo kurang? Klik Minta top up di halaman kursus atau di Pengembangan Saya.'],
  },
  {
    id: 'p-belajar', title: 'Belajar sampai selesai', path: '/belajar/jelajah?saya=1', match: '/belajar/kelas',
    intro: 'Ruang belajar dikerjakan berurutan dari atas ke bawah. Langkah berikutnya terbuka setelah langkah sebelumnya selesai.',
    flow: [['Anda', 'Pre-test'], ['Anda', 'Pelajari semua chapter'], ['Anda', 'Post-test'], ['Anda', 'Isi penilaian kelas'], ['Sistem', 'Sertifikat terbit']],
    shots: [
      { title: 'Ruang belajar', path: '/belajar/kelas/e1', marks: [
        ['Pre-test', 'Daftar langkah', 'Tanda centang berarti sudah selesai. Gembok berarti belum terbuka.'],
        ['3. Alat pelindung diri', 'Langkah sekarang', 'Langkah yang sedang Anda kerjakan.'],
        ['Tandai selesai', 'Tandai selesai', 'Klik setelah materi dipelajari. LH Anda langsung bertambah.'],
        ['Penilaian kelas', 'Penilaian kelas', 'Wajib diisi. Tanpa ini sertifikat tidak terbit.'],
      ] },
    ],
    table: ['Jenis sertifikat', [['Kehadiran', 'Didapat setelah semua langkah selesai.'], ['Kelulusan', 'Didapat bila nilai tes mencapai batas lulus.']]],
    tips: ['Belum lulus post-test? Anda bisa mengulang selama kesempatannya masih ada.'],
  },
  {
    id: 'p-sertifikat', title: 'Sertifikat dan menambah LH', path: '/belajar/perkembangan?tab=sertifikat',
    intro: 'Semua sertifikat Anda ada di sini. Sertifikat dari luar LMS juga bisa ditambahkan supaya jam belajar (LH) Anda bertambah.',
    flow: [['Anda', 'Tambah sertifikat'], ['Anda', 'Isi data dan menit LH'], ['Admin', 'Memeriksa berkas'], ['Sistem', 'LH bertambah bila disetujui']],
    shots: [
      { title: 'Langkah 1: Buka Sertifikat', path: '/belajar/perkembangan?tab=sertifikat', marks: [
        ['Sertifikat', 'Tab Sertifikat', 'Ada di menu Pengembangan Saya.'],
        ['Segera kadaluarsa', 'Kartu status', 'Klik kartu untuk menampilkan sertifikat sesuai statusnya.'],
        ['Tambah sertifikat', 'Tambah sertifikat', 'Klik, lalu pilih Tambah pelatihan luar LMS untuk sertifikat dari lembaga lain, atau Unggah sertifikat keahlian.'],
      ] },
      { title: 'Langkah 2: Isi formulir', path: '/belajar/perkembangan?tab=sertifikat', prep: ['Tambah sertifikat', 'Tambah pelatihan luar LMS'], marks: [
        ['Nama pelatihan', 'Nama pelatihan', 'Tulis sesuai sertifikat.'],
        ['Tanggal terbit', 'Tanggal terbit', 'LH dihitung di bulan dan tahun tanggal ini.'],
        ['Jumlah Learning Hour', 'Jumlah LH (menit)', 'Isi lama pelatihan dalam menit. Contoh 2 jam = 120.'],
        ['Pilih berkas', 'Berkas', 'Unggah PDF atau foto sertifikat.'],
        ['Lanjut', 'Lanjut', 'Periksa lagi, lalu kirim.'],
      ] },
    ],
    table: ['Arti status', [['Menunggu persetujuan Admin', 'Sedang diperiksa. LH belum bertambah.'], ['Disetujui / Aktif', 'LH sudah bertambah.'], ['Ditolak Admin', 'Baca alasannya, perbaiki, lalu tambahkan lagi.'], ['Segera kadaluarsa', 'Masa berlaku hampir habis.']]],
  },
  {
    id: 'p-wallet', title: 'Individual Wallet dan top up', path: '/belajar/perkembangan#individual-wallet', match: '/belajar/perkembangan',
    intro: 'Individual Wallet adalah saldo Anda untuk membeli kursus. Saldo berlaku sampai akhir tahun.',
    flow: [['Anda', 'Cek saldo'], ['Anda', 'Minta top up bila kurang'], ['Admin', 'Memutuskan'], ['Sistem', 'Saldo bertambah']],
    shots: [
      { title: 'Pengembangan Saya', path: '/belajar/perkembangan', marks: [
        ['Jam belajar tahun ini', 'Jam belajar', 'Dari kursus dan sertifikat yang disetujui.'],
        ['Individual Wallet', 'Saldo', 'Saldo Anda sekarang. Klik untuk melihat riwayat.'],
        ['Perlu perhatian', 'Perlu perhatian', 'Hal yang perlu segera Anda kerjakan.'],
      ] },
      { title: 'Minta top up', path: '/belajar/perkembangan', scroll: 'Minta top up', marks: [
        ['Minta top up', 'Minta top up', 'Isi jumlah dan keperluan, lalu kirim. Admin akan memutuskan.'],
      ] },
    ],
    tips: ['Saldo yang tidak terpakai hangus di akhir tahun. Anda diingatkan sebelumnya.'],
  },
];

const VENDOR = [
  {
    id: 'v-mulai', title: 'Mengenal Dashboard Vendor', path: '/vendor',
    intro: 'Dashboard menunjukkan pekerjaan yang menunggu Anda dan ringkasan kursus Anda.',
    flow: [['Vendor', 'Ajukan kursus'], ['Admin Corpu', 'Review'], ['Sistem', 'Kursus terbit'], ['Vendor / Subcon', 'Siapkan materi'], ['Peserta', 'Belajar']],
    shots: [{ title: 'Dashboard', path: '/vendor', marks: [
      ['Tugas Saya', 'Tugas Saya', 'Permintaan dari Admin dan materi yang perlu dikerjakan. Angka merah = jumlahnya.'],
      ['Pengajuan Saya', 'Pengajuan Saya', 'Semua pengajuan Anda dan tahapnya.'],
      ['Ajukan kursus baru', 'Ajukan kursus baru', 'Mulai mengajukan kursus.'],
      ['Ajukan kelas baru', 'Ajukan kelas baru', 'Untuk kursus yang sudah terbit.'],
      ['Notifikasi', 'Lonceng', N],
    ] }],
  },
  {
    id: 'v-kursus', title: 'Mengajukan kursus baru', path: '/vendor/ajukan/kursus', match: '/vendor/pengajuan/',
    intro: 'Ada empat langkah. Isian tersimpan otomatis, jadi Anda bisa berhenti dan melanjutkan kapan saja.',
    flow: [['Vendor', '1. Tentang kursus'], ['Vendor', '2. Kelas dan jadwal'], ['Vendor', '3. Materi'], ['Vendor', '4. Periksa dan kirim'], ['Admin Corpu', 'Review'], ['Sistem', 'Terbit']],
    shots: [
      { title: 'Langkah 1: Tentang kursus', path: '/vendor/pengajuan/PGJ-2026-0044/ubah?langkah=1', marks: [
        ['Tentang kursus', 'Penanda langkah', 'Menunjukkan Anda di langkah mana. Hijau berarti sudah lengkap.'],
        ['Ajukan ke entitas', 'Entitas tujuan', 'Admin Corpu entitas ini yang memeriksa pengajuan Anda.'],
        ['Nama kursus', 'Nama kursus', 'Tanda bintang merah berarti wajib diisi.'],
        ['Lanjut', 'Lanjut', 'Pindah ke langkah berikutnya.'],
      ] },
      { title: 'Langkah 2: Kelas dan jadwal', path: '/vendor/pengajuan/PGJ-2026-0044/ubah?langkah=2', marks: [
        ['Tambah batch', 'Tambah batch', 'Satu batch = satu kelas dengan jadwal sendiri.'],
        ['Nama kelas', 'Isian kelas', 'Isi nama, gambar, jadwal, peserta, dan pembayaran.'],
        ['Bagian form', 'Bagian form', 'Klik untuk lompat. Angka oranye = isian yang belum lengkap.'],
      ] },
      { title: 'Langkah 3: Materi', path: '/vendor/pengajuan/PGJ-2026-0044/ubah?langkah=3', marks: [
        ['Kerjakan sendiri', 'Kerjakan sendiri', 'Anda menyusun chapter dan soal sekarang.'],
        ['Serahkan ke Subcon', 'Serahkan ke Subcon', 'Subcon menyusun setelah kursus terbit.'],
      ] },
      { title: 'Langkah 4: Periksa dan kirim', path: '/vendor/pengajuan/PGJ-2026-0044/ubah?langkah=4', marks: [
        ['Lengkapi', 'Lengkapi', 'Klik untuk langsung ke isian yang masih kosong.'],
        ['Kirim ke Admin Corpu', 'Kirim', 'Setelah dikirim, tunggu keputusan Admin.'],
      ] },
    ],
    table: ['Pilihan pembayaran kelas', [['Individual Wallet (IW)', 'Dibayar peserta sendiri. Langsung terdaftar selama saldo cukup.'], ['Corporate Wallet (CW)', 'Ditanggung PT Pelabuhan Indonesia. Wajib mengisi Target Wajib Kelas.'], ['Group Wallet (GW)', 'Ditanggung anak perusahaan atau Regional. Wajib mengisi Target Wajib Kelas.']]],
    tips: ['Kelas yang sudah terbit tidak bisa diubah lagi. Periksa baik-baik sebelum mengirim.', 'Centang Berlaku selamanya bila kelas tidak punya tanggal selesai.'],
  },
  {
    id: 'v-kelas', title: 'Mengajukan kelas di kursus terbit', path: '/vendor/kursus',
    intro: 'Tidak perlu mengisi ulang kursus. Semua isian kelas terakhir disalin; cukup isi jadwal, lalu periksa isian lainnya.',
    flow: [['Vendor', 'Pilih kursus'], ['Vendor', 'Lengkapi kelas dan materi'], ['Vendor', 'Kirim'], ['Admin Corpu', 'Review kelas'], ['Sistem', 'Kelas terbit']],
    shots: [{ title: 'Kursus Saya', path: '/vendor/kursus', marks: [
      ['Ajukan kelas baru', 'Ajukan kelas baru', 'Klik pada kursus yang ingin ditambah kelasnya. Bila masih ada pengajuan kelas berjalan, tombolnya menjadi Buka.'],
    ] }, { title: 'Isi kelas baru', path: '/vendor/kursus', prep: ['Ajukan kelas baru'], marks: [
      ['Data kursus diwarisi', 'Data kursus', 'Sudah terisi dan tidak perlu diisi ulang.'],
      ['Nama kelas', 'Isian kelas', 'Lengkapi yang bertanda bintang merah.'],
      ['Kirim ke Admin Corpu', 'Kirim', 'Menolak bila masih ada isian wajib kosong; isian yang kurang disebut di sebelah kirinya.'],
    ] }],
  },
  {
    id: 'v-permintaan', title: 'Menjawab permintaan Admin', path: '/vendor/tugas?jenis=permintaan', match: '/vendor/tugas',
    intro: 'Admin bisa meminta Anda membuat kursus. Anda boleh menerima, mengubah isinya, atau menolak dengan alasan.',
    flow: [['Admin', 'Kirim permintaan'], ['Vendor', 'Terima atau Tolak'], ['Vendor', 'Ubah dan lengkapi'], ['Admin Corpu', 'Review'], ['Sistem', 'Terbit']],
    shots: [
      { title: 'Langkah 1: Buka Tugas Saya', path: '/vendor/tugas?jenis=permintaan', marks: [
        ['Perlu tindakan', 'Perlu tindakan', 'Pekerjaan yang menunggu Anda.'],
        ['Jawab', 'Jawab', 'Buka rincian permintaan.'],
        ['Tolak', 'Tolak', 'Alasan wajib diisi dan dikirim ke Admin.'],
      ] },
      { title: 'Langkah 2: Baca dan putuskan', path: '/vendor/tugas?jenis=permintaan', prep: ['Jawab'], marks: [
        ['Terima dan buat pengajuan', 'Terima', 'Pengajuan otomatis terisi. Anda boleh mengubahnya.'],
        ['Tolak', 'Tolak', 'Tulis alasan minimal 10 huruf.'],
      ] },
    ],
  },
  {
    id: 'v-status', title: 'Memantau, merevisi, dan membatalkan', path: '/vendor/pengajuan',
    intro: 'Setiap pengajuan menunjukkan tahap, siapa yang ditunggu, dan langkah berikutnya.',
    flow: [['Vendor', 'Draft'], ['Admin Corpu', 'Menunggu review'], ['Vendor', 'Perlu revisi (bila diminta)'], ['Sistem', 'Terbit']],
    shots: [{ title: 'Pengajuan Saya', path: '/vendor/pengajuan?tab=aksi', marks: [
      ['Perlu tindakan', 'Tab tahap', 'Pilih tahap yang ingin dilihat.'],
      ['Lanjutkan', 'Lanjutkan', 'Teruskan mengisi draft.'],
      ['Perbaiki', 'Perbaiki', 'Buka catatan Admin dan kirim ulang.'],
      ['Aksi lain', 'Menu titik tiga', 'Hapus draft, batalkan, atau tarik kembali.'],
      ['Lihat dan terima', 'Permintaan Admin', 'Permintaan yang belum dijawab.'],
    ] }],
    table: ['Arti tahap', [['Draft', 'Belum dikirim, hanya Anda yang melihat.'], ['Menunggu review', 'Sedang diperiksa Admin. Bisa ditarik kembali.'], ['Perlu revisi', 'Ada catatan yang harus diperbaiki.'], ['Terbit', 'Sudah tampil ke peserta.'], ['Ditolak / Dibatalkan', 'Ditutup. Buat pengajuan baru bila perlu.']]],
  },
  {
    id: 'v-materi', title: 'Memeriksa dan menyusun materi', path: '/vendor/tugas?jenis=review', match: '/vendor/tugas/materi',
    intro: 'Materi dari Subcon perlu Anda periksa sebelum peserta bisa belajar. Anda boleh langsung mengubahnya.',
    flow: [['Subcon', 'Menyusun materi'], ['Subcon', 'Kirim ke Vendor'], ['Vendor', 'Periksa dan ubah'], ['Vendor', 'Konfirmasi'], ['Peserta', 'Bisa belajar']],
    shots: [{ title: 'Periksa materi', path: '/vendor/tugas/materi/k87', marks: [
      ['Pre-test', 'Daftar isi', 'Klik setiap bagian untuk memeriksanya.'],
      ['Tambah chapter', 'Tambah chapter', 'Menambah materi baru.'],
      ['Trainer kelas', 'Trainer kelas', 'Pilih pengajar kelas.'],
      ['Konfirmasi materi', 'Konfirmasi', 'Klik bila sudah sesuai. Peserta diberi tahu.'],
    ] }],
  },
  {
    id: 'v-mitra', title: 'Subcon, portofolio, dan trainer', path: '/vendor/subcon', match: '/vendor/trainer',
    intro: 'Subcon membantu menyusun materi dan dapat mengusulkan kursus. Trainer adalah pengajar kelas.',
    flow: [['Vendor', 'Tambah trainer dan pilih Subcon-nya'], ['Vendor', 'Pilih di kelas'], ['Vendor', 'Buka detail kelas dari profil trainer']],
    shots: [
      { title: 'Subcon', path: '/vendor/subcon', marks: [['Tambah Subcon', 'Tambah Subcon', 'Isi nama dan kontak. Subcon bisa langsung diberi tugas.'], ['Cari nama atau PIC', 'Cari', 'Cari Subcon yang sudah ada.']] },
      { title: 'Portofolio Subcon', path: '/vendor/subcon', prep: ['CV Mitra Materi Edukasi', 'Lihat portofolio'], marks: [['Kursus terbit', 'Kursus terbit', 'Kursus dan kelas yang materinya disusun Subcon. Pengajuan Subcon masuk ke Tugas Saya.']] },
      { title: 'Trainer', path: '/vendor/trainer', marks: [['Tambah Trainer', 'Tambah Trainer', 'Pilih Internal (pegawai) atau Eksternal. Langsung bisa ditugaskan.'], ['Semua Subcon', 'Subcon', 'Trainer milik Subcon Anda.']] },
    ],
  },
  {
    id: 'v-laporan', title: 'Laporan dan sertifikat', path: '/vendor/laporan', match: '/vendor/sertifikat',
    intro: 'Lihat dan unduh data peserta, kelas, dan sertifikat kursus Anda.',
    flow: [['Vendor', 'Pilih jenis laporan'], ['Vendor', 'Saring'], ['Vendor', 'Unduh']],
    shots: [{ title: 'Laporan', path: '/vendor/laporan', marks: [
      ['Pegawai', 'Jenis laporan', 'Pilih jenis data.'], ['Periode kelas', 'Saringan', 'Batasi menurut tanggal, entitas, atau status.'], ['Unduh', 'Unduh', 'Simpan sebagai berkas.'],
    ] }],
  },
];

const SUBCON = [
  {
    id: 's-portofolio', title: 'Portofolio dan pengajuan', path: '/subcon/portofolio',
    intro: 'Rekam jejak kursus yang materinya Anda susun, serta pengajuan kursus baru (minimal satu kelas) atau kelas baru untuk kursus terbit Anda.',
    flow: [['Subcon', 'Ajukan kursus atau kelas baru'], ['Vendor', 'Proses atau kembalikan'], ['Vendor', 'Lengkapi harga, jadwal, pembayaran'], ['Admin', 'Review dan terbitkan'], ['Sistem', 'Masuk portofolio']],
    shots: [
      { title: 'Kursus terbit', path: '/subcon/portofolio', marks: [['Kursus terbit', 'Ringkasan', 'Kursus dan kelas yang materinya Anda susun.'], ['Ajukan kelas baru', 'Kelas baru', 'Ajukan kelas tambahan untuk kursus ini.']] },
      { title: 'Pengajuan', path: '/subcon/portofolio?tab=pengajuan', marks: [['Ajukan kursus baru', 'Kursus baru', 'Data kursus dan minimal satu kelas.'], ['Ajukan kelas baru', 'Kelas baru', 'Pilih kursus terbit Anda, lalu isi kelasnya.']] },
    ],
    tips: ['Draft tersimpan otomatis; lanjutkan kapan saja dari tab Pengajuan.', 'Bila Vendor mengembalikan pengajuan, baca catatannya, perbaiki, lalu ajukan lagi.', 'Kursus dari pengajuan Anda bertanda "Dari pengajuan Anda" setelah terbit.'],
  },
  {
    id: 's-tugas', title: 'Melihat tugas Anda', path: '/subcon',
    intro: 'Semua kelas yang ditugaskan Vendor kepada Anda ada di sini.',
    flow: [['Vendor', 'Memberi tugas'], ['Subcon', 'Menyusun materi'], ['Subcon', 'Kirim ke Vendor'], ['Vendor', 'Konfirmasi'], ['Peserta', 'Belajar']],
    shots: [{ title: 'Tugas Saya', path: '/subcon', marks: [
      ['Perlu dikerjakan', 'Perlu dikerjakan', 'Tugas yang menunggu Anda.'],
      ['Menunggu Vendor', 'Menunggu Vendor', 'Sudah dikirim, sedang diperiksa.'],
      ['Mulai susun', 'Mulai susun', 'Buka tugas baru.'],
      ['Lanjutkan', 'Lanjutkan', 'Teruskan tugas yang belum selesai.'],
      ['Notifikasi', 'Lonceng', N],
    ] }],
  },
  {
    id: 's-materi', title: 'Menyusun materi dan soal', path: '/subcon', match: '/subcon/materi',
    intro: 'Susun berurutan: pre-test, chapter, lalu post-test. Semua tersimpan otomatis.',
    flow: [['Subcon', 'Isi pre-test'], ['Subcon', 'Tambah chapter'], ['Subcon', 'Isi post-test'], ['Subcon', 'Pilih trainer'], ['Subcon', 'Kirim ke Vendor']],
    shots: [{ title: 'Penyusun materi', path: '/subcon/materi/k79', marks: [
      ['Pre-test', 'Daftar isi', 'Klik bagian yang ingin diisi.'],
      ['Tambah chapter', 'Tambah chapter', 'Video, dokumen, atau teks.'],
      ['Salin dari kelas lain', 'Salin', 'Memakai materi yang pernah dibuat.'],
      ['Trainer kelas', 'Trainer', 'Pilih pengajar.'],
      ['Kirim ke Vendor', 'Kirim', 'Setelah dikirim, materi tidak bisa diubah sampai Vendor memutuskan.'],
    ] }],
    table: ['Jenis soal', [['Pilihan ganda', 'Dinilai otomatis.'], ['Essay', 'Peserta menulis jawaban.'], ['Unggah file', 'Peserta mengirim berkas.']]],
  },
  {
    id: 's-trainer', title: 'Menambah trainer', path: '/subcon/trainer',
    intro: 'Trainer yang Anda tambahkan langsung bisa dipilih di kelas. Dari profil trainer, buka detail kelas yang pernah diajarnya.',
    flow: [['Subcon', 'Tambah trainer'], ['Subcon', 'Pilih di kelas'], ['Subcon', 'Pantau peserta dan ulasan']],
    shots: [{ title: 'Trainer', path: '/subcon/trainer', marks: [['Tambah Trainer', 'Tambah Trainer', 'Internal dari data pegawai atau eksternal; isi minimal tiga keahlian.'], ['Cari nama, NIPP', 'Cari', 'Cari nama atau keahlian.'], ['Semua kompetensi', 'Kompetensi', 'Saring menurut keahlian.']] }],
  },
];

const ADMIN = [
  {
    id: 'a-mulai', title: 'Mengenal Dashboard Admin', path: '/crpu', match: '/admin',
    intro: 'Dashboard menunjukkan hal yang menunggu keputusan Anda dan ringkasan pembelajaran.',
    flow: [['Vendor', 'Mengajukan'], ['Admin', 'Review'], ['Sistem', 'Terbit'], ['Peserta', 'Belajar'], ['Admin', 'Pantau laporan']],
    shots: [{ title: 'Dashboard', path: '/crpu', marks: [
      ['Tugas Saya', 'Menu utama', 'Angka merah menunjukkan jumlah yang menunggu.'],
      ['Menunggu review Anda', 'Kartu tindakan', 'Klik untuk langsung ke daftarnya.'],
      ['Periode kelas', 'Saringan', 'Bawaannya tahun ini. Ganti sesuai kebutuhan.'],
      ['Filter kursus', 'Saringan lain', 'Saring menurut kursus dan metode.'],
      ['Notifikasi', 'Lonceng', N],
    ] }],
    tips: ['Admin Entitas hanya melihat data entitasnya dan entitas di bawahnya.'],
  },
  {
    id: 'a-review', title: 'Memeriksa pengajuan (review)', path: '/crpu/review',
    intro: 'Semua pengajuan kursus dan kelas dari Vendor masuk ke Antrean Review.',
    flow: [['Vendor', 'Kirim pengajuan'], ['Admin', 'Baca dan beri catatan'], ['Admin', 'Setujui, minta revisi, atau tolak'], ['Sistem', 'Vendor diberi tahu']],
    shots: [
      { title: 'Langkah 1: Pilih pengajuan', path: '/crpu/review', marks: [
        ['Menunggu review', 'Tab tahap', 'Pengajuan yang menunggu Anda. Angka di tab tidak ikut tersaring.'],
        ['Cari kursus, nomor', 'Cari', 'Cari nama, nomor, atau Vendor.'],
        ['Semua pengajuan', 'Jenis pengajuan', 'Tampilkan hanya Kursus baru atau Kelas baru.'],
        ['Semua tanggal dikirim', 'Periode', 'Saring menurut tanggal pengajuan dikirim.'],
        ['Dikirim', 'Kolom Dikirim', 'Tanggal Vendor mengirim pengajuan. Berganti bila dikirim ulang setelah revisi.'],
        ['Review', 'Review', 'Buka pengajuan.'],
      ] },
      { title: 'Langkah 2: Periksa dan putuskan', path: '/crpu/review/PGJ-2026-0041', marks: [
        ['Setujui dan terbitkan', 'Setujui', 'Kursus langsung tampil ke peserta.'],
        ['Minta revisi', 'Minta revisi', 'Catatan Anda dikirim ke Vendor.'],
        ['Tolak', 'Tolak', 'Pengajuan ditutup. Alasan wajib diisi.'],
      ] },
      { title: 'Bila perlu revisi: tulis catatan', path: '/crpu/review/PGJ-2026-0041', scroll: 'Beri catatan', marks: [['Beri catatan', 'Beri catatan', 'Tulis yang perlu diperbaiki di bagian ini, lalu klik Minta revisi.']] },
    ],
    table: ['Antrean Review atau Tugas Saya?', [
      ['Antrean Review', 'Semua pengajuan kursus dan kelas yang butuh keputusan Anda, termasuk riwayat yang sudah terbit, ditolak, atau dibatalkan.'],
      ['Tugas Saya', 'Permintaan kursus yang Anda kirim ke Vendor dan materi kelas yang mendekati jadwal.'],
      ['Muncul di keduanya', 'Pengajuan dari permintaan Anda yang menunggu review, bertanda Permintaan Admin. Keputusannya diambil di layar review yang sama.'],
    ]],
    tips: ['Tombol Hapus filter muncul begitu ada pencarian atau filter yang terpasang.', 'Filter tetap terpasang saat Anda pindah tab.'],
  },
  {
    id: 'a-buat', title: 'Membuat kursus sendiri (Corpu)', path: '/crpu/buat',
    intro: 'Kursus yang dibuat Corpu langsung terbit tanpa review. Ada empat langkah dan tersimpan otomatis.',
    flow: [['Admin', '1. Tentang kursus'], ['Admin', '2. Kelas dan jadwal'], ['Admin', '3. Materi'], ['Admin', '4. Periksa dan terbitkan'], ['Sistem', 'Tampil ke peserta']],
    shots: [
      { title: 'Langkah 1: Mulai', path: '/crpu/buat', marks: [['Mulai mengisi', 'Mulai mengisi', 'Membuat draft baru.']] },
      { title: 'Langkah 2: Tentang kursus', path: '/crpu/buat', prep: ['Mulai mengisi'], marks: [
        ['Entitas pemilik', 'Entitas pemilik', 'Siapa yang memiliki kursus ini.'],
        ['Penyelenggara', 'Penyelenggara', 'Pilih Corpu bila dikerjakan sendiri.'],
        ['Nama kursus', 'Isian kursus', 'Tanda bintang merah wajib diisi.'],
        ['Lanjut', 'Lanjut', 'Ke langkah berikutnya.'],
      ] },
    ],
    tips: ['Kelas terbit tidak bisa diubah lagi.', 'Pada CW/GW, peserta wajib terdaftar otomatis dan tidak membayar.'],
  },
  {
    id: 'a-vendor', title: 'Menyerahkan kursus ke Vendor', path: '/crpu/buat', match: '/crpu/buat/',
    intro: 'Cukup isi dua langkah. Vendor melengkapi sisanya dan boleh menyesuaikan isian Anda.',
    flow: [['Admin', 'Isi 2 langkah'], ['Admin', 'Kirim ke Vendor'], ['Vendor', 'Terima atau Tolak'], ['Vendor', 'Lengkapi'], ['Admin', 'Review'], ['Sistem', 'Terbit']],
    shots: [{ title: 'Pilih Vendor sebagai penyelenggara', path: '/crpu/buat', prep: ['Mulai mengisi', 'Vendor'], marks: [
      ['Kelas dan jadwal', 'Hanya dua langkah', 'Harga, trainer, sertifikat, dan materi diisi Vendor.'],
      ['Penyelenggara', 'Penyelenggara', 'Pilih Vendor.'],
      ['Pilih Vendor', 'Pilih Vendor', 'Hanya Vendor aktif yang muncul.'],
    ] }],
    table: ['Bila Vendor menolak', [['Tugas Saya', 'Permintaan muncul dengan alasan Vendor.'], ['Minta ke Vendor lain', 'Data terbuka lagi, tidak perlu mengisi ulang.']]],
  },
  {
    id: 'a-tugas', title: 'Tugas Saya dan permintaan kursus', path: '/crpu/tugas',
    intro: 'Pantau permintaan ke Vendor dan materi kelas yang mendekati jadwal.',
    flow: [['Admin', 'Buat permintaan'], ['Vendor', 'Menjawab'], ['Admin', 'Review pengajuan'], ['Sistem', 'Terbit']],
    shots: [{ title: 'Tugas Saya', path: '/crpu/tugas', marks: [
      ['Buat permintaan kursus', 'Buat permintaan', 'Cara singkat meminta kursus ke Vendor.'],
      ['Perlu tindakan', 'Tab', 'Yang menunggu Anda, sedang berjalan, dan selesai.'],
      ['Minta ke Vendor lain', 'Ditolak Vendor', 'Kirim permintaan ke Vendor lain.'],
      ['Buka materi', 'Materi', 'Materi belum siap padahal kelas segera mulai.'],
    ] }],
    tips: [
      'Pengajuan yang dimulai Vendor sendiri tidak muncul di sini. Periksa di Antrean Review.',
      'Pengajuan dari permintaan Anda tampil di sini dan di Antrean Review. Keputusannya diambil di layar review yang sama.',
    ],
  },
  {
    id: 'a-kelas', title: 'Menambah kelas di kursus terbit', path: '/crpu/kursus',
    intro: 'Kelas baru dari kursus yang sudah ada. Data kursus diwarisi dan kelas langsung terbit tanpa review.',
    flow: [['Admin', 'Pilih kursus'], ['Admin', 'Tambah kelas'], ['Admin', 'Lengkapi kelas dan materi'], ['Admin', 'Terbitkan'], ['Sistem', 'Tampil ke peserta']],
    shots: [
      { title: 'Buka detail kursus', path: '/crpu/kursus/c88', marks: [['Tambah kelas', 'Tambah kelas', 'Membuat draft kelas baru.']] },
      { title: 'Isi kelas baru', path: '/crpu/kursus/c88', prep: ['Tambah kelas'], marks: [['Data kursus diwarisi', 'Data kursus', 'Tidak perlu diisi ulang.'], ['Nama kelas', 'Isian kelas', 'Lengkapi yang bertanda bintang merah.'], ['Terbitkan', 'Terbitkan', 'Menolak bila masih ada isian wajib kosong.']] },
    ],
  },
  {
    id: 'a-kursus', title: 'Mengelola kursus dan kelas', path: '/crpu/kursus',
    intro: 'Ringkasan dan daftar semua kursus terbit lengkap dengan status, periode, jam belajar, dan siapa yang membuatnya. Dari sini kursus atau kelas bisa di-freeze (ditutup sementara) atau diarsipkan.',
    flow: [['Admin', 'Lihat ringkasan'], ['Admin', 'Pilih kursus'], ['Admin', 'Lihat kelas dan peserta'], ['Admin', 'Tambah kelas, Freeze, atau Arsipkan']],
    shots: [
      { title: 'Ringkasan Semua Kursus', path: '/crpu/kursus', marks: [['Total kursus', 'Ringkasan', 'Jumlah kursus, kelas, peserta, dan materi yang belum siap. Klik kartu Terbit, Freeze, atau Diarsipkan untuk menyaring tabel.'], ['Sembunyikan grafik', 'Grafik', 'Sebaran kursus per status, rumpun jabatan, dan penyelenggara. Bisa disembunyikan.']] },
      { title: 'Daftar kursus', path: '/crpu/kursus', prep: ['Sembunyikan grafik'], scroll: 'Cari kursus atau penyelenggara', marks: [['Terbit', 'Status', 'Kursus Terbit, Freeze, atau Diarsipkan.'], ['Level evaluasi', 'Level evaluasi', 'Tampilkan kursus yang punya kelas dengan level itu.'], ['Cari kursus atau penyelenggara', 'Cari', 'Cari kursus atau penyelenggara.'], ['Status kursus', 'Tabel', 'Geser ke samping untuk kolom lain. Klik baris untuk membuka.'], ['Aksi status Komunikasi Radio', 'Aksi', 'Titik tiga di tiap baris: Freeze, Arsipkan, Aktifkan kembali, atau Pulihkan.']] },
      { title: 'Detail kursus', path: '/crpu/kursus/c88', marks: [
        ['Ubah info', 'Ubah info', 'Mengubah data kursus (bukan kelas).'],
        ['Tambah kelas', 'Tambah kelas', 'Kelas baru di kursus ini.'],
        ['Freeze', 'Freeze', 'Menutup sementara dari katalog dan pendaftaran.'],
        ['Arsipkan', 'Arsipkan', 'Menutup tetap: hilang dari katalog dan tidak bisa didaftari.'],
        ['Detail', 'Detail kelas', 'Melihat data kelas, gambar, dan peserta wajib.'],
      ] },
    ],
    table: ['Freeze atau Arsipkan?', [
      ['Freeze', 'Ditutup sementara. Hilang dari katalog dan tidak bisa didaftari; peserta terdaftar tetap belajar. Data kelas tetap bisa diubah.'],
      ['Mengubah kelas terbit', 'Klik Ubah di tab Kelas, tanpa perlu Freeze. Data kelas, jadwal, peserta target, trainer, harga, dan pembayaran bisa diubah; perubahan langsung berlaku. Bila jadwal atau lokasi berubah, peserta terdaftar mendapat notifikasi. Kelas yang diarsipkan harus dipulihkan dulu.'],
      ['Harga dan pembayaran', 'Harga katalog selalu bisa diubah; harga baru hanya berlaku untuk pendaftar berikutnya. Mengubah wallet pembayar atau Harga Vendor membatalkan permintaan pembayaran lama dan mengirim yang baru ke approver. Bila pembayarannya sudah disetujui, saldo yang sudah dipotong dikembalikan dulu ke wallet lama. Metode pembayaran terkunci bila kelas sudah punya peserta.'],
      ['Kelas yang sudah selesai', 'Bila kelas sudah melewati tanggal selesai dan pembayarannya sudah dipotong dari wallet, saldo tidak dikembalikan. Jadwal (tanggal dan waktu), metode pembayaran, wallet pembayar, dan Harga Vendor terkunci; data lain tetap bisa diubah.'],
      ['Arsipkan', 'Ditutup tetap. Hilang dari katalog dan tidak bisa didaftari; peserta terdaftar tetap bisa menyelesaikan kelasnya. Data kelas tidak bisa diubah.'],
      ['Kursus atau kelas', 'Freeze dan Arsipkan di kursus berlaku untuk semua kelasnya. Di tab Kelas, aksinya hanya untuk kelas itu.'],
      ['Kelas baru saat Freeze', 'Tidak ada kelas baru di kursus yang sedang Freeze. Tombol Tambah kelas nonaktif, Vendor dan Subcon tidak bisa mengajukan kelas, draft yang sudah ada belum bisa dikirim atau diterbitkan, dan pengajuan kelas yang menunggu review belum bisa disetujui (revisi dan tolak tetap bisa). Aktifkan kembali kursusnya dulu.'],
      ['Alasan', 'Wajib diisi (minimal 10 huruf). Dikirim ke Vendor penyelenggara dan tercatat di tab Riwayat.'],
    ]],
    tips: ['Perlu mengubah jadwal, trainer, atau harga kelas yang sudah terbit? Klik Ubah di tab Kelas. Pakai Freeze bila kelas perlu ditutup dulu dari pendaftaran selama diubah.', 'Angka ringkasan dan grafik mengikuti filter entitas.'],
  },
  {
    id: 'a-setuju', title: 'Persetujuan', path: '/crpu/persetujuan',
    intro: 'Satu halaman untuk semua hal yang perlu Anda setujui.',
    flow: [['Peserta / Vendor', 'Mengajukan'], ['Admin', 'Periksa'], ['Admin', 'Setujui atau Tolak'], ['Sistem', 'Pengaju diberi tahu']],
    shots: [
      { title: 'Halaman Persetujuan', path: '/crpu/persetujuan', marks: [['Sertifikat luar LMS', 'Sertifikat luar LMS', 'LH peserta bertambah setelah disetujui.'], ['Pembayaran kelas dari wallet', 'Pembayaran kelas', 'Harga kelas CW/GW.']] },
      { title: 'Pendaftaran dan top up', path: '/crpu/persetujuan', scroll: 'Pendaftaran menunggu', marks: [['Pendaftaran menunggu', 'Pendaftaran', 'Pengajuan lama peserta di luar wajib kelas (CW/GW). Pengajuan baru tidak ada lagi.'], ['Setujui', 'Setujui', 'Peserta langsung bisa belajar.']] },
    ],
    table: ['Yang tidak perlu persetujuan', [['Peserta wajib kelas', 'Terdaftar otomatis saat kelas terbit.'], ['Individual Wallet', 'Langsung terdaftar selama saldo cukup.']]],
  },
  {
    id: 'a-rekomendasi', title: 'Mengatur rekomendasi beranda', path: '/crpu/rekomendasi',
    intro: 'Tentukan kursus yang tampil di beranda peserta.',
    flow: [['Admin', 'Pilih daftar'], ['Admin', 'Tambah kursus dan sasaran'], ['Admin', 'Pratinjau'], ['Peserta', 'Melihat di beranda']],
    shots: [{ title: 'Atur Rekomendasi', path: '/crpu/rekomendasi', marks: [['Pilihan Pelindo', 'Daftar', 'Pilih daftar yang diatur.'], ['Tambah kursus', 'Tambah kursus', 'Pilih kursus, alasan, dan sasaran.'], ['Pratinjau', 'Pratinjau', 'Lihat hasilnya sebagai peserta.'], ['Riwayat', 'Riwayat', 'Siapa mengubah apa.']] }],
  },
  {
    id: 'a-mitra', title: 'Vendor, Subcon, dan trainer', path: '/crpu/vendor', match: '/crpu/subcon',
    intro: 'Atur mitra beserta masa berlaku dan statusnya.',
    flow: [['Admin', 'Tambah Vendor'], ['Vendor', 'Tambah Subcon'], ['Sistem', 'Freeze otomatis bila masa berlaku habis'], ['Admin', 'Perpanjang']],
    shots: [
      { title: 'Vendor', path: '/crpu/vendor', marks: [['Tambah Vendor', 'Tambah Vendor', 'Isi tipe dan masa berlaku.'], ['Akan habis', 'Akan habis', 'Masa berlaku kurang dari 30 hari.'], ['Freeze', 'Status', 'Klik kartu untuk menyaring.']] },
      { title: 'Trainer', path: '/crpu/trainer', marks: [['Tambah Trainer', 'Tambah Trainer', 'Corpu Pusat menambah trainer untuk Subcon mana pun. Corpu Entitas hanya melihat.'], ['Semua kategori', 'Saring', 'Internal atau eksternal.']] },
    ],
    table: ['Arti status Vendor', [['Aktif', 'Bisa bekerja seperti biasa.'], ['Freeze', 'Bisa masuk, tetapi tidak bisa menerima pekerjaan baru.'], ['Nonaktif', 'Tidak bisa masuk.']]],
  },
  {
    id: 'a-wallet', title: 'Mengelola wallet', path: '/crpu/wallet',
    intro: 'Anggaran pembelajaran disetel setahun sekali, lalu dibagi ke Individual, Corporate, dan Group Wallet. Corporate dan Group Wallet membayar kelas wajib; Individual Wallet milik pegawai.',
    flow: [['Admin Pusat', 'Setel anggaran tahunan'], ['Sistem', 'Membagi ke semua wallet'], ['Vendor / Admin', 'Pilih wallet di kelas'], ['Sistem', 'Saldo ditahan saat terbit'], ['Approver', 'Menyetujui'], ['Sistem', 'Saldo dipotong']],
    shots: [
      { title: 'Anggaran dan analitik', path: '/crpu/wallet', marks: [['Setel anggaran', 'Setel anggaran', 'Total anggaran setahun dan pembagiannya. Hanya Admin Pusat.'], ['Belum dibagi', 'Belum dibagi', 'Bagian anggaran yang masih bisa ditambahkan ke wallet.'], ['Analitik', 'Analitik', 'Pemakaian per bulan, jenis wallet, kategori kursus, entitas, dan group.'], ['Log audit', 'Log audit', 'Setiap pemakaian dan perubahan data wallet, lengkap dengan pelakunya.']] },
      { title: 'Wadah Wallet', path: '/crpu/wallet', prep: ['Wadah Wallet'], marks: [['Wadah Wallet', 'Jenis wallet', 'Corporate/Group atau Individual.'], ['Buat wallet', 'Buat wallet', 'Corporate hanya oleh Admin Pusat.'], ['Detail', 'Detail', 'Jatah, saldo, riwayat, dan Ubah saldo.'], ['Unduh e-statement', 'E-statement', 'Unduh riwayat transaksi.']] },
    ],
    table: ['Siapa yang menanggung', [['Corporate Wallet', 'PT Pelabuhan Indonesia (Persero).'], ['Group Wallet', 'Anak perusahaan atau Regional pemilik wallet.'], ['Individual Wallet', 'Pegawai sendiri.']]],
  },
  {
    id: 'a-sertifikat', title: 'Sertifikat dan penandatangan', path: '/crpu/sertifikat', match: '/crpu/tanda-tangan',
    intro: 'Terbitkan sertifikat, atur template, dan kelola penandatangan.',
    flow: [['Admin', 'Daftarkan penandatangan'], ['Admin', 'Buat template dan pilih penandatangan'], ['Sistem', 'Terbit otomatis dengan tanda tangan QR Code'], ['Siapa pun', 'Pindai QR untuk mengecek keaslian']],
    shots: [
      { title: 'Semua sertifikat', path: '/crpu/sertifikat', marks: [['Template', 'Template', 'Desain sertifikat.'], ['Menunggu persetujuan', 'Menunggu persetujuan', 'Unggahan pegawai.'], ['Buat sertifikat', 'Buat sertifikat', 'Terbitkan di luar kelas.'], ['Lihat rekap', 'Rekap', 'Sertifikat yang akan kadaluarsa.']] },
      { title: 'Penandatangan', path: '/crpu/tanda-tangan', marks: [['Tambah penandatangan', 'Tambah', 'Pegawai terdaftar atau pejabat eksternal.'], ['Ubah', 'Ubah', 'Nama, NIPP, jabatan, dan instansi.'], ['Nonaktifkan', 'Nonaktifkan', 'Tidak bisa dipilih di template baru.']] },
    ],
  },
  {
    id: 'a-laporan', title: 'Laporan', path: '/crpu/laporan', match: '/admin/laporan',
    intro: 'Lihat dan unduh data pegawai, sertifikat, kelas, wallet, dan entitas.',
    flow: [['Admin', 'Pilih jenis'], ['Admin', 'Saring'], ['Admin', 'Lihat detail'], ['Admin', 'Unduh']],
    shots: [{ title: 'Laporan', path: '/crpu/laporan', marks: [['Pegawai', 'Jenis laporan', 'Pilih tab.'], ['Periode kelas', 'Saringan', 'Batasi data.'], ['Kolom', 'Kolom', 'Pilih kolom yang tampil.'], ['Unduh', 'Unduh', 'Simpan sebagai berkas.'], ['Detail', 'Detail', 'Kelas dan progres satu pegawai.']] }],
  },
];

const SUPER = [
  {
    id: 'x-role', title: 'User dan hak akses', path: '/admin/user-role', role: 'superadmin',
    intro: 'Atur siapa boleh memakai menu apa.',
    flow: [['Pegawai', 'Minta role'], ['Atasan', 'Menyetujui'], ['Superadmin', 'Menyetujui'], ['Sistem', 'Role aktif']],
    shots: [{ title: 'User & Role Management', path: '/admin/user-role', marks: [['Role Management', 'Role', 'Daftar role dan permintaan role.'], ['User Management', 'User', 'Undang, arsipkan, dan pendaftaran user.'], ['Download Report', 'Unduh', 'Unduh laporan user.']] }],
  },
  {
    id: 'x-sap', title: 'Sinkronisasi SAP', path: '/admin/sinkronisasi', role: 'superadmin',
    intro: 'Menarik sertifikat dari SAP ke Portaverse.',
    flow: [['Superadmin', 'Jalankan sinkronisasi'], ['Sistem', 'Sertifikat masuk'], ['Pegawai', 'Diberi tahu']],
    shots: [{ title: 'Sinkronisasi SAP', path: '/admin/sinkronisasi', marks: [['Jalankan sinkronisasi', 'Jalankan', 'Data yang sudah ada tidak digandakan.']] }],
    tips: ['Pengiriman sertifikat ke SAP masih menunggu integrasi.'],
  },
];

const notif = (base, role) => ({
  id: `n-${role}`, title: 'Notifikasi dan pengingat', path: `${base}/notifikasi`,
  intro: 'Semua kabar dan pengingat masuk ke lonceng. Klik satu notifikasi untuk langsung ke halamannya.',
  flow: [['Sistem', 'Mengirim notifikasi'], ['Anda', 'Klik lonceng'], ['Anda', 'Klik notifikasi'], ['Sistem', 'Membuka halamannya']],
  shots: [
    { title: 'Panel lonceng', path: base, prep: ['Lewati', 'Notifikasi'], marks: [['Semua', 'Kategori', 'Pilih jenis notifikasi. Angka merah = belum dibaca.'], ['Pilih semua', 'Pilih banyak', 'Tandai dibaca atau hapus sekaligus.'], ['Lihat semua', 'Lihat semua', 'Membuka halaman lengkap dengan grafik.']] },
    { title: 'Halaman Notifikasi', path: `${base}/notifikasi`, marks: [['Total notifikasi', 'Counter', 'Klik untuk menyaring.'], ['Belum dibaca', 'Belum dibaca', 'Yang belum Anda buka.'], ['Notifikasi per kategori', 'Grafik', 'Klik kategori untuk menyaring.']] },
  ],
});

const help = (base, role) => ({
  id: `b-${role}`, title: 'Bertanya dan mengirim tiket', path: `${base}/tiket`,
  intro: 'Cari jawaban di ikon tanda tanya. Bila belum terjawab, kirim tiket dan pantau jawabannya lewat lonceng dan email.',
  flow: [['Anda', 'Cari di Tanya Jawab'], ['Anda', 'Kirim tiket'], ['Admin', 'Menjawab'], ['Anda', 'Verifikasi dan beri nilai']],
  shots: [
    { title: 'Menu bantuan', path: base, prep: ['Lewati', 'Bantuan'], marks: [['Tanya Jawab', 'Tanya Jawab', 'Jawaban singkat untuk halaman ini.'], ['Submit Ticket', 'Submit Ticket', 'Kirim pertanyaan, kendala, atau koreksi data.'], ['WhatsApp Helpdesk', 'WhatsApp', 'Kendala login, akses, atau IT umum.']] },
    { title: 'Form tiket', path: `${base}/tiket`, marks: [['Pertanyaan', 'Kategori', 'Pilih satu.'], ['Pilih modul', 'Modul', 'Bagian LMS yang dimaksud.'], ['Tiket Saya', 'Tiket Saya', 'Pantau jawaban, balas, dan verifikasi.']] },
  ],
});

const P_ROLE = {
    id: 'p-role', title: 'Akses role', path: '/belajar/akses-role', intro: 'Lihat role yang Anda miliki dan ajukan role baru.',
    flow: [['Pegawai', 'Ajukan role'], ['Atasan', 'Menyetujui'], ['Superadmin', 'Menyetujui'], ['Sistem', 'Role aktif']],
    shots: [{ title: 'Akses Role Saya', path: '/belajar/akses-role', marks: [['Ajukan role', 'Ajukan role', 'Pilih role dan tulis alasannya.']] }],
  };

const P_SPPD = {
  id: 'p-sppd', title: 'Izin dan surat perjalanan dinas', path: '/belajar', match: '/surat', intro: 'Untuk kelas offline di kota lain yang dibayar perusahaan, atasan mengizinkan dulu, lalu surat Anda dibuat.',
  flow: [['Sistem', 'Meminta izin atasan'], ['Atasan', 'Mengizinkan'], ['Admin', 'Membuat surat'], ['Anda', 'Cetak surat']],
  shots: [{ title: 'Menunggu izin atasan', path: '/belajar/kelas/e-k89-u-peserta', marks: [['Menunggu izin atasan', 'Status', 'Kursi Anda ditahan.'], ['Kembali ke beranda', 'Kembali', 'Anda diberi tahu saat diputuskan.']] }],
};

const admin = [...ADMIN, {
  id: 'a-sppd', title: 'Perjalanan dinas dan surat (SPPD)', path: '/crpu/kursus/c88?tab=perjalanan', match: '/crpu/sppd', intro: 'Pantau izin atasan, betulkan kota kantor, dan terbitkan surat perjalanan dinas peserta kelas offline.',
  flow: [['Sistem', 'Meminta izin'], ['Atasan', 'Mengizinkan'], ['Admin', 'Terbitkan surat'], ['Peserta', 'Menerima surat']],
  shots: [{ title: 'Tab Perjalanan dinas', path: '/crpu/kursus/c88?tab=perjalanan', marks: [['Perjalanan dinas', 'Tab', 'Muncul pada kursus dengan kelas offline.'], ['Siap dibuat surat', 'Ringkasan', 'Sudah diizinkan atasan.'], ['Berita acara perjalanan', 'Berita acara', 'Satu per kelas.'], ['Terbitkan surat terpilih', 'Terbitkan banyak', 'Centang peserta lebih dulu.']] }, { title: 'Daftar peserta', path: '/crpu/kursus/c88?tab=perjalanan', scroll: 'Cari peserta', marks: [['Betulkan kota Rizky', 'Kota kantor', 'Betulkan bila data TMS salah.'], ['Terbitkan surat Rizky', 'Terbitkan', 'Untuk satu peserta.']] }],
}, {
    id: 'a-eval3', title: 'Hasil Evaluasi Level 3', path: '/crpu/kursus/c43?tab=evaluasi',
    intro: 'Pantau penilaian atasan dan dampak pelatihan per kelas.',
    flow: [['Sistem', 'Membuka tahap'], ['Atasan', 'Menilai bawahan'], ['Admin', 'Melihat hasil'], ['Admin', 'Mengunduh']],
    shots: [
      { title: 'Hasil per kelas', path: '/crpu/kursus/c43?tab=evaluasi', marks: [['Evaluasi Level 3', 'Tab', 'Muncul bila kursus punya kelas Level 3.'], ['Sudah dinilai', 'Ringkasan', 'Terisi, terlambat, dan rata-rata.'], ['Progres per tahap', 'Per tahap', 'Yang sudah dinilai di tiap tahap.'], ['Rata-rata per pernyataan', 'Per pernyataan', 'Perubahan antar tahap.']] },
      { title: 'Daftar peserta', path: '/crpu/kursus/c43?tab=evaluasi', scroll: 'Unduh Excel', marks: [['Semua status', 'Saring', 'Pilih status penilaian.'], ['Unduh Excel', 'Unduh', 'Data sesuai saringan.'], ['Lihat jawaban', 'Jawaban', 'Jawaban dan catatan atasan.']] },
      { title: 'Dampak di Dashboard', path: '/crpu', scroll: 'Penilaian terisi', marks: [['Penilaian terisi', 'Ringkasan', 'Semua kursus dalam cakupan dan periode.'], ['Pernyataan dengan nilai terendah', 'Terendah', 'Hal yang paling perlu didukung.'], ['Dampak per kursus', 'Per kursus', 'Klik untuk membuka hasilnya.']] },
    ],
  }, ...formTopics('/crpu/buat', '/crpu/tugas'), notif('/crpu', 'crpu'), help('/crpu', 'crpu'), {
  id: 'a-tiket', title: 'Menjawab tiket', path: '/crpu/tanya-jawab?tab=tiket', match: '/crpu/dashboard-tiket',
  intro: 'Tangani pertanyaan, kendala, dan koreksi data. Admin Entitas menangani tiket entitasnya dan turunannya.',
  flow: [['Pegawai', 'Mengirim tiket'], ['Admin', 'Diproses'], ['Admin', 'Menjawab'], ['Admin', 'Selesai'], ['Pegawai', 'Verifikasi']],
  shots: [
    { title: 'Pertanyaan masuk', path: '/crpu/tanya-jawab?tab=tiket', marks: [['Backlog', 'Status', 'Jumlah tiket per status.'], ['Nomor, NIPP', 'Cari', 'Nomor, NIPP, nama, atau judul.'], ['Diproses', 'Tindakan', 'Ubah status tiket.'], ['Export CSV', 'Unduh', 'Sesuai saringan.']] },
    { title: 'Dashboard Tiket', path: '/crpu/dashboard-tiket', marks: [['Tiket masuk', 'Ringkasan', 'Angka penting tiket.'], ['Variasi tiket', 'Variasi', 'Per modul, kategori, atau status.'], ['7 hari', 'Rentang', '7, 30, atau 90 hari.']] },
  ],
}];
// Isi bantuan hanya dikelola Superadmin dan Admin Corpu Pusat.
const pusat = [...admin, {
  id: 'a-bantuan', title: 'Mengelola tutorial dan tanya jawab', path: '/crpu/tutorial', match: '/crpu/tanya-jawab',
  intro: 'Ubah isi Panduan (ikon buku) dan Tanya Jawab (ikon tanda tanya) tanpa bantuan developer.',
  flow: [['Admin', 'Ubah atau tambah'], ['Sistem', 'Menyimpan draf'], ['Admin', 'Pratinjau'], ['Admin', 'Terbitkan']],
  shots: [
    { title: 'Kelola Tutorial', path: '/crpu/tutorial', marks: [['Tambah tutorial', 'Tambah', 'Artikel baru.'], ['Cari judul', 'Cari', 'Judul atau ringkasan.'], ['Ubah Mengenal Beranda', 'Ubah', 'Buka editor.'], ['Turunkan Mengenal Beranda', 'Urutan', 'Sama dengan urutan di Panduan.']] },
    { title: 'Kelola Tanya Jawab', path: '/crpu/tanya-jawab', marks: [['Tambah tanya jawab', 'Tambah', 'Pertanyaan baru.'], ['Pertanyaan masuk', 'Tiket', 'Pertanyaan dari pengguna.'], ['Unduh Excel', 'Unduh', 'Sesuai saringan.']] },
  ],
}];
export const GUIDES = {
  peserta: { name: 'Peserta', hello: 'Belajar, mendapat sertifikat, dan memantau perkembangan Anda.', topics: [...PESERTA, P_ROLE, P_SPPD, notif('/belajar', 'peserta'), help('/belajar', 'peserta')] },
  vendor: { name: 'Vendor', hello: 'Mengajukan kursus, menyiapkan materi, dan mengelola Subcon.', topics: [...VENDOR, {
    id: 'v-sppd', title: 'Perjalanan dinas dan surat (SPPD)', path: '/vendor/kursus', match: '/vendor/sppd', intro: 'Untuk kelas offline, buka tombol Perjalanan dinas di Kursus Saya untuk memantau izin dan mengajukan surat.',
    flow: [['Vendor', 'Terbitkan kelas offline'], ['Atasan', 'Mengizinkan'], ['Vendor', 'Ajukan surat'], ['Admin', 'Terbitkan surat'], ['Vendor', 'Atur transportasi dan hotel'], ['Peserta', 'Menerima surat']],
    shots: [
      { title: 'Kursus Saya', path: '/vendor/kursus', scroll: 'Perjalanan dinas', marks: [['Perjalanan dinas', 'Perjalanan dinas', 'Muncul pada kelas offline.']] },
      { title: 'Izin dan surat peserta', path: '/vendor/kursus', prep: ['Perjalanan dinas'], marks: [['Siap dibuat surat', 'Ringkasan', 'Sudah diizinkan atasan.'], ['Ajukan surat terpilih', 'Ajukan surat', 'Centang peserta lebih dulu.'], ['Atur transportasi', 'Transportasi dan hotel', 'Setelah surat terbit.'], ['Kirim ke Pelindo', 'Pelindo Travel', 'Menunggu integrasi.']] },
    ],
  }, {
    id: 'v-eval3', title: 'Hasil Evaluasi Level 3', path: '/vendor/kursus',
    intro: 'Lihat penilaian atasan atas peserta kelas Anda.',
    flow: [['Vendor', 'Pilih Level 3 di kelas'], ['Atasan', 'Menilai sesuai tahap'], ['Vendor', 'Melihat hasil']],
    shots: [
      { title: 'Kursus Saya', path: '/vendor/kursus', scroll: 'Hasil Evaluasi Level 3', marks: [['Hasil Evaluasi Level 3', 'Buka hasil', 'Muncul pada kelas Level 3.']] },
      { title: 'Hasil kelas', path: '/vendor/kursus', prep: ['Hasil Evaluasi Level 3'], marks: [['Sudah dinilai', 'Ringkasan', 'Terisi, terlambat, dan rata-rata.'], ['Progres per tahap', 'Per tahap', 'Yang sudah dinilai.']] },
    ],
  }, ...formTopics('/vendor/ajukan/kursus'), notif('/vendor', 'vendor'), help('/vendor', 'vendor')] },
  atasan: { name: 'Atasan', hello: 'Belajar seperti pegawai lain, dan menilai hasil pelatihan bawahan Anda.', topics: [{
    id: 't-nilai', title: 'Menilai bawahan (Evaluasi Level 3)', path: '/tim?tab=evaluasi', match: '/tim/nilai',
    intro: 'Setelah bawahan menyelesaikan kelas Level 3, Anda menilai perubahan perilakunya sesuai tahap yang dibuka.',
    flow: [['Sistem', 'Tahap dibuka'], ['Atasan', 'Buka Tim Saya'], ['Atasan', 'Jawab pernyataan'], ['Atasan', 'Kirim'], ['Admin', 'Melihat hasil']],
    shots: [
      { title: 'Tim Saya', path: '/tim?tab=evaluasi', marks: [['Perlu dinilai', 'Kartu', 'Klik untuk menyaring.'], ['Cari nama', 'Cari', 'Cari nama, NIPP, atau kursus.'], ['Nilai', 'Nilai', 'Buka form penilaian.']] },
      { title: 'Form penilaian', path: '/tim/nilai/e-l3-p3-3', marks: [['Evaluasi Level 3 · tahap', 'Data bawahan', 'Nama, kursus, nilai tes, dan tujuan pelatihan sebagai acuan.'], ['Sangat setuju', 'Jawaban', 'Pilih satu.'], ['Kirim penilaian', 'Kirim', 'Tidak bisa diubah setelah dikirim.']] },
    ],
  }, {
    id: 't-sppd', title: 'Izin perjalanan dinas (SPPD)', path: '/tim?tab=sppd', match: '/tim/sppd', intro: 'Izinkan atau tolak bawahan yang harus bepergian ke kelas offline di kota lain.',
    flow: [['Sistem', 'Meminta izin'], ['Atasan', 'Izinkan atau tolak'], ['Admin', 'Terbitkan surat'], ['Pegawai', 'Berangkat']],
    shots: [{ title: 'Tab SPPD', path: '/tim?tab=sppd', marks: [['Menunggu izin', 'Kartu', 'Klik untuk menyaring.'], ['Pilih semua yang menunggu', 'Pilih banyak', 'Putuskan beberapa sekaligus.'], ['Izinkan Dewi', 'Izinkan', 'Bawahan resmi terdaftar.'], ['Tolak Dewi', 'Tolak', 'Alasan wajib diisi.']] }],
  }, {
    id: 't-bawahan', title: 'Melihat perkembangan bawahan', path: '/tim?tab=bawahan', match: '/tim/bawahan', intro: 'Ringkasan kursus, LH, sertifikat, penilaian, dan SPPD tiap bawahan.',
    flow: [['Atasan', 'Buka tab Bawahan'], ['Atasan', 'Urutkan atau cari'], ['Atasan', 'Klik Detail']],
    shots: [{ title: 'Tab Bawahan', path: '/tim?tab=bawahan', marks: [['Cari nama', 'Cari', 'Nama, NIPP, atau unit.'], ['Kursus berjalan', 'Ringkasan', 'Jumlah semua bawahan.'], ['Lihat kursus Dewi', 'Detail', 'Kursus dan progres satu bawahan.']] }],
  }, ...PESERTA, P_ROLE, P_SPPD, notif('/belajar', 'atasan'), help('/belajar', 'atasan')] },
  subcon: { name: 'Subcon', hello: 'Menyusun materi dan soal untuk kelas yang ditugaskan.', topics: [...SUBCON, ...materialTopic('/subcon'), notif('/subcon', 'subcon'), help('/subcon', 'subcon')] },
  crpu: { name: 'Admin Corpu Pusat', hello: 'Memeriksa pengajuan dan mengelola seluruh pembelajaran.', topics: pusat },
  entitas: { name: 'Admin Corpu Entitas', hello: 'Mengelola pembelajaran di entitas Anda dan entitas di bawahnya.', topics: admin },
  superadmin: { name: 'Superadmin', hello: 'Mengelola seluruh LMS, user, dan hak akses.', topics: [...SUPER, ...pusat] },
};

// Rincian (proses, isian, aturan, kesalahan) digabung ke artikelnya.
Object.values(GUIDES).forEach((g) => {
  g.topics = g.topics.map((t) => {
    const { shotForms, ...extra } = EXTRA[t.id] || {};
    const out = { ...t, ...DETAILS[t.id], ...extra };
    // shotForms: form utama artikel sudah ditulis di DETAILS, tinggal diberi gambar.
    if (shotForms) out.forms = out.forms.map((x, i) => (i ? x : { ...x, shot: shotForms }));
    return out;
  });
});

// Kategori artikel: urutan sidebar dan kartu di halaman depan panduan.
export const GROUPS = [
  { key: 'mulai', name: 'Mulai di sini', desc: 'Kenali halaman utama dan notifikasi', ids: ['p-beranda', 'v-mulai', 's-tugas', 'a-mulai', 'n-peserta', 'n-vendor', 'n-subcon', 'n-atasan', 'n-crpu'] },
  { key: 'kursus', name: 'Kursus dan belajar', desc: 'Cari kursus, mendaftar, dan belajar sampai selesai', ids: ['p-daftar', 'p-belajar'] },
  { key: 'pengajuan', name: 'Pengajuan kursus', desc: 'Ajukan kursus dan kelas, pantau statusnya', ids: ['v-kursus', 'v-kelas', 'v-permintaan', 'v-status'] },
  { key: 'kelola', name: 'Membuat dan mengelola kursus', desc: 'Buat kursus, serahkan ke Vendor, atur beranda', ids: ['a-buat', 'a-vendor', 'a-kelas', 'a-kursus', 'a-rekomendasi'] },
  { key: 'eval3', name: 'Evaluasi Level 3', desc: 'Penilaian atasan setelah pelatihan', ids: ['t-nilai', 'a-eval3', 'v-eval3'] },
  { key: 'sppd', name: 'Tim dan perjalanan dinas', desc: 'Izin atasan, surat, dan bawahan', ids: ['t-sppd', 't-bawahan', 'a-sppd', 'v-sppd', 'p-sppd'] },
  { key: 'review', name: 'Review dan persetujuan', desc: 'Periksa pengajuan dan putuskan permintaan', ids: ['a-review', 'a-tugas', 'a-setuju'] },
  { key: 'materi', name: 'Materi kelas', desc: 'Susun, periksa, dan konfirmasi materi', ids: ['v-materi', 's-materi'] },
  { key: 'isian', name: 'Kamus isian form', desc: 'Arti setiap isian, syarat, dan kondisinya', ids: ['f-kursus', 'f-kelas', 'f-materi'] },
  { key: 'mitra', name: 'Mitra dan trainer', desc: 'Vendor, Subcon, dan pengajar', ids: ['s-portofolio', 'v-mitra', 's-trainer', 'a-mitra'] },
  { key: 'sertifikat', name: 'Sertifikat', desc: 'Sertifikat, LH, dan penandatangan', ids: ['p-sertifikat', 'a-sertifikat'] },
  { key: 'wallet', name: 'Wallet dan pembayaran', desc: 'Saldo, top up, dan pembayaran kelas', ids: ['p-wallet', 'a-wallet'] },
  { key: 'laporan', name: 'Laporan', desc: 'Lihat dan unduh data', ids: ['v-laporan', 'a-laporan'] },
  { key: 'bantuan', name: 'Bantuan', desc: 'Tiket, tutorial, dan tanya jawab', ids: ['b-peserta', 'b-vendor', 'b-subcon', 'b-atasan', 'b-crpu', 'a-tiket', 'a-bantuan'] },
  { key: 'akses', name: 'Akses dan integrasi', desc: 'User, role, dan sinkronisasi SAP', ids: ['p-role', 'x-role', 'x-sap'] },
];
