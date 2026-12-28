// Manajemen Kompetensi (catatan user 2026-12-09): kamus kompetensi dan
// pemetaannya ke fungsi jabatan. Rumpun ikut dari fungsi jabatannya.
// Admin Corpu Pusat dan Superadmin mengelola; Admin Corpu Entitas hanya melihat.
// Keputusan: docs/decisions/2026-12-09-manajemen-kompetensi.md.
import dayjs from 'dayjs';
import { loadDb, mutate, uid } from './db';
import { isPusatRole } from './rules';
import { rumpunOfFunction } from './orgData';
import { ADMIN_TITLE } from './opsApi';
import { CLASSIFICATIONS, GENERAL_CLASSIFICATIONS, LEVELS, buildCompetencies, buildCompetencyGroups } from './competencyData';

export { CLASSIFICATIONS, GENERAL_CLASSIFICATIONS, LEVELS };

const wait = () => new Promise((r) => setTimeout(r, 120));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};
const same = (a, b) => (a || '').trim().toLowerCase() === (b || '').trim().toLowerCase();

export const canManageCompetency = (scope) => scope?.kind === 'admin' && isPusatRole(scope.role);

// Dibuat saat pertama dibutuhkan (juga setelah data contoh diatur ulang).
function ensure() {
  const db = loadDb();
  if (db.competency) return db;
  return mutate((d) => {
    d.competency = { groups: buildCompetencyGroups(), items: buildCompetencies() };
    return d;
  });
}

// Rumpun jabatan sebuah kompetensi, diturunkan dari fungsi jabatannya.
export const competencyRumpun = (item) => (item.allFunctions ? [] : [...new Set(item.functions.map(rumpunOfFunction).filter(Boolean))]);
export const isMapped = (item) => item.allFunctions || item.functions.length > 0;

function classesUsing(db, name) {
  return (db.classes || [])
    .filter((k) => !k.archived && (k.competencies || []).includes(name))
    .map((k) => {
      const course = (db.courses || []).find((x) => x.id === k.courseId);
      return { id: k.id, name: k.name, courseId: k.courseId, courseTitle: course?.title || '-' };
    });
}

export async function getCompetencyAdmin({ scope }) {
  await wait();
  const db = ensure();
  const { groups, items } = db.competency;
  return {
    canEdit: canManageCompetency(scope),
    groups,
    items: items.map((it) => {
      const classes = classesUsing(db, it.name);
      return { ...it, groupName: groups.find((x) => x.id === it.groupId)?.name || '-', rumpun: competencyRumpun(it), classes, classCount: classes.length };
    }),
  };
}

// Pilihan kompetensi untuk form kelas: hanya yang aktif.
export async function getCompetencyOptions() {
  await wait();
  const db = ensure();
  return db.competency.items
    .filter((it) => !it.archived)
    .map((it) => ({ name: it.name, classification: it.classification, allFunctions: it.allFunctions, functions: it.functions }));
}

function assertManager(scope) {
  if (!canManageCompetency(scope)) fail('Kompetensi hanya bisa diubah Admin Corpu Pusat atau Superadmin.');
}

