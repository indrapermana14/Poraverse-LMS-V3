// Evaluasi Level 3 satu kursus: ringkasan semua kelas, lalu hasil per kelas.
// Peserta, tahap, dan pernyataan bisa berbeda tiap kelas, jadi rinciannya tidak digabung.
import { Badge, Box, Button, Group, Select, SimpleGrid, Stack, Table, Text } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useCourseEval3 } from '@/data/hooks';
import { formatDateRange } from '@/data/format';
import { EmptyState, PageLoader, StatCard, Surface } from '@/components/ui';
import Eval3Results from './Eval3Results';

export default function Eval3Course({ courseId, classId, onClass }) {
  const { data, isLoading } = useCourseEval3(courseId);
  if (isLoading) return <PageLoader />;
  // Kursus diarsipkan tidak lagi dalam cakupan hasil.
  if (!data) return <EmptyState title="Hasil tidak tersedia" body="Kursus diarsipkan atau di luar cakupan Anda. Pulihkan kursus untuk melihat hasilnya." />;
  const { classes, summary: s } = data;
  const picked = classes.find((k) => k.id === classId) || (classes.length === 1 ? classes[0] : null);
  if (picked) {
    return (
      <>
        <Group mb="md" align="flex-end" spacing="sm">
          {classes.length > 1 && (
            <Button variant="default" leftIcon={<IconArrowLeft size={16} />} onClick={() => onClass(null)}>
              Semua kelas
            </Button>
          )}
          <Select label="Kelas" data={classes.map((k) => ({ value: k.id, label: `${k.name} · ${k.summary.people} peserta selesai` }))} value={picked.id} onChange={onClass} sx={{ width: 420, maxWidth: '100%' }} />
        </Group>
        <Eval3Results key={picked.id} classId={picked.id} />
      </>
    );
  }
  return (
    <Stack spacing="lg">
      <Text size="sm" color="dimmed">
        {classes.length} kelas memakai Evaluasi Level 3. Klik satu kelas untuk melihat peserta, jawaban, dan rata-rata per pernyataannya.
      </Text>
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Peserta selesai kelas" value={s.people} foot={`dari ${classes.length} kelas`} color="blue" />
        <StatCard label="Sudah dinilai" value={s.rate === null ? '-' : `${s.rate}%`} foot={`${s.done} dari ${s.due} penilaian`} color="teal" />
        <StatCard label="Terlambat" value={s.late} foot={`${s.open} masih perlu dinilai`} color="red" />
        <StatCard label="Rata-rata nilai" value={s.average ?? '-'} foot="semua penilaian, skor 0 sampai 100" color="yellow" />
      </SimpleGrid>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={12} horizontalSpacing={16} fontSize="sm" highlightOnHover sx={{ minWidth: 860, '& thead th': { background: '#F8FAFC' }, '& td:not(:first-of-type)': { minWidth: '0 !important' }, '& tbody tr': { cursor: 'pointer' } }}>
            <thead>
              <tr>
                <th>Kelas</th>
                <th>Jadwal penilaian</th>
                <th>Peserta selesai</th>
                <th>Sudah dinilai</th>
                <th>Terlambat</th>
                <th>Tanpa atasan</th>
                <th>Rata-rata skor</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {classes.map((k) => (
                <tr key={k.id} onClick={() => onClass(k.id)}>
                  <td>
                    <Text weight={600} size="sm">
                      {k.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      Batch {k.batch} · {formatDateRange(k.startDate, k.endDate, k.noEndDate)}
                      {k.archived ? ' · diarsipkan' : ''}
                    </Text>
                  </td>
                  <td>
                    {k.stages} tahap, tiap {k.period} bulan
                  </td>
                  <td>{k.summary.people}</td>
                  <td>
                    {k.summary.due ? `${k.summary.done}/${k.summary.due} (${k.summary.rate}%)` : <Text color="dimmed">Belum dibuka</Text>}
                  </td>
                  <td>{k.summary.late ? <Badge color="red" variant="light">{k.summary.late}</Badge> : 0}</td>
                  <td>{k.summary.noSupervisor ? <Badge color="orange" variant="light">{k.summary.noSupervisor}</Badge> : 0}</td>
                  <td>
                    <b>{k.summary.average ?? '-'}</b>
                  </td>
                  <td>
                    <Button size="xs" variant="light" aria-label={`Lihat hasil ${k.name}`}>
                      Lihat hasil
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Box>
      </Surface>
    </Stack>
  );
}
