// API modul pendukung: Manajemen Wallet, Manajemen Tanda Tangan, Learning
// Analytics, dan Download Management. Acuan perilaku: modul Wallet,
// SignatureManagement, Analytics, dan DownloadManager di lms-v2-frontend
// (ditulis ulang untuk prototype).
import { learner } from './learner';
import dayjs from 'dayjs';
import { notify } from './notify';
import { loadDb, mutate, uid } from './db';
import { PEOPLE, USERS, WALLET_ROLE_TEXT } from './seed';
import { RESPONDENT_DIRECTORY, WALLET_TX_TYPES, WALLET_TYPES } from './seedExtra';
import { CERT_TYPES, METHODS, entityName, inScope, isPusatRole } from './rules';
import { classPayBlock, closingBlock } from './bookClosing';
import { HO_GROUPS } from './classOptions';
import { iwPolicyView } from './iwPolicy';
import {
  addIwExtra,
  applyBudgetInput,
  raiseBudgetTotal,
  budgetContext,
  budgetSummary,
  budgetYear,
  entityWalletRows,
  defaultWalletName,
  iwRecipientIds,
  iwUsedOf,
  logAudit,
  rolloverBudget,
  shiftIwPerPerson,
  txStatus,
  walletAbsorption,
  walletAllocated,
  walletAuditRows,
  iwParticipation,
  walletYearRows,
  walletAvailable,
  walletHeld,
  walletUsageRecords,
  walletUsed,
} from './walletBudget';

export { txStatus, walletAvailable, walletHeld };

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
const isAdmin = (scope) => scope?.kind === 'admin';
const actorName = (scope) => scope?.userName || USERS[scope?.role]?.name || 'Admin Corpu';
// Wallet tidak menampilkan nama orang (catatan user 2026-11-18): pelaku = peran + entitas.
export const ADMIN_TITLE = { superadmin: 'Superadmin', crpu: 'Admin Corpu Pusat', entitas: 'Admin Corpu Entitas' };
export const walletActor = (scope) => `${ADMIN_TITLE[scope?.role] || 'Admin Corpu'} · ${entityName(scope?.entityId || 'e0')}`;
export const walletAdminLabel = (a) => `${WALLET_ROLE_TEXT[a.role] || a.role} · ${a.name}`;

// ======================================================================
// Manajemen Wallet
// ======================================================================

