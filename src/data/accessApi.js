// User & Role Management (Superadmin). Acuan perilaku: modul UserRoleManagement
// di tms-frontend (hanya dibaca) dan desain Figma "User Role Management
// 23 Oktober 2026": Tipe Role tetap; di bawahnya Master Role bernama (mis.
// SPMT_Admin_LMS) dengan Package Entitas dan akses Menu → Sub Menu → Permission.
// User diberi Master Role; menu prototype mengikuti akses Master Role persona.
import dayjs from 'dayjs';
import { notify } from './notify';
import { loadDb, mutate, uid } from './db';
import { EMPLOYEES, ENTITIES, USERS } from './seed';
import { classTrainerIds, partnerAccountOff, trainerOfUser } from './rules';
import { formatDateRange } from './format';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { supervisorOf } from './eval3Data';
import { isLastPic, seatProblem, tellInvitee } from './partnerAccountApi';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
const entity = (id) => ENTITIES.find((e) => e.id === id) || null;
const entityName = (id) => entity(id)?.name || '-';
const SHORT = { e0: 'HO', e1: 'SPMT', e11: 'PMT', e2: 'SPTP', e21: 'TTL', e3: 'SPSL', e4: 'SPJM' };

// ---------- Tipe Role (tetap) ----------
// entity: 'HO' = otomatis Pelindo Pusat, 'PICK' = pilih entitas, null = lintas entitas.
export const ROLES = [
  { key: 'superadmin', label: 'Super Admin', code: 'SuperAdmin', group: 'SUPER', entity: 'HO', persona: 'superadmin', kind: 'PEGAWAI', desc: 'Akses penuh: user dan role, sinkronisasi SAP, master Vendor.' },
  { key: 'crpu', label: 'Admin Corpu Pusat', code: 'Admin_LMS', group: 'ADMIN', entity: 'HO', persona: 'crpu', kind: 'PEGAWAI', desc: 'Admin LMS untuk semua entitas Pelindo Group.' },
  { key: 'entitas', label: 'Admin Corpu Entitas', code: 'Admin_LMS', group: 'ADMIN', entity: 'PICK', persona: 'entitas', kind: 'PEGAWAI', desc: 'Admin LMS untuk entitasnya dan entitas di bawahnya.' },
  { key: 'atasan', label: 'Atasan', code: 'Atasan_LMS', group: 'USER', entity: 'PICK', persona: null, kind: 'PEGAWAI', desc: 'Menyetujui permintaan role tim; mengisi Evaluasi Level 3 di Tim Saya.' },
  { key: 'vendor', label: 'Vendor', code: 'Vendor_LMS', group: 'USER', entity: null, persona: 'vendor', kind: 'MITRA', desc: 'Mengajukan kursus dan kelas, mengelola Subcon miliknya.' },
  { key: 'subcon', label: 'Subcon', code: 'Subcon_LMS', group: 'USER', entity: null, persona: 'subcon', kind: 'MITRA', desc: 'Menyusun materi kelas yang ditugaskan.' },
  // Diberikan otomatis: pegawai yang NIPP-nya terdaftar sebagai trainer, dan trainer eksternal lewat undangan.
  { key: 'trainer', label: 'Trainer', code: 'Trainer_LMS', group: 'USER', entity: null, persona: 'trainer', kind: 'OTOMATIS', desc: 'Melihat jadwal mengajar, peserta kelasnya, ulasan, dan profil sendiri.' },
  { key: 'peserta', label: 'User', code: 'USER', group: 'USER', entity: null, persona: 'peserta', kind: 'PEGAWAI', desc: 'Role dasar semua pegawai: belajar, sertifikat, wallet pribadi.' },
];
export const roleType = (key) => ROLES.find((r) => r.key === key);
export const roleLabel = (key) => roleType(key)?.label || key;
// Kelompok untuk grafik dashboard (Super Admin, Admin, User) seperti acuan.
export const ROLE_GROUPS = [
  { key: 'SUPER', label: 'Super Admin', desc: 'Jumlah total Super Admin di Portaverse' },
  { key: 'ADMIN', label: 'Admin', desc: 'Jumlah total Admin di Portaverse' },
  { key: 'USER', label: 'User', desc: 'Jumlah total role User di Portaverse' },
];

export const ACTIONS = [
  { key: 'view', label: 'Lihat' },
  { key: 'create', label: 'Buat' },
  { key: 'edit', label: 'Ubah' },
  { key: 'approve', label: 'Setujui' },
  { key: 'export', label: 'Unduh' },
];

