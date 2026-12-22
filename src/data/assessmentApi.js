// "Backend" tiruan modul Assessment (survei dan asesmen): dibuat Admin Corpu,
// diisi pegawai, Vendor, atau Subcon sesuai target.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { USERS } from './seed';
import { activeUser } from './activeAccount';
import { QUESTION_TYPES, chartAllowed, defaultChart } from './seedExtra';
import { entityName, inScope } from './rules';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const today = () => dayjs().format('YYYY-MM-DD');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

export const ASSESSMENT_STATUS = {
  ACTIVE: { label: 'Aktif', color: 'teal' },
  SCHEDULED: { label: 'Terjadwal', color: 'blue' },
  DONE: { label: 'Selesai', color: 'gray' },
  DRAFT: { label: 'Draft', color: 'yellow' },
  ARCHIVED: { label: 'Diarsipkan', color: 'dark' },
};

export function assessmentStatus(a, d = today()) {
  if (a.archived) return 'ARCHIVED';
  if (!a.published) return 'DRAFT';
  if (a.schedule.end < d) return 'DONE';
  if (a.schedule.start > d) return 'SCHEDULED';
  return 'ACTIVE';
}

// Skor maksimal: pilihan tunggal = poin tertinggi, pilihan ganda = jumlah poin positif.
export function maxScore(a) {
  return a.questions.reduce((sum, q) => {
    if (q.type === 'single') return sum + Math.max(0, ...q.options.map((o) => Number(o.points) || 0));
    if (q.type === 'multi') return sum + q.options.reduce((s, o) => s + Math.max(0, Number(o.points) || 0), 0);
    return sum;
  }, 0);
}

export function scoreAnswers(a, answers = {}) {
  return a.questions.reduce((sum, q) => {
    const v = answers[q.id];
    if (q.type === 'single') return sum + (Number(q.options.find((o) => o.id === v)?.points) || 0);
    if (q.type === 'multi') return sum + q.options.filter((o) => (v || []).includes(o.id)).reduce((s, o) => s + (Number(o.points) || 0), 0);
    return sum;
  }, 0);
}

// Pilihan "Lainnya" disimpan sebagai OTHER; teksnya di answers[otherKey(q)].
export const OTHER = '__other';
export const otherKey = (q) => `${q.id}${OTHER}`;

// Terjawab = ada pilihan/isi; bila memilih "Lainnya", teksnya wajib diisi.
export function isAnswered(q, answers = {}) {
  const v = answers[q.id];
  const otherText = (answers[otherKey(q)] || '').trim();
  if (q.type === 'multi') return Array.isArray(v) && v.length > 0 && (!v.includes(OTHER) || !!otherText);
  if (q.type === 'single') return !!v && (v !== OTHER || !!otherText);
  if (q.type === 'rating') return Number(v) >= 1;
  return v !== undefined && v !== null && String(v).trim() !== '';
}

export function tooLong(q, answers = {}) {
  return (q.type === 'short' || q.type === 'long') && q.maxLength && String(answers[q.id] || '').length > q.maxLength;
}

// Perkiraan jumlah target (prototype tidak punya direktori pegawai lengkap).
function targetCount(a) {
  const t = a.target;
  let n = (t.userIds || []).length;
  if (t.roles.includes('peserta')) n += (t.orgs || []).length ? t.orgs.length * 7 : Math.max(1, t.entityIds.length) * 9;
  if (t.roles.includes('vendor')) n += 6;
  if (t.roles.includes('subcon')) n += 4;
  return n;
}

