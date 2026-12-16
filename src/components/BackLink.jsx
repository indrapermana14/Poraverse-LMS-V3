// Tombol "← <halaman sebelumnya>" (catatan user 2026-12-16). Halaman sebelumnya
// dibaca dari riwayat browser: react-router menyimpan urutan entri (idx) di
// history.state, dan useNavTrail mencatat alamat tiap entri di sessionStorage.
import { useEffect } from 'react';
import { Button } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';

const KEY = 'lms-nav-trail';
const read = () => {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || '{}');
  } catch {
    return {};
  }
};
const currentIdx = () => window.history.state?.idx;

// Dipasang sekali di App: catat alamat untuk setiap posisi riwayat.
export function useNavTrail() {
  const loc = useLocation();
  useEffect(() => {
    const idx = currentIdx();
    if (idx === null || idx === undefined) return;
    sessionStorage.setItem(KEY, JSON.stringify({ ...read(), [idx]: loc.pathname + loc.search }));
  }, [loc.key, loc.pathname, loc.search]);
}

// Nama halaman untuk label tombol kembali.
export function pageLabel(path) {
  const [p, q = ''] = path.split('?');
  const qs = new URLSearchParams(q);
  if (p === '/belajar/jelajah') return qs.get('saya') ? 'Kursus Saya' : 'Jelajah Kursus';
  if (p === '/belajar' || p === '/belajar/') return 'Beranda';
  if (p.startsWith('/belajar/kursus/')) return 'Kursus sebelumnya';
  if (p.startsWith('/belajar/kelas/')) return 'Ruang belajar';
  if (p === '/belajar/perkembangan') return 'Pengembangan Saya';
  if (p === '/belajar/notifikasi') return 'Notifikasi';
  if (p === '/belajar/video') return 'Video singkat';
  if (p.startsWith('/tim')) return 'Tim Saya';
  if (p === '/') return 'Beranda Portaverse';
  return 'Kembali';
}

// fallback: tujuan bila halaman dibuka langsung (tanpa halaman sebelumnya di aplikasi ini).
export default function BackLink({ fallback = { to: '/belajar/jelajah', label: 'Jelajah Kursus' } }) {
  const navigate = useNavigate();
  const idx = currentIdx();
  const prev = idx > 0 ? read()[idx - 1] : null;
  return (
    <Button variant="subtle" px={0} leftIcon={<IconArrowLeft size={18} />} onClick={() => (prev ? navigate(-1) : navigate(fallback.to))} sx={{ alignSelf: 'flex-start', fontSize: 15, '&:hover': { background: 'transparent', textDecoration: 'underline' } }}>
      {prev ? pageLabel(prev) : fallback.label}
    </Button>
  );
}
