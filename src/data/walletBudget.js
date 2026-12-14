// Anggaran pembelajaran tahunan, log audit, dan data analitik Manajemen Wallet
// (catatan user 2026-12-07).
// - Admin Corpu Pusat menyetel anggaran sekali setahun: Individual Wallet
//   dihitung dulu (nominal per orang × jumlah pegawai), sisanya dibagi ke
//   Corporate Wallet dan Group Wallet (bawaan 50/50). Bagian Group Wallet
//   dibagi rata ke setiap group dan anak perusahaan, lalu boleh dikoreksi.
// - Jatah wallet = jumlah transaksi non-pemakaian pada tahun anggaran; jadi
//   tambah, kurangi, dan pindah saldo langsung mengubah bagian "belum dibagi".
// - Pergantian tahun: sisa saldo Corporate/Group Wallet ditutup (yang ditahan
//   untuk kelas terbit tidak ikut), lalu diisi alokasi tahun baru.
// Berkas ini tidak mengimpor db.js supaya bisa dipakai upgradeDb di seed.js.
import dayjs from 'dayjs';
import { ENTITIES } from './seed';
import { TARGET_GROUPS } from './classOptions';
import { RESPONDENT_DIRECTORY, WALLET_TX_TYPES, WALLET_TYPES } from './seedExtra';
import { rolloverIw } from './iwPolicy';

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

// ---------- Log audit (perubahan data yang tidak tercatat di riwayat transaksi) ----------
export function logAudit(db, entry) {
  db.walletAudit = db.walletAudit || [];
  db.walletAudit.push({ id: uid('wa'), at: dayjs().format('YYYY-MM-DDTHH:mm:ss'), actor: PUSAT_ACTOR, entityId: HO_ENTITY, walletType: null, walletId: null, walletName: '', note: '', ...entry });
}

function pushTx(w, t) {
  w.transactions.push({ id: uid('wt'), note: '', courseTitle: '', className: '', requester: PUSAT_ACTOR, approver: '', ...t });
  w.balance += signOf(t) * t.amount;
}

// ---------- Penerima bagian Group Wallet ----------
// Satu Group Wallet per group (Kantor Pusat dan Regional) dan per anak
// perusahaan. Group Wallet lain yang sudah ada tampil sebagai baris tambahan.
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
    ...TARGET_GROUPS.map((g) => row(`g:${g.value}`, 'GROUP', g.value, HO_ENTITY, g.value, pick((x) => x.entityId === HO_ENTITY && x.ownerGroup === g.value) || pick((x) => x.ownerGroup === g.value), `Group Wallet ${g.value}`)),
    ...ENTITIES.filter((e) => e.id !== HO_ENTITY).map((e) => row(`e:${e.id}`, 'ENTITY', e.name, e.id, e.name, pick((x) => x.entityId === e.id), `Group Wallet ${e.short || e.name}`)),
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
    headcountAuto: people().length,
    cwWallets: all.filter((w) => w.type === 'CW' && w.status === 'ACTIVE').map((w) => ({ id: w.id, name: w.name, allocated: walletAllocated(w, year), available: walletAvailable(w) })),
    cwAllocated: all.filter((w) => w.type === 'CW').reduce((s, w) => s + walletAllocated(w, year), 0),
    recipients,
    gwOtherAllocated: all.filter((w) => w.type === 'GW' && !inRows.has(w.id)).reduce((s, w) => s + walletAllocated(w, year), 0),
  };
}

export const evenSplit = (amount, count) => (count > 0 && amount > 0 ? Math.floor(amount / count) : 0);