// Menu (kelompok) → Sub Menu (fitur) → Permission (aksi). `def` = tipe role yang
// mendapat aksi itu secara bawaan saat Master Role dibuat.
const ALL = ['superadmin', 'crpu', 'entitas', 'atasan', 'vendor', 'subcon', 'peserta'];
const ADM = ['crpu', 'entitas'];
export const FEATURES = [
  { key: 'learn.explore', group: 'Pembelajaran', label: 'Jelajah dan katalog kursus', def: { view: ALL } },
  { key: 'learn.mine', group: 'Pembelajaran', label: 'Kursus Saya dan ruang belajar', def: { view: ALL.filter((r) => !['vendor', 'subcon'].includes(r)) } },
  { key: 'learn.certificate', group: 'Pembelajaran', label: 'Sertifikat saya', def: { view: ALL, export: ALL } },
  { key: 'learn.roleaccess', group: 'Pembelajaran', label: 'Akses role saya (ajukan role)', def: { view: ALL.filter((r) => !['vendor', 'subcon'].includes(r)), create: ALL.filter((r) => !['vendor', 'subcon'].includes(r)) } },
  { key: 'team.review', group: 'Pembelajaran', label: 'Review request role tim', def: { view: ['atasan'], approve: ['atasan'] } },
  { key: 'course.submission', group: 'Pembuatan konten', label: 'Pengajuan kursus dan kelas', def: { view: ['vendor'], create: ['vendor'], edit: ['vendor'] } },
  { key: 'course.review', group: 'Pembuatan konten', label: 'Antrean review pengajuan', def: { view: ADM, approve: ADM } },
  { key: 'course.manage', group: 'Pembuatan konten', label: 'Kursus dan kelas', def: { view: [...ADM, 'vendor'], create: ADM, edit: ADM } },
  // Manajemen Kompetensi (catatan user 2026-12-09): Corpu Entitas hanya melihat.
  { key: 'competency', group: 'Pembuatan konten', label: 'Kompetensi dan pemetaan fungsi jabatan', def: { view: ['superadmin', ...ADM], create: ['superadmin', 'crpu'], edit: ['superadmin', 'crpu'], export: ['superadmin', ...ADM] } },
  // Penilaian essay dan unggah file (catatan user 2026-12-09): Vendor penyelenggara dan Admin Corpu.
  { key: 'grading', group: 'Pembuatan konten', label: 'Penilaian tes (essay dan unggah file)', def: { view: ['superadmin', ...ADM, 'vendor'], edit: ['superadmin', ...ADM, 'vendor'] } },
  { key: 'content.material', group: 'Pembuatan konten', label: 'Materi kelas (chapter dan tes)', def: { view: [...ADM, 'vendor', 'subcon'], create: ['vendor', 'subcon'], edit: [...ADM, 'vendor', 'subcon'], approve: ['vendor'] } },
  // Kursus Qubisa (keputusan user 2026-12-10): Corpu Pusat, Entitas, dan Vendor berizin; Vendor direview Admin Corpu.
  { key: 'qubisa', group: 'Pembuatan konten', label: 'Kursus Qubisa (katalog dan terbitkan)', def: { view: [...ADM, 'vendor'], create: [...ADM, 'vendor'], approve: ADM } },
  { key: 'course.request', group: 'Pembuatan konten', label: 'Permintaan kursus ke Vendor', def: { view: [...ADM, 'vendor'], approve: [...ADM, 'vendor'] } },
  { key: 'partner.vendor', group: 'Mitra dan pengajar', label: 'Vendor', def: { view: ['superadmin', ...ADM], create: ['superadmin', ...ADM], edit: ['superadmin', ...ADM] } },
  { key: 'partner.subcon', group: 'Mitra dan pengajar', label: 'Subcon', def: { view: [...ADM, 'vendor'], create: [...ADM, 'vendor'], edit: [...ADM, 'vendor'] } },
  // Profil mitra: Vendor dan Subcon mengisi profilnya sendiri; evaluasi oleh Admin Corpu (Vendor) dan Vendor (Subcon).
  { key: 'partner.profile', group: 'Mitra dan pengajar', label: 'Profil Vendor/Subcon (profil sendiri)', def: { view: ['vendor', 'subcon'], edit: ['vendor', 'subcon'] } },
  { key: 'partner.dashboard', group: 'Mitra dan pengajar', label: 'Dashboard Subcon', def: { view: ['subcon'], export: ['subcon'] } },
  // Corpu Entitas hanya melihat ([[2026-11-26-manajemen-trainer-acuan]]).
  { key: 'trainer', group: 'Mitra dan pengajar', label: 'Trainer', def: { view: ['superadmin', ...ADM, 'vendor', 'subcon'], create: ['superadmin', 'crpu', 'vendor', 'subcon'], edit: ['superadmin', 'crpu', 'vendor', 'subcon'] } },
  // Panel Trainer (catatan user 2026-12-22): hanya data trainer itu sendiri.
  { key: 'teach.class', group: 'Mitra dan pengajar', label: 'Panel Trainer: jadwal dan kelas yang diajar', def: { view: ['trainer'] } },
  { key: 'teach.review', group: 'Mitra dan pengajar', label: 'Panel Trainer: ulasan peserta', def: { view: ['trainer'] } },
  { key: 'teach.profile', group: 'Mitra dan pengajar', label: 'Panel Trainer: profil sendiri', def: { view: ['trainer'], edit: ['trainer'] } },
  { key: 'certificate', group: 'Operasional', label: 'Sertifikat dan template', def: { view: [...ADM, 'vendor', 'subcon'], create: [...ADM, 'vendor'], edit: [...ADM, 'vendor'], export: [...ADM, 'vendor'] } },
  { key: 'wallet', group: 'Operasional', label: 'Manajemen Wallet', def: { view: ADM, create: ADM, edit: ADM, approve: ADM, export: ADM } },
  { key: 'signature', group: 'Operasional', label: 'Penandatangan sertifikat', def: { view: ADM, create: ADM, edit: ADM } },
  { key: 'approval', group: 'Operasional', label: 'Persetujuan (peserta, top up, sertifikat)', def: { view: ADM, approve: ADM } },
  { key: 'help.ticket', group: 'Operasional', label: 'Kelola tiket bantuan', def: { view: ['superadmin', ...ADM], edit: ['superadmin', ...ADM], export: ['superadmin', ...ADM] } },
  { key: 'help.content', group: 'Operasional', label: 'Kelola tutorial dan tanya jawab', def: { view: ['superadmin', 'crpu'], create: ['superadmin', 'crpu'], edit: ['superadmin', 'crpu'] } },
  // Video singkat (catatan user 2026-12-09): Admin Corpu mengelola, Vendor dan peserta mengirim.
  { key: 'shortvideo', group: 'Operasional', label: 'Video singkat', def: { view: ALL.filter((r) => r !== 'subcon'), create: ALL.filter((r) => r !== 'subcon'), edit: ['superadmin', ...ADM, 'vendor'], approve: ['superadmin', ...ADM] } },
  // Banner Beranda Portaverse (catatan user 2026-12-15): Superadmin dan Corpu Pusat mengelola, Corpu Entitas melihat.
  { key: 'portal.banner', group: 'Operasional', label: 'Banner Beranda Portaverse', def: { view: ['superadmin', ...ADM], create: ['superadmin', 'crpu'], edit: ['superadmin', 'crpu'] } },
  // Kalender Pembelajaran; pengingat diatur Corpu Pusat dan Superadmin.
  { key: 'calendar', group: 'Operasional', label: 'Kalender Pembelajaran dan pengingat', def: { view: ['superadmin', ...ADM, 'vendor'], edit: ['superadmin', 'crpu'] } },
  { key: 'analytics', group: 'Data', label: 'Learning Analytics', def: { view: ['superadmin', ...ADM, 'vendor'] } },
  { key: 'download', group: 'Data', label: 'Unduhan dan laporan', def: { view: ['superadmin', ...ADM, 'vendor'], export: ['superadmin', ...ADM, 'vendor'] } },
  { key: 'admin.userrole', group: 'Administrasi', label: 'User & Role Management', def: { view: ['superadmin'], create: ['superadmin'], edit: ['superadmin'], approve: ['superadmin'], export: ['superadmin'] } },
  { key: 'admin.sync', group: 'Administrasi', label: 'Sinkronisasi SAP', def: { view: ['superadmin'], create: ['superadmin'] } },
  { key: 'admin.qubisa', group: 'Administrasi', label: 'Integrasi Qubisa', def: { view: ['superadmin'], edit: ['superadmin'] } },
];
export const MENU_GROUPS = [...new Set(FEATURES.map((f) => f.group))];
export const featureActions = (f) => ACTIONS.filter((a) => f.def[a.key]).map((a) => a.key);
// Akses bawaan sebuah tipe role; Super Admin mendapat semua aksi.
export function defaultAccess(type) {
  const out = {};
  FEATURES.forEach((f) => {
    const acts = featureActions(f).filter((a) => type === 'superadmin' || f.def[a].includes(type));
    if (acts.length) out[f.key] = acts;
  });
  return out;
}

export const roleName = (type, entityId) => {
  const t = roleType(type);
  if (!t) return '';
  if (!t.entity) return t.code;
  return `${SHORT[t.entity === 'HO' ? 'e0' : entityId] || '?'}_${t.code}`;
};

