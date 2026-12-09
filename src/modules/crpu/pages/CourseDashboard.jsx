// Dashboard di atas tabel Semua Kursus (catatan user 2026-12-09): kartu ringkasan
// yang menyaring tabel dan tiga grafik. Semua angka mengikuti filter entitas.
import { useState } from 'react';
import { Box, Button, Group, Paper, SimpleGrid, Text, Tooltip } from '@mantine/core';
import { IconAlertTriangle, IconArchive, IconBooks, IconChevronDown, IconChevronUp, IconCircleCheck, IconPlayerPause, IconSchool, IconUsers } from '@tabler/icons-react';
import { PieChart } from '@/components/charts';
import { StatCard } from '@/components/ui';
import { PUBLISH_STATE } from '@/data/rules';

const STATE_COLOR = { ACTIVE: '#12B886', FROZEN: '#F59F00', ARCHIVED: '#ADB5BD' };
const card = { borderRadius: 16, border: '1px solid #E4E8EE', background: '#fff', display: 'flex', flexDirection: 'column' };
const TOP = 6;

function Head({ title, hint }) {
  return (
    <Box mb="md">
      <Text weight={700}>{title}</Text>
      <Text size="xs" color="dimmed">
        {hint}
      </Text>
    </Box>
  );
}

// Batang mendatar: nama, panjang sebanding jumlah kursus, angka di kanan.
function Bars({ data, empty }) {
  if (!data.length) {
    return (
      <Text size="sm" color="dimmed">
        {empty}
      </Text>
    );
  }
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <Box sx={{ display: 'grid', gap: 10 }}>
      {data.map((d) => (
        <Tooltip key={d.label} label={`${d.label}: ${d.value} kursus (${Math.round((d.value / total) * 100)}%)`} withArrow position="top-start" openDelay={150}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 55%) minmax(0, 1fr) 28px', alignItems: 'center', gap: 10 }}>
            <Text size="sm" lineClamp={1} color={d.other ? 'dimmed' : undefined}>
              {d.label}
            </Text>
            <Box sx={{ height: 12, background: '#F1F3F5', borderRadius: 6, overflow: 'hidden' }}>
              <Box sx={{ width: `${(d.value / max) * 100}%`, height: '100%', background: d.other ? '#ADB5BD' : '#0B5FA5', borderRadius: '0 4px 4px 0', minWidth: d.value ? 4 : 0 }} />
            </Box>
            <Text size="sm" weight={600} align="right">
              {d.value}
            </Text>
          </Box>
        </Tooltip>
      ))}
    </Box>
  );
}

// Urut dari yang terbanyak; sisanya digabung menjadi "Lainnya".
function ranked(rows, keyOf) {
  const count = {};
  rows.forEach((c) => {
    const key = keyOf(c) || 'Belum diisi';
    count[key] = (count[key] || 0) + 1;
  });
  const list = Object.entries(count)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
  if (list.length <= TOP) return list;
  return [...list.slice(0, TOP - 1), { label: `Lainnya (${list.length - TOP + 1})`, value: list.slice(TOP - 1).reduce((s, d) => s + d.value, 0), other: true }];
}

// courses: kursus dalam cakupan filter entitas (semua status). status: tab tabel yang aktif.
export default function CourseDashboard({ courses, status, onStatus }) {
  const [open, setOpen] = useState(true);
  const of = (state) => courses.filter((c) => c.state === state);
  const live = courses.filter((c) => c.state !== 'ARCHIVED');
  const sum = (key) => live.reduce((s, c) => s + (c[key] || 0), 0);
  const frozenClasses = of('ACTIVE').reduce((s, c) => s + (c.frozenClassCount || 0), 0);
  const stateCard = (state, icon, foot) => ({
    label: PUBLISH_STATE[state].label,
    value: of(state).length,
    foot: status === state ? 'Sedang ditampilkan' : foot,
    color: PUBLISH_STATE[state].color,
    icon,
    onClick: () => onStatus(state),
  });
  const cards = [
    { label: 'Total kursus', value: courses.length, foot: 'Semua status', icon: <IconBooks size={18} /> },
    stateCard('ACTIVE', <IconCircleCheck size={18} />, 'Tampil di katalog'),
    stateCard('FROZEN', <IconPlayerPause size={18} />, frozenClasses ? `+ ${frozenClasses} kelas di kursus terbit` : 'Ditutup sementara'),
    stateCard('ARCHIVED', <IconArchive size={18} />, 'Ditutup tetap'),
    { label: 'Kelas', value: sum('classCount'), foot: 'Di kursus terbit dan Freeze', icon: <IconSchool size={18} /> },
    { label: 'Peserta', value: sum('participants').toLocaleString('id-ID'), foot: 'Terdaftar di kursus terbit dan Freeze', icon: <IconUsers size={18} /> },
    { label: 'Materi belum siap', value: sum('contentPending'), foot: 'Kelas yang materinya belum siap', color: sum('contentPending') ? 'yellow' : 'gray', icon: sum('contentPending') ? <IconAlertTriangle size={18} /> : null },
  ];

  return (
    <Box mb="lg" data-course-dashboard>
      <SimpleGrid cols={7} spacing="sm" breakpoints={[{ maxWidth: 1500, cols: 4 }, { maxWidth: 'sm', cols: 2 }]}>
        {cards.map((c) => (
          <StatCard key={c.label} {...c} />
        ))}
      </SimpleGrid>
      <Group position="right" mt={6}>
        <Button variant="subtle" size="xs" rightIcon={open ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />} onClick={() => setOpen((v) => !v)}>
          {open ? 'Sembunyikan grafik' : 'Tampilkan grafik'}
        </Button>
      </Group>
      {open && (
        <SimpleGrid cols={3} spacing="lg" mt={6} breakpoints={[{ maxWidth: 'lg', cols: 1 }]}>
          <Paper p="lg" sx={card}>
            <Head title="Kursus per status" hint="Klik status untuk menyaring tabel" />
            <Box sx={{ margin: 'auto 0' }}>
              <PieChart
                donut
                unit="kursus"
                centerLabel=""
                legend="bottom"
                emptyText="Belum ada kursus"
                data={Object.keys(PUBLISH_STATE).map((key) => ({ key, label: PUBLISH_STATE[key].label, color: STATE_COLOR[key], value: of(key).length }))}
                selected={PUBLISH_STATE[status].label}
                onSelect={(d) => onStatus(d.key)}
              />
            </Box>
          </Paper>
          <Paper p="lg" sx={card}>
            <Head title="Kursus per rumpun jabatan" hint="Kursus terbit dan Freeze" />
            <Bars data={ranked(live, (c) => c.category)} empty="Belum ada kursus terbit" />
          </Paper>
          <Paper p="lg" sx={card}>
            <Head title="Kursus per penyelenggara" hint="Kursus terbit dan Freeze" />
            <Bars data={ranked(live, (c) => c.vendorName)} empty="Belum ada kursus terbit" />
          </Paper>
        </SimpleGrid>
      )}
    </Box>
  );
}
