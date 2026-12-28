// Akun Vendor dan Subcon (catatan user 2026-12-22): Vendor atau Subcon Internal bisa
// dijalankan beberapa akun; yang Eksternal hanya satu akun, dan penggantinya otomatis
// menonaktifkan akun lama. PIC utama mengelola akun dan semua pekerjaan; Anggota
// mengerjakan semuanya kecuali mengelola akun. Undangan langsung terikat ke
// Vendor/Subcon-nya, jadi pendaftarannya tidak menunggu persetujuan Superadmin.
// Sejak 2026-12-28 orangnya dipilih dari daftar user (karyawan internal atau user
// eksternal) dan cukup menekan Terima; hanya Superadmin yang masih bisa mengundang
// orang baru lewat email, dari User & Role Management.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { notify } from './notify';
import { ensureAccess } from './accessApi';
import { allowsManyAccounts, entityName, inScope, partnerAccountOff } from './rules';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const clean = (v) => String(v || '').trim();
const mailOf = (v) => clean(v).toLowerCase();

export const INVITE_DAYS = 7;
export const PARTNER_ROLE = {
  PIC: { label: 'PIC utama', hint: 'Mengerjakan semuanya dan mengelola akun' },
  MEMBER: { label: 'Anggota', hint: 'Mengerjakan semuanya, tanpa mengelola akun' },
};
export const PARTNER_LABEL = { vendor: 'Vendor', subcon: 'Subcon' };
const ROLE_ID = { vendor: 'mr7', subcon: 'mr8' };
const fieldOf = (kind) => `${kind}Id`;

const partnerOf = (db, kind, id) => ((kind === 'vendor' ? db.vendors : db.subcons) || []).find((x) => x.id === id) || null;
const accountsOf = (db, kind, id) => (db.users || []).filter((u) => u[fieldOf(kind)] === id);
const activePics = (db, kind, id) => accountsOf(db, kind, id).filter((u) => !partnerAccountOff(u) && u.partnerRole === 'PIC');
export const isLastPic = (db, u) => {
  const kind = u.vendorId ? 'vendor' : u.subconId ? 'subcon' : null;
  if (!kind || partnerAccountOff(u) || u.partnerRole !== 'PIC') return false;
  return activePics(db, kind, u[fieldOf(kind)]).length < 2;
};
const activeAccounts = (db, kind, id) => accountsOf(db, kind, id).filter((u) => !partnerAccountOff(u));
const sentInvites = (db, kind, id) => (db.invitations || []).filter((i) => i[fieldOf(kind)] === id && i.status === 'SENT');
// Alasan akun ini tidak bisa aktif di mitranya, atau null. Eksternal hanya satu akun aktif.
export function seatProblem(db, u) {
  const kind = u.vendorId ? 'vendor' : u.subconId ? 'subcon' : null;
  const p = kind && partnerOf(db, kind, u[fieldOf(kind)]);
  if (!p || allowsManyAccounts(p)) return null;
  const other = activeAccounts(db, kind, p.id).find((x) => x.id !== u.id);
  return other ? `${PARTNER_LABEL[kind]} Eksternal hanya boleh punya satu akun, dan sudah dipakai ${other.name}.` : null;
}
// Alasan mitra belum bisa diubah menjadi Eksternal, atau null. Undangan yang belum dipakai ikut dihitung.
export function toExternalProblem(db, kind, id) {
  const accounts = activeAccounts(db, kind, id).length;
  const invites = sentInvites(db, kind, id).length;
  if (accounts + invites < 2) return null;
  return `${PARTNER_LABEL[kind]} Eksternal hanya boleh punya satu akun. Sekarang ada ${accounts} akun aktif${invites ? ` dan ${invites} undangan` : ''}. Sisakan satu lewat tab Akun dulu.`;
}
export const inviteOpen = (i) => i.status === 'SENT' && dayjs().isBefore(dayjs(i.expiresAt));

