// Counter dan grafik di halaman Notifikasi. Counter dan baris kategori bisa
// diklik untuk memfilter daftar di bawahnya.
import { Box, Group, RingProgress, SimpleGrid, Stack, Text, UnstyledButton } from '@mantine/core';
import { IconBell, IconMail, IconMailOpened } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { NOTIF_CATEGORIES } from '@/data/notify';
import { StatCard, Surface } from './ui';

const COLORS = { PENGAJUAN: '#0B5FA5', KURSUS: '#12B886', MATERI: '#7048E8', SERTIFIKAT: '#F08C00', WALLET: '#1098AD', TRAINER: '#E64980', MITRA: '#74B816', TANDA_TANGAN: '#868E96', AKSES: '#C92A2A', BANTUAN: '#4263EB' };
const READ = '#12B886';
const UNREAD = '#E03131';
const MONTHS = 6;

const Dot = ({ color, children }) => (
  <Group spacing={6} noWrap>
    <Box sx={{ width: 10, height: 10, borderRadius: 3, background: color, flexShrink: 0 }} />
    <Text size="xs">{children}</Text>
  </Group>
);

const Legend = () => (
  <Group spacing="md" mb="sm">
    <Dot color={UNREAD}>Belum dibaca</Dot>
    <Dot color={READ}>Sudah dibaca</Dot>
  </Group>
);

const Title = ({ children }) => (
  <Text weight={700} mb={4}>
    {children}
  </Text>
);

export default function NotificationStats({ data, cat, onCat, status, onStatus }) {
  const unread = data.filter((n) => !n.read).length;
  const groups = Object.entries(NOTIF_CATEGORIES)
    .map(([key, label]) => {
      const list = data.filter((n) => n.category === key);
      return { key, label, total: list.length, unread: list.filter((n) => !n.read).length };
    })
    .filter((g) => g.total)
    .sort((a, b) => b.total - a.total);
  const max = Math.max(1, ...groups.map((g) => g.total));
  const months = Array.from({ length: MONTHS }, (_, i) => dayjs().startOf('month').subtract(MONTHS - 1 - i, 'month')).map((m) => {
    const list = data.filter((n) => dayjs(n.at).isSame(m, 'month'));
    return { label: m.format('MMM YY'), total: list.length, unread: list.filter((n) => !n.read).length };
  });
  const maxMonth = Math.max(1, ...months.map((m) => m.total));
  const reminders = data.filter((n) => n.reminder).length;
  const pct = (n) => (data.length ? Math.round((n / data.length) * 100) : 0);
  const card = (value, label, count, foot, color, Icon) => (
    <Box sx={{ borderRadius: 16, outline: status === value ? '2px solid #0B5FA5' : 'none' }}>
      <StatCard label={label} value={count} foot={foot} color={color} icon={<Icon size={20} />} onClick={() => onStatus(value)} />
    </Box>
  );

  return (
    <Stack spacing="md" mb="lg">
      <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
        {card('all', 'Total notifikasi', data.length, `${reminders} di antaranya pengingat`, 'blue', IconBell)}
        {card('unread', 'Belum dibaca', unread, `${pct(unread)}% dari total`, 'red', IconMail)}
        {card('read', 'Sudah dibaca', data.length - unread, `${pct(data.length - unread)}% dari total`, 'teal', IconMailOpened)}
      </SimpleGrid>
      {data.length > 0 && (
        <>
          <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            <Surface>
              <Title>Notifikasi per kategori</Title>
              <Legend />
              <Stack spacing={8}>
                {groups.map((g) => (
                  <UnstyledButton
                    key={g.key}
                    onClick={() => onCat(cat === g.key ? 'ALL' : g.key)}
                    aria-pressed={cat === g.key}
                    aria-label={`${g.label}: ${g.total} notifikasi, ${g.unread} belum dibaca`}
                    sx={{ borderRadius: 8, padding: 4, background: cat === g.key ? '#EAF3FB' : undefined, '&:hover': { background: '#F2F4F7' } }}
                  >
                    <Group position="apart" noWrap>
                      <Text size="sm">{g.label}</Text>
                      <Text size="sm" weight={600}>
                        {g.total} · {g.unread} belum dibaca
                      </Text>
                    </Group>
                    <Box sx={{ display: 'flex', height: 10, borderRadius: 6, overflow: 'hidden', background: '#EEF1F5', marginTop: 4 }}>
                      <Box sx={{ width: `${(g.unread / max) * 100}%`, background: UNREAD }} />
                      <Box sx={{ width: `${((g.total - g.unread) / max) * 100}%`, background: READ }} />
                    </Box>
                  </UnstyledButton>
                ))}
              </Stack>
            </Surface>
            <Surface>
              <Title>Porsi tiap kategori</Title>
              <Group spacing="lg" position="center">
                <RingProgress
                  size={170}
                  thickness={22}
                  sections={groups.map((g) => ({ value: (g.total / data.length) * 100, color: COLORS[g.key] }))}
                  label={
                    <Text align="center" weight={800} size="xl">
                      {data.length}
                    </Text>
                  }
                />
                <Stack spacing={6}>
                  {groups.map((g) => (
                    <Dot key={g.key} color={COLORS[g.key]}>
                      {g.label} · {pct(g.total)}%
                    </Dot>
                  ))}
                </Stack>
              </Group>
            </Surface>
          </SimpleGrid>
          <Surface>
            <Title>Notifikasi masuk {MONTHS} bulan terakhir</Title>
            <Legend />
            <Box sx={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
              {months.map((m) => (
                <Box key={m.label} role="img" aria-label={`${m.label}: ${m.total} notifikasi, ${m.unread} belum dibaca`} sx={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
                  <Text size="sm" weight={600}>
                    {m.total}
                  </Text>
                  <Box sx={{ height: 110, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', maxWidth: 56, margin: '0 auto' }}>
                    <Box sx={{ height: `${((m.total - m.unread) / maxMonth) * 100}%`, background: READ, borderRadius: '6px 6px 0 0' }} />
                    <Box sx={{ height: `${(m.unread / maxMonth) * 100}%`, background: UNREAD }} />
                  </Box>
                  <Text size="xs" color="dimmed" mt={4}>
                    {m.label}
                  </Text>
                </Box>
              ))}
            </Box>
          </Surface>
        </>
      )}
    </Stack>
  );
}