function summary(db, a) {
  const responses = (db.assessmentResponses || []).filter((r) => r.assessmentId === a.id);
  const max = maxScore(a);
  const scores = responses.map((r) => scoreAnswers(a, r.answers));
  const ratingQs = a.questions.filter((q) => q.type === 'rating');
  const ratings = responses.flatMap((r) => ratingQs.map((q) => Number(r.answers[q.id])).filter((x) => x > 0));
  const target = Math.max(targetCount(a), responses.length);
  return {
    ...a,
    status: assessmentStatus(a),
    responseCount: responses.length,
    targetCount: target,
    responseRate: target ? Math.round((responses.length / target) * 100) : 0,
    maxScore: max,
    avgScore: max && scores.length ? Math.round((scores.reduce((x, y) => x + y, 0) / scores.length) * 10) / 10 : null,
    avgRating: ratings.length ? Math.round((ratings.reduce((x, y) => x + y, 0) / ratings.length) * 100) / 100 : null,
    avgDurationMin: responses.length ? Math.round(responses.reduce((s, r) => s + r.durationSec, 0) / responses.length / 6) / 10 : null,
    entityName: entityName(a.entityId),
  };
}

const visibleToAdmin = (a, scope) => scope?.kind !== 'admin' || inScope(scope, a.entityId);

export async function getAssessments({ scope } = {}) {
  await wait();
  const db = loadDb();
  return clone(
    (db.assessments || [])
      .filter((a) => visibleToAdmin(a, scope))
      .map((a) => summary(db, a))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );
}

export async function getAssessment({ id, scope }) {
  await wait();
  const db = loadDb();
  const a = (db.assessments || []).find((x) => x.id === id);
  if (!a || !visibleToAdmin(a, scope)) fail('Assessment tidak ditemukan.');
  const responses = (db.assessmentResponses || [])
    .filter((r) => r.assessmentId === id)
    .map((r) => ({ ...r, score: scoreAnswers(a, r.answers), entityName: entityName(r.entityId) }))
    .sort((x, y) => y.submittedAt.localeCompare(x.submittedAt));
  return clone({ ...summary(db, a), responses });
}

export function newAssessmentDraft({ scope, user }) {
  const start = dayjs().format('YYYY-MM-DD');
  return {
    id: null,
    title: '',
    description: '',
    category: null,
    module: 'LMS',
    initiator: user ? `${user.name} (${user.title})` : 'Admin Corpu',
    banner: null,
    color: 0,
    anonymous: false,
    singleResponse: true,
    entityId: scope?.entityId || 'e0',
    target: { roles: ['peserta'], entityIds: scope?.entityIds ? [...scope.entityIds] : [], orgs: [], userIds: [], mandatory: false },
    schedule: { start, end: dayjs().add(30, 'day').format('YYYY-MM-DD'), reminder: { enabled: true, startBefore: 3, everyDays: 3 } },
    questions: [{ id: uid('q'), type: 'single', text: '', required: true, chart: 'pie', image: null, allowOther: false, maxLength: null, options: [{ id: uid('o'), label: '', points: 0, image: null }, { id: uid('o'), label: '', points: 0, image: null }] }],
  };
}

export const plainText = (html = '') => String(html).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

// Pemeriksaan per langkah builder; dipakai juga oleh layar supaya pesan sama.
export function assessmentProblems(a) {
  const p = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  if (!(a.title || '').trim()) p[1].push('Judul survey');
  if (!a.category) p[1].push('Kategori topik');
  if (!a.module) p[1].push('Modul');
  if (plainText(a.description).length > 2000) p[1].push('Deskripsi maksimal 2.000 karakter');
  if (!a.questions.length) p[2].push('Minimal satu pertanyaan');
  a.questions.forEach((q, i) => {
    if (!(q.text || '').trim()) p[2].push(`Pertanyaan ${i + 1}: teks pertanyaan`);
    if ((q.type === 'single' || q.type === 'multi') && q.options.filter((o) => (o.label || '').trim()).length < 2) {
      p[2].push(`Pertanyaan ${i + 1}: minimal dua pilihan jawaban`);
    }
  });
  if (!a.target.roles.length && !(a.target.userIds || []).length) p[3].push('Pilih minimal satu role atau user responden');
  if (!a.schedule.start || !a.schedule.end) p[4].push('Tanggal mulai dan batas akhir');
  else if (a.schedule.end < a.schedule.start) p[4].push('Batas akhir tidak boleh sebelum tanggal mulai');
  return p;
}

