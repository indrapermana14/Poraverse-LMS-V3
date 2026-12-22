// "Backend" tiruan tiket bantuan (Submit Ticket, Kelola Tiket, Dashboard Tiket).
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, notify } from './notify';
import { inScope, isPusatRole, scopeFor } from './rules';
import { USERS } from './seed';
import { DEFAULT_SLA, OPEN_STATUS, PRIORITIES, TICKET_CATEGORIES, TICKET_MODULES, TICKET_STATUS, VERIFY_DAYS, addWorkMinutes, fileProblem, slaOf, ticketProblems, workMinutes } from './ticketData';

const wait = () => new Promise((r) => setTimeout(r, 100));
const clone = (x) => JSON.parse(JSON.stringify(x));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const fail = (m) => {
  const e = new Error(m);
  e.userMessage = m;
  throw e;
};
const HANDLERS = [USERS.superadmin, USERS.crpu, USERS.entitas];
// Admin Entitas: tiket entitasnya dan turunannya, kecuali tiketnya sendiri.
const canHandle = (u, t) => {
  const s = u && scopeFor(u);
  return s?.kind === 'admin' && inScope(s, t.reporter.entityId) && (isPusatRole(u.role) || t.reporter.id !== u.id);
};
const entityOf = (db, u) => u.entityId || (db.vendors || []).find((v) => v.id === (u.vendorId || (db.subcons || []).find((s) => s.id === u.subconId)?.vendorId))?.entityId || 'e0';
const link = (t, u) => {
  const base = { vendor: '/vendor', subcon: '/subcon', trainer: '/trainer', crpu: '/crpu', entitas: '/crpu', superadmin: '/crpu' }[u] || '/belajar';
  return `${base}/tiket?id=${t.id}`;
};
// Setiap notifikasi tiket juga masuk antrean email. Alamatnya dari akun Portaverse.
// Server email belum terhubung, jadi statusnya Menunggu integrasi.
function send(db, t, user, n, href) {
  const subject = `${t.no} · ${t.title}`;
  notify(db, { category: 'BANTUAN', to: user.id, subject, link: href, ...n });
  t.emails = t.emails || [];
  t.emails.push({
    id: uid('em'), at: now(), toId: user.id, name: user.name, address: (db.users || []).find((u) => u.id === user.id)?.email || null, status: 'QUEUED',
    subject: `[${t.no}] ${n.title}`,
    body: [`Yth. ${user.name},`, `${n.title}.`, `Nomor: ${t.no}\nJudul: ${t.title}\nStatus: ${TICKET_STATUS[t.status].label}`, n.text && `${n.from || 'Sistem'} menulis:\n${n.text}`, n.reason && `Alasan: ${n.reason}`, 'Buka tiket ini di Portaverse Learning untuk melihat rinciannya. Mohon tidak membalas email ini.'].filter(Boolean).join('\n\n'),
  });
}
const toReporter = (db, t, n) => send(db, t, t.reporter, n, link(t, t.reporter.role));
// Setelah ada PIC, kabar cukup ke PIC supaya admin lain tidak kebanjiran.
const toHandlers = (db, t, n) => {
  const all = HANDLERS.filter((u) => canHandle(u, t));
  const pic = all.filter((u) => u.id === t.pic?.id);
  (pic.length ? pic : all).forEach((u) => send(db, t, u, n, `/crpu/tanya-jawab?tab=tiket&id=${t.id}`));
};
const say = (t, kind, by, text, files = []) => t.messages.push({ id: uid('msg'), kind, by, text, files, at: now() });
function setStatus(t, status) {
  if (t.status === 'INFO') t.pausedMinutes = (t.pausedMinutes || 0) + workMinutes(t.infoSince, now());
  t.infoSince = status === 'INFO' ? now() : null;
  t.status = status;
  t.log.push({ status, at: now() });
}
// Selesai tanpa tanggapan pelapor selama VERIFY_DAYS hari kerja.
function autoVerify() {
  const due = (t) => t.status === 'DONE' && addWorkMinutes(t.doneAt, VERIFY_DAYS * 480);
  const list = (loadDb().tickets || []).filter((t) => due(t) && due(t) <= now());
  if (!list.length) return;
  mutate((db) => list.forEach((t) => {
    t.verifiedAt = due(t);
    t.autoVerified = true;
    t.status = 'VERIFIED';
    t.log.push({ status: 'VERIFIED', at: t.verifiedAt });
    t.messages.push({ id: uid('msg'), kind: 'system', by: 'Sistem', text: `Terverifikasi otomatis setelah ${VERIFY_DAYS} hari kerja tanpa tanggapan.`, files: [], at: t.verifiedAt });
    const n = { title: 'Tiket terverifikasi otomatis' };
    toReporter(db, t, n);
    toHandlers(db, t, n);
  }));
}
const view = (db, t) => ({ ...t, sla: slaOf(t, { ...DEFAULT_SLA, ...db.ticketSla }), courseTitle: (db.courses || []).find((c) => c.id === t.courseId)?.title || null, verifyDue: t.status === 'DONE' ? addWorkMinutes(t.doneAt, VERIFY_DAYS * 480) : null });

