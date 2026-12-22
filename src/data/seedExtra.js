// Data contoh modul Sertifikat, Trainer (keahlian), dan Assessment.
// Mandiri (tanpa impor dari seed.js) supaya tidak terjadi impor melingkar.
// Acuan perilaku: prototype Vercel (Enhancement-LMS-V2-Nextjs) — ditulis ulang.

// ---------- Template sertifikat ----------

import { convertLegacyDesign, createDefaultDesign, toQrSignatureDesign } from './certDesign';

export const PAGE_SIZES = {
  A4: { label: 'A4 (210 × 297 mm)', w: 1123, h: 794 },
  LETTER: { label: 'Letter (216 × 279 mm)', w: 1056, h: 816 },
};

export function pageSize(orientation, size) {
  const p = PAGE_SIZES[size] || PAGE_SIZES.A4;
  return orientation === 'PORTRAIT' ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
}

// Kategori template (catatan user 2026-12-10: hanya tiga). `certType` = jenis sertifikat
// kelas yang boleh memakainya; `certName` = jenis yang tercetak di sertifikat.
export const TEMPLATE_CATEGORIES = {
  kehadiran: { label: 'Kehadiran', certName: 'Sertifikat Kehadiran', certType: 'attendance' },
  kelulusan: { label: 'Kelulusan', certName: 'Sertifikat Kelulusan', certType: 'completion' },
  sertifikasi: { label: 'Sertifikasi', certName: 'Sertifikat Kompetensi', certType: 'completion' },
};
// Kategori lama → kategori sekarang. Pelatihan tidak ada di sini karena dipecah menjadi
// template Kehadiran dan Kelulusan (lihat splitOldTemplates di seed.js).
export const OLD_TEMPLATE_CATEGORY = { webinar: 'kehadiran', kompetensi: 'sertifikasi' };

export const SIGNER_PRESETS = [
  { id: 'sg1', name: 'Ir. Hendra Wijaya, M.T.', title: 'Kepala Pelindo Corporate University', heading: 'PELINDO CORPORATE UNIVERSITY' },
  { id: 'sg2', name: 'Dr. Ratna Kusumawati, M.M.', title: 'Direktur SDM', heading: 'PT PELABUHAN INDONESIA (PERSERO)' },
  { id: 'sg3', name: 'Robert Santoso Ibrahim', title: 'Manager Trainer', heading: 'PELINDO CORPORATE UNIVERSITY' },
  { id: 'sg4', name: 'Andi Pratama, S.T.', title: 'Manager Pendidikan dan Pelatihan', heading: 'PT PELINDO MULTI TERMINAL' },
];
const SIGNER_NIPP = { sg1: '100342', sg2: '100118', sg3: '102771', sg4: '103905' };

export const CERT_VARIABLES = [
  { key: 'nama_peserta', label: 'Nama peserta', sample: 'Dewi Anggraini' },
  { key: 'nipp', label: 'NIPP', sample: '118734' },
  { key: 'nama_kursus', label: 'Nama kursus', sample: 'Dasar Keselamatan Kerja Pelabuhan' },
  { key: 'nama_kelas', label: 'Nama kelas', sample: 'Batch 1 · Mandiri' },
  { key: 'jenis_sertifikat', label: 'Jenis sertifikat', sample: 'Sertifikat Kelulusan' },
  { key: 'nomor_sertifikat', label: 'Nomor sertifikat', sample: 'SERT/KL/2026/00812' },
  { key: 'tanggal_terbit', label: 'Tanggal terbit', sample: '20 November 2026' },
  { key: 'tanggal_berakhir', label: 'Tanggal berakhir', sample: '20 November 2030' },
  { key: 'learning_hours', label: 'Learning Hours', sample: '3 jam' },
  { key: 'nama_penandatangan', label: 'Nama penandatangan', sample: 'Ir. Hendra Wijaya, M.T.' },
  { key: 'jabatan_penandatangan', label: 'Jabatan penandatangan', sample: 'Kepala Pelindo Corporate University' },
  { key: 'instansi_penandatangan', label: 'Instansi penandatangan', sample: 'PELINDO CORPORATE UNIVERSITY' },
];

const THEMES = [
  { bg: '#FFFFFF', accent: '#0B5FA5', soft: '#EAF3FB', ink: '#1F2937' },
  { bg: '#FFFDF7', accent: '#8A6A1F', soft: '#F7EFD9', ink: '#2B2416' },
  { bg: '#FFFFFF', accent: '#0E7C66', soft: '#E3F6F0', ink: '#1F2937' },
  { bg: '#F7F9FC', accent: '#3F3A8F', soft: '#ECEBFA', ink: '#1F2937' },
];

let elSeq = 0;
const el = (type, props) => ({ id: `el${++elSeq}`, type, x: 0, y: 0, w: 200, h: 40, rotation: 0, opacity: 1, ...props });

