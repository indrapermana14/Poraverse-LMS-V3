// Proses Kursus di Beranda Portaverse: tab status berisi jumlah (sekaligus
// ringkasan), lalu satu baris kartu yang bisa digeser atau dipindah dengan panah.
import { useEffect, useRef, useState } from 'react';
import { ActionIcon, Box, Button, Group, Paper, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconBulbFilled, IconChevronLeft, IconChevronRight, IconCircleCheck, IconHourglass, IconPlayerPlay } from '@tabler/icons-react';
import { MyCourseCard, Scroller } from '@/modules/learner/components/HomeRows';

const TABS = [
  { key: 'berjalan', label: 'Sedang berjalan', short: 'Berjalan', match: ['ONGOING'], color: 'blue', icon: IconPlayerPlay, empty: 'Belum ada kursus yang sedang berjalan.' },
  { key: 'menunggu', label: 'Menunggu persetujuan', short: 'Menunggu', match: ['PENDING_APPROVAL', 'PENDING_TRAVEL'], color: 'yellow', icon: IconHourglass, empty: 'Tidak ada pendaftaran yang menunggu persetujuan.' },
  { key: 'selesai', label: 'Selesai', short: 'Selesai', match: ['COMPLETED'], color: 'teal', icon: IconCircleCheck, empty: 'Belum ada kursus yang selesai.' },
];

export default function CourseProgress({ enrollments, onExplore }) {
  const groups = Object.fromEntries(TABS.map((t) => [t.key, enrollments.filter((e) => t.match.includes(e.status))]));
  const [tab, setTab] = useState(() => (TABS.find((t) => groups[t.key].length) || TABS[0]).key);
  const items = groups[tab].slice(0, 8);
  const current = TABS.find((t) => t.key === tab);

  // Panah aktif hanya bila masih ada kartu di arah itu.
  const wrap = useRef(null);
  const [edge, setEdge] = useState({ prev: false, next: false });
  useEffect(() => {
    const el = wrap.current?.firstElementChild;
    if (!el) return undefined;
    el.scrollLeft = 0;
    const check = () => setEdge({ prev: el.scrollLeft > 4, next: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      el.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [tab, items.length]);
  const slide = (dir) => {
    const el = wrap.current?.firstElementChild;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.9, behavior: 'smooth' });
  };

  if (!enrollments.length) {
    return (
      <Paper p={32} sx={{ border: '1px dashed #D0D5DD', borderRadius: 18, textAlign: 'center', flex: 1 }}>
        <ThemeIcon size={56} radius="xl" variant="light" mx="auto">
          <IconBulbFilled size={28} />
        </ThemeIcon>
        <Text weight={700} mt="sm">
          Anda belum mengikuti kursus
        </Text>
        <Text size="sm" color="dimmed">
          Temukan kursus yang sesuai dengan jabatan dan minat Anda.
        </Text>
        <Button mt="md" onClick={onExplore}>
          Jelajahi kursus
        </Button>
      </Paper>
    );
  }

  return (
    <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 18, display: 'flex', flexDirection: 'column', minWidth: 0, '@media (max-width: 600px)': { padding: 12 } }}>
      <Box role="tablist" aria-label="Status kursus" sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 8 }}>
        {TABS.map((t) => {
          const active = t.key === tab;
          const n = groups[t.key].length;
          return (
            <UnstyledButton
              key={t.key}
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key)}
              sx={(th) => ({
                padding: '10px 12px',
                borderRadius: 12,
                border: `1px solid ${active ? th.colors[t.color][5] : '#E4E8EE'}`,
                background: active ? th.colors[t.color][0] : '#fff',
                transition: 'background 120ms, border-color 120ms',
                '&:hover': { borderColor: th.colors[t.color][4] },
              })}
            >
              <Group spacing={8} noWrap>
                <ThemeIcon size={28} radius="md" variant={active ? 'filled' : 'light'} color={t.color} sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
                  <t.icon size={16} />
                </ThemeIcon>
                <Box sx={{ minWidth: 0 }}>
                  <Text weight={800} sx={{ fontSize: 20, lineHeight: 1.1 }}>
                    {n}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={1}>
                    {t.short}
                  </Text>
                </Box>
              </Group>
            </UnstyledButton>
          );
        })}
      </Box>

      <Group position="apart" mt="md" mb="sm" noWrap>
        <Text size="sm" weight={600} lineClamp={1}>
          {current.label} · {groups[tab].length} kursus
        </Text>
        {items.length > 1 && (
          <Group spacing={6} noWrap>
            <ActionIcon variant="default" radius="xl" disabled={!edge.prev} onClick={() => slide(-1)} aria-label="Kursus sebelumnya">
              <IconChevronLeft size={16} />
            </ActionIcon>
            <ActionIcon variant="default" radius="xl" disabled={!edge.next} onClick={() => slide(1)} aria-label="Kursus berikutnya">
              <IconChevronRight size={16} />
            </ActionIcon>
          </Group>
        )}
      </Group>

      {items.length ? (
        <Box ref={wrap} sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)' }}>
          <Scroller>
            {items.map((e) => (
              <MyCourseCard key={e.id} enr={e} />
            ))}
          </Scroller>
        </Box>
      ) : (
        <Box sx={{ minHeight: 160, border: '1px dashed #D0D5DD', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <Text size="sm" color="dimmed" align="center">
            {current.empty}
          </Text>
        </Box>
      )}
    </Paper>
  );
}
