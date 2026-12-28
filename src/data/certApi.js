// "Backend" tiruan modul Sertifikat: template, database sertifikat lintas kanal,
// sinkronisasi, penerbitan manual, dan sertifikat luar LMS milik pegawai.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { MIN_REASON, notify } from './notify';
import { PEOPLE, USERS } from './seed';
import { CERT_CHANNELS, SYNC_POOL, TEMPLATE_CATEGORIES, defaultDesign } from './seedExtra';
import { formatDetik } from './format';
import { CERT_TYPES, certRecordStatus, entityName, expiryFrom, inScope, resolveTemplate } from './rules';
import { snapshotIfChanged, snapshotTemplate, versionAsTemplate } from './templateVersions';
import { hasQrSignature, toQrSignatureDesign } from './certDesign';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
function fail(message) {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
}

const person = (id) => {
  const u = Object.values(USERS).find((x) => x.id === id);
  if (u) return { name: u.name, nipp: u.nipp, entityId: u.entityId || 'e0' };
  const p = PEOPLE.find((x) => x.id === id);
  return p ? { name: p.name, nipp: p.nipp, entityId: p.entityId } : { name: 'Peserta', nipp: '-', entityId: 'e0' };
};

// ---------- Template ----------

function canEditTemplate(t, scope) {
  if (scope?.kind === 'admin') return t.ownerType === 'corpu' && inScope(scope, t.entityId);
  if (scope?.kind === 'vendor') return t.ownerType === 'vendor' && t.ownerVendorId === scope.vendorId;
  return false;
}

function templateVisible(t, scope) {
  if (scope?.kind === 'admin') return true;
  if (scope?.kind === 'vendor') return (t.ownerType === 'corpu' && t.status === 'ACTIVE') || t.ownerVendorId === scope.vendorId;
  return t.status === 'ACTIVE' && t.ownerType === 'corpu';
}

function usageCount(db, templateId) {
  return db.classes.filter((k) => !k.archived && Object.values(k.certTemplates || {}).includes(templateId)).length;
}

const versionTemplateId = (db, vid) => db.templateVersions?.[vid]?.templateId;
function issuedCount(db, templateId) {
  const fromEnr = db.enrollments.reduce((s, e) => s + (e.certificates || []).filter((c) => versionTemplateId(db, c.templateVersionId) === templateId).length, 0);
  return fromEnr + (db.certRecords || []).filter((r) => r.templateId === templateId).length;
}

function templateRow(db, t, scope) {
  return {
    ...t,
    canEdit: canEditTemplate(t, scope),
    ownerName: t.ownerType === 'vendor' ? db.vendors.find((v) => v.id === t.ownerVendorId)?.name || 'Vendor' : `Corpu ${entityName(t.entityId)}`,
    usage: usageCount(db, t.id),
    issued: issuedCount(db, t.id),
    versionCount: Object.values(db.templateVersions || {}).filter((v) => v.templateId === t.id).length,
  };
}

export async function getCertTemplates({ scope } = {}) {
  await wait();
  const db = loadDb();
  return clone(
    (db.certTemplates || [])
      .filter((t) => templateVisible(t, scope))
      .map((t) => templateRow(db, t, scope))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
  );
}

export async function getCertTemplate({ id, scope }) {
  await wait();
  const db = loadDb();
  const t = (db.certTemplates || []).find((x) => x.id === id);
  if (!t) fail('Template tidak ditemukan.');
  return clone(templateRow(db, t, scope));
}

export function newTemplateDraft({ scope }) {
  const vendor = scope?.kind === 'vendor';
  return {
    id: null,
    title: '',
    desc: '',
    category: 'kehadiran',
    status: 'ACTIVE',
    ownerType: vendor ? 'vendor' : 'corpu',
    ownerVendorId: vendor ? scope.vendorId : null,
    entityId: vendor ? null : scope?.entityId || 'e0',
    orientation: 'LANDSCAPE',
    size: 'A4',
    margin: { top: 15, right: 15, bottom: 15, left: 15 },
    validity: { lifetime: false, value: 4, unit: 'YEAR' },
    signer: { mode: 'manual', presetId: null, name: '', nipp: '', title: '', heading: '' },
    design: defaultDesign({ category: 'kehadiran', official: true }),
  };
}

// Kolom hitungan dari templateRow tidak ikut disimpan.
const COMPUTED = ['canEdit', 'ownerName', 'usage', 'issued', 'versionCount'];

