// Penggolongan kursus yang benar-benar ada di Portaverse (catatan user
// 2026-11-19: jangan mengarang data). Nama diambil dari database staging:
// - Rumpun jabatan = tb_jobfam (12 baris, jobfam_id 0–11), dipakai kelas lewat tb_lms_class_job_family
// - Fungsi jabatan = tb_job_function (per rumpun), lewat tb_lms_class_job_function
// - Organisasi = tb_group_master, penyelenggara kursus (tb_lms_course.group_master_id)
// - Kompetensi = tb_competency, lewat tb_lms_class_competency
// - Ejaan 'Sekretariat Perusahaan' sudah diperbaiki di sini; di tb_jobfam masih 'Sekertariat Perusahaan'
// tb_lms_course tidak punya kolom kategori; "kategori" di prototype = rumpun jabatan.

export const RUMPUN_JABATAN = [
  // jobfam_id 0; fungsi jabatannya belum dicatat di prototype.
  { name: 'Satuan Pengawas Intern', functions: [] },
  { name: 'Kepatuhan', functions: ['Pengendalian Internal', 'Manajemen Risiko', 'Tatakelola Perusahaan (Good Corporate Governance)', 'Manajemen Mutu', 'Pengelolaan K3L', 'Anti Penyuapan'] },
  { name: 'Sekretariat Perusahaan', functions: ['Komunikasi Perusahaan', 'Hubungan Masyarakat', 'Tata Usaha Direksi', 'Tanggung Jawab Sosial dan Lingkungan (TJSL)', 'Hubungan Lembaga'] },
  { name: 'Strategi dan Bisnis', functions: ['Strategi Perusahaan', 'Transformasi Perusahaan', 'Pengelolaan Aset/Properti', 'Pengelolaan Anak Perusahaan', 'Pengembangan Bisnis', 'Kerja Sama Usaha', 'Hubungan Pelanggan', 'Komersial'] },
  { name: 'Hukum', functions: ['Pengelolaan Hukum', 'Litigasi', 'Kepatuhan Hukum', 'Dukungan Hukum'] },
  { name: 'Operasi Kapal', functions: ['Pelayanan Kapal', 'Penundaan', 'Pemanduan'] },
  { name: 'Operasi Terminal', functions: ['Logistik', 'Pelayanan Terminal Peti kemas', 'Pelayanan Terminal Penumpang', 'Pelayanan Terminal Non Peti kemas'] },
  { name: 'Teknik', functions: ['Fasilitas Pelabuhan', 'Teknik Mesin', 'Pengelolaan Peralatan', 'Teknik Sipil', 'Teknik Elektro'] },
  { name: 'Teknologi Informasi dan ICT', functions: ['Sistem Informasi dan Komunikasi', 'Pengembangan teknologi sistem informasi', 'IT Security'] },
  { name: 'Keuangan', functions: ['Pengelolaan Keuangan', 'Akuntansi', 'Anggaran', 'Layanan Keuangan', 'Perpajakan', 'Pelaporan Keuangan'] },
  { name: 'Sumber Daya Manusia', functions: ['Pengelolaan SDM', 'Budaya Korporasi', 'Strategi SDM', 'Administrasi SDM'] },
  { name: 'Umum dan Pengadaan', functions: ['Kearsipan', 'Umum dan Rumah Tangga', 'Pengadaan'] },
];

export const RUMPUN_NAMES = RUMPUN_JABATAN.map((r) => r.name);
export const ALL_FUNCTIONS = RUMPUN_JABATAN.flatMap((r) => r.functions);
export const functionsOf = (rumpun) => RUMPUN_JABATAN.find((r) => r.name === rumpun)?.functions || [];
export const rumpunOfFunction = (fn) => RUMPUN_JABATAN.find((r) => r.functions.includes(fn))?.name || null;

// Rumpun dan fungsi jabatan kursus = isian kursus ditambah isian khusus kelasnya.
// jobFunction (tunggal) hanya ada di data lama.
const uniq = (list) => [...new Set(list.filter(Boolean))];
// Kursus untuk semua rumpun jabatan (MoM 23 Des 2026 butir 4.3): `category` berisi nilai ini,
// tanpa fungsi jabatan, dan isian rumpun/fungsi tambahan kelasnya tidak dipakai. Kursus ini
// tidak dihitung "cocok dengan rumpun pegawai" (Wajib sesuai jabatan, Rekomendasi, baris
// minat), supaya tidak memenuhi daftar setiap pegawai; ia masuk General dan muncul di
// saringan rumpun mana pun (inRumpun).
export const ALL_RUMPUN = 'Semua rumpun jabatan';
export const isAllRumpun = (c) => c?.category === ALL_RUMPUN;
export const COURSE_RUMPUN_OPTIONS = [ALL_RUMPUN, ...RUMPUN_NAMES];
export const courseRumpun = (c) => (isAllRumpun(c) ? [ALL_RUMPUN] : uniq([c.category, ...(c.classes || []).flatMap((k) => k.jobFamilies || [])]));
export const courseFunctions = (c) => (isAllRumpun(c) ? [] : uniq([...(c.jobFunctions ?? [c.jobFunction]), ...(c.classes || []).flatMap((k) => k.jobFunctions || [])]));
// Untuk saringan dan hitungan per rumpun.
export const inRumpun = (c, name) => isAllRumpun(c) || courseRumpun(c).includes(name);