// Siapa boleh melihat dan mengelola akun. Admin dalam cakupan entitas Vendor,
// PIC utama Vendor (akunnya dan akun Subcon-nya), PIC utama Subcon (akunnya).
export function accountRights(db, scope, kind, id) {
  const p = partnerOf(db, kind, id);
  if (!p) return { see: false, manage: false };
  const vendor = kind === 'vendor' ? p : partnerOf(db, 'vendor', p.vendorId);
  if (scope?.kind === 'admin') {
    const ok = inScope(scope, vendor?.entityId);
    return { see: ok, manage: ok };
  }
  const own = (scope?.kind === 'vendor' && scope.vendorId === vendor?.id) || (kind === 'subcon' && scope?.kind === 'subcon' && scope.subconId === p.id);
  if (!own) return { see: false, manage: false };
  const me = (db.users || []).find((u) => u.id === scope.userId && !partnerAccountOff(u));
  return { see: true, manage: !!me && me.partnerRole === 'PIC' && me[fieldOf(scope.kind)] === scope[fieldOf(scope.kind)] };
}
function manageable(db, scope, kind, id) {
  const p = partnerOf(db, kind, id);
  if (!p || !accountRights(db, scope, kind, id).manage) fail(`Akun ${PARTNER_LABEL[kind] || ''} ini hanya bisa dikelola PIC utama atau Admin Corpu.`);
  return p;
}
const actor = (scope) => scope?.userName || 'Admin Corpu';
const addLog = (x, action, by) => {
  x.log = [{ at: now(), by, action }, ...(x.log || [])];
};
const accountLink = (kind) => `/${kind}/profil?tab=akun`;
function tellPics(db, kind, id, n, exceptId = null) {
  activePics(db, kind, id)
    .filter((u) => u.id !== exceptId)
    .forEach((u) => notify(db, { category: 'AKSES', to: u.id, link: accountLink(kind), ...n }));
}

// ---------- Baca ----------
export async function getPartnerAccounts({ scope, kind, id }) {
  await wait(60);
  const db = ensureAccess();
  const p = partnerOf(db, kind, id);
  const rights = accountRights(db, scope, kind, id);
  if (!p || !rights.see) fail('Akun ini di luar cakupan Anda.');
  const order = (u) => (partnerAccountOff(u) ? 2 : u.partnerRole === 'PIC' ? 0 : 1);
  return clone({
    partner: { id: p.id, name: p.name, pic: p.pic || '', email: p.email || '', status: p.status, type: p.type || null, many: allowsManyAccounts(p) },
    // PIC dari daftar user yang belum punya akun di mitra mana pun: isian awal undangan pertama.
    picUser: [(db.users || []).find((u) => u.id === p.picId && !u.archived)].filter(Boolean).map((u) => personRow(db, u, { kind, id })).find((x) => !x.blocked) || null,
    canManage: rights.manage,
    accounts: accountsOf(db, kind, id)
      .map((u) => ({
        id: u.id, name: u.name, email: u.email, title: u.position || '-', role: u.partnerRole || 'MEMBER', internal: u.kind === 'INTERNAL', active: !partnerAccountOff(u),
        lastLogin: u.lastLogin || null, registeredAt: u.registeredAt, me: u.id === scope?.userId, lastPic: isLastPic(db, u), log: u.log || [],
      }))
      .sort((a, b) => order({ archived: !a.active, partnerRole: a.role }) - order({ archived: !b.active, partnerRole: b.role }) || a.name.localeCompare(b.name, 'id')),
    invitations: (db.invitations || [])
      .filter((i) => i[fieldOf(kind)] === id && i.status === 'SENT')
      .map((i) => ({ id: i.id, name: i.name, email: i.email, title: i.position || '-', role: i.partnerRole, sentAt: i.sentAt, expiresAt: i.expiresAt, expired: !inviteOpen(i), accept: !!i.userId, by: i.invitedBy || '' })),
  });
}

// Jumlah akun aktif per Vendor/Subcon, untuk daftar mitra.
export const activeAccountCount = (db, kind, id) => accountsOf(db, kind, id).filter((u) => !partnerAccountOff(u)).length;

