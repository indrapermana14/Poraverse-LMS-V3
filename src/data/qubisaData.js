// Katalog tiruan Qubisa (penyedia kursus eksternal). Di sistem asli katalog ini
// diambil lewat Open API (listCourses, listClassByCourse); lihat
// docs/analisis/2026-12-10-flow-qubisa.md. Judul dan isi di sini contoh, bukan
// katalog Qubisa yang sebenarnya.

const p = (...lines) => lines.map((l) => `<p>${l}</p>`).join('');
const ul = (...items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;

export const QUBISA_CATALOG = [
  {
    qid: 'QB-1001',
    title: 'Analisis Data dengan Microsoft Excel',
    level: 'Dasar',
    cover: 3,
    objective: 'Peserta mampu mengolah, merangkum, dan menyajikan data kerja harian dengan Excel.',
    description: p('Kursus daring mandiri tentang pengolahan data dengan Excel: rumus, tabel pivot, dan grafik untuk laporan kerja.'),
    outline: ul('Rumus dan fungsi yang sering dipakai', 'Membersihkan data', 'Tabel pivot', 'Grafik untuk laporan'),
    classes: [
      { qid: 'QB-1001-A', name: 'Kelas Januari 2027', startDate: '2027-01-11', endDate: '2027-02-05', price: 450000, capacity: 200 },
      { qid: 'QB-1001-B', name: 'Kelas Maret 2027', startDate: '2027-03-01', endDate: '2027-03-26', price: 450000, capacity: 200 },
    ],
  },
  {
    qid: 'QB-1002',
    title: 'Komunikasi Efektif di Tempat Kerja',
    level: 'Dasar',
    cover: 1,
    objective: 'Peserta mampu menyampaikan pesan dengan jelas kepada rekan kerja, atasan, dan pelanggan.',
    description: p('Kursus daring tentang cara menyampaikan pesan, mendengar aktif, dan memberi umpan balik di lingkungan kerja.'),
    outline: ul('Dasar komunikasi kerja', 'Mendengar aktif', 'Memberi dan menerima umpan balik', 'Komunikasi tertulis'),
    classes: [
      { qid: 'QB-1002-A', name: 'Kelas Desember 2026', startDate: '2026-12-01', endDate: '2026-12-31', price: 350000, capacity: 150 },
      { qid: 'QB-1002-B', name: 'Kelas Februari 2027', startDate: '2027-02-01', endDate: '2027-02-28', price: 350000, capacity: 150 },
    ],
  },
  {
    qid: 'QB-1003',
    title: 'Dasar-dasar Manajemen Proyek',
    level: 'Menengah',
    cover: 0,
    objective: 'Peserta mampu menyusun rencana, jadwal, dan anggaran proyek sederhana.',
    description: p('Kursus daring tentang siklus proyek, menyusun jadwal, mengelola risiko, dan melaporkan kemajuan.'),
    outline: ul('Siklus hidup proyek', 'Lingkup dan jadwal', 'Anggaran dan risiko', 'Laporan kemajuan'),
    classes: [
      { qid: 'QB-1003-A', name: 'Kelas Januari 2027', startDate: '2027-01-18', endDate: '2027-02-26', price: 750000, capacity: 100 },
    ],
  },
  {
    qid: 'QB-1004',
    title: 'Public Speaking untuk Profesional',
    level: 'Menengah',
    cover: 2,
    objective: 'Peserta mampu menyusun dan membawakan presentasi dengan percaya diri.',
    description: p('Kursus daring tentang menyusun materi presentasi, mengatur suara dan gestur, serta menjawab pertanyaan.'),
    outline: ul('Menyusun alur presentasi', 'Suara dan bahasa tubuh', 'Slide yang jelas', 'Sesi tanya jawab'),
    classes: [
      { qid: 'QB-1004-A', name: 'Kelas Februari 2027', startDate: '2027-02-08', endDate: '2027-03-05', price: 500000, capacity: 120 },
      { qid: 'QB-1004-B', name: 'Kelas April 2027', startDate: '2027-04-05', endDate: '2027-04-30', price: 500000, capacity: 120 },
    ],
  },
  {
    qid: 'QB-1005',
    title: 'Pemasaran Digital untuk Pemula',
    level: 'Dasar',
    cover: 4,
    objective: 'Peserta memahami saluran pemasaran digital dan cara mengukur hasilnya.',
    description: p('Kursus daring tentang media sosial, iklan daring, dan pengukuran kampanye.'),
    outline: ul('Saluran pemasaran digital', 'Konten media sosial', 'Iklan daring', 'Mengukur hasil kampanye'),
    classes: [
      { qid: 'QB-1005-A', name: 'Kelas Maret 2027', startDate: '2027-03-08', endDate: '2027-04-02', price: 400000, capacity: 150 },
    ],
  },
  {
    qid: 'QB-1006',
    title: 'Kepemimpinan untuk Supervisor Baru',
    level: 'Menengah',
    cover: 5,
    objective: 'Peserta mampu memimpin tim kecil: membagi tugas, memotivasi, dan menilai kinerja.',
    description: p('Kursus daring untuk supervisor yang baru memimpin tim: peran pemimpin, delegasi, coaching, dan penilaian kinerja.'),
    outline: ul('Dari rekan menjadi pemimpin', 'Delegasi', 'Coaching singkat', 'Menilai kinerja tim'),
    classes: [
      { qid: 'QB-1006-A', name: 'Kelas Januari 2027', startDate: '2027-01-25', endDate: '2027-03-05', price: 850000, capacity: 80 },
    ],
  },
];

// Perubahan yang dikirim Qubisa saat tombol simulasi ditekan (untuk demo).
export const QUBISA_SAMPLE_CHANGE = {
  qid: 'QB-1002',
  description: p(
    'Kursus daring tentang cara menyampaikan pesan, mendengar aktif, dan memberi umpan balik di lingkungan kerja.',
    'Versi terbaru menambahkan modul komunikasi lewat pesan singkat dan rapat daring.',
  ),
  outline: ul('Dasar komunikasi kerja', 'Mendengar aktif', 'Memberi dan menerima umpan balik', 'Komunikasi tertulis', 'Rapat daring dan pesan singkat'),
  priceChange: { qid: 'QB-1002-B', price: 375000 },
  newClass: { qid: 'QB-1002-C', name: 'Kelas April 2027', startDate: '2027-04-05', endDate: '2027-04-30', price: 375000, capacity: 150 },
};

export const QUBISA_LOG_KIND = {
  DAFTAR: 'Daftarkan peserta',
  BATAL: 'Batalkan pendaftaran',
  JADWAL: 'Kirim jadwal kelas',
  HASIL: 'Terima hasil belajar',
  KATALOG: 'Perbarui katalog',
};

// Narahubung kelas Qubisa (data contoh; di produk asli dari Qubisa).
export const QUBISA_CONTACT = { contactPerson: 'Layanan Pelanggan Qubisa', contactEmail: 'layanan@qubisa.contoh', contactPhone: '021-5550-0123' };

// Trainer per kursus Qubisa (data contoh; di produk asli dari Qubisa).
export const QUBISA_TRAINERS = {
  'QB-1001': [{ name: 'Rangga Adiputra', expertise: 'Pengolahan data dan Microsoft Excel' }, { name: 'Melati Kusuma', expertise: 'Penyajian laporan dan grafik' }],
  'QB-1002': [{ name: 'Citra Maharani', expertise: 'Komunikasi kerja' }],
  'QB-1003': [{ name: 'Bayu Prakoso', expertise: 'Manajemen proyek' }],
  'QB-1004': [{ name: 'Nadia Permata', expertise: 'Public speaking dan presentasi' }],
  'QB-1005': [{ name: 'Fajar Nugroho', expertise: 'Pemasaran digital' }, { name: 'Sinta Larasati', expertise: 'Konten media sosial' }],
  'QB-1006': [{ name: 'Yoga Wicaksono', expertise: 'Kepemimpinan dan coaching' }],
};
