// Dashboard di atas tabel Semua Kursus (catatan user 2026-12-09): kartu ringkasan
// yang menyaring tabel dan tiga grafik. Semua angka mengikuti filter entitas.
import { useState } from 'react';
import { Box, Button, Group, Paper, SimpleGrid, Text, Tooltip } from '@mantine/core';
import { IconAlertTriangle, IconArchive, IconBooks, IconChevronDown, IconChevronUp, IconCircleCheck, IconFileText, IconPlayerPause, IconSchool, IconUsers } from '@tabler/icons-react';
import { PieChart } from '@/components/charts';
import { StatCard } from '@/components/ui';
import { ALL_SUBMISSIONS, COURSE_STATE, PUBLISH_STATE, matchesCourseState } from '@/data/rules';

const STATE_COLOR = { DRAFT: '#CED4DA', IN_REVIEW: '#4C9BE8', REVISION: '#9775FA', REJECTED: '#E03131', CANCELLED: '#495057', ACTIVE: '#12B886', NOT_READY: '#FD7E14', FROZEN: '#F59F00', ARCHIVED: '#868E96' };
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

// courses: kursus dan pengajuan dalam cakupan filter entitas. status: filter status yang aktif (null = semua).
export default function CourseDashboard({ courses, status, onStatus }) {
  const [open, setOpen] = useState(true);
  const of = (state) => courses.filter((c) => matchesCourseState(c, state));
  // Grafik rumpun/penyelenggara serta kartu Kelas dan Peserta: kursus disetujui yang tidak diarsipkan.
  const live = courses.filter((c) => c.kind === 'course' && c.state !== 'ARCHIVED');
  const waiting = of('IN_REVIEW').length;
  const sum = (key) => live.reduce((s, c) => s + (c[key] || 0), 0);
  const frozenClasses = [...of('ACTIVE'), ...of('NOT_READY')].reduce((s, c) => s + (c.frozenClassCount || 0), 0);
  const stateCard = (state, icon, foot) => ({
    label: PUBLISH_STATE[state]?.label || 'Pengajuan',
    value: of(state).length,
    foot: status === state ? 'Sedang ditampilkan' : foot,
    color: PUBLISH_STATE[state]?.color || 'blue',
    icon,
    onClick: () => onStatus(state),
  });
  const cards = [
    { label: 'Total kursus', value: courses.length, foot: 'Termasuk pengajuan', icon: <IconBooks size={18} />, onClick: status ? () => onStatus(status) : undefined },
    stateCard(ALL_SUBMISSIONS, <IconFileText size={18} />, waiting ? `${waiting} menunggu review` : 'Belum terbit'),
    stateCard('ACTIVE', <IconCircleCheck size={18} />, 'Tampil di katalog'),
    stateCard('NOT_READY', <IconAlertTriangle size={18} />, 'Menunggu materi kelas'),
    stateCard('FROZEN', <IconPlayerPause size={18} />, frozenClasses ? `+ ${frozenClasses} kelas di kursus terbit` : 'Ditutup sementara'),
    stateCard('ARCHIVED', <IconArchive size={18} />, 'Ditutup tetap'),
    { label: 'Kelas', value: sum('classCount'), foot: 'Di luar kursus yang diarsipkan', icon: <IconSchool size={18} /> },
    { label: 'Peserta', value: sum('participants').toLocaleString('id-ID'), foot: 'Di luar kursus yang diarsipkan', icon: <IconUsers size={18} /> },
  ];

  return (
    <Box mb="lg" data-course-dashboard>
      <SimpleGrid cols={4} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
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
                data={Object.keys(COURSE_STATE).map((key) => ({ key, label: COURSE_STATE[key].label, color: STATE_COLOR[key], value: of(key).length }))}
                selected={COURSE_STATE[status]?.label || null}
                onSelect={(d) => onStatus(d.key)}
              />
            </Box>
          </Paper>
          <Paper p="lg" sx={card}>
            <Head title="Kursus per rumpun jabatan" hint="Di luar kursus yang diarsipkan" />
            <Bars data={ranked(live, (c) => c.category)} empty="Belum ada kursus terbit" />
          </Paper>
          <Paper p="lg" sx={card}>
            <Head title="Kursus per penyelenggara" hint="Di luar kursus yang diarsipkan" />
            <Bars data={ranked(live, (c) => c.vendorName)} empty="Belum ada kursus terbit" />
          </Paper>
        </SimpleGrid>
      )}
    </Box>
  );
}
