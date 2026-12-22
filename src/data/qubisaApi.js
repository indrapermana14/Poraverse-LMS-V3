// Integrasi Qubisa (kursus eksternal lewat Open API). Belajar sepenuhnya di
// situs Qubisa; LMS hanya mengatur kursus, jadwal kelas, harga, pembayaran,
// dan menerima sertifikat + learning hour. Flow disetujui user 2026-12-10:
// docs/analisis/2026-12-10-flow-qubisa.md.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, notify } from './notify';
import { hasTarget, targetCount } from './classOptions';
import { applyClassRules, emptyClass, emptyCourse, entityName, inScope, isAdminRole, vendorAccess } from './rules';
import { chargeClassWallet } from './opsApi';
import { classPayBlock } from './bookClosing';
import { walletAvailable } from './walletBudget';
import { finishIfReady } from './api';
import { autoEnrollTargets } from './targets';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { USERS } from './seed';
import { QUBISA_CATALOG, QUBISA_CONTACT, QUBISA_LOG_KIND, QUBISA_TRAINERS, QUBISA_SAMPLE_CHANGE } from './qubisaData';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const today = () => dayjs().format('YYYY-MM-DD');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

export const isQubisaCourse = (c) => c?.source === 'QUBISA';
export const isQubisaClass = (k) => !!k?.qubisa;

export const QUBISA_STATUS = {
  NEW: { label: 'Baru', color: 'blue' },
  DRAFT: { label: 'Sedang disiapkan', color: 'gray' },
  IN_REVIEW: { label: 'Menunggu review', color: 'yellow' },
  REVISION: { label: 'Perlu revisi', color: 'orange' },
  PUBLISHED: { label: 'Sudah terbit', color: 'teal' },
  CHANGED: { label: 'Ada perubahan', color: 'violet' },
  REMOVED: { label: 'Dihapus di Qubisa', color: 'red' },
  REJECTED: { label: 'Ditolak', color: 'red' },
};

// ---------- Isian form (langkahnya sama dengan Buat kursus) ----------
// Permintaan user 2026-12-10: hanya isian ini yang bisa diisi pengelola; isian lain
// dikunci karena datanya dari Qubisa.
export const QUBISA_COURSE_EDITABLE = ['category', 'jobFunctions', 'procurementNote'];
export const QUBISA_CLASS_EDITABLE = ['target', 'isPublic', 'needApproval', 'paymentMethod', 'walletId', 'price', 'certificates', 'certTemplates', 'jobFamilies', 'jobFunctions', 'competencies', 'needBast', 'adminNote'];
const pick = (obj, keys) => Object.fromEntries(keys.filter((x) => obj?.[x] !== undefined).map((x) => [x, obj[x]]));
const DIFFICULTY = { Dasar: 'basic', Menengah: 'intermediate', Lanjutan: 'advanced' };

// Data kursus di form: dari katalog Qubisa + isian pengelola. Dasar pembuatan dan hasil
// yang diharapkan adalah data contoh.
export const qubisaCourseForm = (cat, stored) => ({
  ...emptyCourse(),
  title: cat.title,
  level: cat.level || 'Dasar',
  cover: cat.cover || 0,
  fundamental: cat.fundamental || 'Kursus siap pakai dari katalog Qubisa.',
  objective: cat.objective,
  outcomes: cat.outcomes || { skill: true, knowledge: true, behaviour: false },
  description: cat.description,
  outline: cat.outline,
  isExternal: true,
  ...pick(stored, QUBISA_COURSE_EDITABLE),
});

// Satu kelas di form: bentuknya sama dengan kelas biasa. Isian terkunci selalu ditimpa
// data Qubisa. Waktu, kategori, tipe, dan keterangan adalah data contoh.
export function qubisaClassForm(cat, raw, batch) {
  const src = cat.classes.find((x) => x.qid === raw.qid);
  if (!src) return null;
  const x = applyClassRules({
    ...emptyClass(batch),
    key: raw.qid,
    qid: raw.qid,
    selected: !!raw.selected,
    name: src.name,
    method: 'osl',
    startDate: src.startDate,
    endDate: src.endDate,
    startTime: '00:00',
    endTime: '23:59',
    minParticipants: 1,
    quota: src.capacity,
    category: 'pelatihan',
    classType: 'external',
    difficulty: DIFFICULTY[cat.level] || 'basic',
    description: 'Belajar mandiri di situs Qubisa.',
    specificInfo: `Kelas Qubisa, kode ${src.qid}.`,
    specificGoal: cat.objective,
    // Narahubungnya pihak Qubisa, bukan pegawai (permintaan user 2026-12-10).
    contactKind: 'external',
    ...QUBISA_CONTACT,
    ...pick(raw, QUBISA_CLASS_EDITABLE),
  });
  return {
    ...x,
    // Qubisa tidak punya tanggal tutup penjualan.
    salesCloseDate: '',
    qubisaTrainers: QUBISA_TRAINERS[cat.qid] || [],
    qubisaPrice: Number(src.price) || 0,
    qubisaCapacity: Number(src.capacity) || 0,
    // Biaya ke Qubisa yang ditahan di wallet: harga Qubisa × kuota (tafsiran).
    priceVendor: ['CW', 'GW', 'EW'].includes(x.paymentMethod) ? (Number(src.price) || 0) * (Number(x.quota) || 0) : '',
  };
}
const classForms = (cat, d, start = 0) => d.classes.map((x, i) => qubisaClassForm(cat, x, start + i + 1)).filter(Boolean);

// ---------- Data awal ----------

const person = (id) => RESPONDENT_DIRECTORY.find((x) => x.id === id) || { id, name: id, nipp: '-', entityId: null };
const catalogOf = (db, qid) => db.qubisa.catalog.find((c) => c.qid === qid);
const courseOfQid = (db, qid) => db.courses.find((c) => c.qubisa?.courseId === qid);
const vendorOf = (db, id) => (db.vendors || []).find((v) => v.id === id);

function pushLog(db, entry) {
  const row = { id: uid('ql'), at: now(), status: 'OK', ...entry };
  db.qubisa.log = [row, ...(db.qubisa.log || [])].slice(0, 300);
  return row;
}

const orderIdOf = (enr, cls, p) => `${enr.courseId}-${cls.id}-${dayjs(enr.enrolledAt || undefined).format('DDMMYY')}-${p.nipp || p.id}`;