// Desain versi lama (sebelum editor komponen). Template contoh tetap memakai
// susunan ini lalu dikonversi ke format baru (keputusan: konversi otomatis).
function legacyDesign({ title = 'SERTIFIKAT', orientation = 'LANDSCAPE', size = 'A4', theme = 0 } = {}) {
  const { w, h } = pageSize(orientation, size);
  const t = THEMES[theme % THEMES.length];
  const cx = (width) => Math.round((w - width) / 2);
  const portrait = orientation === 'PORTRAIT';
  const y = (v) => Math.round(v * (h / 794));
  return {
    bgColor: t.bg,
    bgImage: null,
    elements: [
      el('rect', { name: 'Bingkai luar', x: 24, y: 24, w: w - 48, h: h - 48, fill: 'transparent', stroke: t.accent, strokeWidth: 6, cornerRadius: 4 }),
      el('rect', { name: 'Bingkai dalam', x: 40, y: 40, w: w - 80, h: h - 80, fill: 'transparent', stroke: t.accent, strokeWidth: 1.5, cornerRadius: 2 }),
      el('logo', { name: 'Logo', x: 64, y: 60, w: 150, h: 48, fill: t.accent }),
      el('text', { name: 'Judul', x: cx(700), y: y(130), w: 700, h: 70, text: title, fontSize: portrait ? 44 : 56, fontStyle: 'bold', fill: t.accent, align: 'center', fontFamily: 'Georgia', letterSpacing: 6 }),
      el('text', { name: 'Jenis sertifikat', x: cx(700), y: y(205), w: 700, h: 30, text: '{{jenis_sertifikat}}', fontSize: 20, fontStyle: 'normal', fill: t.ink, align: 'center', fontFamily: 'Inter', letterSpacing: 2 }),
      el('text', { name: 'Pengantar', x: cx(700), y: y(268), w: 700, h: 26, text: 'Diberikan kepada', fontSize: 18, fontStyle: 'italic', fill: t.ink, align: 'center', fontFamily: 'Georgia' }),
      el('text', { name: 'Nama peserta', x: cx(800), y: y(300), w: 800, h: 60, text: '{{nama_peserta}}', fontSize: 44, fontStyle: 'bold', fill: t.ink, align: 'center', fontFamily: 'Georgia' }),
      el('line', { name: 'Garis nama', x: cx(520), y: y(366), w: 520, h: 2, stroke: t.accent, strokeWidth: 2 }),
      el('text', { name: 'NIPP', x: cx(500), y: y(376), w: 500, h: 24, text: 'NIPP {{nipp}}', fontSize: 16, fontStyle: 'normal', fill: t.ink, align: 'center', fontFamily: 'Inter' }),
      el('text', { name: 'Keterangan', x: cx(820), y: y(418), w: 820, h: 56, text: 'atas keikutsertaannya dalam {{nama_kursus}} ({{nama_kelas}})\nyang diselenggarakan pada {{tanggal_terbit}}', fontSize: 17, fontStyle: 'normal', fill: t.ink, align: 'center', fontFamily: 'Inter', lineHeight: 1.5 }),
      el('text', { name: 'Instansi penandatangan', x: cx(420), y: y(520), w: 420, h: 24, text: '{{instansi_penandatangan}}', fontSize: 14, fontStyle: 'bold', fill: t.ink, align: 'center', fontFamily: 'Inter' }),
      el('signature', { name: 'Tanda tangan', x: cx(220), y: y(548), w: 220, h: 80, src: null, fill: t.ink }),
      el('text', { name: 'Nama penandatangan', x: cx(420), y: y(632), w: 420, h: 24, text: '{{nama_penandatangan}}', fontSize: 16, fontStyle: 'bold', fill: t.ink, align: 'center', fontFamily: 'Inter' }),
      el('text', { name: 'Jabatan penandatangan', x: cx(420), y: y(656), w: 420, h: 22, text: '{{jabatan_penandatangan}}', fontSize: 14, fontStyle: 'normal', fill: t.ink, align: 'center', fontFamily: 'Inter' }),
      el('qr', { name: 'QR verifikasi', x: w - 170, y: h - 180, w: 100, h: 100, fill: t.ink }),
      el('text', { name: 'Nomor', x: 70, y: h - 104, w: 380, h: 20, text: 'No. {{nomor_sertifikat}}', fontSize: 13, fontStyle: 'normal', fill: t.ink, align: 'left', fontFamily: 'Inter' }),
      el('text', { name: 'Masa berlaku', x: 70, y: h - 82, w: 380, h: 20, text: 'Berlaku hingga {{tanggal_berakhir}}', fontSize: 13, fontStyle: 'normal', fill: t.ink, align: 'left', fontFamily: 'Inter' }),
    ],
  };
}

const template = (id, props) => {
  const orientation = props.orientation || 'LANDSCAPE';
  const size = props.size || 'A4';
  const signer = SIGNER_PRESETS.find((s) => s.id === (props.signerPresetId || 'sg1'));
  return {
    id,
    ownerType: 'corpu',
    ownerVendorId: null,
    entityId: 'e0',
    status: 'ACTIVE',
    orientation,
    size,
    margin: { top: 15, right: 15, bottom: 15, left: 15 },
    validity: { lifetime: false, value: 4, unit: 'YEAR' },
    signer: { mode: 'preset', presetId: signer.id, name: signer.name, nipp: SIGNER_NIPP[signer.id] || '', title: signer.title, heading: signer.heading },
    updatedAt: '2026-10-18T10:00:00',
    updatedBy: 'Admin Corpu',
    ...props,
    design: toQrSignatureDesign(convertLegacyDesign(legacyDesign({ title: props.designTitle || 'SERTIFIKAT', orientation, size, theme: props.theme || 0 })), { orientation, size }),
  };
};

