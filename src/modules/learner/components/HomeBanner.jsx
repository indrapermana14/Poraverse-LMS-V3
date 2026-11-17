import { useEffect, useState } from 'react';
import { ActionIcon, Box, Button, Group, Text, UnstyledButton } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { HOME_BANNERS } from '@/data/seed';

const TONES = [
  { bg: '#0B5FA5', accent: '#F5B82E' },
  { bg: '#0E7C66', accent: '#B8F0DE' },
  { bg: '#3F3A8F', accent: '#FFD27A' },
];

// Banner promo yang bergeser otomatis. Berhenti saat kursor di atasnya supaya
// peserta sempat membaca.
export default function HomeBanner({ courses = [], onRequest }) {
  const navigate = useNavigate();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const n = HOME_BANNERS.length;

  useEffect(() => {
    if (paused) return undefined;
    const t = setInterval(() => setI((x) => (x + 1) % n), 6000);
    return () => clearInterval(t);
  }, [paused, n]);

  const b = HOME_BANNERS[i];
  const tone = TONES[b.tone % TONES.length];
  const go = () => {
    if (b.action === 'request') return onRequest?.();
    const c = courses.find((x) => x.title === b.courseTitle);
    return navigate(c ? `/belajar/kursus/${c.id}` : '/belajar/jelajah');
  };

  return (
    <Box
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      sx={{
        position: 'relative',
        borderRadius: 20,
        overflow: 'hidden',
        background: tone.bg,
        color: '#fff',
        minHeight: 200,
        padding: '32px 72px 40px 40px',
        transition: 'background 300ms ease',
        '@media (max-width: 768px)': { padding: '24px 24px 40px' },
      }}
    >
      <Box sx={{ position: 'absolute', right: -60, bottom: -90, width: 300, height: 300, borderRadius: '50%', border: `46px solid ${tone.accent}`, opacity: 0.18 }} />
      <Box sx={{ position: 'absolute', right: 140, top: -50, width: 140, height: 140, borderRadius: '50%', background: tone.accent, opacity: 0.12 }} />
      <Text size="xs" weight={700} sx={{ color: tone.accent, textTransform: 'uppercase', letterSpacing: 0.6 }}>
        {b.eyebrow}
      </Text>
      <Text weight={800} mt={6} sx={{ fontSize: 26, lineHeight: 1.2, maxWidth: 620 }}>
        {b.title}
      </Text>
      <Text mt={8} sx={{ opacity: 0.88, maxWidth: 560 }}>
        {b.body}
      </Text>
      <Button mt={18} radius="xl" onClick={go} sx={{ background: '#fff', color: tone.bg, '&:hover': { background: '#F1F4F8' } }}>
        {b.cta}
      </Button>

      <Group spacing={6} sx={{ position: 'absolute', left: 40, bottom: 16, '@media (max-width: 768px)': { left: 24 } }}>
        {HOME_BANNERS.map((x, j) => (
          <UnstyledButton
            key={x.id}
            aria-label={`Banner ${j + 1}`}
            onClick={() => setI(j)}
            sx={{ width: j === i ? 22 : 8, height: 8, borderRadius: 8, background: '#fff', opacity: j === i ? 1 : 0.45, transition: 'width 200ms ease' }}
          />
        ))}
      </Group>
      <Group spacing={6} sx={{ position: 'absolute', right: 16, bottom: 12 }}>
        <ActionIcon variant="transparent" aria-label="Banner sebelumnya" onClick={() => setI((x) => (x - 1 + n) % n)} sx={{ color: '#fff' }}>
          <IconChevronLeft size={18} />
        </ActionIcon>
        <ActionIcon variant="transparent" aria-label="Banner berikutnya" onClick={() => setI((x) => (x + 1) % n)} sx={{ color: '#fff' }}>
          <IconChevronRight size={18} />
        </ActionIcon>
      </Group>
    </Box>
  );
}
