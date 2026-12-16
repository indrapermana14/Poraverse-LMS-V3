// Kalender Pembelajaran untuk Admin Corpu dan Vendor (catatan user 2026-12-09).
// Hanya membaca data yang sudah ada: jadwal kelas, tanggal tutup pendaftaran,
// tenggat Evaluasi Level 3, dan masa berlaku Vendor.
import dayjs from 'dayjs';
import { loadDb } from './db';
import { eval3Rows } from './eval3Data';
import { scopedCourses } from './opsApi';
import { METHODS, entityName, inScope, isPusatRole } from './rules';

const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

export const CALENDAR_TYPES = {
  START: { label: 'Kelas mulai', color: '#0B5FA5', soft: '#E7F1FA' },
  END: { label: 'Kelas selesai', color: '#0CA678', soft: '#E6F7F1' },
  SALES: { label: 'Tutup pendaftaran', color: '#E8590C', soft: '#FFF1E6' },
  EVAL3: { label: 'Tenggat Evaluasi Level 3', color: '#7048E8', soft: '#F0EBFD' },
  CONTRACT: { label: 'Kontrak Vendor berakhir', color: '#E03131', soft: '#FDECEC' },
  SUBCON_CONTRACT: { label: 'Kontrak Subcon berakhir', color: '#C2255C', soft: '#FCE8F0' },
};
export const CALENDAR_UPCOMING_DAYS = 14;
const ORDER = Object.keys(CALENDAR_TYPES);

const methodLabel = (m) => METHODS[m]?.label || '';
const timeText = (k) => (k.startTime ? `${k.startTime}${k.endTime ? `–${k.endTime}` : ''}` : '');
const placeText = (k) => [k.location, k.city].filter(Boolean).join(', ');

// Tautan ke halaman yang sudah ada untuk tiap peran.
const classLink = (admin, c) => (admin ? `/crpu/kursus/${c.id}?tab=kelas` : '/vendor/kursus');
const evalLink = (admin, r) => (admin ? `/crpu/kursus/${r.courseId}?tab=evaluasi&kelas=${r.classId}` : '/vendor/kursus');