export const PEOPLE_ALL = [...RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta')];

export const WALLET_TX_STATUS = {
  PENDING: { label: 'Menunggu persetujuan', color: 'yellow' },
  APPROVED: { label: 'Disetujui', color: 'teal' },
  REJECTED: { label: 'Ditolak', color: 'red' },
  CANCELLED: { label: 'Dibatalkan', color: 'gray' },
};

// Langkah persetujuan pembayaran kelas:
// - Corporate Wallet: disetujui Admin Corpu Pusat saja (tanpa GH/DH).
// - Group Wallet Kantor Pusat (entitas PT Pelabuhan Indonesia): langsung Admin Wallet
//   Corpu Pusat, tanpa GH/DH (MOM rapat 2026-12-01).
// - Group Wallet lama milik anak usaha (sebelum 2026-12-15): cukup salah satu approver
//   (GH atau DH); tanpa approver → Admin Wallet. Sekarang semua Group Wallet milik Pusat.
// - Entitas Wallet (keputusan user 2026-12-15): Admin Corpu entitas pemilik wallet;
//   Admin Corpu Pusat juga bisa memutuskan.
const HO_ENTITY_ID = 'e0';
export const isHoGroupWallet = (w) => w?.type === 'GW' && w.entityId === HO_ENTITY_ID;
// Langkah yang hanya bisa diputuskan Admin Corpu Pusat.
export const PUSAT_STEPS = ['CORPU', 'HO'];
export function approvalSteps(w) {
  if (w.type === 'CW') return ['CORPU'];
  if (w.type === 'EW') return ['ENTITY'];
  if (isHoGroupWallet(w)) return ['HO'];
  const has = (r) => (w.admins || []).some((a) => a.role === r);
  return has('GH') || has('DH') ? ['ANY'] : ['ADMIN'];
}
const STEP_LABEL = { GH: 'Approver GH', DH: 'Approver DH', ANY: 'Approver GH atau DH', ADMIN: 'Admin Wallet', CORPU: 'Admin Corpu Pusat', HO: 'Admin Wallet Corpu Pusat', ENTITY: 'Admin Corpu Entitas' };
const stepPeople = (w, step) =>
  PUSAT_STEPS.includes(step)
    ? [{ name: `${STEP_LABEL[step]} · ${entityName('e0')}`, role: step }]
    : step === 'ENTITY'
      ? [{ name: `Admin Corpu Entitas · ${entityName(w.entityId)}`, role: step }]
      : (w.admins || []).filter((a) => (step === 'ANY' ? ['GH', 'DH'].includes(a.role) : a.role === step)).map((a) => ({ ...a, name: walletAdminLabel(a) }));
// Siapa yang boleh mengelola wallet (data, admin, status, saldo):
// - Corporate dan Group Wallet (anggaran Pusat): Admin Corpu Pusat.
// - Entitas Wallet: Admin Corpu entitas pemilik wallet itu sendiri, atau Admin Corpu Pusat.
//   Admin entitas induk hanya melihat Entitas Wallet turunannya.
export const canManageWallet = (scope, w) => isAdmin(scope) && (isPusatRole(scope.role) || (w?.type === 'EW' && w.entityId === scope.entityId));
const manageError = (w) => (w.type === 'EW' ? `Entitas Wallet ini hanya bisa dikelola Admin Corpu ${entityName(w.entityId)} atau Admin Corpu Pusat.` : 'Corporate dan Group Wallet hanya bisa dikelola Admin Corpu Pusat.');
// Siapa yang dikabari pembayaran kelas menunggu: CW → Admin Corpu Pusat; GW →
// admin pemilik wallet, dengan nama approver GH/DH yang harus memutuskan.
// Prototype: GH/DH bukan akun login, Admin memutuskan atas namanya.
export function paymentNotice(w, step = approvalSteps(w)[0]) {
  if (step === 'ENTITY') return { to: `admin:${w.entityId}`, approvers: `Admin Corpu ${entityName(w.entityId)}` };
  const names = [...PUSAT_STEPS, 'ADMIN'].includes(step) ? [] : stepPeople(w, step).map((a) => a.name);
  return { to: PUSAT_STEPS.includes(step) ? 'admin:e0' : `admin:${w.entityId}`, approvers: names.length ? `${STEP_LABEL[step]}: ${names.join(', ')}` : STEP_LABEL[step] };
}
// Langkah Corpu Pusat hanya bisa diputuskan oleh Admin Corpu Pusat (bukan Entitas).
// Langkah Entitas Wallet: Admin Corpu entitas pemilik wallet atau Admin Corpu Pusat.
const canDecideStep = (scope, step, w) => isAdmin(scope) && (step === 'ENTITY' ? canManageWallet(scope, w) : !PUSAT_STEPS.includes(step) || isPusatRole(scope.role));
function nextStep(w, t) {
  const steps = t.steps || approvalSteps(w);
  return steps[(t.approvals || []).length] || null;
}

// used dan allocated dihitung untuk tahun anggaran berjalan.
function walletView(w, year) {
  const used = walletUsed(w, year);
  const allocated = walletAllocated(w, year);
  const last = [...(w.transactions || [])].sort((a, b) => b.at.localeCompare(a.at))[0] || null;
  const held = walletHeld(w);
  return {
    ...w,
    entityName: entityName(w.entityId),
    typeLabel: WALLET_TYPES[w.type]?.label,
    used,
    allocated,
    absorbed: allocated > 0 ? Math.round(((used + held) / allocated) * 100) : 0,
    held,
    available: w.balance - held,
    lastTransaction: last,
    transactions: (w.transactions || []).map((t) => ({ ...t, status: txStatus(t), nextStep: txStatus(t) === 'PENDING' ? nextStep(w, t) : null })),
  };
}

// Admin: wadah wallet dalam cakupan entitas. Vendor/Subcon: wallet aktif saja
// (untuk memilih wallet pembayar saat mengajukan kelas).
export async function getLmsWallets({ scope } = {}) {
  await wait();
  const db = loadDb();
  const list = (db.lmsWallets || []).filter((w) => (isAdmin(scope) ? inScope(scope, w.entityId) : w.status === 'ACTIVE'));
  return clone(list.map((w) => walletView(w, budgetYear(db))).sort((a, b) => (a.status === b.status ? a.name.localeCompare(b.name) : a.status === 'ACTIVE' ? -1 : 1)));
}

export async function getLmsWallet({ id }) {
  await wait();
  const db = loadDb();
  const w = (db.lmsWallets || []).find((x) => x.id === id);
  if (!w) fail('Wallet tidak ditemukan.');
  return clone(walletView(w, budgetYear(db)));
}

export async function getIndividualWallets({ scope } = {}) {
  await wait();
  const db = loadDb();
  const rows = PEOPLE_ALL.filter((p) => !isAdmin(scope) || inScope(scope, p.entityId)).map((p) => {
    const w = db.wallets?.[p.id] || {};
    const personal = w.personal?.balance ?? 0;
    // Terpakai dan hangus dihitung dari riwayat transaksi pada periode berjalan.
    const year = String(budgetYear(db));
    const tx = (db.walletTx || []).filter((t) => t.userId === p.id && t.wallet === 'personal');
    const spent = iwUsedOf(db, p.id, budgetYear(db));
    const expiredLast = tx.filter((t) => t.action === 'expire' && t.at.startsWith(year)).reduce((s, t) => s + t.amount, 0);
    return { id: p.id, name: p.name, nipp: p.nipp, org: p.org, entityName: entityName(p.entityId), balance: personal, spent, expiredLast, status: 'ACTIVE' };
  });
  return clone(rows);
}

export async function walletSummary({ scope } = {}) {
  const [wallets, people] = await Promise.all([getLmsWallets({ scope }), getIndividualWallets({ scope })]);
  const sum = (list) => list.reduce((s, w) => s + (w.balance || 0), 0);
  return {
    corporate: sum(wallets.filter((w) => w.type === 'CW' && w.status === 'ACTIVE')),
    group: sum(wallets.filter((w) => w.type === 'GW' && w.status === 'ACTIVE')),
    entity: sum(wallets.filter((w) => w.type === 'EW' && w.status === 'ACTIVE')),
    individual: sum(people),
    containers: wallets.filter((w) => w.status === 'ACTIVE').length,
  };
}

// Corporate dan Group Wallet selalu milik entitas induk, PT Pelabuhan Indonesia
// (Persero); Group Wallet dipegang salah satu Group di Kantor Pusat.
// Entitas Wallet milik satu anak perusahaan dan hanya berlaku untuk entitas itu.
export const CORPORATE_ENTITY_ID = 'e0';
export const walletEntityId = (w, fallback) => (w.type === 'EW' ? w.entityId || fallback : CORPORATE_ENTITY_ID);

// editing: saat mengubah wallet, saldo awal tidak diisi ulang (dikelola lewat top up).
export function walletProblems(w, editing = false) {
  const e = {};
  // Nama wallet dibuat sistem dan admin wallet diatur di Role Management TMS, jadi keduanya tidak diisi di sini.
  if (!WALLET_TYPES[w.type]) e.type = 'Pilih jenis wallet';
  if (w.type === 'EW') {
    if (!w.entityId || w.entityId === CORPORATE_ENTITY_ID) e.entityId = 'Pilih anak perusahaan pemilik wallet';
  } else {
    if (!w.ownerGroup) e.ownerGroup = 'Harus memilih satu group pemegang wallet';
    // Group Wallet hanya untuk Group di Kantor Pusat (catatan user 2026-12-15).
    else if (w.type === 'GW' && !editing && !HO_GROUPS.some((g) => g.value === w.ownerGroup)) e.ownerGroup = 'Group Wallet hanya untuk Group di Kantor Pusat PT Pelabuhan Indonesia (Persero). Untuk anak perusahaan, buat Entitas Wallet.';
    if (!(w.userGroups || []).length) e.userGroups = 'Harus memilih minimal satu group pengguna wallet';
  }
  if (!editing && (w.initial === '' || w.initial === null || w.initial === undefined || Number(w.initial) < 0)) e.initial = 'Saldo awal tidak boleh kosong';
  return e;
}

const rpText = (v) => `Rp ${Number(v || 0).toLocaleString('id-ID')}`;
const auditOf = (w) => ({ walletId: w.id, walletName: w.name, walletType: w.type, entityId: w.entityId });
// Saldo Corporate, Group, dan Individual Wallet hanya diatur Admin Corpu Pusat
// (anggaran pusat, catatan user 2026-12-07).
const needPusat = (scope, what) => {
  if (!isPusatRole(scope?.role)) fail(`${what} hanya bisa dilakukan Admin Corpu Pusat.`);
};
const unallocatedNow = (db) => budgetSummary(db).unallocated;
const needUnallocated = (db, amount) => {
  const left = unallocatedNow(db);
  if (Number(amount) > left) fail(`Bagian anggaran yang belum dibagi tinggal ${rpText(Math.max(0, left))}. Naikkan total anggaran lewat Setel anggaran, atau kurangi saldo wallet lain lebih dulu.`);
};
// Tambahan saldo Corporate/Group Wallet diambil dari anggaran Pusat yang belum
// dibagi. Entitas Wallet tidak dibatasi (catatan user 2026-12-15): Admin Corpu
// entitas menambah saldonya kapan saja, tercatat sebagai saldo masuk.
const needFree = (db, w, amount) => (w.type === 'EW' ? null : needUnallocated(db, amount));

// Tutup buku: saldo terkunci setelah tanggalnya lewat (bookClosing.js).
const needOpen = (db, keys, what) => {
  const block = closingBlock(db, keys, what);
  if (block) fail(block);
};

export async function createLmsWallet({ scope, wallet }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa membuat wallet.');
  const pusat = isPusatRole(scope.role);
  const ew = wallet.type === 'EW';
  if (!ew && !pusat) fail('Corporate dan Group Wallet hanya bisa dibuat Admin Corpu Pusat.');
  // Entitas Wallet dibuat Admin Corpu entitas itu sendiri (untuk entitasnya), atau
  // Admin Corpu Pusat untuk entitas yang dipilih.
  const entityId = ew ? (pusat ? wallet.entityId : scope.entityId) : CORPORATE_ENTITY_ID;
  const owner = ew ? entityName(entityId) : wallet.ownerGroup;
  const initial = Number(wallet.initial) || 0;
  const problems = walletProblems({ ...wallet, entityId, initial });
  if (Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    db.lmsWallets = db.lmsWallets || [];
    // Nama dibuat sistem dan tiap pemilik hanya punya satu wallet (catatan user 2026-12-15).
    const name = defaultWalletName(wallet.type, entityId, owner);
    if (db.lmsWallets.some((w) => w.name === name)) fail(`${name} sudah ada. Tiap pemilik hanya punya satu wallet.`);
    if (initial > 0) {
      needOpen(db, [wallet.type], 'saldo awal');
      needFree(db, { type: wallet.type, entityId }, initial);
    }
    const at = now();
    const w = {
      id: uid('wl'),
      name,
      type: wallet.type,
      entityId,
      ownerGroup: owner,
      userGroups: ew ? [owner] : wallet.userGroups,
      status: 'ACTIVE',
      createdAt: at,
      balance: initial,
      transactions: [{ id: uid('wt'), at, year: budgetYear(db), type: 'INITIAL', amount: initial, note: wallet.note || '', courseTitle: '', className: '', requester: walletActor(scope), approver: '' }],
    };
    db.lmsWallets.push(w);
    logAudit(db, { ...auditOf(w), at, actor: walletActor(scope), kind: 'DATA', action: 'Wallet dibuat', note: `Pemegang ${w.ownerGroup}` });
    return w.id;
  });
}

