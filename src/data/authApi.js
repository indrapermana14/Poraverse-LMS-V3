// Masuk, lupa kata sandi, aktivasi akun pegawai, dan registrasi undangan user
// eksternal. Alur dan aturan mengikuti auth-frontend lama (hanya dibaca):
// - masuk: email + kata sandi, lalu kode OTP 6 digit lewat email (3 menit, 3 kali coba);
// - aktivasi (ranah TMS, alur tetap): NIPP → verifikasi email → kata sandi → dokumen,
//   lalu ditinjau Superadmin di Review Signup;
// - undangan eksternal: data dari undangan, isi tanggal lahir, alamat, kata sandi,
//   lalu ditinjau Superadmin di Review Signup.
// Prototype: email dan kode tidak benar-benar dikirim; kodenya ditampilkan di layar.
// Kata sandi tidak disimpan: semua kata sandi diterima untuk akun contoh.
import dayjs from 'dayjs';
import { mutate, uid } from './db';
import { notify } from './notify';
import { ensureAccess, mdmLookup, superadminIds } from './accessApi';
import { ENTITIES } from './seed';
import { activatePartnerAccount } from './partnerAccountApi';
import { activateTrainerAccount } from './trainerAccountApi';
import { allowsManyAccounts, partnerAccountOff, trainerOfUser } from './rules';

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const clone = (v) => JSON.parse(JSON.stringify(v));
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
const code6 = () => String(Math.floor(100000 + Math.random() * 900000));
const entityName = (id) => ENTITIES.find((e) => e.id === id)?.name || '-';
export const isEmail = (v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(v || '').trim());

export const OTP_SECONDS = 180;
export const OTP_ATTEMPTS = 3;
export const RESEND_SECONDS = 60;