export async function saveCertTemplate({ scope, template }) {
  await wait();
  return mutate((db) => {
    const t = Object.fromEntries(Object.entries(template).filter(([k]) => !COMPUTED.includes(k)));
    if (!(t.title || '').trim()) fail('Isi nama template.');
    if ((t.desc || '').length > 200) fail('Deskripsi template maksimal 200 karakter.');
    if (!TEMPLATE_CATEGORIES[t.category]) fail('Pilih kategori template.');
    if (!(t.signer?.name || '').trim()) fail('Isi nama penandatangan.');
    if (!(t.signer?.title || '').trim()) fail('Isi jabatan penandatangan.');
    if ((t.signer?.nipp || '').trim() && !/^\d{4,10}$/.test(t.signer.nipp.trim())) fail('NIPP penandatangan berisi 4 sampai 10 angka.');
    if (!t.validity?.lifetime && !(Number(t.validity?.value) > 0)) fail('Isi masa aktif sertifikat atau pilih seumur hidup.');
    if (!t.design?.elements?.length) fail('Desain sertifikat masih kosong.');
    // Setiap sertifikat ditandatangani dengan QR; pastikan komponennya selalu ada.
    t.design = toQrSignatureDesign(t.design, t);
    db.certTemplates = db.certTemplates || [];
    const actor = scope?.kind === 'vendor' ? 'Vendor' : 'Admin Corpu';
    if (t.id) {
      const cur = db.certTemplates.find((x) => x.id === t.id);
      if (!cur) fail('Template tidak ditemukan.');
      if (!canEditTemplate(cur, scope)) fail('Anda tidak berhak mengubah template ini.');
      Object.assign(cur, clone(t), { updatedAt: now(), updatedBy: actor });
      snapshotIfChanged(db, cur, now());
      return cur.id;
    }
    const id = uid('tpl');
    const vendor = scope?.kind === 'vendor';
    const created = {
      ...clone(t),
      id,
      ownerType: vendor ? 'vendor' : 'corpu',
      ownerVendorId: vendor ? scope.vendorId : null,
      entityId: vendor ? db.vendors.find((v) => v.id === scope.vendorId)?.entityId || 'e0' : scope?.entityId || 'e0',
      updatedAt: now(),
      updatedBy: actor,
    };
    snapshotTemplate(db, created, now());
    db.certTemplates.unshift(created);
    return id;
  });
}

export async function duplicateCertTemplate({ id, scope }) {
  await wait();
  return mutate((db) => {
    const src = db.certTemplates.find((x) => x.id === id);
    if (!src) fail('Template tidak ditemukan.');
    const vendor = scope?.kind === 'vendor';
    const copy = {
      ...clone(src),
      id: uid('tpl'),
      title: `${src.title} (salinan)`,
      status: 'INACTIVE',
      ownerType: vendor ? 'vendor' : 'corpu',
      ownerVendorId: vendor ? scope.vendorId : null,
      entityId: vendor ? src.entityId : scope?.entityId || 'e0',
      updatedAt: now(),
      updatedBy: vendor ? 'Vendor' : 'Admin Corpu',
    };
    snapshotTemplate(db, copy, now());
    db.certTemplates.unshift(copy);
    return copy.id;
  });
}

export async function setCertTemplateStatus({ id, status, scope }) {
  await wait();
  return mutate((db) => {
    const t = db.certTemplates.find((x) => x.id === id);
    if (!t) fail('Template tidak ditemukan.');
    if (!canEditTemplate(t, scope)) fail('Anda tidak berhak mengubah template ini.');
    t.status = status;
    t.updatedAt = now();
    return true;
  });
}

export async function deleteCertTemplate({ id, scope }) {
  await wait();
  return mutate((db) => {
    const t = db.certTemplates.find((x) => x.id === id);
    if (!t) fail('Template tidak ditemukan.');
    if (!canEditTemplate(t, scope)) fail('Anda tidak berhak menghapus template ini.');
    const used = usageCount(db, id);
    if (used) fail(`Template dipakai di ${used} kelas. Nonaktifkan saja supaya kelas baru tidak memakainya.`);
    db.certTemplates = db.certTemplates.filter((x) => x.id !== id);
    return true;
  });
}

// ---------- Database sertifikat ----------