// ---------- Data contoh ----------
function buildMasterRoles() {
  const mk = (id, type, entityId, description) => ({ id, name: roleName(type, entityId), type, entityId, description, access: defaultAccess(type), createdAt: '2026-10-23T09:00:00', updatedAt: '2026-10-23T09:00:00' });
  return [
    mk('mr1', 'superadmin', 'e0', 'Role ini memberikan akses penuh ke semua menu Portaverse.'),
    mk('mr2', 'crpu', 'e0', 'Role ini memberikan akses penuh menu LMS untuk semua entitas.'),
    mk('mr3', 'entitas', 'e1', 'Role ini memberikan akses penuh menu LMS untuk PT Pelindo Multi Terminal dan turunannya.'),
    mk('mr4', 'entitas', 'e2', 'Role ini memberikan akses penuh menu LMS untuk PT Pelindo Terminal Petikemas dan turunannya.'),
    mk('mr5', 'atasan', 'e0', 'Atasan di Kantor Pusat: menyetujui permintaan role tim.'),
    mk('mr6', 'atasan', 'e1', 'Atasan di PT Pelindo Multi Terminal: menyetujui permintaan role tim.'),
    mk('mr7', 'vendor', null, 'Akses Vendor ke pengajuan, materi, trainer, sertifikat, dan laporan.'),
    mk('mr8', 'subcon', null, 'Akses Subcon ke tugas materi, trainer, dan sertifikat.'),
    mk('mr9', 'peserta', null, 'Role dasar semua pegawai untuk belajar di Portaverse.'),
    mk('mr10', 'trainer', null, 'Panel Trainer: jadwal, ulasan, dan profil sendiri. Diberikan otomatis.'),
  ];
}
const PERSONA_ROLES = { 'u-sa': ['mr1', 'mr9'], 'u-crpu': ['mr2', 'mr9'], 'u-entitas': ['mr3', 'mr9'], d4: ['mr5', 'mr9'], d1: ['mr6', 'mr9'], 'u-atasan': ['mr5', 'mr9'], 'u-vendor': ['mr7'], 'u-subcon': ['mr8'] };
const POSITION = { 'u-sa': 'Manajer Sistem Informasi SDM', 'u-crpu': 'Senior Officer Corporate University', 'u-entitas': 'Officer Pengembangan SDM', d4: 'Manajer Operasi', d1: 'Manajer Terminal', 'u-atasan': USERS.atasan.title };

function buildUsers() {
  const pegawai = [
    { id: 'u-sa', name: USERS.superadmin.name, nipp: USERS.superadmin.nipp, entityId: 'e0' },
    { id: 'u-crpu', name: USERS.crpu.name, nipp: USERS.crpu.nipp, entityId: 'e0' },
    { id: 'u-entitas', name: USERS.entitas.name, nipp: USERS.entitas.nipp, entityId: 'e1' },
    ...RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta').map((p) => ({ id: p.id, name: p.name, nipp: p.nipp, entityId: p.entityId, org: p.org })),
  ].map((p, i) => ({
    ...p,
    kind: 'INTERNAL',
    position: POSITION[p.id] || p.org || 'Staf',
    email: `${p.name.toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '')}@pelindo.contoh.id`,
    roleIds: PERSONA_ROLES[p.id] || ['mr9'],
    status: 'ACTIVE',
    archived: p.id === 'p5',
    registeredAt: dayjs('2026-01-10T09:00:00').add(i * 9, 'day').format('YYYY-MM-DDTHH:mm:ss'),
    lastLogin: dayjs('2026-11-17T08:00:00').subtract(i * 7, 'hour').format('YYYY-MM-DDTHH:mm:ss'),
    log: [{ at: '2026-10-23T09:00:00', by: 'Superadmin', action: 'Akun dibuat dari data MDM' }],
  }));
  const mitra = [
    { id: 'u-vendor', name: USERS.vendor.name, nipp: USERS.vendor.nipp, entityId: 'e1', position: `PIC ${USERS.vendor.org}`, roleIds: PERSONA_ROLES['u-vendor'] },
    { id: 'u-subcon', name: USERS.subcon.name, nipp: USERS.subcon.nipp, entityId: 'e1', position: `PIC ${USERS.subcon.org}`, roleIds: PERSONA_ROLES['u-subcon'] },
  ].map((p) => ({ ...p, org: p.id === 'u-vendor' ? USERS.vendor.org : USERS.subcon.org, kind: 'EXTERNAL', email: `${p.name.toLowerCase().replace(/[^a-z]+/g, '.')}@mitra.contoh.id`, status: 'ACTIVE', archived: false, registeredAt: '2026-02-01T10:00:00', lastLogin: '2026-11-16T15:20:00', log: [{ at: '2026-02-01T10:00:00', by: 'Superadmin', action: 'Pendaftaran disetujui' }] }));
  return [...pegawai, ...mitra];
}

// Contoh akun per Vendor dan Subcon (catatan user 2026-12-22): Internal beberapa, Eksternal satu.
const PARTNER_SAMPLE = [
  { id: 'u-vd2', vendorId: 'v1', name: 'Bagas Prakoso', nipp: 'V-0143', position: 'Staf Administrasi Kursus', partnerRole: 'MEMBER', lastLogin: '2026-12-21T16:05:00' },
  { id: 'u-vd3', vendorId: 'v1', name: 'Wulan Septiani', nipp: 'V-0144', position: 'Koordinator Kelas', partnerRole: 'MEMBER', archived: true, lastLogin: '2026-10-30T17:10:00', off: { at: '2026-11-02T09:00:00', by: 'Rina Kartika', action: 'Akun dinonaktifkan: sudah tidak bekerja di perusahaan' } },
  { id: 'u-vd4', vendorId: 'v2', name: 'Yudi Hartono', nipp: 'V-0201', position: 'PIC Pelatihan', partnerRole: 'PIC', registeredAt: '2026-03-02T09:00:00', lastLogin: '2026-12-18T09:12:00' },
  { id: 'u-vd5', vendorId: 'v2', name: 'Ayu Lestari', nipp: 'V-0202', position: 'PIC Pelatihan', partnerRole: 'PIC', archived: true, registeredAt: '2025-11-12T09:00:00', lastLogin: '2026-02-27T13:40:00', off: { at: '2026-03-02T09:00:00', by: 'Admin Corpu Pusat', action: 'Akun dinonaktifkan: digantikan Yudi Hartono' } },
  { id: 'u-vd6', vendorId: 'v3', name: 'Fitri Ayuningtyas', nipp: 'V-0301', position: 'PIC Pelatihan', partnerRole: 'PIC', lastLogin: '2026-12-15T10:25:00' },
  { id: 'u-sb2', subconId: 's1', name: 'Nurul Fadhilah', nipp: 'S-0032', position: 'Penyusun Materi', partnerRole: 'MEMBER', lastLogin: '2026-12-21T14:30:00' },
  { id: 'u-sb3', subconId: 's2', name: 'Laras Puspita', nipp: 'S-0041', position: 'PIC Materi', partnerRole: 'PIC', lastLogin: '2026-12-17T08:50:00' },
  { id: 'u-sb4', subconId: 's3', name: 'Teguh Santosa', nipp: 'S-0051', position: 'PIC Materi', partnerRole: 'PIC', lastLogin: '2026-12-11T11:15:00' },
];
function addPartnerAccounts(d) {
  d.sampleFlags = { ...(d.sampleFlags || {}), partnerAccounts: true };
  const bind = (id, data) => {
    const u = d.users.find((x) => x.id === id);
    if (u && !u.partnerRole) Object.assign(u, data);
  };
  bind('u-vendor', { vendorId: 'v1', partnerRole: 'PIC', position: USERS.vendor.title });
  bind('u-subcon', { subconId: 's1', partnerRole: 'PIC', position: USERS.subcon.title });
  PARTNER_SAMPLE.forEach(({ off, ...p }) => {
    const list = p.vendorId ? d.vendors : d.subcons;
    const partner = (list || []).find((x) => x.id === (p.vendorId || p.subconId));
    const email = `${p.name.toLowerCase().replace(/[^a-z]+/g, '.')}@mitra.contoh.id`;
    if (!partner || d.users.some((u) => u.id === p.id || u.email === email)) return;
    const vendor = p.vendorId ? partner : d.vendors.find((v) => v.id === partner.vendorId);
    d.users.push({
      archived: false, registeredAt: '2026-02-03T09:00:00', ...p, kind: 'EXTERNAL', org: partner.name, entityId: vendor?.entityId || 'e0', email, roleIds: [p.vendorId ? 'mr7' : 'mr8'], status: 'ACTIVE',
      log: [...(off ? [off] : []), { at: p.registeredAt || '2026-02-03T09:00:00', by: 'Superadmin', action: 'Akun dibuat' }],
    });
  });
}

