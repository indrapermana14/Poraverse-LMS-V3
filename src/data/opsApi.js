// API modul pendukung: Manajemen Wallet, Manajemen Tanda Tangan, Learning
// Analytics, dan Download Management. Acuan perilaku: modul Wallet,
// SignatureManagement, Analytics, dan DownloadManager di lms-v2-frontend
// (ditulis ulang untuk prototype).
import { learner } from './learner';
import dayjs from 'dayjs';
import { notify } from './notify';
import { loadDb, mutate, uid } from './db';
import { PEOPLE, USERS, WALLET_ROLE_TEXT } from './seed';
import { RESPONDENT_DIRECTORY, SAMPLE_SIGNATURE_PIN, WALLET_ADMIN_ROLES, WALLET_TX_TYPES, WALLET_TYPES } from './seedExtra';
import { CERT_TYPES, METHODS, entityName, inScope, isPusatRole } from './rules';
import { iwPolicyView, rolloverIw } from './iwPolicy';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
const isAdmin = (scope) => scope?.kind === 'admin';
const actorName = (scope) => (scope?.kind === 'vendor' ? USERS.vendor?.name : USERS[scope?.role]?.name) || 'Admin Corpu';
// Wallet tidak menampilkan nama orang (catatan user 2026-11-18): pelaku = peran + entitas.
export const ADMIN_TITLE = { superadmin: 'Superadmin', crpu: 'Admin Corpu Pusat', entitas: 'Admin Corpu Entitas' };
const walletActor = (scope) => `${ADMIN_TITLE[scope?.role] || 'Admin Corpu'} · ${entityName(scope?.entityId || 'e0')}`;
export const walletAdminLabel = (a) => `${WALLET_ROLE_TEXT[a.role] || a.role} · ${a.name}`;

// ======================================================================
// Manajemen Wallet
// ======================================================================

