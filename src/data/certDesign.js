// Model desain template sertifikat (versi 2), mengikuti editor sertifikat di
// prototype acuan (Enhancement-LMS-V2-Nextjs/components/CertificateCanvasEditor.tsx),
// ditulis ulang. Murni data/fungsi supaya bisa dipakai seed, renderer, dan editor.
//
// Elemen: { id, type, name, slot?, x, y, w, h, rotation, opacity, hidden?, locked?,
//   text?, src?, fit?, fontSize?, fontFamily?, color?, bold?, italic?, underline?,
//   uppercase?, align?, valign?, lineHeight?, letterSpacing?, fill?, stroke?,
//   strokeWidth?, radius?, shape?, links?, dateFormat?, padding? }
// type: logo | text | signer | image | social | qr | shape | line
// slot: komponen tunggal (mis. logo_kiri_atas); hanya satu per template.

export const DESIGN_VERSION = 2;

export const FONTS = [
  { value: 'sans', label: 'Sans Serif', family: 'Inter, Arial, sans-serif' },
  { value: 'modern', label: 'Modern (Plus Jakarta Sans)', family: "'Plus Jakarta Sans', Inter, Arial, sans-serif" },
  { value: 'serif', label: 'Serif', family: "Georgia, 'Times New Roman', serif" },
  { value: 'mono', label: 'Monospace', family: "'Courier New', monospace" },
  { value: 'script', label: 'Script', family: "'Brush Script MT', 'Segoe Script', 'Snell Roundhand', cursive" },
];
export const fontFamily = (v) => (FONTS.find((f) => f.value === v) || FONTS[0]).family;

// ---------- Data dinamis ----------

// Chip "Sisipkan data dinamis". Semua diisi otomatis dari data sertifikat saat terbit.
export const VARIABLES = [
  { key: 'nama_peserta', label: 'Nama Peserta', source: 'Data pegawai' },
  { key: 'nipp', label: 'NIPP', source: 'Data pegawai' },
  { key: 'judul_pelatihan', label: 'Judul Pelatihan', source: 'Nama kursus' },
  { key: 'nama_kelas', label: 'Nama Kelas', source: 'Nama kelas' },
  { key: 'jenis_sertifikat', label: 'Jenis Sertifikat', source: 'Kategori template' },
  { key: 'penyelenggara', label: 'Penyelenggara', source: 'Vendor penyelenggara atau Corpu' },
  { key: 'tempat', label: 'Tempat', source: 'Lokasi kelas' },
  { key: 'pendukung', label: 'Pendukung', source: 'Entitas pemilik kursus' },
  { key: 'nomor_sertifikat', label: 'No. Sertifikat', source: 'Nomor sertifikat' },
  { key: 'tanggal_terbit', label: 'Tanggal Terbit', source: 'Tanggal sertifikat terbit' },
  { key: 'tanggal_berakhir', label: 'Tanggal Berakhir', source: 'Tanggal terbit + masa aktif' },
  { key: 'masa_berlaku', label: 'Masa Aktif', source: 'Masa aktif template' },
  { key: 'durasi', label: 'Durasi', source: 'Learning Hours kelas' },
  { key: 'nilai', label: 'Nilai', source: 'Nilai post-test peserta' },
];

export const SAMPLE_DATA = {
  nama_peserta: 'Dewi Anggraini',
  nipp: '118734',
  judul_pelatihan: 'Dasar Keselamatan Kerja Pelabuhan',
  nama_kelas: 'Batch 1 · Kelas',
  jenis_sertifikat: 'Sertifikat Kehadiran',
  penyelenggara: 'Pelindo Corporate University',
  tempat: 'Jakarta',
  pendukung: 'PT Pelabuhan Indonesia (Persero)',
  nomor_sertifikat: 'SERT/KL/2026/00812',
  durasi: '16 Jam Pelajaran',
  nilai: '92',
};

export const DATE_FORMATS = [
  { value: 'id_long', label: '30 Maret 2026' },
  { value: 'id_short', label: '30/03/2026' },
  { value: 'en_long', label: 'March 30, 2026' },
];
export const DATE_TOKENS = /\{\{\s*(tanggal_terbit|tanggal_berakhir|masa_berlaku)\s*\}\}/;

const MONTHS_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function formatDateFmt(iso, fmt = 'id_long') {
  if (!iso) return '';
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  if (!y) return '';
  if (fmt === 'id_short') return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
  if (fmt === 'en_long') return `${MONTHS_EN[m - 1]} ${d}, ${y}`;
  return `${d} ${MONTHS_ID[m - 1]} ${y}`;
}