// Nomor telepon contoh dan user eksternal yang belum terikat mitra, untuk memilih PIC
// dan mengundang akun dari daftar user (keputusan user 2026-12-28).
const FREE_EXTERNAL = [
  { id: 'u-ex1', name: 'Farah Nabila', nipp: 'EXT-20101', org: 'PT Cakrawala Edukasi Maritim', position: 'Koordinator Pelatihan', phone: '+62 812 7001 1101' },
  { id: 'u-ex2', name: 'Galih Permadi', nipp: 'EXT-20102', org: 'CV Samudra Media Belajar', position: 'Penyusun Materi', phone: '+62 813 7001 1102' },
  { id: 'u-ex3', name: 'Tari Maheswari', nipp: 'EXT-20103', org: 'PT Bina Insan Pelabuhan', position: 'Staf Administrasi', phone: '+62 811 7001 1103' },
];
function addPeopleSamples(d) {
  d.sampleFlags = { ...(d.sampleFlags || {}), partnerPeople: true };
  d.users.forEach((u, i) => {
    if (!u.phone) u.phone = `+62 812 5500 ${1001 + i}`;
  });
  FREE_EXTERNAL.forEach((p) => {
    const email = `${p.name.toLowerCase().replace(/[^a-z]+/g, '.')}@mitra.contoh.id`;
    if (d.users.some((u) => u.id === p.id || u.email === email)) return;
    d.users.push({ ...p, kind: 'EXTERNAL', entityId: 'e0', email, roleIds: [], status: 'ACTIVE', archived: false, registeredAt: '2026-12-10T09:00:00', lastLogin: null, log: [{ at: '2026-12-10T09:00:00', by: 'Superadmin', action: 'Pendaftaran disetujui' }] });
  });
}

// Role Trainer (catatan user 2026-12-22): Master Role dan satu akun trainer eksternal contoh.
function addTrainerRole(d) {
  d.sampleFlags = { ...(d.sampleFlags || {}), trainerRole: true };
  if (!d.masterRoles.some((m) => m.type === 'trainer')) d.masterRoles.push(buildMasterRoles().find((m) => m.type === 'trainer'));
  const teach = ['teach.class', 'teach.review', 'teach.profile'];
  d.masterRoles.filter((m) => m.type === 'superadmin').forEach((m) => teach.forEach((f) => (m.access[f] = m.access[f] || defaultAccess('superadmin')[f])));
  const { id, name, nipp, trainerId } = USERS.trainer;
  const t = (d.trainers || []).find((x) => x.id === trainerId);
  if (!t || d.users.some((u) => u.id === id || u.trainerId === trainerId || u.email === t.email)) return;
  d.users.push({
    id, name, nipp, trainerId, email: t.email, entityId: t.entityId || 'e0', kind: 'EXTERNAL', org: USERS.trainer.org, position: t.position || 'Trainer', roleIds: ['mr10'], status: 'ACTIVE', archived: false,
    registeredAt: '2026-03-18T09:00:00', lastLogin: '2026-12-20T19:15:00', log: [{ at: '2026-03-18T09:00:00', by: name, action: 'Akun aktif dari undangan Hendra Wijaya sebagai Trainer' }],
  });
  // Kabar contoh supaya loncengnya terisi: penugasan yang belum dibaca dan yang sudah.
  const course = (k) => (d.courses || []).find((c) => c.id === k.courseId)?.title || '';
  [['k79', '2026-11-20T09:10:00', true], ['k79-ew', '2026-12-18T10:25:00', false]].forEach(([classId, at, read]) => {
    const k = (d.classes || []).find((x) => x.id === classId && classTrainerIds(x).includes(trainerId));
    if (!k) return;
    d.notifications = [...(d.notifications || []), { id: `nt-tr-${classId}`, at, category: 'TRAINER', to: `trainer:${trainerId}`, title: 'Anda ditugaskan mengajar', assignClassId: k.id, subject: `${course(k)} · ${k.name} · ${formatDateRange(k.startDate, k.endDate)}`, link: `/trainer/kelas/${k.id}`, state: read ? { [id]: { read: true } } : {} }];
  });
}

// Data contoh (sekali): trainer contoh ikut mengajar kelas yang sedang berjalan dan diikuti
// peserta contoh, supaya forum kelas dan chapter bisa dicoba dari kedua sisi.
function addTrainerClass(d) {
  d.sampleFlags = { ...(d.sampleFlags || {}), trainerForumClass: true };
  const k = (d.classes || []).find((x) => x.id === 'k7');
  const ids = classTrainerIds(k);
  if (k && !ids.includes(USERS.trainer.trainerId) && (d.trainers || []).some((t) => t.id === USERS.trainer.trainerId)) k.trainerIds = [...ids, USERS.trainer.trainerId];
}

function buildInvitations() {
  return [
    { id: 'iv4', kind: 'EXTERNAL', nipp: 'EXT-20031', name: 'Budi Santoso', email: 'budi.santoso@mitralogistik.contoh.id', entityId: null, org: 'PT Mitra Logistik Nusantara', status: 'SENT', sentAt: '2026-11-16T13:00:00', expiresAt: '2026-11-23T13:00:00', log: [{ at: '2026-11-16T13:00:00', action: 'Undangan dikirim' }] },
    { id: 'iv1', kind: 'INTERNAL', nipp: '107233', name: 'Rudi Santoso', email: 'rudi.santoso@pelindo.contoh.id', entityId: 'e1', status: 'SENT', sentAt: '2026-11-15T10:00:00', expiresAt: '2026-11-22T10:00:00', log: [{ at: '2026-11-15T10:00:00', action: 'Undangan dikirim' }] },
    { id: 'iv2', kind: 'INTERNAL', nipp: '109845', name: 'Lestari Wulandari', email: 'lestari.w@pelindo.contoh', entityId: 'e0', status: 'FAILED', sentAt: '2026-11-14T09:30:00', expiresAt: '2026-11-21T09:30:00', log: [{ at: '2026-11-14T09:30:00', action: 'Undangan gagal terkirim: alamat email tidak dikenal' }] },
    { id: 'iv3', kind: 'INTERNAL', nipp: '111502', name: 'Yohanes Siregar', email: 'yohanes.siregar@pelindo.contoh.id', entityId: 'e4', status: 'EXPIRED', sentAt: '2026-10-20T08:00:00', expiresAt: '2026-10-27T08:00:00', log: [{ at: '2026-10-20T08:00:00', action: 'Undangan dikirim' }, { at: '2026-10-27T08:00:00', action: 'Undangan kadaluwarsa' }] },
  ];
}

