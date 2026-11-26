// Portofolio Subcon: usulan kursus ke Vendor induk, kelas portofolio yang diisi
// sendiri (seperti LMS lama), dan kursus terbit yang materinya disusun Subcon.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, notify } from './notify';
import { assertVendorCanStartNew, emptyClass, entityName, inScope } from './rules';
import { USERS } from './seed';
import { REQUEST_STAGE, canSeeRequest, createSubmission, requestLink } from './api';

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
  if (len(v.description) < PORTFOLIO_LIMIT.description[0]) p.description = 'Deskripsi minimal 20 karakter.';
  if (len(v.description) > PORTFOLIO_LIMIT.description[1]) p.description = 'Deskripsi maksimal 2.000 karakter.';
  if (len(v.info) > PORTFOLIO_LIMIT.text) p.info = 'Maksimal 1.000 karakter.';
  if (len(v.goal) > PORTFOLIO_LIMIT.text) p.goal = 'Maksimal 1.000 karakter.';
  const price = Number(v.price);
  if (v.price === '' || v.price === null || !Number.isInteger(price) || price < 0 || price > PORTFOLIO_LIMIT.price) p.price = 'Isi Harga Subcon dalam rupiah, 0 atau lebih.';
  return p;
}
export function proposalProblems(v) {
  const p = {};
  if ((v.title || '').trim().length < 5) p.title = 'Judul kursus minimal 5 huruf.';
  if (!v.category) p.category = 'Pilih rumpun jabatan.';
  if ((v.need || '').trim().length < 10) p.need = 'Tuliskan kebutuhan dan alasan, minimal 10 huruf.';
  if ((v.objective || '').trim().length < 10) p.objective = 'Tuliskan tujuan kursus, minimal 10 huruf.';
  if (v.expectedDate && v.expectedDate < dayjs().format('YYYY-MM-DD')) p.expectedDate = 'Perkiraan jadwal tidak boleh sebelum hari ini.';
  return p;
}