// Masa aktif template: { lifetime, value, unit: 'YEAR' | 'MONTH' }.
export function addValidity(issueIso, v) {
  if (!issueIso || !v || v.lifetime) return null;
  const [y, m, d] = String(issueIso).slice(0, 10).split('-').map(Number);
  const months = v.unit === 'MONTH' ? Number(v.value) || 0 : (Number(v.value) || 0) * 12;
  const target = new Date(Date.UTC(y, m - 1 + months, 1));
  const lastDay = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
  target.setUTCDate(Math.min(d, lastDay));
  return target.toISOString().slice(0, 10);
}
export const validityText = (v) => (!v || v.lifetime ? 'Seumur Hidup' : `${v.value} ${v.unit === 'MONTH' ? 'Bulan' : 'Tahun'}`);

// Alias variabel desain lama supaya template hasil konversi tetap terisi.
const ALIASES = { nama_kursus: 'judul_pelatihan', learning_hours: 'durasi' };

// ctx: { data, issueIso, expiryIso (null = seumur hidup), validity }
export function fillVars(text, ctx, fmt = 'id_long') {
  const data = ctx?.data || {};
  return String(text ?? '').replace(/\{\{\s*(\w+)\s*\}\}/g, (m, raw) => {
    const k = ALIASES[raw] && data[raw] === undefined ? ALIASES[raw] : raw;
    if (k === 'tanggal_terbit') return formatDateFmt(ctx?.issueIso, fmt) || m;
    if (k === 'tanggal_berakhir') return ctx?.expiryIso ? formatDateFmt(ctx.expiryIso, fmt) : 'Seumur Hidup';
    if (k === 'masa_berlaku') return validityText(ctx?.validity);
    const v = data[k];
    return v === undefined || v === null || v === '' ? (data[k] === '' ? '-' : m) : String(v);
  });
}

// ---------- Halaman ----------

export const PAGE_SIZES = { A4: { w: 1123, h: 794 }, LETTER: { w: 1056, h: 816 } };
export function pageSize(orientation, size) {
  const p = PAGE_SIZES[size] || PAGE_SIZES.A4;
  return orientation === 'PORTRAIT' ? { w: p.h, h: p.w } : { w: p.w, h: p.h };
}

// ---------- Preset background (SVG sesuai ukuran halaman) ----------

export const BG_PRESETS = [
  { id: 'ornamen', label: 'Ornamen Samping' },
  { id: 'guilloche', label: 'Guilloche' },
  { id: 'bingkai', label: 'Bingkai Klasik' },
  { id: 'gradasi', label: 'Gradasi Biru' },
];

