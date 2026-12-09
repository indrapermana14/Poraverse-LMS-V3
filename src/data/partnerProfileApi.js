// Profil Vendor dan Profil Subcon beserta evaluasi mitra (catatan user 2026-12-09).
// - Pemilik (Vendor atau Subcon itu sendiri) mengisi profil lewat satu form.
// - Admin Corpu dalam cakupan menilai Vendor; Vendor menilai Subcon miliknya.
// - Evaluasi disimpan per bulan dengan riwayat; nilai profil = rata-rata
//   evaluasi 12 bulan terakhir (di LMS lama evaluasi terbaru menimpa yang lama).
// Data master (nama, PIC, status, masa berlaku) tetap dikelola di menu Mitra.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { entityName, inScope } from './rules';
import { notify } from './notify';
import { ADMIN_TITLE, classParticipants } from './opsApi';
import { deleteVendorContact, saveVendorContact } from './contactApi';
import { ALL_FUNCTIONS, RUMPUN_NAMES } from './orgData';

const wait = (ms = 100) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const clean = (v) => String(v ?? '').trim();
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
const round1 = (n) => (n === null || n === undefined ? null : Math.round(n * 10) / 10);

// ---------- Isi form evaluasi (11 pertanyaan, 4 bagian, skala 1–5) ----------
export const EVAL_SCALE = [
  { value: 1, label: 'Sangat kurang' },
  { value: 2, label: 'Kurang' },
  { value: 3, label: 'Cukup' },
  { value: 4, label: 'Baik' },
  { value: 5, label: 'Sangat baik' },
];
export const EVAL_SECTIONS = [
  {
    key: 'sla',
    label: 'Service Level Agreement (SLA)',
    short: 'SLA',
    questions: ['Kepatuhan terhadap SLA Learning Wallet', 'Konsistensi dalam menjalankan SLA', 'Tanggung jawab terhadap permasalahan dan memberikan solusi'],
  },
  {
    key: 'pelaporan',
    label: 'Pelaporan',
    short: 'Pelaporan',
    questions: ['Ketepatan waktu penyampaian laporan', 'Kesesuaian format data laporan', 'Kemampuan memperbaiki laporan dengan cepat dan tepat'],
  },
  {
    key: 'komunikasi',
    label: 'Komunikasi',
    short: 'Komunikasi',
    questions: ['Responsif dalam menanggapi keluhan mitra dan pengguna', 'Berkoordinasi dalam menanggapi keluhan mitra dan pengguna', 'Bekerja sama dengan baik dan mudah dihubungi oleh mitra dan pengguna'],
  },
  {
    key: 'penagihan',
    label: 'Dokumen penagihan',
    short: 'Penagihan',
    questions: ['Kesesuaian tagihan dengan harga di katalog Learning Wallet', 'Pengiriman tagihan sesuai konfirmasi pelaksanaan (rekap sementara)'],
  },
];
export const EVAL_COUNT = EVAL_SECTIONS.reduce((n, s) => n + s.questions.length, 0);
export const EVAL_MONTHS = 12;
// Posisi awal tiap bagian di larik jawaban.
const SECTION_RANGE = EVAL_SECTIONS.reduce((acc, s) => {
  const start = acc.length ? acc[acc.length - 1][1] : 0;
  return [...acc, [start, start + s.questions.length]];
}, []);

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
export const periodLabel = (p) => {
  const [y, m] = String(p || '').split('-');
  return MONTHS[Number(m) - 1] ? `${MONTHS[Number(m) - 1]} ${y}` : '-';
};
// Periode yang bisa dinilai: bulan berjalan dan 11 bulan sebelumnya.
export const evalPeriods = (today = dayjs()) =>
  Array.from({ length: EVAL_MONTHS }, (_, i) => {
    const value = today.subtract(i, 'month').format('YYYY-MM');
    return { value, label: periodLabel(value) };
  });