export const PEOPLE_ALL = [...RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta')];

// Status transaksi: data lama tanpa status dianggap sudah disetujui.
export const txStatus = (t) => t.status || 'APPROVED';
export const WALLET_TX_STATUS = {
  PENDING: { label: 'Menunggu persetujuan', color: 'yellow' },
  APPROVED: { label: 'Disetujui', color: 'teal' },
  REJECTED: { label: 'Ditolak', color: 'red' },
  CANCELLED: { label: 'Dibatalkan', color: 'gray' },
};
// Saldo ditahan = pembayaran kelas yang menunggu persetujuan approver.
export const walletHeld = (w) => (w.transactions || []).filter((t) => t.type === 'DEBIT' && txStatus(t) === 'PENDING').reduce((s, t) => s + t.amount, 0);
export const walletAvailable = (w) => w.balance - walletHeld(w);

// Langkah persetujuan pembayaran kelas:
// - Corporate Wallet: disetujui Admin Corpu Pusat saja (tanpa GH/DH).
// - Group Wallet Kantor Pusat (entitas PT Pelabuhan Indonesia): langsung Admin Wallet
//   Corpu Pusat, tanpa GH/DH (MOM rapat 2026-12-01).
// - Group Wallet anak usaha: cukup salah satu approver (GH atau DH); tanpa approver → Admin Wallet.
const HO_ENTITY_ID = 'e0';
export const isHoGroupWallet = (w) => w?.type === 'GW' && w.entityId === HO_ENTITY_ID;
// Langkah yang hanya bisa diputuskan Admin Corpu Pusat.
export const PUSAT_STEPS = ['CORPU', 'HO'];
export function approvalSteps(w) {
  if (w.type === 'CW') return ['CORPU'];
  if (isHoGroupWallet(w)) return ['HO'];
  const has = (r) => (w.admins || []).some((a) => a.role === r);
  return has('GH') || has('DH') ? ['ANY'] : ['ADMIN'];
}
const STEP_LABEL = { GH: 'Approver GH', DH: 'Approver DH', ANY: 'Approver GH atau DH', ADMIN: 'Admin Wallet', CORPU: 'Admin Corpu Pusat', HO: 'Admin Wallet Corpu Pusat' };
const stepPeople = (w, step) =>
  PUSAT_STEPS.includes(step)
    ? [{ name: `${STEP_LABEL[step]} · ${entityName('e0')}`, role: step }]
    : (w.admins || []).filter((a) => (step === 'ANY' ? ['GH', 'DH'].includes(a.role) : a.role === step)).map((a) => ({ ...a, name: walletAdminLabel(a) }));
// Siapa yang dikabari pembayaran kelas menunggu: CW → Admin Corpu Pusat; GW →
// admin pemilik wallet, dengan nama approver GH/DH yang harus memutuskan.
// Prototype: GH/DH bukan akun login, Admin memutuskan atas namanya.
export function paymentNotice(w, step = approvalSteps(w)[0]) {
  const names = [...PUSAT_STEPS, 'ADMIN'].includes(step) ? [] : stepPeople(w, step).map((a) => a.name);
  return { to: PUSAT_STEPS.includes(step) ? 'admin:e0' : `admin:${w.entityId}`, approvers: names.length ? `${STEP_LABEL[step]}: ${names.join(', ')}` : STEP_LABEL[step] };
}
// Langkah Corpu Pusat hanya bisa diputuskan oleh Admin Corpu Pusat (bukan Entitas).
const canDecideStep = (scope, step) => isAdmin(scope) && (!PUSAT_STEPS.includes(step) || isPusatRole(scope.role));
function nextStep(w, t) {
  const steps = t.steps || approvalSteps(w);
  return steps[(t.approvals || []).length] || null;
}

function walletView(w) {
  const used = (w.transactions || []).filter((t) => t.type === 'DEBIT' && txStatus(t) === 'APPROVED').reduce((s, t) => s + t.amount, 0);
  const last = [...(w.transactions || [])].sort((a, b) => b.at.localeCompare(a.at))[0] || null;
  const held = walletHeld(w);
  return {
    ...w,
    entityName: entityName(w.entityId),
    typeLabel: WALLET_TYPES[w.type]?.label,
    used,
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
  return clone(list.map(walletView).sort((a, b) => (a.status === b.status ? a.name.localeCompare(b.name) : a.status === 'ACTIVE' ? -1 : 1)));
}

export async function getLmsWallet({ id }) {
  await wait();
  const w = (loadDb().lmsWallets || []).find((x) => x.id === id);
  if (!w) fail('Wallet tidak ditemukan.');
  return clone(walletView(w));
}

export async function getIndividualWallets({ scope } = {}) {
  await wait();
  const db = loadDb();
  const rows = PEOPLE_ALL.filter((p) => !isAdmin(scope) || inScope(scope, p.entityId)).map((p) => {
    const w = db.wallets?.[p.id] || {};
    const personal = w.personal?.balance ?? 0;
    // Terpakai dan hangus dihitung dari riwayat transaksi pada periode berjalan.
    const year = String(db.iwPolicy?.periodYear || dayjs().year());
    const tx = (db.walletTx || []).filter((t) => t.userId === p.id && t.wallet === 'personal');
    const spent = tx.filter((t) => t.action === 'reduction' && t.courseId && t.at.startsWith(year)).reduce((s, t) => s + t.amount, 0);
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
    individual: sum(people),
    containers: wallets.filter((w) => w.status === 'ACTIVE').length,
  };
}

// Corporate Wallet selalu milik entitas induk: PT Pelabuhan Indonesia (Persero).
export const CORPORATE_ENTITY_ID = 'e0';
export const walletEntityId = (w, fallback) => (w.type === 'CW' ? CORPORATE_ENTITY_ID : w.entityId || fallback);

// editing: saat mengubah wallet, saldo awal tidak diisi ulang (dikelola lewat top up).
export function walletProblems(w, editing = false) {
  const e = {};
  if (!String(w.name || '').trim()) e.name = 'Nama wallet tidak boleh kosong';
  if (!WALLET_TYPES[w.type]) e.type = 'Pilih jenis wallet';
  if (!w.ownerGroup) e.ownerGroup = 'Harus memilih satu group pemegang wallet';
  if (!(w.userGroups || []).length) e.userGroups = 'Harus memilih minimal satu group pengguna wallet';
  if (!editing && (w.initial === '' || w.initial === null || w.initial === undefined || Number(w.initial) < 0)) e.initial = 'Saldo awal tidak boleh kosong';
  if (!(w.admins || []).some((a) => a.role === 'ADMIN')) e.admins = 'Harus memilih minimal satu Admin Wallet';
  else if ((w.admins || []).some((a) => !a.entityId)) e.admins = 'Pilih entitas untuk setiap admin wallet';
  return e;
}

export async function createLmsWallet({ scope, wallet }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa membuat wallet.');
  if (wallet.type === 'CW' && !isPusatRole(scope.role)) fail('Corporate Wallet hanya bisa dibuat Admin Corpu Pusat.');
  const problems = walletProblems(wallet);
  if (Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    db.lmsWallets = db.lmsWallets || [];
    if (db.lmsWallets.some((w) => w.name.trim().toLowerCase() === wallet.name.trim().toLowerCase())) fail('Nama wallet sudah dipakai.');
    const at = now();
    const w = {
      id: uid('wl'),
      name: wallet.name.trim(),
      type: wallet.type,
      entityId: walletEntityId(wallet, scope.entityId),
      ownerGroup: wallet.ownerGroup,
      userGroups: wallet.userGroups,
      admins: wallet.admins,
      status: 'ACTIVE',
      createdAt: at,
      balance: Number(wallet.initial) || 0,
      transactions: [{ id: uid('wt'), at, type: 'INITIAL', amount: Number(wallet.initial) || 0, note: wallet.note || '', courseTitle: '', className: '', requester: walletActor(scope), approver: '' }],
    };
    db.lmsWallets.push(w);
    return w.id;
  });
}

// Ubah data wallet (nama, jenis, entitas, group, admin). Saldo diatur lewat top up.
export async function updateLmsWallet({ scope, id, wallet }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengubah wallet.');
  const problems = walletProblems(wallet, true);
  if (Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === id);
    if (!w) fail('Wallet tidak ditemukan.');
    if ((w.type === 'CW' || wallet.type === 'CW') && !isPusatRole(scope.role)) fail('Corporate Wallet hanya bisa diubah Admin Corpu Pusat.');
    if (db.lmsWallets.some((x) => x.id !== id && x.name.trim().toLowerCase() === wallet.name.trim().toLowerCase())) fail('Nama wallet sudah dipakai.');
    if (wallet.type !== w.type && w.transactions.some((t) => t.type === 'DEBIT')) fail('Jenis wallet tidak bisa diubah karena sudah dipakai membayar kelas.');
    Object.assign(w, {
      name: wallet.name.trim(),
      type: wallet.type,
      entityId: walletEntityId(wallet, w.entityId),
      ownerGroup: wallet.ownerGroup,
      userGroups: wallet.userGroups,
      admins: wallet.admins,
    });
    return w.id;
  });
}

