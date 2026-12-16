// Carousel banner di Beranda Portaverse. Bergeser otomatis tiap 7 detik, berhenti
// saat kursor atau fokus ada di banner, dan tidak bergeser sendiri bila pengguna
// memilih "kurangi gerakan". Tayang dicatat sekali per banner per kunjungan.
import { useEffect, useRef, useState } from 'react';
import { ActionIcon, Box, Group, UnstyledButton } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { IconChevronLeft, IconChevronRight, IconPlayerPause, IconPlayerPlay } from '@tabler/icons-react';
import { recordBannerEvent } from '@/data/api';
import BannerSlide from './BannerSlide';

const DELAY = 7000;

export default function BannerCarousel({ banners }) {
  const still = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [paused, setPaused] = useState(false);
  const seen = useRef(new Set());
  const count = banners.length;
  const at = Math.min(index, Math.max(0, count - 1));
  const current = banners[at];

  useEffect(() => {
    if (current && !seen.current.has(current.id)) {
      seen.current.add(current.id);
      recordBannerEvent(current.id, 'view');
    }
  }, [current]);

  const auto = count > 1 && !still && !hold && !paused;
  useEffect(() => {
    if (!auto) return undefined;
    const t = setTimeout(() => setIndex((i) => (i + 1) % count), DELAY);
    return () => clearTimeout(t);
  }, [auto, at, count]);

  if (!count) return null;
  const go = (i) => setIndex((i + count) % count);

  return (
    <Box
      component="section"
      aria-roledescription="carousel"
      aria-label="Event, lomba, dan info pegawai"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocusCapture={() => setHold(true)}
      onBlurCapture={() => setHold(false)}
      sx={{ position: 'relative' }}
    >
      <Box sx={{ overflow: 'hidden', borderRadius: 20 }}>
        <Box sx={{ display: 'flex', transform: `translateX(-${at * 100}%)`, transition: still ? 'none' : 'transform 520ms cubic-bezier(.22,.8,.3,1)' }} aria-live={auto ? 'off' : 'polite'}>
          {banners.map((b, i) => (
            <Box
              key={b.id}
              sx={{ flex: '0 0 100%', minWidth: 0 }}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} dari ${count}: ${b.title}`}
              aria-hidden={i !== at}
              // Banner yang tidak tampil tidak bisa difokus dengan Tab.
              inert={i !== at ? '' : undefined}
            >
              <BannerSlide b={b} />
            </Box>
          ))}
        </Box>
      </Box>

      {count > 1 && (
        <Group spacing={6} sx={{ position: 'absolute', right: 16, bottom: 14, zIndex: 2, '@media (max-width: 600px)': { position: 'static', justifyContent: 'center', marginTop: 10 } }}>
          <ActionIcon radius="xl" size={30} variant="filled" aria-label="Banner sebelumnya" onClick={() => go(at - 1)} sx={(t) => ({ background: 'rgba(255,255,255,0.2)', color: '#fff', '&:hover': { background: 'rgba(255,255,255,0.32)' }, '@media (max-width: 600px)': { background: t.colors.pelindo[0], color: t.colors.pelindo[7] } })}>
            <IconChevronLeft size={16} />
          </ActionIcon>
          <Group spacing={4} px={4}>
            {banners.map((b, i) => (
              <UnstyledButton
                key={b.id}
                aria-label={`Tampilkan banner ${i + 1}: ${b.title}`}
                aria-current={i === at}
                onClick={() => go(i)}
                sx={(t) => ({
                  width: i === at ? 22 : 8,
                  height: 8,
                  borderRadius: 8,
                  background: i === at ? '#fff' : 'rgba(255,255,255,0.45)',
                  transition: 'width 200ms ease',
                  '@media (max-width: 600px)': { background: i === at ? t.colors.pelindo[6] : '#D0D5DD' },
                })}
              />
            ))}
          </Group>
          <ActionIcon radius="xl" size={30} variant="filled" aria-label="Banner berikutnya" onClick={() => go(at + 1)} sx={(t) => ({ background: 'rgba(255,255,255,0.2)', color: '#fff', '&:hover': { background: 'rgba(255,255,255,0.32)' }, '@media (max-width: 600px)': { background: t.colors.pelindo[0], color: t.colors.pelindo[7] } })}>
            <IconChevronRight size={16} />
          </ActionIcon>
          {!still && (
            <ActionIcon radius="xl" size={30} variant="filled" aria-label={paused ? 'Putar banner otomatis' : 'Hentikan banner otomatis'} onClick={() => setPaused((p) => !p)} sx={(t) => ({ background: 'rgba(255,255,255,0.2)', color: '#fff', '&:hover': { background: 'rgba(255,255,255,0.32)' }, '@media (max-width: 600px)': { background: t.colors.pelindo[0], color: t.colors.pelindo[7] } })}>
              {paused ? <IconPlayerPlay size={14} /> : <IconPlayerPause size={14} />}
            </ActionIcon>
          )}
        </Group>
      )}
    </Box>
  );
}
