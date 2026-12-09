// Lembar jawaban tes (pre-test dan post-test) dan penilaian essay/unggah file.
// Keputusan user 2026-12-09: Vendor penyelenggara dan Admin Corpu menilai di
// sistem; ini menggantikan catatan lama "penilaian manual di luar sistem".
// Berkas ini murni data (tanpa impor dari api.js) supaya bisa dipakai api.js.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { notify } from './notify';
import { PEOPLE, USERS } from './seed';
import { isManualQuestion, needsGrading, testPoints, testQuestion } from './rules';

export const TEST_LABEL = { preTest: 'Pre-test', postTest: 'Post-test' };
export const SUBMISSION_STATUS = {
  AUTO: { label: 'Dinilai otomatis', color: 'gray' },
  WAITING: { label: 'Menunggu penilaian', color: 'yellow' },
  GRADED: { label: 'Sudah dinilai', color: 'teal' },
};
// Batas berkas jawaban yang disimpan di browser (prototype tanpa server).
export const ANSWER_FILE_MAX = 10 * 1024 * 1024;
export const ANSWER_FILE_ACCEPT = '.pdf,.jpg,.jpeg,.png';

const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const clone = (v) => JSON.parse(JSON.stringify(v));
const personName = (id) => [USERS.peserta, USERS.atasan, ...PEOPLE].find((x) => x.id === id)?.name || 'Peserta';

export const submissionsOf = (db, enrollmentId, test) =>
  (db.testSubmissions || []).filter((s) => s.enrollmentId === enrollmentId && s.test === test).sort((a, b) => a.attempt - b.attempt);

// Poin lembar jawaban dihitung dari salinan soal saat dikerjakan, jadi nilai
// tidak berubah bila soal kelas diubah belakangan.
export const submissionPoints = (sub) => testPoints({ questions: sub.questions }, sub.answers, sub.manual);

// Menyimpan jawaban peserta. Tes yang memuat essay/unggah file berpoin masuk
// antrean penilaian; selain itu langsung bernilai seperti sebelumnya.
export function recordSubmission(db, { enr, cls, course, test, answers, files }) {
  const sheet = cls[test];
  const waiting = needsGrading(sheet);
  const earlier = submissionsOf(db, enr.id, test);
  const prev = enr.progress[test];
  const sub = {
    id: uid('ts'),
    enrollmentId: enr.id,
    userId: enr.userId,
    classId: cls.id,
    courseId: enr.courseId,
    test,
    attempt: test === 'postTest' ? (prev?.attempts || 0) + 1 : 1,
    // Nilai terbaik dari percobaan lama yang jawabannya belum tersimpan.
    baseline: earlier.length ? 0 : prev?.score || 0,
    at: now(),
    questions: clone(sheet.questions.map(testQuestion)),
    answers: clone(answers || {}),
    files: clone(files || {}),
    status: waiting ? 'WAITING' : 'AUTO',
    manual: {},
    note: '',
    trainerId: null,
    trainerName: '',
    gradedBy: null,
    gradedAt: null,
    history: [],
  };
  const pts = submissionPoints(sub);
  sub.autoScore = pts.score;
  sub.score = waiting ? null : pts.score;
  db.testSubmissions = [...(db.testSubmissions || []), sub];
  if (waiting) {
    const subject = `${personName(enr.userId)} · ${TEST_LABEL[test]} · ${course?.title || ''}`;
    if (course?.organizerType === 'vendor' && course.vendorId) notify(db, { category: 'KURSUS', to: `vendor:${course.vendorId}`, title: 'Jawaban perlu dinilai', subject, link: `/vendor/penilaian?buka=${sub.id}` });
    notify(db, { category: 'KURSUS', to: `admin:${course?.entityId || 'e0'}`, title: 'Jawaban perlu dinilai', subject, link: `/crpu/penilaian?buka=${sub.id}` });
  }
  return sub;
}