// Sertifikat yang terbit dari kelas di prototype (enrollment).
function lmsRecords(db) {
  const out = [];
  db.enrollments.forEach((e) => {
    if (!e.certificates?.length) return;
    const cls = db.classes.find((k) => k.id === e.classId);
    const course = db.courses.find((c) => c.id === e.courseId);
    const p = person(e.userId);
    e.certificates.forEach((c) => {
      // Sertifikat Qubisa diterbitkan Qubisa: tanpa template LMS dan tanpa masa berlaku.
      const tpl = c.type === 'qubisa' ? null : versionAsTemplate(db, c.templateVersionId) || resolveTemplate(db.certTemplates, cls, c.type, course?.organizerType === 'vendor' ? course.vendorId : null);
      const issued = (c.issuedAt || '').slice(0, 10);
      out.push({
        id: `lms-${e.id}-${c.type}`,
        enrollmentId: e.id,
        ownerId: e.userId,
        name: p.name,
        nipp: p.nipp,
        entityId: p.entityId,
        title: course?.title || '-',
        className: cls?.name || '',
        kind: c.type === 'qubisa' ? 'Sertifikat dari Qubisa' : CERT_TYPES[c.type]?.label || 'Sertifikat',
        source: c.type === 'qubisa' ? 'QUBISA' : 'LMS',
        fileName: c.fileName || null,
        ...(c.type === 'qubisa' ? { issuer: 'Qubisa' } : {}),
        manualBy: c.manualBy || null,
        issuedAt: issued,
        signedAt: c.issuedAt || issued,
        expiresAt: expiryFrom(issued, tpl?.validity),
        // Sertifikat kelulusan dari kelas berjenis Sertifikasi, atau dari template Sertifikasi.
        skill: c.type === 'completion' && (cls?.classKind === 'sertifikasi' || tpl?.category === 'sertifikasi'),
        templateId: tpl?.id || null,
        templateVersionId: tpl?.versionId || null,
        number: c.number,
        courseId: course?.id,
        vendorId: course?.vendorId || null,
        subconId: cls?.subconId || null,
        learningSeconds: e.learningSeconds || null,
        learningHours: e.learningSeconds ? Math.round(e.learningSeconds / 360) / 10 : null,
        // Data dinamis tambahan untuk template komponen.
        penyelenggara: course?.organizerType === 'vendor' ? db.vendors.find((v) => v.id === course.vendorId)?.name || 'Vendor' : 'Pelindo Corporate University',
        tempat: cls?.method === 'off' ? cls?.location || '' : '',
        pendukung: entityName(course?.entityId) || '',
        nilai: e.progress?.postTest?.score ?? '',
        durationHours: cls?.chapters ? Math.round((cls.chapters.reduce((s, ch) => s + (ch.minutes || 0), 0) / 60) * 10) / 10 : null,
      });
    });
  });
  return out;
}

// Sertifikat keahlian (MoM 23 Des 2026 butir 2.8): yang dihitung di ringkasan sertifikat
// peserta. Sertifikat kelas ditandai `skill` di lmsRecords; unggahan, klaim Learning Hour,
// dan data SAP dikenali dari jenisnya (Keahlian, Uji kompetensi, Sertifikasi, Sertifikat
// Kompetensi). Sertifikat kehadiran dan kelulusan biasa tidak termasuk.
const SKILL_KIND = /keahlian|kompetensi|sertifikasi/i;
export const isSkillCert = (r) => !!r && (r.skill === true || SKILL_KIND.test(r.kind || ''));
const certValid = (r) => !r.verification || r.verification === 'VERIFIED';
// Empat kelompok ringkasan. Tanpa masa berlaku dipisah dari Aktif.
export const SKILL_GROUPS = [
  { value: 'ACTIVE', label: 'Aktif', color: 'teal', match: (r) => isSkillCert(r) && certValid(r) && !!r.expiresAt && r.status === 'ACTIVE' },
  { value: 'EXPIRING', label: 'Segera kadaluarsa', color: 'orange', match: (r) => isSkillCert(r) && certValid(r) && r.status === 'EXPIRING' },
  { value: 'EXPIRED', label: 'Kadaluarsa', color: 'gray', match: (r) => isSkillCert(r) && certValid(r) && r.status === 'EXPIRED' },
  { value: 'NO_EXPIRY', label: 'Tanpa masa berlaku', color: 'blue', match: (r) => isSkillCert(r) && certValid(r) && !r.expiresAt },
];
export const skillCerts = (list) => (list || []).filter((r) => isSkillCert(r) && certValid(r));

function decorate(r) {
  const status = r.verification === 'PENDING' || r.verification === 'REJECTED' ? null : certRecordStatus(r.expiresAt);
  return { ...r, status, entityName: entityName(r.entityId), channel: CERT_CHANNELS[r.source] };
}

function allRecords(db) {
  return [...lmsRecords(db), ...(db.certRecords || [])].map(decorate);
}

// Untuk dashboard laporan: semua sertifikat yang boleh dilihat peran ini.
export function certRecordsFor(db, scope) {
  return allRecords(db).filter((r) => recordVisible(r, scope));
}

function recordVisible(r, scope) {
  if (scope?.kind === 'admin') return inScope(scope, r.entityId) || inScope(scope, r.courseEntityId);
  if (scope?.kind === 'vendor') return CLASS_SOURCES.includes(r.source) && r.vendorId === scope.vendorId;
  if (scope?.kind === 'subcon') return CLASS_SOURCES.includes(r.source) && r.subconId === scope.subconId;
  return false;
}
// Sertifikat yang terikat ke kelas Portaverse (terlihat Vendor/Subcon kelas itu).
const CLASS_SOURCES = ['LMS', 'KEAHLIAN', 'QUBISA'];

