// Notifikasi masuk (lonceng). `to`: id user, `vendor:<id>`, `subcon:<id>`, atau
// `admin:<entityId>` (admin yang cakupannya memuat entitas itu). Status dibaca,
// disematkan, dan dihapus disimpan per user karena satu notifikasi bisa dibagi.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { inScope, scopeFor } from './rules';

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

function isRecipient(n, user) {
  if (!user) return false;
  if (n.to === user.id) return true;
  const [kind, id] = String(n.to).split(':');
  if (kind === 'vendor') return user.vendorId === id;
  if (kind === 'subcon') return user.subconId === id;
  if (kind === 'admin') {
    const scope = scopeFor(user);
    return scope.kind === 'admin' && inScope(scope, id);
  }
  return false;
}

export async function getNotifications({ user }) {
  await new Promise((r) => setTimeout(r, 80));
  return (loadDb().notifications || [])
    .filter((n) => isRecipient(n, user) && !n.state?.[user.id]?.deleted)
    .map(({ state, readAt, ...n }) => ({ ...n, category: n.category || 'PENGAJUAN', read: !!(state?.[user.id]?.read ?? readAt), pinned: !!state?.[user.id]?.pinned }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.at.localeCompare(a.at));
}

// patch: { read } | { pinned } | { deleted }
export async function updateNotifications({ user, ids, patch }) {
  return mutate((db) => {
    (db.notifications || []).forEach((n) => {
      if (ids.includes(n.id) && isRecipient(n, user)) n.state = { ...n.state, [user.id]: { ...n.state?.[user.id], ...patch } };
    });
    return true;
  });
}