// Dipanggil saat peserta terdaftar (termasuk terdaftar otomatis). Sesuai jawaban
// user, peserta didaftarkan dan ditagihkan ke Qubisa saat mendaftar, sebelum
// persetujuan selesai.
export function qubisaOnEnroll(db, enr, cls) {
  if (!isQubisaClass(cls) || !db.qubisa) return;
  const p = person(enr.userId);
  enr.qubisa = { orderId: orderIdOf(enr, cls, p), status: 'REGISTERED', price: Number(cls.qubisa.price) || 0, registeredAt: now(), resultAt: null };
  pushLog(db, {
    kind: 'DAFTAR',
    subject: `${p.name} · ${cls.name}`,
    detail: `Order ${enr.qubisa.orderId}, tagihan Rp ${Number(cls.qubisa.price || 0).toLocaleString('id-ID')}`,
    courseId: cls.courseId,
    enrollmentId: enr.id,
  });
}

// Pendaftaran ditolak atau dibatalkan setelah tertagih: LMS mengirim pembatalan.
// API Qubisa belum punya pembatalan, jadi statusnya menunggu integrasi.
export function qubisaOnCancel(db, enr, why = 'Pendaftaran ditolak') {
  if (!enr?.qubisa || enr.qubisa.status === 'CANCELLED') return;
  const cls = db.classes.find((k) => k.id === enr.classId);
  const p = person(enr.userId);
  enr.qubisa.status = 'CANCEL_WAITING';
  enr.qubisa.cancelledAt = now();
  pushLog(db, {
    kind: 'BATAL',
    status: 'WAITING',
    subject: `${p.name} · ${cls?.name || ''}`,
    detail: `${why}. Order ${enr.qubisa.orderId}. Pembatalan ke Qubisa menunggu integrasi.`,
    courseId: enr.courseId,
    enrollmentId: enr.id,
  });
}

function buildClass(x, courseId, batch) {
  const { key, qid, selected, qubisaPrice, qubisaCapacity, materialMode, hasPreTest, hasPostTest, ...base } = x;
  return {
    ...base,
    id: uid('k'),
    courseId,
    batch,
    seatsTaken: 0,
    price: x.paymentMethod === 'CW' ? 0 : Number(x.price) || 0,
    // Sertifikat Portaverse yang dipilih ikut terbit saat hasil dari Qubisa masuk (tafsiran).
    certificates: x.certificates || [],
    certTemplates: x.certTemplates || {},
    passingGrade: 0,
    isPublic: x.isPublic ?? x.paymentMethod !== 'CW',
    preTestGraded: false,
    sampleMaterial: false,
    archived: false,
    chapters: [],
    preTest: null,
    postTest: null,
    contentStatus: 'READY',
    contentSubmittedAt: null,
    contentConfirmedAt: now(),
    contentHistory: [{ at: now(), actor: 'Sistem', action: 'Materi dikelola Qubisa', note: '' }],
    qubisa: { classId: qid, price: qubisaPrice, scheduleSent: 'WAITING' },
  };
}

function precheck(db, classes) {
  const need = {};
  classes.filter((d) => ['CW', 'GW', 'EW'].includes(d.paymentMethod)).forEach((d) => {
    const w = (db.lmsWallets || []).find((x) => x.id === d.walletId);
    if (!w) fail('Pilih wallet pembayar untuk kelas Corporate, Group, atau Entitas Wallet.');
    if (w.status !== 'ACTIVE') fail(`Wallet "${w.name}" nonaktif. Pilih wallet lain.`);
    const shut = classPayBlock(db, d);
    if (shut) fail(shut);
    need[w.id] = (need[w.id] || 0) + (Number(d.priceVendor) || 0);
  });
  Object.entries(need).forEach(([id, amount]) => {
    const w = db.lmsWallets.find((x) => x.id === id);
    if (amount > walletAvailable(w)) fail(`Saldo tersedia "${w.name}" tidak cukup untuk biaya Qubisa (perlu Rp ${amount.toLocaleString('id-ID')}, tersedia Rp ${walletAvailable(w).toLocaleString('id-ID')}).`);
  });
}

// Kelas baru terbit: tahan saldo wallet, daftarkan peserta wajib, kirim jadwal.
function afterClassPublished(db, k, course, actor) {
  chargeClassWallet(db, k, course.title, actor);
  // Catatan transaksi wallet: yang ditahan adalah biaya Qubisa, bukan Harga Vendor.
  const tx = k.walletPayment && (db.lmsWallets || []).find((w) => w.id === k.walletPayment.walletId)?.transactions?.find((t) => t.id === k.walletPayment.txId);
  if (tx) tx.note = 'Biaya Qubisa kelas';
  autoEnrollTargets(db, k, now());
  db.enrollments.filter((e) => e.classId === k.id && e.autoEnrolled && !e.qubisa).forEach((e) => {
    qubisaOnEnroll(db, e, k);
    notify(db, { category: 'KURSUS', to: e.userId, title: 'Anda terdaftar di kelas wajib', subject: `${course.title} · ${k.name}`, link: `/belajar/kelas/${e.id}` });
  });
  pushLog(db, { kind: 'JADWAL', status: 'WAITING', subject: `${course.title} · ${k.name}`, detail: `${k.startDate} s.d. ${k.endDate}. API Qubisa belum punya pengiriman jadwal; menunggu integrasi.`, courseId: course.id });
}

