// Unduh data sebagai berkas Excel (.xlsx) memakai write-excel-file (disetujui
// 2026-12-15). Semua tombol unduh data memakai berkas ini; unduhan CSV dihapus
// (catatan user 2026-12-16). Templat impor yang diunggah kembali tetap CSV.
export const slugify = (t) => String(t || 'data').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'data';

const HEAD_STYLE = { fontWeight: 'bold', backgroundColor: '#E8F1FB' };

// Angka tetap angka supaya bisa dijumlah di Excel. Teks (termasuk NIPP dan nomor yang
// diawali nol) tetap teks; di .xlsx teks tidak pernah dijalankan sebagai rumus.
const cellOf = (v) => (typeof v === 'number' && Number.isFinite(v) ? { value: v, type: Number } : { value: v === null || v === undefined ? '' : String(v), type: String });

// Nama sheet: maks. 31 huruf, tanpa []:*?/\, dan tidak boleh kembar.
function sheetName(t, used) {
  const base = String(t || 'Data').replace(/[[\]:*?/\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 31) || 'Data';
  let name = base;
  for (let i = 2; used.has(name.toLowerCase()); i += 1) name = `${base.slice(0, 31 - `(${i})`.length - 1)} (${i})`;
  used.add(name.toLowerCase());
  return name;
}

const width = (h, rows, i) => Math.min(50, Math.max(10, String(h).length + 2, ...rows.slice(0, 300).map((r) => String(r[i] ?? '').length + 2)));

// sheets: [{ name, title?, note?, head: string[], rows: any[][] }]. Satu berkas, satu sheet per kumpulan data.
export async function downloadWorkbook(fileName, sheets) {
  const { default: writeExcelFile } = await import('write-excel-file/browser');
  const used = new Set();
  const list = (sheets.length ? sheets : [{ name: 'Data', head: [], rows: [] }]).map((s) => {
    const pre = [s.title && [{ value: String(s.title), type: String, fontWeight: 'bold' }], s.note && [{ value: String(s.note), type: String }]].filter(Boolean);
    if (pre.length) pre.push([null]);
    return {
      sheet: sheetName(s.name, used),
      data: [...pre, s.head.map((h) => ({ value: String(h), type: String, ...HEAD_STYLE })), ...s.rows.map((r) => r.map(cellOf))],
      columns: s.head.map((h, i) => ({ width: width(h, s.rows, i) })),
      stickyRowsCount: pre.length + 1,
    };
  });
  await writeExcelFile(list).toFile(`${slugify(fileName)}.xlsx`);
}

// Satu tabel. title (opsional) ditulis di baris pertama, mis. nama laporan dan periodenya.
export function downloadExcel(head, rows, fileName, title) {
  return downloadWorkbook(fileName, [{ name: 'Data', title, head, rows }]);
}
