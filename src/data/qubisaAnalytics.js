// Analitik Katalog Qubisa (permintaan user 2026-12-10). Aturan hitung:
// - Penagihan: kelas Individual Wallet = harga Qubisa × peserta terdaftar, dicatat saat
//   peserta mendaftar. Kelas Corporate/Group Wallet = harga Qubisa × kuota (sama dengan
//   saldo wallet yang ditahan), dicatat saat kelas terbit. Pendaftaran batal tidak ditagih.
// - Pendapatan: yang dibayar peserta Individual Wallet, ditambah harga katalog peserta
//   Group Wallet. Corporate Wallet tidak menghasilkan pendapatan.
import dayjs from 'dayjs';
import { descendantIds, entityName, inScope } from './rules';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { canManageCourse, ensureQubisa, isQubisaClass } from './qubisaApi';
import { QUBISA_SAMPLE_HISTORY } from './qubisaSample';

const clone = (v) => JSON.parse(JSON.stringify(v));
const day = (v) => (v ? String(v).slice(0, 10) : null);
const byId = Object.fromEntries(RESPONDENT_DIRECTORY.map((p) => [p.id, p]));
const CANCELLED = ['REJECTED', 'CANCELLED'];

export const REG_STATE = {
  LEARNING: { label: 'Sedang belajar', color: '#228BE6' },
  DONE: { label: 'Selesai', color: '#12B886' },
  PENDING: { label: 'Menunggu persetujuan', color: '#F59F00' },
  CANCELLED: { label: 'Batal', color: '#ADB5BD' },
};

function realRegistration(e, k) {
  const p = byId[e.userId];
  const cancelled = CANCELLED.includes(e.status) || String(e.qubisa?.status || '').startsWith('CANCEL');
  const pending = e.status === 'PENDING_APPROVAL';
  const paid = ['GW', 'EW'].includes(k.paymentMethod) ? (pending ? 0 : Number(k.price) || 0) : k.paymentMethod === 'IW' ? Number(e.pricePaid) || 0 : 0;
  const done = !cancelled && e.status === 'COMPLETED';
  return {
    id: e.id,
    classId: k.id,
    at: day(e.enrolledAt),
    name: p?.name || e.userId,
    nipp: p?.nipp || '-',
    entityId: p?.entityId || null,
    qubisaPrice: Number(e.qubisa?.price ?? k.qubisa.price) || 0,
    revenue: cancelled ? 0 : paid,
    state: cancelled ? 'CANCELLED' : done ? 'DONE' : pending ? 'PENDING' : 'LEARNING',
    completedAt: done ? day(e.completedAt) : null,
    hours: done ? Math.round((e.learningSeconds || 0) / 360) / 10 : 0,
  };
}