export async function getCertRecords({ scope } = {}) {
  await wait();
  const db = loadDb();
  const rows = allRecords(db).filter((r) => recordVisible(r, scope));
  return clone({
    rows: rows.sort((a, b) => (b.issuedAt || '').localeCompare(a.issuedAt || '')),
    lastSyncAt: db.certSync?.lastAt || null,
    pendingSync: SYNC_POOL.filter((x, i) => x.source === 'SAP' && !(db.certSync?.pooled || []).includes(i)).length,
  });
}

export async function getMyCertificates({ userId }) {
  await wait();
  const db = loadDb();
  return clone(
    allRecords(db)
      .filter((r) => r.ownerId === userId)
      .map((r) => ({ ...r, ...recordTemplate(db, r) }))
      .sort((a, b) => (b.issuedAt || '').localeCompare(a.issuedAt || '')),
  );
}

// Desain yang dipakai sertifikat: versi saat terbit, atau template terkini untuk
// data lama tanpa versi. `designChanged` = template sudah diubah sejak terbit.
function recordTemplate(db, r) {
  const current = r.templateId ? (db.certTemplates || []).find((t) => t.id === r.templateId) || null : null;
  const version = versionAsTemplate(db, r.templateVersionId);
  return {
    template: version || current,
    designFrozenAt: version?.savedAt || null,
    designChanged: !!(version && current && current.versionId !== version.versionId),
  };
}

export async function getCertRecord({ id }) {
  await wait(60);
  const db = loadDb();
  const r = allRecords(db).find((x) => x.id === id);
  if (!r) fail('Sertifikat tidak ditemukan.');
  return clone({ ...r, ...recordTemplate(db, r) });
}

// Sinkronisasi SAP (catatan user 2026-11-18): hanya Superadmin, hanya ke SAP.
// Tarik = sertifikat dari SAP masuk ke database Portaverse. Kirim = sertifikat
// terbitan Portaverse diantrekan ke SAP; mekanismenya masih ditentukan IT.
const SYNC_BY = { superadmin: 'Superadmin', crpu: 'Admin Corpu Pusat', entitas: 'Admin Corpu Entitas' };
// Superadmin dan Admin Corpu Pusat menarik semua entitas; Admin Corpu Entitas hanya
// entitasnya dan turunannya (catatan user 2026-12-10).
export async function syncCertificates({ scope }) {
  await wait(900);
  if (scope?.kind !== 'admin') fail('Sinkronisasi hanya bisa dijalankan Superadmin dan Admin Corpu.');
  return mutate((db) => {
    db.certSync = db.certSync || { lastAt: null, pooled: [] };
    const added = [];
    SYNC_POOL.forEach((item, i) => {
      if (db.certSync.pooled.includes(i)) return;
      if (item.source !== 'SAP' || !inScope(scope, item.entityId)) return;
      const r = { ...item, id: uid('cr'), number: `SERT/SAP/${item.issuedAt.slice(0, 4)}/${String(9000 + i)}`, templateId: null, verification: null, syncedAt: now() };
      db.certRecords.unshift(r);
      db.certSync.pooled.push(i);
      added.push(r);
      if (r.ownerId) notify(db, { category: 'SERTIFIKAT', to: r.ownerId, title: 'Sertifikat masuk dari SAP', subject: r.title, link: `/belajar/perkembangan?tab=sertifikat&sertifikat=${r.id}` });
    });
    const at = now();
    db.certSync.lastAt = at;
    const lms = allRecords(db).filter((r) => r.source === 'LMS' && inScope(scope, r.entityId));
    db.certSync.log = [{ at, pulled: added.length, queued: lms.length, by: SYNC_BY[scope.role] || 'Admin Corpu' }, ...(db.certSync.log || [])].slice(0, 20);
    return clone({ added: added.map(decorate), byChannel: { SAP: added.length } });
  });
}

export async function getSapSyncOverview() {
  await wait(80);
  const db = loadDb();
  const lms = allRecords(db)
    .filter((r) => r.source === 'LMS')
    .sort((a, b) => (b.issuedAt || '').localeCompare(a.issuedAt || ''));
  return clone({
    lastAt: db.certSync?.lastAt || null,
    pendingPull: SYNC_POOL.filter((x, i) => x.source === 'SAP' && !(db.certSync?.pooled || []).includes(i)).length,
    sapCount: allRecords(db).filter((r) => r.source === 'SAP').length,
    toSap: lms.slice(0, 12).map(decorate),
    toSapCount: lms.length,
    log: db.certSync?.log || [],
  });
}

// ---------- Verifikasi sertifikat (tujuan QR tanda tangan) ----------

// Alamat yang dibuka saat QR di sertifikat dipindai.
export const verifyPath = (number) => `/verifikasi/${String(number || '').split('/').map(encodeURIComponent).join('/')}`;

