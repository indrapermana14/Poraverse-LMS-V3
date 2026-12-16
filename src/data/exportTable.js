// Unduh tabel sebagai berkas Excel (.xlsx). Lihat src/components/download.js.
import { downloadWorkbook } from '@/components/download';

// columns: [{ key, label, value?: (row) => any }]
const cell = (c, r) => (c.value ? c.value(r) : r[c.key]);
const toSheet = (name, columns, rows, extra = {}) => ({ name, head: columns.map((c) => c.label), rows: rows.map((r) => columns.map((c) => cell(c, r))), ...extra });

export function exportTable({ title, columns, rows }) {
  return downloadWorkbook(title, [toSheet('Data', columns, rows, { title })]);
}

// Beberapa kumpulan data dalam satu berkas (tombol "Unduh data" di dashboard dan analitik):
// tiap kumpulan menjadi satu sheet, dengan judul dan keterangan filter di atas tabelnya.
// sheets: [{ title, columns: [{ label, value: (row) => any }], rows }]; note: keterangan filter.
export function exportSheets({ title, note, sheets }) {
  return downloadWorkbook(
    title,
    sheets.map((s) => toSheet(s.title, s.columns, s.rows, { title: s.title, note })),
  );
}