// Ubah data wallet (nama, jenis, entitas, group). Saldo diatur lewat Ubah saldo.
export async function updateLmsWallet({ scope, id, wallet }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengubah wallet.');
  const problems = walletProblems(wallet, true);
  if (Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === id);
    if (!w) fail('Wallet tidak ditemukan.');
    if (!canManageWallet(scope, w)) fail(manageError(w));
    // Entitas Wallet memakai anggaran entitas, jadi tidak bisa bertukar jenis dengan Corporate/Group Wallet.
    if (wallet.type !== w.type && (w.type === 'EW' || wallet.type === 'EW')) fail('Entitas Wallet tidak bisa diubah menjadi jenis lain, begitu juga sebaliknya.');
    if (wallet.type !== w.type && w.transactions.some((t) => t.type === 'DEBIT')) fail('Jenis wallet tidak bisa diubah karena sudah dipakai membayar kelas.');
    if (wallet.type !== w.type) needOpen(db, [w.type, wallet.type], 'jenis wallet');
    const ew = w.type === 'EW';
    // Nama mengikuti jenis dan pemiliknya; tiap pemilik hanya punya satu wallet.
    const sameOwner = wallet.type === w.type && (ew || wallet.ownerGroup === w.ownerGroup);
    const name = sameOwner ? w.name : defaultWalletName(wallet.type, w.entityId, wallet.ownerGroup);
    if (db.lmsWallets.some((x) => x.id !== id && x.name === name)) fail(`${name} sudah ada. Tiap pemilik hanya punya satu wallet.`);
    const next = {
      name,
      type: wallet.type,
      entityId: ew ? w.entityId : CORPORATE_ENTITY_ID,
      ownerGroup: ew ? w.ownerGroup : wallet.ownerGroup,
      userGroups: ew ? w.userGroups : wallet.userGroups,
    };
    const show = (x) => ({
      Nama: x.name,
      Jenis: WALLET_TYPES[x.type]?.label,
      Entitas: entityName(x.entityId),
      'Group pemegang': x.ownerGroup,
      'Group pengguna': (x.userGroups || []).join(', '),
    });
    const [before, after] = [show(w), show(next)];
    const changedKeys = Object.keys(after).filter((k) => before[k] !== after[k]);
    Object.assign(w, next);
    if (changedKeys.length) logAudit(db, { ...auditOf(w), actor: walletActor(scope), kind: 'DATA', action: 'Data wallet diubah', before: changedKeys.map((k) => `${k}: ${before[k]}`).join(' · '), after: changedKeys.map((k) => `${k}: ${after[k]}`).join(' · ') });
    return w.id;
  });
}

// Ubah saldo Corporate/Group Wallet: tambah (dari bagian anggaran yang belum
// dibagi), kurangi (kembali ke bagian yang belum dibagi), atau pindahkan ke
// wallet lain. Saldo yang ditahan untuk kelas terbit tidak bisa dikurangi.
export const BALANCE_MODES = { ADD: 'Tambah', REDUCE: 'Kurangi', TRANSFER: 'Pindahkan' };
export async function adjustLmsWalletBalance({ scope, id, mode, amount, toId, note, extra }) {
  await wait();
  const value = Number(amount);
  if (!BALANCE_MODES[mode]) fail('Pilih jenis perubahan saldo.');
  if (!(value > 0)) fail('Isi jumlah lebih dari Rp 0.');
  if (String(note || '').trim().length < 5) fail('Isi alasan perubahan saldo (minimal 5 huruf).');
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === id);
    if (!w) fail('Wallet tidak ditemukan.');
    if (!canManageWallet(scope, w)) fail(manageError(w));
    needOpen(db, [w.type], 'saldonya');
    const year = budgetYear(db);
    const at = now();
    const tx = (wallet, type, extra = {}) => {
      wallet.transactions.push({ id: uid('wt'), at, year, type, amount: value, note: note.trim(), courseTitle: '', className: '', requester: walletActor(scope), approver: '', ...extra });
      wallet.balance += WALLET_TX_TYPES[type].sign * value;
    };
    const tell = (wallet, title) => notify(db, { category: 'WALLET', to: `admin:${wallet.entityId}`, title, subject: `${wallet.name} · ${rpText(value)}`, reason: note.trim(), from: walletActor(scope), link: '/crpu/wallet' });
    if (mode === 'ADD') {
      if (w.status !== 'ACTIVE') fail('Wallet nonaktif tidak bisa ditambah saldonya.');
      // extra = anggaran tambahan: total anggaran tahun berjalan ikut naik.
      const raise = extra && w.type !== 'EW';
      if (raise) raiseBudgetTotal(db, value, { at, actor: walletActor(scope), note: note.trim() });
      else needFree(db, w, value);
      tx(w, 'TOPUP', raise ? { note: `Anggaran tambahan · ${note.trim()}` } : {});
      tell(w, 'Saldo wallet ditambahkan');
      return w.balance;
    }
    if (value > walletAvailable(w)) fail(`Saldo tersedia hanya ${rpText(walletAvailable(w))}${walletHeld(w) ? ` (${rpText(walletHeld(w))} sedang ditahan untuk kelas terbit)` : ''}.`);
    if (mode === 'REDUCE') {
      tx(w, 'REDUCE');
      tell(w, 'Saldo wallet dikurangi');
      return w.balance;
    }
    const to = (db.lmsWallets || []).find((x) => x.id === toId);
    if (!to || to.id === w.id) fail('Pilih wallet tujuan.');
    if (to.status !== 'ACTIVE') fail('Wallet tujuan nonaktif.');
    needOpen(db, [to.type], 'saldo wallet tujuan');
    // Pindahan tidak boleh menyeberang anggaran: Pusat (Corporate/Group) atau satu entitas.
    if (w.type === 'EW' ? to.type !== 'EW' || to.entityId !== w.entityId : to.type === 'EW') fail(w.type === 'EW' ? 'Saldo Entitas Wallet hanya bisa dipindahkan ke Entitas Wallet lain milik entitas yang sama.' : 'Saldo Corporate dan Group Wallet tidak bisa dipindahkan ke Entitas Wallet.');
    tx(w, 'TRANSFER_OUT', { note: `Ke ${to.name} · ${note.trim()}` });
    tx(to, 'TRANSFER_IN', { note: `Dari ${w.name} · ${note.trim()}` });
    tell(w, 'Saldo wallet dipindahkan keluar');
    if (to.entityId !== w.entityId) tell(to, 'Saldo wallet menerima pindahan');
    return w.balance;
  });
}

export async function setLmsWalletStatus({ scope, id, active }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengubah status wallet.');
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === id);
    if (!w) fail('Wallet tidak ditemukan.');
    if (!canManageWallet(scope, w)) fail(manageError(w));
    const before = w.status;
    w.status = active ? 'ACTIVE' : 'INACTIVE';
    logAudit(db, { ...auditOf(w), actor: walletActor(scope), kind: 'DATA', action: active ? 'Wallet diaktifkan' : 'Wallet dinonaktifkan', before: before === 'ACTIVE' ? 'Aktif' : 'Nonaktif', after: active ? 'Aktif' : 'Nonaktif' });
    notify(db, { category: 'WALLET', to: `admin:${w.entityId}`, title: active ? 'Wallet diaktifkan' : 'Wallet dinonaktifkan', subject: w.name, from: walletActor(scope), link: '/crpu/wallet' });
    return w.status;
  });
}

// Ganti saldo Individual Wallet beberapa pegawai sekaligus. Selisihnya
// mengambil dari (atau kembali ke) bagian anggaran yang belum dibagi.
export async function setIndividualBalances({ scope, userIds, balance, note, extra }) {
  await wait();
  needPusat(scope, 'Mengubah saldo pegawai');
  if (!(userIds || []).length) fail('Pilih minimal satu pegawai.');
  if (balance === '' || balance === null || !(Number(balance) >= 0)) fail('Isi saldo baru.');
  if (String(note || '').trim().length < 5) fail('Isi alasan perubahan saldo (minimal 5 huruf).');
  return mutate((db) => {
    needOpen(db, ['IW'], 'saldo pegawai');
    db.wallets = db.wallets || {};
    db.walletTx = db.walletTx || [];
    const diffs = userIds.map((id) => [id, Number(balance) - (db.wallets[id]?.personal?.balance || 0)]);
    const totalDiff = diffs.reduce((s, [, d]) => s + d, 0);
    if (totalDiff > 0 && extra) raiseBudgetTotal(db, totalDiff, { at: now(), actor: walletActor(scope), note: note.trim() });
    else if (totalDiff > 0) needUnallocated(db, totalDiff);
    diffs.forEach(([id, diff]) => {
      db.wallets[id] = db.wallets[id] || {};
      db.wallets[id].personal = { label: 'Individual Wallet', ...(db.wallets[id].personal || {}), balance: Number(balance) };
      // Penyesuaian dicatat supaya riwayat dan saldo berjalan tetap cocok.
      if (diff) db.walletTx.push({ id: uid('wt'), userId: id, wallet: 'personal', action: diff > 0 ? 'addition' : 'reduction', amount: Math.abs(diff), at: now(), year: budgetYear(db), note: `Penyesuaian saldo oleh Admin Corpu Pusat · ${note.trim()}`, by: walletActor(scope) });
      if (diff) notify(db, { category: 'WALLET', to: id, title: 'Saldo Individual Wallet disesuaikan', subject: `Saldo sekarang ${rpText(balance)}`, reason: note.trim(), from: 'Admin Corpu Pusat', link: '/belajar/perkembangan#individual-wallet' });
    });
    addIwExtra(db, totalDiff);
    return userIds.length;
  });
}

