// "Backend" tiruan perjalanan dinas: izin atasan, surat (SPPD), dan daftar bawahan.
import dayjs from 'dayjs';
import { loadDb, mutate } from './db';
import { eval3Rows, subordinateIds } from './eval3Data';
import { MIN_REASON, notify } from './notify';
import { scopedCourses } from './opsApi';
import { enrollmentProgress, scopeFor } from './rules';
import { CITIES, OFFLINE_METHODS, cityOf, personOf, startTravel, travelNeeded, travelRows, tripProblems } from './travelData';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const fail = (m) => {
  const e = new Error(m);
  e.userMessage = m;
  throw e;
};

// Dipanggil saat pendaftaran butuh izin atasan. Mengembalikan true bila izin diminta.
export function requestTravel(db, enr, cls) {
  const person = personOf(enr.userId);
  if (!travelNeeded(cls, person, db)) return false;
  startTravel(enr, cls, now(), db);
  notifyTravelRequest(db, enr);
  return true;
}
export function notifyTravelRequest(db, enr) {
  const r = travelRows(db).find((x) => x.id === enr.id);
  if (!r) return;
  const subject = `${r.courseTitle} · ${r.className}`;
  if (r.supervisor) notify(db, { category: 'PERJALANAN', to: r.supervisor.id, title: 'Izin perjalanan dinas bawahan', subject: `${r.person.name} · ${subject}`, link: '/tim?tab=sppd' });
  notify(db, { category: 'PERJALANAN', to: r.userId, title: `Menunggu izin atasan untuk kelas di ${r.to}`, subject, link: `/belajar/kelas/${r.id}` });
}
const toOrganizers = (db, r, n) => {
  notify(db, { ...n, to: `admin:${r.courseEntityId}`, link: `/crpu/kursus/${r.courseId}?tab=perjalanan&kelas=${r.classId}` });
  if (r.vendorId) notify(db, { ...n, to: `vendor:${r.vendorId}`, link: '/vendor/kursus' });
};

export async function getTeamTravel({ userId }) {
  await wait();
  return clone(travelRows(loadDb()).filter((r) => r.supervisor?.id === userId));
}

export async function decideTravel({ userId, ids, approve, reason = '' }) {
  await wait();
  if (!ids?.length) fail('Pilih minimal satu bawahan.');
  if (!approve && reason.trim().length < MIN_REASON) fail('Tuliskan alasan penolakan, minimal 10 huruf.');
  return mutate((db) => {
    const rows = ids.map((id) => travelRows(db).find((r) => r.id === id && r.supervisor?.id === userId));
    if (rows.some((r) => !r)) fail('Pengajuan perjalanan dinas tidak ditemukan.');
    if (rows.some((r) => r.status === 'EXPIRED')) fail('Kelas sudah dimulai, izin tidak bisa diputuskan lagi.');
    if (rows.some((r) => r.status !== 'WAITING')) fail('Pengajuan ini sudah diputuskan.');
    rows.forEach((r) => {
      const e = db.enrollments.find((x) => x.id === r.id);
      Object.assign(e.travel, { status: approve ? 'APPROVED' : 'REJECTED', decidedAt: now(), decidedBy: r.supervisor.name, reason: approve ? '' : reason.trim() });
      const subject = `${r.courseTitle} · ${r.className}`;
      if (approve) {
        e.status = 'ONGOING';
        notify(db, { category: 'PERJALANAN', to: r.userId, title: 'Atasan mengizinkan perjalanan dinas Anda', subject, from: r.supervisor.name, link: `/belajar/kelas/${r.id}` });
        toOrganizers(db, r, { category: 'PERJALANAN', title: 'Peserta diizinkan, surat bisa dibuat', subject: `${r.person.name} · ${subject}`, from: r.supervisor.name });
      } else {
        Object.assign(e, { status: 'REJECTED', rejectReason: reason.trim() });
        const k = db.classes.find((x) => x.id === r.classId);
        k.seatsTaken = Math.max(0, (k.seatsTaken || 0) - 1);
        notify(db, { category: 'PERJALANAN', to: r.userId, title: 'Atasan menolak perjalanan dinas Anda', subject, reason: reason.trim(), from: r.supervisor.name, link: `/belajar/kursus/${r.courseId}` });
        toOrganizers(db, r, { category: 'PERJALANAN', title: 'Perjalanan dinas peserta ditolak atasan', subject: `${r.person.name} · ${subject}`, reason: reason.trim(), from: r.supervisor.name });
      }
    });
    return rows.length;
  });
}

