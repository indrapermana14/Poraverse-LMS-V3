// Notifikasi masuk (lonceng). `to`: id user, `vendor:<id>`, `subcon:<id>`, `trainer:<id>`, atau
// `admin:<entityId>` (admin yang cakupannya memuat entitas itu). Status dibaca,
// disematkan, dan dihapus disimpan per user karena satu notifikasi bisa dibagi.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { classTrainerIds, inScope, scopeFor, trainerOfUser } from './rules';
import { ENTITIES, USERS } from './seed';

export const MIN_REASON = 10;
export const NOTIF_CATEGORIES = {
  PENGAJUAN: 'Pengajuan',
  KURSUS: 'Kursus',
  MATERI: 'Materi',
  EVALUASI: 'Evaluasi',
  PERJALANAN: 'Perjalanan dinas',
  SERTIFIKAT: 'Sertifikat',
  WALLET: 'Wallet',
  TRAINER: 'Trainer',
  MITRA: 'Mitra',
  AKSES: 'Akses',
  BANTUAN: 'Bantuan',
};

export function notify(db, n) {
  db.notifications = [{ id: uid('nt'), at: dayjs().format('YYYY-MM-DDTHH:mm:ss'), state: {}, ...n }, ...(db.notifications || [])];
}

// Kabar untuk trainer sebuah kelas. ids: hanya sebagian trainer kelas itu.
export function notifyTrainers(db, k, n, ids = classTrainerIds(k)) {
  const subject = `${(db.courses || []).find((c) => c.id === k.courseId)?.title || ''} · ${k.name}`;
  ids.forEach((id) => notify(db, { category: 'TRAINER', to: `trainer:${id}`, subject, link: `/trainer/kelas/${k.id}`, ...n }));
}
// Trainer yang baru dipilih atau dilepas dari kelas (`before` = daftar sebelumnya).
// Dilepas: kabar kelas itu yang belum dibaca ditarik, karena kelasnya tidak bisa dibuka lagi.
// Bila kabar penugasannya sendiri belum dibaca, tidak perlu kabar dilepas.
export function notifyTrainerChange(db, k, before, info = '') {
  const after = classTrainerIds(k);
  const added = after.filter((id) => !before.includes(id));
  const subject = `${(db.courses || []).find((c) => c.id === k.courseId)?.title || ''} · ${k.name}`;
  notifyTrainers(db, k, { title: 'Anda ditugaskan mengajar', assignClassId: k.id, ...(info ? { subject: `${subject} · ${info}` } : {}) }, added);
  const classLink = new RegExp(`^/trainer/kelas/${k.id}(?=[/?]|$)`);
  before.filter((id) => !after.includes(id)).forEach((id) => {
    const unread = (n) => n.to === `trainer:${id}` && classLink.test(n.link) && !Object.values(n.state || {}).some((s) => s.read);
    const unseen = (db.notifications || []).some((n) => unread(n) && n.assignClassId === k.id);
    db.notifications = (db.notifications || []).filter((n) => !unread(n));
    if (!unseen) notifyTrainers(db, k, { title: 'Anda tidak lagi mengajar kelas ini', link: '/trainer/jadwal' }, [id]);
  });
}

// Entitas yang punya admin LMS (Pusat selalu ada). Dari role user di User & Role
// Management; persona contoh ikut dihitung karena data user dibuat belakangan.
const ADMIN_TYPES = ['superadmin', 'crpu', 'entitas'];
export function adminEntityIds(db) {
  const ids = new Set(['e0', USERS.entitas.entityId]);
  (db.users || []).filter((u) => !u.archived).forEach((u) =>
    (u.roleIds || []).forEach((rid) => {
      const m = (db.masterRoles || []).find((x) => x.id === rid);
      if (m && ADMIN_TYPES.includes(m.type)) ids.add(m.type === 'entitas' ? m.entityId : 'e0');
    }),
  );
  return ids;
}
// `admin:<entitas>` hanya sampai ke admin di tingkat terdekat yang punya admin:
// entitas itu sendiri, lalu induknya, sampai Pusat. Pusat tidak lagi menerima
// kabar entitas yang sudah punya admin sendiri; antreannya tetap bisa dilihat.
export const adminLevelOf = (db, entityId) => adminLevelsOf(db, entityId)[0];

// Semua tingkat admin di atas sebuah entitas, dari yang terdekat sampai Pusat.
export function adminLevelsOf(db, entityId) {
  const have = adminEntityIds(db);
  const out = [];
  let e = ENTITIES.find((x) => x.id === entityId);
  while (e) {
    if (have.has(e.id)) out.push(e.id);
    e = ENTITIES.find((x) => x.id === e.parentId);
  }
  return out.includes('e0') ? out : [...out, 'e0'];
}

function isRecipient(n, user, db) {
  if (!user) return false;
  if (n.to === user.id) return true;
  const [kind, id] = String(n.to).split(':');
  if (kind === 'vendor') return user.vendorId === id;
  if (kind === 'subcon') return user.subconId === id;
  // Trainer internal juga menerimanya di portal pegawainya.
  if (kind === 'trainer') return trainerOfUser(db, user)?.id === id;
  if (kind === 'admin') {
    const scope = scopeFor(user);
    if (scope.kind !== 'admin') return false;
    const level = adminLevelOf(db, id);
    return inScope(scope, level) && (user.entityId || 'e0') === level;
  }
  return false;
}

// Undangan akun mitra: OPEN menampilkan tombol Terima di notifikasinya.
function inviteState(db, n) {
  const i = n.inviteId && (db.invitations || []).find((x) => x.id === n.inviteId);
  if (!i) return {};
  return { invite: i.status === 'REGISTERED' ? 'ACCEPTED' : i.status !== 'SENT' ? 'CANCELLED' : dayjs().isBefore(dayjs(i.expiresAt)) ? 'OPEN' : 'EXPIRED' };
}

export async function getNotifications({ user }) {
  await new Promise((r) => setTimeout(r, 80));
  const db = loadDb();
  return (db.notifications || [])
    .filter((n) => isRecipient(n, user, db) && !n.state?.[user.id]?.deleted)
    .map(({ state, readAt, ...n }) => ({ ...n, category: n.category || 'PENGAJUAN', read: !!(state?.[user.id]?.read ?? readAt), pinned: !!state?.[user.id]?.pinned, ...inviteState(db, n) }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.at.localeCompare(a.at));
}

// patch: { read } | { pinned } | { deleted }
export async function updateNotifications({ user, ids, patch }) {
  return mutate((db) => {
    (db.notifications || []).forEach((n) => {
      if (ids.includes(n.id) && isRecipient(n, user, db)) n.state = { ...n.state, [user.id]: { ...n.state?.[user.id], ...patch } };
    });
    return true;
  });
}
