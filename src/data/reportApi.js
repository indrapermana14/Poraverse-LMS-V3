// Dashboard laporan (Fase 3, catatan user no. 15): menggantikan Unduhan.
// Tabel pegawai × kursus, sertifikasi, dan rekap entitas yang bisa difilter
// langsung dan dipilih untuk diunduh. Cakupan mengikuti peran (Superadmin
// semua, Admin Corpu entitasnya, Vendor kursusnya).
import dayjs from 'dayjs';
import { loadDb } from './db';
import { CERT_TYPES, CONTENT_STATUS, METHODS, entityName, inScope } from './rules';
import { classParticipants, scopedCourses, txStatus } from './opsApi';
import { PEOPLE, USERS } from './seed';
import { RESPONDENT_DIRECTORY, WALLET_TX_TYPES, WALLET_TYPES } from './seedExtra';
import { certRecordsFor } from './certApi';

const wait = (ms = 160) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const STATUS_LABEL = { COMPLETED: 'Selesai', ONGOING: 'Berjalan', PENDING_APPROVAL: 'Menunggu persetujuan', PENDING_TRAVEL: 'Menunggu izin atasan', REJECTED: 'Ditolak' };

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
      noEndDate: !!k.noEndDate,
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
    learningHours: r.verification === 'PENDING' || r.verification === 'REJECTED' ? null : r.learningHours ? Math.round(r.learningHours * 10) / 10 : null,
    external: r.source === 'EKSTERNAL',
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
  // LH sertifikat luar LMS yang disetujui ikut menambah jam belajar entitas.
  records.filter((r) => r.external && r.learningHours).forEach((r) => {
    const e = byEntity.get(r.entityId) || { entityId: r.entityId, entityName: r.entityName, people: new Set(), enrollments: 0, completed: 0, hours: 0, certificates: 0 };
    e.people.add(r.nipp);
    e.hours += r.learningHours;
    e.certificates += 1;
    byEntity.set(r.entityId, e);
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

  // Kursus dan kelas: satu baris per kelas.
  const today2 = today;
  const classRows = classes.map((k) => {
    const c = courseById[k.courseId];
    const ps = participants.filter((p) => p.id.startsWith(`${k.id}:`));
    const done = ps.filter((p) => p.status === 'COMPLETED').length;
    return {
      id: k.id,
      courseId: c.id,
      course: c.title,
      rumpun: c.category || 'Lainnya',
      organizer: c.organizerType === 'vendor' ? c.vendorName || 'Vendor' : 'Corpu',
      entityId: c.entityId,
      entityName: entityName(c.entityId),
      className: k.name,
      method: METHODS[k.method]?.label || '-',
      startDate: k.startDate,
      endDate: k.endDate,
      noEndDate: !!k.noEndDate,
      phase: k.endDate && k.endDate < today2 ? 'Selesai' : k.startDate && k.startDate > today2 ? 'Akan datang' : 'Berjalan',
      quota: Number(k.quota) || 0,
      participants: ps.length,
      completed: done,
      completionRate: ps.length ? Math.round((done / ps.length) * 100) : 0,
      hours: Math.round(ps.reduce((x, p) => x + (p.learningHours || 0), 0) * 10) / 10,
      content: CONTENT_STATUS[k.contentStatus]?.label || '-',
      price: Number(k.price) || 0,
      payment: k.paymentMethod || '-',
    };
  });

  // Wallet (Admin): transaksi Corporate/Group Wallet dan Individual Wallet.
  let wallet = null;
  if (scope?.kind === 'admin') {
    const people = [...Object.values(USERS), ...PEOPLE, ...RESPONDENT_DIRECTORY];
    const IW_ACTION = { addition: ['Penambahan', 1], reduction: ['Pemakaian', -1], expire: ['Saldo hangus', -1], request: ['Permintaan top up', 0] };
    wallet = [
      ...(db.lmsWallets || [])
        .filter((w) => inScope(scope, w.entityId))
        .flatMap((w) =>
          w.transactions.map((t) => {
            // Peserta kelas yang dibayar transaksi ini (dicocokkan lewat kelas).
            const k = classes.find((x) => x.id === t.classId || x.walletPayment?.txId === t.id || (x.name === t.className && courseById[x.courseId]?.title === t.courseTitle));
            const users = t.type === 'DEBIT' && k ? participants.filter((p) => p.id.startsWith(`${k.id}:`)).map((p) => p.nipp) : [];
            return {
            id: `${w.id}:${t.id}`,
            at: t.at,
            wallet: w.name,
            walletType: WALLET_TYPES[w.type]?.label || w.type,
            entityId: w.entityId,
            entityName: entityName(w.entityId),
            person: null,
            users,
            kind: WALLET_TX_TYPES[t.type]?.label || t.type,
            amount: (WALLET_TX_TYPES[t.type]?.sign || 1) * t.amount,
            detail: [t.courseTitle, t.className].filter(Boolean).join(' · ') || t.note || '-',
            status: { APPROVED: 'Disetujui', PENDING: 'Menunggu persetujuan', REJECTED: 'Ditolak' }[txStatus(t)] || txStatus(t),
            };
          }),
        ),
      ...(db.walletTx || [])
        .map((t) => ({ t, p: people.find((x) => x.id === t.userId) }))
        .filter(({ p }) => !p?.entityId || inScope(scope, p.entityId))
        .map(({ t, p }) => {
          const [kind, sign] = IW_ACTION[t.action] || [t.action, 1];
          return {
            id: `iw:${t.id}`,
            at: t.at,
            wallet: 'Individual Wallet',
            walletType: 'Individual Wallet',
            entityId: p?.entityId,
            entityName: entityName(p?.entityId),
            // Jabatan hanya bila ada di data pegawai; tidak dikarang.
            person: { name: p?.name || t.userId, nipp: p?.nipp || '-', title: p?.title || '-' },
            users: sign < 0 && p?.nipp ? [p.nipp] : [],
            kind,
            amount: sign * t.amount,
            detail: t.note || '-',
            status: 'Disetujui',
          };
        }),
    ].sort((a, b) => (b.at || '').localeCompare(a.at || ''));
  }

  return clone({
    classes: classRows,
    wallet,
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