// Halaman publik: hanya sertifikat terbitan Portaverse yang bisa diverifikasi.
// NIPP pemegang tidak dikirim; yang tampil hanya data penandatangan.
export async function verifyCertificate({ number }) {
  await wait(60);
  const db = loadDb();
  const key = String(number || '').trim().toUpperCase();
  const r = key ? allRecords(db).find((x) => x.source === 'LMS' && String(x.number || '').toUpperCase() === key) : null;
  if (!r) return { found: false, number: String(number || '').trim() };
  const { template } = recordTemplate(db, r);
  const s = template?.signer || {};
  const preset = (db.signatures || []).find((sg) => sg.id === s.presetId);
  return clone({
    found: true,
    number: r.number,
    name: r.name,
    title: r.title,
    className: r.className || '',
    kind: r.kind,
    issuedAt: r.issuedAt,
    expiresAt: r.expiresAt || null,
    status: r.status || 'ACTIVE',
    signedAt: r.signedAt || r.issuedAt,
    qrSigned: hasQrSignature(template?.design),
    signer: { name: s.name || '', nipp: s.nipp || preset?.nipp || '', title: s.title || '', heading: s.heading || '' },
  });
}

// Penerbitan manual oleh Admin (mis. pelatihan di luar kelas LMS).
export async function issueCertificates({ templateId, title, className, issuedAt, participantIds = [], scope }) {
  await wait();
  return mutate((db) => {
    const tpl = db.certTemplates.find((t) => t.id === templateId);
    if (!tpl || tpl.status !== 'ACTIVE') fail('Pilih template yang aktif.');
    if (!(title || '').trim()) fail('Isi nama kursus atau pelatihan.');
    if (!issuedAt) fail('Isi tanggal terbit.');
    if (!participantIds.length) fail('Pilih minimal satu peserta.');
    db.counters.certificate += participantIds.length;
    const created = participantIds.map((pid, i) => {
      const p = person(pid);
      return {
        id: uid('cr'),
        ownerId: pid,
        name: p.name,
        nipp: p.nipp,
        entityId: p.entityId,
        title: title.trim(),
        className: (className || '').trim(),
        kind: TEMPLATE_CATEGORIES[tpl.category].certName,
        source: 'LMS',
        issuedAt,
        signedAt: now(),
        expiresAt: expiryFrom(issuedAt, tpl.validity),
        templateId: tpl.id,
        templateVersionId: tpl.versionId || snapshotTemplate(db, tpl, now()),
        number: `SERT/MN/${issuedAt.slice(0, 4)}/${String(db.counters.certificate - i).padStart(5, '0')}`,
        verification: null,
        vendorId: scope?.kind === 'vendor' ? scope.vendorId : null,
        issuedBy: scope?.kind === 'vendor' ? 'Vendor' : 'Admin Corpu',
      };
    });
    db.certRecords.unshift(...created);
    created.forEach((c) => notify(db, { category: 'SERTIFIKAT', to: c.ownerId, title: 'Sertifikat terbit', subject: c.title, from: c.issuedBy, link: `/belajar/perkembangan?tab=sertifikat&sertifikat=${c.id}` }));
    return created.length;
  });
}

// Klaim Learning Hour kursus eksternal (catatan user 2026-12-09): satu alur dengan
// "Tambah sertifikat luar". Pegawai mengisi data kursus, sertifikat, dan flyer;
// LH baru ditambahkan setelah Admin Corpu menerima, dan Admin boleh mengoreksi
// jumlahnya. Klaim yang ditolak bisa diperbaiki dan dikirim ulang (rekaman yang
// sama, riwayat penolakan tetap tersimpan).
// Klaim hanya untuk sertifikasi (keputusan user 2026-12-28). Klaim jenis lain yang sudah
// telanjur menunggu tetap bisa diputuskan dengan tipe pelatihannya sendiri.
export const CLAIM_KIND = 'Sertifikasi';
export const TRAINING_TYPES = ['Pelatihan', 'Seminar', 'Workshop', 'Sertifikasi', 'Penjenjangan'];
export const TRAINING_SOURCES = [
  { value: 'pelindo', label: 'Pelindo' },
  { value: 'non-pelindo', label: 'Non-Pelindo' },
];
// Aturan LMS lama: Workshop selalu dari luar Pelindo.
export const sourceAllowed = (type, source) => !(type === 'Workshop' && source === 'pelindo');
export const trainingSourceLabel = (v) => TRAINING_SOURCES.find((x) => x.value === v)?.label || '-';
export const CLAIM_STATUS = {
  PENDING: { label: 'Menunggu peninjauan', color: 'yellow' },
  VERIFIED: { label: 'Diterima', color: 'teal' },
  REJECTED: { label: 'Ditolak', color: 'red' },
};

// Sertifikat luar LMS yang hanya dicatat (catatan user 2026-12-10): tidak terkait kursus
// Portaverse dan tidak diajukan sebagai klaim, jadi LH tidak bertambah.
export const isLhClaim = (r) => r?.source === 'EKSTERNAL' && !r.noLearningHour;

