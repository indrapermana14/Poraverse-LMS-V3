// Tutorial singkat (tur langkah demi langkah) untuk semua peran. Dipasang sekali
// di App supaya tetap berjalan saat tur berpindah halaman.
// - openTourChooser(): buka daftar topik (dari menu "Tutorial singkat").
// - Muncul otomatis sekali per peran di browser ini (localStorage).
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ActionIcon, Badge, Box, Button, Group, Modal, Paper, Stack, Text, UnstyledButton } from '@mantine/core';
import { IconChevronRight, IconX } from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser } from '@/data/hooks';
import { ensureQubisa } from '@/data/qubisaApi';
import { guideTour } from './guideTour';
import { TOURS_BY_ROLE, resolveTour } from './tours';

const EVENT = 'tutorial-singkat';
export const openTourChooser = () => window.dispatchEvent(new Event(EVENT));
const seenKey = (role) => `lms-tour-seen:${role}`;
const Z = 2000;
const PAD = 6;
const CARD_W = 360;

const norm = (s) => (s || '').replace(/\s+/g, ' ').trim();
const visible = (el) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
};

// Cari elemen sasaran: teks persis/awal teks (elemen terdalam, lalu naik ke tombol
// atau tab terdekat), placeholder, atau selector CSS. Elemen UI tur diabaikan.
function findTarget(t) {
  if (!t) return null;
  if (t.guide) return findGuideMark(t.guide);
  if (t.placeholder) return [...document.querySelectorAll(`input[placeholder="${t.placeholder}"], textarea[placeholder="${t.placeholder}"]`)].find(visible) || null;
  if (!t.text && !t.prefix) return [...document.querySelectorAll(t.sel)].find(visible) || null;
  const want = norm(t.text || t.prefix);
  const ok = (el) => (t.text ? norm(el.textContent) === want : norm(el.textContent).startsWith(want));
  const pool = t.sel ? document.querySelectorAll(t.sel) : document.querySelectorAll('body *');
  const hits = [...pool].filter((el) => !el.closest('[data-tour-ui]') && ok(el) && visible(el));
  if (!hits.length) return null;
  // Terdalam = tidak punya anak yang juga cocok.
  const deepest = hits.find((el) => !hits.some((o) => o !== el && el.contains(o))) || hits[0];
  const hit = (t.sel ? deepest : deepest.closest('button, a, [role=tab]')) || deepest;
  return t.area === false ? hit : areaOf(hit);
}

// Sasaran dari nomor gambar di Panduan; aturan carinya sama dengan scripts/panduan-gambar.mjs.
function findGuideMark(q) {
  if (q[0] === '#') return document.getElementById(q.slice(1));
  const label = (e) => norm(e.getAttribute('aria-label') || e.placeholder || e.innerText);
  const all = (sel) => [...document.querySelectorAll(sel)].filter((e) => !e.closest('[data-tour-ui]') && visible(e));
  const own = all('button, a, [role=button], [role=tab], input, label, textarea').filter((e) => label(e).startsWith(q));
  if (own.length) return own.sort((a, b) => label(a).length - label(b).length)[0];
  const ph = all('input').find((e) => (e.placeholder || '').startsWith(q));
  if (ph) return ph;
  const text = all('div, span, th, p').filter((e) => !e.children.length && norm(e.innerText).toLowerCase().startsWith(q.toLowerCase()));
  const el = text.sort((a, b) => label(a).length - label(b).length)[0];
  return el ? (el.tagName === 'TH' ? el : areaOf(el)) : null;
}

// Judul bagian disorot bersama isinya: kartu (Paper) terdekat yang memuatnya, atau
// blok pertama yang jelas lebih tinggi dari judulnya. Tombol, tautan, tab, dan isian
// tetap disorot apa adanya. Batas tinggi supaya tidak menyorot satu halaman penuh.
function areaOf(el) {
  if (el.matches('button, a, [role=tab], input, textarea')) return el;
  const maxH = window.innerHeight * 0.7;
  const base = el.getBoundingClientRect().height;
  let cur = el;
  let block = null;
  for (let i = 0; i < 8; i += 1) {
    const p = cur.parentElement;
    if (!p || p === document.body || p.tagName === 'MAIN') break;
    const h = p.getBoundingClientRect().height;
    if (h > maxH) break;
    cur = p;
    if (p.classList.contains('mantine-Paper-root')) return p;
    if (!block && h >= base * 2.5) block = p;
  }
  return block || el;
}