// ---- Aturan saldo Individual Wallet (catatan user 2026-11-19) ----
export async function getIwPolicy() {
  await wait(60);
  return clone(iwPolicyView(loadDb()));
}

// Nominal per orang berlaku langsung untuk semua pegawai (catatan user
// 2026-12-07, menggantikan "berlaku mulai reset berikutnya"): selisihnya
// ditambahkan atau dikurangi dari saldo setiap pegawai, saldo tidak pernah minus.
export async function setIwInitialBalance({ scope, amount, note }) {
  await wait();
  needPusat(scope, 'Mengubah nominal Individual Wallet');
  if (amount === '' || amount === null || !(Number(amount) >= 0)) fail('Isi nominal per orang.');
  if (String(note || '').trim().length < 5) fail('Isi alasan perubahan (minimal 5 huruf).');
  return mutate((db) => {
    needOpen(db, ['IW'], 'nominal per orang');
    const b = budgetSummary(db);
    const delta = Number(amount) - db.iwPolicy.initialBalance;
    if (!delta) fail('Nominal per orang tidak berubah.');
    if (delta > 0) needUnallocated(db, delta * b.headcount);
    shiftIwPerPerson(db, Number(amount), { at: now(), actor: walletActor(scope), note: note.trim() });
    const budget = (db.walletBudgets || []).find((x) => x.year === budgetYear(db));
    if (budget) budget.iwPerPerson = Number(amount);
    PEOPLE_ALL.forEach((p) => notify(db, { category: 'WALLET', to: p.id, title: 'Saldo Individual Wallet disesuaikan', subject: `Nominal per orang sekarang ${rpText(amount)}`, from: 'Admin Corpu Pusat', link: '/belajar/perkembangan#individual-wallet' }));
    return clone(iwPolicyView(db));
  });
}

// Simulasi pergantian tahun (prototype): menjalankan pergantian 1 Januari
// sekarang, untuk Individual Wallet dan Corporate/Group Wallet.
export async function simulateIwRollover({ scope }) {
  await wait();
  if (!isPusatRole(scope?.role)) fail('Hanya Admin Corpu Pusat atau Superadmin.');
  return mutate((db) => {
    const year = db.iwPolicy.periodYear + 1;
    rolloverBudget(db, year, now());
    return year;
  });
}

// ---- Anggaran pembelajaran tahunan (catatan user 2026-12-07) ----
export async function getWalletBudget({ scope } = {}) {
  await wait(80);
  const db = loadDb();
  const pusat = isPusatRole(scope?.role);
  // Saldo masuk dan keluar Entitas Wallet per anak perusahaan dalam cakupan.
  const entities = isAdmin(scope) ? entityWalletRows(db, scope) : [];
  return clone({ ...budgetSummary(db, isAdmin(scope) ? scope : null), canEdit: pusat, form: pusat ? budgetContext(db) : null, entities });
}

export async function saveWalletBudget({ scope, input }) {
  await wait();
  needPusat(scope, 'Menyetel anggaran');
  return mutate((db) => {
    needOpen(db, ['IW', 'CW', 'GW'], 'penyetelan anggaran');
    const res = applyBudgetInput(db, input, { at: now(), actor: walletActor(scope) });
    res.changed.forEach((c) => notify(db, { category: 'WALLET', to: `admin:${c.entityId}`, title: c.delta > 0 ? `Jatah anggaran ${res.year} ditambahkan` : `Jatah anggaran ${res.year} dikurangi`, subject: `${c.name} · ${rpText(Math.abs(c.delta))}`, from: walletActor(scope), link: '/crpu/wallet' }));
    return res;
  });
}

export async function getWalletAudit({ scope } = {}) {
  await wait(80);
  return clone(walletAuditRows(loadDb(), isAdmin(scope) ? scope : null));
}

// Jatah, pemakaian, dan sisa tiap wallet pada satu tahun anggaran.
export async function getWalletYearBalances({ scope, year } = {}) {
  await wait(60);
  return clone(walletYearRows(loadDb(), year, isAdmin(scope) ? scope : null));
}

export async function getWalletAnalytics({ scope } = {}) {
  await wait(80);
  const db = loadDb();
  const s = isAdmin(scope) ? scope : null;
  // Jumlah pegawai penerima per entitas, untuk menghitung jatah Individual Wallet pada saringan entitas.
  const staff = {};
  const recipients = iwRecipientIds(db);
  PEOPLE_ALL.filter((p) => recipients.includes(p.id) && (!s || inScope(s, p.entityId))).forEach((p) => {
    staff[p.entityId] = (staff[p.entityId] || 0) + 1;
  });
  return clone({ year: budgetYear(db), budget: budgetSummary(db, s), records: walletUsageRecords(db, s), wallets: walletAbsorption(db, s), staff, iw: iwParticipation(db, s) });
}

// Dipakai saat kelas terbit (atau wallet pembayar diganti): buat permintaan
// pembayaran sebesar Harga Vendor yang MENAHAN saldo sampai approver menyetujui.
// Melempar error bila wallet tidak aktif atau saldo tersedia kurang.
export function chargeClassWallet(db, cls, courseTitle, actor) {
  if (!['CW', 'GW', 'EW'].includes(cls.paymentMethod)) return null;
  const w = (db.lmsWallets || []).find((x) => x.id === cls.walletId);
  if (!w) fail(`Pilih wallet pembayar untuk kelas ${cls.name || ''}.`.replace(' .', '.'));
  if (w.status !== 'ACTIVE') fail(`Wallet "${w.name}" nonaktif.`);
  if (w.type !== cls.paymentMethod) fail(`Wallet "${w.name}" bukan ${WALLET_TYPES[cls.paymentMethod].label}.`);
  const shut = classPayBlock(db, cls);
  if (shut) fail(shut);
  const amount = Number(cls.priceVendor) || 0;
  if (amount > walletAvailable(w)) fail(`Saldo tersedia "${w.name}" tidak cukup untuk Harga Vendor kelas ${cls.name} (kurang Rp ${(amount - walletAvailable(w)).toLocaleString('id-ID')}).`);
  if (!amount) {
    cls.walletPayment = { walletId: w.id, txId: null, status: 'PAID', amount: 0 };
    return w.id;
  }
  const t = {
    id: uid('wt'),
    at: now(),
    year: budgetYear(db),
    type: 'DEBIT',
    status: 'PENDING',
    amount,
    note: 'Harga Vendor kelas',
    courseTitle,
    className: cls.name,
    classId: cls.id,
    requester: `Admin Corpu · ${entityName(cls.entityId || w.entityId)}`,
    approver: '',
    steps: approvalSteps(w),
    approvals: [],
  };
  w.transactions.push(t);
  cls.walletPayment = { walletId: w.id, txId: t.id, status: 'PENDING', amount };
  const who = paymentNotice(w);
  notify(db, { category: 'WALLET', to: who.to, title: 'Pembayaran kelas menunggu persetujuan', subject: `${courseTitle} · ${cls.name} · ${who.approvers}`, from: actor, link: '/crpu/persetujuan#pembayaran' });
  return w.id;
}

// Batalkan permintaan pembayaran yang masih menunggu (mis. wallet diganti).
export function cancelClassWalletRequest(db, cls, actor) {
  const p = cls.walletPayment;
  if (!p?.txId) return;
  const w = (db.lmsWallets || []).find((x) => x.id === p.walletId);
  const t = w?.transactions.find((x) => x.id === p.txId);
  if (t && txStatus(t) === 'PENDING') {
    t.status = 'CANCELLED';
    t.decidedAt = now();
    t.note = `${t.note} · dibatalkan ${actor}`;
  }
}