export async function topUpLmsWallet({ scope, id, amount, note }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa menambah saldo.');
  if (!(Number(amount) > 0)) fail('Isi jumlah top up.');
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === id);
    if (!w) fail('Wallet tidak ditemukan.');
    if (w.status !== 'ACTIVE') fail('Wallet nonaktif tidak bisa ditambah saldonya.');
    w.balance += Number(amount);
    w.transactions.push({ id: uid('wt'), at: now(), type: 'TOPUP', amount: Number(amount), note: note || '', courseTitle: '', className: '', requester: walletActor(scope), approver: (() => { const a = w.admins.find((x) => x.role !== 'ADMIN'); return a ? walletAdminLabel(a) : ''; })() });
    notify(db, { category: 'WALLET', to: `admin:${w.entityId}`, title: 'Saldo wallet ditambahkan', subject: `${w.name} · Rp ${Number(amount).toLocaleString('id-ID')}`, from: walletActor(scope), link: '/crpu/wallet' });
    return w.balance;
  });
}

export async function setLmsWalletStatus({ scope, id, active }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengubah status wallet.');
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === id);
    if (!w) fail('Wallet tidak ditemukan.');
    w.status = active ? 'ACTIVE' : 'INACTIVE';
    notify(db, { category: 'WALLET', to: `admin:${w.entityId}`, title: active ? 'Wallet diaktifkan' : 'Wallet dinonaktifkan', subject: w.name, from: walletActor(scope), link: '/crpu/wallet' });
    return w.status;
  });
}

export async function updateLmsWalletAdmins({ scope, id, admins }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengubah admin wallet.');
  if (!(admins || []).some((a) => a.role === 'ADMIN')) fail('Harus ada minimal satu Admin Wallet.');
  return mutate((db) => {
    const w = (db.lmsWallets || []).find((x) => x.id === id);
    if (!w) fail('Wallet tidak ditemukan.');
    w.admins = admins;
    return true;
  });
}