function publishDraft(db, d, by, actor) {
  const cat = catalogOf(db, d.qid);
  if (!cat) fail('Kursus tidak ada lagi di katalog Qubisa.');
  const form = qubisaCourseForm(cat, d.course);
  const chosen = classForms(cat, d).filter((x) => x.selected);
  precheck(db, chosen);
  if (d.type === 'CLASS') {
    const course = db.courses.find((c) => c.id === d.courseId);
    if (!course) fail('Kursus induk tidak ditemukan.');
    if (course.frozen || course.archived) fail('Kursus sedang Freeze atau diarsipkan. Aktifkan kembali kursusnya sebelum menambah kelas.');
    const start = db.classes.filter((k) => k.courseId === course.id).length;
    chosen.forEach((x, i) => {
      const k = buildClass(x, course.id, start + i + 1);
      db.classes.push(k);
      afterClassPublished(db, k, course, actor);
    });
    course.changeLog = [...(course.changeLog || []), { at: now(), actor, by, action: `Kelas dari Qubisa ditambahkan: ${chosen.map((x) => cat.classes.find((c) => c.qid === x.qid)?.name).join(', ')}`, note: '' }];
  } else {
    if (courseOfQid(db, d.qid)) fail('Kursus Qubisa ini sudah diterbitkan.');
    const vendor = d.createdBy === 'vendor' ? vendorOf(db, d.vendorId) : null;
    const courseId = uid('c');
    const course = {
      id: courseId,
      source: 'QUBISA',
      ...form,
      vendorId: vendor?.id || null,
      vendorName: vendor ? vendor.name : 'Qubisa',
      organizerType: vendor ? 'vendor' : 'corpu',
      entityId: d.entityId,
      archived: false,
      status: 'PUBLISHED',
      rating: 0,
      ratingCount: 0,
      enrolledCount: 0,
      publishedAt: today(),
      changeLog: [{ at: now(), actor, by, action: 'Diterbitkan dari katalog Qubisa', note: '' }],
      qubisa: { courseId: cat.qid, snapshot: { title: cat.title, description: cat.description, outline: cat.outline, objective: cat.objective } },
    };
    db.courses.push(course);
    chosen.forEach((x, i) => {
      const k = buildClass(x, courseId, i + 1);
      db.classes.push(k);
      afterClassPublished(db, k, course, actor);
    });
    d.courseId = courseId;
  }
  d.status = 'PUBLISHED';
  d.updatedAt = now();
  return d.courseId;
}

function seedSample(db) {
  // Satu kursus contoh sudah terbit (Admin Corpu Pusat) dengan peserta, supaya
  // label "Dibuat oleh Qubisa" dan alur hasil bisa langsung dilihat.
  const d = {
    id: 'qd-sample',
    qid: 'QB-1002',
    type: 'COURSE',
    createdBy: 'admin',
    vendorId: null,
    vendorName: '',
    entityId: 'e0',
    status: 'DRAFT',
    course: { category: db.courses.find((c) => c.category)?.category || '', jobFunctions: [] },
    classes: catalogOf(db, 'QB-1002').classes.map((x) => ({ qid: x.qid, selected: true, startDate: x.startDate, endDate: x.endDate, quota: x.capacity, price: x.price, paymentMethod: 'IW', isPublic: true, certificates: [] })),
    notes: [],
    history: [{ at: '2026-11-28T09:00:00', actor: 'Admin Corpu', action: 'Dipilih dari katalog Qubisa', note: '' }],
    updatedAt: '2026-11-28T09:00:00',
  };
  db.qubisa.drafts.push(d);
  const courseId = publishDraft(db, d, USERS.crpu.name, 'Admin Corpu');
  const course = db.courses.find((c) => c.id === courseId);
  course.publishedAt = '2026-11-28';
  d.history.push({ at: '2026-11-28T09:20:00', actor: 'Admin Corpu', action: 'Diterbitkan', note: '' });
  const [kA] = db.classes.filter((k) => k.courseId === courseId);
  // Dewi (peserta contoh) sedang belajar; dua pegawai lain sudah selesai.
  const others = RESPONDENT_DIRECTORY.filter((x) => x.role === 'peserta' && x.id !== USERS.peserta.id).slice(0, 2);
  [USERS.peserta, ...others].forEach((p, i) => {
    const e = {
      id: `e-qb-${i + 1}`,
      userId: p.id,
      courseId,
      classId: kA.id,
      status: 'ONGOING',
      paidWith: 'personal',
      pricePaid: kA.price,
      assigned: false,
      enrolledAt: `2026-12-0${i + 1}T10:00:00`,
      completedAt: null,
      learningSeconds: 0,
      progress: { preTest: null, chapters: {}, postTest: null, evaluation: null },
      certificates: [],
    };
    db.enrollments.push(e);
    kA.seatsTaken += 1;
    course.enrolledCount += 1;
    qubisaOnEnroll(db, e, kA);
    if (i > 0) receiveResult(db, e, { hours: 12, fileName: 'sertifikat-qubisa.pdf', by: 'Qubisa', at: `2026-12-0${i + 6}T15:00:00` });
  });
  db.qubisa.log.forEach((l) => {
    l.at = '2026-12-08T15:00:00';
  });
}

export function ensureQubisa() {
  const db = loadDb();
  if (db.qubisa) return db;
  return mutate((d) => {
    d.qubisa = {
      connection: { url: 'https://api.qubisa.contoh/openapi/v1', username: 'pelindo-lms', status: 'CONNECTED', checkedAt: `${today()}T06:00:00` },
      refreshedAt: `${today()}T06:00:00`,
      catalog: clone(QUBISA_CATALOG),
      drafts: [],
      log: [],
      certCounter: 0,
    };
    // Vendor contoh yang boleh mengelola kursus Qubisa.
    const v1 = (d.vendors || []).find((v) => v.id === 'v1');
    if (v1 && v1.qubisa === undefined) v1.qubisa = true;
    seedSample(d);
    return d;
  });
}

// ---------- Hak akses ----------

function access(db, scope) {
  if (scope?.kind === 'admin' && isAdminRole(scope.role)) return { ok: true };
  if (scope?.kind === 'vendor') {
    const v = vendorOf(db, scope.vendorId);
    if (!v?.qubisa) return { ok: false, reason: 'Vendor Anda belum diberi izin "Boleh kelola kursus Qubisa". Hubungi Admin Corpu.' };
    if (!vendorAccess(v).canStartNew) return { ok: false, reason: 'Akun Vendor sedang Freeze atau nonaktif, jadi belum bisa mengambil kursus Qubisa.' };
    return { ok: true };
  }
  return { ok: false, reason: 'Peran ini tidak mengelola kursus Qubisa.' };
}
const mustAccess = (db, scope) => {
  const a = access(db, scope);
  if (!a.ok) fail(a.reason);
};
const ownsDraft = (d, scope) => (scope?.kind === 'vendor' ? d.createdBy === 'vendor' && d.vendorId === scope.vendorId : d.createdBy === 'admin' && inScope(scope, d.entityId));
export const canManageCourse = (course, scope) =>
  scope?.kind === 'vendor' ? course.organizerType === 'vendor' && course.vendorId === scope.vendorId : scope?.kind === 'admin' && inScope(scope, course.entityId);
const ownerLabel = (x) => (x.createdBy === 'vendor' || x.organizerType === 'vendor' ? x.vendorName : `Admin Corpu ${entityName(x.entityId)}`);

