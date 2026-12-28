// Operasional kelas (catatan user 2026-12-09): absensi per chapter dan kelola
// peserta (Tambah, Keluarkan, Pindahkan).
// - Yang mengubah: Admin Corpu dalam cakupan entitas kursus dan Vendor
//   penyelenggara kursus. Subcon penyusun materi hanya melihat.
// - Wallet: tidak ada aturan baru (BPO belum mengonfirmasi). Semua potongan,
//   tahanan, dan pengembalian saldo memakai pola yang sudah ada di api.js
//   (`enroll`, `decideEnrollment`) dan salesClose.js; bagian yang aturannya
//   belum ada diberi tanda TAFSIRAN di bawah. Keluarkan peserta: Individual
//   Wallet dikembalikan penuh (keputusan user 2026-12-16).
// Berkas ini sengaja tidak mengimpor api.js supaya tidak ada impor melingkar.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, notify } from './notify';
import { ENDED_ENROLLMENT, METHODS, approvalEditable, classFull, classTrainerIds, entityName, inScope, salesState, todayIso } from './rules';
import { classParticipants, rnd } from './opsApi';
import { enrollApproval, enrollApprovalText, entityWalletBlock, withoutTo } from './enrollRoute';
import { requestTravel } from './travelApi';
import { budgetYear } from './walletBudget';
import { closingBlock } from './bookClosing';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { PEOPLE, USERS } from './seed';
import { PAYMENT_METHODS, needsEnrollApproval } from './classOptions';
import { qubisaOnCancel } from './qubisaApi';
import { formatDateRange, rupiah } from './format';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};

// Hanya dua status (catatan user 2026-12-21); alasan tidak hadir ditulis di keterangan.
export const ATTENDANCE = {
  HADIR: { label: 'Hadir', color: 'teal' },
  ABSEN: { label: 'Tidak hadir', color: 'red' },
};
export const ATTENDANCE_NOTE_MAX = 200;
const COMPANY_PAID = ['CW', 'GW', 'EW'];

// ---------- Bantuan ----------
const personOf = (id) =>
  RESPONDENT_DIRECTORY.find((p) => p.id === id) || Object.values(USERS).find((u) => u.id === id) || PEOPLE.find((p) => p.id === id) || { id, name: 'Peserta', nipp: '-', org: '-', entityId: null };
const classOf = (db, id) => (db.classes || []).find((k) => k.id === id) || fail('Kelas tidak ditemukan.');
// Kelas berlaku selamanya tidak pernah dianggap selesai ([[2026-11-25-kelas-berlaku-selamanya]]).
const ended = (k, today = todayIso()) => !k.noEndDate && !!k.endDate && k.endDate < today;
const activeEnrollments = (db, classId) => (db.enrollments || []).filter((e) => e.classId === classId && !ENDED_ENROLLMENT.includes(e.status));
const methodName = (k) => PAYMENT_METHODS[k.paymentMethod || 'IW']?.label || 'Individual Wallet';
const walletOf = (db, k) => (db.lmsWallets || []).find((w) => w.id === k.walletId) || null;
const freeSeats = (k) => (k.unlimitedQuota ? null : Math.max(0, (Number(k.quota) || 0) - (Number(k.seatsTaken) || 0)));
const actorTitle = (scope) => (scope?.kind === 'vendor' ? 'Vendor' : 'Admin Corpu');

// Hak atas sebuah kelas: 'manage' (Admin dalam cakupan, Vendor penyelenggara) atau 'view' (Subcon penyusun materi).
function access(db, cls, scope) {
  const course = (db.courses || []).find((c) => c.id === cls.courseId) || fail('Kursus tidak ditemukan.');
  let mode = null;
  if (scope?.kind === 'admin' && inScope(scope, course.entityId)) mode = 'manage';
  else if (scope?.kind === 'vendor' && course.vendorId === scope.vendorId) mode = 'manage';
  else if (scope?.kind === 'subcon' && cls.subconId === scope.subconId) mode = 'view';
  if (!mode) fail('Kelas ini di luar cakupan Anda.');
  return { course, mode };
}

// Dipakai billingAttachment.js supaya lampiran penagihan memakai hak akses dan wallet yang sama.
export { access as classAccess, walletOf as classWallet };

// Arsip: data kelas tidak bisa diubah ([[2026-12-09-freeze-dan-dashboard-semua-kursus]]).
const archivedBlock = (cls, course) => (cls.archived || course.archived ? 'Kelas atau kursusnya sudah diarsipkan, jadi daftar pesertanya tidak bisa diubah. Pulihkan dulu bila perlu.' : null);

