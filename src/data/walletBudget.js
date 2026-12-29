// Anggaran pembelajaran tahunan, log audit, dan data analitik Manajemen Wallet
// (catatan user 2026-12-07).
// - Admin Corpu Pusat menyetel anggaran sekali setahun: Individual Wallet
//   dihitung dulu (nominal per orang × jumlah pegawai penerima), sisanya dibagi ke
//   Corporate Wallet dan Group Wallet (bawaan 50/50). Bagian Group Wallet
//   dibagi rata ke setiap group dan anak perusahaan, lalu boleh dikoreksi.
// - Jatah wallet = jumlah transaksi non-pemakaian pada tahun anggaran; jadi
//   tambah, kurangi, dan pindah saldo langsung mengubah bagian "belum dibagi".
// - Pergantian tahun: sisa saldo Corporate/Group Wallet ditutup (yang ditahan
//   untuk kelas terbit tidak ikut), lalu diisi alokasi tahun baru.
// - Sejak 2026-12-15: Group Wallet hanya untuk grup di PT Pelabuhan Indonesia
//   (Persero). Anak perusahaan memakai Entitas Wallet, terpisah dari anggaran
//   yang disetel Pusat dan tanpa batas anggaran: yang dijaga laporan saldo
//   masuk dan keluarnya (`entityWalletRows`).
// Berkas ini tidak mengimpor db.js supaya bisa dipakai upgradeDb di seed.js.
import dayjs from 'dayjs';
import { ENTITIES } from './seed';
import { HO_GROUPS, TARGET_GROUPS } from './classOptions';
import { RESPONDENT_DIRECTORY, WALLET_TX_TYPES, WALLET_TYPES, buildLmsWallets } from './seedExtra';
import { rolloverIw } from './iwPolicy';
import { closingNow } from './bookClosing';
import { supervisorOf } from './eval3Data';

export const HO_ENTITY = 'e0';
export const PUSAT_ACTOR = 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)';
export const SYSTEM_ACTOR = 'Sistem';
export const DEFAULT_CW_PCT = 50;