// ---------- Perubahan dari Qubisa ----------

const FIELD_LABEL = { title: 'Judul', description: 'Deskripsi', outline: 'Outline', objective: 'Tujuan' };
export function changesOf(db, course) {
  const cat = catalogOf(db, course.qubisa?.courseId);
  if (!cat) return { changes: [], newClasses: [], removed: false };
  const snap = course.qubisa.snapshot || {};
  const changes = Object.keys(FIELD_LABEL)
    .filter((f) => (cat[f] || '') !== (snap[f] || ''))
    .map((f) => ({ key: f, kind: 'COURSE', label: FIELD_LABEL[f], from: snap[f] || '', to: cat[f] || '' }));
  const classes = db.classes.filter((k) => k.courseId === course.id);
  classes.forEach((k) => {
    const src = cat.classes.find((x) => x.qid === k.qubisa?.classId);
    if (src && Number(src.price) !== Number(k.qubisa.price)) changes.push({ key: `price-${k.id}`, kind: 'PRICE', classId: k.id, label: `Harga Qubisa · ${k.name}`, from: k.qubisa.price, to: src.price });
  });
  const pendingQids = db.qubisa.drafts.filter((d) => d.type === 'CLASS' && d.courseId === course.id && ['DRAFT', 'IN_REVIEW', 'REVISION'].includes(d.status)).flatMap((d) => d.classes.filter((x) => x.selected).map((x) => x.qid));
  const newClasses = cat.classes.filter((x) => !classes.some((k) => k.qubisa?.classId === x.qid) && !pendingQids.includes(x.qid));
  return { changes, newClasses, removed: !!cat.removed, pendingClassDraft: db.qubisa.drafts.find((d) => d.type === 'CLASS' && d.courseId === course.id && ['DRAFT', 'IN_REVIEW', 'REVISION'].includes(d.status)) || null };
}

// ---------- Katalog ----------

const ACTIVE_DRAFT = ['DRAFT', 'IN_REVIEW', 'REVISION'];
function catalogRow(db, c, scope) {
  const course = courseOfQid(db, c.qid);
  const draft = db.qubisa.drafts.find((d) => d.qid === c.qid && d.type === 'COURSE' && ACTIVE_DRAFT.includes(d.status));
  const prices = c.classes.map((x) => Number(x.price) || 0);
  let status = 'NEW';
  let info = null;
  if (course) {
    const ch = changesOf(db, course);
    // Kelas yang belum dibuka hanya ditandai jumlahnya; "Ada perubahan" untuk data yang berubah di Qubisa.
    status = ch.removed ? 'REMOVED' : ch.changes.length ? 'CHANGED' : 'PUBLISHED';
    info = { changes: ch.changes.length, newClasses: ch.newClasses.length };
  } else if (draft) status = draft.status;
  return {
    qid: c.qid,
    title: c.title,
    level: c.level,
    cover: c.cover,
    objective: c.objective,
    classCount: c.classes.length,
    priceMin: Math.min(...prices),
    priceMax: Math.max(...prices),
    startMin: c.classes.map((x) => x.startDate).sort()[0],
    endMax: c.classes.map((x) => x.endDate).sort().slice(-1)[0],
    status,
    info,
    course: course
      ? { id: course.id, owner: ownerLabel(course), canManage: canManageCourse(course, scope), archived: !!course.archived, frozen: !!course.frozen }
      : null,
    draft: draft ? { id: draft.id, status: draft.status, owner: ownerLabel(draft), mine: ownsDraft(draft, scope) } : null,
  };
}

export async function getQubisaCatalog({ scope } = {}) {
  await wait();
  const db = ensureQubisa();
  const a = access(db, scope);
  const rows = db.qubisa.catalog.filter((c) => !c.removed || courseOfQid(db, c.qid)).map((c) => catalogRow(db, c, scope));
  return clone({
    rows,
    canUse: a.ok,
    reason: a.reason || '',
    refreshedAt: db.qubisa.refreshedAt,
    connection: db.qubisa.connection,
    failed: (db.qubisa.log || []).filter((l) => l.status === 'GAGAL').length,
  });
}

export async function refreshQubisaCatalog({ scope }) {
  await wait(400);
  return mutate((db) => {
    ensureQubisa();
    if (db.qubisa.connection.status !== 'CONNECTED') fail('Qubisa belum tersambung. Minta Superadmin memeriksa Integrasi Qubisa.');
    mustAccess(db, scope);
    db.qubisa.refreshedAt = now();
    pushLog(db, { kind: 'KATALOG', subject: 'Katalog Qubisa', detail: `${db.qubisa.catalog.length} kursus diperiksa` });
    return db.qubisa.refreshedAt;
  });
}

// ---------- Draft (layar Terbitkan) ----------

const draftClass = (x) => ({ qid: x.qid, selected: true, price: x.price });

export async function startQubisaDraft({ scope, qid, courseId = null, by = null }) {
  await wait();
  return mutate((db) => {
    ensureQubisa();
    mustAccess(db, scope);
    const cat = catalogOf(db, qid);
    if (!cat || cat.removed) fail('Kursus ini tidak ada di katalog Qubisa.');
    const vendor = scope.kind === 'vendor' ? vendorOf(db, scope.vendorId) : null;
    if (courseId) {
      // Kelas baru dari Qubisa untuk kursus yang sudah terbit.
      const course = db.courses.find((c) => c.id === courseId);
      if (!course || !canManageCourse(course, scope)) fail('Anda tidak mengelola kursus ini.');
      if (course.frozen || course.archived) fail('Kursus sedang Freeze atau diarsipkan. Aktifkan kembali kursusnya sebelum menambah kelas.');
      const existing = changesOf(db, course).pendingClassDraft;
      if (existing) return existing.id;
      const { newClasses } = changesOf(db, course);
      if (!newClasses.length) fail('Tidak ada kelas baru di Qubisa untuk kursus ini.');
      const d = {
        id: uid('qd'), qid, type: 'CLASS', courseId, createdBy: vendor ? 'vendor' : 'admin', vendorId: vendor?.id || null, vendorName: vendor?.name || '',
        entityId: course.entityId, status: 'DRAFT', course: { category: course.category, jobFunctions: course.jobFunctions || [] },
        classes: newClasses.map(draftClass), notes: [], history: [{ at: now(), actor: vendor ? 'Vendor' : 'Admin Corpu', by, action: 'Kelas baru dari Qubisa dipilih', note: '' }], updatedAt: now(),
      };
      db.qubisa.drafts.push(d);
      return d.id;
    }
    if (courseOfQid(db, qid)) fail('Kursus Qubisa ini sudah diterbitkan. Satu kursus Qubisa hanya diterbitkan sekali.');
    const open = db.qubisa.drafts.find((d) => d.qid === qid && d.type === 'COURSE' && ACTIVE_DRAFT.includes(d.status));
    if (open) {
      if (ownsDraft(open, scope)) return open.id;
      fail(`Kursus ini sedang disiapkan oleh ${ownerLabel(open)}.`);
    }
    const d = {
      id: uid('qd'), qid, type: 'COURSE', createdBy: vendor ? 'vendor' : 'admin', vendorId: vendor?.id || null, vendorName: vendor?.name || '',
      entityId: vendor ? vendor.entityId : scope.entityId, status: 'DRAFT', course: { category: '', jobFunctions: [] },
      classes: cat.classes.map(draftClass), notes: [], history: [{ at: now(), actor: vendor ? 'Vendor' : 'Admin Corpu', by, action: 'Dipilih dari katalog Qubisa', note: '' }], updatedAt: now(),
    };
    db.qubisa.drafts.push(d);
    return d.id;
  });
}