export async function getMyTickets({ user }) {
  await wait();
  autoVerify();
  const db = loadDb();
  return clone((db.tickets || []).filter((t) => t.reporter.id === user?.id).map((t) => ({ ...view(db, t), messages: t.messages.filter((m) => m.kind !== 'note'), emails: (t.emails || []).filter((m) => m.toId === user.id) })).sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
}
export async function getTickets({ user }) {
  await wait();
  autoVerify();
  const db = loadDb();
  const list = (db.tickets || []).filter((t) => canHandle(user, t)).map((t) => view(db, t));
  // Yang paling mendesak di atas; setelah selesai, yang terbaru di atas.
  return clone({
    sla: { ...DEFAULT_SLA, ...db.ticketSla },
    pics: HANDLERS.map(({ id, name, title }) => ({ id, name, title })),
    list: list.sort((a, b) => Number(OPEN_STATUS.includes(b.status)) - Number(OPEN_STATUS.includes(a.status)) || (OPEN_STATUS.includes(a.status) ? a.sla.left - b.sla.left : b.createdAt.localeCompare(a.createdAt))),
  });
}

export async function createTicket({ user, values, page = '' }) {
  await wait();
  const p = ticketProblems(values);
  if (Object.keys(p).length) fail(Object.values(p)[0]);
  return mutate((db) => {
    db.counters.ticket = (db.counters.ticket || 0) + 1;
    const no = `TKT-${dayjs().format('YYYY')}-${String(db.counters.ticket).padStart(6, '0')}`;
    const t = {
      id: no, no, category: values.category, module: values.module, title: values.title.trim(), desc: values.desc.trim(), files: values.files || [], courseId: values.courseId || null, page,
      reporter: { id: user.id, name: user.name, nipp: user.nipp, title: user.title, org: user.org, entityId: entityOf(db, user), role: user.role },
      status: 'SUBMITTED', priority: null, pic: null, createdAt: now(), pausedMinutes: 0, rating: null, log: [{ status: 'SUBMITTED', at: now() }], messages: [],
    };
    db.tickets = [t, ...(db.tickets || [])];
    toReporter(db, t, { title: 'Tiket Anda sudah kami terima' });
    toHandlers(db, t, { title: 'Tiket baru masuk', from: user.name, text: t.desc });
    return t.no;
  });
}

const find = (db, id) => (db.tickets || []).find((t) => t.id === id) || fail('Tiket tidak ditemukan.');
const mine = (db, user, id) => {
  const t = find(db, id);
  if (t.reporter.id !== user?.id) fail('Tiket ini bukan milik Anda.');
  return t;
};
const handled = (db, user, id) => {
  const t = find(db, id);
  if (!canHandle(user, t)) fail('Tiket di luar cakupan Anda.');
  return t;
};

// Pelapor: balas, verifikasi, buka kembali.
export async function replyMyTicket({ user, id, text, files = [] }) {
  await wait();
  if (!text.trim() && !files.length) fail('Tulis balasan lebih dulu.');
  const f = fileProblem(files);
  if (f) fail(f);
  return mutate((db) => {
    const t = mine(db, user, id);
    if (!OPEN_STATUS.includes(t.status)) fail('Tiket sudah selesai. Buka kembali bila masih ada kendala.');
    say(t, 'user', user.name, text.trim(), files);
    if (t.status === 'INFO') setStatus(t, 'PROCESS');
    toHandlers(db, t, { title: 'Pelapor membalas tiket', from: user.name, text: text.trim() || 'Mengirim lampiran.' });
  });
}
export async function verifyTicket({ user, id, rating }) {
  await wait();
  if (!(rating >= 1 && rating <= 5)) fail('Beri nilai 1 sampai 5.');
  return mutate((db) => {
    const t = mine(db, user, id);
    if (t.status !== 'DONE') fail('Tiket ini belum bisa diverifikasi.');
    setStatus(t, 'VERIFIED');
    Object.assign(t, { verifiedAt: now(), rating });
    say(t, 'system', user.name, `Diverifikasi pelapor, nilai ${rating} dari 5.`);
    toHandlers(db, t, { title: `Tiket diverifikasi pelapor, nilai ${rating} dari 5`, from: user.name });
    toReporter(db, t, { title: 'Tiket Anda terverifikasi' });
  });
}
export async function reopenTicket({ user, id, reason = '' }) {
  await wait();
  if (reason.trim().length < MIN_REASON) fail('Tuliskan alasan, minimal 10 huruf.');
  return mutate((db) => {
    const t = mine(db, user, id);
    if (t.status !== 'DONE') fail('Tiket ini tidak bisa dibuka kembali.');
    // Waktu menunggu verifikasi tidak dihitung ke SLA.
    t.pausedMinutes = (t.pausedMinutes || 0) + workMinutes(t.doneAt, now());
    setStatus(t, 'PROCESS');
    t.doneAt = null;
    say(t, 'user', user.name, reason.trim());
    toHandlers(db, t, { title: 'Tiket dibuka kembali', reason: reason.trim(), from: user.name });
  });
}

// Admin: balas atau catatan internal, ubah status, isi data penanganan.
export async function answerTicket({ user, id, text, files = [], internal = false }) {
  await wait();
  if (!text.trim() && !files.length) fail('Tulis balasan lebih dulu.');
  const f = fileProblem(files);
  if (f) fail(f);
  return mutate((db) => {
    const t = handled(db, user, id);
    if (['VERIFIED', 'CANCELLED'].includes(t.status) && !internal) fail('Tiket sudah ditutup.');
    say(t, internal ? 'note' : 'admin', user.name, text.trim(), files);
    if (!internal) toReporter(db, t, { title: 'Tiket Anda dibalas', from: user.name, text: text.trim() || 'Mengirim lampiran.' });
  });
}
const NEXT = { SUBMITTED: ['PROCESS', 'INFO', 'CANCELLED'], PROCESS: ['INFO', 'DONE', 'CANCELLED'], INFO: ['PROCESS', 'DONE', 'CANCELLED'], DONE: [], VERIFIED: [], CANCELLED: [] };
export const nextStatus = (status) => NEXT[status] || [];
export async function moveTicket({ user, id, status, text = '' }) {
  await wait();
  if (status !== 'PROCESS' && text.trim().length < MIN_REASON) fail(status === 'CANCELLED' ? 'Tuliskan alasan, minimal 10 huruf.' : 'Tuliskan pesan untuk pelapor, minimal 10 huruf.');
  return mutate((db) => {
    const t = handled(db, user, id);
    if (!nextStatus(t.status).includes(status)) fail('Status tiket sudah berubah. Muat ulang halaman.');
    setStatus(t, status);
    if (!t.pic) t.pic = { id: user.id, name: user.name };
    if (!t.startedAt && status !== 'CANCELLED') t.startedAt = now();
    if (status === 'DONE') t.doneAt = now();
    if (status === 'CANCELLED') Object.assign(t, { closedAt: now(), cancelReason: text.trim() });
    if (status === 'PROCESS') say(t, 'system', user.name, 'Tiket mulai diproses.');
    else if (status === 'CANCELLED') say(t, 'system', user.name, `Tiket dibatalkan: ${text.trim()}`);
    else say(t, 'admin', user.name, text.trim());
    toReporter(db, t, { title: { PROCESS: 'Tiket Anda diproses', INFO: 'Tiket Anda butuh info', DONE: 'Tiket Anda selesai, mohon diverifikasi', CANCELLED: 'Tiket Anda dibatalkan' }[status], reason: status === 'CANCELLED' ? text.trim() : undefined, text: ['INFO', 'DONE'].includes(status) ? text.trim() : undefined, from: user.name });
  });
}
export async function patchTicket({ user, id, patch }) {
  await wait();
  return mutate((db) => {
    const t = handled(db, user, id);
    if (['VERIFIED', 'CANCELLED'].includes(t.status)) fail('Tiket sudah ditutup.');
    if ('priority' in patch) t.priority = PRIORITIES[patch.priority] ? patch.priority : null;
    if ('category' in patch && TICKET_CATEGORIES[patch.category]) t.category = patch.category;
    if ('module' in patch && TICKET_MODULES.includes(patch.module)) t.module = patch.module;
    if ('picId' in patch) {
      const u = HANDLERS.find((x) => x.id === patch.picId);
      if (u && !canHandle(u, t)) fail('PIC ini tidak menangani entitas pelapor.');
      t.pic = u ? { id: u.id, name: u.name } : null;
      if (u && u.id !== user.id) send(db, t, u, { title: 'Anda menjadi PIC tiket', from: user.name }, `/crpu/tanya-jawab?tab=tiket&id=${t.id}`);
    }
  });
}
export async function saveTicketSla({ user, sla }) {
  await wait();
  if (!isPusatRole(user?.role)) fail('SLA hanya bisa diubah Superadmin atau Admin Corpu Pusat.');
  const v = Object.fromEntries(Object.keys(DEFAULT_SLA).map((k) => [k, Number(sla[k])]));
  if (Object.values(v).some((n) => !Number.isInteger(n) || n < 1 || n > 30)) fail('Isi 1 sampai 30 hari kerja.');
  if (v.HIGH > v.MEDIUM || v.MEDIUM > v.LOW) fail('Prioritas lebih tinggi tidak boleh lebih lama.');
  return mutate((db) => {
    db.ticketSla = v;
  });
}
export const ticketStatusLabel = (s) => TICKET_STATUS[s]?.label || s;
export const canPic = (picId, t) => canHandle(HANDLERS.find((u) => u.id === picId), t);