// Alasan peserta belum bisa ditambah; null bila bisa.
function addBlock(cls, course) {
  const archived = archivedBlock(cls, course);
  if (archived) return archived;
  // Freeze menutup pendaftaran baru; peserta target baru pun baru didaftarkan saat diaktifkan kembali.
  if (cls.frozen || course.frozen) return 'Kelas atau kursusnya sedang Freeze, jadi pendaftaran baru ditutup sementara. Tambah peserta setelah diaktifkan kembali.';
  if (!COMPANY_PAID.includes(cls.paymentMethod)) return 'Kelas ini dibayar dari Individual Wallet, jadi peserta mendaftar dan membayar sendiri dari katalog. Tambah peserta hanya untuk kelas Corporate, Group, atau Entitas Wallet.';
  if (ended(cls)) return 'Kelas sudah selesai, jadi peserta tidak bisa ditambah lagi.';
  if (salesState(cls) === 'CANCELLED') return 'Kelas ini dibatalkan, jadi peserta tidak bisa ditambah.';
  if (classFull(cls)) return `Kuota kelas sudah penuh (${cls.seatsTaken}/${cls.quota}).`;
  return null;
}

// Alasan sebuah kelas tidak bisa menjadi tujuan pindah; null bila bisa.
function targetBlock(src, target, course) {
  if (target.id === src.id) return 'Kelas asal';
  if (target.courseId !== src.courseId) return 'Bukan kelas dari kursus yang sama';
  if (target.archived) return 'Diarsipkan';
  if (target.frozen || course.frozen) return 'Sedang Freeze, pendaftaran ditutup sementara';
  if (ended(target)) return 'Sudah selesai';
  if (salesState(target) === 'CANCELLED') return 'Dibatalkan';
  // Satu kelas tidak boleh berisi peserta dari dua metode pembayaran (keputusan 2026-12-09).
  if ((target.paymentMethod || 'IW') !== (src.paymentMethod || 'IW')) return `Metode pembayaran berbeda (${methodName(target)})`;
  if (classFull(target)) return 'Kuota penuh';
  return null;
}

// Rute persetujuan pendaftaran (Group dan Entitas Wallet) ada di enrollRoute.js.

// Pembayaran pribadi (Individual Wallet) sebuah pendaftaran, memakai catatan yang sama dengan `decideEnrollment`.
const personalPaid = (db, enr) => (enr.paidWith && !COMPANY_PAID.includes(enr.paidWith) && db.wallets?.[enr.userId]?.[enr.paidWith] ? Number(enr.pricePaid) || 0 : 0);

function refundPersonal(db, enr, cls, courseTitle, amount, note, at) {
  const wallet = db.wallets[enr.userId][enr.paidWith];
  wallet.balance += amount;
  // Bentuk transaksi mengikuti pengembalian di salesClose.js.
  db.walletTx = [...(db.walletTx || []), { id: uid('wt'), userId: enr.userId, wallet: enr.paidWith, action: 'addition', amount, at, year: budgetYear(db), note, courseId: cls.courseId, courseTitle, classId: cls.id, className: cls.name }];
}