// Ganti saldo Individual Wallet beberapa pegawai sekaligus.
export async function setIndividualBalances({ scope, userIds, balance }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengubah saldo pegawai.');
  if (!(userIds || []).length) fail('Pilih minimal satu pegawai.');
  if (!(Number(balance) >= 0)) fail('Isi saldo baru.');
  return mutate((db) => {
    db.wallets = db.wallets || {};
    db.walletTx = db.walletTx || [];
    userIds.forEach((id) => {
      db.wallets[id] = db.wallets[id] || {};
      const before = db.wallets[id].personal?.balance || 0;
      const diff = Number(balance) - before;
      db.wallets[id].personal = { label: 'Wallet pribadi', ...(db.wallets[id].personal || {}), balance: Number(balance) };
      // Penyesuaian dicatat supaya riwayat dan saldo berjalan tetap cocok.
      if (diff) db.walletTx.push({ id: uid('wt'), userId: id, wallet: 'personal', action: diff > 0 ? 'addition' : 'reduction', amount: Math.abs(diff), at: now(), note: 'Penyesuaian saldo oleh Admin Corpu' });
      if (diff) notify(db, { category: 'WALLET', to: id, title: 'Saldo Individual Wallet disesuaikan', subject: `Saldo sekarang Rp ${Number(balance).toLocaleString('id-ID')}`, from: 'Admin Corpu', link: '/belajar/perkembangan#individual-wallet' });
    });
    return userIds.length;
  });
}

// ---- Aturan saldo Individual Wallet (catatan user 2026-11-19) ----
export async function getIwPolicy() {
  await wait(60);
  return clone(iwPolicyView(loadDb()));
}

// Saldo awal berlaku untuk semua pegawai mulai reset berikutnya (1 Januari).
export async function setIwInitialBalance({ scope, amount }) {
  await wait();
  if (!isPusatRole(scope?.role)) fail('Saldo awal Individual Wallet hanya bisa diatur Admin Corpu Pusat atau Superadmin.');
  if (!(Number(amount) >= 0)) fail('Isi saldo awal.');
  return mutate((db) => {
    const p = db.iwPolicy;
    p.initialBalance = Number(amount);
    p.history = [...(p.history || []), { at: now(), amount: Number(amount), by: ADMIN_TITLE[scope.role] || 'Admin Corpu Pusat', note: `Berlaku mulai ${p.periodYear + 1}` }];
    return clone(iwPolicyView(db));
  });
}

// Simulasi pergantian tahun (prototype): menjalankan reset 1 Januari sekarang.
export async function simulateIwRollover({ scope }) {
  await wait();
  if (!isPusatRole(scope?.role)) fail('Hanya Admin Corpu Pusat atau Superadmin.');
  return mutate((db) => {
    const year = db.iwPolicy.periodYear + 1;
    rolloverIw(db, year, now());
    return year;
  });
}