// Unit penyelenggara kursus terbanyak di staging (tb_group_master).
export const ORGANIZERS = [
  'Group Pengelolaan SDM',
  'Department Kepemimpinan dan Budaya Korporat',
  'Unit Pendukung Strategi dan Pengelolaan Pembelajaran',
  'Unit Pendukung Strategi dan Evaluasi Pembelajaran',
  'Unit Pendukung Kinerja Individu',
  'Regional 1',
];

// Kompetensi dari tb_competency.
export const COMPETENCIES = [
  'Health and Safety Management System',
  'International Safety Management',
  'Material Handling Equipment',
  'Customer Service Orientation',
  'Empowering & Developing Others',
  'Operational Risk Management',
  'Technology Literacy',
  'Financial Planning & Control',
  'Relationship Building',
  'Achievement Orientation',
  'Managing Change',
  'Quality Management',
  'Tariff Management',
  'Pengelolaan Business Intelligence',
  'Container Loading and Unloading Administration',
];

// Nilai lama prototype → nilai asli (migrasi data contoh di localStorage).
export const LEGACY_CATEGORY = {
  'Keselamatan Kerja': { rumpun: 'Kepatuhan', fn: 'Pengelolaan K3L', competency: 'Health and Safety Management System', organizer: 'Group Pengelolaan SDM' },
  'Operasional Pelabuhan': { rumpun: 'Operasi Terminal', fn: 'Pelayanan Terminal Peti kemas', competency: 'Container Loading and Unloading Administration', organizer: 'Regional 1' },
  'Manajemen Risiko': { rumpun: 'Kepatuhan', fn: 'Manajemen Risiko', competency: 'Operational Risk Management', organizer: 'Unit Pendukung Strategi dan Pengelolaan Pembelajaran' },
  Kepemimpinan: { rumpun: 'Sumber Daya Manusia', fn: 'Budaya Korporasi', competency: 'Empowering & Developing Others', organizer: 'Department Kepemimpinan dan Budaya Korporat' },
  'Data dan Digital': { rumpun: 'Teknologi Informasi dan ICT', fn: 'Sistem Informasi dan Komunikasi', competency: 'Technology Literacy', organizer: 'Unit Pendukung Strategi dan Pengelolaan Pembelajaran' },
  'Layanan Pelanggan': { rumpun: 'Strategi dan Bisnis', fn: 'Hubungan Pelanggan', competency: 'Customer Service Orientation', organizer: 'Group Pengelolaan SDM' },
};

export const LEGACY_JOB_FAMILY = {
  'Operasional Pelabuhan': 'Operasi Terminal',
  'Teknik dan Pemeliharaan': 'Teknik',
  Keuangan: 'Keuangan',
  'SDM dan Umum': 'Sumber Daya Manusia',
  'Teknologi Informasi': 'Teknologi Informasi dan ICT',
  Komersial: 'Strategi dan Bisnis',
};

export const LEGACY_JOB_FUNCTION = {
  'Operator Alat Berat': 'Pengelolaan Peralatan',
  'Supervisor Operasional': 'Pelayanan Terminal Peti kemas',
  'Staf K3': 'Pengelolaan K3L',
  'Teknisi Mekanik': 'Teknik Mesin',
  'Staf SDM': 'Pengelolaan SDM',
  'Analis Keuangan': 'Pengelolaan Keuangan',
  'Pengembang Aplikasi': 'Pengembangan teknologi sistem informasi',
  'Account Manager': 'Hubungan Pelanggan',
};

export const LEGACY_COMPETENCY = {
  'K3 Pelabuhan': 'Health and Safety Management System',
  'K3 Lingkungan': 'International Safety Management',
  'Operasional Alat Berat': 'Material Handling Equipment',
  'Pelayanan Pelanggan': 'Customer Service Orientation',
  Kepemimpinan: 'Empowering & Developing Others',
  'Manajemen Risiko': 'Operational Risk Management',
  'Digitalisasi Pelabuhan': 'Technology Literacy',
  'Keuangan dan Anggaran': 'Financial Planning & Control',
  'Komunikasi Efektif': 'Relationship Building',
};