export async function getQubisaAnalytics({ scope }) {
  const db = ensureQubisa();
  const titleOf = (qid) => db.qubisa.catalog.find((c) => c.qid === qid)?.title || qid;
  const vendorName = (id) => (db.vendors || []).find((v) => v.id === id)?.name || 'Vendor';
  const label = (c) => ({ ...c, title: titleOf(c.qid), organizer: c.vendorId ? vendorName(c.vendorId) : `Admin Corpu ${entityName(c.entityId)}` });

  const courses = db.courses.filter((c) => c.source === 'QUBISA' && canManageCourse(c, scope));
  const mine = new Set(courses.map((c) => c.id));
  const rawClasses = db.classes.filter((k) => isQubisaClass(k) && mine.has(k.courseId));
  const classes = rawClasses.map((k) => {
    const c = courses.find((x) => x.id === k.courseId);
    return {
      id: k.id,
      qid: c.qubisa.courseId,
      name: k.name,
      publishedAt: day(k.contentConfirmedAt) || day(c.publishedAt),
      method: k.paymentMethod,
      quota: Number(k.quota) || 0,
      qubisaPrice: Number(k.qubisa.price) || 0,
      price: Number(k.price) || 0,
      entityId: c.entityId,
      vendorId: c.organizerType === 'vendor' ? c.vendorId : null,
      rumpun: c.category || 'Belum diisi',
      walletRejected: k.walletPayment?.status === 'REJECTED',
    };
  });
  const regs = rawClasses.flatMap((k) => db.enrollments.filter((e) => e.classId === k.id).map((e) => realRegistration(e, k)));

  const sampleClasses = QUBISA_SAMPLE_HISTORY.classes.filter((c) => (scope.kind === 'vendor' ? c.vendorId === scope.vendorId : scope.kind === 'admin' && inScope(scope, c.entityId)));
  const sampleIds = new Set(sampleClasses.map((c) => c.id));
  const log = (db.qubisa.log || []).filter((l) => mine.has(l.courseId));
  return clone({
    classes: [...sampleClasses, ...classes].map(label),
    regs: [...QUBISA_SAMPLE_HISTORY.regs.filter((r) => sampleIds.has(r.classId)), ...regs],
    integration: {
      cancelWaiting: db.enrollments.filter((e) => mine.has(e.courseId) && e.qubisa?.status === 'CANCEL_WAITING').length,
      failed: log.filter((l) => l.status === 'GAGAL').length,
      scheduleWaiting: log.filter((l) => l.kind === 'JADWAL' && l.status === 'WAITING').length,
    },
  });
}

// ---------- Hitungan (murni) ----------

const sum = (list, f) => list.reduce((s, x) => s + f(x), 0);
const COMPANY = ['CW', 'GW', 'EW'];

// Semua angka untuk satu rentang tanggal.
function slice(classes, regs, from, to) {
  const inRange = (d) => !!d && d >= from && d <= to;
  const cls = Object.fromEntries(classes.map((c) => [c.id, c]));
  const all = regs.filter((r) => inRange(r.at));
  const active = all.filter((r) => r.state !== 'CANCELLED');
  const bills = [
    ...active.filter((r) => !COMPANY.includes(cls[r.classId].method)).map((r) => ({ date: r.at, amount: r.qubisaPrice, cls: cls[r.classId], entityId: r.entityId })),
    ...classes.filter((c) => COMPANY.includes(c.method) && !c.walletRejected && inRange(c.publishedAt)).map((c) => ({ date: c.publishedAt, amount: c.qubisaPrice * c.quota, cls: c, entityId: c.entityId })),
  ];
  const incomes = active.filter((r) => r.revenue > 0).map((r) => ({ date: r.at, amount: r.revenue, cls: cls[r.classId], entityId: r.entityId }));
  const done = regs.filter((r) => inRange(r.completedAt));
  const finished = active.filter((r) => r.state === 'DONE');
  const billing = sum(bills, (b) => b.amount);
  const income = sum(incomes, (b) => b.amount);
  return {
    all,
    active,
    bills,
    incomes,
    done,
    courses: new Set(active.map((r) => cls[r.classId].qid)).size,
    participants: active.length,
    cancelled: all.length - active.length,
    billing,
    income,
    margin: income - billing,
    completionRate: active.length ? Math.round((finished.length / active.length) * 100) : null,
    certificates: done.length,
    hours: Math.round(sum(done, (r) => r.hours)),
    avgDays: done.length ? Math.round(sum(done, (r) => dayjs(r.completedAt).diff(r.at, 'day')) / done.length) : null,
  };
}

