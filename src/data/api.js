// "Backend" tiruan. Setiap fungsi async supaya layar memakai React Query
// seperti terhadap API asli. Data disimpan di localStorage lewat db.js.
import { rememberContacts } from './contactApi';
import dayjs from 'dayjs';
import { loadDb, mutate, resetDb, uid } from './db';
import { EMPLOYEES, PEOPLE, USERS } from './seed';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { isTaught, pendingSkillRequest, sameSkills, skillError, skillHours, skillNames, skillSummary, setSkills } from './trainerSkills';
import { TARGET_GROUPS, TARGET_POSITIONS, hasTarget, isTargeted, labelOf, targetCount } from './classOptions';
import { MIN_REASON, getNotifications as readNotifications, notify, notifyTrainerChange, notifyTrainers } from './notify';
import { ensureReminders } from './reminders';
import { autoEnrollTargets } from './targets';
import { formatDate, formatDateRange } from './format';
import { METHODS, SUBMISSION_STATES, approvalEditable, classContentReady, classDisplayName, courseContentReady, displayState, offCatalog } from './rules';
import { courseFunctions, courseRumpun } from './orgData';
import { addIwExtra, budgetYear, topupApproval } from './walletBudget';
import { ADMIN_TITLE, CORPORATE_ENTITY_ID, PUSAT_STEPS, walletActor, cancelClassWalletRequest, chargeClassWallet, refundClassWallet, txStatus, walletAvailable, classParticipants } from './opsApi';
import { enrollApproval, enrollApprovalText, enrollRoute, entityWalletBlock, withoutTo } from './enrollRoute';
import {
  STATUS,
  isVendorRequest,
  submissionExit,
  requestClass,
  enrollmentProgress,
  missingForSubmission,
  gradedTests,
  certificateStatus,
  submissionTitle,
  classTotalMinutes,
  contentProgress,
  draftContent,
  entityName,
  inScope,
  isAdminRole,
  assertVendorCanStartNew,
  vendorDaysLeft,
  missingCourseFields,
  classTrainerIds,
  defaultClassName,
  resolveTemplate,
  emptyClass,
  isPusatRole,
  classFull,
  salesState,
} from './rules';
import { iwPolicyView } from './iwPolicy';
import { classPayBlock, closingBlock } from './bookClosing';
import { CURATION_LISTS, CURATION_MAX, curatedFor, upsertCurationRow } from './curationApi';
import { aspirationOf, positionOf } from './growthApi';
import { notifyTravelRequest, requestTravel } from './travelApi';
import { learner } from './learner';
import { ensureAccess } from './accessApi';
import { activeName, activeUser } from './activeAccount';
import { activeAccountCount, toExternalProblem } from './partnerAccountApi';
import { applyTestProgress, ensureGrading, recordSubmission } from './gradingData';
import { ensureQubisa, qubisaOpenDrafts, qubisaOnCancel, qubisaOnEnroll } from './qubisaApi';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
// Waktu lokal tanpa zona waktu, sama dengan format data contoh.
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');

// Label pelaku untuk riwayat.
const actorLabel = (role) =>
  isAdminRole(role) ? 'Admin Corpu' : role === 'subcon' ? 'Subcon' : role === 'vendor' ? 'Vendor' : 'Sistem';

export function personById(id) {
  const u = [USERS.peserta, USERS.atasan].find((x) => x.id === id);
  if (u) return { ...u };
  // Pegawai contoh yang hanya ada di direktori (mis. d1, d4) tetap tampil dengan namanya.
  return PEOPLE.find((x) => x.id === id) || RESPONDENT_DIRECTORY.find((x) => x.id === id && x.role === 'peserta') || { id, name: 'Peserta', nipp: '-', org: '-' };
}

const vendorOf = (db, id) => db.vendors.find((v) => v.id === id) || null;
const subconOf = (db, id) => db.subcons.find((x) => x.id === id) || null;
const courseEntity = (db, courseId) => db.courses.find((c) => c.id === courseId)?.entityId;

function submissionVisible(sub, scope) {
  if (!scope?.kind) return true;
  if (scope.kind === 'vendor') return sub.createdBy === 'vendor' && sub.vendorId === scope.vendorId;
  if (scope.kind === 'admin') {
    if (!inScope(scope, sub.targetEntityId)) return false;
    return sub.createdBy !== 'vendor' || sub.status !== 'DRAFT';
  }
  return false;
}

function classVisible(db, k, scope) {
  if (!scope?.kind) return true;
  const course = db.courses.find((c) => c.id === k.courseId);
  if (!course) return false;
  if (scope.kind === 'admin') return inScope(scope, course.entityId);
  if (scope.kind === 'vendor') return course.vendorId === scope.vendorId;
  if (scope.kind === 'subcon') return k.subconId === scope.subconId;
  return false;
}

function trainerVisible(db, t, scope) {
  if (!scope?.kind) return true;
  if (scope.kind === 'admin') return inScope(scope, t.entityId);
  const vendorId = scope.kind === 'vendor' ? scope.vendorId : subconOf(db, scope.subconId)?.vendorId;
  return t.kind === 'internal' || t.ownerVendorId === vendorId;
}

// Trainer: trainer milik Subcon. Superadmin dan Corpu Pusat semua,
// Corpu Entitas hanya melihat sesuai cakupan, Vendor dan Subcon miliknya.
const trainerOwnerEntity = (db, t) => vendorOf(db, t.subconId ? subconOf(db, t.subconId)?.vendorId : t.ownerVendorId)?.entityId || t.entityId;
export function trainerManaged(db, t, scope) {
  if (!scope?.kind) return true;
  if (scope.kind === 'admin') return isPusatRole(scope.role) || inScope(scope, trainerOwnerEntity(db, t));
  if (scope.kind === 'vendor') return t.subconId ? subconOf(db, t.subconId)?.vendorId === scope.vendorId : t.ownerVendorId === scope.vendorId;
  if (scope.kind === 'subcon') return !!t.subconId && t.subconId === scope.subconId;
  // Panel Trainer: hanya datanya sendiri, dan hanya melihat.
  if (scope.kind === 'trainer') return t.id === scope.trainerId;
  return false;
}
export const canManageTrainer = (scope) => scope?.kind === 'vendor' || scope?.kind === 'subcon' || (scope?.kind === 'admin' && isPusatRole(scope.role));

function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

// ---------- Umum ----------

export async function resetData() {
  await wait();
  resetDb();
  return true;
}

export async function getCurrentUser(role) {
  return clone(activeUser(role) || USERS.peserta);
}

// ---------- Katalog ----------

function courseWithClasses(db, course, { includeArchived = false } = {}) {
  const classes = db.classes.filter((k) => k.courseId === course.id && (includeArchived || !k.archived));
  return { ...course, classes };
}

// Kelas tanpa akses publik hanya terlihat oleh pegawai yang termasuk Target
// Wajib Kelas. Kelas lama (isPublic belum diisi) dianggap terbuka.
const learnerPerson = (userId = learner().id) => RESPONDENT_DIRECTORY.find((p) => p.id === userId) || { id: userId };
// Penanggung biaya kelas: CW = perusahaan induk, GW = grup pemilik wallet di
// perusahaan induk (Kantor Pusat/Regional), EW = anak perusahaan pemilik wallet.
function payerOf(db, k) {
  if (!['CW', 'GW', 'EW'].includes(k.paymentMethod)) return null;
  if (k.paymentMethod === 'CW') return entityName(CORPORATE_ENTITY_ID);
  const w = (db.lmsWallets || []).find((x) => x.id === k.walletId);
  if (!w) return k.paymentMethod === 'EW' ? 'Entitas Wallet' : 'Group Wallet';
  return w.entityId === CORPORATE_ENTITY_ID ? w.ownerGroup : entityName(w.entityId);
}
// Sisa kursi untuk peserta di luar wajib kelas; kursi peserta wajib tidak boleh terpakai.
function outsideSeats(db, k) {
  const target = targetCount(k.target);
  // Hanya kelas penugasan (Corporate Wallet) yang tertutup bagi pegawai lain.
  if (!target || k.paymentMethod !== 'CW') return null;
  const used = db.enrollments.filter((e) => e.classId === k.id && !e.assigned && !['REJECTED', 'CANCELLED'].includes(e.status)).length;
  return Math.max(0, (Number(k.quota) || 0) - target - used);
}
const classOpenTo = (k, person) => k.isPublic !== false || isTargeted(k, person);
// Rute persetujuan pendaftaran (Group Wallet, Entitas Wallet, kelas Qubisa) ada di enrollRoute.js.
// Admin memutuskan tahap miliknya saja: tahap atasan menunggu atasan peserta; tahap
// Entitas Wallet milik Admin Corpu entitas pemilik wallet (atau Pusat).
function adminCanDecide(scope, approval) {
  if (scope?.kind !== 'admin') return true;
  const step = approval?.step;
  if (step === 'SUPERIOR') return false;
  if (PUSAT_STEPS.includes(step)) return isPusatRole(scope.role);
  if (step === 'ENTITY') return isPusatRole(scope.role) || scope.entityId === approval.entityId;
  return true;
}
function learnerCourse(db, course, person) {
  const full = courseWithClasses(db, course);
  return {
    ...full,
    classes: full.classes
      // Kelas Freeze hanya terlihat oleh peserta yang sudah terdaftar di kelas itu.
      .filter((k) => (!k.frozen || db.enrollments.some((e) => e.classId === k.id && e.userId === person?.id && !['REJECTED', 'CANCELLED'].includes(e.status))) && classOpenTo(k, person))
      // approvalNote: siapa yang menyetujui pendaftaran; entityOnly: kelas Entitas Wallet milik entitas lain.
      .map((k) => ({ ...k, assignedToMe: isTargeted(k, person), payer: payerOf(db, k), outsideSeats: outsideSeats(db, k), approvalNote: enrollApprovalText(db, k, person?.id), entityOnly: entityWalletBlock(db, k, person) })),
  };
}

export async function getCourses({ learner = false } = {}) {
  await wait();
  const db = ensureQubisa();
  return clone(
    db.courses
      // Kursus Freeze hilang dari katalog peserta; daftar untuk Admin/Vendor tetap memuatnya.
      .filter((c) => c.status === 'PUBLISHED' && !c.archived && (!learner || !c.frozen))
      .map((c) => {
        const full = learner ? learnerCourse(db, c, learnerPerson()) : courseWithClasses(db, c);
        const subconNames = [...new Set(full.classes.map((k) => subconOf(db, k.subconId)?.name).filter(Boolean))];
        return { ...full, subconNames };
      })
      .filter((c) => c.classes.length > 0)
      .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || '')),
  );
}

export async function getCourse(id) {
  await wait();
  const db = ensureQubisa();
  const course = db.courses.find((c) => c.id === id);
  if (!course) fail('Kursus tidak ditemukan.');
  const enrollCounts = {};
  db.enrollments.forEach((e) => {
    enrollCounts[e.classId] = (enrollCounts[e.classId] || 0) + 1;
  });
  return clone({ ...learnerCourse(db, course, learnerPerson()), enrollCounts });
}

// ---------- Pengajuan (Vendor) ----------

export async function getSubmissions({ scope } = {}) {
  await wait();
  const db = loadDb();
  const list = db.submissions
    .filter((s) => submissionVisible(s, scope))
    .map((s) => ({
      ...s,
      title: submissionTitle(s, db.courses),
      entityName: entityName(s.targetEntityId),
      // Asal permintaan: Admin Corpu atau pengajuan portofolio Subcon.
      fromSubcon: !!(s.requestId && (db.courseRequests || []).find((r) => r.id === s.requestId)?.fromSubcon),
      missingCount: missingForSubmission(s).total,
      openNotes: s.notes.filter((n) => !n.resolved).length,
    }))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return clone(list);
}

export async function getSubmission(id) {
  await wait();
  const db = loadDb();
  const sub = db.submissions.find((s) => s.id === id);
  if (!sub) fail('Pengajuan tidak ditemukan.');
  const baseCourse = sub.courseId ? db.courses.find((c) => c.id === sub.courseId) : null;
  return clone({
    ...sub,
    title: submissionTitle(sub, db.courses),
    baseCourse: baseCourse ? courseWithClasses(db, baseCourse) : null,
  });
}

const FROZEN_SUBMIT = 'Kursus ini sedang Freeze. Kelas baru bisa diajukan setelah Admin Corpu mengaktifkannya kembali.';
// Admin Corpu juga tidak boleh menambah kelas di kursus Freeze (dikonfirmasi user 2026-12-09).
const FROZEN_ADD = 'Kursus ini sedang Freeze. Aktifkan kembali kursusnya sebelum menambah atau menerbitkan kelas baru.';
const classOfFrozenCourse = (db, sub) => sub.type === 'CLASS' && !!db.courses.find((c) => c.id === sub.courseId)?.frozen;

export async function createSubmission({ type, courseId = null, actor = 'vendor', vendorId = 'v1', adminRole = null, entityId = null, prefill = null, prefillClasses = null, requestId = null, by = null }) {
  await wait();
  return mutate((db) => {
    const isAdmin = actor === 'admin';
    const vendor = !isAdmin ? vendorOf(db, vendorId) : null;
    if (!isAdmin) assertVendorCanStartNew(vendor, 'mengajukan kursus atau kelas baru');
    // Tidak ada kelas baru di kursus Freeze, baik dari Vendor maupun Admin Corpu
    // (dikonfirmasi user 2026-12-09). Diperiksa sebelum nomor pengajuan dipakai.
    if (type !== 'COURSE' && db.courses.find((c) => c.id === courseId)?.frozen) fail(isAdmin ? FROZEN_ADD : FROZEN_SUBMIT);
    db.counters.submission += 1;
    const id = `PGJ-2026-${String(db.counters.submission).padStart(4, '0')}`;
    let course = null;
    let classes = [];
    let targetEntityId = isAdmin ? entityId : vendor?.entityId || null;
    let organizer = isAdmin
      ? { organizerType: 'corpu', vendorId: null, vendorName: `Corpu ${entityName(entityId)}` }
      : { organizerType: 'vendor', vendorId, vendorName: vendor?.name || '' };
    if (type === 'COURSE') {
      course = {
        title: '',
        category: '',
        jobFunctions: [],
        level: '',
        cover: db.counters.submission % 6,
        fundamental: '',
        objective: '',
        outcomes: { skill: false, knowledge: false, behaviour: false },
        description: '',
        outline: '',
        procurementNote: '',
        isExternal: false,
        ...(prefill || {}),
      };
      classes = prefillClasses?.length ? clone(prefillClasses) : [blankClass(1)];
      // Pemilik kursus dari permintaan tetap entitas yang dipilih Admin.
      if (entityId) targetEntityId = entityId;
    } else {
      const base = db.courses.find((c) => c.id === courseId);
      if (!base) fail('Kursus untuk kelas baru tidak ditemukan.');
      targetEntityId = base.entityId;
      organizer = { organizerType: base.organizerType || 'vendor', vendorId: base.vendorId, vendorName: base.vendorName };
      const existing = db.classes.filter((k) => k.courseId === courseId);
      const last = existing[existing.length - 1];
      // Subcon yang Freeze atau Nonaktif tidak diwariskan ke kelas baru.
      const lastSubcon = subconOf(db, last?.subconId)?.status === 'ACTIVE' ? last.subconId : '';
      const nextBatch = Math.max(0, ...existing.map((k) => k.batch || 1)) + 1;
      // Kelas baru mewarisi semua isian dan materi kelas terakhir; cukup isi nama dan jadwal.
      const ready = last && last.contentStatus === 'READY' && last.chapters?.length;
      const reid = (q) => ({ ...q, id: uid('q') });
      const inherited = ['description', 'specificInfo', 'specificGoal', ...ATTR_FIELDS.filter((f) => !['noEndDate', 'startTime', 'endTime', 'salesCloseDate'].includes(f))];
      classes = [
        {
          ...blankClass(nextBatch),
          ...Object.fromEntries(inherited.filter((f) => (last?.[f] ?? null) !== null).map((f) => [f, clone(last[f])])),
          name: '',
          method: last?.method || '',
          location: last?.location || '',
          quota: last?.quota ?? '',
          price: last?.price ?? '',
          certificates: last?.certificates || ['attendance'],
          certTemplates: { ...(last?.certTemplates || {}) },
          passingGrade: last?.passingGrade ?? '',
          hasPreTest: !!last?.preTest,
          hasPostTest: !!last?.postTest,
          trainerIds: classTrainerIds(last),
          subconId: ready ? '' : lastSubcon,
          contactPerson: last?.contactPerson || '',
          needApproval: !!last?.needApproval,
          needBast: !!last?.needBast,
          materialMode: ready ? 'self' : lastSubcon ? 'subcon' : '',
          chapters: ready ? clone(last.chapters).map((c) => ({ ...c, id: uid('ch'), editedByVendor: null })) : [],
          preTest: ready && last.preTest ? { ...clone(last.preTest), questions: last.preTest.questions.map(reid), editedByVendor: null } : null,
          postTest: ready && last.postTest ? { ...clone(last.postTest), questions: last.postTest.questions.map(reid), editedByVendor: null } : null,
        },
      ];
    }
    const sub = {
      id,
      type,
      ...organizer,
      createdBy: isAdmin ? adminRole || 'crpu' : 'vendor',
      targetEntityId,
      courseId: type === 'CLASS' ? courseId : null,
      status: 'DRAFT',
      createdAt: now(),
      updatedAt: now(),
      submittedAt: null,
      course,
      classes,
      notes: [],
      history: [{ at: now(), actor: isAdmin ? 'Admin Corpu' : 'Vendor', by, action: 'Draft dibuat', note: '' }],
    };
    db.submissions.push(sub);
    // Draft dari permintaan Admin Corpu: permintaan diterima dan ditautkan.
    const req = requestId ? (db.courseRequests || []).find((r) => r.id === requestId) : null;
    if (req) {
      if (req.course) sub.entityLocked = true;
      req.status = 'ACCEPTED';
      req.submissionId = id;
      req.decidedAt = now();
      req.history = [...(req.history || []), { at: now(), actor: 'Vendor', by: activeName('vendor'), action: 'Permintaan diterima, draft pengajuan dibuat', note: id }];
      sub.requestId = req.id;
      notify(db, { category: 'PENGAJUAN', to: requesterId(req), title: req.fromSubcon ? 'Pengajuan Anda diproses Vendor' : 'Permintaan kursus diterima Vendor', subject: req.title, from: req.vendorName, link: requestLink(req) });
    }
    return id;
  });
}