// ---------- Daftar user untuk PIC dan undangan akun ----------
export const PEOPLE_MIN_SEARCH = 3;
const PEOPLE_LIMIT = 30;
// Alasan user ini tidak bisa diundang ke mitra {kind, id}, atau null.
function bindProblem(db, u, { kind, id }) {
  const own = u.vendorId ? 'vendor' : u.subconId ? 'subcon' : null;
  if (own && own === kind && u[fieldOf(kind)] === id) return partnerAccountOff(u) ? 'Akunnya di sini nonaktif, aktifkan kembali dari daftar akun' : 'Sudah punya akun di sini';
  // Karyawan yang sudah dilepas dari mitra lamanya bebas diundang mitra lain.
  if (own && !u.partnerOff) return `Sudah menjadi akun ${partnerOf(db, own, u[fieldOf(own)])?.name || PARTNER_LABEL[own]}`;
  if (u.trainerId) return 'Sudah menjadi akun Trainer';
  const i = (db.invitations || []).find((x) => x.userId === u.id && inviteOpen(x));
  return i ? `Masih ada undangan dari ${i.org}` : null;
}
const personRow = (db, u, partner) => ({
  id: u.id, name: u.name, nipp: u.nipp && u.nipp !== '-' ? u.nipp : '', email: u.email, phone: u.phone || '', position: u.position || '', kind: u.kind,
  org: u.kind === 'EXTERNAL' ? (u.org && u.org !== '-' ? u.org : '') : entityName(u.entityId), blocked: partner?.kind ? bindProblem(db, u, partner) : null,
});
// Pihak luar (Vendor, Subcon) harus mencari dulu supaya data karyawan tidak terbuka semua.
export async function getPeople({ scope, kind, q = '', partner = null }) {
  await wait(60);
  const db = ensureAccess();
  const text = clean(q).toLowerCase();
  if (!['admin', 'vendor', 'subcon'].includes(scope?.kind) || (scope.kind !== 'admin' && text.length < PEOPLE_MIN_SEARCH)) return [];
  const here = (u) => partner?.kind && u[fieldOf(partner.kind)] === partner.id;
  return clone(
    (db.users || [])
      .filter((u) => u.kind === kind && (!u.archived || here(u)) && `${u.name} ${u.nipp} ${u.email}`.toLowerCase().includes(text))
      .map((u) => personRow(db, u, partner))
      .sort((a, b) => Number(!!a.blocked) - Number(!!b.blocked) || a.name.localeCompare(b.name, 'id'))
      .slice(0, PEOPLE_LIMIT),
  );
}
// PIC mitra dari daftar user: nama, email, dan telepon selalu mengikuti data user.
export function picData(db, picId) {
  const u = (db.users || []).find((x) => x.id === picId && !x.archived);
  if (!u) fail('PIC tidak ditemukan di daftar user. Pilih ulang.');
  return { picId: u.id, pic: u.name, email: u.email, phone: u.phone || '' };
}

// ---------- Undangan ----------
// Kabar ke user yang diundang; tombol Terima muncul selama undangannya berlaku.
export function tellInvitee(db, i) {
  if (!i.userId) return;
  const kind = i.vendorId ? 'vendor' : 'subcon';
  notify(db, { category: 'AKSES', to: i.userId, inviteId: i.id, title: `Undangan menjadi akun ${PARTNER_LABEL[kind]} ${i.org}`, subject: `Sebagai ${PARTNER_ROLE[i.partnerRole].label}. ${PARTNER_ROLE[i.partnerRole].hint}.`, from: i.invitedBy, link: `/undangan/${i.id}` });
}
// Satu email hanya untuk satu akun di satu Vendor atau Subcon.
export function emailProblem(db, email, { kind = null, id = null, exceptInvitation = null } = {}) {
  const mail = mailOf(email);
  if (!EMAIL_RE.test(mail)) return 'Format email tidak valid.';
  const u = (db.users || []).find((x) => mailOf(x.email) === mail);
  if (u && kind && u[fieldOf(kind)] === id) return u.archived ? 'Akun dengan email ini sudah ada tetapi nonaktif. Aktifkan kembali akunnya.' : 'Email ini sudah punya akun di sini.';
  if (u) return 'Email ini sudah dipakai akun lain di Portaverse. Pakai email lain.';
  if ((db.invitations || []).some((i) => i.id !== exceptInvitation && mailOf(i.email) === mail && inviteOpen(i))) return 'Undangan untuk email ini masih aktif.';
  if ((db.signups || []).some((s) => mailOf(s.email) === mail && s.approval === 'WAITING')) return 'Pendaftaran dengan email ini masih ditinjau Superadmin.';
  return null;
}