// Pembayaran kelas yang sudah disetujui (saldo sudah dipotong) diubah saat Freeze
// (dikonfirmasi user 2026-12-09): seluruh Harga Vendor dikembalikan ke wallet lama,
// lalu pembayaran baru diajukan lagi ke approver. Mengembalikan jumlahnya.
export function refundClassWallet(db, cls, courseTitle, actor) {
  const p = cls.walletPayment;
  if (!p?.txId || p.status !== 'PAID') return 0;
  const w = (db.lmsWallets || []).find((x) => x.id === p.walletId);
  const t = w?.transactions.find((x) => x.id === p.txId);
  const amount = Number(t?.amount) || 0;
  if (!w || !t || txStatus(t) !== 'APPROVED' || !amount) return 0;
  w.balance += amount;
  w.transactions.push({
    id: uid('wt'),
    at: now(),
    year: budgetYear(db),
    type: 'REFUND',
    amount,
    note: `Pengembalian Harga Vendor kelas · pembayaran diubah ${actor}`,
    courseTitle,
    className: cls.name,
    classId: cls.id,
    refundOf: t.id,
    requester: actor,
    approver: '',
  });
  notify(db, { category: 'WALLET', to: `admin:${w.entityId}`, title: 'Harga Vendor kelas dikembalikan ke wallet', subject: `${courseTitle} · ${cls.name} · ${rpText(amount)}`, from: actor, link: '/crpu/wallet' });
  return amount;
}

// Permintaan pembayaran kelas yang menunggu persetujuan (halaman Persetujuan).
export async function getWalletPayments({ scope } = {}) {
  await wait();
  const db = loadDb();
  const out = [];
  (db.lmsWallets || [])
    .filter((w) => !isAdmin(scope) || inScope(scope, w.entityId))
    .forEach((w) =>
      w.transactions
        .filter((t) => t.type === 'DEBIT' && txStatus(t) === 'PENDING')
        .forEach((t) => {
          const step = nextStep(w, t);
          out.push({
            ...t,
            walletId: w.id,
            walletName: w.name,
            walletType: w.type,
            available: walletAvailable(w),
            balance: w.balance,
            step,
            stepLabel: STEP_LABEL[step],
            approvers: stepPeople(w, step).map((a) => a.name),
            canDecide: canDecideStep(scope, step, w),
            progress: `${(t.approvals || []).length + 1} dari ${(t.steps || approvalSteps(w)).length}`,
          });
        }),
    );
  return clone(out.sort((a, b) => a.at.localeCompare(b.at)));
}

// Approver menyetujui/menolak satu langkah. Prototype: Admin Corpu bertindak
// atas nama approver yang dipilih (peran GH/DH tidak ada di pemilih peran).
export async function decideWalletPayment({ scope, walletId, txId, approve, approverName, note }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya admin/approver wallet yang bisa memutuskan.');
  if (!approve && !String(note || '').trim()) fail('Isi alasan penolakan.');
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === walletId);
    const t = w?.transactions.find((x) => x.id === txId);
    if (!t || txStatus(t) !== 'PENDING') fail('Permintaan ini sudah diputuskan.');
    const step = nextStep(w, t);
    if (!canDecideStep(scope, step, w)) fail(step === 'ENTITY' ? `Pembayaran dari Entitas Wallet ini diputuskan Admin Corpu ${entityName(w.entityId)} atau Admin Corpu Pusat.` : 'Pembayaran dari Corporate Wallet hanya bisa diputuskan Admin Corpu Pusat.');
    const people = stepPeople(w, step);
    // Entitas Wallet: dicatat atas nama admin yang memutuskan (entitas itu sendiri atau Pusat).
    const who = step === 'ENTITY' ? { name: walletActor(scope), role: step } : people.find((p) => p.name === approverName) || people[0] || { name: walletActor(scope), role: 'ADMIN' };
    const at = now();
    t.approvals = [...(t.approvals || []), { step, name: who.name, role: who.role, decision: approve ? 'APPROVED' : 'REJECTED', note: note || '', at }];
    const cls = (db.classes || []).find((k) => k.id === t.classId);
    if (!approve) {
      t.status = 'REJECTED';
      t.decidedAt = at;
      t.approver = who.name;
      t.rejectNote = note;
      if (cls?.walletPayment?.txId === t.id) cls.walletPayment = { ...cls.walletPayment, status: 'REJECTED', note };
      notify(db, { category: 'WALLET', to: `admin:${(db.courses || []).find((c) => c.id === cls?.courseId)?.entityId || w.entityId}`, title: 'Pembayaran kelas ditolak, ganti wallet', subject: `${t.courseTitle} · ${t.className}`, reason: note, from: who.name, link: cls ? `/crpu/kursus/${cls.courseId}?tab=kelas` : '/crpu/wallet' });
      return 'REJECTED';
    }
    if (t.approvals.length < (t.steps || approvalSteps(w)).length) return 'NEXT';
    t.status = 'APPROVED';
    t.decidedAt = at;
    t.approver = t.approvals.map((a) => a.name).join(', ');
    w.balance -= t.amount;
    notify(db, { category: 'WALLET', to: `admin:${(db.courses || []).find((c) => c.id === cls?.courseId)?.entityId || w.entityId}`, title: 'Pembayaran kelas disetujui', subject: `${t.courseTitle} · ${t.className}`, from: who.name, link: cls ? `/crpu/kursus/${cls.courseId}?tab=kelas` : '/crpu/wallet' });
    if (cls?.walletPayment?.txId === t.id) {
      cls.walletPayment = { ...cls.walletPayment, status: 'PAID' };
    }
    return 'APPROVED';
  });
}

export const WALLET_PAYMENT_STATUS = {
  PENDING: { label: 'Pembayaran menunggu persetujuan', color: 'yellow' },
  PAID: { label: 'Pembayaran disetujui', color: 'teal' },
  REJECTED: { label: 'Pembayaran ditolak', color: 'red' },
};

export { WALLET_TX_TYPES };

// ======================================================================
// Penandatangan sertifikat
// ======================================================================
// Tanda tangan memakai QR Code yang dibuat sistem saat sertifikat terbit, jadi
// yang dikelola hanya data penandatangan: tanpa gambar, PIN, atau undangan.

const sigView = (db, s) => ({
  ...s,
  entityName: entityName(s.entityId),
  templateCount: (db.certTemplates || []).filter((t) => t.signer?.presetId === s.id).length,
});

export async function getSignatures({ scope, activeOnly = false } = {}) {
  await wait();
  const db = loadDb();
  const list = (db.signatures || []).filter((s) => {
    if (activeOnly) return s.status === 'ACTIVE';
    return isAdmin(scope) ? inScope(scope, s.entityId) : s.status === 'ACTIVE';
  });
  return clone(list.map((s) => sigView(db, s)).sort((a, b) => a.name.localeCompare(b.name)));
}

export function signatureProblems(s) {
  const e = {};
  if (!String(s.name || '').trim()) e.name = 'Pilih atau isi nama penandatangan';
  if (!String(s.title || '').trim()) e.title = 'Isi jabatan';
  if (s.nipp && !/^\d{4,10}$/.test(String(s.nipp).trim())) e.nipp = 'NIPP hanya angka, 4 sampai 10 digit';
  return e;
}

export async function saveSignature({ scope, signature }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengelola penandatangan.');
  const problems = signatureProblems(signature);
  if (Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    db.signatures = db.signatures || [];
    const at = now();
    const actor = actorName(scope);
    let s = signature.id ? db.signatures.find((x) => x.id === signature.id) : null;
    const isNew = !s;
    if (!s) {
      s = { id: uid('sg'), history: [], status: 'ACTIVE', entityId: signature.entityId || scope.entityId, createdAt: at };
      db.signatures.push(s);
    }
    Object.assign(s, {
      ownerId: signature.ownerId || null,
      name: signature.name.trim(),
      nipp: String(signature.nipp || '').trim(),
      title: signature.title.trim(),
      heading: signature.heading || '',
      entityId: signature.entityId || s.entityId,
      updatedAt: at,
    });
    s.history.unshift({ at, actor, action: isNew ? 'Penandatangan ditambahkan' : 'Data penandatangan diperbarui' });
    return s.id;
  });
}

export async function setSignatureStatus({ scope, id, active }) {
  await wait();
  return mutate((db) => {
    const s = (db.signatures || []).find((x) => x.id === id);
    if (!s) fail('Penandatangan tidak ditemukan.');
    s.status = active ? 'ACTIVE' : 'INACTIVE';
    s.history.unshift({ at: now(), actor: actorName(scope), action: active ? 'Diaktifkan kembali' : 'Dinonaktifkan' });
    return s.status;
  });
}

// ======================================================================
// Data peserta per kelas (nyata + contoh) untuk analytics dan unduhan
// ======================================================================

