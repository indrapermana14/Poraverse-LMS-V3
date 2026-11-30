// Teks berformat (deskripsi dan outline kursus) disimpan sebagai HTML dari tiptap.
// Data lama berupa teks biasa tetap dibaca: setiap baris menjadi satu paragraf.
const isHtml = (v) => /^\s*<[a-z]/i.test(v || '');
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function toHtml(value) {
  if (!value) return '';
  if (isHtml(value)) return value;
  return String(value)
    .split('\n')
    .map((l) => `<p>${escape(l)}</p>`)
    .join('');
}

// Teks tanpa tag, untuk cek kosong, pencarian, dan potongan singkat.
export function richPlain(value) {
  if (!value) return '';
  if (!isHtml(value)) return String(value);
  return String(value)
    .replace(/<(br|\/p|\/li|\/h\d)>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

// Baris-baris isi (paragraf atau poin bullet), untuk daftar "Yang akan Anda pelajari".
export const richLines = (value) =>
  richPlain(value)
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
