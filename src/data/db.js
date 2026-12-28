import { buildSeed, upgradeDb } from './seed';

// Penyimpanan data tiruan di localStorage. Naikkan KEY bila bentuk data berubah.
const KEY = 'lms-proto-v4';
let cache = null;

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // localStorage bisa tidak tersedia (mode privat); data tetap hidup di memori.
  }
}

export function loadDb() {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      // Ejaan rumpun lama di data tersimpan (rapat BPO 2026-12-23).
      cache = JSON.parse(raw.replaceAll('Sekertariat Perusahaan', 'Sekretariat Perusahaan'));
      if (upgradeDb(cache)) persist();
      return cache;
    }
  } catch {
    // Abaikan data rusak, pakai data contoh.
  }
  cache = buildSeed();
  persist();
  return cache;
}

export function resetDb() {
  cache = buildSeed();
  persist();
  return cache;
}

export function mutate(fn) {
  const db = loadDb();
  const result = fn(db);
  persist();
  return result;
}

export const uid = (prefix) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