export async function getSubconPortfolio({ scope, subconId }) {
  await wait();
  const db = loadDb();
  const s = subconOf(db, subconId || scope?.subconId);
  if (!canView(db, scope, s)) fail('Portofolio Subcon tidak ditemukan atau di luar cakupan Anda.');
  const v = vendorOf(db, s.vendorId);
  // Kursus terbit dengan kelas yang materinya disusun Subcon ini.
  const byCourse = new Map();
  db.classes.filter((k) => k.subconId === s.id && !k.archived).forEach((k) => {
    const c = db.courses.find((x) => x.id === k.courseId);
    if (!c || c.status !== 'PUBLISHED' || c.archived) return;
    const ratings = db.enrollments.filter((e) => e.classId === k.id && e.progress?.evaluation?.rating).map((e) => e.progress.evaluation.rating);
    const row = byCourse.get(c.id) || { id: c.id, title: c.title, category: c.category, cover: c.cover, organizer: c.vendorName, entityName: entityName(c.entityId), fromProposal: (db.courseRequests || []).some((r) => r.fromSubcon?.id === s.id && db.submissions.find((x) => x.id === r.submissionId)?.courseId === c.id), classes: [] };
    row.classes.push({ id: k.id, name: k.name, batch: k.batch, method: k.method, startDate: k.startDate, endDate: k.endDate, noEndDate: !!k.noEndDate, participants: Number(k.seatsTaken) || 0, contentStatus: k.contentStatus, rating: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null, ratingCount: ratings.length });
    byCourse.set(c.id, row);
  });
  const requests = scope?.kind === 'subcon' ? (db.courseRequests || []).filter((r) => canSeeRequest(scope, r)).map((r) => {
    const sub = r.submissionId ? db.submissions.find((x) => x.id === r.submissionId) : null;
    const stage = r.status !== 'ACCEPTED' ? r.status : !sub ? 'DRAFTING' : { DRAFT: 'DRAFTING', IN_REVIEW: 'IN_REVIEW', REVISION: 'REVISION', PUBLISHED: 'FULFILLED', REJECTED: 'SUB_REJECTED', CANCELLED: 'CANCELLED' }[sub.status] || 'DRAFTING';
    return { ...r, stage, stageInfo: REQUEST_STAGE[stage] || REQUEST_STAGE.CANCELLED };
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [];
  return clone({
    subcon: { id: s.id, name: s.name, status: s.status, field: s.field, pic: s.pic, vendorId: s.vendorId, vendorName: v?.name || '-', vendorStatus: v?.status || null },
    courses: [...byCourse.values()].sort((a, b) => a.title.localeCompare(b.title, 'id')),
    items: (db.subconPortfolios || []).filter((x) => x.subconId === s.id).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    requests,
  });
}

// ---- Kelas portofolio (diisi Subcon) ----
export async function savePortfolioItem({ scope, id = null, values }) {
  await wait();
  const p = portfolioProblems(values);
  if (Object.keys(p).length) fail(Object.values(p)[0]);
  return mutate((db) => {
    const s = ownSubcon(db, scope);
    if (s.status !== 'ACTIVE') fail('Subcon tidak aktif dan belum bisa mengubah portofolio.');
    const clean = { className: values.className.trim(), description: values.description.trim(), info: (values.info || '').trim(), goal: (values.goal || '').trim(), price: Number(values.price), image: values.image || null };
    db.subconPortfolios = db.subconPortfolios || [];
    if (id) {
      const x = db.subconPortfolios.find((y) => y.id === id && y.subconId === s.id);
      if (!x) fail('Kelas portofolio tidak ditemukan.');
      Object.assign(x, clean, { updatedAt: now() });
      return x.id;
    }
    const x = { id: uid('pf'), subconId: s.id, ...clean, createdAt: now(), updatedAt: now() };
    db.subconPortfolios.unshift(x);
    return x.id;
  });
}
export async function deletePortfolioItem({ scope, id }) {
  await wait();
  return mutate((db) => {
    const s = ownSubcon(db, scope);
    const before = (db.subconPortfolios || []).length;
    db.subconPortfolios = (db.subconPortfolios || []).filter((y) => !(y.id === id && y.subconId === s.id));
    if (db.subconPortfolios.length === before) fail('Kelas portofolio tidak ditemukan.');
  });
}

// Isian batch dari satu kelas portofolio; Subcon pemiliknya menjadi penyusun materi.
export const portfolioClass = (x, batch) => ({ ...emptyClass(batch), name: x.className, description: x.description, specificInfo: x.info, specificGoal: x.goal, priceSubcon: String(x.price), materialMode: 'subcon', subconId: x.subconId, fromPortfolio: x.id });

// Kelas portofolio semua Subcon aktif milik satu Vendor (dipilih di langkah Kelas dan jadwal).
export async function getVendorPortfolioItems({ scope, vendorId }) {
  await wait();
  const db = loadDb();
  const v = vendorOf(db, vendorId);
  const ok = scope?.kind === 'vendor' ? vendorId === scope.vendorId : scope?.kind === 'admin' && v && inScope(scope, v.entityId);
  if (!ok) fail('Vendor di luar cakupan Anda.');
  const subs = (db.subcons || []).filter((s) => s.vendorId === vendorId && s.status === 'ACTIVE');
  return clone((db.subconPortfolios || []).filter((x) => subs.some((s) => s.id === x.subconId)).map((x) => ({ ...x, subconName: subs.find((s) => s.id === x.subconId).name })).sort((a, b) => a.subconName.localeCompare(b.subconName, 'id') || b.updatedAt.localeCompare(a.updatedAt)));
}

// Vendor: kelas portofolio terpilih menjadi draft pengajuan, satu kelas = satu batch.
export async function createSubmissionFromPortfolio({ scope, subconId, ids, by = null }) {
  await wait();
  const db = loadDb();
  const s = subconOf(db, subconId);
  if (scope?.kind !== 'vendor' || !s || s.vendorId !== scope.vendorId) fail('Subcon ini bukan milik Vendor Anda.');
  if (s.status !== 'ACTIVE') fail('Subcon tidak aktif. Aktifkan kembali sebelum memakai portofolionya.');
  const picked = (ids || []).map((id) => (db.subconPortfolios || []).find((x) => x.id === id && x.subconId === s.id));
  if (!picked.length) fail('Pilih minimal satu kelas portofolio.');
  if (picked.some((x) => !x)) fail('Ada kelas portofolio yang sudah dihapus. Muat ulang halaman.');
  assertVendorCanStartNew(vendorOf(db, scope.vendorId), 'mengajukan kursus baru');
  const classes = picked.map((x, i) => portfolioClass(x, i + 1));
  const id = await createSubmission({ type: 'COURSE', actor: 'vendor', vendorId: scope.vendorId, prefill: { description: picked[0].description }, prefillClasses: classes, by });
  mutate((d) => {
    const sub = d.submissions.find((x) => x.id === id);
    sub.history.push({ at: now(), actor: 'Vendor', by, action: `Dibuat dari portofolio ${s.name}`, note: picked.map((x) => x.className).join(', ') });
    notify(d, { category: 'PENGAJUAN', to: `subcon:${s.id}`, title: 'Kelas portofolio Anda dipakai untuk pengajuan kursus', subject: picked.map((x) => x.className).join(', '), from: vendorOf(d, scope.vendorId)?.name, link: '/subcon/portofolio?tab=kelas' });
  });
  return id;
}

// ---- Usulan kursus Subcon ke Vendor induk ----
export async function saveProposal({ scope, id = null, values, by = null }) {
  await wait();
  const p = proposalProblems(values);
  if (Object.keys(p).length) fail(Object.values(p)[0]);
  return mutate((db) => {
    const s = ownSubcon(db, scope);
    if (s.status !== 'ACTIVE') fail('Subcon tidak aktif dan belum bisa mengusulkan kursus.');
    const v = vendorOf(db, s.vendorId);
    if (v?.status !== 'ACTIVE') fail('Vendor induk Anda sedang tidak aktif, jadi belum bisa menerima usulan.');
    const clean = { title: values.title.trim(), category: values.category, need: values.need.trim(), objective: values.objective.trim(), targetNote: (values.targetNote || '').trim(), expectedDate: values.expectedDate || null };
    db.courseRequests = db.courseRequests || [];
    let r;
    if (id) {
      r = db.courseRequests.find((x) => x.id === id && x.fromSubcon?.id === s.id);
      if (!r) fail('Usulan tidak ditemukan.');
      if (r.status !== 'DECLINED') fail('Hanya usulan yang ditolak yang bisa diubah dan dikirim lagi.');
      Object.assign(r, clean, { status: 'SENT', declineReason: '', decidedAt: null });
      r.history.push({ at: now(), actor: 'Subcon', action: 'Usulan diperbaiki dan dikirim lagi', note: '' });
    } else {
      r = { id: uid('rq'), ...clean, vendorId: v.id, vendorName: v.name, requesterRole: 'subcon', requesterName: by || USERS.subcon.name, fromSubcon: { id: s.id, name: s.name }, entityId: v.entityId, status: 'SENT', declineReason: '', submissionId: null, createdAt: now(), history: [{ at: now(), actor: 'Subcon', action: `Usulan dikirim ke ${v.name}`, note: '' }] };
      db.courseRequests.unshift(r);
    }
    notify(db, { category: 'PENGAJUAN', to: `vendor:${v.id}`, title: id ? 'Usulan kursus Subcon dikirim lagi' : 'Usulan kursus baru dari Subcon', subject: r.title, from: s.name, link: `/vendor/tugas?permintaan=${r.id}` });
    return r.id;
  });
}
export async function cancelProposal({ scope, id, reason = '' }) {
  await wait();
  if (reason.trim().length < MIN_REASON) fail('Tuliskan alasan pembatalan, minimal 10 huruf.');
  return mutate((db) => {
    const s = ownSubcon(db, scope);
    const r = (db.courseRequests || []).find((x) => x.id === id && x.fromSubcon?.id === s.id);
    if (!r) fail('Usulan tidak ditemukan.');
    if (!['SENT', 'DECLINED'].includes(r.status)) fail('Usulan yang sudah diterima Vendor tidak bisa dibatalkan.');
    r.status = 'CANCELLED';
    r.history.push({ at: now(), actor: 'Subcon', action: 'Usulan dibatalkan', note: reason.trim() });
    notify(db, { category: 'PENGAJUAN', to: `vendor:${r.vendorId}`, title: 'Usulan kursus dibatalkan Subcon', subject: r.title, reason: reason.trim(), from: s.name, link: `/vendor/tugas?permintaan=${r.id}` });
  });
}
export { requestLink };
