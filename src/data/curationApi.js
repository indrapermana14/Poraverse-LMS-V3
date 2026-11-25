// Atur Rekomendasi: daftar kursus pilihan di beranda peserta. Keputusan:
// docs/decisions/2026-11-25-atur-rekomendasi.md.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { POSITION } from './growthApi';
import { notify } from './notify';
import { RESPONDENT_DIRECTORY } from './seedExtra';
import { descendantIds, entityName, inScope } from './rules';
import { RUMPUN_NAMES, functionsOf } from './orgData';
import { ADMIN_TITLE } from './opsApi';

export const CURATION_LISTS = [
  { key: 'highlight', label: 'Pilihan Pelindo', group: 'Umum' },
  { key: 'assignment', label: 'Penugasan', group: 'Wajib', due: true },
  { key: 'pica', label: 'PICA', group: 'Wajib', due: true },
  { key: 'current', label: 'Kemampuan saat ini', group: 'Wajib', due: true },
  { key: 'fundamental', label: 'Fundamental', group: 'Fundamental' },
  { key: 'competency', label: 'Kompetensi Anda', group: 'Rekomendasi' },
  { key: 'future', label: 'Kemampuan masa depan', group: 'Rekomendasi' },
];
export const CURATION_MAX = 8;

const wait = () => new Promise((r) => setTimeout(r, 120));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const todayIso = () => dayjs().format('YYYY-MM-DD');
const fmt = (d) => dayjs(d).format('D MMM YYYY');
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};
const listOf = (key) => CURATION_LISTS.find((l) => l.key === key) || fail('Daftar tidak ditemukan.');
const ended = (r, today) => !!r.until && r.until < today;

export function curationStatus(r, course, today = todayIso()) {
  if (!course || course.status !== 'PUBLISHED' || course.archived) return 'UNAVAILABLE';
  if (ended(r, today)) return 'ENDED';
  return r.from && r.from > today ? 'SCHEDULED' : 'ACTIVE';
}

function matches(r, person) {
  const has = (list, v) => !list?.length || list.includes(v);
  return (
    descendantIds(r.ownerEntityId).includes(person.entityId) &&
    (!r.entityIds?.length || r.entityIds.some((e) => descendantIds(e).includes(person.entityId))) &&
    has(r.rumpun, person.rumpun) &&
    has(r.functions, person.fungsi)
  );
}

// Kursus kurasi yang tampil untuk seorang pegawai: Pusat dulu, lalu entitas
// makin ke bawah; kursus yang sama hanya sekali.
export function curatedFor(db, key, person, today = todayIso()) {
  const seen = new Set();
  return (db.curation?.[key] || [])
    .filter((r) => matches(r, person) && curationStatus(r, db.courses.find((c) => c.id === r.courseId), today) === 'ACTIVE')
    .sort((a, b) => descendantIds(b.ownerEntityId).length - descendantIds(a.ownerEntityId).length)
    .filter((r) => !seen.has(r.courseId) && seen.add(r.courseId))
    .map((r) => ({ courseId: r.courseId, due: r.due || null, note: [r.note, r.due && `batas ${fmt(r.due)}`].filter(Boolean).join(' · ') }));
}

function assertAdmin(scope) {
  if (scope?.kind !== 'admin') fail('Rekomendasi hanya bisa diatur Admin Corpu.');
}

function log(db, scope, key, ownerEntityId, action) {
  db.curationLog = [{ at: now(), by: `${ADMIN_TITLE[scope.role] || 'Admin Corpu'} · ${entityName(scope.entityId)}`, key, ownerEntityId, action }, ...(db.curationLog || [])];
}

function ownRow(db, scope, key, id) {
  const r = (db.curation[key] || []).find((x) => x.id === id) || fail('Kursus tidak ada di daftar ini.');
  if (!inScope(scope, r.ownerEntityId)) fail('Daftar ini diatur entitas di atas Anda.');
  return r;
}

export async function getCuration({ scope } = {}) {
  await wait();
  assertAdmin(scope);
  const db = loadDb();
  const visible = (owner) => inScope(scope, owner) || descendantIds(owner).includes(scope.entityId);
  const lists = Object.fromEntries(
    CURATION_LISTS.map(({ key }) => [
      key,
      (db.curation?.[key] || [])
        .filter((r) => visible(r.ownerEntityId))
        .sort((a, b) => descendantIds(b.ownerEntityId).length - descendantIds(a.ownerEntityId).length || a.ownerEntityId.localeCompare(b.ownerEntityId))
        .map((r) => {
          const course = db.courses.find((c) => c.id === r.courseId);
          return { ...r, title: course?.title || 'Kursus dihapus', ownerName: entityName(r.ownerEntityId), status: curationStatus(r, course), editable: inScope(scope, r.ownerEntityId) };
        }),
    ]),
  );
  return structuredClone({
    lists,
    log: (db.curationLog || []).filter((l) => visible(l.ownerEntityId)),
    courses: db.courses.filter((c) => c.status === 'PUBLISHED' && !c.archived).map((c) => ({ value: c.id, label: c.title })),
  });
}

