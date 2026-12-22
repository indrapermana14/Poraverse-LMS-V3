// Isi Panduan per peran. Hanya mengimpor berkas data: dipakai halaman Panduan dan
// scripts/panduan-gambar.mjs, yang mengambil gambar dan menempel nomor dari `marks`.
// marks: [teks/label/placeholder elemen yang dinomori, judul, keterangan]
// prep: teks tombol yang diklik dulu sebelum gambar diambil.
import { DETAILS, formTopics, materialTopic } from './guideForms.js';
import { EXTRA } from './guideExtra.js';
import { A_QUBISA, P_QUBISA, V_QUBISA, X_QUBISA } from './guideQubisa.js';

const N = 'Lonceng di kanan atas berubah merah bila ada kabar baru.';

// Contoh pendaftaran Individual Wallet yang belum dimulai (hanya di profil Chrome gambar panduan).
const IW_DECLINE = "d.enrollments.push({ id: 'e-contoh-tolak', userId: 'u-peserta', courseId: 'c78', classId: 'k79-self', status: 'ONGOING', paidWith: 'personal', pricePaid: 950000, assigned: true, enrolledAt: '2026-12-15T09:00:00', completedAt: null, learningSeconds: 0, progress: { preTest: null, chapters: {}, postTest: null, evaluation: null }, certificates: [], decline: { status: 'PENDING', reason: 'Materi ini sudah saya ikuti tahun lalu di kelas lain', at: '2026-12-16T10:00:00' } })";
const IW_ENROLLED = "d.enrollments.push({ id: 'e-contoh-batal', userId: 'u-peserta', courseId: 'c78', classId: 'k79-self', status: 'ONGOING', paidWith: 'personal', pricePaid: 950000, assigned: false, enrolledAt: '2026-12-31T23:00:00', completedAt: null, learningSeconds: 0, progress: { preTest: null, chapters: {}, postTest: null, evaluation: null }, certificates: [] })";

// Contoh pengajuan keahlian trainer contoh yang masih menunggu.
const SKILL_REQUEST = "d.skillRequests.unshift({ id: 'skr-contoh', trainerId: 't4', before: ['Lingkungan dan Limbah B3', 'Keselamatan dan Kesehatan Kerja', 'Coaching dan Fasilitasi'], after: ['Lingkungan dan Limbah B3', 'Keselamatan dan Kesehatan Kerja', 'Manajemen Risiko'], note: 'Sudah memegang sertifikat manajemen risiko.', status: 'PENDING', at: '2026-12-22T09:00:00' })";

