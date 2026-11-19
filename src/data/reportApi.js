// Dashboard laporan (Fase 3, catatan user no. 15): menggantikan Unduhan.
// Tabel pegawai × kursus, sertifikasi, dan rekap entitas yang bisa difilter
// langsung dan dipilih untuk diunduh. Cakupan mengikuti peran (Superadmin
// semua, Admin Corpu entitasnya, Vendor kursusnya).
import dayjs from 'dayjs';
import { loadDb } from './db';
import { CERT_TYPES, METHODS, entityName } from './rules';
import { classParticipants, scopedCourses } from './opsApi';
import { certRecordsFor } from './certApi';

const wait = (ms = 160) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const STATUS_LABEL = { COMPLETED: 'Selesai', ONGOING: 'Berjalan', PENDING_APPROVAL: 'Menunggu persetujuan', REJECTED: 'Ditolak' };

export async function getReportDashboard({ scope } = {}) {
  await wait();
  const db = loadDb();
  const today = dayjs().format('YYYY-MM-DD');
  const courses = scopedCourses(db, scope);
  const courseById = Object.fromEntries(courses.map((c) => [c.id, c]));
  const classes = (db.classes || []).filter((k) => courseById[k.courseId] && !k.archived);

  // Pegawai × kursus (satu baris per pendaftaran).
  const participants = classes.flatMap((k) => {
    const c = courseById[k.courseId];
    return classParticipants(db, k, today).map((p) => ({
      id: `${k.id}:${p.id || p.nipp}`,
      name: p.name,
      nipp: p.nipp,
      entityId: p.entityId,
      entityName: entityName(p.entityId),
      courseId: c.id,
      course: c.title,
      rumpun: c.category || 'Lainnya',
      organizer: c.organizerType === 'vendor' ? c.vendorName || 'Vendor' : 'Corpu',
      className: k.name,
      method: METHODS[k.method]?.label || '-',
      startDate: k.startDate,
      endDate: k.endDate,
      status: p.status,
      statusLabel: STATUS_LABEL[p.status] || p.status,
      progress: p.progress,
      preTest: p.preTest,
      postTest: p.postTest,
      passed: p.passed,
      learningHours: p.learningHours,
      certificates: p.certificates.map((x) => CERT_TYPES[x]?.short).join(', '),
      certCount: p.certificates.length,
      enrolledAt: p.enrolledAt,
      completedAt: p.completedAt,
      sample: p.sample,
      sampleCerts: p.sample ? p.certificates.map((x) => ({ type: x, course: c.title, className: k.name, issuedAt: p.completedAt || k.endDate })) : [],
    }));
  });

  // Sertifikasi: LMS, SAP, unggahan pegawai (data nyata) + sertifikat peserta contoh.
  const records = certRecordsFor(db, scope).map((r) => ({
    id: r.id,
    name: r.name,
    nipp: r.nipp,
    entityId: r.entityId,
    entityName: r.entityName,
    title: r.title,
    kind: r.kind,
    source: r.channel?.label || r.source,
    number: r.number || '-',
    issuedAt: r.issuedAt,
    expiresAt: r.expiresAt,
    status: r.verification === 'PENDING' ? 'PENDING' : r.verification === 'REJECTED' ? 'REJECTED' : r.status,
  }));
  const sampleCerts = participants.flatMap((p) =>
    p.sampleCerts.map((x, i) => ({
      id: `${p.id}:c${i}`,
      name: p.name,
      nipp: p.nipp,
      entityId: p.entityId,
      entityName: p.entityName,
      title: x.course,
      kind: CERT_TYPES[x.type]?.label,
      source: 'LMS Portaverse',
      number: '-',
      issuedAt: x.issuedAt,
      expiresAt: null,
      status: 'ACTIVE',
    })),
  );

  // Rekap entitas.
  const byEntity = new Map();
  participants.forEach((p) => {
    const e = byEntity.get(p.entityId) || { entityId: p.entityId, entityName: p.entityName, people: new Set(), enrollments: 0, completed: 0, hours: 0, certificates: 0 };
    e.people.add(p.nipp);
    e.enrollments += 1;
    e.completed += p.status === 'COMPLETED' ? 1 : 0;
    e.hours += p.learningHours || 0;
    e.certificates += p.certCount;
    byEntity.set(p.entityId, e);
  });
  const entities = [...byEntity.values()]
    .map((e) => ({
      id: e.entityId,
      entityName: e.entityName,
      people: e.people.size,
      enrollments: e.enrollments,
      completed: e.completed,
      completionRate: e.enrollments ? Math.round((e.completed / e.enrollments) * 100) : 0,
      hours: Math.round(e.hours * 10) / 10,
      certificates: e.certificates,
    }))
    .sort((a, b) => b.enrollments - a.enrollments);

  return clone({
    participants: participants.map(({ sampleCerts: _x, ...p }) => p),
    certificates: [...records, ...sampleCerts],
    entities,
    options: {
      entities: [...new Map(participants.map((p) => [p.entityId, p.entityName])).entries()].map(([value, label]) => ({ value, label })),
      courses: courses.map((c) => ({ value: c.id, label: c.title })),
      rumpun: [...new Set(courses.map((c) => c.category || 'Lainnya'))],
    },
    hasSample: participants.some((p) => p.sample),
  });
}
