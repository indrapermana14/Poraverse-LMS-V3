// Pilihan atribut kelas mengikuti LMS lama (langkah Atribut Kelas di
// lms-v2-frontend). Jumlah pegawai per grup dan jabatan adalah data contoh.
import { COMPETENCIES, RUMPUN_JABATAN, RUMPUN_NAMES } from './orgData';

// Keputusan user 2026-12-28: "Kategori kelas" lama menjadi Jenis kelas, dan Kategori
// kelas berisi lima pilihan baru. Satu kelas satu kategori. Daftar ini susunan kedua di
// hari yang sama: General dan IDP Program menjadi Individual Development Program,
// Fundamental menjadi Corporate Foundation, dan Functional ditambahkan.
export const CLASS_CATEGORIES = [
  { value: 'foundation', label: 'Corporate Foundation' },
  { value: 'leadership', label: 'Leadership' },
  { value: 'business', label: 'Business & Operational' },
  { value: 'functional', label: 'Functional' },
  { value: 'idp', label: 'Individual Development Program' },
];
// Nama pilihan sebelumnya, untuk data lama dan template impor yang sudah diunduh.
export const CATEGORY_NOW = { general: 'idp', fundamental: 'foundation', 'idp program': 'idp' };
// Kategori dipakai di layar peserta, atasan, dan admin sejak Tahap 3 MoM 23 Desember
// (docs/decisions/2026-12-28-kategori-kelas-di-layar-peserta.md). Warna dipakai grafik.
export const CATEGORY_COLOR = { foundation: '#12B886', leadership: '#7048E8', business: '#FD7E14', functional: '#0B5FA5', idp: '#E64980', none: '#98A2B3' };
export const NO_CATEGORY = 'none';
const CATEGORY_NAME = Object.fromEntries(CLASS_CATEGORIES.map((c) => [c.value, c.label]));
// Kunci kategori sebuah kelas; nama lama ikut dikenali, kelas tanpa kategori menjadi NO_CATEGORY.
export const categoryKey = (v) => (CATEGORY_NAME[v] ? v : CATEGORY_NOW[v] || NO_CATEGORY);
export const categoryLabel = (v) => CATEGORY_NAME[categoryKey(v)] || 'Tanpa kategori';
// Kategori sebuah kursus = kategori kelas-kelasnya, tanpa kembar, menurut urutan CLASS_CATEGORIES.
export const courseCategories = (course) => {
  const have = new Set((course?.classes || []).map((k) => categoryKey(k.category)));
  return CLASS_CATEGORIES.map((c) => c.value).filter((v) => have.has(v));
};

export const CLASS_KINDS = [
  { value: 'pelatihan', label: 'Pelatihan' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'sertifikasi', label: 'Sertifikasi' },
];

export const CLASS_TYPES = [
  { value: 'internal', label: 'Internal' },
  { value: 'external', label: 'Eksternal' },
];