// Hitungan pembagian dari isian form. input.gw = { [key penerima]: nominal }.
export function draftBudget(ctx, input) {
  const now = N(input.year) === ctx.year;
  const total = N(input.total);
  const per = N(input.iwPerPerson);
  const head = Math.floor(N(input.headcount));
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
    const before = now ? r.allocated : 0;
    const min = now ? Math.max(0, r.allocated - r.available) : 0;
    return { ...r, amount, before, min, delta: amount - before, error: amount < min ? `Paling sedikit ${rp(min)} karena sudah terpakai atau ditahan` : null };
  });
  const gwSum = rows.reduce((s, r) => s + r.amount, 0);
  const cwWallet = ctx.cwWallets.find((w) => w.id === input.cwWalletId) || ctx.cwWallets[0] || null;
  const cwBefore = now ? ctx.cwAllocated : 0;
  const cwMin = now && cwWallet ? Math.max(0, cwBefore - cwWallet.available) : 0;
  const iwExtra = now ? ctx.iwExtra : 0;
  const gwOther = now ? ctx.gwOtherAllocated : 0;
  const unallocated = total - iw - iwExtra - cw - gwSum - gwOther;
  const errors = [];
  if (!(total > 0)) errors.push('Isi total anggaran.');
  if (!(head >= 1)) errors.push('Isi jumlah pegawai.');
  if (total > 0 && iw > total) errors.push(`Individual Wallet (${rp(iw)}) melebihi total anggaran.`);
  if (mode === 'AMOUNT' && cwAmount > rest && !(iw > total)) errors.push(`Bagian Corporate Wallet (${rp(cwAmount)}) melebihi sisa anggaran setelah Individual Wallet (${rp(rest)}).`);
  if (gwSum > gw) errors.push(`Pembagian Group Wallet lebih ${rp(gwSum - gw)} dari bagiannya.`);
  if (rows.some((r) => r.error)) errors.push('Ada jatah Group Wallet yang lebih kecil dari saldo yang sudah terpakai atau ditahan.');
  if (cw < cwMin) errors.push(`Bagian Corporate Wallet paling sedikit ${rp(cwMin)} karena sudah terpakai atau ditahan.`);
  if (!errors.length && unallocated < 0) errors.push(`Pembagian melebihi total anggaran sebesar ${rp(-unallocated)}.`);
  return { now, total, per, head, mode, pct, iw, rest, cw, gw, rows, gwSum, gwLeft: gw - gwSum, cwWallet, cwBefore, cwMin, iwExtra, gwOther, unallocated, errors };
}