const validMinutes = (m) => Number.isInteger(Number(m)) && Number(m) >= 1 && Number(m) <= 30000;
const sameText = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();
// Data lama belum punya tanggal kursus: tanggal terbit dipakai sebagai gantinya.
const claimStart = (r) => r.startDate || r.issuedAt || '';
const claimEnd = (r) => r.endDate || r.startDate || r.issuedAt || '';

// Satu pelatihan tidak boleh menambah LH dua kali: nama sama dengan tanggal yang
// bertumpuk, atau nomor sertifikat yang sama. Klaim yang ditolak tidak dihitung.
function duplicateClaim(db, { userId, id, title, startDate, endDate, number }) {
  const no = (number || '').trim();
  return (db.certRecords || []).find((x) => {
    // Sertifikat yang hanya dicatat belum pernah menambah LH, jadi boleh diklaim.
    if (x.ownerId !== userId || x.id === id || x.verification === 'REJECTED' || x.noLearningHour) return false;
    if (no && no !== '-' && sameText(x.number, no)) return true;
    return x.source === 'EKSTERNAL' && sameText(x.title, title) && claimStart(x) <= endDate && claimEnd(x) >= startDate;
  });
}

export async function addExternalCertificate({ userId, id = null, title, issuer, startDate, endDate, trainer, description, issuedAt, expiresAt, number, fileName, filePreview, flyerName, flyerPreview, learningMinutes }) {
  await wait();
  return mutate((db) => {
    if (!(title || '').trim()) fail('Isi nama sertifikasi.');
    if (!(issuer || '').trim()) fail('Isi penyelenggara.');
    if (!startDate || !endDate) fail('Isi tanggal mulai dan tanggal selesai kursus.');
    if (endDate < startDate) fail('Tanggal selesai tidak boleh sebelum tanggal mulai.');
    if (endDate > dayjs().format('YYYY-MM-DD')) fail('Klaim hanya untuk kursus yang sudah selesai.');
    if (!(description || '').trim()) fail('Ceritakan singkat apa yang dipelajari di kursus ini.');
    if (!issuedAt) fail('Isi tanggal terbit sertifikat.');
    if (issuedAt < startDate) fail('Tanggal terbit sertifikat tidak boleh sebelum kursus dimulai.');
    if (expiresAt && expiresAt < issuedAt) fail('Tanggal berakhir tidak boleh sebelum tanggal terbit.');
    if (!validMinutes(learningMinutes)) fail('Isi jumlah Learning Hour, 1 sampai 30.000 menit.');
    if (!fileName) fail('Unggah berkas sertifikat (PDF atau gambar).');
    const dup = duplicateClaim(db, { userId, id, title, startDate, endDate, number });
    if (dup)
      fail(
        sameText(dup.number, number) && (number || '').trim() && (number || '').trim() !== '-'
          ? `Nomor sertifikat ini sudah tercatat atas nama Anda ("${dup.title}"). Satu pelatihan hanya bisa menambah Learning Hour satu kali.`
          : `Pelatihan "${dup.title}" pada tanggal yang sama sudah pernah Anda klaim. Satu pelatihan hanya bisa menambah Learning Hour satu kali.`,
      );
    const fields = {
      title: title.trim(),
      kind: CLAIM_KIND,
      issuer: issuer.trim(),
      startDate,
      endDate,
      trainer: (trainer || '').trim(),
      description: description.trim(),
      issuedAt,
      expiresAt: expiresAt || null,
      number: (number || '').trim() || '-',
      fileName,
      filePreview: filePreview || null,
      flyerName: flyerName || '',
      flyerPreview: flyerName ? flyerPreview || null : null,
      claimedMinutes: Number(learningMinutes),
    };
    let r;
    if (id) {
      r = db.certRecords.find((x) => x.id === id && x.ownerId === userId && isLhClaim(x));
      if (!r) fail('Klaim tidak ditemukan.');
      if (r.verification !== 'REJECTED') fail('Hanya klaim yang ditolak yang bisa diperbaiki.');
      Object.assign(r, fields, { verification: 'PENDING', learningMinutes: null, learningHours: null, verificationNote: '', verifiedAt: null, verifiedBy: null, firstSubmittedAt: r.firstSubmittedAt || r.submittedAt || null, submittedAt: now(), resubmitted: (r.resubmitted || 0) + 1 });
    } else {
      const p = person(userId);
      r = { id: uid('cr'), ownerId: userId, name: p.name, nipp: p.nipp, entityId: p.entityId, className: '', source: 'EKSTERNAL', templateId: null, ...fields, verification: 'PENDING', learningMinutes: null, learningHours: null, rejections: [], submittedAt: now() };
      db.certRecords.unshift(r);
    }
    notify(db, {
      category: 'SERTIFIKAT',
      to: `admin:${r.entityId}`,
      title: id ? 'Klaim Learning Hour diperbaiki, menunggu peninjauan' : 'Klaim Learning Hour menunggu peninjauan',
      subject: `${r.name} · ${r.title}`,
      from: r.name,
      link: `/crpu/persetujuan?sertifikat=${r.id}`,
    });
    return r.id;
  });
}