export async function saveAssessment({ scope, data, publish = false }) {
  await wait();
  return mutate((db) => {
    if (!(data.title || '').trim()) fail('Isi judul assessment sebelum disimpan.');
    if (publish) {
      const all = Object.values(assessmentProblems(data)).flat();
      if (all.length) fail(`Lengkapi dulu: ${all.join('; ')}.`);
    }
    db.assessments = db.assessments || [];
    const clean = {
      ...clone(data),
      questions: data.questions.map((q) => ({
        ...q,
        chart: chartAllowed(q.type, q.chart) ? q.chart : defaultChart(q.type),
        options: q.type === 'single' || q.type === 'multi' ? q.options.filter((o) => (o.label || '').trim()) : [],
      })),
    };
    // Role pegawai tanpa entitas berarti semua entitas dalam cakupan admin.
    if (clean.target.roles.includes('peserta') && !clean.target.entityIds.length) clean.target.entityIds = [...(scope?.entityIds || ['e0'])];
    if (data.id) {
      const cur = db.assessments.find((x) => x.id === data.id);
      if (!cur) fail('Assessment tidak ditemukan.');
      const hasResponses = (db.assessmentResponses || []).some((r) => r.assessmentId === cur.id);
      if (hasResponses && JSON.stringify(cur.questions.map((q) => q.id)) !== JSON.stringify(clean.questions.map((q) => q.id))) {
        fail('Assessment ini sudah punya jawaban. Pertanyaan tidak bisa ditambah atau dihapus; ubah teksnya saja.');
      }
      Object.assign(cur, clean, { published: publish || cur.published, updatedAt: now() });
      return cur.id;
    }
    const id = uid('as');
    db.assessments.unshift({ ...clean, id, published: publish, archived: false, createdAt: now(), entityId: data.entityId || scope?.entityId || 'e0' });
    return id;
  });
}

export async function setAssessmentArchived({ id, archived }) {
  await wait();
  return mutate((db) => {
    const a = db.assessments.find((x) => x.id === id);
    if (!a) fail('Assessment tidak ditemukan.');
    a.archived = archived;
    return true;
  });
}

export async function deleteAssessment({ id }) {
  await wait();
  return mutate((db) => {
    const a = db.assessments.find((x) => x.id === id);
    if (!a) fail('Assessment tidak ditemukan.');
    if (a.published && !a.archived) fail('Assessment yang sudah terbit diarsipkan dulu sebelum dihapus.');
    db.assessments = db.assessments.filter((x) => x.id !== id);
    db.assessmentResponses = (db.assessmentResponses || []).filter((r) => r.assessmentId !== id);
    return true;
  });
}

export async function duplicateAssessment({ id }) {
  await wait();
  return mutate((db) => {
    const a = db.assessments.find((x) => x.id === id);
    if (!a) fail('Assessment tidak ditemukan.');
    const copy = { ...clone(a), id: uid('as'), title: `${a.title} (salinan)`, published: false, archived: false, createdAt: now() };
    db.assessments.unshift(copy);
    return copy.id;
  });
}

// ---------- Sisi responden ----------

function respondent(role) {
  const u = activeUser(role) || USERS.peserta;
  return { userId: u.id, name: u.name, nipp: u.nipp, org: u.org, entityId: u.entityId || (role === 'vendor' ? 'e1' : 'e0'), role: role === 'peserta' ? 'peserta' : role };
}

// Responden cocok bila dipilih langsung (user), atau role-nya dipilih dan, untuk
// pegawai, entitas serta organisasinya masuk pilihan (kosong = semua).
function targeted(a, who) {
  const t = a.target;
  if ((t.userIds || []).includes(who.userId)) return true;
  if (!t.roles.includes(who.role)) return false;
  if (who.role !== 'peserta') return true;
  const entityOk = !t.entityIds.length || t.entityIds.includes(who.entityId);
  const orgOk = !(t.orgs || []).length || t.orgs.includes(who.org);
  return entityOk && orgOk;
}