export function buildCertTemplates() {
  elSeq = 0;
  return [
    template('tpl1', { isDefault: true, title: 'Kehadiran Standar Corpu', desc: 'Sertifikat kehadiran untuk semua kelas Corporate University.', category: 'kehadiran', theme: 0, validity: { lifetime: true, value: 0, unit: 'YEAR' } }),
    template('tpl2', { isDefault: true, title: 'Kelulusan Standar Corpu', desc: 'Sertifikat kelulusan kelas dengan post-test.', category: 'kelulusan', theme: 1, designTitle: 'SERTIFIKAT KELULUSAN' }),
    template('tpl3', { title: 'Kompetensi Operasional', desc: 'Sertifikat uji kompetensi alat dan operasi terminal, berlaku 4 tahun.', category: 'sertifikasi', theme: 2, signerPresetId: 'sg2', designTitle: 'SERTIFIKAT KOMPETENSI' }),
    template('tpl4', { title: 'Webinar Corpu', desc: 'Sertifikat webinar dan sharing session.', category: 'kehadiran', theme: 3, validity: { lifetime: true, value: 0, unit: 'YEAR' } }),
    template('tpl5', { title: 'Pelatihan Lama 2024', desc: 'Desain lama, tidak dipakai lagi.', category: 'kehadiran', theme: 0, status: 'INACTIVE', updatedAt: '2024-12-02T10:00:00' }),
    template('tpl5-lulus', { title: 'Pelatihan Lama 2024 (Kelulusan)', desc: 'Desain lama, tidak dipakai lagi.', category: 'kelulusan', theme: 0, status: 'INACTIVE', updatedAt: '2024-12-02T10:00:00' }),
    template('tpl6', { title: 'Kelulusan PMLI', desc: 'Template milik Vendor untuk kelas yang diselenggarakan Vendor.', category: 'kelulusan', theme: 2, ownerType: 'vendor', ownerVendorId: 'v1', entityId: 'e1', signerPresetId: 'sg4', updatedBy: 'Vendor', designTitle: 'SERTIFIKAT KELULUSAN' }),
  ];
}

// ---------- Database sertifikat (kanal di luar kelas prototype) ----------

export const CERT_CHANNELS = {
  LMS: { label: 'LMS Portaverse', note: 'Internal', color: 'pelindo' },
  SAP: { label: 'SAP', note: 'Kepegawaian', color: 'grape' },
  EKSTERNAL: { label: 'Unggahan pegawai', note: 'Luar LMS', color: 'gray' },
  // UAT sertifikat: sertifikat keahlian (BNSP/LSP) dari kelas Portaverse yang dibiayai
  // kantor, diunggah peserta, Vendor, atau Admin Corpu.
  KEAHLIAN: { label: 'Sertifikat keahlian', note: 'BNSP/LSP', color: 'orange' },
  // Kursus Qubisa: sertifikat diterbitkan Qubisa, LMS hanya menyimpan (keputusan user 2026-12-10).
  QUBISA: { label: 'Qubisa', note: 'Dibuat oleh Qubisa', color: 'violet' },
};

const rec = (id, p) => ({
  id,
  number: `SERT/${p.source}/${(p.issuedAt || '2026').slice(0, 4)}/${id.toUpperCase()}`,
  className: '',
  templateId: null,
  verification: null,
  ...p,
});

