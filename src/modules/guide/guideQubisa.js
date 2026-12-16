// Artikel Panduan dan tanya jawab kursus Qubisa (2026-12-10). Mengikuti layar di
// modules/qubisa dan validasi di data/qubisaApi.js; perbarui bila keduanya berubah.
// Tanpa impor: dipakai juga scripts/panduan-gambar.mjs.

const CLASS_FIELDS = [
  ['Target Wajib Kelas', 'K', 'Pegawai yang wajib mengikuti kelas ini.', 'Wajib bila Corporate Wallet. Jumlahnya tidak boleh melebihi kapasitas Qubisa.', ''],
  ['Akses publik', 'W', 'Ya: semua pegawai bisa mendaftar. Tidak: hanya pegawai target.', '', 'Ya'],
  ['Persetujuan admin', 'W', 'Ya: Admin Corpu menyetujui pendaftar. Tidak: langsung terdaftar.', 'Bisa dipilih hanya untuk Individual Wallet. Group dan Entitas Wallet selalu Ya, Corporate Wallet selalu Tidak.', 'Tidak'],
  ['Metode pembayaran', 'W', 'Pilih Individual, Corporate, Group, atau Entitas Wallet.', '', 'Individual Wallet'],
  ['Wallet pembayar', 'K', 'Wallet yang menanggung biaya Qubisa.', 'Wajib bila Corporate, Group, atau Entitas Wallet. Saldo tersedia harus cukup untuk harga Qubisa × kuota.', 'Corporate Wallet PT Pelabuhan Indonesia (Persero)'],
  ['Harga katalog', 'W', 'Yang dibayar peserta. Boleh berbeda dari harga Qubisa.', 'Corporate Wallet otomatis Rp 0.', 'Rp 450.000'],
  ['Sertifikat', 'W', 'Sertifikat Portaverse yang terbit bersama sertifikat dari Qubisa.', 'Minimal satu.', 'Sertifikat Kehadiran'],
  ['Rumpun, fungsi, dan kompetensi', 'O', 'Sasaran tambahan dan kompetensi yang dilatih kelas ini.', '', ''],
  ['BAST', 'O', 'Nyalakan bila kelas butuh berita acara serah terima.', '', 'Tidak'],
  ['Catatan administrasi', 'O', 'Catatan untuk pengelola.', '', ''],
  ['Isian lain', 'A', 'Nama, jadwal, kuota, tingkat, trainer, contact person, evaluasi, tes, dan dokumen diambil dari Qubisa. Kelas Qubisa tidak memakai Subcon.', 'Tidak bisa diubah di layar ini.', ''],
];
const FORMS = (entity) => [
  { title: 'Langkah 1: Tentang kursus', fields: [
    entity,
    ['Rumpun jabatan', 'W', 'Menentukan kursus tampil untuk siapa di beranda peserta.', '', 'Operasi Terminal'],
    ['Fungsi jabatan', 'O', 'Mempersempit sasaran di dalam rumpun.', 'Pilih rumpun jabatan dulu.', ''],
    ['Catatan pengadaan', 'O', 'Ada di bagian Lanjutan.', '', ''],
    ['Isian lain', 'A', 'Nama, tujuan, deskripsi, outline, tingkat, dan sampul diambil dari Qubisa.', 'Tidak bisa diubah di LMS.', ''],
  ] },
  { title: 'Langkah 2: Kelas dan jadwal', fields: [['Buka', 'W', 'Centang kelas Qubisa yang dibuka untuk pegawai.', 'Minimal satu kelas.', ''], ...CLASS_FIELDS] },
];
const CHECKS = { title: 'Validasi sebelum dikirim', rows: [
  ['Rumpun jabatan', 'Kosong', 'Rumpun jabatan'],
  ['Buka kelas', 'Tidak ada yang dicentang', 'Pilih minimal satu kelas yang dibuka'],
  ['Metode pembayaran', 'Belum dipilih', 'Metode pembayaran'],
  ['Wallet pembayar', 'Saldo kurang saat terbit', 'Saldo tersedia tidak cukup untuk biaya Qubisa.'],
  ['Kursus', 'Sudah diterbitkan pengelola lain', 'Kursus Qubisa ini sudah diterbitkan. Satu kursus Qubisa hanya diterbitkan sekali.'],
] };
const STATUS = (extra = []) => ['Arti status di Katalog Qubisa', [
  ['Baru', 'Belum dipilih siapa pun.'],
  ['Sedang disiapkan', 'Ada draft yang belum selesai. Nama yang menyiapkan tampil di kartu.'],
  ...extra,
  ['Sudah terbit', 'Sudah menjadi kursus di LMS.'],
  ['Ada perubahan', 'Qubisa mengubah data kursus. Tinjau, lalu Terapkan bila setuju.'],
  ['Dihapus di Qubisa', 'Peserta terdaftar tetap bisa menyelesaikan. Supaya tidak ada pendaftar baru, kursus perlu di-Freeze atau diarsipkan Admin Corpu.'],
]];
const CATALOG_MARKS = (pick) => [
  ['Ada perubahan', 'Tab status', 'Menyaring kursus menurut statusnya.'],
  ['Cari judul kursus', 'Cari', 'Cari menurut judul kursus.'],
  [pick, pick, 'Membuka layar pengisian. Draft dibuat dan tersimpan otomatis.'],
];
const CATALOG_SCROLL = 'Dasar ·';
const ANALYTICS_SHOT = (path) => ({ title: 'Analitik Katalog Qubisa', path, marks: [
  ['Perbarui sekarang', 'Perbarui sekarang', 'Mengambil data terbaru dari Qubisa. Tanpa diklik pun katalog diperbarui otomatis tiap hari.'],
  ['Unduh data', 'Unduh data', 'Mengunduh angka dan daftar peserta sesuai saringan periode, entitas, dan metode pembayaran.'],
  ['Kursus dipakai', 'Angka utama', 'Kursus dipakai, peserta, penagihan, pendapatan, dan selisih, dibanding periode sebelumnya.'],
  ['Sembunyikan grafik', 'Sembunyikan grafik', 'Menciutkan grafik supaya daftar kursus langsung terlihat.'],
  ['Keuangan', 'Kelompok grafik', 'Keuangan, peserta dan hasil, kursus dan kelas, atau kondisi katalog. Klik grafik untuk melihat pesertanya.'],
] });
const ANALYTICS_RULES = [
  ['Penagihan di analitik', 'Yang dibayar Pelindo ke Qubisa. Individual Wallet: harga Qubisa × peserta, sejak mendaftar. Corporate, Group, dan Entitas Wallet: harga Qubisa × kuota, sejak kelas terbit. Pendaftaran batal tidak ditagih.'],
  ['Pendapatan di analitik', 'Yang dibayar peserta Individual Wallet, ditambah harga katalog peserta Group dan Entitas Wallet. Corporate Wallet Rp 0.'],
  ['Selisih minus', 'Biaya Qubisa lebih besar dari pendapatan, misalnya karena ada kelas Corporate Wallet.'],
];
// Tiga langkah pengisian, sama untuk Admin dan Vendor.
const STEP_SHOTS = (path, pick, last, send) => [
  { title: 'Langkah 2: Tentang kursus', path, prep: [pick], scroll: 'Outline kursus', marks: [
    ['Outline kursus', 'Data dari Qubisa', 'Isian abu-abu sudah terisi dari Qubisa dan tidak bisa diubah.'],
    ['Pilih rumpun jabatan', 'Rumpun jabatan', 'Kursus tampil untuk siapa.'],
    ['Lanjut', 'Lanjut', 'Ke langkah Kelas dan jadwal.'],
  ] },
  { title: 'Langkah 3: Kelas dan jadwal', path, prep: [pick, 'Kelas dan jadwal'], scroll: 'Akses publik', marks: [
    ['Pilih akses', 'Akses publik', 'Siapa yang boleh mendaftar.'],
    ['Pilih metode pembayaran', 'Metode pembayaran', 'Siapa yang membayar. Wallet pembayar muncul bila Corporate, Group, atau Entitas Wallet.'],
    ['Lanjut', 'Lanjut', 'Ke langkah terakhir. Di sebelahnya tertulis jumlah isian yang masih kurang.'],
  ] },
  { title: `Langkah 4: ${last}`, path, prep: [pick, last], marks: [
    ['Lengkapi', 'Lengkapi', 'Membuka isian yang masih kosong.'],
    [send, send, send === 'Terbitkan' ? 'Kursus langsung tampil ke peserta.' : 'Mengirim ke Admin Corpu untuk direview.'],
  ] },
];

