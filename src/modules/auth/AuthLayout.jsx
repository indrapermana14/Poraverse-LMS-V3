// Kerangka halaman masuk, aktivasi akun, dan registrasi undangan: form di kiri,
// panel biru Pelindo dengan peta dunia dan pesan strategi di kanan. Di ponsel
// panel kanan diganti pita peta kecil di atas form.
import { useEffect, useState } from 'react';
import { ActionIcon, Anchor, Badge, Box, Group, Stack, Text, Title, UnstyledButton } from '@mantine/core';
import { useMediaQuery, useReducedMotion } from '@mantine/hooks';
import { IconChevronLeft, IconChevronRight, IconHeadset } from '@tabler/icons-react';
import BatikPattern from '@/components/BatikPattern';
import PortaverseLogo from '@/components/PortaverseLogo';
import WorldMap from './WorldMap';

// Rumusan visi/misi/subholding perlu dikonfirmasi ke dokumen resmi Pelindo.
const SLIDES = [
  {
    eyebrow: 'Visi Pelindo',
    title: 'Pemimpin ekosistem maritim terintegrasi dan berkelas dunia',
    body: 'Pelabuhan-pelabuhan Nusantara terhubung dengan jalur perdagangan dunia.',
  },
  {
    eyebrow: 'Satu Pelindo',
    title: 'Empat subholding, satu ekosistem',
    chips: ['Pelindo Terminal Petikemas', 'Pelindo Multi Terminal', 'Pelindo Solusi Logistik', 'Pelindo Jasa Maritim'],
  },
  {
    eyebrow: 'Strategi',
    title: 'Konektivitas jaringan dan integrasi layanan',
    body: 'Membangun ekosistem maritim nasional yang terhubung untuk mendorong pertumbuhan ekonomi negara.',
  },
  {
    eyebrow: 'Portaverse',
    title: 'Insan Pelindo yang terus bertumbuh',
    body: 'Belajar, berbagi pengetahuan, dan mengembangkan talenta dalam satu portal.',
  },
];

export const HELP = [
  { label: 'IT Help Desk Pelindo', value: '0811-3117-698' },
  { label: 'Sivia', value: '0811-1254-0838' },
];

function Showcase() {
  const [i, setI] = useState(0);
  const [hold, setHold] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (hold || reduce) return undefined;
    const t = setTimeout(() => setI((v) => (v + 1) % SLIDES.length), 7000);
    return () => clearTimeout(t);
  }, [i, hold, reduce]);
  const s = SLIDES[i];
  const go = (d) => setI((v) => (v + d + SLIDES.length) % SLIDES.length);

  return (
    <Box
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      sx={(t) => ({
        position: 'relative',
        height: '100%',
        overflow: 'hidden',
        color: '#fff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '48px 40px',
        background: `radial-gradient(circle at 70% 18%, ${t.colors.pelindo[5]} 0%, transparent 50%), linear-gradient(150deg, ${t.colors.pelindo[8]} 0%, ${t.colors.pelindo[7]} 55%, ${t.colors.pelindo[6]} 100%)`,
      })}
    >
      <Box sx={{ position: 'absolute', right: -30, bottom: -40, opacity: 0.7, maskImage: 'linear-gradient(to top left, #000 30%, transparent 75%)', WebkitMaskImage: 'linear-gradient(to top left, #000 30%, transparent 75%)' }}>
        <BatikPattern flip />
      </Box>
      <Box sx={{ position: 'absolute', left: -30, top: -40, opacity: 0.45, maskImage: 'linear-gradient(to bottom right, #000 20%, transparent 65%)', WebkitMaskImage: 'linear-gradient(to bottom right, #000 20%, transparent 65%)' }}>
        <BatikPattern />
      </Box>

      <Box sx={{ position: 'relative', maxWidth: 820, width: '100%', margin: '0 auto' }}>
        <WorldMap />
        <Stack spacing={10} mt={28} align="center" sx={{ textAlign: 'center', minHeight: 150 }} aria-live="polite">
          <Text size="xs" weight={700} sx={{ letterSpacing: 2, textTransform: 'uppercase', color: '#A8DBF6' }}>
            {s.eyebrow}
          </Text>
          <Title order={2} sx={{ color: '#fff', fontSize: 28, lineHeight: 1.25, maxWidth: 560, letterSpacing: -0.3 }}>
            {s.title}
          </Title>
          {s.body && (
            <Text size="md" sx={{ color: 'rgba(255,255,255,.82)', maxWidth: 520 }}>
              {s.body}
            </Text>
          )}
          {s.chips && (
            <Group spacing={8} position="center" sx={{ maxWidth: 560 }}>
              {s.chips.map((c) => (
                <Badge key={c} size="lg" radius="xl" variant="outline" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,.45)', textTransform: 'none', fontWeight: 500, background: 'rgba(255,255,255,.08)' }}>
                  {c}
                </Badge>
              ))}
            </Group>
          )}
        </Stack>
        <Group position="center" spacing={14} mt="lg">
          <ActionIcon variant="transparent" aria-label="Sebelumnya" onClick={() => go(-1)} sx={{ color: '#fff' }}>
            <IconChevronLeft size={20} />
          </ActionIcon>
          {SLIDES.map((x, k) => (
            <UnstyledButton
              key={x.title}
              aria-label={`Tampilkan ${x.eyebrow}`}
              onClick={() => setI(k)}
              sx={{ width: k === i ? 30 : 9, height: 9, borderRadius: 9, background: k === i ? '#fff' : 'rgba(255,255,255,.4)', transition: 'width 200ms ease' }}
            />
          ))}
          <ActionIcon variant="transparent" aria-label="Berikutnya" onClick={() => go(1)} sx={{ color: '#fff' }}>
            <IconChevronRight size={20} />
          </ActionIcon>
        </Group>
      </Box>
    </Box>
  );
}