const EXTRA_NAMES = [
  'Ahmad Fauzi', 'Siti Aminah', 'Budi Santoso', 'Rina Wulandari', 'Dimas Prakoso', 'Lestari Handayani', 'Fajar Nugroho', 'Intan Permata',
  'Yoga Pratama', 'Ayu Kartika', 'Hendri Gunawan', 'Putri Ramadhani', 'Eko Saputro', 'Nadia Safitri', 'Rudi Hartono', 'Wulan Puspita',
  'Arif Rahman', 'Dian Pertiwi', 'Taufik Hidayat', 'Maya Anggraini', 'Bayu Setiawan', 'Citra Lestari', 'Agus Salim', 'Fitri Handayani',
];
// Cadangan bila nama di atas sudah terpakai di kelas yang sama: nama depan dan nama
// belakang dipasangkan ulang, tanpa ada yang berulang.
const SAMPLE_NAMES = [
  ...new Set([
    ...EXTRA_NAMES,
    ...EXTRA_NAMES.slice(1).flatMap((_, shift) =>
      EXTRA_NAMES.map((n, i) => `${n.split(' ')[0]} ${EXTRA_NAMES[(i + shift + 1) % EXTRA_NAMES.length].split(' ')[1]}`)
    ),
  ]),
];
// Kelas sangat besar: setelah semua pasangan terpakai, tambahkan satu nama belakang lagi.
const SPARE_MAX = SAMPLE_NAMES.length * EXTRA_NAMES.length;
const spareName = (i) => {
  const at = i % SAMPLE_NAMES.length;
  const round = Math.floor(i / SAMPLE_NAMES.length);
  return round ? `${SAMPLE_NAMES[at]} ${EXTRA_NAMES[(at + round) % EXTRA_NAMES.length].split(' ')[1]}` : SAMPLE_NAMES[at];
};
const ENTITY_POOL = ['e0', 'e1', 'e2', 'e4', 'e11', 'e21'];

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export const rnd = (seed) => (hash(seed) % 10000) / 10000;

const classMinutes = (k) => (k.chapters || []).reduce((s, c) => s + (c.minutes || 0), 0) || 180;
export const classPhase = (k, today) => (k.endDate && k.endDate < today ? 'DONE' : k.startDate && k.startDate > today ? 'UPCOMING' : 'RUNNING');

// Peserta kelas: pendaftaran nyata + peserta contoh (deterministik) hingga
// jumlah kursi terisi (`seatsTaken`). Data contoh hanya untuk analytics/unduhan.
// Peserta contoh di kelas yang masih berjalan selesai dalam 60 hari pertama kelas, tidak pernah
// melewati hari ini. Tanggalnya tetap per peserta supaya angka per bulan tidak bergeser tiap hari.
const earliest = (...days) => days.filter(Boolean).sort()[0];

export function classParticipants(db, k, today = dayjs().format('YYYY-MM-DD')) {
  const real = (db.enrollments || [])
    .filter((e) => e.classId === k.id)
    .map((e) => {
      const p = Object.values(USERS).find((u) => u.id === e.userId) || PEOPLE.find((x) => x.id === e.userId) || RESPONDENT_DIRECTORY.find((x) => x.id === e.userId) || {};
      const total = (k.chapters || []).length || 1;
      const done = Object.keys(e.progress?.chapters || {}).length;
      return {
        id: e.id,
        sample: false,
        name: p.name || 'Peserta',
        nipp: p.nipp || '-',
        entityId: p.entityId || 'e0',
        status: e.status,
        enrolledAt: (e.enrolledAt || '').slice(0, 10),
        completedAt: (e.completedAt || '').slice(0, 10),
        progress: e.status === 'COMPLETED' ? 100 : Math.round((done / total) * 100),
        preTest: e.progress?.preTest?.score ?? null,
        // Jawaban essay/unggah yang belum dinilai: nilai dan kelulusan belum ada,
        // jadi tidak ikut dihitung "belum lulus" di laporan sampai nilainya keluar.
        postTest: e.progress?.postTest?.review === 'WAITING' ? null : (e.progress?.postTest?.score ?? null),
        passed: e.progress?.postTest?.review === 'WAITING' ? null : (e.progress?.postTest?.passed ?? null),
        learningHours: Math.round(((e.learningSeconds || 0) / 3600) * 10) / 10,
        l1: e.progress?.evaluation?.l1 || null,
        rating: e.progress?.evaluation?.rating ?? null,
        certificates: (e.certificates || []).map((c) => c.type),
      };
    });
  const need = Math.max(0, (Number(k.seatsTaken) || 0) - real.length);
  const phase = classPhase(k, today);
  const minutes = classMinutes(k);
  // Satu orang hanya sekali per kelas (catatan user 2026-12-21): nama dan NIPP contoh
  // tidak boleh sama dengan peserta lain, termasuk peserta nyata.
  const names = new Set(real.map((p) => p.name));
  const nipps = new Set(real.map((p) => p.nipp));
  let spare = 0;
  const sample = Array.from({ length: need }, (_, i) => {
    const s = `${k.id}:${i}`;
    let name = EXTRA_NAMES[(hash(s) + i) % EXTRA_NAMES.length];
    while (names.has(name) && spare < SPARE_MAX) {
      name = spareName(spare);
      spare += 1;
    }
    names.add(name);
    let nipp = 110000 + (hash(s) % 9999);
    while (nipps.has(String(nipp))) nipp += 1;
    nipps.add(String(nipp));
    const r1 = rnd(`${s}a`);
    const completed = phase === 'DONE' ? r1 < 0.82 : phase === 'RUNNING' ? r1 < 0.25 : false;
    const progress = completed ? 100 : phase === 'UPCOMING' ? 0 : Math.round(15 + rnd(`${s}b`) * 70);
    const post = completed && k.postTest ? Math.round(58 + rnd(`${s}c`) * 42) : null;
    const passed = post === null ? null : post >= (k.passingGrade || 70);
    const evaluated = completed && rnd(`${s}d`) < 0.85;
    const l1 = evaluated ? { materi: 3 + Math.round(rnd(`${s}e`) * 2), trainer: 3 + Math.round(rnd(`${s}f`) * 2), penyelenggaraan: 3 + Math.round(rnd(`${s}g`) * 2) } : null;
    const start = k.startDate || '2026-10-01';
    return {
      id: `smp-${k.id}-${i}`,
      sample: true,
      name,
      nipp: String(nipp),
      entityId: ENTITY_POOL[hash(`${s}h`) % ENTITY_POOL.length],
      status: completed ? 'COMPLETED' : 'ONGOING',
      enrolledAt: dayjs(start).subtract(3 + (hash(s) % 20), 'day').format('YYYY-MM-DD'),
      completedAt: completed ? (phase === 'RUNNING' ? earliest(dayjs(start).add(3 + Math.floor(rnd(`${s}j`) * 57), 'day').format('YYYY-MM-DD'), k.endDate, today) : k.endDate || start) : '',
      progress,
      preTest: k.preTest ? Math.round(40 + rnd(`${s}i`) * 45) : null,
      postTest: post,
      passed,
      learningHours: Math.round(((minutes * progress) / 100 / 60) * 10) / 10,
      l1,
      rating: l1 ? Math.round(((l1.materi + l1.trainer + l1.penyelenggaraan) / 3) * 10) / 10 : null,
      certificates: completed ? (k.certificates || []).filter((c) => c !== 'completion' || passed) : [],
    };
  });
  return [...real, ...sample];
}

// Kursus dan kelas dalam cakupan: Admin per entitas, Vendor kursus miliknya.
export function scopedCourses(db, scope) {
  return (db.courses || []).filter((c) => {
    if (c.status !== 'PUBLISHED' || c.archived) return false;
    if (isAdmin(scope)) return inScope(scope, c.entityId);
    if (scope?.kind === 'vendor') return c.organizerType === 'vendor' && c.vendorId === scope.vendorId;
    return false;
  });
}

const avg = (list) => (list.length ? Math.round((list.reduce((s, v) => s + v, 0) / list.length) * 10) / 10 : null);
const catLabel = (c) => c.category || 'Lainnya';

// ======================================================================
// Learning Analytics
// ======================================================================

