// Evaluasi Level 3: penilaian perubahan perilaku peserta oleh atasannya.
// Tanpa impor dari api/seed supaya bisa dipakai seed, reminders, dan dashboard.
import dayjs from 'dayjs';
import { RESPONDENT_DIRECTORY } from './seedExtra';

// Pernyataan dan skala bawaan LMS lama (EVALUATION_LEVEL_THREE_* di lms-v2-frontend).
export const EVAL3_DEFAULT = [
  { id: 'q1', text: 'Materi pelatihan yang diikuti oleh bawahan saya relevan dengan tugas dan tanggung jawabnya' },
  { id: 'q2', text: 'Bawahan saya mengimplementasikan kompetensi yang didapat dari pelatihan dalam menyelesaikan tugas dan tanggung jawabnya' },
  { id: 'q3', text: 'Bawahan saya memecahkan permasalahan terkait pekerjaannya menggunakan kompetensi yang didapat dari pelatihan' },
  { id: 'q4', text: 'Bawahan saya mengajarkan/membagikan kompetensi yang didapatnya dari pelatihan kepada rekan lain di unit kerja' },
  { id: 'q5', text: 'Secara umum, saya melihat bahwa perilaku bawahan saya meningkat setelah mengikuti pelatihan' },
];
export const EVAL3_SCALE = [
  { value: 5, label: 'Sangat setuju' },
  { value: 4, label: 'Setuju' },
  { value: 3, label: 'Netral' },
  { value: 2, label: 'Tidak setuju' },
  { value: 1, label: 'Sangat tidak setuju' },
];
export const EVAL3_STATUS = {
  WAITING: { label: 'Belum selesai kelas', color: 'gray' },
  UPCOMING: { label: 'Akan datang', color: 'blue' },
  OPEN: { label: 'Perlu dinilai', color: 'yellow' },
  LATE: { label: 'Terlambat', color: 'red' },
  DONE: { label: 'Selesai', color: 'teal' },
};
// Terbuka selama 30 hari sebelum ditandai terlambat; tetap bisa diisi sesudahnya.
export const EVAL3_LATE_DAYS = 30;
export const EVAL3_TEXT_MAX = 250;

export const evalQuestionsOf = (cls) => (Array.isArray(cls?.evalQuestions) && cls.evalQuestions.length ? cls.evalQuestions : EVAL3_DEFAULT);
export const isEval3Class = (k) => k?.evaluationLevel === '3' && Number(k.evalStages) > 0 && Number(k.evalPeriod) > 0;
export const average = (list) => (list.length ? Math.round((list.reduce((s, v) => s + v, 0) / list.length) * 100) / 100 : null);

// Kalimat jadwal, mis. "bulan ke-2, 4, dan 6".
export function eval3ScheduleText(stages, period) {
  const list = Array.from({ length: Number(stages) || 0 }, (_, i) => (i + 1) * (Number(period) || 0)).filter(Boolean);
  if (!list.length) return '';
  const text = list.length === 1 ? `${list[0]}` : `${list.slice(0, -1).join(', ')}${list.length > 2 ? ',' : ''} dan ${list[list.length - 1]}`;
  return `Atasan menilai pada bulan ke-${text} setelah peserta menyelesaikan kelas.`;
}

// Data atasan milik TMS (struktur organisasi); LMS hanya membaca. Di prototype
// hanya contoh berikut (disetujui user 2026-11-25).
const SUPERVISOR_OF = { 'u-peserta': 'u-atasan', p3: 'u-atasan', d4: 'u-atasan' };
const SUPERVISORS = { 'u-atasan': { id: 'u-atasan', name: 'Bambang Sudarsono', nipp: '104410', title: 'Senior Manajer Manajemen Risiko' } };
export const subordinateIds = (userId) => Object.keys(SUPERVISOR_OF).filter((id) => SUPERVISOR_OF[id] === userId);
export const supervisorOf = (userId) => SUPERVISORS[SUPERVISOR_OF[userId]] || null;
const evaluatorOf = (r, userId) => SUPERVISORS[r.evaluatorId] || supervisorOf(userId);
const personOf = (id) => RESPONDENT_DIRECTORY.find((p) => p.id === id) || { id, name: 'Peserta', nipp: '-', org: '-', entityId: 'e0' };