export const PROFILE_LIMIT = {
  about: 2000,
  address: 200,
  website: 120,
  galleryTitle: [3, 80],
  galleryDescription: 300,
  galleryItems: 24,
  documents: 10,
  documentBytes: 10 * 1024 * 1024,
  note: 1000,
  contacts: 10,
};
export const DOCUMENT_ACCEPT = '.pdf,.doc,.docx,.jpg,.jpeg,.png';
const DOCUMENT_RE = /\.(pdf|docx?|jpe?g|png)$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{8,15}$/;

const keyOf = (kind, id) => `${kind}:${id}`;
const EMPTY_PROFILE = { about: '', address: '', website: '', rumpun: [], fields: [], logoId: null, coverId: null, gallery: [], documents: [], contacts: [] };

// ---------- Data contoh (dibuat sekali, juga setelah data diatur ulang) ----------
const SAMPLE_PROFILE = {
  'vendor:v1': {
    about:
      'PT Mitra Latih Nusantara menyelenggarakan pelatihan operasional pelabuhan dan K3 sejak 2012. Tim kami terdiri dari praktisi terminal, ahli K3 umum, dan perancang pembelajaran yang terbiasa menyusun kelas tatap muka maupun daring untuk pegawai Pelindo Group.',
    address: 'Jl. Yos Sudarso No. 18, Tanjung Priok, Jakarta Utara',
    website: 'mitralatih.contoh.id',
    rumpun: ['Operasi Terminal', 'Kepatuhan'],
    fields: ['Pelayanan Terminal Peti kemas', 'Logistik', 'Pengelolaan K3L'],
    gallery: [
      { title: 'Simulasi bongkar muat peti kemas', description: 'Praktik lapangan bersama operator terminal di Tanjung Priok.', cover: 1 },
      { title: 'Kelas K3 dasar angkatan 12', description: 'Sesi tatap muka dua hari untuk pegawai baru.', cover: 3 },
      { title: 'Pelatihan tanggap darurat', description: 'Latihan evakuasi dan penggunaan alat pemadam.', cover: 5 },
    ],
  },
  'vendor:v2': {
    about: 'PT Edukasi Bahari Indonesia fokus pada pelatihan manajemen, kepemimpinan, dan pengolahan data untuk perusahaan kepelabuhanan.',
    address: 'Jl. Pasoso No. 1, Tanjung Priok, Jakarta Utara',
    website: 'edukasibahari.contoh.id',
    rumpun: ['Strategi dan Bisnis', 'Sumber Daya Manusia'],
    fields: ['Strategi Perusahaan', 'Pengelolaan SDM'],
    gallery: [{ title: 'Lokakarya analisis data operasi', description: 'Peserta mengolah data kunjungan kapal menjadi dasbor.', cover: 2 }],
  },
  'vendor:v3': {
    about: 'CV Samudra Kompetensi menyediakan pelatihan teknik pelabuhan: perawatan alat, kelistrikan, dan fasilitas dermaga.',
    address: 'Jl. Perak Timur No. 44, Surabaya',
    website: '',
    rumpun: ['Teknik'],
    fields: ['Pengelolaan Peralatan', 'Teknik Mesin', 'Teknik Elektro'],
    gallery: [],
  },
  'subcon:s1': {
    about: 'CV Mitra Materi Edukasi menyusun materi dan soal untuk kelas K3 dan operasional, serta menyediakan trainer bersertifikat.',
    address: 'Jl. Enggano No. 7, Jakarta Utara',
    website: 'mitramateri.contoh.id',
    rumpun: ['Kepatuhan', 'Operasi Terminal'],
    fields: ['Pengelolaan K3L', 'Pelayanan Terminal Non Peti kemas'],
    gallery: [
      { title: 'Modul K3 lingkungan', description: 'Contoh modul dan lembar kerja peserta.', cover: 4 },
      { title: 'Sesi praktik penanganan limbah B3', description: 'Dipandu trainer bersertifikat.', cover: 0 },
    ],
    contacts: [{ name: 'Nadia Paramitha', role: 'Koordinator trainer', email: 'nadia@mitramateri.contoh.id', phone: '081234500011' }],
  },
  'subcon:s2': {
    about: 'PT Sinergi Konten Nusantara memproduksi video pembelajaran dan materi interaktif untuk kelas daring.',
    address: 'Jl. Kemang Raya No. 21, Jakarta Selatan',
    website: 'sinergikonten.contoh.id',
    rumpun: ['Teknologi Informasi dan ICT'],
    fields: ['Sistem Informasi dan Komunikasi'],
    gallery: [{ title: 'Studio rekaman materi', description: 'Proses produksi video chapter.', cover: 6 }],
  },
  'subcon:s3': {
    about: 'CV Kreasi Modul Bahari menyusun modul manajemen dan studi kasus untuk kelas kepemimpinan.',
    address: '',
    website: '',
    rumpun: ['Sumber Daya Manusia'],
    fields: ['Budaya Korporasi'],
    gallery: [],
  },
};
// [mitra, bulan lalu ke-, penilai, jawaban, catatan]
const SAMPLE_EVALS = [
  ['vendor:v1', 1, 'u-entitas', [5, 4, 4, 4, 4, 5, 5, 4, 5, 4, 4], 'Laporan kelas tepat waktu. Tagihan periode ini perlu dilampiri rekap kehadiran.'],
  ['vendor:v1', 2, 'u-crpu', [4, 4, 4, 3, 4, 4, 4, 4, 5, 4, 3], 'Format laporan sempat berbeda dari templat, sudah diperbaiki dalam dua hari.'],
  ['vendor:v1', 4, 'u-entitas', [4, 3, 4, 3, 3, 4, 4, 4, 4, 4, 4], ''],
  ['vendor:v2', 1, 'u-crpu', [4, 4, 5, 4, 4, 4, 5, 5, 5, 4, 4], 'Koordinasi baik, respons keluhan peserta cepat.'],
  ['vendor:v2', 3, 'u-crpu', [4, 4, 4, 4, 3, 4, 4, 4, 4, 3, 4], ''],
  ['vendor:v3', 2, 'u-crpu', [3, 3, 4, 3, 3, 3, 4, 3, 4, 4, 3], 'Laporan pelaksanaan terlambat satu minggu.'],
  ['subcon:s1', 1, 'vendor:v1', [5, 5, 4, 4, 5, 4, 5, 4, 5, 4, 4], 'Materi siap sebelum tenggat, revisi cepat.'],
  ['subcon:s1', 3, 'vendor:v1', [4, 4, 4, 4, 4, 3, 4, 4, 4, 4, 4], ''],
  ['subcon:s2', 2, 'vendor:v1', [4, 3, 4, 3, 3, 4, 4, 3, 4, 4, 4], 'Video chapter 3 perlu direkam ulang; komunikasi lancar.'],
  ['subcon:s3', 1, 'vendor:v2', [4, 4, 4, 4, 4, 4, 5, 4, 4, 4, 4], ''],
];
const SAMPLE_EVALUATOR = {
  'u-crpu': { name: 'Bagus Prasetyo', role: 'Admin Corpu Pusat' },
  'u-entitas': { name: 'Sari Indrawati', role: 'Admin Corpu Entitas' },
  'vendor:v1': { name: 'Rina Kartika', role: 'PT Mitra Latih Nusantara' },
  'vendor:v2': { name: 'Yudi Hartono', role: 'PT Edukasi Bahari Indonesia' },
};