// Admin/Vendor: semua peserta satu kelas offline, termasuk yang sekota.
export async function getClassTravel({ scope, id }) {
  await wait();
  const db = loadDb();
  const k = db.classes.find((x) => x.id === id);
  if (!k || !scopedCourses(db, scope).some((c) => c.id === k.courseId)) fail('Kelas di luar cakupan Anda.');
  const rows = travelRows(db).filter((r) => r.classId === id);
  const asked = new Set(rows.map((r) => r.userId));
  const local = db.enrollments
    .filter((e) => e.classId === id && ['ONGOING', 'COMPLETED'].includes(e.status) && !asked.has(e.userId))
    .map((e) => ({ id: e.id, person: personOf(e.userId), from: cityOf(personOf(e.userId), db) }));
  return clone({ ba: k.travelBA || null, started: !!k.startDate && k.startDate < dayjs().format('YYYY-MM-DD'), name: k.name, city: k.city || null, location: k.location, offline: OFFLINE_METHODS.includes(k.method), companyPaid: ['CW', 'GW', 'EW'].includes(k.paymentMethod), startDate: k.startDate, endDate: k.endDate, noEndDate: !!k.noEndDate, rows, local });
}

const scopedRows = (db, scope, ids) => {
  if (!ids?.length) fail('Pilih minimal satu peserta.');
  const mine = new Set(scopedCourses(db, scope).map((c) => c.id));
  const rows = ids.map((id) => travelRows(db).find((r) => r.id === id));
  if (rows.some((r) => !r || !mine.has(r.courseId))) fail('Peserta di luar cakupan Anda.');
  return rows;
};
function letterRows(db, scope, ids, form) {
  const rows = scopedRows(db, scope, ids);
  if (rows.some((r) => r.status === 'ISSUED')) fail('Surat peserta ini sudah dibuat.');
  if (rows.some((r) => !['APPROVED', 'SUBMITTED'].includes(r.status))) fail('Surat hanya bisa dibuat setelah atasan mengizinkan.');
  return rows.map((r) => {
    // Tanpa form: pakai isian yang diajukan Vendor untuk tiap peserta.
    const f = form || r.proposal;
    if (!f) fail('Isian surat belum ada.');
    if (!f.depart || !f.back) fail('Isi tanggal berangkat dan tanggal kembali.');
    if (f.back < f.depart) fail('Tanggal kembali tidak boleh sebelum tanggal berangkat.');
    if (!f.purpose?.trim()) fail('Isi keperluan perjalanan.');
    if (f.cost === 'uko' && !f.costOwner?.trim()) fail('Isi pemilik anggaran.');
    if (f.depart > r.startDate || (!r.noEndDate && r.endDate && f.back < r.endDate)) fail('Tanggal perjalanan harus mencakup jadwal kelas.');
    return [r, { depart: f.depart, back: f.back, purpose: f.purpose.trim(), cost: f.cost, costOwner: f.cost === 'uko' ? f.costOwner.trim() : '' }];
  });
}

// Vendor mengisi dan mengajukan; hanya Admin Corpu yang menerbitkan.
export async function submitLetters({ scope, ids, form, by = null }) {
  await wait();
  if (scope.kind !== 'vendor') fail('Hanya Vendor yang mengajukan surat.');
  return mutate((db) => {
    const list = letterRows(db, scope, ids, form);
    list.forEach(([r, f]) => {
      const t = db.enrollments.find((x) => x.id === r.id).travel;
      t.proposal = { ...f, at: now(), by };
      t.returned = null;
      notify(db, { category: 'PERJALANAN', to: `admin:${r.courseEntityId}`, title: 'Surat perjalanan dinas menunggu diterbitkan', subject: `${r.person.name} · ${r.courseTitle}`, from: by, link: `/crpu/kursus/${r.courseId}?tab=perjalanan&kelas=${r.classId}` });
    });
    return list.length;
  });
}

