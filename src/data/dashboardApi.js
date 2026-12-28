// Dashboard LMS (catatan user 2026-11-19): ringkasan seluruh LMS dalam cakupan
// pengguna dengan filter periode, entitas, dimensi pegawai (organisasi, rumpun,
// fungsi jabatan) dan dimensi kursus (rumpun, fungsi, organisasi penyelenggara,
// penyelenggara, metode). Setiap angka utama dibandingkan dengan periode
// sebelumnya yang panjangnya sama.
//
// Sumber data nyata (lihat docs/teknis): pegawai tb_employee (company_id,
// group_id → organisasi, position_id → rumpun/fungsi), peserta
// tb_lms_class_participant, LH tb_lms_chapter_progress, wallet tb_lms_wallet /
// tb_lms_transaction. Di prototype, organisasi/rumpun/fungsi peserta diisi
// contoh dari daftar nyata staging (ditandai "contoh").
import dayjs from 'dayjs';
import { average, eval3Rows, eval3Summary, evalQuestionsOf, maxPoints, pointsOf, sampleEval3Rows } from './eval3Data';
import { loadDb } from './db';
import { METHODS, descendantIds, entityName, inScope } from './rules';
import { ORGANIZERS, RUMPUN_JABATAN, courseFunctions } from './orgData';
import { EMPLOYEES, USERS } from './seed';
import { rnd, PEOPLE_ALL, classParticipants, classPhase, scopedCourses, txStatus } from './opsApi';

const wait = (ms = 160) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));
const avg = (list) => (list.length ? Math.round((list.reduce((s, v) => s + v, 0) / list.length) * 10) / 10 : null);
const pct = (a, b) => (b ? Math.round((a / b) * 100) : null);
const round1 = (v) => Math.round(v * 10) / 10;

