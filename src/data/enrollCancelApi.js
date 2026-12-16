// Pembatalan dan penolakan kursus oleh peserta (keputusan user 2026-12-16),
// hanya untuk kelas Individual Wallet (IW). Kelas CW/GW/EW tetap memakai alur
// yang ada: hanya Admin Corpu atau Vendor yang mengeluarkan peserta, tanpa
// pengembalian saldo.
// - Peserta yang mendaftar sendiri: batalkan langsung sebelum kelas mulai,
//   saldo IW dikembalikan penuh.
// - Kelas wajib (Target Wajib Kelas): ajukan penolakan beralasan sebelum kelas
//   mulai, Admin Corpu memutuskan; bila disetujui saldo dikembalikan penuh.
// - Setelah kelas mulai: hanya Admin Corpu atau Vendor (Kelola peserta).
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, notify } from './notify';
import { ENDED_ENROLLMENT, entityName, inScope, todayIso } from './rules';
import { budgetYear } from './walletBudget';
import { qubisaOnCancel } from './qubisaApi';
import { formatDate, rupiah } from './format';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { PEOPLE, USERS } from './seed';
import { learner } from './learner';

const wait = (ms = 150) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};
const personOf = (id) =>
  [USERS.peserta, USERS.atasan].find((u) => u?.id === id) || RESPONDENT_DIRECTORY.find((p) => p.id === id) || PEOPLE.find((p) => p.id === id) || { id, name: 'Peserta', nipp: '-', org: '-' };

export const isIwClass = (cls) => (cls?.paymentMethod || 'IW') === 'IW';
export const classStarted = (cls, today = todayIso()) => !!cls?.startDate && cls.startDate <= today;
// Saldo yang dikembalikan: harga yang dibayar dari Individual Wallet, penuh.
export const iwRefund = (enr) => (enr?.paidWith === 'personal' ? Number(enr.pricePaid) || 0 : 0);

// Pilihan untuk peserta atas pendaftarannya:
// { kind: 'CANCEL' | 'DECLINE' | 'PENDING' | 'LOCKED' | null, refund, note }
export function cancelOption(enr, cls, today = todayIso()) {
  if (!enr || !cls || !isIwClass(cls) || cls.qubisa) return { kind: null };
  if (ENDED_ENROLLMENT.includes(enr.status) || enr.status === 'COMPLETED') return { kind: null };
  if (enr.decline?.status === 'PENDING') return { kind: 'PENDING', refund: iwRefund(enr) };
  if (classStarted(cls, today)) return { kind: 'LOCKED', note: 'Kelas sudah dimulai. Hubungi Admin Corpu atau Vendor penyelenggara bila perlu membatalkan.' };
  return { kind: enr.assigned ? 'DECLINE' : 'CANCEL', refund: iwRefund(enr) };
}

function refund(db, enr, cls, course, note, at) {
  const amount = iwRefund(enr);
  const wallet = db.wallets?.[enr.userId]?.personal;
  if (!amount || !wallet) return 0;
  wallet.balance += amount;
  db.walletTx = [...(db.walletTx || []), { id: uid('wt'), userId: enr.userId, wallet: 'personal', action: 'addition', amount, at, year: budgetYear(db), note, courseId: cls.courseId, courseTitle: course?.title || '', classId: cls.id, className: cls.name }];
  return amount;
}

// Pendaftaran berakhir: kursi dilepas, Qubisa diberi tahu, riwayat kursus dicatat.
function closeEnrollment(db, enr, cls, course, removal, cancelReason, at) {
  Object.assign(enr, { status: 'CANCELLED', cancelledAt: at, cancelReason, removal });
  cls.seatsTaken = Math.max(0, (Number(cls.seatsTaken) || 0) - 1);
  qubisaOnCancel(db, enr, cancelReason);
}

