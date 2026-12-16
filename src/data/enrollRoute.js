// Rute persetujuan pendaftaran peserta, dipakai `enroll`/`decideEnrollment`
// (api.js) dan Kelola peserta (classOpsApi.js).
// - Group Wallet (catatan user 2026-12-03): penyetuju wallet (GW Kantor Pusat →
//   Admin Wallet Corpu Pusat), lalu Admin Corpu entitas kursus.
// - Entitas Wallet (keputusan user 2026-12-15): atasan peserta, lalu Admin Corpu
//   entitas pemilik wallet. Pegawai tanpa data atasan langsung ke Admin Corpu.
// - Kelas Qubisa Individual Wallet dengan Persetujuan admin = Ya: Admin Corpu.
// - Corporate Wallet = penugasan (terdaftar otomatis); Individual Wallet tanpa persetujuan.
import { approvalEditable, entityName } from './rules';
import { CORPORATE_ENTITY_ID, PUSAT_STEPS, approvalSteps, paymentNotice } from './opsApi';
import { supervisorOf } from './eval3Data';

const walletOf = (db, k) => (db.lmsWallets || []).find((x) => x.id === k.walletId) || null;
const courseEntity = (db, k) => (db.courses || []).find((c) => c.id === k.courseId)?.entityId;

export function enrollRoute(db, k, step, userId = null) {
  if (step === 'COURSE') {
    const entityId = courseEntity(db, k);
    return { step, label: `Admin Corpu ${entityName(entityId)}`, entityId, to: `admin:${entityId}` };
  }
  const w = walletOf(db, k) || { type: k.paymentMethod === 'EW' ? 'EW' : 'GW', entityId: null, admins: [] };
  if (step === 'SUPERIOR') {
    // Atasan dari TMS (data contoh di prototype). Admin tetap melihat antreannya.
    const boss = supervisorOf(userId);
    return { step, label: `Atasan peserta${boss ? `, ${boss.name}` : ''}`, entityId: w.entityId || courseEntity(db, k), bossId: boss?.id || null, to: boss?.id || `admin:${w.entityId}` };
  }
  if (step === 'ENTITY') {
    const entityId = w.entityId || courseEntity(db, k);
    return { step, label: `Admin Corpu ${entityName(entityId)}`, entityId, to: `admin:${entityId}` };
  }
  const notice = paymentNotice(w, step);
  const pusat = PUSAT_STEPS.includes(step);
  const entityId = pusat ? CORPORATE_ENTITY_ID : w.entityId || courseEntity(db, k);
  return { step, label: notice.approvers, entityId, to: pusat ? notice.to : `admin:${entityId}` };
}

export function enrollSteps(db, k, userId = null) {
  if (approvalEditable(k) && k.needApproval) return ['COURSE'];
  if (k.paymentMethod === 'EW') return supervisorOf(userId) ? ['SUPERIOR', 'ENTITY'] : ['ENTITY'];
  if (k.paymentMethod !== 'GW') return null;
  const w = walletOf(db, k) || { type: 'GW', entityId: null, admins: [] };
  return [approvalSteps(w)[0], 'COURSE'];
}

export function enrollApproval(db, k, userId = null) {
  const steps = enrollSteps(db, k, userId);
  return steps ? { ...enrollRoute(db, k, steps[0], userId), steps, approvals: [] } : null;
}

// "Atasan peserta, lalu Admin Corpu PT …" untuk keterangan di layar.
export function enrollApprovalText(db, k, userId = null) {
  const steps = enrollSteps(db, k, userId);
  return steps ? steps.map((s) => enrollRoute(db, k, s, userId).label).join(', lalu ') : '';
}

// Entitas Wallet hanya berlaku untuk entitas pemiliknya: pegawai entitas lain
// tidak bisa didaftarkan. Mengembalikan nama entitas pemilik bila terhalang.
export function entityWalletBlock(db, k, person) {
  if (k?.paymentMethod !== 'EW') return null;
  const w = walletOf(db, k);
  if (!w || !person?.entityId || person.entityId === w.entityId) return null;
  return entityName(w.entityId);
}

export const withoutTo = ({ to, ...a }) => a;