const svgUri = (pw, ph, body) =>
  `data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${pw}" height="${ph}" viewBox="0 0 ${pw} ${ph}">${body}</svg>`)}`;

const guillocheSvg = (pw, ph) => `
  <defs>
    <pattern id="g1" width="64" height="7" patternUnits="userSpaceOnUse"><path d="M0 3.5 Q16 0 32 3.5 T64 3.5" fill="none" stroke="#d5deea" stroke-width="0.8"/></pattern>
    <pattern id="g2" width="90" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)"><path d="M0 4.5 Q22.5 0 45 4.5 T90 4.5" fill="none" stroke="#dfe6f0" stroke-width="0.6"/></pattern>
  </defs>
  <rect width="${pw}" height="${ph}" fill="#f4f6f9"/>
  <rect width="${pw}" height="${ph}" fill="url(#g1)"/>
  <rect width="${pw}" height="${ph}" fill="url(#g2)"/>`;

// Motif bunga empat kelopak: S = isi penuh, O = garis luar, . = kosong.
const ORNAMENT_MAP = ['..OOO..', '..OOSS.', 'OSSOO..', 'SSSO...', 'OSOO...', 'OOSSO..', '..SSSS.', '..OSSO.'];
function ornamentCluster(ox, oy, cell, mirror) {
  const r = cell * 0.27;
  const k = cell * 0.22;
  let out = '';
  ORNAMENT_MAP.forEach((row, ri) => {
    const cols = mirror ? row.split('').reverse() : row.split('');
    cols.forEach((ch, ci) => {
      if (ch === '.') return;
      const cx = ox + ci * cell + cell / 2;
      const cy = oy + ri * cell + cell / 2;
      const petals = [[k, 0], [-k, 0], [0, k], [0, -k]].map(([dx, dy]) => `<circle cx="${cx + dx}" cy="${cy + dy}" r="${r}"/>`).join('');
      out +=
        ch === 'S'
          ? `<g fill="#4aa3e6">${petals}<rect x="${cx - 2}" y="${cy - 2}" width="4" height="4" fill="#f4f6f9" transform="rotate(45 ${cx} ${cy})"/></g>`
          : `<g fill="none" stroke="#8cc6f0" stroke-width="1.6">${petals}</g>`;
    });
  });
  return out;
}

const presetCache = new Map();
export function makeBgPreset(id, pw, ph) {
  const key = `${id}:${pw}x${ph}`;
  if (presetCache.has(key)) return presetCache.get(key);
  let uri;
  if (id === 'guilloche') uri = svgUri(pw, ph, guillocheSvg(pw, ph));
  else if (id === 'ornamen') {
    const cell = Math.round(Math.min(pw, ph) * 0.04);
    const w = ORNAMENT_MAP[0].length * cell;
    const y = ph * 0.22;
    uri = svgUri(pw, ph, guillocheSvg(pw, ph) + ornamentCluster(4, y, cell, false) + ornamentCluster(pw - w - 4, y, cell, true));
  } else if (id === 'bingkai') {
    const c = (x, y) => `<rect x="${x - 7}" y="${y - 7}" width="14" height="14" fill="#c9a227" transform="rotate(45 ${x} ${y})"/>`;
    uri = svgUri(
      pw,
      ph,
      `<rect width="${pw}" height="${ph}" fill="#fffdf7"/>
      <rect x="18" y="18" width="${pw - 36}" height="${ph - 36}" fill="none" stroke="#016DB2" stroke-width="8"/>
      <rect x="32" y="32" width="${pw - 64}" height="${ph - 64}" fill="none" stroke="#c9a227" stroke-width="1.5"/>
      ${c(32, 32)}${c(pw - 32, 32)}${c(32, ph - 32)}${c(pw - 32, ph - 32)}`,
    );
  } else if (id === 'gradasi') {
    uri = svgUri(
      pw,
      ph,
      `<defs>
        <radialGradient id="a" cx="0" cy="0" r="0.75"><stop offset="0" stop-color="#bfe0fb"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
        <radialGradient id="b" cx="1" cy="1" r="0.75"><stop offset="0" stop-color="#9fcdf3"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="${pw}" height="${ph}" fill="#ffffff"/>
      <rect width="${pw}" height="${ph}" fill="url(#a)"/>
      <rect width="${pw}" height="${ph}" fill="url(#b)"/>`,
    );
  } else uri = null;
  presetCache.set(key, uri);
  return uri;
}
// Gambar latar efektif: preset dibuat ulang sesuai ukuran halaman, atau unggahan.
export const bgSource = (design, pw, ph) => (design?.bgPreset ? makeBgPreset(design.bgPreset, pw, ph) : design?.bgImage || null);

// Logo Pelindo Corporate University bawaan (dipakai template contoh dan konversi).
export const DEFAULT_LOGO = svgUri(
  330,
  80,
  `<rect x="0" y="4" width="72" height="72" rx="17" fill="#0B5FA5"/>
   <text x="36" y="58" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="50" fill="#fff">p</text>
   <text x="86" y="40" font-family="Inter, Arial, sans-serif" font-weight="800" font-size="32" letter-spacing="2" fill="#0B5FA5">PELINDO</text>
   <text x="87" y="66" font-family="Inter, Arial, sans-serif" font-size="18" fill="#475467">Corporate University</text>`,
);

// ---------- Elemen & palet komponen ----------

let seq = 0;
export const uid = () => `el_${Date.now().toString(36)}${(seq += 1).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
export const newEl = (partial) => ({ id: uid(), type: 'text', name: 'Elemen', x: 0, y: 0, w: 100, h: 50, rotation: 0, opacity: 1, ...partial });

const logoSlot = (slot, name, pos) => (pw, ph) => ({ type: 'logo', slot, name, w: 150, h: 70, fit: 'contain', ...pos(pw, ph) });
const textBase = (name, text, w, h, extra = {}) => (pw, ph) => {
  const width = Math.min(w, pw - 80);
  return { type: 'text', name, text, w: width, h, x: (pw - width) / 2, y: ph / 2 - h / 2, fontSize: 20, color: '#0f172a', align: 'center', valign: 'middle', fontFamily: 'sans', ...extra };
};
const dateText = (slot, name, text, ph) => ({ type: 'text', slot, name, text, w: 280, h: 28, y: ph / 2 + 60, fontSize: 14, color: '#475569', valign: 'middle', fontFamily: 'sans', dateFormat: 'id_long' });

// icon: nama ikon Tabler yang dipetakan di editor.
// Pernyataan keabsahan pada desain resmi (UAT sertifikat 1 Des 2026).
export const VALIDITY_STATEMENT = 'Dokumen digital ini merupakan sertifikat yang valid dan terverifikasi, dikeluarkan oleh {{penyelenggara}}.';

export const PALETTE = [
  {
    group: 'Logo',
    items: [
      { label: 'Logo Kiri Atas', icon: 'photo', make: logoSlot('logo_kiri_atas', 'Logo Kiri Atas', () => ({ x: 48, y: 36 })) },
      { label: 'Logo Kanan Atas', icon: 'photo', make: logoSlot('logo_kanan_atas', 'Logo Kanan Atas', (pw) => ({ x: pw - 198, y: 36 })) },
      { label: 'Logo Kiri Bawah', icon: 'photo', make: logoSlot('logo_kiri_bawah', 'Logo Kiri Bawah', (pw, ph) => ({ x: 48, y: ph - 190 })) },
      { label: 'Logo Kanan Bawah', icon: 'photo', make: logoSlot('logo_kanan_bawah', 'Logo Kanan Bawah', (pw, ph) => ({ x: pw - 198, y: ph - 190 })) },
    ],
  },
  {
    group: 'Konten Sertifikat',
    items: [
      { label: 'Judul Sertifikat', icon: 'award', make: textBase('Judul Sertifikat', 'CERTIFICATE', 520, 60, { fontSize: 52, bold: true, letterSpacing: 1, color: '#3f3f46', y: 112 }) },
      { label: 'Sub Judul', icon: 'type', make: textBase('Sub Judul', 'OF ATTENDANCE', 520, 34, { fontSize: 26, color: '#27272a', y: 170 }) },
      { label: 'Nama Peserta', icon: 'user', make: textBase('Nama Peserta', '{{nama_peserta}}', 640, 44, { fontSize: 32, bold: true, color: '#1e3a8a', y: 248 }) },
      { label: 'NIPP Peserta', icon: 'hash', make: textBase('NIPP Peserta', '{{nipp}}', 300, 26, { fontSize: 18, bold: true, y: 290 }) },
      { label: 'Judul Pelatihan', icon: 'file', make: textBase('Judul Pelatihan', 'Dalam pelatihan\n{{judul_pelatihan}}', 640, 46, { fontSize: 15, y: 362 }) },
      { label: 'Penyelenggara', icon: 'building', make: textBase('Penyelenggara', 'Diselenggarakan oleh :\n{{penyelenggara}}\n{{tempat}}', 640, 62, { fontSize: 14, y: 418 }) },
      { label: 'Pendukung', icon: 'building', make: textBase('Pendukung', 'Didukung oleh :\n{{pendukung}}', 640, 44, { fontSize: 14, y: 484 }) },
      { label: 'Deskripsi', icon: 'file', make: textBase('Deskripsi', 'telah mengikuti dan menyelesaikan {{judul_pelatihan}} dengan hasil memuaskan.', 640, 60, { fontSize: 15, y: 380 }) },
      { label: 'Nomor Sertifikat', icon: 'hash', make: textBase('Nomor Sertifikat', 'No. {{nomor_sertifikat}}', 360, 30, { fontSize: 14, color: '#475569', y: 215 }) },
    ],
  },
  {
    group: 'Masa Aktif',
    items: [
      { label: 'Tanggal Terbit', icon: 'calendar', make: (pw, ph) => ({ ...dateText('tanggal_terbit', 'Tanggal Terbit', 'Diterbitkan: {{tanggal_terbit}}', ph), x: pw / 2 - 290, align: 'right' }) },
      { label: 'Tanggal Berakhir', icon: 'calendarTime', make: (pw, ph) => ({ ...dateText('tanggal_berakhir', 'Tanggal Berakhir', 'Berlaku hingga: {{tanggal_berakhir}}', ph), x: pw / 2 + 10, align: 'left' }) },
      { label: 'Masa Berlaku (Gabungan)', icon: 'calendarStats', make: (pw, ph) => ({ ...dateText('masa_berlaku', 'Masa Berlaku', 'Berlaku {{tanggal_terbit}} s.d. {{tanggal_berakhir}}', ph), w: 560, x: pw / 2 - 280, align: 'center' }) },
    ],
  },
  {
    group: 'Penandatangan',
    items: [
      { label: 'Instansi Penandatangan', icon: 'building', make: (pw, ph) => ({ type: 'text', slot: 'signer_heading', name: 'Instansi Penandatangan', text: 'PT PELABUHAN INDONESIA (PERSERO)\nDIREKTUR\nPelaksana Harian,', w: 420, h: 52, x: (pw - 420) / 2, y: ph - 260, fontSize: 12, lineHeight: 1.35, color: '#1f2937', align: 'center', valign: 'middle', fontFamily: 'sans' }) },
      { label: 'Nama & Jabatan', icon: 'signature', make: (pw, ph) => ({ type: 'signer', slot: 'signer', name: 'Penandatangan', text: 'Nama Penandatangan\nJabatan', w: 240, h: 70, x: (pw - 240) / 2, y: ph - 190, fontSize: 16, color: '#0f172a', align: 'center', fontFamily: 'sans' }) },
      { label: 'Tanda Tangan QR', icon: 'qr', make: (pw, ph) => ({ ...QR_SIGNATURE, w: 280, h: 70, x: (pw - 280) / 2, y: ph - 210 }) },
    ],
  },
  {
    group: 'Footer',
    items: [
      { label: 'Footer Data', icon: 'type', make: (pw, ph) => ({ type: 'text', slot: 'footer', name: 'Footer Data', text: 'Sertifikat ini diterbitkan secara elektronik dan sah tanpa tanda tangan basah.', w: pw - 360, h: 44, x: 180, y: ph - 80, fontSize: 11, color: '#64748b', align: 'center', valign: 'middle', fontFamily: 'sans' }) },
      { label: 'Pita Tagline', icon: 'minus', make: (pw, ph) => ({ type: 'text', slot: 'tagline', name: 'Pita Tagline', text: 'Energizing People. Energizing Indonesia', w: pw - 126, h: 20, x: 0, y: ph - 43, fontSize: 12, color: '#ffffff', fill: '#1f56b0', padding: 57, align: 'left', valign: 'middle', fontFamily: 'sans' }) },
      { label: 'Pernyataan Keabsahan', icon: 'shield', make: (pw, ph) => ({ type: 'text', slot: 'validity_statement', name: 'Pernyataan Keabsahan', text: VALIDITY_STATEMENT, w: 430, h: 22, x: pw - 563, y: ph - 94, fontSize: 9, italic: true, color: '#64748b', align: 'right', valign: 'middle', fontFamily: 'modern' }) },
      { label: 'Social Media Links', icon: 'world', make: (pw, ph) => ({ type: 'social', slot: 'social', name: 'Social Media Links', w: pw - 360, h: 26, x: 180, y: ph - 38, fontSize: 11, color: '#475569', align: 'center', fontFamily: 'sans', links: { instagram: 'pelindo.corpu', twitter: '@pelindo_corpu', youtube: 'Pelindo Corpu', facebook: 'Pelindo Corpu', website: 'corpu.pelindo.co.id' } }) },
    ],
  },
  {
    group: 'Elemen Bebas',
    items: [
      { label: 'Teks', icon: 'type', make: textBase('Teks', 'Ketik teks di sini', 300, 50, { fontSize: 24 }) },
      { label: 'Gambar', icon: 'photo', make: (pw, ph) => ({ type: 'image', name: 'Gambar', w: 200, h: 140, x: pw / 2 - 100, y: ph / 2 - 70, fit: 'contain' }) },
      { label: 'Kotak', icon: 'square', make: (pw, ph) => ({ type: 'shape', shape: 'rect', name: 'Kotak', w: 200, h: 120, x: pw / 2 - 100, y: ph / 2 - 60, fill: '#E0F2FE', stroke: '#016DB2', strokeWidth: 0, radius: 0 }) },
      { label: 'Lingkaran', icon: 'circle', make: (pw, ph) => ({ type: 'shape', shape: 'ellipse', name: 'Lingkaran', w: 140, h: 140, x: pw / 2 - 70, y: ph / 2 - 70, fill: '#E0F2FE', stroke: '#016DB2', strokeWidth: 0 }) },
      { label: 'Garis', icon: 'minus', make: (pw, ph) => ({ type: 'line', name: 'Garis', w: 300, h: 4, x: pw / 2 - 150, y: ph / 2, fill: '#016DB2' }) },
    ],
  },
];

export const SOCIAL_KEYS = [
  { key: 'instagram', label: 'Instagram', glyph: '◎' },
  { key: 'twitter', label: 'X / Twitter', glyph: '𝕏' },
  { key: 'youtube', label: 'YouTube', glyph: '▶' },
  { key: 'facebook', label: 'Facebook', glyph: 'f' },
  { key: 'website', label: 'Website', glyph: '' },
];

// ---------- Penandatangan: tersambung dua arah dengan form template ----------

export const SIGNER_SLOTS = ['signer_heading', 'signer', 'signature'];

// Tanda tangan sertifikat memakai QR Code (2026-12-07): dibuat sistem saat
// sertifikat terbit, unik per sertifikat, dan mengarah ke halaman verifikasi.
// Menggantikan gambar tanda tangan dan komponen "QR Verifikasi" lama.
export const QR_SIGNATURE = { type: 'qr', slot: 'signature', name: 'Tanda Tangan QR' };
export const QR_SIGNATURE_CAPTION = 'Ditandatangani secara elektronik';
export const isQrSignature = (el) => el?.type === 'qr' && el?.slot === 'signature';
export const hasQrSignature = (design) => (design?.elements || []).some(isQrSignature);

// Desain lama → tanda tangan QR. Gambar tanda tangan menjadi QR di tempat yang
// sama, "QR Verifikasi" dihapus karena sudah menyatu. Versi desain yang sudah
// dipakai sertifikat terbit tidak diubah (lihat templateVersions.js).
export function toQrSignatureDesign(design, { orientation = 'LANDSCAPE', size = 'A4' } = {}) {
  if (!design?.elements) return design;
  const { w: pw, h: ph } = pageSize(orientation, size);
  const minH = 70 * (Math.min(pw, ph) / 794);
  let found = false;
  const elements = design.elements
    .filter((e) => e.slot !== 'qr')
    .map((e) => {
      if (e.slot !== 'signature') return e;
      found = true;
      if (isQrSignature(e)) return e;
      const { src, text, fit, ...rest } = e;
      const h = Math.max(e.h, minH);
      // Kotak lama terlalu pendek untuk QR: diperbesar ke atas dan sedikit ke bawah.
      return { ...rest, ...QR_SIGNATURE, h, y: e.y - (h - e.h) * 0.57 };
    });
  if (!found) {
    const signer = elements.find((e) => e.slot === 'signer');
    const w = 280 * (pw / 1123);
    elements.push(newEl({ ...QR_SIGNATURE, w, h: minH, x: signer ? signer.x + (signer.w - w) / 2 : (pw - w) / 2, y: signer ? signer.y - minH : ph - minH * 3 }));
  }
  return { ...design, elements };
}

// ---------- Form template Versi 1: isian → elemen kanvas ----------

const paletteSlot = (slot, pw, ph) => PALETTE.flatMap((g) => g.items).map((i) => i.make(pw, ph)).find((e) => e.slot === slot);

// Ubah komponen tunggal (logo, footer, sosial media); dibuat dulu bila desainnya belum punya.
export function withSlot(design, slot, patch, page = {}) {
  if (design.elements.some((e) => e.slot === slot)) {
    return { ...design, elements: design.elements.map((e) => (e.slot === slot ? { ...e, hidden: false, ...patch } : e)) };
  }
  const { w, h } = pageSize(page.orientation, page.size);
  return { ...design, elements: [...design.elements, newEl({ ...paletteSlot(slot, w, h), ...patch })] };
}

// Gambar tanda tangan tampil di kiri QR Code; kotak QR dibagi dua. QR tetap ada
// karena dipakai memverifikasi sertifikat. src null = hapus, QR kembali ke tengah.
export function withSignatureImage(design, src) {
  const img = design.elements.find((e) => e.slot === 'signature_image');
  const qr = design.elements.find(isQrSignature);
  if (img && src) return { ...design, elements: design.elements.map((e) => (e === img ? { ...e, src, hidden: false } : e)) };
  if (img) {
    const adjacent = qr && Math.abs(img.x + img.w - qr.x) < 1 && Math.abs(img.y - qr.y) < 1;
    return { ...design, elements: design.elements.filter((e) => e !== img).map((e) => (e === qr && adjacent ? { ...e, x: img.x, w: img.w + qr.w } : e)) };
  }
  if (!src || !qr) return design;
  const half = qr.w / 2;
  return {
    ...design,
    elements: design.elements.flatMap((e) =>
      e === qr ? [newEl({ type: 'image', slot: 'signature_image', name: 'Gambar Tanda Tangan', src, fit: 'contain', x: qr.x, y: qr.y, w: half, h: qr.h }), { ...qr, x: qr.x + half, w: half }] : [e],
    ),
  };
}

// Form penandatangan → elemen kanvas.
export function applySignerToDesign(design, signer) {
  if (!design?.elements) return design;
  const s = signer || {};
  let changed = false;
  const elements = design.elements.map((e) => {
    if (e.slot === 'signer_heading' && s.heading !== undefined && e.text !== s.heading) {
      changed = true;
      return { ...e, text: s.heading };
    }
    if (e.slot === 'signer') {
      const text = `${s.name || ''}\n${s.title || ''}`;
      if (e.text !== text) {
        changed = true;
        return { ...e, text };
      }
    }
    return e;
  });
  return changed ? { ...design, elements } : design;
}

// Elemen kanvas → form penandatangan (bila teks komponen diubah langsung di kanvas).
export function signerFromDesign(design, signer) {
  const next = { ...(signer || {}) };
  (design?.elements || []).forEach((e) => {
    if (e.slot === 'signer_heading') next.heading = e.text || '';
    if (e.slot === 'signer') {
      const [name, ...rest] = String(e.text || '').split('\n');
      next.name = name;
      next.title = rest.join('\n');
    }
  });
  return next;
}

// ---------- Desain bawaan (sertifikat standar PMLI / Certificate of Attendance) ----------

const TITLES = {
  kehadiran: ['CERTIFICATE', 'OF ATTENDANCE'],
  pelatihan: ['CERTIFICATE', 'OF TRAINING'],
  webinar: ['CERTIFICATE', 'OF PARTICIPATION'],
  kelulusan: ['CERTIFICATE', 'OF COMPLETION'],
  kompetensi: ['CERTIFICATE', 'OF COMPETENCY'],
};

// Koordinat ditulis untuk A4 landscape (1123×794) lalu diskalakan ke halaman aktif.
// official = desain resmi untuk template baru: huruf modern dan pernyataan keabsahan.
// Pratinjau kanal lain (SAP, THANOS, dst.) tetap memakai desain lama.
export function createDefaultDesign({ orientation = 'LANDSCAPE', size = 'A4', category = 'kehadiran', signer = {}, bgPreset = 'ornamen', official = false, legacy = false } = {}) {
  const { w: pw, h: ph } = pageSize(orientation, size);
  const sx = pw / 1123;
  const sy = ph / 794;
  const mid = (w) => (1123 - w) / 2;
  const [title, sub] = TITLES[category] || TITLES.kehadiran;
  const txt = (name, text, x, y, w, h, extra = {}) =>
    newEl({ type: 'text', name, text, x, y, w, h, fontSize: 13, color: '#1f2937', align: 'center', valign: 'middle', fontFamily: 'sans', ...extra });
  const elements = [
    newEl({ type: 'logo', slot: 'logo_kiri_atas', name: 'Logo Kiri Atas', x: 45, y: 46, w: 290, h: 70, fit: 'contain', src: DEFAULT_LOGO }),
    newEl({ type: 'logo', slot: 'logo_kanan_atas', name: 'Logo Kanan Atas', x: 857, y: 42, w: 215, h: 72, fit: 'contain' }),
    txt('Judul Sertifikat', title, mid(520), 112, 520, 60, { fontSize: 52, bold: true, letterSpacing: 1, color: '#3f3f46' }),
    txt('Sub Judul', sub, mid(520), 170, 520, 34, { fontSize: 26, color: '#27272a' }),
    txt('Label Penerima', 'Diberikan kepada :', mid(400), 220, 400, 24, { fontSize: 15 }),
    txt('Nama Peserta', '{{nama_peserta}}', mid(640), 248, 640, 44, { fontSize: 32, bold: true, color: '#1e3a8a' }),
    txt('NIPP Peserta', '{{nipp}}', mid(300), 290, 300, 26, { fontSize: 18, bold: true, color: '#111827' }),
    newEl({ type: 'line', name: 'Garis Pemisah', x: mid(256), y: 319, w: 256, h: 1.5, fill: '#1f2937' }),
    txt('Keterangan', category === 'kelulusan' || category === 'kompetensi' ? 'Telah dinyatakan lulus dengan nilai {{nilai}} sebagai peserta' : 'Atas partisipasinya sebagai peserta', mid(500), 326, 500, 22),
    txt('Label Pelatihan', 'Dalam pelatihan', mid(500), 362, 500, 20),
    txt('Judul Pelatihan', '{{judul_pelatihan}}', mid(640), 381, 640, 26, { fontSize: 16, bold: true }),
    txt('Label Penyelenggara', 'Diselenggarakan oleh :', mid(500), 418, 500, 20),
    txt('Penyelenggara', '{{penyelenggara}}\n{{tempat}}', mid(640), 437, 640, 40, { fontSize: 15, bold: true, lineHeight: 1.25 }),
    txt('Label Pendukung', 'Didukung oleh :', mid(500), 484, 500, 20),
    txt('Pendukung', '{{pendukung}}', mid(640), 502, 640, 24, { fontSize: 16, bold: true }),
    txt('Instansi Penandatangan', signer.heading || 'PT PELABUHAN INDONESIA (PERSERO)', mid(420), 534, 420, 52, { slot: 'signer_heading', fontSize: 12, lineHeight: 1.35 }),
    // legacy: pratinjau kanal lain (SAP, unggahan) tidak ditandatangani Portaverse, jadi tetap nama bergaya tulisan tangan tanpa QR.
    legacy
      ? newEl({ type: 'image', slot: 'signature', name: 'Tanda Tangan', text: signer.name || '', src: null, x: mid(280), y: 594, w: 280, h: 56, fit: 'contain' })
      : newEl({ ...QR_SIGNATURE, x: mid(280), y: 586, w: 280, h: 70 }),
    newEl({ type: 'signer', slot: 'signer', name: 'Penandatangan', text: `${signer.name || 'Nama Penandatangan'}\n${signer.title || 'Jabatan'}`, x: mid(256), y: legacy ? 652 : 654, w: 256, h: 46, fontSize: 14, color: '#1f2937', align: 'center', fontFamily: 'sans' }),
    txt('Nomor Sertifikat', 'No. {{nomor_sertifikat}}', 830, 572 + 32, 250, 18, { fontSize: 10, align: 'right', color: '#64748b' }),
    txt('Tanggal Terbit', 'Diterbitkan: {{tanggal_terbit}}', 830, 622, 250, 18, { slot: 'tanggal_terbit', dateFormat: 'id_long', fontSize: 10, align: 'right', color: '#64748b' }),
    txt('Tanggal Berakhir', 'Berlaku hingga: {{tanggal_berakhir}}', 830, 640, 250, 18, { slot: 'tanggal_berakhir', dateFormat: 'id_long', fontSize: 10, align: 'right', color: '#64748b' }),
    newEl({ type: 'logo', slot: 'logo_kiri_bawah', name: 'Logo Kiri Bawah', x: 55, y: 615, w: 130, h: 58, fit: 'contain' }),
    txt('Nama Perusahaan Footer', 'Pelindo Corporate University', 57, 684, 380, 18, { fontSize: 13, bold: true, color: '#1e40af', align: 'left' }),
    txt('Footer Data', 'Jl. Pasoso No. 1, Tanjung Priok, Jakarta Utara 14310\nT +62 21 4367505  |  E corpu@pelindo.co.id', 57, 704, 420, 36, { slot: 'footer', fontSize: 9.5, lineHeight: 1.4, color: '#334155', align: 'left' }),
    newEl({
      type: 'social', slot: 'social', name: 'Social Media Links', x: 560, y: 726, w: 440, h: 20, fontSize: 9.5, color: '#1e40af', align: 'right', fontFamily: 'sans',
      links: { instagram: 'pelindo.corpu', twitter: '@pelindo_corpu', youtube: 'Pelindo Corpu', facebook: 'Pelindo Corpu', website: 'corpu.pelindo.co.id' },
    }),
    txt('Pita Tagline', 'Energizing People. Energizing Indonesia', 0, 751, 997, 20, { slot: 'tagline', fontSize: 12, color: '#ffffff', fill: '#1f56b0', padding: 57, align: 'left' }),
    newEl({ type: 'logo', slot: 'logo_kanan_bawah', name: 'Logo Kanan Bawah', x: 998, y: 698, w: 122, h: 76, fit: 'contain' }),
    ...(official ? [txt('Pernyataan Keabsahan', VALIDITY_STATEMENT, 560, 700, 430, 22, { slot: 'validity_statement', fontSize: 9, italic: true, color: '#64748b', align: 'right' })] : []),
  ];
  if (official) elements.forEach((e) => e.fontFamily && (e.fontFamily = 'modern'));
  return {
    version: DESIGN_VERSION,
    bgColor: '#f4f6f9',
    bgPreset,
    bgImage: null,
    bgOpacity: 1,
    bgFit: 'cover',
    elements: elements.map((e) => ({
      ...e,
      x: e.x * sx,
      w: e.w * sx,
      y: e.y * sy,
      h: e.h * sy,
      fontSize: e.fontSize && +(e.fontSize * Math.min(sx, sy)).toFixed(1),
      padding: e.padding && e.padding * sx,
    })),
  };
}

// ---------- Konversi desain versi lama (editor prototype sebelumnya) ----------

const LEGACY_FONT = { Inter: 'sans', Arial: 'sans', Georgia: 'serif', 'Times New Roman': 'serif', 'Courier New': 'mono' };
const LEGACY_TOKEN = { nama_kursus: 'judul_pelatihan', learning_hours: 'durasi' };
const legacyText = (t) => String(t || '').replace(/\{\{\s*(\w+)\s*\}\}/g, (m, k) => (LEGACY_TOKEN[k] ? `{{${LEGACY_TOKEN[k]}}}` : m));

export function convertLegacyDesign(design) {
  if (!design || design.version === DESIGN_VERSION) return design;
  let logoUsed = false;
  let qrUsed = false;
  let sigUsed = false;
  const elements = (design.elements || []).map((o) => {
    const base = { id: o.id || uid(), name: o.name || 'Elemen', x: o.x, y: o.y, w: o.w, h: o.h, rotation: o.rotation || 0, opacity: o.opacity ?? 1, hidden: o.hidden, locked: o.locked };
    if (o.type === 'text') {
      const style = o.fontStyle || '';
      return {
        ...base,
        type: 'text',
        text: legacyText(o.text),
        fontSize: o.fontSize,
        fontFamily: LEGACY_FONT[o.fontFamily] || 'sans',
        color: o.fill || '#1f2937',
        bold: style.includes('bold'),
        italic: style.includes('italic'),
        align: o.align || 'left',
        valign: 'top',
        lineHeight: o.lineHeight || 1.2,
        letterSpacing: o.letterSpacing || 0,
      };
    }
    if (o.type === 'rect') {
      return { ...base, type: 'shape', shape: 'rect', fill: o.fill === 'transparent' || !o.fill ? 'transparent' : o.fill, stroke: o.stroke || '#016DB2', strokeWidth: o.strokeWidth || 0, radius: o.cornerRadius || 0 };
    }
    if (o.type === 'line') {
      const t = o.strokeWidth || 2;
      return { ...base, type: 'line', y: o.y - t / 2, h: t, fill: o.stroke || '#1f2937' };
    }
    if (o.type === 'logo') {
      const slot = logoUsed ? undefined : 'logo_kiri_atas';
      logoUsed = true;
      return { ...base, type: 'logo', slot, name: slot ? 'Logo Kiri Atas' : base.name, fit: 'contain', src: o.src || DEFAULT_LOGO, w: Math.max(o.w, o.h * 4.1) };
    }
    if (o.type === 'qr') {
      const slot = qrUsed ? undefined : 'qr';
      qrUsed = true;
      return { ...base, type: 'qr', slot };
    }
    if (o.type === 'signature') {
      const slot = sigUsed ? undefined : 'signature';
      sigUsed = true;
      return { ...base, type: 'image', slot, name: 'Tanda Tangan', fit: 'contain', src: o.src || null, text: '{{nama_penandatangan}}' };
    }
    if (o.type === 'image') return { ...base, type: 'image', fit: 'contain', src: o.src || null };
    return { ...base, ...o };
  });
  return {
    version: DESIGN_VERSION,
    bgColor: design.bgColor || '#ffffff',
    bgPreset: null,
    bgImage: design.bgImage || null,
    bgOpacity: design.bgOpacity ?? 1,
    bgFit: 'cover',
    elements,
  };
}