// Artikel pertama tiap peran tampil sebagai "Alur utama" di halaman depan Panduan.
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
    intro: 'Ada tiga cara ikut kursus: terdaftar otomatis karena wajib, membeli dengan Individual Wallet, atau mengajukan ikut ke kelas yang ditanggung perusahaan. Kelas Individual Wallet yang belum dimulai bisa Anda batalkan sendiri, dan saldonya dikembalikan penuh.',
    flow: [['Anda', 'Cari kursus'], ['Anda', 'Pilih batch'], ['Anda', 'Daftar (kelas penugasan: terdaftar otomatis)'], ['Anda', 'Masuk ruang belajar saat kelas dimulai']],
    shots: [
      { title: 'Langkah 1: Cari kursus', path: '/belajar/jelajah', marks: [
        ['Tampilkan', 'Semua atau milik saya', 'Pilih semua kursus atau hanya kursus yang sedang Anda ikuti.'],
        ['Semua rumpun jabatan', 'Saring kursus', 'Saring menurut rumpun jabatan, fungsi jabatan, atau harga.'],
        ['Menampilkan', 'Daftar kursus', 'Klik salah satu kartu kursus untuk membuka rinciannya.'],
      ] },
      { title: 'Langkah 2: Baca rincian dan daftar', path: '/belajar/kursus/c78', scroll: 'Yang akan Anda pelajari', marks: [
        ['Individual Wallet', 'Saldo Anda', 'Kelas berbayar dipotong dari Individual Wallet. Pastikan saldonya cukup.'],
        ['Daftar dan bayar', 'Daftar dan bayar', 'Klik, lalu periksa harga dan sisa saldo di jendela konfirmasi. Anda langsung terdaftar setelah Ya, bayar.'],
        ['Pilih batch', 'Pilih batch', 'Bila ada beberapa jadwal, pilih yang paling cocok.'],
      ] },
      { title: 'Langkah 3: Baca ulasan peserta lain', path: '/belajar/kursus/c6', scroll: 'Ulasan peserta', marks: [
        ['Ulasan peserta', 'Ulasan peserta', 'Rata-rata bintang dan ulasan dari peserta yang sudah menyelesaikan kelas dan mengisi penilaian.'],
        ['Urutkan ulasan', 'Urutan', 'Urutkan ulasan Terbaru atau Terlama. Klik baris bintang untuk menampilkan ulasan dengan bintang itu saja.'],
      ] },
      { title: 'Langkah 4: Setelah terdaftar, sebelum kelas mulai', path: '/belajar/kursus/c78', setup: IW_ENROLLED, marks: [
        ['Terdaftar · belum dimulai', 'Status pendaftaran', 'Anda sudah terdaftar, tetapi kelas belum mulai. Ruang belajar, termasuk pre-test, baru dibuka pada tanggal mulai kelas.'],
        ['Batalkan pendaftaran', 'Batalkan pendaftaran', 'Hanya untuk kelas Individual Wallet yang Anda daftari sendiri, sebelum kelas mulai. Pendaftaran langsung batal dan saldo dikembalikan penuh. Untuk kelas yang wajib bagi Anda, tombolnya Ajukan penolakan.'],
        ['Jelajah Kursus', 'Kembali', 'Kembali ke halaman yang Anda buka sebelumnya, misalnya Kursus Saya atau Beranda. Bila halaman ini dibuka langsung dari tautan, tombol ini menuju Jelajah Kursus.'],
      ] },
    ],
    table: ['Arti tulisan di tombol', [['Daftar dan bayar', 'Bayar dari Individual Wallet. Ada konfirmasi, lalu langsung terdaftar.'], ['Daftar gratis', 'Tidak ada biaya, langsung terdaftar.'], ['Khusus peserta penugasan', 'Kelas penugasan untuk pegawai tertentu; tidak dijual ke pegawai lain.'], ['Masuk ruang belajar', 'Anda sudah terdaftar.'], ['Kuota penuh', 'Kursi habis, coba batch lain.']]],
    tips: ['Kelas wajib otomatis masuk ke daftar Anda dan tidak perlu dibayar.', 'Batal ikut kelas Individual Wallet? Klik Batalkan pendaftaran sebelum kelas mulai; saldo kembali penuh. Kelas yang wajib untuk Anda: klik Ajukan penolakan dan tulis alasannya, lalu tunggu keputusan Admin Corpu. Setelah kelas mulai, hanya Admin Corpu atau Vendor penyelenggara yang bisa membatalkan.', 'Kelas Corporate, Group, dan Entitas Wallet tidak bisa dibatalkan sendiri. Hubungi Admin Corpu bila perlu.', 'Saldo kurang? Klik Minta top up di halaman kursus atau di Pengembangan Saya.', 'Ulasan muncul setelah peserta menyelesaikan kelas dan mengisi penilaian kelas. Bila banyak, klik Muat lagi untuk lima ulasan berikutnya.'],
  },
  {
    id: 'p-belajar', title: 'Belajar sampai selesai', path: '/belajar/jelajah?saya=1', match: '/belajar/kelas',
    intro: 'Ruang belajar dibuka pada tanggal mulai kelas, lalu dikerjakan berurutan dari atas ke bawah. Langkah berikutnya terbuka setelah langkah sebelumnya selesai.',
    flow: [['Anda', 'Pre-test'], ['Anda', 'Pelajari semua chapter'], ['Anda', 'Post-test'], ['Anda', 'Isi penilaian kelas'], ['Sistem', 'Sertifikat terbit']],
    shots: [
      { title: 'Ruang belajar', path: '/belajar/kelas/e1', marks: [
        ['Pre-test', 'Daftar langkah', 'Tanda centang berarti sudah selesai. Gembok berarti belum terbuka.'],
        ['3. Alat pelindung diri', 'Langkah sekarang', 'Langkah yang sedang Anda kerjakan.'],
        ['Tandai selesai', 'Tandai selesai', 'Klik setelah materi dipelajari. LH Anda langsung bertambah.'],
        ['Penilaian kelas', 'Penilaian kelas', 'Wajib diisi. Tanpa ini sertifikat tidak terbit.'],
      ] },
      { title: 'Kursus Saya', path: '/belajar/jelajah?saya=1', setup: IW_ENROLLED, marks: [
        ['Belum dimulai', 'Belum dimulai', 'Kelas sudah Anda daftari, tetapi tanggal mulainya belum tiba.'],
        ['Dibuka ', 'Tanggal dibuka', 'Ruang belajar terkunci sampai tanggal ini. Setelah kelas mulai, tombolnya menjadi Lanjutkan.'],
        ['Batalkan pendaftaran', 'Batalkan atau ajukan penolakan', 'Muncul di kelas Individual Wallet sebelum kelas mulai. Klik kartu di luar tombol untuk membuka detail kursus.'],
      ] },
    ],
    table: ['Arti status langkah dan sertifikat', [
      ['Belum dimulai', 'Anda sudah terdaftar, tetapi kelas belum mulai. Ruang belajar, termasuk pre-test, dibuka pada tanggal mulai kelas.'],
      ['Sedang berjalan', 'Kelas sudah mulai. Klik Lanjutkan untuk belajar.'],
      ['Dibatalkan', 'Pendaftaran dibatalkan oleh Anda, oleh Admin Corpu atau Vendor, atau karena kelas kurang peserta. Saldo Individual Wallet yang terpakai dikembalikan penuh.'],
      ['Sertifikat Kehadiran', 'Didapat setelah semua langkah selesai.'],
      ['Sertifikat Kelulusan', 'Didapat bila nilai tes mencapai batas lulus.'],
      ['Menunggu penilaian', 'Tes Anda berisi soal essay atau unggah file. Jawaban sudah terkirim; soal pilihan langsung dinilai, sedangkan essay dan berkas dinilai Vendor atau Admin Corpu. Nilai akhir dan kelulusan keluar setelah itu, dan Anda diberi tahu lewat lonceng.'],
      ['Lulus / Belum lulus', 'Nilai akhir sudah keluar. Catatan penilai (bila ada) tampil di bawah nilai. Belum lulus post-test: ulangi selama kesempatan masih ada.'],
    ]],
    tips: ['Di Kursus Saya, klik kartu untuk membuka detail kursus. Tombol di kartu (Lanjutkan, Batalkan pendaftaran) menjalankan aksinya sendiri.', 'Belum lulus post-test? Anda bisa mengulang selama kesempatannya masih ada.', 'Selama post-test menunggu penilaian, penilaian kelas dan sertifikat belum terbuka. Tidak perlu mengirim ulang jawaban.', 'Punya pertanyaan tentang materi? Tulis di Forum chapter atau Forum kelas di bawah materi. Lihat artikel Forum diskusi.'],
  },
  {
    id: 'p-forum', title: 'Forum diskusi kelas dan kursus', path: '/belajar/kelas/e1',
    intro: 'Tanyakan materi, minta penjelasan, atau berbagi pengalaman. Ada tiga forum: forum chapter dan forum kelas di ruang belajar, dan forum kursus di halaman kursus. Trainer kelas dan penyelenggara (Vendor, Subcon, atau Admin Corpu) ikut menjawab.',
    flow: [['Anda', 'Buka ruang belajar atau halaman kursus'], ['Anda', 'Pilih forum'], ['Anda', 'Tulis lalu Kirim'], ['Trainer / penyelenggara / peserta lain', 'Membalas'], ['Sistem', 'Anda diberi tahu bila dibalas']],
    shots: [
      { title: 'Forum di ruang belajar', path: '/belajar/kelas/e1', scroll: 'Forum chapter', marks: [
        ['Forum chapter', 'Forum chapter', 'Khusus chapter yang sedang Anda buka. Cocok untuk pertanyaan tentang materi itu.'],
        ['Forum kelas', 'Forum kelas', 'Untuk semua peserta kelas (batch) Anda: jadwal, tugas, atau hal umum.'],
        ['Tanyakan atau tanggapi', 'Tulis', 'Tulis pertanyaan atau tanggapan, paling banyak 1.000 karakter.'],
        ['Kirim', 'Kirim', 'Tulisan langsung tampil. Klik Balas pada tulisan orang lain untuk menanggapi.'],
      ] },
      { title: 'Forum kursus di halaman kursus', path: '/belajar/kursus/c6', scroll: 'Forum kursus', marks: [
        ['Forum kursus', 'Forum kursus', 'Dibaca peserta semua kelas (batch) kursus ini, juga pegawai yang belum mendaftar.'],
        ['Balas', 'Balas', 'Menanggapi satu tulisan. Balasan hanya satu tingkat.'],
      ] },
    ],
    table: ['Tiga forum, tiga pembaca', [
      ['Forum chapter', 'Peserta kelas Anda, khusus chapter itu. Ada di bawah materi chapter.'],
      ['Forum kelas', 'Peserta kelas (batch) Anda. Ada di bawah materi, tab Forum kelas.'],
      ['Forum kursus', 'Peserta semua batch kursus itu. Ada di halaman kursus; yang belum terdaftar hanya bisa membaca.'],
      ['Trainer', 'Trainer kelas Anda menulis di forum chapter dan forum kelas, bertanda Trainer.'],
      ['Penyelenggara', 'Tulisan Vendor, Subcon, atau Admin Corpu bertanda Penyelenggara.'],
    ]],
    tips: ['Forum kelas dan chapter terbuka selama kelas berjalan. Setelah kelas selesai, forum hanya bisa dibaca.', 'Hapus tulisan Anda sendiri lewat tombol Hapus di tulisan itu.', 'Tulisan yang melanggar aturan bisa disembunyikan penyelenggara; Anda tetap melihatnya beserta alasannya.'],
  },
  {
    id: 'p-sertifikat', title: 'Sertifikat dan Klaim Learning Hour', path: '/belajar/perkembangan?tab=sertifikat',
    intro: 'Semua sertifikat Anda ada di sini. Ikut kursus atau pelatihan di luar Portaverse? Ajukan Klaim Learning Hour beserta sertifikatnya. Setelah disetujui Admin Corpu, jam belajar (LH) Anda bertambah.',
    flow: [['Anda', 'Tambah sertifikat, Klaim Learning Hour'], ['Anda', 'Isi kursus, sertifikat, LH, dan dokumen'], ['Anda', 'Periksa lalu kirim'], ['Admin Corpu', 'Meninjau dan menentukan LH'], ['Sistem', 'LH bertambah bila disetujui']],
    shots: [
      { title: 'Langkah 1: Buka Sertifikat', path: '/belajar/perkembangan?tab=sertifikat', marks: [
        ['Sertifikat', 'Tab Sertifikat', 'Ada di menu Pengembangan Saya.'],
        ['Segera kadaluarsa', 'Kartu status', 'Klik kartu untuk menampilkan sertifikat sesuai statusnya.'],
        ['Tambah sertifikat', 'Tambah sertifikat', 'Klik, lalu pilih Klaim Learning Hour untuk kursus di luar Portaverse, atau Unggah sertifikat dan Isi manual untuk sertifikat yang hanya dicatat.'],
      ] },
      { title: 'Langkah 2: Isi data kursus', path: '/belajar/perkembangan?tab=sertifikat', prep: ['Tambah sertifikat', 'Klaim Learning Hour'], marks: [
        ['Nama kursus atau pelatihan', 'Nama kursus', 'Tulis sesuai sertifikat.'],
        ['Penyelenggara', 'Penyelenggara', 'Lembaga yang menyelenggarakan kursus.'],
        ['Tanggal mulai kursus', 'Tanggal kursus', 'Hanya kursus yang sudah selesai yang bisa diklaim.'],
        ['Deskripsi kursus', 'Deskripsi', 'Ceritakan singkat apa yang Anda pelajari. Admin memakainya untuk menilai.'],
      ] },
      { title: 'Langkah 3: Sertifikat, LH, dan dokumen', path: '/belajar/perkembangan?tab=sertifikat', prep: ['Tambah sertifikat', 'Klaim Learning Hour'], scroll: 'Jumlah Learning Hour', marks: [
        ['Tanggal terbit sertifikat', 'Tanggal terbit', 'Tidak boleh sebelum kursus dimulai.'],
        ['Jumlah Learning Hour', 'Jumlah LH (menit)', 'Lama belajar dalam menit, misalnya 90 untuk 1,5 jam.'],
        ['Lanjut', 'Lanjut', 'Periksa ringkasannya, lalu kirim. Klik Kembali bila ada yang perlu diubah.'],
      ] },
    ],
    table: ['Arti status klaim', [['Menunggu peninjauan Admin Corpu', 'Sedang diperiksa. LH belum bertambah.'], ['Disetujui / Aktif', 'LH sudah bertambah sebesar menit yang disetujui Admin (bisa berbeda dari yang Anda ajukan).'], ['Ditolak', 'Tampil "Klaim ini ditolak" beserta catatan Admin. Klik Perbaiki dan kirim ulang.'], ['Segera kadaluarsa', 'Masa berlaku sertifikat hampir habis.']]],
    tips: ['Satu kursus hanya bisa diklaim sekali. Klaim dengan nama sama di tanggal yang bertumpuk, atau nomor sertifikat yang sama, ditolak sistem.', 'Riwayat penolakan tetap tersimpan saat Anda mengirim ulang, jadi Admin bisa melihat perbaikannya.', 'Sertifikat yang tidak diklaim ditambahkan lewat Unggah sertifikat atau Isi manual. Tidak harus dari kursus Portaverse, dan Learning Hour tidak bertambah.'],
  },
  {
    id: 'p-wallet', title: 'Individual Wallet dan top up', path: '/belajar/perkembangan#individual-wallet', match: '/belajar/perkembangan',
    intro: 'Individual Wallet adalah saldo Anda untuk membeli kursus. Saldo berlaku sampai tanggal tutup buku yang tampil di kartu Individual Wallet, paling lambat 31 Desember.',
    flow: [['Anda', 'Cek saldo'], ['Anda', 'Minta top up bila kurang'], ['DH/GH atau atasan', 'Menyetujui tahap 1'], ['Admin', 'Memutuskan tahap 2'], ['Sistem', 'Saldo bertambah']],
    shots: [
      { title: 'Pengembangan Saya', path: '/belajar/perkembangan', marks: [
        ['Jam belajar tahun ini', 'Jam belajar', 'Dari kursus dan sertifikat yang disetujui.'],
        ['Individual Wallet', 'Saldo', 'Saldo Anda sekarang. Klik untuk melihat riwayat.'],
        ['Perlu perhatian', 'Perlu perhatian', 'Hal yang perlu segera Anda kerjakan.'],
      ] },
      { title: 'Minta top up', path: '/belajar/perkembangan', scroll: 'Minta top up', marks: [
        ['Minta top up', 'Minta top up', 'Isi jumlah dan keperluan, lalu kirim. Disetujui DH/GH atau atasan Anda, lalu Admin Corpu.'],
      ] },
    ],
    tips: ['Saldo yang tidak terpakai hangus di akhir tahun. Anda diingatkan sebelumnya.', 'Setelah tutup buku, saldo masih terlihat tetapi terkunci: kelas berbayar tidak bisa didaftari dan top up tidak bisa diminta. Kursus gratis dan kelas yang sudah Anda ikuti tetap berjalan.'],
  },
  P_QUBISA,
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
    intro: 'Ada empat langkah. Belum selesai? Klik Simpan draft di sebelah Lanjut, lalu lanjutkan kapan saja.',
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
    table: ['Pilihan pembayaran kelas', [['Individual Wallet (IW)', 'Dibayar peserta sendiri. Langsung terdaftar selama saldo cukup.'], ['Corporate Wallet (CW)', 'Ditanggung PT Pelabuhan Indonesia. Wajib mengisi Target Wajib Kelas.'], ['Group Wallet (GW)', 'Ditanggung Group di Kantor Pusat PT Pelabuhan Indonesia. Peserta mendaftar sendiri dan menunggu persetujuan.'], ['Entitas Wallet (EW)', 'Ditanggung satu anak perusahaan dan hanya untuk pegawainya. Disetujui atasan peserta, lalu Admin Corpu entitas itu.']]],
    tips: ['Vendor tidak bisa mengubah kelas yang sudah terbit. Periksa baik-baik sebelum mengirim; bila perlu diubah setelah terbit, hubungi Admin Corpu.', 'Centang Berlaku selamanya bila kelas tidak punya tanggal selesai.', 'Di langkah Materi, chapter dan soal bisa diimpor dari berkas CSV. Lihat artikel Memeriksa dan menyusun materi.'],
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
    intro: 'Materi dari Subcon perlu Anda periksa sebelum peserta bisa belajar. Anda boleh langsung mengubahnya, mengimpor chapter dan soal dari berkas CSV, menduplikat chapter atau soal, dan menyalin chapter ke kelas lain.',
    flow: [['Subcon', 'Menyusun materi'], ['Subcon', 'Kirim ke Vendor'], ['Vendor', 'Periksa dan ubah'], ['Vendor', 'Konfirmasi'], ['Peserta', 'Bisa belajar']],
    shots: [{ title: 'Periksa materi', path: '/vendor/tugas/materi/k87', marks: [
      ['Pre-test', 'Daftar isi', 'Klik setiap bagian untuk memeriksanya.'],
      ['Tambah chapter', 'Tambah chapter', 'Menambah materi baru.'],
      ['Impor chapter dari berkas', 'Impor chapter', 'Banyak chapter sekaligus dari templat Excel yang disimpan sebagai CSV.'],
      ['Trainer kelas', 'Trainer kelas', 'Pilih pengajar kelas.'],
      ['Konfirmasi materi', 'Konfirmasi', 'Klik bila sudah sesuai. Peserta diberi tahu.'],
    ] }],
    table: ['Alat bantu menyusun materi', [
      ['Impor chapter dari berkas', 'Di bawah daftar chapter. Unduh templat, isi satu baris per chapter, simpan sebagai CSV UTF-8, lalu pilih berkasnya. Artikel dan Link diimpor lengkap; Video, Dokumen, dan Kuis hanya kerangkanya.'],
      ['Impor soal dari berkas', 'Di bawah daftar soal pre-test, post-test, atau kuis. Satu baris per soal, jawaban benar ditulis dengan huruf pilihan (misalnya B atau A,C).'],
      ['Duplikat', 'Tombol di chapter atau soal. Salinannya ditambahkan tepat di bawahnya.'],
      ['Salin ke kelas lain', 'Menyalin chapter yang sedang dibuka, atau seluruh soal tes, ke kelas lain di kursus yang sama yang materinya masih bisa Anda ubah. Ditambahkan di urutan paling akhir kelas tujuan.'],
      ['Salin dari kelas lain', 'Mengambil seluruh materi kelas lain ke kelas ini.'],
    ]],
    tips: ['Impor selalu menampilkan pratinjau dulu. Tidak ada yang berubah sampai Anda menekan tombol impor.', 'Soal essay dan unggah file dinilai Vendor atau Admin Corpu di menu Penilaian Tes setelah peserta mengirim tes.'],
  },
  {
    id: 'v-mitra', title: 'Subcon, portofolio, dan trainer', path: '/vendor/subcon', match: '/vendor/trainer',
    intro: 'Subcon membantu menyusun materi dan dapat mengusulkan kursus. Setiap Subcon punya masa berlaku sendiri; setelah tanggal berakhirnya lewat, Subcon otomatis Nonaktif. Subcon juga bisa Anda ubah menjadi Freeze (sementara) atau Nonaktif dengan alasan. Trainer adalah pengajar kelas.',
    flow: [['Vendor', 'Tambah Subcon dan masa berlakunya'], ['Vendor', 'Undang PIC utama Subcon di tab Akun'], ['Vendor', 'Tambah trainer dan pilih Subcon-nya'], ['Vendor', 'Pilih di kelas'], ['Sistem', 'Mengingatkan sebelum masa berlaku Subcon habis']],
    shots: [
      { title: 'Subcon', path: '/vendor/subcon', marks: [['Tambah Subcon', 'Tambah Subcon', 'Isi nama, tipe, kontak, dan masa berlaku. Supaya Subcon bisa masuk, buka profilnya, tab Akun, lalu undang PIC utamanya.'], ['Cari nama atau PIC', 'Cari', 'Cari Subcon yang sudah ada.'], ['Semua periode', 'Filter periode', 'Tampilkan Subcon yang masa berlakunya mencakup periode yang dipilih. Kartu status ikut menyesuaikan.'], ['Detail ', 'Aksi', 'Tiga ikon di tiap baris: Detail, Ubah data, dan Ubah status (Aktif, Freeze, atau Nonaktif).']] },
      { title: 'Portofolio Subcon', path: '/vendor/subcon/s1?tab=portofolio', marks: [['Portofolio', 'Tab Portofolio', 'Di profil Subcon: kursus dan kelas yang materinya disusun Subcon ini. Pengajuan Subcon masuk ke Tugas Saya.']] },
      { title: 'Trainer', path: '/vendor/trainer', marks: [['Tambah Trainer', 'Tambah Trainer', 'Pilih Internal (pegawai) atau Eksternal. Langsung bisa ditugaskan.'], ['Semua Subcon', 'Subcon', 'Trainer milik Subcon Anda.']] },
      { title: 'Akses LMS trainer', path: '/vendor/trainer/t5', marks: [['Undang ke LMS', 'Undang ke LMS', 'Untuk trainer eksternal: undangan dikirim ke email di profilnya. Setelah mendaftar, ia melihat jadwal, ulasan, dan profilnya sendiri.'], ['Belum punya akun', 'Status akun', 'Belum punya akun, Undangan terkirim, kedaluwarsa, atau Aktif. Trainer internal otomatis memakai akun pegawainya.'], ['Edit Profile', 'Edit Profile', 'Perbaiki email di sini sebelum mengundang.']] },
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
  {
    id: 'v-peserta', title: 'Peserta dan absensi kelas', path: '/vendor/kursus',
    intro: 'Dari Kursus Saya, buka Peserta dan absensi untuk melihat siapa saja di kelas, menambah peserta kelas Corporate, Group, atau Entitas Wallet, mengeluarkan atau memindahkan peserta, dan mengisi absensi per chapter.',
    flow: [['Vendor', 'Kursus Saya, Peserta dan absensi'], ['Vendor', 'Tambah, keluarkan, atau pindahkan peserta'], ['Vendor', 'Isi absensi per chapter'], ['Sistem', 'Peserta diberi tahu dan perubahan tercatat']],
    shots: [
      { title: 'Langkah 1: Buka kelas', path: '/vendor/kursus', marks: [['Peserta dan absensi', 'Peserta dan absensi', 'Ada di setiap kursus terbit. Membuka daftar peserta kelas.']] },
      { title: 'Langkah 2: Daftar peserta', path: '/vendor/kursus', prep: ['Peserta dan absensi'], marks: [
        ['Daftar peserta', 'Tampilan', 'Pindah antara Daftar peserta dan Absensi.'],
        ['Tambah peserta', 'Tambah peserta', 'Hanya untuk kelas Corporate, Group, atau Entitas Wallet yang belum selesai.'],
        ['Pindahkan', 'Pindahkan', 'Centang beberapa peserta, lalu pindahkan sekaligus ke kelas lain di kursus yang sama.'],
        ['Keluarkan', 'Keluarkan', 'Mengeluarkan satu peserta dari kelas. Alasan wajib diisi.'],
      ] },
      { title: 'Langkah 3: Absensi', path: '/vendor/kursus', prep: ['Peserta dan absensi', 'Absensi'], marks: [
        ['Peserta (', 'Peserta atau trainer', 'Absensi peserta dan absensi trainer diisi terpisah.'],
        ['Chapter', 'Semua chapter', 'Awalnya semua chapter tampil. Pilih satu chapter bila hanya ingin melihat chapter itu.'],
        ['Unduh absensi', 'Unduh absensi', 'Rekap absensi kelas sebagai berkas.'],
        ['Tandai semua yang belum diisi', 'Tandai semua', 'Mengisi Hadir untuk semua yang belum diisi di chapter yang tampil.'],
        ['Hadir', 'Kehadiran per chapter', 'Satu baris per orang, satu kolom per chapter. Klik Hadir atau Tidak hadir; klik lagi untuk menghapus pilihan.'],
        ['Chapter 1', 'Judul chapter', 'Klik untuk membuka chapter itu dan menulis keterangan.'],
      ] },
    ],
    table: ['Arti status dan tanda', [
      ['otomatis', 'Peserta sudah menyelesaikan chapter itu, jadi dihitung Hadir. Tanda yang Anda isi sendiri lebih diutamakan.'],
      ['Sudah menyelesaikan kelas', 'Peserta tidak bisa dikeluarkan atau dipindahkan.'],
      ['Sudah terdaftar', 'Pegawai sudah ada di kelas ini, jadi tidak bisa dipilih lagi di Tambah peserta.'],
      ['Terisi x/y', 'Jumlah peserta dibanding kuota kelas.'],
    ]],
    tips: ['Absensi tidak memengaruhi kelulusan atau sertifikat.', 'Perubahan absensi tetap tersimpan sementara saat Anda pindah halaman, chapter, atau tampilan. Klik Simpan absensi supaya tercatat.', 'Subcon hanya bisa melihat absensi, tidak bisa mengubahnya.'],
  },
  {
    id: 'v-penilaian', title: 'Menilai jawaban essay dan unggah file', path: '/vendor/penilaian',
    intro: 'Soal pilihan dinilai otomatis. Soal essay dan unggah file dinilai Vendor penyelenggara atau Admin Corpu di menu Penilaian Tes. Nilai akhir dan kelulusan peserta keluar setelah semua jawabannya dinilai.',
    flow: [['Peserta', 'Kirim tes berisi essay atau unggah file'], ['Sistem', 'Masuk ke Perlu dinilai'], ['Vendor', 'Isi poin tiap jawaban'], ['Vendor', 'Pilih trainer penilai, Simpan nilai'], ['Sistem', 'Nilai keluar, peserta diberi tahu']],
    shots: [
      { title: 'Langkah 1: Pilih jawaban', path: '/vendor/penilaian', marks: [
        ['Perlu dinilai (', 'Tab', 'Jawaban yang belum dinilai. Tab Sudah dinilai berisi nilai yang sudah disimpan dan masih bisa diubah.'],
        ['Paling lama menunggu', 'Paling lama menunggu', 'Dahulukan jawaban yang sudah lama menunggu.'],
        ['Cari peserta', 'Saringan', 'Cari nama peserta, atau saring menurut kursus, kelas, dan jenis tes.'],
        ['Nilai', 'Nilai', 'Membuka jawaban peserta.'],
      ] },
      { title: 'Langkah 2: Isi poin dan simpan', path: '/vendor/penilaian?buka=ts-sample-2', scroll: 'Simpan nilai', marks: [
        ['Poin untuk jawaban ini', 'Poin', 'Isi 0 sampai poin maksimal soal. Soal pilihan sudah dinilai otomatis.'],
        ['Trainer penilai', 'Trainer penilai', 'Pilih trainer kelas yang menilai, atau Dinilai langsung oleh saya.'],
        ['Catatan untuk peserta', 'Catatan', 'Opsional. Dibaca peserta bersama nilainya.'],
        ['Simpan nilai', 'Simpan nilai', 'Nilai langsung keluar dan peserta diberi tahu.'],
      ] },
    ],
    tips: ['Nilai yang sudah disimpan masih bisa diubah dari tab Sudah dinilai. Peserta diberi tahu bahwa nilainya diperbarui, dan setiap perubahan tercatat.', 'Anda hanya melihat jawaban dari kelas kursus yang Anda selenggarakan.'],
  },
  {
    id: 'v-kalender', title: 'Kalender kelas dan tenggat', path: '/vendor/kalender',
    intro: 'Satu kalender bulanan berisi jadwal kelas Anda, tutup pendaftaran, tenggat Evaluasi Level 3, serta tanggal kontrak Anda dan Subcon Anda berakhir.',
    flow: [['Vendor', 'Buka Kalender'], ['Vendor', 'Saring atau sembunyikan jenis agenda'], ['Vendor', 'Klik tanggal'], ['Vendor', 'Buka kursus dari rinciannya']],
    shots: [{ title: 'Kalender', path: '/vendor/kalender', marks: [
      ['Nama kursus, kelas, atau lokasi', 'Cari', 'Cari kursus, kelas, atau lokasi.'],
      ['Hari ini', 'Hari ini', 'Kembali ke bulan ini. Panah di sebelahnya untuk bulan sebelum dan sesudahnya.'],
      ['Kelas mulai', 'Jenis agenda', 'Klik untuk menyembunyikan atau menampilkan jenis agenda itu.'],
      ['Mendatang', 'Mendatang', 'Daftar agenda terdekat. Klik tanggal di kalender untuk rinciannya.'],
    ] }],
    table: ['Jenis agenda', [['Kelas mulai / Kelas selesai', 'Tanggal mulai dan selesai kelas.'], ['Tutup pendaftaran', 'Hari terakhir pegawai bisa mendaftar.'], ['Tenggat Evaluasi Level 3', 'Batas atasan menilai bawahan untuk kelas Level 3.'], ['Kontrak Vendor berakhir', 'Akhir masa berlaku Anda. Setelah itu otomatis Freeze sampai diperpanjang Admin Corpu.'], ['Kontrak Subcon berakhir', 'Akhir masa berlaku Subcon Anda. Setelah itu Subcon otomatis Nonaktif sampai Anda perpanjang lewat Ubah status.']]],
    tips: ['Kelas yang diarsipkan tidak tampil. Kelas yang sedang Freeze bertanda Freeze.', 'Anda juga diingatkan lewat lonceng sebelum masa berlaku Subcon Anda habis.'],
  },
  {
    id: 'v-profil', title: 'Profil, akun, dan evaluasi Subcon', path: '/vendor/profil', match: '/vendor/subcon/',
    intro: 'Profil Vendor dilihat Admin Corpu: tentang Anda, bidang, kontak, galeri, dan dokumen. Di sini juga tampil penilaian peserta dan evaluasi bulanan dari Admin Corpu. Tab Akun berisi orang-orang yang menjalankan Vendor ini; Vendor Internal boleh punya beberapa akun, Vendor Eksternal hanya satu. Vendor juga memberi evaluasi untuk Subcon-nya.',
    flow: [['Vendor', 'Ubah profil, kontak, galeri, dan dokumen'], ['Admin Corpu', 'Melihat profil dan memberi evaluasi bulanan'], ['Vendor', 'Melihat hasil di tab Evaluasi'], ['Vendor', 'PIC utama mengundang rekan atau penggantinya lewat tab Akun'], ['Vendor', 'Memberi evaluasi Subcon']],
    shots: [
      { title: 'Profil Vendor', path: '/vendor/profil', marks: [
        ['Ubah profil', 'Ubah profil', 'Logo, gambar sampul, tentang, alamat, situs web, rumpun jabatan, dan bidang.'],
        ['Penilaian peserta', 'Ringkasan', 'Penilaian peserta, evaluasi Admin Corpu (rata-rata 12 bulan), kursus terbit, kelas, dan peserta.'],
        ['Tambah kontak', 'Tambah kontak', 'Paling banyak 10 kontak.'],
        ['Galeri', 'Tab', 'Profil, Galeri, Dokumen, Subcon, Akun, dan Evaluasi.'],
      ] },
      { title: 'Evaluasi dari Admin Corpu', path: '/vendor/profil?tab=evaluasi', scroll: 'Riwayat evaluasi', marks: [['Riwayat evaluasi', 'Riwayat evaluasi', 'Satu evaluasi per bulan. Klik Lihat jawaban per pertanyaan untuk rinciannya.']] },
      { title: 'Evaluasi Subcon', path: '/vendor/subcon/s1', marks: [['Beri evaluasi', 'Beri evaluasi', 'Nilai Subcon Anda sebulan sekali: 11 pertanyaan dalam 4 bagian.']] },
      { title: 'Akun Vendor', path: '/vendor/profil?tab=akun', scroll: 'Akun yang menjalankan', marks: [['Undang akun', 'Undang akun', 'Kirim undangan ke email rekan Anda. Hanya PIC utama yang melihat tombol ini.'], ['PIC utama', 'Peran', 'PIC utama mengerjakan semuanya dan mengelola akun. Anggota mengerjakan semuanya kecuali mengelola akun.'], ['Jadikan ', 'Ubah peran', 'Jadikan PIC utama atau Anggota.'], ['Nonaktifkan ', 'Nonaktifkan', 'Untuk orang yang sudah tidak bekerja di sana. Riwayat pekerjaannya tetap tersimpan.'], ['Riwayat akun', 'Riwayat akun', 'Siapa mengundang, mengubah peran, atau menonaktifkan, dan kapan.']] },
    ],
    table: ['Siapa mengubah apa', [['Anda', 'Logo, sampul, tentang, alamat, situs web, rumpun jabatan, bidang, kontak, galeri, dan dokumen.'], ['Admin Corpu', 'Nama, PIC, email, telepon, tipe Vendor, masa berlaku, dan evaluasi Vendor. Vendor hanya membaca evaluasinya.'], ['PIC utama', 'Akun Vendor ini dan akun Subcon di bawahnya: mengundang, mengubah peran, menonaktifkan.']]],
    tips: ['Data dan evaluasi Subcon bisa dibuka dari Subcon Saya, lalu klik nama Subcon.', 'Vendor Internal: beri setiap orang akun sendiri. Riwayat pengajuan, permintaan, dan materi mencatat nama orang yang mengerjakannya. Punya dua PIC utama lebih aman bila satu orang keluar.', 'Vendor Eksternal: hanya satu akun. Bila orangnya berganti, klik Ganti pemegang akun; akun lama nonaktif otomatis setelah penggantinya mendaftar.', 'Akun Subcon dikelola di profil Subcon itu, tab Akun.'],
  },
  V_QUBISA,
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
    intro: 'Susun berurutan: pre-test, chapter, lalu post-test. Semua tersimpan otomatis. Banyak chapter atau soal bisa diimpor sekaligus dari berkas CSV, dan chapter bisa diduplikat atau disalin ke kelas lain.',
    flow: [['Subcon', 'Isi pre-test'], ['Subcon', 'Tambah atau impor chapter'], ['Subcon', 'Isi post-test'], ['Subcon', 'Pilih trainer'], ['Subcon', 'Kirim ke Vendor']],
    shots: [
      { title: 'Penyusun materi', path: '/subcon/materi/k79', marks: [
        ['Pre-test', 'Daftar isi', 'Klik bagian yang ingin diisi.'],
        ['Tambah chapter', 'Tambah chapter', 'Video, dokumen, atau teks.'],
        ['Impor chapter dari berkas', 'Impor chapter', 'Banyak chapter sekaligus dari templat Excel yang disimpan sebagai CSV.'],
        ['Salin dari kelas lain', 'Salin dari kelas lain', 'Memakai seluruh materi yang pernah dibuat.'],
        ['Kirim ke Vendor', 'Kirim', 'Setelah dikirim, materi tidak bisa diubah sampai Vendor memutuskan.'],
      ] },
      { title: 'Duplikat dan salin satu chapter', path: '/subcon/materi/k79', prep: ['1. Persiapan inspeksi'], marks: [
        ['Duplikat', 'Duplikat', 'Salinan chapter ditambahkan tepat di bawahnya.'],
        ['Salin ke kelas lain', 'Salin ke kelas lain', 'Menyalin chapter ini ke kelas lain di kursus yang sama.'],
        ['Hapus chapter', 'Hapus chapter', 'Menghapus chapter ini dari kelas.'],
      ] },
      { title: 'Impor soal dan duplikat soal', path: '/subcon/materi/k79', prep: ['Post-test', 'Pilihan ganda'], scroll: 'Essay', marks: [
        ['Duplikat soal 1', 'Duplikat soal', 'Salinan soal ditambahkan tepat di bawahnya.'],
        ['Essay', 'Jenis soal', 'Pilihan ganda, Pilihan lebih dari satu, Essay, atau Unggah file.'],
        ['Impor soal dari berkas', 'Impor soal', 'Banyak soal sekaligus dari templat. Jawaban benar ditulis dengan huruf, misalnya B atau A,C.'],
      ] },
    ],
    table: ['Jenis soal', [['Pilihan ganda', 'Dinilai otomatis saat peserta mengirim tes.'], ['Pilihan lebih dari satu', 'Dinilai otomatis; poin pilihan yang dicentang dijumlahkan.'], ['Essay', 'Peserta menulis jawaban. Dinilai Vendor penyelenggara atau Admin Corpu di menu Penilaian Tes, sampai Poin maksimal soal.'], ['Unggah file', 'Peserta mengirim berkas. Dinilai seperti essay.']]],
    tips: ['Impor selalu menampilkan pratinjau dulu. Baris yang salah tidak ikut diimpor dan alasannya disebut per baris.', 'Saat mengimpor ke bagian yang sudah berisi, pilih Tambahkan ke yang ada atau Ganti semua.'],
  },
  {
    id: 's-dashboard', title: 'Dashboard Subcon: pemasukan dan pengajuan', path: '/subcon/dashboard',
    intro: 'Ringkasan pemasukan dari kelas yang materinya Anda susun, sebarannya per bulan, metode pembayaran, metode kelas, dan kursus, serta perjalanan pengajuan Anda sampai terbit.',
    flow: [['Subcon', 'Pilih tahun dan rentang bulan'], ['Subcon', 'Baca ringkasan dan grafik'], ['Subcon', 'Cek pengajuan dan rincian kelas'], ['Subcon', 'Unduh data']],
    shots: [
      { title: 'Ringkasan dan grafik', path: '/subcon/dashboard', marks: [
        ['Tahun', 'Periode', 'Pilih tahun, lalu Dari bulan dan Sampai bulan. Kelas dihitung menurut bulan mulainya.'],
        ['Pemasukan', 'Ringkasan', 'Pemasukan, pemasukan menunggu, pemasukan batal, jumlah kelas, dan jumlah peserta.'],
        ['Unduh data', 'Unduh data', 'Simpan angka dashboard sebagai berkas.'],
      ] },
      { title: 'Pengajuan dan rincian kelas', path: '/subcon/dashboard', scroll: 'Lihat semua di Portofolio', marks: [
        ['Lihat semua di Portofolio', 'Kursus diajukan', 'Pengajuan Anda, statusnya, dan siapa yang sedang ditunggu.'],
        ['Kolom', 'Rincian kelas', 'Pilih kolom yang tampil, lalu Unduh.'],
      ] },
    ],
    table: ['Arti angka pemasukan', [['Pemasukan', 'Harga Subcon × peserta kelas yang berjalan atau selesai.'], ['Pemasukan menunggu', 'Kelas yang belum berjalan.'], ['Pemasukan batal', 'Kelas yang dibatalkan.'], ['Corporate Wallet', 'Harga Subcon Rp 0 menurut aturan kelas saat ini, jadi tidak menambah pemasukan.'], ['Pengadaan', 'Pengajuan yang Anda buat: diajukan ke Vendor, diterima Vendor, direview Admin Corpu, disetujui dan terbit.']]],
    tips: ['Prototype: baris bertanda "contoh" adalah riwayat kelas contoh, dan Harga Subcon bertanda "perkiraan" dihitung 70% dari harga katalog karena belum diisi.', 'Definisi pemasukan Subcon masih menunggu keputusan; angka di prototype memakai aturan di tabel atas.'],
  },
  {
    id: 's-profil', title: 'Profil Subcon', path: '/subcon/profil',
    intro: 'Profil Subcon dilihat Vendor induk dan Admin Corpu: tentang Anda, bidang, kontak, galeri, dan dokumen. Di sini juga tampil penilaian peserta dan evaluasi bulanan dari Vendor induk atau Admin Corpu. Tab Akun berisi orang-orang yang menjalankan Subcon ini; Subcon Internal boleh punya beberapa akun, Subcon Eksternal hanya satu.',
    flow: [['Subcon', 'Ubah profil, kontak, galeri, dan dokumen'], ['Subcon', 'PIC utama mengundang rekan atau penggantinya lewat tab Akun'], ['Vendor / Admin Corpu', 'Memberi evaluasi bulanan'], ['Subcon', 'Melihat hasil di tab Evaluasi']],
    shots: [{ title: 'Profil Subcon', path: '/subcon/profil', marks: [
      ['Ubah profil', 'Ubah profil', 'Logo, gambar sampul, tentang, alamat, situs web, rumpun jabatan, dan bidang.'],
      ['Tambah kontak', 'Tambah kontak', 'Paling banyak 10 kontak.'],
      ['Galeri', 'Tab', 'Profil, Galeri, Dokumen, Portofolio, Akun, dan Evaluasi.'],
    ] },
    { title: 'Akun Subcon', path: '/subcon/profil?tab=akun', scroll: 'Akun yang menjalankan', marks: [['Undang akun', 'Undang akun', 'Kirim undangan ke email rekan Anda. Hanya PIC utama yang melihat tombol ini.'], ['PIC utama', 'Peran', 'PIC utama mengerjakan semuanya dan mengelola akun. Anggota mengerjakan semuanya kecuali mengelola akun.'], ['Jadikan ', 'Ubah peran', 'Jadikan PIC utama atau Anggota.'], ['Nonaktifkan ', 'Nonaktifkan', 'Untuk orang yang sudah tidak bekerja di sana. Riwayat pekerjaannya tetap tersimpan.'], ['Riwayat akun', 'Riwayat akun', 'Siapa mengundang, mengubah peran, atau menonaktifkan, dan kapan.']] },
    ],
    tips: ['Nama, PIC, kontak utama, dan masa berlaku Subcon diatur Vendor induk atau Admin Corpu.', 'Subcon Internal: beri setiap orang akun sendiri. Riwayat materi dan pengajuan mencatat nama orang yang mengerjakannya.', 'Subcon Eksternal: hanya satu akun. Bila orangnya berganti, klik Ganti pemegang akun; akun lama nonaktif otomatis setelah penggantinya mendaftar.', 'PIC utama Vendor induk dan Admin Corpu juga bisa mengelola akun Subcon Anda.', 'Tab Portofolio menampilkan kursus yang materinya Anda susun. Klik Kelola portofolio dan pengajuan untuk mengajukan kursus atau kelas baru.', 'Anda diingatkan lewat lonceng sebelum masa berlaku Subcon habis. Setelah lewat, akun otomatis Nonaktif sampai diperpanjang.'],
  },
  {
    id: 's-trainer', title: 'Menambah trainer', path: '/subcon/trainer',
    intro: 'Trainer yang Anda tambahkan langsung bisa dipilih di kelas. Dari profil trainer, buka detail kelas yang pernah diajarnya. Trainer eksternal bisa Anda undang supaya melihat jadwal dan ulasannya sendiri.',
    flow: [['Subcon', 'Tambah trainer'], ['Subcon', 'Undang trainer eksternal ke LMS'], ['Subcon', 'Pilih di kelas'], ['Subcon', 'Pantau peserta dan ulasan']],
    shots: [{ title: 'Trainer', path: '/subcon/trainer', marks: [['Tambah Trainer', 'Tambah Trainer', 'Internal dari data pegawai atau eksternal; isi minimal tiga keahlian.'], ['Cari nama, NIPP', 'Cari', 'Cari nama atau keahlian.'], ['Kompetensi: Semua', 'Kompetensi', 'Saring menurut keahlian.']] },
      { title: 'Akses LMS trainer', path: '/subcon/trainer/t5', marks: [['Undang ke LMS', 'Undang ke LMS', 'Untuk trainer eksternal: undangan dikirim ke email di profilnya. Setelah mendaftar, ia melihat jadwal, ulasan, dan profilnya sendiri.'], ['Belum punya akun', 'Status akun', 'Belum punya akun, Undangan terkirim, kedaluwarsa, atau Aktif. Trainer internal otomatis memakai akun pegawainya.'], ['Edit Profile', 'Edit Profile', 'Perbaiki email di sini sebelum mengundang.']] },
    ],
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
    intro: 'Kursus yang dibuat Corpu langsung terbit tanpa review. Ada empat langkah. Klik Simpan draft di sebelah Lanjut bila belum selesai.',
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
    tips: ['Kelas terbit masih bisa diubah Admin lewat tombol Ubah di tab Kelas pada detail kursus. Lihat artikel Mengelola kursus dan kelas.', 'Pada CW/GW, peserta wajib terdaftar otomatis dan tidak membayar.', 'Di langkah Materi, chapter dan soal bisa diimpor dari berkas CSV, diduplikat, atau disalin ke kelas lain.'],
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
    intro: 'Ringkasan dan daftar semua kursus beserta kelasnya, dari yang masih pengajuan sampai yang terbit atau diarsipkan, lengkap dengan status, periode, jam belajar, dan siapa yang membuatnya. Dari sini kursus atau kelas bisa di-freeze (ditutup sementara) atau diarsipkan.',
    flow: [['Admin', 'Lihat ringkasan'], ['Admin', 'Pilih kursus'], ['Admin', 'Lihat kelas dan peserta'], ['Admin', 'Tambah kelas, Freeze, atau Arsipkan']],
    shots: [
      { title: 'Ringkasan Semua Kursus', path: '/crpu/kursus', marks: [['Total kursus', 'Ringkasan', 'Jumlah kursus, kelas, dan peserta. Klik kartu Pengajuan, Terbit, Materi belum siap, Freeze, atau Diarsipkan untuk menyaring tabel; klik lagi untuk melepasnya.'], ['Sembunyikan grafik', 'Grafik', 'Sebaran kursus per status, rumpun jabatan, dan penyelenggara. Bisa disembunyikan.']] },
      { title: 'Daftar kursus', path: '/crpu/kursus', prep: ['Sembunyikan grafik'], scroll: 'Cari kursus atau penyelenggara', marks: [['Status kursus', 'Status kursus', 'Pengajuan kursus (Draft sampai Dibatalkan) atau kursus disetujui (Terbit, Materi belum siap, Freeze, Diarsipkan).'], ['Kelas', 'Kelas', 'Pengajuan kelas baru menurut statusnya, atau kelas menurut status materinya.'], ['Level evaluasi', 'Level evaluasi', 'Tampilkan kursus yang punya kelas dengan level itu.'], ['Cari kursus atau penyelenggara', 'Cari', 'Cari kursus atau penyelenggara.'], ['Tampilkan kelas', 'Tampilkan kelas', 'Kelas tertutup sampai dibuka: nyalakan untuk semua kursus, atau klik panah di satu kursus. Klik baris kursus atau kelas untuk membukanya; geser tabel ke samping untuk kolom lain.'], ['Aksi status Komunikasi Radio', 'Aksi', 'Titik tiga di tiap baris: Freeze, Arsipkan, Aktifkan kembali, atau Pulihkan.']] },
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
    tips: ['Perlu mengubah jadwal, trainer, atau harga kelas yang sudah terbit? Klik Ubah di tab Kelas. Pakai Freeze bila kelas perlu ditutup dulu dari pendaftaran selama diubah.', 'Angka ringkasan dan grafik mengikuti filter entitas.', 'Tab Peserta, Forum, dan Riwayat di detail kursus dijelaskan di artikel Peserta dan absensi kelas serta Forum: menjawab dan memoderasi.'],
  },
  {
    id: 'a-peserta', title: 'Peserta dan absensi kelas', path: '/crpu/kursus/c43?tab=peserta',
    intro: 'Di tab Peserta pada detail kursus, pilih kelas lalu kelola pesertanya: tambah peserta kelas Corporate, Group, atau Entitas Wallet, keluarkan, atau pindahkan ke kelas lain di kursus yang sama. Absensi per chapter diisi di tampilan Absensi.',
    flow: [['Admin', 'Detail kursus, tab Peserta'], ['Admin', 'Pilih kelas'], ['Admin', 'Tambah, keluarkan, atau pindahkan'], ['Admin', 'Isi absensi per chapter'], ['Sistem', 'Peserta diberi tahu, tercatat di Riwayat']],
    shots: [
      { title: 'Langkah 1: Daftar peserta', path: '/crpu/kursus/c43?tab=peserta', marks: [
        ['Kelas', 'Pilih kelas', 'Daftar dan absensi mengikuti kelas yang dipilih.'],
        ['Daftar peserta', 'Tampilan', 'Pindah antara Daftar peserta dan Absensi.'],
        ['Tambah peserta', 'Tambah peserta', 'Hanya untuk kelas Corporate, Group, atau Entitas Wallet yang belum selesai, tidak Freeze, dan tidak dibatalkan. Kelas Entitas Wallet hanya untuk pegawai entitas pemilik wallet.'],
        ['Pilih Dewi', 'Centang', 'Centang beberapa peserta, lalu klik Pindahkan di atas tabel untuk memindahkan sekaligus.'],
        ['Keluarkan', 'Keluarkan', 'Mengeluarkan satu peserta. Alasan wajib diisi.'],
      ] },
      { title: 'Langkah 2: Absensi', path: '/crpu/kursus/c43?tab=peserta', prep: ['Absensi'], marks: [
        ['Peserta (', 'Peserta atau trainer', 'Absensi peserta dan absensi trainer diisi terpisah.'],
        ['Chapter', 'Semua chapter', 'Awalnya semua chapter tampil. Pilih satu chapter bila hanya ingin melihat chapter itu.'],
        ['Unduh absensi', 'Unduh absensi', 'Rekap absensi kelas sebagai berkas.'],
        ['Tandai semua yang belum diisi', 'Tandai semua', 'Mengisi Hadir untuk semua yang belum diisi di chapter yang tampil.'],
        ['Hadir', 'Kehadiran per chapter', 'Satu baris per orang, satu kolom per chapter. Klik Hadir atau Tidak hadir; klik lagi untuk menghapus pilihan, lalu Simpan absensi.'],
        ['Chapter 1', 'Judul chapter', 'Klik untuk membuka chapter itu dan menulis keterangan.'],
      ] },
    ],
    table: ['Kapan tombol tidak bisa dipakai', [
      ['Tambah peserta, kelas Individual Wallet', 'Peserta mendaftar dan membayar sendiri dari katalog.'],
      ['Tambah peserta, kelas selesai, Freeze, atau dibatalkan', 'Alasannya tampil di dekat tombol.'],
      ['Keluarkan atau Pindahkan', 'Tidak ada untuk peserta yang Sudah menyelesaikan kelas.'],
      ['Kelas tujuan pindah', 'Tidak bisa dipilih bila: kelas asal, diarsipkan, Freeze, sudah selesai, dibatalkan, metode pembayarannya berbeda, atau kuota penuh. Alasannya tampil di samping nama kelas.'],
    ]],
    tips: ['Absensi tidak memengaruhi kelulusan atau sertifikat. Chapter yang sudah diselesaikan peserta otomatis dihitung Hadir.', 'Mengeluarkan peserta kelas Individual Wallet: pembayarannya dikembalikan penuh, juga bila kelas sudah berjalan atau selesai. Kelas Corporate, Group, dan Entitas Wallet: tidak ada pengembalian saldo.', 'Peserta kelas Individual Wallet bisa membatalkan sendiri sebelum kelas mulai. Setelah kelas mulai, hanya Anda atau Vendor yang bisa mengeluarkannya.', 'Setiap tambah, keluarkan, dan pindah tercatat di tab Riwayat kursus.'],
  },
  {
    id: 'a-penilaian', title: 'Menilai jawaban essay dan unggah file', path: '/crpu/penilaian',
    intro: 'Soal pilihan dinilai otomatis. Soal essay dan unggah file dinilai Admin Corpu atau Vendor penyelenggara di menu Penilaian Tes. Nilai akhir dan kelulusan peserta keluar setelah semua jawabannya dinilai.',
    flow: [['Peserta', 'Kirim tes berisi essay atau unggah file'], ['Sistem', 'Masuk ke Perlu dinilai'], ['Admin', 'Isi poin tiap jawaban'], ['Admin', 'Pilih trainer penilai, Simpan nilai'], ['Sistem', 'Nilai keluar, peserta diberi tahu']],
    shots: [
      { title: 'Langkah 1: Pilih jawaban', path: '/crpu/penilaian', marks: [
        ['Perlu dinilai (', 'Tab', 'Jawaban yang belum dinilai. Tab Sudah dinilai berisi nilai yang sudah disimpan dan masih bisa diubah.'],
        ['Paling lama menunggu', 'Paling lama menunggu', 'Dahulukan jawaban yang sudah lama menunggu.'],
        ['Cari peserta', 'Saringan', 'Cari nama peserta, atau saring menurut kursus, kelas, dan jenis tes.'],
        ['Nilai', 'Nilai', 'Membuka jawaban peserta.'],
      ] },
      { title: 'Langkah 2: Isi poin dan simpan', path: '/crpu/penilaian?buka=ts-sample-2', scroll: 'Simpan nilai', marks: [
        ['Poin untuk jawaban ini', 'Poin', 'Isi 0 sampai poin maksimal soal. Soal pilihan sudah dinilai otomatis.'],
        ['Buka berkas', 'Buka berkas', 'Jawaban unggah file.'],
        ['Trainer penilai', 'Trainer penilai', 'Pilih trainer kelas yang menilai, atau Dinilai langsung oleh saya.'],
        ['Catatan untuk peserta', 'Catatan', 'Opsional. Dibaca peserta bersama nilainya.'],
        ['Simpan nilai', 'Simpan nilai', 'Nilai langsung keluar dan peserta diberi tahu.'],
      ] },
    ],
    tips: ['Nilai yang sudah disimpan masih bisa diubah dari tab Sudah dinilai. Peserta diberi tahu bahwa nilainya diperbarui, dan setiap perubahan tercatat.', 'Admin Corpu Entitas hanya melihat jawaban dari kursus entitasnya dan entitas di bawahnya.'],
  },
  {
    id: 'a-kalender', title: 'Kalender Pembelajaran dan pengingat', path: '/crpu/kalender',
    intro: 'Satu kalender bulanan berisi jadwal kelas, tutup pendaftaran, tenggat Evaluasi Level 3, serta kontrak Vendor dan Subcon yang berakhir dalam cakupan Anda. Admin Corpu Pusat dan Superadmin juga mengatur kapan pengingat otomatis dikirim.',
    flow: [['Admin', 'Buka Kalender Pembelajaran'], ['Admin', 'Saring dan pilih jenis agenda'], ['Admin', 'Klik tanggal untuk rincian'], ['Admin Pusat', 'Atur pengingat (bila perlu)'], ['Sistem', 'Mengirim pengingat sesuai jadwal baru']],
    shots: [
      { title: 'Kalender', path: '/crpu/kalender', marks: [
        ['Nama kursus, kelas, atau lokasi', 'Cari', 'Cari kursus, kelas, atau lokasi.'],
        ['Semua Vendor', 'Saringan', 'Saring menurut Vendor, entitas, dan metode kelas. Hapus filter muncul bila ada saringan terpasang.'],
        ['Hari ini', 'Hari ini', 'Kembali ke bulan ini. Panah di sebelahnya untuk bulan sebelum dan sesudahnya.'],
        ['Kelas mulai', 'Jenis agenda', 'Klik untuk menyembunyikan atau menampilkan jenis agenda itu.'],
        ['Atur pengingat', 'Atur pengingat', 'Hanya Admin Corpu Pusat dan Superadmin.'],
      ] },
    ],
    table: ['Jenis agenda', [['Kelas mulai / Kelas selesai', 'Tanggal mulai dan selesai kelas.'], ['Tutup pendaftaran', 'Hari terakhir pegawai bisa mendaftar.'], ['Tenggat Evaluasi Level 3', 'Batas atasan menilai bawahan.'], ['Kontrak Vendor berakhir', 'Akhir masa berlaku Vendor. Setelah lewat, Vendor otomatis Freeze.'], ['Kontrak Subcon berakhir', 'Akhir masa berlaku Subcon. Setelah lewat, Subcon otomatis Nonaktif. Subcon yang berlaku selamanya tidak tampil.']]],
    tips: ['Kelas yang diarsipkan tidak tampil. Kelas yang sedang Freeze bertanda Freeze.', 'Klik rincian agenda untuk langsung membuka kursus, evaluasi, atau data Vendor dan Subcon.', 'Atur pengingat, grup Mitra, juga memuat Masa berlaku Subcon berakhir (bawaan 30 dan 7 hari sebelumnya) serta Vendor dan Subcon masih Freeze (setiap Senin dan Rabu).'],
  },
  {
    id: 'a-setuju', title: 'Persetujuan', path: '/crpu/persetujuan',
    intro: 'Satu halaman untuk semua hal yang perlu Anda setujui: Klaim Learning Hour dan sertifikat pegawai, pembayaran kelas dari wallet, pendaftaran, penolakan kursus wajib, perubahan keahlian trainer (Admin Corpu Pusat), dan top up.',
    flow: [['Peserta / Vendor / Trainer', 'Mengajukan'], ['Admin', 'Periksa'], ['Admin', 'Setujui atau Tolak'], ['Sistem', 'Pengaju diberi tahu']],
    shots: [
      { title: 'Halaman Persetujuan', path: '/crpu/persetujuan', marks: [['Klaim Learning Hour dan sertifikat', 'Klaim Learning Hour', 'Kursus di luar Portaverse dan sertifikat unggahan pegawai. Klik Periksa untuk meninjau.'], ['Periksa', 'Periksa', 'Membuka rincian klaim, berkas, dan isian keputusan.'], ['Pembayaran kelas dari wallet', 'Pembayaran kelas', 'Harga kelas CW/GW.']] },
      { title: 'Meninjau Klaim Learning Hour', path: '/crpu/persetujuan', prep: ['Periksa'], scroll: 'Setujui dan tambahkan LH', marks: [['Learning Hour disetujui', 'LH disetujui', 'Terisi dari klaim pegawai; boleh dikoreksi.'], ['Kompetensi terkait', 'Kompetensi terkait', 'Pilih minimal satu.'], ['Tipe pelatihan', 'Tipe pelatihan', 'Pelatihan, Seminar, Workshop, Sertifikasi, atau Penjenjangan.'], ['Sumber pelatihan', 'Sumber pelatihan', 'Pelindo atau Non-Pelindo. Workshop selalu Non-Pelindo.'], ['Setujui dan tambahkan LH', 'Setujui', 'LH pegawai langsung bertambah. Tolak mewajibkan catatan.']] },
      { title: 'Pendaftaran dan top up', path: '/crpu/persetujuan', scroll: 'Pendaftaran menunggu', marks: [['Pendaftaran menunggu', 'Pendaftaran', 'Pengajuan lama peserta di luar wajib kelas (CW/GW). Pengajuan baru tidak ada lagi.'], ['Setujui', 'Setujui', 'Peserta langsung bisa belajar.']] },
      { title: 'Penolakan kursus wajib', path: '/crpu/persetujuan', setup: IW_DECLINE, scroll: 'Penolakan kursus wajib', marks: [['Penolakan kursus wajib', 'Penolakan kursus wajib', 'Peserta menolak kelas Individual Wallet yang wajib untuknya, sebelum kelas mulai. Kolom Saldo dikembalikan menunjukkan uang yang kembali bila Anda setujui.'], ['Materi ini sudah', 'Alasan peserta', 'Baca alasannya. Setujui: pendaftaran batal dan saldo kembali penuh. Tolak: tulis alasan minimal 10 huruf; peserta tetap terdaftar.']] },
      { title: 'Perubahan keahlian trainer', path: '/crpu/persetujuan', scroll: 'Perubahan keahlian trainer', marks: [['Perubahan keahlian trainer', 'Perubahan keahlian', 'Hanya tampil untuk Admin Corpu Pusat dan Superadmin.'], ['Diajukan trainer dari Profil Saya', 'Yang dibandingkan', 'Keahlian sekarang dan yang diajukan, beserta jam mengajarnya di LMS.'], ['Kepemimpinan', 'Keahlian baru', 'Yang ditambah bertanda Baru, yang hilang bertanda Dihapus. Setujui: langsung tampil di profil. Tolak: tulis alasan minimal 10 huruf.']] },
    ],
    table: ['Yang tidak perlu persetujuan', [['Keahlian trainer yang diubah Vendor atau Subcon', 'Langsung berlaku. Yang perlu disetujui hanya perubahan dari trainer sendiri.'], ['Peserta wajib kelas', 'Terdaftar otomatis saat kelas terbit.'], ['Individual Wallet', 'Langsung terdaftar selama saldo cukup.'], ['Batalkan pendaftaran Individual Wallet', 'Peserta yang mendaftar sendiri membatalkan langsung sebelum kelas mulai; saldo kembali penuh, Anda dan Vendor diberi tahu.']]],
    tips: ['Penolakan kursus wajib hanya ada untuk kelas Individual Wallet. Peserta kelas Corporate, Group, atau Entitas Wallet dikeluarkan lewat tab Peserta di detail kursus, tanpa pengembalian saldo.', 'Selama penolakan belum diputuskan, peserta tetap terdaftar dan boleh belajar.'],
  },
  {
    id: 'a-rekomendasi', title: 'Mengatur rekomendasi beranda', path: '/crpu/rekomendasi',
    intro: 'Tentukan kursus yang tampil di beranda peserta.',
    flow: [['Admin', 'Pilih daftar'], ['Admin', 'Tambah kursus dan sasaran'], ['Admin', 'Pratinjau'], ['Peserta', 'Melihat di beranda']],
    shots: [{ title: 'Atur Rekomendasi', path: '/crpu/rekomendasi', marks: [['Pilihan Pelindo', 'Daftar', 'Pilih daftar yang diatur.'], ['Tambah kursus', 'Tambah kursus', 'Pilih kursus, alasan, dan sasaran.'], ['Pratinjau', 'Pratinjau', 'Lihat hasilnya sebagai peserta.'], ['Riwayat', 'Riwayat', 'Siapa mengubah apa.']] }],
  },
  {
    id: 'a-mitra', title: 'Vendor, Subcon, dan trainer', path: '/crpu/vendor', match: '/crpu/subcon',
    intro: 'Atur mitra beserta masa berlaku dan statusnya. Vendor dan Subcon sama-sama punya masa berlaku, boleh tanpa tanggal berakhir (Berlaku selamanya). Vendor yang masa berlakunya habis otomatis Freeze; Subcon otomatis Nonaktif. Vendor dan Subcon juga bisa Anda ubah sendiri menjadi Freeze atau Nonaktif dengan alasan; mitranya dan Admin Corpu Pusat langsung diberi tahu. Klik nama Vendor atau Subcon untuk membuka profilnya: tentang, kontak, galeri, dokumen, portofolio (Subcon), akun, penilaian peserta, dan evaluasi bulanan dari Admin Corpu.',
    flow: [['Admin', 'Tambah Vendor dan masa berlakunya'], ['Admin', 'Undang PIC utama Vendor di tab Akun'], ['Vendor', 'Vendor Internal: PIC utama mengundang rekannya'], ['Vendor / Admin', 'Tambah Subcon dan masa berlakunya'], ['Sistem', 'Mengingatkan sebelum habis'], ['Sistem', 'Masa berlaku habis: Vendor Freeze, Subcon Nonaktif'], ['Sistem', 'Memberi tahu mitra dan Admin Pusat; yang Freeze diingatkan tiap Senin dan Rabu'], ['Admin', 'Ubah status: perpanjang dan aktifkan'], ['Admin', 'Beri evaluasi bulanan di profil']],
    shots: [
      { title: 'Vendor', path: '/crpu/vendor', marks: [['Tambah Vendor', 'Tambah Vendor', 'Isi tipe dan masa berlaku. Centang Berlaku selamanya bila kontraknya tanpa tanggal berakhir.'], ['Akan habis', 'Akan habis', 'Masa berlaku kurang dari 30 hari.'], ['Freeze', 'Status', 'Klik kartu untuk menyaring.'], ['Semua periode', 'Filter periode', 'Tampilkan mitra yang masa berlakunya mencakup periode yang dipilih. Kartu status ikut menyesuaikan.'], ['Detail ', 'Aksi', 'Tiga ikon di tiap baris: Detail, Ubah data, dan Ubah status. Kolom ini tetap terlihat saat tabel digulir ke samping.']] },
      { title: 'Subcon', path: '/crpu/subcon', marks: [['Tambah Subcon', 'Tambah Subcon', 'Isi Vendor induk, nama, tipe, kontak, dan masa berlaku.'], ['Freeze', 'Status', 'Klik kartu untuk menyaring menurut status.'], ['Semua periode', 'Filter periode', 'Saring menurut masa berlaku Subcon.'], ['Detail ', 'Aksi', 'Detail, Ubah data, dan Ubah status Subcon (Aktif, Freeze, atau Nonaktif).']] },
      { title: 'Profil Vendor', path: '/crpu/vendor/v1', marks: [['Beri evaluasi', 'Beri evaluasi', 'Evaluasi bulanan: 11 pertanyaan dalam 4 bagian.'], ['Penilaian peserta', 'Ringkasan', 'Penilaian peserta, evaluasi Admin Corpu (rata-rata 12 bulan), kursus terbit, kelas, dan peserta.'], ['Evaluasi', 'Tab Evaluasi', 'Rata-rata per bagian dan riwayat evaluasi.']] },
      { title: 'Trainer', path: '/crpu/trainer', marks: [['Tambah Trainer', 'Tambah Trainer', 'Corpu Pusat menambah trainer untuk Subcon mana pun. Corpu Entitas hanya melihat.'], ['Kategori: Semua', 'Saring', 'Saring menurut kategori keahlian. Saringan di sebelahnya untuk kompetensi dan Subcon.']] },
      { title: 'Akun Vendor', path: '/crpu/vendor/v1?tab=akun', scroll: 'Akun yang menjalankan', marks: [['Undang akun', 'Undang akun', 'Kirim undangan ke email orang yang akan memakai akun. Akun pertama harus PIC utama.'], ['PIC utama', 'Peran', 'PIC utama mengerjakan semuanya dan mengelola akun. Anggota mengerjakan semuanya kecuali mengelola akun.'], ['Jadikan ', 'Ubah peran', 'Jadikan PIC utama atau Anggota.'], ['Nonaktifkan ', 'Nonaktifkan', 'Untuk orang yang sudah tidak bekerja di sana. Riwayat pekerjaannya tetap tersimpan.'], ['Riwayat akun', 'Riwayat akun', 'Siapa mengundang, mengubah peran, atau menonaktifkan, dan kapan.']] },
      { title: 'Akun Vendor Eksternal', path: '/crpu/vendor/v2?tab=akun', scroll: 'Akun yang menjalankan', marks: [['Ganti pemegang akun', 'Ganti pemegang akun', 'Undang penggantinya. Akun lama tetap aktif sampai penggantinya mendaftar, lalu otomatis nonaktif.'], ['Eksternal', 'Tipe', 'Vendor Eksternal hanya boleh punya satu akun.'], ['Riwayat akun', 'Riwayat akun', 'Mencatat siapa menggantikan siapa.']] },
      { title: 'Akses LMS trainer', path: '/crpu/trainer/t5', marks: [['Undang ke LMS', 'Undang ke LMS', 'Untuk trainer eksternal: undangan dikirim ke email di profilnya. Setelah mendaftar, ia melihat jadwal, ulasan, dan profilnya sendiri.'], ['Belum punya akun', 'Status akun', 'Belum punya akun, Undangan terkirim, kedaluwarsa, atau Aktif. Trainer internal otomatis memakai akun pegawainya.'], ['Edit Profile', 'Edit Profile', 'Perbaiki email di sini sebelum mengundang.']] },
    ],
    table: ['Arti tipe, status, dan masa berlaku', [['Internal', 'Perusahaan di grup Pelindo, misalnya PMLI. Boleh punya beberapa akun.'], ['Eksternal', 'Perusahaan di luar grup Pelindo, misalnya Qubisa dan Ruang Guru. Hanya satu akun.'], ['Aktif', 'Bisa bekerja seperti biasa.'], ['Freeze (Vendor)', 'Bisa masuk, tetapi tidak bisa menerima pekerjaan baru. Otomatis saat masa berlaku Vendor habis.'], ['Freeze (Subcon)', 'Bisa masuk dan menyelesaikan tugas yang ada, tetapi tidak bisa dipilih untuk kelas baru atau membuat pengajuan.'], ['Nonaktif (Vendor)', 'Vendor dan Subcon di bawahnya tidak bisa masuk.'], ['Nonaktif (Subcon)', 'Tidak dipakai lagi: tidak bisa dipilih atau membuat pengajuan; tugas yang sudah ada tetap berjalan. Otomatis saat masa berlaku Subcon habis.'], ['Selamanya', 'Masa berlaku tanpa tanggal berakhir: tidak pernah Freeze atau Nonaktif otomatis.'], ['Mengaktifkan kembali', 'Klik Ubah status. Bila masa berlaku sudah habis, isi tanggal berakhir yang baru di dialog itu; masa berlaku diperpanjang dan status langsung Aktif.']]],
    tips: ['Vendor atau Subcon baru belum bisa masuk sampai akun pertamanya diundang. Buka profilnya, tab Akun, lalu Undang akun; akun langsung aktif setelah penerima mendaftar, tanpa persetujuan Superadmin.', 'Internal: bila PIC utama satu-satunya keluar, tunjuk atau undang PIC utama baru dulu, baru nonaktifkan yang lama. Eksternal: klik Ganti pemegang akun; akun lama nonaktif otomatis setelah penggantinya mendaftar.', 'Mengubah tipe dari Internal ke Eksternal hanya bisa bila akun dan undangannya tinggal satu.', 'Setiap Senin dan Rabu, Admin Corpu Pusat dan Entitas menerima daftar Vendor dan Subcon yang masih Freeze. Klik notifikasinya untuk membuka daftar yang sudah tersaring. Yang dibekukan hari itu baru ikut di pengingat berikutnya.', 'Pengingat masa berlaku Subcon dikirim ke Subcon, Vendor induk, dan Admin Corpu entitasnya (bawaan 30 dan 7 hari sebelumnya). Jadwalnya diatur di Kalender Pembelajaran, Atur pengingat, grup Mitra.', 'Unduh data di daftar Vendor dan Subcon menghasilkan berkas Excel.', 'Satu evaluasi per mitra per bulan. Memilih bulan yang sudah dievaluasi berarti memperbarui evaluasi bulan itu.', 'Vendor juga memberi evaluasi untuk Subcon-nya sendiri.'],
  },
  {
    id: 'a-wallet', title: 'Mengelola wallet', path: '/crpu/wallet',
    intro: 'Anggaran pembelajaran disetel setahun sekali, lalu dibagi ke Individual, Corporate, dan Group Wallet. Group Wallet hanya untuk grup di PT Pelabuhan Indonesia; anak perusahaan memakai Entitas Wallet yang tidak dibatasi anggaran Pusat: Admin Corpu entitasnya menambah dan mengurangi saldo kapan saja di tahun berjalan (Admin Corpu Pusat juga bisa), dan saldo masuk serta keluarnya terangkum di tab Saldo Entitas Wallet.',
    flow: [['Admin Pusat', 'Setel anggaran tahunan'], ['Sistem', 'Membagi ke semua wallet'], ['Vendor / Admin', 'Pilih wallet di kelas'], ['Sistem', 'Saldo ditahan saat terbit'], ['Approver', 'Menyetujui'], ['Sistem', 'Saldo dipotong']],
    shots: [
      { title: 'Anggaran dan analitik', path: '/crpu/wallet', marks: [['Setel anggaran', 'Setel anggaran', 'Total anggaran setahun dan pembagiannya. Hanya Admin Pusat.'], ['Belum dibagi', 'Belum dibagi', 'Bagian anggaran yang masih bisa ditambahkan ke wallet.'], ['Analitik', 'Analitik', 'Pemakaian per bulan, jenis wallet, kategori kursus, entitas, dan group.'], ['Log audit', 'Log audit', 'Setiap pemakaian dan perubahan data wallet, lengkap dengan pelakunya.']] },
      { title: 'Wadah Wallet', path: '/crpu/wallet', prep: ['Wadah Wallet'], marks: [['Wadah Wallet', 'Jenis wallet', 'Corporate/Group atau Individual.'], ['Buat wallet', 'Buat wallet', 'Corporate hanya oleh Admin Pusat.'], ['Detail', 'Detail', 'Jatah (Entitas Wallet: total saldo masuk), saldo, riwayat, dan Ubah saldo.'], ['Unduh e-statement', 'E-statement', 'Unduh riwayat transaksi.']] },
    ],
    table: ['Siapa yang menanggung', [['Corporate Wallet', 'PT Pelabuhan Indonesia (Persero).'], ['Group Wallet', 'Group di Kantor Pusat PT Pelabuhan Indonesia pemilik wallet.'], ['Entitas Wallet', 'Anak perusahaan pemilik wallet, hanya untuk pegawainya.'], ['Individual Wallet', 'Pegawai sendiri.']]],
  },
  {
    id: 'a-tutupbuku', title: 'Jadwal Tutup Buku', path: '/crpu/tutup-buku',
    intro: 'Hari terakhir transaksi di setiap tahun anggaran untuk Individual, Corporate, Group, dan Entitas Wallet, serta pembelian kursus dan kelas. Satu jadwal berlaku untuk semua entitas. Diatur Admin Corpu Pusat dan Superadmin; Admin Corpu Entitas hanya melihat. Histori jadwal tiap tahun tersimpan di halaman yang sama.',
    flow: [['Admin Pusat', 'Atur tanggal tutup buku setahun'], ['Sistem', 'Mengabari Admin dan pegawai'], ['Sistem', 'Mengingatkan sebelum tanggalnya'], ['Sistem', 'Mengunci transaksi setelah tanggalnya'], ['Sistem', 'Menutup sisa saldo pada 1 Januari']],
    shots: [
      { title: 'Jadwal tahun berjalan', path: '/crpu/tutup-buku', marks: [['berjalan', 'Pilih tahun', 'Tahun berjalan atau tahun berikutnya. Tahun yang sudah lewat ada di histori.'], ['Ubah jadwal', 'Ubah jadwal', 'Hanya Admin Corpu Pusat dan Superadmin.'], ['Hari terakhir', 'Hari terakhir', 'Transaksi masih bisa dilakukan sampai tanggal ini. Terkunci mulai hari berikutnya.'], ['Status', 'Status', 'Terbuka, Segera tutup (30 hari terakhir), atau Sudah tutup.']] },
      { title: 'Histori per tahun', path: '/crpu/tutup-buku', prep: ['Buka rincian 2026'], scroll: 'Histori per tahun', marks: [['Unduh histori', 'Unduh histori', 'Berkas Excel berisi jadwal tiap tahun dan riwayat perubahannya.'], ['Jadwal diubah', 'Riwayat', 'Klik tahun untuk melihat siapa yang mengubah, kapan, tanggal lama dan baru, serta alasannya.']] },
    ],
    table: ['Setelah tutup buku', [['Individual Wallet', 'Top up, perubahan saldo pegawai, dan pembelian kursus dari saldo itu terkunci.'], ['Corporate, Group, Entitas Wallet', 'Saldonya tidak bisa diubah, dan kelas yang dibayar darinya belum bisa diterbitkan.'], ['Pembelian kursus dan kelas', 'Pendaftaran ke kelas berbayar ditutup, dari wallet mana pun biayanya. Penambahan peserta oleh Admin dan Vendor juga ditutup.'], ['Tetap berjalan', 'Kursus gratis, kelas yang sudah diikuti, pengembalian saldo dari pembatalan, dan keputusan atas permintaan yang masuk sebelum tanggal tutup.']]],
    tips: ['Tahun yang belum diatur memakai 31 Desember untuk semua transaksi.', 'Butuh waktu tambahan? Mundurkan tanggalnya. Transaksi terbuka lagi begitu jadwal disimpan.', 'Pengingat dikirim 30, 7, dan 1 hari sebelumnya. Harinya diatur di Kalender Pembelajaran, Atur pengingat, grup Tutup buku.'],
  },
  {
    id: 'a-sertifikat', title: 'Sertifikat dan penandatangan', path: '/crpu/sertifikat', match: '/crpu/tanda-tangan',
    intro: 'Terbitkan sertifikat, atur template, dan kelola penandatangan.',
    flow: [['Admin', 'Daftarkan penandatangan'], ['Admin', 'Buat template dan pilih penandatangan'], ['Sistem', 'Terbit otomatis dengan tanda tangan QR Code'], ['Siapa pun', 'Pindai QR untuk mengecek keaslian']],
    shots: [
      { title: 'Ringkasan sertifikat', path: '/crpu/sertifikat', marks: [['4 menunggu persetujuan', 'Menunggu persetujuan', 'Unggahan pegawai yang belum diputuskan.'], ['Lihat rekap', 'Rekap', 'Sertifikat yang akan kadaluarsa.'], ['Total sertifikat', 'Total sertifikat', 'Klik untuk melihat rinciannya. Semua sertifikat dan Template dibuka dari bagian Buka di bawah halaman.'], ['Unduh data', 'Unduh data', 'Simpan data analitik sertifikat.']] },
      { title: 'Penandatangan', path: '/crpu/tanda-tangan', marks: [['Tambah penandatangan', 'Tambah', 'Pegawai terdaftar atau pejabat eksternal.'], ['Ubah', 'Ubah', 'Nama, NIPP, jabatan, dan instansi.'], ['Nonaktifkan', 'Nonaktifkan', 'Tidak bisa dipilih di template baru.']] },
      { title: 'Semua sertifikat', path: '/crpu/sertifikat?tab=semua', marks: [['Cari sertifikat', 'Cari', 'Nama sertifikat, nama pegawai, atau NIPP.'], ['Tambah sertifikat', 'Tambah sertifikat', 'Pilih Buat sertifikat atau Unggah sertifikat.'], ['Ringkasan sertifikat', 'Kembali', 'Kembali ke ringkasan.']] },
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
    intro: 'Atur siapa boleh memakai menu apa. Akun Vendor dan Subcon selalu terikat ke satu perusahaan; role-nya otomatis dan dikelola di profil Vendor atau Subcon, tab Akun.',
    flow: [['Pegawai', 'Minta role'], ['Atasan', 'Menyetujui'], ['Superadmin', 'Menyetujui'], ['Sistem', 'Role aktif']],
    shots: [{ title: 'User & Role Management', path: '/admin/user-role', marks: [['Role Management', 'Role', 'Daftar role dan permintaan role.'], ['User Management', 'User', 'Undang, arsipkan, dan pendaftaran user.'], ['Download Report', 'Unduh', 'Unduh laporan user.']] }],
    tips: ['User External wajib memilih Vendor atau Subcon saat diundang. Akunnya langsung aktif setelah mendaftar, tanpa Review Signup.', 'Akun eksternal lama yang belum terikat tidak bisa masuk. Di User List, buka Aksi, lalu hubungkan ke Vendor atau Subcon.'],
  },
  {
    id: 'x-sap', title: 'Sinkronisasi SAP', path: '/admin/sinkronisasi', role: 'superadmin',
    intro: 'Menarik sertifikat dari SAP ke Portaverse.',
    flow: [['Superadmin', 'Jalankan sinkronisasi'], ['Sistem', 'Sertifikat masuk'], ['Pegawai', 'Diberi tahu']],
    shots: [{ title: 'Sinkronisasi SAP', path: '/admin/sinkronisasi', marks: [['Jalankan sinkronisasi', 'Jalankan', 'Data yang sudah ada tidak digandakan.']] }],
    tips: ['Pengiriman sertifikat ke SAP masih menunggu integrasi.', 'Admin Corpu Pusat dan Entitas juga bisa menjalankannya dari Sertifikat, Semua sertifikat, tombol Sinkronisasi. Admin Entitas hanya menarik data entitasnya.'],
  },
  X_QUBISA,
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

// Forum dari sisi penyelenggara (Admin Corpu, Vendor, Subcon): menjawab dan memoderasi.
const forumTopic = (id, path, prep, where) => ({
  id, title: 'Forum: menjawab dan memoderasi', path,
  intro: `Peserta bertanya di forum kursus, forum kelas, dan forum chapter. Trainer ikut berdiskusi di forum kelas dan chapter. Anda menjawab sebagai Penyelenggara dan bisa menyembunyikan tulisan yang tidak pantas. ${where}`,
  flow: [['Peserta', 'Menulis pertanyaan'], ['Penyelenggara', 'Membaca forum kursus atau kelas'], ['Penyelenggara', 'Membalas'], ['Sistem', 'Penulis diberi tahu'], ['Penyelenggara', 'Menyembunyikan tulisan bila perlu, dengan alasan']],
  shots: [{ title: 'Forum di kelas', path, prep, marks: [
    ['Balas', 'Balas', 'Menjawab satu tulisan. Balasan Anda bertanda Penyelenggara.'],
    ['Sembunyikan', 'Sembunyikan', 'Menyembunyikan tulisan dari peserta lain. Alasan wajib diisi, minimal 10 huruf.'],
    ['Kirim', 'Kirim', 'Mengirim tulisan baru, paling banyak 1.000 karakter.'],
  ] }],
  table: ['Tiga forum', [['Forum kursus', 'Dibaca peserta semua kelas (batch) kursus itu. Terbuka selama ada kelas yang berjalan.'], ['Forum kelas', 'Peserta dan trainer satu kelas. Terbuka selama kelas berjalan.'], ['Forum chapter', 'Peserta dan trainer, khusus satu chapter di satu kelas.']]],
  tips: ['Tulisan yang disembunyikan tetap terlihat oleh penulisnya dan penyelenggara, beserta alasannya. Klik Tampilkan lagi untuk membatalkan.', 'Setelah kelas selesai atau selama Freeze, forum hanya bisa dibaca.'],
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

const admin = [...ADMIN, A_QUBISA, {
  id: 'a-sppd', title: 'Perjalanan dinas dan surat (SPPD)', path: '/crpu/kursus/c88?tab=perjalanan', match: '/crpu/sppd', intro: 'Pantau izin atasan, betulkan kota kantor, dan terbitkan surat perjalanan dinas peserta kelas offline.',
  flow: [['Sistem', 'Meminta izin'], ['Atasan', 'Mengizinkan'], ['Admin', 'Terbitkan surat'], ['Peserta', 'Menerima surat']],
  shots: [{ title: 'Tab Perjalanan dinas', path: '/crpu/kursus/c88?tab=perjalanan', marks: [['Perjalanan dinas', 'Tab', 'Muncul pada kursus dengan kelas offline.'], ['Siap dibuat surat', 'Ringkasan', 'Sudah diizinkan atasan.'], ['Berita acara perjalanan', 'Berita acara', 'Satu per kelas.'], ['Terbitkan surat terpilih', 'Terbitkan banyak', 'Centang peserta lebih dulu.']] }, { title: 'Daftar peserta', path: '/crpu/kursus/c88?tab=perjalanan', scroll: 'Cari peserta', marks: [['Betulkan kota Rizky', 'Kota kantor', 'Betulkan bila data TMS salah.'], ['Terbitkan surat Rizky', 'Terbitkan', 'Untuk satu peserta.']] }],
}, {
    id: 'a-eval3', title: 'Hasil Evaluasi Level 3', path: '/crpu/kursus/c43?tab=evaluasi',
    intro: 'Pantau penilaian atasan dan dampak pelatihan per kelas.',
    flow: [['Sistem', 'Membuka tahap'], ['Atasan', 'Menilai bawahan'], ['Admin', 'Melihat hasil'], ['Admin', 'Mengunduh']],
    shots: [
      { title: 'Hasil per kelas', path: '/crpu/kursus/c43?tab=evaluasi', marks: [['Evaluasi Level 3', 'Tab', 'Muncul bila kursus punya kelas Level 3.'], ['Sudah dinilai', 'Ringkasan', 'Terisi, terlambat, dan rata-rata.'], ['Progres per tahap', 'Per tahap', 'Yang sudah dinilai di tiap tahap.'], ['Hasil per soal', 'Per soal', 'Perubahan antar tahap.']] },
      { title: 'Daftar peserta', path: '/crpu/kursus/c43?tab=evaluasi', scroll: 'Unduh Excel', marks: [['Semua status', 'Saring', 'Pilih status penilaian.'], ['Unduh Excel', 'Unduh', 'Data sesuai saringan.'], ['Lihat jawaban Rizky', 'Jawaban', 'Jawaban dan catatan atasan.']] },
      { title: 'Dampak di Dashboard', path: '/crpu', scroll: 'Penilaian terisi', marks: [['Penilaian terisi', 'Ringkasan', 'Semua kursus dalam cakupan dan periode.'], ['Pernyataan dengan nilai terendah', 'Terendah', 'Hal yang paling perlu didukung.'], ['Dampak per kursus', 'Per kursus', 'Klik untuk membuka hasilnya.']] },
    ],
  }, forumTopic('a-forum', '/crpu/kursus/c6?tab=forum', [], 'Buka detail kursus, tab Forum, lalu pilih Forum kursus atau forum salah satu kelas.'),
  ...formTopics('/crpu/buat', '/crpu/tugas'), notif('/crpu', 'crpu'), help('/crpu', 'crpu'), {
  id: 'a-tiket', title: 'Menjawab tiket', path: '/crpu/tanya-jawab?tab=tiket', match: '/crpu/dashboard-tiket',
  intro: 'Tangani pertanyaan, kendala, dan koreksi data. Admin Entitas menangani tiket entitasnya dan turunannya.',
  flow: [['Pegawai', 'Mengirim tiket'], ['Admin', 'Diproses'], ['Admin', 'Menjawab'], ['Admin', 'Selesai'], ['Pegawai', 'Verifikasi']],
  shots: [
    { title: 'Pertanyaan masuk', path: '/crpu/tanya-jawab?tab=tiket', marks: [['Backlog', 'Status', 'Jumlah tiket per status.'], ['Nomor, NIPP', 'Cari', 'Nomor, NIPP, nama, atau judul.'], ['Diproses', 'Tindakan', 'Ubah status tiket.'], ['Unduh Excel', 'Unduh', 'Sesuai saringan.']] },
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
}, {
  id: 'a-banner', title: 'Banner Beranda Portaverse', path: '/crpu/banner',
  intro: 'Pasang iklan event pembelajaran, lomba, job bidding, dan pengumuman untuk semua pegawai. Banner tampil bergantian di Beranda Portaverse, di bawah kartu modul. Hanya Superadmin dan Admin Corpu Pusat yang bisa mengelolanya.',
  flow: [['Admin Pusat', 'Klik Tambah banner'], ['Admin Pusat', 'Unggah gambar dan isi judul, penyelenggara, masa tayang'], ['Sistem', 'Tayang mulai tanggal Mulai tayang'], ['Admin Pusat', 'Atur urutan, ubah, atau nonaktifkan'], ['Sistem', 'Berhenti tayang setelah Berakhir tayang']],
  shots: [
    { title: 'Daftar banner', path: '/crpu/banner', marks: [
      ['Tambah banner', 'Tambah banner', 'Banner langsung tersimpan; tayang mengikuti tanggal mulainya.'],
      ['Tayang', 'Status', 'Tayang, Terjadwal, Berakhir, dan Nonaktif. Klik kartu untuk menyaring.'],
      ['Judul, penyelenggara, atau keterangan', 'Cari', 'Cari banner.'],
    ] },
    { title: 'Form banner', path: '/crpu/banner', prep: ['Tambah banner'], marks: [
      ['Judul', 'Judul', 'Maksimal 70 karakter.'],
      ['Penyelenggara', 'Penyelenggara', 'Unit pemasang banner, maksimal 60 karakter.'],
      ['Mulai tayang', 'Masa tayang', 'Mulai dan berakhir tayang wajib diisi.'],
    ] },
  ],
  table: ['Arti status banner', [['Tayang', 'Sedang tampil di Beranda Portaverse.'], ['Terjadwal', 'Tanggal Mulai tayang belum tiba.'], ['Berakhir', 'Tanggal Berakhir tayang sudah lewat.'], ['Nonaktif', 'Dihentikan admin dengan alasan. Bisa diaktifkan lagi.']]],
  tips: ['Gambar wajib: PNG atau JPG, maksimal 5 MB, minimal 1200 × 390 piksel. Gambar yang lebih lebar diperkecil otomatis menjadi lebar 1600 piksel. Ukuran dan pratinjau tampil setelah diunggah.', 'Paling banyak 8 banner tampil bergantian. Pakai tombol panah Majukan dan Mundurkan untuk mengatur urutan.', 'Menonaktifkan banner butuh alasan minimal 10 karakter; alasannya tercatat di tabel.', 'Admin Corpu Entitas hanya bisa melihat daftar banner.'],
}];
// Panel Trainer (catatan user 2026-12-22).
const TRAINER = [
  {
    id: 'r-mulai', title: 'Mengenal Panel Trainer', path: '/trainer',
    intro: 'Panel ini berisi semua yang berkaitan dengan Anda sebagai trainer: kelas yang diajar, ulasan peserta, dan profil. Trainer eksternal masuk memakai akun dari undangan; pegawai yang terdaftar sebagai trainer membukanya dari menu akun di portal peserta.',
    flow: [['Pengelola trainer', 'Mendaftarkan Anda sebagai trainer'], ['Anda', 'Eksternal: daftar lewat undangan email'], ['Pengelola trainer', 'Memilih Anda di kelas'], ['Sistem', 'Memberi tahu lewat lonceng'], ['Anda', 'Buka jadwal dan materinya']],
    shots: [{ title: 'Dashboard', path: '/trainer', marks: [
      ['Jam mengajar', 'Jam mengajar', 'Total durasi kelas yang sudah selesai Anda ajar.'],
      ['Kelas berjalan', 'Kelas berjalan', 'Klik untuk membuka Jadwal Mengajar.'],
      ['Rata-rata nilai', 'Rata-rata nilai', 'Nilai peserta khusus untuk trainer, skala 5.'],
    ] }, { title: 'Analitik mengajar', path: '/trainer', scroll: 'Analitik mengajar', marks: [
      ['Jam', 'Pilih data', 'Ganti grafik tahun dan bulan menjadi jam, jumlah kelas, atau jumlah peserta.'],
      ['Unduh data', 'Unduh data', 'Menyimpan angka grafik sebagai berkas Excel.'],
      ['Mengajar per tahun', 'Per tahun', 'Klik satu tahun untuk melihat rincian bulannya. Biru tua sudah selesai, biru muda berjalan atau terjadwal.'],
      ['Mengajar per bulan', 'Per bulan', 'Awalnya menampilkan tahun berjalan.'],
      ['Jam mengajar per keahlian', 'Per keahlian', 'Lima keahlian dengan jam terbanyak. Klik satu keahlian untuk melihat kelasnya.'],
      ['Status belajar peserta', 'Status peserta', 'Klik satu status untuk melihat siapa saja pesertanya dan di kelas mana.'],
    ] }, { title: 'Kelas per keahlian', path: '/trainer', prep: ['Lingkungan dan Limbah B3'], marks: [
      ['Waktu', 'Waktu', 'Tanggal kelas itu berlangsung.'],
      ['Lama mengajar', 'Lama mengajar', 'Jumlahnya sama dengan jam di grafik.'],
      ['Lihat detail', 'Lihat detail', 'Materi dan peserta kelas dari sebelum LMS ini. Kelas di LMS ini memakai tombol Buka kelas.'],
    ] }, { title: 'Peserta per status', path: '/trainer', prep: ['Lihat peserta'], marks: [
      ['Status', 'Status', 'Pilih satu status, atau Semua status. Angkanya jumlah peserta.'],
      ['Kelas', 'Kelas', 'Pilih satu kelas untuk melihat peserta kelas itu saja.'],
      ['Cari peserta', 'Cari', 'Ketik nama atau NIPP peserta.'],
      ['Buka kelas', 'Buka kelas', 'Membuka halaman kelas peserta itu.'],
    ] }, { title: 'Kelas dan ulasan terbaru', path: '/trainer', scroll: 'Ulasan terbaru', marks: [
      ['Kelas berjalan dan akan datang', 'Kelas terdekat', 'Klik kelas untuk melihat materi dan pesertanya.'],
      ['Ulasan terbaru', 'Ulasan terbaru', 'Komentar peserta tanpa nama.'],
    ] }],
    table: ['Siapa mengerjakan apa', [['Anda', 'Melihat kelas, materi, peserta, dan ulasan; berdiskusi di forum kelas dan chapter; mengubah foto, telepon, dan Tentang; mengajukan perubahan keahlian.'], ['Vendor dan Admin Corpu', 'Mengisi absensi, menilai tes, dan mengelola peserta.'], ['Pengelola trainer', 'Vendor, Subcon, atau Admin Corpu Pusat: mengubah nama, jabatan, dan email Anda.'], ['Admin Corpu Pusat', 'Menyetujui atau menolak perubahan keahlian yang Anda ajukan.']]],
    tips: ['Pegawai: klik foto Anda di kanan atas portal peserta, lalu Panel Trainer. Klik Portal Peserta di kiri bawah untuk kembali.'],
  },
  {
    id: 'r-kelas', title: 'Jadwal, materi, dan peserta kelas Anda', path: '/trainer/jadwal', match: '/trainer/kelas/',
    intro: 'Semua kelas yang memilih Anda sebagai trainer, dari yang sedang berjalan sampai yang sudah selesai. Buka satu kelas untuk membaca materi dan melihat progres pesertanya.',
    flow: [['Sistem', 'Memberi tahu Anda ditugaskan'], ['Anda', 'Buka Jadwal Mengajar'], ['Anda', 'Pilih kelas'], ['Anda', 'Baca materi per chapter'], ['Anda', 'Lihat peserta dan progresnya']],
    shots: [
      { title: 'Jadwal Mengajar', path: '/trainer/jadwal', marks: [
        ['Cari nama kursus', 'Cari', 'Ketik nama kursus atau nama kelas.'],
        ['Semua kategori', 'Kategori', 'Tampilkan kelas dari satu kategori kursus.'],
        ['Semua periode', 'Periode', 'Tampilkan kelas yang jadwalnya masuk dalam rentang tanggal pilihan Anda.'],
        ['Semua (', 'Status kelas', 'Berjalan, belajar mandiri, akan datang, selesai, atau dibatalkan. Angkanya mengikuti saringan lain.'],
        ['Selesai (', 'Kelas selesai', 'Riwayat kelas yang pernah Anda ajar.'],
        ['Lokasi', 'Urutkan', 'Klik judul kolom untuk mengurutkan. Klik lagi untuk membalik urutannya.'],
        ['Buka kelas', 'Buka kelas', 'Melihat materi, peserta, dan forumnya. Klik di mana saja pada baris juga bisa.'],
        ['Kalender', 'Kalender', 'Mengganti daftar menjadi kalender bulanan. Klik Daftar untuk kembali.'],
      ] },
      { title: 'Kalender mengajar', path: '/trainer/jadwal?tampilan=kalender', marks: [
        ['Bulan ini', 'Ganti bulan', 'Panah kiri dan kanan mengganti bulan. Bulan ini kembali ke bulan sekarang.'],
        ['Semua (', 'Saring', 'Pencarian, kategori, dan status juga berlaku di kalender.'],
        ['Sedang berjalan', 'Warna status', 'Warna kelas mengikuti statusnya.'],
        ['Inspeksi Keselamatan Kapal', 'Kelas', 'Bilahnya membentang dari tanggal mulai sampai selesai. Klik untuk membuka kelas.'],
      ] },
      { title: 'Materi kelas', path: '/trainer/kelas/k79', marks: [
        ['Chapter & Silabus', 'Materi', 'Klik satu chapter untuk membaca isinya.'],
        ['List Peserta', 'Peserta', 'Daftar peserta beserta progresnya.'],
        ['Evaluasi & Ulasan', 'Ulasan', 'Nilai dan komentar untuk kelas ini, tanpa nama.'],
        ['Forum', 'Forum', 'Berdiskusi dengan peserta kelas ini.'],
        ['Kembali ke Jadwal', 'Kembali', 'Kembali ke Jadwal Mengajar.'],
      ] },
      { title: 'Peserta kelas', path: '/trainer/kelas/k79', prep: ['List Peserta'], marks: [
        ['Semua entitas', 'Saring entitas', 'Tampilkan peserta dari satu entitas saja.'],
        ['Progress Belajar', 'Progres', 'Persentase chapter dan tes yang sudah selesai.'],
        ['Detail Peserta', 'Detail peserta', 'Progres per chapter, nilai tes, dan status sertifikatnya.'],
      ] },
    ],
    tips: ['Materi belum siap: Vendor atau Subcon masih menyusunnya. Isinya tetap bisa Anda baca.', 'Absensi, nilai tes, dan daftar peserta dikelola Vendor penyelenggara dan Admin Corpu. Hubungi mereka bila ada yang keliru.'],
  },
  {
    id: 'r-forum', title: 'Berdiskusi dengan peserta di forum', path: '/trainer/kelas/k7?tab=forum',
    intro: 'Jawab pertanyaan peserta atau mulai diskusi di kelas yang Anda ajar. Ada forum kelas untuk hal umum dan forum chapter untuk materi tertentu. Tulisan Anda bertanda Trainer.',
    flow: [['Peserta', 'Bertanya di ruang belajar'], ['Sistem', 'Trainer diberi tahu lewat lonceng'], ['Trainer', 'Klik kabarnya, atau buka kelas lalu tab Forum'], ['Trainer', 'Balas atau tulis topik baru'], ['Sistem', 'Peserta diberi tahu bila tulisannya dibalas'], ['Peserta', 'Membalas'], ['Sistem', 'Trainer diberi tahu']],
    shots: [
      { title: 'Forum kelas', path: '/trainer/kelas/k7?tab=forum', scroll: 'Forum kelas', marks: [
        ['Forum', 'Tab Forum', 'Ada di setiap kelas yang Anda ajar.'],
        ['Tulis pertanyaan', 'Tulis', 'Topik baru untuk semua peserta kelas, paling banyak 1.000 karakter.'],
        ['Balas', 'Balas', 'Menjawab satu tulisan. Penulisnya diberi tahu.'],
        ['Hapus', 'Hapus', 'Menghapus tulisan Anda sendiri.'],
      ] },
      { title: 'Forum chapter', path: '/trainer/kelas/k7/chapter/1', scroll: 'Forum chapter', marks: [
        ['Forum chapter', 'Forum chapter', 'Ada di bawah materi chapter. Khusus membahas chapter itu.'],
        ['Tanyakan atau tanggapi', 'Tulis', 'Tulis penjelasan atau pertanyaan pemantik.'],
        ['Balas', 'Balas', 'Menjawab pertanyaan peserta tentang chapter ini.'],
      ] },
    ],
    tips: ['Forum bisa diisi selama kelas berjalan. Sebelum mulai atau setelah selesai, forum hanya bisa dibaca.', 'Ada tulisan yang tidak pantas? Beri tahu Vendor penyelenggara atau Admin Corpu; mereka yang bisa menyembunyikannya.', 'Forum kursus di halaman katalog tidak termasuk; yang menjawab di sana adalah penyelenggara.'],
  },
  {
    id: 'r-ulasan', title: 'Membaca ulasan peserta', path: '/trainer/ulasan',
    intro: 'Nilai dan komentar yang diisi peserta setelah kelas selesai. Nama peserta tidak ditampilkan supaya mereka bebas memberi masukan.',
    flow: [['Peserta', 'Menyelesaikan kelas'], ['Peserta', 'Mengisi evaluasi'], ['Anda', 'Membaca nilai dan komentar']],
    shots: [{ title: 'Ulasan Peserta', path: '/trainer/ulasan', marks: [
      ['Rata-rata nilai Anda', 'Rata-rata nilai', 'Dari pertanyaan khusus tentang trainer.'],
      ['Jumlah penilaian', 'Jumlah penilaian', 'Berapa peserta yang sudah menilai Anda.'],
    ] }, { title: 'Cari dan saring komentar', path: '/trainer/ulasan', scroll: 'Komentar peserta', marks: [
      ['Cari komentar', 'Cari', 'Ketik kata yang ada di dalam komentar.'],
      ['Kelas', 'Kelas', 'Tampilkan komentar dari satu kelas.'],
      ['Saring nilai kelas', 'Nilai kelas', 'Tampilkan komentar dengan nilai tertentu, misalnya 3 – 3.9.'],
      ['Periode ulasan', 'Periode', 'Pilih rentang tanggal. Ulasan dihitung per bulan, jadi seluruh bulan yang tersentuh ikut tampil.'],
      ['Waktu', 'Urutkan', 'Klik Kelas, Waktu, atau Nilai kelas untuk mengurutkan. Awalnya terbaru di atas, 10 komentar per halaman.'],
    ] }],
    tips: ['Tanggal ulasan hanya menampilkan bulannya, supaya penulisnya tidak mudah ditebak.'],
  },
  {
    id: 'r-profil', title: 'Memperbarui profil Anda', path: '/trainer/profil',
    intro: 'Profil Anda dilihat Vendor, Subcon, dan Admin Corpu saat memilih trainer. Tampilannya sama dengan Trainer Profile yang mereka buka. Foto, nomor telepon, dan Tentang langsung berubah. Perubahan keahlian berlaku setelah disetujui Admin Corpu Pusat. Data lain diubah pengelola trainer.',
    flow: [['Anda', 'Klik Edit Profile'], ['Anda', 'Ganti foto, telepon, atau Tentang'], ['Anda', 'Simpan'], ['Sistem', 'Langsung tampil di profil trainer'], ['Anda', 'Klik Ubah keahlian bila perlu'], ['Admin Corpu Pusat', 'Setujui atau tolak']],
    shots: [{ title: 'Profil Saya', path: '/trainer/profil', marks: [
      ['Edit Profile', 'Edit Profile', 'Foto, nomor telepon, dan Tentang.'],
      ['Tentang', 'Tentang', 'Pengalaman mengajar dan bidang yang Anda kuasai.'],
      ['Keahlian dan Lama Mengajar', 'Keahlian', 'Jam mengajar per keahlian, dihitung otomatis dari kelas yang sudah selesai di LMS. Keahlian kelas yang belum ada di profil ditambahkan otomatis setelah kelasnya selesai.'],
      ['Ubah keahlian', 'Ubah keahlian', 'Tambah, ganti, atau hapus keahlian. Berlaku setelah disetujui Admin Corpu Pusat.'],
    ] }, { title: 'Menunggu persetujuan', path: '/trainer/profil', setup: SKILL_REQUEST, scroll: 'Menunggu persetujuan', marks: [
      ['Menunggu persetujuan', 'Status pengajuan', 'Selama menunggu, profil Anda memakai keahlian yang lama.'],
      ['Diajukan', 'Perbandingan', 'Keahlian sekarang di kiri, yang Anda ajukan di kanan. Yang ditambah bertanda Baru, yang hilang bertanda Dihapus.'],
      ['Batalkan pengajuan', 'Batalkan pengajuan', 'Bisa diklik selama belum diputuskan.'],
    ] }, { title: 'Ringkasan dan riwayat mengajar', path: '/trainer/profil', scroll: 'Total Jam Mengajar', marks: [
      ['Total Jam Mengajar', 'Ringkasan', 'Jam mengajar, jumlah kelas, sesi, dan rata-rata rating.'],
      ['Cari kursus', 'Cari dan saring', 'Cari kelas, atau saring menurut kategori, periode, dan rating. Semua saringan bisa dipakai bersamaan.'],
      ['Buka Detail', 'Buka Detail', 'Membuka materi, peserta, dan forum kelas itu.'],
    ] }],
  },
];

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
  }, forumTopic('v-forum', '/vendor/trainer/t2/kelas/k7', ['Forum'], 'Buka Trainer, klik trainer kelas, pilih kelas di riwayat mengajarnya, lalu tab Forum. Forum kursus juga tampil di halaman kursus (Lihat di katalog).'),
  ...formTopics('/vendor/ajukan/kursus'), notif('/vendor', 'vendor'), help('/vendor', 'vendor')] },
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
  }, {
    id: 't-wallet', title: 'Kartu Group Wallet di Tim Saya', path: '/tim',
    intro: 'Bila Anda ditetapkan sebagai admin atau approver sebuah Group Wallet, kartu Group Wallet tampil di Tim Saya. Kartu ini hanya untuk dilihat: saldo, dana ditahan, dana tersedia, dan riwayat transaksi.',
    flow: [['Admin Corpu', 'Menetapkan Anda di Manajemen Wallet'], ['Sistem', 'Kartu tampil di Tim Saya'], ['Atasan', 'Memantau saldo dan dana ditahan'], ['Atasan', 'Membaca riwayat transaksi']],
    shots: [{ title: 'Kartu Group Wallet', path: '/tim', scroll: 'Riwayat transaksi', marks: [
      ['Saldo', 'Saldo', 'Saldo wallet saat ini.'],
      ['Dana ditahan', 'Dana ditahan', 'Harga Vendor kelas terbit yang masih menunggu persetujuan pembayaran.'],
      ['Dana tersedia', 'Dana tersedia', 'Saldo dikurangi dana ditahan; yang masih bisa dipakai kelas baru.'],
      ['Riwayat transaksi', 'Riwayat transaksi', 'Pemakaian dan perubahan saldo. Saring per bulan transaksi.'],
    ] }],
    table: ['Arti angka', [['Saldo', 'Uang di wallet saat ini.'], ['Dana ditahan', 'Sudah dipesan untuk kelas terbit, menunggu disetujui atau ditolak.'], ['Dana tersedia', 'Saldo dikurangi dana ditahan.']]],
    tips: ['Belum ditetapkan sebagai admin Group Wallet? Kartu menampilkan "Anda belum menjadi admin Group Wallet".', 'Perubahan saldo hanya dilakukan Admin Corpu Pusat di Manajemen Wallet.', 'Prototype: penetapan atasan sebagai approver memakai data contoh.'],
  }, ...PESERTA, P_ROLE, P_SPPD, notif('/belajar', 'atasan'), help('/belajar', 'atasan')] },
  subcon: { name: 'Subcon', hello: 'Menyusun materi dan soal untuk kelas yang ditugaskan.', topics: [...SUBCON, forumTopic('s-forum', '/subcon/trainer/t2/kelas/k7', ['Forum'], 'Buka Trainer, klik trainer kelas, pilih kelas di riwayat mengajarnya, lalu tab Forum. Anda bisa menjawab di kelas yang materinya Anda susun.'), ...materialTopic('/subcon'), notif('/subcon', 'subcon'), help('/subcon', 'subcon')] },
  trainer: { name: 'Trainer', hello: 'Melihat kelas yang diajar, ulasan peserta, dan profil sendiri.', topics: [...TRAINER, notif('/trainer', 'trainer'), help('/trainer', 'trainer')] },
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
  { key: 'mulai', name: 'Mulai di sini', desc: 'Kenali halaman utama dan notifikasi', ids: ['p-beranda', 'v-mulai', 's-tugas', 's-dashboard', 'r-mulai', 'a-mulai', 'n-peserta', 'n-vendor', 'n-subcon', 'n-trainer', 'n-atasan', 'n-crpu'] },
  { key: 'kursus', name: 'Kursus dan belajar', desc: 'Cari kursus, mendaftar, belajar, dan berdiskusi', ids: ['p-daftar', 'p-belajar', 'p-qubisa', 'p-forum'] },
  { key: 'pengajuan', name: 'Pengajuan kursus', desc: 'Ajukan kursus dan kelas, pantau statusnya', ids: ['v-kursus', 'v-kelas', 'v-qubisa', 'v-permintaan', 'v-status'] },
  { key: 'kelola', name: 'Membuat dan mengelola kursus', desc: 'Buat kursus, serahkan ke Vendor, atur beranda', ids: ['a-buat', 'a-vendor', 'a-kelas', 'a-kursus', 'a-qubisa', 'a-rekomendasi'] },
  { key: 'berjalan', name: 'Kelas berjalan', desc: 'Peserta, absensi, penilaian tes, forum, dan kalender', ids: ['r-kelas', 'r-forum', 'r-ulasan', 'a-peserta', 'v-peserta', 'a-penilaian', 'v-penilaian', 'a-forum', 'v-forum', 's-forum', 'a-kalender', 'v-kalender'] },
  { key: 'eval3', name: 'Evaluasi Level 3', desc: 'Penilaian atasan setelah pelatihan', ids: ['t-nilai', 'a-eval3', 'v-eval3'] },
  { key: 'sppd', name: 'Tim dan perjalanan dinas', desc: 'Izin atasan, surat, dan bawahan', ids: ['t-sppd', 't-bawahan', 'a-sppd', 'v-sppd', 'p-sppd'] },
  { key: 'review', name: 'Review dan persetujuan', desc: 'Periksa pengajuan dan putuskan permintaan', ids: ['a-review', 'a-tugas', 'a-setuju'] },
  { key: 'materi', name: 'Materi kelas', desc: 'Susun, periksa, dan konfirmasi materi', ids: ['v-materi', 's-materi'] },
  { key: 'isian', name: 'Kamus isian form', desc: 'Arti setiap isian, syarat, dan kondisinya', ids: ['f-kursus', 'f-kelas', 'f-materi'] },
  { key: 'mitra', name: 'Mitra dan trainer', desc: 'Vendor, Subcon, profil, evaluasi, dan pengajar', ids: ['s-portofolio', 'v-mitra', 'v-profil', 's-profil', 's-trainer', 'r-profil', 'a-mitra'] },
  { key: 'sertifikat', name: 'Sertifikat', desc: 'Sertifikat, Klaim Learning Hour, dan penandatangan', ids: ['p-sertifikat', 'a-sertifikat'] },
  { key: 'wallet', name: 'Wallet dan pembayaran', desc: 'Saldo, top up, dan pembayaran kelas', ids: ['p-wallet', 't-wallet', 'a-wallet', 'a-tutupbuku'] },
  { key: 'laporan', name: 'Laporan', desc: 'Lihat dan unduh data', ids: ['v-laporan', 'a-laporan'] },
  { key: 'bantuan', name: 'Bantuan', desc: 'Tiket, tutorial, tanya jawab, dan banner', ids: ['b-peserta', 'b-vendor', 'b-subcon', 'b-trainer', 'b-atasan', 'b-crpu', 'a-tiket', 'a-bantuan', 'a-banner'] },
  { key: 'akses', name: 'Akses dan integrasi', desc: 'User, role, sinkronisasi SAP, dan Qubisa', ids: ['p-role', 'x-role', 'x-sap', 'x-qubisa'] },
];