// Satu baris per peserta per tahap. Peserta yang belum selesai kelas berstatus WAITING.
export function eval3Rows(db, today = dayjs().format('YYYY-MM-DD')) {
  return (db.enrollments || [])
    .filter((e) => ['COMPLETED', 'ONGOING'].includes(e.status))
    .flatMap((e) => {
      const k = db.classes.find((x) => x.id === e.classId);
      if (!isEval3Class(k)) return [];
      const course = db.courses.find((c) => c.id === k.courseId);
      if (!course) return [];
      const done = e.status === 'COMPLETED' && e.completedAt;
      return Array.from({ length: Number(k.evalStages) }, (_, i) => {
        const stage = i + 1;
        const openAt = done ? dayjs(e.completedAt).add(stage * Number(k.evalPeriod), 'month').format('YYYY-MM-DD') : null;
        const r = (db.eval3 || []).find((x) => x.enrollmentId === e.id && x.stage === stage);
        const lateAt = openAt ? dayjs(openAt).add(EVAL3_LATE_DAYS, 'day').format('YYYY-MM-DD') : null;
        const status = r?.at ? 'DONE' : !done ? 'WAITING' : openAt > today ? 'UPCOMING' : lateAt < today ? 'LATE' : 'OPEN';
        return {
          id: `${e.id}-${stage}`,
          enrollmentId: e.id,
          classId: k.id,
          className: k.name,
          courseId: course.id,
          courseTitle: course.title,
          courseEntityId: course.entityId,
          vendorId: course.organizerType === 'vendor' ? course.vendorId : null,
          stage,
          stages: Number(k.evalStages),
          userId: e.userId,
          person: personOf(e.userId),
          // Penilaian terkirim tetap atas nama penilainya walau atasan kemudian diganti di TMS.
          supervisor: r?.at ? evaluatorOf(r, e.userId) : supervisorOf(e.userId),
          completedAt: done ? e.completedAt : null,
          preTest: e.progress?.preTest?.score ?? null,
          postTest: e.progress?.postTest?.score ?? null,
          openAt,
          lateAt,
          status,
          hasDraft: !!r && !r.at,
          answers: r?.at ? r.answers : null,
          average: r?.at ? average(Object.values(r.answers)) : null,
          note: r?.at ? r.note || '' : '',
          evaluatorId: r?.at ? r.evaluatorId : null,
          at: r?.at || null,
        };
      });
    });
}

// Penilaian contoh untuk peserta pelengkap (classParticipants) yang sudah selesai:
// tetap sama setiap dibuka dan selalu bertanda contoh. Tidak masuk Tim Saya maupun pengingat.
export function sampleEval3Rows(k, course, participants, rnd, today = dayjs().format('YYYY-MM-DD')) {
  if (!isEval3Class(k)) return [];
  const questions = evalQuestionsOf(k);
  return participants
    .filter((p) => p.sample && p.status === 'COMPLETED' && p.completedAt && p.completedAt <= today)
    .flatMap((p) =>
      Array.from({ length: Number(k.evalStages) }, (_, i) => {
        const stage = i + 1;
        const openAt = dayjs(p.completedAt).add(stage * Number(k.evalPeriod), 'month').format('YYYY-MM-DD');
        const lateAt = dayjs(openAt).add(EVAL3_LATE_DAYS, 'day').format('YYYY-MM-DD');
        const seed = `${p.id}-l3-${stage}`;
        const at = dayjs(openAt).add(1 + Math.floor(rnd(`${seed}t`) * 25), 'day').format('YYYY-MM-DDTHH:mm:ss');
        const done = openAt <= today && at.slice(0, 10) <= today && rnd(seed) < 0.8;
        const answers = done ? Object.fromEntries(questions.map((q, n) => [q.id, Math.min(5, 2 + Math.round(rnd(`${seed}${n}`) * 2 + i * 0.4 + rnd(`${p.id}b`))) ])) : null;
        return {
          id: seed, enrollmentId: p.id, classId: k.id, className: k.name, courseId: course.id, courseTitle: course.title, stage, stages: Number(k.evalStages), userId: null, sample: true,
          person: { name: p.name, nipp: p.nipp, org: '', entityId: p.entityId }, supervisor: null, completedAt: p.completedAt, preTest: p.preTest, postTest: p.postTest, openAt, lateAt,
          status: done ? 'DONE' : openAt > today ? 'UPCOMING' : lateAt < today ? 'LATE' : 'OPEN',
          answers, average: done ? average(Object.values(answers)) : null, note: '', at: done ? at : null,
        };
      }),
    );
}