function ensure() {
  const db = loadDb();
  if (db.sampleFlags?.partnerProfiles && db.partnerProfiles && db.partnerEvaluations) return db;
  return mutate((d) => {
    d.sampleFlags = { ...(d.sampleFlags || {}), partnerProfiles: true };
    const exists = (key) => {
      const [kind, id] = key.split(':');
      return (kind === 'vendor' ? d.vendors : d.subcons || []).some((x) => x.id === id);
    };
    const profiles = { ...(d.partnerProfiles || {}) };
    Object.entries(SAMPLE_PROFILE).forEach(([key, p]) => {
      if (profiles[key] || !exists(key)) return;
      const added = (key.startsWith('vendor') ? d.vendors : d.subcons).find((x) => x.id === key.split(':')[1])?.addedAt || now();
      profiles[key] = {
        ...clone(EMPTY_PROFILE),
        ...clone(p),
        gallery: (p.gallery || []).map((g, i) => ({ id: `gl-${key.replace(':', '-')}-${i}`, courseId: null, imageId: null, createdAt: dayjs(added).add(20 + i * 35, 'day').format('YYYY-MM-DDTHH:mm:ss'), ...g })),
        contacts: (p.contacts || []).map((c, i) => ({ id: `pc-${key.replace(':', '-')}-${i}`, ...c })),
      };
    });
    d.partnerProfiles = profiles;
    const evals = [...(d.partnerEvaluations || [])];
    SAMPLE_EVALS.forEach(([key, back, by, answers, note]) => {
      if (!exists(key)) return;
      const [kind, partnerId] = key.split(':');
      const month = dayjs().subtract(back, 'month');
      const period = month.format('YYYY-MM');
      if (evals.some((e) => e.kind === kind && e.partnerId === partnerId && e.period === period && e.evaluatorKey === by)) return;
      const at = month.endOf('month').add(4, 'day').format('YYYY-MM-DDT10:15:00');
      evals.push({ id: `pe-${kind}-${partnerId}-${back}`, kind, partnerId, period, evaluatorKey: by, evaluatorName: SAMPLE_EVALUATOR[by].name, evaluatorRole: SAMPLE_EVALUATOR[by].role, answers, note, at, updatedAt: at });
    });
    d.partnerEvaluations = evals;
    return d;
  });
}