function buildSignups() {
  const base = { skHire: 'SK Pengangkatan Pekerja.pdf', skPosition: 'SK Posisi Terakhir.pdf', employeeStatus: 'PKWTT Pelindo' };
  return [
    { id: 'sg1', name: 'Hendra Lukman Santoso', nipp: '105320', email: 'hendra.lukman@pelindo.contoh.id', phone: '+62 812 3422 1234', kind: 'INTERNAL', entityId: 'e2', ...base, registeredAt: '2026-11-16T12:00:00', approval: 'WAITING', emailStatus: null },
    { id: 'sg2', name: 'Fitri Handayani', nipp: '-', email: 'fitri.h@mitra-k3.contoh.id', phone: '+62 813 7781 2290', kind: 'EXTERNAL', entityId: null, employeeStatus: '-', skHire: null, skPosition: null, registeredAt: '2026-11-16T09:20:00', approval: 'WAITING', emailStatus: null },
    { id: 'sg3', name: 'Agus Firmansyah', nipp: '106911', email: 'agus.firmansyah@pelindo.contoh.id', phone: '+62 811 2000 4567', kind: 'INTERNAL', entityId: 'e1', ...base, registeredAt: '2026-11-12T14:00:00', approval: 'APPROVED', emailStatus: 'SENT', skActiveUntil: '2027-12-31' },
    { id: 'sg4', name: 'Bayu Nugraha', nipp: '-', email: 'bayu@edu-bahari.contoh.id', phone: '+62 857 1100 9988', kind: 'EXTERNAL', entityId: null, employeeStatus: '-', skHire: null, skPosition: null, registeredAt: '2026-11-10T11:00:00', approval: 'REJECTED', emailStatus: 'SENT', rejectNote: 'Data perusahaan belum terdaftar sebagai Vendor.' },
    { id: 'sg5', name: 'Wahyu Hidayat', nipp: '113640', email: 'wahyu.hidayat@pelindo.contoh.id', phone: '+62 812 9090 1122', kind: 'INTERNAL', entityId: 'e0', ...base, registeredAt: '2026-11-08T08:45:00', approval: 'APPROVED', emailStatus: 'FAILED', skActiveUntil: '2027-06-30' },
  ];
}

function buildRoleRequests() {
  const step = (s, status, by = null, at = null, note = '') => ({ step: s, status, by, at, note });
  return [
    { id: 'rq1', userId: 'p3', roleIds: ['mr2'], reason: 'Membantu pengelolaan kursus wajib Kantor Pusat.', at: '2026-11-15T10:00:00', status: 'WAITING', steps: [step('ATASAN', 'APPROVED', 'Atasan · PT Pelabuhan Indonesia (Persero)', '2026-11-15T14:00:00'), step('SUPERADMIN', 'WAITING')] },
    { id: 'rq2', userId: 'p1', roleIds: ['mr3'], reason: 'Menggantikan admin LMS SPMT yang mutasi.', at: '2026-11-16T09:00:00', status: 'WAITING', steps: [step('ATASAN', 'WAITING'), step('SUPERADMIN', 'WAITING')] },
    { id: 'rq3', userId: 'p4', roleIds: ['mr6'], reason: 'Diangkat sebagai Manajer Terminal Belawan.', at: '2026-11-05T09:00:00', status: 'APPROVED', steps: [step('ATASAN', 'APPROVED', 'Atasan · PT Pelindo Multi Terminal', '2026-11-05T13:00:00'), step('SUPERADMIN', 'APPROVED', 'Superadmin', '2026-11-06T09:00:00')] },
    { id: 'rq4', userId: 'p2', roleIds: ['mr3'], reason: 'Ingin mengelola kelas di PMT.', at: '2026-11-02T09:00:00', status: 'REJECTED', steps: [step('ATASAN', 'REJECTED', 'Atasan · PT Pelindo Multi Terminal', '2026-11-03T10:00:00', 'Pengelolaan kelas PMT sudah dipegang admin entitas.'), step('SUPERADMIN', 'SKIPPED')] },
  ];
}
export const STEP_LABEL = { ATASAN: 'Atasan', SUPERADMIN: 'Superadmin' };

// Dibuat saat pertama dibutuhkan (juga setelah data contoh diatur ulang).
export function ensureAccess() {
  const db = loadDb();
  // Master Role yang dibuat sebelum menu Bantuan mendapat izin bawaannya sekali.
  if (db.masterRoles && !db.sampleFlags?.helpPerms)
    mutate((d) => {
      d.sampleFlags = { ...(d.sampleFlags || {}), helpPerms: true };
      d.masterRoles.forEach((m) => ['help.ticket', 'help.content'].forEach((f) => {
        const acts = defaultAccess(m.type)[f];
        if (acts && !m.access[f]) m.access[f] = acts;
      }));
    });
  // Master Role yang dibuat sebelum Video singkat mendapat izin bawaannya sekali.
  if (db.masterRoles && !db.sampleFlags?.videoPerms)
    mutate((d) => {
      d.sampleFlags = { ...(d.sampleFlags || {}), videoPerms: true };
      d.masterRoles.forEach((m) => {
        const acts = defaultAccess(m.type).shortvideo;
        if (acts && !m.access.shortvideo) m.access.shortvideo = acts;
      });
    });
  // Master Role yang dibuat sebelum Manajemen Kompetensi mendapat izin bawaannya sekali.
  if (db.masterRoles && !db.sampleFlags?.competencyPerms)
    mutate((d) => {
      d.sampleFlags = { ...(d.sampleFlags || {}), competencyPerms: true };
      d.masterRoles.forEach((m) => {
        const acts = defaultAccess(m.type).competency;
        if (acts && !m.access.competency) m.access.competency = acts;
      });
    });
  // Master Role yang dibuat sebelum rilis 1.25.0 mendapat izin bawaan menu barunya sekali.
  if (db.masterRoles && !db.sampleFlags?.opsPerms125)
    mutate((d) => {
      d.sampleFlags = { ...(d.sampleFlags || {}), opsPerms125: true };
      d.masterRoles.forEach((m) => ['grading', 'partner.profile', 'partner.dashboard', 'calendar'].forEach((f) => {
        const acts = defaultAccess(m.type)[f];
        if (acts && !m.access[f]) m.access[f] = acts;
      }));
    });
  // Master Role yang dibuat sebelum integrasi Qubisa mendapat izin bawaannya sekali.
  if (db.masterRoles && !db.sampleFlags?.qubisaPerms)
    mutate((d) => {
      d.sampleFlags = { ...(d.sampleFlags || {}), qubisaPerms: true };
      d.masterRoles.forEach((m) => ['qubisa', 'admin.qubisa'].forEach((f) => {
        const acts = defaultAccess(m.type)[f];
        if (acts && !m.access[f]) m.access[f] = acts;
      }));
    });
  // Master Role yang dibuat sebelum Banner Beranda Portaverse mendapat izin bawaannya sekali.
  if (db.masterRoles && !db.sampleFlags?.bannerPerms)
    mutate((d) => {
      d.sampleFlags = { ...(d.sampleFlags || {}), bannerPerms: true };
      d.masterRoles.forEach((m) => {
        const acts = defaultAccess(m.type)['portal.banner'];
        if (acts && !m.access['portal.banner']) m.access['portal.banner'] = acts;
      });
    });
  // Akun mitra yang dibuat sebelum satu Vendor/Subcon bisa punya beberapa akun.
  if (db.users?.[0]?.roleIds && !db.sampleFlags?.partnerAccounts) mutate(addPartnerAccounts);
  // Data yang dibuat sebelum ada role Trainer.
  if (db.masterRoles && db.users?.[0]?.roleIds && !db.sampleFlags?.trainerRole) mutate(addTrainerRole);
  if (db.classes && !db.sampleFlags?.trainerForumClass) mutate(addTrainerClass);
  if (db.users?.[0]?.roleIds && !db.sampleFlags?.partnerPeople) mutate(addPeopleSamples);
  // Data lama belum punya contoh atasan.
  const supervisor = db.users?.[0]?.roleIds && !db.users.some((u) => u.id === 'u-atasan');
  if (!supervisor && db.masterRoles && db.users?.[0]?.roleIds && db.invitations && db.signups && db.roleRequests) return db;
  return mutate((d) => {
    if (!d.masterRoles) d.masterRoles = buildMasterRoles();
    if (!d.users?.[0]?.roleIds) d.users = buildUsers();
    else if (supervisor) d.users.push(buildUsers().find((u) => u.id === 'u-atasan'));
    if (!d.invitations) d.invitations = buildInvitations();
    if (!d.signups) d.signups = buildSignups();
    if (!d.roleRequests) d.roleRequests = buildRoleRequests();
    if (!d.sampleFlags?.partnerAccounts) addPartnerAccounts(d);
    if (!d.sampleFlags?.trainerRole) addTrainerRole(d);
    if (!d.sampleFlags?.partnerPeople) addPeopleSamples(d);
    return d;
  });
}
const requireSuperadmin = (scope) => {
  if (scope?.role !== 'superadmin') fail('Hanya Superadmin yang bisa mengatur user dan role.');
};