export async function invitePartnerAccount({ scope, kind, id, userId = null, name, email, title, role }) {
  await wait(300);
  ensureAccess();
  return mutate((db) => {
    const p = manageable(db, scope, kind, id);
    const many = allowsManyAccounts(p);
    if (!many) role = 'PIC';
    if (!many && sentInvites(db, kind, id).length) fail(`${PARTNER_LABEL[kind]} Eksternal hanya boleh punya satu akun, dan masih ada undangan yang belum dipakai. Kirim ulang atau batalkan undangan itu.`);
    if (p.status === 'INACTIVE') fail(`${PARTNER_LABEL[kind]} ini sedang Nonaktif. Aktifkan dulu sebelum menambah akun.`);
    const u = userId ? db.users.find((x) => x.id === userId && !x.archived) : null;
    if (userId && !u) fail('User tidak ditemukan. Pilih ulang dari daftar.');
    if (!u && scope?.role !== 'superadmin') fail('Pilih orangnya dari daftar user.');
    if (u) ({ name, email } = u);
    if (!clean(name)) fail('Nama harus diisi.');
    if (!u && !clean(title)) fail('Jabatan harus diisi.');
    if (!PARTNER_ROLE[role]) fail('Pilih PIC utama atau Anggota.');
    if (role !== 'PIC' && !activePics(db, kind, id).length) fail(`${PARTNER_LABEL[kind]} ini belum punya PIC utama. Akun pertama harus PIC utama.`);
    const problem = u ? bindProblem(db, u, { kind, id }) : emailProblem(db, email, { kind, id });
    if (problem) fail(u ? `${u.name}: ${problem}.` : problem);
    const at = now();
    // Undangan lama yang sudah kedaluwarsa untuk email yang sama digantikan.
    db.invitations.filter((i) => mailOf(i.email) === mailOf(email) && i.status === 'SENT').forEach((i) => (i.status = 'EXPIRED'));
    const i = {
      id: uid('iv'), kind: u?.kind || 'EXTERNAL', ...(u ? { userId: u.id } : {}), nipp: u?.nipp || `EXT-${20050 + db.invitations.length}`, name: clean(name), email: clean(email), entityId: null, org: p.name, position: u?.position || clean(title),
      [fieldOf(kind)]: id, partnerRole: role, invitedBy: actor(scope), status: 'SENT', sentAt: at, expiresAt: dayjs(at).add(INVITE_DAYS, 'day').format('YYYY-MM-DDTHH:mm:ss'),
      log: [{ at, by: actor(scope), action: `Undangan dikirim sebagai ${PARTNER_ROLE[role].label}` }],
    };
    const old = many ? null : activeAccounts(db, kind, id)[0];
    if (old) i.log[0].action = `Undangan dikirim sebagai pengganti ${old.name}`;
    db.invitations.unshift(i);
    tellInvitee(db, i);
    return i.id;
  });
}

