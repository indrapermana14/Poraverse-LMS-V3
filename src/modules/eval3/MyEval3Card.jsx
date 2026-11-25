// Penilaian atasan di Perkembangan Saya: status dan rata-rata saja.
import { Badge, Box, Group, Progress, SimpleGrid, Text } from '@mantine/core';
import { useMyEval3 } from '@/data/hooks';
import { EVAL3_STATUS } from '@/data/eval3Data';
import { formatDate } from '@/data/format';
import { Surface } from '@/components/ui';

const LABEL = { OPEN: 'Menunggu atasan', LATE: 'Menunggu atasan' };

export default function MyEval3Card() {
  const { data = [] } = useMyEval3();
  if (!data.length) return null;
  return (
    <Surface mt="lg" id="penilaian-atasan">
      <Text weight={700} size="lg">
        Penilaian atasan
      </Text>
      <Text size="sm" color="dimmed" mb="md">
        Atasan menilai penerapan hasil pelatihan Anda (Evaluasi Level 3). Yang tampil hanya rata-ratanya.
      </Text>
      <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        {data.map((r) => (
          <Box key={r.id} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
            <Group position="apart" noWrap align="flex-start">
              <Box>
                <Text weight={600} size="sm">
                  {r.courseTitle}
                </Text>
                <Text size="xs" color="dimmed">
                  Tahap {r.stage} dari {r.stages} · {r.supervisor?.name || 'atasan belum ada datanya'}
                </Text>
              </Box>
              <Badge color={LABEL[r.status] ? 'yellow' : EVAL3_STATUS[r.status].color} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                {LABEL[r.status] || EVAL3_STATUS[r.status].label}
              </Badge>
            </Group>
            {r.status === 'DONE' ? (
              <Group spacing="sm" noWrap mt="sm">
                <Progress value={(r.average / 5) * 100} size="lg" radius="xl" color="teal" sx={{ flex: 1, flexGrow: '1 !important' }} />
                <Text weight={700}>{r.average} / 5</Text>
              </Group>
            ) : (
              <Text size="xs" color="dimmed" mt="sm">
                {r.status === 'UPCOMING' ? `Dibuka ${formatDate(r.openAt)}` : `Dibuka sejak ${formatDate(r.openAt)}`}
              </Text>
            )}
          </Box>
        ))}
      </SimpleGrid>
    </Surface>
  );
}
