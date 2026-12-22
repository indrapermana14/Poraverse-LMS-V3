// Portofolio Subcon: kursus terbit yang materinya disusun Subcon, dan pengajuan
// kursus baru atau kelas baru ke Vendor induk.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, notify } from './notify';
import { entityName, inScope } from './rules';
import { activeName } from './activeAccount';
import { canSeeRequest, requestLink } from './api';

const wait = () => new Promise((r) => setTimeout(r, 100));
const clone = (x) => JSON.parse(JSON.stringify(x));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const fail = (m) => {
  const e = new Error(m);
  e.userMessage = m;
  throw e;
};
const subconOf = (db, id) => (db.subcons || []).find((s) => s.id === id);
const vendorOf = (db, id) => (db.vendors || []).find((v) => v.id === id);

// Siapa boleh melihat portofolio: Subcon sendiri, Vendor induk, Admin yang cakupannya memuat Vendor.
function canView(db, scope, s) {
  if (!s) return false;
  if (scope?.kind === 'subcon') return s.id === scope.subconId;
  if (scope?.kind === 'vendor') return s.vendorId === scope.vendorId;
  if (scope?.kind === 'admin') return inScope(scope, vendorOf(db, s.vendorId)?.entityId);
  return false;
}
const ownSubcon = (db, scope) => {
  const s = scope?.kind === 'subcon' && subconOf(db, scope.subconId);
  if (!s) fail('Hanya Subcon yang bisa melakukan ini.');
  return s;
};

export const PORTFOLIO_LIMIT = { name: [5, 120], description: [20, 2000], text: 1000, price: 1_000_000_000, image: 2 * 1024 * 1024 };
export function portfolioProblems(v) {
  const p = {};
  const len = (x) => (x || '').trim().length;
  if (len(v.className) < PORTFOLIO_LIMIT.name[0] || len(v.className) > PORTFOLIO_LIMIT.name[1]) p.className = 'Nama kelas 5 sampai 120 karakter.';
  if (len(v.description) < PORTFOLIO_LIMIT.description[0]) p.description = 'Deskripsi kelas minimal 20 karakter.';
  if (len(v.description) > PORTFOLIO_LIMIT.description[1]) p.description = 'Deskripsi kelas maksimal 2.000 karakter.';
  if (len(v.info) > PORTFOLIO_LIMIT.text) p.info = 'Maksimal 1.000 karakter.';
  if (len(v.goal) > PORTFOLIO_LIMIT.text) p.goal = 'Maksimal 1.000 karakter.';
  const price = Number(v.price);
  if (v.price === '' || v.price === null || v.price === undefined || !Number.isInteger(price) || price < 0 || price > PORTFOLIO_LIMIT.price) p.price = 'Isi Harga Subcon dalam rupiah, 0 atau lebih.';
  return p;
}
// Pengajuan Subcon (catatan user 2026-12-03): kursus baru dengan minimal satu
// kelas, atau kelas baru untuk kursus terbit milik Subcon. Dikirim ke Vendor
// induk, Vendor memproses menjadi pengajuan, lalu Admin Corpu mereview.
export const SUBCON_KIND = { COURSE: 'Kursus baru', CLASS: 'Kelas baru' };
export function subconRequestProblems(v) {
  const course = {};
  const len = (x) => (x || '').trim().length;
  if (v.kind === 'CLASS') {
    if (!v.courseId) course.courseId = 'Pilih kursus terbit milik Anda.';
  } else {
    if (len(v.title) < 5 || len(v.title) > 150) course.title = 'Judul kursus 5 sampai 150 karakter.';
    if (!v.category) course.category = 'Pilih rumpun jabatan.';
    if (len(v.description) < 20) course.description = 'Deskripsi kursus minimal 20 karakter.';
    if (len(v.objective) < 10) course.objective = 'Tujuan kursus minimal 10 karakter.';
  }
  const classes = (v.classes || []).map(portfolioProblems);
  const noClass = !(v.classes || []).length;
  const count = Object.keys(course).length + classes.reduce((n, c) => n + Object.keys(c).length, 0) + (noClass ? 1 : 0);
  return { course, classes, noClass, count };
}

// Kursus terbit dengan kelas yang materinya disusun Subcon ini.
function ownCourses(db, s) {
  const byCourse = new Map();
  db.classes.filter((k) => k.subconId === s.id && !k.archived).forEach((k) => {
    const c = db.courses.find((x) => x.id === k.courseId);
    if (!c || c.status !== 'PUBLISHED' || c.archived) return;
    const ratings = db.enrollments.filter((e) => e.classId === k.id && e.progress?.evaluation?.rating).map((e) => e.progress.evaluation.rating);
    const row = byCourse.get(c.id) || { id: c.id, title: c.title, category: c.category, cover: c.cover, organizer: c.vendorName, vendorId: c.vendorId, entityId: c.entityId, entityName: entityName(c.entityId), fromProposal: (db.courseRequests || []).some((r) => r.fromSubcon?.id === s.id && r.kind !== 'CLASS' && db.submissions.find((x) => x.id === r.submissionId)?.courseId === c.id), classes: [] };
    row.classes.push({ id: k.id, name: k.name, batch: k.batch, method: k.method, startDate: k.startDate, endDate: k.endDate, noEndDate: !!k.noEndDate, participants: Number(k.seatsTaken) || 0, contentStatus: k.contentStatus, rating: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null, ratingCount: ratings.length });
    byCourse.set(c.id, row);
  });
  return [...byCourse.values()].sort((a, b) => a.title.localeCompare(b.title, 'id'));
}