export async function verifyExternalCertificate({ scope, id, approve, note = '', minutes, by = null, competencies = [], trainingType = null, trainingSource = null }) {
  await wait();
  return mutate((db) => {
    const r = db.certRecords.find((x) => x.id === id);
    if (!r || scope?.kind !== 'admin' || !inScope(scope, r.entityId)) fail('Sertifikat tidak ditemukan.');
    if (r.verification !== 'PENDING') fail('Sertifikat ini sudah diputuskan.');
    if (!approve && note.trim().length < MIN_REASON) fail('Tuliskan alasan penolakan, minimal 10 huruf.');
    // Hanya klaim yang menambah LH; sertifikat keahlian dan sertifikat yang hanya dicatat tidak.
    const keahlian = !isLhClaim(r);
    const names = [...new Set((competencies || []).map((c) => (c || '').trim()).filter(Boolean))];
    if (approve && !keahlian) {
      if (!validMinutes(minutes)) fail('Isi Learning Hour yang disetujui, 1 sampai 30.000 menit.');
      if (!names.length) fail('Pilih minimal satu kompetensi terkait.');
      if (r.kind === CLAIM_KIND) trainingType = CLAIM_KIND;
      if (!TRAINING_TYPES.includes(trainingType)) fail('Pilih tipe pelatihan.');
      if (!TRAINING_SOURCES.some((x) => x.value === trainingSource)) fail('Pilih sumber pelatihan.');
      if (!sourceAllowed(trainingType, trainingSource)) fail('Workshop hanya bisa bersumber dari Non-Pelindo.');
    }
    r.verification = approve ? 'VERIFIED' : 'REJECTED';
    r.learningMinutes = approve && !keahlian ? Number(minutes) : null;
    r.learningHours = approve && !keahlian ? Number(minutes) / 60 : null;
    r.verificationNote = note.trim();
    r.verifiedAt = now();
    r.verifiedBy = by;
    if (approve && !keahlian) {
      r.competencies = names;
      r.trainingType = trainingType;
      r.trainingSource = trainingSource;
      // Sertifikat yang sama, yang dulu hanya dicatat, digantikan klaim ini supaya tidak ganda.
      if (r.number !== '-') db.certRecords = db.certRecords.filter((x) => !(x.noLearningHour && x.ownerId === r.ownerId && sameText(x.number, r.number)));
    }
    // Riwayat penolakan disimpan supaya tetap terlihat setelah klaim dikirim ulang.
    if (!approve) r.rejections = [...(r.rejections || []), { at: r.verifiedAt, by: by || 'Admin Corpu', note: r.verificationNote, minutes: r.claimedMinutes ?? null }];
    const subject = keahlian ? (r.source === 'KEAHLIAN' ? 'Sertifikat keahlian' : 'Sertifikat') : 'Klaim Learning Hour';
    notify(db, {
      category: 'SERTIFIKAT',
      to: r.ownerId,
      title: approve ? (keahlian ? `${subject} disetujui` : `Klaim Learning Hour diterima, LH ${formatDetik(r.learningMinutes * 60)} ditambahkan`) : `${subject} ditolak${keahlian ? '' : ', bisa diperbaiki dan dikirim ulang'}`,
      subject: r.title,
      reason: r.verificationNote,
      approved: approve,
      from: by || 'Admin Corpu',
      link: `/belajar/perkembangan?tab=sertifikat&sertifikat=${r.id}`,
    });
    return true;
  });
}

// ---------- Unggah dan tambah sertifikat (UAT sertifikat) ----------
// Peserta menambah miliknya sendiri (diverifikasi Admin Corpu); Vendor dan Admin
// mengunggah untuk peserta (langsung tercatat). Tidak menambah LH. Tidak harus terkait
// kelas Portaverse (catatan user 2026-12-10): dengan kelas menjadi sertifikat keahlian
// (KEAHLIAN), tanpa kelas menjadi sertifikat luar LMS (EKSTERNAL + noLearningHour).
// Vendor tetap harus memilih kelasnya.

// Kelas yang bisa dipilih: peserta = kelasnya yang sudah selesai; Vendor/Admin =
// kelas dalam cakupannya beserta pesertanya.
export async function getUploadTargets({ scope, userId }) {
  await wait(80);
  const db = loadDb();
  const self = !scope || scope.kind === 'peserta';
  const out = [];
  db.classes.forEach((cls) => {
    if (cls.archived) return;
    const course = db.courses.find((c) => c.id === cls.courseId);
    if (!course) return;
    const enr = db.enrollments.filter((e) => e.classId === cls.id && ['ONGOING', 'COMPLETED'].includes(e.status));
    if (self) {
      if (!enr.some((e) => e.userId === userId && e.status === 'COMPLETED')) return;
    } else if (scope.kind === 'vendor') {
      if (course.organizerType !== 'vendor' || course.vendorId !== scope.vendorId) return;
    } else if (scope.kind === 'admin') {
      if (!inScope(scope, course.entityId)) return;
    } else return;
    const participants = enr.map((e) => ({ userId: e.userId, ...person(e.userId) }));
    if (!self && !participants.length) return;
    out.push({ classId: cls.id, courseTitle: course.title, className: cls.name, participants });
  });
  return clone(out.sort((a, b) => a.courseTitle.localeCompare(b.courseTitle, 'id')));
}