function blankClass(batch) {
  return {
    key: uid('dk'),
    batch,
    name: '',
    method: '',
    startDate: null,
    endDate: null,
    location: '',
    quota: '',
    price: '',
    certificates: ['attendance'],
    certTemplates: {},
    passingGrade: '',
    hasPreTest: false,
    hasPostTest: false,
    description: '',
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

// Simpan otomatis. Hanya untuk DRAFT dan REVISION.
export async function saveSubmissionDraft({ id, course, classes, meta }) {
  await wait(60);
  return mutate((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub) fail('Pengajuan tidak ditemukan.');
    if (!['DRAFT', 'REVISION'].includes(sub.status)) {
      fail('Pengajuan ini sedang direview dan tidak bisa diubah.');
    }
    if (course !== undefined && sub.type === 'COURSE') sub.course = course;
    if (classes !== undefined) sub.classes = classes;
    if (meta) {
      if (meta.targetEntityId !== undefined && !sub.entityLocked) sub.targetEntityId = meta.targetEntityId;
      if (meta.organizerType !== undefined && sub.createdBy !== 'vendor') {
        sub.organizerType = meta.organizerType;
        const v = meta.organizerType === 'vendor' ? vendorOf(db, meta.vendorId) : null;
        sub.vendorId = v ? v.id : null;
        sub.vendorName = v ? v.name : `Corpu ${entityName(sub.targetEntityId)}`;
      }
    }
    sub.updatedAt = now();
    return sub.updatedAt;
  });
}

export async function submitSubmission(id) {
  await wait();
  return mutate((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub) fail('Pengajuan tidak ditemukan.');
    if (!['DRAFT', 'REVISION'].includes(sub.status)) fail('Pengajuan ini sudah dikirim.');
    if (sub.vendorId && sub.organizerType !== 'corpu') assertVendorCanStartNew(vendorOf(db, sub.vendorId), 'mengirim pengajuan');
    // Draft kelas yang dibuat sebelum kursusnya di-freeze tetap tersimpan, tetapi belum bisa dikirim.
    if (classOfFrozenCourse(db, sub)) fail(sub.createdBy === 'vendor' ? FROZEN_SUBMIT : FROZEN_ADD);
    const missing = missingForSubmission(sub);
    if (missing.total > 0) fail(`Masih ada ${missing.total} isian wajib yang belum lengkap.`);
    const wasRevision = sub.status === 'REVISION';
    // Contact person eksternal disimpan ke daftar Vendor supaya tinggal dipilih berikutnya.
    if (sub.vendorId && sub.organizerType !== 'corpu') rememberContacts(db, sub.vendorId, sub.classes);
    sub.status = 'IN_REVIEW';
    sub.submittedAt = now();
    sub.updatedAt = now();
    sub.notes = sub.notes.map((n) => ({ ...n, resolved: true }));
    sub.history.push({
      at: now(),
      actor: 'Vendor',
      by: activeName('vendor'),
      action: wasRevision ? 'Revisi dikirim ulang' : 'Dikirim untuk direview',
      note: '',
    });
    notify(db, { category: 'PENGAJUAN', to: `admin:${sub.targetEntityId}`, title: wasRevision ? 'Revisi dikirim ulang, menunggu review' : 'Pengajuan menunggu review', subject: submissionTitle(sub, db.courses), from: sub.vendorName, link: `/crpu/review/${sub.id}` });
    return true;
  });
}

export async function deleteDraft(id) {
  await wait();
  return mutate((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub || sub.status !== 'DRAFT') fail('Hanya draft yang bisa dihapus.');
    if (sub.createdBy === 'vendor' && submissionExit(sub) !== 'delete') fail('Draft ini tidak bisa dihapus. Batalkan atau kembalikan ke Admin Corpu.');
    db.submissions = db.submissions.filter((s) => s.id !== id);
    return true;
  });
}

// ---------- Notifikasi masuk (penolakan) ----------
// Penerima: Vendor (semua PIC-nya) atau satu admin yang mengajukan.
// Usulan Subcon: kabar ke akun Subcon. Permintaan Admin: ke admin pengaju.
const requesterId = (r) => (r.fromSubcon ? `subcon:${r.fromSubcon.id}` : (USERS[r.requesterRole] || Object.values(USERS).find((u) => u.name === r.requesterName) || USERS.crpu).id);
export const requestLink = (r) => (r.fromSubcon ? `/subcon/portofolio?tab=pengajuan&pengajuan=${r.id}` : `/crpu/tugas?permintaan=${r.id}`);
function notifyRequester(db, r, reason, from) {
  notify(db, { category: 'PENGAJUAN', to: requesterId(r), title: r.fromSubcon ? 'Pengajuan Anda perlu perbaikan' : 'Permintaan kursus ditolak Vendor', subject: r.title, reason, from, link: requestLink(r) });
}
// Vendor menarik kembali, membatalkan, atau mengembalikan permintaan ke Admin.
export async function exitSubmission({ scope, id, action, reason = '' }) {
  await wait();
  return mutate((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub || scope?.kind !== 'vendor' || sub.vendorId !== scope.vendorId) fail('Pengajuan tidak ditemukan.');
    if (action === 'delete' || submissionExit(sub) !== action) fail('Tahap pengajuan ini sudah berubah. Muat ulang halaman.');
    const note = reason.trim();
    if (action !== 'withdraw' && note.length < MIN_REASON) fail('Tuliskan alasan, minimal 10 huruf.');
    const log = { withdraw: 'Ditarik kembali menjadi draft', cancel: 'Dibatalkan Vendor', return: 'Permintaan ditolak Vendor' }[action];
    sub.status = action === 'withdraw' ? 'DRAFT' : 'CANCELLED';
    sub.updatedAt = now();
    sub.history.push({ at: now(), actor: 'Vendor', by: activeName('vendor'), action: log, note });
    if (action !== 'return') notify(db, { category: 'PENGAJUAN', to: `admin:${sub.targetEntityId}`, title: log, subject: submissionTitle(sub, db.courses), reason: note, from: sub.vendorName, link: action === 'withdraw' ? '/crpu/review' : `/crpu/review/${sub.id}` });
    if (action === 'return') {
      const r = (db.courseRequests || []).find((x) => x.id === sub.requestId);
      if (r) {
        r.status = 'DECLINED';
        r.declineReason = note;
        r.decidedAt = now();
        r.history.push({ at: now(), actor: 'Vendor', by: activeName('vendor'), action: 'Permintaan ditolak setelah diterima', note });
        notifyRequester(db, r, note, sub.vendorName);
      }
    }
    return sub.status;
  });
}

// ---------- Review (Admin CRPU) ----------

// Materi kelas ikut pengajuan: disusun sendiri (langsung siap karena sudah
// disetujui Corpu) atau diserahkan ke Subcon (disusun setelah terbit).
// Nama kelas kosong diisi nama otomatis per batch (mis. "Batch 2 · Kelas" atau "Batch 1 · Tier 2").
// Atribut kelas tambahan (mengikuti LMS lama) yang disalin apa adanya saat terbit.
const ATTR_FIELDS = [
  'images', 'city', 'category', 'classType', 'difficulty', 'competencies', 'jobFamilies', 'jobFunctions', 'target',
  'startTime', 'endTime', 'noEndDate', 'unlimitedQuota', 'salesCloseDate', 'minParticipants', 'priceSubcon', 'subconMargin', 'subconLumpsum', 'priceVendor',
  'vendorPriceMode', 'vendorPriceItems', 'vendorMgmtFee', 'vendorLumpsum', 'vendorPriceFile', 'walletId',
  'isPublic', 'paymentMethod', 'evaluationLevel', 'evalStages', 'evalPeriod', 'evalQuestions', 'documents', 'contactKind',
  'contactEmail', 'contactPhone', 'competency', 'adminNote',
];

// Isian kelas yang boleh diubah saat Freeze: semua isian kelas, termasuk harga
// dan pembayaran (dikonfirmasi user 2026-12-09). Materi dan tes diubah lewat Materi.
const FROZEN_EDIT_FIELDS = [
  'name', 'method', 'startDate', 'endDate', 'location', 'quota', 'price', 'certificates', 'passingGrade', 'trainerIds', 'subconId',
  'contactPerson', 'description', 'specificInfo', 'specificGoal', 'needApproval', 'needBast',
  ...ATTR_FIELDS,
];
// Mengubah salah satu isian ini berarti saldo wallet yang ditahan harus diajukan ulang.
const WALLET_HOLD_FIELDS = ['paymentMethod', 'walletId', 'priceVendor'];
// Jadwal yang ikut terkunci pada kelas selesai yang pembayarannya sudah dipotong.
const PAID_DONE_LOCK = ['startDate', 'endDate', 'noEndDate', 'startTime', 'endTime'];
// Perubahan yang diberitahukan ke peserta terdaftar.
const SCHEDULE_FIELDS = PAID_DONE_LOCK;
const PLACE_FIELDS = ['method', 'location', 'city'];

function toClass(db, draft, courseId, actor, autoName = '') {
  const self = draft.materialMode === 'self';
  const content = draftContent(draft);
  const strip = (x) => (x ? { ...clone(x), editedByVendor: null } : null);
  return {
    id: uid('k'),
    courseId,
    batch: draft.batch || 1,
    name: (draft.name || '').trim() || autoName || `Batch ${draft.batch || 1} · Kelas`,
    method: draft.method,
    startDate: draft.startDate,
    endDate: draft.endDate,
    location: draft.location,
    quota: Number(draft.quota) || 0,
    seatsTaken: 0,
    price: Number(draft.price) || 0,
    certificates: draft.certificates,
    // Template dikunci saat terbit supaya tampilan sertifikat tidak ikut berubah.
    certTemplates: Object.fromEntries(
      (draft.certificates || []).map((type) => {
        const course = db.courses.find((c) => c.id === courseId);
        const vendorId = course?.organizerType === 'vendor' ? course.vendorId : null;
        return [type, resolveTemplate(db.certTemplates || [], draft, type, vendorId)?.id || null];
      }),
    ),
    passingGrade: Number(draft.passingGrade) || 0,
    trainerIds: classTrainerIds(draft),
    subconId: self ? '' : draft.subconId || '',
    contactPerson: draft.contactPerson,
    description: draft.description,
    specificInfo: draft.specificInfo || '',
    specificGoal: draft.specificGoal || '',
    ...Object.fromEntries(ATTR_FIELDS.map((f) => [f, clone(draft[f] ?? null)])),
    needApproval: !!draft.needApproval,
    needBast: !!draft.needBast,
    preTestGraded: false,
    sampleMaterial: false,
    archived: false,
    chapters: self ? content.chapters.map((c) => strip(c)) : [],
    preTest: draft.hasPreTest ? (self ? strip(content.preTest) : { questions: [], durationMinutes: 10 }) : null,
    postTest: draft.hasPostTest
      ? self
        ? { maxAttempts: 3, ...strip(content.postTest) }
        : { questions: [], durationMinutes: 20, maxAttempts: 3 }
      : null,
    contentStatus: self ? 'READY' : 'NOT_STARTED',
    contentSubmittedAt: null,
    contentConfirmedAt: self ? now() : null,
    contentHistory: [
      {
        at: now(),
        actor: 'Sistem',
        action: self
          ? `Materi disusun ${actor} dan disetujui bersama pengajuan`
          : 'Kelas diterbitkan, menunggu materi dari Subcon',
        note: '',
      },
    ],
  };
}

// Kelas berbayar Corporate/Group Wallet: cek semua saldo dulu (sebelum ada
// perubahan data), lalu potong Harga Vendor setelah kelas dibuat.
function precheckWallets(db, sub) {
  const need = {};
  sub.classes
    .filter((d) => ['CW', 'GW', 'EW'].includes(d.paymentMethod))
    .forEach((d) => {
      const w = (db.lmsWallets || []).find((x) => x.id === d.walletId);
      if (!w) fail('Pilih wallet pembayar untuk kelas berbayar Corporate, Group, atau Entitas Wallet.');
      if (w.status !== 'ACTIVE') fail(`Wallet "${w.name}" nonaktif. Pilih wallet lain.`);
      const shut = classPayBlock(db, d);
      if (shut) fail(shut);
      need[w.id] = (need[w.id] || 0) + (Number(d.priceVendor) || 0);
    });
  Object.entries(need).forEach(([id, amount]) => {
    const w = db.lmsWallets.find((x) => x.id === id);
    const avail = walletAvailable(w);
    if (amount > avail) fail(`Saldo tersedia "${w.name}" tidak cukup untuk Harga Vendor (perlu Rp ${amount.toLocaleString('id-ID')}, tersedia Rp ${avail.toLocaleString('id-ID')} setelah dikurangi saldo yang ditahan).`);
  });
}

// Jadwal kelas dalam satu kalimat, untuk notifikasi.
const classWhen = (k) =>
  k.startDate ? `${formatDateRange(k.startDate, k.noEndDate ? null : k.endDate)}${k.startTime ? `, pukul ${k.startTime}${k.endTime && !k.noEndDate ? `–${k.endTime}` : ''}` : ''}` : 'Belajar mandiri';

function publishSubmission(db, sub, actor, by) {
  precheckWallets(db, sub);
  const before = db.classes.length;
  if (sub.type === 'COURSE') {
    const courseId = uid('c');
    db.courses.push({
      id: courseId,
      vendorId: sub.vendorId,
      vendorName: sub.vendorName,
      organizerType: sub.organizerType || 'vendor',
      entityId: sub.targetEntityId,
      archived: false,
      changeLog: [{ at: now(), actor: 'Admin Corpu', by, action: 'Diterbitkan', note: sub.id }],
      status: 'PUBLISHED',
      ...clone(sub.course),
      rating: 0,
      ratingCount: 0,
      enrolledCount: 0,
      publishedAt: now().slice(0, 10),
    });
    sub.classes.forEach((d, i) => db.classes.push(toClass(db, d, courseId, actor, defaultClassName(sub.classes, i, true))));
    sub.courseId = courseId;
  } else {
    const base = db.courses.find((c) => c.id === sub.courseId);
    if (!base) fail('Kursus induk tidak ditemukan.');
    sub.classes.forEach((d) => {
      // Kelas baru di kursus terbit: dihitung bersama kelas yang sudah ada di batch yang sama.
      const all = [...db.classes.filter((k) => k.courseId === base.id && !k.archived), d];
      db.classes.push(toClass(db, d, base.id, actor, defaultClassName(all, all.length - 1, true)));
    });
    base.changeLog = [
      ...(base.changeLog || []),
      { at: now(), actor: 'Admin Corpu', by, action: `Kelas ditambahkan: ${sub.classes.map((d) => d.name).join(', ')}`, note: sub.id },
    ];
  }
  const courseTitle = db.courses.find((c) => c.id === (sub.courseId || db.classes[before]?.courseId))?.title || '';
  db.classes.slice(before).forEach((k) => {
    k.submissionId = sub.id;
  });
  db.classes.slice(before).forEach((k) => {
    chargeClassWallet(db, k, courseTitle, actor);
    autoEnrollTargets(db, k, now());
    const subject = `${courseTitle} · ${k.name}`;
    db.enrollments.filter((e) => e.classId === k.id && e.autoEnrolled).forEach((e) => e.status === 'PENDING_TRAVEL' ? notifyTravelRequest(db, e) : notify(db, { category: 'KURSUS', to: e.userId, title: 'Anda terdaftar di kelas wajib', subject, link: `/belajar/kelas/${e.id}` }));
    if (k.subconId && k.contentStatus !== 'READY') notify(db, { category: 'MATERI', to: `subcon:${k.subconId}`, title: 'Tugas materi baru', subject, link: `/subcon/materi/${k.id}` });
    notifyTrainerChange(db, k, [], classWhen(k));
  });
  sub.status = 'PUBLISHED';
  sub.notes = [];
}

