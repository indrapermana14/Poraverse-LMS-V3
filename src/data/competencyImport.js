// Kompetensi lewat Excel (usulan layar tahap 2, 2026-12-28): membaca baris berkas
// unggahan, mencocokkannya dengan kamus kompetensi, lalu menandai tiap baris
// Baru, Berubah, Tidak berubah, atau Salah. Fungsi di sini tidak menyentuh data
// tersimpan; penyimpanan lewat importCompetencies di competencyApi.js.
import { ALL_FUNCTIONS, RUMPUN_JABATAN } from './orgData';
import { CLASSIFICATIONS, LEVELS } from './competencyData';

const INDICATOR_COLUMNS = LEVELS.map((l) => ({ key: l.key, header: `Indikator ${l.label}` }));
export const IMPORT_HEADERS = ['Kode', 'Nama kompetensi', 'Klasifikasi', 'Kelompok kompetensi', 'Definisi', 'Fungsi jabatan', ...INDICATOR_COLUMNS.map((c) => c.header)];
export const IMPORT_STATUS = {
  NEW: { label: 'Baru', color: 'teal' },
  CHANGED: { label: 'Berubah', color: 'blue' },
  SAME: { label: 'Tidak berubah', color: 'gray' },
  ERROR: { label: 'Salah', color: 'red' },
};
const ALL_WORDS = ['semua', 'semua fungsi jabatan'];
const FORMAT_HINT = 'Pakai berkas dari tombol "Unduh format Excel".';

const text = (v) => (v === null || v === undefined ? '' : String(v).trim());
const low = (v) => text(v).toLowerCase();

function itemToRow(it, groups) {
  return [
    it.code,
    it.name,
    it.classification,
    groups.find((g) => g.id === it.groupId)?.name || '',
    it.description,
    it.allFunctions ? 'Semua' : it.functions.join('; '),
    ...INDICATOR_COLUMNS.map((c) => it.indicators?.[c.key] || ''),
  ];
}

// Isi berkas "Unduh format Excel" untuk downloadWorkbook: semua kompetensi aktif, supaya
// admin cukup menyunting baris yang ada atau menambah baris baru. Karena isi baris
// menggantikan data lama (termasuk sel kosong), berkas yang lengkap mencegah data terhapus
// tanpa sengaja; baris yang tidak disentuh terbaca "Tidak berubah".
export function competencyFormatSheets({ items = [], groups = [] } = {}) {
  const active = items.filter((it) => !it.archived);
  const samples = active.map((it) => itemToRow(it, groups));
  const fallback = [
    ['INT-01', 'Integritas', 'Inti', 'Nilai dan Perilaku Inti', 'Bertindak jujur dan memegang komitmen.', 'Semua', 'Memahami aturan perusahaan', '', '', '', ''],
    ['KEU-01', 'Penyusunan Anggaran', 'Teknis Generik', 'Keuangan', 'Menyusun dan mengendalikan anggaran unit kerja.', 'Anggaran; Pengelolaan Keuangan', '', '', '', '', ''],
  ];
  return [
    { name: 'Kompetensi', head: IMPORT_HEADERS, rows: samples.length ? samples : fallback },
    {
      name: 'Petunjuk',
      head: ['Kolom', 'Cara mengisi'],
      rows: [
        ['Kode', 'Boleh kosong. Bila diisi dan kodenya sudah ada, baris itu memperbarui kompetensi berkode sama. Bila kosong, kompetensi dicari lewat namanya dan kodenya tidak diubah.'],
        ['Nama kompetensi', 'Wajib. Tidak boleh sama dengan baris lain di berkas ini.'],
        ['Klasifikasi', 'Wajib. Salah satu pilihan di lembar "Klasifikasi".'],
        ['Kelompok kompetensi', 'Wajib. Kelompok yang belum ada akan dibuat otomatis.'],
        ['Definisi', 'Boleh kosong.'],
        ['Fungsi jabatan', 'Tulis "Semua" bila berlaku untuk semua fungsi jabatan, atau nama fungsi jabatan dari lembar "Fungsi jabatan" dipisah titik koma (;). Boleh kosong: kompetensi ditandai Belum dipetakan.'],
        [INDICATOR_COLUMNS.map((c) => c.header).join(', '), 'Boleh kosong. Satu kolom untuk tiap level.'],
        ['Catatan', 'Isi baris menggantikan data kompetensi yang sama, termasuk kolom yang dikosongkan. Kompetensi yang tidak ada di berkas tidak diubah, tidak diarsipkan, dan tidak dihapus. Lembar "Kompetensi" sudah berisi semua kompetensi aktif: ubah barisnya atau tambah baris baru di bawahnya; baris yang tidak diubah boleh dibiarkan atau dihapus.'],
      ],
    },
    { name: 'Klasifikasi', head: ['Klasifikasi', 'Keterangan'], rows: CLASSIFICATIONS.map((c) => [c.value, c.hint]) },
    { name: 'Fungsi jabatan', head: ['Rumpun jabatan', 'Fungsi jabatan'], rows: RUMPUN_JABATAN.flatMap((r) => r.functions.map((f) => [r.name, f])) },
    { name: 'Kelompok kompetensi', head: ['Kelompok kompetensi', 'Klasifikasi'], rows: groups.map((g) => [g.name, g.classification]) },
  ];
}

