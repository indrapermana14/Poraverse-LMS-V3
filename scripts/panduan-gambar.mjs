// Mengambil gambar Panduan: node scripts/panduan-gambar.mjs [id-topik]
// Beberapa proses sekaligus: beri CHROME_PORT yang berbeda.
// Butuh `npm run dev` di http://localhost:5173 dan Google Chrome. Profil Chrome
// sementara, jadi data browser Anda tidak tersentuh.
import { mkdirSync, writeFileSync } from 'node:fs';
import { GUIDES } from '../src/modules/guide/guideContent.js';
import { openChrome, sleep } from './chrome.mjs';

const BASE = process.env.BASE || 'http://localhost:5173';
const OUT = new URL('../public/panduan/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// Dijalankan di halaman: cari elemen, gulir, dan tempel lingkaran bernomor.
const page = `
window.__find = (q) => {
  if (q[0] === '#') return document.getElementById(q.slice(1));
  const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 3 && r.height > 3; };
  const scope = [...document.querySelectorAll('[role=dialog],[class*=Popover-dropdown]')].filter(vis).pop() || document;
  const label = (e) => (e.getAttribute('aria-label') || e.placeholder || e.innerText || '').trim();
  const own = [...scope.querySelectorAll('button,a,[role=button],[role=tab],input,label,textarea')].filter((e) => vis(e) && label(e).startsWith(q));
  const text = [...scope.querySelectorAll('div,span,th,p')].filter((e) => vis(e) && !e.children.length && e.innerText?.trim().toLowerCase().startsWith(q.toLowerCase()));
  const ph = [...scope.querySelectorAll('input')].filter((e) => vis(e) && (e.placeholder || '').startsWith(q));
  const list = own.length ? own : ph.length ? ph : text;
  return list.sort((a, b) => label(a).length - label(b).length)[0];
};
window.__mark = (marks) => {
  const missing = [];
  // Elemen di kanan tabel: gulir tabelnya dulu.
  marks.forEach(([q]) => { const e = window.__find(q); if (e && e.getBoundingClientRect().right > innerWidth - 8) e.scrollIntoView({ inline: 'end', block: 'nearest' }); });
  marks.forEach(([q], i) => {
    const e = window.__find(q);
    const r = e?.getBoundingClientRect();
    if (!e || r.top > innerHeight - 10 || r.bottom < 0 || r.left > innerWidth) { missing.push((i + 1) + ' ' + q + (e ? ' (di luar layar)' : '')); return; }
    const top = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2);
    if (top && !e.contains(top) && !top.contains(e)) missing.push((i + 1) + ' ' + q + ' (tertutup)');
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;z-index:99999;pointer-events:none;border:3px solid #E8590C;border-radius:10px;left:' + (r.left - 5) + 'px;top:' + (r.top - 5) + 'px;width:' + (r.width + 4) + 'px;height:' + (r.height + 4) + 'px';
    const n = document.createElement('div');
    n.textContent = i + 1;
    n.style.cssText = 'position:fixed;z-index:100000;width:30px;height:30px;border-radius:30px;background:#E8590C;color:#fff;font:700 17px/30px Inter,sans-serif;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.3);left:' + Math.max(2, Math.min(innerWidth - 34, r.left - 18)) + 'px;top:' + Math.max(2, r.top - 18) + 'px';
    document.body.append(box, n);
  });
  return missing;
};`;

const only = process.argv[2];
const c = await openChrome({ width: 1440, height: 1000, port: Number(process.env.CHROME_PORT) || 9333 });
await c.goto(BASE);
// Tutorial singkat muncul sekali per peran dan menutupi halaman; tandai sudah dilihat.
await c.run(`${JSON.stringify(Object.keys(GUIDES))}.forEach((r) => localStorage.setItem('lms-tour-seen:' + r, '1'))`);
const seen = new Set();
for (const [role, g] of Object.entries(GUIDES)) {
  if (role === 'entitas') continue;
  for (const t of g.topics) {
    if (seen.has(t.id) || (only && t.id !== only)) continue;
    seen.add(t.id);
    for (const [i, s] of t.shots.entries()) {
      await c.run(`localStorage.setItem('lms-proto-role', '${role}')`);
      // setup: keadaan khusus yang tidak ada di data contoh, hanya di profil Chrome sementara ini.
      if (s.setup) await c.run(`(() => { const raw = localStorage.getItem('lms-proto-v4'); const d = JSON.parse(raw); ${s.setup}; sessionStorage.setItem('panduan-asli', raw); localStorage.setItem('lms-proto-v4', JSON.stringify(d)); })()`);
      await c.goto(BASE + s.path, 3000);
      await c.run(page);
      for (const q of s.prep || []) {
        await c.run(`window.__find(${JSON.stringify(q)})?.click()`);
        await sleep(1600);
      }
      if (s.scroll) {
        await c.run(`window.__find(${JSON.stringify(s.scroll)})?.scrollIntoView({block:'center'})`);
        await sleep(500);
      }
      const missing = await c.run(`window.__mark(${JSON.stringify(s.marks)})`);
      await sleep(150);
      writeFileSync(new URL(`${t.id}-${i + 1}.jpg`, OUT), await c.shot());
      // Kembalikan data contoh supaya gambar berikutnya memakai data asli.
      if (s.setup) await c.run(`localStorage.setItem('lms-proto-v4', sessionStorage.getItem('panduan-asli'))`);
      console.log(`${t.id}-${i + 1}`, missing.length ? `BELUM DITEMUKAN: ${missing.join('; ')}` : 'ok');
    }
    // Gambar form di kamus isian: sebatas dialognya bila ada.
    for (const [i, f] of (t.forms || []).entries()) {
      if (!f.shot?.path) continue;
      await c.run(`localStorage.setItem('lms-proto-role', '${role}')`);
      // setup: keadaan khusus yang tidak ada di data contoh, hanya di profil Chrome sementara ini.
      if (f.shot.setup) await c.run(`(() => { const d = JSON.parse(localStorage.getItem('lms-proto-v4')); ${f.shot.setup}; localStorage.setItem('lms-proto-v4', JSON.stringify(d)); })()`);
      await c.goto(BASE + f.shot.path, 3000);
      await c.run(page);
      let lost = '';
      for (const q of f.shot.prep || []) {
        if (q.startsWith('js:')) await c.run(q.slice(3));
        else if (!(await c.run(`(() => { const e = window.__find(${JSON.stringify(q)}); e?.click(); return !!e; })()`))) lost = q;
        await sleep(1600);
      }
      if (f.shot.scroll) {
        await c.run(`window.__find(${JSON.stringify(f.shot.scroll)})?.scrollIntoView({block:'center'})`);
        await sleep(500);
      }
      const part = f.shot.clip && `window.__find(${JSON.stringify(f.shot.clip)})?.closest('[class*=Paper-root]:not([role=dialog])')`;
      if (part) await c.run(`${part}?.scrollIntoView({block:'center'})`);
      const clip = await c.run(`(() => { const p = ${part || 'null'}; const e = p ? p.getBoundingClientRect() : [...document.querySelectorAll('[role=dialog] [class*=Drawer-drawer],[role=dialog]')].filter((x) => !x.querySelector('[class*=Drawer-drawer]')).map((x) => x.getBoundingClientRect()).filter((r) => r.width > 100 && r.height > 60).pop(); return e ? { x: Math.max(0, e.x), y: Math.max(0, e.y), width: Math.min(e.width, innerWidth - Math.max(0, e.x)), height: Math.min(e.height, innerHeight - Math.max(0, e.y)) } : null; })()`);
      if (f.shot.setup) await c.run(`localStorage.removeItem('lms-proto-v4')`);
      writeFileSync(new URL(`${t.id}-isian-${i + 1}.jpg`, OUT), await c.shot(clip));
      console.log(`${t.id}-isian-${i + 1}`, lost ? `TOMBOL TIDAK ADA: ${lost}` : clip ? `dialog ${Math.round(clip.width)}x${Math.round(clip.height)}` : 'halaman');
    }
  }
}
c.close();
