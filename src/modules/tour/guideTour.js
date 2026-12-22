// Tutorial untuk tombol "Coba langsung di aplikasi" di Panduan. Topik yang punya
// tutorial khusus memakai itu; topik lain memakai nomor dan keterangan gambar di
// artikelnya sendiri, jadi isinya selalu sesuai dengan artikel yang dibaca.
import { guideFor } from '@/modules/guide/resolve';
import { scopeFor, inScope } from '@/data/rules';
import { GUIDE_TOURS, TOURS_BY_ROLE } from './tours';

// Halaman yang boleh dibuka tiap peran; langkah di luar area ini dilewati.
const AREAS = { vendor: ['/vendor'], subcon: ['/subcon'], trainer: ['/trainer'], crpu: ['/crpu'], entitas: ['/crpu'], superadmin: ['/crpu', '/admin'], peserta: ['/belajar'], atasan: ['/belajar', '/tim'] };
const inArea = (role, path) => (AREAS[role] || []).some((a) => path === a || [`${a}/`, `${a}?`, `${a}#`].some((x) => path.startsWith(x)));

// Contoh kursus di artikel bisa di luar cakupan admin yang membaca; pakai kursusnya sendiri.
function ownCourse(path, { db, user }) {
  const m = path.match(/^\/crpu\/kursus\/([^/?]+)(.*)$/);
  if (!m) return path;
  const scope = scopeFor(user);
  if (inScope(scope, db.courses.find((c) => c.id === m[1])?.entityId)) return path;
  const own = db.courses.find((c) => c.status === 'PUBLISHED' && !c.archived && c.source !== 'QUBISA' && inScope(scope, c.entityId));
  return own ? `/crpu/kursus/${own.id}${m[2]}` : '/crpu/kursus';
}

export function guideTour(topicId, ctx) {
  const role = ctx.user.role;
  const special = (TOURS_BY_ROLE[role === 'superadmin' ? 'crpu' : role] || []).find((t) => t.id === GUIDE_TOURS[topicId]);
  if (special) return special;
  const topic = guideFor(role).topics.find((t) => t.id === topicId);
  if (!topic) return null;
  // Gambar yang perlu klik dulu (prep) dilewati: kliknya bisa membuat draft sungguhan.
  // Gambar dengan setup memakai data contoh khusus yang belum tentu ada di data pengguna.
  const shots = topic.shots.filter((s) => inArea(role, s.path) && !s.setup && !(s.prep || []).some((p) => p !== 'Lewati'));
  const steps = shots.flatMap((s) => s.marks.map(([q, title, body]) => ({ path: ownCourse(s.path, ctx), target: { guide: q }, title, body })));
  const start = steps[0]?.path || (inArea(role, topic.path) ? ownCourse(topic.path, ctx) : undefined);
  const flow = topic.flow?.map(([who, what]) => `${who}: ${what}`).join(' → ');
  const last = { path: start, title: 'Sekarang coba sendiri', body: `Klik **Selesai**, lalu mulai dari halaman ini.${flow ? ` Alurnya: ${flow}.` : ''}` };
  return { id: topicId, title: topic.title, steps: [...steps, last] };
}