export async function getMyAssessments({ role = 'peserta' } = {}) {
  await wait();
  const db = loadDb();
  const who = respondent(role);
  return clone(
    (db.assessments || [])
      .filter((a) => a.published && !a.archived && targeted(a, who))
      .map((a) => {
        const status = assessmentStatus(a);
        const mine = (db.assessmentResponses || []).find((r) => r.assessmentId === a.id && r.userId === who.userId);
        const draft = db.assessmentDrafts?.[who.userId]?.[a.id];
        const answered = draft ? a.questions.filter((q) => isAnswered(q, draft.answers)).length : 0;
        return {
          ...a,
          status,
          submittedAt: mine?.submittedAt || null,
          myScore: mine ? scoreAnswers(a, mine.answers) : null,
          maxScore: maxScore(a),
          draftAnswered: answered,
          daysLeft: dayjs(a.schedule.end).diff(dayjs().startOf('day'), 'day'),
        };
      })
      .filter((a) => a.status !== 'SCHEDULED')
      .sort((x, y) => Number(!!x.submittedAt) - Number(!!y.submittedAt) || Number(y.target.mandatory) - Number(x.target.mandatory) || x.schedule.end.localeCompare(y.schedule.end)),
  );
}

export async function getAssessmentToFill({ id, role = 'peserta' }) {
  await wait();
  const db = loadDb();
  const who = respondent(role);
  const a = (db.assessments || []).find((x) => x.id === id);
  if (!a || !a.published || a.archived || !targeted(a, who)) fail('Assessment tidak tersedia untuk Anda.');
  const mine = (db.assessmentResponses || []).find((r) => r.assessmentId === a.id && r.userId === who.userId);
  return clone({
    ...a,
    status: assessmentStatus(a),
    myResponse: mine ? { ...mine, score: scoreAnswers(a, mine.answers) } : null,
    maxScore: maxScore(a),
    draft: db.assessmentDrafts?.[who.userId]?.[a.id] || null,
  });
}

export async function saveAssessmentDraft({ id, role = 'peserta', answers }) {
  await wait(40);
  return mutate((db) => {
    const who = respondent(role);
    db.assessmentDrafts = db.assessmentDrafts || {};
    db.assessmentDrafts[who.userId] = db.assessmentDrafts[who.userId] || {};
    db.assessmentDrafts[who.userId][id] = { answers: clone(answers), savedAt: now() };
    return now();
  });
}

export async function submitAssessment({ id, role = 'peserta', answers, startedAt }) {
  await wait();
  return mutate((db) => {
    const who = respondent(role);
    const a = db.assessments.find((x) => x.id === id);
    if (!a || !targeted(a, who)) fail('Assessment tidak tersedia untuk Anda.');
    const st = assessmentStatus(a);
    if (st !== 'ACTIVE') fail('Periode pengisian sudah ditutup.');
    if (a.singleResponse && db.assessmentResponses.some((r) => r.assessmentId === id && r.userId === who.userId)) {
      fail('Anda sudah mengisi assessment ini.');
    }
    const missing = a.questions.map((q, i) => (q.required && !isAnswered(q, answers) ? i + 1 : null)).filter(Boolean);
    if (missing.length) fail(`Pertanyaan wajib belum dijawab: nomor ${missing.join(', ')}.`);
    const long = a.questions.map((q, i) => (tooLong(q, answers) ? i + 1 : null)).filter(Boolean);
    if (long.length) fail(`Jawaban melebihi batas karakter: nomor ${long.join(', ')}.`);
    db.assessmentResponses.push({
      id: uid('rs'),
      assessmentId: id,
      userId: who.userId,
      name: who.name,
      nipp: who.nipp,
      entityId: who.entityId,
      role: who.role,
      answers: clone(answers),
      submittedAt: now(),
      durationSec: startedAt ? Math.max(30, dayjs().diff(dayjs(startedAt), 'second')) : 180,
    });
    if (db.assessmentDrafts?.[who.userId]) delete db.assessmentDrafts[who.userId][id];
    return scoreAnswers(a, answers);
  });
}

export { QUESTION_TYPES };