export async function issueLetters({ scope, ids, form, by = null }) {
  await wait();
  if (scope.kind !== 'admin') fail('Surat diterbitkan Admin Corpu. Ajukan isiannya lebih dulu.');
  return mutate((db) => {
    const list = letterRows(db, scope, ids, form);
    list.forEach(([r, f]) => {
      db.counters.travel = (db.counters.travel || 0) + 1;
      const t = db.enrollments.find((x) => x.id === r.id).travel;
      // Tanda tangan lewat PEO; integrasinya belum ada.
      t.letter = { number: `SPPD/${dayjs().format('YYYY')}/${String(db.counters.travel).padStart(4, '0')}`, ...f, issuedAt: now(), issuedBy: by, preparedBy: r.proposal?.by || null, peo: 'QUEUED' };
      t.returned = null;
      const n = { category: 'PERJALANAN', title: 'Surat perjalanan dinas terbit', subject: `${r.person.name} · ${r.courseTitle}`, from: by };
      notify(db, { ...n, to: r.userId, subject: `${r.courseTitle} · ${r.className}`, link: `/surat/${r.id}` });
      if (r.supervisor) notify(db, { ...n, to: r.supervisor.id, title: 'Surat perjalanan dinas bawahan terbit', link: '/tim?tab=sppd' });
      if (r.vendorId) notify(db, { ...n, to: `vendor:${r.vendorId}`, link: '/vendor/kursus' });
    });
    return list.length;
  });
}

export async function returnLetters({ scope, ids, reason = '', by = null }) {
  await wait();
  if (scope.kind !== 'admin') fail('Hanya Admin Corpu yang bisa mengembalikan surat.');
  if (reason.trim().length < MIN_REASON) fail('Tuliskan alasan, minimal 10 huruf.');
  return mutate((db) => {
    const rows = scopedRows(db, scope, ids);
    if (rows.some((r) => r.status !== 'SUBMITTED')) fail('Surat ini tidak sedang diajukan.');
    rows.forEach((r) => {
      const t = db.enrollments.find((x) => x.id === r.id).travel;
      t.returned = { reason: reason.trim(), by, at: now(), form: t.proposal };
      t.proposal = null;
      if (r.vendorId) notify(db, { category: 'PERJALANAN', to: `vendor:${r.vendorId}`, title: 'Surat perjalanan dinas dikembalikan', subject: `${r.person.name} · ${r.courseTitle}`, reason: reason.trim(), from: by, link: '/vendor/kursus' });
    });
    return rows.length;
  });
}

// Admin membetulkan kota dari TMS. Semua kelas yang belum mulai dihitung ulang,
// kecuali yang suratnya sudah terbit.
export async function fixCity({ scope, id, city, by = null }) {
  await wait();
  if (scope.kind !== 'admin') fail('Kota kantor hanya bisa dibetulkan Admin Corpu.');
  if (!CITIES.includes(city)) fail('Pilih kota.');
  return mutate((db) => {
    const enr = db.enrollments.find((x) => x.id === id);
    if (!enr || !scopedCourses(db, scope).some((c) => c.id === enr.courseId)) fail('Peserta di luar cakupan Anda.');
    const person = personOf(enr.userId);
    if (cityOf(person, db) === city) fail('Kota ini sudah tercatat.');
    db.cityFixes = { ...(db.cityFixes || {}), [person.id]: { city, was: cityOf(person, db), by, at: now() } };
    const today = dayjs().format('YYYY-MM-DD');
    db.enrollments.filter((e) => e.userId === person.id && ['PENDING_TRAVEL', 'ONGOING'].includes(e.status)).forEach((e) => {
      const k = db.classes.find((x) => x.id === e.classId);
      if (!k || k.archived || !k.startDate || k.startDate <= today || e.travel?.letter) return;
      const need = travelNeeded(k, person, db);
      if (e.travel && need) e.travel.from = city;
      else if (e.travel) {
        delete e.travel;
        e.status = 'ONGOING';
        notify(db, { category: 'PERJALANAN', to: e.userId, title: 'Anda tidak perlu izin perjalanan dinas', subject: k.name, from: by, link: `/belajar/kelas/${e.id}` });
      } else if (need) requestTravel(db, e, k);
    });
    return city;
  });
}

