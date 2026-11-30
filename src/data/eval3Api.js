// "Backend" tiruan Evaluasi Level 3: pengisian atasan, hasil kelas, dan hasil milik peserta.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { notify } from './notify';
import { classParticipants, rnd, scopedCourses } from './opsApi';
import { average, eval3Answered, eval3Rows, eval3Summary, eval3Type, evalQuestionsOf, isEval3Class, isRequired, maxPoints, pointsOf, sampleEval3Rows } from './eval3Data';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));
const fail = (m) => {
  throw new Error(m);
};

// Tim Saya: semua tahap bawahan milik atasan.
export async function getTeamEval3({ userId }) {
  await wait();
  return clone(eval3Rows(loadDb()).filter((r) => r.supervisor?.id === userId));
}

export async function getEval3Form({ userId, id }) {
  await wait();
  const db = loadDb();
  const row = eval3Rows(db).find((r) => r.id === id && r.supervisor?.id === userId);
  if (!row) fail('Penilaian tidak ditemukan.');
  const draft = (db.eval3 || []).find((x) => x.enrollmentId === row.enrollmentId && x.stage === row.stage);
  const k = db.classes.find((x) => x.id === row.classId);
  return clone({ ...row, questions: evalQuestionsOf(k), goal: k.specificGoal || db.courses.find((c) => c.id === row.courseId)?.objective || '', draft: draft ? { answers: draft.answers, note: draft.note } : null });
}

// Simpan draft atau kirim. Setelah dikirim tidak bisa diubah supaya hasil antar tahap tetap.
export async function saveEval3({ userId, id, answers, note = '', submit = false }) {
  await wait(submit ? 120 : 20);
  return mutate((db) => {
    const row = eval3Rows(db).find((r) => r.id === id && r.supervisor?.id === userId);
    if (!row) fail('Penilaian tidak ditemukan.');
    if (row.status === 'DONE') fail('Penilaian tahap ini sudah dikirim.');
    if (!['OPEN', 'LATE'].includes(row.status)) fail('Penilaian tahap ini belum dibuka.');
    const questions = evalQuestionsOf(db.classes.find((k) => k.id === row.classId));
    const clean = Object.fromEntries(questions.filter((q) => eval3Answered(q, answers[q.id])).map((q) => [q.id, typeof answers[q.id] === 'string' ? answers[q.id].trim() : answers[q.id]]));
    const left = questions.filter((q) => isRequired(q) && !(q.id in clean)).length;
    if (submit && left) fail(`Masih ada ${left} soal wajib yang belum dijawab.`);
    db.eval3 = db.eval3 || [];
    let r = db.eval3.find((x) => x.enrollmentId === row.enrollmentId && x.stage === row.stage);
    if (!r) {
      r = { id: uid('ev3'), enrollmentId: row.enrollmentId, stage: row.stage, evaluatorId: userId, at: null };
      db.eval3.push(r);
    }
    Object.assign(r, { answers: clean, note: note.trim(), at: submit ? dayjs().format('YYYY-MM-DDTHH:mm:ss') : null });
    if (submit) {
      const subject = `${row.courseTitle} · tahap ${row.stage}`;
      notify(db, { category: 'EVALUASI', to: row.userId, title: 'Atasan sudah menilai hasil pelatihan Anda', subject, from: row.supervisor.name, link: '/belajar/perkembangan#penilaian-atasan' });
    }
    return true;
  });
}

// Penilaian satu kelas: pendaftaran tercatat + peserta pelengkap bertanda contoh.
export const classRows = (db, k) => [...eval3Rows(db).filter((r) => r.classId === k.id), ...sampleEval3Rows(k, db.courses.find((c) => c.id === k.courseId), classParticipants(db, k), rnd)];

// Ringkasan semua kelas Level 3 dalam satu kursus.
export async function getCourseEval3({ scope, id }) {
  await wait();
  const db = loadDb();
  if (!scopedCourses(db, scope).some((c) => c.id === id)) fail('Kursus di luar cakupan Anda.');
  const classes = db.classes.filter((k) => k.courseId === id && isEval3Class(k)).map((k) => ({ k, rows: classRows(db, k) }));
  return clone({
    summary: eval3Summary(classes.flatMap((c) => c.rows)),
    classes: classes.map(({ k, rows }) => ({ id: k.id, name: k.name, batch: k.batch, archived: !!k.archived, startDate: k.startDate, endDate: k.endDate, noEndDate: !!k.noEndDate, stages: Number(k.evalStages), period: Number(k.evalPeriod), summary: eval3Summary(rows) })),
  });
}

// Hasil satu kelas. Catatan atasan hanya untuk Admin.
export async function getClassEval3({ scope, id }) {
  await wait();
  const db = loadDb();
  const k = db.classes.find((x) => x.id === id);
  if (!k || !scopedCourses(db, scope).some((c) => c.id === k.courseId)) fail('Kelas di luar cakupan Anda.');
  return clone(classEval3View(db, k, scope));
}

// Isi hasil Level 3 satu kelas; pemanggil sudah memeriksa akses.
export function classEval3View(db, k, scope) {
  const rows = classRows(db, k);
  const questions = evalQuestionsOf(k);
  const done = rows.filter((r) => r.status === 'DONE');
  return {
    enabled: isEval3Class(k),
    name: k.name,
    stages: Number(k.evalStages) || 0,
    period: Number(k.evalPeriod) || 0,
    summary: eval3Summary(rows),
    questions: questions.map((q) => {
      const t = eval3Type(q);
      const vals = (list) => list.map((r) => r.answers[q.id]).filter((v) => eval3Answered(q, v));
      const max = maxPoints(q);
      // Persen poin soal ini (0–100) per penilaian terkirim; dikosongkan = 0.
      const pct = (list) => {
        const v = max ? average(list.map((r) => (pointsOf(q, r.answers[q.id]) / max) * 100)) : null;
        return v === null ? null : Math.round(v);
      };
      return {
        ...q,
        type: t,
        maxPoints: max,
        count: vals(done).length,
        average: pct(done),
        byStage: Array.from({ length: Number(k.evalStages) || 0 }, (_, i) => pct(done.filter((r) => r.stage === i + 1))),
        choices: t === 'mc' || t === 'checkbox' ? (q.options || []).map((o, i) => ({ label: o, count: vals(done).filter((v) => (Array.isArray(v) ? v.includes(i) : v === i)).length })).filter((o) => o.label.trim()) : null,
      };
    }),
    rows: rows.map((r) => ({ ...r, note: scope?.kind === 'admin' ? r.note : '' })),
  };
}

// Milik peserta: status dan rata-rata saja, tanpa jawaban dan catatan atasan.
export async function getMyEval3({ userId }) {
  await wait();
  return clone(eval3Rows(loadDb()).filter((r) => r.userId === userId && r.status !== 'WAITING').map(({ answers, note, ...r }) => r));
}
