// Template atribut kelas (CSV) untuk diisi di Excel lalu diimpor kembali.
// Pemisah ";" agar langsung terbaca per kolom di Excel berbahasa Indonesia.
// Baris dicocokkan lewat kolom "No" (urutan kelas di pengajuan).
import { csvCell, fromCsv } from '@/data/sheetSafe';
import { CERT_TYPES, METHODS, applyClassRules, defaultClassName } from '@/data/rules';
import { CATEGORY_NOW, CLASS_CATEGORIES, CLASS_KINDS, CLASS_TYPES, DIFFICULTIES, PAYMENT_METHODS, labelOf } from '@/data/classOptions';

const SEP = ';';
const yesNo = (v) => (v ? 'Ya' : 'Tidak');

const COLUMNS = [
  { head: 'No', get: (c, i) => i + 1 },
  { head: 'Batch', get: (c) => Number(c.batch) || 1 },
  { head: 'Tipe', get: (c, i, all) => defaultClassName(all, i) },
  { head: 'Nama kelas', key: 'name', get: (c) => c.name || '' },
  { head: 'Kategori kelas (Corporate Foundation / Leadership / Business & Operational / Functional / Individual Development Program)', key: 'category', get: (c) => labelOf(CLASS_CATEGORIES, c.category) },
  { head: 'Jenis kelas (Pelatihan / Workshop / Sertifikasi)', key: 'classKind', get: (c) => labelOf(CLASS_KINDS, c.classKind) },
  { head: 'Tipe kelas (Internal / Eksternal)', key: 'classType', get: (c) => labelOf(CLASS_TYPES, c.classType) },
  { head: 'Tingkat kesulitan (Basic / Intermediate / Advanced)', key: 'difficulty', get: (c) => labelOf(DIFFICULTIES, c.difficulty) },
  { head: 'Metode (Online / Offline)', key: 'method', get: (c) => METHODS[c.method]?.label || '' },
  { head: 'Lokasi atau tautan', key: 'location', get: (c) => c.location || '' },
  { head: 'Tanggal mulai (YYYY-MM-DD)', key: 'startDate', get: (c) => c.startDate || '' },
  { head: 'Waktu mulai (HH:MM)', key: 'startTime', get: (c) => c.startTime || '' },
  { head: 'Tanggal selesai (YYYY-MM-DD)', key: 'endDate', get: (c) => c.endDate || '' },
  { head: 'Waktu selesai (HH:MM)', key: 'endTime', get: (c) => c.endTime || '' },
  { head: 'Peserta minimum', key: 'minParticipants', get: (c) => c.minParticipants ?? '' },
  { head: 'Peserta maksimum', key: 'quota', get: (c) => c.quota ?? '' },
  { head: 'Harga katalog (Rp)', key: 'price', get: (c) => c.price ?? '' },
  { head: 'Akses publik (Ya/Tidak)', key: 'isPublic', get: (c) => (c.isPublic === null || c.isPublic === undefined ? '' : yesNo(c.isPublic)) },
  { head: 'Metode pembayaran (Individual Wallet / Corporate Wallet / Group Wallet / Entitas Wallet)', key: 'paymentMethod', get: (c) => PAYMENT_METHODS[c.paymentMethod]?.label || '' },
  { head: 'Sertifikat (Kehadiran / Kelulusan)', key: 'certificates', get: (c) => (c.certificates || []).map((k) => CERT_TYPES[k]?.short).join(', ') },
  { head: 'Pre-test (Ya/Tidak)', key: 'hasPreTest', get: (c) => yesNo(c.hasPreTest) },
  { head: 'Post-test (Ya/Tidak)', key: 'hasPostTest', get: (c) => yesNo(c.hasPostTest) },
  { head: 'Batas nilai lulus', key: 'passingGrade', get: (c) => c.passingGrade ?? '' },
  { head: 'Persetujuan admin (Ya/Tidak)', key: 'needApproval', get: (c) => yesNo(c.needApproval) },
  { head: 'Contact person', key: 'contactPerson', get: (c) => c.contactPerson || '' },
  { head: 'Kompetensi', key: 'competency', get: (c) => c.competency || '' },
  { head: 'Deskripsi kelas', key: 'description', get: (c) => c.description || '' },
];

const quote = csvCell;

