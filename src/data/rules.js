import { ENTITIES } from './seed';
import { TEMPLATE_CATEGORIES } from './seedExtra';
import { emptyTarget, hasTarget, needsEnrollApproval, targetCount, vendorPriceEditable } from './classOptions';
import { hasOptions, maxPoints, missingEval3Question, pointsOf } from './eval3Data';
import { richPlain } from './richText';

// Aturan bisnis murni (tanpa efek samping). Dipakai oleh api.js dan oleh layar.
// Sumber aturan: docs/decisions/2026-11-12-flow-dan-layout-putaran-1.md

export const STATUS = {
  DRAFT: {
    label: 'Draft',
    color: 'gray',
    waiting: 'Vendor',
    next: 'Lengkapi isian lalu kirim ke Admin CRPU.',
  },
  IN_REVIEW: {
    label: 'Menunggu review',
    color: 'yellow',
    waiting: 'Admin CRPU',
    next: 'Admin CRPU sedang memeriksa. Hasilnya akan tampil di halaman ini.',
  },
  REVISION: {
    label: 'Perlu revisi',
    color: 'orange',
    waiting: 'Vendor',
    next: 'Perbaiki bagian yang diberi catatan lalu kirim ulang.',
  },
  PUBLISHED: {
    label: 'Terbit',
    color: 'teal',
    waiting: 'Tidak ada',
    next: 'Sudah tampil di katalog peserta.',
  },
  REJECTED: {
    label: 'Ditolak',
    color: 'red',
    waiting: 'Tidak ada',
    next: 'Pengajuan ditutup. Anda bisa membuat pengajuan baru.',
  },
  CANCELLED: {
    label: 'Dibatalkan',
    color: 'gray',
    waiting: 'Tidak ada',
    next: 'Pengajuan ditutup oleh Vendor.',
  },
};

// Cara Vendor menghentikan pengajuan di tahap sekarang (null = tidak bisa).
// Draft yang pernah dikirim dibatalkan, bukan dihapus, supaya riwayat review tetap ada.
export function submissionExit(sub) {
  if (sub.createdBy !== 'vendor') return null;
  if (sub.status === 'IN_REVIEW') return 'withdraw';
  if (!['DRAFT', 'REVISION'].includes(sub.status)) return null;
  if (sub.requestId) return 'return';
  return sub.status === 'DRAFT' && !sub.submittedAt ? 'delete' : 'cancel';
}

// Urutan tahap untuk garis progres pengajuan.
export const STAGES = [
  { key: 'DRAFT', label: 'Draft' },
  { key: 'IN_REVIEW', label: 'Review CRPU' },
  { key: 'PUBLISHED', label: 'Terbit' },
];

export const SUBMISSION_TYPES = {
  COURSE: 'Kursus baru',
  CLASS: 'Kelas baru',
};

export const METHODS = {
  osl: { label: 'Belajar mandiri (OSL)', hint: 'Online self learning, waktu belajar bebas' },
  olv: { label: 'Online tatap maya (live)', hint: 'Online virtual, terjadwal bersama trainer' },
  off: { label: 'Tatap muka', hint: 'Di lokasi pelatihan' },
  hyb: { label: 'Hybrid', hint: 'Gabungan online dan tatap muka' },
};

export const CERT_TYPES = {
  attendance: {
    label: 'Sertifikat Kehadiran',
    short: 'Kehadiran',
    rule: 'Didapat setelah menyelesaikan kelas.',
  },
  completion: {
    label: 'Sertifikat Kelulusan',
    short: 'Kelulusan',
    rule: 'Didapat setelah menyelesaikan kelas dan lulus semua tes.',
  },
};

export const ENROLLMENT_STATUS = {
  PENDING_APPROVAL: { label: 'Menunggu persetujuan CRPU', color: 'yellow' },
  PENDING_TRAVEL: { label: 'Menunggu izin atasan', color: 'yellow' },
  ONGOING: { label: 'Sedang berjalan', color: 'blue' },
  COMPLETED: { label: 'Selesai', color: 'teal' },
  REJECTED: { label: 'Pendaftaran ditolak', color: 'red' },
  CANCELLED: { label: 'Kelas dibatalkan', color: 'gray' },
};
// Pendaftaran yang tidak lagi berlaku (ditolak, atau kelasnya batal otomatis).
export const ENDED_ENROLLMENT = ['REJECTED', 'CANCELLED'];
export const enrollmentActive = (e) => !ENDED_ENROLLMENT.includes(e?.status);

// ---- Kuota tanpa batas dan periode penjualan (MOM rapat 2026-12-01) ----
// Tanpa batas peserta (catatan user 2026-12-03, mengganti aturan OSL gratis
// MOM 1 Des): hanya Individual Wallet, hanya peserta maksimum yang dihapus.
// Peserta minimum tetap, begitu juga tanggal tutup penjualan dan batal H-1.
export const unlimitedAllowed = (cls) => cls?.paymentMethod === 'IW';
export const classFull = (k) => !k.unlimitedQuota && (Number(k.seatsTaken) || 0) >= (Number(k.quota) || 0);
export const seatsText = (k) => `${Number(k.seatsTaken) || 0}/${k.unlimitedQuota ? 'tanpa batas' : k.quota}`;
export const quotaText = (k) => (k.unlimitedQuota ? `Minimal ${k.minParticipants || '?'} orang, tanpa batas maksimum` : `${k.minParticipants || '?'}–${k.quota || '?'} orang`);
// Penjualan dibuka sejak terbit dan ditutup di salesCloseDate. Tanggal tutup
// berlaku untuk kelas yang dijual (bukan Corporate Wallet), berkuota, dan
// punya tanggal selesai.
export const SALES_CLOSE_DAYS = 7;
export const salesCloseApplies = (cls) => !!cls?.startDate && cls.paymentMethod !== 'CW' && !cls.noEndDate;
const isoDate = (d) => {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};
const addDays = (iso, n) => {
  const [y, m, d] = iso.split('-').map(Number);
  return isoDate(new Date(y, m - 1, d + n));
};
export const todayIso = () => isoDate(new Date());
// Ruang belajar terkunci sampai tanggal mulai kelas (keputusan user 2026-12-16).
export const classNotStarted = (cls, today = todayIso()) => !!cls?.startDate && cls.startDate > today;
export const enrollmentWaitingStart = (enr, cls = enr?.cls) => enr?.status === 'ONGOING' && classNotStarted(cls);
export function defaultSalesClose(startDate, today = todayIso()) {
  if (!startDate) return '';
  const week = addDays(startDate, -SALES_CLOSE_DAYS);
  if (week >= today) return week;
  const dayBefore = addDays(startDate, -1);
  return dayBefore >= today ? dayBefore : today;
}
// Status penjualan untuk peserta: OPEN, CLOSED (lewat tanggal tutup), CANCELLED.
export function salesState(k, today = todayIso()) {
  if (k.salesResult?.result === 'CANCELLED') return 'CANCELLED';
  if (k.salesCloseDate && k.salesCloseDate < today) return 'CLOSED';
  return 'OPEN';
}