export async function getLearningAnalytics({ scope, from, to } = {}) {
  await wait(160);
  const db = loadDb();
  const today = dayjs().format('YYYY-MM-DD');
  const courses = scopedCourses(db, scope);
  const courseIds = new Set(courses.map((c) => c.id));
  const classes = (db.classes || []).filter((k) => courseIds.has(k.courseId) && !k.archived);
  const inPeriod = (k) => (!from || k.noEndDate || (k.endDate || k.startDate || '') >= from) && (!to || (k.startDate || '') <= to);
  const periodClasses = classes.filter(inPeriod);

  const classRows = periodClasses.map((k) => {
    const course = courses.find((c) => c.id === k.courseId);
    const ps = classParticipants(db, k, today);
    const completed = ps.filter((p) => p.status === 'COMPLETED').length;
    return {
      id: k.id,
      name: k.name,
      courseId: k.courseId,
      courseTitle: course?.title || '-',
      category: catLabel(course || {}),
      method: METHODS[k.method]?.label || '-',
      startDate: k.startDate,
      endDate: k.endDate,
      phase: classPhase(k, today),
      quota: k.quota,
      participants: ps.length,
      completed,
      completionRate: ps.length ? Math.round((completed / ps.length) * 100) : 0,
      learningHours: Math.round(ps.reduce((s, p) => s + p.learningHours, 0) * 10) / 10,
      avgScore: avg(ps.filter((p) => p.postTest !== null).map((p) => p.postTest)),
      avgRating: avg(ps.filter((p) => p.rating !== null).map((p) => p.rating)),
      certificates: ps.reduce((s, p) => s + p.certificates.length, 0),
      hasSample: ps.some((p) => p.sample),
    };
  });

  const courseRows = courses
    .map((c) => {
      const rows = classRows.filter((r) => r.courseId === c.id);
      const participants = rows.reduce((s, r) => s + r.participants, 0);
      const completed = rows.reduce((s, r) => s + r.completed, 0);
      return {
        id: c.id,
        title: c.title,
        category: catLabel(c),
        entityName: entityName(c.entityId),
        organizer: c.organizerType === 'vendor' ? db.vendors.find((v) => v.id === c.vendorId)?.name || 'Vendor' : 'Corpu',
        classes: rows.length,
        participants,
        completed,
        completionRate: participants ? Math.round((completed / participants) * 100) : 0,
        learningHours: Math.round(rows.reduce((s, r) => s + r.learningHours, 0) * 10) / 10,
        avgScore: avg(rows.filter((r) => r.avgScore !== null).map((r) => r.avgScore)),
        rating: c.rating || avg(rows.filter((r) => r.avgRating !== null).map((r) => r.avgRating)),
        publishedAt: (c.publishedAt || '').slice(0, 10),
      };
    })
    .filter((c) => c.classes > 0 || (!from && !to));

  // Semua peserta dalam periode (untuk ringkasan & tren).
  const allPs = periodClasses.flatMap((k) => classParticipants(db, k, today).map((p) => ({ ...p, classId: k.id })));
  const uniqueNipp = new Set(allPs.map((p) => p.nipp));
  const directory = PEOPLE_ALL.filter((p) => !isAdmin(scope) || inScope(scope, p.entityId));
  const learnedIds = new Set((db.enrollments || []).map((e) => e.userId));
  const months = Array.from({ length: 6 }, (_, i) => dayjs().subtract(5 - i, 'month'));
  const trend = months.map((m) => ({
    label: m.format('MMM'),
    enrolled: allPs.filter((p) => p.enrolledAt && dayjs(p.enrolledAt).isSame(m, 'month')).length,
    completed: allPs.filter((p) => p.completedAt && dayjs(p.completedAt).isSame(m, 'month')).length,
  }));
  const groupCount = (list, key) => Object.entries(list.reduce((m, x) => ({ ...m, [x[key]]: (m[x[key]] || 0) + 1 }), {})).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value);
  const l1All = allPs.filter((p) => p.l1);
  const l1 = l1All.length
    ? {
        materi: avg(l1All.map((p) => p.l1.materi)),
        trainer: avg(l1All.map((p) => p.l1.trainer)),
        penyelenggaraan: avg(l1All.map((p) => p.l1.penyelenggaraan)),
        responses: l1All.length,
      }
    : null;

  return clone({
    hasSample: allPs.some((p) => p.sample),
    summary: {
      courses: courseRows.length,
      classes: classRows.length,
      runningClasses: classRows.filter((r) => r.phase === 'RUNNING').length,
      participants: uniqueNipp.size,
      enrollments: allPs.length,
      completed: allPs.filter((p) => p.status === 'COMPLETED').length,
      completionRate: allPs.length ? Math.round((allPs.filter((p) => p.status === 'COMPLETED').length / allPs.length) * 100) : 0,
      learningHours: Math.round(allPs.reduce((s, p) => s + p.learningHours, 0)),
      certificates: allPs.reduce((s, p) => s + p.certificates.length, 0),
      avgScore: avg(allPs.filter((p) => p.postTest !== null).map((p) => p.postTest)),
      passRate: (() => {
        const t = allPs.filter((p) => p.passed !== null);
        return t.length ? Math.round((t.filter((p) => p.passed).length / t.length) * 100) : null;
      })(),
    },
    users: isAdmin(scope)
      ? { total: directory.length, learned: directory.filter((p) => learnedIds.has(p.id)).length, notLearned: directory.filter((p) => !learnedIds.has(p.id)).length }
      : null,
    byCategory: groupCount(courseRows, 'category'),
    byMethod: groupCount(classRows, 'method'),
    byPhase: [
      { label: 'Akan datang', value: classRows.filter((r) => r.phase === 'UPCOMING').length },
      { label: 'Berjalan', value: classRows.filter((r) => r.phase === 'RUNNING').length },
      { label: 'Selesai', value: classRows.filter((r) => r.phase === 'DONE').length },
    ],
    trend,
    l1,
    courses: courseRows.sort((a, b) => b.participants - a.participants),
    classes: classRows.sort((a, b) => (b.startDate || '').localeCompare(a.startDate || '')),
  });
}

export async function getClassAnalytics({ scope, id }) {
  await wait();
  const db = loadDb();
  const k = (db.classes || []).find((x) => x.id === id);
  if (!k) fail('Kelas tidak ditemukan.');
  const course = db.courses.find((c) => c.id === k.courseId);
  if (!scopedCourses(db, scope).some((c) => c.id === course?.id)) fail('Kelas di luar cakupan Anda.');
  return clone({
    id: k.id,
    name: k.name,
    courseTitle: course.title,
    method: METHODS[k.method]?.label,
    startDate: k.startDate,
    endDate: k.endDate,
    quota: k.quota,
    participants: classParticipants(db, k).map((p) => ({ ...p, entityName: entityName(p.entityId), certificateLabels: p.certificates.map((c) => CERT_TYPES[c]?.short) })),
  });
}

// ======================================================================
// Download Management
// ======================================================================

export const DOWNLOAD_REPORTS = [
  { id: 'courses', label: 'Informasi Kursus', icon: 'book', desc: 'Daftar kursus terbit: kategori, entitas, penyelenggara, jumlah kelas, peserta, dan rating.', filters: ['period'] },
  { id: 'classes', label: 'Informasi Kelas', icon: 'school', desc: 'Data kelas: jadwal, metode, kuota, peserta, kelulusan, Learning Hours, metode pembayaran.', filters: ['period'] },
  { id: 'participants', label: 'Informasi Peserta Kelas', icon: 'users', desc: 'Peserta per kelas: status, progres, nilai pre-test dan post-test, sertifikat.', filters: ['period', 'entity'] },
  { id: 'eval_avg', label: 'Evaluasi Level 1 (Rata-rata)', icon: 'star', desc: 'Rata-rata Evaluasi Level 1 per kelas: materi, trainer, penyelenggaraan.', filters: ['period'] },
  { id: 'eval_detail', label: 'Evaluasi Level 1 (Detail)', icon: 'list', desc: 'Jawaban Evaluasi Level 1 setiap peserta.', filters: ['period', 'entity'] },
  { id: 'learning_hours', label: 'Learning Hour Pekerja', icon: 'clock', desc: 'Total Learning Hours per pegawai dalam periode.', filters: ['period', 'people'] },
  { id: 'certificates', label: 'Sertifikat Terbit', icon: 'certificate', desc: 'Sertifikat yang terbit dari kelas LMS beserta masa berlakunya.', filters: ['period', 'entity'] },
  { id: 'wallets', label: 'Wallet & Transaksi', icon: 'wallet', desc: 'Saldo wadah wallet dan riwayat transaksinya (e-statement).', filters: ['period'], adminOnly: true },
];

