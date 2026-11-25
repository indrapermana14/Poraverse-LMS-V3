// Teks pengguna yang diawali = + - @ dijalankan Excel sebagai rumus; nomor biasa dibiarkan.
export const risky = (v) => typeof v === 'string' && /^[=+\-@\t\r]/.test(v) && !/^[+-]?[\d\s.,()-]*$/.test(v);
export const csvText = (v) => (risky(v) ? `'${v}` : String(v ?? ''));
export const csvCell = (v) => `"${csvText(v).replace(/"/g, '""')}"`;
// Kebalikan csvText, untuk template yang diunggah kembali.
export const fromCsv = (v) => (typeof v === 'string' && v[0] === "'" && risky(v.slice(1)) ? v.slice(1) : v);
// Atribut sel tabel .xls (HTML) supaya dibaca sebagai teks.
export const textStyle = (v) => (risky(v) ? "mso-number-format:'\\@';" : '');