const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
// filter: { from, to ('YYYY-MM-DD'), entity ('all' | id), method ('' | 'IW' | 'CW' | 'GW') }
export function analyzeQubisa(data, { from, to, entity, method }) {
  const ents = !entity || entity === 'all' ? null : descendantIds(entity);
  const classes = data.classes.filter((c) => (!ents || ents.includes(c.entityId)) && (!method || c.method === method));
  const ids = new Set(classes.map((c) => c.id));
  const regs = data.regs.filter((r) => ids.has(r.classId));
  const cls = Object.fromEntries(classes.map((c) => [c.id, c]));

  // Pembanding: rentang sama panjang tepat sebelumnya, dihitung sampai hari ini saja
  // supaya periode yang belum selesai tidak tampak turun.
  const now = dayjs().format('YYYY-MM-DD');
  const end = to < now ? to : from > now ? to : now;
  const prevTo = dayjs(from).subtract(1, 'day').format('YYYY-MM-DD');
  const prevFrom = dayjs(prevTo).subtract(dayjs(end).diff(from, 'day'), 'day').format('YYYY-MM-DD');
  const cur = slice(classes, regs, from, to);
  const prev = slice(classes, regs, prevFrom, prevTo);

  const months = [];
  const manyYears = from.slice(0, 4) !== to.slice(0, 4);
  for (let m = dayjs(from).startOf('month'); m.format('YYYY-MM') <= to.slice(0, 7); m = m.add(1, 'month')) {
    const key = m.format('YYYY-MM');
    const of = (list, f) => sum(list.filter((x) => x.date.startsWith(key)), f);
    months.push({
      key,
      label: `${MONTH[m.month()]}${manyYears ? ` ${m.format('YY')}` : ''}`,
      future: key > now.slice(0, 7),
      billing: of(cur.bills, (b) => b.amount),
      income: of(cur.incomes, (b) => b.amount),
      enrolled: cur.active.filter((r) => r.at.startsWith(key)).length,
      completed: cur.done.filter((r) => r.completedAt.startsWith(key)).length,
      hours: sum(cur.done.filter((r) => r.completedAt.startsWith(key)), (r) => r.hours),
    });
  }
  let cb = 0;
  let ci = 0;
  months.forEach((m) => {
    cb += m.billing;
    ci += m.income;
    m.billingTotal = cb;
    m.incomeTotal = ci;
  });

  const per = (keyOf, regKeyOf) => {
    const map = new Map();
    const at = (key) => {
      if (!map.has(key)) map.set(key, { key, participants: 0, completed: 0, billing: 0, income: 0 });
      return map.get(key);
    };
    cur.active.forEach((r) => {
      const g = at(regKeyOf ? regKeyOf(r) : keyOf(cls[r.classId]));
      g.participants += 1;
      if (r.state === 'DONE') g.completed += 1;
    });
    cur.bills.forEach((b) => (at(regKeyOf ? b.entityId : keyOf(b.cls)).billing += b.amount));
    cur.incomes.forEach((b) => (at(regKeyOf ? b.entityId : keyOf(b.cls)).income += b.amount));
    return [...map.values()];
  };
  const prevByQid = {};
  prev.active.forEach((r) => (prevByQid[cls[r.classId].qid] = (prevByQid[cls[r.classId].qid] || 0) + 1));

  // Kelas yang berjalan di periode ini: terbit di periode ini atau punya pendaftar di dalamnya.
  const withRegs = new Set(cur.active.map((r) => r.classId));
  const fill = classes
    .filter((c) => withRegs.has(c.id) || (c.publishedAt >= from && c.publishedAt <= to))
    .map((c) => {
      const filled = regs.filter((r) => r.classId === c.id && r.state !== 'CANCELLED').length;
      return { ...c, filled, pct: c.quota ? Math.round((filled / c.quota) * 100) : 0 };
    });

  return {
    cur,
    prev,
    period: { from, to, prevFrom, prevTo },
    months,
    cls,
    fill,
    byCourse: per((c) => c.qid).map((g) => ({ ...g, prevParticipants: prevByQid[g.key] || 0, classes: new Set(cur.active.filter((r) => cls[r.classId].qid === g.key).map((r) => r.classId)).size })),
    byMethod: per((c) => c.method),
    byRumpun: per((c) => c.rumpun).map((g) => ({ ...g, label: g.key })),
    byOrganizer: per((c) => c.organizer).map((g) => ({ ...g, label: g.key })),
    byEntity: per(null, (r) => r.entityId).map((g) => ({ ...g, label: entityName(g.key) })),
    hasSample: cur.all.some((r) => r.sample),
  };
}