// Pegawai yang bisa dipilih Admin untuk sertifikat tanpa kelas.
export async function getCertPeople({ scope }) {
  await wait(80);
  if (scope?.kind !== 'admin') return [];
  const list = [...PEOPLE, USERS.peserta, USERS.atasan].filter(Boolean);
  return list.map((x) => ({ userId: x.id, ...person(x.id) })).filter((p) => inScope(scope, p.entityId));
}

export async function uploadCompetencyCertificate({ scope, uploaderId, classId = null, participantId, kind = 'Keahlian', title, issuer, number, issuedAt, expiresAt, fileName, readFromFile = [] }) {
  await wait();
  return mutate((db) => {
    const self = !scope || scope.kind === 'peserta';
    const ownerId = self ? uploaderId : participantId;
    const cls = classId ? db.classes.find((k) => k.id === classId) : null;
    const course = cls && db.courses.find((c) => c.id === cls.courseId);
    if (classId ? !course : scope?.kind === 'vendor') fail('Pilih kelas Portaverse.');
    if (!ownerId) fail('Pilih pemilik sertifikat.');
    if (!self && !cls && !inScope(scope, person(ownerId).entityId)) fail('Pegawai ini di luar cakupan Anda.');
    if (!fileName) fail('Unggah berkas sertifikat (PDF atau gambar).');
    if (!(title || '').trim()) fail('Isi nama sertifikasi.');
    if (!(issuer || '').trim()) fail('Isi lembaga penerbit.');
    if (!issuedAt) fail('Isi tanggal terbit.');
    if (expiresAt && expiresAt < issuedAt) fail('Tanggal berakhir tidak boleh sebelum tanggal terbit.');
    const no = (number || '').trim();
    if (no && db.certRecords.some((r) => r.ownerId === ownerId && r.verification !== 'REJECTED' && sameText(r.number, no))) fail('Sertifikat dengan nomor ini sudah tercatat untuk pemilik yang sama.');
    const p = person(ownerId);
    const by = self ? 'Peserta' : scope.kind === 'vendor' ? 'Vendor' : 'Admin Corpu';
    const r = {
      id: uid('cr'),
      ownerId,
      name: p.name,
      nipp: p.nipp,
      entityId: p.entityId,
      title: title.trim(),
      className: cls?.name || '',
      classId: cls?.id || null,
      kind,
      source: cls ? 'KEAHLIAN' : 'EKSTERNAL',
      noLearningHour: !cls,
      issuer: issuer.trim(),
      issuedAt,
      expiresAt: expiresAt || null,
      templateId: null,
      number: no || '-',
      fileName,
      courseId: course?.id || null,
      courseEntityId: course?.entityId || null,
      vendorId: course?.organizerType === 'vendor' ? course.vendorId : null,
      subconId: cls?.subconId || null,
      verification: self ? 'PENDING' : null,
      learningMinutes: null,
      learningHours: null,
      uploadedBy: by,
      readFromFile,
      submittedAt: now(),
    };
    db.certRecords.unshift(r);
    if (self) notify(db, { category: 'SERTIFIKAT', to: `admin:${r.entityId}`, title: `${cls ? 'Sertifikat keahlian' : 'Sertifikat'} menunggu persetujuan`, subject: `${r.name} · ${r.title}`, link: `/crpu/persetujuan?sertifikat=${r.id}` });
    else notify(db, { category: 'SERTIFIKAT', to: ownerId, title: `${cls ? 'Sertifikat keahlian' : 'Sertifikat'} ditambahkan`, subject: r.title, from: by, link: `/belajar/perkembangan?tab=sertifikat&sertifikat=${r.id}` });
    return r.id;
  });
}

// Rekap sertifikat yang kadaluarsa pada bulan tertentu (bawaan: Desember tahun ini),
// untuk perencanaan TNA dan uji kompetensi ulang.
export async function getExpiryRecap({ scope, year = dayjs().year(), month = 12 } = {}) {
  await wait();
  const db = loadDb();
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return clone(
    allRecords(db)
      .filter((r) => recordVisible(r, scope) && r.expiresAt && r.expiresAt.startsWith(prefix))
      .sort((a, b) => a.expiresAt.localeCompare(b.expiresAt)),
  );
}
