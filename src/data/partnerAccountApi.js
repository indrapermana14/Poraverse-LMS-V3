// Akun Vendor dan Subcon (catatan user 2026-12-22): Vendor atau Subcon Internal bisa
// dijalankan beberapa akun; yang Eksternal hanya satu akun, dan penggantinya otomatis
// menonaktifkan akun lama. PIC utama mengelola akun dan semua pekerjaan; Anggota
// mengerjakan semuanya kecuali mengelola akun. Undangan langsung terikat ke
// Vendor/Subcon-nya, jadi pendaftarannya tidak menunggu persetujuan Superadmin.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { notify } from './notify';
import { ensureAccess } from './accessApi';
import { allowsManyAccounts, inScope } from './rules';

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
const activePics = (db, kind, id) => accountsOf(db, kind, id).filter((u) => !u.archived && u.partnerRole === 'PIC');
export const isLastPic = (db, u) => {
  const kind = u.vendorId ? 'vendor' : u.subconId ? 'subcon' : null;
  if (!kind || u.archived || u.partnerRole !== 'PIC') return false;
  return activePics(db, kind, u[fieldOf(kind)]).length < 2;
};
const activeAccounts = (db, kind, id) => accountsOf(db, kind, id).filter((u) => !u.archived);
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
  const me = (db.users || []).find((u) => u.id === scope.userId && !u.archived);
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
  const order = (u) => (u.archived ? 2 : u.partnerRole === 'PIC' ? 0 : 1);
  return clone({
    partner: { id: p.id, name: p.name, pic: p.pic || '', email: p.email || '', status: p.status, many: allowsManyAccounts(p) },
    canManage: rights.manage,
    accounts: accountsOf(db, kind, id)
      .map((u) => ({
        id: u.id, name: u.name, email: u.email, title: u.position || '-', role: u.partnerRole || 'MEMBER', active: !u.archived,
        lastLogin: u.lastLogin || null, registeredAt: u.registeredAt, me: u.id === scope?.userId, lastPic: isLastPic(db, u), log: u.log || [],
      }))
      .sort((a, b) => order({ archived: !a.active, partnerRole: a.role }) - order({ archived: !b.active, partnerRole: b.role }) || a.name.localeCompare(b.name, 'id')),
    invitations: (db.invitations || [])
      .filter((i) => i[fieldOf(kind)] === id && i.status === 'SENT')
      .map((i) => ({ id: i.id, name: i.name, email: i.email, title: i.position || '-', role: i.partnerRole, sentAt: i.sentAt, expiresAt: i.expiresAt, expired: !inviteOpen(i), by: i.invitedBy || '' })),
  });
}

// Jumlah akun aktif per Vendor/Subcon, untuk daftar mitra.
export const activeAccountCount = (db, kind, id) => accountsOf(db, kind, id).filter((u) => !u.archived).length;

// ---------- Undangan ----------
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

export async function invitePartnerAccount({ scope, kind, id, name, email, title, role }) {
  await wait(300);
  ensureAccess();
  return mutate((db) => {
    const p = manageable(db, scope, kind, id);
    const many = allowsManyAccounts(p);
    if (!many) role = 'PIC';
    if (!many && sentInvites(db, kind, id).length) fail(`${PARTNER_LABEL[kind]} Eksternal hanya boleh punya satu akun, dan masih ada undangan yang belum dipakai. Kirim ulang atau batalkan undangan itu.`);
    if (p.status === 'INACTIVE') fail(`${PARTNER_LABEL[kind]} ini sedang Nonaktif. Aktifkan dulu sebelum menambah akun.`);
    if (!clean(name)) fail('Nama harus diisi.');
    if (!clean(title)) fail('Jabatan harus diisi.');
    if (!PARTNER_ROLE[role]) fail('Pilih PIC utama atau Anggota.');
    if (role !== 'PIC' && !activePics(db, kind, id).length) fail(`${PARTNER_LABEL[kind]} ini belum punya PIC utama. Akun pertama harus PIC utama.`);
    const problem = emailProblem(db, email, { kind, id });
    if (problem) fail(problem);
    const at = now();
    // Undangan lama yang sudah kedaluwarsa untuk email yang sama digantikan.
    db.invitations.filter((i) => mailOf(i.email) === mailOf(email) && i.status === 'SENT').forEach((i) => (i.status = 'EXPIRED'));
    const i = {
      id: uid('iv'), kind: 'EXTERNAL', nipp: `EXT-${20050 + db.invitations.length}`, name: clean(name), email: clean(email), entityId: null, org: p.name, position: clean(title),
      [fieldOf(kind)]: id, partnerRole: role, invitedBy: actor(scope), status: 'SENT', sentAt: at, expiresAt: dayjs(at).add(INVITE_DAYS, 'day').format('YYYY-MM-DDTHH:mm:ss'),
      log: [{ at, by: actor(scope), action: `Undangan dikirim sebagai ${PARTNER_ROLE[role].label}` }],
    };
    const old = many ? null : activeAccounts(db, kind, id)[0];
    if (old) i.log[0].action = `Undangan dikirim sebagai pengganti ${old.name}`;
    db.invitations.unshift(i);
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
    const problem = emailProblem(db, i.email, { exceptInvitation: i.id });
    if (problem) fail(problem);
    const at = now();
    Object.assign(i, { sentAt: at, expiresAt: dayjs(at).add(INVITE_DAYS, 'day').format('YYYY-MM-DDTHH:mm:ss') });
    addLog(i, 'Undangan dikirim ulang', actor(scope));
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
    activeAccounts(db, kind, id).forEach((old) => {
      old.archived = true;
      addLog(old, `Akun dinonaktifkan: digantikan ${u.name}`, i.invitedBy || 'Admin Corpu');
    });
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
    if (u.archived) fail('Aktifkan akun ini dulu sebelum mengubah perannya.');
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
    if (!!u.archived === !active) fail(active ? 'Akun ini sudah aktif.' : 'Akun ini sudah nonaktif.');
    if (!active && u.id === scope?.userId) fail('Akun Anda sendiri tidak bisa dinonaktifkan. Minta PIC utama lain atau Admin Corpu.');
    if (!active && isLastPic(db, u)) fail(allowsManyAccounts(p) ? LAST_PIC : 'Ini satu-satunya akun. Undang penggantinya; akun ini nonaktif otomatis setelah penggantinya mendaftar.');
    const taken = active && seatProblem(db, u);
    if (taken) fail(taken);
    u.archived = !active;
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
