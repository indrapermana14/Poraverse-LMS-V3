// Notifikasi masuk (lonceng). `to`: id user, `vendor:<id>`, `subcon:<id>`, atau
// `admin:<entityId>` (admin yang cakupannya memuat entitas itu). Status dibaca,
// disematkan, dan dihapus disimpan per user karena satu notifikasi bisa dibagi.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { inScope, scopeFor } from './rules';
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
  TANDA_TANGAN: 'Tanda tangan',
  AKSES: 'Akses',
  BANTUAN: 'Bantuan',
};

export function notify(db, n) {
  db.notifications = [{ id: uid('nt'), at: dayjs().format('YYYY-MM-DDTHH:mm:ss'), state: {}, ...n }, ...(db.notifications || [])];
}

// Entitas yang punya admin LMS (Pusat selalu ada). Dari role user di User & Role
// Management; persona contoh ikut dihitung karena data user dibuat belakangan.
const ADMIN_TYPES = ['superadmin', 'crpu', 'entitas'];
function adminEntityIds(db) {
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
export function adminLevelOf(db, entityId) {
  const have = adminEntityIds(db);
  let e = ENTITIES.find((x) => x.id === entityId);
  while (e) {
    if (have.has(e.id)) return e.id;
    e = ENTITIES.find((x) => x.id === e.parentId);
  }
  return 'e0';
}

function isRecipient(n, user, db) {
  if (!user) return false;
  if (n.to === user.id) return true;
  const [kind, id] = String(n.to).split(':');
  if (kind === 'vendor') return user.vendorId === id;
  if (kind === 'subcon') return user.subconId === id;
  if (kind === 'admin') {
    const scope = scopeFor(user);
    if (scope.kind !== 'admin') return false;
    const level = adminLevelOf(db, id);
    return inScope(scope, level) && (user.entityId || 'e0') === level;
  }
  return false;
}

export async function getNotifications({ user }) {
  await new Promise((r) => setTimeout(r, 80));
  const db = loadDb();
  return (db.notifications || [])
    .filter((n) => isRecipient(n, user, db) && !n.state?.[user.id]?.deleted)
    .map(({ state, readAt, ...n }) => ({ ...n, category: n.category || 'PENGAJUAN', read: !!(state?.[user.id]?.read ?? readAt), pinned: !!state?.[user.id]?.pinned }))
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
