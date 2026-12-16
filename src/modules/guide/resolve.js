// Menggabungkan isi bawaan (kode) dengan perubahan dari Kelola Tutorial dan Kelola
// Tanya Jawab. Dibaca langsung dari data tiruan supaya Panduan di tab baru ikut.
import { loadDb } from '@/data/db';
import { GROUPS, GUIDES } from './guideContent';
import { errorFaq, faqSource } from './faqContent';

export const helpState = () => ({ tutorials: {}, faqs: {}, order: {}, ...loadDb().help });
const sortBy = (list, ids = []) => {
  const at = (x) => (ids.includes(x.id) ? ids.indexOf(x.id) : ids.length + list.indexOf(x));
  return [...list].sort((a, b) => at(a) - at(b));
};
export const groupOf = (id) => GROUPS.find((g) => g.ids.includes(id))?.key || GROUPS[0].key;
export const rolesOf = (id) => Object.keys(GUIDES).filter((r) => GUIDES[r].topics.some((t) => t.id === id));
export const baseTopic = (id) => Object.values(GUIDES).flatMap((g) => g.topics).find((t) => t.id === id);
export const baseTopics = () => [...new Set(Object.values(GUIDES).flatMap((g) => g.topics.map((t) => t.id)))].map(baseTopic);
// Bagian artikel bawaan yang boleh diubah; isian form dan validasi mengikuti sistem.
export const baseContent = (t) => ({ title: t.title, group: groupOf(t.id), roles: rolesOf(t.id), path: t.path, intro: t.intro, flow: t.flow, shots: t.shots.map((s) => ({ title: s.title, marks: s.marks.map((m) => [...m]) })), steps: [], video: '', tips: t.tips || [] });

export function guideFor(role) {
  const { tutorials, order } = helpState();
  const guide = GUIDES[role];
  const topics = guide.topics
    .filter((t) => !tutorials[t.id]?.hidden)
    .map((t) => {
      const c = tutorials[t.id]?.live;
      if (!c) return t;
      // flowEdited: alur diubah di Kelola Tutorial, jadi diagram memakai alur itu, bukan proses bisnis bawaan.
      return { ...t, title: c.title, intro: c.intro, path: c.path, flow: c.flow, flowEdited: JSON.stringify(c.flow) !== JSON.stringify(t.flow), tips: c.tips.length ? c.tips : undefined, steps: c.steps, video: c.video, shots: t.shots.map((s, i) => (c.shots[i] ? { ...s, title: c.shots[i].title, marks: s.marks.map((m, j) => c.shots[i].marks[j] || m) } : s)) };
    });
  const own = Object.values(tutorials).filter((r) => r.custom && r.live && !r.hidden && r.live.roles.includes(role)).map((r) => ({ id: r.id, shots: [], ...r.live, tips: r.live.tips.length ? r.live.tips : undefined }));
  const all = [...topics, ...own];
  const inGroup = (g) => sortBy([...g.ids.map((id) => topics.find((t) => t.id === id)).filter(Boolean), ...own.filter((t) => t.group === g.key)], order[`tutorial:${g.key}`]);
  const groups = GROUPS.map((g) => ({ ...g, topics: inGroup(g) })).filter((g) => g.topics.length);
  return { ...guide, topics: all, groups };
}

// Tanya jawab bawaan tidak punya id; dibuat dari isinya supaya tetap sama antar peran.
const hash = (s) => {
  let h = 5381;
  for (let i = 0; i < s.length; i += 1) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return `q${h.toString(36)}`;
};
const faqId = (x) => hash(x.join('|'));
export function baseFaqs() {
  const out = new Map();
  Object.keys(GUIDES).forEach((role) => faqSource(role).forEach((g) => g.items.forEach((x) => {
    const id = faqId(x);
    const row = out.get(id) || { id, q: x[0], a: x[1], topic: x[2], page: x[3], group: g.name, roles: [] };
    if (!row.roles.includes(role)) row.roles.push(role);
    out.set(id, row);
  })));
  return [...out.values()];
}

export function faqGroups(role) {
  const { faqs, order } = helpState();
  const topics = guideFor(role).topics;
  // 'n-' dan 'b-' menunjuk artikel milik peran itu.
  const own = (p) => topics.find((t) => t.id.startsWith(p))?.id;
  const groups = faqSource(role).map((g) => ({
    name: g.name,
    items: g.items.map((x) => ({ id: faqId(x), q: x[0], a: x[1], topic: x[2], page: x[3], ...faqs[faqId(x)]?.live })).filter((x) => !faqs[x.id]?.hidden),
  }));
  Object.values(faqs).filter((r) => r.custom && r.live && !r.hidden && r.live.roles.includes(role)).forEach((r) => {
    const g = groups.find((x) => x.name === r.live.group) || groups[groups.push({ name: r.live.group, items: [] }) - 1];
    g.items.push({ id: r.id, ...r.live });
  });
  const errors = { name: 'Pesan kesalahan', items: errorFaq(topics) };
  const last = groups.findIndex((g) => g.name === 'Umum');
  groups.splice(last < 0 ? groups.length : last, 0, errors);
  return groups.filter((g) => g.items.length).map((g) => ({
    name: g.name,
    items: sortBy(g.items, order[`faq:${g.name}`]).map((x) => ({ ...x, topic: ['n-', 'b-'].includes(x.topic) ? own(x.topic) || '' : topics.some((t) => t.id === x.topic) ? x.topic : '' })),
  }));
}
