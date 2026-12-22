// Role Trainer (catatan user 2026-12-22): trainer masuk ke panelnya sendiri untuk
// melihat jadwal, ulasan, dan profilnya.
// - Internal: otomatis dari NIPP yang terdaftar sebagai trainer, tanpa akun baru.
// - Eksternal: diundang lewat email oleh pengelola trainer (Vendor, Subcon, atau Admin
//   Corpu Pusat); akun langsung aktif setelah ia mendaftar.
// Trainer hanya mengubah foto, telepon, dan keterangan dirinya, serta berdiskusi di forum
// kelas dan chapter yang ia ajar (forumApi.js). Perubahan keahliannya disetujui Admin Corpu
// Pusat dulu (trainerSkillApi.js). Absensi, penilaian tes, dan kelola peserta tetap di Vendor dan Admin Corpu.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { notify } from './notify';
import { ensureAccess } from './accessApi';
import { INVITE_DAYS, emailProblem, inviteOpen } from './partnerAccountApi';
import { canManageTrainer, trainerManaged } from './api';
import { trainerReviews } from './trainerApi';
import { teachingAnalytics } from './teachingAnalytics';
import { entityName, trainerOfUser } from './rules';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
const mailOf = (v) => String(v || '').trim().toLowerCase();
const actor = (scope) => scope?.userName || 'Admin Corpu';
const expiry = (at) => dayjs(at).add(INVITE_DAYS, 'day').format('YYYY-MM-DDTHH:mm:ss');
const accountOf = (db, t) => (db.users || []).find((u) => trainerOfUser(db, u)?.id === t.id) || null;
const openInvitation = (db, id) => (db.invitations || []).find((i) => i.trainerId === id && i.status === 'SENT') || null;

export const ABOUT_MAX = 600;

// Pemilik trainer eksternal, untuk keterangan di undangan dan panelnya.
export const trainerOrg = (db, t) =>
  t.kind === 'internal'
    ? entityName(t.entityId)
    : t.company || (db.subcons || []).find((s) => s.id === t.subconId)?.name || (db.vendors || []).find((v) => v.id === t.ownerVendorId)?.name || '-';

// ---------- Akun trainer (kartu Akses LMS di profil trainer) ----------
export async function getTrainerAccount({ scope, trainerId }) {
  await wait(60);
  const db = ensureAccess();
  const t = db.trainers.find((x) => x.id === trainerId);
  if (!t || !trainerManaged(db, t, scope)) fail('Trainer tidak ditemukan atau di luar cakupan Anda.');
  const u = accountOf(db, t);
  const i = openInvitation(db, t.id);
  return clone({
    canManage: canManageTrainer(scope),
    email: t.email || '',
    account: u ? { name: u.name, email: u.email, active: !u.archived, lastLogin: u.lastLogin || null, registeredAt: u.registeredAt } : null,
    invitation: !u && i ? { id: i.id, email: i.email, by: i.invitedBy || '', expiresAt: i.expiresAt, expired: !inviteOpen(i) } : null,
  });
}

function managed(db, scope, trainerId) {
  const t = db.trainers.find((x) => x.id === trainerId);
  if (!t || !trainerManaged(db, t, scope)) fail('Trainer tidak ditemukan atau di luar cakupan Anda.');
  if (!canManageTrainer(scope)) fail('Anda hanya bisa melihat data trainer.');
  return t;
}

export async function inviteTrainer({ scope, trainerId }) {
  await wait(300);
  ensureAccess();
  return mutate((db) => {
    const t = managed(db, scope, trainerId);
    if (t.kind !== 'external') fail('Trainer internal masuk memakai akun pegawainya, jadi tidak perlu diundang.');
    if (t.status === 'INACTIVE') fail('Trainer ini sedang Nonaktif. Aktifkan dulu lewat Edit Profile.');
    if (accountOf(db, t)) fail('Trainer ini sudah punya akun LMS.');
    if (openInvitation(db, t.id)) fail('Undangan untuk trainer ini sudah dikirim. Kirim ulang atau batalkan undangan itu.');
    if (!mailOf(t.email)) fail('Isi email trainer dulu lewat Edit Profile.');
    const problem = emailProblem(db, t.email);
    if (problem) fail(problem);
    const at = now();
    const i = {
      id: uid('iv'), kind: 'EXTERNAL', nipp: `EXT-${20050 + db.invitations.length}`, name: t.name, email: t.email.trim(), entityId: null, org: trainerOrg(db, t), position: t.position || 'Trainer',
      trainerId: t.id, invitedBy: actor(scope), status: 'SENT', sentAt: at, expiresAt: expiry(at), log: [{ at, by: actor(scope), action: 'Undangan dikirim sebagai Trainer' }],
    };
    db.invitations.unshift(i);
    return i.email;
  });
}