// Isian kurang di satu kelas; nama field sama dengan form kelas (ClassEditor).
export function missingQubisaClass(x) {
  if (!x.selected) return [];
  const out = [];
  const add = (field, label) => out.push({ field, label });
  if (x.endDate < today()) add('endDate', 'Jadwal kelas di Qubisa sudah lewat, jangan dibuka');
  const people = targetCount(x.target);
  if (people > x.qubisaCapacity) add('target', `Target Wajib Kelas (${people} orang) melebihi kapasitas Qubisa (${x.qubisaCapacity})`);
  else if (x.paymentMethod === 'CW' && !hasTarget(x)) add('target', 'Target Wajib Kelas (wajib untuk Corporate Wallet)');
  if (x.isPublic !== true && x.isPublic !== false) add('isPublic', 'Akses publik');
  if (!x.paymentMethod) add('paymentMethod', 'Metode pembayaran');
  if (['CW', 'GW', 'EW'].includes(x.paymentMethod) && !x.walletId) add('walletId', 'Wallet pembayar');
  if (x.price === '' || x.price === null || x.price === undefined || Number(x.price) < 0) add('price', 'Harga katalog (isi 0 bila gratis)');
  if (!(x.certificates || []).length) add('certificates', 'Jenis sertifikat');
  return out;
}

// d.classes sudah dalam bentuk form (qubisaClassForm).
export function missingQubisa(d) {
  const course = [];
  if (d.type === 'COURSE') {
    if (!d.entityId) course.push({ field: 'entityId', label: 'Entitas pemilik' });
    if (!d.course.category) course.push({ field: 'category', label: 'Rumpun jabatan' });
  }
  const classes = d.classes.map((x, index) => ({ index, qid: x.qid, name: x.name, missing: missingQubisaClass(x) }));
  const noClass = !d.classes.some((x) => x.selected);
  return { course, classes, noClass, total: course.length + (noClass ? 1 : 0) + classes.reduce((n, c) => n + c.missing.length, 0) };
}
const mustComplete = (db, d) => {
  const cat = catalogOf(db, d.qid);
  if (!cat) fail('Kursus tidak ada lagi di katalog Qubisa.');
  const m = missingQubisa({ ...d, classes: classForms(cat, d) });
  if (m.total) fail(`Masih ada ${m.total} isian yang belum lengkap.`);
};

export async function getQubisaDraft({ scope, id }) {
  await wait();
  const db = ensureQubisa();
  const d = db.qubisa.drafts.find((x) => x.id === id);
  if (!d) fail('Draft tidak ditemukan.');
  const reviewer = scope?.kind === 'admin' && d.createdBy === 'vendor' && inScope(scope, d.entityId);
  if (!ownsDraft(d, scope) && !reviewer) fail('Anda tidak bisa membuka draft ini.');
  const cat = catalogOf(db, d.qid);
  const course = d.courseId ? db.courses.find((c) => c.id === d.courseId) : null;
  // Kelas baru di kursus terbit: nomor batch melanjutkan kelas yang sudah ada.
  const batchStart = d.type === 'CLASS' && d.status !== 'PUBLISHED' ? db.classes.filter((k) => k.courseId === d.courseId).length : 0;
  return clone({
    ...d,
    catalog: cat,
    baseCourse: course ? { id: course.id, title: course.title, category: course.category } : null,
    course: qubisaCourseForm(cat, d.course),
    classes: classForms(cat, d, batchStart),
    batchStart,
    canEdit: ownsDraft(d, scope) && ['DRAFT', 'REVISION'].includes(d.status),
    canReview: reviewer && d.status === 'IN_REVIEW',
    ownerLabel: ownerLabel(d),
    entityName: entityName(d.entityId),
  });
}

export async function saveQubisaDraft({ scope, id, course, classes, entityId }) {
  await wait(60);
  return mutate((db) => {
    const d = db.qubisa.drafts.find((x) => x.id === id);
    if (!d || !ownsDraft(d, scope)) fail('Draft tidak ditemukan.');
    if (!['DRAFT', 'REVISION'].includes(d.status)) fail('Draft ini sedang direview dan belum bisa diubah.');
    if (course) d.course = { ...d.course, ...pick(course, QUBISA_COURSE_EDITABLE) };
    if (classes) d.classes = classes.map((x) => ({ qid: x.qid, selected: !!x.selected, ...pick(x, QUBISA_CLASS_EDITABLE) }));
    if (entityId && d.createdBy === 'admin' && d.type === 'COURSE') {
      if (!inScope(scope, entityId)) fail('Entitas di luar cakupan Anda.');
      d.entityId = entityId;
    }
    d.updatedAt = now();
    return d.updatedAt;
  });
}

export async function deleteQubisaDraft({ scope, id }) {
  await wait();
  return mutate((db) => {
    const d = db.qubisa.drafts.find((x) => x.id === id);
    if (!d || !ownsDraft(d, scope)) fail('Draft tidak ditemukan.');
    if (d.status !== 'DRAFT') fail('Draft yang sudah pernah dikirim tidak bisa dihapus.');
    db.qubisa.drafts = db.qubisa.drafts.filter((x) => x.id !== id);
    return true;
  });
}

