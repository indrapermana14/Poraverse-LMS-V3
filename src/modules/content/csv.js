// Baca dan tulis CSV untuk templat impor materi. Berkasnya diisi di Excel, jadi
// pembaca ini menerima apa pun yang biasa dihasilkan Excel: pemisah ";" (Excel
// berbahasa Indonesia), "," atau tab, tanda BOM, baris "sep=;", sel berisi
// baris baru di dalam tanda kutip, dan penyandian UTF-8, UTF-16, atau ANSI.
import { csvCell, fromCsv } from '../../data/sheetSafe.js';

export const SEP = ';';
// Baris yang sel pertamanya diawali "#" adalah petunjuk di templat, bukan data.
export const isComment = (cells) => String(cells[0] ?? '').trim().startsWith('#');
const isBlank = (cells) => cells.every((c) => String(c).trim() === '');

// Byte berkas menjadi teks. Excel "CSV (Comma delimited)" di Windows menyimpan
// ANSI, "CSV UTF-8" menyimpan UTF-8 ber-BOM, "Unicode Text" menyimpan UTF-16.
export function decodeBytes(buffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder('utf-16be').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

// Berkas Excel asli (.xlsx = zip, .xls = OLE) tidak bisa dibaca tanpa library.
export function looksLikeExcel(buffer) {
  const b = new Uint8Array(buffer.slice(0, 4));
  return (b[0] === 0x50 && b[1] === 0x4b) || (b[0] === 0xd0 && b[1] === 0xcf && b[2] === 0x11 && b[3] === 0xe0);
}

// Pemisah ditebak dari baris judul kolom: yang paling sering muncul di luar tanda kutip.
function detectSep(text) {
  const line = text.split(/\r\n|\n|\r/).find((l) => l.trim() && !/^"?\s*#/.test(l)) || '';
  const count = { ';': 0, ',': 0, '\t': 0 };
  let inQ = false;
  for (const ch of line) {
    if (ch === '"') inQ = !inQ;
    else if (!inQ && ch in count) count[ch] += 1;
  }
  return Object.keys(count).reduce((best, s) => (count[s] > count[best] ? s : best), ';');
}

// Mengembalikan [{ line, cells }]. `line` = nomor baris seperti terlihat di
// Excel (sel berisi baris baru tetap satu baris). Baris kosong dan baris
// petunjuk dibuang, tetapi nomornya tetap dihitung.
export function parseCsv(input) {
  let text = String(input ?? '').replace(/^﻿/, '');
  let sep = null;
  const hint = text.match(/^sep=(.)\r?\n?/i);
  if (hint) {
    [, sep] = hint;
    text = text.slice(hint[0].length);
  }
  if (!sep) sep = detectSep(text);

  const records = [];
  let row = [];
  let cell = '';
  let inQ = false;
  let quoted = false;
  const endCell = () => {
    row.push(quoted ? cell : cell.trim());
    cell = '';
    quoted = false;
  };
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQ) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') inQ = false;
      else cell += ch;
    } else if (ch === '"' && cell.trim() === '') {
      inQ = true;
      quoted = true;
      cell = '';
    } else if (ch === sep) endCell();
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i += 1;
      endCell();
      records.push(row);
      row = [];
    } else if (quoted && (ch === ' ' || ch === '\t')) {
      // spasi setelah tanda kutip penutup bukan bagian dari isi sel
    } else cell += ch;
  }
  if (cell !== '' || quoted || row.length) {
    endCell();
    records.push(row);
  }
  return records
    .map((cells, i) => ({ line: i + 1, cells: cells.map((c) => fromCsv(c.replace(/\r\n?/g, '\n'))) }))
    .filter((r) => !isBlank(r.cells) && !isComment(r.cells));
}

// Baris (array sel) menjadi teks CSV ber-BOM supaya Excel membaca UTF-8.
export const toCsv = (rows) => `﻿${rows.map((r) => r.map(csvCell).join(SEP)).join('\r\n')}\r\n`;

export function downloadCsvFile(fileName, rows) {
  const blob = new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' });
  const el = document.createElement('a');
  el.href = URL.createObjectURL(blob);
  el.download = fileName;
  document.body.appendChild(el);
  el.click();
  el.remove();
  URL.revokeObjectURL(el.href);
}