export const A_QUBISA = {
  id: 'a-qubisa', title: 'Menerbitkan dan mengelola kursus Qubisa', path: '/crpu/qubisa',
  intro: 'Kursus Qubisa tidak dibuat dari nol. Pilih dari menu Kursus dan Kelas → Katalog Qubisa, atur kelas dan pembayarannya, lalu terbitkan. Peserta belajar di situs Qubisa; LMS menerima sertifikat dan jam belajarnya.',
  flow: [['Admin', 'Buka Katalog Qubisa'], ['Admin', 'Pilih dan terbitkan'], ['Admin', 'Atur kelas dan pembayaran'], ['Admin', 'Terbitkan'], ['Peserta', 'Belajar di Qubisa'], ['Sistem', 'Sertifikat dan LH masuk']],
  process: [
    ['Sistem', 'Memperbarui katalog Qubisa', 'Otomatis tiap hari', 'Bisa dipaksa lewat Perbarui sekarang.'],
    ['Admin Corpu', 'Memilih kursus dan mengisi kelas', 'Draft tersimpan otomatis', ''],
    ['Admin Corpu', 'Klik Terbitkan', 'Kursus tampil ke peserta', 'Tidak perlu review. Biaya Corporate, Group, atau Entitas Wallet ditahan sampai disetujui.'],
    ['Peserta', 'Mendaftar', 'Langsung didaftarkan ke Qubisa', 'Pendaftaran yang ditolak atau dibatalkan dikirim sebagai pembatalan (menunggu integrasi).'],
    ['Sistem', 'Menerima hasil dari Qubisa', 'Sertifikat dan learning hour tercatat', 'Bila tidak masuk, pakai Unggah manual di tab Peserta.'],
  ],
  shots: [
    { title: 'Langkah 1: Pilih kursus', path: '/crpu/qubisa', scroll: CATALOG_SCROLL, marks: CATALOG_MARKS('Pilih dan terbitkan') },
    ...STEP_SHOTS('/crpu/qubisa', 'Pilih dan terbitkan', 'Periksa dan terbitkan', 'Terbitkan'),
    { title: 'Mengubah kelas yang sudah terbit', path: '/crpu/qubisa', prep: ['Buka kursus', 'Kelas'], marks: [['Ubah', 'Ubah', 'Mengubah jadwal, kuota, dan harga peserta. Peserta diberi tahu bila jadwal berubah.']] },
    { title: 'Peserta dan sertifikat dari Qubisa', path: '/crpu/qubisa', prep: ['Buka kursus', 'Peserta'], marks: [
      ['Di Qubisa', 'Status di Qubisa', 'Terdaftar, selesai, atau pembatalan yang menunggu integrasi.'],
      ['Sertifikat dari Qubisa', 'Sertifikat', 'Kapan masuk, atau siapa yang mengunggah manual.'],
      ['Unggah manual', 'Unggah manual', 'Pakai bila hasil dari Qubisa tidak masuk. Berkas dan learning hour wajib diisi.'],
    ] },
    ANALYTICS_SHOT('/crpu/qubisa'),
  ],
  forms: FORMS(['Entitas pemilik', 'A', 'Entitas Anda. Admin entitas ini dan entitas di atasnya bisa mengatur kursus.', '', 'PT Pelabuhan Indonesia (Persero)']),
  checks: [CHECKS],
  rules: [
    ['Metode Individual Wallet', 'Peserta membayar harga katalog dari wallet pribadinya dan langsung terdaftar, kecuali Persetujuan admin dipilih Ya.'],
    ['Metode Corporate Wallet', 'Target Wajib Kelas wajib diisi dan pesertanya terdaftar otomatis. Biaya Qubisa × kuota ditahan, menunggu persetujuan Admin Corpu Pusat.'],
    ['Metode Group Wallet', 'Biaya Qubisa × kuota ditahan. Pendaftaran disetujui Admin Wallet Corpu Pusat, lalu Admin Corpu.'],
    ['Metode Entitas Wallet', 'Biaya Qubisa × kuota ditahan dari wallet anak perusahaan. Hanya pegawai entitas itu; pendaftaran disetujui atasan peserta, lalu Admin Corpu entitas itu.'],
    ['Vendor yang mengajukan', 'Pengajuannya muncul di Antrean Review, bagian Kursus Qubisa dari Vendor. Cukup periksa isian LMS dan kelasnya.'],
    ['Vendor perlu izin', 'Buka Mitra → Vendor, ubah data Vendornya, lalu nyalakan Boleh kelola kursus Qubisa. Tanpa izin, Vendor hanya bisa melihat katalog.'],
    ['Ada kelas Qubisa yang belum dibuka', 'Klik Tambahkan di detail kursus. Data kursus tidak perlu diisi ulang.'],
    ...ANALYTICS_RULES,
  ],
  table: STATUS([['Menunggu review', 'Diajukan Vendor, menunggu keputusan Admin Corpu.'], ['Perlu revisi', 'Dikembalikan ke Vendor dengan catatan.']]),
  errors: [
    ['Qubisa belum tersambung. Minta Superadmin memeriksa Integrasi Qubisa.', 'Katalog tidak bisa diperbarui. Superadmin menjalankan Tes koneksi di Integrasi Qubisa.'],
    ['Tidak ada kelas baru di Qubisa untuk kursus ini.', 'Semua kelas Qubisa sudah dibuka. Klik Perbarui sekarang bila kelasnya baru ditambah di Qubisa.'],
  ],
  tips: ['Di Semua Kursus, kursus Qubisa berlabel Dibuat oleh Qubisa.', 'Materi, tes, trainer, dan kelulusan diatur Qubisa, jadi tidak ada tab Materi dan Forum.', 'Menu Sinkronisasi SAP hanya untuk sertifikat SAP, bukan Qubisa.'],
};

