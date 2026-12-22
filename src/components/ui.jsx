import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Badge,
  Box,
  Group,
  Loader,
  Paper,
  Stack,
  Text,
  ThemeIcon,
  Title,
  UnstyledButton,
} from '@mantine/core';
import { IconCheck, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { COVERS } from '@/data/seed';
import { STAGES, STATUS } from '@/data/rules';
import { ui } from '@/app/theme';
import BatikPattern from './BatikPattern';

// Kartu putih bergaris tipis seperti di Portaverse Performance.
export function Surface({ children, p = 'lg', sx, ...rest }) {
  return (
    <Paper p={p} sx={{ ...ui.card, ...sx }} {...rest}>
      {children}
    </Paper>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <Group position="apart" align="flex-end" mb="lg" spacing="md">
      <Box>
        <Title order={1} sx={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3 }}>
          {title}
        </Title>
        {subtitle && (
          <Text size="md" color="dimmed" mt={4} sx={{ fontStyle: 'italic' }}>
            {subtitle}
          </Text>
        )}
      </Box>
      {actions && (
        <Group spacing="sm" sx={{ '@media (max-width: 576px)': { width: '100%' } }}>
          {actions}
        </Group>
      )}
    </Group>
  );
}

// Tab segmen selebar konten (pola "Planning | Monitoring"). Di layar lebar tab
// dibagi rata; bila tidak muat, label tetap satu baris dan baris tab bisa
// digeser ke kiri/kanan. Tepi memudar + tombol panah menandai tab tersembunyi,
// dan tab aktif otomatis digeser ke area terlihat.
export function SegmentTabs({ value, onChange, items }) {
  const scroller = useRef(null);
  const [edges, setEdges] = useState({ left: false, right: false });

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    setEdges({ left: el.scrollLeft > 2, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return undefined;
    measure();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    ro?.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [measure, items.length]);

  // Geser hanya di dalam baris tab (tidak menggulir halaman).
  useEffect(() => {
    const el = scroller.current;
    const tab = el?.querySelector('[aria-selected="true"]');
    if (!el || !tab) return;
    const left = tab.offsetLeft - 24;
    const right = tab.offsetLeft + tab.offsetWidth + 24 - el.clientWidth;
    if (el.scrollLeft > left) el.scrollLeft = Math.max(0, left);
    else if (el.scrollLeft < right) el.scrollLeft = right;
    settle();
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  // Animasi gulir lewat CSS (scroll-behavior); tepi diperbarui setelah gulir selesai.
  const settle = () => {
    measure();
    setTimeout(measure, 400);
  };
  const nudge = (dir) => {
    const el = scroller.current;
    if (!el) return;
    el.scrollLeft += dir * Math.max(160, el.clientWidth * 0.6);
    settle();
  };
  const edge = (side) => ({
    position: 'absolute',
    top: 0,
    bottom: 0,
    [side]: 0,
    width: 44,
    display: 'flex',
    alignItems: 'center',
    justifyContent: side === 'left' ? 'flex-start' : 'flex-end',
    padding: '0 4px',
    background: `linear-gradient(to ${side === 'left' ? 'right' : 'left'}, #FFFFFF 45%, rgba(255,255,255,0))`,
    zIndex: 1,
  });
  const arrow = {
    width: 28,
    height: 28,
    borderRadius: 28,
    background: '#fff',
    border: `1px solid ${ui.border}`,
    boxShadow: '0 1px 3px rgba(16,24,40,0.15)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#475467',
  };

  return (
    <Box sx={{ position: 'relative', background: '#FFFFFF', border: `1px solid ${ui.border}`, borderRadius: 14, overflow: 'hidden', '@media (max-width: 576px)': { borderRadius: 12 } }}>
      {edges.left && (
        <Box sx={edge('left')}>
          <UnstyledButton sx={arrow} onClick={() => nudge(-1)} aria-label="Geser tab ke kiri">
            <IconChevronLeft size={16} />
          </UnstyledButton>
        </Box>
      )}
      <Box
        ref={scroller}
        role="tablist"
        onScroll={measure}
        sx={{
          display: 'flex',
          gap: 6,
          padding: 6,
          overflowX: 'auto',
          scrollBehavior: 'smooth',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
          '@media (max-width: 576px)': { padding: 4, gap: 4 },
        }}
      >
        {items.map((it) => {
          const active = it.value === value;
          return (
            <UnstyledButton
              key={it.value}
              role="tab"
              aria-selected={active}
              onClick={() => onChange(it.value)}
              sx={(t) => ({
                // Lebar sama rata bila muat; tidak pernah lebih sempit dari labelnya.
                flex: '1 0 0',
                minWidth: 'max-content',
                minHeight: 44,
                padding: '0 16px',
                borderRadius: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                whiteSpace: 'nowrap',
                fontWeight: active ? 600 : 500,
                fontSize: 15,
                color: active ? t.colors.pelindo[7] : t.colors.gray[7],
                background: active ? t.colors.pelindo[0] : 'transparent',
                border: `1px solid ${active ? t.colors.pelindo[7] : 'transparent'}`,
                '&:hover': { background: active ? t.colors.pelindo[0] : t.colors.gray[0] },
                '@media (max-width: 576px)': { minHeight: 40, padding: '0 12px', fontSize: 14, gap: 6 },
              })}
            >
              {it.icon}
              {it.label}
              {typeof it.count === 'number' && (
                <Badge size="sm" variant={active ? 'filled' : 'light'} color={active ? 'pelindo' : 'gray'} sx={{ flexShrink: 0 }}>
                  {it.count}
                </Badge>
              )}
            </UnstyledButton>
          );
        })}
      </Box>
      {edges.right && (
        <Box sx={edge('right')}>
          <UnstyledButton sx={arrow} onClick={() => nudge(1)} aria-label="Geser tab ke kanan">
            <IconChevronRight size={16} />
          </UnstyledButton>
        </Box>
      )}
    </Box>
  );
}

const STAT_COLORS = {
  blue: { border: '#B9D3EE', text: '#0B5FA5' },
  teal: { border: '#B5E3D3', text: '#0E7C66' },
  yellow: { border: '#F3D9A4', text: '#B26A00' },
  orange: { border: '#F6C8A4', text: '#C2410C' },
  red: { border: '#F2C0C0', text: '#B42318' },
  gray: { border: '#E4E8EE', text: '#475467' },
};

export function StatCard({ label, value, foot, color = 'gray', icon, onClick, valueSize }) {
  const c = STAT_COLORS[color];
  return (
    <Paper
      p="lg"
      onClick={onClick}
      sx={{
        borderRadius: 16,
        border: `1px solid ${c.border}`,
        background: '#fff',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 120ms ease',
        '&:hover': onClick ? { transform: 'translateY(-1px)' } : undefined,
      }}
    >
      <Group position="apart" align="flex-start" noWrap>
        <Text size="xs" weight={700} sx={{ letterSpacing: 0.6, textTransform: 'uppercase', color: c.text }}>
          {label}
        </Text>
        {icon && <Box sx={{ color: c.text, display: 'flex' }}>{icon}</Box>}
      </Group>
      <Text sx={{ fontSize: valueSize || 30, fontWeight: 700, color: c.text, lineHeight: 1.2, overflowWrap: 'anywhere', '@media (max-width: 1280px)': { fontSize: valueSize || 24 } }} mt={10}>
        {value}
      </Text>
      {foot && (
        <Text size="sm" weight={500} mt={6} sx={{ color: color === 'gray' ? ui.muted : c.text }}>
          {foot}
        </Text>
      )}
    </Paper>
  );
}

export function StatusBadge({ status, size = 'md' }) {
  const s = STATUS[status];
  if (!s) return null;
  return (
    <Badge color={s.color} variant="light" size={size} radius="sm" sx={{ textTransform: 'none' }}>
      {s.label}
    </Badge>
  );
}

// Garis tahap pengajuan: Draft → Review CRPU → Terbit (dengan cabang revisi/tolak).
export function StageTracker({ status }) {
  const order = { DRAFT: 0, REVISION: 0, IN_REVIEW: 1, PUBLISHED: 2, REJECTED: 1, CANCELLED: 0 };
  const current = order[status] ?? 0;
  return (
    <Group spacing={0} noWrap sx={{ width: '100%' }}>
      {STAGES.map((stage, i) => {
        const done = i < current || status === 'PUBLISHED';
        const active = i === current && status !== 'PUBLISHED';
        let label = stage.label;
        if (i === 0 && status === 'REVISION') label = 'Revisi Vendor';
        if (i === 0 && status === 'CANCELLED') label = 'Dibatalkan Vendor';
        if (i === 1 && status === 'REJECTED') label = 'Ditolak Admin Corpu';
        const color = status === 'REJECTED' && i === 1 ? 'red' : status === 'CANCELLED' && i === 0 ? 'gray' : status === 'REVISION' && i === 0 ? 'orange' : 'pelindo';
        return (
          <Group key={stage.key} spacing={0} noWrap sx={{ flex: i < STAGES.length - 1 ? 1 : 'none' }}>
            <Group spacing={8} noWrap>
              <ThemeIcon
                radius="xl"
                size={28}
                color={done ? 'teal' : color}
                variant={done || active ? 'filled' : 'light'}
                sx={!done && !active ? { background: '#EEF1F5', color: '#98A2B3' } : undefined}
              >
                {done ? <IconCheck size={16} /> : <Text size="xs" weight={700}>{i + 1}</Text>}
              </ThemeIcon>
              <Text size="sm" weight={active ? 700 : 500} color={!done && !active ? 'dimmed' : undefined}>
                {label}
              </Text>
            </Group>
            {i < STAGES.length - 1 && (
              <Box sx={{ flex: 1, flexGrow: '1 !important', height: 2, margin: '0 12px', background: done ? '#12B886' : '#E4E8EE' }} />
            )}
          </Group>
        );
      })}
    </Group>
  );
}

// Sampul: gambar kelas (image) bila ada, selain itu warna + judul.
export function CoverArt({ cover = 0, title, height = 120, radius = 12, label, image }) {
  const c = COVERS[cover % COVERS.length];
  return (
    <Box
      sx={{
        height,
        borderRadius: radius,
        background: c.bg,
        color: image ? '#fff' : c.fg,
        padding: 14,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {image ? (
        <>
          <Box component="img" src={image} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
          {/* Lapisan gelap supaya teks tetap terbaca di atas gambar apa pun. */}
          {(title || label) && <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(16,24,40,0.5), rgba(16,24,40,0.2) 45%, rgba(16,24,40,0.75))' }} />}
        </>
      ) : (
      // Tanpa gambar kelas: ornamen batik di sisi kanan, memudar ke kiri.
      <Box sx={{ position: 'absolute', right: 0, top: 0, maskImage: 'linear-gradient(to left, #000 30%, transparent 85%)', WebkitMaskImage: 'linear-gradient(to left, #000 30%, transparent 85%)' }}>
        <BatikPattern flip cell={Math.max(14, Math.round(height / 7))} color={c.fg} fill={0.14} stroke={0.26} />
      </Box>
      )}
      {label ? (
        <Text size="xs" weight={600} sx={{ position: 'relative', opacity: image ? 1 : 0.85, textTransform: 'uppercase', letterSpacing: 0.5 }}>
          {label}
        </Text>
      ) : (
        <span />
      )}
      {title && (
        <Text weight={700} sx={{ position: 'relative', fontSize: height > 140 ? 22 : 15, lineHeight: 1.25, maxWidth: '85%' }} lineClamp={3}>
          {title}
        </Text>
      )}
    </Box>
  );
}

export function EmptyState({ icon, title, body, action }) {
  return (
    <Stack align="center" spacing={8} py={48} px="md" sx={{ textAlign: 'center' }}>
      {icon && (
        <ThemeIcon size={48} radius="xl" variant="light" color="gray">
          {icon}
        </ThemeIcon>
      )}
      <Text weight={600} size="lg">
        {title}
      </Text>
      {body && (
        <Text color="dimmed" size="sm" maw={420}>
          {body}
        </Text>
      )}
      {action && <Box mt="sm">{action}</Box>}
    </Stack>
  );
}

export function PageLoader() {
  return (
    <Group position="center" py={80}>
      <Loader />
    </Group>
  );
}

export function InfoRow({ label, children }) {
  return (
    <Group position="apart" noWrap spacing="md" py={6} align="flex-start">
      <Text size="sm" color="dimmed" sx={{ flexShrink: 0 }}>
        {label}
      </Text>
      <Text size="sm" weight={500} align="right">
        {children}
      </Text>
    </Group>
  );
}

export function SectionLabel({ children, mt = 0, ...rest }) {
  return (
    <Text
      {...rest}
      size="xs"
      weight={700}
      color="dimmed"
      mt={mt}
      mb={8}
      sx={{ letterSpacing: 0.6, textTransform: 'uppercase' }}
    >
      {children}
    </Text>
  );
}