function openInvite(db, scope, id) {
  const i = (db.invitations || []).find((x) => x.id === id);
  const kind = i?.vendorId ? 'vendor' : i?.subconId ? 'subcon' : null;
  if (!kind) fail('Undangan tidak ditemukan.');
  manageable(db, scope, kind, i[fieldOf(kind)]);
  if (i.status !== 'SENT') fail('Undangan ini sudah dipakai atau dibatalkan.');
  return i;
}
export async function resendPartnerInvitation({ scope, id }) {
  await wait(300);
  return mutate((db) => {
    const i = openInvite(db, scope, id);
    const u = i.userId && db.users.find((x) => x.id === i.userId && !x.archived);
    if (i.userId && !u) fail('User ini sudah tidak aktif di Portaverse.');
    if (u && (u.vendorId || u.subconId) && !u.partnerOff) fail(`${u.name} sudah menjadi akun mitra lain.`);
    const problem = u ? null : emailProblem(db, i.email, { exceptInvitation: i.id });
    if (problem) fail(problem);
    const at = now();
    Object.assign(i, { sentAt: at, expiresAt: dayjs(at).add(INVITE_DAYS, 'day').format('YYYY-MM-DDTHH:mm:ss') });
    addLog(i, 'Undangan dikirim ulang', actor(scope));
    tellInvitee(db, i);
    return true;
  });
}
export async function cancelPartnerInvitation({ scope, id }) {
  await wait();
  return mutate((db) => {
    const i = openInvite(db, scope, id);
    i.status = 'CANCELLED';
    addLog(i, 'Undangan dibatalkan', actor(scope));
    return true;
  });
}

// Karyawan internal hanya dilepas dari mitranya; akun Portaverse-nya tetap aktif.
const setOff = (u, off) => (u.kind === 'INTERNAL' ? (u.partnerOff = off) : (u.archived = off));
function replaceHolder(db, kind, id, next, i) {
  activeAccounts(db, kind, id).filter((old) => old.id !== next.id).forEach((old) => {
    setOff(old, true);
    addLog(old, `Akun dinonaktifkan: digantikan ${next.name}`, i.invitedBy || 'Admin Corpu');
  });
}

// User yang sudah punya akun Portaverse cukup menerima undangan, tanpa kata sandi baru.
export async function acceptPartnerInvitation({ id, userId }) {
  await wait(250);
  ensureAccess();
  return mutate((db) => {
    const i = (db.invitations || []).find((x) => x.id === id);
    const u = i?.userId && db.users.find((x) => x.id === i.userId && !x.archived);
    if (!u || (userId && userId !== u.id)) fail('Undangan ini bukan untuk akun Anda.');
    if (i.status === 'REGISTERED') fail('Undangan ini sudah diterima.');
    if (i.status !== 'SENT') fail('Undangan ini sudah dibatalkan.');
    if (!inviteOpen(i)) fail('Undangan sudah kedaluwarsa. Minta pengundang mengirim ulang undangan.');
    const kind = i.vendorId ? 'vendor' : 'subcon';
    const pid = i[fieldOf(kind)];
    const p = partnerOf(db, kind, pid);
    if (!p || p.status === 'INACTIVE') fail(`${PARTNER_LABEL[kind]} ini sedang Nonaktif.`);
    if (((u.vendorId || u.subconId) && !u.partnerOff) || u.trainerId) fail('Akun Anda sudah terhubung ke mitra lain.');
    // Ikatan ke mitra lama yang sudah dilepas dihapus dulu.
    const before = u.vendorId ? 'vendor' : u.subconId ? 'subcon' : null;
    const left = before && (before !== kind || u[fieldOf(before)] !== pid) ? partnerOf(db, before, u[fieldOf(before)]) : null;
    if (before) {
      delete u.vendorId;
      delete u.subconId;
    }
    if (left) addLog(u, `Tidak lagi tercatat di ${PARTNER_LABEL[before]} ${left.name}`, u.name);
    const many = allowsManyAccounts(p);
    const role = many ? i.partnerRole : 'PIC';
    // Role dan organisasi karyawan internal tidak berubah; role Vendor/Subcon ikut otomatis.
    Object.assign(u, { [fieldOf(kind)]: pid, partnerRole: role, partnerOff: false }, u.kind === 'EXTERNAL' ? { org: p.name, roleIds: [ROLE_ID[kind]] } : {});
    if (!many) replaceHolder(db, kind, pid, u, i);
    Object.assign(i, { status: 'REGISTERED', registeredAt: now() });
    addLog(i, 'Undangan diterima, akun langsung aktif', u.name);
    addLog(u, `Menjadi akun ${PARTNER_LABEL[kind]} ${p.name} sebagai ${PARTNER_ROLE[role].label}, diundang ${i.invitedBy || 'Admin Corpu'}`, u.name);
    tellPics(db, kind, pid, { title: `Akun baru di ${p.name} sudah aktif`, subject: `${u.name} · ${PARTNER_ROLE[role].label}`, from: u.name }, u.id);
    return { kind, userId: u.id, name: u.name, org: p.name, internal: u.kind === 'INTERNAL' };
  });
}

