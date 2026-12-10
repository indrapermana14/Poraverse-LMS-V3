// Teks berformat pada sertifikat (footer di form template Versi 1). HTML editor
// diurai menjadi baris berisi potongan bergaya supaya bisa digambar di kanvas.
// Elemen menyimpan dua bentuk: `html` (berformat) dan `text` (polos, dipakai editor
// kanvas Versi 2). Bila teks polosnya diubah di kanvas, `html` tidak dipakai lagi.

const BLOCKS = { P: {}, DIV: {}, LI: {}, H1: { scale: 1.8, bold: true }, H2: { scale: 1.5, bold: true }, H3: { scale: 1.3, bold: true } };
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// → [{ align, scale, runs: [{ text, bold, italic, underline }] }]
export function parseRich(html) {
  const root = new DOMParser().parseFromString(`<div>${html || ''}</div>`, 'text/html').body.firstChild;
  const lines = [];
  let runs = [];
  const push = (st, keepEmpty) => {
    if (runs.length || keepEmpty) lines.push({ align: st.align, scale: st.scale || 1, runs });
    runs = [];
  };
  const walk = (node, st) => {
    let n = 0;
    node.childNodes.forEach((c) => {
      if (c.nodeType === 3) {
        const text = c.textContent.replace(/[\s ]+/g, ' ');
        if (text.trim() || (text && runs.length)) runs.push({ text, bold: !!st.bold, italic: !!st.italic, underline: !!st.underline });
        return;
      }
      if (c.nodeType !== 1) return;
      const tag = c.tagName;
      if (tag === 'BR') return push(st, true);
      const next = { ...st, ...(BLOCKS[tag] || {}) };
      if (tag === 'B' || tag === 'STRONG') next.bold = true;
      if (tag === 'I' || tag === 'EM') next.italic = true;
      if (tag === 'U' || tag === 'A') next.underline = true;
      if (c.style?.textAlign) next.align = c.style.textAlign;
      if (BLOCKS[tag]) push(st);
      if (tag === 'LI') {
        n += 1;
        runs.push({ text: node.tagName === 'OL' ? `${n}. ` : '• ', bold: !!next.bold });
      }
      walk(c, next);
      if (BLOCKS[tag]) push(next);
    });
  };
  walk(root, {});
  push({});
  return lines;
}

export const richToText = (html) =>
  parseRich(html)
    .map((l) => l.runs.map((r) => r.text).join('').trim())
    .join('\n');

// Format hanya berlaku selama teks polosnya belum diubah di kanvas.
export const hasRich = (el) => !!el?.html && richToText(el.html) === (el.text || '');

// ---------- Footer ----------

const isFooterName = (e) => e.name === 'Nama Perusahaan Footer' && !e.slot;

// Isi footer sekarang sebagai HTML. Desain bawaan memisahkan nama perusahaan dan
// alamat menjadi dua elemen; di form keduanya satu isian.
export function footerHtml(design) {
  const footer = design.elements.find((e) => e.slot === 'footer');
  if (hasRich(footer)) return footer.html;
  const name = design.elements.find(isFooterName);
  const paras = String(footer?.text || '').split('\n').filter(Boolean).map((l) => `<p>${escapeHtml(l)}</p>`);
  return `${name?.text ? `<h3>${escapeHtml(name.text)}</h3>` : ''}${paras.join('')}`;
}

// Simpan footer ke elemen kanvasnya; nama perusahaan yang terpisah dilebur ke sini.
export function withFooterHtml(design, html) {
  const name = design.elements.find(isFooterName);
  return {
    ...design,
    elements: design.elements
      .filter((e) => e !== name)
      .map((e) => {
        if (e.slot !== 'footer') return e;
        const top = name ? Math.min(name.y, e.y) : e.y;
        return { ...e, y: top, h: e.y + e.h - top, html, text: richToText(html) };
      }),
  };
}

// ---------- Tata letak di kanvas ----------

let measureCtx;
const measure = (text, font) => {
  measureCtx = measureCtx || document.createElement('canvas').getContext('2d');
  measureCtx.font = font;
  return measureCtx.measureText(text).width;
};
const sameStyle = (a, b) => a.bold === b.bold && a.italic === b.italic && a.underline === b.underline;

function layoutAt(lines, { width, fontSize, family, lineHeight, align, bold, italic }) {
  const out = [];
  let y = 0;
  lines.forEach((line) => {
    const fs = fontSize * line.scale;
    const tokens = line.runs.flatMap((r) =>
      r.text
        .split(/(\s+)/)
        .filter(Boolean)
        .map((text) => {
          const t = { text, bold: !!(r.bold || bold), italic: !!(r.italic || italic), underline: !!r.underline };
          return { ...t, w: measure(text, `${t.italic ? 'italic ' : ''}${t.bold ? 'bold ' : ''}${fs}px ${family}`) };
        }),
    );
    let row = [];
    let w = 0;
    const flush = () => {
      while (row.length && !row[row.length - 1].text.trim()) w -= row.pop().w;
      const a = line.align || align || 'left';
      let x = a === 'center' ? (width - w) / 2 : a === 'right' ? width - w : 0;
      row.forEach((t) => {
        const last = out[out.length - 1];
        if (last && last.y === y && sameStyle(last, t)) last.text += t.text;
        else out.push({ ...t, x, y, fs });
        x += t.w;
      });
      y += fs * lineHeight;
      row = [];
      w = 0;
    };
    tokens.forEach((t) => {
      if (!row.length && !t.text.trim()) return;
      if (row.length && t.text.trim() && w + t.w > width) flush();
      row.push(t);
      w += t.w;
    });
    flush();
  });
  return { items: out, height: y };
}

// Huruf diperkecil bertahap sampai seluruh teks muat di kotaknya.
export function layoutRich(lines, { height, fontSize, ...opts }) {
  let k = 1;
  let res = layoutAt(lines, { ...opts, fontSize });
  while (res.height > height && k > 0.5) {
    k *= 0.95;
    res = layoutAt(lines, { ...opts, fontSize: fontSize * k });
  }
  return res;
}