function hash(str) {
  let h = 0;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

// Organisasi, rumpun, dan fungsi jabatan pegawai (contoh, deterministik per NIPP).
const ALL_FN = RUMPUN_JABATAN.flatMap((r) => r.functions.map((f) => ({ rumpun: r.name, fungsi: f })));
export function employeeDims(nipp) {
  const h = hash(String(nipp || '0'));
  const fn = ALL_FN[h % ALL_FN.length];
  return { org: ORGANIZERS[(h >> 3) % ORGANIZERS.length], rumpun: fn.rumpun, fungsi: fn.fungsi };
}

// Jabatan, unit kerja saat ini, status pekerja, dan status keluar (UAT sertifikat).
// Prototype: jabatan dari data pengguna/pegawai bila ada, sisanya contoh deterministik
// per NIPP. Di produk diambil dari tb_employee (posisi, unit, status kepegawaian,
// tanggal/alasan berhenti).
export const WORKER_STATUS = ['Pegawai Pelindo', 'PKWT', 'PKWTT anak usaha', 'TAD'];
const SAMPLE_POSITIONS = ['Staf Operasi Terminal', 'Supervisor Operasi', 'Ahli K3 Muda', 'Staf SDM', 'Manajer Keuangan', 'Operator Alat Bongkar Muat', 'Staf Pengadaan', 'Asisten Manajer Teknik'];
const KNOWN_NIPP = new Set(Object.values(USERS).map((u) => u.nipp));
export function employeeProfile(nipp) {
  const key = String(nipp || '0');
  const h = hash(`${key}:profil`);
  const user = Object.values(USERS).find((u) => u.nipp === key);
  const emp = EMPLOYEES.find((e) => e.nipp === key);
  const status = h % 10;
  // Sekitar 1 dari 12 pegawai contoh sudah tidak aktif; akun yang dipakai demo selalu aktif.
  const exitRoll = (h >> 5) % 24;
  return {
    jabatan: user?.title || emp?.position || SAMPLE_POSITIONS[(h >> 2) % SAMPLE_POSITIONS.length],
    unit: emp?.unit || user?.org || employeeDims(key).org,
    workerStatus: WORKER_STATUS[status < 6 ? 0 : status < 8 ? 1 : status < 9 ? 2 : 3],
    exit: KNOWN_NIPP.has(key) ? null : exitRoll === 0 ? 'Pensiun' : exitRoll === 1 ? 'Resign' : null,
  };
}


// Periode bawaan: tahun berjalan (1 Januari–31 Desember).
export function defaultPeriod(today = dayjs()) {
  return { from: today.startOf('year').format('YYYY-MM-DD'), to: today.endOf('year').format('YYYY-MM-DD') };
}

function previousPeriod({ from, to }) {
  const f = dayjs(from);
  const t = dayjs(to);
  // Rentang bulan penuh (bulan, triwulan, tahun): bandingkan dengan jumlah bulan yang sama, bukan jumlah hari (tahun kabisat).
  if (f.date() === 1 && t.isSame(t.endOf('month'), 'day')) {
    const months = t.diff(f, 'month') + 1;
    return { from: f.subtract(months, 'month').format('YYYY-MM-DD'), to: f.subtract(1, 'day').format('YYYY-MM-DD') };
  }
  const days = dayjs(to).diff(dayjs(from), 'day') + 1;
  const pTo = dayjs(from).subtract(1, 'day');
  return { from: pTo.subtract(days - 1, 'day').format('YYYY-MM-DD'), to: pTo.format('YYYY-MM-DD') };
}

// Semua baris peserta per kelas (dengan dimensi kursus dan pegawai), sebelum filter periode.
function buildRows(db, scope, f) {
  const today = dayjs().format('YYYY-MM-DD');
  const entityIds = f.entity && f.entity !== 'all' ? new Set(descendantIds(f.entity)) : null;
  const courses = scopedCourses(db, scope).filter((c) => {
    const classes = db.classes.filter((k) => k.courseId === c.id && !k.archived);
    if (f.courseRumpun && (c.category || 'Lainnya') !== f.courseRumpun) return false;
    if (f.courseFungsi && !courseFunctions({ ...c, classes }).includes(f.courseFungsi)) return false;
    if (f.courseOrg && c.organizer !== f.courseOrg) return false;
    if (f.organizer === 'corpu' && c.organizerType === 'vendor') return false;
    if (f.organizer && f.organizer !== 'corpu' && c.vendorId !== f.organizer) return false;
    return true;
  });
  const byId = Object.fromEntries(courses.map((c) => [c.id, c]));
  const classes = db.classes.filter((k) => byId[k.courseId] && !k.archived && (!f.method || k.method === f.method));
  const keepPerson = (p) => {
    if (entityIds && !entityIds.has(p.entityId)) return false;
    if (f.org && p.org !== f.org) return false;
    if (f.rumpun && p.rumpun !== f.rumpun) return false;
    if (f.fungsi && p.fungsi !== f.fungsi) return false;
    return true;
  };
  const participants = classes.flatMap((k) =>
    classParticipants(db, k, today)
      .map((p) => ({ ...p, ...employeeDims(p.nipp), classId: k.id, courseId: k.courseId, startDate: k.startDate, endDate: k.endDate }))
      .filter(keepPerson),
  );
  return { courses, byId, classes, participants, keepPerson, today };
}

const overlaps = (k, { from, to }) => (k.noEndDate || (k.endDate || k.startDate || '') >= from) && (k.startDate || '') <= to;

function kpis(rows, period, directory) {
  const classes = rows.classes.filter((k) => overlaps(k, period));
  const ids = new Set(classes.map((k) => k.id));
  const ps = rows.participants.filter((p) => ids.has(p.classId));
  const completed = ps.filter((p) => p.status === 'COMPLETED');
  const learners = new Set(ps.map((p) => p.nipp));
  const lh = ps.reduce((s, p) => s + p.learningHours, 0);
  const l1 = ps.filter((p) => p.l1);
  const reached = directory ? directory.filter((p) => learners.has(p.nipp)).length : null;
  return {
    classes,
    ps,
    value: {
      learners: learners.size,
      enrollments: ps.length,
      reach: directory ? pct(reached, directory.length) : null,
      reached,
      directory: directory ? directory.length : null,
      completionRate: pct(completed.length, ps.length),
      completed: completed.length,
      learningHours: Math.round(lh),
      lhPerLearner: learners.size ? round1(lh / learners.size) : null,
      certificates: ps.reduce((s, p) => s + p.certificates.length, 0),
      satisfaction: l1.length ? avg(l1.map((p) => (p.l1.materi + p.l1.trainer + p.l1.penyelenggaraan) / 3)) : null,
      responses: l1.length,
    },
  };
}

function groupBy(ps, key, labelOf = (k) => k) {
  const m = {};
  ps.forEach((p) => {
    const k = p[key] || 'Lainnya';
    m[k] = m[k] || { key: k, label: labelOf(k), learners: new Set(), enrollments: 0, completed: 0, lh: 0 };
    m[k].learners.add(p.nipp);
    m[k].enrollments += 1;
    if (p.status === 'COMPLETED') m[k].completed += 1;
    m[k].lh += p.learningHours;
  });
  return Object.values(m)
    .map((g) => ({ key: g.key, label: g.label, learners: g.learners.size, enrollments: g.enrollments, completionRate: pct(g.completed, g.enrollments), learningHours: Math.round(g.lh) }))
    .sort((a, b) => b.learners - a.learners);
}

// Sebaran per entitas diurutkan dari persentase selesai, lalu jumlah peserta (rapat BPO 2026-12-23).
const byCompletion = (a, b) => (b.completionRate || 0) - (a.completionRate || 0) || b.learners - a.learners;

function monthsOf({ from, to }) {
  const out = [];
  let m = dayjs(from).startOf('month');
  const end = dayjs(to).startOf('month');
  while (!m.isAfter(end)) {
    out.push(m);
    m = m.add(1, 'month');
  }
  return out.slice(-12);
}

// Dampak pelatihan (Evaluasi Level 3): tahap yang dibuka dalam periode. Peserta
// pelengkap memakai penilaian contoh yang ditandai.
function impactSummary(db, rows, period) {
  const ids = new Set(rows.classes.map((k) => k.id));
  const all = [...eval3Rows(db), ...rows.classes.flatMap((k) => sampleEval3Rows(k, rows.byId[k.courseId], rows.participants.filter((p) => p.classId === k.id), rnd))];
  const inScopeRows = all.filter((r) => ids.has(r.classId) && rows.keepPerson({ ...r.person, ...employeeDims(r.person.nipp) }));
  const list = inScopeRows.filter((r) => r.openAt && r.openAt >= period.from && r.openAt <= period.to);
  const done = list.filter((r) => r.status === 'DONE');
  const questions = {};
  done.forEach((r) => evalQuestionsOf(db.classes.find((k) => k.id === r.classId)).forEach((q) => {
    const max = maxPoints(q);
    if (!max) return;
    (questions[q.text] = questions[q.text] || []).push(Math.round((pointsOf(q, r.answers[q.id]) / max) * 100));
  }));
  const courses = [...new Set(list.map((r) => r.courseId))].map((id) => {
    const c = list.filter((r) => r.courseId === id);
    return { id, title: c[0].courseTitle, ...eval3Summary(c) };
  });
  return {
    ...eval3Summary(list),
    classes: new Set(list.map((r) => r.classId)).size,
    questions: Object.entries(questions).map(([text, v]) => ({ text, average: Math.round(average(v)), count: v.length })).sort((a, b) => a.average - b.average),
    courses: courses.sort((a, b) => (b.average ?? -1) - (a.average ?? -1)),
  };
}

export async function getDashboard({ scope, filters = {} } = {}) {
  await wait();
  const db = loadDb();
  const f = { ...filters };
  const period = f.from && f.to ? { from: f.from, to: f.to } : defaultPeriod();
  const prev = previousPeriod(period);
  const admin = scope?.kind === 'admin';
  const rows = buildRows(db, scope, f);

  // Pegawai dalam cakupan untuk jangkauan (Admin saja).
  const directory = admin
    ? PEOPLE_ALL.filter((p) => inScope(scope, p.entityId))
        .map((p) => ({ ...p, ...employeeDims(p.nipp) }))
        .filter(rows.keepPerson)
    : null;

  const cur = kpis(rows, period, directory);
  const before = kpis(rows, prev, directory);
  const ps = cur.ps;

  // Tren per bulan dalam periode.
  const trend = monthsOf(period).map((m) => ({
    label: m.format('MMM YY'),
    // Bulan yang belum tiba: garisnya tidak digambar.
    future: m.isAfter(dayjs(), 'month'),
    enrolled: ps.filter((p) => p.enrolledAt && dayjs(p.enrolledAt).isSame(m, 'month')).length,
    completed: ps.filter((p) => p.completedAt && dayjs(p.completedAt).isSame(m, 'month')).length,
    learningHours: Math.round(ps.filter((p) => p.startDate && dayjs(p.startDate).isSame(m, 'month')).reduce((s, p) => s + p.learningHours, 0)),
  }));

  // Corong: terdaftar → mulai → selesai → lulus → bersertifikat.
  const funnel = [
    { label: 'Terdaftar', value: ps.length },
    { label: 'Mulai belajar', value: ps.filter((p) => p.progress > 0 || p.status === 'COMPLETED').length },
    { label: 'Selesai', value: ps.filter((p) => p.status === 'COMPLETED').length },
    { label: 'Lulus post-test', value: ps.filter((p) => p.status === 'COMPLETED' && p.passed !== false).length },
    { label: 'Bersertifikat', value: ps.filter((p) => p.certificates.length > 0).length },
  ];

  // Kualitas.
  const withPost = ps.filter((p) => p.postTest !== null);
  const withBoth = ps.filter((p) => p.postTest !== null && p.preTest !== null);
  const l1 = ps.filter((p) => p.l1);
  const courseQuality = rows.courses
    .map((c) => {
      const cps = ps.filter((p) => p.courseId === c.id);
      const rated = cps.filter((p) => p.rating !== null);
      return { id: c.id, title: c.title, learners: cps.length, rating: avg(rated.map((p) => p.rating)), completionRate: pct(cps.filter((p) => p.status === 'COMPLETED').length, cps.length) };
    })
    .filter((c) => c.rating !== null && c.learners >= 3);

  const topCourses = [...courseQuality].sort((a, b) => b.rating - a.rating).slice(0, Math.min(5, Math.ceil(courseQuality.length / 2)));

  // Penyelenggaraan.
  const classes = cur.classes;
  // Kelas tanpa batas peserta tidak dihitung dalam keterisian kursi.
  const limited = classes.filter((k) => !k.unlimitedQuota);
  const quota = limited.reduce((s, k) => s + (Number(k.quota) || 0), 0);
  const seats = limited.reduce((s, k) => s + ps.filter((p) => p.classId === k.id).length, 0);
  const subs = (db.submissions || []).filter((s) => {
    if (scope?.kind === 'vendor') return s.createdBy === 'vendor' && s.vendorId === scope.vendorId;
    if (admin) return inScope(scope, s.targetEntityId) && (s.createdBy !== 'vendor' || s.status !== 'DRAFT');
    return false;
  });
  const reqs = (db.courseRequests || []).filter((r) => (scope?.kind === 'vendor' ? r.vendorId === scope.vendorId : admin && inScope(scope, r.entityId)));

  // Biaya dan wallet (Admin): pembayaran kelas dari Corporate/Group Wallet dan
  // pemakaian Individual Wallet dalam periode.
  let cost = null;
  if (admin) {
    const inP = (at) => at && at.slice(0, 10) >= period.from && at.slice(0, 10) <= period.to;
    const lmsDebits = (db.lmsWallets || [])
      .filter((w) => inScope(scope, w.entityId))
      .flatMap((w) => w.transactions.filter((t) => t.type === 'DEBIT' && txStatus(t) === 'APPROVED' && inP(t.at)).map((t) => ({ ...t, walletType: w.type })));
    const corporate = lmsDebits.filter((t) => t.walletType === 'CW').reduce((s, t) => s + t.amount, 0);
    const group = lmsDebits.filter((t) => t.walletType === 'GW').reduce((s, t) => s + t.amount, 0);
    const entity = lmsDebits.filter((t) => t.walletType === 'EW').reduce((s, t) => s + t.amount, 0);
    const individual = (db.walletTx || []).filter((t) => t.action === 'reduction' && t.wallet === 'personal' && inP(t.at)).reduce((s, t) => s + t.amount, 0);
    const total = corporate + group + entity + individual;
    cost = {
      total,
      byWallet: [
        { label: 'Corporate Wallet', value: corporate },
        { label: 'Group Wallet', value: group },
        { label: 'Entitas Wallet', value: entity },
        { label: 'Individual Wallet', value: individual },
      ],
      perLearner: cur.value.learners ? Math.round(total / cur.value.learners) : null,
      perHour: cur.value.learningHours ? Math.round(total / cur.value.learningHours) : null,
    };
  }

  // Tabel rinci.
  const courseRows = rows.courses
    .map((c) => {
      const cps = ps.filter((p) => p.courseId === c.id);
      const ck = classes.filter((k) => k.courseId === c.id);
      return {
        id: c.id,
        title: c.title,
        rumpun: c.category || 'Lainnya',
        organizer: c.organizerType === 'vendor' ? db.vendors.find((v) => v.id === c.vendorId)?.name || 'Vendor' : 'Corpu',
        entityName: entityName(c.entityId),
        classes: ck.length,
        learners: new Set(cps.map((p) => p.nipp)).size,
        completionRate: pct(cps.filter((p) => p.status === 'COMPLETED').length, cps.length),
        learningHours: Math.round(cps.reduce((s, p) => s + p.learningHours, 0)),
        avgScore: avg(cps.filter((p) => p.postTest !== null).map((p) => p.postTest)),
        rating: avg(cps.filter((p) => p.rating !== null).map((p) => p.rating)),
      };
    })
    .filter((c) => c.classes > 0)
    .sort((a, b) => b.learners - a.learners);
  const classRows = classes
    .map((k) => {
      const c = rows.byId[k.courseId];
      const cps = ps.filter((p) => p.classId === k.id);
      return {
        id: k.id,
        name: k.name,
        courseTitle: c.title,
        method: METHODS[k.method]?.label || '-',
        startDate: k.startDate,
        endDate: k.endDate,
        phase: classPhase(k, rows.today),
        quota: Number(k.quota) || 0,
        learners: cps.length,
        completionRate: pct(cps.filter((p) => p.status === 'COMPLETED').length, cps.length),
        contentReady: k.contentStatus === 'READY',
        avgScore: avg(cps.filter((p) => p.postTest !== null).map((p) => p.postTest)),
      };
    })
    .sort((a, b) => (b.startDate || '').localeCompare(a.startDate || ''));

  // Pilihan filter.
  const allCourses = scopedCourses(db, scope);
  const options = {
    entities: admin ? (scope.entityIds || []).map((id) => ({ value: id, label: entityName(id) })) : [],
    orgs: ORGANIZERS,
    rumpun: RUMPUN_JABATAN.map((r) => r.name),
    functions: Object.fromEntries(RUMPUN_JABATAN.map((r) => [r.name, r.functions])),
    courseRumpun: [...new Set(allCourses.map((c) => c.category || 'Lainnya'))].sort(),
    courseOrgs: [...new Set(allCourses.map((c) => c.organizer).filter(Boolean))].sort(),
    organizers: admin
      ? [{ value: 'corpu', label: 'Corpu' }, ...[...new Set(allCourses.filter((c) => c.organizerType === 'vendor').map((c) => c.vendorId))].map((id) => ({ value: id, label: db.vendors.find((v) => v.id === id)?.name || id }))]
      : [],
    methods: Object.entries(METHODS).map(([value, m]) => ({ value, label: m.label })),
  };

  const entities = groupBy(ps, 'entityId', entityName).sort(byCompletion);
  return clone({
    period,
    previous: prev,
    hasSample: ps.some((p) => p.sample),
    kpi: cur.value,
    kpiPrev: before.value,
    trend,
    funnel,
    byEntity: entities.slice(0, 10),
    byRumpun: groupBy(ps, 'rumpun').slice(0, 10),
    byOrg: groupBy(ps, 'org').slice(0, 10),
    quality: {
      avgPost: avg(withPost.map((p) => p.postTest)),
      passRate: pct(withPost.filter((p) => p.passed).length, withPost.length),
      passed: withPost.filter((p) => p.passed).length,
      tested: withPost.length,
      avgPre: avg(withBoth.map((p) => p.preTest)),
      avgPostPaired: avg(withBoth.map((p) => p.postTest)),
      paired: withBoth.length,
      l1: l1.length
        ? { materi: avg(l1.map((p) => p.l1.materi)), trainer: avg(l1.map((p) => p.l1.trainer)), penyelenggaraan: avg(l1.map((p) => p.l1.penyelenggaraan)), responses: l1.length }
        : null,
      // Tertinggi dan terendah tidak saling tumpang tindih bila kursus sedikit.
      top: topCourses,
      bottom: [...courseQuality].filter((c) => !topCourses.some((t) => t.id === c.id)).sort((a, b) => a.rating - b.rating).slice(0, 5),
    },
    eval3: impactSummary(db, rows, period),
    operations: {
      classes: classes.length,
      byPhase: ['UPCOMING', 'RUNNING', 'DONE'].map((ph) => ({ key: ph, value: classes.filter((k) => classPhase(k, rows.today) === ph).length })),
      occupancy: pct(seats, quota),
      seats,
      quota,
      contentReady: classes.filter((k) => k.contentStatus === 'READY').length,
      contentPending: classes.filter((k) => k.contentStatus !== 'READY').length,
      byMethod: Object.entries(METHODS)
        .map(([key, m]) => ({ label: m.label, value: classes.filter((k) => k.method === key).length }))
        .filter((x) => x.value),
      submissions: ['DRAFT', 'IN_REVIEW', 'REVISION', 'PUBLISHED', 'REJECTED', 'CANCELLED'].map((st) => ({ key: st, value: subs.filter((s) => s.status === st).length })),
      requests: [
        { key: 'SENT', label: 'Menunggu Vendor', value: reqs.filter((r) => r.status === 'SENT').length },
        { key: 'ACCEPTED', label: 'Diterima', value: reqs.filter((r) => r.status === 'ACCEPTED').length },
        { key: 'DECLINED', label: 'Ditolak Vendor', value: reqs.filter((r) => r.status === 'DECLINED').length },
      ],
    },
    cost,
    courses: courseRows,
    classes: classRows,
    entities,
    // Daftar lengkap (tanpa batas 10 teratas) untuk unduhan data.
    rumpuns: groupBy(ps, 'rumpun'),
    orgs: groupBy(ps, 'org'),
    options,
  });
}