export const V_QUBISA = {
  id: 'v-qubisa', title: 'Mengajukan kursus Qubisa', path: '/vendor/qubisa',
  intro: 'Pilih kursus dari menu Katalog Qubisa, atur kelas dan harganya, lalu ajukan ke Admin Corpu. Materi dan tes sudah disediakan Qubisa.',
  flow: [['Vendor', 'Buka Katalog Qubisa'], ['Vendor', 'Pilih dan ajukan'], ['Vendor', 'Atur kelas dan harga'], ['Vendor', 'Ajukan ke Corpu'], ['Admin Corpu', 'Setujui, minta revisi, atau tolak']],
  shots: [
    { title: 'Langkah 1: Pilih kursus', path: '/vendor/qubisa', scroll: CATALOG_SCROLL, marks: CATALOG_MARKS('Pilih dan ajukan') },
    ...STEP_SHOTS('/vendor/qubisa', 'Pilih dan ajukan', 'Periksa dan ajukan', 'Ajukan ke Corpu'),
    ANALYTICS_SHOT('/vendor/qubisa'),
  ],
  forms: FORMS(['Entitas tujuan', 'A', 'Mengikuti entitas Vendor Anda.', '', '']),
  checks: [CHECKS],
  rules: [
    ['Belum diberi izin Qubisa', 'Anda hanya bisa melihat katalog. Minta Admin Corpu menyalakan Boleh kelola kursus Qubisa.'],
    ['Diminta revisi', 'Kartu di katalog berstatus Perlu revisi. Klik Perbaiki, baca catatannya, lalu ajukan lagi.'],
    ['Sedang direview', 'Isian terkunci sampai Admin Corpu memutuskan.'],
    ...ANALYTICS_RULES,
  ],
  table: STATUS([['Menunggu review', 'Sudah dikirim, menunggu Admin Corpu.'], ['Perlu revisi', 'Admin Corpu memberi catatan. Perbaiki lalu ajukan lagi.']]),
  errors: [
    ['Vendor Anda belum diberi izin "Boleh kelola kursus Qubisa". Hubungi Admin Corpu.', 'Minta Admin Corpu menyalakan izinnya di data Vendor Anda.'],
    ['Akun Vendor sedang Freeze atau nonaktif, jadi belum bisa mengambil kursus Qubisa.', 'Hubungi Admin Corpu untuk mengaktifkan kembali akun Vendor.'],
  ],
  tips: ['Kursus Qubisa yang sudah terbit dibuka lewat Kursus Saya, tombol Kelola kursus Qubisa.', 'Satu kursus Qubisa hanya diterbitkan sekali oleh satu pengelola.'],
};