export async function publishQubisaDraft({ scope, id, by }) {
  await wait(300);
  return mutate((db) => {
    const d = db.qubisa.drafts.find((x) => x.id === id);
    if (!d || !ownsDraft(d, scope)) fail('Draft tidak ditemukan.');
    if (d.createdBy !== 'admin') fail('Kursus Qubisa dari Vendor dikirim ke Admin Corpu untuk direview.');
    if (!['DRAFT', 'REVISION'].includes(d.status)) fail('Sudah diterbitkan.');
    mustComplete(db, d);
    const courseId = publishDraft(db, d, by, 'Admin Corpu');
    d.history.push({ at: now(), actor: 'Admin Corpu', by, action: d.type === 'CLASS' ? 'Kelas diterbitkan' : 'Diterbitkan', note: '' });
    return courseId;
  });
}

export async function submitQubisaDraft({ scope, id, by }) {
  await wait(200);
  return mutate((db) => {
    const d = db.qubisa.drafts.find((x) => x.id === id);
    if (!d || !ownsDraft(d, scope)) fail('Draft tidak ditemukan.');
    if (d.createdBy !== 'vendor') fail('Admin Corpu menerbitkan langsung.');
    mustAccess(db, scope);
    if (!['DRAFT', 'REVISION'].includes(d.status)) fail('Draft ini sudah dikirim.');
    mustComplete(db, d);
    precheck(db, classForms(catalogOf(db, d.qid), d).filter((x) => x.selected));
    d.status = 'IN_REVIEW';
    d.notes = d.notes.map((n) => ({ ...n, resolved: true }));
    d.submittedAt = now();
    d.updatedAt = now();
    d.history.push({ at: now(), actor: 'Vendor', by, action: d.type === 'CLASS' ? 'Kelas baru dikirim ke Admin Corpu' : 'Dikirim ke Admin Corpu', note: '' });
    const title = catalogOf(db, d.qid)?.title || '';
    notify(db, { category: 'PENGAJUAN', to: `admin:${d.entityId}`, title: d.type === 'CLASS' ? 'Kelas Qubisa baru menunggu review' : 'Kursus Qubisa menunggu review', subject: `${d.vendorName} · ${title}`, from: by, link: `/crpu/qubisa/draft/${d.id}` });
    return d.status;
  });
}

export async function reviewQubisaDraft({ scope, id, action, note = '', by }) {
  await wait(250);
  return mutate((db) => {
    const d = db.qubisa.drafts.find((x) => x.id === id);
    if (!d) fail('Draft tidak ditemukan.');
    if (!(scope?.kind === 'admin' && inScope(scope, d.entityId))) fail('Di luar cakupan Anda.');
    if (d.status !== 'IN_REVIEW') fail('Draft ini tidak sedang menunggu review.');
    const title = catalogOf(db, d.qid)?.title || '';
    if (action === 'publish') {
      publishDraft(db, d, by, 'Vendor');
      d.history.push({ at: now(), actor: 'Admin Corpu', by, action: 'Disetujui dan diterbitkan', note: '' });
      notify(db, { category: 'PENGAJUAN', to: `vendor:${d.vendorId}`, title: 'Kursus Qubisa disetujui dan terbit', subject: title, from: by, link: '/vendor/qubisa' });
    } else if (action === 'revise' || action === 'reject') {
      if (note.trim().length < MIN_REASON) fail(`Tuliskan ${action === 'revise' ? 'catatan revisi' : 'alasan penolakan'}, minimal ${MIN_REASON} huruf.`);
      d.status = action === 'revise' ? 'REVISION' : 'REJECTED';
      if (action === 'revise') d.notes = [{ id: uid('n'), text: note.trim(), by: by || 'Admin Corpu', at: now(), resolved: false }];
      d.history.push({ at: now(), actor: 'Admin Corpu', by, action: action === 'revise' ? 'Diminta revisi' : 'Ditolak', note: note.trim() });
      notify(db, { category: 'PENGAJUAN', to: `vendor:${d.vendorId}`, title: action === 'revise' ? 'Kursus Qubisa perlu direvisi' : 'Kursus Qubisa ditolak', subject: title, reason: note.trim(), from: by, link: action === 'revise' ? `/vendor/qubisa/draft/${d.id}` : '/vendor/qubisa' });
    } else fail('Aksi tidak dikenal.');
    d.updatedAt = now();
    return d.status;
  });
}

// Draft/pengajuan Qubisa yang belum terbit, untuk tabel Semua Kursus.
export const qubisaOpenDrafts = (db) =>
  db.qubisa.drafts
    .filter((d) => d.status !== 'PUBLISHED')
    .map((d) => ({ ...d, cat: catalogOf(db, d.qid) }))
    .filter((d) => d.cat)
    .map((d) => ({ ...d, classes: classForms(d.cat, d).filter((x) => x.selected) }));

export async function getQubisaReviews({ scope }) {
  await wait();
  const db = ensureQubisa();
  return clone(
    db.qubisa.drafts
      .filter((d) => d.createdBy === 'vendor' && d.status !== 'DRAFT' && scope?.kind === 'admin' && inScope(scope, d.entityId))
      .map((d) => ({ id: d.id, type: d.type, status: d.status, title: catalogOf(db, d.qid)?.title || d.qid, vendorName: d.vendorName, entityName: entityName(d.entityId), classCount: d.classes.filter((x) => x.selected).length, submittedAt: d.submittedAt || d.updatedAt, updatedAt: d.updatedAt }))
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')),
  );
}

// ---------- Kursus Qubisa yang sudah terbit ----------

function participantRow(db, e) {
  const p = person(e.userId);
  const cert = (e.certificates || []).find((c) => c.type === 'qubisa');
  return {
    enrollmentId: e.id,
    userId: e.userId,
    name: p.name,
    nipp: p.nipp,
    entityName: entityName(p.entityId),
    status: e.status,
    enrolledAt: e.enrolledAt,
    completedAt: e.completedAt,
    hours: e.learningSeconds ? Math.round(e.learningSeconds / 360) / 10 : null,
    qubisaStatus: e.qubisa?.status || null,
    orderId: e.qubisa?.orderId || '',
    certificate: cert ? { number: cert.number, fileName: cert.fileName, issuedAt: cert.issuedAt, manualBy: cert.manualBy || null } : null,
  };
}

