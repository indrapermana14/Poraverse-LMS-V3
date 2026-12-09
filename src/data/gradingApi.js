// Penilaian jawaban essay dan unggah file (pre-test dan post-test).
// Penilai: Vendor penyelenggara kelas dan Admin Corpu dalam cakupannya
// (Superadmin ikut). Trainer tidak punya akun di prototype, jadi namanya
// dipilih penilai saat menyimpan nilai (keputusan user 2026-12-09).
import dayjs from 'dayjs';
import { loadDb, mutate } from './db';
import { notify } from './notify';
import { finishIfReady, personById } from './api';
import { classTrainerIds, inScope, isAdminRole, isManualQuestion } from './rules';
import { maxPoints, pointsOf } from './eval3Data';
import { SUBMISSION_STATUS, TEST_LABEL, applyTestProgress, ensureGrading, submissionPoints, submissionsOf } from './gradingData';

const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

export const SELF_GRADER = 'self';
const roleLabel = (role) => (role === 'vendor' ? 'Vendor' : role === 'superadmin' ? 'Superadmin' : isAdminRole(role) ? 'Admin Corpu' : 'Penilai');

// Vendor hanya menilai kelas dari kursus yang ia selenggarakan; admin menilai
// kursus milik entitasnya dan turunannya.
function canGrade(db, scope, sub) {
  const course = db.courses.find((c) => c.id === sub.courseId);
  if (!course) return false;
  if (scope?.kind === 'vendor') return course.organizerType === 'vendor' && course.vendorId === scope.vendorId;
  if (scope?.kind === 'admin') return inScope(scope, course.entityId);
  return false;
}

const trainersOf = (db, cls) =>
  classTrainerIds(cls)
    .map((id) => db.trainers.find((t) => t.id === id))
    .filter(Boolean)
    .map((t) => ({ id: t.id, name: t.name }));

// Rincian per soal: poin otomatis untuk soal pilihan, poin penilai untuk essay/unggah.
function questionRows(sub) {
  return sub.questions.map((q, i) => {
    const manual = isManualQuestion(q);
    const answer = sub.answers[q.id];
    const answered = Array.isArray(answer) ? answer.length > 0 : answer !== undefined && answer !== null && String(answer).trim() !== '';
    return {
      id: q.id,
      no: i + 1,
      type: q.type,
      text: q.text,
      required: q.required !== false,
      options: q.options || null,
      answer: answer ?? null,
      answered,
      file: q.type === 'upload' ? sub.files?.[q.id] || null : null,
      manual,
      max: maxPoints(q),
      points: manual ? (sub.status === 'GRADED' ? Number(sub.manual?.[q.id]) || 0 : null) : pointsOf(q, answer),
    };
  });
}

function rowOf(db, sub) {
  const cls = db.classes.find((k) => k.id === sub.classId);
  const course = db.courses.find((c) => c.id === sub.courseId);
  const person = personById(sub.userId);
  const pts = submissionPoints(sub);
  return {
    id: sub.id,
    enrollmentId: sub.enrollmentId,
    test: sub.test,
    testLabel: TEST_LABEL[sub.test],
    attempt: sub.attempt,
    at: sub.at,
    status: sub.status,
    statusLabel: SUBMISSION_STATUS[sub.status]?.label,
    waitingDays: sub.status === 'WAITING' ? dayjs().startOf('day').diff(dayjs(sub.at).startOf('day'), 'day') : 0,
    userId: sub.userId,
    userName: person.name,
    nipp: person.nipp,
    org: person.org || '',
    courseId: sub.courseId,
    courseTitle: course?.title || 'Kursus',
    classId: sub.classId,
    className: cls?.name || 'Kelas',
    autoScore: sub.autoScore,
    score: sub.score,
    passingGrade: cls?.passingGrade ?? null,
    // Kelulusan hanya berlaku untuk post-test, atau pre-test yang diberi batas nilai.
    decides: sub.test === 'postTest' || !!cls?.preTestGraded,
    manualCount: sub.questions.filter(isManualQuestion).length,
    manualMax: pts.manualMax,
    gradedBy: sub.gradedBy,
    gradedByRole: sub.gradedByRole || '',
    gradedAt: sub.gradedAt,
    trainerName: sub.trainerName || '',
  };
}

// Antrean penilaian lintas kelas untuk Vendor atau Admin yang sedang masuk.
export async function getGradingQueue({ scope }) {
  await wait();
  ensureGrading();
  const db = loadDb();
  if (!['vendor', 'admin'].includes(scope?.kind)) fail('Menu Penilaian hanya untuk Vendor dan Admin Corpu.');
  const rows = (db.testSubmissions || [])
    .filter((s) => s.status !== 'AUTO' && canGrade(db, scope, s))
    .map((s) => rowOf(db, s));
  const waiting = rows.filter((r) => r.status === 'WAITING').sort((a, b) => a.at.localeCompare(b.at));
  const graded = rows.filter((r) => r.status === 'GRADED').sort((a, b) => (b.gradedAt || '').localeCompare(a.gradedAt || ''));
  const uniq = (list, key, label) => [...new Map(list.map((r) => [r[key], { value: r[key], label: r[label] }])).values()].sort((a, b) => a.label.localeCompare(b.label));
  return clone({
    waiting,
    graded,
    courses: uniq(rows, 'courseId', 'courseTitle'),
    classes: [...new Map(rows.map((r) => [r.classId, { value: r.classId, label: r.className, courseId: r.courseId }])).values()],
    oldestDays: waiting.length ? Math.max(...waiting.map((r) => r.waitingDays)) : 0,
  });
}