// Akses menu per persona prototype = gabungan akses Master Role user persona
// yang tipenya cocok dengan persona.
const PERSONA_USER = { superadmin: 'u-sa', crpu: 'u-crpu', entitas: 'u-entitas', vendor: 'u-vendor', subcon: 'u-subcon', trainer: 'u-tr1', peserta: 'u-peserta' };
function personaAccess(db) {
  const out = {};
  Object.entries(PERSONA_USER).forEach(([persona, userId]) => {
    const u = db.users.find((x) => x.id === userId);
    const acc = {};
    (u?.roleIds || [])
      .map((id) => db.masterRoles.find((m) => m.id === id))
      .filter((m) => m && roleType(m.type)?.persona === persona)
      .forEach((m) => Object.entries(m.access).forEach(([f, acts]) => (acc[f] = [...new Set([...(acc[f] || []), ...acts])])));
    out[persona] = acc;
  });
  return out;
}

export async function getAccessMatrix() {
  await wait(40);
  const db = ensureAccess();
  return clone({ perms: personaAccess(db) });
}

const decorateRole = (db, m) => ({
  ...m,
  typeLabel: roleLabel(m.type),
  group: roleType(m.type)?.group,
  entityName: m.entityId ? entityName(m.entityId) : 'Lintas entitas',
  userCount: db.users.filter((u) => !u.archived && (m.type === 'trainer' ? trainerOfUser(db, u) : rolesOf(db, u).some((r) => r.id === m.id))).length,
  menuCount: Object.keys(m.access).length,
});
// Vendor atau Subcon pemilik akun eksternal; null bila belum terhubung.
const partnerRef = (db, u) => {
  if (u.trainerId) return { kind: 'trainer', id: u.trainerId, name: u.org };
  const kind = u.vendorId ? 'vendor' : u.subconId ? 'subcon' : null;
  if (!kind) return null;
  const p = (kind === 'vendor' ? db.vendors : db.subcons).find((x) => x.id === (u.vendorId || u.subconId));
  return p ? { kind, id: p.id, name: p.name, role: u.partnerRole } : null;
};
// Role yang tersimpan, ditambah Trainer untuk pegawai yang terdaftar sebagai trainer dan
// Vendor/Subcon untuk pegawai yang menerima undangan mitra.
const rolesOf = (db, u) => {
  const stored = u.roleIds.map((id) => db.masterRoles.find((m) => m.id === id)).filter(Boolean);
  const auto = trainerOfUser(db, u) && !stored.some((m) => m.type === 'trainer') && db.masterRoles.find((m) => m.type === 'trainer');
  const type = u.kind === 'INTERNAL' && !partnerAccountOff(u) && (u.vendorId ? 'vendor' : u.subconId ? 'subcon' : null);
  const partner = type && !stored.some((m) => m.type === type) && db.masterRoles.find((m) => m.type === type);
  return [...stored, auto, partner].filter(Boolean);
};
const decorateUser = (db, u) => ({
  ...u,
  partner: partnerRef(db, u),
  entityName: u.kind === 'EXTERNAL' && u.org ? partnerRef(db, u)?.name || u.org : entityName(u.entityId),
  roles: rolesOf(db, u).map((m) => ({ id: m.id, name: m.name, type: m.type, typeLabel: roleLabel(m.type) })),
});
const decorateRequest = (db, r) => {
  const u = db.users.find((x) => x.id === r.userId);
  const current = r.steps.find((s) => s.status === 'WAITING');
  return {
    ...r,
    user: u ? { name: u.name, nipp: u.nipp, email: u.email, entityName: entityName(u.entityId), position: u.position } : null,
    roles: r.roleIds.map((id) => db.masterRoles.find((m) => m.id === id)).filter(Boolean).map((m) => ({ id: m.id, name: m.name, typeLabel: roleLabel(m.type) })),
    existing: (u?.roleIds || []).map((id) => db.masterRoles.find((m) => m.id === id)?.name).filter(Boolean),
    currentStep: r.status === 'WAITING' ? current?.step || null : null,
    progress: `${r.steps.filter((s) => s.status === 'APPROVED').length}/${r.steps.length}`,
    // Atasan dari TMS; tanpa data atasan, Superadmin memutuskan langkah Atasan atas namanya.
    atasan: supervisorOf(r.userId),
  };
};

// Semua Superadmin aktif (penerima permintaan role setelah Atasan menyetujui).
export function superadminIds(db) {
  const ids = (db.users || [])
    .filter((u) => !u.archived && (u.roleIds || []).some((rid) => (db.masterRoles || []).find((m) => m.id === rid)?.type === 'superadmin'))
    .map((u) => u.id);
  return ids.length ? ids : [USERS.superadmin.id];
}
const roleNames = (db, r) => r.roleIds.map((rid) => db.masterRoles.find((m) => m.id === rid)?.name).join(', ');
const REVIEW_LINK = '/admin/user-role?tab=role&sub=review';
function toSuperadmins(db, r, n) {
  superadminIds(db).forEach((id) => notify(db, { category: 'AKSES', to: id, subject: db.users.find((u) => u.id === r.userId)?.name || '', link: REVIEW_LINK, ...n }));
}

export async function getUserRoleData() {
  await wait(80);
  const db = ensureAccess();
  return clone({
    masterRoles: db.masterRoles.map((m) => decorateRole(db, m)),
    users: db.users.map((u) => decorateUser(db, u)),
    invitations: db.invitations.map((i) => ({ ...i, partner: partnerRef(db, i), kind: i.kind || 'INTERNAL', entityName: i.entityId ? entityName(i.entityId) : i.org || '-' })),
    signups: db.signups.map((s) => ({ ...s, entityName: s.entityId ? entityName(s.entityId) : '-' })),
    requests: db.roleRequests.map((r) => decorateRequest(db, r)).sort((a, b) => b.at.localeCompare(a.at)),
  });
}