function Rich({ text }) {
  return (
    <>
      {String(text)
        .split(/(\*\*[^*]+\*\*)/g)
        .map((part, i) => (part.startsWith('**') ? <b key={i}>{part.slice(2, -2)}</b> : part))}
    </>
  );
}

export default function TourHost() {
  const user = useCurrentUser();
  const role = user?.role;
  const tours = TOURS_BY_ROLE[role] || [];
  const navigate = useNavigate();
  const location = useLocation();
  const [chooser, setChooser] = useState(false);
  const [run, setRun] = useState(null); // { tour, steps, index }
  const [rect, setRect] = useState(null);
  const [searching, setSearching] = useState(false);
  const elRef = useRef(null);
  const visited = useRef(null);

  // Menu "Tutorial singkat".
  useEffect(() => {
    const open = () => setChooser(true);
    window.addEventListener(EVENT, open);
    return () => window.removeEventListener(EVENT, open);
  }, []);

  // Peran berganti saat tur berjalan: hentikan (bukan saat pertama dimuat).
  const prevRole = useRef(role);
  useEffect(() => {
    if (prevRole.current === role) return;
    prevRole.current = role;
    setRun(null);
    setChooser(false);
  }, [role]);

  // Muncul otomatis sekali per peran, saat sudah masuk halaman perannya.
  useEffect(() => {
    if (!role || !tours.length || location.pathname === '/' || location.pathname.startsWith('/masuk') || location.pathname === '/aktivasi' || location.pathname.startsWith('/undangan') || location.pathname.startsWith('/panduan')) return;
    // Dibuka dari "Coba langsung di aplikasi": tutorial tautan yang dipakai, bukan daftar otomatis.
    const fromGuide = new URLSearchParams(location.search).has('tutorial');
    let seen = true;
    try {
      seen = !!localStorage.getItem(seenKey(role));
      if (!seen) localStorage.setItem(seenKey(role), '1');
    } catch {
      seen = true;
    }
    if (!seen && !fromGuide) setChooser(true);
  }, [role]); // eslint-disable-line react-hooks/exhaustive-deps

  // ?tutorial=<topik>&peran=<peran> dari Panduan (perannya dipakai di sessionSlice): jalankan
  // tutorialnya (daftar bila tidak ada), lalu hapus parameternya dari alamat.
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const id = params.get('tutorial');
    if (!id || !role) return;
    params.delete('tutorial');
    params.delete('peran');
    const rest = params.toString();
    navigate(`${location.pathname}${rest ? `?${rest}` : ''}${location.hash}`, { replace: true });
    const tour = tours.find((t) => t.id === id) || guideTour(id, { db: ensureQubisa(), user });
    if (tour) start(tour);
    else if (tours.length) setChooser(true);
  }, [location.search, role]); // eslint-disable-line react-hooks/exhaustive-deps


  const start = (tour) => {
    const steps = resolveTour(tour, { db: ensureQubisa(), user });
    setChooser(false);
    if (steps.length) setRun({ tour, steps, index: 0 });
  };
  const stop = useCallback(() => {
    setRun(null);
    setRect(null);
    elRef.current = null;
  }, []);

  const step = run?.steps[run.index];

  // Pindah halaman bila perlu, lalu tunggu sasaran muncul (maks. ~4 detik).
  useEffect(() => {
    if (!step) return undefined;
    const here = location.pathname + location.search;
    // Satu kali per langkah: ada halaman yang mengubah alamatnya sendiri setelah dibuka.
    if (step.path && here !== step.path && visited.current !== step) {
      visited.current = step;
      navigate(step.path);
      return undefined;
    }
    let cancelled = false;
    let tries = 0;
    elRef.current = null;
    setRect(null);
    setSearching(!!step.target);
    const look = () => {
      if (cancelled) return;
      const el = findTarget(step.target);
      if (el) {
        elRef.current = el;
        // Ponsel: kartu ada di bawah, jadi sasaran diletakkan di bagian atas layar.
        // Sorotan tinggi: letakkan di atas layar supaya kartu tutorial muat di bawahnya.
        if (window.innerWidth < 600 || el.getBoundingClientRect().height > window.innerHeight * 0.45)
          window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - (window.innerWidth < 600 ? 110 : 90), behavior: 'smooth' });
        else el.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setTimeout(() => !cancelled && setRect(el.getBoundingClientRect()), 350);
        setSearching(false);
      } else if (step.target && tries < (step.target.guide && run.index > 0 && visited.current !== step ? 5 : 20)) {
        tries += 1;
        setTimeout(look, 200);
      } else {
        setSearching(false);
        // Langkah dari artikel yang bagiannya sedang tidak ada (mis. datanya kosong): lewati.
        if (step.target?.guide) setRun((r) => (r ? { ...r, steps: r.steps.filter((s) => s !== step) } : r));
      }
    };
    look();
    return () => {
      cancelled = true;
    };
  }, [step, location.pathname, location.search]); // eslint-disable-line react-hooks/exhaustive-deps

  // Ikuti posisi sasaran saat digulir, diubah ukurannya, atau tata letak bergeser.
  useEffect(() => {
    if (!run) return undefined;
    const update = () => elRef.current && document.contains(elRef.current) && setRect(elRef.current.getBoundingClientRect());
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    const id = setInterval(update, 400);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      clearInterval(id);
    };
  }, [run]);

  const go = (d) => setRun((r) => (r ? { ...r, index: Math.min(r.steps.length - 1, Math.max(0, r.index + d)) } : r));
  useEffect(() => {
    if (!run) return undefined;
    const key = (e) => {
      if (e.key === 'Escape') stop();
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [run, stop]);

  return (
    <>
      <Modal opened={chooser} onClose={() => setChooser(false)} centered radius="md" size={520} zIndex={Z} title={<Text weight={700}>Tutorial singkat</Text>}>
        <Text size="sm" color="dimmed" mb="md">
          Pilih topik untuk melihat langkah-langkahnya langsung di layar. Tutorial bisa dibuka lagi kapan saja dari menu profil, <b>Tutorial singkat</b>.
        </Text>
        <Stack spacing="xs">
          {tours.map((t) => (
            <UnstyledButton
              key={t.id}
              onClick={() => start(t)}
              sx={(th) => ({ border: '1px solid #E4E8EE', borderRadius: 12, padding: '12px 14px', '&:hover': { borderColor: th.colors.pelindo[5], background: th.colors.pelindo[0] } })}
            >
              <Group position="apart" noWrap>
                <Box>
                  <Text weight={600} size="sm">
                    {t.title}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {t.desc}
                  </Text>
                </Box>
                <Group spacing={6} noWrap>
                  <Badge size="sm" variant="light" sx={{ textTransform: 'none' }}>
                    {t.steps.length} langkah
                  </Badge>
                  <IconChevronRight size={16} color="#667085" />
                </Group>
              </Group>
            </UnstyledButton>
          ))}
        </Stack>
        <Group position="right" mt="md">
          <Button variant="subtle" onClick={() => setChooser(false)}>
            Nanti saja
          </Button>
        </Group>
      </Modal>
      {step && <TourStep run={run} step={step} rect={rect} searching={searching} onNext={() => go(1)} onBack={() => go(-1)} onClose={stop} />}
    </>
  );
}

function TourStep({ run, step, rect, searching, onNext, onBack, onClose }) {
  const cardRef = useRef(null);
  const [pos, setPos] = useState({ top: -9999, left: -9999 });
  const last = run.index === run.steps.length - 1;
  const narrow = typeof window !== 'undefined' && window.innerWidth < 600;

  // Letak kartu: di bawah sorotan, di atas, di kanan, di kiri; bila tidak ada yang
  // muat, pojok kanan bawah. Tanpa sasaran: di tengah. Ponsel: selalu di bawah layar.
  useLayoutEffect(() => {
    const card = cardRef.current;
    if (!card) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const h = card.offsetHeight;
    const w = card.offsetWidth;
    const gap = PAD + 12;
    if (narrow) return setPos({ left: 12, top: vh - h - 12 });
    if (!rect) return setPos({ left: (vw - w) / 2, top: Math.max(16, (vh - h) / 2) });
    const clampX = (x) => Math.min(Math.max(16, x), vw - w - 16);
    const clampY = (y) => Math.min(Math.max(16, y), vh - h - 16);
    if (rect.bottom + gap + h <= vh - 16) return setPos({ left: clampX(rect.left), top: rect.bottom + gap });
    if (rect.top - gap - h >= 16) return setPos({ left: clampX(rect.left), top: rect.top - gap - h });
    if (rect.right + gap + w <= vw - 16) return setPos({ left: rect.right + gap, top: clampY(rect.top) });
    if (rect.left - gap - w >= 16) return setPos({ left: rect.left - gap - w, top: clampY(rect.top) });
    setPos({ left: vw - w - 16, top: vh - h - 16 });
  }, [rect, run.index, narrow]);

  return (
    <Box data-tour-ui sx={{ position: 'fixed', inset: 0, zIndex: Z }} role="dialog" aria-modal="true" aria-label={`Tutorial: ${step.title}`}>
      {/* Lapisan penghalang: klik di luar kartu tidak mengubah halaman selama tutorial. */}
      <Box sx={{ position: 'absolute', inset: 0, background: rect ? 'transparent' : 'rgba(15, 23, 42, 0.55)' }} />
      {rect && (
        <Box
          sx={{
            position: 'fixed',
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
            borderRadius: 12,
            boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.55), 0 0 0 3px #4C8DFF',
            transition: 'all 200ms ease',
            pointerEvents: 'none',
          }}
        />
      )}
      <Paper
        ref={cardRef}
        shadow="lg"
        radius="lg"
        p="lg"
        sx={{ position: 'fixed', top: pos.top, left: pos.left, width: narrow ? 'calc(100vw - 24px)' : CARD_W, maxWidth: 'calc(100vw - 24px)', transition: 'top 200ms ease, left 200ms ease' }}
      >
        <Group position="apart" noWrap align="flex-start">
          <Text size="xs" color="dimmed">
            {run.tour.title} · Langkah {run.index + 1} dari {run.steps.length}
          </Text>
          <ActionIcon size="sm" variant="subtle" onClick={onClose} aria-label="Tutup tutorial">
            <IconX size={16} />
          </ActionIcon>
        </Group>
        <Text weight={700} size="lg" mt={4}>
          {step.title}
        </Text>
        <Text size="sm" mt={6} sx={{ lineHeight: 1.6 }}>
          <Rich text={step.body} />
        </Text>
        {searching && (
          <Text size="xs" color="dimmed" mt={6}>
            Membuka halaman…
          </Text>
        )}
        <Group position="apart" mt="md" noWrap>
          <Group spacing={5} aria-hidden>
            {run.steps.map((_, i) => (
              <Box key={i} sx={{ width: i === run.index ? 18 : 7, height: 7, borderRadius: 4, background: i === run.index ? '#0B5FA5' : '#D0D5DD', transition: 'width 150ms ease' }} />
            ))}
          </Group>
          <Group spacing="xs" noWrap>
            {run.index > 0 && (
              <Button variant="default" size="sm" onClick={onBack}>
                Kembali
              </Button>
            )}
            <Button size="sm" onClick={last ? onClose : onNext} data-autofocus>
              {last ? 'Selesai' : 'Lanjut'}
            </Button>
          </Group>
        </Group>
      </Paper>
    </Box>
  );
}