// Admin Corpu membuat sendiri: langsung terbit tanpa review.
export async function publishDirect({ id, by }) {
  await wait();
  return mutate((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub || sub.createdBy === 'vendor') fail('Pengajuan ini harus direview.');
    if (!['DRAFT', 'REVISION'].includes(sub.status)) fail('Sudah diterbitkan.');
    if (isVendorRequest(sub)) fail('Kursus yang diserahkan ke Vendor dikirim sebagai permintaan, tidak diterbitkan langsung.');
    // Draft kelas yang dibuat sebelum kursusnya di-freeze tetap tersimpan, tetapi belum bisa diterbitkan.
    if (classOfFrozenCourse(db, sub)) fail(FROZEN_ADD);
    const missing = missingForSubmission(sub);
    if (missing.total > 0) fail(`Masih ada ${missing.total} isian wajib yang belum lengkap.`);
    publishSubmission(db, sub, 'Admin Corpu', by);
    sub.submittedAt = now();
    sub.updatedAt = now();
    sub.history.push({ at: now(), actor: 'Admin Corpu', by, action: 'Dibuat dan diterbitkan Admin Corpu', note: '' });
    if (sub.organizerType === 'vendor' && sub.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${sub.vendorId}`, title: 'Kelas baru diterbitkan Admin', subject: submissionTitle(sub, db.courses), from: by, link: '/vendor/kursus' });
    return sub.courseId;
  });
}

export async function reviewDecision({ id, action, notes = [], reason = '', reviewer = 'Admin Corpu', by = null, scope = null, fundamental = null }) {
  await wait();
  return mutate((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub) fail('Pengajuan tidak ditemukan.');
    if (sub.status !== 'IN_REVIEW') fail('Pengajuan ini tidak sedang menunggu review.');
    // Menyetujui berarti menerbitkan kelas baru; revisi dan tolak tetap bisa saat Freeze.
    if (!['revise', 'reject'].includes(action) && classOfFrozenCourse(db, sub)) fail(FROZEN_ADD);

    if (action === 'revise') {
      const clean = notes.filter((n) => n.text?.trim());
      if (clean.length === 0) fail('Tulis minimal satu catatan revisi.');
      sub.notes = clean.map((n) => ({
        id: uid('n'),
        section: n.section,
        sectionLabel: n.sectionLabel,
        text: n.text.trim(),
        by: reviewer,
        at: now(),
        resolved: false,
      }));
      sub.status = 'REVISION';
      sub.history.push({
        at: now(),
        actor: 'Admin Corpu',
        action: 'Diminta revisi',
        note: `${clean.length} catatan: ${clean.map((n) => n.sectionLabel).join(', ')}`,
      });
      notify(db, { category: 'PENGAJUAN', to: `vendor:${sub.vendorId}`, title: 'Pengajuan perlu direvisi', subject: submissionTitle(sub, db.courses), from: by || reviewer, link: `/vendor/pengajuan/${sub.id}/ubah` });
    } else if (action === 'reject') {
      if (reason.trim().length < MIN_REASON) fail('Tuliskan alasan penolakan, minimal 10 huruf.');
      sub.status = 'REJECTED';
      sub.history.push({ at: now(), actor: 'Admin Corpu', action: 'Ditolak', note: reason.trim() });
      notify(db, {
        category: 'PENGAJUAN',
        to: `vendor:${sub.vendorId}`,
        title: 'Pengajuan ditolak Admin Corpu',
        subject: submissionTitle(sub, db.courses),
        reason: reason.trim(),
        from: reviewer,
        link: `/vendor/pengajuan/${sub.id}`,
      });
      // Pengajuan dari permintaan Admin: pengaju permintaan ikut diberi tahu.
      const req = (db.courseRequests || []).find((x) => x.id === sub.requestId);
      if (req) notify(db, { category: 'PENGAJUAN', to: requesterId(req), title: req.fromSubcon ? 'Pengajuan Anda ditolak Admin Corpu' : 'Pengajuan dari permintaan Anda ditolak', subject: req.title, reason: reason.trim(), from: reviewer, link: req.fromSubcon ? requestLink(req) : `/crpu/review/${sub.id}` });
    } else if (action === 'publish') {
      // Kelas Fundamental dipilih saat terbit (catatan user 2026-12-03). Dicek
      // lebih dulu supaya terbit tidak setengah jadi bila isiannya salah.
      const fund = fundamental?.classIndexes?.length ? fundamental : null;
      if (fund) {
        if (scope?.kind !== 'admin') fail('Fundamental hanya bisa diatur Admin Corpu.');
        if (!fund.note?.trim()) fail('Tuliskan alasan Fundamental yang tampil ke peserta.');
        if (!fund.due) fail('Isi batas waktu kelas Fundamental.');
        if (fund.due < fund.from) fail('Batas waktu Fundamental harus sesudah hari ini.');
        const own = (db.curation?.fundamental || []).filter((r) => r.ownerEntityId === scope.entityId && !(r.until && r.until < fund.from)).length;
        if (own + fund.classIndexes.length > CURATION_MAX) fail(`Daftar Fundamental paling banyak ${CURATION_MAX} kelas. Sisa ${Math.max(0, CURATION_MAX - own)}.`);
      }
      publishSubmission(db, sub, 'Vendor', by);
      if (fund) {
        const made = db.classes.filter((k) => k.submissionId === sub.id);
        fund.classIndexes.forEach((i) => made[i] && upsertCurationRow(db, scope, 'fundamental', null, { courseId: made[i].courseId, classId: made[i].id, note: fund.note, from: fund.from, due: fund.due }));
      }
      sub.history.push({ at: now(), actor: 'Admin Corpu', by, action: 'Disetujui dan diterbitkan', note: '' });
      notify(db, { category: 'PENGAJUAN', to: `vendor:${sub.vendorId}`, title: 'Pengajuan disetujui dan terbit', subject: submissionTitle(sub, db.courses), from: by || reviewer, link: `/vendor/pengajuan/${sub.id}` });
      const from = (db.courseRequests || []).find((x) => x.id === sub.requestId);
      if (from) notify(db, { category: 'PENGAJUAN', to: requesterId(from), title: from.fromSubcon ? 'Pengajuan Anda terbit dan masuk portofolio' : 'Kursus dari permintaan Anda terbit', subject: from.title, from: sub.vendorName, link: from.fromSubcon ? '/subcon/portofolio' : `/crpu/kursus/${sub.courseId}` });
    } else {
      fail('Aksi tidak dikenal.');
    }
    sub.updatedAt = now();
    return sub.status;
  });
}

// ---------- Ringkasan dasbor ----------

export async function getAdminStats({ scope } = {}) {
  await wait();
  const db = loadDb();
  const subs = db.submissions.filter((s) => submissionVisible(s, scope));
  const byStatus = Object.fromEntries(Object.keys(STATUS).map((k) => [k, 0]));
  subs.forEach((s) => {
    byStatus[s.status] += 1;
  });
  const courses = db.courses.filter((c) => {
    if (c.status !== 'PUBLISHED' || c.archived) return false;
    if (scope?.kind === 'admin') return inScope(scope, c.entityId);
    if (scope?.kind === 'vendor') return c.vendorId === scope.vendorId;
    return true;
  });
  const courseIds = new Set(courses.map((c) => c.id));
  const classes = db.classes.filter((k) => courseIds.has(k.courseId) && !k.archived);
  const admin = scope?.kind === 'admin';
  return {
    total: subs.length,
    byStatus,
    publishedCourses: courseIds.size,
    activeClasses: classes.length,
    // Yang masih di tahap atasan peserta belum menjadi pekerjaan Admin.
    pendingParticipants: db.enrollments.filter(
      (e) => e.status === 'PENDING_APPROVAL' && e.approval?.step !== 'SUPERIOR' && (!admin || inScope(scope, e.approval?.entityId || courseEntity(db, e.courseId))),
    ).length,
    pendingCertificates: admin ? pendingCertificates(db, scope).length : 0,
    pendingTopups: db.topups.filter((t) => t.status === 'PENDING' && !t.approval?.bossId && (!admin || inScope(scope, personById(t.userId).entityId))).length,
    pendingSkills: scope?.kind === 'admin' && isPusatRole(scope.role) ? (db.skillRequests || []).filter((r) => r.status === 'PENDING').length : 0,
    pendingTrainers: db.trainers.filter((t) => t.status === 'PENDING' && trainerVisible(db, t, scope)).length,
    pendingWalletPayments: (db.lmsWallets || [])
      .filter((w) => !admin || inScope(scope, w.entityId))
      .reduce((n, w) => n + w.transactions.filter((t) => t.type === 'DEBIT' && txStatus(t) === 'PENDING').length, 0),
    contentReview: classes.filter((k) => k.contentStatus === 'WAITING_VENDOR').length,
    contentNoSubcon: classes.filter((k) => !k.subconId && k.contentStatus !== 'READY').length,
    contentPending: classes.filter((k) => k.contentStatus !== 'READY').length,
    // Badge menu: Vendor = permintaan menunggu jawaban; Admin = permintaan ditolak Vendor.
    // Tugas Saya Admin: permintaan ditolak Vendor / pengajuannya menunggu review,
    // dan materi kelas yang belum siap padahal kelas mulai dalam 14 hari.
    adminTasks: admin
      ? (db.courseRequests || []).filter((r) => canSeeRequest(scope, r) && ['DECLINED', 'IN_REVIEW'].includes(requestStage(db, r))).length +
        classes.filter((k) => k.contentStatus !== 'READY' && k.startDate && dayjs(k.startDate).startOf('day').diff(dayjs().startOf('day'), 'day') <= 14).length
      : 0,
    // Tugas Saya Vendor: permintaan yang menunggu Vendor (jawab, susun, revisi).
    vendorRequestAction: (db.courseRequests || []).filter((r) => scope?.kind === 'vendor' && canSeeRequest(scope, r) && ['SENT', 'DRAFTING', 'REVISION'].includes(requestStage(db, r))).length,
    openRequests: (db.courseRequests || []).filter((r) => canSeeRequest(scope, r) && (scope?.kind === 'vendor' ? r.status === 'SENT' : r.status === 'DECLINED')).length,
  };
}

// ---------- Peserta ----------

// Kategori satu kursus bagi seorang pekerja: Mandatori, lalu Fundamental, lalu Rekomendasi,
// sisanya General (urutan disetujui user 2026-12-09). Aturannya sama dengan daftar di
// getHomeCatalog: Mandatori = Target Wajib Kelas, penugasan, PICA, atau rumpun dan fungsi
// sama dengan jabatan; Fundamental = ditetapkan Admin Corpu; Rekomendasi = rumpun aspirasi
// atau rumpun jabatan. Kursus yang sudah tidak tayang membaca daftar kurasi tanpa masa berlaku.
function categoryRule(db, userId) {
  const base = learnerPerson(userId);
  const pos = positionOf(userId);
  const person = { ...base, rumpun: pos.rumpun, fungsi: pos.fungsi };
  const aspiration = aspirationOf(userId);
  const aspiredRumpun = [...aspiration.positions.map((p) => p.rumpun), ...aspiration.jobfams];
  const active = Object.fromEntries(['assignment', 'pica', 'fundamental'].map((key) => [key, new Set(curatedFor(db, key, person).map((r) => r.courseId))]));
  const everCurated = (key, id) => (db.curation?.[key] || []).some((r) => r.courseId === id);
  return (id) => {
    const raw = db.courses.find((c) => c.id === id);
    if (!raw) return 'general';
    const c = learnerCourse(db, raw, base);
    const live = raw.status === 'PUBLISHED' && !offCatalog(raw) && c.classes.length > 0;
    const curated = (key) => (live ? active[key].has(id) : everCurated(key, id));
    const rumpun = courseRumpun(c);
    const own = rumpun.includes(person.rumpun);
    if (c.classes.some((k) => k.assignedToMe) || curated('assignment') || (own && courseFunctions(c).includes(person.fungsi)) || curated('pica')) return 'mandatori';
    if (curated('fundamental')) return 'fundamental';
    return own || aspiredRumpun.some((r) => rumpun.includes(r)) ? 'rekomendasi' : 'general';
  };
}

// Kategori beberapa kursus untuk satu pekerja; dipakai Dashboard Tim Saya (kursus bawahan).
export async function getCourseCategories({ userId, courseIds = [] }) {
  await wait();
  const of = categoryRule(loadDb(), userId);
  return Object.fromEntries([...new Set(courseIds)].map((id) => [id, of(id)]));
}

// Kategori kursus di beranda peserta. Daftar kurasi (highlight, wajib,
// fundamental, rekomendasi) disimpan di db.curation; Terpopuler, Terbaru, dan
// Segera mulai dihitung dari katalog.
export async function getHomeCatalog() {
  await wait();
  const db = ensureQubisa();
  const today = dayjs().format('YYYY-MM-DD');
  const published = db.courses
    .filter((c) => c.status === 'PUBLISHED' && !offCatalog(c))
    .map((c) => learnerCourse(db, c, learnerPerson()))
    .filter((c) => c.classes.length > 0);
  const byId = Object.fromEntries(published.map((c) => [c.id, c]));
  const person = { ...learnerPerson(), rumpun: positionOf(learner().id).rumpun, fungsi: positionOf(learner().id).fungsi };
  const lists = Object.fromEntries(
    CURATION_LISTS.map(({ key }) => [
      key,
      curatedFor(db, key, person)
        .filter((r) => byId[r.courseId])
        .map(({ courseId, ...r }) => ({ ...r, course: byId[courseId] })),
    ]),
  );
  // Penugasan: kelas yang menargetkan peserta ini (Target Wajib Kelas) di depan.
  const assigned = published
    // Kelas target yang belum berakhir didahulukan, supaya keterangannya
    // tidak menunjuk batch yang sudah lewat.
    .map((course) => {
      const mine = course.classes.filter((x) => x.assignedToMe);
      return { course, k: mine.find((x) => !x.endDate || x.endDate >= today) || mine[0] };
    })
    .filter((x) => x.k)
    .map(({ course, k }) => ({ course, note: `Target wajib: ${k.name}${k.startDate ? ` · mulai ${dayjs(k.startDate).format('D MMM YYYY')}` : ''}` }));
  const assignedIds = new Set(assigned.map((x) => x.course.id));
  lists.assignment = [...assigned, ...(lists.assignment || []).filter((x) => !assignedIds.has(x.course.id))];
  // MOM rapat 2026-12-01, dihitung otomatis dari posisi pekerja:
  // Wajib sesuai jabatan = rumpun dan fungsi kursus sama dengan pekerja;
  // Rekomendasi = aspirasi karier dari profil TMS (catatan user 2026-12-03),
  // lalu rumpun sama, fungsi berbeda. Aspirasi jabatan hanya menyimpan rumpun,
  // jadi dicocokkan per rumpun jabatan yang diaspirasikan.
  const sameRumpun = published.filter((c) => courseRumpun(c).includes(person.rumpun));
  const sameFn = (c) => courseFunctions(c).includes(person.fungsi);
  lists.mandatory = sameRumpun.filter(sameFn).map((course) => ({ course, note: `Fungsi ${person.fungsi}` }));
  const taken = new Set(lists.mandatory.map((x) => x.course.id));
  const aspiration = aspirationOf(learner().id);
  const aspired = [
    ...aspiration.positions.map((p) => ({ rumpun: p.rumpun, note: `Aspirasi ${p.type}: ${p.title}` })),
    ...aspiration.jobfams.map((r) => ({ rumpun: r, note: `Aspirasi rumpun ${r}` })),
  ];
  const fromAspiration = aspired.flatMap((a) => published.filter((c) => courseRumpun(c).includes(a.rumpun) && !taken.has(c.id) && taken.add(c.id)).map((course) => ({ course, note: a.note })));
  lists.recommended = [
    ...fromAspiration,
    ...sameRumpun
      .filter((c) => !sameFn(c) && !taken.has(c.id))
      .map((course) => ({ course, note: `Rumpun ${person.rumpun}${courseFunctions(course).length ? ` · fungsi ${courseFunctions(course).join(', ')}` : ''}` })),
  ];
  // Kursus yang pernah diambil tetapi sudah tidak tayang (mis. diarsipkan) tidak ada di daftar
  // di atas. Kategorinya dihitung dengan aturan yang sama (categoryRule) supaya grafik
  // "Kursus per kategori" tidak menaruh semuanya di General (catatan user 2026-12-09).
  const pastOf = categoryRule(db, learner().id);
  lists.pastCategory = Object.fromEntries([...new Set(db.enrollments.filter((e) => e.userId === learner().id && !byId[e.courseId]).map((e) => e.courseId))].map((id) => [id, pastOf(id)]));
  lists.popular = [...published]
    .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.enrolledCount || 0) - (a.enrolledCount || 0))
    .slice(0, 8)
    .map((course) => ({ course, note: course.ratingCount ? `Rating ${course.rating} dari ${course.ratingCount} ulasan` : '' }));
  lists.newest = [...published]
    .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''))
    .slice(0, 8)
    .map((course) => ({ course, note: course.publishedAt ? `Terbit ${dayjs(course.publishedAt).format('D MMM YYYY')}` : '' }));
  lists.soon = published
    .map((course) => {
      const next = course.classes
        .filter((k) => k.startDate && k.startDate >= today)
        .sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
      return next ? { course, next } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.next.startDate.localeCompare(b.next.startDate))
    .slice(0, 8)
    .map(({ course, next }) => ({ course, note: `${next.name} mulai ${dayjs(next.startDate).format('D MMM YYYY')}` }));
  return clone(lists);
}

const REQUEST_MIN_TITLE = 5;

// ---------- Permintaan kursus Admin Corpu → Vendor (Fase 3, catatan user no. 11) ----------
// Admin Corpu (pengelola unit) meminta kursus ke Vendor. Vendor menerima
// (draft pengajuan otomatis terisi dari permintaan) atau menolak dengan alasan.
// Status lanjutan mengikuti pengajuan yang dibuat Vendor.
// Bentuk produk: tb_lms_v3_course_request (docs/teknis/05).
export const REQUEST_STAGE = {
  SENT: { label: 'Menunggu Vendor', color: 'yellow', waiting: 'Vendor', next: 'Vendor menerima atau menolak permintaan.' },
  DRAFTING: { label: 'Vendor menyusun pengajuan', color: 'blue', waiting: 'Vendor', next: 'Vendor melengkapi pengajuan lalu mengirim ke Admin Corpu.' },
  IN_REVIEW: { label: 'Menunggu review Admin Corpu', color: 'violet', waiting: 'Admin Corpu', next: 'Admin Corpu memeriksa pengajuan dari permintaan ini.' },
  REVISION: { label: 'Direvisi Vendor', color: 'orange', waiting: 'Vendor', next: 'Vendor memperbaiki pengajuan sesuai catatan.' },
  FULFILLED: { label: 'Kursus terbit', color: 'teal', waiting: 'Tidak ada', next: 'Kursus sudah tampil di katalog.' },
  SUB_REJECTED: { label: 'Pengajuan ditolak', color: 'red', waiting: 'Admin Corpu', next: 'Buat permintaan baru bila kebutuhan masih ada.' },
  DECLINED: { label: 'Ditolak Vendor', color: 'red', waiting: 'Admin Corpu', next: 'Kirim permintaan ke Vendor lain bila masih dibutuhkan.' },
  CANCELLED: { label: 'Dibatalkan', color: 'gray', waiting: 'Tidak ada', next: 'Permintaan ditutup.' },
};

function requestStage(db, r) {
  if (r.status !== 'ACCEPTED') return r.status;
  const sub = db.submissions.find((x) => x.id === r.submissionId);
  if (!sub) return 'DRAFTING';
  return { DRAFT: 'DRAFTING', IN_REVIEW: 'IN_REVIEW', REVISION: 'REVISION', PUBLISHED: 'FULFILLED', REJECTED: 'SUB_REJECTED' }[sub.status] || 'DRAFTING';
}

function requestView(db, r) {
  const stage = requestStage(db, r);
  const sub = r.submissionId ? db.submissions.find((x) => x.id === r.submissionId) : null;
  return { ...r, stage, stageInfo: REQUEST_STAGE[stage] || REQUEST_STAGE.CANCELLED, submissionStatus: sub?.status || null, courseId: sub?.courseId || null };
}

// Usulan Subcon baru terlihat Admin setelah Vendor menerimanya.
export const canSeeRequest = (scope, r) =>
  scope?.kind === 'vendor' ? r.vendorId === scope.vendorId && r.status !== 'DRAFT' : scope?.kind === 'subcon' ? r.fromSubcon?.id === scope.subconId : scope?.kind === 'admin' ? inScope(scope, r.entityId) && (!r.fromSubcon || r.status === 'ACCEPTED') : false;

export async function getCourseRequests({ scope } = {}) {
  await wait();
  const db = loadDb();
  return clone(
    (db.courseRequests || [])
      .filter((r) => canSeeRequest(scope, r))
      .map((r) => requestView(db, r))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export async function createCourseRequest({ scope, title, category, need, objective, targetNote = '', expectedDate = null, vendorId }) {
  await wait();
  if (scope?.kind !== 'admin') fail('Permintaan kursus hanya bisa dibuat Admin Corpu.');
  return mutate((db) => {
    const t = (title || '').trim();
    if (t.length < REQUEST_MIN_TITLE) fail('Tulis judul kursus yang diminta, minimal 5 huruf.');
    if (!category) fail('Pilih rumpun jabatan.');
    if (!(need || '').trim()) fail('Tuliskan kebutuhan dan alasan permintaan.');
    if (!(objective || '').trim()) fail('Tuliskan tujuan kursus.');
    const vendor = (db.vendors || []).find((v) => v.id === vendorId);
    if (!vendor) fail('Pilih Vendor tujuan.');
    if (vendor.status !== 'ACTIVE') fail(vendor.status === 'FREEZE' ? 'Vendor ini sedang dibekukan (Freeze) dan belum bisa menerima permintaan.' : 'Vendor ini nonaktif.');
    const req = {
      id: uid('rq'),
      title: t,
      category,
      need: need.trim(),
      objective: objective.trim(),
      targetNote: targetNote.trim(),
      expectedDate,
      vendorId: vendor.id,
      vendorName: vendor.name,
      requesterRole: scope.role,
      requesterName: USERS[scope.role]?.name || USERS.crpu.name,
      entityId: scope.entityId || USERS.crpu.entityId,
      status: 'SENT',
      declineReason: '',
      submissionId: null,
      createdAt: now(),
      history: [{ at: now(), actor: 'Admin Corpu', action: `Permintaan dikirim ke ${vendor.name}`, note: '' }],
    };
    db.courseRequests = [req, ...(db.courseRequests || [])];
    notify(db, { category: 'PENGAJUAN', to: `vendor:${req.vendorId}`, title: 'Permintaan kursus baru', subject: req.title, from: req.requesterName, link: `/vendor/tugas?permintaan=${req.id}` });
    return req.id;
  });
}

// Draft kursus Admin dengan penyelenggara Vendor → permintaan kursus lengkap
// (data kursus dan kelas). Draft Admin diganti oleh permintaan ini.
export async function sendDraftAsRequest({ scope, id }) {
  await wait();
  if (scope?.kind !== 'admin') fail('Permintaan kursus hanya bisa dibuat Admin Corpu.');
  return mutate((db) => {
    const sub = db.submissions.find((s) => s.id === id);
    if (!sub || sub.status !== 'DRAFT' || !isVendorRequest(sub) || !inScope(scope, sub.targetEntityId)) fail('Draft kursus tidak ditemukan.');
    const missing = missingForSubmission(sub);
    if (missing.total > 0) fail(`Masih ada ${missing.total} isian wajib yang belum lengkap.`);
    const vendor = vendorOf(db, sub.vendorId);
    if (vendor?.status !== 'ACTIVE') fail('Vendor ini sedang tidak aktif. Pilih Vendor lain.');
    const classes = sub.classes.map(requestClass);
    // Tagihan mengikuti entitas peminta (MOM rapat 2026-12-01): wallet CW/GW
    // harus milik entitas Admin yang meminta; Target Wajib Kelas boleh lintas entitas.
    classes.forEach((c) => {
      if (!['CW', 'GW', 'EW'].includes(c.paymentMethod)) return;
      const w = (db.lmsWallets || []).find((x) => x.id === c.walletId);
      if (!w || w.entityId !== scope.entityId) fail(`Wallet pembayar harus milik entitas Anda (${entityName(scope.entityId)}), karena tagihan permintaan mengikuti peminta.`);
      c.payerEntityId = w.entityId;
      c.payerLabel = `${w.name} · ${entityName(w.entityId)}`;
    });
    const req = {
      id: uid('rq'),
      title: sub.course.title.trim(),
      category: sub.course.category,
      need: sub.course.fundamental,
      objective: sub.course.objective,
      targetNote: `${classes.length} batch · maksimum ${classes.reduce((n, c) => n + (Number(c.quota) || 0), 0)} peserta`,
      expectedDate: classes.map((c) => c.startDate).sort()[0],
      course: sub.course,
      classes,
      vendorId: vendor.id,
      vendorName: vendor.name,
      requesterRole: scope.role,
      requesterName: USERS[scope.role]?.name || USERS.crpu.name,
      entityId: sub.targetEntityId,
      status: 'SENT',
      declineReason: '',
      submissionId: null,
      createdAt: now(),
      history: [{ at: now(), actor: 'Admin Corpu', action: `Permintaan dikirim ke ${vendor.name}`, note: '' }],
    };
    db.courseRequests = [req, ...(db.courseRequests || [])];
    notify(db, { category: 'PENGAJUAN', to: `vendor:${req.vendorId}`, title: 'Permintaan kursus baru', subject: req.title, from: req.requesterName, link: `/vendor/tugas?permintaan=${req.id}` });
    db.submissions = db.submissions.filter((s) => s.id !== id);
    return req.id;
  });
}

// Permintaan lengkap yang ditolak/dibatalkan: data yang sama dibuka lagi sebagai
// draft Admin untuk dikirim ke Vendor lain (atau dikerjakan Corpu sendiri).
export async function reopenRequestAsDraft({ scope, id, by = null }) {
  const r = (loadDb().courseRequests || []).find((x) => x.id === id);
  if (!r?.course || scope?.kind !== 'admin' || !canSeeRequest(scope, r)) fail('Permintaan tidak ditemukan.');
  if (!['DECLINED', 'CANCELLED'].includes(r.status)) fail('Permintaan ini masih berjalan.');
  const subId = await createSubmission({ type: 'COURSE', actor: 'admin', adminRole: scope.role, entityId: r.entityId, prefill: clone(r.course), prefillClasses: r.classes, by });
  await saveSubmissionDraft({ id: subId, meta: { organizerType: 'vendor', vendorId: null } });
  return subId;
}

export async function cancelCourseRequest({ scope, id }) {
  await wait();
  return mutate((db) => {
    const r = (db.courseRequests || []).find((x) => x.id === id);
    if (!r || !canSeeRequest(scope, r) || scope.kind !== 'admin') fail('Permintaan tidak ditemukan.');
    if (r.status !== 'SENT') fail('Hanya permintaan yang belum dijawab Vendor yang bisa dibatalkan.');
    r.status = 'CANCELLED';
    r.history.push({ at: now(), actor: 'Admin Corpu', action: 'Permintaan dibatalkan', note: '' });
    notify(db, { category: 'PENGAJUAN', to: `vendor:${r.vendorId}`, title: 'Permintaan kursus dibatalkan Admin', subject: r.title, from: r.requesterName, link: `/vendor/tugas?permintaan=${r.id}` });
    return true;
  });
}

// Vendor menjawab permintaan. Terima: draft pengajuan dibuat dan terisi.
export async function respondCourseRequest({ scope, id, accept, reason = '', by = null }) {
  await wait();
  const db0 = loadDb();
  const r0 = (db0.courseRequests || []).find((x) => x.id === id);
  if (!r0 || scope?.kind !== 'vendor' || r0.vendorId !== scope.vendorId) fail('Permintaan tidak ditemukan.');
  if (r0.status !== 'SENT') fail('Permintaan ini sudah dijawab.');
  if (accept) assertVendorCanStartNew(vendorOf(db0, r0.vendorId), 'menerima permintaan kursus');
  if (!accept) {
    if ((reason || '').trim().length < MIN_REASON) fail('Tuliskan alasan penolakan, minimal 10 huruf.');
    return mutate((db) => {
      const r = db.courseRequests.find((x) => x.id === id);
      r.status = 'DECLINED';
      r.declineReason = reason.trim();
      r.decidedAt = now();
      r.history.push({ at: now(), actor: 'Vendor', by: by || activeName('vendor'), action: r.fromSubcon ? 'Dikembalikan ke Subcon untuk diperbaiki' : 'Permintaan ditolak', note: reason.trim() });
      notifyRequester(db, r, reason.trim(), r.vendorName);
      return null;
    });
  }
  // Pengajuan Subcon: kelas-kelasnya menjadi batch draft, Subcon penyusun materi.
  if (r0.fromSubcon && r0.kind) {
    const fromSubcon = (x, base) => ({ ...base, key: uid('dk'), name: x.className, description: x.description, specificInfo: x.info, specificGoal: x.goal, priceSubcon: String(x.price), materialMode: 'subcon', subconId: r0.fromSubcon.id, chapters: [], preTest: null, postTest: null, fromPortfolio: x.id });
    const items = r0.subconClasses || [];
    if (r0.kind === 'CLASS') {
      const subId = await createSubmission({ type: 'CLASS', courseId: r0.courseId, actor: 'vendor', vendorId: r0.vendorId, requestId: id, by });
      mutate((db) => {
        const sub = db.submissions.find((x) => x.id === subId);
        const base = sub.classes[0];
        sub.classes = items.map((x, i) => fromSubcon(x, { ...base, batch: base.batch + i }));
      });
      return subId;
    }
    return createSubmission({ type: 'COURSE', actor: 'vendor', vendorId: r0.vendorId, prefill: { title: r0.title, category: r0.category, description: r0.description, objective: r0.objective }, prefillClasses: items.map((x, i) => fromSubcon(x, emptyClass(i + 1))), requestId: id, by });
  }
  const subId = await createSubmission({
    type: 'COURSE',
    actor: 'vendor',
    vendorId: r0.vendorId,
    prefill: r0.course ? clone(r0.course) : { title: r0.title, category: r0.category, fundamental: r0.need, objective: r0.objective },
    prefillClasses: r0.classes || (r0.fromSubcon ? [{ ...emptyClass(1), materialMode: 'subcon', subconId: r0.fromSubcon.id }] : null),
    entityId: r0.course ? r0.entityId : null,
    requestId: id,
    by,
  });
  return subId;
}

function enrichEnrollment(db, e) {
  const cls = db.classes.find((k) => k.id === e.classId);
  const course = db.courses.find((c) => c.id === e.courseId);
  return { ...e, cls, course };
}

export async function getMyEnrollments(userId = learner().id) {
  await wait();
  const db = ensureQubisa();
  return clone(
    db.enrollments
      .filter((e) => e.userId === userId)
      .map((e) => enrichEnrollment(db, e))
      .sort((a, b) => b.enrolledAt.localeCompare(a.enrolledAt)),
  );
}

export async function getEnrollment(id) {
  await wait();
  ensureGrading();
  const db = loadDb();
  const e = db.enrollments.find((x) => x.id === id);
  if (!e) fail('Data belajar tidak ditemukan.');
  return clone(enrichEnrollment(db, e));
}

export async function getWallets(userId = learner().id) {
  await wait();
  const db = loadDb();
  return clone({
    wallets: db.wallets[userId] || {},
    topups: db.topups.filter((t) => t.userId === userId),
    // Riwayat Individual Wallet, bentuknya mengikuti tb_lms_transaction
    // (action addition/reduction, kursus, kelas, tanggal).
    transactions: (db.walletTx || []).filter((t) => t.userId === userId).sort((a, b) => a.at.localeCompare(b.at)),
    policy: iwPolicyView(db),
  });
}

export async function enroll({ classId, payWith, userId = learner().id }) {
  await wait(250);
  return mutate((db) => {
    const cls = db.classes.find((k) => k.id === classId);
    if (!cls) fail('Kelas tidak ditemukan.');
    if (cls.archived || db.courses.find((c) => c.id === cls.courseId)?.archived) fail('Kelas ini sudah tidak dibuka.');
    if (cls.frozen || db.courses.find((c) => c.id === cls.courseId)?.frozen) fail('Pendaftaran kelas ini sedang ditutup sementara.');
    if (db.enrollments.some((e) => e.userId === userId && e.classId === classId && !['REJECTED', 'CANCELLED'].includes(e.status))) {
      fail('Anda sudah terdaftar di kelas ini.');
    }
    const person = learnerPerson(userId);
    const assigned = isTargeted(cls, person);
    // Kursus penugasan = Corporate Wallet (MOM rapat 2026-12-01): hanya peserta
    // Target Wajib Kelas. Pegawai lain boleh melihatnya bila akses publik Ya.
    if (!assigned && cls.paymentMethod === 'CW') fail('Kelas ini khusus peserta penugasan (Target Wajib Kelas), jadi tidak bisa dibeli atau diikuti pegawai lain.');
    const sale = salesState(cls);
    if (sale === 'CANCELLED') fail('Kelas ini dibatalkan karena peserta kurang dari minimum.');
    if (sale === 'CLOSED') fail('Penjualan kelas ini sudah ditutup.');
    if (classFull(cls)) fail('Kuota kelas sudah penuh.');
    if (!classOpenTo(cls, person)) fail('Kelas ini hanya untuk pegawai yang termasuk Target Wajib Kelas.');
    // Entitas Wallet hanya berlaku untuk entitas pemiliknya (keputusan user 2026-12-15).
    const ownerEntity = entityWalletBlock(db, cls, person);
    if (ownerEntity) fail(`Kelas ini dibayar Entitas Wallet ${ownerEntity}, jadi hanya untuk pegawai entitas itu.`);
    // Corporate/Group/Entitas Wallet menanggung semua peserta, termasuk di luar wajib kelas.
    const companyPaid = ['CW', 'GW', 'EW'].includes(cls.paymentMethod);
    // Group Wallet: penyetuju wallet lalu Admin Corpu. Entitas Wallet: atasan peserta lalu Admin Corpu entitas.
    const route = enrollApproval(db, cls, userId);
    const outside = !!route;
    // Tutup buku: kelas gratis tetap terbuka.
    const shut = companyPaid || cls.price > 0 ? closingBlock(db, companyPaid ? ['PURCHASE'] : ['PURCHASE', 'IW'], 'pendaftaran kelas berbayar') : null;
    if (shut) fail(shut);
    if (cls.price > 0 && !companyPaid) {
      const wallet = db.wallets[userId]?.[payWith];
      if (!wallet || payWith !== 'personal') fail('Kelas Individual Wallet dibayar dari wallet pribadi.');
      if (wallet.balance < cls.price) fail('Saldo wallet tidak cukup.');
      wallet.balance -= cls.price;
      const paidCourse = db.courses.find((c) => c.id === cls.courseId);
      if (!db.walletTx) db.walletTx = [];
      db.walletTx.push({
        id: uid('wt'),
        userId,
        wallet: payWith,
        action: 'reduction',
        amount: cls.price,
        at: now(),
        note: 'Pembelian kursus',
        year: budgetYear(db),
        courseId: cls.courseId,
        courseTitle: paidCourse?.title || '',
        classId: cls.id,
        className: cls.name,
      });
    }
    cls.seatsTaken += 1;
    const course = db.courses.find((c) => c.id === cls.courseId);
    if (course) course.enrolledCount = (course.enrolledCount || 0) + 1;
    const enrollment = {
      id: uid('e'),
      userId,
      courseId: cls.courseId,
      classId,
      status: outside ? 'PENDING_APPROVAL' : 'ONGOING',
      ...(route ? { approval: withoutTo(route) } : {}),
      paidWith: companyPaid ? cls.paymentMethod : cls.price > 0 ? payWith : null,
      pricePaid: companyPaid ? 0 : cls.price,
      assigned,
      enrolledAt: now(),
      completedAt: null,
      learningSeconds: 0,
      progress: { preTest: null, chapters: {}, postTest: null, evaluation: null },
      certificates: [],
    };
    db.enrollments.push(enrollment);
    // Kelas Qubisa: peserta langsung didaftarkan dan ditagihkan ke Qubisa (keputusan user 2026-12-10).
    qubisaOnEnroll(db, enrollment, cls);
    const title = course?.title || '';
    // Peserta wajib yang mendaftar lagi setelah ditolak atasan: izin diminta ulang.
    if (!outside && requestTravel(db, enrollment, cls)) return clone(enrollment);
    if (outside) {
      notify(db, { category: 'KURSUS', to: route?.to || `admin:${course?.entityId}`, title: route?.bossId ? 'Bawahan mengajukan pendaftaran kelas' : 'Pendaftaran menunggu persetujuan', subject: `${person.name || ''} · ${title}${route ? ` · ${route.label}` : ''}`, link: route?.bossId ? '/tim?tab=pendaftaran' : '/crpu/persetujuan#pendaftaran' });
    }
    else notify(db, { category: 'KURSUS', to: userId, title: enrollment.pricePaid ? 'Pembelian kursus berhasil' : 'Pendaftaran kursus berhasil', subject: title, link: `/belajar/kelas/${enrollment.id}` });
    return clone(enrollment);
  });
}

export async function requestTopup({ wallet, amount, note, userId = learner().id }) {
  await wait();
  return mutate((db) => {
    if (!amount || amount <= 0) fail('Isi jumlah top up.');
    if (wallet !== 'personal') fail('Top up hanya bisa diajukan untuk Individual Wallet.');
    const shut = closingBlock(db, ['IW'], 'permintaan top up');
    if (shut) fail(shut);
    const t = {
      id: uid('t'),
      userId,
      userName: personById(userId).name,
      entityId: personById(userId).entityId,
      wallet,
      walletLabel: db.wallets[userId]?.[wallet]?.label || wallet,
      amount,
      note: note || '',
      status: 'PENDING',
      at: now(),
      year: budgetYear(db),
      // Dua tahap: DH/GH atau atasan, lalu Admin Corpu Pusat atau entitas.
      approval: topupApproval(personById(userId)),
    };
    db.topups.push(t);
    notify(db, { category: 'WALLET', to: t.approval.bossId || `admin:${t.entityId}`, title: 'Permintaan top up', subject: `${t.userName} · Rp ${Number(amount).toLocaleString('id-ID')}`, link: t.approval.bossId ? '/tim?tab=topup' : '/crpu/persetujuan#topup' });
    return clone(t);
  });
}

// Diekspor untuk penilaian essay/unggah file (gradingApi.js): kelas baru dinyatakan
// selesai dan sertifikat baru terbit setelah jawaban yang menentukan kelulusan dinilai.
export function finishIfReady(db, enr) {
  const cls = db.classes.find((k) => k.id === enr.classId);
  const p = enr.progress;
  const chaptersDone = cls.chapters.every((c) => p.chapters[c.id]);
  const testsDone = (!cls.preTest || p.preTest) && (!cls.postTest || p.postTest);
  const waitingGrade = gradedTests(cls).some((t) => p[t]?.review === 'WAITING');
  if (enr.status === 'ONGOING' && chaptersDone && testsDone && p.evaluation && !waitingGrade) {
    enr.status = 'COMPLETED';
    enr.completedAt = now();
    notify(db, { category: 'KURSUS', to: enr.userId, title: 'Kursus selesai', subject: db.courses.find((c) => c.id === enr.courseId)?.title || '', link: `/belajar/kelas/${enr.id}` });
  }
  if (enr.status !== 'COMPLETED') return;
  const course = db.courses.find((c) => c.id === enr.courseId);
  const vendorId = course?.organizerType === 'vendor' ? course.vendorId : null;
  const issue = (type, code) => {
    if (!cls.certificates.includes(type) || enr.certificates.some((c) => c.type === type)) return;
    db.counters.certificate += 1;
    // Versi desain dikunci saat terbit; perubahan template berikutnya tidak memengaruhinya.
    const tpl = resolveTemplate(db.certTemplates || [], cls, type, vendorId);
    enr.certificates.push({
      type,
      number: `SERT/${code}/2026/${String(db.counters.certificate).padStart(5, '0')}`,
      issuedAt: now(),
      templateVersionId: tpl?.versionId || null,
    });
  };
  const before = enr.certificates.length;
  issue('attendance', 'KH');
  const passedAll = gradedTests(cls).every((t) => p[t]?.passed);
  if (passedAll) issue('completion', 'KL');
  if (enr.certificates.length > before) notify(db, { category: 'SERTIFIKAT', to: enr.userId, title: 'Sertifikat terbit', subject: course?.title || '', link: '/belajar/perkembangan?tab=sertifikat' });
}

function getOwnEnrollment(db, id) {
  const enr = db.enrollments.find((e) => e.id === id);
  if (!enr) fail('Data belajar tidak ditemukan.');
  if (enr.status === 'PENDING_APPROVAL') fail('Pendaftaran masih menunggu persetujuan Admin CRPU.');
  if (enr.status === 'PENDING_TRAVEL') fail('Menunggu izin perjalanan dinas dari atasan.');
  if (enr.status === 'REJECTED') fail('Pendaftaran ini ditolak.');
  return enr;
}

// Jawaban disimpan per percobaan (gradingData.js). Tes yang memuat essay atau
// unggah file berpoin berstatus "Menunggu penilaian": soal pilihan dinilai
// otomatis, nilai akhir dan kelulusan ditentukan setelah Vendor atau Admin Corpu
// menilai. Pre-test yang menunggu penilaian tidak mengunci chapter.
export async function submitPreTest({ enrollmentId, answers, files }) {
  await wait();
  ensureGrading();
  return mutate((db) => {
    const enr = getOwnEnrollment(db, enrollmentId);
    const cls = db.classes.find((k) => k.id === enr.classId);
    if (enr.progress.preTest) fail('Pre-test sudah dikerjakan.');
    const course = db.courses.find((c) => c.id === enr.courseId);
    recordSubmission(db, { enr, cls, course, test: 'preTest', answers, files });
    return clone(applyTestProgress(db, enr, cls, 'preTest'));
  });
}

// Learning Hours bertambah tiap chapter selesai, sebesar LH chapter itu.
export async function completeChapter({ enrollmentId, chapterId }) {
  await wait();
  return mutate((db) => {
    const enr = getOwnEnrollment(db, enrollmentId);
    const cls = db.classes.find((k) => k.id === enr.classId);
    const ch = cls.chapters.find((c) => c.id === chapterId);
    if (!ch) fail('Chapter tidak ditemukan.');
    if (cls.preTest && !enr.progress.preTest) fail('Kerjakan pre-test terlebih dulu.');
    const idx = cls.chapters.findIndex((c) => c.id === chapterId);
    const prevDone = cls.chapters.slice(0, idx).every((c) => enr.progress.chapters[c.id]);
    if (!prevDone) fail('Selesaikan chapter sebelumnya terlebih dulu.');
    if (enr.progress.chapters[chapterId]) return { added: 0, total: enr.learningSeconds };
    enr.progress.chapters[chapterId] = { at: now() };
    const added = ch.minutes * 60;
    enr.learningSeconds += added;
    return { added, total: enr.learningSeconds };
  });
}

export async function submitPostTest({ enrollmentId, answers, files }) {
  await wait();
  ensureGrading();
  return mutate((db) => {
    const enr = getOwnEnrollment(db, enrollmentId);
    const cls = db.classes.find((k) => k.id === enr.classId);
    const allChapters = cls.chapters.every((c) => enr.progress.chapters[c.id]);
    if (!allChapters) fail('Selesaikan semua chapter terlebih dulu.');
    const prev = enr.progress.postTest;
    const max = cls.postTest.maxAttempts || 1;
    if (prev?.passed) fail('Post-test sudah lulus.');
    if (prev?.review === 'WAITING') fail('Jawaban post-test Anda masih menunggu penilaian. Tunggu nilainya keluar sebelum mengulang.');
    if ((prev?.attempts || 0) >= max) fail('Kesempatan mengerjakan post-test sudah habis.');
    const course = db.courses.find((c) => c.id === enr.courseId);
    recordSubmission(db, { enr, cls, course, test: 'postTest', answers, files });
    const result = applyTestProgress(db, enr, cls, 'postTest');
    const title = result.review === 'WAITING' ? 'Post-test terkirim, menunggu penilaian' : result.passed ? `Post-test lulus, nilai ${result.score}` : `Post-test belum lulus, nilai ${result.lastScore}`;
    notify(db, { category: 'KURSUS', to: enr.userId, title, subject: course?.title || '', link: `/belajar/kelas/${enr.id}` });
    finishIfReady(db, enr);
    return clone(enr.progress.postTest);
  });
}

export async function submitEvaluation({ enrollmentId, rating, review, l1 }) {
  await wait();
  return mutate((db) => {
    const enr = getOwnEnrollment(db, enrollmentId);
    if (!rating) fail('Beri rating bintang terlebih dulu.');
    if (!l1 || Object.values(l1).some((v) => !v)) fail('Lengkapi semua pertanyaan evaluasi.');
    enr.progress.evaluation = { rating, review: review || '', l1, at: now() };
    const course = db.courses.find((c) => c.id === enr.courseId);
    if (course) {
      const total = (course.rating || 0) * (course.ratingCount || 0) + rating;
      course.ratingCount = (course.ratingCount || 0) + 1;
      course.rating = Math.round((total / course.ratingCount) * 10) / 10;
    }
    finishIfReady(db, enr);
    return clone(enr);
  });
}

const approvedExternal = (db, userId) =>
  (db.certRecords || []).filter((r) => r.source === 'EKSTERNAL' && r.verification === 'VERIFIED' && r.ownerId === userId && r.learningHours > 0);

export async function getAchievements(userId = learner().id) {
  await wait();
  const db = loadDb();
  const mine = db.enrollments.filter((e) => e.userId === userId).map((e) => enrichEnrollment(db, e));
  // LH = belajar di LMS + sertifikat luar LMS yang sudah disetujui Admin, pada tahun terbitnya.
  const externalCerts = approvedExternal(db, userId).filter((r) => dayjs(r.issuedAt).isSame(dayjs(), 'year'));
  const externalSeconds = externalCerts.reduce((s, r) => s + r.learningHours * 3600, 0);
  // Hanya jam belajar tahun berjalan (sama dengan lhByMonth di growth.js): chapter dihitung
  // pada tahun selesainya, sisa waktu (mis. tes) pada tahun pendaftaran.
  const year = dayjs().year();
  const yearSeconds = (e) => {
    if (['REJECTED', 'CANCELLED'].includes(e.status)) return 0;
    let counted = 0;
    let inYear = 0;
    Object.entries(e.progress?.chapters || {}).forEach(([id, v]) => {
      const ch = (e.cls?.chapters || []).find((c) => c.id === id);
      if (!ch || !v?.at) return;
      counted += ch.minutes * 60;
      if (dayjs(v.at).year() === year) inYear += ch.minutes * 60;
    });
    const rest = (e.learningSeconds || 0) - counted;
    return inYear + (rest > 0 && dayjs(e.enrolledAt).year() === year ? rest : 0);
  };
  const totalSeconds = mine.reduce((s, e) => s + yearSeconds(e), 0) + externalSeconds;
  const certificates = mine.flatMap((e) =>
    e.certificates.map((c) => ({
      ...c,
      enrollmentId: e.id,
      courseTitle: e.course.title,
      className: e.cls.name,
      cover: e.course.cover,
    })),
  );
  const ranking = [
    ...db.leaderboard,
    { name: learner().name, nipp: learner().nipp, title: learner().title, org: learner().org, seconds: totalSeconds, me: true },
  ]
    .sort((a, b) => b.seconds - a.seconds)
    .map((r, i) => ({ ...r, rank: i + 1 }));
  const history = mine
    .filter((e) => e.learningSeconds > 0)
    .map((e) => ({
      enrollmentId: e.id,
      courseTitle: e.course.title,
      className: e.cls.name,
      seconds: e.learningSeconds,
      status: e.status,
      chaptersDone: Object.keys(e.progress.chapters).length,
      chaptersTotal: e.cls.chapters.length,
    }));
  const pendingCerts = mine
    .filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status))
    .flatMap((e) =>
      certificateStatus(e, e.cls)
        .filter((c) => !c.earned)
        .map((c) => ({ ...c, enrollmentId: e.id, courseTitle: e.course.title })),
    );
  return clone({ totalSeconds, externalSeconds, externalCount: externalCerts.length, certificates, ranking, history, pendingCerts });
}

// ---------- Persetujuan peserta dan top up (Admin CRPU) ----------

const pendingCertificates = (db, scope) => (db.certRecords || []).filter((r) => r.verification === 'PENDING' && (scope?.kind !== 'admin' || inScope(scope, r.entityId)));

export async function getApprovals({ scope } = {}) {
  await wait();
  const db = loadDb();
  const admin = scope?.kind === 'admin';
  return clone({
    enrollments: db.enrollments
      .filter((e) => e.status === 'PENDING_APPROVAL' && (!admin || inScope(scope, e.approval?.entityId || courseEntity(db, e.courseId))))
      .map((e) => {
        const full = enrichEnrollment(db, e);
        return { ...full, user: personById(e.userId), payer: full.cls && payerOf(db, full.cls), outsideTarget: !e.assigned && targetCount(full.cls?.target) > 0, approval: e.approval || null, canDecide: adminCanDecide(scope, e.approval) };
      }),
    // Admin melihat seluruh antrean; tombol keputusan hanya saat sudah sampai tahap Admin Corpu.
    topups: db.topups.filter((t) => t.status === 'PENDING' && (!admin || inScope(scope, personById(t.userId).entityId))).map((t) => ({ ...t, canDecide: !t.approval?.bossId, entityName: entityName(t.entityId) })),
    trainers: db.trainers.filter((t) => t.status === 'PENDING' && trainerVisible(db, t, scope)),
    certificates: pendingCertificates(db, scope).map((r) => ({ ...r, entityName: entityName(r.entityId) })),
  });
}

// Pendaftaran bawahan yang menunggu keputusan atasan (Tim Saya → Pendaftaran kelas).
export async function getTeamEnrollments({ userId }) {
  await wait(60);
  const db = loadDb();
  return clone(
    db.enrollments
      .filter((e) => e.status === 'PENDING_APPROVAL' && e.approval?.step === 'SUPERIOR' && e.approval.bossId === userId)
      .map((e) => {
        const full = enrichEnrollment(db, e);
        const cls = full.cls || {};
        const steps = e.approval.steps || [];
        return {
          id: e.id,
          enrolledAt: e.enrolledAt,
          person: personById(e.userId),
          courseTitle: full.course?.title || '',
          className: cls.name || '',
          period: formatDateRange(cls.startDate, cls.endDate, !!cls.noEndDate),
          method: METHODS[cls.method]?.label || '',
          payer: payerOf(db, cls),
          addedBy: e.addedBy?.actor || '',
          next: steps[1] ? enrollRoute(db, cls, steps[1], e.userId).label : '',
        };
      })
      .sort((a, b) => a.enrolledAt.localeCompare(b.enrolledAt)),
  );
}

// userId: atasan yang memutuskan tahap "Atasan peserta" dari Tim Saya.
export async function decideEnrollment({ id, approve, reason = '', by = null, scope = null, userId = null }) {
  await wait();
  return mutate((db) => {
    const enr = db.enrollments.find((e) => e.id === id);
    if (!enr || enr.status !== 'PENDING_APPROVAL') fail('Pendaftaran tidak menunggu persetujuan.');
    if (PUSAT_STEPS.includes(enr.approval?.step) && scope?.kind === 'admin' && !isPusatRole(scope.role)) fail(`Pendaftaran kelas ${enr.approval.step === 'HO' ? 'Group Wallet Kantor Pusat' : 'Corporate Wallet'} hanya bisa diputuskan Admin Corpu Pusat.`);
    if (enr.approval?.step === 'SUPERIOR') {
      if (!userId || userId !== enr.approval.bossId) fail(`Tahap ini menunggu keputusan ${enr.approval.label}.`);
      by = personById(userId).name || by;
    } else if (!adminCanDecide(scope, enr.approval)) fail(`Pendaftaran kelas Entitas Wallet ini diputuskan ${enr.approval.label} atau Admin Corpu Pusat.`);
    // GH/DH bukan akun login di prototype; Admin memutuskan atas nama approver.
    if (enr.approval && ['ANY', 'GH', 'DH'].includes(enr.approval.step)) by = `${by || 'Admin'} atas nama ${enr.approval.label}`;
    const cls = db.classes.find((k) => k.id === enr.classId);
    const steps = enr.approval?.steps || [];
    const idx = steps.indexOf(enr.approval?.step);
    if (approve && idx >= 0 && idx < steps.length - 1) {
      // Tahap berikutnya (GW: penyetuju wallet → Admin Corpu; EW: atasan → Admin Corpu entitas).
      const next = enrollRoute(db, cls, steps[idx + 1], enr.userId);
      enr.approval = { ...enr.approval, ...withoutTo(next), approvals: [...(enr.approval.approvals || []), { step: enr.approval.step, label: enr.approval.label, by: by || 'Admin', at: now() }] };
      const course = db.courses.find((c) => c.id === enr.courseId);
      notify(db, { category: 'KURSUS', to: next.to, title: 'Pendaftaran menunggu persetujuan', subject: `${personById(enr.userId).name || ''} · ${course?.title || ''} · ${next.label}`, link: '/crpu/persetujuan#pendaftaran' });
      return 'NEXT';
    }
    if (approve) {
      enr.status = 'ONGOING';
      requestTravel(db, enr, cls);
      notify(db, { category: 'KURSUS', to: enr.userId, title: 'Pendaftaran kelas disetujui', subject: db.courses.find((c) => c.id === enr.courseId)?.title || '', from: by || 'Admin Corpu', link: `/belajar/kelas/${enr.id}` });
    } else {
      if (reason.trim().length < MIN_REASON) fail('Tuliskan alasan penolakan, minimal 10 huruf.');
      enr.status = 'REJECTED';
      enr.rejectReason = reason.trim();
      notify(db, {
        category: 'KURSUS',
        to: enr.userId,
        title: 'Pendaftaran kelas ditolak',
        subject: db.courses.find((c) => c.id === enr.courseId)?.title || '',
        reason: enr.rejectReason,
        from: by || 'Admin Corpu',
        link: `/belajar/kursus/${enr.courseId}`,
      });
      cls.seatsTaken = Math.max(0, cls.seatsTaken - 1);
      if (enr.paidWith && enr.pricePaid) {
        db.wallets[enr.userId][enr.paidWith].balance += enr.pricePaid;
      }
      qubisaOnCancel(db, enr, 'Pendaftaran ditolak');
    }
    return enr.status;
  });
}

// Top up bawahan yang menunggu keputusan DH/GH atau atasan (Tim Saya → Top up wallet).
export async function getTeamTopups({ userId }) {
  await wait(60);
  const db = loadDb();
  return clone(
    db.topups
      .filter((t) => t.status === 'PENDING' && t.approval?.bossId === userId)
      .map((t) => ({ ...t, person: personById(t.userId), balance: db.wallets[t.userId]?.[t.wallet]?.balance || 0, next: t.approval.steps[t.approval.steps.findIndex((s) => s.step === t.approval.step) + 1]?.label || '' }))
      .sort((x, y) => x.at.localeCompare(y.at)),
  );
}

// Top up Individual Wallet dua tahap (catatan user 2026-12-16), rutenya di topupApproval.
// userId: DH/GH atau atasan yang memutuskan dari Tim Saya; scope: Admin Corpu di tahap akhir.
// Pemutus tiap tahap dicatat supaya Log audit menampilkan siapa saja yang menyetujui atau menolak.
export async function decideTopup({ id, approve, scope = null, userId = null, reason = '' }) {
  await wait();
  return mutate((db) => {
    const t = db.topups.find((x) => x.id === id);
    if (!t || t.status !== 'PENDING') fail('Permintaan top up tidak ditemukan.');
    const a = t.approval || { step: 'ADMIN', label: 'Admin Corpu', bossId: null, steps: [], approvals: [] };
    if (a.bossId ? userId !== a.bossId : scope?.kind !== 'admin' || !inScope(scope, t.entityId || CORPORATE_ENTITY_ID)) fail(`Pengajuan top up ini menunggu keputusan ${a.label}.`);
    const who = a.bossId ? a.label : walletActor(scope);
    const amount = `Rp ${Number(t.amount).toLocaleString('id-ID')}`;
    const at = now();
    if (!approve) {
      if (reason.trim().length < MIN_REASON) fail('Tuliskan alasan penolakan, minimal 10 huruf.');
      Object.assign(t, { status: 'REJECTED', decidedAt: at, decidedBy: who, rejectNote: reason.trim() });
      notify(db, { category: 'WALLET', to: t.userId, title: 'Top up ditolak', subject: `${t.walletLabel} · ${amount}`, reason: t.rejectNote, from: who, link: '/belajar/perkembangan#individual-wallet' });
      return 'REJECTED';
    }
    const approvals = [...(a.approvals || []), { step: a.step, by: who, at }];
    const next = a.steps[a.steps.findIndex((s) => s.step === a.step) + 1];
    if (next) {
      t.approval = { ...a, ...next, approvals };
      notify(db, { category: 'WALLET', to: `admin:${t.entityId}`, title: 'Permintaan top up', subject: `${t.userName} · ${amount} · disetujui ${who}`, link: '/crpu/persetujuan#topup' });
      return 'NEXT';
    }
    Object.assign(t, { status: 'APPROVED', decidedAt: at, decidedBy: who, ...(t.approval ? { approval: { ...a, approvals } } : {}) });
    notify(db, { category: 'WALLET', to: t.userId, title: 'Top up disetujui', subject: `${t.walletLabel} · ${amount}`, from: who, link: '/belajar/perkembangan#individual-wallet' });
    db.wallets[t.userId][t.wallet].balance += t.amount;
    if (!db.walletTx) db.walletTx = [];
    db.walletTx.push({ id: uid('wt'), userId: t.userId, wallet: t.wallet, action: 'addition', amount: t.amount, at, year: budgetYear(db), note: 'Top up disetujui', topupId: t.id, by: who });
    // Top up yang disetujui menambah jatah Individual Wallet pada anggaran tahun berjalan.
    if (t.wallet === 'personal') addIwExtra(db, t.amount);
    return 'APPROVED';
  });
}

// ---------- Materi kelas (Subcon dan Vendor) ----------

function subconName(id) {
  return loadDb().subcons.find((x) => x.id === id)?.name || '';
}

function contentRow(db, k) {
  const course = db.courses.find((c) => c.id === k.courseId);
  const ids = classTrainerIds(k);
  const trainers = db.trainers.filter((t) => ids.includes(t.id));
  return {
    ...k,
    course,
    trainer: trainers[0] || null,
    trainers,
    subconName: subconName(k.subconId),
    progress: contentProgress(k),
    totalMinutes: classTotalMinutes(k),
  };
}

export async function listContentClasses({ scope, subconId, vendorId } = {}) {
  await wait();
  const db = loadDb();
  const courseIds = new Set(
    db.courses.filter((c) => c.status === 'PUBLISHED' && (!vendorId || c.vendorId === vendorId)).map((c) => c.id),
  );
  return clone(
    db.classes
      .filter((k) => courseIds.has(k.courseId) && !k.archived && (!subconId || k.subconId === subconId))
      .filter((k) => classVisible(db, k, scope))
      .map((k) => ({ ...contentRow(db, k), entityName: entityName(courseEntity(db, k.courseId)) }))
      .sort((a, b) => (a.startDate || '').localeCompare(b.startDate || '')),
  );
}

export async function getContentClass(id) {
  await wait();
  const db = loadDb();
  const k = db.classes.find((x) => x.id === id);
  if (!k) fail('Kelas tidak ditemukan.');
  const siblings = db.classes
    .filter((x) => x.courseId === k.courseId && x.id !== k.id && (x.chapters?.length || x.preTest?.questions?.length))
    .map((x) => ({ id: x.id, name: x.name, contentStatus: x.contentStatus, chapters: x.chapters.length }));
  return clone({ ...contentRow(db, k), siblings });
}

// Menyalin materi kelas lain dengan id baru supaya tidak saling terkait.
export async function getContentCopy(fromClassId) {
  await wait();
  const db = loadDb();
  const src = db.classes.find((x) => x.id === fromClassId);
  if (!src) fail('Kelas sumber tidak ditemukan.');
  const reid = (q) => ({ ...q, id: uid('q') });
  const copyTest = (t) => (t ? { ...clone(t), questions: (t.questions || []).map(reid) } : null);
  return {
    chapters: clone(src.chapters || []).map((c) => ({
      ...c,
      id: uid('ch'),
      editedByVendor: null,
      questions: c.questions ? c.questions.map(reid) : c.questions,
    })),
    preTest: copyTest(src.preTest),
    postTest: copyTest(src.postTest),
  };
}

const sameJson = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

function changedFields(prev, next, ignore = ['editedByVendor']) {
  if (!prev) return ['baru'];
  const keys = new Set([...Object.keys(prev), ...Object.keys(next)]);
  return [...keys].filter((key) => !ignore.includes(key) && !sameJson(prev[key], next[key]));
}

const FIELD_LABELS = {
  title: 'nama',
  type: 'tipe',
  minutes: 'Learning Hours',
  url: 'tautan',
  video: 'video',
  body: 'isi',
  fileName: 'berkas',
  summary: 'ringkasan',
  points: 'poin penting',
  questions: 'soal',
  durationMinutes: 'durasi',
  baru: 'ditambahkan',
};

function markVendorEdit(prev, next, by = 'Vendor') {
  const fields = changedFields(prev, next).map((f) => FIELD_LABELS[f] || f);
  if (!fields.length) return next.editedByVendor || prev?.editedByVendor || null;
  const before = prev?.editedByVendor?.fields || [];
  return { at: now(), by, fields: [...new Set([...before, ...fields])] };
}

export async function saveContent({ classId, role, chapters, preTest, postTest, trainerIds }) {
  await wait(60);
  return mutate((db) => {
    const k = db.classes.find((x) => x.id === classId);
    if (!k) fail('Kelas tidak ditemukan.');
    const admin = role === 'admin' || isAdminRole(role);
    const canEdit = admin
      ? true
      : role === 'subcon'
        ? !!k.subconId && ['NOT_STARTED', 'IN_PROGRESS'].includes(k.contentStatus)
        : k.contentStatus === 'WAITING_VENDOR' || (!k.subconId && k.contentStatus !== 'READY');
    if (!canEdit) fail('Materi kelas ini sedang tidak bisa diubah.');

    const markAs = admin ? 'Admin Corpu' : role === 'vendor' && k.contentStatus === 'WAITING_VENDOR' ? 'Vendor' : null;
    if (markAs) {
      const prevById = Object.fromEntries((k.chapters || []).map((c) => [c.id, c]));
      chapters = chapters.map((c) => ({ ...c, editedByVendor: markVendorEdit(prevById[c.id], c, markAs) }));
      if (preTest) preTest = { ...preTest, editedByVendor: markVendorEdit(k.preTest, preTest, markAs) };
      if (postTest) postTest = { ...postTest, editedByVendor: markVendorEdit(k.postTest, postTest, markAs) };
      const removed = (k.chapters || []).filter((c) => !chapters.some((n) => n.id === c.id));
      if (removed.length) {
        k.contentHistory.push({
          at: now(),
          actor: markAs,
          by: markAs === 'Vendor' ? activeName('vendor') : null,
          action: 'Menghapus chapter',
          note: removed.map((c) => c.title || 'Tanpa nama').join(', '),
        });
      }
    }
    if (admin && k.contentStatus === 'NOT_STARTED') {
      k.contentStatus = 'IN_PROGRESS';
      k.contentHistory.push({ at: now(), actor: 'Admin Corpu', action: 'Mulai menyusun materi', note: '' });
    }
    if (role === 'subcon' && k.contentStatus === 'NOT_STARTED') {
      k.contentStatus = 'IN_PROGRESS';
      k.contentHistory.push({ at: now(), actor: 'Subcon', by: activeName('subcon'), action: 'Mulai menyusun materi', note: '' });
    }
    if (role === 'vendor' && !k.subconId && k.contentStatus === 'NOT_STARTED') {
      k.contentStatus = 'IN_PROGRESS';
      k.contentHistory.push({ at: now(), actor: 'Vendor', by: activeName('vendor'), action: 'Mulai menyusun materi', note: '' });
    }
    if (chapters !== undefined) k.chapters = chapters;
    if (preTest !== undefined && k.preTest) k.preTest = preTest;
    if (postTest !== undefined && k.postTest) k.postTest = { maxAttempts: 3, ...postTest };
    if (trainerIds !== undefined) {
      const before = classTrainerIds(k);
      k.trainerIds = trainerIds;
      delete k.trainerId;
      notifyTrainerChange(db, k, before, classWhen(k));
    }
    return now();
  });
}

export async function submitContent(classId) {
  await wait();
  return mutate((db) => {
    const k = db.classes.find((x) => x.id === classId);
    if (!k || !['NOT_STARTED', 'IN_PROGRESS'].includes(k.contentStatus)) fail('Materi ini tidak bisa dikirim.');
    const pr = contentProgress(k);
    if (!pr.complete) fail(`Masih ada ${pr.missingCount} isian materi yang belum lengkap.`);
    k.contentStatus = 'WAITING_VENDOR';
    k.contentSubmittedAt = now();
    k.contentHistory.push({ at: now(), actor: 'Subcon', by: activeName('subcon'), action: 'Dikirim ke Vendor untuk dikonfirmasi', note: '' });
    const c = db.courses.find((x) => x.id === k.courseId);
    const owner = c?.organizerType === 'corpu' ? { to: `admin:${c.entityId}`, link: `/crpu/tugas/materi/${k.id}` } : { to: `vendor:${c?.vendorId}`, link: `/vendor/tugas/materi/${k.id}` };
    notify(db, { category: 'MATERI', title: 'Materi menunggu konfirmasi', subject: `${c?.title} · ${k.name}`, from: subconName(k.subconId), ...owner });
    return true;
  });
}

export async function confirmContent(classId, role = 'vendor') {
  await wait();
  const admin = isAdminRole(role) || role === 'admin';
  return mutate((db) => {
    const k = db.classes.find((x) => x.id === classId);
    const allowed =
      k && k.contentStatus !== 'READY' && (admin || k.contentStatus === 'WAITING_VENDOR' || !k.subconId);
    if (!allowed) fail('Materi ini tidak sedang menunggu konfirmasi.');
    const pr = contentProgress(k);
    if (!pr.complete) fail(`Masih ada ${pr.missingCount} isian materi yang belum lengkap.`);
    const edited = [k.preTest, ...(k.chapters || []), k.postTest].filter((x) => x?.editedByVendor).length;
    k.contentStatus = 'READY';
    k.contentConfirmedAt = now();
    k.contentHistory.push({
      at: now(),
      actor: admin ? 'Admin Corpu' : 'Vendor',
      by: admin ? null : activeName('vendor'),
      action: 'Materi dikonfirmasi',
      note: edited ? `${edited} bagian diubah sebelum dikonfirmasi` : '',
    });
    db.enrollments.filter((e) => e.classId === k.id && e.status === 'ONGOING').forEach((e) => notify(db, { category: 'KURSUS', to: e.userId, title: 'Materi kelas sudah siap', subject: `${db.courses.find((x) => x.id === k.courseId)?.title} · ${k.name}`, link: `/belajar/kelas/${e.id}` }));
    if (k.subconId) notify(db, { category: 'MATERI', to: `subcon:${k.subconId}`, title: 'Materi dikonfirmasi', subject: `${db.courses.find((x) => x.id === k.courseId)?.title} · ${k.name}`, from: admin ? 'Admin Corpu' : 'Vendor', link: `/subcon/materi/${k.id}` });
    return true;
  });
}

// ---------- Trainer ----------

// Pengajuan keahlian terakhir untuk profil: yang menunggu, atau yang ditolak 30 hari terakhir.
function lastSkillRequest(db, t) {
  const r = (db.skillRequests || []).filter((x) => x.trainerId === t.id)[0];
  if (!['PENDING', 'REJECTED'].includes(r?.status)) return null;
  // Penolakan tidak ditampilkan lagi setelah 30 hari atau setelah keahliannya diubah pengelola.
  if (r.status === 'REJECTED' && (dayjs().diff(r.decidedAt, 'day') > 30 || !sameSkills(r.before.map((category) => ({ category })), t.skills))) return null;
  return { id: r.id, status: r.status, at: r.at, note: r.note, reason: r.reason || '', decidedAt: r.decidedAt || null, decidedAs: r.decidedAs || 'Admin Corpu Pusat', before: skillHours(db, t, r.before), after: skillHours(db, t, r.after) };
}

function trainerStats(db, t) {
  const classes = db.classes.filter((k) => classTrainerIds(k).includes(t.id));
  const today = dayjs().format('YYYY-MM-DD');
  const taughtMinutes = classes
    .filter((k) => isTaught(k, today))
    .reduce((sum, k) => sum + classTotalMinutes(k), 0);
  const scores = db.enrollments
    .filter((e) => classes.some((k) => k.id === e.classId) && e.progress.evaluation?.l1?.trainer)
    .map((e) => e.progress.evaluation.l1.trainer);
  const ratingCount = (t.baseRatingCount || 0) + scores.length;
  const ratingSum = (t.baseRatingSum || 0) + scores.reduce((a, b) => a + b, 0);
  const reviews = [
    ...(t.reviews || []),
    ...db.enrollments
      .filter((e) => classes.some((k) => k.id === e.classId) && e.progress.evaluation?.review)
      .map((e) => e.progress.evaluation.review),
  ];
  return {
    ...t,
    teachingMinutes: (t.baseMinutes || 0) + taughtMinutes,
    sessions: classes.reduce((n, k) => n + (k.chapters || []).length, 0),
    rating: ratingCount ? Math.round((ratingSum / ratingCount) * 10) / 10 : 0,
    ratingCount,
    reviews,
    classes: classes
      .map((k) => {
        const enr = db.enrollments.filter((e) => e.classId === k.id && !['REJECTED', 'CANCELLED'].includes(e.status));
        const ratings = enr.map((e) => e.progress.evaluation?.l1?.trainer).filter(Boolean);
        return {
          id: k.id,
          name: k.name,
          method: k.method,
          startDate: k.startDate,
          endDate: k.endDate,
          noEndDate: !!k.noEndDate,
          courseId: k.courseId,
          courseTitle: db.courses.find((c) => c.id === k.courseId)?.title || '',
          category: db.courses.find((c) => c.id === k.courseId)?.category || '',
          participants: classParticipants(db, k, today).filter((p) => !['REJECTED', 'CANCELLED'].includes(p.status)).length,
          minutes: classTotalMinutes(k),
          chapters: (k.chapters || []).length,
          location: [METHODS[k.method]?.label, k.location, k.city].filter(Boolean).join(', '),
          when: classWhen(k),
          contentReady: k.contentStatus === 'READY',
          stopped: k.salesResult?.result === 'CANCELLED' ? 'Dibatalkan' : k.archived ? 'Diarsipkan' : k.frozen || db.courses.find((c) => c.id === k.courseId)?.frozen ? 'Dihentikan sementara' : '',
          rating: ratings.length ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10 : null,
          phase: !k.startDate ? 'Mandiri' : k.endDate && k.endDate < today ? 'Selesai' : k.startDate > today ? 'Akan datang' : 'Berjalan',
        };
      })
      .sort((a, b) => (b.startDate || '').localeCompare(a.startDate || '')),
    skills: skillHours(db, t),
    skillRequest: lastSkillRequest(db, t),
    about: t.about || t.bio || '',
  };
}

// Keahlian trainer: minimal 3, tidak boleh ganda. Jam mengajarnya dihitung (trainerSkills.js).
function cleanSkills(skills) {
  const problem = skillError(skills);
  if (problem) fail(`${problem}.`);
  return skillNames(skills).map((category) => ({ category }));
}

const trainerRow = (db, t) => ({ ...trainerStats(db, t), entityName: entityName(t.entityId), ownerVendorName: vendorOf(db, t.ownerVendorId)?.name || '', subconName: subconOf(db, t.subconId)?.name || '' });

export async function getTrainer({ id, scope }) {
  await wait();
  const db = loadDb();
  const t = db.trainers.find((x) => x.id === id);
  if (!t || !trainerManaged(db, t, scope)) fail('Trainer tidak ditemukan atau di luar cakupan Anda.');
  const { payment, ...row } = trainerRow(db, t);
  return clone(scope?.kind === 'trainer' ? row : { ...row, payment });
}

// manage: daftar Trainer; tanpa manage: pilihan trainer di form kelas.
export async function getTrainers({ scope, manage } = {}) {
  await wait();
  const db = loadDb();
  return clone(
    db.trainers
      .filter((t) => (manage ? trainerManaged : trainerVisible)(db, t, scope))
      .map((t) => trainerRow(db, t))
      .sort((a, b) => a.name.localeCompare(b.name)),
  );
}

// Subcon yang boleh dipilih sebagai pemilik trainer.
function ownerSubcon(db, scope, subconId) {
  if (scope?.kind === 'subcon') return scope.subconId;
  if (!subconId) return null;
  const sc = subconOf(db, subconId);
  if (!sc || (scope?.kind === 'vendor' && sc.vendorId !== scope.vendorId)) fail('Subcon tidak ditemukan dalam cakupan Anda.');
  return sc.id;
}
const contactOk = (d) => {
  if (!d.email?.trim() || !d.phone?.trim()) fail('Lengkapi email dan nomor telepon.');
  if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) fail('Format email belum benar.');
};

export async function searchEmployees(q = '') {
  await wait(60);
  const term = q.trim().toLowerCase();
  return EMPLOYEES.filter((e) => !term || `${e.name} ${e.nipp}`.toLowerCase().includes(term));
}

export async function addTrainer({ kind, role, scope, ...data }) {
  await wait();
  return mutate((db) => {
    if (!canManageTrainer(scope)) fail('Anda hanya bisa melihat data trainer.');
    const addedBy = actorLabel(role);
    const subconId = ownerSubcon(db, scope, data.subconId);
    const ownerVendorId = subconId ? subconOf(db, subconId)?.vendorId : scope?.kind === 'vendor' ? scope.vendorId : null;
    const common = {
      id: uid('t'),
      subconId,
      ownerVendorId: ownerVendorId || null,
      email: (data.email || '').trim(),
      phone: (data.phone || '').trim(),
      photoKey: data.photoKey || null,
      about: (data.about || '').trim(),
      addedBy,
      addedAt: now(),
      verifiedAt: now(),
      baseMinutes: 0,
      baseSkills: [],
      baseRatingSum: 0,
      baseRatingCount: 0,
      reviews: [],
    };
    contactOk(data);
    const skills = cleanSkills(data.skills);
    if (kind === 'internal') {
      const emp = EMPLOYEES.find((e) => e.nipp === data.nipp);
      if (!emp) fail('Pilih pekerja dari daftar.');
      if (db.trainers.some((t) => t.nipp === emp.nipp)) fail('Pekerja ini sudah terdaftar sebagai trainer.');
      const t = { ...common, kind: 'internal', entityId: emp.entityId, name: emp.name, nipp: emp.nipp, unit: emp.unit, position: (data.position || emp.position || '').trim(), skills, expertise: skillSummary(skills), status: 'ACTIVE' };
      db.trainers.push(t);
      return clone(t);
    }
    if (!data.name?.trim() || !data.position?.trim()) fail('Lengkapi nama dan jabatan.');
    const t = {
      ...common,
      kind: 'external',
      entityId: vendorOf(db, ownerVendorId)?.entityId || scope?.entityId || 'e0',
      name: data.name.trim(),
      position: data.position.trim(),
      company: (data.company || '').trim(),
      skills,
      expertise: skillSummary(skills),
      payment: data.payment || {},
      status: 'VERIFIED',
    };
    db.trainers.push(t);
    return clone(t);
  });
}

export async function updateTrainer({ id, patch, scope }) {
  await wait();
  return mutate((db) => {
    const t = db.trainers.find((x) => x.id === id);
    if (!t || !trainerManaged(db, t, scope)) fail('Trainer tidak ditemukan.');
    if (!canManageTrainer(scope)) fail('Anda hanya bisa melihat data trainer.');
    if (patch.email !== undefined || patch.phone !== undefined) contactOk({ email: patch.email ?? t.email, phone: patch.phone ?? t.phone });
    // Urutan saja tidak dianggap perubahan. Selama trainer menunggu keputusan, daftarnya tidak diubah.
    const skills = patch.skills !== undefined && !sameSkills(patch.skills, t.skills) ? cleanSkills(patch.skills) : null;
    if (skills && pendingSkillRequest(db, t.id)) fail('Trainer ini sedang mengajukan perubahan keahlian. Tunggu keputusan Admin Corpu Pusat dulu.');
    if (t.kind === 'external' && patch.name !== undefined && !patch.name.trim()) fail('Nama wajib diisi.');
    if (patch.position !== undefined && !patch.position.trim()) fail('Jabatan wajib diisi.');
    ['email', 'phone', 'about', 'company', 'position', 'photoKey'].forEach((f) => {
      if (patch[f] !== undefined) t[f] = typeof patch[f] === 'string' ? patch[f].trim() : patch[f];
    });
    if (t.kind === 'external' && patch.name !== undefined) t.name = patch.name.trim();
    if (patch.subconId !== undefined) {
      t.subconId = ownerSubcon(db, scope, patch.subconId);
      if (t.subconId) t.ownerVendorId = subconOf(db, t.subconId)?.vendorId || null;
      else if (scope?.kind === 'vendor') t.ownerVendorId = scope.vendorId;
    }
    if (skills) {
      setSkills(t, skillNames(skills));
    }
    if (patch.payment) t.payment = { ...t.payment, ...patch.payment };
    return clone(t);
  });
}

export async function setTrainerActive({ id, active, scope }) {
  await wait();
  return mutate((db) => {
    const t = db.trainers.find((x) => x.id === id);
    if (!t || !trainerManaged(db, t, scope) || !canManageTrainer(scope)) fail('Trainer tidak ditemukan.');
    if (active) {
      t.status = t.prevStatus || (t.kind === 'internal' ? 'ACTIVE' : 'VERIFIED');
      delete t.prevStatus;
    } else {
      if (t.status === 'INACTIVE') return t.status;
      t.prevStatus = t.status;
      t.status = 'INACTIVE';
    }
    return t.status;
  });
}

export async function decideTrainer({ id, approve, reason = '' }) {
  await wait();
  return mutate((db) => {
    const t = db.trainers.find((x) => x.id === id);
    if (!t || t.status !== 'PENDING') fail('Trainer ini tidak menunggu verifikasi.');
    t.status = approve ? 'VERIFIED' : 'REJECTED';
    t.verifiedAt = now();
    if (!approve) t.rejectReason = reason;
    if (t.ownerVendorId) notify(db, { category: 'TRAINER', to: `vendor:${t.ownerVendorId}`, title: approve ? 'Trainer terverifikasi' : 'Trainer ditolak', subject: t.name, reason, from: 'Admin Corpu', link: `/vendor/trainer/${t.id}` });
    return t.status;
  });
}

// ---------- Kelola kursus (Admin Corpu) ----------

function logChange(course, by, action, note = '', classId = null) {
  course.changeLog = [...(course.changeLog || []), { at: now(), actor: 'Admin Corpu', by, action, note, ...(classId ? { classId } : {}) }];
}

// Pelaku dan tanggal dari riwayat pengajuan serta log perubahan; periode dan
// Learning Hour dari kelasnya. Yang tidak tercatat dibiarkan kosong.
const VENDOR_ACTORS = ['Vendor'];
const actorName = (h, sub) => h?.by || (VENDOR_ACTORS.includes(h?.actor) ? sub?.vendorName : h?.actor) || null;
function recordFacts(classes, sub, log) {
  const created = sub?.history?.find((h) => h.action === 'Draft dibuat');
  const accepted = sub?.history?.find((h) => h.action === 'Disetujui dan diterbitkan');
  const direct = sub?.history?.find((h) => h.action === 'Dibuat dan diterbitkan Admin Corpu');
  const updated = log[log.length - 1];
  const starts = classes.map((k) => k.startDate).filter(Boolean).sort();
  const ends = classes.map((k) => k.endDate).filter(Boolean).sort();
  const today = now().slice(0, 10);
  const startDate = starts[0] || null;
  const noEndDate = classes.some((k) => k.noEndDate);
  const endDate = noEndDate ? null : ends[ends.length - 1] || null;
  return {
    startDate,
    endDate,
    noEndDate,
    phase: !startDate ? null : startDate > today ? 'SOON' : endDate && endDate < today ? 'DONE' : 'RUNNING',
    minutes: classes.reduce((n, k) => n + classTotalMinutes(k), 0),
    createdBy: actorName(created, sub),
    createdAt: created?.at || null,
    updatedBy: actorName(updated),
    updatedAt: updated?.at || null,
    acceptedBy: actorName(accepted, sub),
    acceptedAt: accepted?.at || null,
    publishedAt: (accepted || direct)?.at || null,
  };
}
const publishedSub = (db, course, type) => db.submissions.find((s) => s.courseId === course.id && s.type === type && s.status === 'PUBLISHED');
function courseFacts(db, course) {
  const classes = db.classes.filter((k) => k.courseId === course.id && (!k.archived || course.archived));
  const log = (course.changeLog || []).filter((h) => h.action !== 'Diterbitkan');
  return { ...recordFacts(classes, publishedSub(db, course, 'COURSE'), log), publishedAt: course.publishedAt || null };
}
function classFacts(db, course, k) {
  // Kelas sebelum submissionId dicatat: dicocokkan lewat nama di pengajuan kursusnya.
  const first = publishedSub(db, course, 'COURSE');
  const sub = k.submissionId ? db.submissions.find((s) => s.id === k.submissionId) : first?.classes?.some((c) => c.name && c.name === k.name) ? first : null;
  return recordFacts([k], sub, (course.changeLog || []).filter((h) => h.classId === k.id || (!h.classId && h.action === `Kelas ${k.name} diubah`)));
}

// Baris kelas di tabel Semua Kursus. `pending` = pengajuan kelas baru di kursus yang sudah terbit.
function liveClassRow(db, course, k) {
  const contentReady = classContentReady(k);
  const at = { archived: !!(k.archived || course.archived), frozen: !!(k.frozen || course.frozen), contentReady };
  return {
    id: k.id,
    kind: 'class',
    name: k.name,
    batch: k.batch,
    method: k.method,
    ...at,
    state: displayState(at),
    ownArchived: !!k.archived,
    ownFrozen: !!k.frozen,
    courseOff: offCatalog(course),
    stateReason: k.stateReason || '',
    contentStatus: k.contentStatus,
    cancelled: k.salesResult?.result === 'CANCELLED' ? k.salesResult.reason : '',
    walletStatus: k.walletPayment?.status || null,
    evaluationLevel: k.evaluationLevel || '',
    trainers: db.trainers.filter((t) => classTrainerIds(k).includes(t.id)).map((t) => t.name),
    seatsTaken: k.seatsTaken,
    quota: k.quota,
    unlimitedQuota: k.unlimitedQuota,
    facts: classFacts(db, course, k),
    link: `/crpu/kursus/${course.id}?tab=kelas`,
  };
}
// Draft Vendor yang belum dikirim tidak terlihat Admin Corpu (dikonfirmasi user 2026-12-10).
const unsentByVendor = (s) => s.createdBy === 'vendor' && s.status === 'DRAFT';
const submissionLink = (s) => (s.createdBy !== 'vendor' && ['DRAFT', 'REVISION'].includes(s.status) ? `/crpu/buat/${s.id}` : `/crpu/review/${s.id}`);
const qubisaLink = (d) => `/crpu/qubisa/draft/${d.id}`;
function pendingClassRows(s, link, pending) {
  return (s.classes || []).map((k, i) => ({
    id: `${s.id}:${i}`,
    kind: 'submission',
    pending,
    name: classDisplayName(s.classes, i),
    batch: k.batch,
    method: k.method,
    state: s.status,
    byVendor: s.createdBy === 'vendor',
    evaluationLevel: k.evaluationLevel || '',
    trainers: [],
    seatsTaken: 0,
    quota: k.quota || '-',
    unlimitedQuota: k.unlimitedQuota,
    facts: recordFacts([k], s, []),
    link,
  }));
}
function submissionCourseRow(s, link, extra) {
  const course = s.course || {};
  return {
    ...course,
    id: s.id,
    kind: 'submission',
    title: course.title || 'Kursus tanpa nama',
    state: s.status,
    byVendor: s.createdBy === 'vendor',
    entityId: s.targetEntityId,
    entityName: entityName(s.targetEntityId),
    vendorName: s.vendorName,
    organizerType: s.organizerType,
    sortAt: s.updatedAt,
    facts: { ...recordFacts(s.classes || [], s, []), updatedBy: null, updatedAt: s.updatedAt },
    classCount: (s.classes || []).length,
    participants: 0,
    contentPending: 0,
    evalLevels: (s.classes || []).reduce((m, k) => ({ ...m, [k.evaluationLevel || '']: (m[k.evaluationLevel || ''] || 0) + 1 }), {}),
    classes: pendingClassRows(s, link, false),
    link,
    ...extra,
  };
}

// Semua Kursus: kursus disetujui beserta kelasnya, ditambah pengajuan kursus dan kelas
// yang belum terbit (permintaan user 2026-12-10).
export async function getAdminCourses({ scope } = {}) {
  await wait();
  const db = ensureQubisa();
  const mine = (entityId) => !scope?.kind || inScope(scope, entityId);
  const open = db.submissions.filter((s) => SUBMISSION_STATES.includes(s.status) && !unsentByVendor(s));
  const qubisa = qubisaOpenDrafts(db).filter((d) => !unsentByVendor(d)).map((d) => ({
    ...d,
    targetEntityId: d.entityId,
    vendorName: d.vendorName || `Corpu ${entityName(d.entityId)}`,
    organizerType: d.createdBy === 'vendor' ? 'vendor' : 'corpu',
    course: { title: d.cat.title, cover: d.cat.cover || 0, objective: d.cat.objective, source: 'QUBISA', ...d.course },
  }));
  const submissions = [
    ...open.filter((s) => s.type === 'COURSE' && mine(s.targetEntityId)).map((s) => submissionCourseRow(s, submissionLink(s))),
    ...qubisa.filter((d) => d.type === 'COURSE' && mine(d.entityId)).map((d) => submissionCourseRow(d, qubisaLink(d), { createdAt: d.history?.[0]?.at })),
  ];
  const published = db.courses
      .filter((c) => c.status === 'PUBLISHED' && mine(c.entityId))
      .map((c) => {
        const classes = db.classes.filter((k) => k.courseId === c.id);
        return {
          ...c,
          kind: 'course',
          sortAt: c.publishedAt || '',
          link: `/crpu/kursus/${c.id}`,
          classes: [
            ...open.filter((x) => x.type === 'CLASS' && x.courseId === c.id).flatMap((x) => pendingClassRows(x, submissionLink(x), true)),
            ...qubisa.filter((x) => x.type === 'CLASS' && x.courseId === c.id).flatMap((x) => pendingClassRows(x, qubisaLink(x), true)),
            ...[...classes].sort((x, y) => Number(!!x.archived) - Number(!!y.archived)).map((k) => liveClassRow(db, c, k)),
          ],
          entityName: entityName(c.entityId),
          facts: courseFacts(db, c),
          contentReady: courseContentReady(classes),
          state: displayState({ ...c, contentReady: courseContentReady(classes) }),
          classCount: classes.filter((k) => !k.archived).length,
          archivedClassCount: classes.filter((k) => k.archived).length,
          frozenClassCount: classes.filter((k) => !k.archived && k.frozen).length,
          participants: db.enrollments.filter((e) => e.courseId === c.id && !['REJECTED', 'CANCELLED'].includes(e.status)).length,
          contentPending: classes.filter((k) => !k.archived && k.contentStatus !== 'READY').length,
          // Level evaluasi diatur per kelas; '' = tanpa evaluasi. Kursus arsip: semua kelasnya, termasuk yang diarsipkan.
          evalLevels: classes.filter((k) => c.archived || !k.archived).reduce((m, k) => ({ ...m, [k.evaluationLevel || '']: (m[k.evaluationLevel || ''] || 0) + 1 }), {}),
        };
      });
  return clone([...submissions, ...published].sort((a, b) => (b.sortAt || '').localeCompare(a.sortAt || '')));
}

// Peserta Target Wajib Kelas: nama dari direktori pegawai, jumlah dari target.
function targetPeople(db, k) {
  const total = targetCount(k.target);
  if (!total) return null;
  const t = { individuals: [], groups: [], positions: [], ...k.target };
  const people = RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta' && isTargeted(k, p)).map((p) => {
    const e = db.enrollments.find((x) => x.classId === k.id && x.userId === p.id);
    return { ...p, entityName: entityName(p.entityId), status: e?.status || null, progress: e ? enrollmentProgress(e, k).pct : null };
  });
  const sources = [
    t.individuals.length && `${t.individuals.length} individu`,
    ...t.groups.map((g) => `Grup ${labelOf(TARGET_GROUPS, g) || g}`),
    ...t.positions.map((p) => `Jabatan ${labelOf(TARGET_POSITIONS, p) || p}`),
  ].filter(Boolean);
  return { total, people, sources };
}

// Cakupan Admin untuk kursus dan kelas terbit, termasuk yang dibuat Vendor (catatan user
// 2026-12-09): Admin Corpu Pusat semua kursus; Admin Corpu Entitas hanya kursus entitasnya
// dan turunannya (anak, cucu, cicit). Peran lain tidak boleh mengubah kursus terbit.
function assertCourseScope(scope, course) {
  if (!scope?.kind) return;
  if (scope.kind !== 'admin') fail('Hanya Admin Corpu yang bisa mengelola kursus dan kelas terbit.');
  if (!isPusatRole(scope.role) && !inScope(scope, course?.entityId)) fail('Kursus ini milik entitas lain. Anda hanya bisa mengelola kursus entitas Anda dan anak perusahaannya.');
}

export async function getAdminCourse(id, scope = null) {
  await wait();
  const db = loadDb();
  const course = db.courses.find((c) => c.id === id);
  if (!course) fail('Kursus tidak ditemukan.');
  assertCourseScope(scope, course);
  const classes = db.classes
    .filter((k) => k.courseId === id)
    .map((k) => ({
      ...contentRow(db, k),
      facts: classFacts(db, course, k),
      targetInfo: targetPeople(db, k),
      payer: payerOf(db, k),
      participants: db.enrollments
        .filter((e) => e.classId === k.id && !['REJECTED', 'CANCELLED'].includes(e.status))
        .map((e) => ({
          ...e,
          person: personById(e.userId),
          chaptersDone: Object.keys(e.progress.chapters).length,
        })),
    }));
  return clone({
    ...course,
    entityName: entityName(course.entityId),
    facts: courseFacts(db, course),
    classes,
    // Kelas yang belum terbit (pengajuan kelas di kursus ini). Draft Vendor belum dikirim, jadi tidak tampil.
    pending: db.submissions
      .filter((s) => s.type === 'CLASS' && s.courseId === id && ['DRAFT', 'IN_REVIEW', 'REVISION'].includes(s.status) && (s.createdBy !== 'vendor' || s.status !== 'DRAFT'))
      .map((s) => ({ id: s.id, status: s.status, byVendor: s.createdBy === 'vendor', vendorName: s.vendorName, cls: s.classes[0] })),
  });
}

const COURSE_FIELDS = ['title', 'category', 'jobFunctions', 'level', 'cover', 'fundamental', 'objective', 'outcomes', 'description', 'outline', 'procurementNote', 'isExternal'];
const FIELD_NAMES = {
  title: 'nama', category: 'rumpun jabatan', level: 'tingkat', cover: 'sampul', fundamental: 'dasar pembuatan',
  objective: 'tujuan', outcomes: 'hasil yang diharapkan', description: 'deskripsi', outline: 'outline', procurementNote: 'catatan procurement', isExternal: 'kursus eksternal',
  name: 'nama kelas', batch: 'batch', method: 'metode', startDate: 'tanggal mulai', endDate: 'tanggal selesai',
  location: 'lokasi', quota: 'kuota', price: 'harga', certificates: 'sertifikat', passingGrade: 'batas lulus',
  trainerIds: 'trainer', certTemplates: 'template sertifikat', subconId: 'Subcon', contactPerson: 'contact person', needApproval: 'persetujuan peserta',
  needBast: 'BAST', specificInfo: 'keterangan spesifik', specificGoal: 'tujuan spesifik',
  images: 'gambar kelas', category: 'kategori kelas', classType: 'tipe kelas', difficulty: 'tingkat kesulitan',
  competencies: 'kompetensi', jobFamilies: 'rumpun jabatan', jobFunctions: 'fungsi jabatan', target: 'target wajib kelas',
  startTime: 'waktu mulai', endTime: 'waktu selesai', noEndDate: 'berlaku selamanya', minParticipants: 'peserta minimum', priceSubcon: 'harga Subcon',
  subconMargin: 'margin', subconLumpsum: 'lumpsum', priceVendor: 'harga Vendor', isPublic: 'akses publik',
  paymentMethod: 'metode pembayaran', evaluationLevel: 'level evaluasi', evalStages: 'tahapan evaluasi',
  evalPeriod: 'periode evaluasi', documents: 'dokumen pendukung', contactKind: 'jenis contact person',
  contactEmail: 'email contact person', walletId: 'wallet pembayar', vendorPriceMode: 'cara harga Vendor', vendorPriceItems: 'item harga Vendor',
  vendorMgmtFee: 'management fee', vendorLumpsum: 'lumpsum Vendor', vendorPriceFile: 'berkas RAB', contactPhone: 'telepon contact person', competency: 'kompetensi', adminNote: 'catatan administrasi',
};

export async function updateCourse({ id, patch, by = null, scope = null }) {
  await wait();
  return mutate((db) => {
    const c = db.courses.find((x) => x.id === id);
    if (!c) fail('Kursus tidak ditemukan.');
    assertCourseScope(scope, c);
    const changed = COURSE_FIELDS.filter((f) => patch[f] !== undefined && !sameJson(patch[f], c[f]));
    const missing = missingCourseFields({ ...c, ...patch });
    if (missing.length) fail(`Lengkapi dulu: ${missing.map((m) => m.label).join(', ')}.`);
    changed.forEach((f) => {
      c[f] = patch[f];
    });
    if (changed.length) {
      const fields = changed.map((f) => FIELD_NAMES[f]).join(', ');
      logChange(c, by, 'Info kursus diubah', fields);
      if (c.organizerType !== 'corpu' && c.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${c.vendorId}`, title: 'Info kursus diubah Admin', subject: `${c.title} · ${fields}`, from: by, link: '/vendor/kursus' });
    }
    return changed.length;
  });
}

