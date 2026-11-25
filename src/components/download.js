import { csvCell, risky } from '@/data/sheetSafe';

// Unduh data tabel sebagai CSV (pemisah ";" untuk Excel berbahasa Indonesia)
// atau Excel (.xls berbasis tabel HTML, tanpa library).
const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const slugify = (t) => String(t || 'data').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

function save(content, type, name) {
  const el = document.createElement('a');
  el.href = URL.createObjectURL(new Blob([content], { type }));
  el.download = name;
  document.body.appendChild(el);
  el.click();
  el.remove();
  setTimeout(() => URL.revokeObjectURL(el.href), 1000);
}

export function downloadCsv(head, rows, fileName) {
  const lines = [head.map(csvCell).join(';'), ...rows.map((r) => r.map(csvCell).join(';'))];
  save(`﻿${lines.join('\r\n')}`, 'text/csv;charset=utf-8', `${slugify(fileName)}.csv`);
}

// Angka ditulis lewat x:num supaya Excel berbahasa Indonesia tidak membaca 3.5 sebagai
// tanggal; deretan angka seperti NIPP tetap teks supaya nol di depan tidak hilang.
const cell = (c) =>
  typeof c === 'number' ? `<td x:num="${c}">${String(c).replace('.', ',')}</td>` : `<td${/^\d+$/.test(c) || risky(c) ? ` style="mso-number-format:'\\@'"` : ''}>${esc(c)}</td>`;

export function downloadXls(head, rows, fileName, title) {
  const html = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><head><meta charset="utf-8"></head><body>
${title ? `<h3>${esc(title)}</h3>` : ''}<table border="1" cellpadding="4"><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>
${rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('')}</table></body></html>`;
  save(html, 'application/vnd.ms-excel;charset=utf-8', `${slugify(fileName)}.xls`);
}