// Berita acara: satu per kelas, berisi peserta dengan surat terbit.
export async function saveTravelBA({ scope, id, by = null }) {
  await wait();
  return mutate((db) => {
    const k = db.classes.find((x) => x.id === id);
    if (!['admin', 'vendor'].includes(scope.kind) || !k || !scopedCourses(db, scope).some((c) => c.id === k.courseId)) fail('Kelas di luar cakupan Anda.');
    const ids = travelRows(db).filter((r) => r.classId === id && r.status === 'ISSUED').map((r) => r.id);
    if (!ids.length) fail('Belum ada surat perjalanan dinas yang terbit.');
    if (!k.travelBA) db.counters.travelBA = (db.counters.travelBA || 0) + 1;
    k.travelBA = { number: k.travelBA?.number || `BA-PD/${dayjs().format('YYYY')}/${String(db.counters.travelBA).padStart(4, '0')}`, ids, at: now(), by };
    return k.travelBA.number;
  });
}
export async function getTravelBA({ user, id }) {
  await wait();
  const db = loadDb();
  const k = db.classes.find((x) => x.id === id);
  const scope = user && scopeFor(user);
  if (!k?.travelBA || !['admin', 'vendor'].includes(scope?.kind) || !scopedCourses(db, scope).some((c) => c.id === k.courseId)) fail('Berita acara tidak ditemukan.');
  return clone({ ...k.travelBA, city: k.city, rows: travelRows(db).filter((r) => k.travelBA.ids.includes(r.id)) });
}

// Baris surat terbit dalam cakupan; dipakai transportasi/hotel dan kirim.
function issuedRows(db, scope, ids) {
  const rows = scopedRows(db, scope, ids);
  if (rows.some((r) => r.status !== 'ISSUED')) fail('Buat surat perjalanan dinas lebih dulu.');
  if (rows.some((r) => r.sent)) fail('Data peserta ini sudah dikirim ke Pelindo Travel.');
  return rows;
}

export async function saveTrip({ scope, ids, trip, by = null }) {
  await wait();
  return mutate((db) => {
    const rows = issuedRows(db, scope, ids);
    const p = tripProblems(trip, rows);
    if (Object.keys(p).length) fail(Object.values(p)[0]);
    const enr = (id) => db.enrollments.find((x) => x.id === id);
    const mate = trip.hotel && trip.bed === 'double' && rows.length === 1 ? trip.mateId || null : null;
    if (mate && !travelRows(db).some((r) => r.id === mate && r.classId === rows[0].classId && r.status === 'ISSUED' && !r.sent)) fail('Teman sekamar harus peserta kelas yang sama dengan surat terbit.');
    // Atur massal: pasangan yang dua-duanya ikut dipilih tetap sekamar.
    const keep = Object.fromEntries(rows.map((r) => [r.id, rows.length > 1 && trip.hotel && trip.bed === 'double' && ids.includes(r.trip?.mateId) ? r.trip.mateId : null]));
    rows.forEach((r) => {
      // Pasangan lama dilepas dulu supaya satu kamar tidak berisi tiga nama.
      db.enrollments.filter((x) => x.travel?.trip?.mateId === r.id && keep[r.id] !== x.id).forEach((x) => { x.travel.trip.mateId = null; });
      const e = enr(r.id);
      const first = !e.travel.trip;
      e.travel.trip = { ...clone(trip), mateId: mate || keep[r.id] };
      if (mate) {
        const m = enr(mate);
        db.enrollments.filter((x) => x.id !== r.id && x.travel?.trip?.mateId === mate).forEach((x) => { x.travel.trip.mateId = null; });
        const t = m.travel.trip || { transport: false, go: { date: '', time: '', mode: '', name: '' }, back: { date: '', time: '', mode: '', name: '' }, agent: trip.agent };
        m.travel.trip = { ...t, hotel: true, hotelName: trip.hotelName, bed: 'double', checkin: trip.checkin, checkout: trip.checkout, mateId: r.id };
      }
      notify(db, { category: 'PERJALANAN', to: r.userId, title: first ? 'Transportasi dan hotel perjalanan dinas diatur' : 'Transportasi dan hotel perjalanan dinas diubah', subject: `${r.courseTitle} · ${r.className}`, from: by, link: `/surat/${r.id}` });
    });
    return rows.length;
  });
}