export function Brand({ size = 44 }) {
  return (
    <Stack spacing={6}>
      <Group spacing={12} noWrap>
        <PortaverseLogo size={size} />
        <Text sx={{ fontSize: size * 0.82, fontWeight: 600, letterSpacing: -0.5, color: '#3B3F45', lineHeight: 1 }}>portaverse</Text>
      </Group>
      <Text size="sm" color="dimmed">
        Universe of Growth &amp; Agility
      </Text>
    </Stack>
  );
}

export function HelpLine() {
  return (
    <Group spacing={8} position="center" sx={{ color: '#6B7280' }}>
      <IconHeadset size={16} />
      <Text size="xs">
        Butuh bantuan?{' '}
        {HELP.map((h, k) => (
          <span key={h.label}>
            {k > 0 && ' · '}
            {h.label}{' '}
            <Anchor size="xs" href={`tel:${h.value.replace(/-/g, '')}`}>
              {h.value}
            </Anchor>
          </span>
        ))}
      </Text>
    </Group>
  );
}

// width: lebar kolom form (aktivasi butuh lebih lebar daripada masuk).
export default function AuthLayout({ children, width = 420, wide = false }) {
  const desktop = useMediaQuery('(min-width: 992px)');
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', background: '#fff' }}>
      <Box sx={{ flex: wide ? '0 0 52%' : '0 0 44%', minWidth: 0, display: 'flex', flexDirection: 'column', '@media (max-width: 991px)': { flex: '1 1 auto' } }}>
        {!desktop && (
          <Box sx={(t) => ({ background: `linear-gradient(150deg, ${t.colors.pelindo[8]}, ${t.colors.pelindo[6]})`, padding: '14px 8px 6px' })}>
            <WorldMap labels={false} />
          </Box>
        )}
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', padding: desktop ? '40px 56px 24px' : '28px 20px 20px' }}>
          <Box sx={{ width: '100%', maxWidth: width, margin: '0 auto', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>{children}</Box>
          <Stack spacing={8} mt={32} sx={{ width: '100%', maxWidth: width, margin: '32px auto 0' }}>
            <HelpLine />
            <Text size="xs" color="dimmed" align="center">
              © 2026 PT Pelabuhan Indonesia (Persero)
            </Text>
          </Stack>
        </Box>
      </Box>
      {desktop && (
        <Box sx={{ flex: 1, minWidth: 0, position: 'sticky', top: 0, height: '100vh' }}>
          <Showcase />
        </Box>
      )}
    </Box>
  );
}