export async function getQubisaCourse({ scope, courseId }) {
  await wait();
  const db = ensureQubisa();
  const course = db.courses.find((c) => c.id === courseId);
  if (!course || !isQubisaCourse(course)) fail('Kursus Qubisa tidak ditemukan.');
  const canManage = canManageCourse(course, scope);
  if (!canManage && !(scope?.kind === 'admin')) fail('Anda tidak mengelola kursus ini.');
  const cat = catalogOf(db, course.qubisa.courseId);
  const classes = db.classes.filter((k) => k.courseId === course.id).map((k) => ({
    ...k,
    qubisaSource: cat?.classes.find((x) => x.qid === k.qubisa?.classId) || null,
    participants: db.enrollments.filter((e) => e.classId === k.id && !['CANCELLED'].includes(e.status)).map((e) => participantRow(db, e)),
  }));
  return clone({ course: { ...course, entityName: entityName(course.entityId), owner: ownerLabel(course) }, classes, ...changesOf(db, course), canManage });
}

export async function applyQubisaChanges({ scope, courseId, by }) {
  await wait(250);
  return mutate((db) => {
    const course = db.courses.find((c) => c.id === courseId);
    if (!course || !canManageCourse(course, scope)) fail('Anda tidak mengelola kursus ini.');
    const { changes } = changesOf(db, course);
    if (!changes.length) fail('Tidak ada perubahan untuk diterapkan.');
    const cat = catalogOf(db, course.qubisa.courseId);
    changes.forEach((c) => {
      if (c.kind === 'COURSE') course[c.key] = cat[c.key];
      if (c.kind === 'PRICE') db.classes.find((k) => k.id === c.classId).qubisa.price = c.to;
    });
    course.qubisa.snapshot = { title: cat.title, description: cat.description, outline: cat.outline, objective: cat.objective };
    course.changeLog = [...(course.changeLog || []), { at: now(), actor: scope.kind === 'vendor' ? 'Vendor' : 'Admin Corpu', by, action: `Perubahan dari Qubisa diterapkan: ${changes.map((c) => c.label).join(', ')}`, note: '' }];
    return changes.length;
  });
}

