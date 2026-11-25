// Jawaban satu penilaian. Teks pernyataan diambil dari kelasnya lewat prop `questions`,
// atau dari form bila dibuka atasan.
import { Badge, Box, Group, Progress, Stack, Text } from '@mantine/core';
import { useEval3Form } from '@/data/hooks';
import { EVAL3_SCALE } from '@/data/eval3Data';
import { formatDateTime } from '@/data/format';

export default function Eval3Answers({ row, questions, showNote }) {
  const form = useEval3Form(questions ? null : row.id);
  const list = questions || form.data?.questions || [];
  return (
    <Stack spacing="md">
      <Box>
        <Text weight={700}>{row.person.name}</Text>
        <Text size="sm" color="dimmed">
          {row.person.nipp} · {row.courseTitle} · {row.className}
        </Text>
        <Text size="sm" color="dimmed">
          Dinilai {row.sample ? 'atasan (contoh)' : row.supervisor?.name || '-'} pada {formatDateTime(row.at)}
        </Text>
      </Box>
      <Group spacing="sm">
        <Badge size="lg" color="teal" variant="light" sx={{ textTransform: 'none' }}>
          Rata-rata {row.average} dari 5
        </Badge>
        {row.preTest !== null && (
          <Badge size="lg" color="gray" variant="light" sx={{ textTransform: 'none' }}>
            Pre-test {row.preTest}
          </Badge>
        )}
        {row.postTest !== null && (
          <Badge size="lg" color="gray" variant="light" sx={{ textTransform: 'none' }}>
            Post-test {row.postTest}
          </Badge>
        )}
      </Group>
      {list.map((q, i) => (
        <Box key={q.id}>
          <Text size="sm">
            {i + 1}. {q.text}
          </Text>
          <Group spacing="sm" noWrap mt={4}>
            <Progress value={((row.answers[q.id] || 0) / 5) * 100} size="md" radius="xl" color="pelindo" sx={{ flex: 1, flexGrow: '1 !important' }} />
            <Text size="sm" weight={700} sx={{ width: 150, textAlign: 'right' }}>
              {EVAL3_SCALE.find((s) => s.value === row.answers[q.id])?.label || '-'}
            </Text>
          </Group>
        </Box>
      ))}
      {showNote && (
        <Box p="md" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
          <Text size="xs" weight={700} color="dimmed">
            Catatan atasan
          </Text>
          <Text size="sm" sx={{ whiteSpace: 'pre-line' }}>
            {row.note || 'Tidak ada catatan.'}
          </Text>
        </Box>
      )}
    </Stack>
  );
}
