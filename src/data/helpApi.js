// "Backend" tiruan Kelola Tutorial dan Kelola Tanya Jawab. Isi bawaan tetap di kode;
// yang disimpan hanya perubahan, draf, urutan, dan buatan admin.
import dayjs from 'dayjs';
import { GROUPS, GUIDES } from '@/modules/guide/guideContent';
import { baseContent, baseFaqs, baseTopic, baseTopics, helpState } from '@/modules/guide/resolve';
import { mutate, uid } from './db';
import { isPusatRole } from './rules';

const wait = () => new Promise((r) => setTimeout(r, 80));
const clone = (x) => JSON.parse(JSON.stringify(x));
const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss');
const fail = (m) => {
  const e = new Error(m);
  e.userMessage = m;
  throw e;
};
const guard = (user) => isPusatRole(user?.role) || fail('Hanya Superadmin dan Admin Corpu Pusat yang bisa mengelola.');
const statusOf = (r, base) => (r?.hidden ? 'HIDDEN' : base || r?.live ? 'PUBLISHED' : 'DRAFT');
export const HELP_STATUS = { PUBLISHED: { label: 'Tayang', color: 'teal' }, DRAFT: { label: 'Draf', color: 'yellow' }, HIDDEN: { label: 'Disembunyikan', color: 'gray' } };
export const HELP_ROLES = Object.keys(GUIDES);
export const TUTORIAL_GROUPS = GROUPS.map(({ key, name }) => ({ value: key, label: name }));
export const emptyTutorial = () => ({ title: '', group: '', roles: [], path: '', intro: '', flow: [['', '']], shots: [], steps: [{ title: '', text: '', image: null }], video: '', tips: [] });
export const emptyFaq = () => ({ q: '', a: '', group: '', roles: [], topic: '', page: '' });

export async function getHelpAdmin() {
  await wait();
  const { tutorials, faqs, order } = helpState();
  const row = (id, base, r) => ({ id, base: !!base, edited: !!(base && r?.live), status: statusOf(r, base), draft: !!r?.draft, updatedAt: r?.updatedAt || null, by: r?.by || null, content: r?.live || base || r?.draft, work: r?.draft || r?.live || base });
  return clone({
    order,
    tutorials: [...baseTopics().map((t) => row(t.id, baseContent(t), tutorials[t.id])), ...Object.values(tutorials).filter((r) => r.custom).map((r) => row(r.id, null, r))],
    faqs: [...baseFaqs().map(({ id, ...c }) => row(id, c, faqs[id])), ...Object.values(faqs).filter((r) => r.custom).map((r) => row(r.id, null, r))],
  });
}

const pathOk = (p) => /^\/[^\s]*$/.test(p);
export function tutorialProblems(c, base) {
  const p = {};
  if (c.title.trim().length < 5 || c.title.trim().length > 100) p.title = 'Judul 5 sampai 100 karakter.';
  if (!c.group) p.group = 'Pilih kategori.';
  if (!c.roles.length) p.roles = 'Pilih minimal satu peran.';
  if (!pathOk(c.path)) p.path = 'Isi alamat halaman, diawali garis miring. Contoh: /belajar';
  if (c.intro.trim().length < 20) p.intro = 'Ringkasan minimal 20 karakter.';
  if (!c.flow.length || c.flow.some(([a, b]) => !a.trim() || !b.trim())) p.flow = 'Isi minimal satu langkah alur, lengkap dengan pelaku dan tindakannya.';
  if (c.shots.some((s) => !s.title.trim() || s.marks.some((m) => !m[1].trim() || !m[2].trim()))) p.shots = 'Judul dan keterangan gambar tidak boleh kosong.';
  if (c.steps.some((s) => !s.title.trim() || !s.text.trim())) p.steps = 'Lengkapi judul dan keterangan setiap langkah, atau hapus langkah yang kosong.';
  else if (!base && !c.steps.length) p.steps = 'Isi minimal satu langkah.';
  if (c.video && !/^https:\/\/\S+$/.test(c.video)) p.video = 'Tautan video diawali https://';
  if (c.tips.some((t) => !t.trim())) p.tips = 'Tips tidak boleh kosong.';
  return p;
}
export function faqProblems(c) {
  const p = {};
  if (c.q.trim().length < 10) p.q = 'Pertanyaan minimal 10 karakter.';
  if (c.a.trim().length < 10) p.a = 'Jawaban minimal 10 karakter.';
  if (!c.group.trim()) p.group = 'Pilih atau tulis kategori.';
  if (!c.roles.length) p.roles = 'Pilih minimal satu peran.';
  if (c.page && !pathOk(c.page)) p.page = 'Alamat halaman diawali garis miring. Contoh: /belajar';
  return p;
}