export const P_QUBISA = {
  id: 'p-qubisa', title: 'Mengikuti kursus Qubisa', path: '/belajar/jelajah', match: '/belajar/kelas/e-qb-1',
  intro: 'Kursus berlabel Dibuat oleh Qubisa didaftar dan dibayar di sini seperti kursus lain, tetapi materi dan tesnya dikerjakan di situs Qubisa.',
  flow: [['Anda', 'Pilih kursus berlabel Qubisa'], ['Anda', 'Daftar'], ['Sistem', 'Mendaftarkan Anda ke Qubisa'], ['Anda', 'Belajar di Qubisa'], ['Sistem', 'Sertifikat dan LH masuk']],
  shots: [
    { title: 'Halaman kelas Qubisa', path: '/belajar/kelas/e-qb-1', marks: [
      ['Komunikasi Efektif', 'Nama kursus', 'Label Dibuat oleh Qubisa di atasnya juga tampil di Beranda, Jelajah, dan Kursus Saya.'],
      ['Belajar di Qubisa', 'Belajar di Qubisa', 'Membuka situs Qubisa. Di prototype, halaman simulasi.'],
      ['Sertifikat dan learning hour diterima', 'Tahap Anda', 'Terdaftar, belajar di Qubisa, lalu sertifikat diterima.'],
    ] },
  ],
  table: ['Yang berbeda dari kursus lain', [
    ['Materi dan tes', 'Dikerjakan di situs Qubisa, jadi tidak ada ruang belajar dan forum di LMS.'],
    ['Kelulusan', 'Ditentukan Qubisa.'],
    ['Sertifikat', 'Dari Qubisa, ditambah sertifikat Portaverse bila kelasnya menyediakan. Masuk ke Sertifikat Saya setelah Anda selesai.'],
    ['Learning Hour', 'Dikirim Qubisa bersama sertifikat.'],
  ]],
  tips: ['Anda tidak perlu mendaftar ulang di Qubisa.', 'Sudah selesai tetapi sertifikat belum masuk? Kirim tiket; pengelola kursus bisa mengunggahnya secara manual.'],
};

