// Bagian "Dampak pelatihan" di Dashboard Admin dan Vendor: angka utama, rata-rata
// nilai per tahap (garis), status penilaian (donat), pernyataan terendah, dan kursus.
import { Anchor, Badge, Box, Group, Progress, SimpleGrid, Stack, Table, Text } from '@mantine/core';
import { Link } from 'react-router-dom';
import { LineChart, PieChart } from '@/components/charts';

const GRID = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 24, '@media (max-width: 1000px)': { gridTemplateColumns: 'minmax(0, 1fr)' } };

const Tile = ({ label, value, sub, color }) => (
  <Box p="md" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
    <Text size="xs" color="dimmed" weight={600}>
      {label}
    </Text>
    <Text size={26} weight={800} sx={{ color }}>
      {value}
    </Text>
    <Text size="xs" color="dimmed">
      {sub}
    </Text>
  </Box>
);

export default function Eval3Impact({ data, admin }) {
  if (!data.due && !data.upcoming) return <Text color="dimmed">Belum ada penilaian atasan yang dibuka dalam periode ini.</Text>;
  const { change } = data;
  const scored = data.stages.filter((s) => s.average !== null);
  return (
    <>
      {data.sample > 0 && (
        <Text size="xs" color="dimmed" mb="sm">
          Termasuk {data.sample} peserta pelengkap dengan penilaian contoh.
        </Text>
      )}
      <SimpleGrid cols={4} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <Tile label="Penilaian terisi" value={data.rate === null ? '-' : `${data.rate}%`} sub={`${data.done} dari ${data.due} · ${data.classes} kelas`} color="#0CA678" />
        <Tile label="Rata-rata nilai" value={data.average ?? '-'} sub="skor 0–100" color="#0B5FA5" />
        <Tile label="Perubahan antar tahap" value={change === null ? '-' : `${change > 0 ? '+' : ''}${change}`} sub={change === null ? 'butuh dua tahap terisi' : `rata-rata ${data.changePeople} peserta, tahap pertama ke terakhir`} color={change < 0 ? '#E03131' : '#0CA678'} />
        <Tile label="Terlambat" value={data.late} sub={`${data.open} perlu dinilai · ${data.upcoming} akan datang`} color={data.late ? '#E03131' : '#101828'} />
      </SimpleGrid>
      <Box sx={{ ...GRID, marginBottom: 24 }}>
        <Box>
          <Text weight={700} mb="xs">
            Rata-rata nilai per tahap
          </Text>
          {scored.length > 1 ? (
            <LineChart
              labels={data.stages.map((s) => `Tahap ${s.stage}`)}
              series={[{ key: 'avg', label: 'Rata-rata nilai', color: '#0B5FA5', area: true, values: data.stages.map((s) => s.average) }]}
              height={190}
              max={100}
              inset={data.stages.length < 6 ? 60 : 0}
            />
          ) : (
            <Stack spacing={8}>
              {data.stages.map((s) => (
                <Group key={s.stage} spacing="sm" noWrap>
                  <Text size="sm" sx={{ width: 70, flexShrink: 0 }}>
                    Tahap {s.stage}
                  </Text>
                  <Progress value={s.average || 0} size="xl" radius="xl" color="pelindo" sx={{ flex: 1, flexGrow: '1 !important' }} />
                  <Text size="sm" weight={700} sx={{ width: 40, textAlign: 'right', flexShrink: 0 }}>
                    {s.average ?? '-'}
                  </Text>
                </Group>
              ))}
            </Stack>
          )}
          <Group spacing={6} mt="sm">
            {data.stages.map((s) => (
              <Badge key={s.stage} variant="outline" color="gray" sx={{ textTransform: 'none' }}>
                Tahap {s.stage}: {s.done} dari {s.due} terisi
              </Badge>
            ))}
          </Group>
        </Box>
        <Box>
          <Text weight={700} mb="xs">
            Status penilaian
          </Text>
          <PieChart
            donut
            size={160}
            unit="penilaian"
            centerLabel=""
            data={[
              { label: 'Sudah dinilai', value: data.done, color: '#12B886' },
              { label: 'Perlu dinilai', value: data.open, color: '#228BE6' },
              { label: 'Terlambat', value: data.late, color: '#E03131' },
              { label: 'Akan datang', value: data.upcoming, color: '#CED4DA' },
            ]}
          />
        </Box>
      </Box>
      <Box sx={GRID}>
        <Box>
          <Text weight={700} mb="xs">
            Pernyataan dengan nilai terendah
          </Text>
          <Stack spacing={10}>
            {data.questions.slice(0, 3).map((q) => (
              <Group key={q.text} spacing="sm" noWrap align="flex-start">
                <Badge color={q.average < 60 ? 'red' : q.average < 80 ? 'yellow' : 'teal'} variant="light" sx={{ flexShrink: 0 }}>
                  {q.average}
                </Badge>
                <Text size="sm">{q.text}</Text>
              </Group>
            ))}
            {!data.questions.length && (
              <Text size="sm" color="dimmed">
                Belum ada penilaian terkirim.
              </Text>
            )}
          </Stack>
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <Text weight={700} mb="xs">
            Dampak per kursus (tertinggi ke terendah)
          </Text>
          <Table verticalSpacing={8} horizontalSpacing={8} fontSize="sm" sx={{ minWidth: 360, '& td:not(:first-of-type)': { minWidth: '0 !important' } }}>
            <thead>
              <tr>
                <th>Kursus</th>
                <th style={{ width: 64 }}>Terisi</th>
                <th style={{ width: 84 }}>Terlambat</th>
                <th style={{ width: 84 }}>Rata-rata</th>
              </tr>
            </thead>
            <tbody>
              {data.courses.map((c) => (
                <tr key={c.id}>
                  <td>
                    <Anchor component={Link} to={admin ? `/crpu/kursus/${c.id}?tab=evaluasi` : '/vendor/kursus'} size="sm">
                      {c.title}
                    </Anchor>
                  </td>
                  <td>
                    {c.done}/{c.due}
                  </td>
                  <td>{c.late}</td>
                  <td>
                    <b>{c.average ?? '-'}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Box>
      </Box>
    </>
  );
}