function tellOrganizers(db, course, cls, title, subject, from) {
  notify(db, { category: 'KURSUS', to: `admin:${course.entityId}`, title, subject, from, link: `/crpu/kursus/${course.id}?tab=peserta&kelas=${cls.id}` });
  if (course.organizerType !== 'corpu' && course.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${course.vendorId}`, title, subject, from, link: '/vendor/kursus' });
}

function own(db, enrollmentId, userId) {
  const enr = (db.enrollments || []).find((e) => e.id === enrollmentId && e.userId === userId) || fail('Pendaftaran tidak ditemukan.');
  const cls = (db.classes || []).find((k) => k.id === enr.classId) || fail('Kelas tidak ditemukan.');
  const course = (db.courses || []).find((c) => c.id === enr.courseId) || fail('Kursus tidak ditemukan.');
  return { enr, cls, course };
}

// Peserta membatalkan kelas IW yang didaftarinya sendiri, sebelum kelas mulai. Tanpa persetujuan.
export async function cancelMyEnrollment({ enrollmentId, reason = '', userId = learner().id }) {
  await wait();
  return mutate((db) => {
    const { enr, cls, course } = own(db, enrollmentId, userId);
    const opt = cancelOption(enr, cls);
    if (opt.kind === 'LOCKED') fail(opt.note);
    if (opt.kind === 'DECLINE' || opt.kind === 'PENDING') fail('Kelas ini wajib untuk Anda. Ajukan penolakan ke Admin Corpu.');
    if (opt.kind !== 'CANCEL') fail('Pendaftaran ini tidak bisa dibatalkan.');
    const at = now();
    const text = reason.trim();
    const amount = refund(db, enr, cls, course, 'Pengembalian, pendaftaran dibatalkan peserta', at);
    closeEnrollment(db, enr, cls, course, { kind: 'SELF_CANCEL', reason: text, by: personOf(userId).name, actor: 'Peserta', at, refund: amount }, `Dibatalkan peserta${text ? `: ${text}` : ''}`, at);
    const p = personOf(userId);
    course.changeLog = [...(course.changeLog || []), { at, actor: 'Peserta', by: p.name, action: 'Pendaftaran dibatalkan peserta', note: `${cls.name}: ${p.name}${text ? `. Alasan: ${text}` : ''}`, classId: cls.id }];
    tellOrganizers(db, course, cls, 'Peserta membatalkan pendaftaran', `${course.title} · ${cls.name} · ${p.name}`, p.name);
    return { refund: amount };
  });
}

// Kelas IW yang wajib untuk peserta: penolakan diajukan ke Admin Corpu, sebelum kelas mulai.
export async function requestDecline({ enrollmentId, reason = '', userId = learner().id }) {
  await wait();
  return mutate((db) => {
    const { enr, cls, course } = own(db, enrollmentId, userId);
    const opt = cancelOption(enr, cls);
    if (opt.kind === 'PENDING') fail('Pengajuan penolakan Anda masih menunggu keputusan Admin Corpu.');
    if (opt.kind === 'LOCKED') fail(opt.note);
    if (opt.kind !== 'DECLINE') fail('Kelas ini bukan kelas wajib. Batalkan pendaftaran langsung.');
    const text = reason.trim();
    if (text.length < MIN_REASON) fail(`Tuliskan alasan penolakan, minimal ${MIN_REASON} huruf.`);
    const p = personOf(userId);
    enr.decline = { status: 'PENDING', reason: text, at: now() };
    notify(db, { category: 'KURSUS', to: `admin:${course.entityId}`, title: 'Peserta menolak kursus wajib', subject: `${course.title} · ${cls.name} · ${p.name}`, reason: text, from: p.name, link: '/crpu/persetujuan#penolakan' });
    return enr.decline;
  });
}

export async function getDeclineRequests({ scope } = {}) {
  await wait(60);
  const db = loadDb();
  return clone(
    (db.enrollments || [])
      .filter((e) => e.decline?.status === 'PENDING')
      .map((e) => {
        const cls = (db.classes || []).find((k) => k.id === e.classId) || {};
        const course = (db.courses || []).find((c) => c.id === e.courseId) || {};
        return { id: e.id, user: personOf(e.userId), course: { id: course.id, title: course.title, entityId: course.entityId }, cls: { id: cls.id, name: cls.name, startDate: cls.startDate, endDate: cls.endDate, noEndDate: cls.noEndDate }, reason: e.decline.reason, at: e.decline.at, refund: iwRefund(e), entityName: entityName(course.entityId) };
      })
      .filter((r) => scope?.kind !== 'admin' || inScope(scope, r.course.entityId))
      .sort((a, b) => a.at.localeCompare(b.at)),
  );
}

// Admin Corpu memutuskan penolakan kursus wajib. Disetujui = pendaftaran batal, saldo IW dikembalikan penuh.
export async function decideDecline({ id, approve, reason = '', by = null, scope = null }) {
  await wait();
  return mutate((db) => {
    const enr = (db.enrollments || []).find((e) => e.id === id);
    if (!enr || enr.decline?.status !== 'PENDING') fail('Pengajuan penolakan ini sudah diputuskan.');
    const cls = (db.classes || []).find((k) => k.id === enr.classId) || fail('Kelas tidak ditemukan.');
    const course = (db.courses || []).find((c) => c.id === enr.courseId) || fail('Kursus tidak ditemukan.');
    if (scope?.kind !== 'admin' || !inScope(scope, course.entityId)) fail('Kursus ini di luar cakupan Anda.');
    const at = now();
    const who = by || 'Admin Corpu';
    const p = personOf(enr.userId);
    const subject = `${course.title} · ${cls.name}`;
    if (approve) {
      const amount = refund(db, enr, cls, course, 'Pengembalian, penolakan kursus wajib disetujui', at);
      enr.decline = { ...enr.decline, status: 'APPROVED', decidedBy: who, decidedAt: at };
      closeEnrollment(db, enr, cls, course, { kind: 'DECLINED', reason: enr.decline.reason, by: who, actor: 'Admin Corpu', at, refund: amount }, `Penolakan kursus wajib disetujui: ${enr.decline.reason}`, at);
      course.changeLog = [...(course.changeLog || []), { at, actor: 'Admin Corpu', by: who, action: 'Penolakan kursus wajib disetujui', note: `${cls.name}: ${p.name}. Alasan peserta: ${enr.decline.reason}`, classId: cls.id }];
      notify(db, { category: 'KURSUS', to: enr.userId, title: amount > 0 ? `Penolakan disetujui, saldo ${rupiah(amount)} dikembalikan` : 'Penolakan kursus wajib disetujui', subject, from: who, link: `/belajar/kursus/${course.id}` });
      if (course.organizerType !== 'corpu' && course.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${course.vendorId}`, title: 'Peserta keluar dari kelas wajib', subject: `${subject} · ${p.name}`, from: who, link: '/vendor/kursus' });
      return { approved: true, refund: amount };
    }
    const text = reason.trim();
    if (text.length < MIN_REASON) fail(`Tuliskan alasan, minimal ${MIN_REASON} huruf.`);
    enr.decline = { ...enr.decline, status: 'REJECTED', decidedBy: who, decidedAt: at, rejectReason: text };
    notify(db, { category: 'KURSUS', to: enr.userId, title: 'Penolakan kursus wajib tidak disetujui', subject, reason: text, from: who, link: `/belajar/kursus/${course.id}` });
    return { approved: false };
  });
}

// Teks ringkas untuk peserta tentang pendaftaran yang sudah dibatalkan atau penolakan yang diputuskan.
export function cancelNote(enr) {
  const r = enr?.removal;
  if (enr?.status === 'CANCELLED' && r?.kind === 'SELF_CANCEL') return `Anda membatalkan pendaftaran pada ${formatDate(r.at)}.${r.refund ? ` Saldo ${rupiah(r.refund)} sudah dikembalikan ke Individual Wallet.` : ''}`;
  if (enr?.status === 'CANCELLED' && r?.kind === 'DECLINED') return `Penolakan Anda disetujui ${r.by} pada ${formatDate(r.at)}.${r.refund ? ` Saldo ${rupiah(r.refund)} sudah dikembalikan ke Individual Wallet.` : ''}`;
  if (enr?.status === 'CANCELLED' && r?.kind === 'REMOVED') return `Anda dikeluarkan dari kelas oleh ${r.actor}: ${r.reason}.${r.refund ? ` Saldo ${rupiah(r.refund)} sudah dikembalikan ke Individual Wallet.` : ''}`;
  return null;
}