export const X_QUBISA = {
  id: 'x-qubisa', title: 'Integrasi Qubisa', path: '/admin/integrasi-qubisa', role: 'superadmin',
  intro: 'Mengatur koneksi ke Qubisa dan mengirim ulang data yang gagal. Untuk menerbitkan kursusnya, pakai Katalog Qubisa.',
  flow: [['Superadmin', 'Isi koneksi'], ['Superadmin', 'Tes koneksi'], ['Sistem', 'Katalog diperbarui tiap hari'], ['Superadmin', 'Kirim ulang yang gagal']],
  shots: [{ title: 'Integrasi Qubisa', path: '/admin/integrasi-qubisa', marks: [
    ['Alamat API', 'Koneksi', 'Alamat dan akun Open API Qubisa. Alamat harus diawali https://'],
    ['Tes koneksi', 'Tes koneksi', 'Memeriksa apakah Qubisa tersambung.'],
    ['Pengiriman gagal', 'Pengiriman gagal', 'Pendaftaran atau hasil belajar yang perlu dikirim ulang.'],
    ['Menunggu integrasi', 'Menunggu integrasi', 'Jadwal dan pembatalan; API Qubisa belum menyediakannya.'],
    ['Ubah kursus di Qubisa', 'Simulasi', 'Hanya di prototype, untuk mencoba penanda perubahan.'],
  ] }],
  rules: [['Pengiriman gagal', 'Bereskan penyebabnya, lalu klik Kirim ulang. Data peserta ikut diperbarui.']],
  errors: [['Alamat API harus diawali https://', 'Perbaiki alamat API, lalu simpan.'], ['Isi nama pengguna API.', 'Isi nama pengguna yang diberikan Qubisa.']],
  tips: ['Kursus Qubisa diterbitkan Admin Corpu atau Vendor lewat Katalog Qubisa, bukan di sini.'],
};