// ---------- Ringkasan anggaran ----------
export function budgetSummary(db, scope = null) {
  const year = budgetYear(db);
  const b = budgetOf(db, year);
  const pusatView = !scope?.entityIds || scope.entityIds.includes(HO_ENTITY);
  const inScope = (entityId) => pusatView || scope.entityIds.includes(entityId);
  const wallets = (db.lmsWallets || []).filter((w) => inScope(w.entityId));
  const staff = people().filter((p) => inScope(p.entityId));
  const sumBy = (type, fn) => wallets.filter((w) => w.type === type).reduce((s, w) => s + fn(w), 0);
  const per = b?.iwPerPerson ?? db.iwPolicy?.initialBalance ?? 0;
  const alloc = {
    iw: pusatView ? per * (b?.headcount || staff.length) + (b?.iwExtra || 0) : per * staff.length,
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
  const plan = budgetOf(db, year + 1);
  return {
    year,
    scoped: !pusatView,
    exists: !!b,
    total,
    iwPerPerson: per,
    headcount: pusatView ? b?.headcount || staff.length : staff.length,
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
    planned: pusatView && plan?.status === 'PLANNED' ? { ...plan } : null,
  };
}

// ---------- Menerapkan anggaran ----------
function newWallet(db, { name, type, entityId, ownerGroup, at, actor }) {
  let unique = name;
  for (let i = 2; db.lmsWallets.some((w) => w.name.trim().toLowerCase() === unique.toLowerCase()); i += 1) unique = `${name} (${i})`;
  const w = {
    id: uid('wl'),
    name: unique,
    type,
    entityId,
    ownerGroup,
    userGroups: [ownerGroup],
    admins: [{ role: 'ADMIN', entityId, nipp: `ADMIN-${entityId}`, name: entName(entityId) }],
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
  if (!cwWallet && cw > 0) cwWallet = newWallet(db, { name: `Corporate Wallet ${year}`, type: 'CW', entityId: HO_ENTITY, ownerGroup: 'Kantor Pusat', at, actor });
  if (cwWallet) {
    // Bagian Corporate Wallet berlaku untuk semua Corporate Wallet; selisihnya masuk wallet terpilih.
    const others = fresh ? 0 : db.lmsWallets.filter((w) => w.type === 'CW' && w.id !== cwWallet.id).reduce((s, w) => s + walletAllocated(w, year), 0);
    move(cwWallet, cw - others, fresh ? 0 : walletAllocated(cwWallet, year));
  }
  const recipients = gwRecipients(db);
  (gw || []).forEach((g) => {
    const r = recipients.find((x) => x.key === g.key);
    let w = db.lmsWallets.find((x) => x.id === (r?.walletId || g.walletId) && x.type === 'GW') || null;
    if (!w && N(g.amount) > 0 && r) w = newWallet(db, { name: r.walletName, type: 'GW', entityId: r.entityId, ownerGroup: r.group, at, actor });
    if (w) move(w, N(g.amount), fresh ? 0 : walletAllocated(w, year));
  });
  return { changed, cwWalletId: cwWallet?.id || null };
}

// Nominal per orang berubah di tengah tahun: selisihnya langsung ditambahkan
// atau dikurangi dari saldo setiap pegawai; saldo tidak pernah minus.
export function shiftIwPerPerson(db, to, { at, actor, note }) {
  const policy = db.iwPolicy;
  const from = policy.initialBalance;
  const delta = N(to) - from;
  if (!delta) return 0;
  db.wallets = db.wallets || {};
  db.walletTx = db.walletTx || [];
  people().forEach((p) => {
    db.wallets[p.id] = db.wallets[p.id] || {};
    const w = (db.wallets[p.id].personal = { label: 'Wallet pribadi', balance: 0, ...(db.wallets[p.id].personal || {}) });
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

const settingsText = (b) => `Total ${rp(b.total)} · IW ${rp(b.iwPerPerson)} × ${N(b.headcount).toLocaleString('id-ID')} orang · ${shareText(b)}`;

// Simpan anggaran dari form. Tahun berjalan langsung berlaku (selisih jatah
// ditambah atau dikurangi); tahun depan disimpan sebagai rencana.
export function applyBudgetInput(db, input, { at, actor }) {
  const ctx = budgetContext(db);
  const year = N(input.year);
  if (year !== ctx.year && year !== ctx.year + 1) fail('Anggaran hanya bisa disetel untuk tahun berjalan atau tahun depan.');
  const d = draftBudget(ctx, input);
  if (d.errors.length) fail(d.errors[0]);
  db.walletBudgets = db.walletBudgets || [];
  const old = budgetOf(db, year);
  const next = {
    year,
    status: d.now ? 'ACTIVE' : 'PLANNED',
    total: d.total,
    iwPerPerson: d.per,
    headcount: d.head,
    cwMode: d.mode,
    cwPct: d.pct,
    cw: d.cw,
    iwExtra: d.now ? old?.iwExtra || 0 : 0,
    cwWalletId: d.cwWallet?.id || null,
    gw: d.rows.map((r) => ({ key: r.key, walletId: r.walletId, amount: r.amount })),
    setAt: at,
    setBy: actor,
    source: 'MANUAL',
  };
  let changed = [];
  if (d.now) {
    shiftIwPerPerson(db, d.per, { at, actor, note: `Anggaran ${year} disetel` });
    const res = allocateWallets(db, { year, cw: d.cw, cwWalletId: next.cwWalletId, gw: next.gw }, { at, actor, fresh: false });
    changed = res.changed;
    next.cwWalletId = res.cwWalletId;
  }
  db.walletBudgets = [...db.walletBudgets.filter((b) => b.year !== year), next].sort((a, b) => a.year - b.year);
  logAudit(db, {
    at,
    actor,
    kind: 'DATA',
    action: d.now ? (old ? `Anggaran ${year} diubah` : `Anggaran ${year} disetel`) : `Rencana anggaran ${year} disimpan`,
    walletName: `Anggaran pembelajaran ${year}`,
    before: old ? settingsText(old) : '-',
    after: settingsText(next),
    note: d.now ? `${changed.length} wallet berubah jatahnya` : `Berlaku 1 Januari ${year}`,
  });
  return { status: next.status, year, changed };
}

// ---------- Pergantian tahun ----------
export function rolloverBudget(db, toYear, at = `${toYear}-01-01T00:00:00`) {
  const prev = budgetOf(db, toYear - 1);
  db.walletBudgets = db.walletBudgets || [];
  let next = budgetOf(db, toYear);
  if (prev) {
    // Sisa saldo ditutup; bagian yang ditahan untuk kelas terbit tetap ada.
    (db.lmsWallets || []).forEach((w) => {
      const left = walletAvailable(w);
      if (left > 0) pushTx(w, { at, year: toYear - 1, type: 'CLOSE', amount: left, note: `Sisa ${toYear - 1} ditutup`, requester: SYSTEM_ACTOR });
    });
    prev.status = 'CLOSED';
    if (!next) {
      // Belum ada rencana: setelan tahun lalu dipakai lagi sampai Admin Pusat mengubahnya.
      const recipients = gwRecipients(db);
      next = {
        ...prev,
        year: toYear,
        iwExtra: 0,
        gw: recipients.map((r) => ({ key: r.key, walletId: r.walletId, amount: (prev.gw || []).find((g) => g.key === r.key)?.amount || 0 })),
        setAt: at,
        setBy: SYSTEM_ACTOR,
        source: 'COPIED',
      };
      db.walletBudgets.push(next);
    }
  }
  if (next) {
    db.iwPolicy.initialBalance = next.iwPerPerson;
    db.iwPolicy.history = [...(db.iwPolicy.history || []), { at, amount: next.iwPerPerson, by: next.source === 'COPIED' ? SYSTEM_ACTOR : 'Admin Corpu Pusat', note: `Saldo awal ${toYear}` }];
  }
  rolloverIw(db, toYear, at);
  if (next) {
    const gwSum = (next.gw || []).reduce((s, g) => s + N(g.amount), 0);
    const cw = next.cw ?? Math.max(0, next.total - next.iwPerPerson * next.headcount - gwSum);
    const res = allocateWallets(db, { year: toYear, cw, cwWalletId: next.cwWalletId, gw: next.gw }, { at, actor: SYSTEM_ACTOR, fresh: true });
    next.status = 'ACTIVE';
    next.iwExtra = 0;
    next.cwWalletId = res.cwWalletId;
    logAudit(db, {
      at,
      actor: SYSTEM_ACTOR,
      kind: 'DATA',
      action: `Pergantian tahun: anggaran ${toYear} berlaku`,
      walletName: `Anggaran pembelajaran ${toYear}`,
      before: prev ? settingsText(prev) : '-',
      after: settingsText(next),
      note: next.source === 'COPIED' ? 'Belum ada rencana, setelan tahun lalu dipakai lagi' : 'Sesuai rencana yang disimpan',
    });
  }
}

// Dipanggil saat data dimuat: jalankan pergantian untuk setiap tahun yang terlewat.
export function applyBudgetRollover(db, today = dayjs()) {
  if (!db.iwPolicy) return false;
  let changed = false;
  while (today.year() > db.iwPolicy.periodYear) {
    rolloverBudget(db, db.iwPolicy.periodYear + 1);
    changed = true;
  }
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
  let balance = 0;
  return events
    .map((e, i) => ({ ...e, i }))
    .sort((a, b) => a.at.localeCompare(b.at) || a.i - b.i)
    .map(({ i, delta, ...e }) => {
      const before = balance;
      balance += delta;
      return { ...base, ...e, before, after: balance };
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

export function walletAuditRows(db, scope = null) {
  const visible = (entityId) => !scope?.entityIds || scope.entityIds.includes(entityId);
  const rows = [
    ...(db.walletAudit || []).map((a) => ({ amount: null, before: null, after: null, detail: '', ...a })),
    ...(db.lmsWallets || []).flatMap(walletLedgerRows),
    ...people().flatMap((p) => personalLedgerRows(db, p)),
  ];
  return rows
    .filter((r) => visible(r.entityId))
    .map((r, i) => ({ ...r, order: i, entityName: entName(r.entityId), kindLabel: AUDIT_KINDS[r.kind]?.label || r.kind, walletTypeLabel: r.walletType === 'IW' ? 'Individual Wallet' : WALLET_TYPES[r.walletType]?.label || 'Anggaran' }))
    // Terbaru di atas; pada waktu yang sama, catatan yang terjadi belakangan lebih dulu.
    .sort((a, b) => b.at.localeCompare(a.at) || b.order - a.order);
}

// ---------- Data analitik pemakaian ----------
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
