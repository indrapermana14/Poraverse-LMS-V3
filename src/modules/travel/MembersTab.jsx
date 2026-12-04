// Tim Saya, tab Bawahan: ringkasan belajar tiap bawahan.
import { useState } from 'react';
import { Badge, Box, Button, Drawer, Group, Progress, SimpleGrid, Stack, Table, Text, TextInput } from '@mantine/core';
import { IconSearch, IconUsers } from '@tabler/icons-react';
import { useTeamMembers } from '@/data/hooks';
import { ENROLLMENT_STATUS } from '@/data/rules';
import { formatDateRange, formatLH } from '@/data/format';
import SortHead, { sortRows, useSort } from '@/components/SortHead';
import { EmptyState, PageLoader, StatCard, Surface } from '@/components/ui';
import { STACKED } from './stacked';

const COLUMNS = [
  ['name', 'Bawahan', (m) => m.person.name],
  ['city', 'Kota kantor', (m) => m.city],
  ['ongoing', 'Kursus berjalan', (m) => m.ongoing],
  ['completed', 'Kursus selesai', (m) => m.completed],
  ['lh', 'LH tahun ini', (m) => m.lhSeconds],
  ['certificates', 'Sertifikat', (m) => m.certificates],
  ['pendingEval', 'Perlu dinilai', (m) => m.pendingEval],
  ['travel', 'SPPD aktif', (m) => m.travel],
];
// Kolom yang hanya berarti bila tab SPPD tampil (kota kantor dipakai untuk SPPD).
const TRAVEL_KEYS = ['city', 'travel'];
const byName = (a, b) => a.person.name.localeCompare(b.person.name, 'id');
// Nama kolom ikut tampil di layar sempit karena headernya disembunyikan.
const cell = (label) => ({ '@media (max-width: 900px)': { '&::before': { content: `"${label}: "`, color: '#667085', fontSize: 13 } } });

export default function MembersTab({ onTab, showTravel = true }) {
  const { data = [], isLoading } = useTeamMembers();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);
  const [sort, toggleSort] = useSort();
  if (isLoading) return <PageLoader />;
  const columns = COLUMNS.filter(([key]) => showTravel || !TRAVEL_KEYS.includes(key));
  const list = sortRows(data.filter((m) => !q || `${m.person.name} ${m.person.nipp} ${m.person.org}`.toLowerCase().includes(q.toLowerCase())).sort(byName), columns, sort, byName);
  const sum = (k) => data.reduce((s, m) => s + m[k], 0);
  return (
    <>
      <SimpleGrid cols={showTravel ? 4 : 3} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Bawahan" value={data.length} color="blue" />
        <StatCard label="Kursus berjalan" value={sum('ongoing')} color="gray" />
        <StatCard label="Perlu dinilai" value={sum('pendingEval')} color="yellow" foot="Buka Evaluasi Level 3" onClick={() => onTab('evaluasi')} />
        {showTravel && <StatCard label="SPPD aktif" value={sum('travel')} color="teal" />}
      </SimpleGrid>
      <Surface p={0}>
        <Group p="md">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau unit" aria-label="Cari bawahan" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
        </Group>
        {/* Layar sedang: kolomnya tidak muat, tabel digeser ke samping di dalam kartu. */}
        <Box sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={14} horizontalSpacing={16} highlightOnHover sx={{ ...STACKED, '& td:not(:first-of-type)': { minWidth: '0 !important' } }}>
          <thead>
            <tr>
              <SortHead columns={columns} sort={sort} onToggle={toggleSort} />
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((m) => (
              <tr key={m.id}>
                <td>
                  <Text weight={700}>{m.person.name}</Text>
                  <Text size="xs" color="dimmed">
                    {m.person.nipp} · {m.person.org}
                  </Text>
                </td>
                {[
                  ['city', 'Kota kantor', m.city || 'Belum diketahui'],
                  ['ongoing', 'Kursus berjalan', m.ongoing],
                  ['completed', 'Kursus selesai', m.completed],
                  ['lh', 'LH tahun ini', formatLH(m.lhSeconds)],
                  ['certificates', 'Sertifikat', m.certificates],
                  ['pendingEval', 'Perlu dinilai', m.pendingEval],
                  ['travel', 'SPPD aktif', m.travel],
                ]
                  .filter(([key]) => showTravel || !TRAVEL_KEYS.includes(key))
                  .map(([, label, v]) => (
                  <Text component="td" key={label} size="sm" sx={cell(label)}>
                    {v}
                  </Text>
                ))}
                <td>
                  <Button size="xs" variant="light" aria-label={`Lihat kursus ${m.person.name}`} onClick={() => setOpen(m)}>
                    Detail
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
          </Table>
        </Box>
        {!list.length && <EmptyState icon={<IconUsers size={26} />} title="Tidak ada bawahan" body="Data bawahan diatur di TMS." />}
      </Surface>
      <Drawer opened={!!open} onClose={() => setOpen(null)} position="right" size="min(620px, 100vw)" padding="lg" title={<Text weight={700}>{open?.person.name}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
        {open && (
          <Stack spacing="sm">
            <Text size="sm" color="dimmed">
              {open.person.nipp} · {open.person.org}
              {showTravel ? ` · ${open.city || 'kota belum diketahui'}` : ''}
            </Text>
            {open.courses.map((c) => (
              <Surface key={c.id} p="md">
                <Group position="apart" noWrap align="flex-start">
                  <Text weight={600} size="sm">
                    {c.title}
                  </Text>
                  <Badge color={ENROLLMENT_STATUS[c.status].color} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                    {ENROLLMENT_STATUS[c.status].label}
                  </Badge>
                </Group>
                <Text size="xs" color="dimmed">
                  {c.className} · {formatDateRange(c.startDate, c.endDate, c.noEndDate)}
                  {c.assigned ? ' · wajib' : ''}
                </Text>
                <Progress value={c.progress} size="sm" mt="sm" color={c.status === 'COMPLETED' ? 'teal' : 'pelindo'} />
                <Text size="xs" color="dimmed" mt={4}>
                  {c.progress}% · post-test {c.postTest ?? '-'}
                </Text>
              </Surface>
            ))}
            {!open.courses.length && <EmptyState title="Belum mengikuti kursus" />}
          </Stack>
        )}
      </Drawer>
    </>
  );
}