// Aturan simpan satu kompetensi; dipakai panel Ubah dan unggahan Excel.
function applyCompetency(db, scope, item, newGroup) {
  const { groups, items } = db.competency;
  const name = (item.name || '').trim();
  const code = (item.code || '').trim().toUpperCase();
  if (!name) fail('Nama kompetensi wajib diisi.');
  if (!CLASSIFICATIONS.some((x) => x.value === item.classification)) fail('Pilih klasifikasi kompetensi.');
  const twin = items.find((x) => x.id !== item.id && same(x.name, name));
  if (twin) fail(`Kompetensi "${twin.name}" sudah ada${twin.archived ? ' di daftar arsip' : ''}.`);
  if (code && items.some((x) => x.id !== item.id && same(x.code, code))) fail(`Kode ${code} sudah dipakai kompetensi lain.`);
  let groupId = item.groupId;
  if (newGroup?.name?.trim()) {
    const gName = newGroup.name.trim();
    const existing = groups.find((x) => same(x.name, gName));
    if (existing) groupId = existing.id;
    else {
      groupId = uid('kg');
      groups.push({ id: groupId, name: gName, classification: item.classification, description: '', createdAt: now() });
    }
  }
  if (!groups.some((x) => x.id === groupId)) fail('Pilih kelompok kompetensi atau buat yang baru.');
  const by = ADMIN_TITLE[scope.role] || 'Admin Corpu';
  const clean = {
    code,
    name,
    classification: item.classification,
    groupId,
    description: (item.description || '').trim(),
    allFunctions: !!item.allFunctions,
    functions: item.allFunctions ? [] : [...new Set(item.functions || [])],
    indicators: Object.fromEntries(LEVELS.map((l) => [l.key, (item.indicators?.[l.key] || '').trim()])),
    updatedAt: now(),
    updatedBy: by,
  };
  if (item.id) {
    const row = items.find((x) => x.id === item.id) || fail('Kompetensi tidak ditemukan.');
    // Kelas menyimpan nama kompetensi; nama baru ikut ke kelas dan draft pengajuan.
    if (row.name !== name) {
      const rename = (list) => (list || []).map((v) => (v === row.name ? name : v));
      (db.classes || []).forEach((k) => (k.competencies = rename(k.competencies)));
      (db.submissions || []).forEach((s) => (s.classes || []).forEach((k) => (k.competencies = rename(k.competencies))));
    }
    Object.assign(row, clean);
    return row.id;
  }
  const id = uid('cp');
  items.unshift({ id, ...clean, archived: false, createdAt: now() });
  return id;
}

export async function saveCompetency({ scope, item, newGroup }) {
  await wait();
  assertManager(scope);
  ensure();
  return mutate((db) => applyCompetency(db, scope, item, newGroup));
}

// Unggahan Excel: rows = baris Baru dan Berubah dari planCompetencyImport
// ({ row, item, groupName }). Semua baris diperiksa dulu pada salinan kamus, jadi
// bila satu baris ditolak tidak ada yang tersimpan. Kompetensi yang tidak ada di
// rows tidak disentuh.
export async function importCompetencies({ scope, rows }) {
  await wait();
  assertManager(scope);
  if (!rows?.length) fail('Tidak ada kompetensi baru atau berubah untuk disimpan.');
  const db = ensure();
  const run = (target) =>
    rows.forEach((r) => {
      try {
        applyCompetency(target, scope, r.item, r.groupName ? { name: r.groupName } : null);
      } catch (e) {
        if (!e.userMessage) throw e;
        fail(`Baris ${r.row}: ${e.userMessage}`);
      }
    });
  run({ competency: JSON.parse(JSON.stringify(db.competency)), classes: [], submissions: [] });
  return mutate((d) => {
    run(d);
    return { added: rows.filter((r) => !r.item.id).length, updated: rows.filter((r) => r.item.id).length };
  });
}

export async function setCompetencyArchived({ scope, id, archived }) {
  await wait();
  assertManager(scope);
  ensure();
  return mutate((db) => {
    const row = db.competency.items.find((x) => x.id === id) || fail('Kompetensi tidak ditemukan.');
    row.archived = !!archived;
    row.updatedAt = now();
    row.updatedBy = ADMIN_TITLE[scope.role] || 'Admin Corpu';
    return row.id;
  });
}

// Pemetaan dari sisi fungsi jabatan: ids = kompetensi yang dipetakan ke fungsi ini.
// Kompetensi "Semua fungsi jabatan" tidak diubah di sini.
export async function setFunctionCompetencies({ scope, fn, ids }) {
  await wait();
  assertManager(scope);
  if (!rumpunOfFunction(fn)) fail('Fungsi jabatan tidak ditemukan.');
  ensure();
  return mutate((db) => {
    const by = ADMIN_TITLE[scope.role] || 'Admin Corpu';
    let changed = 0;
    db.competency.items
      .filter((it) => !it.allFunctions)
      .forEach((it) => {
        const want = ids.includes(it.id);
        const has = it.functions.includes(fn);
        if (want === has) return;
        it.functions = want ? [...it.functions, fn] : it.functions.filter((f) => f !== fn);
        it.updatedAt = now();
        it.updatedBy = by;
        changed += 1;
      });
    return changed;
  });
}