// Integrasi Pelindo Travel belum ada: masuk antrean.
export async function sendTravel({ scope, ids, fileName, by = null }) {
  await wait();
  if (!fileName) fail('Unggah dokumen dasar SPPD.');
  return mutate((db) => {
    const rows = issuedRows(db, scope, ids);
    if (rows.some((r) => !r.trip)) fail('Atur transportasi atau hotel lebih dulu.');
    // Sekamar dikirim bersama, supaya data yang sudah terkirim tidak berubah lewat pasangannya.
    const alone = rows.find((r) => r.trip.mateId && !ids.includes(r.trip.mateId));
    if (alone) fail(`Kirim ${alone.person.name} bersama teman sekamarnya, ${travelRows(db).find((x) => x.id === alone.trip.mateId)?.person.name}.`);
    rows.forEach((r) => {
      db.enrollments.find((x) => x.id === r.id).travel.sent = { at: now(), by, fileName, status: 'QUEUED' };
    });
    return rows.length;
  });
}

export async function getLetter({ user, id }) {
  await wait();
  const db = loadDb();
  const r = travelRows(db).find((x) => x.id === id);
  if (!r?.letter || !user) fail('Surat tidak ditemukan.');
  const own = user.id === r.userId || user.id === r.supervisor?.id;
  if (!own && !scopedCourses(db, scopeFor(user)).some((c) => c.id === r.courseId)) fail('Surat ini di luar cakupan Anda.');
  const mate = r.trip?.mateId ? travelRows(db).find((x) => x.id === r.trip.mateId) : null;
  return clone({ ...r, mateName: mate?.person.name || null });
}

// Tab Bawahan. LH dan sertifikat dihitung pemanggil dari sumber yang sama dengan Pengembangan Saya.
export async function getTeamMembers({ userId }) {
  await wait();
  const db = loadDb();
  const evals = eval3Rows(db);
  const trips = travelRows(db);
  return clone(
    subordinateIds(userId).map((id) => {
      const enr = db.enrollments.filter((e) => e.userId === id && !['REJECTED', 'CANCELLED'].includes(e.status));
      const classOf = (e) => db.classes.find((k) => k.id === e.classId);
      return {
        id,
        person: personOf(id),
        city: cityOf(personOf(id), db),
        ongoing: enr.filter((e) => e.status === 'ONGOING').length,
        completed: enr.filter((e) => e.status === 'COMPLETED').length,
        pendingEval: evals.filter((r) => r.userId === id && ['OPEN', 'LATE'].includes(r.status)).length,
        travel: trips.filter((r) => r.userId === id && ['WAITING', 'APPROVED', 'SUBMITTED', 'ISSUED'].includes(r.status)).length,
        courses: enr
          .map((e) => {
            const k = classOf(e);
            return k && { id: e.id, courseId: e.courseId, title: db.courses.find((c) => c.id === e.courseId)?.title || '-', className: k.name, startDate: k.startDate, endDate: k.endDate, noEndDate: !!k.noEndDate, status: e.status, assigned: !!e.assigned, progress: enrollmentProgress(e, k).pct, postTest: e.progress?.postTest?.score ?? null };
          })
          .filter(Boolean),
      };
    }),
  );
}
