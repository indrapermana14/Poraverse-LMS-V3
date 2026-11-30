// Master contact person eksternal milik Vendor (2026-11-30): tersimpan otomatis
// dari pengajuan yang dikirim, lalu tinggal dipilih di form kelas berikutnya.
// Contact person pegawai internal tetap dipilih dari data pegawai.
import { loadDb, mutate, uid } from './db';

const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));
const clone = (x) => JSON.parse(JSON.stringify(x));
const fail = (m) => {
  throw new Error(m);
};
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?\d{8,15}$/;
const clean = (v) => String(v || '').trim();
const sameName = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
const vendorOfScope = (scope) => (scope?.kind === 'vendor' && scope.vendorId) || fail('Daftar contact person hanya untuk Vendor.');

function validate({ name, email, phone }) {
  if (!clean(name)) fail('Nama contact person wajib diisi.');
  if (clean(email) && !EMAIL_RE.test(clean(email))) fail('Email contact person tidak valid.');
  if (clean(phone) && !PHONE_RE.test(clean(phone).replace(/[\s-]/g, ''))) fail('Nomor telepon contact person tidak valid.');
}

// Simpan/perbarui contact person eksternal dari kelas-kelas pengajuan (nama sama = diperbarui).
export function rememberContacts(db, vendorId, classes = []) {
  if (!vendorId) return;
  db.vendorContacts = db.vendorContacts || [];
  classes
    .filter((k) => k.contactKind === 'external' && clean(k.contactPerson))
    .forEach((k) => {
      const data = { name: clean(k.contactPerson), email: clean(k.contactEmail), phone: clean(k.contactPhone) };
      const hit = db.vendorContacts.find((c) => c.vendorId === vendorId && sameName(c.name, data.name));
      if (hit) Object.assign(hit, { email: data.email || hit.email, phone: data.phone || hit.phone, updatedAt: new Date().toISOString() });
      else db.vendorContacts.push({ id: uid('cp'), vendorId, ...data, updatedAt: new Date().toISOString() });
    });
}

export async function getVendorContacts({ scope }) {
  await wait();
  if (scope?.kind !== 'vendor') return [];
  return clone((loadDb().vendorContacts || []).filter((c) => c.vendorId === scope.vendorId).sort((a, b) => a.name.localeCompare(b.name, 'id')));
}

export async function saveVendorContact({ scope, id, name, email, phone }) {
  await wait();
  const vendorId = vendorOfScope(scope);
  validate({ name, email, phone });
  return mutate((db) => {
    db.vendorContacts = db.vendorContacts || [];
    const others = db.vendorContacts.filter((c) => c.vendorId === vendorId && c.id !== id);
    if (others.some((c) => sameName(c.name, name))) fail('Nama ini sudah ada di daftar.');
    const data = { name: clean(name), email: clean(email), phone: clean(phone), updatedAt: new Date().toISOString() };
    if (id) {
      const c = db.vendorContacts.find((x) => x.id === id && x.vendorId === vendorId) || fail('Contact person tidak ditemukan.');
      Object.assign(c, data);
      return clone(c);
    }
    const c = { id: uid('cp'), vendorId, ...data };
    db.vendorContacts.push(c);
    return clone(c);
  });
}

export async function deleteVendorContact({ scope, id }) {
  await wait();
  const vendorId = vendorOfScope(scope);
  return mutate((db) => {
    const before = (db.vendorContacts || []).length;
    db.vendorContacts = (db.vendorContacts || []).filter((c) => !(c.id === id && c.vendorId === vendorId));
    if (db.vendorContacts.length === before) fail('Contact person tidak ditemukan.');
    return true;
  });
}
