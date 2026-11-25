// Detail pegawai di Laporan > Pegawai: semua kelas yang diikuti pegawai dalam
// cakupan pengguna, dengan status, progres, nilai, jam belajar, dan sertifikat.
import { useMemo, useState } from 'react';
import { Avatar, Badge, Box, Drawer, Group, Paper, Progress, SegmentedControl, SimpleGrid, Stack, Text } from '@mantine/core';
import dayjs from 'dayjs';
import { formatDate, formatDateRange } from '@/data/format';

const STATUS = {
  COMPLETED: { label: 'Selesai', color: 'teal' },
  ONGOING: { label: 'Berjalan', color: 'blue' },
  PENDING_APPROVAL: { label: 'Menunggu persetujuan', color: 'yellow' },
  PENDING_TRAVEL: { label: 'Menunggu izin atasan', color: 'yellow' },
  REJECTED: { label: 'Ditolak', color: 'gray' },
};

// Status waktu kelas dibanding hari ini.
function phase(r, today) {
  if (r.startDate && r.startDate > today) return { label: 'Akan dimulai', color: 'gray' };
  if (r.endDate && r.endDate < today) return { label: 'Jadwal berakhir', color: 'dark' };
  return { label: 'Jadwal berlangsung', color: 'indigo' };
}

const initials = (n = '') =>
  n
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

function Mini({ label, value }) {
  return (
    <Box sx={{ padding: '10px 12px', borderRadius: 12, background: '#F8FAFC' }}>
      <Text size="xs" color="dimmed">
        {label}
      </Text>
      <Text weight={800} size="lg">
        {value}
      </Text>
    </Box>
  );
}

function ClassCard({ r, today }) {
  const st = STATUS[r.status] || { label: r.statusLabel, color: 'gray' };
  const ph = phase(r, today);
  return (
    <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
      <Group position="apart" align="flex-start" noWrap spacing="sm">
        <Box sx={{ minWidth: 0, flexGrow: '1 !important' }}>
          <Text weight={700} size="sm" lineClamp={2}>
            {r.course}
          </Text>
          <Text size="xs" color="dimmed">
            {r.className} · {r.method} · {formatDateRange(r.startDate, r.endDate)}
          </Text>
        </Box>
        <Stack spacing={4} align="flex-end" sx={{ flexShrink: 0 }}>
          <Badge size="sm" variant="light" color={st.color} sx={{ textTransform: 'none' }}>
            {st.label}
          </Badge>
          <Badge size="xs" variant="outline" color={ph.color} sx={{ textTransform: 'none' }}>
            {ph.label}
          </Badge>
        </Stack>
      </Group>
      <Group spacing={8} mt="sm" noWrap>
        <Progress value={r.progress || 0} size="md" radius="xl" color={r.progress >= 100 ? 'teal' : 'pelindo'} sx={{ flexGrow: '1 !important' }} />
        <Text size="sm" weight={700} sx={{ width: 44, textAlign: 'right' }}>
          {r.progress || 0}%
        </Text>
      </Group>
      <SimpleGrid cols={4} spacing="xs" mt="sm" breakpoints={[{ maxWidth: 'xs', cols: 2 }]}>
        {[
          ['Pre-test', r.preTest ?? '-'],
          ['Post-test', r.postTest === null || r.postTest === undefined ? '-' : `${r.postTest}${r.passed === true ? ' · lulus' : r.passed === false ? ' · belum lulus' : ''}`],
          ['Jam belajar', `${r.learningHours || 0} jam`],
          ['Sertifikat', r.certificates || '-'],
        ].map(([label, v]) => (
          <Box key={label}>
            <Text size="xs" color="dimmed">
              {label}
            </Text>
            <Text size="sm" weight={600} color={label === 'Post-test' && r.passed === false ? 'red' : undefined}>
              {v}
            </Text>
          </Box>
        ))}
      </SimpleGrid>
      <Text size="xs" color="dimmed" mt="xs">
        Daftar {r.enrolledAt ? formatDate(r.enrolledAt) : '-'}
        {r.completedAt ? ` · selesai ${formatDate(r.completedAt)}` : ''}
      </Text>
    </Paper>
  );
}