// sheetRows: hasil readSheet (baris → sel). current: { items, groups } dari kamus.
// Hasil: { error } bila berkas tidak sesuai format, atau { rows, counts }.
// Baris NEW dan CHANGED membawa `item` dan `groupName` untuk importCompetencies.
export function planCompetencyImport(sheetRows, { items = [], groups = [] } = {}) {
  const table = (sheetRows || []).map((r) => (Array.isArray(r) ? r : []));
  const need = IMPORT_HEADERS.map(low);
  // Baris judul dicari di 10 baris pertama, urutan kolom bebas.
  const headAt = table.slice(0, 10).findIndex((r) => {
    const cells = r.map(low);
    return cells.includes(need[1]) && cells.includes(need[2]);
  });
  if (headAt < 0) return { error: `Judul kolom "Nama kompetensi" dan "Klasifikasi" tidak ditemukan di lembar pertama. ${FORMAT_HINT}` };
  const head = table[headAt].map(low);
  const lost = IMPORT_HEADERS.filter((h) => !head.includes(low(h)));
  if (lost.length) return { error: `Kolom berikut tidak ada di berkas: ${lost.join(', ')}. ${FORMAT_HINT}` };
  const col = Object.fromEntries(IMPORT_HEADERS.map((h) => [h, head.indexOf(low(h))]));

  const fnByLow = new Map(ALL_FUNCTIONS.map((f) => [low(f), f]));
  const classByLow = new Map(CLASSIFICATIONS.map((c) => [low(c.value), c.value]));
  const seenName = new Map();
  const seenCode = new Map();
  const seenTarget = new Map();
  const rows = [];

  table.forEach((cells, i) => {
    if (i <= headAt || !cells.some((c) => text(c))) return;
    const row = i + 1;
    const at = (h) => text(cells[col[h]]);
    const code = at('Kode').toUpperCase();
    const name = at('Nama kompetensi');
    const classText = at('Klasifikasi');
    const groupName = at('Kelompok kompetensi');
    const out = { row, name: name || '-', classification: classText || '-' };
    const bad = (note) => rows.push({ ...out, status: 'ERROR', note });

    const problems = [];
    if (!name) problems.push('Nama kompetensi kosong.');
    const classification = classByLow.get(low(classText));
    if (!classText) problems.push('Klasifikasi kosong.');
    else if (!classification) problems.push(`Klasifikasi "${classText}" tidak dikenal. Pilihan: ${CLASSIFICATIONS.map((c) => c.value).join(', ')}.`);
    if (!groupName) problems.push('Kelompok kompetensi kosong.');
    const parts = at('Fungsi jabatan').split(';').map((p) => p.trim()).filter(Boolean);
    const allFunctions = parts.some((p) => ALL_WORDS.includes(p.toLowerCase()));
    const unknown = allFunctions ? [] : parts.filter((p) => !fnByLow.has(p.toLowerCase()));
    if (unknown.length) problems.push(`Fungsi jabatan ${unknown.map((p) => `"${p}"`).join(', ')} tidak dikenal. Pakai nama di lembar "Fungsi jabatan" dan pisahkan dengan titik koma.`);
    if (problems.length) return bad(problems.join(' '));
    out.classification = classification;

    if (seenName.has(low(name))) return bad(`Nama sama dengan baris ${seenName.get(low(name))} di berkas ini.`);
    if (code && seenCode.has(code)) return bad(`Kode ${code} sama dengan baris ${seenCode.get(code)} di berkas ini.`);

    // Dicocokkan lewat Kode; bila Kode kosong atau belum dipakai, lewat nama.
    const byCode = code ? items.find((x) => low(x.code) === low(code)) : null;
    const byName = items.find((x) => low(x.name) === low(name));
    const target = byCode || byName || null;
    if (byCode && byName && byName.id !== byCode.id) return bad(`Kode ${code} milik "${byCode.name}", tetapi nama "${byName.name}" sudah dipakai kompetensi lain.`);
    if (target && seenTarget.has(target.id)) return bad(`Kompetensi "${target.name}" sudah diisi di baris ${seenTarget.get(target.id)} berkas ini.`);

    const group = groups.find((g) => low(g.name) === low(groupName));
    const functions = allFunctions ? [] : [...new Set(parts.map((p) => fnByLow.get(p.toLowerCase())))];
    const item = {
      ...(target ? { id: target.id } : {}),
      // Kode kosong pada kompetensi yang sudah ada berarti kodenya tidak diubah.
      code: code || target?.code || '',
      name,
      classification,
      groupId: group?.id || null,
      description: at('Definisi'),
      allFunctions,
      functions,
      indicators: Object.fromEntries(INDICATOR_COLUMNS.map((c) => [c.key, at(c.header)])),
    };
    const groupNote = group ? '' : `Kelompok baru "${groupName}" akan dibuat.`;

    let status = 'NEW';
    let note = groupNote;
    if (target) {
      const sameSet = (a, b) => a.length === b.length && a.every((v) => b.includes(v));
      const changed = [
        low(item.code) !== low(target.code) && 'Kode',
        item.name !== target.name && 'Nama kompetensi',
        item.classification !== target.classification && 'Klasifikasi',
        item.groupId !== target.groupId && 'Kelompok kompetensi',
        item.description !== text(target.description) && 'Definisi',
        (item.allFunctions !== !!target.allFunctions || !sameSet(item.functions, target.allFunctions ? [] : target.functions || [])) && 'Fungsi jabatan',
        ...INDICATOR_COLUMNS.map((c) => item.indicators[c.key] !== text(target.indicators?.[c.key]) && c.header),
      ].filter(Boolean);
      if (changed.length && target.archived) return bad(`Kompetensi "${target.name}" ada di daftar arsip. Pulihkan dulu sebelum diubah.`);
      status = changed.length ? 'CHANGED' : 'SAME';
      note = changed.length ? [changed.join(', '), groupNote].filter(Boolean).join('. ') : '';
    }
    seenName.set(low(name), row);
    if (code) seenCode.set(code, row);
    if (target) seenTarget.set(target.id, row);
    rows.push({ ...out, name, status, note, ...(status === 'SAME' ? {} : { item, groupName }) });
  });

  if (!rows.length) return { error: 'Berkas belum berisi kompetensi. Isi mulai baris di bawah judul kolom.' };
  const counts = Object.fromEntries(Object.keys(IMPORT_STATUS).map((s) => [s, rows.filter((r) => r.status === s).length]));
  return { rows, counts };
}