// ---------- Hak akses ----------
const vendorOf = (db, id) => (db.vendors || []).find((v) => v.id === id) || null;
const subconOf = (db, id) => (db.subcons || []).find((s) => s.id === id) || null;

// Siapa boleh apa: pemilik mengubah profil; penilai mengisi evaluasi;
// Admin dalam cakupan Vendor induk hanya melihat profil Subcon.
function resolve(db, scope, kind, id) {
  if (kind === 'vendor') {
    const v = vendorOf(db, id);
    const owner = !!v && scope?.kind === 'vendor' && scope.vendorId === v.id;
    const admin = !!v && scope?.kind === 'admin' && inScope(scope, v.entityId);
    const child = !!v && scope?.kind === 'subcon' && subconOf(db, scope.subconId)?.vendorId === v.id;
    if (!owner && !admin && !child) fail('Profil Vendor tidak ditemukan atau di luar cakupan Anda.');
    return { partner: v, vendor: v, can: { edit: owner, evaluate: admin, seeEvaluations: owner || admin } };
  }
  if (kind === 'subcon') {
    const s = subconOf(db, id);
    const v = s && vendorOf(db, s.vendorId);
    const owner = !!s && scope?.kind === 'subcon' && scope.subconId === s.id;
    const parent = !!s && scope?.kind === 'vendor' && scope.vendorId === s.vendorId;
    const admin = !!s && scope?.kind === 'admin' && inScope(scope, v?.entityId);
    if (!owner && !parent && !admin) fail('Profil Subcon tidak ditemukan atau di luar cakupan Anda.');
    return { partner: s, vendor: v, can: { edit: owner, evaluate: parent, seeEvaluations: true } };
  }
  return fail('Jenis mitra tidak dikenal.');
}
const profileOf = (db, kind, id) => ({ ...clone(EMPTY_PROFILE), ...clone((db.partnerProfiles || {})[keyOf(kind, id)] || {}) });
// Di dalam mutate: profil dibuat bila belum ada.
function editable(db, scope, kind, id) {
  const { partner, can } = resolve(db, scope, kind, id);
  if (!can.edit) fail('Profil hanya bisa diubah oleh pemiliknya.');
  db.partnerProfiles = db.partnerProfiles || {};
  const key = keyOf(kind, id);
  db.partnerProfiles[key] = { ...clone(EMPTY_PROFILE), ...(db.partnerProfiles[key] || {}) };
  return { partner, profile: db.partnerProfiles[key] };
}
const evaluatorKeyOf = (scope, user) => (scope?.kind === 'vendor' ? `vendor:${scope.vendorId}` : user?.id || 'admin');