// Menulis ulang hasil tes di data belajar dari semua lembar jawabannya. Dipakai
// saat peserta mengirim jawaban dan saat penilai menyimpan atau mengubah nilai.
export function applyTestProgress(db, enr, cls, test) {
  const subs = submissionsOf(db, enr.id, test);
  if (!subs.length) return enr.progress[test];
  const last = subs[subs.length - 1];
  const waiting = last.status === 'WAITING';
  const review = waiting ? { review: 'WAITING' } : last.status === 'GRADED' ? { review: 'GRADED' } : {};
  if (test === 'preTest') {
    const score = waiting ? last.autoScore : last.score;
    enr.progress.preTest = {
      score,
      passed: cls.preTestGraded ? (waiting ? null : score >= cls.passingGrade) : null,
      at: last.at,
      submissionId: last.id,
      ...review,
    };
    return enr.progress.preTest;
  }
  const done = subs.filter((s) => s.status !== 'WAITING');
  const baseline = subs[0].baseline || 0;
  const best = Math.max(baseline, ...done.map((s) => s.score || 0));
  const decided = done.length > 0 || baseline > 0;
  enr.progress.postTest = {
    // Selama percobaan pertama belum dinilai, yang tampil nilai sementara (soal pilihan saja).
    score: decided ? best : last.autoScore,
    lastScore: waiting ? last.autoScore : last.score,
    passed: decided ? best >= cls.passingGrade : false,
    attempts: Math.max(enr.progress.postTest?.attempts || 0, last.attempt),
    at: last.at,
    submissionId: last.id,
    ...review,
  };
  return enr.progress.postTest;
}

// ---------- Data contoh (sekali jalan) ----------
// Post-test kelas contoh "Dasar Keselamatan Kerja Pelabuhan" diberi satu soal
// essay dan satu soal unggah file, lalu tiga lembar jawaban contoh dibuat supaya
// antrean penilaian tidak kosong.
const SAMPLE_QUESTIONS = [
  { id: 'q-sample-essay', type: 'essay', required: true, points: 3, text: 'Ceritakan satu potensi bahaya di tempat kerja Anda dan langkah pengendalian yang akan Anda lakukan.' },
  { id: 'q-sample-upload', type: 'upload', required: true, points: 2, text: 'Unggah rencana tindak lanjut Anda setelah kelas ini (PDF atau foto).' },
];
const SAMPLE_ROWS = [
  { id: 'e-g1', userId: 'p4', daysAgo: 1, evaluated: false, essay: 'Di dermaga kami sering ada ceceran oli di jalur forklift. Saya akan memasang rambu sementara, melapor ke pengawas lewat kartu lapor bahaya, dan memastikan area dibersihkan sebelum alat lewat lagi.', file: 'rencana-tindak-lanjut-melati.pdf' },
  { id: 'e-g2', userId: 'p5', daysAgo: 4, evaluated: true, essay: 'Bahaya terjepit saat lashing peti kemas. Pengendaliannya: briefing sebelum kerja, memakai sarung tangan dan sepatu keselamatan, serta memastikan komunikasi radio dengan operator crane.', file: 'rtl-gilang.jpg' },
];
const SAMPLE_GRADED = {
  essay: 'Kabel listrik melintang di lorong gudang. Saya merapikannya dengan pelindung kabel, memberi tanda peringatan, lalu melaporkannya ke bagian pemeliharaan agar dipasang jalur permanen.',
  file: 'rencana-tindak-lanjut.pdf',
  note: 'Jawaban runtut dan rencana tindak lanjutnya jelas. Pertahankan.',
};

const blankSubmission = (enr, cls, questions, at) => ({
  enrollmentId: enr.id,
  userId: enr.userId,
  classId: cls.id,
  courseId: enr.courseId,
  test: 'postTest',
  attempt: 1,
  baseline: 0,
  at,
  questions: clone(questions),
  answers: {},
  files: {},
  status: 'WAITING',
  manual: {},
  note: '',
  trainerId: null,
  trainerName: '',
  gradedBy: null,
  gradedAt: null,
  history: [],
  score: null,
});
// Jawaban contoh: soal pilihan dijawab benar, kecuali soal pertama bila `miss`.
function sampleAnswers(questions, { essay, file, miss }) {
  const answers = {};
  questions.forEach((q, j) => {
    if (q.type === 'mc') answers[q.id] = miss && j === 0 ? ((q.answer ?? 0) + 1) % q.options.length : q.answer ?? 0;
    else if (q.type === 'essay') answers[q.id] = essay;
    else if (q.type === 'upload') answers[q.id] = file;
  });
  return answers;
}

