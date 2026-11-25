import { guideFor } from './resolve';

// Tombol buku membuka panduan (tab baru) untuk halaman yang sedang dibuka; bila
// tidak ada yang cocok, membuka halaman depan panduan.
export function guideTopic(role, pathname) {
  const clean = (p) => p.split(/[?#]/)[0];
  return (role ? guideFor(role).topics : [])
    .flatMap((t) => [t.path, t.match].filter(Boolean).map((p) => ({ id: t.id, p: clean(p) })))
    .filter(({ p }) => pathname === p || (p.split('/').length > 2 && pathname.startsWith(p.endsWith('/') ? p : `${p}/`)))
    .sort((a, b) => b.p.length - a.p.length)[0]?.id;
}

export function guideLink(role, pathname) {
  const id = guideTopic(role, pathname);
  return `/panduan?peran=${role}${id ? `&topik=${id}` : ''}`;
}
