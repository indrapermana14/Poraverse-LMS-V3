// API Jadwal Tutup Buku. Aturan dan perhitungannya di bookClosing.js.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, adminEntityIds, notify } from './notify';
import { isPusatRole } from './rules';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { walletActor } from './opsApi';
import { logAudit } from './walletBudget';
import { CLOSING_ITEMS, CLOSING_KEYS, closingDates, closingNow, closingProblems, closingYear } from './bookClosing';

const wait = (ms = 100) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}
const dayText = (d) => dayjs(d).format('D MMM YYYY');
export const closingChangeText = (dates, keys = CLOSING_KEYS) => keys.filter((k) => dates?.[k]).map((k) => `${CLOSING_ITEMS[k].label} ${dayText(dates[k])}`).join(' · ');

export async function getBookClosing({ scope } = {}) {
  await wait();
  const db = loadDb();
  const current = closingYear(db);
  const years = [...new Set([current, current + 1, ...Object.keys(db.bookClosing || {}).map(Number)])].sort((a, b) => b - a);
  return clone({
    current,
    canEdit: isPusatRole(scope?.role),
    now: closingNow(db),
    years: years.map((year) => {
      const rec = db.bookClosing?.[year];
      return { year, set: !!rec, dates: closingDates(db, year), history: [...(rec?.history || [])].sort((a, b) => b.at.localeCompare(a.at)) };
    }),
  });
}

export async function saveBookClosing({ scope, by = null, year, dates, reason = '' }) {
  await wait(200);
  if (!isPusatRole(scope?.role)) fail('Jadwal tutup buku hanya bisa diatur Admin Corpu Pusat atau Superadmin.');
  return mutate((db) => {
    const current = closingYear(db);
    if (year !== current && year !== current + 1) fail(`Jadwal ${year} sudah menjadi histori dan tidak bisa diubah.`);
    const rec = db.bookClosing?.[year];
    const before = closingDates(db, year);
    const problems = closingProblems(year, dates, before);
    if (Object.keys(problems).length) fail(Object.values(problems)[0]);
    const changed = rec ? CLOSING_KEYS.filter((k) => dates[k] !== before[k]) : CLOSING_KEYS;
    if (!changed.length) fail('Belum ada tanggal yang diubah.');
    const note = reason.trim();
    if (rec && note.length < MIN_REASON) fail(`Tuliskan alasan perubahan, minimal ${MIN_REASON} huruf.`);
    const pick = (src) => Object.fromEntries(changed.map((k) => [k, src[k]]));
    const actor = walletActor(scope);
    const entry = { id: uid('bc'), at: dayjs().format('YYYY-MM-DDTHH:mm:ss'), by: [by, actor].filter(Boolean).join(' · '), before: rec ? pick(before) : null, after: pick(dates), reason: note };
    db.bookClosing = { ...(db.bookClosing || {}), [year]: { dates: { ...before, ...pick(dates) }, history: [entry, ...(rec?.history || [])] } };
    logAudit(db, { at: entry.at, actor, kind: 'DATA', action: rec ? `Jadwal tutup buku ${year} diubah` : `Jadwal tutup buku ${year} ditetapkan`, walletName: `Jadwal tutup buku ${year}`, before: rec ? closingChangeText(before, changed) : '-', after: closingChangeText(dates, changed), note });
    // Semua admin dikabari; pegawai hanya bila tanggal yang menyangkut pembelian mereka berubah.
    const title = rec ? `Jadwal tutup buku ${year} diubah` : `Jadwal tutup buku ${year} ditetapkan`;
    adminEntityIds(db).forEach((id) => notify(db, { category: 'WALLET', to: `admin:${id}`, title, subject: closingChangeText(dates, changed), reason: note, from: actor, link: `/crpu/tutup-buku?tahun=${year}` }));
    const mine = changed.filter((k) => ['IW', 'PURCHASE'].includes(k));
    if (mine.length) RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta').forEach((p) => notify(db, { category: 'WALLET', to: p.id, title, subject: closingChangeText(dates, mine), reason: note, from: 'Admin Corpu Pusat', link: '/belajar/perkembangan#individual-wallet' }));
    return year;
  });
}