let seq = 0;
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-b${(seq += 1)}`;
const N = (v) => Number(v) || 0;
const rp = (v) => `Rp ${N(v).toLocaleString('id-ID')}`;
// Persen dengan paling banyak satu angka desimal: 50, 37,5.
export const pctText = (v) => N(v).toLocaleString('id-ID', { maximumFractionDigits: 1 });
// Bagian Corporate dan Group Wallet, sesuai cara mengisinya (persen atau nominal).
export const shareText = (b) => (b.cwMode === 'AMOUNT' ? `CW ${rp(b.cw)} / GW sisanya` : `CW ${pctText(b.cwPct)}% / GW ${pctText(100 - N(b.cwPct))}%`);
const people = () => RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta');
const entName = (id) => ENTITIES.find((e) => e.id === id)?.name || '-';
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

// ---------- Saldo dan tahun anggaran ----------
// Status transaksi: data lama tanpa status dianggap sudah disetujui.
export const txStatus = (t) => t.status || 'APPROVED';
// Saldo ditahan = pembayaran kelas yang menunggu persetujuan approver.
export const walletHeld = (w) => (w.transactions || []).filter((t) => t.type === 'DEBIT' && txStatus(t) === 'PENDING').reduce((s, t) => s + t.amount, 0);
export const walletAvailable = (w) => w.balance - walletHeld(w);

export const budgetYear = (db) => db.iwPolicy?.periodYear || dayjs().year();
// Transaksi baru membawa tahun anggarannya; data lama memakai tahun tanggalnya.
export const txYear = (t) => t.year || Number(String(t.at || '').slice(0, 4));
const signOf = (t) => WALLET_TX_TYPES[t.type]?.sign || 0;
const isAllocTx = (t) => !['DEBIT', 'REFUND', 'CLOSE'].includes(t.type);

// Jatah wallet pada satu tahun: saldo awal, alokasi, tambah/kurang, dan pindahan.
export const walletAllocated = (w, year) => (w.transactions || []).filter((t) => isAllocTx(t) && txYear(t) === year).reduce((s, t) => s + signOf(t) * t.amount, 0);
// Saldo masuk (saldo awal, alokasi, tambah, pindahan masuk) dan saldo keluar
// (pengurangan, pindahan keluar) di luar pembayaran kelas; jatah = masuk - keluar.
const allocSum = (w, year, sign) => (w.transactions || []).filter((t) => isAllocTx(t) && txYear(t) === year && signOf(t) === sign).reduce((s, t) => s + t.amount, 0);
export const walletIn = (w, year) => allocSum(w, year, 1);
export const walletOut = (w, year) => allocSum(w, year, -1);
export const walletUsed = (w, year) =>
  (w.transactions || [])
    .filter((t) => txYear(t) === year && ((t.type === 'DEBIT' && txStatus(t) === 'APPROVED') || t.type === 'REFUND'))
    .reduce((s, t) => s + (t.type === 'DEBIT' ? t.amount : -t.amount), 0);

const personalTx = (db, userId) => (db.walletTx || []).filter((t) => t.wallet === 'personal' && (!userId || t.userId === userId));
// Pemakaian Individual Wallet = pembelian kursus dikurangi pengembalian.
export const iwUsedOf = (db, userId, year) =>
  personalTx(db, userId)
    .filter((t) => t.courseId && txYear(t) === year && ['reduction', 'addition'].includes(t.action))
    .reduce((s, t) => s + (t.action === 'reduction' ? t.amount : -t.amount), 0);

export const budgetOf = (db, year = budgetYear(db)) => (db.walletBudgets || []).find((b) => b.year === year) || null;
// Penerima Individual Wallet dipilih per NIPP saat menyetel anggaran (catatan user
// 2026-12-15). Anggaran lama tanpa daftar penerima: semua pegawai. Anggaran tahun itu
// belum disetel: belum ada penerima.
export const iwRecipientIds = (db, year = budgetYear(db)) => {
  const b = budgetOf(db, year);
  return b ? b.iwRecipients || people().map((p) => p.id) : [];
};
// Daftar NIPP dari baris berkas Excel unggahan: NIPP di kolom pertama, baris judul dilewati.
export function parseNippList(rows, staff) {
  const cells = (rows || []).map((r) => String(r?.[0] ?? '').trim()).filter((c) => c && !/^nipp$/i.test(c));
  const ids = [];
  const unknown = [];
  [...new Set(cells)].forEach((c) => {
    const p = staff.find((x) => String(x.nipp) === c);
    if (p) ids.push(p.id);
    else unknown.push(c);
  });
  return { ids, unknown };
}

// ---------- Log audit (perubahan data yang tidak tercatat di riwayat transaksi) ----------
export function logAudit(db, entry) {
  db.walletAudit = db.walletAudit || [];
  db.walletAudit.push({ id: uid('wa'), at: dayjs().format('YYYY-MM-DDTHH:mm:ss'), year: budgetYear(db), actor: PUSAT_ACTOR, entityId: HO_ENTITY, walletType: null, walletId: null, walletName: '', note: '', ...entry });
}

function pushTx(w, t) {
  w.transactions.push({ id: uid('wt'), note: '', courseTitle: '', className: '', requester: PUSAT_ACTOR, approver: '', ...t });
  w.balance += signOf(t) * t.amount;
}

// ---------- Penerima bagian Group Wallet ----------
// Sejak 2026-12-15 penerimanya hanya Group di Kantor Pusat (HO_GROUPS).
// Satu Group Wallet per group di PT Pelabuhan Indonesia (Kantor Pusat dan
// Regional). Group Wallet lain yang sudah ada tampil sebagai baris tambahan.
// Anak perusahaan tidak menerima bagian: mereka memakai Entitas Wallet.
export function gwRecipients(db) {
  const year = budgetYear(db);
  const wallets = (db.lmsWallets || []).filter((w) => w.type === 'GW' && w.status === 'ACTIVE');
  const taken = new Set();
  const pick = (test) => {
    const w = wallets.find((x) => !taken.has(x.id) && test(x));
    if (w) taken.add(w.id);
    return w || null;
  };
  const row = (key, kind, label, entityId, group, w, fallback) => ({
    key,
    kind,
    label,
    entityId,
    group,
    walletId: w?.id || null,
    walletName: w?.name || fallback,
    allocated: w ? walletAllocated(w, year) : 0,
    available: w ? walletAvailable(w) : 0,
    balance: w?.balance || 0,
  });
  const rows = [
    // Wallet group dikenali dari group pemegangnya, apa pun entitas pencatatnya.
    ...HO_GROUPS.map((g) => row(`g:${g.value}`, 'GROUP', g.value, HO_ENTITY, g.value, pick((x) => x.ownerGroup === g.value), defaultWalletName('GW', HO_ENTITY, g.value))),
  ];
  wallets.filter((w) => !taken.has(w.id)).forEach((w) => rows.push(row(`w:${w.id}`, 'EXTRA', w.name, w.entityId, w.ownerGroup, w, w.name)));
  return rows;
}

// Data yang dibutuhkan form Setel anggaran (dipakai layar dan API yang sama).
export function budgetContext(db) {
  const year = budgetYear(db);
  const b = budgetOf(db, year);
  const recipients = gwRecipients(db);
  const inRows = new Set(recipients.map((r) => r.walletId).filter(Boolean));
  const all = db.lmsWallets || [];
  return {
    year,
    iwExtra: b?.iwExtra || 0,
    staff: people().map((p) => ({ id: p.id, nipp: p.nipp, name: p.name, entityName: entName(p.entityId) })),
    iwRecipients: iwRecipientIds(db, year),
    cwWallets: all.filter((w) => w.type === 'CW' && w.status === 'ACTIVE').map((w) => ({ id: w.id, name: w.name, allocated: walletAllocated(w, year), available: walletAvailable(w) })),
    cwAllocated: all.filter((w) => w.type === 'CW').reduce((s, w) => s + walletAllocated(w, year), 0),
    recipients,
    gwOtherAllocated: all.filter((w) => w.type === 'GW' && !inRows.has(w.id)).reduce((s, w) => s + walletAllocated(w, year), 0),
  };
}

export const evenSplit = (amount, count) => (count > 0 && amount > 0 ? Math.floor(amount / count) : 0);

// Hitungan pembagian dari isian form. input.gw = { [key penerima]: nominal }.
export function draftBudget(ctx, input) {
  const total = N(input.total);
  const per = N(input.iwPerPerson);
  const known = new Set(ctx.staff.map((p) => p.id));
  const recipients = [...new Set(input.iwRecipients || [])].filter((id) => known.has(id));
  const head = recipients.length;
  // Pegawai yang baru dipilih dan yang tidak lagi dipilih.
  const joined = recipients.filter((id) => !ctx.iwRecipients.includes(id));
  const left = ctx.iwRecipients.filter((id) => !recipients.includes(id));
  const mode = input.cwMode === 'AMOUNT' ? 'AMOUNT' : 'PCT';
  const iw = per * head;
  const rest = Math.max(0, total - iw);
  // Bagian Corporate Wallet diisi dalam persen dari sisa, atau langsung nominal rupiah.
  const cwAmount = Math.max(0, Math.floor(N(input.cwAmount)));
  const cw = mode === 'AMOUNT' ? Math.min(cwAmount, rest) : Math.floor((rest * Math.min(100, Math.max(0, N(input.cwPct)))) / 100);
  const pct = mode === 'AMOUNT' ? (rest > 0 ? Math.round((cw / rest) * 1000) / 10 : 0) : Math.min(100, Math.max(0, N(input.cwPct)));
  const gw = rest - cw;
  const rows = ctx.recipients.map((r) => {
    const amount = N(input.gw?.[r.key]);
    const before = r.allocated;
    const min = Math.max(0, r.allocated - r.available);
    return { ...r, amount, before, min, delta: amount - before, error: amount < min ? `Paling sedikit ${rp(min)} karena sudah terpakai atau ditahan` : null };
  });
  const gwSum = rows.reduce((s, r) => s + r.amount, 0);
  const cwWallet = ctx.cwWallets.find((w) => w.id === input.cwWalletId) || ctx.cwWallets[0] || null;
  const cwBefore = ctx.cwAllocated;
  const cwMin = cwWallet ? Math.max(0, cwBefore - cwWallet.available) : 0;
  const iwExtra = ctx.iwExtra;
  const gwOther = ctx.gwOtherAllocated;
  const unallocated = total - iw - iwExtra - cw - gwSum - gwOther;
  const errors = [];
  if (!(total > 0)) errors.push('Isi total anggaran.');
  if (!(head >= 1)) errors.push('Pilih minimal satu pegawai penerima Individual Wallet.');
  if (total > 0 && iw > total) errors.push(`Individual Wallet (${rp(iw)}) melebihi total anggaran.`);
  if (mode === 'AMOUNT' && cwAmount > rest && !(iw > total)) errors.push(`Bagian Corporate Wallet (${rp(cwAmount)}) melebihi sisa anggaran setelah Individual Wallet (${rp(rest)}).`);
  if (gwSum > gw) errors.push(`Pembagian Group Wallet lebih ${rp(gwSum - gw)} dari bagiannya.`);
  if (rows.some((r) => r.error)) errors.push('Ada jatah Group Wallet yang lebih kecil dari saldo yang sudah terpakai atau ditahan.');
  if (cw < cwMin) errors.push(`Bagian Corporate Wallet paling sedikit ${rp(cwMin)} karena sudah terpakai atau ditahan.`);
  if (!errors.length && unallocated < 0) errors.push(`Pembagian melebihi total anggaran sebesar ${rp(-unallocated)}.`);
  return { total, per, head, recipients, joined, left, mode, pct, iw, rest, cw, gw, rows, gwSum, gwLeft: gw - gwSum, cwWallet, cwBefore, cwMin, iwExtra, gwOther, unallocated, errors };
}

// ---------- Ringkasan anggaran ----------
export function budgetSummary(db, scope = null) {
  const year = budgetYear(db);
  const b = budgetOf(db, year);
  const pusatView = !scope?.entityIds || scope.entityIds.includes(HO_ENTITY);
  const inScope = (entityId) => pusatView || scope.entityIds.includes(entityId);
  // Entitas Wallet punya anggaran sendiri per entitas, jadi tidak ikut dihitung di sini.
  const wallets = (db.lmsWallets || []).filter((w) => w.type !== 'EW' && inScope(w.entityId));
  const staff = people().filter((p) => inScope(p.entityId));
  const sumBy = (type, fn) => wallets.filter((w) => w.type === type).reduce((s, w) => s + fn(w), 0);
  const per = b?.iwPerPerson ?? db.iwPolicy?.initialBalance ?? 0;
  const recipients = iwRecipientIds(db, year);
  const staffIw = staff.filter((p) => recipients.includes(p.id)).length;
  const alloc = {
    // Cakupan entitas: saldo masuk bersih dari riwayat (saldo awal, top up, koreksi), supaya sisa cocok dengan saldo pegawai.
    iw: pusatView ? per * (b?.headcount || staffIw) + (b?.iwExtra || 0) : staff.reduce((s, p) => s + personalTx(db, p.id).filter((t) => !t.courseId && txYear(t) === year).reduce((x, t) => x + (t.action === 'addition' ? t.amount : -t.amount), 0), 0),
    cw: sumBy('CW', (w) => walletAllocated(w, year)),
    gw: sumBy('GW', (w) => walletAllocated(w, year)),
  };
  const used = {
    iw: staff.reduce((s, p) => s + iwUsedOf(db, p.id, year), 0),
    cw: sumBy('CW', (w) => walletUsed(w, year)),
    gw: sumBy('GW', (w) => walletUsed(w, year)),
  };
  used.total = used.iw + used.cw + used.gw;
  const held = wallets.reduce((s, w) => s + walletHeld(w), 0);
  const allocated = alloc.iw + alloc.cw + alloc.gw;
  const total = pusatView ? b?.total || 0 : allocated;
  return {
    year,
    scoped: !pusatView,
    exists: !!b,
    total,
    iwPerPerson: per,
    headcount: pusatView ? b?.headcount || staffIw : staffIw,
    cwPct: b?.cwPct ?? DEFAULT_CW_PCT,
    cwMode: b?.cwMode || 'PCT',
    cw: b?.cw ?? 0,
    cwWalletId: b?.cwWalletId || null,
    source: b?.source || null,
    setAt: b?.setAt || null,
    setBy: b?.setBy || null,
    alloc,
    allocated,
    unallocated: total - allocated,
    used,
    held,
    remaining: total - used.total - held,
    gwCount: wallets.filter((w) => w.type === 'GW' && w.status === 'ACTIVE').length,
  };
}

// ---------- Menerapkan anggaran ----------
function newWallet(db, { type, entityId, ownerGroup, at, actor }) {
  const name = defaultWalletName(type, entityId, ownerGroup);
  let unique = name;
  for (let i = 2; db.lmsWallets.some((w) => w.name.trim().toLowerCase() === unique.toLowerCase()); i += 1) unique = `${name} (${i})`;
  const w = {
    id: uid('wl'),
    name: unique,
    type,
    entityId,
    ownerGroup,
    userGroups: [ownerGroup],
    status: 'ACTIVE',
    createdAt: at,
    auto: true,
    balance: 0,
    transactions: [],
  };
  db.lmsWallets.push(w);
  logAudit(db, { at, actor, kind: 'DATA', action: 'Wallet dibuat otomatis', walletId: w.id, walletName: w.name, walletType: type, entityId, note: 'Dibuat saat anggaran diterapkan' });
  return w;
}

// Isi jatah wallet tahun `year`. Mengembalikan wallet yang saldonya berubah.
function allocateWallets(db, { year, cw, cwWalletId, gw }, { at, actor, fresh }) {
  db.lmsWallets = db.lmsWallets || [];
  const changed = [];
  const move = (w, target, before) => {
    const delta = target - before;
    if (!delta) return;
    if (delta > 0) pushTx(w, { at, year, type: 'ALLOC', amount: delta, note: `Alokasi anggaran ${year}`, requester: actor });
    else pushTx(w, { at, year, type: 'REDUCE', amount: -delta, note: `Penyesuaian anggaran ${year}`, requester: actor });
    changed.push({ id: w.id, name: w.name, entityId: w.entityId, delta });
  };
  const cwActive = db.lmsWallets.filter((w) => w.type === 'CW' && w.status === 'ACTIVE');
  let cwWallet = cwActive.find((w) => w.id === cwWalletId) || cwActive[0] || null;
  if (!cwWallet && cw > 0) cwWallet = newWallet(db, { type: 'CW', entityId: HO_ENTITY, ownerGroup: 'Kantor Pusat', at, actor });
  if (cwWallet) {
    // Bagian Corporate Wallet berlaku untuk semua Corporate Wallet; selisihnya masuk wallet terpilih.
    const others = fresh ? 0 : db.lmsWallets.filter((w) => w.type === 'CW' && w.id !== cwWallet.id).reduce((s, w) => s + walletAllocated(w, year), 0);
    move(cwWallet, cw - others, fresh ? 0 : walletAllocated(cwWallet, year));
  }
  const recipients = gwRecipients(db);
  (gw || []).forEach((g) => {
    const r = recipients.find((x) => x.key === g.key);
    let w = db.lmsWallets.find((x) => x.id === (r?.walletId || g.walletId) && x.type === 'GW') || null;
    if (!w && N(g.amount) > 0 && r) w = newWallet(db, { type: 'GW', entityId: r.entityId, ownerGroup: r.group, at, actor });
    if (w) move(w, N(g.amount), fresh ? 0 : walletAllocated(w, year));
  });
  return { changed, cwWalletId: cwWallet?.id || null };
}

// Nominal per orang berubah di tengah tahun: selisihnya langsung ditambahkan
// atau dikurangi dari saldo setiap pegawai penerima; saldo tidak pernah minus.
export function shiftIwPerPerson(db, to, { at, actor, note }) {
  const policy = db.iwPolicy;
  const from = policy.initialBalance;
  const delta = N(to) - from;
  if (!delta) return 0;
  db.wallets = db.wallets || {};
  db.walletTx = db.walletTx || [];
  const ids = iwRecipientIds(db);
  people()
    .filter((p) => ids.includes(p.id))
    .forEach((p) => {
      db.wallets[p.id] = db.wallets[p.id] || {};
      const w = (db.wallets[p.id].personal = { label: 'Individual Wallet', balance: 0, ...(db.wallets[p.id].personal || {}) });
      const change = delta > 0 ? delta : -Math.min(w.balance, -delta);
      if (!change) return;
      w.balance += change;
      db.walletTx.push({ id: uid('wt'), userId: p.id, wallet: 'personal', action: change > 0 ? 'addition' : 'reduction', amount: Math.abs(change), at, year: policy.periodYear, note: `Nominal per orang ${rp(from)} → ${rp(to)}`, kind: 'POLICY', by: actor });
    });
  policy.initialBalance = N(to);
  policy.history = [...(policy.history || []), { at, amount: N(to), by: actor.split(' · ')[0], note: note || 'Berlaku langsung' }];
  logAudit(db, { at, actor, kind: 'DATA', action: 'Nominal Individual Wallet per orang diubah', walletType: 'IW', walletName: 'Individual Wallet (semua pegawai)', before: from, after: N(to), note: note || '' });
  return delta;
}

// Penerima berubah di tengah tahun: pegawai yang baru dipilih menerima nominal per
// orang dikurangi pemakaiannya tahun ini; sisa saldo pegawai yang tidak lagi dipilih ditarik.
function shiftIwRecipients(db, d, { at, actor, year }) {
  if (!d.joined.length && !d.left.length) return;
  db.wallets = db.wallets || {};
  db.walletTx = db.walletTx || [];
  const tx = (id, action, amount, note) => {
    if (!(amount > 0)) return;
    db.wallets[id] = db.wallets[id] || {};
    const w = (db.wallets[id].personal = { label: 'Individual Wallet', balance: 0, ...(db.wallets[id].personal || {}) });
    w.balance += action === 'addition' ? amount : -amount;
    db.walletTx.push({ id: uid('wt'), userId: id, wallet: 'personal', action, amount, at, year, note, kind: 'POLICY', by: actor });
  };
  d.joined.forEach((id) => tx(id, 'addition', d.per - iwUsedOf(db, id, year), `Saldo awal ${year}`));
  d.left.forEach((id) => tx(id, 'reduction', db.wallets[id]?.personal?.balance, 'Tidak lagi menerima Individual Wallet'));
  logAudit(db, { at, actor, kind: 'DATA', action: 'Penerima Individual Wallet diubah', walletType: 'IW', walletName: 'Individual Wallet', before: `${d.head - d.joined.length + d.left.length} orang`, after: `${d.head} orang`, note: `${d.joined.length} ditambahkan, ${d.left.length} dikeluarkan` });
}

const settingsText = (b) => `Total ${rp(b.total)} · IW ${rp(b.iwPerPerson)} × ${N(b.headcount).toLocaleString('id-ID')} orang · ${shareText(b)}`;

// Simpan anggaran dari form. Selalu untuk tahun berjalan dan langsung berlaku: selisih
// jatah ditambah atau dikurangi. Anggaran disetel setelah SK turun (Februari–Maret),
// jadi tidak ada rencana tahun depan (catatan user 2026-12-15).
export function applyBudgetInput(db, input, { at, actor }) {
  const ctx = budgetContext(db);
  const { year } = ctx;
  const d = draftBudget(ctx, input);
  if (d.errors.length) fail(d.errors[0]);
  db.walletBudgets = db.walletBudgets || [];
  const old = budgetOf(db, year);
  const next = {
    year,
    status: 'ACTIVE',
    total: d.total,
    iwPerPerson: d.per,
    headcount: d.head,
    iwRecipients: d.recipients,
    cwMode: d.mode,
    cwPct: d.pct,
    cw: d.cw,
    iwExtra: old?.iwExtra || 0,
    cwWalletId: d.cwWallet?.id || null,
    gw: d.rows.map((r) => ({ key: r.key, walletId: r.walletId, amount: r.amount })),
    setAt: at,
    setBy: actor,
    source: 'MANUAL',
  };
  shiftIwPerPerson(db, d.per, { at, actor, note: `Anggaran ${year} disetel` });
  shiftIwRecipients(db, d, { at, actor, year });
  const { changed, cwWalletId } = allocateWallets(db, { year, cw: d.cw, cwWalletId: next.cwWalletId, gw: next.gw }, { at, actor, fresh: false });
  next.cwWalletId = cwWalletId;
  db.walletBudgets = [...db.walletBudgets.filter((b) => b.year !== year), next].sort((a, b) => a.year - b.year);
  logAudit(db, {
    at,
    actor,
    kind: 'DATA',
    action: old ? `Anggaran ${year} diubah` : `Anggaran ${year} disetel`,
    walletName: `Anggaran pembelajaran ${year}`,
    before: old ? settingsText(old) : '-',
    after: settingsText(next),
    note: `${changed.length} wallet berubah jatahnya`,
  });
  return { status: next.status, year, changed };
}

// ---------- Pergantian tahun ----------
// Catatan user 2026-12-15: saldo semua wallet kembali 0 di awal tahun (yang ditahan untuk
// kelas terbit tetap ada). Anggaran tahun baru disetel lagi setelah SK anggaran turun,
// biasanya Februari sampai Maret; tidak ada setelan tahun lalu yang disalin.
export function rolloverBudget(db, toYear, at = `${toYear}-01-01T00:00:00`) {
  (db.lmsWallets || []).forEach((w) => {
    const left = walletAvailable(w);
    if (left > 0) pushTx(w, { at, year: toYear - 1, type: 'CLOSE', amount: left, note: `Sisa ${toYear - 1} ditutup`, requester: SYSTEM_ACTOR });
  });
  // Rencana tahun depan dari versi lama tidak dipakai lagi.
  db.walletBudgets = (db.walletBudgets || []).filter((b) => b.year < toYear);
  const prev = budgetOf(db, toYear - 1);
  if (prev) prev.status = 'CLOSED';
  db.iwPolicy.initialBalance = 0;
  db.iwPolicy.history = [...(db.iwPolicy.history || []), { at, amount: 0, by: SYSTEM_ACTOR, note: `Menunggu anggaran ${toYear}` }];
  rolloverIw(db, toYear, at);
  expireTopups(db, toYear, at);
  logAudit(db, { at, year: toYear, actor: SYSTEM_ACTOR, kind: 'DATA', action: `Pergantian tahun: saldo ${toYear - 1} ditutup`, walletName: `Anggaran pembelajaran ${toYear}`, before: prev ? settingsText(prev) : '-', after: 'Belum disetel', note: `Anggaran ${toYear} disetel setelah SK anggaran turun` });
}

// Top up hanya berlaku di tahun anggarannya (keputusan user 2026-12-28): pengajuan yang belum
// diputuskan saat tahun berganti dianggap ditolak dan tidak dibawa ke tahun berikutnya.
// Notifikasi ditulis langsung (bukan lewat notify.js) supaya tidak ada import melingkar dengan seed.js.
// Hal yang sama berlaku saat Individual Wallet tutup buku (keputusan user 2026-12-28): Admin boleh
// membiarkan pengajuan sampai sistem menolaknya. Hanya untuk Individual Wallet.
export function expireTopups(db, year = budgetYear(db), at = `${year}-01-01T00:00:00`) {
  const pending = () => (db.topups || []).filter((t) => t.status === 'PENDING');
  const reject = (t, when, title, rejectNote) => {
    Object.assign(t, { status: 'REJECTED', decidedAt: when, decidedBy: SYSTEM_ACTOR, expired: true, rejectNote });
    db.notifications = [
      { id: `nt-topup-lewat-${t.id}`, at: when, state: {}, category: 'WALLET', to: t.userId, title, subject: `${t.walletLabel || 'Individual Wallet'} · ${rp(t.amount)}`, reason: rejectNote, from: SYSTEM_ACTOR, link: '/belajar/perkembangan#individual-wallet' },
      ...(db.notifications || []),
    ];
  };
  const late = pending().filter((t) => txYear(t) < year);
  late.forEach((t) => reject(t, at, 'Top up ditolak otomatis, tahun anggaran berakhir', `Tahun anggaran ${txYear(t)} berakhir sebelum pengajuan ini diputuskan. Ajukan lagi di tahun berjalan bila masih diperlukan.`));
  const iw = closingNow(db).IW;
  const shut = iw.closed ? pending() : [];
  const last = dayjs(iw.date).format('D MMM YYYY');
  shut.forEach((t) => reject(t, dayjs(iw.date).add(1, 'day').format('YYYY-MM-DDT00:00:00'), 'Top up ditolak otomatis, Individual Wallet sudah tutup buku', `Individual Wallet tutup buku ${last} sebelum pengajuan ini diputuskan. Ajukan lagi di tahun anggaran berikutnya bila masih diperlukan.`));
  return late.length + shut.length > 0;
}

// Dipanggil saat data dimuat: jalankan pergantian untuk setiap tahun yang terlewat.
export function applyBudgetRollover(db, today = dayjs()) {
  if (!db.iwPolicy) return false;
  let changed = false;
  while (today.year() > db.iwPolicy.periodYear) {
    rolloverBudget(db, db.iwPolicy.periodYear + 1);
    changed = true;
  }
  // Juga untuk pengajuan lama yang masuk ke data setelah tahun berganti.
  if (expireTopups(db)) changed = true;
  return changed;
}

// Migrasi sekali jalan: anggaran tahun berjalan disusun dari saldo yang sudah ada.
export function ensureWalletBudget(db) {
  if (db.walletBudgets) return false;
  const year = budgetYear(db);
  const per = db.iwPolicy?.initialBalance || 0;
  const head = people().length;
  const wallets = db.lmsWallets || [];
  const sum = (type) => wallets.filter((w) => w.type === type).reduce((s, w) => s + walletAllocated(w, year), 0);
  const cw = sum('CW');
  const allocated = per * head + cw + sum('GW');
  // Total disusun mundur dari aturan 50/50: Corporate Wallet = setengah sisa
  // setelah Individual Wallet. Bagian Group Wallet yang belum dibagikan tampil
  // sebagai "belum dibagi".
  const step = 50000000;
  let total = per * head + cw * 2;
  if (total < allocated) total = Math.ceil(allocated / step) * step;
  const at = `${year}-01-02T08:00:00`;
  db.walletBudgets = [
    {
      year,
      status: 'ACTIVE',
      total,
      iwPerPerson: per,
      headcount: head,
      cwPct: DEFAULT_CW_PCT,
      cw,
      iwExtra: 0,
      cwWalletId: wallets.find((w) => w.type === 'CW' && w.status === 'ACTIVE')?.id || null,
      gw: gwRecipients(db).map((r) => ({ key: r.key, walletId: r.walletId, amount: r.allocated })),
      setAt: at,
      setBy: PUSAT_ACTOR,
      source: 'SEED',
    },
  ];
  db.walletAudit = db.walletAudit || [];
  logAudit(db, { at, kind: 'DATA', action: `Anggaran ${year} disetel`, walletName: `Anggaran pembelajaran ${year}`, before: '-', after: settingsText(db.walletBudgets[0]), note: 'Disusun dari saldo wallet yang sudah ada' });
  return true;
}

// ---------- Saldo Entitas Wallet per anak perusahaan ----------
// Catatan user 2026-12-15 (menggantikan total anggaran entitas): Entitas Wallet
// tidak punya batas anggaran. Admin Corpu entitas menambah dan mengurangi
// saldonya kapan saja di tahun berjalan; yang dijaga adalah laporan saldo masuk
// dan keluar. Sisa = masuk - keluar - terpakai - ditahan.
const ewOf = (db, entityId) => (db.lmsWallets || []).filter((w) => w.type === 'EW' && w.entityId === entityId);

// Satu baris per anak perusahaan dalam cakupan (Pusat: semua).
export function entityWalletRows(db, scope = null) {
  const year = budgetYear(db);
  const visible = (entityId) => !scope?.entityIds || scope.entityIds.includes(entityId);
  return ENTITIES.filter((e) => e.id !== HO_ENTITY && visible(e.id)).map((e) => {
    const wallets = ewOf(db, e.id);
    const sum = (fn) => wallets.reduce((s, w) => s + fn(w), 0);
    const [incoming, outgoing, used, held] = [sum((w) => walletIn(w, year)), sum((w) => walletOut(w, year)), sum((w) => walletUsed(w, year)), sum(walletHeld)];
    return { entityId: e.id, entityName: e.name, year, incoming, outgoing, used, held, left: incoming - outgoing - used - held, walletCount: wallets.filter((w) => w.status === 'ACTIVE').length, walletId: wallets[0]?.id || null };
  });
}

// Anggaran tambahan di tahun berjalan (catatan user 2026-12-15): saldo yang
// ditambahkan ke Corporate, Group, atau Individual Wallet tidak mengambil bagian
// "belum dibagi", tetapi menaikkan total anggaran Pusat tahun itu.
export function raiseBudgetTotal(db, amount, { at, actor, note }) {
  const year = budgetYear(db);
  const b = budgetOf(db, year);
  if (!b) fail(`Anggaran ${year} belum disetel. Setel anggaran lebih dulu.`);
  logAudit(db, { at, actor, kind: 'DATA', action: `Total anggaran ${year} ditambah`, walletName: `Anggaran pembelajaran ${year}`, before: rp(b.total), after: rp(b.total + N(amount)), note });
  b.total += N(amount);
  return b;
}

// Migrasi sekali jalan (2026-12-15): Group Wallet hanya untuk grup di PT
// Pelabuhan Indonesia. Group Wallet milik anak perusahaan menjadi Entitas
// Wallet; kelas dan pendaftaran yang dibayar darinya ikut berpindah metode.
// Nama wallet dibuat sistem, tanpa tahun (catatan user 2026-12-15): tiap pemilik hanya punya
// satu wallet, yang membedakan anggarannya adalah tahun anggaran.
export function defaultWalletName(type, entityId, ownerGroup) {
  if (type === 'CW') return `Corporate Wallet ${entName(HO_ENTITY)}`;
  return type === 'GW' ? `Wallet Group ${ownerGroup}` : `Wallet Entitas ${entName(entityId)}`;
}

export function ensureEntityWallets(db) {
  let changed = false;
  const hoGroups = new Set(TARGET_GROUPS.map((g) => g.value));
  const moved = new Set();
  db.lmsWallets = db.lmsWallets || [];
  db.lmsWallets.forEach((w) => {
    if (w.type !== 'GW' || w.entityId === HO_ENTITY) return;
    changed = true;
    // Wallet Regional yang dulu tercatat di anak usaha tetap Group Wallet milik Pusat.
    if (hoGroups.has(w.ownerGroup)) {
      w.entityId = HO_ENTITY;
      return;
    }
    Object.assign(w, { type: 'EW', ownerGroup: entName(w.entityId), userGroups: [entName(w.entityId)] });
    moved.add(w.id);
  });
  if (moved.size) {
    const fix = (k) => {
      if (k && k.paymentMethod === 'GW' && moved.has(k.walletId)) k.paymentMethod = 'EW';
    };
    (db.classes || []).forEach(fix);
    (db.submissions || []).forEach((s) => (s.classes || []).forEach(fix));
    (db.courseRequests || []).forEach((r) => (r.classes || []).forEach(fix));
    (db.enrollments || []).forEach((e) => {
      const k = (db.classes || []).find((x) => x.id === e.classId);
      if (e.paidWith === 'GW' && k?.paymentMethod === 'EW') e.paidWith = 'EW';
    });
  }
  // Bagian Group Wallet di anggaran Pusat tidak lagi memuat anak perusahaan.
  (db.walletBudgets || []).forEach((b) => {
    const gw = (b.gw || []).filter((g) => !String(g.key).startsWith('e:') && !moved.has(g.walletId));
    if (gw.length !== (b.gw || []).length) {
      b.gw = gw;
      changed = true;
    }
  });
  // Data contoh: Entitas Wallet untuk dua anak perusahaan.
  if (!db.sampleFlags?.entityWallets) {
    db.sampleFlags = { ...(db.sampleFlags || {}), entityWallets: true };
    buildLmsWallets()
      .filter((w) => w.type === 'EW')
      .forEach((w) => {
        if (!db.lmsWallets.some((x) => x.id === w.id || (x.type === 'EW' && x.entityId === w.entityId))) db.lmsWallets.push(w);
      });
    changed = true;
  }
  // Admin wallet diatur di Role Management TMS, bukan di LMS. Nama wallet dibuat sistem;
  // Group Wallet lama milik Kantor Pusat/Regional dipindah ke Group contoh di Kantor Pusat.
  const toHoGroup = (g) => HO_GROUPS[TARGET_GROUPS.findIndex((t) => t.value === g)]?.value || g;
  const names = [];
  db.lmsWallets.forEach((w) => {
    if (w.admins) {
      delete w.admins;
      changed = true;
    }
    if (w.type === 'GW' && TARGET_GROUPS.some((t) => t.value === w.ownerGroup)) {
      w.ownerGroup = toHoGroup(w.ownerGroup);
      w.userGroups = [...new Set((w.userGroups || []).map(toHoGroup))];
    }
    const base = defaultWalletName(w.type, w.entityId, w.ownerGroup);
    let name = base;
    for (let n = 2; names.includes(name); n += 1) name = `${base} (${n})`;
    names.push(name);
    if (w.name === name) return;
    w.name = name;
    changed = true;
  });
  Object.values(db.wallets || {}).forEach((x) => {
    if (!x.personal || x.personal.label === 'Individual Wallet') return;
    x.personal.label = 'Individual Wallet';
    changed = true;
  });
  (db.walletBudgets || []).forEach((b) => {
    // Bagian Group Wallet di anggaran lama memakai kunci group lama.
    (b.gw || []).forEach((g) => {
      const key = `g:${toHoGroup(String(g.key).slice(2))}`;
      if (String(g.key).startsWith('g:') && key !== g.key) {
        g.key = key;
        changed = true;
      }
    });
  });
  return changed;
}

// Data contoh: satu kelas yang dibayar Entitas Wallet SPMT dengan dua pendaftaran
// yang menunggu: Hendra (punya data atasan) di tahap atasan, Melati (tanpa data
// atasan) langsung di Admin Corpu entitas. Harga mengikuti kelas asalnya.
// Dipanggil seed.js setelah seedVendorSelfTask, yang membuat kelas asalnya.
export function seedEntityWalletClass(db) {
  if (db.sampleFlags?.entityWalletClass) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), entityWalletClass: true };
  const base = (db.classes || []).find((x) => x.id === 'k79-self');
  const w = (db.lmsWallets || []).find((x) => x.type === 'EW' && x.entityId === 'e1' && x.status === 'ACTIVE');
  if (!base || !w || db.classes.some((x) => x.id === 'k79-ew')) return true;
  const batch = Math.max(...db.classes.filter((x) => x.courseId === base.courseId).map((x) => Number(x.batch) || 1)) + 1;
  const k = JSON.parse(JSON.stringify(base));
  Object.assign(k, { id: 'k79-ew', name: `Batch ${batch} — Februari`, batch, startDate: '2027-02-09', endDate: '2027-02-11', salesCloseDate: base.salesCloseDate ? '2027-02-08' : base.salesCloseDate, seatsTaken: 0, paymentMethod: 'EW', walletId: w.id, walletPayment: { walletId: w.id, txId: null, status: 'PAID', amount: 0 }, priceVendor: '', isPublic: true, needApproval: true, target: { individuals: [], groups: [], positions: [] }, archived: false, frozen: false, salesResult: null });
  db.classes.push(k);
  const admin = { step: 'ENTITY', label: `Admin Corpu ${entName(w.entityId)}`, entityId: w.entityId };
  const add = (userId, enrolledAt) => {
    const boss = supervisorOf(userId);
    const approval = boss ? { step: 'SUPERIOR', label: `Atasan peserta, ${boss.name}`, entityId: w.entityId, bossId: boss.id, steps: ['SUPERIOR', 'ENTITY'], approvals: [] } : { ...admin, steps: ['ENTITY'], approvals: [] };
    db.enrollments.push({ id: `e-${k.id}-${userId}`, userId, courseId: k.courseId, classId: k.id, status: 'PENDING_APPROVAL', approval, paidWith: 'EW', pricePaid: 0, assigned: false, enrolledAt, completedAt: null, learningSeconds: 0, progress: { preTest: null, chapters: {}, postTest: null, evaluation: null }, certificates: [] });
    k.seatsTaken += 1;
  };
  add('d1', '2026-12-14T09:10:00');
  add('p4', '2026-12-14T10:25:00');
  return true;
}

// Rute persetujuan top up Individual Wallet (keputusan user 2026-12-28, mengganti 2026-12-16):
// pegawai PT Pelabuhan Indonesia → DH/GH, pegawai anak perusahaan → atasan;
// keduanya berakhir di Admin Corpu Pusat.
// shortcut: DH/GH dan atasan sama-sama dibaca dari data atasan contoh (supervisorOf); pegawai tanpa data atasan langsung ke Admin Corpu. Ganti saat data atasan dan DH/GH dari TMS tersedia.
export function topupApproval(person) {
  const pusat = (person.entityId || HO_ENTITY) === HO_ENTITY;
  const boss = supervisorOf(person.id);
  const steps = [
    ...(boss ? [{ step: pusat ? 'GHDH' : 'SUPERIOR', label: `${pusat ? 'DH/GH' : 'Atasan'} · ${boss.name}`, bossId: boss.id }] : []),
    TOPUP_FINAL,
  ];
  return { ...steps[0], steps, approvals: [] };
}
const TOPUP_FINAL = { step: 'ADMIN', label: 'Admin Corpu Pusat', bossId: null };

// Pengajuan yang masih menunggu dialihkan dari Admin Corpu entitas ke Admin Corpu Pusat; riwayat lama tidak diubah.
export function routeTopupsToPusat(db) {
  if (db.sampleFlags?.topupPusat) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), topupPusat: true };
  (db.topups || []).filter((t) => t.status === 'PENDING' && t.approval).forEach((t) => {
    const a = t.approval;
    t.approval = { ...a, ...(a.step === 'ADMIN' ? TOPUP_FINAL : {}), steps: (a.steps || []).map((s) => (s.step === 'ADMIN' ? TOPUP_FINAL : s)) };
  });
  return true;
}

// Pengajuan top up lama yang masih menunggu diberi rute dua tahap, dan contoh top up
// yang sudah lewat dua tahap (pegawai Pusat dan pegawai anak perusahaan).
export function ensureTopupApprovals(db) {
  if (db.sampleFlags?.topupTwoStep) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), topupTwoStep: true };
  const person = (id) => people().find((p) => p.id === id);
  (db.topups || []).filter((t) => t.status === 'PENDING' && !t.approval && t.wallet === 'personal').forEach((t) => (t.approval = topupApproval(person(t.userId) || { id: t.userId, entityId: t.entityId })));
  const passed = (t, firstAt, admin) => {
    const a = topupApproval(person(t.userId));
    t.decidedBy = admin;
    t.approval = { ...a.steps[a.steps.length - 1], steps: a.steps, approvals: a.steps.map((s, i) => ({ step: s.step, by: s.bossId ? s.label : admin, at: s.bossId ? firstAt : t.decidedAt })) };
    const tx = (db.walletTx || []).find((x) => x.topupId === t.id || (x.id === 'wt-seed-2' && t.id === 't-seed-1'));
    if (tx) Object.assign(tx, { by: admin, topupId: t.id });
  };
  const old = (db.topups || []).find((t) => t.id === 't-seed-1' && t.status === 'APPROVED' && !t.decidedBy);
  if (old && person(old.userId)) passed(old, '2026-08-11T09:00:00', `Admin Corpu Pusat · ${entName(HO_ENTITY)}`);
  const w = db.wallets?.d1?.personal;
  if (budgetYear(db) === 2026 && w && db.sampleFlags.walletLogSamples && !(db.topups || []).some((t) => t.id === 't-log-4')) {
    const admin = `Admin Corpu Entitas · ${entName('e1')}`;
    const t = { id: 't-log-4', userId: 'd1', userName: person('d1').name, entityId: 'e1', wallet: 'personal', walletLabel: 'Individual Wallet', amount: 250000, note: 'Tambahan untuk kursus keselamatan kerja', status: 'APPROVED', at: '2026-11-03T10:15:00', decidedAt: '2026-11-05T14:00:00', year: 2026 };
    db.topups.push(t);
    w.balance += t.amount;
    db.walletTx.push({ id: 'wt-log-4', userId: 'd1', wallet: 'personal', action: 'addition', amount: t.amount, at: t.decidedAt, year: 2026, note: 'Top up disetujui', topupId: t.id });
    addIwExtra(db, t.amount);
    passed(t, '2026-11-04T08:30:00', admin);
  }
  return true;
}

// Data contoh Log audit (catatan user 2026-12-16) untuk pegawai PT Pelindo Multi Terminal:
// pembelian kursus dari Individual Wallet, pengajuan top up (disetujui, ditolak, menunggu)
// beserta siapa yang memutuskan, dan satu pembayaran kelas dari Entitas Wallet.
export function seedWalletLogSamples(db) {
  if (db.sampleFlags?.walletLogSamples) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), walletLogSamples: true };
  // Tanggal dan saldo contoh hanya cocok untuk tahun anggaran 2026.
  if (budgetYear(db) !== 2026) return true;
  const year = 2026;
  const admin = `Admin Corpu Entitas · ${entName('e1')}`;
  const purse = (userId) => db.wallets?.[userId]?.personal;
  db.walletTx = db.walletTx || [];
  db.topups = db.topups || [];
  const move = (userId, action, amount, at, extra) => {
    purse(userId).balance += action === 'addition' ? amount : -amount;
    db.walletTx.push({ id: `wt-log-${userId}-${at}`, userId, wallet: 'personal', action, amount, at, year, ...extra });
  };
  const topup = (id, userId, amount, note, at, status, decidedAt, rejectNote = '') => {
    const p = people().find((x) => x.id === userId);
    if (!p || !purse(userId) || db.topups.some((t) => t.id === id)) return;
    db.topups.push({ id, userId, userName: p.name, entityId: p.entityId, wallet: 'personal', walletLabel: 'Individual Wallet', amount, note, status, at, year, ...(decidedAt ? { decidedAt, decidedBy: admin, rejectNote } : {}) });
    if (status !== 'APPROVED') return;
    move(userId, 'addition', amount, decidedAt, { note: 'Top up disetujui Admin Corpu', topupId: id, by: admin });
    addIwExtra(db, amount);
  };
  const paid = (db.classes || []).filter((k) => (k.paymentMethod || 'IW') === 'IW' && Number(k.price) > 0 && !k.archived && !k.frozen).sort((a, b) => String(a.startDate).localeCompare(String(b.startDate)));
  // Kelas berbayar pertama yang saldonya cukup dan belum diikuti pegawai itu; `not` supaya dua contoh tidak memakai kelas yang sama.
  const buy = (userId, at, completedAt = null, not = null) => {
    const w = purse(userId);
    const k = w && paid.find((x) => x.id !== not && Number(x.price) <= w.balance && !(db.enrollments || []).some((e) => e.userId === userId && e.classId === x.id));
    if (!k) return null;
    const course = (db.courses || []).find((c) => c.id === k.courseId);
    move(userId, 'reduction', Number(k.price), at, { note: 'Pembelian kursus', courseId: k.courseId, courseTitle: course?.title || '', classId: k.id, className: k.name });
    const chapters = completedAt ? Object.fromEntries((k.chapters || []).map((c) => [c.id, { at: completedAt }])) : {};
    db.enrollments.push({ id: `e-log-${k.id}-${userId}`, userId, courseId: k.courseId, classId: k.id, status: completedAt ? 'COMPLETED' : 'ONGOING', paidWith: 'personal', pricePaid: Number(k.price), assigned: false, enrolledAt: at, completedAt, learningSeconds: 0, progress: { preTest: null, chapters, postTest: completedAt ? { score: 82, passed: true, attempts: 1, at: completedAt } : null, evaluation: null }, certificates: [] });
    k.seatsTaken = (k.seatsTaken || 0) + 1;
    if (course) course.enrolledCount = (course.enrolledCount || 0) + 1;
    return k.id;
  };
  const first = buy('d1', '2026-03-10T10:05:00', '2026-03-20T16:00:00');
  topup('t-log-1', 'p4', 500000, 'Tambahan untuk kursus sertifikasi', '2026-08-20T09:30:00', 'APPROVED', '2026-08-22T13:15:00');
  buy('p4', '2026-09-05T14:20:00', null, first);
  topup('t-log-2', 'p1', 1000000, 'Ingin ikut dua kursus sekaligus', '2026-10-02T08:45:00', 'REJECTED', '2026-10-03T10:00:00', 'Saldo Individual Wallet masih cukup untuk satu kursus');
  topup('t-log-3', 'd1', 300000, 'Kurang untuk kursus lanjutan', '2026-12-10T11:00:00', 'PENDING');
  // Pembayaran kelas contoh dari Entitas Wallet: ditahan saat kelas terbit, lalu disetujui Admin Corpu entitas.
  const k = (db.classes || []).find((x) => x.id === 'k79-ew');
  const w = k && (db.lmsWallets || []).find((x) => x.id === k.walletId);
  const amount = 15000000;
  if (w && !k.walletPayment?.txId && walletAvailable(w) >= amount) {
    const course = (db.courses || []).find((c) => c.id === k.courseId);
    const at = '2026-12-02T09:00:00';
    pushTx(w, { id: 'wt-log-ew', at: '2026-12-01T15:30:00', year, type: 'DEBIT', status: 'APPROVED', decidedAt: at, amount, note: 'Harga Vendor kelas', courseTitle: course?.title || '', className: k.name, classId: k.id, requester: admin, approver: admin, steps: ['ENTITY'], approvals: [{ step: 'ENTITY', name: admin, role: 'ENTITY', decision: 'APPROVED', note: '', at }] });
    k.priceVendor = amount;
    k.walletPayment = { walletId: w.id, txId: 'wt-log-ew', status: 'PAID', amount };
  }
  return true;
}

// Tambahan atau pengurangan saldo Individual Wallet di luar nominal per orang
// (ganti saldo pegawai, top up yang disetujui) ikut dihitung sebagai jatah IW.
export function addIwExtra(db, amount) {
  const b = budgetOf(db);
  if (b) b.iwExtra = (b.iwExtra || 0) + N(amount);
}

// ---------- Log audit: gabungan catatan perubahan data dan riwayat transaksi ----------
export const AUDIT_KINDS = {
  USAGE: { label: 'Pemakaian', color: 'red' },
  BALANCE: { label: 'Perubahan saldo', color: 'blue' },
  DATA: { label: 'Perubahan data', color: 'grape' },
  REQUEST: { label: 'Pengajuan', color: 'yellow' },
};

function walletLedgerRows(w) {
  const base = { walletId: w.id, walletName: w.name, walletType: w.type, entityId: w.entityId };
  const events = [];
  (w.transactions || []).forEach((t) => {
    const detail = [t.courseTitle, t.className].filter(Boolean).join(' · ');
    if (t.type !== 'DEBIT') {
      const closing = t.type === 'CLOSE';
      events.push({ id: t.id, at: t.at, kind: 'BALANCE', action: t.type === 'INITIAL' ? 'Wallet dibuat, saldo awal' : WALLET_TX_TYPES[t.type]?.label || t.type, delta: signOf(t) * t.amount, amount: signOf(t) * t.amount, actor: closing ? SYSTEM_ACTOR : t.requester || '-', note: t.note || '', detail });
      return;
    }
    const status = txStatus(t);
    // Data lama: pembayaran langsung dipotong tanpa tahap ditahan.
    if (status === 'APPROVED' && !t.decidedAt) {
      events.push({ id: t.id, at: t.at, kind: 'USAGE', action: 'Pembayaran kelas', delta: -t.amount, amount: -t.amount, actor: t.approver || t.requester || '-', note: t.note || '', detail });
      return;
    }
    events.push({ id: `${t.id}-hold`, at: t.at, kind: 'USAGE', action: 'Saldo ditahan untuk kelas', delta: 0, amount: -t.amount, held: true, actor: t.requester || '-', note: 'Menunggu persetujuan pembayaran', detail });
    if (status === 'APPROVED') events.push({ id: t.id, at: t.decidedAt, kind: 'USAGE', action: 'Pembayaran kelas disetujui', delta: -t.amount, amount: -t.amount, actor: t.approver || '-', note: t.note || '', detail });
    if (status === 'REJECTED') events.push({ id: t.id, at: t.decidedAt, kind: 'USAGE', action: 'Pembayaran kelas ditolak, tahanan dilepas', delta: 0, amount: t.amount, held: true, actor: t.approver || '-', note: t.rejectNote || '', detail });
    if (status === 'CANCELLED') events.push({ id: t.id, at: t.decidedAt || t.at, kind: 'USAGE', action: 'Permintaan pembayaran dibatalkan, tahanan dilepas', delta: 0, amount: t.amount, held: true, actor: t.requester || '-', note: t.note || '', detail });
  });
  // Tahun anggaran tiap catatan mengikuti transaksinya (id catatan = id transaksi, kadang berakhiran -hold).
  const yearOf = Object.fromEntries((w.transactions || []).map((t) => [t.id, txYear(t)]));
  let balance = 0;
  return events
    .map((e, i) => ({ ...e, i }))
    .sort((a, b) => a.at.localeCompare(b.at) || a.i - b.i)
    .map(({ i, delta, ...e }) => {
      const before = balance;
      balance += delta;
      return { ...base, ...e, year: yearOf[String(e.id).replace(/-hold$/, '')], before, after: balance };
    });
}

function personalAction(t, person) {
  if (t.action === 'expire') return { kind: 'BALANCE', action: 'Sisa saldo hangus', actor: SYSTEM_ACTOR };
  if (t.action === 'reduction' && t.courseId) return { kind: 'USAGE', action: 'Pembelian kursus', actor: `Pegawai · ${person.name}` };
  if (t.action === 'addition' && t.courseId) return { kind: 'USAGE', action: 'Pengembalian, kelas batal', actor: SYSTEM_ACTOR };
  if (t.topupId) return { kind: 'BALANCE', action: 'Top up disetujui', actor: t.by || 'Admin Corpu' };
  if (t.kind === 'INITIAL' || /^(Saldo awal|Alokasi)/.test(t.note || '')) return { kind: 'BALANCE', action: 'Saldo awal tahun', actor: SYSTEM_ACTOR };
  if (t.kind === 'POLICY') return { kind: 'BALANCE', action: 'Nominal per orang diubah', actor: t.by || PUSAT_ACTOR };
  return { kind: 'BALANCE', action: 'Saldo pegawai diganti', actor: t.by || 'Admin Corpu' };
}

function personalLedgerRows(db, person) {
  let balance = 0;
  return personalTx(db, person.id)
    .map((t, i) => ({ t, i }))
    .sort((a, b) => a.t.at.localeCompare(b.t.at) || a.i - b.i)
    .map(({ t }) => {
      const delta = t.action === 'addition' ? t.amount : -t.amount;
      const before = balance;
      balance += delta;
      return {
        id: t.id,
        at: t.at,
        year: txYear(t),
        ...personalAction(t, person),
        walletId: `iw:${person.id}`,
        walletName: `Individual Wallet · ${person.name}`,
        walletType: 'IW',
        entityId: person.entityId,
        amount: delta,
        before,
        after: balance,
        note: t.note || '',
        detail: [t.courseTitle, t.className].filter(Boolean).join(' · '),
      };
    });
}

// Pengajuan top up Individual Wallet (catatan user 2026-12-16): pengajuan dan penolakannya
// ikut tercatat walau tidak mengubah saldo. Yang disetujui sudah tercatat sebagai
// "Top up disetujui" dari riwayat saldo, jadi tidak dibuat dua kali.
// Keterangan baris pengajuan: sedang menunggu siapa, atau diputuskan siapa saja.
function topupState(t) {
  const a = t.approval;
  if (t.status === 'PENDING') return `Menunggu ${a ? `${a.label}${a.steps.length > 1 ? ` (tahap ${a.approvals.length + 1} dari ${a.steps.length})` : ''}` : 'Admin Corpu'}`;
  if (t.status === 'REJECTED') return `Ditolak${t.decidedBy ? ` oleh ${t.decidedBy}` : ''}`;
  const by = a?.approvals?.length ? a.approvals.map((x) => x.by).join(', lalu ') : t.decidedBy;
  return `Disetujui${by ? ` oleh ${by}` : ''}`;
}
function topupRequestRows(db) {
  return (db.topups || [])
    .filter((t) => t.wallet === 'personal')
    .flatMap((t) => {
      const base = { kind: 'REQUEST', walletId: `iw:${t.userId}`, walletName: `Individual Wallet · ${t.userName}`, walletType: 'IW', entityId: t.entityId, amount: t.amount, requested: true, before: null, after: null, year: t.year || txYear(t) };
      return [
        { ...base, id: `${t.id}-req`, at: t.at, action: 'Pengajuan top up', actor: `Pegawai · ${t.userName}`, note: t.note || '', detail: topupState(t) },
        // Persetujuan tahap sebelum tahap akhir; tahap akhir tercatat sebagai "Top up disetujui" di riwayat saldo.
        ...(t.approval?.approvals || []).slice(0, (t.approval?.steps.length || 1) - 1).map((x, i) => ({ ...base, year: txYear({ at: x.at }), id: `${t.id}-ok-${i}`, at: x.at, action: `Top up disetujui tahap ${i + 1}`, actor: x.by, note: '', detail: `Diteruskan ke ${t.approval.steps[i + 1].label}` })),
        ...(t.status === 'REJECTED' ? [{ ...base, year: txYear({ at: t.decidedAt }), id: `${t.id}-rej`, at: t.decidedAt, action: 'Pengajuan top up ditolak', actor: t.decidedBy || 'Admin Corpu', note: t.rejectNote || '', detail: '' }] : []),
      ];
    });
}

export function walletAuditRows(db, scope = null) {
  const visible = (entityId) => !scope?.entityIds || scope.entityIds.includes(entityId);
  const rows = [
    ...(db.walletAudit || []).map((a) => ({ amount: null, before: null, after: null, detail: '', ...a, year: a.year || txYear(a) })),
    ...(db.lmsWallets || []).flatMap(walletLedgerRows),
    ...people().flatMap((p) => personalLedgerRows(db, p)),
    ...topupRequestRows(db),
  ];
  return rows
    .filter((r) => visible(r.entityId))
    .map((r, i) => ({ ...r, order: i, entityName: entName(r.entityId), kindLabel: AUDIT_KINDS[r.kind]?.label || r.kind, walletTypeLabel: r.walletType === 'IW' ? 'Individual Wallet' : WALLET_TYPES[r.walletType]?.label || 'Anggaran' }))
    // Terbaru di atas; pada waktu yang sama, catatan yang terjadi belakangan lebih dulu.
    .sort((a, b) => b.at.localeCompare(a.at) || b.order - a.order);
}

// Saldo masuk, keluar, pemakaian, dan sisa tiap wallet pada satu tahun anggaran: dipakai saringan tahun
// di Log audit supaya sisa saldo tahun-tahun sebelumnya tetap terlihat.
export function walletYearRows(db, year, scope = null) {
  const visible = (entityId) => !scope?.entityIds || scope.entityIds.includes(entityId);
  const staff = people().filter((p) => visible(p.entityId));
  const iwSum = (action) => staff.reduce((s, p) => s + personalTx(db, p.id).filter((t) => !t.courseId && t.action === action && txYear(t) === year).reduce((x, t) => x + t.amount, 0), 0);
  return [
    ...(db.lmsWallets || []).filter((w) => visible(w.entityId)).map((w) => ({ id: w.id, name: w.name, typeLabel: WALLET_TYPES[w.type]?.label, entityName: entName(w.entityId), incoming: walletIn(w, year), outgoing: walletOut(w, year), used: walletUsed(w, year) })),
    { id: 'iw', name: 'Individual Wallet', typeLabel: 'Individual Wallet', entityName: `${staff.length} pegawai`, incoming: iwSum('addition'), outgoing: iwSum('reduction'), used: staff.reduce((s, p) => s + iwUsedOf(db, p.id, year), 0) },
  ]
    .filter((r) => r.incoming || r.outgoing || r.used)
    .map((r) => ({ ...r, left: r.incoming - r.outgoing - r.used }));
}

// ---------- Data analitik pemakaian ----------
// Pemanfaatan Individual Wallet tahun berjalan (catatan user 2026-12-15): pegawai penerima
// yang membeli kursus tetapi belum menyelesaikannya, dan yang sama sekali belum memakai.
// "Belum selesai" = pendaftaran kursus yang dibayar IW belum berstatus Selesai, termasuk
// kelas yang masih berjalan. Pembelian yang sudah dikembalikan penuh tidak dihitung.
export function iwParticipation(db, scope = null) {
  const year = budgetYear(db);
  const recipients = iwRecipientIds(db, year);
  return people()
    .filter((p) => recipients.includes(p.id) && (!scope?.entityIds || scope.entityIds.includes(p.entityId)))
    .map((p) => {
      const bought = new Map();
      personalTx(db, p.id)
        .filter((t) => t.courseId && txYear(t) === year && ['reduction', 'addition'].includes(t.action))
        .forEach((t) => {
          const key = t.classId || t.courseId;
          const b = bought.get(key) || { courseId: t.courseId, classId: t.classId, courseTitle: t.courseTitle || (db.courses || []).find((c) => c.id === t.courseId)?.title || '-', className: t.className || '', at: t.at, amount: 0 };
          b.amount += t.action === 'reduction' ? t.amount : -t.amount;
          bought.set(key, b);
        });
      const courses = [...bought.values()]
        .filter((b) => b.amount > 0)
        .map((b) => {
          const enr = (db.enrollments || []).find((e) => e.userId === p.id && (b.classId ? e.classId === b.classId : e.courseId === b.courseId));
          return { ...b, enrollStatus: enr?.status || null, done: enr?.status === 'COMPLETED' };
        });
      return {
        id: p.id,
        nipp: p.nipp,
        name: p.name,
        entityId: p.entityId,
        entityName: entName(p.entityId),
        group: p.org || '-',
        balance: db.wallets?.[p.id]?.personal?.balance || 0,
        used: courses.reduce((s, c) => s + c.amount, 0),
        courses,
        status: !courses.length ? 'UNUSED' : courses.some((c) => !c.done) ? 'UNFINISHED' : 'DONE',
      };
    });
}

const NO_CATEGORY = 'Tanpa kategori';
export function walletUsageRecords(db, scope = null) {
  const visible = (entityId) => !scope?.entityIds || scope.entityIds.includes(entityId);
  const courseOf = (t) => {
    const cls = t.classId ? (db.classes || []).find((k) => k.id === t.classId) : null;
    return (db.courses || []).find((c) => c.id === (t.courseId || cls?.courseId)) || (db.courses || []).find((c) => c.title === t.courseTitle) || null;
  };
  const out = [];
  (db.lmsWallets || [])
    .filter((w) => visible(w.entityId))
    .forEach((w) =>
      (w.transactions || []).forEach((t) => {
        const status = txStatus(t);
        const usage = (t.type === 'DEBIT' && ['APPROVED', 'PENDING'].includes(status)) || t.type === 'REFUND';
        if (!usage) return;
        const course = courseOf(t);
        out.push({
          id: t.id,
          at: (status === 'APPROVED' && t.decidedAt) || t.at,
          amount: t.type === 'REFUND' ? -t.amount : t.amount,
          state: status === 'PENDING' ? 'HELD' : 'USED',
          walletType: w.type,
          walletId: w.id,
          walletName: w.name,
          entityId: w.entityId,
          entityName: entName(w.entityId),
          group: w.ownerGroup || '-',
          category: course?.category || NO_CATEGORY,
          courseTitle: t.courseTitle || course?.title || '-',
          className: t.className || '',
          who: w.name,
        });
      }),
    );
  people()
    .filter((p) => visible(p.entityId))
    .forEach((p) =>
      personalTx(db, p.id)
        .filter((t) => t.courseId && ['reduction', 'addition'].includes(t.action))
        .forEach((t) => {
          const course = courseOf(t);
          out.push({
            id: t.id,
            at: t.at,
            amount: t.action === 'reduction' ? t.amount : -t.amount,
            state: 'USED',
            walletType: 'IW',
            walletId: `iw:${p.id}`,
            walletName: 'Individual Wallet',
            entityId: p.entityId,
            entityName: entName(p.entityId),
            group: p.org || '-',
            category: course?.category || NO_CATEGORY,
            courseTitle: t.courseTitle || course?.title || '-',
            className: t.className || '',
            who: p.name,
          });
        }),
    );
  return out.sort((a, b) => b.at.localeCompare(a.at));
}

// Serapan per wadah wallet pada tahun anggaran berjalan.
export function walletAbsorption(db, scope = null) {
  const year = budgetYear(db);
  const visible = (entityId) => !scope?.entityIds || scope.entityIds.includes(entityId);
  return (db.lmsWallets || [])
    .filter((w) => visible(w.entityId) && (w.status === 'ACTIVE' || walletAllocated(w, year) > 0))
    .map((w) => {
      const allocated = walletAllocated(w, year);
      const used = walletUsed(w, year);
      const held = walletHeld(w);
      return { id: w.id, name: w.name, type: w.type, entityId: w.entityId, entityName: entName(w.entityId), allocated, used, held, balance: w.balance, pct: allocated > 0 ? Math.round(((used + held) / allocated) * 100) : 0 };
    });
}
