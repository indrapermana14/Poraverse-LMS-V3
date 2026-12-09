// Data contoh Manajemen Kompetensi (catatan user 2026-12-09).
// Nama kompetensi dari tb_competency (lihat orgData.js). Kode, kelompok,
// indikator, dan pemetaan ke fungsi jabatan adalah data contoh: pemetaan
// kompetensi ↔ fungsi jabatan belum ada di LMS lama (usulan tabel baru
// tb_lms_v3_competency_job_function).

// Klasifikasi mengikuti tb_competency.klasifikasi di LMS lama.
export const CLASSIFICATIONS = [
  { value: 'Inti', label: 'Inti', color: 'blue', hint: 'Perilaku yang diharapkan dari semua pegawai' },
  { value: 'Kepemimpinan', label: 'Kepemimpinan', color: 'grape', hint: 'Untuk pegawai yang memimpin tim' },
  { value: 'Teknis Generik', label: 'Teknis Generik', color: 'teal', hint: 'Keahlian teknis yang dipakai beberapa fungsi' },
  { value: 'Teknis Spesifik', label: 'Teknis Spesifik', color: 'orange', hint: 'Keahlian teknis khas satu bidang' },
];
// Kompetensi umum: pilihan "Semua fungsi jabatan" aktif sebagai bawaan.
export const GENERAL_CLASSIFICATIONS = ['Inti', 'Kepemimpinan'];

// Lima level indikator seperti tb_competency (entry_indicator … expert_indicator).
export const LEVELS = [
  { key: 'entry', label: 'Entry' },
  { key: 'basic', label: 'Basic' },
  { key: 'intermediate', label: 'Intermediate' },
  { key: 'advance', label: 'Advance' },
  { key: 'expert', label: 'Expert' },
];

const AT = '2026-10-20T09:00:00';
const g = (id, name, classification, description) => ({ id, name, classification, description, createdAt: AT });

export function buildCompetencyGroups() {
  return [
    g('kg1', 'Nilai dan Perilaku Inti', 'Inti', 'Perilaku kerja yang diharapkan dari seluruh insan Pelindo.'),
    g('kg2', 'Memimpin Orang dan Perubahan', 'Kepemimpinan', 'Kemampuan mengarahkan, mengembangkan tim, dan memimpin perubahan.'),
    g('kg3', 'Tata Kelola, Risiko, dan Mutu', 'Teknis Generik', 'Pengelolaan risiko, mutu, dan pengendalian.'),
    g('kg4', 'Keuangan', 'Teknis Generik', 'Perencanaan dan pengendalian keuangan.'),
    g('kg5', 'Teknologi Informasi', 'Teknis Generik', 'Pemanfaatan dan pengelolaan teknologi informasi.'),
    g('kg6', 'Keselamatan dan K3', 'Teknis Spesifik', 'Keselamatan kerja di pelabuhan dan kapal.'),
    g('kg7', 'Operasi Pelabuhan', 'Teknis Spesifik', 'Bongkar muat, peralatan, dan pelayanan terminal.'),
    g('kg8', 'Komersial dan Data Bisnis', 'Teknis Spesifik', 'Tarif, pelanggan, dan analisis data bisnis.'),
  ];
}

const ind = (entry, basic, intermediate, advance, expert) => ({ entry, basic, intermediate, advance, expert });
const NO_IND = ind('', '', '', '', '');
const c = (id, code, name, classification, groupId, description, mapping, indicators = NO_IND) => ({
  id,
  code,
  name,
  classification,
  groupId,
  description,
  allFunctions: mapping === 'ALL',
  functions: mapping === 'ALL' ? [] : mapping,
  indicators,
  archived: false,
  createdAt: AT,
  updatedAt: AT,
  updatedBy: 'Admin Corpu Pusat',
});