// ---------- Tanya jawab: [pertanyaan, jawaban, id artikel, halaman] ----------
const group = (items) => ({ name: 'Kursus Qubisa', items });
export const FAQ_QUBISA = {
  peserta: group([
    ['Apa arti label Dibuat oleh Qubisa?', 'Kursus itu disediakan Qubisa. Anda mendaftar dan membayar di sini, lalu belajar dan mengerjakan tes di situs Qubisa.', 'p-qubisa', ''],
    ['Apakah saya perlu mendaftar lagi di Qubisa?', 'Tidak. Saat Anda mendaftar di sini, Anda otomatis didaftarkan ke Qubisa.', 'p-qubisa', ''],
    ['Di mana sertifikat kursus Qubisa saya?', 'Di Sertifikat Saya, masuk otomatis setelah Anda selesai di Qubisa. Bila belum masuk, kirim tiket.', 'p-qubisa', '/belajar/perkembangan?tab=sertifikat'],
  ]),
  vendor: group([
    ['Di mana mengajukan kursus Qubisa?', 'Di menu Katalog Qubisa. Klik Pilih dan ajukan, atur kelas dan harga, lalu Ajukan ke Corpu.', 'v-qubisa', '/vendor/qubisa'],
    ['Kenapa saya hanya bisa melihat Katalog Qubisa?', 'Vendor Anda belum diberi izin. Minta Admin Corpu menyalakan Boleh kelola kursus Qubisa.', 'v-qubisa', '/vendor/qubisa'],
  ]),
  crpu: group([
    ['Di mana membuat kursus Qubisa?', 'Di Kursus dan Kelas → Katalog Qubisa. Klik Pilih dan terbitkan, atur kelas dan pembayarannya, lalu Terbitkan.', 'a-qubisa', '/crpu/qubisa'],
    ['Di mana melihat tagihan dan pendapatan kursus Qubisa?', 'Di bagian atas Katalog Qubisa. Pilih periodenya, lalu buka kelompok grafik Keuangan. Angkanya bisa diunduh lewat Unduh data.'],
    ['Bagaimana menyinkronkan kursus dari Qubisa?', 'Katalog diperbarui otomatis tiap hari. Untuk sekarang juga, klik Perbarui sekarang di Katalog Qubisa.', 'a-qubisa', '/crpu/qubisa'],
    ['Kenapa kursus bertanda Ada perubahan?', 'Qubisa mengubah data kursusnya. Klik Tinjau di detail kursus, bandingkan, lalu Terapkan.', 'a-qubisa', '/crpu/qubisa'],
    ['Sertifikat peserta dari Qubisa tidak masuk, bagaimana?', 'Buka detail kursus, tab Peserta, lalu klik Unggah manual. Isi berkas sertifikat dan learning hour.', 'a-qubisa', ''],
    ['Bagaimana memberi Vendor izin kursus Qubisa?', 'Buka Mitra → Vendor, ubah datanya, lalu nyalakan Boleh kelola kursus Qubisa.', 'a-qubisa', '/crpu/vendor'],
  ]),
};
export const FAQ_QUBISA_SUPER = ['Di mana mengatur koneksi Qubisa?', 'Di menu Integrasi Qubisa: isi koneksi, Tes koneksi, dan kirim ulang data yang gagal.', 'x-qubisa', '/admin/integrasi-qubisa'];