export async function saveCurationItem({ scope, key, id, data }) {
  await wait();
  assertAdmin(scope);
  const list = listOf(key);
  return mutate((db) => {
    const row = id ? ownRow(db, scope, key, id) : null;
    const owner = row?.ownerEntityId || scope.entityId;
    const { courseId, note = '', entityIds = [], rumpun = [], functions = [], from, until = null, due = null } = data;
    const course = db.courses.find((c) => c.id === courseId);
    if (!course || course.status !== 'PUBLISHED' || course.archived) fail('Pilih kursus yang sudah terbit.');
    if (!note.trim()) fail('Tuliskan alasan yang tampil ke peserta.');
    if (!from) fail('Isi tanggal mulai tampil.');
    if (until && until < from) fail('Tanggal selesai harus sesudah tanggal mulai.');
    if (list.due && !due) fail('Isi batas waktu untuk daftar Wajib.');
    if (due && due < from) fail('Batas waktu harus sesudah tanggal mulai.');
    if (entityIds.some((e) => !descendantIds(owner).includes(e))) fail('Sasaran entitas di luar cakupan daftar ini.');
    if (rumpun.some((r) => !RUMPUN_NAMES.includes(r)) || functions.some((f) => !(rumpun.length ? rumpun : RUMPUN_NAMES).some((r) => functionsOf(r).includes(f)))) fail('Fungsi jabatan harus dari rumpun yang dipilih.');
    const others = (db.curation[key] || []).filter((r) => r.id !== id && r.ownerEntityId === owner && !ended(r, todayIso()));
    if (others.some((r) => r.courseId === courseId)) fail('Kursus ini sudah ada di daftar.');
    if (others.length >= CURATION_MAX && !(until && until < todayIso())) fail(`Daftar sudah berisi ${CURATION_MAX} kursus. Hapus salah satu dulu.`);
    const value = { courseId, note: note.trim(), entityIds, rumpun, functions, from, until, due: list.due ? due : null };
    if (row) Object.assign(row, value);
    else db.curation[key] = [...(db.curation[key] || []), { id: uid('cur'), ownerEntityId: owner, ...value }];
    // Peserta yang termasuk sasaran diberi tahu; prototype hanya punya data jabatan satu peserta.
    const me = { ...RESPONDENT_DIRECTORY.find((p) => p.id === 'u-peserta'), rumpun: POSITION.rumpun, fungsi: POSITION.fungsi };
    if (!row && curatedFor(db, key, me).some((r) => r.courseId === courseId)) notify(db, { category: 'KURSUS', to: me.id, title: list.due ? 'Kursus wajib baru untuk Anda' : `Kursus baru di ${list.label}`, subject: course.title, link: `/belajar/kursus/${courseId}` });
    log(db, scope, key, owner, `${course.title} ${row ? 'diubah' : 'ditambahkan'}`);
    return true;
  });
}

export async function removeCurationItem({ scope, key, id }) {
  await wait();
  assertAdmin(scope);
  return mutate((db) => {
    const r = ownRow(db, scope, key, id);
    db.curation[key] = db.curation[key].filter((x) => x.id !== id);
    log(db, scope, key, r.ownerEntityId, `${db.courses.find((c) => c.id === r.courseId)?.title || 'Kursus'} dihapus`);
    return true;
  });
}

// step -1 naik, 1 turun; hanya bertukar dengan baris milik entitas yang sama.
export async function moveCurationItem({ scope, key, id, step }) {
  await wait();
  assertAdmin(scope);
  return mutate((db) => {
    const r = ownRow(db, scope, key, id);
    const list = db.curation[key];
    const mine = list.filter((x) => x.ownerEntityId === r.ownerEntityId);
    const other = mine[mine.indexOf(r) + step];
    if (!other) return false;
    const [i, j] = [list.indexOf(r), list.indexOf(other)];
    [list[i], list[j]] = [other, r];
    log(db, scope, key, r.ownerEntityId, `Urutan ${db.courses.find((c) => c.id === r.courseId)?.title || 'kursus'} diubah`);
    return true;
  });
}

// Pratinjau isi semua daftar untuk satu sasaran.
export async function previewCuration({ scope, entityId, rumpun = null, fungsi = null }) {
  await wait();
  assertAdmin(scope);
  if (!inScope(scope, entityId)) fail('Entitas di luar cakupan Anda.');
  const db = loadDb();
  return CURATION_LISTS.map((l) => ({
    ...l,
    rows: curatedFor(db, l.key, { entityId, rumpun, fungsi })
      .filter((r) => db.classes.some((k) => k.courseId === r.courseId && !k.archived && k.isPublic !== false))
      .map((r) => ({ ...r, title: db.courses.find((c) => c.id === r.courseId).title })),
  }));
}
