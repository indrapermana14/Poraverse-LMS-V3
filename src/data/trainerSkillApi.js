// Trainer mengubah keahliannya sendiri lewat persetujuan (keputusan user 2026-12-22):
// trainer mengajukan daftar baru → Admin Corpu Pusat atau Superadmin menyetujui atau
// menolak dengan alasan. Selama menunggu, keahlian lama tetap dipakai dan pengelola
// trainer tidak bisa mengubah keahlian yang sama. Pengelola sendiri tidak perlu persetujuan.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { notify } from './notify';
import { isPusatRole } from './rules';
import { pendingSkillRequest, sameSkills, skillError, skillHours, skillNames, setSkills, withdrawSkillNotice as withdraw } from './trainerSkills';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
export const SKILL_NOTE_MAX = 300;
export const MIN_REJECT = 10;

const me = (db, scope) => (scope?.kind === 'trainer' && db.trainers.find((x) => x.id === scope.trainerId)) || fail('Data trainer Anda tidak ditemukan.');
const ownerOf = (db, t) =>
  t.subconId ? `Subcon ${(db.subcons || []).find((x) => x.id === t.subconId)?.name || ''}` : t.ownerVendorId ? `Vendor ${(db.vendors || []).find((x) => x.id === t.ownerVendorId)?.name || ''}` : 'Admin Corpu';
const canDecide = (scope) => scope?.kind === 'admin' && isPusatRole(scope.role);

export async function requestSkillChange({ scope, skills, note = '' }) {
  await wait();
  return mutate((db) => {
    const t = me(db, scope);
    const problem = skillError(skills);
    if (problem) fail(`${problem}.`);
    if (pendingSkillRequest(db, t.id)) fail('Pengajuan Anda sebelumnya masih menunggu persetujuan.');
    if (sameSkills(skills, t.skills)) fail('Belum ada keahlian yang diubah.');
    if (note.trim().length > SKILL_NOTE_MAX) fail(`Keterangan maksimal ${SKILL_NOTE_MAX} huruf.`);
    const r = { id: uid('skr'), trainerId: t.id, before: skillNames(t.skills), after: skillNames(skills), note: note.trim(), status: 'PENDING', at: now() };
    db.skillRequests = [r, ...(db.skillRequests || [])];
    notify(db, { category: 'TRAINER', to: 'admin:e0', title: 'Perubahan keahlian trainer menunggu persetujuan', subject: t.name, from: t.name, link: '/crpu/persetujuan#keahlian', skillRequestId: r.id });
    return true;
  });
}

export async function cancelSkillChange({ scope }) {
  await wait();
  return mutate((db) => {
    const r = pendingSkillRequest(db, me(db, scope).id) || fail('Pengajuan ini sudah diputuskan. Muat ulang halaman untuk melihat hasilnya.');
    Object.assign(r, { status: 'CANCELLED', decidedAt: now() });
    withdraw(db, r.id);
    return true;
  });
}

export async function getSkillRequests({ scope }) {
  await wait(60);
  if (!canDecide(scope)) return [];
  const db = loadDb();
  return clone(
    (db.skillRequests || [])
      .filter((r) => r.status === 'PENDING')
      .map((r) => ({ r, t: db.trainers.find((x) => x.id === r.trainerId) }))
      .filter((x) => x.t)
      .map(({ r, t }) => ({
        ...r,
        before: skillHours(db, t, r.before),
        after: skillHours(db, t, r.after),
        trainer: { id: t.id, name: t.name, kind: t.kind, position: t.position || '', photoKey: t.photoKey || null, owner: ownerOf(db, t) },
      }))
      .sort((a, b) => a.at.localeCompare(b.at)),
  );
}

export async function decideSkillChange({ scope, id, approve, reason = '' }) {
  await wait();
  return mutate((db) => {
    if (!canDecide(scope)) fail('Perubahan keahlian hanya diputuskan Admin Corpu Pusat atau Superadmin.');
    const r = (db.skillRequests || []).find((x) => x.id === id);
    if (r?.status !== 'PENDING') fail('Pengajuan ini sudah dibatalkan atau diputuskan.');
    const t = db.trainers.find((x) => x.id === r.trainerId) || fail('Trainer tidak ditemukan.');
    const decidedAs = scope.role === 'superadmin' ? 'Superadmin' : 'Admin Corpu Pusat';
    const why = reason.trim();
    if (!approve && why.length < MIN_REJECT) fail(`Tulis alasan minimal ${MIN_REJECT} huruf.`);
    Object.assign(r, { status: approve ? 'APPROVED' : 'REJECTED', decidedAt: now(), decidedBy: scope.userName || decidedAs, decidedAs, reason: approve ? '' : why });
    if (approve) setSkills(t, r.after);
    withdraw(db, r.id);
    notify(db, { category: 'TRAINER', to: `trainer:${t.id}`, title: approve ? 'Perubahan keahlian disetujui' : 'Perubahan keahlian ditolak', subject: r.after.join(', '), reason: why, from: decidedAs, link: '/trainer/profil#keahlian' });
    return !!approve;
  });
}