// ---------- Hitungan ----------
const evalAvg = (e) => mean(e.answers);
const sectionAvgs = (answers) => SECTION_RANGE.map(([a, b]) => mean(answers.slice(a, b)));
const recentFrom = () => dayjs().subtract(EVAL_MONTHS - 1, 'month').format('YYYY-MM');

function evaluationSummary(list) {
  const from = recentFrom();
  const recent = list.filter((e) => e.period >= from);
  return {
    avg: round1(mean(recent.map(evalAvg))),
    count: recent.length,
    total: list.length,
    sections: EVAL_SECTIONS.map((s, i) => ({ key: s.key, label: s.label, short: s.short, avg: round1(mean(recent.map((e) => sectionAvgs(e.answers)[i]))) })),
  };
}
const evaluationsOf = (db, kind, id) => (db.partnerEvaluations || []).filter((e) => e.kind === kind && e.partnerId === id);

function partnerClasses(db, kind, id) {
  const published = (courseId) => {
    const c = db.courses.find((x) => x.id === courseId);
    return c && c.status === 'PUBLISHED' && !c.archived ? c : null;
  };
  return (db.classes || []).filter((k) => {
    if (k.archived) return false;
    const c = published(k.courseId);
    if (!c) return false;
    return kind === 'vendor' ? c.vendorId === id : k.subconId === id;
  });
}
// Rata-rata penilaian peserta (1–5) dari kelas mitra, termasuk peserta contoh.
function participantRating(db, classes) {
  const ratings = classes.flatMap((k) => classParticipants(db, k).map((p) => p.rating).filter((r) => r !== null && r !== undefined));
  return { avg: round1(mean(ratings)), count: ratings.length };
}

// ---------- Baca ----------
export async function getPartnerProfile({ scope, user, kind, id }) {
  await wait();
  const db = ensure();
  const { partner, vendor, can } = resolve(db, scope, kind, id);
  const profile = profileOf(db, kind, id);
  const classes = partnerClasses(db, kind, id);
  const courseIds = [...new Set(classes.map((k) => k.courseId))];
  const courses = courseIds.map((cid) => db.courses.find((c) => c.id === cid)).filter(Boolean);
  const myKey = evaluatorKeyOf(scope, user);
  const evals = evaluationsOf(db, kind, id);
  const history = evals
    .map((e) => ({
      id: e.id,
      period: e.period,
      periodLabel: periodLabel(e.period),
      evaluatorName: e.evaluatorName,
      evaluatorRole: e.evaluatorRole,
      avg: round1(evalAvg(e)),
      sections: sectionAvgs(e.answers).map(round1),
      answers: e.answers,
      note: e.note || '',
      at: e.at,
      updatedAt: e.updatedAt,
      mine: can.evaluate && e.evaluatorKey === myKey,
    }))
    .sort((a, b) => b.period.localeCompare(a.period) || b.updatedAt.localeCompare(a.updatedAt));
  const summary = evaluationSummary(evals);

  const contacts =
    kind === 'vendor'
      ? (db.vendorContacts || []).filter((c) => c.vendorId === id).map((c) => ({ id: c.id, name: c.name, role: '', email: c.email || '', phone: c.phone || '' }))
      : profile.contacts || [];

  return clone({
    kind,
    can,
    partner: {
      id: partner.id,
      name: partner.name,
      field: partner.field || '',
      pic: partner.pic || '',
      email: partner.email || '',
      phone: partner.phone || '',
      status: partner.status,
      statusReason: partner.statusReason || '',
      addedAt: partner.addedAt,
      type: partner.type || null,
      validFrom: partner.validFrom || null,
      validUntil: partner.validUntil || null,
      entityId: vendor?.entityId || null,
      entityName: entityName(vendor?.entityId),
      vendorId: kind === 'subcon' ? partner.vendorId : null,
      vendorName: kind === 'subcon' ? vendor?.name || '-' : null,
      vendorStatus: kind === 'subcon' ? vendor?.status || null : null,
    },
    profile: { about: profile.about, address: profile.address, website: profile.website, rumpun: profile.rumpun, fields: profile.fields, logoId: profile.logoId, coverId: profile.coverId },
    contacts: [...contacts].sort((a, b) => a.name.localeCompare(b.name, 'id')),
    gallery: [...(profile.gallery || [])]
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
      .map((g) => ({ ...g, courseTitle: g.courseId ? db.courses.find((c) => c.id === g.courseId)?.title || null : null })),
    documents: [...(profile.documents || [])].sort((a, b) => (b.uploadedAt || '').localeCompare(a.uploadedAt || '')),
    courseOptions: courses.map((c) => ({ value: c.id, label: c.title })).sort((a, b) => a.label.localeCompare(b.label, 'id')),
    stats: { courses: courses.length, classes: classes.length, participants: classes.reduce((n, k) => n + (Number(k.seatsTaken) || 0), 0) },
    rating: participantRating(db, classes),
    evaluation: can.seeEvaluations ? { ...summary, history } : { avg: summary.avg, count: summary.count, total: summary.total, sections: [], history: [] },
    evaluatorLabel: kind === 'vendor' ? 'Admin Corpu' : 'Vendor',
    subcons:
      kind === 'vendor'
        ? (db.subcons || [])
            .filter((s) => s.vendorId === id)
            .map((s) => {
              const sum = evaluationSummary(evaluationsOf(db, 'subcon', s.id));
              return { id: s.id, name: s.name, field: s.field || '', pic: s.pic || '', status: s.status, classCount: db.classes.filter((k) => k.subconId === s.id && !k.archived).length, evalAvg: sum.avg, evalCount: sum.count };
            })
        : [],
    trainers:
      kind === 'subcon'
        ? (db.trainers || []).filter((t) => t.subconId === id && !t.archived).map((t) => ({ id: t.id, name: t.name, expertise: t.expertise || '', kind: t.kind, status: t.status }))
        : [],
    trainerCount: kind === 'vendor' ? (db.trainers || []).filter((t) => !t.archived && (t.ownerVendorId === id || (t.subconId && subconOf(db, t.subconId)?.vendorId === id))).length : 0,
  });
}