// Status dari sudut pandang Subcon: tahap, menunggu siapa, langkah berikutnya.
export const SUBCON_STAGE = {
  DRAFT: { label: 'Draft', color: 'gray', waiting: 'Anda', next: 'Lengkapi isian lalu ajukan ke Vendor.' },
  SENT: { label: 'Di Vendor', color: 'yellow', waiting: 'Vendor', next: 'Vendor memproses atau mengembalikan pengajuan Anda.' },
  DECLINED: { label: 'Perlu perbaikan', color: 'orange', waiting: 'Anda', next: 'Perbaiki sesuai catatan Vendor lalu ajukan lagi, atau batalkan.' },
  DRAFTING: { label: 'Di Vendor', color: 'blue', waiting: 'Vendor', next: 'Vendor melengkapi harga, jadwal, dan pembayaran lalu mengirim ke Admin Corpu.' },
  IN_REVIEW: { label: 'Di Admin Corpu', color: 'violet', waiting: 'Admin Corpu', next: 'Admin Corpu mereview pengajuan.' },
  REVISION: { label: 'Direvisi Vendor', color: 'orange', waiting: 'Vendor', next: 'Vendor memperbaiki pengajuan sesuai catatan Admin Corpu.' },
  FULFILLED: { label: 'Terbit', color: 'teal', waiting: 'Tidak ada', next: 'Kelas sudah tampil di katalog dan masuk Kursus terbit.' },
  SUB_REJECTED: { label: 'Ditolak Admin Corpu', color: 'red', waiting: 'Tidak ada', next: 'Buat pengajuan baru bila masih dibutuhkan.' },
  CANCELLED: { label: 'Dibatalkan', color: 'gray', waiting: 'Tidak ada', next: 'Pengajuan ditutup.' },
};
export const OPEN_STAGES = ['DRAFT', 'SENT', 'DECLINED', 'DRAFTING', 'IN_REVIEW', 'REVISION'];

export async function getSubconPortfolio({ scope, subconId }) {
  await wait();
  const db = loadDb();
  const s = subconOf(db, subconId || scope?.subconId);
  if (!canView(db, scope, s)) fail('Portofolio Subcon tidak ditemukan atau di luar cakupan Anda.');
  const v = vendorOf(db, s.vendorId);
  const requests = scope?.kind === 'subcon' ? (db.courseRequests || []).filter((r) => canSeeRequest(scope, r)).map((r) => {
    const sub = r.submissionId ? db.submissions.find((x) => x.id === r.submissionId) : null;
    const stage = r.status !== 'ACCEPTED' ? r.status : !sub ? 'DRAFTING' : { DRAFT: 'DRAFTING', IN_REVIEW: 'IN_REVIEW', REVISION: 'REVISION', PUBLISHED: 'FULFILLED', REJECTED: 'SUB_REJECTED', CANCELLED: 'CANCELLED' }[sub.status] || 'DRAFTING';
    // Alasan penolakan Admin Corpu ikut ditampilkan, tidak hanya lewat notifikasi.
    const rejectReason = stage === 'SUB_REJECTED' ? [...sub.history].reverse().find((h) => h.action === 'Ditolak')?.note || '' : '';
    return { kind: 'COURSE', subconClasses: [], ...r, stage, stageInfo: SUBCON_STAGE[stage] || SUBCON_STAGE.CANCELLED, rejectReason };
  }).sort((a, b) => (b.updatedAt || b.createdAt).localeCompare(a.updatedAt || a.createdAt)) : [];
  return clone({
    subcon: { id: s.id, name: s.name, status: s.status, field: s.field, pic: s.pic, vendorId: s.vendorId, vendorName: v?.name || '-', vendorStatus: v?.status || null },
    courses: ownCourses(db, s),
    requests,
  });
}

const cleanClass = (x) => ({ id: x.id || uid('pf'), className: (x.className || '').trim(), description: (x.description || '').trim(), info: (x.info || '').trim(), goal: (x.goal || '').trim(), price: x.price === '' || x.price === null || x.price === undefined ? '' : Number(x.price), image: x.image || null });