export async function updateClass({ id, patch, by = null, scope = null }) {
  await wait();
  return mutate((db) => {
    const k = db.classes.find((x) => x.id === id);
    if (!k) fail('Kelas tidak ditemukan.');
    const course = db.courses.find((c) => c.id === k.courseId);
    assertCourseScope(scope, course);
    // Kelas terbit bisa diubah Admin Corpu tanpa Freeze (dikonfirmasi user 2026-12-09):
    // data kelas, jadwal, peserta target, trainer, harga, dan pembayaran. Yang diarsipkan
    // tetap terkunci, kecuali mengganti wallet yang ditolak approver (supaya biaya kelas
    // tetap ada yang menanggung).
    const walletFix = k.walletPayment?.status === 'REJECTED' && Object.keys(patch).every((f) => ['walletId', 'paymentMethod'].includes(f));
    if (!walletFix && (k.archived || course?.archived)) fail(`${k.archived ? 'Kelas' : 'Kursus'} ini diarsipkan. Pulihkan dulu sebelum datanya diubah.`);
    const live = !k.frozen && !course?.frozen;
    if (!walletFix) {
      patch = Object.fromEntries(FROZEN_EDIT_FIELDS.filter((f) => f in patch).map((f) => [f, patch[f]]));
      if (!(patch.name ?? k.name ?? '').trim()) fail('Nama kelas wajib diisi.');
    }
    // Angka dari form bisa berupa teks; kosong, null, dan '' dianggap sama.
    const norm = (v) => JSON.stringify(v == null || v === '' ? null : typeof v === 'number' ? String(v) : v);
    ['quota', 'passingGrade', 'minParticipants', 'price'].forEach((f) => {
      if (f in patch && patch[f] !== '' && patch[f] != null) patch[f] = Number(patch[f]) || 0;
    });
    // Kelas lama tanpa metode pembayaran dianggap Individual Wallet.
    const current = (f) => (f === 'paymentMethod' ? k[f] || 'IW' : k[f]);
    const changed = Object.keys(patch).filter((f) => norm(patch[f]) !== norm(current(f)));
    const next = { ...k, ...patch };
    const holdChanged = changed.some((f) => WALLET_HOLD_FIELDS.includes(f));
    // Semua pemeriksaan dilakukan sebelum data diubah, supaya gagal tidak meninggalkan perubahan separuh.
    if (!walletFix) {
      if (!next.noEndDate && next.startDate && next.endDate && next.endDate < next.startDate) fail('Tanggal selesai tidak boleh sebelum tanggal mulai.');
      if (changed.includes('price') && Number(next.price) < 0) fail('Harga katalog tidak boleh kurang dari 0.');
      // Kelas yang sudah selesai tidak mengembalikan saldo wallet (catatan user 2026-12-09):
      // pembayaran yang sudah dipotong tetap, jadi isian pembayarannya tidak bisa diubah.
      // Jadwalnya ikut terkunci supaya kunci ini tidak terbuka lagi dengan menggeser tanggal
      // (dikonfirmasi user 2026-12-09). Dinilai dari jadwal sebelum diubah.
      const ended = !k.noEndDate && !!k.endDate && k.endDate < now().slice(0, 10);
      if (ended && k.walletPayment?.txId && k.walletPayment.status === 'PAID') {
        if (holdChanged) fail('Kelas ini sudah selesai dan pembayarannya sudah dipotong dari wallet. Saldo tidak dikembalikan, jadi metode pembayaran, wallet pembayar, dan Harga Vendor tidak bisa diubah.');
        if (changed.some((f) => PAID_DONE_LOCK.includes(f))) fail('Kelas ini sudah selesai dan pembayarannya sudah dipotong dari wallet, jadi jadwalnya tidak bisa diubah.');
      }
      if (holdChanged) {
        if (changed.includes('paymentMethod')) {
          if (!next.paymentMethod) fail('Metode pembayaran wajib diisi.');
          // Aturan kelas mengikuti metode pembayaran, jadi satu kelas tidak boleh berisi peserta dari dua metode.
          if (db.enrollments.some((e) => e.classId === k.id && !['REJECTED', 'CANCELLED'].includes(e.status))) fail('Metode pembayaran tidak bisa diganti karena kelas ini sudah punya peserta.');
        }
        if (next.paymentMethod === 'CW' && !hasTarget(next)) fail('Corporate Wallet wajib mengisi Target Wajib Kelas.');
        if (['CW', 'GW', 'EW'].includes(next.paymentMethod)) {
          const w = (db.lmsWallets || []).find((x) => x.id === next.walletId);
          if (!w) fail('Pilih wallet pembayar.');
          if (w.status !== 'ACTIVE') fail(`Wallet "${w.name}" nonaktif.`);
          if (w.type !== next.paymentMethod) fail(`Wallet "${w.name}" tidak sesuai dengan metode pembayaran.`);
          // Saldo kelas ini di wallet yang sama dilepas dulu sebelum ditahan ulang: yang masih
          // ditahan dibatalkan, yang sudah dipotong dikembalikan.
          const held = k.walletPayment?.txId && ['PENDING', 'PAID'].includes(k.walletPayment.status) && k.walletPayment.walletId === w.id ? Number(k.walletPayment.amount) || 0 : 0;
          const short = (Number(next.priceVendor) || 0) - (walletAvailable(w) + held);
          if (short > 0) fail(`Saldo tersedia "${w.name}" tidak cukup untuk Harga Vendor (kurang Rp ${short.toLocaleString('id-ID')}).`);
        }
      }
    }
    if (holdChanged || (patch.walletId && k.walletPayment?.status === 'REJECTED')) {
      const shut = classPayBlock(db, next);
      if (shut) fail(shut);
    }
    const trainersBefore = classTrainerIds(k);
    Object.assign(k, clone(patch));
    // Wallet, metode, atau Harga Vendor berubah: batalkan permintaan lama (atau kembalikan
    // saldo yang sudah dipotong), lalu ajukan yang baru.
    let refunded = 0;
    if (holdChanged || (patch.walletId && k.walletPayment?.status === 'REJECTED')) {
      refunded = refundClassWallet(db, k, course?.title || '', by || 'Admin Corpu');
      cancelClassWalletRequest(db, k, 'Admin Corpu');
      if (['CW', 'GW', 'EW'].includes(k.paymentMethod)) chargeClassWallet(db, k, course?.title || '', 'Admin Corpu');
      else k.walletPayment = null;
    }
    const fields = [...new Set(changed.map((f) => FIELD_NAMES[f] || 'atribut kelas'))].join(', ');
    if (changed.length) logChange(course, by, `Kelas ${k.name} diubah`, refunded ? `${fields}; Rp ${refunded.toLocaleString('id-ID')} dikembalikan ke wallet lama` : fields, k.id);
    // Kelas yang sedang tampil: peserta target baru langsung didaftarkan (saat Freeze
    // menunggu diaktifkan kembali), dan Vendor penyelenggara diberi tahu.
    if (!walletFix && changed.length) {
      if (live && changed.includes('target')) autoEnrollTargets(db, k, now());
      if (course?.organizerType !== 'corpu' && course?.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${course.vendorId}`, title: 'Kelas diubah Admin', subject: `${course.title} · ${k.name} · ${fields}`, from: by, link: '/vendor/kursus' });
      // Peserta terdaftar diberi tahu bila jadwal atau lokasi kelasnya berubah (dikonfirmasi user 2026-12-09).
      if (changed.includes('trainerIds')) notifyTrainerChange(db, k, trainersBefore, classWhen(k));
      const when = changed.some((f) => SCHEDULE_FIELDS.includes(f));
      const where = changed.some((f) => PLACE_FIELDS.includes(f));
      if (when || where) {
        const info = [`${course?.title || ''} · ${k.name}`];
        if (when) info.push(`Jadwal baru: ${classWhen(k)}`);
        if (where) info.push(`Tempat: ${[METHODS[k.method]?.label, k.location, k.city].filter(Boolean).join(', ') || '-'}`);
        const title = `${when && where ? 'Jadwal dan lokasi' : when ? 'Jadwal' : 'Lokasi'} kelas diubah`;
        // Trainer yang baru dipilih sudah menerima jadwalnya di kabar penugasan.
        notifyTrainers(db, k, { title, subject: info.join(' · ') }, classTrainerIds(k).filter((id) => trainersBefore.includes(id)));
        db.enrollments
          .filter((e) => e.classId === k.id && ['ONGOING', 'PENDING_APPROVAL'].includes(e.status))
          .forEach((e) => notify(db, { category: 'KURSUS', to: e.userId, title, subject: info.join(' · '), link: e.status === 'ONGOING' ? `/belajar/kelas/${e.id}` : `/belajar/kursus/${k.courseId}` }));
      }
    }
    return changed.length;
  });
}

// Vendor penyelenggara dan peserta yang masih belajar diberi tahu.
function notifyArchive(db, c, k, archived, by) {
  const title = `${k ? 'Kelas' : 'Kursus'} ${archived ? 'diarsipkan' : 'dipulihkan'}`;
  const subject = k ? `${c.title} · ${k.name}` : c.title;
  if (c.organizerType !== 'corpu' && c.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${c.vendorId}`, title, subject, from: by, link: '/vendor/kursus' });
  db.enrollments
    .filter((e) => e.status === 'ONGOING' && e.courseId === c.id && (!k || e.classId === k.id))
    .forEach((e) => notify(db, { category: 'KURSUS', to: e.userId, title: archived ? `${title}, Anda tetap bisa menyelesaikannya` : title, subject, link: `/belajar/kelas/${e.id}` }));
}

const stateReason = (reason, on) => {
  const text = (reason || '').trim();
  if (on && text.length < MIN_REASON) fail(`Tuliskan alasannya, minimal ${MIN_REASON} huruf.`);
  return text;
};

export async function setArchived({ kind, id, archived, reason = '', by = null, scope = null }) {
  await wait();
  return mutate((db) => {
    assertCourseScope(scope, db.courses.find((x) => x.id === (kind === 'course' ? id : db.classes.find((q) => q.id === id)?.courseId)));
    const note = stateReason(reason, archived);
    if (kind === 'course') {
      const c = db.courses.find((x) => x.id === id);
      if (!c) fail('Kursus tidak ditemukan.');
      c.archived = archived;
      // Arsip menggantikan Freeze; dipulihkan = langsung terbit lagi.
      Object.assign(c, { frozen: false, stateReason: archived ? note : '' });
      logChange(c, by, archived ? 'Kursus diarsipkan' : 'Kursus dipulihkan dari arsip', note);
      notifyArchive(db, c, null, archived, by);
      return archived;
    }
    const k = db.classes.find((x) => x.id === id);
    if (!k) fail('Kelas tidak ditemukan.');
    k.archived = archived;
    Object.assign(k, { frozen: false, stateReason: archived ? note : '' });
    logChange(db.courses.find((c) => c.id === k.courseId), by, `${archived ? 'Kelas diarsipkan' : 'Kelas dipulihkan'}: ${k.name}`, note, k.id);
    notifyArchive(db, db.courses.find((c) => c.id === k.courseId), k, archived, by);
    return archived;
  });
}

// Freeze = ditutup sementara (catatan user 2026-12-09): hilang dari katalog dan
// tidak bisa didaftari, peserta terdaftar tetap belajar, data kelas boleh diubah.
function notifyFreeze(db, c, k, frozen, by, note) {
  const title = `${k ? 'Kelas' : 'Kursus'} ${frozen ? 'di-freeze sementara' : 'diaktifkan kembali'}`;
  const name = k ? `${c.title} · ${k.name}` : c.title;
  if (c.organizerType !== 'corpu' && c.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${c.vendorId}`, title, subject: frozen && note ? `${name} · Alasan: ${note}` : name, from: by, link: '/vendor/kursus' });
  db.enrollments
    .filter((e) => e.status === 'ONGOING' && e.courseId === c.id && (!k || e.classId === k.id))
    .forEach((e) => notify(db, { category: 'KURSUS', to: e.userId, title: frozen ? `${title}, Anda tetap bisa menyelesaikannya` : title, subject: name, link: `/belajar/kelas/${e.id}` }));
}

export async function setFrozen({ kind, id, frozen, reason = '', by = null, scope = null }) {
  await wait();
  return mutate((db) => {
    const note = stateReason(reason, frozen);
    const k = kind === 'class' ? db.classes.find((x) => x.id === id) : null;
    if (kind === 'class' && !k) fail('Kelas tidak ditemukan.');
    const c = db.courses.find((x) => x.id === (k ? k.courseId : id));
    if (!c) fail('Kursus tidak ditemukan.');
    assertCourseScope(scope, c);
    const item = k || c;
    if (item.archived) fail(`${k ? 'Kelas' : 'Kursus'} ini diarsipkan. Pulihkan dulu sebelum di-freeze.`);
    if (!!item.frozen === frozen) return frozen;
    Object.assign(item, { frozen, stateReason: frozen ? note : '', frozenAt: frozen ? now() : null, frozenBy: frozen ? by : null });
    logChange(c, by, k ? `${frozen ? 'Kelas di-freeze' : 'Kelas diaktifkan kembali'}: ${k.name}` : frozen ? 'Kursus di-freeze' : 'Kursus diaktifkan kembali', note, k?.id || null);
    // Target wajib bisa berubah selama Freeze: peserta target baru didaftarkan saat aktif lagi.
    if (!frozen && !c.frozen) db.classes.filter((x) => (k ? x.id === k.id : x.courseId === c.id) && !x.archived && !x.frozen).forEach((x) => autoEnrollTargets(db, x, now()));
    notifyFreeze(db, c, k, frozen, by, note);
    return frozen;
  });
}

// ---------- Mitra: Vendor dan Subcon ----------

export async function getPartners({ scope } = {}) {
  await wait();
  const db = ensureAccess();
  const vendorVisible = (v) => {
    if (!scope?.kind) return true;
    if (scope.kind === 'admin') return inScope(scope, v.entityId);
    if (scope.kind === 'vendor') return v.id === scope.vendorId;
    return false;
  };
  const vendors = db.vendors.filter(vendorVisible).map((v) => ({
    ...v,
    entityName: entityName(v.entityId),
    courseCount: db.courses.filter((c) => c.vendorId === v.id && c.status === 'PUBLISHED' && !c.archived).length,
    activeSubmissions: db.submissions.filter((s) => s.vendorId === v.id && ['IN_REVIEW', 'REVISION'].includes(s.status)).length,
    subconCount: db.subcons.filter((x) => x.vendorId === v.id).length,
    accountCount: activeAccountCount(db, 'vendor', v.id),
  }));
  const vendorIds = new Set(vendors.map((v) => v.id));
  const subcons = db.subcons
    .filter((x) => vendorIds.has(x.vendorId))
    .map((x) => {
      const v = vendorOf(db, x.vendorId);
      const classes = db.classes.filter((k) => k.subconId === x.id && !k.archived);
      return {
        ...x,
        vendorName: v?.name || '-',
        entityId: v?.entityId,
        entityName: entityName(v?.entityId),
        classCount: classes.length,
        accountCount: activeAccountCount(db, 'subcon', x.id),
        pendingCount: classes.filter((k) => k.contentStatus !== 'READY').length,
      };
    });
  return clone({ vendors, subcons });
}

const VENDOR_FIELDS_MSG = 'Lengkapi tipe dan masa berlaku Vendor.';

function pushPartnerStatus(v, to, by, reason) {
  v.statusHistory = v.statusHistory || [];
  v.statusHistory.unshift({ at: now(), by, from: v.status, to, reason });
  v.status = to;
  v.statusReason = to === 'ACTIVE' ? '' : reason;
}

export async function savePartner({ kind, id, data, scope }) {
  await wait();
  return mutate((db) => {
    const list = kind === 'vendor' ? db.vendors : db.subcons;
    if (!data.name?.trim()) fail('Nama wajib diisi.');
    if (kind === 'vendor' && !data.entityId) fail('Pilih entitas tempat Vendor terdaftar.');
    // Berlaku selamanya (catatan user 2026-12-16): tanpa tanggal berakhir, tidak pernah Freeze otomatis.
    if (kind === 'vendor' && (!data.type || !data.validFrom || (!data.validUntil && !data.noEnd))) fail(VENDOR_FIELDS_MSG);
    if (kind === 'subcon' && (!data.validFrom || (!data.validUntil && !data.noEnd))) fail('Lengkapi masa berlaku Subcon.');
    if (kind === 'subcon' && !data.type) fail('Pilih tipe Subcon: Internal atau Eksternal.');
    if (data.noEnd) data = { ...data, validUntil: null };
    if (data.validUntil && data.validFrom && data.validUntil < data.validFrom) fail('Tanggal berakhir harus sesudah tanggal mulai.');
    if (kind === 'subcon' && !data.vendorId) fail('Pilih Vendor induk.');
    if (kind === 'subcon' && !id && scope?.kind === 'vendor') assertVendorCanStartNew(vendorOf(db, data.vendorId), 'menambah Subcon');
    const by = scope?.role ? ADMIN_TITLE[scope.role] || 'Vendor' : 'Admin Corpu';
    if (id) {
      const item = list.find((x) => x.id === id);
      if (!item) fail('Data tidak ditemukan.');
      const tooMany = data.type === 'EXTERNAL' && item.type !== 'EXTERNAL' && toExternalProblem(db, kind, id);
      if (tooMany) fail(tooMany);
      Object.assign(item, data);
      if (kind === 'vendor' || scope?.kind !== 'vendor') notify(db, { category: 'MITRA', to: kind === 'vendor' ? `vendor:${item.id}` : `vendor:${item.vendorId}`, title: kind === 'vendor' ? 'Data Vendor Anda diperbarui' : 'Data Subcon diperbarui Admin', subject: item.name, from: by, link: kind === 'vendor' ? '/vendor' : '/vendor/subcon' });
      // Masa berlaku diperpanjang: Freeze otomatis dari sistem dibuka kembali.
      if (kind === 'vendor' && item.status === 'FREEZE' && item.frozenBySystem && (!item.validUntil || vendorDaysLeft(item) >= 0)) {
        pushPartnerStatus(item, 'ACTIVE', by, 'Masa berlaku diperpanjang');
        item.frozenBySystem = false;
      }
      // Subcon yang nonaktif karena masa berlaku habis aktif lagi setelah diperpanjang.
      if (kind === 'subcon' && item.status === 'INACTIVE' && item.expiredBySystem && (!item.validUntil || vendorDaysLeft(item) >= 0)) {
        pushPartnerStatus(item, 'ACTIVE', by, 'Masa berlaku diperpanjang');
        item.expiredBySystem = false;
      }
      return clone(item);
    }
    const item = { id: uid(kind === 'vendor' ? 'v' : 's'), status: 'ACTIVE', addedAt: now(), ...data };
    if (kind === 'subcon' && scope?.kind !== 'vendor') notify(db, { category: 'MITRA', to: `vendor:${data.vendorId}`, title: 'Subcon ditambahkan Admin', subject: data.name, from: by, link: '/vendor/subcon' });
    if (kind === 'subcon' && scope?.kind === 'vendor') notify(db, { category: 'MITRA', to: `admin:${vendorOf(db, data.vendorId)?.entityId}`, title: 'Subcon baru ditambahkan Vendor', subject: `${data.name} · ${vendorOf(db, data.vendorId)?.name}`, link: '/crpu/subcon' });
    item.statusHistory = [{ at: now(), by, from: null, to: 'ACTIVE', reason: `${kind === 'vendor' ? 'Vendor' : 'Subcon'} didaftarkan` }];
    list.push(item);
    return clone(item);
  });
}

const STATUS_LABEL = { ACTIVE: 'Aktif', FREEZE: 'Freeze', INACTIVE: 'Nonaktif' };

// Vendor dan Subcon: status ACTIVE | FREEZE | INACTIVE dengan alasan.
// validUntil: perpanjangan masa berlaku saat mitra yang sudah habis diaktifkan kembali.
// Freeze dan Nonaktif dikabarkan ke mitranya dan Admin Corpu Pusat (catatan user 2026-12-22).
export async function setPartnerStatus({ kind, id, status: to, reason = '', validUntil = null, scope }) {
  await wait();
  return mutate((db) => {
    const item = (kind === 'vendor' ? db.vendors : db.subcons).find((x) => x.id === id);
    if (!item) fail('Data tidak ditemukan.');
    const label = kind === 'vendor' ? 'Vendor' : 'Subcon';
    if (!STATUS_LABEL[to]) fail('Pilih status yang baru.');
    if (to === item.status) fail(`Status ${label} tidak berubah.`);
    if (to !== 'ACTIVE' && reason.trim().length < 5) fail('Tuliskan alasan perubahan status, minimal 5 huruf.');
    let note = reason.trim() || 'Diaktifkan kembali';
    if (to === 'ACTIVE' && validUntil) {
      if (validUntil < (item.validFrom || '')) fail('Tanggal berakhir harus sesudah tanggal mulai.');
      if (vendorDaysLeft({ validUntil }) < 0) fail('Tanggal berakhir baru belum boleh lewat dari hari ini.');
      item.validUntil = validUntil;
      item.noEnd = false;
      note = `${note}; masa berlaku diperpanjang sampai ${formatDate(validUntil)}`;
    }
    if (to === 'ACTIVE' && vendorDaysLeft(item) < 0) fail(`Masa berlaku ${label} sudah habis. Isi tanggal berakhir yang baru.`);
    const parent = kind === 'vendor' ? item : vendorOf(db, item.vendorId);
    const by = scope?.kind === 'vendor' ? parent?.name || 'Vendor' : ADMIN_TITLE[scope?.role] || 'Admin Corpu';
    // Riwayat mencatat orangnya; notifikasi memakai nama perusahaan.
    pushPartnerStatus(item, to, scope?.kind === 'vendor' && scope.userName ? `${scope.userName} (${by})` : by, note);
    item.frozenBySystem = false;
    item.expiredBySystem = false;
    const base = { category: 'MITRA', reason: to === 'ACTIVE' ? '' : reason.trim(), from: by };
    notify(db, { ...base, to: `${kind}:${item.id}`, title: `Status ${label} menjadi ${STATUS_LABEL[to]}`, subject: item.name, link: `/${kind}` });
    // Vendor induk ikut tahu bila Subcon-nya dibekukan atau dinonaktifkan Admin.
    if (to !== 'ACTIVE' && kind === 'subcon' && scope?.kind !== 'vendor') notify(db, { ...base, to: `vendor:${item.vendorId}`, title: `Subcon diubah menjadi ${STATUS_LABEL[to]}`, subject: item.name, link: '/vendor/subcon' });
    if (to !== 'ACTIVE')
      notify(db, { ...base, to: 'admin:e0', title: `${label} diubah menjadi ${STATUS_LABEL[to]}`, subject: `${item.name} · ${kind === 'vendor' ? entityName(item.entityId) : parent?.name || '-'}`, link: `/crpu/${kind}?status=${to}` });
    return item.status;
  });
}

// Status akses Vendor milik pengguna yang sedang login (Vendor atau Subcon).
export async function getMyVendorAccess({ scope } = {}) {
  await wait(0);
  const db = loadDb();
  let v = null;
  if (scope?.kind === 'vendor') v = vendorOf(db, scope.vendorId);
  if (scope?.kind === 'subcon') v = vendorOf(db, (db.subcons || []).find((x) => x.id === scope.subconId)?.vendorId);
  if (!v) return null;
  const own = scope?.kind === 'subcon' ? (db.subcons || []).find((x) => x.id === scope.subconId) : null;
  return clone({ subcon: own ? { name: own.name, status: own.status, reason: own.statusReason || '' } : null, id: v.id, name: v.name, status: v.status, reason: v.statusReason || '', validUntil: v.validUntil, daysLeft: vendorDaysLeft(v), frozenBySystem: !!v.frozenBySystem });
}

// Pengingat disiapkan dulu, baru lonceng dibaca.
export async function getNotifications({ user }) {
  if (ensureReminders(clone(loadDb()))) mutate((db) => ensureReminders(db));
  return readNotifications({ user });
}
export { updateNotifications } from './notify';
export * from './certApi';
export * from './assessmentApi';
export * from './opsApi';
export * from './bookClosingApi';
export * from './accessApi';
export * from './eval3Api';
export * from './travelApi';
export * from './subconApi';
export * from './trainerApi';
export * from './ticketApi';
export * from './shortVideoApi';
export * from './helpApi';
export * from './growthApi';

export * from './reportApi';
export * from './dashboardApi';
export * from './curationApi';
export * from './competencyApi';
export * from './contactApi';
export * from './qubisaApi';
export * from './bannerApi';