export async function getDownloadReports({ scope } = {}) {
  await wait(60);
  return clone(DOWNLOAD_REPORTS.filter((r) => !r.adminOnly || isAdmin(scope)));
}

const fmtDate = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '');

export function buildReport(db, scope, reportId, { from, to, entityId, nipps } = {}) {
  const today = dayjs().format('YYYY-MM-DD');
  const courses = scopedCourses(db, scope);
  const courseIds = new Set(courses.map((c) => c.id));
  const inRange = (d) => !!d && (!from || d >= from) && (!to || d <= to);
  const classes = (db.classes || []).filter((k) => courseIds.has(k.courseId) && !k.archived && (!from && !to ? true : inRange(k.startDate) || inRange(k.endDate) || (k.noEndDate && (!to || k.startDate <= to))));
  const courseOf = (k) => courses.find((c) => c.id === k.courseId);
  const ps = (k) => classParticipants(db, k, today).filter((p) => !entityId || p.entityId === entityId);
  const vendorName = (c) => (c?.organizerType === 'vendor' ? db.vendors.find((v) => v.id === c.vendorId)?.name || 'Vendor' : 'Corpu');

  switch (reportId) {
    case 'courses':
      return {
        head: ['Nama kursus', 'Kategori', 'Entitas pemilik', 'Penyelenggara', 'Tanggal terbit', 'Jumlah kelas', 'Total peserta', 'Rating'],
        rows: courses
          .filter((c) => (!from && !to) || inRange((c.publishedAt || '').slice(0, 10)) || classes.some((k) => k.courseId === c.id))
          .map((c) => {
            const ks = classes.filter((k) => k.courseId === c.id);
            return [c.title, catLabel(c), entityName(c.entityId), vendorName(c), fmtDate(c.publishedAt), ks.length, ks.reduce((s, k) => s + ps(k).length, 0), c.rating || '-'];
          }),
      };
    case 'classes':
      return {
        head: ['Kursus', 'Kelas', 'Batch', 'Metode', 'Tanggal mulai', 'Tanggal selesai', 'Kuota', 'Peserta', 'Lulus/selesai', 'Learning Hours', 'Metode pembayaran'],
        rows: classes.map((k) => {
          const p = ps(k);
          return [courseOf(k)?.title, k.name, k.batch || 1, METHODS[k.method]?.label || '-', fmtDate(k.startDate), k.noEndDate ? 'Selamanya' : fmtDate(k.endDate), k.quota, p.length, p.filter((x) => x.status === 'COMPLETED').length, Math.round(p.reduce((s, x) => s + x.learningHours, 0) * 10) / 10, { IW: 'Individual Wallet', CW: 'Corporate Wallet', GW: 'Group Wallet', EW: 'Entitas Wallet' }[k.paymentMethod] || 'Individual Wallet'];
        }),
      };
    case 'participants':
      return {
        head: ['Nama', 'NIPP', 'Entitas', 'Kursus', 'Kelas', 'Tanggal daftar', 'Status', 'Progres (%)', 'Pre-test', 'Post-test', 'Lulus', 'Learning Hours', 'Sertifikat'],
        rows: classes.flatMap((k) =>
          ps(k).map((p) => [p.name, p.nipp, entityName(p.entityId), courseOf(k)?.title, k.name, fmtDate(p.enrolledAt), p.status === 'COMPLETED' ? 'Selesai' : p.status === 'PENDING_APPROVAL' ? 'Menunggu persetujuan' : 'Berjalan', p.progress, p.preTest ?? '-', p.postTest ?? '-', p.passed === null ? '-' : p.passed ? 'Ya' : 'Tidak', p.learningHours, p.certificates.map((c) => CERT_TYPES[c]?.short).join(', ') || '-']),
        ),
      };
    case 'eval_avg':
      return {
        head: ['Kursus', 'Kelas', 'Responden', 'Materi', 'Trainer', 'Penyelenggaraan', 'Rata-rata'],
        rows: classes
          .map((k) => {
            const e = ps(k).filter((p) => p.l1);
            if (!e.length) return null;
            const m = avg(e.map((p) => p.l1.materi));
            const t = avg(e.map((p) => p.l1.trainer));
            const y = avg(e.map((p) => p.l1.penyelenggaraan));
            return [courseOf(k)?.title, k.name, e.length, m, t, y, avg([m, t, y])];
          })
          .filter(Boolean),
      };
    case 'eval_detail':
      return {
        head: ['Nama', 'NIPP', 'Entitas', 'Kursus', 'Kelas', 'Materi', 'Trainer', 'Penyelenggaraan', 'Rating'],
        rows: classes.flatMap((k) => ps(k).filter((p) => p.l1).map((p) => [p.name, p.nipp, entityName(p.entityId), courseOf(k)?.title, k.name, p.l1.materi, p.l1.trainer, p.l1.penyelenggaraan, p.rating ?? '-'])),
      };
    case 'learning_hours': {
      const map = new Map();
      classes.forEach((k) =>
        ps(k).forEach((p) => {
          if (nipps?.length && !nipps.includes(p.nipp)) return;
          const cur = map.get(p.nipp) || { name: p.name, nipp: p.nipp, entityId: p.entityId, classes: 0, completed: 0, hours: 0 };
          cur.classes += 1;
          cur.completed += p.status === 'COMPLETED' ? 1 : 0;
          cur.hours += p.learningHours;
          map.set(p.nipp, cur);
        }),
      );
      return {
        head: ['Nama', 'NIPP', 'Entitas', 'Jumlah kelas', 'Kelas selesai', 'Total Learning Hours'],
        rows: [...map.values()].sort((a, b) => b.hours - a.hours).map((r) => [r.name, r.nipp, entityName(r.entityId), r.classes, r.completed, Math.round(r.hours * 10) / 10]),
      };
    }
    case 'certificates':
      return {
        head: ['Nama', 'NIPP', 'Entitas', 'Kursus', 'Kelas', 'Jenis sertifikat', 'Tanggal terbit'],
        rows: classes.flatMap((k) =>
          ps(k).flatMap((p) => p.certificates.map((c) => [p.name, p.nipp, entityName(p.entityId), courseOf(k)?.title, k.name, CERT_TYPES[c]?.label, fmtDate(p.completedAt || k.endDate)])),
        ),
      };
    case 'wallets':
      if (!isAdmin(scope)) fail('Laporan wallet hanya untuk Admin Corpu.');
      return {
        head: ['Wallet', 'Jenis', 'Tanggal', 'Transaksi', 'Status', 'Jumlah (Rp)', 'Kursus', 'Kelas', 'Requester', 'Approver', 'Catatan'],
        rows: (db.lmsWallets || [])
          .filter((w) => inScope(scope, w.entityId))
          .flatMap((w) =>
            w.transactions
              .filter((t) => (!from && !to) || inRange(t.at.slice(0, 10)))
              .map((t) => [w.name, WALLET_TYPES[w.type]?.label, fmtDate(t.at), WALLET_TX_TYPES[t.type]?.label, WALLET_TX_STATUS[txStatus(t)]?.label, WALLET_TX_TYPES[t.type]?.sign * t.amount, t.courseTitle || '-', t.className || '-', t.requester || '-', t.approver || '-', t.note || '-']),
          ),
      };
    default:
      fail('Laporan tidak dikenal.');
  }
  return null;
}

// Menyusun data laporan dan mencatat riwayat unduhan.
export async function runDownload({ scope, reportId, filters = {}, format = 'xlsx' }) {
  await wait(250);
  let result;
  await mutate((db) => {
    result = buildReport(db, scope, reportId, filters);
    db.downloadLogs = db.downloadLogs || [];
    db.downloadLogs.unshift({
      id: uid('dl'),
      at: now(),
      by: actorName(scope),
      role: scope?.role,
      vendorId: scope?.vendorId || null,
      reportId,
      label: DOWNLOAD_REPORTS.find((r) => r.id === reportId)?.label,
      format,
      rows: result.rows.length,
      filters,
    });
    db.downloadLogs = db.downloadLogs.slice(0, 50);
  });
  return clone(result);
}

export async function getDownloadLogs({ scope } = {}) {
  await wait(60);
  const logs = loadDb().downloadLogs || [];
  return clone(logs.filter((l) => (scope?.kind === 'vendor' ? l.vendorId === scope.vendorId : l.role === scope?.role || isAdmin(scope))).slice(0, 20));
}
