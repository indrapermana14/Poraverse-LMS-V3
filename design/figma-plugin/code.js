// Portaverse LMS – Bangun prototype (plugin lokal, dijalankan di Figma Desktop)
//
// Yang dikerjakan plugin ini di file "Portaverse LMS – Redesign UI":
//   1. Membangun layar 00 (Pilih peran), 07–10 sisi peserta, dan jendela 09b
//      (Penilaian kelas) di halaman "Layar", memakai komponen di halaman "Komponen".
//   2. Menyambungkan klik antar-layar 00–10 (mode Present / Prototype).
//   3. Menambahkan flow: Mulai di sini, Admin Corpu, Vendor, Subcon, Peserta.
//
// Aman dijalankan ulang: layar buatan plugin dan hotspot lama dihapus lalu
// dibangun ulang. Layar 01–06 tidak diubah selain hotspot klik.

const MAX_HOTSPOT_W = 420;
const MAX_HOTSPOT_H = 140;
const COL = 1540;
const ROW2_Y = 2280;

// Warna cadangan bila variabel tidak ditemukan (nilai mendekati tema prototype).
const FALLBACK_COLOR = {
  'color/bg/page': '#F5F7FA',
  'color/bg/surface': '#FFFFFF',
  'color/bg/subtle': '#F1F3F5',
  'color/bg/brand': '#0B5FA5',
  'color/bg/brand-subtle': '#E7F0FA',
  'color/text/primary': '#1A1D23',
  'color/text/secondary': '#5C6370',
  'color/text/brand': '#0B5FA5',
  'color/text/on-brand': '#FFFFFF',
  'color/border/default': '#E3E6EA',
  'color/border/strong': '#C7CCD3',
  'color/border/brand': '#0B5FA5',
  'color/status/published/bg': '#E6F6EC',
  'color/status/published/text': '#1E7F45',
  'color/status/review/bg': '#FFF4E0',
  'color/status/review/text': '#A15C00',
  'color/status/draft/bg': '#F1F3F5',
  'color/status/draft/text': '#5C6370',
};
const FALLBACK_NUM = {
  'spacing/xs': 8, 'spacing/sm': 12, 'spacing/md': 16, 'spacing/lg': 24, 'spacing/xl': 32,
  'radius/sm': 4, 'radius/md': 8, 'radius/lg': 12, 'radius/xl': 16, 'radius/full': 999,
};
const FALLBACK_TEXT = {
  'Display': ['Bold', 32], 'Heading/H1': ['Bold', 26], 'Heading/H2': ['Semi Bold', 20],
  'Heading/H3': ['Semi Bold', 16], 'Body/Large': ['Regular', 16], 'Body/Default': ['Regular', 14],
  'Body/Strong': ['Semi Bold', 14], 'Caption': ['Regular', 12], 'Label/Eyebrow': ['Semi Bold', 11],
};

// Ikon (garis Tabler, sama dengan yang dipakai aplikasi).
const ICON = {
  arrowLeft: '<path d="M5 12l14 0"/><path d="M5 12l6 6"/><path d="M5 12l6 -6"/>',
  arrowRight: '<path d="M5 12l14 0"/><path d="M13 18l6 -6"/><path d="M13 6l6 6"/>',
  check: '<path d="M5 12l5 5l10 -10"/>',
  circleCheck: '<path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/>',
  lock: '<path d="M5 13a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-6z"/><path d="M11 16a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M8 11v-4a4 4 0 1 1 8 0v4"/>',
  search: '<path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0"/><path d="M21 21l-6 -6"/>',
  star: '<path d="M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z"/>',
  pencil: '<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4"/><path d="M13.5 6.5l4 4"/>',
  certificate: '<path d="M15 15m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0"/><path d="M13 17.5v4.5l2 -1.5l2 1.5v-4.5"/><path d="M10 19h-5a2 2 0 0 1 -2 -2v-10c0 -1.1 .9 -2 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -1 1.73"/><path d="M6 9l12 0"/><path d="M6 12l3 0"/><path d="M6 15l2 0"/>',
  users: '<path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0"/><path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/><path d="M21 21v-2a4 4 0 0 0 -3 -3.85"/>',
};

const report = { created: [], links: 0, missing: [] };

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
}

