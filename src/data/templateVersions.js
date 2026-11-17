// Versi desain template sertifikat. Setiap kali tampilan template berubah,
// salinan desainnya disimpan sebagai versi baru. Sertifikat menyimpan versi
// yang berlaku saat terbit, jadi mengubah template tidak mengubah sertifikat
// yang sudah ada. Satu versi dipakai bersama banyak sertifikat supaya gambar
// (latar, tanda tangan) tidak tersalin per sertifikat.
// Modul ini tidak mengimpor seed/db agar bisa dipakai oleh keduanya.

const VISUAL_FIELDS = ['title', 'category', 'orientation', 'size', 'margin', 'validity', 'signer', 'design'];
const visualKey = (t) => JSON.stringify(VISUAL_FIELDS.map((f) => t[f] ?? null));
const copy = (v) => JSON.parse(JSON.stringify(v));

export function snapshotTemplate(db, t, at) {
  db.templateVersions = db.templateVersions || {};
  const id = `tv-${t.id}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  db.templateVersions[id] = { id, templateId: t.id, savedAt: at, ...copy(Object.fromEntries(VISUAL_FIELDS.map((f) => [f, t[f] ?? null]))) };
  t.versionId = id;
  return id;
}

// Buat versi baru hanya bila tampilan berbeda dari versi terakhir.
export function snapshotIfChanged(db, t, at) {
  const cur = db.templateVersions?.[t.versionId];
  if (cur && visualKey(cur) === visualKey(t)) return t.versionId;
  return snapshotTemplate(db, t, at);
}

export function ensureVersions(db, at) {
  let changed = false;
  (db.certTemplates || []).forEach((t) => {
    if (!t.versionId || !db.templateVersions?.[t.versionId]) {
      snapshotTemplate(db, t, at);
      changed = true;
    }
  });
  return changed;
}

// Bentuk versi seperti objek template supaya bisa langsung digambar.
export function versionAsTemplate(db, versionId) {
  const v = db.templateVersions?.[versionId];
  if (!v) return null;
  return { ...v, id: v.templateId, versionId: v.id };
}