// Pendaftaran dari undangan mitra: akun langsung aktif (dipanggil di dalam mutate).
export function activatePartnerAccount(db, i, extra = {}) {
  const kind = i.vendorId ? 'vendor' : 'subcon';
  const id = i[fieldOf(kind)];
  const p = partnerOf(db, kind, id);
  if (!p) fail('Vendor atau Subcon di undangan ini sudah tidak terdaftar.');
  if ((db.users || []).some((u) => mailOf(u.email) === mailOf(i.email))) fail('Email ini sudah punya akun Portaverse. Silakan masuk.');
  const at = now();
  const role = allowsManyAccounts(p) ? i.partnerRole : 'PIC';
  const u = {
    id: uid('u'), name: i.name, nipp: i.nipp, email: i.email, entityId: (kind === 'vendor' ? p : partnerOf(db, 'vendor', p.vendorId))?.entityId || 'e0', kind: 'EXTERNAL',
    org: p.name, position: i.position || PARTNER_ROLE[role].label, [fieldOf(kind)]: id, partnerRole: role, roleIds: [ROLE_ID[kind]], status: 'ACTIVE', archived: false,
    registeredAt: at, lastLogin: null, ...extra, log: [{ at, by: i.name, action: `Akun aktif dari undangan ${i.invitedBy || 'Admin Corpu'} sebagai ${PARTNER_ROLE[role].label}` }],
  };
  // Eksternal: akun lama digantikan begitu penggantinya mendaftar.
  if (!allowsManyAccounts(p)) {
    replaceHolder(db, kind, id, u, i);
  }
  db.users.push(u);
  tellPics(db, kind, id, { title: `Akun baru di ${p.name} sudah aktif`, subject: `${u.name} · ${PARTNER_ROLE[u.partnerRole].label}`, from: u.name }, u.id);
  return u;
}

// ---------- Kelola akun ----------
function ownAccount(db, scope, userId) {
  const u = (db.users || []).find((x) => x.id === userId);
  const kind = u?.vendorId ? 'vendor' : u?.subconId ? 'subcon' : null;
  if (!kind) fail('Akun tidak ditemukan.');
  return { u, kind, p: manageable(db, scope, kind, u[fieldOf(kind)]) };
}
const LAST_PIC = 'Minimal satu PIC utama harus aktif. Jadikan akun lain PIC utama dulu.';

export async function setPartnerAccountRole({ scope, userId, role }) {
  await wait();
  return mutate((db) => {
    const { u, kind, p } = ownAccount(db, scope, userId);
    if (!PARTNER_ROLE[role]) fail('Pilih PIC utama atau Anggota.');
    if (!allowsManyAccounts(p)) fail(`${PARTNER_LABEL[kind]} Eksternal hanya punya satu akun, jadi perannya selalu PIC utama.`);
    if (partnerAccountOff(u)) fail('Aktifkan akun ini dulu sebelum mengubah perannya.');
    if (u.partnerRole === role) fail(`Akun ini sudah ${PARTNER_ROLE[role].label}.`);
    if (role === 'MEMBER' && isLastPic(db, u)) fail(LAST_PIC);
    u.partnerRole = role;
    addLog(u, `Peran diubah menjadi ${PARTNER_ROLE[role].label}`, actor(scope));
    if (u.id !== scope?.userId) notify(db, { category: 'AKSES', to: u.id, title: `Anda sekarang ${PARTNER_ROLE[role].label} ${p.name}`, subject: PARTNER_ROLE[role].hint, from: actor(scope), link: accountLink(kind) });
    return role;
  });
}