export function emptyCourse() {
  return {
    title: '',
    category: '',
    jobFunctions: [],
    level: '',
    cover: 0,
    fundamental: '',
    objective: '',
    outcomes: { skill: false, knowledge: false, behaviour: false },
    description: '',
    outline: '',
    procurementNote: '',
    isExternal: false,
  };
}

export function emptyClass(batch = 1) {
  return {
    key: `dk-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    batch,
    name: '',
    method: '',
    startDate: null,
    endDate: null,
    noEndDate: false,
    unlimitedQuota: false,
    salesCloseDate: '',
    location: '',
    city: '',
    quota: '',
    price: '',
    certificates: ['attendance'],
    certTemplates: {},
    passingGrade: '',
    hasPreTest: false,
    hasPostTest: false,
    description: '',
    specificInfo: '',
    specificGoal: '',
    images: [],
    category: '',
    classType: '',
    difficulty: '',
    competencies: [],
    jobFamilies: [],
    jobFunctions: [],
    target: emptyTarget(),
    startTime: '',
    endTime: '',
    minParticipants: '',
    priceSubcon: '',
    subconMargin: '',
    subconLumpsum: false,
    priceVendor: '',
    vendorPriceMode: '',
    vendorPriceItems: [],
    vendorMgmtFee: 0,
    vendorLumpsum: false,
    vendorPriceFile: null,
    isPublic: null,
    paymentMethod: '',
    walletId: '',
    evaluationLevel: '',
    evalStages: '',
    evalPeriod: '',
    evalQuestions: null,
    documents: [],
    contactKind: 'internal',
    contactEmail: '',
    contactPhone: '',
    trainerIds: [],
    subconId: '',
    contactPerson: '',
    competency: '',
    needApproval: false,
    needBast: false,
    evaluationL3Months: '',
    adminNote: '',
    materialMode: '',
    chapters: [],
    preTest: null,
    postTest: null,
  };
}

const isBlank = (v) => v === null || v === undefined || String(v).trim() === '';

// Mengembalikan daftar isian wajib yang belum lengkap: [{ field, label }]
export function missingCourseFields(course) {
  const missing = [];
  if (!course) return missing;
  if (isBlank(course.title)) missing.push({ field: 'title', label: 'Nama kursus' });
  if (isBlank(course.category)) missing.push({ field: 'category', label: 'Rumpun jabatan' });
  if (isBlank(course.fundamental)) missing.push({ field: 'fundamental', label: 'Dasar pembuatan kursus' });
  if (isBlank(course.objective)) missing.push({ field: 'objective', label: 'Tujuan kursus' });
  const o = course.outcomes || {};
  if (!o.skill && !o.knowledge && !o.behaviour) {
    missing.push({ field: 'outcomes', label: 'Hasil yang diharapkan' });
  }
  if (isBlank(richPlain(course.description))) missing.push({ field: 'description', label: 'Deskripsi pembelajaran' });
  if (isBlank(richPlain(course.outline))) missing.push({ field: 'outline', label: 'Outline kursus' });
  return missing;
}

export function missingClassFields(cls) {
  const missing = [];
  if (isBlank(cls.method)) missing.push({ field: 'method', label: 'Metode belajar' });
  if (isBlank(cls.startDate)) missing.push({ field: 'startDate', label: 'Tanggal mulai' });
  if (!cls.noEndDate && isBlank(cls.endDate)) missing.push({ field: 'endDate', label: 'Tanggal selesai' });
  if (!isBlank(cls.startDate) && !isBlank(cls.endDate) && cls.endDate < cls.startDate) {
    missing.push({ field: 'endDate', label: 'Tanggal selesai lebih awal dari tanggal mulai' });
  }
  if ((cls.method === 'olv' || cls.method === 'off') && isBlank(cls.location)) {
    missing.push({ field: 'location', label: 'Lokasi atau tautan pembelajaran' });
  }
  if (!cls.unlimitedQuota && (isBlank(cls.quota) || Number(cls.quota) <= 0)) missing.push({ field: 'quota', label: 'Peserta maksimum' });
  if (isBlank(cls.price) || Number(cls.price) < 0) missing.push({ field: 'price', label: 'Harga katalog (isi 0 bila gratis)' });
  if (!cls.certificates || cls.certificates.length === 0) {
    missing.push({ field: 'certificates', label: 'Jenis sertifikat' });
  }
  if (cls.certificates?.includes('completion')) {
    if (!cls.hasPostTest) {
      missing.push({ field: 'hasPostTest', label: 'Post-test (wajib untuk Sertifikat Kelulusan)' });
    }
    if (isBlank(cls.passingGrade) || Number(cls.passingGrade) <= 0 || Number(cls.passingGrade) > 100) {
      missing.push({ field: 'passingGrade', label: 'Batas nilai lulus (1–100)' });
    }
  }
  return missing;
}

// Nama bawaan kelas yang belum diberi nama. Fase 3 (catatan user no. 14):
// satu batch = satu kelas, istilah Tier dihapus. Nama bawaan "Batch N".
export function defaultClassName(classes, index) {
  return `Batch ${Number(classes[index]?.batch) || index + 1}`;
}
// Nomor batch mengikuti urutan kelas (satu kelas per batch).
export const renumberBatches = (classes) => classes.map((c, i) => ({ ...c, batch: i + 1 }));
export const classDisplayName = (classes, index, withBatch = true) => classes[index]?.name || defaultClassName(classes, index, withBatch);

// Keterangan dan tujuan spesifik kelas (langkah Detail kelas di LMS lama).
// Wajib di pengajuan; kelas terbit lama yang belum punya tetap bisa diubah.
export function missingClassDetail(cls) {
  const missing = [];
  if (isBlank(cls.specificInfo)) missing.push({ field: 'specificInfo', label: 'Keterangan spesifik' });
  if (isBlank(cls.specificGoal)) missing.push({ field: 'specificGoal', label: 'Tujuan spesifik' });
  return missing;
}

// Kondisi otomatis antar-isian (mengikuti LMS lama). Dipanggil setiap kelas
// diubah, supaya isian yang terkunci selalu bernilai benar.
// Level evaluasi yang mengunci pilihan pre-test dan post-test.
export const evalLocksTests = (level) => level === '1' || level === '4';
// Saat level evaluasi diganti: Level 2/3 mulai dengan pre-test dan post-test Ya.
export const evalLevelPatch = (level) => ({ evaluationLevel: level || '', ...(level === '2' || level === '3' ? { hasPreTest: true, hasPostTest: true } : {}) });

// Saat metode pembayaran diganti: harga yang dikunci Rp 0 oleh Corporate Wallet
// dikosongkan lagi supaya wajib diisi ulang untuk Individual/Group Wallet.
export const paymentPatch = (cls, v) => ({ paymentMethod: v || '', ...(cls.paymentMethod === 'CW' && v !== 'CW' ? { priceSubcon: '', price: '' } : {}) });

// Kelas Qubisa dengan Individual Wallet: pengelola memilih sendiri perlu persetujuan atau
// tidak (permintaan user 2026-12-10). `qid` = draft dari katalog, `qubisa` = kelas terbit.
export const approvalEditable = (cls) => !!(cls?.qid || cls?.qubisa) && cls.paymentMethod === 'IW';

export function applyClassRules(cls) {
  const next = { ...cls };
  // Berlaku selamanya: tanpa tanggal/waktu selesai, jadi tidak bisa BAST.
  if (next.noEndDate) Object.assign(next, { endDate: null, endTime: '', needBast: false });
  if (next.method === 'osl' || next.method === 'hyb') next.location = '';
  if (!['off', 'hyb'].includes(next.method)) next.city = '';
  // Aturan mengikuti metode pembayaran (catatan user 2026-12-03):
  // - CW = kursus penugasan (MOM rapat 2026-12-01): tidak dijual (harga Subcon
  //   dan katalog 0), Harga Vendor diisi langsung, hanya peserta wajib yang ikut,
  //   jadi kuota = jumlah peserta wajib, peserta minimum otomatis 1 (catatan
  //   user 2026-12-03), tanpa persetujuan admin.
  // - GW: persetujuan peserta dua tahap (penyetuju wallet lalu Admin Corpu).
  // - EW: aturan kelas sama dengan GW; persetujuan peserta oleh atasannya lalu
  //   Admin Corpu entitas pemilik wallet (keputusan user 2026-12-15).
  // - IW: tanpa persetujuan selama saldo cukup.
  next.needApproval = needsEnrollApproval(next.paymentMethod) || (approvalEditable(next) && !!next.needApproval);
  if (next.paymentMethod === 'CW') {
    if (hasTarget(next)) {
      const people = targetCount(next.target);
      next.quota = people;
      next.minParticipants = 1;
    }
    next.priceSubcon = 0;
    next.subconLumpsum = false;
    next.price = 0;
  }
  // Harga Vendor: diisi sendiri (import RAB / tabel item) bila Corporate atau
  // Group Wallet, atau bila Vendor memilih RAB; selain itu otomatis dari harga Subcon + margin.
  if (!vendorPriceEditable(next) && !['import', 'manual'].includes(next.vendorPriceMode)) {
    const base = Number(next.priceSubcon) || 0;
    const margin = Number(next.subconMargin) || 0;
    next.priceVendor = base ? Math.round(base * (1 + margin / 100)) : '';
  }
  // Level 1: tanpa tes. Level 4: tes wajib. Level 2 dan 3: pre-test dan
  // post-test boleh dipilih (bawaannya Ya, diisi saat level dipilih).
  if (next.evaluationLevel === '1') {
    next.hasPreTest = false;
    next.hasPostTest = false;
  } else if (next.evaluationLevel === '4') {
    next.hasPreTest = true;
    next.hasPostTest = true;
  }
  if (next.evaluationLevel !== '3') {
    next.evalStages = '';
    next.evalPeriod = '';
    next.evalQuestions = null;
  }
  if (next.materialMode === 'self') next.subconId = '';
  // Tanpa batas peserta: peserta maksimum tidak dipakai, minimum tetap.
  if (next.unlimitedQuota && !unlimitedAllowed(next)) next.unlimitedQuota = false;
  if (next.unlimitedQuota) next.quota = '';
  // Tanggal tutup penjualan: bawaan 7 hari sebelum mulai; kosong bila tidak berlaku.
  if (!salesCloseApplies(next)) next.salesCloseDate = '';
  else if (isBlank(next.salesCloseDate) || next.salesCloseDate >= next.startDate) next.salesCloseDate = defaultSalesClose(next.startDate);
  if (!['CW', 'GW', 'EW'].includes(next.paymentMethod)) {
    next.walletId = '';
    next.payerLabel = '';
  }
  return next;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Atribut kelas yang wajib di pengajuan (Vendor dan Admin Corpu). Tidak dipakai
// untuk kelas terbit lama (kelas terbit tidak bisa diubah).
export function missingClassAttributes(cls, siblings = [cls], today = todayIso()) {
  const m = [];
  const add = (field, label) => m.push({ field, label });
  const target = hasTarget(cls);
  const people = targetCount(cls.target);
  if (!(cls.images || []).length) add('images', 'Gambar kelas');
  if (['off', 'hyb'].includes(cls.method) && isBlank(cls.city)) add('city', 'Kota pelaksanaan');
  if (isBlank(cls.category)) add('category', 'Kategori kelas');
  if (isBlank(cls.classType)) add('classType', 'Tipe kelas');
  if (isBlank(cls.difficulty)) add('difficulty', 'Tingkat kesulitan');
  if (!isBlank(cls.startDate) && cls.startDate < today) add('startDate', 'Tanggal mulai tidak boleh sebelum hari ini');
  if (isBlank(cls.startTime)) add('startTime', 'Waktu mulai kelas');
  if (!cls.noEndDate && isBlank(cls.endTime)) add('endTime', 'Waktu selesai kelas');
  if (!isBlank(cls.startTime) && !isBlank(cls.endTime) && cls.startDate && cls.startDate === cls.endDate && cls.endTime <= cls.startTime) {
    add('endTime', 'Waktu selesai harus setelah waktu mulai');
  }
  if (cls.unlimitedQuota && !unlimitedAllowed(cls)) add('unlimitedQuota', 'Tanpa batas peserta hanya untuk Individual Wallet');
  if (isBlank(cls.minParticipants) || Number(cls.minParticipants) <= 0) add('minParticipants', 'Peserta minimum');
  else {
    if (!cls.unlimitedQuota && !isBlank(cls.quota) && Number(cls.minParticipants) > Number(cls.quota)) add('minParticipants', 'Peserta minimum melebihi peserta maksimum');
  }
  if (!isBlank(cls.quota) && Number(cls.quota) < people) add('quota', `Peserta maksimum tidak boleh kurang dari Target Wajib Kelas (${people} orang)`);
  if (salesCloseApplies(cls)) {
    if (isBlank(cls.salesCloseDate)) add('salesCloseDate', 'Tanggal penjualan ditutup');
    else if (cls.salesCloseDate >= cls.startDate) add('salesCloseDate', 'Penjualan harus ditutup sebelum tanggal mulai kelas');
    else if (cls.salesCloseDate < today) add('salesCloseDate', 'Tanggal penjualan ditutup tidak boleh sebelum hari ini');
  }
  if (cls.isPublic === null || cls.isPublic === undefined || cls.isPublic === '') add('isPublic', 'Akses publik');
  if (cls.materialMode === 'subcon' && cls.paymentMethod !== 'CW' && isBlank(cls.priceSubcon)) add('priceSubcon', 'Harga Subcon');
  if (isBlank(cls.paymentMethod)) add('paymentMethod', 'Metode pembayaran');
  else if (cls.paymentMethod === 'CW' && !target) add('target', 'Corporate Wallet wajib mengisi Target Wajib Kelas');
  if (['CW', 'GW', 'EW'].includes(cls.paymentMethod) && isBlank(cls.walletId)) add('walletId', 'Wallet pembayar');
  if (cls.evaluationLevel === '3') {
    if (isBlank(cls.evalStages)) add('evalStages', 'Tahapan Evaluasi Level 3');
    if (isBlank(cls.evalPeriod)) add('evalPeriod', 'Periode Evaluasi Level 3');
    // null = memakai pernyataan bawaan.
    if (cls.evalQuestions && (!cls.evalQuestions.length || cls.evalQuestions.some((q) => missingEval3Question(q).length) || !cls.evalQuestions.some((q) => maxPoints(q) > 0))) add('evalQuestions', 'Pertanyaan Evaluasi Level 3');
  }
  if (cls.evaluationLevel === '1' && (cls.certificates || []).includes('completion')) {
    add('evaluationLevel', 'Level evaluasi 1 tanpa post-test, tidak bisa memakai Sertifikat Kelulusan');
  }
  if (cls.contactKind === 'external' && !isBlank(cls.contactPerson)) {
    if (!isBlank(cls.contactEmail) && !EMAIL_RE.test(cls.contactEmail)) add('contactEmail', 'Email contact person tidak valid');
    if (!isBlank(cls.contactPhone) && !/^\+?\d{8,15}$/.test(String(cls.contactPhone).replace(/[\s-]/g, ''))) add('contactPhone', 'Nomor telepon contact person tidak valid');
  }
  // Setiap kelas terakhir di batch wajib memiliki BAST bila batch memakai BAST.
  const batch = Number(cls.batch) || 1;
  const sameBatch = siblings.filter((c) => !c.noEndDate && (Number(c.batch) || 1) === batch);
  const last = sameBatch[sameBatch.length - 1];
  if (last && last.key === cls.key && !cls.needBast && sameBatch.some((c) => c.needBast)) {
    add('needBast', 'Kelas terakhir di batch wajib memiliki BAST');
  }
  return m;
}

// Kursus buatan Admin yang diserahkan ke Vendor = permintaan kursus: Admin hanya
// mengisi langkah 1–2, sisanya diisi Vendor.
export const isVendorRequest = (sub) => sub?.type === 'COURSE' && sub.createdBy !== 'vendor' && sub.organizerType === 'vendor';
const REQUEST_CLASS_KEYS = [
  'key', 'batch', 'name', 'images', 'category', 'classType', 'difficulty', 'description', 'specificInfo', 'specificGoal',
  'method', 'startDate', 'endDate', 'noEndDate', 'startTime', 'endTime', 'location', 'city',
  'target', 'isPublic', 'needApproval', 'minParticipants', 'quota', 'paymentMethod', 'walletId',
  // Tagihan permintaan mengikuti entitas peminta (MOM rapat 2026-12-01).
  'payerEntityId', 'payerLabel', 'unlimitedQuota', 'salesCloseDate',
];
// Isian Vendor dikosongkan, supaya sisa isian dari sebelum penyelenggara diganti tidak ikut terkirim.
export const requestClass = (cls) =>
  applyClassRules({ ...emptyClass(cls.batch), ...Object.fromEntries(REQUEST_CLASS_KEYS.filter((k) => cls[k] !== undefined).map((k) => [k, cls[k]])) });
export function missingRequestClass(cls, siblings) {
  return [...missingClassFields(cls), ...missingClassDetail(cls), ...missingClassAttributes(cls, siblings)].filter((m) => REQUEST_CLASS_KEYS.includes(m.field));
}

// Ringkasan kelengkapan satu pengajuan.
export function missingForSubmission(sub) {
  const course = sub.type === 'COURSE' ? missingCourseFields(sub.course) : [];
  const request = isVendorRequest(sub);
  const classes = (sub.classes || []).map((cls, index) => ({
    index,
    key: cls.key,
    name: classDisplayName(sub.classes, index),
    missing: request
      ? missingRequestClass(cls, sub.classes)
      : [...missingClassDetail(cls), ...missingClassFields(cls), ...missingClassAttributes(cls, sub.classes)],
    material: request ? [] : missingClassMaterial(cls),
  }));
  const noClass = (sub.classes || []).length === 0;
  const target = sub.type === 'COURSE' && !sub.targetEntityId ? [{ field: 'targetEntityId', label: 'Entitas tujuan' }] : [];
  if (request && !sub.vendorId) target.push({ field: 'vendorId', label: 'Vendor penyelenggara' });
  const total =
    course.length +
    target.length +
    classes.reduce((sum, c) => sum + c.missing.length + c.material.length, 0) +
    (noClass ? 1 : 0);
  return { course: [...target, ...course], classes, noClass, total };
}

export function submissionTitle(sub, courses = []) {
  if (sub.type === 'COURSE') return sub.course?.title || 'Kursus tanpa nama';
  const course = courses.find((c) => c.id === sub.courseId);
  const className = sub.classes?.[0]?.name || 'Kelas baru';
  return course ? `${className} · ${course.title}` : className;
}

export function classTotalMinutes(cls) {
  return (cls.chapters || []).reduce((sum, c) => sum + (c.minutes || 0), 0);
}

// Tes yang ikut menentukan Sertifikat Kelulusan.
export function gradedTests(cls) {
  const list = [];
  if (cls.preTest && cls.preTestGraded) list.push('preTest');
  if (cls.postTest) list.push('postTest');
  return list;
}

// Soal pre/post-test berpoin seperti Evaluasi Level 3 (2026-11-30): nilai =
// poin didapat ÷ poin maksimal × 100. Soal lama tanpa `points`: jawaban benar
// (`answer`) bernilai 1 poin, essay/unggah 0 poin (dulu hanya "dikerjakan").
export function testQuestion(q) {
  const type = q.type || 'mc';
  if (q.points !== undefined) return { ...q, type };
  if (type === 'mc') return { ...q, type, points: (q.options || []).map((o, i) => (i === q.answer ? 1 : 0)) };
  return { ...q, type, points: type === 'checkbox' ? (q.options || []).map(() => 0) : 0 };
}
// Soal essay dan unggah file yang berpoin dinilai manusia (Vendor atau Admin
// Corpu, keputusan user 2026-12-09), tidak lagi dianggap benar asal terisi.
export const isManualQuestion = (q) => ['essay', 'upload'].includes(q.type) && maxPoints(testQuestion(q)) > 0;
export const needsGrading = (test) => !!test && (test.questions || []).some(isManualQuestion);
// Rincian poin satu lembar jawaban. `manual` = poin dari penilai per id soal;
// soal yang belum dinilai dihitung 0 (nilai sementara).
export function testPoints(test, answers = {}, manual = null) {
  const qs = (test?.questions || []).map(testQuestion);
  let max = 0;
  let auto = 0;
  let manualMax = 0;
  let manualGot = 0;
  qs.forEach((q) => {
    const m = maxPoints(q);
    max += m;
    if (isManualQuestion(q)) {
      manualMax += m;
      manualGot += Math.max(0, Math.min(m, Number(manual?.[q.id]) || 0));
    } else auto += pointsOf(q, answers[q.id]);
  });
  const got = auto + manualGot;
  const score = max ? Math.round(Math.max(0, Math.min(100, (got / max) * 100))) : 100;
  return { max, auto, manualMax, manualGot, got, score };
}
export function scoreTest(test, answers, manual = null) {
  return testPoints(test, answers, manual).score;
}

// Langkah ruang belajar, berurutan. status: 'done' | 'current' | 'locked'
export function buildSteps(enr, cls) {
  // Kelas Qubisa: belajar sepenuhnya di situs Qubisa; LMS hanya menerima sertifikat.
  if (cls?.qubisa) {
    const done = enr.status === 'COMPLETED';
    return [
      { key: 'qubisa', type: 'qubisa', title: 'Belajar di Qubisa', done, status: done ? 'done' : 'current' },
      { key: 'certificate', type: 'certificate', title: 'Sertifikat dari Qubisa', done, status: done ? 'done' : 'locked' },
    ];
  }
  const p = enr.progress;
  const steps = [];
  if (cls.preTest) {
    steps.push({ key: 'pretest', type: 'pretest', title: 'Pre-test', done: !!p.preTest });
  }
  cls.chapters.forEach((c, i) => {
    steps.push({
      key: `ch-${c.id}`,
      type: 'chapter',
      chapterId: c.id,
      title: c.title,
      number: i + 1,
      minutes: c.minutes,
      done: !!p.chapters[c.id],
    });
  });
  if (cls.postTest) {
    steps.push({ key: 'posttest', type: 'posttest', title: 'Post-test', done: !!p.postTest });
  }
  steps.push({ key: 'evaluation', type: 'evaluation', title: 'Penilaian kelas', done: !!p.evaluation });
  steps.push({
    key: 'certificate',
    type: 'certificate',
    title: 'Sertifikat',
    done: enr.status === 'COMPLETED',
  });

  let currentFound = false;
  return steps.map((s) => {
    if (s.done) return { ...s, status: 'done' };
    if (!currentFound) {
      currentFound = true;
      return { ...s, status: 'current' };
    }
    return { ...s, status: 'locked' };
  });
}

export function enrollmentProgress(enr, cls) {
  const steps = buildSteps(enr, cls).filter((s) => s.type !== 'certificate');
  const done = steps.filter((s) => s.done).length;
  return { done, total: steps.length, pct: Math.round((done / steps.length) * 100) };
}

// Status tiap sertifikat yang ditawarkan kelas untuk satu pendaftaran.
export function certificateStatus(enr, cls) {
  const p = enr.progress;
  return (cls.certificates || []).map((type) => {
    const issued = enr.certificates.find((c) => c.type === type);
    if (issued) {
      return { type, label: CERT_TYPES[type].label, earned: true, number: issued.number, issuedAt: issued.issuedAt };
    }
    let reason = 'Selesaikan semua langkah kelas.';
    // Jawaban essay/unggah file yang belum dinilai menahan Sertifikat Kelulusan.
    const waiting = gradedTests(cls).filter((t) => p[t]?.review === 'WAITING');
    if (waiting.length) {
      reason = `Menunggu penilaian jawaban ${waiting.map((t) => (t === 'preTest' ? 'pre-test' : 'post-test')).join(' dan ')} Anda. Sertifikat terbit setelah nilainya keluar.`;
    } else if (type === 'completion' && enr.status === 'COMPLETED') {
      const failed = [];
      if (cls.preTest && cls.preTestGraded && !p.preTest?.passed) failed.push('pre-test');
      if (cls.postTest && !p.postTest?.passed) failed.push('post-test');
      const attemptsLeft = cls.postTest ? (cls.postTest.maxAttempts || 1) - (p.postTest?.attempts || 0) : 0;
      reason = `Belum lulus ${failed.join(' dan ')}.`;
      if (failed.includes('post-test')) {
        reason +=
          attemptsLeft > 0
            ? ` Sisa ${attemptsLeft} kesempatan mengulang post-test.`
            : ' Kesempatan mengulang post-test sudah habis.';
      }
    }
    return { type, label: CERT_TYPES[type].label, earned: false, reason };
  });
}

export function postTestAttemptsLeft(enr, cls) {
  if (!cls.postTest) return 0;
  return (cls.postTest.maxAttempts || 1) - (enr.progress.postTest?.attempts || 0);
}

// ---------- Materi kelas (Subcon dan Vendor) ----------

export const CONTENT_STATUS = {
  NOT_STARTED: { label: 'Belum mulai', color: 'gray', waiting: 'Subcon', next: 'Subcon mulai menyusun chapter dan soal tes.' },
  IN_PROGRESS: { label: 'Sedang disusun', color: 'blue', waiting: 'Subcon', next: 'Lengkapi isian lalu kirim ke Vendor.' },
  WAITING_VENDOR: {
    label: 'Menunggu konfirmasi Vendor',
    color: 'yellow',
    waiting: 'Vendor',
    next: 'Vendor memeriksa, boleh mengubah langsung, lalu mengonfirmasi.',
  },
  READY: { label: 'Materi siap', color: 'teal', waiting: 'Tidak ada', next: 'Peserta bisa belajar dengan materi ini.' },
};

export const CHAPTER_TYPES = {
  video: { label: 'Video', field: 'video', fieldLabel: 'Berkas video' },
  artikel: { label: 'Artikel', field: 'body', fieldLabel: 'Isi artikel' },
  dokumen: { label: 'Dokumen', field: 'fileName', fieldLabel: 'Berkas dokumen' },
  link: { label: 'Link', field: 'url', fieldLabel: 'Tautan materi' },
  kuis: { label: 'Kuis', field: 'questions', fieldLabel: 'Soal kuis' },
};

export const QUESTION_TYPES = {
  mc: 'Pilihan ganda',
  checkbox: 'Pilihan lebih dari satu',
  essay: 'Essay',
  upload: 'Unggah file',
};

// Soal pre/post-test: poin menggantikan tanda jawaban benar.
export function missingTestQuestion(q) {
  const t = testQuestion(q);
  const missing = missingEval3Question(t);
  if (hasOptions(t.type) && missing.length === 0 && maxPoints(t) <= 0) missing.push('poin pada minimal satu pilihan');
  return missing;
}

// Soal kuis chapter: pilihan ganda dengan satu jawaban benar.
export function missingQuestion(q) {
  const missing = [];
  if (!q.text || !q.text.trim()) missing.push('pertanyaan');
  if ((q.type || 'mc') === 'mc') {
    const filled = (q.options || []).filter((o) => o && o.trim());
    if (filled.length < 2) missing.push('minimal 2 pilihan jawaban');
    if (q.answer === undefined || q.answer === null || !(q.options?.[q.answer] || '').trim()) {
      missing.push('jawaban benar');
    }
  }
  return missing;
}

export function missingChapter(ch) {
  const missing = [];
  if (!ch.title || !ch.title.trim()) missing.push('Nama chapter');
  if (!ch.type) missing.push('Tipe chapter');
  if (!(Number(ch.minutes) > 0)) missing.push('Learning Hours');
  const t = CHAPTER_TYPES[ch.type];
  if (t) {
    if (t.field === 'questions') {
      if (!(ch.questions || []).length) missing.push('Minimal satu soal kuis');
      else if ((ch.questions || []).some((q) => missingQuestion(q).length)) missing.push('Soal kuis belum lengkap');
    } else if (!ch[t.field] || !String(ch[t.field]).trim()) {
      missing.push(t.fieldLabel);
    }
  }
  return missing;
}

export function missingTest(test) {
  const missing = [];
  if (!test) return missing;
  if (!(test.questions || []).length) missing.push('Minimal satu soal');
  else if (test.questions.some((q) => missingTestQuestion(q).length)) missing.push('Ada soal yang belum lengkap');
  if (!(Number(test.durationMinutes) > 0)) missing.push('Durasi');
  return missing;
}

// Daftar bagian materi dan kelengkapannya, berurutan seperti kerangka kelas.
export function contentSections(content) {
  const sections = [];
  if (content.preTest) {
    sections.push({ key: 'pre', label: 'Pre-test', missing: missingTest(content.preTest) });
  }
  (content.chapters || []).forEach((ch, i) => {
    sections.push({
      key: ch.id,
      label: `Chapter ${i + 1}${ch.title ? ` · ${ch.title}` : ''}`,
      missing: missingChapter(ch),
    });
  });
  if (!(content.chapters || []).length) {
    sections.push({ key: 'no-chapter', label: 'Chapter', missing: ['Minimal satu chapter'] });
  }
  if (content.postTest) {
    sections.push({ key: 'post', label: 'Post-test', missing: missingTest(content.postTest) });
  }
  return sections;
}

export function contentProgress(content) {
  const sections = contentSections(content);
  const done = sections.filter((s) => s.missing.length === 0).length;
  const missingCount = sections.reduce((sum, s) => sum + s.missing.length, 0);
  return { done, total: sections.length, missingCount, complete: missingCount === 0 };
}

export const TRAINER_STATUS = {
  ACTIVE: { label: 'Aktif', color: 'teal' },
  VERIFIED: { label: 'Aktif', color: 'teal' },
  PENDING: { label: 'Menunggu verifikasi CRPU', color: 'yellow' },
  REJECTED: { label: 'Ditolak CRPU', color: 'red' },
  INACTIVE: { label: 'Nonaktif', color: 'gray' },
};

// Trainer milik sebuah akun: eksternal dari undangannya, internal otomatis dari NIPP.
export const trainerOfUser = (db, u) =>
  (u && (db.trainers || []).find((t) => (u.trainerId ? t.id === u.trainerId : t.kind === 'internal' && !!u.nipp && t.nipp === u.nipp))) || null;

export const canAssignTrainer = (t) => t && (t.status === 'ACTIVE' || t.status === 'VERIFIED');

// Siapa yang boleh mengubah materi kelas pada status sekarang.
// Subcon: sejak ditugaskan sampai dikirim. Vendor: saat menunggu konfirmasi,
// atau kapan pun sebelum siap bila kelas tidak punya Subcon.
export function canEditContent(cls, role) {
  if (!cls) return false;
  if (role === 'admin' || isAdminRole(role)) return true;
  if (role === 'subcon') return !!cls.subconId && ['NOT_STARTED', 'IN_PROGRESS'].includes(cls.contentStatus);
  if (role === 'vendor') {
    if (cls.contentStatus === 'WAITING_VENDOR') return true;
    return !cls.subconId && cls.contentStatus !== 'READY';
  }
  return false;
}

// ---------- Materi di dalam pengajuan ----------

// Bentuk materi draft kelas sesuai pengaturan tes kelasnya.
export function draftContent(cls) {
  return {
    chapters: cls.chapters || [],
    preTest: cls.hasPreTest ? cls.preTest || { questions: [], durationMinutes: 10 } : null,
    postTest: cls.hasPostTest ? cls.postTest || { questions: [], durationMinutes: 20, maxAttempts: 3 } : null,
  };
}

// Setiap kelas wajib: materi disusun lengkap, atau diserahkan ke Subcon.
export function missingClassMaterial(cls) {
  if (!cls.materialMode) return [{ field: 'materialMode', label: 'Pilih cara penyusunan materi' }];
  if (cls.materialMode === 'subcon') {
    return cls.subconId ? [] : [{ field: 'subconId', label: 'Pilih Subcon penyusun materi' }];
  }
  return contentSections(draftContent(cls))
    .filter((sec) => sec.missing.length)
    .map((sec) => ({ field: `materi:${sec.key}`, label: `Materi · ${sec.label}: ${sec.missing.join(', ')}` }));
}

// ---------- Hirarki entitas ----------

export const entityById = (id) => ENTITIES.find((e) => e.id === id) || null;
export const entityName = (id) => entityById(id)?.name || '-';

export function descendantIds(rootId) {
  const out = [rootId];
  for (let i = 0; i < out.length; i += 1) {
    ENTITIES.filter((e) => e.parentId === out[i]).forEach((e) => out.push(e.id));
  }
  return out;
}

export function ancestorIds(id) {
  const out = [];
  let cur = entityById(id)?.parentId;
  while (cur) {
    out.push(cur);
    cur = entityById(cur)?.parentId;
  }
  return out;
}

export function entityDepth(id) {
  return ancestorIds(id).length;
}

// Entitas dalam cakupan, berurutan seperti pohon (untuk pilihan dan filter).
export function entityTree(rootId = 'e0') {
  const out = [];
  const walk = (id) => {
    const e = entityById(id);
    if (!e) return;
    out.push({ ...e, depth: entityDepth(id) - entityDepth(rootId) });
    ENTITIES.filter((x) => x.parentId === id).forEach((x) => walk(x.id));
  };
  walk(rootId);
  return out;
}

// Superadmin bisa melakukan semua hal di LMS (catatan user 2026-11-19).
export const ADMIN_ROLES = ['crpu', 'entitas', 'superadmin'];
export const isAdminRole = (role) => ADMIN_ROLES.includes(role);
// Hak setara Admin Corpu Pusat (Corporate Wallet, saldo awal IW, dll.).
export const isPusatRole = (role) => role === 'crpu' || role === 'superadmin';

// Cakupan data pengguna. Admin: entitasnya dan seluruh turunannya.
export function scopeFor(user) {
  if (!user) return { role: null };
  const me = { userId: user.id, userName: user.name };
  // Superadmin melihat data semua entitas (analytics, unduhan), tanpa peran admin kursus.
  if (user.role === 'superadmin') return { ...me, role: 'superadmin', kind: 'admin', entityId: user.entityId, entityIds: descendantIds(user.entityId) };
  if (isAdminRole(user.role)) {
    return { ...me, role: user.role, kind: 'admin', entityId: user.entityId, entityIds: descendantIds(user.entityId) };
  }
  if (user.role === 'vendor') return { ...me, role: 'vendor', kind: 'vendor', vendorId: user.vendorId };
  if (user.role === 'subcon') return { ...me, role: 'subcon', kind: 'subcon', subconId: user.subconId };
  if (user.role === 'trainer') return { ...me, role: 'trainer', kind: 'trainer', trainerId: user.trainerId };
  return { role: user.role, kind: 'peserta' };
}

// Pembuat kursus/kelas menurut akun yang sedang mengisi form; dipakai label "Kerjakan sendiri".
export const makerName = (scope) => (scope?.role === 'superadmin' ? 'Superadmin' : scope?.kind === 'admin' ? 'Admin Corpu' : 'Vendor');

export const inScope = (scope, entityId) => !!scope?.entityIds?.includes(entityId);

export const PARTNER_STATUS = {
  ACTIVE: { label: 'Aktif', color: 'teal' },
  FREEZE: { label: 'Freeze', color: 'yellow' },
  INACTIVE: { label: 'Nonaktif', color: 'gray' },
};

// ---------- Master Vendor (Fase 4, [[2026-11-19-fase-4-master-vendor-dan-subcon]]) ----------

export const VENDOR_TYPE = {
  INTERNAL: { label: 'Internal', hint: 'Perusahaan di grup Pelindo. Boleh beberapa akun.', example: 'PMLI' },
  EXTERNAL: { label: 'Eksternal', hint: 'Perusahaan di luar grup Pelindo. Satu akun saja.', example: 'Qubisa, Ruang Guru' },
};
// Vendor dan Subcon Internal boleh punya beberapa akun; Eksternal hanya satu (catatan user 2026-12-22).
export const allowsManyAccounts = (partner) => partner?.type === 'INTERNAL';

// Akibat status pada akses Portaverse (berlaku juga untuk Subcon di bawahnya).
export const VENDOR_STATUS_EFFECT = {
  ACTIVE: 'Bisa login dan memakai semua fitur Vendor.',
  FREEZE: 'Masih bisa login dan menyelesaikan kelas yang sedang berjalan, tetapi tidak bisa mengajukan kursus atau kelas baru, menerima permintaan kursus, atau menambah Subcon.',
  INACTIVE: 'Vendor dan Subcon di bawahnya tidak bisa login ke Portaverse.',
};

// Status Subcon (catatan user 2026-12-22: Freeze ditambahkan).
export const SUBCON_STATUS_EFFECT = {
  ACTIVE: 'Bisa dipilih sebagai penyusun materi dan membuat pengajuan baru.',
  FREEZE: 'Dibekukan sementara. Tugas yang sudah ada tetap bisa diselesaikan, tetapi tidak bisa dipilih untuk kelas baru atau membuat pengajuan.',
  INACTIVE: 'Tidak dipakai lagi. Tidak bisa dipilih untuk kelas baru atau membuat pengajuan. Tugas yang sudah ada tetap berjalan.',
};

export const VENDOR_SOON_DAYS = 30;

export { applyVendorExpiry, vendorDaysLeft } from './vendorMaster';

export function vendorAccess(v) {
  const status = v?.status || 'ACTIVE';
  return { status, canLogin: status !== 'INACTIVE', canStartNew: status === 'ACTIVE' };
}

// Penjaga di lapisan data untuk pekerjaan baru Vendor.
export function assertVendorCanStartNew(v, action = 'melakukan ini') {
  const a = vendorAccess(v);
  if (a.canStartNew) return;
  const msg =
    a.status === 'FREEZE'
      ? `Akun Vendor sedang dibekukan (Freeze), jadi belum bisa ${action}. Hubungi Admin Corpu.`
      : 'Akun Vendor nonaktif. Hubungi Admin Corpu.';
  const err = new Error(msg);
  err.userMessage = msg;
  throw err;
}


// ---------- Sertifikat: template dan masa berlaku ----------

export const TEMPLATE_STATUS = {
  ACTIVE: { label: 'Aktif', color: 'teal' },
  INACTIVE: { label: 'Nonaktif', color: 'gray' },
};

// Template yang boleh dipakai kelas: aktif, jenisnya cocok, dan milik Corpu atau
// milik Vendor penyelenggara kelas itu sendiri.
export function templatesForCertType(templates = [], certType, vendorId = null) {
  return templates.filter(
    (t) =>
      t.status === 'ACTIVE' &&
      TEMPLATE_CATEGORIES[t.category]?.certType === certType &&
      (t.ownerType === 'corpu' || (vendorId && t.ownerVendorId === vendorId)),
  );
}

// Template terpakai: pilihan kelas bila masih berlaku, kalau tidak bawaan Corpu.
export function resolveTemplate(templates = [], cls, certType, vendorId = null) {
  const allowed = templatesForCertType(templates, certType, vendorId);
  const chosen = allowed.find((t) => t.id === cls?.certTemplates?.[certType]);
  return chosen || allowed.find((t) => t.isDefault) || allowed.find((t) => t.ownerType === 'corpu') || allowed[0] || null;
}

export function validityLabel(v) {
  if (!v || v.lifetime) return 'Seumur hidup';
  return `${v.value} ${v.unit === 'MONTH' ? 'bulan' : 'tahun'}`;
}

export function expiryFrom(issuedAt, v) {
  if (!issuedAt || !v || v.lifetime) return null;
  const d = new Date(issuedAt);
  if (v.unit === 'MONTH') d.setMonth(d.getMonth() + Number(v.value || 0));
  else d.setFullYear(d.getFullYear() + Number(v.value || 0));
  return d.toISOString().slice(0, 10);
}

export const CERT_RECORD_STATUS = {
  ACTIVE: { label: 'Diterbitkan', color: 'teal' },
  EXPIRING: { label: 'Segera kadaluarsa', color: 'orange' },
  EXPIRED: { label: 'Kadaluarsa', color: 'red' },
};

// "Hari ini" memakai tanggal lokal (WIB), bukan UTC, supaya pukul 00.00–07.00 tidak terbaca kemarin.
export function certRecordStatus(expiresAt, today = todayIso()) {
  if (!expiresAt) return 'ACTIVE';
  if (expiresAt < today) return 'EXPIRED';
  const [y, m, d] = today.split('-').map(Number);
  return expiresAt <= isoDate(new Date(y, m - 1, d + 60)) ? 'EXPIRING' : 'ACTIVE';
}

export function fillVariables(text = '', data = {}) {
  return String(text).replace(/\{\{\s*([a-z_]+)\s*\}\}/g, (m, key) => (data[key] !== undefined && data[key] !== null ? data[key] : m));
}

// Trainer kelas (bisa lebih dari satu). Data lama memakai trainerId.
export const classTrainerIds = (k) => (Array.isArray(k?.trainerIds) ? k.trainerIds : k?.trainerId ? [k.trainerId] : []);

// Status kursus/kelas terbit (catatan user 2026-12-09).
// Freeze = ditutup sementara: hilang dari katalog dan tidak bisa didaftari, peserta
// terdaftar tetap belajar, dan data kelasnya boleh diubah. Arsip = ditutup tetap.
export const offCatalog = (x) => !!(x?.archived || x?.frozen);
export const publishState = (x) => (x?.archived ? 'ARCHIVED' : x?.frozen ? 'FROZEN' : 'ACTIVE');
// Status yang ditampilkan (catatan user 2026-12-10): kursus atau kelas terbit yang
// materinya belum siap bukan "Terbit". Aksi Freeze/Arsipkan tetap memakai publishState.
export const displayState = (x) => (publishState(x) === 'ACTIVE' && x?.contentReady === false ? 'NOT_READY' : publishState(x));
const classOver = (k, today) => !!k.endDate && !k.noEndDate && k.endDate < today;
// Kelas yang sudah lewat tidak perlu materi lagi.
export const classContentReady = (k, today = new Date().toLocaleDateString('sv')) => k.contentStatus === 'READY' || classOver(k, today);
// Kursus siap bila minimal satu kelas yang berjalan atau akan datang materinya siap. Semua
// kelasnya sudah lewat: cukup satu yang pernah siap. Tanpa kelas: tidak dinilai.
export function courseContentReady(classes = [], today = new Date().toLocaleDateString('sv')) {
  const open = classes.filter((k) => !offCatalog(k) && k.salesResult?.result !== 'CANCELLED');
  const next = open.filter((k) => !classOver(k, today));
  const list = next.length ? next : open;
  return !list.length || list.some((k) => k.contentStatus === 'READY');
}
export const PUBLISH_STATE = {
  ACTIVE: { label: 'Terbit', color: 'teal', hint: 'Tampil di katalog dan bisa didaftari' },
  NOT_READY: { label: 'Materi belum siap', color: 'orange', hint: 'Sudah disetujui, tetapi belum ada kelas yang materinya siap' },
  FROZEN: { label: 'Freeze', color: 'yellow', hint: 'Ditutup sementara; tidak tampil di katalog' },
  ARCHIVED: { label: 'Diarsipkan', color: 'gray', hint: 'Tidak tampil di katalog dan tidak bisa didaftari' },
};

// Semua Kursus memuat pengajuan dan kursus disetujui (permintaan user 2026-12-10).
export const SUBMISSION_STATES = ['DRAFT', 'IN_REVIEW', 'REVISION', 'REJECTED', 'CANCELLED'];
export const COURSE_STATE = { ...Object.fromEntries(SUBMISSION_STATES.map((key) => [key, STATUS[key]])), ...PUBLISH_STATE };
// Nilai filter status yang mencakup semua pengajuan sekaligus.
export const ALL_SUBMISSIONS = 'SUBMISSION';
export const matchesCourseState = (c, status) => !status || (status === ALL_SUBMISSIONS ? c.kind === 'submission' : c.state === status);
