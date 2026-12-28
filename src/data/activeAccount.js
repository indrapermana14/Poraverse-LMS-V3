// Akun yang sedang dipakai di sisi Vendor, Subcon, dan Trainer. Satu Vendor atau Subcon
// bisa punya beberapa akun; pemilih peran memakai akun contoh, sedangkan halaman
// masuk memakai akun yang benar-benar masuk. Peran lain tetap satu akun contoh.
import { loadDb } from './db';
import { USERS } from './seed';
import { entityName, partnerAccountOff, trainerOfUser } from './rules';

const KEY = 'lms-proto-account';
const FIELD = { vendor: 'vendorId', subcon: 'subconId' };

export function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}
export function writeAccounts(accounts) {
  try {
    localStorage.setItem(KEY, JSON.stringify(accounts));
  } catch {
    // abaikan
  }
}

// Objek yang sama dikembalikan selama isinya sama, supaya tidak memicu render ulang.
const cache = {};
function stable(role, user) {
  const sign = JSON.stringify(user);
  if (cache[role]?.sign !== sign) cache[role] = { sign, user };
  return cache[role].user;
}

// Trainer: akun eksternal dari undangan, atau pegawai yang NIPP-nya terdaftar sebagai trainer.
function activeTrainer(accounts) {
  const base = USERS.trainer;
  const db = loadDb();
  const u = (db.users || []).find((x) => x.id === (accounts.trainer || base.id) && trainerOfUser(db, x));
  const t = trainerOfUser(db, u || base);
  if (!t) return base;
  const internal = t.kind === 'internal';
  return stable('trainer', {
    ...base,
    id: u?.id || base.id,
    name: t.name,
    firstName: t.name.replace(/^((Ir|Dr|Prof|Drs|Dra|H|Hj)\.\s*)+/, '').split(' ')[0],
    nipp: u?.nipp || base.nipp,
    title: internal ? 'Trainer Internal' : 'Trainer Eksternal',
    org: internal ? entityName(t.entityId) : t.company || u?.org || base.org,
    entityId: t.entityId || base.entityId,
    trainerId: t.id,
    trainerKind: t.kind,
    accountDisabled: !!u?.archived,
  });
}

// Peran dan akun saat berpindah area: orang yang sama tetap orang yang sama
// (pegawai yang juga trainer), selain itu akun contoh peran pertama.
export function roleFor(allowed, user) {
  if (allowed[0] === 'trainer') return trainerOfUser(loadDb(), user) ? { role: 'trainer', accountId: user.id } : { role: 'trainer' };
  const field = FIELD[allowed[0]];
  if (field) {
    const u = (loadDb().users || []).find((x) => x.id === user?.id && x[field] && !partnerAccountOff(x));
    if (u) return { role: allowed[0], accountId: u.id };
  }
  return { role: Object.values(USERS).find((u) => u.id === user?.id && allowed.includes(u.role))?.role || allowed[0] };
}

export function activeUser(role, accounts = readAccounts()) {
  if (role === 'trainer') return activeTrainer(accounts);
  const base = USERS[role] || null;
  const field = FIELD[role];
  if (!base || !field) return base;
  const db = loadDb();
  const users = (db.users || []).filter((u) => u[field]);
  const u =
    users.find((x) => x.id === accounts[role]) ||
    users.find((x) => x.id === base.id && !partnerAccountOff(x)) ||
    users.find((x) => x[field] === base[field] && !partnerAccountOff(x));
  if (!u) return stable(role, { ...base, partnerRole: 'PIC' });
  const partner = (role === 'vendor' ? db.vendors : db.subcons || []).find((x) => x.id === u[field]);
  return stable(role, {
    ...base,
    id: u.id,
    name: u.name,
    firstName: u.name.split(' ')[0],
    nipp: u.nipp,
    title: u.position || base.title,
    org: partner?.name || base.org,
    [field]: u[field],
    partnerRole: u.partnerRole || 'MEMBER',
    accountDisabled: partnerAccountOff(u),
  });
}

// Nama orang yang sedang bekerja, untuk riwayat.
export const activeName = (role) => activeUser(role)?.name || null;