// Orang yang sudah keluar dinonaktifkan, bukan dihapus: riwayat kerjanya tetap ada.
export async function setPartnerAccountActive({ scope, userId, active, reason = '' }) {
  await wait();
  return mutate((db) => {
    const { u, kind, p } = ownAccount(db, scope, userId);
    if (active && u.kind === 'INTERNAL' && u.archived) fail('Akun Portaverse karyawan ini sedang diarsipkan. Hubungi Superadmin.');
    if (partnerAccountOff(u) === !active) fail(active ? 'Akun ini sudah aktif.' : 'Akun ini sudah nonaktif.');
    if (!active && u.id === scope?.userId) fail('Akun Anda sendiri tidak bisa dinonaktifkan. Minta PIC utama lain atau Admin Corpu.');
    if (!active && isLastPic(db, u)) fail(allowsManyAccounts(p) ? LAST_PIC : 'Ini satu-satunya akun. Undang penggantinya; akun ini nonaktif otomatis setelah penggantinya menerima undangan.');
    const taken = active && seatProblem(db, u);
    if (taken) fail(taken);
    setOff(u, !active);
    if (active && !allowsManyAccounts(p)) u.partnerRole = 'PIC';
    addLog(u, active ? 'Akun diaktifkan kembali' : `Akun dinonaktifkan${clean(reason) ? `: ${clean(reason)}` : ''}`, actor(scope));
    tellPics(db, kind, p.id, { title: active ? 'Akun diaktifkan kembali' : 'Akun dinonaktifkan', subject: `${u.name} · ${p.name}`, reason: active ? '' : clean(reason), from: actor(scope) }, scope?.userId);
    return active;
  });
}

// Superadmin menghubungkan akun eksternal lama yang belum punya Vendor/Subcon.
export async function linkPartnerAccount({ scope, userId, kind, id, role }) {
  await wait();
  if (scope?.role !== 'superadmin') fail('Hanya Superadmin yang bisa menghubungkan akun ini.');
  return mutate((db) => {
    const u = (db.users || []).find((x) => x.id === userId);
    if (!u || u.kind !== 'EXTERNAL') fail('Akun eksternal tidak ditemukan.');
    if (u.vendorId || u.subconId) fail('Akun ini sudah terhubung ke Vendor atau Subcon.');
    const p = partnerOf(db, kind, id);
    if (!p) fail('Pilih Vendor atau Subcon.');
    if (!allowsManyAccounts(p)) {
      role = 'PIC';
      const taken = seatProblem(db, { id: u.id, [fieldOf(kind)]: id });
      if (taken) fail(taken);
      if (sentInvites(db, kind, id).length) fail(`Masih ada undangan akun untuk ${p.name}. Batalkan dulu di tab Akun.`);
    }
    if (!PARTNER_ROLE[role]) fail('Pilih PIC utama atau Anggota.');
    if (role !== 'PIC' && !activePics(db, kind, id).length) fail(`${PARTNER_LABEL[kind]} ini belum punya PIC utama. Akun pertama harus PIC utama.`);
    Object.assign(u, { [fieldOf(kind)]: id, partnerRole: role, org: p.name, roleIds: [ROLE_ID[kind]] });
    addLog(u, `Dihubungkan ke ${PARTNER_LABEL[kind]} ${p.name} sebagai ${PARTNER_ROLE[role].label}`, actor(scope));
    notify(db, { category: 'AKSES', to: u.id, title: `Akun Anda terhubung ke ${p.name}`, subject: PARTNER_ROLE[role].label, from: actor(scope), link: accountLink(kind) });
    return true;
  });
}

// Vendor dan Subcon yang bisa dipilih saat mengundang dari User & Role Management.
export async function getPartnerOptions() {
  await wait(40);
  const db = loadDb();
  const list = (kind, items) => (items || []).filter((x) => x.status !== 'INACTIVE').map((x) => ({ value: x.id, label: x.name, many: allowsManyAccounts(x), hasPic: activePics(db, kind, x.id).length > 0, holder: activeAccounts(db, kind, x.id)[0]?.name || null })).sort((a, b) => a.label.localeCompare(b.label, 'id'));
  return clone({ vendor: list('vendor', db.vendors), subcon: list('subcon', db.subcons) });
}