// ---------- Ubah profil (pemilik) ----------
export function profileProblems(values) {
  const err = {};
  if (clean(values.about).length > PROFILE_LIMIT.about) err.about = `Maksimal ${PROFILE_LIMIT.about} huruf`;
  if (clean(values.address).length > PROFILE_LIMIT.address) err.address = `Maksimal ${PROFILE_LIMIT.address} huruf`;
  const web = clean(values.website);
  if (web.length > PROFILE_LIMIT.website) err.website = `Maksimal ${PROFILE_LIMIT.website} huruf`;
  else if (web && (/\s/.test(web) || !web.replace(/^https?:\/\//i, '').includes('.'))) err.website = 'Tulis alamat situs, contoh: namaperusahaan.co.id';
  return err;
}

export async function savePartnerProfile({ scope, kind, id, values }) {
  await wait();
  ensure();
  const problems = profileProblems(values || {});
  if (Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    const { profile } = editable(db, scope, kind, id);
    const rumpun = (values.rumpun || []).filter((r) => RUMPUN_NAMES.includes(r));
    Object.assign(profile, {
      about: clean(values.about),
      address: clean(values.address),
      website: clean(values.website),
      rumpun,
      fields: (values.fields || []).filter((f) => ALL_FUNCTIONS.includes(f)),
      logoId: values.logoId || null,
      coverId: values.coverId || null,
      updatedAt: now(),
    });
    return true;
  });
}

// ---------- Kontak ----------
// Vendor memakai daftar contact person yang sudah ada (contactApi);
// Subcon menyimpan kontak tambahan di profilnya.
export async function savePartnerContact({ scope, kind, id, contact }) {
  if (kind === 'vendor') {
    if (!(scope?.kind === 'vendor' && scope.vendorId === id)) fail('Kontak hanya bisa diubah oleh pemilik profil.');
    try {
      return await saveVendorContact({ scope, id: contact.id, name: contact.name, email: contact.email, phone: contact.phone });
    } catch (e) {
      return fail(e.userMessage || e.message);
    }
  }
  await wait();
  ensure();
  const name = clean(contact?.name);
  const email = clean(contact?.email);
  const phone = clean(contact?.phone).replace(/[\s-]/g, '');
  if (!name) fail('Nama kontak wajib diisi.');
  if (email && !EMAIL_RE.test(email)) fail('Email kontak tidak valid.');
  if (phone && !PHONE_RE.test(phone)) fail('Nomor telepon kontak tidak valid.');
  return mutate((db) => {
    const { profile } = editable(db, scope, kind, id);
    profile.contacts = profile.contacts || [];
    if (profile.contacts.some((c) => c.id !== contact.id && c.name.toLowerCase() === name.toLowerCase())) fail('Nama ini sudah ada di daftar.');
    const data = { name, role: clean(contact.role), email, phone };
    const hit = contact.id && profile.contacts.find((c) => c.id === contact.id);
    if (hit) Object.assign(hit, data);
    else {
      if (profile.contacts.length >= PROFILE_LIMIT.contacts) fail(`Maksimal ${PROFILE_LIMIT.contacts} kontak.`);
      profile.contacts.push({ id: uid('pc'), ...data });
    }
    return true;
  });
}

export async function deletePartnerContact({ scope, kind, id, contactId }) {
  if (kind === 'vendor') {
    if (!(scope?.kind === 'vendor' && scope.vendorId === id)) fail('Kontak hanya bisa diubah oleh pemilik profil.');
    try {
      return await deleteVendorContact({ scope, id: contactId });
    } catch (e) {
      return fail(e.userMessage || e.message);
    }
  }
  await wait();
  return mutate((db) => {
    const { profile } = editable(db, scope, kind, id);
    profile.contacts = (profile.contacts || []).filter((c) => c.id !== contactId);
    return true;
  });
}

// ---------- Galeri ----------
export async function addGalleryItem({ scope, kind, id, item }) {
  await wait();
  ensure();
  const title = clean(item?.title);
  const description = clean(item?.description);
  const [min, max] = PROFILE_LIMIT.galleryTitle;
  if (title.length < min || title.length > max) fail(`Judul galeri ${min}–${max} huruf.`);
  if (description.length > PROFILE_LIMIT.galleryDescription) fail(`Deskripsi maksimal ${PROFILE_LIMIT.galleryDescription} huruf.`);
  if (!item.imageId) fail('Pilih satu gambar untuk galeri.');
  return mutate((db) => {
    const { profile } = editable(db, scope, kind, id);
    profile.gallery = profile.gallery || [];
    if (profile.gallery.length >= PROFILE_LIMIT.galleryItems) fail(`Galeri maksimal ${PROFILE_LIMIT.galleryItems} gambar. Hapus yang lama dulu.`);
    if (item.courseId && !partnerClasses(db, kind, id).some((k) => k.courseId === item.courseId)) fail('Kursus terkait tidak ditemukan di daftar kursus Anda.');
    const row = { id: uid('gl'), title, description, courseId: item.courseId || null, imageId: item.imageId, cover: profile.gallery.length % 7, createdAt: now() };
    profile.gallery.push(row);
    return clone(row);
  });
}

// Mengembalikan id gambar supaya berkasnya ikut dihapus dari browser.
export async function deleteGalleryItem({ scope, kind, id, itemId }) {
  await wait();
  return mutate((db) => {
    const { profile } = editable(db, scope, kind, id);
    const hit = (profile.gallery || []).find((g) => g.id === itemId);
    if (!hit) fail('Gambar galeri tidak ditemukan.');
    profile.gallery = profile.gallery.filter((g) => g.id !== itemId);
    return hit.imageId || null;
  });
}

// ---------- Dokumen pendukung ----------
export function documentProblem(file) {
  if (!file) return 'Pilih berkas dulu.';
  if (!DOCUMENT_RE.test(file.name || '')) return 'Berkas harus PDF, DOC, DOCX, JPG, atau PNG.';
  if (file.size > PROFILE_LIMIT.documentBytes) return `Ukuran berkas maksimal ${Math.round(PROFILE_LIMIT.documentBytes / 1024 / 1024)} MB.`;
  return null;
}

export async function addPartnerDocument({ scope, kind, id, doc, by }) {
  await wait();
  ensure();
  const problem = documentProblem(doc);
  if (problem) fail(problem);
  return mutate((db) => {
    const { profile } = editable(db, scope, kind, id);
    profile.documents = profile.documents || [];
    if (profile.documents.length >= PROFILE_LIMIT.documents) fail(`Maksimal ${PROFILE_LIMIT.documents} dokumen. Hapus yang lama dulu.`);
    if (profile.documents.some((d) => d.name.toLowerCase() === doc.name.toLowerCase())) fail('Dokumen dengan nama ini sudah ada.');
    const row = { id: uid('pd'), name: doc.name, size: doc.size, type: doc.type || '', blobId: doc.blobId || null, uploadedAt: now(), by: by || '' };
    profile.documents.push(row);
    return clone(row);
  });
}

export async function deletePartnerDocument({ scope, kind, id, documentId }) {
  await wait();
  return mutate((db) => {
    const { profile } = editable(db, scope, kind, id);
    const hit = (profile.documents || []).find((d) => d.id === documentId);
    if (!hit) fail('Dokumen tidak ditemukan.');
    profile.documents = profile.documents.filter((d) => d.id !== documentId);
    return hit.blobId || null;
  });
}

// ---------- Evaluasi ----------
// Satu evaluasi per penilai per bulan; menyimpan lagi di bulan yang sama mengganti isinya.
export async function savePartnerEvaluation({ scope, user, kind, id, period, answers, note }) {
  await wait();
  ensure();
  if (!evalPeriods().some((p) => p.value === period)) fail('Periode evaluasi tidak tersedia. Pilih bulan berjalan atau 11 bulan sebelumnya.');
  const list = (answers || []).map(Number);
  if (list.length !== EVAL_COUNT || list.some((a) => !Number.isInteger(a) || a < 1 || a > 5)) fail(`Jawab semua ${EVAL_COUNT} pertanyaan dulu.`);
  const text = clean(note);
  if (text.length > PROFILE_LIMIT.note) fail(`Catatan maksimal ${PROFILE_LIMIT.note} huruf.`);
  return mutate((db) => {
    const { partner, vendor, can } = resolve(db, scope, kind, id);
    if (!can.evaluate) fail(kind === 'vendor' ? 'Vendor hanya bisa dinilai Admin Corpu dalam cakupannya.' : 'Subcon hanya bisa dinilai Vendor induknya.');
    if (partner.addedAt && period < dayjs(partner.addedAt).format('YYYY-MM')) fail('Periode ini sebelum mitra terdaftar.');
    db.partnerEvaluations = db.partnerEvaluations || [];
    const evaluatorKey = evaluatorKeyOf(scope, user);
    const evaluatorRole = scope.kind === 'vendor' ? vendor?.name || 'Vendor' : ADMIN_TITLE[scope.role] || 'Admin Corpu';
    const hit = db.partnerEvaluations.find((e) => e.kind === kind && e.partnerId === id && e.period === period && e.evaluatorKey === evaluatorKey);
    if (hit) Object.assign(hit, { answers: list, note: text, evaluatorName: user?.name || hit.evaluatorName, evaluatorRole, updatedAt: now() });
    else db.partnerEvaluations.push({ id: uid('pe'), kind, partnerId: id, period, evaluatorKey, evaluatorName: user?.name || evaluatorRole, evaluatorRole, answers: list, note: text, at: now(), updatedAt: now() });
    notify(db, {
      category: 'MITRA',
      to: `${kind}:${id}`,
      title: hit ? 'Evaluasi untuk Anda diperbarui' : 'Evaluasi baru untuk Anda',
      subject: `Periode ${periodLabel(period)} · nilai ${String(round1(mean(list))).replace('.', ',')} dari 5`,
      reason: text,
      from: `${user?.name || evaluatorRole} · ${evaluatorRole}`,
      link: `/${kind}/profil?tab=evaluasi`,
    });
    return !!hit;
  });
}