// ---------- Master Role ----------
export function masterRoleProblems(role, list = []) {
  const e = {};
  const t = roleType(role.type);
  if (!t) e.type = 'Tipe Role harus diisi';
  if (t?.entity === 'PICK' && !role.entityId) e.entityId = 'Package Entitas harus diisi';
  const desc = String(role.description || '').trim();
  if (!desc) e.description = 'Deskripsi harus diisi';
  else if (desc.length > 150) e.description = 'Deskripsi maksimal 150 karakter';
  const acc = role.access || {};
  if (!Object.keys(acc).length) e.access = 'Minimal 1 Sub Menu dan 1 Permission harus dipilih';
  else if (Object.values(acc).some((a) => !a.length)) e.access = 'Setiap Sub Menu yang dipilih harus punya minimal 1 Permission';
  if (t && !e.entityId) {
    const name = roleName(role.type, t.entity === 'HO' ? 'e0' : role.entityId);
    if (list.some((m) => m.name === name && m.id !== role.id)) e.type = `Role ${name} sudah ada. Ubah role yang ada.`;
  }
  return e;
}

export async function saveMasterRole({ scope, role }) {
  await wait();
  requireSuperadmin(scope);
  return mutate((db) => {
    const t = roleType(role.type);
    const entityId = t?.entity === 'HO' ? 'e0' : t?.entity === 'PICK' ? role.entityId : null;
    const next = { ...role, entityId, description: String(role.description || '').trim() };
    const problems = masterRoleProblems(next, db.masterRoles);
    if (Object.keys(problems).length) fail(Object.values(problems)[0]);
    if (role.id === 'mr1' && !(next.access['admin.userrole'] || []).includes('view')) fail('Akses User & Role Management pada role Super Admin tidak bisa dicabut.');
    const at = now();
    const existing = role.id ? db.masterRoles.find((m) => m.id === role.id) : null;
    if (existing) Object.assign(existing, { type: next.type, entityId, description: next.description, access: next.access, name: roleName(next.type, entityId), updatedAt: at });
    else db.masterRoles.push({ id: uid('mr'), type: next.type, entityId, description: next.description, access: next.access, name: roleName(next.type, entityId), createdAt: at, updatedAt: at });
    return true;
  });
}

// ---------- User ----------
const log = (u, action, by = 'Superadmin') => {
  u.log = [{ at: now(), by, action }, ...(u.log || [])];
};

export async function assignRoles({ scope, userId, roleIds }) {
  await wait();
  requireSuperadmin(scope);
  if (!roleIds.length) fail('Pilih minimal satu role.');
  return mutate((db) => {
    const u = db.users.find((x) => x.id === userId);
    if (!u) fail('User tidak ditemukan.');
    const roles = roleIds.map((id) => db.masterRoles.find((m) => m.id === id)).filter(Boolean);
    if (u.kind === 'EXTERNAL') fail('Role akun eksternal mengikuti Vendor, Subcon, atau profil trainernya.');
    if (roles.some((m) => m.type === 'trainer')) fail('Role Trainer diberikan otomatis kepada pegawai yang terdaftar di menu Trainer.');
    const wrongKind = roles.find((m) => (roleType(m.type).kind === 'MITRA') !== (u.kind === 'EXTERNAL'));
    if (wrongKind) fail(`${wrongKind.name} tidak bisa diberikan ke ${u.kind === 'EXTERNAL' ? 'user eksternal' : 'pegawai internal'}.`);
    if (u.id === 'u-sa' && !roleIds.includes('mr1')) fail('Role Super Admin Anda sendiri tidak bisa dicabut.');
    const before = u.roleIds.map((id) => db.masterRoles.find((m) => m.id === id)?.name).join(', ');
    u.roleIds = [...new Set(u.kind === 'INTERNAL' ? ['mr9', ...roleIds] : roleIds)];
    log(u, `Role diubah: ${before || '-'} → ${u.roleIds.map((id) => db.masterRoles.find((m) => m.id === id)?.name).join(', ')}`);
    notify(db, { category: 'AKSES', to: u.id, title: 'Role Anda diubah', subject: u.roleIds.map((id) => db.masterRoles.find((m) => m.id === id)?.name).join(', '), from: 'Superadmin', link: '/belajar/akses-role' });
    return true;
  });
}

export async function setUserArchived({ scope, userId, archived }) {
  await wait();
  requireSuperadmin(scope);
  return mutate((db) => {
    const u = db.users.find((x) => x.id === userId);
    if (!u) fail('User tidak ditemukan.');
    if (u.id === 'u-sa' && archived) fail('Akun Superadmin Anda sendiri tidak bisa diarsipkan.');
    if (archived && isLastPic(db, u)) fail('Akun ini satu-satunya PIC utama aktif. Tunjuk atau undang penggantinya dulu lewat tab Akun di profil mitranya.');
    const taken = !archived && !u.partnerOff && seatProblem(db, u);
    // Karyawan internal tetap dipulihkan; hanya akun mitranya yang dilepas karena sudah ada penggantinya.
    if (taken && u.kind !== 'INTERNAL') fail(taken);
    u.archived = archived;
    if (taken) u.partnerOff = true;
    log(u, archived ? 'Diarsipkan: akses ke Portaverse ditutup' : taken ? 'Dipulihkan dari arsip sebagai karyawan; akun mitranya sudah digantikan' : 'Dipulihkan dari arsip');
    return true;
  });
}

// ---------- Undangan ----------
export const mdmLookup = (nipp) => EMPLOYEES.find((e) => e.nipp === String(nipp || '').trim()) || null;

export async function inviteUser({ scope, kind = 'INTERNAL', nipp, name, email, org }) {
  await wait(300);
  requireSuperadmin(scope);
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email || ''))) fail('Format email tidak valid.');
  const mdm = kind === 'INTERNAL' ? mdmLookup(nipp) : null;
  if (kind === 'INTERNAL' && !mdm) fail('NIPP tidak ditemukan di data MDM.');
  // User eksternal tanpa mitra: masuk Review Signup, lalu bisa dipilih sebagai PIC atau akun mitra.
  if (kind === 'EXTERNAL' && !String(name || '').trim()) fail('Nama harus diisi.');
  return mutate((db) => {
    if (db.users.some((u) => u.email.toLowerCase() === email.toLowerCase() || (mdm && u.nipp === mdm.nipp))) fail('User ini sudah punya akun Portaverse.');
    if (db.invitations.some((i) => i.email.toLowerCase() === email.toLowerCase() && i.status === 'SENT')) fail('Undangan untuk email ini masih aktif.');
    const at = now();
    const id = kind === 'EXTERNAL' ? `EXT-${20000 + db.invitations.length + 50}` : mdm.nipp;
    db.invitations.unshift({ id: uid('iv'), kind, nipp: id, name: kind === 'INTERNAL' ? mdm.name : name.trim(), email, entityId: mdm?.entityId || null, org: mdm?.unit || String(org || '').trim() || '-', status: 'SENT', sentAt: at, expiresAt: dayjs(at).add(7, 'day').format('YYYY-MM-DDTHH:mm:ss'), log: [{ at, action: 'Undangan dikirim' }] });
    return true;
  });
}