export function buildCertRecords() {
  return [
    rec('cr1', { ownerId: 'p1', name: 'Andi Saputra', nipp: '115320', entityId: 'e1', title: 'Dasar Keselamatan Kerja Pelabuhan', className: 'Kelas mandiri — sepanjang triwulan', kind: 'Kelulusan kursus', source: 'LMS', issuedAt: '2026-09-18', expiresAt: '2030-09-18', templateId: 'tpl2' }),
    rec('cr2', { ownerId: 'p3', name: 'Rizky Pratama', nipp: '117251', entityId: 'e0', title: 'Kepemimpinan Lini Pertama', className: 'Batch Oktober', kind: 'Kehadiran', source: 'LMS', issuedAt: '2026-10-30', expiresAt: null, templateId: 'tpl1' }),
    rec('cr3', { ownerId: 'p4', name: 'Melati Kurnia', nipp: '119012', entityId: 'e1', title: 'Operasional Terminal Peti Kemas', className: 'Batch 1', kind: 'Kelulusan kursus', source: 'LMS', issuedAt: '2026-07-12', expiresAt: '2030-07-12', templateId: 'tpl6' }),
    rec('cr4', { ownerId: 'x1', name: 'Hendra Firmawan', nipp: '110023', entityId: 'e2', title: 'Operator Rubber Tyred Gantry (RTG)', className: 'Kelas Sertifikasi Alat Berat A', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2021-12-20', expiresAt: '2025-12-20', issuer: 'BNSP' }),
    rec('cr5', { ownerId: 'x2', name: 'Siti Rahmawati', nipp: '108841', entityId: 'e4', title: 'Basic Safety Training Maritime (BST)', className: 'Angkatan IV', kind: 'Kehadiran', source: 'SAP', issuedAt: '2026-03-02', expiresAt: '2031-03-02', issuer: 'PT PMLI' }),
    rec('cr6', { ownerId: 'x3', name: 'Agus Salim', nipp: '106620', entityId: 'e2', title: 'Signalman dan Rigger Pelabuhan', className: 'Batch 5', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2022-12-14', expiresAt: '2026-12-14', issuer: 'BNSP' }),
    rec('cr7', { ownerId: 'x4', name: 'Wulan Sari', nipp: '113902', entityId: 'e3', title: 'Port Strategy dan Modern Logistics', className: 'Batch 3 Executive', kind: 'Kelulusan kursus', source: 'SAP', issuedAt: '2024-05-20', expiresAt: '2028-05-20' }),
    rec('cr8', { ownerId: 'x5', name: 'Bayu Nugraha', nipp: '112210', entityId: 'e4', title: 'Pelayanan Kapal dan Pandu Pelabuhan', className: 'Batch 1 Pandu', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2022-12-05', expiresAt: '2026-12-05', issuer: 'Kemenhub' }),
    rec('cr9', { ownerId: 'x6', name: 'Dedi Kurniawan', nipp: '109577', entityId: 'e21', title: 'Ahli K3 Umum', className: '', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2023-02-11', expiresAt: '2026-02-11', issuer: 'Kemnaker' }),
    rec('cr10', { ownerId: 'x7', name: 'Rina Marlina', nipp: '114418', entityId: 'e11', title: 'Webinar Maritime Safety 4.0', className: 'Webinar Series Okt', kind: 'Kehadiran', source: 'SAP', issuedAt: '2026-10-08', expiresAt: null }),
    rec('cr11', { ownerId: 'u-crpu', name: 'Bagus Prasetyo', nipp: '104522', entityId: 'e0', title: 'Asesor Kompetensi', className: '', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2023-06-01', expiresAt: '2026-12-31', issuer: 'BNSP' }),
    rec('cr12', { ownerId: 'u-crpu', name: 'Bagus Prasetyo', nipp: '104522', entityId: 'e0', title: 'Training of Trainers', className: 'Angkatan 2', kind: 'Kelulusan kursus', source: 'LMS', issuedAt: '2026-04-15', expiresAt: '2030-04-15', templateId: 'tpl2' }),
    rec('cr13', { ownerId: 'u-peserta', name: 'Dewi Anggraini', nipp: '118734', entityId: 'e0', title: 'Operator Reach Stacker', className: 'Kelas Sertifikasi Alat Berat B', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2022-12-12', expiresAt: '2026-12-12', issuer: 'BNSP' }),
    rec('cr14', { ownerId: 'u-peserta', name: 'Dewi Anggraini', nipp: '118734', entityId: 'e0', title: 'Kursus Bahasa Inggris Maritim', className: '', kind: 'Pelatihan', source: 'EKSTERNAL', issuedAt: '2025-08-02', expiresAt: null, issuer: 'Lembaga Bahasa Samudra', verification: 'VERIFIED', fileName: 'sertifikat-bahasa-inggris.pdf' }),
  ];
}

// Data yang baru masuk saat sinkronisasi dijalankan (per kanal).
export const SYNC_POOL = [
  { ownerId: 'x8', name: 'Taufik Hidayat', nipp: '111934', entityId: 'e1', title: 'Operator Ship-to-Shore Crane', className: 'Batch 2', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2026-11-03', expiresAt: '2030-11-03', issuer: 'BNSP' },
  { ownerId: 'x9', name: 'Maria Ulfa', nipp: '116602', entityId: 'e3', title: 'Pengelolaan Gudang Logistik', className: '', kind: 'Pelatihan', source: 'SAP', issuedAt: '2026-10-21', expiresAt: null },
  { ownerId: 'x10', name: 'Joko Susilo', nipp: '107788', entityId: 'e2', title: 'Operator Forklift', className: 'Kelas Alat Berat C', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2026-11-01', expiresAt: '2030-11-01', issuer: 'BNSP' },
  { ownerId: 'x11', name: 'Yusuf Maulana', nipp: '118210', entityId: 'e4', title: 'Survival at Sea', className: 'Angkatan V', kind: 'Kehadiran', source: 'SAP', issuedAt: '2026-11-07', expiresAt: '2031-11-07', issuer: 'PT PMLI' },
  { ownerId: 'u-peserta', name: 'Dewi Anggraini', nipp: '118734', entityId: 'e0', title: 'Pertolongan Pertama di Tempat Kerja', className: '', kind: 'Pelatihan', source: 'SAP', issuedAt: '2026-06-18', expiresAt: '2029-06-18', issuer: 'PMI' },
  { ownerId: 'u-peserta', name: 'Dewi Anggraini', nipp: '118734', entityId: 'e0', title: 'Keselamatan Kerja di Ketinggian', className: 'Angkatan 3', kind: 'Uji kompetensi', source: 'SAP', issuedAt: '2025-09-09', expiresAt: '2029-09-09', issuer: 'BNSP' },
];

// ---------- Keahlian trainer ----------
// Angka di contoh lama hanya dipakai untuk mengurutkan keahlian utama, lalu dihapus (trainerSkills.js).

export const SKILL_CATALOG = [
  'Keselamatan dan Kesehatan Kerja',
  'Operasi Terminal',
  'Manajemen Risiko',
  'Kepemimpinan',
  'Komunikasi',
  'Data dan Analitik',
  'Layanan Pelanggan',
  'Kepabeanan',
  'Lingkungan dan Limbah B3',
  'Kemaritiman',
  'Coaching dan Fasilitasi',
  'Digitalisasi',
];

export const TRAINER_PROFILES = {
  t1: { about: 'Manajer operasi terminal dengan 18 tahun pengalaman di terminal peti kemas.', skills: [['Operasi Terminal', 9], ['Kepemimpinan', 7], ['Komunikasi', 7]] },
  t2: { about: 'Ahli K3 madya, aktif menyusun prosedur keselamatan dermaga.', skills: [['Keselamatan dan Kesehatan Kerja', 10], ['Lingkungan dan Limbah B3', 7], ['Coaching dan Fasilitasi', 8]] },
  t3: { about: 'Penyusun kerangka manajemen risiko korporat Pelindo.', skills: [['Manajemen Risiko', 10], ['Data dan Analitik', 7], ['Kepemimpinan', 6]] },
  t4: { skills: [['Lingkungan dan Limbah B3', 10], ['Keselamatan dan Kesehatan Kerja', 8], ['Coaching dan Fasilitasi', 7]] },
  t5: { skills: [['Kepemimpinan', 9], ['Coaching dan Fasilitasi', 9], ['Komunikasi', 8]] },
  t6: { skills: [['Komunikasi', 8], ['Layanan Pelanggan', 8], ['Coaching dan Fasilitasi', 7]] },
  t7: { skills: [['Kepabeanan', 9], ['Operasi Terminal', 6], ['Komunikasi', 6]] },
};

// ---------- Assessment / survei ----------

export const ASSESSMENT_CATEGORIES = [
  'Evaluasi pelatihan',
  'Kepuasan layanan',
  'Budaya kerja AKHLAK',
  'K3 dan keselamatan',
  'Digitalisasi Portaverse',
  'Kemitraan Vendor',
];

export const QUESTION_TYPES = {
  rating: { label: 'Skala rating (1–5)', scoring: true },
  single: { label: 'Pilihan tunggal', scoring: true },
  multi: { label: 'Pilihan ganda (bisa lebih dari satu)', scoring: true },
  short: { label: 'Isian pendek', scoring: false },
  long: { label: 'Isian panjang', scoring: false },
};

export const ASSESSMENT_MODULES = {
  LMS: 'LMS — Learning Management System',
  KMS: 'KMS — Knowledge Management System',
  TMS: 'TMS — Talent Management System',
  PERFORMANCE: 'Performance Management',
  EM: 'EM — Employee Management',
};

// Bentuk visualisasi hasil per pertanyaan.
export const CHART_TYPES = {
  pie: { label: 'Pie Chart', desc: 'Grafik donut / proporsi' },
  bar: { label: 'Bar Chart', desc: 'Grafik batang komparasi' },
  likert: { label: 'Likert Scale', desc: 'Diverging skala sentimen' },
  table: { label: 'Table', desc: 'Tabel rekapitulasi data' },
};
export const defaultChart = (type) => ({ single: 'pie', multi: 'bar', rating: 'bar' })[type] || 'table';
export const chartAllowed = (type, chart) => (type === 'short' || type === 'long' ? chart === 'table' : chart !== 'likert' || type === 'rating');

export const ORGANIZATIONS = ['Kantor Pusat', 'Regional 1 Belawan', 'Regional 2 Tanjung Priok', 'Regional 3 Tanjung Perak', 'Regional 4 Makassar'];

// Direktori pengguna yang bisa dipilih langsung sebagai responden.
export const RESPONDENT_DIRECTORY = [
  { id: 'u-peserta', name: 'Dewi Anggraini', nipp: '118734', entityId: 'e0', org: 'Regional 2 Tanjung Priok', role: 'peserta' },
  { id: 'p1', name: 'Andi Saputra', nipp: '115320', entityId: 'e1', org: 'Regional 1 Belawan', role: 'peserta' },
  { id: 'p2', name: 'Nurul Hidayah', nipp: '116804', entityId: 'e11', org: 'Regional 3 Tanjung Perak', role: 'peserta' },
  { id: 'p3', name: 'Rizky Pratama', nipp: '117251', entityId: 'e0', org: 'Kantor Pusat', role: 'peserta' },
  { id: 'p4', name: 'Melati Kurnia', nipp: '119012', entityId: 'e1', org: 'Regional 1 Belawan', role: 'peserta' },
  { id: 'p5', name: 'Gilang Ramadhan', nipp: '114477', entityId: 'e21', org: 'Regional 3 Tanjung Perak', role: 'peserta' },
  { id: 'd1', name: 'Hendra Saputra', nipp: '110482', entityId: 'e1', org: 'Regional 1 Belawan', role: 'peserta' },
  { id: 'd2', name: 'Maya Lestari', nipp: '112093', entityId: 'e2', org: 'Regional 3 Tanjung Perak', role: 'peserta' },
  { id: 'd3', name: 'Yusuf Rahman', nipp: '109921', entityId: 'e4', org: 'Regional 4 Makassar', role: 'peserta' },
  { id: 'd4', name: 'Sinta Maharani', nipp: '111508', entityId: 'e0', org: 'Kantor Pusat', role: 'peserta' },
  { id: 'u-atasan', name: 'Bambang Sudarsono', nipp: '104410', entityId: 'e0', org: 'Kantor Pusat', role: 'peserta' },
  { id: 'u-vendor', name: 'Rina Kartika (PMLI)', nipp: 'V-0142', entityId: 'e1', org: '-', role: 'vendor' },
  { id: 'u-subcon', name: 'Hendra Wijaya (CV Mitra Materi Edukasi)', nipp: 'S-0031', entityId: 'e1', org: '-', role: 'subcon' },
];

const escapeHtml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Melengkapi assessment versi awal dengan isian baru (banner, modul, grafik, target).
export function upgradeAssessment(a) {
  if (a.module) return false;
  a.module = 'LMS';
  a.initiator = a.initiator || 'Admin Corpu Pusat';
  a.banner = a.banner || null;
  if (a.description && !/<[a-z][\s\S]*>/i.test(a.description)) a.description = `<p>${escapeHtml(a.description)}</p>`;
  a.target = { orgs: [], userIds: [], ...a.target };
  a.questions.forEach((q) => {
    q.chart = q.chart || defaultChart(q.type);
    q.image = q.image || null;
  });
  return true;
}

export const RESPONDENT_ROLES = {
  peserta: 'Pegawai (peserta)',
  vendor: 'Vendor',
  subcon: 'Subcon',
};

const q = (id, type, text, extra = {}) => ({ id, type, text, required: true, options: [], ...extra });
const opts = (...labels) => labels.map((l, i) => ({ id: `o${i + 1}`, label: Array.isArray(l) ? l[0] : l, points: Array.isArray(l) ? l[1] : 0 }));

export function buildAssessments() {
  const list = [
    {
      id: 'as1',
      title: 'Survei Pengalaman Belajar di Portaverse 2026',
      description: 'Bantu kami memperbaiki pengalaman belajar di Portaverse. Survei ini butuh sekitar 5 menit.',
      category: 'Digitalisasi Portaverse',
      color: 0,
      published: true,
      archived: false,
      anonymous: false,
      singleResponse: true,
      entityId: 'e0',
      target: { roles: ['peserta'], entityIds: ['e0', 'e1', 'e11', 'e2', 'e21', 'e3', 'e4'], mandatory: true },
      schedule: { start: '2026-11-01', end: '2026-12-15', reminder: { enabled: true, startBefore: 3, everyDays: 3 } },
      createdAt: '2026-10-28T09:00:00',
      questions: [
        q('q1', 'rating', 'Seberapa mudah Anda menemukan kursus yang sesuai dengan pekerjaan Anda?'),
        q('q2', 'single', 'Perangkat apa yang paling sering Anda pakai untuk belajar?', { options: opts('Laptop kantor', 'Ponsel', 'Komputer pribadi', 'Tablet') }),
        q('q3', 'multi', 'Fitur apa yang paling membantu? (boleh lebih dari satu)', { options: opts('Lanjutkan belajar', 'Leaderboard', 'Sertifikat digital', 'Rekomendasi kursus', 'Usulan kursus') }),
        q('q4', 'rating', 'Seberapa puas Anda dengan kualitas materi kursus?'),
        q('q5', 'long', 'Apa yang perlu kami tingkatkan?', { required: false }),
      ],
    },
    {
      id: 'as2',
      title: 'Asesmen Pemahaman K3 Dermaga',
      description: 'Asesmen singkat untuk memetakan pemahaman K3 pekerja lapangan. Skor dihitung otomatis.',
      category: 'K3 dan keselamatan',
      color: 2,
      published: true,
      archived: false,
      anonymous: false,
      singleResponse: true,
      entityId: 'e0',
      target: { roles: ['peserta'], entityIds: ['e0', 'e1', 'e11'], mandatory: false },
      schedule: { start: '2026-11-05', end: '2026-12-31', reminder: { enabled: false, startBefore: 3, everyDays: 3 } },
      createdAt: '2026-11-02T09:00:00',
      questions: [
        q('q1', 'single', 'Apa langkah pertama saat melihat tumpahan oli di dermaga?', { options: opts(['Lanjutkan pekerjaan', 0], ['Pasang tanda bahaya dan laporkan', 10], ['Bersihkan sendiri tanpa alat', 0]) }),
        q('q2', 'multi', 'APD wajib saat bekerja di area bongkar muat:', { options: opts(['Helm', 4], ['Rompi reflektif', 3], ['Sepatu keselamatan', 3], ['Sandal', 0]) }),
        q('q3', 'single', 'Jarak aman minimal dari alat angkat yang sedang beroperasi:', { options: opts(['1 meter', 0], ['Sesuai garis batas yang ditandai', 10], ['Tidak ada aturan', 0]) }),
        q('q4', 'short', 'Sebutkan satu bahaya yang paling sering Anda temui di area kerja.', { required: false }),
      ],
    },
    {
      id: 'as3',
      title: 'Survei Kepuasan Kemitraan Vendor 2026',
      description: 'Masukan untuk perbaikan proses pengajuan kursus dan penyusunan materi bersama Corpu.',
      category: 'Kemitraan Vendor',
      color: 3,
      published: true,
      archived: false,
      anonymous: true,
      singleResponse: true,
      entityId: 'e0',
      target: { roles: ['vendor', 'subcon'], entityIds: [], mandatory: false },
      schedule: { start: '2026-11-10', end: '2026-12-20', reminder: { enabled: true, startBefore: 3, everyDays: 5 } },
      createdAt: '2026-11-08T09:00:00',
      questions: [
        q('q1', 'rating', 'Seberapa jelas status pengajuan kursus Anda di Portaverse?'),
        q('q2', 'rating', 'Seberapa cepat Admin Corpu memberi keputusan?'),
        q('q3', 'single', 'Tahap mana yang paling memakan waktu?', { options: opts('Mengisi form kursus', 'Menyusun materi', 'Menunggu review', 'Revisi') }),
        q('q4', 'long', 'Saran untuk Corpu', { required: false }),
      ],
    },
    {
      id: 'as4',
      title: 'Evaluasi Program Onboarding Pegawai Baru',
      description: 'Evaluasi program onboarding gelombang September.',
      category: 'Evaluasi pelatihan',
      color: 1,
      published: true,
      archived: false,
      anonymous: false,
      singleResponse: true,
      entityId: 'e1',
      target: { roles: ['peserta'], entityIds: ['e1', 'e11'], mandatory: false },
      schedule: { start: '2026-09-15', end: '2026-10-15', reminder: { enabled: false, startBefore: 3, everyDays: 3 } },
      createdAt: '2026-09-10T09:00:00',
      questions: [
        q('q1', 'rating', 'Seberapa membantu program onboarding untuk memahami pekerjaan Anda?'),
        q('q2', 'single', 'Sesi yang paling bermanfaat:', { options: opts('Pengenalan perusahaan', 'Kunjungan terminal', 'Mentoring', 'Pelatihan K3') }),
        q('q3', 'long', 'Masukan untuk program berikutnya', { required: false }),
      ],
    },
    {
      id: 'as5',
      title: 'Survei Budaya Kerja AKHLAK',
      description: 'Draft — menunggu pertanyaan final dari tim SDM.',
      category: 'Budaya kerja AKHLAK',
      color: 0,
      published: false,
      archived: false,
      anonymous: true,
      singleResponse: true,
      entityId: 'e0',
      target: { roles: ['peserta'], entityIds: ['e0'], mandatory: false },
      schedule: { start: '2026-12-01', end: '2026-12-31', reminder: { enabled: false, startBefore: 3, everyDays: 3 } },
      createdAt: '2026-11-12T09:00:00',
      questions: [q('q1', 'rating', 'Seberapa sering nilai Amanah diterapkan di unit Anda?')],
    },
  ];
  list.forEach(upgradeAssessment);
  list[0].initiator = 'Hendra Indra Firmawan (Group SDM Pelindo)';
  list[0].description =
    '<p>Bantu kami memperbaiki pengalaman belajar di Portaverse. Survei ini butuh sekitar <b>5 menit</b>.</p><ul><li>Jawaban dipakai untuk menyusun prioritas fitur 2027.</li><li>Identitas tidak dibagikan ke atasan.</li></ul>';
  return list;
}

const RESP_NAMES = [
  ['Andi Saputra', '115320', 'e1'], ['Nurul Hidayah', '116804', 'e11'], ['Rizky Pratama', '117251', 'e0'], ['Melati Kurnia', '119012', 'e1'],
  ['Gilang Ramadhan', '114477', 'e21'], ['Hendra Saputra', '110482', 'e1'], ['Maya Lestari', '112093', 'e2'], ['Yusuf Rahman', '109921', 'e4'],
  ['Sinta Maharani', '111508', 'e0'], ['Fajar Nugroho', '113377', 'e0'], ['Lukman Hakim', '108265', 'e0'], ['Putri Handayani', '115034', 'e3'],
  ['Taufik Hidayat', '111934', 'e1'], ['Maria Ulfa', '116602', 'e3'], ['Joko Susilo', '107788', 'e2'], ['Siti Rahmawati', '108841', 'e4'],
];
const TEXT_ANSWERS = [
  'Pencarian kursus perlu filter jabatan.',
  'Notifikasi jadwal kelas sering terlambat.',
  'Sertifikat sebaiknya bisa langsung dibagikan ke atasan.',
  'Video kadang berat dibuka dari ponsel.',
  'Tumpahan oli di area apron.',
  'Kendaraan lalu lalang di jalur pejalan kaki.',
  'Status pengajuan sudah lebih jelas, terima kasih.',
  'Review materi bisa dipercepat.',
];

// Jawaban contoh yang deterministik supaya grafik hasil tidak berubah tiap muat.
export function buildAssessmentResponses(assessments) {
  const out = [];
  let n = 0;
  const pick = (i, len) => (i * 7 + 3) % len;
  assessments
    .filter((a) => a.published)
    .forEach((a) => {
      const count = a.id === 'as1' ? 16 : a.id === 'as2' ? 11 : a.id === 'as3' ? 6 : 9;
      for (let i = 0; i < count; i += 1) {
        const [name, nipp, entityId] = a.target.roles.includes('peserta') ? RESP_NAMES[i % RESP_NAMES.length] : [`Mitra ${i + 1}`, '-', 'e1'];
        const answers = {};
        a.questions.forEach((qq, qi) => {
          const seed = i + qi * 3;
          if (qq.type === 'rating') answers[qq.id] = [5, 4, 4, 3, 5, 2, 4, 5, 3, 4][seed % 10];
          else if (qq.type === 'single') answers[qq.id] = qq.options[pick(seed, qq.options.length) % qq.options.length].id;
          else if (qq.type === 'multi') answers[qq.id] = qq.options.filter((_, oi) => (seed + oi) % 3 !== 0).map((o) => o.id);
          else if (seed % 3 !== 2) answers[qq.id] = TEXT_ANSWERS[(seed + qi) % TEXT_ANSWERS.length];
        });
        const day = String(5 + (i % 9)).padStart(2, '0');
        const month = a.schedule.start.slice(0, 7);
        out.push({
          id: `rs${(n += 1)}`,
          assessmentId: a.id,
          userId: `r-${a.id}-${i}`,
          name,
          nipp,
          entityId,
          role: a.target.roles[0],
          answers,
          submittedAt: `${month}-${day}T${String(8 + (i % 8)).padStart(2, '0')}:15:00`,
          durationSec: 140 + ((i * 37) % 260),
        });
      }
    });
  return out;
}

// Desain awal template baru: sertifikat standar PMLI (format komponen).
export function defaultDesign({ orientation = 'LANDSCAPE', size = 'A4', category = 'kehadiran', signer = {}, bgPreset, official = false } = {}) {
  return createDefaultDesign({ orientation, size, category, signer, bgPreset, official });
}

// ---------- Manajemen Wallet (wadah Corporate/Group) ----------
// Mengikuti modul Wallet LMS lama: wadah wallet punya pemegang, group pengguna,
// saldo, dan riwayat transaksi. Admin wallet diatur di Role Management modul TMS.

export const WALLET_TYPES = {
  CW: { label: 'Corporate Wallet', short: 'Corporate', color: 'pelindo' },
  GW: { label: 'Group Wallet', short: 'Group', color: 'grape' },
  // Entitas Wallet: anggaran anak perusahaan, dikelola Admin Corpu entitasnya (2026-12-15).
  EW: { label: 'Entitas Wallet', short: 'Entitas', color: 'cyan' },
};
export const WALLET_TX_TYPES = {
  INITIAL: { label: 'Saldo awal', sign: 1, color: 'gray' },
  ALLOC: { label: 'Alokasi anggaran', sign: 1, color: 'pelindo' },
  TOPUP: { label: 'Tambah saldo', sign: 1, color: 'teal' },
  REDUCE: { label: 'Pengurangan saldo', sign: -1, color: 'orange' },
  TRANSFER_IN: { label: 'Pindahan masuk', sign: 1, color: 'cyan' },
  TRANSFER_OUT: { label: 'Pindahan keluar', sign: -1, color: 'cyan' },
  DEBIT: { label: 'Pembayaran kelas', sign: -1, color: 'red' },
  REFUND: { label: 'Pengembalian', sign: 1, color: 'blue' },
  CLOSE: { label: 'Sisa tahun ditutup', sign: -1, color: 'gray' },
};

const tx = (id, at, type, amount, extra = {}) => ({ id, at, type, amount, note: '', courseTitle: '', className: '', requester: 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)', approver: '', ...extra });

export function buildLmsWallets() {
  return [
    {
      id: 'wl1',
      name: 'Corporate Wallet PT Pelabuhan Indonesia (Persero)',
      type: 'CW',
      entityId: 'e0',
      ownerGroup: 'Kantor Pusat',
      userGroups: ['Kantor Pusat', 'Regional 1 Belawan', 'Regional 2 Tanjung Priok', 'Regional 3 Tanjung Perak', 'Regional 4 Makassar'],
      status: 'ACTIVE',
      createdAt: '2025-01-06T09:00:00',
      balance: 482500000,
      transactions: [
        // Tahun anggaran 2025: sisa ditutup di akhir tahun, lalu 2026 disetel lagi.
        tx('wt7', '2025-01-06T09:00:00', 'INITIAL', 400000000, { note: 'Anggaran pengembangan SDM 2025' }),
        tx('wt7b', '2025-07-14T10:00:00', 'DEBIT', 150000000, { courseTitle: 'Kepemimpinan Lini Pertama', className: 'Batch Agustus 2025', approver: 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)' }),
        tx('wt7c', '2025-12-31T23:59:00', 'CLOSE', 250000000, { note: 'Sisa 2025 ditutup', requester: 'Sistem' }),
        tx('wt1', '2026-01-05T09:00:00', 'ALLOC', 500000000, { note: 'Anggaran pengembangan SDM 2026', approver: 'Approver DH · PT Pelabuhan Indonesia (Persero)' }),
        tx('wt2', '2026-08-12T10:20:00', 'DEBIT', 12500000, { courseTitle: 'Kepemimpinan Lini Pertama', className: 'Batch Oktober', requester: 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)', approver: 'Approver DH · PT Pelabuhan Indonesia (Persero)' }),
        tx('wt3', '2026-10-02T14:05:00', 'DEBIT', 5000000, { courseTitle: 'Dasar Keselamatan Kerja Pelabuhan', className: 'Kelas mandiri', requester: 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)', approver: 'Approver DH · PT Pelabuhan Indonesia (Persero)' }),
      ],
    },
    {
      id: 'wl2',
      name: 'Wallet Group Keuangan Korporat',
      type: 'GW',
      entityId: 'e0',
      ownerGroup: 'Keuangan Korporat',
      userGroups: ['Keuangan Korporat'],
      status: 'ACTIVE',
      createdAt: '2026-02-10T08:30:00',
      balance: 36000000,
      transactions: [
        tx('wt4', '2026-02-10T08:30:00', 'INITIAL', 40000000, { note: 'Alokasi pelatihan Group Keuangan Korporat', approver: 'Approver GH · PT Pelabuhan Indonesia (Persero)' }),
        tx('wt5', '2026-09-20T11:00:00', 'DEBIT', 4000000, { courseTitle: 'Komunikasi Radio Operasional', className: 'Kelas tatap muka — Jakarta', requester: 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)', approver: 'Approver GH · PT Pelabuhan Indonesia (Persero)' }),
      ],
    },
    {
      id: 'wl3',
      name: 'Wallet Group Operasi dan Komersial',
      type: 'GW',
      entityId: 'e0',
      ownerGroup: 'Operasi dan Komersial',
      userGroups: ['Operasi dan Komersial'],
      status: 'ACTIVE',
      createdAt: '2026-03-01T08:00:00',
      balance: 2500000,
      transactions: [tx('wt6', '2026-03-01T08:00:00', 'INITIAL', 2500000, { note: 'Sisa anggaran triwulan I' })],
    },
    // Entitas Wallet: anggaran anak perusahaan, hanya untuk entitas pemiliknya.
    {
      id: 'wl5',
      name: 'Wallet Entitas PT Pelindo Multi Terminal',
      type: 'EW',
      entityId: 'e1',
      ownerGroup: 'PT Pelindo Multi Terminal',
      userGroups: ['PT Pelindo Multi Terminal'],
      status: 'ACTIVE',
      createdAt: '2026-01-12T09:00:00',
      balance: 180000000,
      transactions: [tx('wt8', '2026-01-12T09:00:00', 'INITIAL', 180000000, { note: 'Anggaran pelatihan SPMT 2026', requester: 'Admin Corpu Entitas · PT Pelindo Multi Terminal' })],
    },
    {
      id: 'wl6',
      name: 'Wallet Entitas PT Pelindo Terminal Petikemas',
      type: 'EW',
      entityId: 'e2',
      ownerGroup: 'PT Pelindo Terminal Petikemas',
      userGroups: ['PT Pelindo Terminal Petikemas'],
      status: 'ACTIVE',
      createdAt: '2026-01-15T09:00:00',
      balance: 120000000,
      transactions: [tx('wt9', '2026-01-15T09:00:00', 'INITIAL', 120000000, { note: 'Anggaran pelatihan SPTP 2026', requester: 'Admin Corpu Entitas · PT Pelindo Terminal Petikemas' })],
    },
  ];
}

// ---------- Penandatangan sertifikat ----------
// Tanda tangan memakai QR Code yang dibuat sistem (2026-12-07), jadi data
// penandatangan hanya nama, NIPP, jabatan, dan instansi: tanpa gambar, PIN,
// atau undangan ke pemilik.

export const SIGNATURE_STATUS = {
  ACTIVE: { label: 'Aktif', color: 'teal' },
  INACTIVE: { label: 'Nonaktif', color: 'gray' },
};


export function buildSignatures() {
  const base = (p, extra) => ({
    id: p.id,
    ownerId: null,
    name: p.name,
    nipp: SIGNER_NIPP[p.id] || '',
    title: p.title,
    heading: p.heading,
    entityId: 'e0',
    status: 'ACTIVE',
    updatedAt: '2026-10-01T09:00:00',
    history: [{ at: '2026-10-01T09:00:00', actor: 'Admin Corpu', action: 'Penandatangan ditambahkan' }],
    ...extra,
  });
  return [
    ...SIGNER_PRESETS.map((p) => base(p, { entityId: p.id === 'sg4' ? 'e1' : 'e0' })),
    base(
      { id: 'sg5', name: 'Dewi Anggraini', title: 'Koordinator K3 Regional 2', heading: 'PELINDO REGIONAL 2 TANJUNG PRIOK' },
      { ownerId: 'u-peserta', nipp: '118734', updatedAt: '2026-11-15T10:00:00', history: [{ at: '2026-11-15T10:00:00', actor: 'Bagus Prasetyo', action: 'Penandatangan ditambahkan' }] },
    ),
  ];
}
