// Aturan saldo Individual Wallet (catatan user 2026-11-19):
// - Saldo berlaku satu tahun kalender (1 Januari – 31 Desember).
// - Pada 1 Januari, sisa saldo tahun sebelumnya hangus, lalu saldo setiap
//   pegawai direset ke saldo awal.
// - Saldo awal ditentukan Admin Corpu Pusat di menu Wallet, sama untuk semua
//   pegawai, dan berlaku mulai reset berikutnya.
// - Top up di tengah tahun ikut hangus di akhir tahun yang sama.
// Riwayat ditulis ke db.walletTx (bentuk tb_lms_transaction) dengan action
// 'expire' untuk saldo hangus dan 'addition' untuk saldo awal.
import dayjs from 'dayjs';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { closingNow, iwLastDate } from './bookClosing';

export const IW_DEFAULT_INITIAL = 2000000;
const WALLET_LABEL = 'Individual Wallet';
// ID lokal (tidak mengimpor db.js supaya tidak terjadi impor melingkar dengan seed.js).
let seq = 0;
const uid = (prefix) => `${prefix}-${Date.now().toString(36)}-${(seq += 1)}`;
const people = () => RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta');

function push(db, tx) {
  if (!db.walletTx) db.walletTx = [];
  db.walletTx.push({ id: uid('wt'), wallet: 'personal', ...tx });
}

const ledgerBalance = (db, userId) =>
  (db.walletTx || [])
    .filter((t) => t.userId === userId && t.wallet === 'personal')
    .reduce((s, t) => s + (t.action === 'addition' ? t.amount : -t.amount), 0);

// Migrasi sekali jalan: kebijakan awal, saldo awal 2026 untuk semua pegawai.
export function ensureIwPolicy(db) {
  if (db.iwPolicy) return false;
  const year = 2026;
  db.iwPolicy = {
    initialBalance: IW_DEFAULT_INITIAL,
    periodYear: year,
    history: [{ at: '2026-01-02T08:00:00', amount: IW_DEFAULT_INITIAL, by: 'Admin Corpu Pusat', note: 'Saldo awal 2026' }],
  };
  db.wallets = db.wallets || {};
  people().forEach((p) => {
    const hasLedger = (db.walletTx || []).some((t) => t.userId === p.id && t.wallet === 'personal');
    if (hasLedger) {
      // Ledger contoh peserta: alokasi awal disamakan dengan saldo awal kebijakan.
      const opening = db.walletTx.find((t) => t.id === 'wt-seed-1' && t.userId === p.id);
      if (opening) {
        opening.amount = IW_DEFAULT_INITIAL;
        opening.note = `Saldo awal ${year}`;
        opening.kind = 'INITIAL';
      }
    } else {
      push(db, { userId: p.id, action: 'addition', amount: IW_DEFAULT_INITIAL, at: '2026-01-06T08:00:00', note: `Saldo awal ${year}`, kind: 'INITIAL' });
    }
    db.wallets[p.id] = db.wallets[p.id] || {};
    db.wallets[p.id].personal = { label: WALLET_LABEL, ...(db.wallets[p.id].personal || {}), balance: Math.max(0, ledgerBalance(db, p.id)) };
  });
  return true;
}

// Pergantian tahun: sisa saldo hangus. Saldo baru diisi saat anggaran tahun itu disetel
// (catatan user 2026-12-15), bukan otomatis di awal tahun.
export function rolloverIw(db, toYear, at = `${toYear}-01-01T00:00:00`) {
  const policy = db.iwPolicy;
  db.wallets = db.wallets || {};
  people().forEach((p) => {
    db.wallets[p.id] = db.wallets[p.id] || {};
    const w = (db.wallets[p.id].personal = { label: WALLET_LABEL, balance: 0, ...(db.wallets[p.id].personal || {}) });
    if (w.balance > 0) push(db, { userId: p.id, action: 'expire', amount: w.balance, at, year: toYear - 1, note: `Sisa saldo ${toYear - 1} hangus` });
    w.balance = 0;
  });
  policy.periodYear = toYear;
  policy.lastResetAt = at;
}

// Dipanggil saat data dimuat: jalankan reset untuk setiap tahun yang terlewat.
export function applyIwRollover(db, today = dayjs()) {
  if (!db.iwPolicy) return false;
  let changed = false;
  while (today.year() > db.iwPolicy.periodYear) {
    rolloverIw(db, db.iwPolicy.periodYear + 1);
    changed = true;
  }
  return changed;
}

export function iwPolicyView(db, today = dayjs()) {
  const p = db.iwPolicy || { initialBalance: 0, periodYear: today.year(), history: [] };
  // Hari terakhir saldo bisa dipakai mengikuti jadwal tutup buku (2026-12-22).
  const validUntil = iwLastDate(db, p.periodYear);
  return {
    periodYear: p.periodYear,
    validUntil,
    resetAt: `${p.periodYear + 1}-01-01`,
    closing: closingNow(db, today),
    daysLeft: Math.max(0, dayjs(validUntil).endOf('day').diff(today, 'day')),
    initialBalance: p.initialBalance,
    lastResetAt: p.lastResetAt || null,
    history: [...(p.history || [])].sort((a, b) => b.at.localeCompare(a.at)),
  };
}

// Peringatan untuk pegawai (catatan user 2026-11-19): saldo masih ada dan masa
// berlaku sudah masuk 2 bulan terakhir (mulai 1 November untuk periode
// 1 Januari – 31 Desember).
export const IW_WARNING_MONTHS = 2;
export function iwExpiryWarning(policy, balance, today = dayjs()) {
  if (!policy || !(balance > 0)) return null;
  const end = dayjs(policy.validUntil).endOf('day');
  const from = end.subtract(IW_WARNING_MONTHS, 'month').add(1, 'day').startOf('day');
  if (today.isBefore(from) || today.isAfter(end)) return null;
  const daysLeft = Math.max(0, end.diff(today, 'day'));
  return { daysLeft, validUntil: policy.validUntil, resetAt: policy.resetAt, balance, initialBalance: policy.initialBalance, urgent: daysLeft <= 14 };
}