export function buildCompetencies() {
  return [
    c('cp1', 'KI-01', 'Customer Service Orientation', 'Inti', 'kg1', 'Memahami dan memenuhi kebutuhan pelanggan internal maupun eksternal secara proaktif.', 'ALL',
      ind('Melayani permintaan pelanggan sesuai prosedur.', 'Menanggapi keluhan pelanggan dengan cepat dan sopan.', 'Mengantisipasi kebutuhan pelanggan sebelum diminta.', 'Merancang perbaikan layanan dari masukan pelanggan.', 'Membangun budaya layanan pelanggan di unit kerja.')),
    c('cp2', 'KI-02', 'Relationship Building', 'Inti', 'kg1', 'Membangun dan menjaga hubungan kerja yang saling menguntungkan.', 'ALL'),
    c('cp3', 'KI-03', 'Achievement Orientation', 'Inti', 'kg1', 'Bekerja dengan target yang jelas dan berusaha melampaui standar.', 'ALL'),
    c('cp4', 'KK-01', 'Empowering & Developing Others', 'Kepemimpinan', 'kg2', 'Mendorong anggota tim berkembang lewat delegasi, umpan balik, dan pembelajaran.', 'ALL',
      ind('Membagikan pengetahuan kerja kepada rekan.', 'Memberi umpan balik yang membangun.', 'Mendelegasikan tugas sesuai kemampuan anggota tim.', 'Menyusun rencana pengembangan anggota tim.', 'Membangun sistem pengembangan talenta di organisasi.')),
    c('cp5', 'KK-02', 'Managing Change', 'Kepemimpinan', 'kg2', 'Memimpin dan mendukung perubahan organisasi agar diterima tim.', 'ALL'),
    c('cp6', 'TG-01', 'Operational Risk Management', 'Teknis Generik', 'kg3', 'Mengenali, menilai, dan mengendalikan risiko operasional.', ['Manajemen Risiko', 'Pengendalian Internal'],
      ind('Mengenali risiko di pekerjaan sehari-hari.', 'Mencatat risiko di register risiko unit.', 'Menilai dampak dan kemungkinan risiko.', 'Merancang mitigasi risiko lintas unit.', 'Menetapkan kerangka manajemen risiko perusahaan.')),
    c('cp7', 'TG-02', 'Quality Management', 'Teknis Generik', 'kg3', 'Menerapkan sistem manajemen mutu dan perbaikan berkelanjutan.', ['Manajemen Mutu']),
    c('cp8', 'TG-03', 'Financial Planning & Control', 'Teknis Generik', 'kg4', 'Menyusun anggaran serta mengendalikan realisasi keuangan.', ['Pengelolaan Keuangan', 'Anggaran', 'Akuntansi']),
    c('cp9', 'TG-04', 'Technology Literacy', 'Teknis Generik', 'kg5', 'Memanfaatkan teknologi informasi untuk mendukung pekerjaan.', ['Sistem Informasi dan Komunikasi', 'Pengembangan teknologi sistem informasi', 'IT Security']),
    c('cp10', 'TS-01', 'Health and Safety Management System', 'Teknis Spesifik', 'kg6', 'Menerapkan sistem manajemen K3 di lingkungan pelabuhan.', ['Pengelolaan K3L'],
      ind('Mematuhi rambu dan APD di area kerja.', 'Melaporkan kondisi tidak aman.', 'Melakukan inspeksi K3 rutin.', 'Menyusun program K3 unit.', 'Menetapkan standar SMK3 perusahaan.')),
    c('cp11', 'TS-02', 'International Safety Management', 'Teknis Spesifik', 'kg6', 'Menerapkan ISM Code untuk keselamatan operasi kapal.', ['Pelayanan Kapal', 'Penundaan', 'Pemanduan']),
    c('cp12', 'TS-03', 'Material Handling Equipment', 'Teknis Spesifik', 'kg7', 'Mengoperasikan dan mengelola peralatan bongkar muat.', ['Pengelolaan Peralatan', 'Pelayanan Terminal Peti kemas', 'Pelayanan Terminal Non Peti kemas']),
    c('cp13', 'TS-04', 'Container Loading and Unloading Administration', 'Teknis Spesifik', 'kg7', 'Mengelola administrasi bongkar muat peti kemas.', ['Pelayanan Terminal Peti kemas']),
    c('cp14', 'TS-05', 'Tariff Management', 'Teknis Spesifik', 'kg8', 'Menyusun dan menerapkan tarif layanan pelabuhan.', ['Komersial', 'Hubungan Pelanggan']),
    // Sengaja belum dipetakan, supaya contoh penanda "Belum dipetakan" terlihat.
    c('cp15', 'TS-06', 'Pengelolaan Business Intelligence', 'Teknis Spesifik', 'kg8', 'Mengolah data bisnis menjadi informasi untuk pengambilan keputusan.', []),
  ];
}