// Jadwal, kuota, dan harga peserta diatur di LMS. Jadwal dikirim ke Qubisa
// (menunggu integrasi) dan peserta terdaftar diberi tahu.
export async function updateQubisaClass({ scope, classId, patch, by }) {
  await wait(200);
  return mutate((db) => {
    const k = db.classes.find((x) => x.id === classId);
    const course = k && db.courses.find((c) => c.id === k.courseId);
    if (!k || !isQubisaClass(k) || !canManageCourse(course, scope)) fail('Anda tidak mengelola kelas ini.');
    if (k.archived) fail('Kelas yang diarsipkan tidak bisa diubah.');
    const next = { startDate: patch.startDate ?? k.startDate, endDate: patch.endDate ?? k.endDate, quota: Number(patch.quota ?? k.quota) || 0, price: k.paymentMethod === 'IW' ? Number(patch.price ?? k.price) || 0 : k.price };
    if (!next.startDate || !next.endDate) fail('Isi tanggal mulai dan selesai.');
    if (next.endDate < next.startDate) fail('Tanggal selesai harus sesudah tanggal mulai.');
    if (next.quota < (k.seatsTaken || 0)) fail(`Kuota tidak boleh kurang dari peserta terdaftar (${k.seatsTaken}).`);
    const scheduleChanged = next.startDate !== k.startDate || next.endDate !== k.endDate;
    const changed = Object.keys(next).filter((f) => String(next[f]) !== String(k[f]));
    if (!changed.length) fail('Tidak ada yang berubah.');
    Object.assign(k, next);
    if (scheduleChanged) {
      k.qubisa.scheduleSent = 'WAITING';
      pushLog(db, { kind: 'JADWAL', status: 'WAITING', subject: `${course.title} · ${k.name}`, detail: `Jadwal baru ${k.startDate} s.d. ${k.endDate}. Menunggu integrasi.`, courseId: course.id });
      db.enrollments.filter((e) => e.classId === k.id && ['ONGOING', 'PENDING_APPROVAL'].includes(e.status)).forEach((e) =>
        notify(db, { category: 'KURSUS', to: e.userId, title: 'Jadwal kelas berubah', subject: `${course.title} · ${k.name}`, link: `/belajar/kelas/${e.id}` }),
      );
    }
    course.changeLog = [...(course.changeLog || []), { at: now(), actor: scope.kind === 'vendor' ? 'Vendor' : 'Admin Corpu', by, action: `Kelas ${k.name} diubah: ${changed.map((f) => ({ startDate: 'tanggal mulai', endDate: 'tanggal selesai', quota: 'kuota', price: 'harga peserta' })[f]).join(', ')}`, note: '' }];
    if (scope.kind === 'admin' && course.organizerType === 'vendor' && course.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${course.vendorId}`, title: 'Kelas Qubisa diubah Admin', subject: `${course.title} · ${k.name}`, from: by, link: '/vendor/qubisa' });
    return scheduleChanged;
  });
}

// ---------- Hasil belajar dari Qubisa ----------

function receiveResult(db, enr, { hours, fileName, by = 'Qubisa', manual = false, at = now() }) {
  if (['REJECTED', 'CANCELLED'].includes(enr.status)) fail('Pendaftaran ini sudah tidak berlaku.');
  if (enr.status === 'PENDING_APPROVAL') fail('Pendaftaran ini belum disetujui.');
  const h = Number(hours);
  if (!(h > 0)) fail('Isi learning hour lebih dari 0.');
  const first = enr.status !== 'COMPLETED';
  enr.status = 'COMPLETED';
  enr.completedAt = enr.completedAt || at;
  enr.learningSeconds = Math.round(h * 3600);
  enr.qubisa = { ...(enr.qubisa || {}), status: 'COMPLETED', resultAt: at };
  const existing = (enr.certificates || []).find((c) => c.type === 'qubisa');
  const fields = { fileName: fileName || 'sertifikat-qubisa.pdf', manualBy: manual ? by : null };
  if (existing) Object.assign(existing, fields, { updatedAt: at });
  else {
    db.qubisa.certCounter = (db.qubisa.certCounter || 0) + 1;
    enr.certificates = [...(enr.certificates || []), { type: 'qubisa', number: `QBS/${at.slice(0, 4)}/${String(db.qubisa.certCounter).padStart(5, '0')}`, issuedAt: at, ...fields }];
  }
  // Sertifikat Portaverse yang dipilih di form kelas terbit bersamaan.
  if (db.classes.find((k) => k.id === enr.classId)?.certificates?.length) finishIfReady(db, enr);
  const course = db.courses.find((c) => c.id === enr.courseId);
  if (first) notify(db, { category: 'SERTIFIKAT', to: enr.userId, title: 'Sertifikat dari Qubisa diterima', subject: course?.title || '', link: '/belajar/perkembangan?tab=sertifikat' });
  return first;
}

// Dipakai halaman simulasi (pengganti situs Qubisa di prototype).
export async function simulateQubisaResult({ enrollmentId, hours, fail: failed = false }) {
  await wait(400);
  return mutate((db) => {
    ensureQubisa();
    const enr = db.enrollments.find((e) => e.id === enrollmentId);
    const cls = enr && db.classes.find((k) => k.id === enr.classId);
    if (!enr || !isQubisaClass(cls)) fail('Pendaftaran kelas Qubisa tidak ditemukan.');
    const p = person(enr.userId);
    if (failed) {
      pushLog(db, { kind: 'HASIL', status: 'GAGAL', subject: `${p.name} · ${cls.name}`, detail: 'Hasil dari Qubisa tidak bisa diproses (contoh: koneksi terputus).', courseId: enr.courseId, enrollmentId: enr.id, retry: { enrollmentId: enr.id, hours: Number(hours) } });
      return 'GAGAL';
    }
    receiveResult(db, enr, { hours, fileName: 'sertifikat-qubisa.pdf' });
    pushLog(db, { kind: 'HASIL', subject: `${p.name} · ${cls.name}`, detail: `LH ${hours} jam, sertifikat diterima`, courseId: enr.courseId, enrollmentId: enr.id });
    return 'OK';
  });
}

// Jalan cadangan: hasil tidak masuk dari Qubisa, pengelola mengunggah sendiri.
export async function uploadQubisaCertificate({ scope, enrollmentId, hours, fileName, by }) {
  await wait(250);
  return mutate((db) => {
    const enr = db.enrollments.find((e) => e.id === enrollmentId);
    const course = enr && db.courses.find((c) => c.id === enr.courseId);
    if (!enr || !isQubisaCourse(course)) fail('Pendaftaran tidak ditemukan.');
    if (!canManageCourse(course, scope) && !(scope?.kind === 'admin' && inScope(scope, course.entityId))) fail('Anda tidak mengelola kursus ini.');
    if (!fileName) fail('Unggah berkas sertifikat dari Qubisa.');
    receiveResult(db, enr, { hours, fileName, by, manual: true });
    const p = person(enr.userId);
    pushLog(db, { kind: 'HASIL', status: 'MANUAL', subject: `${p.name} · ${db.classes.find((k) => k.id === enr.classId)?.name || ''}`, detail: `Diunggah manual oleh ${by}, LH ${hours} jam`, courseId: course.id, enrollmentId });
    return true;
  });
}

// ---------- Integrasi (Superadmin) ----------

export async function getQubisaIntegration() {
  await wait();
  const db = ensureQubisa();
  const log = db.qubisa.log || [];
  return clone({
    connection: db.qubisa.connection,
    refreshedAt: db.qubisa.refreshedAt,
    failed: log.filter((l) => l.status === 'GAGAL'),
    waiting: log.filter((l) => l.status === 'WAITING'),
    recent: log.slice(0, 40),
    catalogCount: db.qubisa.catalog.length,
  });
}

export async function saveQubisaConnection({ url, username }) {
  await wait(200);
  return mutate((db) => {
    ensureQubisa();
    if (!/^https:\/\/\S+$/.test(url || '')) fail('Alamat API harus diawali https://');
    if (!(username || '').trim()) fail('Isi nama pengguna API.');
    db.qubisa.connection = { ...db.qubisa.connection, url: url.trim(), username: username.trim(), status: 'UNTESTED', checkedAt: null };
    return true;
  });
}

export async function testQubisaConnection() {
  await wait(600);
  return mutate((db) => {
    ensureQubisa();
    db.qubisa.connection.status = 'CONNECTED';
    db.qubisa.connection.checkedAt = now();
    return db.qubisa.connection.status;
  });
}

export async function retryQubisaLog({ id }) {
  await wait(300);
  return mutate((db) => {
    const l = (db.qubisa?.log || []).find((x) => x.id === id);
    if (!l || l.status !== 'GAGAL') fail('Tidak ada yang perlu dikirim ulang.');
    if (l.kind === 'HASIL' && l.retry) {
      const enr = db.enrollments.find((e) => e.id === l.retry.enrollmentId);
      if (!enr) fail('Pendaftaran tidak ditemukan.');
      receiveResult(db, enr, { hours: l.retry.hours, fileName: 'sertifikat-qubisa.pdf' });
    }
    l.status = 'OK';
    l.detail = `${l.detail} Berhasil dikirim ulang ${dayjs().format('D MMM YYYY HH.mm')}.`;
    return true;
  });
}

// Simulasi perubahan dari Qubisa (khusus prototype).
export async function simulateQubisaChange({ kind }) {
  await wait(300);
  return mutate((db) => {
    ensureQubisa();
    if (kind === 'hapus') {
      const target = db.qubisa.catalog.find((c) => courseOfQid(db, c.qid) && !c.removed);
      if (!target) fail('Belum ada kursus Qubisa yang terbit.');
      target.removed = true;
      pushLog(db, { kind: 'KATALOG', subject: target.title, detail: 'Kursus dihapus di Qubisa' });
      return target.title;
    }
    const s = QUBISA_SAMPLE_CHANGE;
    const c = catalogOf(db, s.qid);
    c.description = s.description;
    c.outline = s.outline;
    const k = c.classes.find((x) => x.qid === s.priceChange.qid);
    if (k) k.price = s.priceChange.price;
    if (!c.classes.some((x) => x.qid === s.newClass.qid)) c.classes.push(clone(s.newClass));
    db.qubisa.refreshedAt = now();
    pushLog(db, { kind: 'KATALOG', subject: c.title, detail: 'Deskripsi, outline, harga, dan 1 kelas baru berubah di Qubisa' });
    return c.title;
  });
}

export const qubisaLogKind = (k) => QUBISA_LOG_KIND[k] || k;