// Satu aturan kata sandi untuk semua alur (aturan aktivasi akun lama).
export const passwordChecks = (pw = '') => [
  { label: 'Minimal 12 karakter', ok: pw.length >= 12 },
  { label: 'Huruf kapital', ok: /[A-Z]/.test(pw) },
  { label: 'Angka', ok: /\d/.test(pw) },
  { label: 'Simbol (!, @, $, %, ^, &, *, +, #)', ok: /[!@$%^&*+#]/.test(pw) },
];
export const passwordOk = (pw) => passwordChecks(pw).every((c) => c.ok);

// Akun contoh = persona prototype.
const PERSONA_OF = { 'u-sa': 'superadmin', 'u-crpu': 'crpu', 'u-entitas': 'entitas', 'u-vendor': 'vendor', 'u-subcon': 'subcon', 'u-tr1': 'trainer', 'u-peserta': 'peserta', 'u-atasan': 'atasan' };
export const DEMO_ORDER = ['peserta', 'atasan', 'crpu', 'entitas', 'superadmin', 'vendor', 'subcon', 'trainer'];

export async function getDemoAccounts() {
  await wait(30);
  const db = ensureAccess();
  return DEMO_ORDER.map((persona) => {
    const id = Object.keys(PERSONA_OF).find((k) => PERSONA_OF[k] === persona);
    const u = db.users.find((x) => x.id === id);
    return u ? { persona, name: u.name, email: u.email } : null;
  }).concat(
    // Contoh akun Anggota, supaya bedanya dengan PIC utama bisa dicoba.
    [['vendor', 'u-vd2'], ['subcon', 'u-sb2']].map(([persona, id]) => {
      const u = db.users.find((x) => x.id === id && !x.archived);
      return u ? { persona, name: u.name, email: u.email, tag: u.partnerRole === 'PIC' ? 'PIC utama' : 'Anggota' } : null;
    }),
  ).filter(Boolean);
}

// Undangan yang akunnya langsung aktif, tanpa Review Signup.
const isDirect = (i) => !!(i.vendorId || i.subconId || i.trainerId);

function personaFor(db, u) {
  // Akun Vendor dan Subcon memakai data mitranya sendiri.
  const partner = u.vendorId ? (db.vendors || []).find((v) => v.id === u.vendorId) : u.subconId ? (db.subcons || []).find((s) => s.id === u.subconId) : null;
  // Karyawan internal yang juga akun mitra tetap masuk ke akses karyawannya.
  const alsoPartner = partner && !partnerAccountOff(u) && u.kind === 'INTERNAL' && PERSONA_OF[u.id];
  if (alsoPartner) return { persona: PERSONA_OF[u.id], note: `Anda juga akun ${u.vendorId ? 'Vendor' : 'Subcon'} ${partner.name}. Buka panelnya dari menu akun di kanan atas.` };
  if (partner && !partnerAccountOff(u)) return { persona: u.vendorId ? 'vendor' : 'subcon', accountId: u.id, note: `${u.partnerRole === 'PIC' ? 'PIC utama' : 'Anggota'} ${partner.name}.` };
  if (u.trainerId) return { persona: 'trainer', accountId: u.id, note: `Trainer eksternal, ${u.org}.` };
  if (PERSONA_OF[u.id]) return { persona: PERSONA_OF[u.id], ...(trainerOfUser(db, u) ? { note: 'Anda juga terdaftar sebagai trainer. Buka Panel Trainer dari menu akun di kanan atas.' } : {}) };
  if (u.kind === 'EXTERNAL') return { persona: null };
  // Pegawai di luar akun contoh yang terdaftar sebagai trainer: langsung ke panelnya sendiri.
  if (trainerOfUser(db, u)) return { persona: 'trainer', accountId: u.id, note: 'Masuk sebagai trainer internal.' };
  return { persona: 'peserta', note: 'Prototype memakai data peserta contoh untuk akun ini.' };
}

// Langkah 1 masuk. Hasil: OTP (lanjut ke kode), REVIEW/REJECTED (status pendaftaran),
// INVITED (undangan belum diselesaikan), NO_ROLE (akun aktif tanpa role).
export async function signIn({ email, password }) {
  await wait();
  const mail = String(email || '').trim().toLowerCase();
  if (!isEmail(mail) || !password) fail('Email dan kata sandi harus diisi dengan benar.');
  const db = ensureAccess();
  const u = db.users.find((x) => x.email.toLowerCase() === mail);
  if (u) {
    if (u.archived) fail(u.trainerId ? 'Akun trainer ini sudah dinonaktifkan. Hubungi pengelola trainer Anda atau Admin Corpu.' : u.vendorId || u.subconId ? 'Akun ini sudah dinonaktifkan. Hubungi PIC utama perusahaan Anda atau Admin Corpu.' : 'Akun ini sedang diarsipkan. Hubungi Helpdesk untuk mengaktifkannya kembali.');
    const { persona, note, accountId } = personaFor(db, u);
    // User eksternal tanpa mitra: undangan yang menunggu langsung ditawarkan.
    const invite = !persona && db.invitations.find((x) => x.userId === u.id && x.status === 'SENT' && dayjs().isBefore(dayjs(x.expiresAt)));
    if (invite) return { kind: 'INVITED', invitation: { id: invite.id, name: u.name, email: u.email, org: invite.org, accept: true } };
    if (!persona) return { kind: 'NO_ROLE', name: u.name, email: u.email };
    return { kind: 'OTP', userId: u.id, accountId, name: u.name, email: u.email, persona, note, code: code6(), expiresAt: dayjs().add(OTP_SECONDS, 'second').valueOf() };
  }
  const s = [...db.signups].reverse().find((x) => x.email.toLowerCase() === mail);
  if (s?.approval === 'WAITING') return { kind: 'REVIEW', signup: clone(s) };
  if (s?.approval === 'REJECTED') return { kind: 'REJECTED', signup: clone(s) };
  const inv = db.invitations.find((x) => x.email.toLowerCase() === mail && x.status === 'SENT' && x.kind === 'EXTERNAL');
  if (inv) return { kind: 'INVITED', invitation: { id: inv.id, name: inv.name, email: inv.email, partner: isDirect(inv) } };
  fail('Email atau kata sandi salah.');
}

// Kode benar: catat waktu masuk terakhir.
export async function completeSignIn({ userId }) {
  return mutate((db) => {
    const u = (db.users || []).find((x) => x.id === userId);
    if (u) u.lastLogin = now();
    return true;
  });
}

export async function resendLoginCode() {
  await wait(250);
  return { code: code6(), expiresAt: dayjs().add(OTP_SECONDS, 'second').valueOf() };
}

// Pesan sama untuk email terdaftar atau tidak, supaya daftar akun tidak bocor.
export async function requestPasswordReset({ email }) {
  await wait();
  if (!isEmail(email)) fail('Format email tidak valid.');
  const db = ensureAccess();
  const known = db.users.some((u) => !u.archived && u.email.toLowerCase() === email.trim().toLowerCase());
  return { known };
}

export async function resetPassword({ password, confirm }) {
  await wait();
  if (!passwordOk(password)) fail('Kata sandi belum memenuhi semua syarat.');
  if (password !== confirm) fail('Konfirmasi kata sandi tidak sama.');
  return true;
}

// ---------- Aktivasi akun pegawai (data MDM) ----------
// Data contoh MDM: atasan langsung dan email. Satu NIPP sengaja tanpa email
// supaya isian email manual bisa dicoba.
const MDM_EXTRA = {
  '109845': { email: 'lestari.wulandari@pelindo.contoh.id', status: 'PKWTT', boss: 'Bambang Sudarsono', bossTitle: 'Senior Manajer Manajemen Risiko' },
  '112018': { email: 'ratna.kusumawati@pelindo.contoh.id', status: 'PKWTT', boss: 'Agus Firmansyah', bossTitle: 'General Manager Terminal Teluk Lamong' },
  '108377': { email: '', status: 'PKWT', boss: 'Rudi Santoso', bossTitle: 'Manajer Operasi Terminal' },
  '107233': { email: 'rudi.santoso@pelindo.contoh.id', status: 'PKWTT', boss: 'Sari Indrawati', bossTitle: 'Officer Pengembangan SDM' },
  '111502': { email: 'yohanes.siregar@pelindo.contoh.id', status: 'PKWTT', boss: 'Wahyu Hidayat', bossTitle: 'Analis Data Senior' },
};
export const DEMO_NIPP = ['109845', '108377', '112018'];

export async function checkNipp({ nipp }) {
  await wait();
  const n = String(nipp || '').trim();
  if (!n) fail('Nomor Pekerja/NIPP harus diisi.');
  const mdm = mdmLookup(n);
  if (!mdm) fail('NIPP tidak ditemukan di data MDM. Periksa kembali atau hubungi Helpdesk.');
  const db = ensureAccess();
  if (db.users.some((u) => u.nipp === n)) fail('NIPP ini sudah punya akun Portaverse. Silakan masuk.');
  const pending = db.signups.find((s) => s.nipp === n && s.approval === 'WAITING');
  if (pending) fail(`Aktivasi untuk NIPP ini sudah dikirim dan sedang ditinjau Superadmin. Cek statusnya dengan masuk memakai ${pending.email}.`);
  const x = MDM_EXTRA[n] || { email: '', status: 'PKWTT', boss: '-', bossTitle: '-' };
  return { nipp: mdm.nipp, name: mdm.name, unit: mdm.unit, entityId: mdm.entityId, entityName: entityName(mdm.entityId), position: mdm.position, email: x.email, employeeStatus: x.status, boss: x.boss, bossTitle: x.bossTitle };
}

export async function sendEmailCode({ email }) {
  await wait(300);
  if (!isEmail(email)) fail('Format email tidak valid.');
  const db = ensureAccess();
  if (db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) fail('Email ini sudah dipakai akun lain.');
  return { code: code6() };
}

const REVIEW_LINK = '/admin/user-role?tab=user&sub=signup';
function tellSuperadmins(db, s) {
  superadminIds(db).forEach((id) =>
    notify(db, { category: 'AKSES', to: id, title: 'Pendaftaran baru menunggu review', subject: `${s.name} · ${s.kind === 'EXTERNAL' ? 'User External' : 'User Internal'}`, from: s.name, link: REVIEW_LINK }),
  );
}

export async function submitActivation({ person, email, docs }) {
  await wait(500);
  if (!person?.nipp) fail('Data pekerja belum diperiksa.');
  if (!isEmail(email)) fail('Format email tidak valid.');
  if (!docs?.photo || !docs?.ktp || !docs?.sk) fail('Foto profil, foto KTP, dan file SK harus diunggah.');
  return mutate((db) => {
    if (db.users.some((u) => u.nipp === person.nipp)) fail('NIPP ini sudah punya akun Portaverse.');
    if (db.signups.some((s) => s.nipp === person.nipp && s.approval === 'WAITING')) fail('Aktivasi untuk NIPP ini sedang ditinjau.');
    const s = {
      id: uid('sg'), name: person.name, nipp: person.nipp, email: email.trim(), phone: '-', kind: 'INTERNAL', entityId: person.entityId,
      employeeStatus: `${person.employeeStatus} Pelindo`, unit: person.unit, position: person.position, boss: person.boss,
      skHire: docs.sk, skPosition: null, docs: [{ label: 'Foto profil', name: docs.photo }, { label: 'Foto KTP', name: docs.ktp }, { label: 'SK Pengangkatan/Kontrak', name: docs.sk }],
      source: 'AKTIVASI', registeredAt: now(), approval: 'WAITING', emailStatus: null,
    };
    db.signups.unshift(s);
    tellSuperadmins(db, s);
    return clone(s);
  });
}

// ---------- Registrasi undangan user eksternal ----------
// Hasil status: VALID, EXPIRED, USED, INTERNAL (undangan pegawai → aktivasi), INVALID.
export async function getInvitation({ code }) {
  await wait(200);
  const db = ensureAccess();
  const i = db.invitations.find((x) => x.id === code);
  if (!i || i.status === 'FAILED' || i.status === 'CANCELLED') return { status: 'INVALID' };
  const partner = i.trainerId
    ? { label: 'Trainer', trainer: true, invitedBy: i.invitedBy || 'Admin Corpu' }
    : i.vendorId || i.subconId ? { label: i.vendorId ? 'Vendor' : 'Subcon', role: i.partnerRole === 'PIC' ? 'PIC utama' : 'Anggota', title: i.position || '', invitedBy: i.invitedBy || 'Admin Corpu' } : null;
  const base = { partner, id: i.id, name: i.name, email: i.email, org: i.org && i.org !== '-' ? i.org : null, expiresAt: i.expiresAt, kind: i.kind || 'INTERNAL', nipp: i.nipp, userId: i.userId || null, internal: i.kind === 'INTERNAL' };
  // User yang sudah punya akun cukup menerima, tanpa registrasi.
  if (i.userId) return { status: i.status === 'REGISTERED' ? 'USED' : i.status === 'EXPIRED' || dayjs().isAfter(dayjs(i.expiresAt)) ? 'EXPIRED' : 'ACCEPT', invitation: base };
  if (base.kind === 'INTERNAL') return { status: 'INTERNAL', invitation: base };
  if (i.status === 'REGISTERED') return { status: 'USED', invitation: base };
  if (i.status === 'EXPIRED' || dayjs().isAfter(dayjs(i.expiresAt))) return { status: 'EXPIRED', invitation: base };
  return { status: 'VALID', invitation: base };
}

export async function submitInvitationSignup({ code, birthDate, address, password, confirm, photo }) {
  await wait(500);
  if (!birthDate) fail('Tanggal lahir harus diisi.');
  if (!String(address || '').trim()) fail('Alamat harus diisi.');
  if (!passwordOk(password)) fail('Kata sandi belum memenuhi semua syarat.');
  if (password !== confirm) fail('Konfirmasi kata sandi tidak sama.');
  return mutate((db) => {
    const i = db.invitations.find((x) => x.id === code);
    if (!i || i.kind !== 'EXTERNAL') fail('Undangan tidak ditemukan.');
    if (i.status === 'REGISTERED') fail('Undangan ini sudah dipakai untuk registrasi.');
    if (i.status === 'EXPIRED' || dayjs().isAfter(dayjs(i.expiresAt))) fail(isDirect(i) ? 'Undangan sudah kedaluwarsa. Minta pengundang mengirim ulang undangan.' : 'Undangan sudah kedaluwarsa. Minta Superadmin mengirim ulang undangan.');
    if (i.status !== 'SENT') fail('Undangan ini sudah tidak berlaku.');
    const at = now();
    // Undangan Vendor, Subcon, dan trainer: akun langsung aktif tanpa review Superadmin.
    if (isDirect(i)) {
      const u = (i.trainerId ? activateTrainerAccount : activatePartnerAccount)(db, i, { birthDate: dayjs(birthDate).format('YYYY-MM-DD'), address: address.trim() });
      i.status = 'REGISTERED';
      i.registeredAt = at;
      i.log = [{ at, action: 'Registrasi selesai, akun langsung aktif' }, ...(i.log || [])];
      return { active: true, name: u.name, email: u.email, org: u.org };
    }
    const s = {
      id: uid('sg'), name: i.name, nipp: '-', email: i.email, phone: '-', kind: 'EXTERNAL', entityId: null, org: i.org && i.org !== '-' ? i.org : null,
      employeeStatus: '-', skHire: null, skPosition: null, birthDate: dayjs(birthDate).format('YYYY-MM-DD'), address: address.trim(),
      docs: photo ? [{ label: 'Foto profil', name: photo }] : [], source: 'UNDANGAN', invitationId: i.id, registeredAt: at, approval: 'WAITING', emailStatus: null,
    };
    db.signups.unshift(s);
    i.status = 'REGISTERED';
    i.registeredAt = at;
    i.log = [{ at, action: 'User menyelesaikan registrasi, menunggu review' }, ...(i.log || [])];
    tellSuperadmins(db, s);
    return clone(s);
  });
}

// Pintasan demo di halaman masuk: pakai undangan mitra yang masih berlaku, atau
// buat satu atas nama PIC utama Vendor contoh.
export async function demoInvitation() {
  await wait(150);
  ensureAccess();
  return mutate((db) => {
    const ok = db.invitations.find((x) => (x.vendorId || x.subconId) && x.status === 'SENT' && dayjs().isBefore(dayjs(x.expiresAt)));
    if (ok) return ok.id;
    const at = now();
    const n = db.invitations.length;
    const v = db.vendors.find((x) => allowsManyAccounts(x) && x.status !== 'INACTIVE') || db.vendors.find((x) => x.id === 'v1') || db.vendors[0];
    const role = allowsManyAccounts(v) ? 'MEMBER' : 'PIC';
    const pic = db.users.find((u) => u.vendorId === v.id && u.partnerRole === 'PIC' && !u.archived)?.name || 'Admin Corpu';
    const taken = (e) => db.invitations.some((x) => x.email === e) || db.users.some((u) => u.email === e);
    const base = 'yudha.pratama@mitra.contoh.id';
    const id = uid('iv');
    db.invitations.unshift({
      id, kind: 'EXTERNAL', nipp: `EXT-${20050 + n}`, name: 'Yudha Pratama', email: taken(base) ? `yudha.pratama${n}@mitra.contoh.id` : base, entityId: null, org: v.name, position: 'Staf Pelatihan',
      vendorId: v.id, partnerRole: role, invitedBy: pic, status: 'SENT', sentAt: at, expiresAt: dayjs(at).add(7, 'day').format('YYYY-MM-DDTHH:mm:ss'), log: [{ at, by: pic, action: `Undangan dikirim sebagai ${role === 'PIC' ? 'PIC utama' : 'Anggota'} (contoh)` }],
    });
    return id;
  });
}