function logCourse(course, scope, by, action, note, classId) {
  course.changeLog = [...(course.changeLog || []), { at: now(), actor: actorTitle(scope), by, action, note, classId }];
}
// Kabar ke pihak penyelenggara lain: Vendor mengubah → Admin Corpu; Admin mengubah → Vendor.
function tellCounterpart(db, scope, course, cls, title, subject, by) {
  if (scope?.kind === 'vendor') notify(db, { category: 'KURSUS', to: `admin:${course.entityId}`, title, subject, from: by || 'Vendor', link: `/crpu/kursus/${course.id}?tab=peserta&kelas=${cls.id}` });
  else if (course.organizerType !== 'corpu' && course.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${course.vendorId}`, title, subject, from: by || 'Admin Corpu', link: '/vendor/kursus' });
}

function newEnrollment(cls, userId, extra) {
  return {
    id: uid('e'),
    userId,
    courseId: cls.courseId,
    classId: cls.id,
    status: 'ONGOING',
    paidWith: null,
    pricePaid: 0,
    assigned: false,
    enrolledAt: now(),
    completedAt: null,
    learningSeconds: 0,
    progress: { preTest: null, chapters: {}, postTest: null, evaluation: null },
    certificates: [],
    ...extra,
  };
}

// ---------- Kelola peserta ----------
// Cara peserta terdaftar, untuk daftar peserta dan lampiran penagihan.
// p: { movedFrom, addedBy: { actor, name }, autoEnrolled }
export const enrolledHow = (p) =>
  p.movedFrom ? `Pindahan dari ${p.movedFrom}` : p.addedBy ? `Ditambahkan ${p.addedBy.actor}${p.addedBy.name ? ` (${p.addedBy.name})` : ''}` : p.autoEnrolled ? 'Peserta wajib, terdaftar otomatis' : 'Mendaftar sendiri';

function refundPreview(db, enr, cls) {
  const paid = personalPaid(db, enr);
  if (COMPANY_PAID.includes(cls.paymentMethod)) return { amount: 0, text: `Peserta tidak membayar. Biaya kelas dari ${methodName(cls)} tidak berubah.` };
  if (!paid) return { amount: 0, text: 'Peserta tidak membayar untuk kelas ini, jadi tidak ada saldo yang dikembalikan.' };
  // Keputusan user 2026-12-16: pembayaran Individual Wallet dikembalikan penuh, juga setelah kelas mulai atau lewat tanggalnya.
  return { amount: paid, text: `Saldo ${rupiah(paid)} dikembalikan penuh ke Individual Wallet peserta.` };
}

export async function getClassRoster({ scope, classId }) {
  await wait();
  const db = loadDb();
  const cls = classOf(db, classId);
  const { course, mode } = access(db, cls, scope);
  const chapterTotal = (cls.chapters || []).length;
  const real = activeEnrollments(db, cls.id);
  const siblings = (db.classes || []).filter((k) => k.courseId === cls.courseId);
  const nameOf = (id) => siblings.find((k) => k.id === id)?.name || 'kelas lain';
  const participants = real
    .map((e) => {
      const p = personOf(e.userId);
      return {
        id: e.id,
        userId: e.userId,
        name: p.name,
        nipp: p.nipp || '-',
        org: p.org || '-',
        entityName: p.entityId ? entityName(p.entityId) : '-',
        status: e.status,
        approvalLabel: e.status === 'PENDING_APPROVAL' ? e.approval?.label || '' : '',
        chaptersDone: Object.keys(e.progress?.chapters || {}).length,
        learningSeconds: e.learningSeconds || 0,
        certCount: (e.certificates || []).length,
        assigned: !!e.assigned,
        autoEnrolled: !!e.autoEnrolled,
        addedBy: e.addedBy || null,
        movedFrom: e.transferredFrom?.className || '',
        enrolledAt: e.enrolledAt,
        paid: personalPaid(db, e),
        refund: refundPreview(db, e, cls),
        // Peserta yang sudah selesai tidak dikeluarkan atau dipindahkan: sertifikat dan Learning Hour-nya sudah tercatat.
        locked: e.status === 'COMPLETED' ? 'Sudah menyelesaikan kelas' : null,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const enrolled = new Set(real.map((e) => e.userId));
  const srcWallet = walletOf(db, cls);
  // Entitas Wallet hanya untuk pegawai entitas pemilik wallet.
  const ownerEntityId = cls.paymentMethod === 'EW' ? srcWallet?.entityId || null : null;
  return clone({
    mode,
    cls: {
      id: cls.id,
      name: cls.name,
      batch: cls.batch,
      period: formatDateRange(cls.startDate, cls.endDate, !!cls.noEndDate),
      method: METHODS[cls.method]?.label || '-',
      paymentMethod: cls.paymentMethod || 'IW',
      paymentLabel: methodName(cls),
      walletName: srcWallet?.name || '',
      price: Number(cls.price) || 0,
      quota: Number(cls.quota) || 0,
      unlimitedQuota: !!cls.unlimitedQuota,
      minParticipants: Number(cls.minParticipants) || 0,
      seatsTaken: Number(cls.seatsTaken) || 0,
      free: freeSeats(cls),
      chapterTotal,
      ended: ended(cls),
      archived: !!(cls.archived || course.archived),
      frozen: !!(cls.frozen || course.frozen),
    },
    course: { id: course.id, title: course.title },
    participants,
    // `seatsTaken` data contoh memuat peserta tanpa data pendaftaran; mereka tidak bisa dikelola.
    sampleCount: Math.max(0, (Number(cls.seatsTaken) || 0) - real.length),
    manageBlock: mode === 'manage' ? archivedBlock(cls, course) : null,
    addBlock: mode === 'manage' ? addBlock(cls, course) || closingBlock(db, ['PURCHASE'], 'penambahan peserta') : null,
    // Kelas Group dan Entitas Wallet: peserta yang ditambahkan tetap melewati persetujuan pendaftaran.
    addApproval: cls.paymentMethod === 'EW' ? `atasan peserta, lalu Admin Corpu ${entityName(ownerEntityId || course.entityId)}` : enrollApprovalText(db, cls),
    entityOnly: ownerEntityId ? entityName(ownerEntityId) : '',
    directory: RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta' && (!ownerEntityId || p.entityId === ownerEntityId)).map((p) => ({ id: p.id, name: p.name, nipp: p.nipp, org: p.org, entityName: entityName(p.entityId), enrolled: enrolled.has(p.id) })),
    targets: siblings
      .filter((k) => k.id !== cls.id && !k.archived)
      .map((k) => {
        const w = walletOf(db, k);
        return {
          id: k.id,
          name: k.name,
          batch: k.batch,
          period: formatDateRange(k.startDate, k.endDate, !!k.noEndDate),
          free: freeSeats(k),
          price: Number(k.price) || 0,
          paymentLabel: methodName(k),
          walletName: w?.name || '',
          // Wallet pembayar berbeda: persetujuan pendaftaran Group Wallet diulang di kelas tujuan.
          reapprove: needsEnrollApproval(k.paymentMethod) && k.walletId !== cls.walletId ? (k.paymentMethod === 'EW' ? 'atasan peserta' : enrollApproval(db, k)?.label || '') : '',
          block: targetBlock(cls, k, course),
        };
      }),
    history: (db.enrollments || [])
      .filter((e) => e.classId === cls.id && e.removal)
      .map((e) => ({ id: e.id, name: personOf(e.userId).name, kind: e.removal.kind, reason: e.removal.reason || '', to: e.removal.toClassId ? nameOf(e.removal.toClassId) : '', by: e.removal.by || e.removal.actor, at: e.removal.at, refund: e.removal.refund || 0 }))
      .sort((a, b) => b.at.localeCompare(a.at)),
  });
}

export async function addParticipants({ scope, by = null, classId, userIds = [] }) {
  await wait(200);
  return mutate((db) => {
    const cls = classOf(db, classId);
    const { course, mode } = access(db, cls, scope);
    if (mode !== 'manage') fail('Anda hanya bisa melihat daftar peserta.');
    const block = addBlock(cls, course) || closingBlock(db, ['PURCHASE'], 'penambahan peserta');
    if (block) fail(block);
    const ids = [...new Set(userIds)];
    if (!ids.length) fail('Pilih minimal satu pegawai.');
    const enrolled = new Set(activeEnrollments(db, cls.id).map((e) => e.userId));
    const skipped = [];
    const fresh = [];
    ids.forEach((id) => {
      const p = RESPONDENT_DIRECTORY.find((x) => x.id === id && x.role === 'peserta');
      if (!p) skipped.push({ name: id, reason: 'tidak ada di direktori pegawai' });
      else if (enrolled.has(id)) skipped.push({ name: p.name, reason: 'sudah terdaftar di kelas ini' });
      else if (entityWalletBlock(db, cls, p)) skipped.push({ name: p.name, reason: `bukan pegawai ${entityWalletBlock(db, cls, p)}, pemilik Entitas Wallet kelas ini` });
      else fresh.push(p);
    });
    if (!fresh.length) fail(skipped.some((x) => x.reason.startsWith('bukan pegawai')) ? 'Pegawai yang dipilih tidak bisa ditambahkan: kelas Entitas Wallet hanya untuk pegawai entitas pemilik wallet.' : 'Semua pegawai yang dipilih sudah terdaftar di kelas ini.');
    const free = freeSeats(cls);
    // Kuota tidak pernah dilampaui: bila pilihan melebihi sisa kursi, tidak ada yang ditambahkan.
    if (free !== null && fresh.length > free) fail(`Sisa kuota ${free} kursi, sedangkan Anda memilih ${fresh.length} pegawai baru. Kurangi pilihan.`);
    const subject = `${course.title} · ${cls.name}`;
    const added = [];
    fresh.forEach((p) => {
      // Entitas Wallet: tahap pertama milik atasan tiap peserta, jadi rutenya per orang.
      const route = enrollApproval(db, cls, p.id);
      // Corporate/Group Wallet menanggung biaya kelas, jadi peserta tidak membayar (sama dengan `enroll`).
      // TAFSIRAN (aturan belum ada): peserta yang ditambahkan dicatat sebagai penugasan (`assigned`),
      // dan di kelas Group/Entitas Wallet tetap melewati persetujuan seperti pendaftaran biasa.
      const enr = newEnrollment(cls, p.id, { paidWith: cls.paymentMethod, pricePaid: 0, assigned: true, addedBy: { name: by, actor: actorTitle(scope), at: now() }, ...(route ? { status: 'PENDING_APPROVAL', approval: withoutTo(route) } : {}) });
      db.enrollments.push(enr);
      cls.seatsTaken = (Number(cls.seatsTaken) || 0) + 1;
      course.enrolledCount = (course.enrolledCount || 0) + 1;
      if (route) {
        notify(db, { category: 'KURSUS', to: route.to, title: route.bossId ? 'Bawahan didaftarkan ke kelas, menunggu persetujuan Anda' : 'Pendaftaran menunggu persetujuan', subject: `${p.name} · ${course.title} · ${route.label}`, from: by || actorTitle(scope), link: route.bossId ? '/tim?tab=pendaftaran' : '/crpu/persetujuan#pendaftaran' });
        notify(db, { category: 'KURSUS', to: p.id, title: 'Anda didaftarkan ke kelas, menunggu persetujuan', subject, reason: `Didaftarkan oleh ${actorTitle(scope)}. Menunggu persetujuan ${route.label}.`, from: by || actorTitle(scope), link: `/belajar/kursus/${course.id}` });
      } else {
        // Kelas di kota lain: izin atasan diminta seperti pendaftaran biasa (kabar izin dikirim di sana).
        const travel = requestTravel(db, enr, cls);
        notify(db, { category: 'KURSUS', to: p.id, title: 'Anda ditambahkan ke kelas', subject, reason: `Ditambahkan oleh ${actorTitle(scope)}. Anda tidak perlu membayar.${travel ? ' Kelas ini di luar kota kantor Anda, jadi menunggu izin atasan lebih dulu.' : ''}`, from: by || actorTitle(scope), link: travel ? `/belajar/kursus/${course.id}` : `/belajar/kelas/${enr.id}` });
      }
      added.push({ name: p.name, status: enr.status });
    });
    const names = added.map((a) => a.name).join(', ');
    logCourse(course, scope, by, 'Peserta ditambahkan', `${cls.name}: ${names}`, cls.id);
    tellCounterpart(db, scope, course, cls, `${added.length} peserta ditambahkan ke kelas`, `${subject} · ${names}`, by);
    return clone({ added, skipped, pending: added.some((a) => a.status === 'PENDING_APPROVAL') });
  });
}

export async function removeParticipant({ scope, by = null, enrollmentId, reason = '' }) {
  await wait(200);
  return mutate((db) => {
    const enr = (db.enrollments || []).find((e) => e.id === enrollmentId) || fail('Data peserta tidak ditemukan.');
    const cls = classOf(db, enr.classId);
    const { course, mode } = access(db, cls, scope);
    if (mode !== 'manage') fail('Anda hanya bisa melihat daftar peserta.');
    const archived = archivedBlock(cls, course);
    if (archived) fail(archived);
    if (ENDED_ENROLLMENT.includes(enr.status)) fail('Peserta ini sudah tidak terdaftar di kelas.');
    if (enr.status === 'COMPLETED') fail('Peserta sudah menyelesaikan kelas. Sertifikat dan Learning Hour-nya tetap tercatat, jadi tidak bisa dikeluarkan.');
    const text = reason.trim();
    if (text.length < MIN_REASON) fail(`Tuliskan alasan mengeluarkan peserta, minimal ${MIN_REASON} huruf.`);
    const at = now();
    const p = personOf(enr.userId);
    // Keputusan user 2026-12-16: Individual Wallet dikembalikan penuh; Corporate, Group,
    // dan Entitas Wallet tidak ada pengembalian (anggarannya akumulasi seluruh rangkaian kursus).
    const refund = refundPreview(db, enr, cls).amount;
    if (refund > 0) refundPersonal(db, enr, cls, course.title, refund, 'Pengembalian, dikeluarkan dari kelas', at);
    Object.assign(enr, { status: 'CANCELLED', cancelledAt: at, cancelReason: `Dikeluarkan dari kelas: ${text}`, removal: { kind: 'REMOVED', reason: text, by, actor: actorTitle(scope), at, refund } });
    cls.seatsTaken = Math.max(0, (Number(cls.seatsTaken) || 0) - 1);
    qubisaOnCancel(db, enr, 'Peserta dikeluarkan dari kelas');
    const subject = `${course.title} · ${cls.name}`;
    notify(db, { category: 'KURSUS', to: enr.userId, title: refund > 0 ? `Anda dikeluarkan dari kelas, saldo ${rupiah(refund)} dikembalikan` : 'Anda dikeluarkan dari kelas', subject, reason: text, from: by || actorTitle(scope), link: `/belajar/kursus/${course.id}` });
    logCourse(course, scope, by, 'Peserta dikeluarkan', `${cls.name}: ${p.name}. Alasan: ${text}`, cls.id);
    tellCounterpart(db, scope, course, cls, 'Peserta dikeluarkan dari kelas', `${subject} · ${p.name}`, by);
    return { name: p.name, refund };
  });
}

export async function transferParticipants({ scope, by = null, classId, enrollmentIds = [], toClassId }) {
  await wait(250);
  return mutate((db) => {
    const src = classOf(db, classId);
    const { course, mode } = access(db, src, scope);
    if (mode !== 'manage') fail('Anda hanya bisa melihat daftar peserta.');
    const archived = archivedBlock(src, course);
    if (archived) fail(archived);
    const ids = [...new Set(enrollmentIds)];
    if (!ids.length) fail('Pilih minimal satu peserta.');
    const target = (db.classes || []).find((k) => k.id === toClassId) || fail('Pilih kelas tujuan.');
    const block = targetBlock(src, target, course);
    if (block) fail(`Kelas tujuan tidak bisa dipilih: ${block.toLowerCase()}.`);
    const at = now();
    const moved = [];
    const failed = [];
    const sameWallet = target.walletId === src.walletId;
    const newPrice = COMPANY_PAID.includes(target.paymentMethod) ? 0 : Number(target.price) || 0;
    ids.forEach((id) => {
      const enr = (db.enrollments || []).find((e) => e.id === id);
      const p = personOf(enr?.userId);
      const no = (reason) => failed.push({ name: enr ? p.name : id, reason });
      if (!enr || enr.classId !== src.id || ENDED_ENROLLMENT.includes(enr.status)) return no('sudah tidak terdaftar di kelas asal');
      if (enr.status === 'COMPLETED') return no('sudah menyelesaikan kelas asal');
      if (activeEnrollments(db, target.id).some((e) => e.userId === enr.userId)) return no('sudah terdaftar di kelas tujuan');
      if (classFull(target)) return no('kuota kelas tujuan sudah penuh');
      if (entityWalletBlock(db, target, p)) return no(`bukan pegawai ${entityWalletBlock(db, target, p)}, pemilik Entitas Wallet kelas tujuan`);
      // Individual Wallet: pembayaran kelas asal dikembalikan penuh lalu harga kelas tujuan dipotong
      // (pola `enroll` dan pengembalian yang ada; pengembalian penuh, bukan selisih, mengikuti keputusan 2026-12-09).
      const paid = personalPaid(db, enr);
      const payKey = enr.paidWith && !COMPANY_PAID.includes(enr.paidWith) ? enr.paidWith : 'personal';
      const wallet = db.wallets?.[enr.userId]?.[payKey];
      // TAFSIRAN (aturan belum ada): kelas asal yang sudah selesai tidak mengembalikan saldo, jadi peserta
      // yang sudah membayar tidak dipindahkan supaya tidak membayar dua kali.
      if (paid > 0 && ended(src)) return no(`kelas asal sudah selesai, pembayaran ${rupiah(paid)} tidak dikembalikan`);
      // Pindah kelas bukan pembelian baru, kecuali harga kelas tujuan lebih mahal.
      const shut = newPrice > paid ? closingBlock(db, ['PURCHASE', 'IW'], 'tambahan pembayaran') : null;
      if (shut) return no(shut);
      if (newPrice > 0) {
        if (!wallet) return no('tidak punya Individual Wallet untuk membayar kelas tujuan');
        if (wallet.balance + paid < newPrice) return no(`saldo Individual Wallet kurang ${rupiah(newPrice - wallet.balance - paid)} untuk kelas tujuan`);
      }
      if (paid > 0) refundPersonal(db, enr, src, course.title, paid, 'Pengembalian, pindah kelas', at);
      if (newPrice > 0) {
        wallet.balance -= newPrice;
        db.walletTx = [...(db.walletTx || []), { id: uid('wt'), userId: enr.userId, wallet: payKey, action: 'reduction', amount: newPrice, at, year: budgetYear(db), note: 'Pembelian kursus, pindah kelas', courseId: target.courseId, courseTitle: course.title, classId: target.id, className: target.name }];
      }
      // Group Wallet dengan wallet pembayar berbeda, atau pendaftaran yang belum disetujui: persetujuan dimulai lagi di kelas tujuan.
      const route = needsEnrollApproval(target.paymentMethod) && (!sameWallet || enr.status === 'PENDING_APPROVAL') ? enrollApproval(db, target, enr.userId) : null;
      const next = newEnrollment(target, enr.userId, {
        paidWith: COMPANY_PAID.includes(target.paymentMethod) ? target.paymentMethod : newPrice > 0 ? payKey : null,
        pricePaid: newPrice,
        assigned: !!enr.assigned,
        ...(enr.addedBy ? { addedBy: enr.addedBy } : {}),
        transferredFrom: { classId: src.id, className: src.name, enrollmentId: enr.id, at, by },
        ...(route ? { status: 'PENDING_APPROVAL', approval: withoutTo(route) } : {}),
      });
      db.enrollments.push(next);
      Object.assign(enr, { status: 'CANCELLED', cancelledAt: at, cancelReason: `Dipindahkan ke kelas ${target.name}`, removal: { kind: 'MOVED', toClassId: target.id, toEnrollmentId: next.id, by, actor: actorTitle(scope), at, refund: paid } });
      src.seatsTaken = Math.max(0, (Number(src.seatsTaken) || 0) - 1);
      target.seatsTaken = (Number(target.seatsTaken) || 0) + 1;
      const subject = `${course.title} · ${src.name} → ${target.name}`;
      const money = paid || newPrice ? ` Pembayaran kelas asal ${rupiah(paid)} dikembalikan dan harga kelas tujuan ${rupiah(newPrice)} dipotong dari Individual Wallet.` : '';
      if (route) {
        notify(db, { category: 'KURSUS', to: route.to, title: 'Pendaftaran menunggu persetujuan', subject: `${p.name} · ${course.title} · ${route.label}`, from: by || actorTitle(scope), link: '/crpu/persetujuan#pendaftaran' });
        notify(db, { category: 'KURSUS', to: enr.userId, title: 'Anda dipindahkan ke kelas lain, menunggu persetujuan', subject, reason: `Menunggu persetujuan ${route.label}. Progres belajar dimulai dari awal di kelas baru.${money}`, from: by || actorTitle(scope), link: `/belajar/kursus/${course.id}` });
      } else {
        const travel = requestTravel(db, next, target);
        notify(db, { category: 'KURSUS', to: enr.userId, title: 'Anda dipindahkan ke kelas lain', subject, reason: `Progres belajar dimulai dari awal di kelas baru.${travel ? ' Kelas baru di luar kota kantor Anda, jadi menunggu izin atasan lebih dulu.' : ''}${money}`, from: by || actorTitle(scope), link: travel ? `/belajar/kursus/${course.id}` : `/belajar/kelas/${next.id}` });
      }
      moved.push({ name: p.name, pending: !!route, travel: next.status === 'PENDING_TRAVEL', refund: paid, charge: newPrice });
      return null;
    });
    if (moved.length) {
      const names = moved.map((m) => m.name).join(', ');
      logCourse(course, scope, by, 'Peserta dipindahkan', `${src.name} → ${target.name}: ${names}`, src.id);
      tellCounterpart(db, scope, course, target, `${moved.length} peserta dipindahkan ke kelas lain`, `${course.title} · ${src.name} → ${target.name} · ${names}`, by);
    }
    return clone({ moved, failed, target: target.name });
  });
}

// ---------- Absensi ----------
// db.attendance[classId] = { peserta: { [idPeserta]: { [idChapter]: { status, note, by, at } } }, trainer: { [idTrainer]: {...} } }
// idPeserta = id pendaftaran (peserta contoh memakai id contohnya).
const ABSENT_NOTES = ['Sakit, ada surat dokter', 'Dinas luar kota', 'Cuti tahunan', 'Rapat mendadak di unit kerja'];

function seedAttendance(db) {
  const today = todayIso();
  // Data contoh secukupnya: tiga kelas selesai.
  (db.classes || [])
    .filter((k) => !k.archived && ended(k, today) && (k.chapters || []).length && (Number(k.seatsTaken) || 0) > 0 && (db.courses || []).some((c) => c.id === k.courseId && c.status === 'PUBLISHED'))
    .slice(0, 3)
    .forEach((k) => {
      const at = `${k.endDate}T16:00:00`;
      const rec = { peserta: {}, trainer: {} };
      classParticipants(db, k, today)
        .filter((p) => !ENDED_ENROLLMENT.includes(p.status))
        .forEach((p) => {
          const auto = autoDone(db, k, p);
          k.chapters.forEach((c, i) => {
            if (auto[i]) return;
            const r = rnd(`${k.id}:${p.id}:${c.id}:absen`);
            if (r < 0.12) (rec.peserta[p.id] = rec.peserta[p.id] || {})[c.id] = { status: 'ABSEN', note: ABSENT_NOTES[Math.floor(r * 1000) % ABSENT_NOTES.length], by: 'Data contoh', at };
            else if (r < 0.4) (rec.peserta[p.id] = rec.peserta[p.id] || {})[c.id] = { status: 'ABSEN', note: '', by: 'Data contoh', at };
          });
        });
      classTrainerIds(k).forEach((tid) => {
        rec.trainer[tid] = Object.fromEntries(k.chapters.map((c) => [c.id, { status: 'HADIR', note: '', by: 'Data contoh', at }]));
      });
      db.attendance[k.id] = rec;
    });
}

// Status Izin dihapus: yang sudah tersimpan menjadi Tidak hadir, alasannya tetap ada di keterangan.
function dropIzin(db) {
  Object.values(db.attendance).forEach((rec) =>
    [rec.peserta, rec.trainer].forEach((rows) =>
      Object.values(rows || {}).forEach((row) =>
        Object.values(row).forEach((m) => {
          if (m.status === 'IZIN') Object.assign(m, { status: 'ABSEN', note: m.note || 'Izin' });
        })
      )
    )
  );
}

// Dibuat saat pertama dibutuhkan (juga setelah data contoh diatur ulang).
export { ensure as ensureAttendance };
function ensure() {
  const db = loadDb();
  if (db.attendance && db.sampleFlags?.attendanceV1 && db.sampleFlags.attendanceV2) return db;
  return mutate((d) => {
    const seeded = d.attendance && d.sampleFlags?.attendanceV1;
    d.attendance = d.attendance || {};
    d.sampleFlags = { ...(d.sampleFlags || {}), attendanceV1: true, attendanceV2: true };
    if (seeded) dropIzin(d);
    else seedAttendance(d);
    return d;
  });
}

// Chapter yang sudah diselesaikan peserta (per urutan chapter). Peserta contoh: dari persentase progresnya,
// sama dengan hitungan di halaman kelas trainer.
function autoDone(db, k, p) {
  const chapters = k.chapters || [];
  if (p.sample) {
    const done = Math.round(((p.progress || 0) / 100) * chapters.length);
    return chapters.map((_, i) => (i < done ? p.completedAt || true : false));
  }
  const e = (db.enrollments || []).find((x) => x.id === p.id);
  return chapters.map((c) => (e?.progress?.chapters?.[c.id] ? e.progress.chapters[c.id].at || true : false));
}

// Chapter, peserta, dan trainer sebuah kelas beserta tanda kehadirannya. Dipakai layar absensi,
// "Unduh absensi", dan lampiran penagihan, supaya ketiganya selalu berisi angka yang sama.
export function attendanceRows(db, cls, today = todayIso()) {
  const rec = db.attendance?.[cls.id] || { peserta: {}, trainer: {} };
  const chapters = (cls.chapters || []).map((c, i) => ({ id: c.id, no: i + 1, title: c.title || `Chapter ${i + 1}` }));
  const participants = classParticipants(db, cls, today)
    .filter((p) => !ENDED_ENROLLMENT.includes(p.status))
    .map((p) => {
      const done = autoDone(db, cls, p);
      // `marks` = tanda manual; `auto` = chapter yang sudah diselesaikan peserta (otomatis Hadir).
      // Layar memakai tanda manual lebih dulu: tanda manual selalu menang atas tanda otomatis.
      const marks = {};
      const auto = {};
      chapters.forEach((c, i) => {
        if (rec.peserta?.[p.id]?.[c.id]) marks[c.id] = rec.peserta[p.id][c.id];
        if (done[i]) auto[c.id] = true;
      });
      return { id: p.id, name: p.name, nipp: p.nipp, entityName: entityName(p.entityId), sample: !!p.sample, marks, auto };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
  const trainers = classTrainerIds(cls)
    .map((id) => (db.trainers || []).find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => ({
      id: t.id,
      name: t.name,
      nipp: t.nipp || '-',
      entityName: t.kind === 'internal' ? t.unit || 'Trainer internal' : t.institution || 'Trainer eksternal',
      marks: Object.fromEntries(chapters.filter((c) => rec.trainer?.[t.id]?.[c.id]).map((c) => [c.id, rec.trainer[t.id][c.id]])),
      auto: {},
    }));
  return { chapters, participants, trainers };
}

// Tanda yang berlaku untuk satu sel absensi tersimpan: tanda manual lebih dulu, lalu tanda otomatis.
export function attendanceCell(person, chapterId) {
  const saved = person.marks?.[chapterId];
  if (saved) return { status: saved.status, note: saved.note || '', auto: false, by: saved.by || '' };
  if (person.auto?.[chapterId]) return { status: 'HADIR', note: '', auto: true };
  return { status: null, note: '', auto: false };
}
export const attendanceText = (c) => (!c.status ? '' : `${ATTENDANCE[c.status].label}${c.auto ? ' (otomatis)' : ''}${c.note ? `: ${c.note}` : ''}`);
// cell: cara membaca satu sel; layar absensi menggantinya supaya draf yang belum disimpan ikut terhitung.
export function attendanceRecap(person, chapters, cell = attendanceCell) {
  const n = { HADIR: 0, ABSEN: 0, kosong: 0 };
  chapters.forEach((c) => {
    n[cell(person, c.id).status || 'kosong'] += 1;
  });
  return n;
}
// Kolom unduhan absensi (absensi tersimpan): satu kolom per chapter, lalu rekapnya.
export const attendanceColumns = (chapters, kind = 'peserta') => [
  { label: 'Nama', value: (r) => r.name },
  { label: 'NIPP', value: (r) => r.nipp },
  { label: kind === 'trainer' ? 'Asal' : 'Entitas', value: (r) => r.entityName },
  ...chapters.map((c) => ({ label: `Chapter ${c.no} · ${c.title}`, value: (r) => attendanceText(attendanceCell(r, c.id)) })),
  { label: 'Hadir', value: (r) => attendanceRecap(r, chapters).HADIR },
  { label: 'Tidak hadir', value: (r) => attendanceRecap(r, chapters).ABSEN },
  { label: 'Belum diisi', value: (r) => attendanceRecap(r, chapters).kosong },
];

export async function getAttendance({ scope, classId }) {
  await wait();
  const db = ensure();
  const cls = classOf(db, classId);
  const { course, mode } = access(db, cls, scope);
  return clone({
    canEdit: mode === 'manage',
    cls: { id: cls.id, name: cls.name, method: METHODS[cls.method]?.label || '-', period: formatDateRange(cls.startDate, cls.endDate, !!cls.noEndDate) },
    course: { id: course.id, title: course.title },
    ...attendanceRows(db, cls),
  });
}

// changes: [{ kind: 'peserta' | 'trainer', id, chapterId, status: 'HADIR' | 'ABSEN' | null, note }]
// status null menghapus tanda manual (kembali ke tanda otomatis atau belum diisi).
export async function saveAttendance({ scope, by = null, classId, changes = [] }) {
  await wait(200);
  ensure();
  return mutate((db) => {
    const cls = classOf(db, classId);
    const { mode } = access(db, cls, scope);
    if (mode !== 'manage') fail('Anda hanya bisa melihat absensi.');
    if (!changes.length) fail('Belum ada perubahan absensi.');
    // Diperiksa sebelum ada yang ditulis supaya tidak tersimpan separuh.
    if (changes.some((c) => c.status !== null && !ATTENDANCE[c.status])) fail('Pilihan kehadiran tidak dikenal.');
    const chapterIds = new Set((cls.chapters || []).map((c) => c.id));
    const people = { peserta: new Set(classParticipants(db, cls).filter((p) => !ENDED_ENROLLMENT.includes(p.status)).map((p) => p.id)), trainer: new Set(classTrainerIds(cls)) };
    const rec = (db.attendance[cls.id] = db.attendance[cls.id] || { peserta: {}, trainer: {} });
    const at = now();
    let saved = 0;
    changes.forEach((c) => {
      if (!people[c.kind]?.has(c.id) || !chapterIds.has(c.chapterId)) return;
      const row = (rec[c.kind][c.id] = rec[c.kind][c.id] || {});
      if (c.status === null) delete row[c.chapterId];
      else row[c.chapterId] = { status: c.status, note: String(c.note || '').trim().slice(0, ATTENDANCE_NOTE_MAX), by: by || actorTitle(scope), at };
      if (!Object.keys(row).length) delete rec[c.kind][c.id];
      saved += 1;
    });
    if (!saved) fail('Perubahan tidak cocok dengan peserta atau chapter kelas ini. Muat ulang halaman lalu coba lagi.');
    return saved;
  });
}