// Ringkasan untuk detail kelas dan dashboard (baris yang sudah dibuka saja).
export function eval3Summary(rows) {
  const due = rows.filter((r) => ['OPEN', 'LATE', 'DONE'].includes(r.status));
  const done = due.filter((r) => r.status === 'DONE');
  // Perubahan dihitung per peserta (tahap terisi pertama ke terakhir), bukan beda rata-rata tahap yang pesertanya berbeda.
  const changes = [...new Set(done.map((r) => r.enrollmentId))]
    .map((id) => done.filter((r) => r.enrollmentId === id).sort((a, b) => a.stage - b.stage))
    .filter((l) => l.length > 1)
    .map((l) => l[l.length - 1].average - l[0].average);
  return {
    sample: new Set(rows.filter((r) => r.sample).map((r) => r.enrollmentId)).size,
    change: average(changes),
    changePeople: changes.length,
    people: new Set(rows.filter((r) => r.completedAt).map((r) => r.enrollmentId)).size,
    due: due.length,
    done: done.length,
    open: due.filter((r) => r.status === 'OPEN').length,
    late: due.filter((r) => r.status === 'LATE').length,
    upcoming: rows.filter((r) => r.status === 'UPCOMING').length,
    noSupervisor: new Set(rows.filter((r) => r.completedAt).filter((r) => r.status !== 'DONE' && !r.supervisor && !r.sample).map((r) => r.enrollmentId)).size,
    rate: due.length ? Math.round((done.length / due.length) * 100) : null,
    average: average(done.map((r) => r.average)),
    stages: [...new Set(rows.map((r) => r.stage))].sort().map((stage) => {
      const s = due.filter((r) => r.stage === stage);
      const d = s.filter((r) => r.status === 'DONE');
      return { stage, due: s.length, done: d.length, average: average(d.map((r) => r.average)) };
    }),
  };
}

// Data contoh: dua kelas Level 3 dengan peserta yang sudah selesai dan sebagian penilaian.
export function seedEval3(db) {
  let changed = false;
  // Kelas dengan peserta yang belum punya data atasan, contoh peringatannya.
  if (!db.sampleFlags?.eval3b) {
    db.sampleFlags = { ...(db.sampleFlags || {}), eval3b: true };
    const k7 = db.classes.find((x) => x.id === 'k7');
    if (k7) Object.assign(k7, { evaluationLevel: '3', evalStages: '2', evalPeriod: '1', evalQuestions: null });
    changed = true;
  }
  if (db.sampleFlags?.eval3) return changed;
  db.sampleFlags = { ...(db.sampleFlags || {}), eval3: true };
  db.eval3 = db.eval3 || [];
  const setLevel = (id, stages, period) => {
    const k = db.classes.find((x) => x.id === id);
    if (k) Object.assign(k, { evaluationLevel: '3', evalStages: stages, evalPeriod: period, evalQuestions: null });
    return k;
  };
  const past = setLevel('k44-past', '3', '1');
  setLevel('k67', '2', '1');
  if (!past) return true;
  const chapters = Object.fromEntries((past.chapters || []).map((c) => [c.id, { at: '2026-08-06T15:00:00' }]));
  const enr = (userId, post) => {
    const id = `e-l3-${userId}`;
    if (!db.enrollments.some((e) => e.userId === userId && e.classId === past.id))
      db.enrollments.push({
        id, userId, courseId: past.courseId, classId: past.id, status: 'COMPLETED', paidWith: null, pricePaid: 0, enrolledAt: '2026-07-28T09:00:00', completedAt: '2026-08-06T16:00:00',
        learningSeconds: (past.chapters || []).reduce((s, c) => s + (c.minutes || 0), 0) * 60,
        progress: { preTest: { score: 55, passed: null, at: '2026-08-04T08:30:00' }, chapters, postTest: { score: post, passed: true, attempts: 1, at: '2026-08-06T15:30:00' }, evaluation: { rating: 4, review: '', l1: { materi: 4, trainer: 5, penyelenggaraan: 4 }, at: '2026-08-06T16:00:00' } },
        certificates: [],
      });
    return id;
  };
  const rate = (enrollmentId, stage, at, v, note = '') => db.eval3.push({ id: `ev3-${enrollmentId}-${stage}`, enrollmentId, stage, evaluatorId: 'u-atasan', answers: Object.fromEntries(EVAL3_DEFAULT.map((q, i) => [q.id, v[i]])), note, at });
  const rizky = enr('p3', 88);
  const sinta = enr('d4', 80);
  rate(rizky, 1, '2026-09-10T10:00:00', [4, 3, 3, 2, 3], 'Mulai memakai cara memimpin rapat yang baru, perlu lebih sering.');
  rate(rizky, 2, '2026-10-12T09:20:00', [5, 4, 4, 3, 4], 'Sudah rutin memberi umpan balik ke tim.');
  rate(sinta, 1, '2026-09-15T13:45:00', [4, 4, 3, 3, 4]);
  return true;
}
