// Detail kelas dari sisi Trainer: silabus, peserta dan progres,
// evaluasi. Hanya data yang tercatat; yang tidak ada dibiarkan kosong.
import dayjs from 'dayjs';
import { loadDb, mutate } from './db';
import { notify } from './notify';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { CERT_TYPES, METHODS, classTrainerIds, classTotalMinutes, entityName } from './rules';
import { classParticipants } from './opsApi';
import { EVAL3_STATUS, isEval3Class, supervisorOf } from './eval3Data';
import { classEval3View, classRows as eval3ClassRows } from './eval3Api';
import { canManageTrainer, trainerManaged } from './api';

const wait = () => new Promise((r) => setTimeout(r, 100));
const clone = (x) => JSON.parse(JSON.stringify(x));
const fail = (m) => {
  const e = new Error(m);
  e.userMessage = m;
  throw e;
};
// Peserta contoh (tanpa pendaftaran nyata): progres chapter mengikuti persen
// progres, atasan dan ulasan dari daftar contoh, dipilih tetap per peserta.
const hash = (x) => [...String(x)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
const SAMPLE_SUPERVISORS = [
  { name: 'Hari Wibowo', nipp: '101877', title: 'Manajer Operasi' },
  { name: 'Sri Mulyani Putri', nipp: '102540', title: 'Manajer SDM' },
  { name: 'Yusuf Maulana', nipp: '103119', title: 'Senior Manajer Teknik' },
  { name: 'Retno Andayani', nipp: '100962', title: 'Manajer Layanan Pelanggan' },
  { name: 'Dedi Kurniawan', nipp: '104203', title: 'Manajer Keselamatan Kerja' },
];
const SAMPLE_REVIEWS = [
  'Materinya runtut dan contohnya dekat dengan pekerjaan sehari-hari.',
  'Trainer menjawab pertanyaan dengan jelas dan sabar.',
  'Studi kasusnya membantu, tetapi waktunya terasa singkat.',
  'Langsung bisa saya terapkan di unit kerja.',
  'Sesi praktiknya paling bermanfaat.',
  'Penyampaiannya menarik dan tidak membosankan.',
];
const avg = (xs) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

// Ulasan untuk trainer (panel Trainer): tanpa nama, dan tanggalnya hanya bulan,
// supaya penulisnya tidak bisa dicocokkan dengan tanggal selesai di daftar peserta.
const anonymous = (r) => ({ rating: r.rating, text: r.text, month: (r.at || '').slice(0, 7) });
const byNewest = (a, b) => (b.at || '').localeCompare(a.at || '');
const reviewOf = (p, e) => {
  const h = hash(p.id);
  const sample = p.sample && p.rating != null && h % 5 < 2 ? SAMPLE_REVIEWS[h % SAMPLE_REVIEWS.length] : '';
  return { text: e?.progress?.evaluation?.review || sample, at: e?.progress?.evaluation?.at || (sample ? p.completedAt : '') };
};
export function trainerReviews(db, t) {
  const rows = db.classes
    .filter((k) => classTrainerIds(k).includes(t.id))
    .flatMap((k) => {
      const courseTitle = db.courses.find((c) => c.id === k.courseId)?.title || '';
      return classParticipants(db, k)
        .filter((p) => !['REJECTED', 'CANCELLED'].includes(p.status))
        .map((p) => ({ ...reviewOf(p, p.sample ? null : db.enrollments.find((x) => x.id === p.id)), rating: p.rating }))
        .filter((r) => r.text)
        .map((r) => ({ ...r, classId: k.id, className: k.name, courseTitle }));
    })
    .sort(byNewest);
  return [
    ...rows.map((r, i) => ({ id: `r${i}`, ...anonymous(r), classId: r.classId, className: r.className, courseTitle: r.courseTitle })),
    // Ulasan dari kelas sebelum dicatat di sistem ini.
    ...(t.reviews || []).map((text, i) => ({ id: `b${i}`, text, rating: null, month: '', classId: null, className: '', courseTitle: '' })),
  ];
}
// Yang tidak perlu dilihat trainer: siapa menilai apa, atasan, wallet, dan Evaluasi Level 3.
const forTrainer = (d) => ({
  ...d,
  wallet: { method: '', name: '', needApproval: false },
  eval3: null,
  participants: d.participants.map(({ rating, review, reviewAt, l1, supervisor, reminders, eval3, ...p }) => p),
  reviews: d.reviews.map(anonymous),
});

export async function getTrainerClass({ scope, trainerId, classId }) {
  await wait();
  const db = loadDb();
  const t = db.trainers.find((x) => x.id === trainerId);
  const k = db.classes.find((x) => x.id === classId);
  if (!t || !trainerManaged(db, t, scope) || !k || !classTrainerIds(k).includes(t.id)) fail('Kelas tidak ditemukan untuk trainer ini.');
  const course = db.courses.find((c) => c.id === k.courseId) || {};
  const chapters = (k.chapters || []).map((c) => ({ id: c.id, title: c.title, minutes: c.minutes, type: c.type, summary: c.summary, points: c.points || [], url: c.url || '', fileName: c.fileName || '', body: c.body || '', video: c.video || null, questions: (c.questions || []).map((q) => ({ id: q.id, text: q.text, options: q.options || [], answer: q.answer })) }));
  const enr = (db.enrollments || []).filter((e) => e.classId === k.id);
  const l3 = isEval3Class(k) ? eval3ClassRows(db, k) : [];
  const participants = classParticipants(db, k)
    .filter((p) => !['REJECTED', 'CANCELLED'].includes(p.status))
    .map((p) => {
      const e = p.sample ? null : enr.find((x) => x.id === p.id);
      const doneCount = Math.round((p.progress / 100) * chapters.length);
      const h = hash(p.id);
      const written = reviewOf(p, e);
      return {
        ...p,
        entityName: entityName(p.entityId),
        chapterDone: e ? chapters.map((c) => !!e.progress?.chapters?.[c.id]) : chapters.map((_, i) => i < doneCount),
        supervisor: e ? supervisorOf(e.userId) : SAMPLE_SUPERVISORS[h % SAMPLE_SUPERVISORS.length],
        review: written.text,
        reviewAt: written.at,
        userId: e?.userId || null,
        org: RESPONDENT_DIRECTORY.find((x) => x.id === e?.userId)?.org || '',
        chapterAt: e ? chapters.map((c) => e.progress?.chapters?.[c.id]?.at || null) : null,
        certs: (k.certificates || []).map((type) => ({ type, label: CERT_TYPES[type]?.label || type, issued: (p.certificates || []).includes(type) })),
        reminders: (e?.reminders || []).slice(-3).reverse(),
        eval3: l3.filter((r) => r.enrollmentId === p.id).map((r) => ({ stage: r.stage, status: r.status, label: EVAL3_STATUS[r.status]?.label || r.status, color: EVAL3_STATUS[r.status]?.color || 'gray', openAt: r.openAt, at: r.at, score: r.score })),
      };
    });
  chapters.forEach((c, i) => {
    c.doneCount = participants.filter((p) => p.chapterDone?.[i]).length;
  });
  const ratings = participants.map((p) => p.rating).filter((r) => r != null);
  const stars = [5, 4, 3, 2, 1].map((n) => ({ star: n, count: ratings.filter((r) => Math.round(r) === n).length }));
  const view = {
    trainer: { id: t.id, name: t.name },
    trainers: classTrainerIds(k).map((id) => db.trainers.find((x) => x.id === id)?.name).filter(Boolean),
    instructors: classTrainerIds(k).map((id) => db.trainers.find((x) => x.id === id)).filter(Boolean).map((x) => ({ name: x.name, position: x.position || '' })),
    course: { id: course.id, title: course.title, category: course.category || '', description: course.description || '' },
    canRemind: canManageTrainer(scope),
    eval3: isEval3Class(k) ? { stages: Number(k.evalStages) || 0, period: Number(k.evalPeriod) || 0 } : null,
    wallet: (() => {
      const w = (db.lmsWallets || []).find((x) => x.id === k.walletId);
      return { method: k.paymentMethod || 'IW', name: w?.name || '', needApproval: ['CW', 'GW', 'EW'].includes(k.paymentMethod) };
    })(),
    cls: { id: k.id, name: k.name, contentReady: k.contentStatus === 'READY', method: METHODS[k.method]?.label || '-', startDate: k.startDate, endDate: k.endDate, noEndDate: !!k.noEndDate, location: k.location || '', minutes: classTotalMinutes(k), hasPreTest: !!k.preTest, hasPostTest: !!k.postTest },
    chapters,
    participants,
    rating: avg(ratings),
    trainerRating: avg(participants.map((p) => p.l1?.trainer).filter(Boolean)),
    ratingCount: ratings.length,
    stars,
    satisfied: ratings.filter((r) => r >= 4).length,
    reviewCount: participants.filter((p) => p.review).length,
    reviews: participants
      .filter((p) => p.review)
      .map((p) => ({ name: p.name, entity: p.entityName, rating: p.rating, text: p.review, at: p.reviewAt }))
      .sort(byNewest)
      .slice(0, 10),
  };
  return clone(scope?.kind === 'trainer' ? forTrainer(view) : view);
}

const MIN_MSG = 10;
// Kirim pengingat ke peserta (lonceng notifikasi). Hanya pendaftaran nyata.
export async function remindParticipant({ scope, trainerId, classId, enrollmentId, message, by }) {
  await wait();
  return mutate((db) => {
    const t = db.trainers.find((x) => x.id === trainerId);
    const k = db.classes.find((x) => x.id === classId);
    if (!t || !k || !trainerManaged(db, t, scope) || !classTrainerIds(k).includes(t.id)) fail('Kelas tidak ditemukan untuk trainer ini.');
    if (!canManageTrainer(scope)) fail('Anda hanya bisa melihat data peserta.');
    const e = (db.enrollments || []).find((x) => x.id === enrollmentId && x.classId === k.id);
    if (!e) fail('Peserta contoh tidak punya akun, notifikasi tidak bisa dikirim.');
    const text = (message || '').trim();
    if (text.length < MIN_MSG) fail(`Pesan minimal ${MIN_MSG} huruf.`);
    const course = db.courses.find((c) => c.id === k.courseId);
    notify(db, { category: 'KURSUS', to: e.userId, title: 'Pengingat dari trainer', subject: `${course?.title || ''} · ${k.name}`, reason: text, approved: true, from: by || t.name, link: `/belajar/kelas/${e.id}` });
    const at = dayjs().format('YYYY-MM-DDTHH:mm:ss');
    e.reminders = [...(e.reminders || []), { at, by: by || '', text }];
    return at;
  });
}

// Hasil Evaluasi Level 3 kelas dari sisi Trainer (akses lewat trainer).
export async function getTrainerClassEval3({ scope, trainerId, classId }) {
  await wait();
  const db = loadDb();
  const t = db.trainers.find((x) => x.id === trainerId);
  const k = db.classes.find((x) => x.id === classId);
  if (!t || !k || !trainerManaged(db, t, scope) || !classTrainerIds(k).includes(t.id)) fail('Kelas tidak ditemukan untuk trainer ini.');
  if (scope?.kind === 'trainer') fail('Evaluasi Level 3 hanya dilihat Vendor dan Admin Corpu.');
  return clone(classEval3View(db, k, scope));
}