// Dipakai saat kelas terbit (atau wallet pembayar diganti): buat permintaan
// pembayaran sebesar Harga Vendor yang MENAHAN saldo sampai approver menyetujui.
// Melempar error bila wallet tidak aktif atau saldo tersedia kurang.
export function chargeClassWallet(db, cls, courseTitle, actor) {
  if (!['CW', 'GW'].includes(cls.paymentMethod)) return null;
  const w = (db.lmsWallets || []).find((x) => x.id === cls.walletId);
  if (!w) fail(`Pilih wallet pembayar untuk kelas ${cls.name || ''}.`.replace(' .', '.'));
  if (w.status !== 'ACTIVE') fail(`Wallet "${w.name}" nonaktif.`);
  if (w.type !== cls.paymentMethod) fail(`Wallet "${w.name}" bukan ${WALLET_TYPES[cls.paymentMethod].label}.`);
  const amount = Number(cls.priceVendor) || 0;
  if (amount > walletAvailable(w)) fail(`Saldo tersedia "${w.name}" tidak cukup untuk Harga Vendor kelas ${cls.name} (kurang Rp ${(amount - walletAvailable(w)).toLocaleString('id-ID')}).`);
  if (!amount) {
    cls.walletPayment = { walletId: w.id, txId: null, status: 'PAID', amount: 0 };
    return w.id;
  }
  const t = {
    id: uid('wt'),
    at: now(),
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
            canDecide: canDecideStep(scope, step),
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
    if (!canDecideStep(scope, step)) fail('Pembayaran dari Corporate Wallet hanya bisa diputuskan Admin Corpu Pusat.');
    const people = stepPeople(w, step);
    const who = people.find((p) => p.name === approverName) || people[0] || { name: walletActor(scope), role: 'ADMIN' };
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

export { WALLET_ADMIN_ROLES, WALLET_TX_TYPES };

// ======================================================================
// Manajemen Tanda Tangan
// ======================================================================

const sigView = (s) => {
  const { pin, ...rest } = s;
  return { ...rest, pinSet: !!pin, entityName: entityName(s.entityId) };
};

export async function getSignatures({ scope, activeOnly = false } = {}) {
  await wait();
  const list = (loadDb().signatures || []).filter((s) => {
    if (activeOnly) return s.status === 'ACTIVE';
    return isAdmin(scope) ? inScope(scope, s.entityId) : s.status === 'ACTIVE';
  });
  return clone(list.map(sigView).sort((a, b) => a.name.localeCompare(b.name)));
}

// keepPin: saat mengubah tanda tangan yang sudah punya PIN, PIN boleh dikosongkan.
export function signatureProblems(s, method, keepPin = false) {
  const e = {};
  if (!String(s.name || '').trim()) e.name = 'Pilih atau isi pemilik tanda tangan';
  if (!String(s.title || '').trim()) e.title = 'Isi jabatan';
  if (method !== 'invite' && !s.image) e.image = 'Unggah atau gambar tanda tangan';
  if (method !== 'invite' && !(keepPin && !s.pin) && !/^\d{6}$/.test(String(s.pin || ''))) e.pin = 'PIN harus 6 angka';
  if (method === 'invite' && !s.ownerId) e.ownerId = 'Undangan hanya bisa untuk pegawai yang terdaftar';
  return e;
}

export async function saveSignature({ scope, signature, method }) {
  await wait();
  if (!isAdmin(scope)) fail('Hanya Admin Corpu yang bisa mengelola tanda tangan.');
  const existing = signature.id ? (loadDb().signatures || []).find((x) => x.id === signature.id) : null;
  const problems = signatureProblems(signature, method, !!existing?.pin);
  if (Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    db.signatures = db.signatures || [];
    const at = now();
    const actor = actorName(scope);
    let s = signature.id ? db.signatures.find((x) => x.id === signature.id) : null;
    if (!s) {
      s = { id: uid('sg'), history: [], entityId: signature.entityId || scope.entityId, createdAt: at };
      db.signatures.push(s);
    }
    Object.assign(s, {
      ownerId: signature.ownerId || null,
      name: signature.name.trim(),
      nipp: signature.nipp || '',
      title: signature.title.trim(),
      heading: signature.heading || '',
      updatedAt: at,
    });
    if (method === 'invite') {
      s.status = 'INVITED';
      s.invitedAt = at;
      s.history.unshift({ at, actor, action: 'Pemilik diundang untuk mengisi tanda tangan dan PIN' });
      if (s.ownerId) notify(db, { category: 'TANDA_TANGAN', to: s.ownerId, title: 'Anda diundang mengisi tanda tangan', subject: s.title, from: actor, link: '/belajar/tanda-tangan' });
    } else {
      const changedImage = s.image !== signature.image;
      s.image = signature.image;
      if (signature.pin) s.pin = String(signature.pin);
      s.status = 'ACTIVE';
      s.history.unshift({ at, actor, action: changedImage ? 'Tanda tangan diperbarui dan PIN diatur' : 'Data penandatangan diperbarui' });
    }
    return s.id;
  });
}

export async function reinviteSignature({ scope, id }) {
  await wait();
  return mutate((db) => {
    const s = (db.signatures || []).find((x) => x.id === id);
    if (!s) fail('Tanda tangan tidak ditemukan.');
    s.invitedAt = now();
    s.history.unshift({ at: s.invitedAt, actor: actorName(scope), action: 'Undangan dikirim ulang' });
    if (s.ownerId) notify(db, { category: 'TANDA_TANGAN', to: s.ownerId, title: 'Undangan tanda tangan dikirim ulang', subject: s.title, from: actorName(scope), link: '/belajar/tanda-tangan' });
    return s.invitedAt;
  });
}

export async function setSignatureStatus({ scope, id, active }) {
  await wait();
  return mutate((db) => {
    const s = (db.signatures || []).find((x) => x.id === id);
    if (!s) fail('Tanda tangan tidak ditemukan.');
    if (active && (!s.image || !s.pin)) fail('Tanda tangan belum lengkap; pemilik belum mengisi tanda tangan dan PIN.');
    s.status = active ? 'ACTIVE' : 'INACTIVE';
    s.history.unshift({ at: now(), actor: actorName(scope), action: active ? 'Diaktifkan kembali' : 'Dinonaktifkan' });
    return s.status;
  });
}

export async function getMySignature({ userId = learner().id } = {}) {
  await wait();
  const s = (loadDb().signatures || []).find((x) => x.ownerId === userId);
  return s ? clone(sigView(s)) : null;
}

export async function completeMySignature({ userId = learner().id, image, pin }) {
  await wait();
  if (!image) fail('Unggah atau gambar tanda tangan Anda.');
  if (!/^\d{6}$/.test(String(pin || ''))) fail('PIN harus 6 angka.');
  return mutate((db) => {
    const s = (db.signatures || []).find((x) => x.ownerId === userId);
    if (!s) fail('Anda belum diundang untuk menambahkan tanda tangan.');
    s.image = image;
    s.pin = String(pin);
    s.status = 'ACTIVE';
    s.updatedAt = now();
    s.history.unshift({ at: s.updatedAt, actor: s.name, action: 'Pemilik mengisi tanda tangan dan membuat PIN' });
    notify(db, { category: 'TANDA_TANGAN', to: `admin:${s.entityId}`, title: 'Tanda tangan sudah diisi pemilik', subject: s.name, link: '/crpu/tanda-tangan' });
    return s.id;
  });
}

// PIN pemilik diminta saat tanda tangan dipakai di template sertifikat.
export async function verifySignaturePin({ id, pin }) {
  await wait(80);
  const s = (loadDb().signatures || []).find((x) => x.id === id);
  if (!s) fail('Tanda tangan tidak ditemukan.');
  if (s.status !== 'ACTIVE') fail('Tanda tangan tidak aktif.');
  if (String(pin) !== String(s.pin)) fail('PIN tidak sesuai.');
  return clone(sigView(s));
}

export { SAMPLE_SIGNATURE_PIN };

// ======================================================================
// Data peserta per kelas (nyata + contoh) untuk analytics dan unduhan
// ======================================================================

const EXTRA_NAMES = [
  'Ahmad Fauzi', 'Siti Aminah', 'Budi Santoso', 'Rina Wulandari', 'Dimas Prakoso', 'Lestari Handayani', 'Fajar Nugroho', 'Intan Permata',
  'Yoga Pratama', 'Ayu Kartika', 'Hendri Gunawan', 'Putri Ramadhani', 'Eko Saputro', 'Nadia Safitri', 'Rudi Hartono', 'Wulan Puspita',
  'Arif Rahman', 'Dian Pertiwi', 'Taufik Hidayat', 'Maya Anggraini', 'Bayu Setiawan', 'Citra Lestari', 'Agus Salim', 'Fitri Handayani',
];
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
        postTest: e.progress?.postTest?.score ?? null,
        passed: e.progress?.postTest?.passed ?? null,
        learningHours: Math.round(((e.learningSeconds || 0) / 3600) * 10) / 10,
        l1: e.progress?.evaluation?.l1 || null,
        rating: e.progress?.evaluation?.rating ?? null,
        certificates: (e.certificates || []).map((c) => c.type),
      };
    });
  const need = Math.max(0, (Number(k.seatsTaken) || 0) - real.length);
  const phase = classPhase(k, today);
  const minutes = classMinutes(k);
  const sample = Array.from({ length: need }, (_, i) => {
    const s = `${k.id}:${i}`;
    const name = EXTRA_NAMES[(hash(s) + i) % EXTRA_NAMES.length];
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
      nipp: String(110000 + (hash(s) % 9999)),
      entityId: ENTITY_POOL[hash(`${s}h`) % ENTITY_POOL.length],
      status: completed ? 'COMPLETED' : 'ONGOING',
      enrolledAt: dayjs(start).subtract(3 + (hash(s) % 20), 'day').format('YYYY-MM-DD'),
      completedAt: completed ? k.endDate || start : '',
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
          return [courseOf(k)?.title, k.name, k.batch || 1, METHODS[k.method]?.label || '-', fmtDate(k.startDate), k.noEndDate ? 'Selamanya' : fmtDate(k.endDate), k.quota, p.length, p.filter((x) => x.status === 'COMPLETED').length, Math.round(p.reduce((s, x) => s + x.learningHours, 0) * 10) / 10, { IW: 'Individual Wallet', CW: 'Corporate Wallet', GW: 'Group Wallet' }[k.paymentMethod] || 'Individual Wallet'];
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
export async function runDownload({ scope, reportId, filters = {}, format = 'csv' }) {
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