export async function getLearningCalendar({ scope } = {}) {
  await wait();
  const admin = scope?.kind === 'admin';
  if (!admin && scope?.kind !== 'vendor') fail('Kalender Pembelajaran hanya untuk Admin Corpu dan Vendor.');
  const db = loadDb();
  const vendorName = (id) => (db.vendors || []).find((v) => v.id === id)?.name || '';
  // Kursus terbit dalam cakupan; kursus dan kelas yang diarsipkan tidak tampil.
  const courses = scopedCourses(db, scope);
  const byId = new Map(courses.map((c) => [c.id, c]));
  const events = [];
  const base = (c, k) => {
    const vendorId = c.organizerType === 'vendor' ? c.vendorId : null;
    return {
      courseId: c.id,
      courseTitle: c.title,
      classId: k.id,
      className: k.name || `Batch ${k.batch || ''}`.trim(),
      entityId: c.entityId,
      entityName: entityName(c.entityId),
      vendorId,
      organizer: c.vendorName || (vendorId ? vendorName(vendorId) : 'Diselenggarakan Corpu'),
      vendorName: vendorId ? c.vendorName || vendorName(vendorId) : '',
      method: k.method || '',
      methodLabel: methodLabel(k.method),
      // Freeze: pendaftaran ditutup sementara, peserta terdaftar tetap belajar, jadi jadwalnya tetap tampil.
      frozen: !!(c.frozen || k.frozen),
      link: classLink(admin, c),
    };
  };

  (db.classes || [])
    .filter((k) => byId.has(k.courseId) && !k.archived)
    .forEach((k) => {
      const c = byId.get(k.courseId);
      const b = base(c, k);
      const cancelled = k.salesResult?.result === 'CANCELLED';
      if (k.startDate && !cancelled) events.push({ ...b, id: `start-${k.id}`, type: 'START', date: k.startDate, time: timeText(k), place: placeText(k) });
      // Kelas berlaku selamanya tidak punya tanggal selesai.
      if (k.endDate && !k.noEndDate && !cancelled) events.push({ ...b, id: `end-${k.id}`, type: 'END', date: k.endDate, time: k.endTime || '', place: placeText(k) });
      // Kelas Freeze tidak menerima pendaftaran, jadi tanggal tutupnya tidak ditampilkan.
      if (k.salesCloseDate && !b.frozen)
        events.push({
          ...b,
          id: `sales-${k.id}`,
          type: 'SALES',
          date: k.salesCloseDate,
          note: cancelled ? `Kelas batal: ${k.salesResult.reason || 'peserta kurang dari minimum'}` : `Terisi ${Number(k.seatsTaken) || 0}${k.unlimitedQuota ? '' : ` dari ${k.quota}`} peserta${k.minParticipants ? `, minimum ${k.minParticipants}` : ''}`,
          cancelled,
        });
    });

  // Tenggat Evaluasi Level 3: satu baris per kelas, tahap, dan tanggal tenggat (peserta yang belum dinilai).
  const evals = new Map();
  eval3Rows(db)
    .filter((r) => r.lateAt && ['UPCOMING', 'OPEN', 'LATE'].includes(r.status) && byId.has(r.courseId))
    .forEach((r) => {
      const key = `${r.classId}-${r.stage}-${r.lateAt}`;
      const row = evals.get(key) || { r, people: [] };
      row.people.push(r.person.name);
      evals.set(key, row);
    });
  evals.forEach(({ r, people }, key) => {
    const c = byId.get(r.courseId);
    const k = (db.classes || []).find((x) => x.id === r.classId) || { id: r.classId, name: r.className };
    events.push({
      ...base(c, k),
      id: `eval3-${key}`,
      type: 'EVAL3',
      date: r.lateAt,
      link: evalLink(admin, r),
      note: `Tahap ${r.stage} dari ${r.stages} · ${people.length} peserta belum dinilai atasannya${people.length <= 3 ? ` (${people.join(', ')})` : ''}`,
    });
  });

  // Masa berlaku Vendor: Admin melihat Vendor dalam cakupannya, Vendor melihat kontraknya sendiri.
  (db.vendors || [])
    .filter((v) => v.validUntil && v.status !== 'INACTIVE' && (admin ? inScope(scope, v.entityId) : v.id === scope.vendorId))
    .forEach((v) =>
      events.push({
        id: `contract-${v.id}`,
        type: 'CONTRACT',
        date: v.validUntil,
        courseTitle: v.name,
        className: '',
        entityId: v.entityId,
        entityName: entityName(v.entityId),
        vendorId: v.id,
        vendorName: v.name,
        organizer: '',
        method: '',
        methodLabel: '',
        frozen: false,
        link: admin ? '/crpu/vendor' : '/vendor',
        note: v.status === 'FREEZE' ? 'Vendor sedang Freeze' : 'Setelah tanggal ini Vendor otomatis Freeze sampai kontrak diperpanjang',
      }),
    );

  // Masa berlaku Subcon: Admin melihat Subcon milik Vendor dalam cakupannya, Vendor melihat Subcon miliknya.
  (db.subcons || [])
    .filter((x) => x.validUntil && x.status !== 'INACTIVE')
    .forEach((x) => {
      const v = (db.vendors || []).find((y) => y.id === x.vendorId);
      if (!v || (admin ? !inScope(scope, v.entityId) : x.vendorId !== scope.vendorId)) return;
      events.push({
        id: `subcon-contract-${x.id}`,
        type: 'SUBCON_CONTRACT',
        date: x.validUntil,
        courseTitle: x.name,
        className: '',
        entityId: v.entityId,
        entityName: entityName(v.entityId),
        vendorId: v.id,
        vendorName: v.name,
        organizer: v.name,
        method: '',
        methodLabel: '',
        frozen: false,
        link: admin ? '/crpu/subcon' : '/vendor/subcon',
        note: 'Setelah tanggal ini Subcon otomatis nonaktif sampai kontrak diperpanjang',
      });
    });

  events.sort((a, b) => a.date.localeCompare(b.date) || ORDER.indexOf(a.type) - ORDER.indexOf(b.type) || (a.time || '').localeCompare(b.time || '') || a.courseTitle.localeCompare(b.courseTitle));
  const uniq = (list) => [...new Map(list.map((x) => [x.value, x])).values()].sort((a, b) => a.label.localeCompare(b.label));
  return clone({
    today: dayjs().format('YYYY-MM-DD'),
    role: admin ? 'admin' : 'vendor',
    pusat: admin && isPusatRole(scope.role),
    canSetReminders: admin && isPusatRole(scope.role),
    events,
    vendors: admin ? uniq(events.filter((e) => e.vendorId).map((e) => ({ value: e.vendorId, label: e.vendorName }))) : [],
    entities: uniq(events.map((e) => ({ value: e.entityId, label: e.entityName }))),
    methods: uniq(events.filter((e) => e.method).map((e) => ({ value: e.method, label: e.methodLabel || e.method }))),
  });
}