export const DIFFICULTIES = [
  { value: 'basic', label: 'Basic' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export const PAYMENT_METHODS = {
  IW: { label: 'Individual Wallet', hint: 'Dibayar peserta dari wallet pribadinya. Langsung terdaftar selama saldonya cukup, tanpa persetujuan admin.' },
  CW: { label: 'Corporate Wallet', hint: 'Kelas penugasan yang ditanggung perusahaan induk, PT Pelabuhan Indonesia (Persero). Wajib ada Target Wajib Kelas; harga Subcon dan katalog Rp 0.' },
  GW: { label: 'Group Wallet', hint: 'Ditanggung Group di Kantor Pusat PT Pelabuhan Indonesia (Persero) pemilik wallet. Target Wajib Kelas tidak wajib; pendaftaran disetujui Admin Wallet Corpu Pusat lalu Admin Corpu.' },
  EW: { label: 'Entitas Wallet', hint: 'Ditanggung anak perusahaan pemilik wallet dan hanya untuk pegawainya. Target Wajib Kelas tidak wajib; pendaftaran disetujui atasan peserta lalu Admin Corpu entitas itu.' },
};
// Group dan Entitas Wallet memakai aturan kelas yang sama: peserta mendaftar
// sendiri dan menunggu persetujuan (keputusan user 2026-12-15).
export const needsEnrollApproval = (method) => method === 'GW' || method === 'EW';

export const EVAL_LEVELS = [
  { value: '', label: 'Tidak ada' },
  { value: '1', label: 'Level 1' },
  { value: '2', label: 'Level 2' },
  { value: '3', label: 'Level 3' },
  { value: '4', label: 'Level 4' },
];
export const EVAL_STAGES = [
  { value: '1', label: '1 tahap' },
  { value: '2', label: '2 tahap' },
  { value: '3', label: '3 tahap' },
];
export const EVAL_PERIODS = [
  { value: '1', label: '1 bulan' },
  { value: '2', label: '2 bulan' },
  { value: '3', label: '3 bulan' },
  { value: '4', label: '4 bulan' },
];

// Nama asli dari database (tb_competency, tb_jobfam, tb_job_function); lihat orgData.js.
export const COMPETENCY_OPTIONS = COMPETENCIES;

export const JOB_FAMILIES = RUMPUN_NAMES;

export const JOB_FUNCTIONS = RUMPUN_JABATAN.flatMap((r) => r.functions.map((f) => ({ value: f, label: f, group: r.name })));

// Target Wajib Kelas: grup (unit kerja) dan jabatan, dengan jumlah pegawai.
export const TARGET_GROUPS = [
  { value: 'Kantor Pusat', count: 64 },
  { value: 'Regional 1 Belawan', count: 38 },
  { value: 'Regional 2 Tanjung Priok', count: 52 },
  { value: 'Regional 3 Tanjung Perak', count: 45 },
  { value: 'Regional 4 Makassar', count: 31 },
];
// Group di Kantor Pusat PT Pelabuhan Indonesia (unit yang dipimpin Group Head), pemilik
// Group Wallet (catatan user 2026-12-15). Data contoh: belum ada sumber daftar group.
export const HO_GROUPS = ['Pengelolaan SDM', 'Teknologi Informasi', 'Keuangan Korporat', 'Operasi dan Komersial', 'Hukum dan Kepatuhan'].map((value) => ({ value, label: value }));
export const TARGET_POSITIONS = [
  { value: 'Operator Alat Berat', count: 86 },
  { value: 'Supervisor Operasional', count: 24 },
  { value: 'Staf K3', count: 18 },
  { value: 'Teknisi Mekanik', count: 40 },
  { value: 'Staf SDM', count: 15 },
];

// Jabatan pegawai di direktori contoh (untuk mencocokkan target jabatan).
export const PERSON_POSITION = {
  'u-peserta': 'Staf K3',
  p1: 'Operator Alat Berat',
  p2: 'Supervisor Operasional',
  p3: 'Staf SDM',
  p4: 'Operator Alat Berat',
  p5: 'Teknisi Mekanik',
  d1: 'Supervisor Operasional',
  d2: 'Staf K3',
  d3: 'Teknisi Mekanik',
  d4: 'Staf SDM',
};

export const IMAGE_LIMIT = { count: 3, bytes: 2 * 1024 * 1024, types: ['image/jpeg', 'image/png'] };
export const DOC_LIMIT = {
  count: 3,
  bytes: 10 * 1024 * 1024,
  types: [
    'image/jpeg',
    'image/png',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ],
};

export const emptyTarget = () => ({ individuals: [], groups: [], positions: [] });

export function targetCount(target) {
  if (!target) return 0;
  const sum = (list, ref) => (list || []).reduce((s, v) => s + (ref.find((x) => x.value === v)?.count || 0), 0);
  return (target.individuals || []).length + sum(target.groups, TARGET_GROUPS) + sum(target.positions, TARGET_POSITIONS);
}
export const hasTarget = (cls) => targetCount(cls?.target) > 0;

// Apakah pegawai (dari direktori) termasuk Target Wajib Kelas.
export function isTargeted(cls, person) {
  const t = cls?.target;
  if (!t || !person) return false;
  return (
    (t.individuals || []).includes(person.id) ||
    (t.groups || []).includes(person.org) ||
    (t.positions || []).includes(PERSON_POSITION[person.id])
  );
}

export const labelOf = (list, value) => list.find((x) => x.value === value)?.label || '';

// ---- Harga Vendor (Corporate/Group Wallet), mengikuti tabel item LMS lama ----
export const VENDOR_PRICE_CATEGORIES = [
  { value: 'academicHonor', label: 'Akademik · Honor trainer', group: 'academic' },
  { value: 'academicTransport', label: 'Akademik · Transport trainer', group: 'academic' },
  { value: 'pendukungMateri', label: 'Pendukung · Materi dan modul', group: 'support' },
  { value: 'pendukungLainnya', label: 'Pendukung · Lainnya', group: 'support' },
  { value: 'akomodasiPenginapan', label: 'Akomodasi · Penginapan', group: 'accommodation' },
  { value: 'akomodasiKonsumsi', label: 'Akomodasi · Konsumsi', group: 'accommodation' },
];
export const VENDOR_PRICE_UNITS = ['Orang', 'Sesi', 'Hari', 'Jam', 'Paket', 'Malam', 'Kali'].map((u) => ({ value: u, label: u }));
// Katalog item Vendor (data contoh) untuk pencarian di mode Manual.
export const VENDOR_PRICE_ITEMS = [
  { item: 'Honor trainer Pelindo Group', category: 'academicHonor', unit1: 'Orang', unit2: 'Sesi', unitPrice: 1500000 },
  { item: 'Honor trainer eksternal', category: 'academicHonor', unit1: 'Orang', unit2: 'Sesi', unitPrice: 2500000 },
  { item: 'Transport lokal trainer', category: 'academicTransport', unit1: 'Orang', unit2: 'Kali', unitPrice: 350000 },
  { item: 'Modul cetak peserta', category: 'pendukungMateri', unit1: 'Orang', unit2: 'Paket', unitPrice: 75000 },
  { item: 'Sewa ruang pelatihan', category: 'pendukungLainnya', unit1: 'Hari', unit2: '', unitPrice: 2000000 },
  { item: 'Penginapan peserta', category: 'akomodasiPenginapan', unit1: 'Orang', unit2: 'Malam', unitPrice: 650000 },
  { item: 'Konsumsi rapat', category: 'akomodasiKonsumsi', unit1: 'Orang', unit2: 'Hari', unitPrice: 120000 },
];
const vpGroup = (cat) => VENDOR_PRICE_CATEGORIES.find((c) => c.value === cat)?.group || 'other';
export const vendorItemTotal = (r) =>
  (Number(r.batches) || 0) * (Number(r.qty1) || 0) * (Number(r.qty2) || 0) * (Number(r.unitPrice) || 0) * (1 + (Number(r.tax) || 0) / 100);
export function vendorPriceTotals(rows = [], feePercent = 0) {
  const sum = (g) => rows.filter((r) => vpGroup(r.category) === g).reduce((s, r) => s + vendorItemTotal(r), 0);
  const academic = sum('academic');
  const fee = academic * ((Number(feePercent) || 0) / 100);
  const support = sum('support');
  const accommodation = sum('accommodation');
  return { academic, fee, support, accommodation, grand: academic + fee + support + accommodation };
}
// Harga Vendor diisi sendiri (import/manual) bila dibayar Corporate/Group Wallet.
export const vendorPriceEditable = (cls) => ['CW', 'GW', 'EW'].includes(cls?.paymentMethod);
