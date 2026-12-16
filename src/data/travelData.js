// Perjalanan dinas (SPPD) peserta kelas offline. Tanpa impor api/db supaya bisa
// dipakai seed, targets, dan reminders.
import dayjs from 'dayjs';
import { supervisorOf } from './eval3Data';
import { RESPONDENT_DIRECTORY } from './seedExtra';

export const OFFLINE_METHODS = ['off', 'hyb'];
export const isOffline = (method) => OFFLINE_METHODS.includes(method);
export const CITIES = ['Ambon', 'Balikpapan', 'Banjarmasin', 'Batam', 'Bekasi', 'Belawan', 'Benoa', 'Bogor', 'Cilacap', 'Cirebon', 'Denpasar', 'Dumai', 'Gresik', 'Jakarta', 'Jambi', 'Jayapura', 'Kendari', 'Kupang', 'Lampung', 'Makassar', 'Manado', 'Medan', 'Padang', 'Palembang', 'Pekanbaru', 'Pontianak', 'Samarinda', 'Semarang', 'Sorong', 'Surabaya', 'Yogyakarta'];

// Kota kantor aslinya dari TMS. Di prototype diturunkan dari Regional pegawai;
// unit lain dianggap belum diketahui dan tetap minta izin.
const CITY_OF_ORG = { 'Kantor Pusat': 'Jakarta', 'Regional 1 Belawan': 'Belawan', 'Regional 2 Tanjung Priok': 'Jakarta', 'Regional 3 Tanjung Perak': 'Surabaya', 'Regional 4 Makassar': 'Makassar' };
export const personOf = (id) => RESPONDENT_DIRECTORY.find((p) => p.id === id) || { id, name: 'Peserta', nipp: '-', org: '-', entityId: 'e0' };
// Koreksi Admin (db.cityFixes) mendahului data TMS.
export const cityOf = (person, db) => db?.cityFixes?.[person?.id]?.city || CITY_OF_ORG[person?.org] || null;

// Hanya kelas offline yang ditanggung perusahaan (CW/GW) dan kotanya berbeda.
export const travelNeeded = (cls, person, db) => isOffline(cls?.method) && !!cls.city && ['CW', 'GW', 'EW'].includes(cls.paymentMethod) && cityOf(person, db) !== cls.city;

export const TRAVEL_STATUS = {
  WAITING: { label: 'Menunggu izin', color: 'yellow' },
  APPROVED: { label: 'Diizinkan', color: 'teal' },
  SUBMITTED: { label: 'Menunggu Admin', color: 'grape' },
  ISSUED: { label: 'Surat terbit', color: 'blue' },
  REJECTED: { label: 'Ditolak', color: 'red' },
  EXPIRED: { label: 'Lewat jadwal', color: 'gray' },
};
export const TRAVEL_COST = { uks: 'Unit kerja sendiri', uko: 'Unit kerja lain' };

// Moda dan travel agent aslinya dari Pelindo Travel (tidak ada daftarnya di LMS lama).
export const TRIP_MODES = ['Pesawat', 'Kereta api', 'Kapal laut', 'Bus', 'Mobil'];
export const BED_TYPES = { single: 'Single', double: 'Double' };
export const TRIP_FILE_MAX = 10 * 1024 * 1024;
// { isian: pesan }; kosong berarti lengkap. Dipakai form dan penyimpanan.
export function tripProblems(t, rows) {
  const p = {};
  if (!t.transport && !t.hotel) p.empty = 'Pilih minimal transportasi atau hotel.';
  if (t.transport) {
    const start = rows.map((r) => r.startDate).sort()[0];
    const end = rows.map((r) => (r.noEndDate ? r.startDate : r.endDate)).sort().pop();
    ['go', 'back'].forEach((k) => {
      if (!t[k].date) p[`${k}.date`] = 'Isi tanggal';
      if (!t[k].mode) p[`${k}.mode`] = 'Pilih moda';
    });
    if (t.go.date && t.go.date > start) p['go.date'] = 'Paling lambat tanggal mulai kelas';
    if (t.back.date && t.back.date < end) p['back.date'] = 'Paling cepat tanggal selesai kelas';
    if (t.go.date && t.back.date && t.back.date < t.go.date) p['back.date'] = 'Tidak boleh sebelum berangkat';
  }
  if (t.hotel) {
    if (!t.hotelName?.trim()) p.hotelName = 'Isi nama hotel';
    if (!t.checkin) p.checkin = 'Isi tanggal check-in';
    if (!t.checkout) p.checkout = 'Isi tanggal check-out';
    else if (t.checkin && t.checkout <= t.checkin) p.checkout = 'Harus setelah check-in';
  }
  return p;
}

// Pendaftaran menunggu izin atasan; kursinya tetap ditahan.
export function startTravel(enr, cls, at, db) {
  enr.status = 'PENDING_TRAVEL';
  enr.travel = { status: 'WAITING', from: cityOf(personOf(enr.userId), db), to: cls.city, requestedAt: at };
}

