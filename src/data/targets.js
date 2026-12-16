// Peserta Target Wajib Kelas otomatis terdaftar saat kelas terbit, tanpa membayar
// (keputusan user 2026-11-25). Terpisah dari opsApi supaya bisa dipakai seed.js
// tanpa impor melingkar.
import { hasTarget, isTargeted } from './classOptions';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { startTravel, travelNeeded } from './travelData';

// Hanya kelas Corporate Wallet (kursus penugasan). Di IW/GW peserta target
// mendaftar sendiri (catatan user 2026-12-03).
export function autoEnrollTargets(db, cls, at) {
  if (!hasTarget(cls) || cls.paymentMethod !== 'CW') return 0;
  let added = 0;
  RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta' && isTargeted(cls, p)).forEach((p) => {
    const existing = db.enrollments.find((e) => e.userId === p.id && e.classId === cls.id);
    if (existing && !['REJECTED', 'PENDING_APPROVAL'].includes(existing.status)) return;
    // Kelas di kota lain: kursi ditahan sampai atasan mengizinkan.
    const permit = (e) => travelNeeded(cls, p, db) && startTravel(e, cls, at, db);
    const free = { status: 'ONGOING', paidWith: cls.paymentMethod, pricePaid: 0, assigned: true, autoEnrolled: true, enrolledAt: at };
    if (existing?.status === 'PENDING_APPROVAL') {
      Object.assign(existing, { status: 'ONGOING', assigned: true, autoEnrolled: true });
      permit(existing);
      return;
    }
    if (existing) {
      Object.assign(existing, free);
      permit(existing);
    }
    else {
      db.enrollments.push({
        id: `e-${cls.id}-${p.id}`, userId: p.id, courseId: cls.courseId, classId: cls.id, completedAt: null, learningSeconds: 0,
        progress: { preTest: null, chapters: {}, postTest: null, evaluation: null }, certificates: [], ...free,
      });
      permit(db.enrollments[db.enrollments.length - 1]);
    }
    added += 1;
  });
  cls.seatsTaken = (cls.seatsTaken || 0) + added;
  const course = (db.courses || []).find((c) => c.id === cls.courseId);
  if (course) course.enrolledCount = (course.enrolledCount || 0) + added;
  return added;
}

// Kelas contoh lama: bertarget tetapi belum ditanggung CW/GW → Corporate Wallet
// contoh, katalog Rp 0. Harga Vendor tidak diisi karena tidak ada datanya.
export function alignSampleTargets(db) {
  const a = alignWallet(db);
  const b = alignPendingSample(db);
  return alignApproval(db) || a || b;
}

// Contoh pendaftaran yang menunggu (k87) memakai Corporate Wallet (catatan user
// 2026-11-25). CW butuh Target Wajib Kelas: dua pegawai Kantor Pusat, sehingga
// Dewi menjadi peserta di luar wajib kelas.
function alignPendingSample(db) {
  if (db.sampleFlags?.pendingSampleCw) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), pendingSampleCw: true };
  const k = db.classes.find((x) => x.id === 'k87');
  const wallet = (db.lmsWallets || []).find((w) => w.type === 'CW' && w.status === 'ACTIVE');
  if (!k || !wallet || hasTarget(k)) return true;
  Object.assign(k, { target: { individuals: ['p3', 'd4'], groups: [], positions: [] }, paymentMethod: 'CW', walletId: wallet.id, price: 0, isPublic: true });
  db.enrollments.filter((e) => e.classId === k.id && e.status === 'PENDING_APPROVAL').forEach((e) => {
    e.paidWith = 'CW';
  });
  autoEnrollTargets(db, k, new Date().toISOString().slice(0, 19));
  return true;
}

// Persetujuan peserta hanya untuk Group Wallet (GH/DH lalu Admin Corpu), dan kelas Qubisa
// Individual Wallet yang pengelolanya memilih Ya.
function alignApproval(db) {
  let changed = false;
  db.classes.forEach((k) => {
    const need = ['GW', 'EW'].includes(k.paymentMethod) || (!!k.qubisa && k.paymentMethod === 'IW' && !!k.needApproval);
    if (!!k.needApproval !== need) {
      k.needApproval = need;
      changed = true;
    }
  });
  // Individual Wallet tanpa persetujuan: pendaftaran lama yang menunggu langsung terdaftar.
  db.enrollments.forEach((e) => {
    const k = db.classes.find((x) => x.id === e.classId);
    if (e.status === 'PENDING_APPROVAL' && k && k.paymentMethod === 'IW' && !k.needApproval) {
      e.status = 'ONGOING';
      changed = true;
    }
  });
  return changed;
}

function alignWallet(db) {
  if (db.sampleFlags?.targetAutoEnroll) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), targetAutoEnroll: true };
  const wallet = (db.lmsWallets || []).find((w) => w.type === 'CW' && w.status === 'ACTIVE');
  db.classes.filter(hasTarget).forEach((k) => {
    if (!['CW', 'GW', 'EW'].includes(k.paymentMethod) && wallet) {
      Object.assign(k, { paymentMethod: 'CW', walletId: wallet.id, price: 0, isPublic: false });
    }
    if (['CW', 'GW', 'EW'].includes(k.paymentMethod)) autoEnrollTargets(db, k, new Date().toISOString().slice(0, 19));
  });
  return true;
}