export function downloadTemplate(classes, title = 'kursus') {
  const lines = [COLUMNS.map((c) => quote(c.head)).join(SEP), ...classes.map((cls, i) => COLUMNS.map((c) => quote(c.get(cls, i, classes))).join(SEP))];
  const blob = new Blob([`﻿${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8' });
  const el = document.createElement('a');
  el.href = URL.createObjectURL(blob);
  el.download = `template-atribut-kelas-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'kursus'}.csv`;
  document.body.appendChild(el);
  el.click();
  el.remove();
  URL.revokeObjectURL(el.href);
}

function parseCsv(text) {
  const clean = text.replace(/^﻿/, '');
  const firstLine = clean.split(/\r?\n/)[0] || '';
  const sep = (firstLine.match(/;/g) || []).length >= (firstLine.match(/,/g) || []).length ? ';' : ',';
  const rows = [];
  let row = [];
  let cell = '';
  let inQ = false;
  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    if (inQ) {
      if (ch === '"' && clean[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') inQ = false;
      else cell += ch;
    } else if (ch === '"') inQ = true;
    else if (ch === sep) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && clean[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => String(c).trim() !== '')).map((r) => r.map(fromCsv));
}

const toBool = (v) => /^(ya|y|yes|true|1)$/i.test(String(v).trim());
const toNumber = (v) => {
  const d = String(v).replace(/[^\d]/g, '');
  return d === '' ? '' : Number(d);
};
function toDate(v) {
  const s = String(v).trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
  m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  return undefined;
}
// Isi berkas dari template lama (sebelum 2026-12-28).
const OLD_METHODS = { 'belajar mandiri': 'olv', 'online tatap maya': 'olv', 'tatap muka': 'off', hybrid: 'off' };
function toMethod(v) {
  const s = String(v).trim().toLowerCase();
  if (!s) return '';
  const old = OLD_METHODS[s.split(' (')[0]];
  if (old) return old;
  const hit = Object.entries(METHODS).find(([k, m]) => k === s || m.label.toLowerCase() === s);
  return hit ? hit[0] : undefined;
}
const toTime = (v) => {
  const m = String(v).trim().match(/^(\d{1,2})[:.](\d{2})$/);
  return m && Number(m[1]) < 24 && Number(m[2]) < 60 ? `${m[1].padStart(2, '0')}:${m[2]}` : undefined;
};
const fromList = (list) => (v) => {
  const s = String(v).trim().toLowerCase();
  return list.find((x) => x.value === s || x.label.toLowerCase() === s)?.value;
};
const toPayment = (v) => {
  const s = String(v).trim().toLowerCase();
  return Object.entries(PAYMENT_METHODS).find(([k, p]) => k.toLowerCase() === s || p.label.toLowerCase() === s)?.[0];
};

function toCerts(v) {
  const parts = String(v)
    .split(/[,+/]/)
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  const out = Object.entries(CERT_TYPES)
    .filter(([k, c]) => parts.some((p) => p === k || p === c.short.toLowerCase() || p === c.label.toLowerCase()))
    .map(([k]) => k);
  return out;
}

// Mengembalikan { classes, updated, problems }. Kolom yang kosong di berkas
// tidak menghapus isian yang sudah ada, kecuali kolom teks bebas.
export async function importAttributes(file, classes) {
  const rows = parseCsv(await file.text());
  if (rows.length < 2) return { classes, updated: 0, problems: ['Berkas tidak berisi baris kelas.'] };
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const col = (prefix) => head.findIndex((h) => h.startsWith(prefix.toLowerCase()));
  const idx = Object.fromEntries(COLUMNS.filter((c) => c.key).map((c) => [c.key, col(c.head.split(' (')[0])]));
  const noCol = col('No');
  if (noCol < 0) return { classes, updated: 0, problems: ['Kolom "No" tidak ditemukan. Gunakan template yang diunduh dari halaman ini.'] };

  const next = classes.map((c) => ({ ...c }));
  const problems = [];
  let updated = 0;
  rows.slice(1).forEach((r, line) => {
    const no = Number(String(r[noCol]).trim());
    const target = next[no - 1];
    if (!target) {
      problems.push(`Baris ${line + 2}: kelas nomor ${r[noCol]} tidak ada di pengajuan.`);
      return;
    }
    const val = (key) => (idx[key] >= 0 ? String(r[idx[key]] ?? '') : null);
    const set = (key, parsed, label) => {
      const raw = val(key);
      if (raw === null || raw.trim() === '') return;
      if (parsed === undefined) problems.push(`Kelas ${no}: ${label} "${raw}" tidak dikenali.`);
      else target[key] = parsed;
    };
    ['name', 'location', 'contactPerson', 'competency', 'description'].forEach((k) => {
      if (val(k) !== null) target[k] = val(k).trim();
    });
    set('method', toMethod(val('method') ?? ''), 'Metode');
    set('startDate', toDate(val('startDate') ?? ''), 'Tanggal mulai');
    set('endDate', toDate(val('endDate') ?? ''), 'Tanggal selesai');
    // Template lama: kolom "Kategori kelas" berisi jenis kelas.
    const oldKind = idx.classKind < 0 && fromList(CLASS_KINDS)(val('category') ?? '');
    if (oldKind) target.classKind = oldKind;
    // Nama kategori sebelumnya (General, Fundamental, IDP Program) tetap dikenali.
    else set('category', fromList(CLASS_CATEGORIES)(CATEGORY_NOW[(val('category') ?? '').trim().toLowerCase()] || (val('category') ?? '')), 'Kategori kelas');
    set('classKind', fromList(CLASS_KINDS)(val('classKind') ?? ''), 'Jenis kelas');
    set('classType', fromList(CLASS_TYPES)(val('classType') ?? ''), 'Tipe kelas');
    set('difficulty', fromList(DIFFICULTIES)(val('difficulty') ?? ''), 'Tingkat kesulitan');
    set('startTime', toTime(val('startTime') ?? ''), 'Waktu mulai');
    set('endTime', toTime(val('endTime') ?? ''), 'Waktu selesai');
    set('minParticipants', toNumber(val('minParticipants') ?? ''), 'Peserta minimum');
    set('paymentMethod', toPayment(val('paymentMethod') ?? ''), 'Metode pembayaran');
    if ((val('isPublic') ?? '').trim()) target.isPublic = toBool(val('isPublic'));
    set('quota', toNumber(val('quota') ?? ''), 'Peserta maksimum');
    set('price', toNumber(val('price') ?? ''), 'Harga');
    set('passingGrade', toNumber(val('passingGrade') ?? ''), 'Batas nilai lulus');
    const certs = toCerts(val('certificates') ?? '');
    if ((val('certificates') ?? '').trim()) {
      if (certs.length) target.certificates = certs;
      else problems.push(`Kelas ${no}: Sertifikat "${val('certificates')}" tidak dikenali.`);
    }
    ['hasPreTest', 'hasPostTest', 'needApproval'].forEach((k) => {
      if ((val(k) ?? '').trim()) target[k] = toBool(val(k));
    });
    if (target.certificates?.includes('completion')) target.hasPostTest = true;
    next[no - 1] = applyClassRules(target);
    updated += 1;
  });
  return { classes: next, updated, problems };
}