export default function EmployeeDetailDrawer({ person, rows, certificates = [], onClose }) {
  const [filter, setFilter] = useState('ALL');
  const today = dayjs().format('YYYY-MM-DD');
  const list = useMemo(
    () => (person ? rows.filter((r) => r.nipp === person.nipp && r.name === person.name).sort((a, b) => (b.startDate || '').localeCompare(a.startDate || '')) : []),
    [person, rows],
  );
  const shown = list.filter((r) => filter === 'ALL' || r.status === filter);
  const done = list.filter((r) => r.status === 'COMPLETED').length;
  const external = person ? certificates.filter((c) => c.external && c.learningHours && c.nipp === person.nipp) : [];
  const extHours = external.reduce((s, c) => s + c.learningHours, 0);
  const hours = Math.round((list.reduce((s, r) => s + (r.learningHours || 0), 0) + extHours) * 10) / 10;
  const certs = list.reduce((s, r) => s + (r.certCount || 0), 0);
  const avgProgress = list.length ? Math.round(list.reduce((s, r) => s + (r.progress || 0), 0) / list.length) : 0;

  return (
    <Drawer
      opened={!!person}
      onClose={() => {
        setFilter('ALL');
        onClose();
      }}
      position="right"
      size={620}
      padding="lg"
      title={<Text weight={700}>Detail pegawai</Text>}
      styles={{ drawer: { overflowY: 'auto' } }}
    >
      {person && (
        <Stack spacing="md">
          <Group spacing="sm" noWrap>
            <Avatar radius="xl" size={44} color="pelindo">
              {initials(person.name)}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Group spacing={6}>
                <Text weight={700} size="lg">
                  {person.name}
                </Text>
                {person.sample && (
                  <Badge size="xs" color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                    contoh
                  </Badge>
                )}
              </Group>
              <Text size="sm" color="dimmed">
                NIPP {person.nipp} · {person.entityName}
              </Text>
            </Box>
          </Group>

          <SimpleGrid cols={4} spacing="xs" breakpoints={[{ maxWidth: 'xs', cols: 2 }]}>
            <Mini label="Kelas diikuti" value={list.length} />
            <Mini label="Selesai" value={`${done}/${list.length}`} />
            <Mini label="Rata-rata progres" value={`${avgProgress}%`} />
            <Mini label="Jam belajar" value={`${hours} jam`} />
          </SimpleGrid>
          <Text size="xs" color="dimmed" mt={-6}>
            {extHours > 0 ? `Termasuk ${Math.round(extHours * 10) / 10} jam dari ${external.length} sertifikat luar LMS yang disetujui. ` : ''}
            {certs} sertifikat dari kelas di bawah. Hanya kelas dalam cakupan Anda yang ditampilkan.
          </Text>

          <SegmentedControl
            size="xs"
            value={filter}
            onChange={setFilter}
            data={[
              { value: 'ALL', label: `Semua (${list.length})` },
              { value: 'ONGOING', label: `Berjalan (${list.filter((r) => r.status === 'ONGOING').length})` },
              { value: 'COMPLETED', label: `Selesai (${done})` },
              { value: 'PENDING_APPROVAL', label: `Menunggu (${list.filter((r) => r.status === 'PENDING_APPROVAL').length})` },
            ]}
          />

          {shown.length ? (
            <Stack spacing="sm">
              {shown.map((r) => (
                <ClassCard key={r.id} r={r} today={today} />
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed" align="center" py="lg">
              Tidak ada kelas dengan status ini.
            </Text>
          )}
        </Stack>
      )}
    </Drawer>
  );
}