function save(kind, { user, id, content, publish }, problems, isBase) {
  guard(user);
  if (publish && Object.keys(problems).length) fail(Object.values(problems)[0]);
  return mutate((db) => {
    db.help = { tutorials: {}, faqs: {}, order: {}, ...db.help };
    const key = id || uid(kind === 'tutorials' ? 'tut' : 'faq');
    const r = db.help[kind][key] || { id: key, custom: !isBase, live: null, draft: null, hidden: false };
    if (id && !isBase && !db.help[kind][key]) fail('Data tidak ditemukan. Mungkin sudah dihapus.');
    if (publish) Object.assign(r, { live: clone(content), draft: null, hidden: false });
    else r.draft = clone(content);
    Object.assign(r, { updatedAt: now(), by: user.name });
    db.help[kind][key] = r;
    return key;
  });
}
export async function saveTutorial(v) {
  await wait();
  guard(v.user);
  const base = v.id && baseTopic(v.id);
  // Peran dan kategori artikel bawaan mengikuti sistem.
  const content = base ? { ...v.content, ...(({ roles, group }) => ({ roles, group }))(baseContent(base)) } : v.content;
  return save('tutorials', { ...v, content }, tutorialProblems(content, !!base), !!base);
}
export async function saveFaq(v) {
  await wait();
  guard(v.user);
  const base = v.id && baseFaqs().find((x) => x.id === v.id);
  const content = base ? { ...v.content, roles: base.roles, group: base.group } : v.content;
  return save('faqs', { ...v, content }, faqProblems(content), !!base);
}

// action: hide | show | reset (kembali ke bawaan) | discard (buang draf) | delete (buatan admin)
async function setState(kind, name, isBase, { user, id, action }) {
  await wait();
  guard(user);
  return mutate((db) => {
    db.help = { tutorials: {}, faqs: {}, order: {}, ...db.help };
    const all = db.help[kind];
    const r = all[id];
    if (!r && !isBase) fail('Data tidak ditemukan. Mungkin sudah dihapus.');
    if (action === 'delete' || action === 'reset') {
      if ((action === 'delete') === isBase) fail('Tindakan ini tidak berlaku.');
      delete all[id];
      return action === 'delete' ? `${name} dihapus` : `${name} kembali ke bawaan`;
    }
    const rec = r || { id, custom: false, live: null, draft: null, hidden: false };
    if (action === 'discard') rec.draft = null;
    else rec.hidden = action === 'hide';
    Object.assign(rec, { updatedAt: now(), by: user.name });
    all[id] = rec;
    return { hide: `${name} disembunyikan`, show: `${name} ditampilkan`, discard: 'Draf dibuang' }[action];
  });
}
export const setTutorialState = (v) => setState('tutorials', 'Tutorial', !!baseTopic(v.id), v);
export const setFaqState = (v) => setState('faqs', 'Tanya jawab', baseFaqs().some((x) => x.id === v.id), v);

export async function moveHelp({ user, key, ids, id, dir }) {
  await wait();
  guard(user);
  return mutate((db) => {
    const list = [...ids];
    const i = list.indexOf(id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    db.help = { tutorials: {}, faqs: {}, order: {}, ...db.help };
    db.help.order[key] = list;
  });
}
