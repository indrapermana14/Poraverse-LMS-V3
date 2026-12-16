// Isi awal lonceng dari data yang sudah ada (pengajuan, permintaan, pendaftaran,
// materi, sertifikat, wallet) supaya tidak kosong. Tidak ada notifikasi karangan:
// tiap baris berasal dari catatan dan waktunya sendiri.
import { submissionTitle } from './rules';

export function backfillNotifications(db) {
  if (db.sampleFlags?.notifBackfill2) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), notifBackfill2: true };
  const out = [];
  const add = (id, at, n) => at && out.push({ id: `nb-${id}`, at: at.length === 10 ? `${at}T08:00:00` : at, state: {}, ...n });
  const course = (id) => db.courses.find((c) => c.id === id);
  (db.submissions || []).forEach((s) => {
    const subject = submissionTitle(s, db.courses);
    if (s.status === 'IN_REVIEW') add(`s-${s.id}`, s.submittedAt, { category: 'PENGAJUAN', to: `admin:${s.targetEntityId}`, title: 'Pengajuan menunggu review', subject, from: s.vendorName, link: `/crpu/review/${s.id}` });
    if (s.createdBy === 'vendor' && s.status === 'REVISION') add(`s-${s.id}`, s.updatedAt, { category: 'PENGAJUAN', to: `vendor:${s.vendorId}`, title: 'Pengajuan perlu direvisi', subject, from: 'Admin Corpu', link: `/vendor/pengajuan/${s.id}/ubah` });
    if (s.createdBy === 'vendor' && s.status === 'PUBLISHED') add(`s-${s.id}`, s.updatedAt, { category: 'PENGAJUAN', to: `vendor:${s.vendorId}`, title: 'Pengajuan disetujui dan terbit', subject, from: 'Admin Corpu', link: `/vendor/pengajuan/${s.id}` });
  });
  (db.courseRequests || []).filter((r) => r.status === 'SENT').forEach((r) => add(`r-${r.id}`, r.createdAt, { category: 'PENGAJUAN', to: `vendor:${r.vendorId}`, title: 'Permintaan kursus baru', subject: r.title, from: r.requesterName, link: `/vendor/tugas?permintaan=${r.id}` }));
  (db.enrollments || []).forEach((e) => {
    const c = course(e.courseId);
    if (!c) return;
    const base = { category: 'KURSUS', to: e.userId, subject: c.title };
    if (e.status === 'PENDING_APPROVAL') {
      add(`e-${e.id}`, e.enrolledAt, { category: 'KURSUS', to: `admin:${c.entityId}`, title: 'Pendaftaran menunggu persetujuan', subject: c.title, link: '/crpu/persetujuan#pendaftaran' });
    } else if (e.autoEnrolled) add(`e-${e.id}`, e.enrolledAt, { ...base, title: 'Anda terdaftar di kelas wajib', link: `/belajar/kelas/${e.id}` });
    else if (e.pricePaid) add(`e-${e.id}`, e.enrolledAt, { ...base, title: 'Pembelian kursus berhasil', link: `/belajar/kelas/${e.id}` });
    if (e.certificates?.length) add(`ec-${e.id}`, e.certificates[0].issuedAt, { category: 'SERTIFIKAT', to: e.userId, title: 'Sertifikat terbit', subject: c.title, link: '/belajar/perkembangan?tab=sertifikat' });
  });
  (db.classes || []).filter((k) => k.contentStatus === 'WAITING_VENDOR').forEach((k) => {
    const c = course(k.courseId);
    if (c?.vendorId) add(`k-${k.id}`, k.contentSubmittedAt, { category: 'MATERI', to: `vendor:${c.vendorId}`, title: 'Materi menunggu konfirmasi', subject: `${c.title} · ${k.name}`, link: `/vendor/tugas/materi/${k.id}` });
  });
  (db.classes || []).filter((k) => k.subconId && k.contentConfirmedAt && k.contentHistory?.length).forEach((k) =>
    add(`kc-${k.id}`, k.contentConfirmedAt, { category: 'MATERI', to: `subcon:${k.subconId}`, title: 'Materi dikonfirmasi', subject: `${course(k.courseId)?.title} · ${k.name}`, link: `/subcon/materi/${k.id}` }),
  );
  (db.classes || []).filter((k) => k.subconId && !k.archived && ['NOT_STARTED', 'IN_PROGRESS'].includes(k.contentStatus)).forEach((k) =>
    add(`kt-${k.id}`, course(k.courseId)?.publishedAt, { category: 'MATERI', to: `subcon:${k.subconId}`, title: 'Tugas materi baru', subject: `${course(k.courseId)?.title} · ${k.name}`, link: `/subcon/materi/${k.id}` }),
  );
  (db.topups || []).filter((t) => t.status === 'PENDING').forEach((t) => add(`t-${t.id}`, t.at, { category: 'WALLET', to: t.approval?.bossId || `admin:${t.entityId || 'e0'}`, title: 'Permintaan top up', subject: `${t.userName} · Rp ${Number(t.amount).toLocaleString('id-ID')}`, link: t.approval?.bossId ? '/tim?tab=topup' : '/crpu/persetujuan#topup' }));
  (db.certRecords || []).filter((r) => r.verification === 'PENDING').forEach((r) => add(`c-${r.id}`, r.submittedAt || r.issuedAt, { category: 'SERTIFIKAT', to: `admin:${r.entityId}`, title: 'Sertifikat menunggu persetujuan', subject: `${r.name} · ${r.title}`, link: `/crpu/persetujuan?sertifikat=${r.id}` }));
  (db.lmsWallets || []).forEach((w) =>
    w.transactions.filter((t) => t.type === 'DEBIT' && t.status === 'PENDING').forEach((t) =>
      add(`w-${t.id}`, t.at, { category: 'WALLET', to: `admin:${w.entityId}`, title: 'Pembayaran kelas menunggu persetujuan', subject: `${t.courseTitle} · ${t.className}`, link: '/crpu/persetujuan#pembayaran' }),
    ),
  );
  const have = new Set((db.notifications || []).map((n) => n.id));
  db.notifications = [...(db.notifications || []), ...out.filter((n) => !have.has(n.id))];
  return true;
}