export function ensureGrading() {
  const db = loadDb();
  if (db.sampleFlags?.gradingSample) return;
  mutate((d) => {
    d.sampleFlags = { ...(d.sampleFlags || {}), gradingSample: true };
    d.testSubmissions = d.testSubmissions || [];
    const base = d.enrollments.find((e) => e.id === 'e1');
    const cls = base && d.classes.find((k) => k.id === base.classId);
    const course = cls && d.courses.find((c) => c.id === cls.courseId);
    if (!cls?.postTest || !course) return;
    if (!needsGrading(cls.postTest)) cls.postTest.questions = [...cls.postTest.questions, ...clone(SAMPLE_QUESTIONS)];
    const questions = cls.postTest.questions.map(testQuestion);
    const stamp = (x) => x.format('YYYY-MM-DDTHH:mm:ss');

    SAMPLE_ROWS.forEach((row, i) => {
      if (d.enrollments.some((e) => e.id === row.id || (e.userId === row.userId && e.classId === cls.id))) return;
      const at = dayjs().subtract(row.daysAgo, 'day').hour(9 + i).minute(20).second(0);
      const chapters = {};
      cls.chapters.forEach((c) => {
        chapters[c.id] = { at: stamp(at.subtract(1, 'day')) };
      });
      const enr = {
        id: row.id,
        userId: row.userId,
        courseId: course.id,
        classId: cls.id,
        status: 'ONGOING',
        paidWith: null,
        pricePaid: 0,
        enrolledAt: stamp(at.subtract(12, 'day')),
        completedAt: null,
        learningSeconds: cls.chapters.reduce((s, c) => s + (c.minutes || 0), 0) * 60,
        progress: {
          preTest: cls.preTest ? { score: 67, passed: cls.preTestGraded ? false : null, at: stamp(at.subtract(11, 'day')) } : null,
          chapters,
          postTest: null,
          evaluation: row.evaluated ? { rating: 4, review: '', l1: { materi: 4, trainer: 5, penyelenggaraan: 4 }, at: stamp(at.add(10, 'minute')) } : null,
        },
        certificates: [],
      };
      d.enrollments.push(enr);
      const sub = { id: `ts-sample-${i + 1}`, ...blankSubmission(enr, cls, questions, stamp(at)), answers: sampleAnswers(questions, { ...row, miss: i > 0 }) };
      sub.autoScore = submissionPoints(sub).score;
      d.testSubmissions.push(sub);
      applyTestProgress(d, enr, cls, 'postTest');
    });

    // Satu contoh yang sudah dinilai: peserta yang sudah lulus kelas ini (nilainya tetap 100).
    const passed = d.enrollments.find((e) => e.classId === cls.id && e.status === 'COMPLETED' && e.progress.postTest?.passed && e.progress.postTest.score === 100 && !submissionsOf(d, e.id, 'postTest').length);
    if (passed) {
      const sub = { id: 'ts-sample-graded', ...blankSubmission(passed, cls, questions, passed.progress.postTest.at), answers: sampleAnswers(questions, SAMPLE_GRADED) };
      sub.autoScore = submissionPoints(sub).score;
      questions.filter(isManualQuestion).forEach((q) => {
        sub.manual[q.id] = q.points;
      });
      sub.status = 'GRADED';
      sub.score = submissionPoints(sub).score;
      sub.note = SAMPLE_GRADED.note;
      sub.gradedBy = 'Rina Kartika';
      sub.gradedByRole = 'Vendor';
      sub.gradedAt = stamp(dayjs(sub.at).add(1, 'day'));
      sub.history = [{ at: sub.gradedAt, by: 'Rina Kartika', role: 'Vendor', trainerName: '', from: null, to: sub.score }];
      d.testSubmissions.push(sub);
      applyTestProgress(d, passed, cls, 'postTest');
    }
  });
}