export function travelRows(db, today = dayjs().format('YYYY-MM-DD')) {
  return (db.enrollments || [])
    .filter((e) => e.travel)
    .map((e) => {
      const k = db.classes.find((x) => x.id === e.classId);
      const c = db.courses.find((x) => x.id === e.courseId);
      if (!k || !c) return null;
      const t = e.travel;
      const status = t.status === 'WAITING' && k.startDate && k.startDate < today ? 'EXPIRED' : t.status !== 'APPROVED' ? t.status : t.letter ? 'ISSUED' : t.proposal ? 'SUBMITTED' : 'APPROVED';
      return { id: e.id, userId: e.userId, person: personOf(e.userId), supervisor: supervisorOf(e.userId), classId: k.id, className: k.name, location: k.location, startDate: k.startDate, endDate: k.endDate, noEndDate: !!k.noEndDate, courseId: c.id, courseTitle: c.title, courseEntityId: c.entityId, vendorId: c.organizerType === 'vendor' ? c.vendorId : null, organizer: c.vendorName, assigned: !!e.assigned, ...t, status };
    })
    .filter(Boolean);
}

// Contoh: kelas tatap muka Makassar dengan peserta wajib dari beberapa kota.
export function seedTravel(db) {
  if (db.sampleFlags?.travel) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), travel: true };
  // Pengajuan contoh: kota diambil dari lokasinya bila tertulis.
  (db.submissions || []).forEach((s) => (s.classes || []).forEach((k) => {
    if (isOffline(k.method) && !k.city) k.city = CITIES.find((c) => (k.location || '').includes(c)) || '';
  }));
  const jakarta = db.classes.find((x) => x.id === 'k32');
  if (jakarta) jakarta.city = 'Jakarta';
  const k = db.classes.find((x) => x.id === 'k89');
  if (!k || k.method !== 'off') return true;
  k.city = 'Makassar';
  k.target = { individuals: ['u-peserta', 'p3', 'd4', 'd3', 'p2'], groups: [], positions: [] };
  const at = '2026-11-20T09:00:00';
  const enr = (userId) => {
    let e = db.enrollments.find((x) => x.userId === userId && x.classId === k.id);
    if (!e) {
      e = { id: `e-${k.id}-${userId}`, userId, courseId: k.courseId, classId: k.id, completedAt: null, learningSeconds: 0, progress: { preTest: null, chapters: {}, postTest: null, evaluation: null }, certificates: [], status: 'ONGOING', paidWith: k.paymentMethod, pricePaid: 0, assigned: true, autoEnrolled: true, enrolledAt: at };
      db.enrollments.push(e);
      k.seatsTaken = (k.seatsTaken || 0) + 1;
    }
    return e;
  };
  ['u-peserta', 'p3', 'd4', 'd3', 'p2'].forEach((id) => {
    const e = enr(id);
    if (travelNeeded(k, personOf(id))) startTravel(e, k, at);
  });
  const rizky = enr('p3');
  rizky.status = 'ONGOING';
  Object.assign(rizky.travel, { status: 'APPROVED', decidedAt: '2026-11-21T10:00:00', decidedBy: 'Bambang Sudarsono' });
  const sinta = enr('d4');
  Object.assign(sinta, { status: 'REJECTED', rejectReason: 'Bertugas mendampingi audit pada tanggal kelas.' });
  Object.assign(sinta.travel, { status: 'REJECTED', decidedAt: '2026-11-21T10:05:00', decidedBy: 'Bambang Sudarsono', reason: sinta.rejectReason });
  k.seatsTaken = Math.max(0, k.seatsTaken - 1);
  return true;
}

// Contoh kelas offline milik Vendor: Kepemimpinan Lini Pertama, tatap muka di Surabaya.
// Lokasi memakai yang sudah ada di data contoh; Harga Vendor tidak dikarang.
export function seedVendorTravel(db) {
  if (db.sampleFlags?.travelVendor) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), travelVendor: true };
  const base = db.classes.find((x) => x.id === 'k44-past');
  const wallet = (db.lmsWallets || []).find((w) => w.type === 'CW' && w.status === 'ACTIVE');
  if (!base || !wallet || db.classes.some((x) => x.id === 'k44-sby')) return true;
  const batch = Math.max(...db.classes.filter((x) => x.courseId === base.courseId).map((x) => Number(x.batch) || 1)) + 1;
  const k = JSON.parse(JSON.stringify(base));
  Object.assign(k, { evaluationLevel: '', evalStages: '', evalPeriod: '', id: 'k44-sby', name: `Batch ${batch} — Surabaya`, batch, method: 'off', location: 'Pelindo Learning Center, Surabaya', city: 'Surabaya', startDate: '2027-02-02', endDate: '2027-02-04', startTime: '08:00', endTime: '16:00', quota: 20, seatsTaken: 0, price: 0, priceVendor: '', paymentMethod: 'CW', walletId: wallet.id, walletPayment: null, isPublic: false, needApproval: true, target: { individuals: ['u-peserta', 'p3', 'd4', 'd2'], groups: [], positions: [] }, archived: false });
  db.classes.push(k);
  ['u-peserta', 'p3', 'd4', 'd2'].forEach((id) => {
    const e = { id: `e-${k.id}-${id}`, userId: id, courseId: k.courseId, classId: k.id, completedAt: null, learningSeconds: 0, progress: { preTest: null, chapters: {}, postTest: null, evaluation: null }, certificates: [], status: 'ONGOING', paidWith: 'CW', pricePaid: 0, assigned: true, autoEnrolled: true, enrolledAt: '2026-11-21T09:00:00' };
    db.enrollments.push(e);
    k.seatsTaken += 1;
    if (travelNeeded(k, personOf(id))) startTravel(e, k, e.enrolledAt);
    if (id === 'd4') {
      e.status = 'ONGOING';
      Object.assign(e.travel, { status: 'APPROVED', decidedAt: '2026-11-22T10:00:00', decidedBy: 'Bambang Sudarsono' });
    }
  });
  return true;
}
