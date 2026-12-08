// Unduh tabel sebagai CSV atau Excel (.xls berbasis HTML), tanpa dependensi baru.
import { csvCell, textStyle } from './sheetSafe';

// columns: [{ key, label, value?: (row) => any }]
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const cell = (c, r) => (c.value ? c.value(r) : r[c.key]);
const slug = (s) =>
  String(s || 'data')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function save(content, type, name) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const el = document.createElement('a');
  el.href = url;
  el.download = name;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportTable({ title, columns, rows, format = 'xls' }) {
  const name = slug(title);
  if (format === 'csv') {
    const lines = [columns.map((c) => csvCell(c.label)).join(','), ...rows.map((r) => columns.map((c) => csvCell(cell(c, r))).join(','))];
    save(`﻿${lines.join('\n')}`, 'text/csv;charset=utf-8', `${name}.csv`);
    return;
  }
  const head = columns.map((c) => `<th style="background:#E8F1FB;border:1px solid #ccc">${esc(c.label)}</th>`).join('');
  const body = rows.map((r) => `<tr>${columns.map((c) => `<td style="${textStyle(cell(c, r))}border:1px solid #ddd">${esc(cell(c, r))}</td>`).join('')}</tr>`).join('');
  const html = `<html><head><meta charset="utf-8"></head><body><h3>${esc(title)}</h3><table>${`<tr>${head}</tr>`}${body}</table></body></html>`;
  save(html, 'application/vnd.ms-excel;charset=utf-8', `${name}.xls`);
}

// Beberapa kumpulan data dalam satu berkas (tombol "Unduh data" di dashboard dan analitik):
// tiap kumpulan menjadi satu tabel berjudul, berurutan ke bawah.
// sheets: [{ title, columns: [{ label, value: (row) => any }], rows }]; note: keterangan filter.
export function exportSheets({ title, note, sheets, format = 'xls' }) {
  const name = slug(title);
  if (format === 'csv') {
    const blocks = sheets.map((s) => [csvCell(s.title), s.columns.map((c) => csvCell(c.label)).join(','), ...s.rows.map((r) => s.columns.map((c) => csvCell(cell(c, r))).join(','))].join('\n'));
    save(`﻿${[...(note ? [csvCell(note)] : []), ...blocks].join('\n\n')}`, 'text/csv;charset=utf-8', `${name}.csv`);
    return;
  }
  const table = (s) => {
    const head = s.columns.map((c) => `<th style="background:#E8F1FB;border:1px solid #ccc">${esc(c.label)}</th>`).join('');
    const body = s.rows.map((r) => `<tr>${s.columns.map((c) => `<td style="${textStyle(cell(c, r))}border:1px solid #ddd">${esc(cell(c, r))}</td>`).join('')}</tr>`).join('');
    return `<h4>${esc(s.title)}</h4><table><tr>${head}</tr>${body}</table><br>`;
  };
  const html = `<html><head><meta charset="utf-8"></head><body><h3>${esc(title)}</h3>${note ? `<p>${esc(note)}</p>` : ''}${sheets.map(table).join('')}</body></html>`;
  save(html, 'application/vnd.ms-excel;charset=utf-8', `${name}.xls`);
}