export async function getGradingDetail({ scope, id }) {
  await wait();
  ensureGrading();
  const db = loadDb();
  const sub = (db.testSubmissions || []).find((s) => s.id === id);
  if (!sub || sub.status === 'AUTO' || !canGrade(db, scope, sub)) fail('Jawaban tidak ditemukan atau di luar cakupan Anda.');
  const cls = db.classes.find((k) => k.id === sub.classId);
  const pts = submissionPoints(sub);
  return clone({
    ...rowOf(db, sub),
    questions: questionRows(sub),
    autoPoints: pts.auto,
    maxPoints: pts.max,
    manual: sub.manual || {},
    note: sub.note || '',
    trainerId: sub.trainerId,
    trainers: cls ? trainersOf(db, cls) : [],
    history: [...(sub.history || [])].reverse(),
    attempts: submissionsOf(db, sub.enrollmentId, sub.test).length,
    maxAttempts: sub.test === 'postTest' ? cls?.postTest?.maxAttempts || 1 : 1,
  });
}

// Satu tombol "Simpan nilai": tidak ada draf. Nilai boleh diubah lagi; setiap
// perubahan dicatat (siapa, kapan, nilai lama → baru).
export async function gradeSubmission({ scope, user, id, points, note, trainerId }) {
  await wait();
  ensureGrading();
  return mutate((db) => {
    const sub = (db.testSubmissions || []).find((s) => s.id === id);
    if (!sub || sub.status === 'AUTO' || !canGrade(db, scope, sub)) fail('Jawaban tidak ditemukan atau di luar cakupan Anda.');
    const enr = db.enrollments.find((e) => e.id === sub.enrollmentId);
    const cls = db.classes.find((k) => k.id === sub.classId);
    if (!enr || !cls) fail('Data belajar peserta tidak ditemukan.');
    const manualQs = sub.questions.filter(isManualQuestion);
    const manual = {};
    manualQs.forEach((q) => {
      const raw = points?.[q.id];
      const max = maxPoints(q);
      const no = sub.questions.indexOf(q) + 1;
      if (raw === undefined || raw === null || raw === '' || !Number.isFinite(Number(raw))) fail(`Isi poin untuk soal ${no}.`);
      if (Number(raw) < 0 || Number(raw) > max) fail(`Poin soal ${no} harus antara 0 dan ${max}.`);
      manual[q.id] = Number(raw);
    });
    const trainers = trainersOf(db, cls);
    let trainerName = '';
    if (trainers.length) {
      if (!trainerId) fail('Pilih trainer penilai, atau pilih "Dinilai langsung oleh saya".');
      if (trainerId !== SELF_GRADER) {
        const t = trainers.find((x) => x.id === trainerId);
        if (!t) fail('Trainer penilai harus trainer kelas ini.');
        trainerName = t.name;
      }
    }
    const before = sub.status === 'GRADED' ? sub.score : null;
    sub.manual = manual;
    sub.status = 'GRADED';
    sub.score = submissionPoints(sub).score;
    sub.note = (note || '').trim();
    sub.trainerId = trainerName ? trainerId : null;
    sub.trainerName = trainerName;
    sub.gradedBy = user?.name || 'Penilai';
    sub.gradedByRole = roleLabel(scope.role);
    sub.gradedAt = now();
    sub.history = [...(sub.history || []), { at: sub.gradedAt, by: sub.gradedBy, role: sub.gradedByRole, trainerName, from: before, to: sub.score }];
    const result = applyTestProgress(db, enr, cls, sub.test);
    const label = TEST_LABEL[sub.test];
    const course = db.courses.find((c) => c.id === sub.courseId);
    const decides = sub.test === 'postTest' || cls.preTestGraded;
    const verdict = !decides ? '' : sub.score >= cls.passingGrade ? ', lulus' : ', belum lulus';
    notify(db, {
      category: 'KURSUS',
      to: enr.userId,
      title: before === null ? `Nilai ${label.toLowerCase()} sudah keluar: ${sub.score}${verdict}` : `Nilai ${label.toLowerCase()} diperbarui: ${before} menjadi ${sub.score}`,
      subject: course?.title || '',
      link: `/belajar/kelas/${enr.id}`,
    });
    // Kelas selesai dan sertifikat terbit di sini bila langkah lain sudah lengkap.
    finishIfReady(db, enr);
    return clone({ score: sub.score, passed: result?.passed ?? null, changed: before !== null, status: enr.status });
  });
}

// Hasil tes untuk peserta: lembar terakhir tiap tes, dengan poin per soal
// essay/unggah dan catatan penilai. Poin per soal pilihan tidak dirinci supaya
// kunci jawaban tidak terbuka saat mengulang.
export async function getMyTestResults({ enrollmentId }) {
  await wait();
  ensureGrading();
  const db = loadDb();
  const view = (test) => {
    const subs = submissionsOf(db, enrollmentId, test);
    const sub = subs[subs.length - 1];
    if (!sub) return null;
    const pts = submissionPoints(sub);
    return {
      id: sub.id,
      test,
      attempt: sub.attempt,
      at: sub.at,
      status: sub.status,
      score: sub.score,
      autoScore: sub.autoScore,
      autoPoints: pts.auto,
      autoMax: pts.max - pts.manualMax,
      manualGot: pts.manualGot,
      manualMax: pts.manualMax,
      maxPoints: pts.max,
      note: sub.status === 'GRADED' ? sub.note : '',
      trainerName: sub.trainerName || '',
      gradedAt: sub.gradedAt,
      regraded: (sub.history || []).length > 1,
      manualQuestions: questionRows(sub)
        .filter((q) => q.manual)
        .map((q) => ({ id: q.id, no: q.no, type: q.type, text: q.text, answer: q.answer, answered: q.answered, max: q.max, points: q.points })),
    };
  };
  return clone({ preTest: view('preTest'), postTest: view('postTest') });
}