export async function resendInvitation({ scope, id }) {
  await wait(300);
  requireSuperadmin(scope);
  return mutate((db) => {
    const i = db.invitations.find((x) => x.id === id);
    if (!i) fail('Undangan tidak ditemukan.');
    const at = now();
    Object.assign(i, { status: 'SENT', sentAt: at, expiresAt: dayjs(at).add(7, 'day').format('YYYY-MM-DDTHH:mm:ss') });
    i.log = [{ at, action: 'Undangan dikirim ulang' }, ...(i.log || [])];
    tellInvitee(db, i);
    return true;
  });
}

// ---------- Review signup ----------
export async function decideSignup({ scope, id, approve, skActiveUntil, note }) {
  await wait();
  requireSuperadmin(scope);
  return mutate((db) => {
    const s = db.signups.find((x) => x.id === id);
    if (!s || s.approval !== 'WAITING') fail('Pendaftaran ini sudah diputuskan.');
    if (!approve && !String(note || '').trim()) fail('Alasan reject harus diisi.');
    if (approve && s.kind === 'INTERNAL' && !skActiveUntil) fail('Tanggal masa aktif SK harus diisi.');
    s.approval = approve ? 'APPROVED' : 'REJECTED';
    s.emailStatus = 'SENT';
    s.decidedAt = now();
    if (!approve) s.rejectNote = note;
    else {
      s.skActiveUntil = skActiveUntil || null;
      db.users.push({
        id: uid('u'), name: s.name, nipp: s.nipp, email: s.email, entityId: s.entityId || 'e0', kind: s.kind, position: s.kind === 'INTERNAL' ? s.employeeStatus : 'User eksternal', phone: s.phone && s.phone !== '-' ? s.phone : '', ...(s.kind === 'EXTERNAL' && s.org ? { org: s.org } : {}),
        roleIds: s.kind === 'INTERNAL' ? ['mr9'] : [], status: 'ACTIVE', archived: false, registeredAt: s.registeredAt, lastLogin: null,
        log: [{ at: now(), by: 'Superadmin', action: 'Pendaftaran disetujui' }],
      });
    }
    return true;
  });
}

// ---------- Request role ----------
export async function requestRole({ userId, roleIds, reason }) {
  await wait();
  if (!roleIds.length) fail('Silakan pilih minimal 1 role.');
  if (String(reason || '').trim().length < 10) fail('Alasan minimal 10 karakter.');
  return mutate((db) => {
    const u = db.users.find((x) => x.id === userId);
    if (!u) fail('User tidak ditemukan.');
    if (db.roleRequests.some((r) => r.userId === userId && r.status === 'WAITING')) fail('Masih ada permintaan role yang menunggu persetujuan.');
    const r = {
      id: uid('rq'), userId, roleIds, reason: reason.trim(), at: now(), status: 'WAITING',
      steps: [{ step: 'ATASAN', status: 'WAITING', by: null, at: null, note: '' }, { step: 'SUPERADMIN', status: 'WAITING', by: null, at: null, note: '' }],
    };
    db.roleRequests.unshift(r);
    // Langkah pertama milik Atasan; tanpa data atasan langsung ke Superadmin.
    const boss = supervisorOf(userId);
    if (boss) notify(db, { category: 'AKSES', to: boss.id, title: 'Bawahan mengajukan role', subject: `${u.name} · ${roleNames(db, r)}`, reason: reason.trim(), from: u.name, link: `/tim?tab=role&permintaan=${r.id}` });
    else toSuperadmins(db, r, { title: 'Permintaan role baru', reason: reason.trim() });
    return true;
  });
}

// Bawahan Atasan yang mengajukan role (Tim Saya → Permintaan role).
export async function getTeamRoleRequests({ userId }) {
  await wait(60);
  const db = ensureAccess();
  return clone(db.roleRequests.filter((r) => supervisorOf(r.userId)?.id === userId).map((r) => decorateRequest(db, r)).sort((a, b) => b.at.localeCompare(a.at)));
}

// Langkah Atasan diputuskan Atasan bawahan itu (`userId`). Superadmin hanya
// memutuskannya bila pegawai tidak punya data atasan (prototype).
export async function decideRoleRequest({ scope, userId = null, id, approve, note }) {
  await wait();
  const n = String(note || '').trim();
  if (!approve && n.length < 10) fail('Alasan reject minimal 10 karakter.');
  if (n.length > 150) fail('Alasan reject maksimal 150 karakter.');
  return mutate((db) => {
    const r = db.roleRequests.find((x) => x.id === id);
    if (!r || r.status !== 'WAITING') fail('Permintaan ini sudah diputuskan.');
    const s = r.steps.find((x) => x.status === 'WAITING');
    const u = db.users.find((x) => x.id === r.userId);
    const boss = supervisorOf(r.userId);
    const isSA = scope?.role === 'superadmin';
    if (s.step === 'ATASAN' && boss && userId !== boss.id) fail(`Langkah ini menunggu keputusan atasan, ${boss.name}.`);
    if ((s.step === 'SUPERADMIN' || !boss) && !isSA) fail('Hanya Superadmin yang bisa memutuskan langkah ini.');
    Object.assign(s, { status: approve ? 'APPROVED' : 'REJECTED', by: s.step === 'ATASAN' ? `Atasan · ${boss ? boss.name : entityName(u?.entityId)}` : 'Superadmin', at: now(), note: n });
    if (!approve) {
      r.status = 'REJECTED';
      r.steps.filter((x) => x.status === 'WAITING').forEach((x) => (x.status = 'SKIPPED'));
      notify(db, { category: 'AKSES', to: r.userId, title: 'Permintaan role ditolak', subject: r.roleIds.map((rid) => db.masterRoles.find((m) => m.id === rid)?.name).join(', '), reason: n, from: s.by, link: '/belajar/akses-role' });
      return 'REJECTED';
    }
    if (r.steps.some((x) => x.status === 'WAITING')) {
      toSuperadmins(db, r, { title: 'Permintaan role disetujui atasan, menunggu keputusan Anda', reason: r.reason, from: s.by });
      return 'NEXT';
    }
    r.status = 'APPROVED';
    notify(db, { category: 'AKSES', to: r.userId, title: 'Permintaan role disetujui', subject: r.roleIds.map((rid) => db.masterRoles.find((m) => m.id === rid)?.name).join(', '), from: 'Superadmin', link: '/belajar/akses-role' });
    if (u) {
      u.roleIds = [...new Set([...u.roleIds, ...r.roleIds])];
      log(u, `Role ditambahkan dari permintaan: ${r.roleIds.map((rid) => db.masterRoles.find((m) => m.id === rid)?.name).join(', ')}`);
    }
    return 'APPROVED';
  });
}

export async function getMyRoleAccess({ userId }) {
  await wait(60);
  const db = ensureAccess();
  const u = db.users.find((x) => x.id === userId);
  return clone({
    user: u ? decorateUser(db, u) : null,
    requests: db.roleRequests.filter((r) => r.userId === userId).map((r) => decorateRequest(db, r)),
    available: db.masterRoles.filter((m) => roleType(m.type).kind === 'PEGAWAI' && m.type !== 'superadmin' && !(u?.roleIds || []).includes(m.id)).map((m) => decorateRole(db, m)),
  });
}