function ownInvitation(db, scope, id) {
  const i = (db.invitations || []).find((x) => x.id === id && x.trainerId);
  if (!i) fail('Undangan tidak ditemukan.');
  managed(db, scope, i.trainerId);
  if (i.status !== 'SENT') fail('Undangan ini sudah dipakai atau dibatalkan.');
  return i;
}
// Kirim ulang memakai email terbaru di profil, supaya email yang salah cukup diperbaiki di sana.
export async function resendTrainerInvitation({ scope, id }) {
  await wait(300);
  return mutate((db) => {
    const i = ownInvitation(db, scope, id);
    const email = db.trainers.find((x) => x.id === i.trainerId)?.email || i.email;
    const problem = emailProblem(db, email, { exceptInvitation: i.id });
    if (problem) fail(problem);
    const at = now();
    Object.assign(i, { email: email.trim(), sentAt: at, expiresAt: expiry(at) });
    i.log = [{ at, by: actor(scope), action: 'Undangan dikirim ulang' }, ...(i.log || [])];
    return i.email;
  });
}
export async function cancelTrainerInvitation({ scope, id }) {
  await wait();
  return mutate((db) => {
    const i = ownInvitation(db, scope, id);
    i.status = 'CANCELLED';
    i.log = [{ at: now(), by: actor(scope), action: 'Undangan dibatalkan' }, ...(i.log || [])];
    return true;
  });
}

// Pendaftaran dari undangan trainer: akun langsung aktif (dipanggil di dalam mutate).
export function activateTrainerAccount(db, i, extra = {}) {
  const t = db.trainers.find((x) => x.id === i.trainerId);
  if (!t) fail('Trainer di undangan ini sudah tidak terdaftar.');
  if (accountOf(db, t) || db.users.some((u) => mailOf(u.email) === mailOf(i.email))) fail('Email ini sudah punya akun Portaverse. Silakan masuk.');
  const at = now();
  const u = {
    id: uid('u'), name: t.name, nipp: i.nipp, email: i.email, entityId: t.entityId || 'e0', kind: 'EXTERNAL', org: trainerOrg(db, t), position: t.position || 'Trainer', trainerId: t.id,
    roleIds: ['mr10'], status: 'ACTIVE', archived: false, registeredAt: at, lastLogin: null, ...extra, log: [{ at, by: t.name, action: `Akun aktif dari undangan ${i.invitedBy || 'Admin Corpu'} sebagai Trainer` }],
  };
  db.users.push(u);
  // Pengelola trainer tahu bahwa trainernya sudah bisa masuk.
  const to = t.subconId ? [`subcon:${t.subconId}`, 'subcon'] : t.ownerVendorId ? [`vendor:${t.ownerVendorId}`, 'vendor'] : ['admin:e0', 'crpu'];
  notify(db, { category: 'TRAINER', to: to[0], title: 'Trainer sudah punya akun LMS', subject: t.name, from: t.name, link: `/${to[1]}/trainer/${t.id}` });
  return u;
}

// ---------- Panel Trainer ----------
export async function getMyReviews({ scope }) {
  await wait(60);
  const db = loadDb();
  const t = scope?.kind === 'trainer' && db.trainers.find((x) => x.id === scope.trainerId);
  if (!t) fail('Data trainer Anda tidak ditemukan.');
  return clone(trainerReviews(db, t));
}

export async function getMyTeachingAnalytics({ scope }) {
  await wait(60);
  const db = loadDb();
  const t = scope?.kind === 'trainer' && db.trainers.find((x) => x.id === scope.trainerId);
  if (!t) fail('Data trainer Anda tidak ditemukan.');
  return teachingAnalytics(db, t);
}

export async function updateMyTrainerProfile({ scope, phone, about, photoKey }) {
  await wait();
  return mutate((db) => {
    const t = scope?.kind === 'trainer' && db.trainers.find((x) => x.id === scope.trainerId);
    if (!t) fail('Data trainer Anda tidak ditemukan.');
    const tel = String(phone || '').trim();
    if (!/^[+\d][\d\s-]{7,19}$/.test(tel)) fail('Isi nomor telepon yang benar.');
    if (String(about || '').trim().length > ABOUT_MAX) fail(`Tentang maksimal ${ABOUT_MAX} huruf.`);
    t.phone = tel;
    t.about = String(about || '').trim();
    t.photoKey = photoKey || null;
    return true;
  });
}