async function main() {
  await figma.loadAllPagesAsync();
  const pages = figma.root.children;
  const compPage = pages.find((p) => p.name === 'Komponen');
  const screenPage = pages.find((p) => p.name === 'Layar');
  if (!compPage || !screenPage) {
    throw new Error('Halaman "Komponen" atau "Layar" tidak ditemukan. Buka file "Portaverse LMS – Redesign UI" lalu jalankan lagi.');
  }
  await figma.setCurrentPageAsync(screenPage);

  for (const style of ['Regular', 'Medium', 'Semi Bold', 'Bold']) {
    try { await figma.loadFontAsync({ family: 'Inter', style }); } catch (e) { /* gaya tidak tersedia */ }
  }

  // ---------- Token ----------
  const V = {};
  for (const v of await figma.variables.getLocalVariablesAsync()) V[v.name] = v;
  const TS = {};
  for (const s of await figma.getLocalTextStylesAsync()) TS[s.name] = s;
  const EF = {};
  for (const s of await figma.getLocalEffectStylesAsync()) EF[s.name] = s;

  const solid = (name) => {
    const base = { type: 'SOLID', color: hexToRgb(FALLBACK_COLOR[name] || '#000000') };
    return V[name] ? figma.variables.setBoundVariableForPaint(base, 'color', V[name]) : base;
  };
  const fill = (n, name, opacity) => {
    const p = solid(name);
    n.fills = [opacity === undefined ? p : Object.assign({}, p, { opacity })];
  };
  const stroke = (n, name, w) => { n.strokes = [solid(name)]; n.strokeWeight = w || 1; };
  const num = (n, props, name) => {
    for (const k of props) {
      if (V[name]) n.setBoundVariable(k, V[name]);
      else n[k] = FALLBACK_NUM[name] || 0;
    }
  };
  const pad = (n, name) => num(n, ['paddingLeft', 'paddingRight', 'paddingTop', 'paddingBottom'], name);
  const rad = (n, name) => num(n, ['topLeftRadius', 'topRightRadius', 'bottomLeftRadius', 'bottomRightRadius'], name);
  const shadow = async (n) => { if (EF['Shadow/Card']) await n.setEffectStyleIdAsync(EF['Shadow/Card'].id); };

  async function T(str, style, color, width) {
    const t = figma.createText();
    const st = style || 'Body/Default';
    if (TS[st]) {
      await t.setTextStyleIdAsync(TS[st].id);
    } else {
      const fb = FALLBACK_TEXT[st] || ['Regular', 14];
      t.fontName = { family: 'Inter', style: fb[0] };
      t.fontSize = fb[1];
    }
    t.characters = str;
    fill(t, color || 'color/text/primary');
    if (width) { t.resize(width, t.height); t.textAutoResize = 'HEIGHT'; }
    return t;
  }

  function AL(dir, name, props) {
    const f = figma.createFrame();
    f.layoutMode = dir;
    f.primaryAxisSizingMode = 'AUTO';
    f.counterAxisSizingMode = 'AUTO';
    f.fills = [];
    f.clipsContent = false;
    f.name = name;
    if (props) for (const k of Object.keys(props)) f[k] = props[k];
    return f;
  }
  function add(parent, child, h, v) {
    parent.appendChild(child);
    if (h) child.layoutSizingHorizontal = h;
    if (v) child.layoutSizingVertical = v;
    return child;
  }
  const row = (name, props) => AL('HORIZONTAL', name, Object.assign({ itemSpacing: 16, counterAxisAlignItems: 'CENTER' }, props || {}));
  function card(name, dir) {
    const c = AL(dir || 'VERTICAL', name, { itemSpacing: 16 });
    fill(c, 'color/bg/surface');
    stroke(c, 'color/border/default');
    rad(c, 'radius/xl');
    pad(c, 'spacing/lg');
    return c;
  }
  function icon(key, size, colorName, filled) {
    const hex = FALLBACK_COLOR[colorName] || '#1A1D23';
    const paint = filled ? `fill="${hex}" stroke="none"` : `fill="none" stroke="${hex}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"`;
    const n = figma.createNodeFromSvg(`<svg width="24" height="24" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" ${paint}>${ICON[key]}</svg>`);
    n.name = `icon/${key}`;
    n.resize(size, size);
    return n;
  }
  function divider(parent) {
    const d = figma.createRectangle();
    d.name = 'Divider';
    d.resize(10, 1);
    fill(d, 'color/border/default');
    add(parent, d, 'FILL');
    return d;
  }

  // ---------- Komponen ----------
  const findComp = (name) => compPage.findOne((n) => (n.type === 'COMPONENT_SET' || n.type === 'COMPONENT') && n.name === name);
  const C = {
    btn: findComp('Button'),
    badge: findComp('Status Badge'),
    stat: findComp('Stat Card'),
    course: findComp('Course Card'),
    link: findComp('Menu Link'),
    topnav: findComp('Top Nav / Peserta'),
  };
  const lost = Object.keys(C).filter((k) => !C[k]);
  if (lost.length) throw new Error('Komponen tidak ditemukan di halaman Komponen: ' + lost.join(', '));

  const variant = (set, name) => set.children.find((c) => c.name === name) || set.defaultVariant;
  function setText(inst, map) {
    const props = inst.componentProperties;
    const o = {};
    for (const k of Object.keys(map)) {
      const key = Object.keys(props).find((x) => x.split('#')[0] === k);
      if (key) o[key] = map[k];
    }
    if (Object.keys(o).length) inst.setProperties(o);
    return inst;
  }
  const button = (label, kind) => setText(variant(C.btn, `Variant=${kind || 'Primary'}`).createInstance(), { Label: label });
  async function badge(status, label) {
    const b = variant(C.badge, `Status=${status}`).createInstance();
    if (label) {
      const t = b.findOne((n) => n.type === 'TEXT');
      try {
        if (t) {
          if (typeof t.fontName === 'object') await figma.loadFontAsync(t.fontName);
          t.characters = label;
        }
      } catch (e) { /* label bawaan dipakai */ }
    }
    return b;
  }
  const stat = (l, v, h) => setText(C.stat.createInstance(), { Label: l, Value: v, Hint: h });
  function courseCard(cat, title, meta, progress) {
    const c = setText(C.course.createInstance(), { Kategori: cat, Judul: title, Meta: meta, Progres: progress || '' });
    if (!progress) {
      for (const nm of ['Progress', 'Progress Text']) {
        const n = c.findOne((x) => x.name === nm);
        if (n) n.visible = false;
      }
    } else {
      const pct = parseInt(progress, 10);
      const bar = c.findOne((x) => x.name === 'Progress Fill');
      try {
        if (bar && pct >= 0) bar.resize(Math.max(4, Math.round(268 * pct / 100)), bar.height);
      } catch (e) { /* ukuran bawaan dipakai */ }
    }
    return c;
  }
  const tab = (label, active) => setText(variant(C.link, active ? 'State=Active' : 'State=Default').createInstance(), { Label: label });

  // ---------- Prototype ----------
  const DISSOLVE = { type: 'DISSOLVE', easing: { type: 'EASE_OUT' }, duration: 0.25 };
  const go = (destId, navigation) => ({
    trigger: { type: 'ON_CLICK' },
    actions: [{ type: 'NODE', destinationId: destId, navigation: navigation || 'NAVIGATE', transition: DISSOLVE, resetScrollPosition: true }],
  });
  const CLOSE = { trigger: { type: 'ON_CLICK' }, actions: [{ type: 'CLOSE' }] };

  function insideInstance(node, screen) {
    let p = node.parent;
    while (p && p.id !== screen.id) {
      if (p.type === 'INSTANCE') return true;
      p = p.parent;
    }
    return false;
  }
  async function hotspot(screen, node, reaction, label) {
    const sb = screen.absoluteBoundingBox;
    const b = node.absoluteBoundingBox;
    const h = figma.createFrame();
    h.name = `Hotspot → ${label}`;
    h.fills = [];
    screen.appendChild(h);
    if (screen.layoutMode && screen.layoutMode !== 'NONE') h.layoutPositioning = 'ABSOLUTE';
    h.resize(Math.max(1, b.width), Math.max(1, b.height));
    h.x = b.x - sb.x;
    h.y = b.y - sb.y;
    await h.setReactionsAsync([reaction]);
    report.links++;
  }
  // Sambungkan node yang dibuat plugin: langsung bila bukan bagian instance, selain itu lewat hotspot.
  async function link(screen, node, reaction, label) {
    if (insideInstance(node, screen)) return hotspot(screen, node, reaction, label);
    await node.setReactionsAsync([reaction]);
    report.links++;
  }
  // Cari teks di layar, lalu naik ke pembungkus kecil terdekat (tombol, item menu).
  function clickable(screen, text) {
    const t = screen.findOne((n) => n.type === 'TEXT' && n.visible && n.characters === text);
    if (!t) return null;
    let node = t;
    let p = t.parent;
    while (p && p.id !== screen.id && p.width <= MAX_HOTSPOT_W && p.height <= MAX_HOTSPOT_H) {
      node = p;
      p = p.parent;
    }
    return node;
  }
  async function linkText(screen, text, reaction, label) {
    const node = clickable(screen, text);
    if (!node) { report.missing.push(`"${text}" di ${screen.name}`); return; }
    await hotspot(screen, node, reaction, label);
  }

  // ---------- Bersihkan hasil lama ----------
  const OWN = ['00 ·', '07 ·', '08 ·', '09 ·', '09b ·', '10 ·'];
  for (const n of screenPage.children.slice()) {
    if (OWN.some((p) => n.name.startsWith(p))) n.remove();
  }
  const existing = {};
  for (const n of screenPage.children) {
    const m = /^(0[1-6]) ·/.exec(n.name);
    if (m && n.type === 'FRAME') existing[m[1]] = n;
  }
  for (const k of Object.keys(existing)) {
    for (const h of existing[k].children.filter((c) => c.name.startsWith('Hotspot →'))) h.remove();
  }
  for (const k of ['01', '02', '03', '04', '05', '06']) if (!existing[k]) report.missing.push(`layar ${k}`);

  // ---------- Kerangka layar peserta ----------
  async function learner(name, activeIdx, x, y) {
    const f = AL('VERTICAL', name, { itemSpacing: 0 });
    f.resize(1440, 900);
    f.primaryAxisSizingMode = 'AUTO';
    f.counterAxisSizingMode = 'FIXED';
    f.clipsContent = true;
    fill(f, 'color/bg/page');
    f.x = x; f.y = y;
    const nav = C.topnav.createInstance();
    add(f, nav, 'FILL');
    const links = [];
    for (const n of nav.findAll((x2) => x2.type === 'INSTANCE')) {
      const main = await n.getMainComponentAsync();
      if (main && main.parent && main.parent.id === C.link.id) links.push(n);
    }
    // Menu peserta di aplikasi sekarang: Beranda dan Perkembangan Saya.
    const labels = ['Beranda', 'Perkembangan Saya'];
    links.forEach((l, i) => {
      if (i < labels.length) {
        l.setProperties({ State: i === activeIdx ? 'Active' : 'Default' });
        setText(l, { Label: labels[i] });
      } else {
        l.visible = false;
      }
    });
    const content = AL('VERTICAL', 'Content', { itemSpacing: 32, paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 56 });
    add(f, content, 'FILL');
    report.created.push(name);
    return { f, content, links };
  }
  async function sectionHead(parent, title, sub, linkLabel) {
    const h = row('Section Head', { counterAxisAlignItems: 'MAX' });
    add(parent, h, 'FILL');
    const col = AL('VERTICAL', 'Title', { itemSpacing: 4 });
    add(h, col, 'FILL');
    col.appendChild(await T(title, 'Heading/H2'));
    if (sub) col.appendChild(await T(sub, 'Body/Default', 'color/text/secondary'));
    let l = null;
    if (linkLabel) { l = await T(linkLabel, 'Body/Strong', 'color/text/brand'); h.appendChild(l); }
    return l;
  }
  async function roleSwitch(screen) {
    const p = row('Ganti peran (prototype)', { itemSpacing: 6, paddingLeft: 14, paddingRight: 14, paddingTop: 8, paddingBottom: 8 });
    fill(p, 'color/bg/surface');
    stroke(p, 'color/border/strong');
    p.dashPattern = [4, 3];
    rad(p, 'radius/full');
    p.appendChild(icon('users', 16, 'color/text/secondary'));
    p.appendChild(await T('Ganti peran', 'Body/Strong'));
    screen.appendChild(p);
    p.layoutPositioning = 'ABSOLUTE';
    p.x = screen.width - p.width - 40;
    p.y = 84;
    await p.setReactionsAsync([go(ids.hub)]);
    report.links++;
  }

  const ids = {};

  // ---------- 00 · Pilih peran ----------
  const hub = AL('VERTICAL', '00 · Mulai — Pilih peran', { itemSpacing: 32, paddingLeft: 120, paddingRight: 120, paddingTop: 96, paddingBottom: 96 });
  hub.resize(1440, 900);
  hub.primaryAxisSizingMode = 'FIXED';
  hub.counterAxisSizingMode = 'FIXED';
  hub.clipsContent = true;
  fill(hub, 'color/bg/page');
  hub.x = -COL; hub.y = 160;
  ids.hub = hub.id;
  report.created.push(hub.name);
  const hh = AL('VERTICAL', 'Judul', { itemSpacing: 10 });
  add(hub, hh, 'FILL');
  hh.appendChild(await T('PROTOTYPE REDESIGN · PORTAVERSE LMS-V2', 'Label/Eyebrow', 'color/text/brand'));
  hh.appendChild(await T('Pilih peran untuk mulai', 'Display'));
  add(hh, await T('Klik kartu peran untuk masuk. Di setiap layar ada tombol "Ganti peran" untuk kembali ke halaman ini.', 'Body/Large', 'color/text/secondary', 900), 'FILL');
  const roles = row('Peran', { itemSpacing: 24, counterAxisAlignItems: 'MIN' });
  add(hub, roles, 'FILL');
  const roleCards = [
    ['ADMIN CORPU', 'Admin Corpu Pusat', 'Review dan terbitkan pengajuan kursus, kelola wallet.', '3 layar', '01'],
    ['VENDOR', 'Vendor', 'Pantau status pengajuan dan perbaiki bagian yang diminta revisi.', '2 layar', '05'],
    ['SUBCON', 'Subcon', 'Lihat kelas yang ditugaskan dan siapkan materinya.', '1 layar', '06'],
    ['PESERTA', 'Peserta', 'Daftar kursus, ikuti kelas, beri penilaian, lalu lihat sertifikat.', '4 layar + 1 jendela', '07'],
  ];
  const roleCardNodes = [];
  for (const [eyebrow, title, desc, count, dest] of roleCards) {
    const c = card(`Kartu ${title}`);
    c.itemSpacing = 8;
    add(roles, c, 'FILL');
    await shadow(c);
    c.appendChild(await T(eyebrow, 'Label/Eyebrow', 'color/text/brand'));
    c.appendChild(await T(title, 'Heading/H2'));
    add(c, await T(desc, 'Body/Default', 'color/text/secondary', 240), 'FILL');
    c.appendChild(await T(count, 'Caption', 'color/text/secondary'));
    const go2 = row('Mulai', { itemSpacing: 6, paddingTop: 8 });
    go2.appendChild(await T('Mulai', 'Body/Strong', 'color/text/brand'));
    go2.appendChild(icon('arrowRight', 16, 'color/text/brand'));
    c.appendChild(go2);
    roleCardNodes.push([c, dest]);
  }
  const how = card('Alur yang bisa dicoba');
  how.itemSpacing = 10;
  add(hub, how, 'FILL');
  how.appendChild(await T('Alur yang bisa dicoba', 'Heading/H3'));
  for (const line of [
    'Peserta: Beranda → kartu kursus wajib → Daftar sekarang → Beri penilaian kelas → Kirim → Perkembangan Saya (sertifikat terbit)',
    'Admin Corpu: Beranda → Antrean Review → Setujui dan terbitkan → kembali ke Beranda; menu Manajemen Wallet',
    'Vendor: Status pengajuan → Perbaiki pengajuan → Simpan dan keluar',
    'Tekan R di mode Present untuk mulai ulang dari layar pertama flow.',
  ]) add(how, await T('•  ' + line, 'Body/Default', 'color/text/primary', 1100), 'FILL');

  // ---------- 07 · Beranda ----------
  let s = await learner('07 · Peserta — Beranda', 0, 0, ROW2_Y);
  ids.s07 = s.f.id;
  const s07 = s;
  const hero = AL('VERTICAL', 'Hero', { itemSpacing: 12, paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32 });
  fill(hero, 'color/bg/brand');
  rad(hero, 'radius/xl');
  add(s.content, hero, 'FILL');
  hero.appendChild(await T('Halo, Ayu', 'Display', 'color/text/on-brand'));
  hero.appendChild(await T('Anda punya 2 kelas yang sedang berjalan. Ayo lanjutkan.', 'Body/Large', 'color/text/on-brand'));
  const search = row('Cari', { itemSpacing: 8 });
  add(hero, search);
  const box = row('Kotak cari', { itemSpacing: 10, paddingLeft: 14, paddingRight: 14, paddingTop: 12, paddingBottom: 12 });
  fill(box, 'color/bg/surface');
  rad(box, 'radius/md');
  search.appendChild(box);
  box.primaryAxisSizingMode = 'FIXED';
  box.resize(560, box.height);
  box.appendChild(icon('search', 18, 'color/text/secondary'));
  box.appendChild(await T('Cari kursus, topik, atau penyelenggara', 'Body/Default', 'color/text/secondary'));
  search.appendChild(button('Cari', 'Secondary'));
  const chips = row('Minat', { itemSpacing: 8 });
  add(hero, chips);
  for (const c of ['Teknik Pelabuhan', 'Operasional', 'HSSE', 'Keuangan']) {
    const chip = row(`Minat ${c}`, { paddingLeft: 14, paddingRight: 14, paddingTop: 6, paddingBottom: 6 });
    fill(chip, 'color/bg/surface', 0.16);
    rad(chip, 'radius/full');
    chip.appendChild(await T(c, 'Body/Default', 'color/text/on-brand'));
    chips.appendChild(chip);
  }
  const editInt = row('Ubah minat', { itemSpacing: 6, paddingLeft: 8 });
  editInt.appendChild(icon('pencil', 14, 'color/text/on-brand'));
  editInt.appendChild(await T('Ubah minat', 'Body/Default', 'color/text/on-brand'));
  chips.appendChild(editInt);

  const stats = row('Ringkasan', { itemSpacing: 16, counterAxisAlignItems: 'MIN' });
  add(s.content, stats, 'FILL');
  const stLH = add(stats, stat('JAM BELAJAR (LH) TAHUN INI', '24,5 jam', 'Lihat rinciannya di Perkembangan Saya'), 'FILL');
  add(stats, stat('JABATAN ANDA', 'Operator Crane', 'Fungsi Operasional · rumpun Teknik Pelabuhan'), 'FILL');
  const stCert = add(stats, stat('SERTIFIKAT BERLAKU', '5', '1 sertifikat habis dalam 30 hari'), 'FILL');

  const seeAll = await sectionHead(s.content, 'Lanjutkan belajar', 'Kursus yang sedang dan pernah Anda ikuti', 'Lihat semua');
  const r1 = row('Lanjutkan', { itemSpacing: 24, counterAxisAlignItems: 'MIN' });
  add(s.content, r1, 'FILL');
  const continueCards = [];
  for (const a of [
    ['HSSE', 'Keselamatan Kerja di Area Dermaga', 'Tinggal penilaian kelas · 8 LH', '90% selesai'],
    ['Operasional', 'Operasional Crane Terpadu', 'Chapter 3 dari 5 · 12 LH', '55% selesai'],
    ['Kepemimpinan', 'Coaching untuk Atasan', 'Chapter 1 dari 5 · 6 LH', '10% selesai'],
  ]) continueCards.push(add(r1, courseCard(a[0], a[1], a[2], a[3]), 'FILL'));

  await sectionHead(s.content, 'Wajib untuk Anda', 'Ditugaskan atasan atau Admin Corpu. Perhatikan tanggal mulainya.');
  const r2 = row('Wajib', { itemSpacing: 24, counterAxisAlignItems: 'MIN' });
  add(s.content, r2, 'FILL');
  const catalogCards = [];
  for (const a of [
    ['Wajib · Penugasan', 'Etika dan Kepatuhan BUMN', 'Mulai 12 Jan 2027 · daring'],
    ['Wajib · Jabatan', 'Pengelolaan Limbah B3 di Pelabuhan', 'Mulai 3 Feb 2027 · Surabaya'],
    ['Wajib · Jabatan', 'Dasar Sistem Manajemen Mutu', 'Mulai 17 Feb 2027 · daring'],
    ['Wajib · Penugasan', 'Tanggap Darurat Kebakaran', 'Mulai 24 Feb 2027 · Belawan'],
  ]) catalogCards.push(add(r2, courseCard(a[0], a[1], a[2]), 'FILL'));

  await sectionHead(s.content, 'Untuk jabatan Anda', 'Fungsi Operasional dan rumpun Teknik Pelabuhan');
  const r3 = row('Jabatan', { itemSpacing: 24, counterAxisAlignItems: 'MIN' });
  add(s.content, r3, 'FILL');
  for (const a of [
    ['Teknik Pelabuhan', 'Perawatan Preventif Alat Bongkar Muat', 'PT Mitra Edukasi · 10 LH'],
    ['Operasional', 'Perencanaan Kapal dan Dermaga', 'Pelindo Solusi Logistik · 8 LH'],
    ['HSSE', 'Inspeksi K3 Lapangan', 'PT Mitra Edukasi · 6 LH'],
    ['Teknik Pelabuhan', 'Dasar Kelistrikan Crane', 'Internal Pelindo · 4 LH'],
  ]) catalogCards.push(add(r3, courseCard(a[0], a[1], a[2]), 'FILL'));

  // ---------- 08 · Detail kursus ----------
  s = await learner('08 · Peserta — Detail kursus', 0, COL, ROW2_Y);
  ids.s08 = s.f.id;
  const s08 = s;
  const back08 = row('Kembali', { itemSpacing: 6 });
  add(s.content, back08);
  back08.appendChild(icon('arrowLeft', 16, 'color/text/brand'));
  back08.appendChild(await T('Kembali ke Beranda', 'Body/Strong', 'color/text/brand'));
  const cols = row('Kolom', { itemSpacing: 32, counterAxisAlignItems: 'MIN' });
  add(s.content, cols, 'FILL');
  const left = AL('VERTICAL', 'Detail', { itemSpacing: 24 });
  add(cols, left, 'FILL');
  const cover = figma.createRectangle();
  cover.name = 'Cover';
  cover.resize(800, 260);
  cover.cornerRadius = 16;
  cover.fills = [{ type: 'GRADIENT_LINEAR', gradientTransform: [[1, 0, 0], [0, 1, 0]], gradientStops: [{ position: 0, color: { r: 11 / 255, g: 95 / 255, b: 165 / 255, a: 1 } }, { position: 1, color: { r: 76 / 255, g: 149 / 255, b: 211 / 255, a: 1 } }] }];
  add(left, cover, 'FILL');
  const tt = AL('VERTICAL', 'Judul', { itemSpacing: 8 });
  add(left, tt, 'FILL');
  tt.appendChild(await T('HSSE · PT MITRA EDUKASI', 'Label/Eyebrow', 'color/text/brand'));
  tt.appendChild(await T('Keselamatan Kerja di Area Dermaga', 'Display'));
  add(tt, await T('Memahami prosedur K3 saat bongkar muat di dermaga dan mampu melakukan inspeksi awal sebelum operasi. Cocok untuk operator, pengawas lapangan, dan staf HSSE.', 'Body/Large', 'color/text/secondary', 760), 'FILL');
  const facts = row('Fakta', { itemSpacing: 12, counterAxisAlignItems: 'MIN' });
  add(left, facts, 'FILL');
  for (const [k, v] of [['Learning Hours', '8 jam'], ['Materi', 'Pre-test · 6 chapter · Post-test'], ['Sertifikat', 'Kehadiran dan Kelulusan'], ['Rating', '4,8 dari 126 ulasan']]) {
    const c = card(k);
    c.itemSpacing = 4;
    pad(c, 'spacing/md');
    add(facts, c, 'FILL');
    c.appendChild(await T(k, 'Caption', 'color/text/secondary'));
    add(c, await T(v, 'Body/Strong', 'color/text/primary', 150), 'FILL');
  }
  const learn = card('Yang Anda dapat');
  learn.itemSpacing = 10;
  add(left, learn, 'FILL');
  learn.appendChild(await T('Yang Anda dapat', 'Heading/H3'));
  for (const l of ['Mengenali zona bahaya dan rambu di area dermaga', 'Memakai alat pelindung diri yang sesuai pekerjaan', 'Melakukan inspeksi awal alat sebelum bongkar muat', 'Bertindak benar saat keadaan darurat']) {
    const li = row('Poin', { itemSpacing: 10 });
    add(learn, li, 'FILL');
    li.appendChild(icon('check', 18, 'color/status/published/text'));
    li.appendChild(await T(l, 'Body/Default'));
  }
  const panel = card('Panel daftar');
  add(cols, panel);
  panel.resize(400, panel.height);
  panel.layoutSizingHorizontal = 'FIXED';
  panel.primaryAxisSizingMode = 'AUTO';
  await shadow(panel);
  panel.appendChild(await T('Pilih jadwal', 'Heading/H3'));
  const options = [];
  for (const [i, [t1, t2]] of [['Tier 1 · 12–14 Jan 2027', 'Tatap muka · Surabaya · sisa 8 kursi'], ['Tier 2 · 26–28 Jan 2027', 'Daring · Zoom · sisa 22 kursi']].entries()) {
    const o = AL('VERTICAL', `Jadwal ${i + 1}`, { itemSpacing: 2 });
    rad(o, 'radius/lg');
    pad(o, 'spacing/sm');
    if (i === 0) { fill(o, 'color/bg/brand-subtle'); stroke(o, 'color/border/brand', 2); } else { fill(o, 'color/bg/surface'); stroke(o, 'color/border/strong'); }
    add(panel, o, 'FILL');
    o.appendChild(await T(t1, 'Body/Strong'));
    o.appendChild(await T(t2, 'Caption', 'color/text/secondary'));
    options.push(o);
  }
  const pay = AL('VERTICAL', 'Pembayaran', { itemSpacing: 4 });
  fill(pay, 'color/status/published/bg');
  rad(pay, 'radius/lg');
  pad(pay, 'spacing/sm');
  add(panel, pay, 'FILL');
  pay.appendChild(await T('Ditanggung perusahaan', 'Body/Strong', 'color/status/published/text'));
  add(pay, await T('Anda termasuk peserta target kelas ini. Saldo wallet Anda tidak terpakai.', 'Caption', 'color/text/primary', 340), 'FILL');
  const enroll = add(panel, button('Daftar sekarang'), 'FILL');
  enroll.primaryAxisAlignItems = 'CENTER';
  add(panel, await T('Materi dibuka saat kelas dimulai. Anda bisa membatalkan sebelum tanggal mulai.', 'Caption', 'color/text/secondary', 340), 'FILL');

  // ---------- 09 · Ruang belajar ----------
  const s09 = AL('VERTICAL', '09 · Peserta — Ruang belajar', { itemSpacing: 0 });
  s09.resize(1440, 900);
  s09.primaryAxisSizingMode = 'FIXED';
  s09.counterAxisSizingMode = 'FIXED';
  s09.clipsContent = true;
  fill(s09, 'color/bg/page');
  s09.x = COL * 2; s09.y = ROW2_Y;
  ids.s09 = s09.id;
  report.created.push(s09.name);
  const bar09 = row('Bilah atas', { itemSpacing: 24, paddingLeft: 32, paddingRight: 32, paddingTop: 16, paddingBottom: 16 });
  fill(bar09, 'color/bg/surface');
  bar09.strokes = [solid('color/border/default')];
  bar09.strokeTopWeight = 0; bar09.strokeLeftWeight = 0; bar09.strokeRightWeight = 0; bar09.strokeBottomWeight = 1;
  add(s09, bar09, 'FILL');
  const exit09 = row('Keluar', { itemSpacing: 6 });
  bar09.appendChild(exit09);
  exit09.appendChild(icon('arrowLeft', 16, 'color/text/brand'));
  exit09.appendChild(await T('Keluar dari ruang belajar', 'Body/Strong', 'color/text/brand'));
  const ttl09 = AL('VERTICAL', 'Kursus', { itemSpacing: 0, counterAxisAlignItems: 'CENTER' });
  add(bar09, ttl09, 'FILL');
  ttl09.appendChild(await T('Keselamatan Kerja di Area Dermaga', 'Heading/H3'));
  ttl09.appendChild(await T('Tier 1 · 12–14 Jan 2027 · Surabaya', 'Caption', 'color/text/secondary'));
  const prog09 = AL('VERTICAL', 'Progres', { itemSpacing: 6 });
  bar09.appendChild(prog09);
  prog09.appendChild(await T('8 dari 9 langkah selesai', 'Caption', 'color/text/secondary'));
  const track = figma.createFrame();
  track.name = 'Track';
  track.resize(200, 6);
  track.cornerRadius = 3;
  fill(track, 'color/bg/subtle');
  prog09.appendChild(track);
  const trackFill = figma.createRectangle();
  trackFill.resize(178, 6);
  trackFill.cornerRadius = 3;
  fill(trackFill, 'color/bg/brand');
  track.appendChild(trackFill);

  const body09 = row('Isi', { itemSpacing: 0, counterAxisAlignItems: 'MIN' });
  add(s09, body09, 'FILL', 'FILL');
  const list = AL('VERTICAL', 'Daftar materi', { itemSpacing: 4, paddingLeft: 16, paddingRight: 16, paddingTop: 24, paddingBottom: 24 });
  fill(list, 'color/bg/surface');
  list.strokes = [solid('color/border/default')];
  list.strokeTopWeight = 0; list.strokeLeftWeight = 0; list.strokeBottomWeight = 0; list.strokeRightWeight = 1;
  add(body09, list);
  list.resize(340, list.height);
  list.layoutSizingHorizontal = 'FIXED';
  list.layoutSizingVertical = 'FILL';
  list.appendChild(await T('Daftar materi', 'Heading/H3'));
  const items = [
    ['done', 'Pre-test', 'Selesai · nilai 62'],
    ['done', 'Chapter 1 · Pengenalan Area Dermaga', 'Selesai'],
    ['done', 'Chapter 2 · Alat Pelindung Diri', 'Selesai'],
    ['done', 'Chapter 3 · Rambu dan Zona Aman', 'Selesai'],
    ['done', 'Chapter 4 · Bongkar Muat Aman', 'Selesai'],
    ['done', 'Chapter 5 · Tanggap Darurat', 'Selesai'],
    ['done', 'Chapter 6 · Inspeksi Awal Sebelum Operasi', 'Selesai'],
    ['now', 'Post-test', 'Selesai · nilai 86 · lulus'],
    ['next', 'Penilaian kelas', 'Langkah terakhir sebelum sertifikat terbit'],
  ];
  for (const [state, title, sub] of items) {
    const it = row(`Materi ${title}`, { itemSpacing: 10, paddingLeft: 12, paddingRight: 12, paddingTop: 10, paddingBottom: 10, counterAxisAlignItems: 'MIN' });
    rad(it, 'radius/md');
    if (state === 'now') { fill(it, 'color/bg/brand-subtle'); stroke(it, 'color/border/brand'); }
    add(list, it, 'FILL');
    it.appendChild(icon(state === 'next' ? 'lock' : 'circleCheck', 18, state === 'next' ? 'color/text/secondary' : 'color/status/published/text'));
    const col = AL('VERTICAL', 'Teks', { itemSpacing: 2 });
    add(it, col, 'FILL');
    add(col, await T(title, 'Body/Strong', state === 'next' ? 'color/text/secondary' : 'color/text/primary', 260), 'FILL');
    col.appendChild(await T(sub, 'Caption', 'color/text/secondary'));
  }
  const main09 = AL('VERTICAL', 'Konten', { itemSpacing: 24, paddingLeft: 56, paddingRight: 56, paddingTop: 40, paddingBottom: 40 });
  add(body09, main09, 'FILL', 'FILL');
  const res = card('Hasil post-test');
  res.itemSpacing = 20;
  pad(res, 'spacing/xl');
  add(main09, res, 'FILL');
  await shadow(res);
  const resHead = row('Judul', { itemSpacing: 12 });
  add(res, resHead, 'FILL');
  const resTitle = AL('VERTICAL', 'Teks', { itemSpacing: 4 });
  add(resHead, resTitle, 'FILL');
  resTitle.appendChild(await T('POST-TEST · SELESAI', 'Label/Eyebrow', 'color/text/brand'));
  resTitle.appendChild(await T('Selamat, Anda lulus post-test', 'Heading/H1'));
  resHead.appendChild(await badge('Terbit', 'Lulus'));
  const scores = row('Nilai', { itemSpacing: 16, counterAxisAlignItems: 'MIN' });
  add(res, scores, 'FILL');
  add(scores, stat('NILAI ANDA', '86', 'Dari 100'), 'FILL');
  add(scores, stat('BATAS LULUS', '70', 'Ditentukan saat kelas dibuat'), 'FILL');
  add(scores, stat('PENINGKATAN', '+24 poin', 'Pre-test 62 → post-test 86'), 'FILL');
  const nextBox = row('Langkah berikutnya', { itemSpacing: 12, counterAxisAlignItems: 'MIN' });
  fill(nextBox, 'color/bg/brand-subtle');
  rad(nextBox, 'radius/lg');
  pad(nextBox, 'spacing/md');
  add(res, nextBox, 'FILL');
  nextBox.appendChild(icon('certificate', 22, 'color/text/brand'));
  const nb = AL('VERTICAL', 'Teks', { itemSpacing: 2 });
  add(nextBox, nb, 'FILL');
  nb.appendChild(await T('Satu langkah lagi: beri penilaian kelas', 'Body/Strong', 'color/text/brand'));
  add(nb, await T('Setelah penilaian dikirim, Sertifikat Kelulusan terbit otomatis dan jam belajar tercatat di Perkembangan Saya.', 'Body/Default', 'color/text/primary', 700), 'FILL');
  const act09 = row('Aksi', { itemSpacing: 12, primaryAxisAlignItems: 'MAX' });
  add(res, act09, 'FILL');
  act09.appendChild(button('Lihat jawaban', 'Secondary'));
  const rateBtn = button('Beri penilaian kelas');
  act09.appendChild(rateBtn);

  // ---------- 09b · Jendela penilaian kelas ----------
  const ov = AL('VERTICAL', '09b · Peserta — Penilaian kelas (jendela)', { itemSpacing: 20 });
  ov.resize(520, 100);
  ov.counterAxisSizingMode = 'FIXED';
  ov.primaryAxisSizingMode = 'AUTO';
  fill(ov, 'color/bg/surface');
  rad(ov, 'radius/xl');
  pad(ov, 'spacing/xl');
  ov.clipsContent = true;
  await shadow(ov);
  ov.x = COL * 3; ov.y = ROW2_Y;
  ids.ov = ov.id;
  report.created.push(ov.name);
  const ovh = AL('VERTICAL', 'Judul', { itemSpacing: 6 });
  add(ov, ovh, 'FILL');
  ovh.appendChild(await T('Beri penilaian kelas', 'Heading/H2'));
  add(ovh, await T('Penilaian Anda membantu Admin Corpu dan Vendor memperbaiki kelas berikutnya.', 'Body/Default', 'color/text/secondary', 456), 'FILL');
  const starsBox = AL('VERTICAL', 'Rating', { itemSpacing: 8 });
  add(ov, starsBox, 'FILL');
  starsBox.appendChild(await T('Rating kelas', 'Body/Strong'));
  const stars = row('Bintang', { itemSpacing: 6 });
  starsBox.appendChild(stars);
  for (let i = 0; i < 5; i++) stars.appendChild(icon('star', 32, i < 4 ? 'color/status/review/text' : 'color/border/strong', true));
  stars.appendChild(await T('Bagus', 'Body/Strong', 'color/text/secondary'));
  const rev = AL('VERTICAL', 'Ulasan', { itemSpacing: 6 });
  add(ov, rev, 'FILL');
  rev.appendChild(await T('Ulasan (opsional)', 'Body/Strong'));
  const ta = AL('VERTICAL', 'Isian ulasan', { paddingLeft: 12, paddingRight: 12, paddingTop: 10, paddingBottom: 10 });
  fill(ta, 'color/bg/surface');
  stroke(ta, 'color/border/strong');
  rad(ta, 'radius/md');
  add(rev, ta);
  ta.resize(456, 96);
  ta.layoutSizingHorizontal = 'FILL';
  add(ta, await T('Contoh: trainer jelas, praktik inspeksi sangat membantu.', 'Body/Default', 'color/text/secondary', 420), 'FILL');
  const ova = row('Aksi', { itemSpacing: 12, primaryAxisAlignItems: 'MAX' });
  add(ov, ova, 'FILL');
  const laterBtn = button('Nanti saja', 'Secondary');
  ova.appendChild(laterBtn);
  const sendBtn = button('Kirim dan lihat sertifikat');
  ova.appendChild(sendBtn);

  // ---------- 10 · Perkembangan Saya ----------
  const rowTop = Math.max(s07.f.height, s08.f.height, s09.height);
  s = await learner('10 · Peserta — Perkembangan Saya', 1, 0, ROW2_Y + rowTop + 160);
  ids.s10 = s.f.id;
  const s10 = s;
  const h10 = AL('VERTICAL', 'Judul', { itemSpacing: 4 });
  add(s.content, h10, 'FILL');
  h10.appendChild(await T('Perkembangan Saya', 'Heading/H1'));
  h10.appendChild(await T('Jam belajar, sertifikat, dan kursus untuk jabatan Anda', 'Body/Default', 'color/text/secondary'));
  const okBox = row('Berhasil', { itemSpacing: 12 });
  fill(okBox, 'color/status/published/bg');
  rad(okBox, 'radius/lg');
  pad(okBox, 'spacing/md');
  add(s.content, okBox, 'FILL');
  okBox.appendChild(icon('circleCheck', 22, 'color/status/published/text'));
  const okt = AL('VERTICAL', 'Teks', { itemSpacing: 2 });
  add(okBox, okt, 'FILL');
  okt.appendChild(await T('Penilaian terkirim. Sertifikat Kelulusan sudah terbit.', 'Body/Strong', 'color/status/published/text'));
  okt.appendChild(await T('Keselamatan Kerja di Area Dermaga · 8 jam belajar ditambahkan ke tahun 2026.', 'Body/Default'));
  const tabs = row('Tab', { itemSpacing: 4 });
  add(s.content, tabs);
  ['Ringkasan', 'Karier', 'Keahlian', 'Sertifikat', 'CV'].forEach((l, i) => tabs.appendChild(tab(l, i === 0)));
  const st10 = row('Ringkasan', { itemSpacing: 16, counterAxisAlignItems: 'MIN' });
  add(s.content, st10, 'FILL');
  add(st10, stat('JAM BELAJAR TAHUN INI', '32,5 jam', '+8 jam dari kursus terakhir'), 'FILL');
  add(st10, stat('KURSUS SELESAI', '8', '3 di antaranya wajib'), 'FILL');
  add(st10, stat('SERTIFIKAT BERLAKU', '6', '1 habis dalam 30 hari'), 'FILL');
  add(st10, stat('PENINGKATAN NILAI', '+18 poin', 'Rata-rata pre-test ke post-test'), 'FILL');
  const c10 = row('Kolom', { itemSpacing: 24, counterAxisAlignItems: 'MIN' });
  add(s.content, c10, 'FILL');
  const chart = card('Jam belajar per bulan');
  add(c10, chart, 'FILL');
  chart.appendChild(await T('Jam belajar per bulan', 'Heading/H3'));
  chart.appendChild(await T('Tahun 2026', 'Caption', 'color/text/secondary'));
  const bars = row('Batang', { itemSpacing: 12, counterAxisAlignItems: 'MAX' });
  add(chart, bars, 'FILL');
  const hours = [2, 3, 1.5, 4, 2.5, 3, 0.5, 2, 3.5, 2, 8.5, 0];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  for (let i = 0; i < 12; i++) {
    const colB = AL('VERTICAL', months[i], { itemSpacing: 6, counterAxisAlignItems: 'CENTER' });
    add(bars, colB, 'FILL');
    colB.appendChild(await T(hours[i] ? String(hours[i]).replace('.', ',') : '–', 'Caption', 'color/text/secondary'));
    const b = figma.createRectangle();
    b.name = 'Batang';
    b.resize(28, Math.max(2, Math.round(hours[i] * 18)));
    b.topLeftRadius = 4; b.topRightRadius = 4;
    fill(b, i === 10 ? 'color/bg/brand' : 'color/bg/brand-subtle');
    add(colB, b, 'FILL');
    colB.appendChild(await T(months[i], 'Caption', 'color/text/secondary'));
  }
  const certs = card('Sertifikat');
  add(c10, certs);
  certs.resize(440, certs.height);
  certs.layoutSizingHorizontal = 'FIXED';
  certs.primaryAxisSizingMode = 'AUTO';
  certs.itemSpacing = 12;
  certs.appendChild(await T('Sertifikat', 'Heading/H3'));
  const certRows = [
    ['Keselamatan Kerja di Area Dermaga', 'Kelulusan · terbit 20 Nov 2026', 'Baru'],
    ['Etika dan Kepatuhan BUMN', 'Kelulusan · berlaku s.d. 14 Mar 2027', null],
    ['Operasional Crane Terpadu', 'Kehadiran · berlaku s.d. 2 Des 2026', 'Segera habis'],
  ];
  for (let i = 0; i < certRows.length; i++) {
    const [t1, t2, tag] = certRows[i];
    if (i) divider(certs);
    const r = row(`Sertifikat ${t1}`, { itemSpacing: 12 });
    add(certs, r, 'FILL');
    r.appendChild(icon('certificate', 22, 'color/text/brand'));
    const tc = AL('VERTICAL', 'Teks', { itemSpacing: 2 });
    add(r, tc, 'FILL');
    add(tc, await T(t1, 'Body/Strong', 'color/text/primary', 260), 'FILL');
    tc.appendChild(await T(t2, 'Caption', 'color/text/secondary'));
    if (tag) r.appendChild(await badge(tag === 'Baru' ? 'Terbit' : 'Menunggu review', tag));
  }
  add(certs, button('Unduh sertifikat terbaru', 'Secondary'), 'FILL').primaryAxisAlignItems = 'CENTER';
  await sectionHead(s.content, 'Kursus untuk jabatan Anda', 'Lanjutkan perkembangan Anda sebagai Operator Crane');
  const r10 = row('Kursus jabatan', { itemSpacing: 24, counterAxisAlignItems: 'MIN' });
  add(s.content, r10, 'FILL');
  const growthCards = [];
  for (const a of [
    ['Teknik Pelabuhan', 'Perawatan Preventif Alat Bongkar Muat', 'PT Mitra Edukasi · 10 LH'],
    ['HSSE', 'Inspeksi K3 Lapangan', 'PT Mitra Edukasi · 6 LH'],
    ['Operasional', 'Perencanaan Kapal dan Dermaga', 'Pelindo Solusi Logistik · 8 LH'],
    ['Teknik Pelabuhan', 'Dasar Kelistrikan Crane', 'Internal Pelindo · 4 LH'],
  ]) growthCards.push(add(r10, courseCard(a[0], a[1], a[2]), 'FILL'));

  // ---------- Sambungan klik: layar baru ----------
  for (const [c, dest] of roleCardNodes) {
    const target = dest === '07' ? ids.s07 : existing[dest] ? existing[dest].id : null;
    if (target) { await c.setReactionsAsync([go(target)]); report.links++; }
  }
  for (const sc of [s07, s08, s10]) {
    if (sc.links[0]) await hotspot(sc.f, sc.links[0], go(ids.s07), 'Beranda');
    if (sc.links[1]) await hotspot(sc.f, sc.links[1], go(ids.s10), 'Perkembangan Saya');
    await roleSwitch(sc.f);
  }
  await roleSwitch(s09);
  await link(s07.f, stLH, go(ids.s10), 'Perkembangan Saya');
  await link(s07.f, stCert, go(ids.s10), 'Perkembangan Saya');
  await link(s07.f, seeAll, go(ids.s10), 'Perkembangan Saya');
  await link(s07.f, continueCards[0], go(ids.s09), 'Ruang belajar');
  for (const c of continueCards.slice(1)) await link(s07.f, c, go(ids.s08), 'Detail kursus');
  for (const c of catalogCards) await link(s07.f, c, go(ids.s08), 'Detail kursus');
  await link(s08.f, back08, go(ids.s07), 'Beranda');
  await link(s08.f, enroll, go(ids.s09), 'Ruang belajar');
  await link(s09, exit09, go(ids.s07), 'Beranda');
  await link(s09, rateBtn, go(ids.ov, 'OVERLAY'), 'Penilaian kelas');
  await laterBtn.setReactionsAsync([CLOSE]);
  report.links++;
  await sendBtn.setReactionsAsync([go(ids.s10)]);
  report.links++;
  for (const c of growthCards) await link(s10.f, c, go(ids.s08), 'Detail kursus');

  // ---------- Sambungan klik: layar 01–06 ----------
  const L = async (k, text, destKey, label) => {
    const sc = existing[k];
    const dest = destKey === 'hub' ? ids.hub : existing[destKey] ? existing[destKey].id : null;
    if (sc && dest) await linkText(sc, text, go(dest), label);
  };
  await L('01', 'Antrean Review', '02', 'Review pengajuan');
  await L('01', 'Manajemen Wallet', '03', 'Manajemen Wallet');
  await L('01', 'Lihat semua', '02', 'Review pengajuan');
  await L('02', 'Beranda', '01', 'Beranda');
  await L('02', 'Manajemen Wallet', '03', 'Manajemen Wallet');
  await L('02', 'Setujui dan terbitkan', '01', 'Beranda');
  await L('03', 'Beranda', '01', 'Beranda');
  await L('03', 'Antrean Review', '02', 'Review pengajuan');
  await L('04', 'Pengajuan Kursus', '05', 'Status pengajuan');
  await L('04', 'Simpan dan keluar', '05', 'Status pengajuan');
  await L('05', 'Perbaiki pengajuan', '04', 'Ajukan kursus');
  for (const k of ['01', '02', '03', '04', '05', '06']) await L(k, 'Ganti peran', 'hub', 'Pilih peran');

  // ---------- Flow untuk mode Present ----------
  const flows = [{ nodeId: ids.hub, name: 'Mulai di sini' }];
  if (existing['01']) flows.push({ nodeId: existing['01'].id, name: 'Admin Corpu' });
  if (existing['05']) flows.push({ nodeId: existing['05'].id, name: 'Vendor' });
  if (existing['06']) flows.push({ nodeId: existing['06'].id, name: 'Subcon' });
  flows.push({ nodeId: ids.s07, name: 'Peserta' });
  screenPage.flowStartingPoints = flows;

  figma.currentPage.selection = [hub];
  figma.viewport.scrollAndZoomIntoView([hub, s07.f, s08.f, s09, ov, s10.f]);

  const msg = `Selesai: ${report.created.length} layar dibuat, ${report.links} sambungan klik, ${flows.length} flow.` +
    (report.missing.length ? ` Tidak ditemukan: ${report.missing.join('; ')}` : '');
  return msg;
}

main()
  .then((msg) => figma.closePlugin(msg))
  .catch((e) => figma.closePlugin('Gagal: ' + (e && e.message ? e.message : String(e))));