// Simpan draft (otomatis) atau ajukan ke Vendor (submit). Tanpa id: draft baru.
export async function saveSubconRequest({ scope, id = null, values, submit = false, by = null }) {
  await wait();
  if (submit) {
    const p = subconRequestProblems(values);
    if (p.count) fail(p.noClass ? 'Tambahkan minimal satu kelas.' : `Masih ada ${p.count} isian yang perlu dilengkapi.`);
  }
  return mutate((db) => {
    const s = ownSubcon(db, scope);
    if (s.status !== 'ACTIVE') fail('Status Subcon Anda sedang Freeze atau Nonaktif, jadi belum bisa mengajukan.');
    const v = vendorOf(db, s.vendorId);
    if (submit && v?.status !== 'ACTIVE') fail('Vendor induk Anda sedang tidak aktif, jadi belum bisa menerima pengajuan.');
    db.courseRequests = db.courseRequests || [];
    let r;
    if (id) {
      r = db.courseRequests.find((x) => x.id === id && x.fromSubcon?.id === s.id);
      if (!r) fail('Pengajuan tidak ditemukan.');
      if (!['DRAFT', 'DECLINED'].includes(r.status)) fail('Pengajuan ini sedang diproses dan tidak bisa diubah.');
    } else {
      r = { id: uid('rq'), kind: values.kind === 'CLASS' ? 'CLASS' : 'COURSE', vendorId: v?.id, vendorName: v?.name || '-', requesterRole: 'subcon', requesterName: by || activeName('subcon'), fromSubcon: { id: s.id, name: s.name }, entityId: v?.entityId, status: 'DRAFT', declineReason: '', submissionId: null, createdAt: now(), history: [{ at: now(), actor: 'Subcon', by: by || activeName('subcon'), action: 'Draft dibuat', note: '' }] };
      db.courseRequests.unshift(r);
    }
    const kind = r.kind;
    let fields;
    if (kind === 'CLASS') {
      const c = values.courseId ? ownCourses(db, s).find((x) => x.id === values.courseId && x.vendorId === s.vendorId) : null;
      if (values.courseId && !c) fail('Kursus ini bukan kursus terbit milik Anda bersama Vendor induk.');
      // Kursus Freeze: Vendor tidak boleh mengajukan kelas baru, jadi usulan Subcon juga ditutup.
      if (c && db.courses.find((x) => x.id === c.id)?.frozen) fail('Kursus ini sedang Freeze. Kelas baru bisa diajukan setelah Admin Corpu mengaktifkannya kembali.');
      fields = { courseId: c?.id || null, title: c?.title || '', category: c?.category || '', description: '', objective: '', entityId: c?.entityId || v?.entityId };
    } else {
      fields = { courseId: null, title: (values.title || '').trim(), category: values.category || '', description: (values.description || '').trim(), objective: (values.objective || '').trim() };
    }
    Object.assign(r, fields, { subconClasses: (values.classes || []).map(cleanClass), updatedAt: now() });
    if (submit) {
      const again = r.status === 'DECLINED';
      r.status = 'SENT';
      r.declineReason = '';
      r.decidedAt = null;
      r.history.push({ at: now(), actor: 'Subcon', by: by || activeName('subcon'), action: again ? 'Diperbaiki dan diajukan lagi ke Vendor' : `Diajukan ke ${r.vendorName}`, note: `${SUBCON_KIND[kind]} · ${r.subconClasses.length} kelas` });
      notify(db, { category: 'PENGAJUAN', to: `vendor:${r.vendorId}`, title: again ? 'Pengajuan Subcon diajukan lagi' : `Pengajuan ${SUBCON_KIND[kind].toLowerCase()} dari Subcon`, subject: r.title, from: s.name, link: `/vendor/tugas?permintaan=${r.id}` });
    }
    return r.id;
  });
}
export async function deleteSubconRequest({ scope, id }) {
  await wait();
  return mutate((db) => {
    const s = ownSubcon(db, scope);
    const r = (db.courseRequests || []).find((x) => x.id === id && x.fromSubcon?.id === s.id);
    if (!r) fail('Pengajuan tidak ditemukan.');
    if (r.status !== 'DRAFT') fail('Hanya draft yang bisa dihapus. Pengajuan yang sudah dikirim bisa dibatalkan.');
    db.courseRequests = db.courseRequests.filter((x) => x.id !== id);
  });
}
export async function cancelProposal({ scope, id, reason = '' }) {
  await wait();
  if (reason.trim().length < MIN_REASON) fail('Tuliskan alasan pembatalan, minimal 10 huruf.');
  return mutate((db) => {
    const s = ownSubcon(db, scope);
    const r = (db.courseRequests || []).find((x) => x.id === id && x.fromSubcon?.id === s.id);
    if (!r) fail('Pengajuan tidak ditemukan.');
    if (!['SENT', 'DECLINED'].includes(r.status)) fail('Pengajuan yang sudah diproses Vendor tidak bisa dibatalkan.');
    r.status = 'CANCELLED';
    r.history.push({ at: now(), actor: 'Subcon', by: scope?.userName || null, action: 'Pengajuan dibatalkan', note: reason.trim() });
    notify(db, { category: 'PENGAJUAN', to: `vendor:${r.vendorId}`, title: 'Pengajuan Subcon dibatalkan', subject: r.title, reason: reason.trim(), from: s.name, link: `/vendor/tugas?permintaan=${r.id}` });
  });
}
export { requestLink };
