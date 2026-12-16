// Kartu Group Wallet untuk atasan yang menjadi approver wallet (catatan user
// 2026-12-09). Baca saja: tidak ada saldo atau aturan wallet yang diubah di sini.
//
// Prototype belum menghubungkan atasan dengan wallet: admin wallet disimpan
// sebagai peran + entitas, bukan orang ([[2026-11-18-catatan-user-dan-fase-1]]).
// Jadi penetapan di bawah adalah DATA CONTOH: atasan contoh dianggap approver GH
// untuk Group Wallet di entitasnya. Di sistem asli diambil dari Role Management modul TMS.
import { loadDb } from './db';
import { getLmsWallet } from './opsApi';
import { WALLET_ROLE_TEXT } from './seed';

const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));

const SAMPLE_WALLET_ADMINS = { 'u-atasan': 'GH' };

export async function getTeamGroupWallets({ user } = {}) {
  await wait();
  const role = SAMPLE_WALLET_ADMINS[user?.id] || null;
  if (!role) return { role: null, roleLabel: '', wallets: [] };
  const db = loadDb();
  const ids = (db.lmsWallets || []).filter((w) => w.type === 'GW' && w.entityId === (user.entityId || 'e0')).map((w) => w.id);
  // Saldo, dana ditahan, dan dana tersedia memakai perhitungan yang sama dengan Manajemen Wallet.
  const wallets = await Promise.all(ids.map((id) => getLmsWallet({ id })));
  return clone({
    role,
    roleLabel: WALLET_ROLE_TEXT[role] || role,
    wallets: wallets
      .map((w) => ({
        id: w.id,
        name: w.name,
        status: w.status,
        entityName: w.entityName,
        ownerGroup: w.ownerGroup || '',
        balance: w.balance,
        held: w.held,
        available: w.available,
        transactions: [...(w.transactions || [])].sort((a, b) => b.at.localeCompare(a.at)),
      }))
      .sort((a, b) => (a.status === b.status ? a.name.localeCompare(b.name) : a.status === 'ACTIVE' ? -1 : 1)),
  });
}
