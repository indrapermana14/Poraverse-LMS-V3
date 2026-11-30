// Jawaban satu penilaian. Teks pernyataan diambil dari kelasnya lewat prop `questions`,
// atau dari form bila dibuka atasan.
import { Badge, Box, Group, Progress, Stack, Text } from '@mantine/core';
import { useEval3Form } from '@/data/hooks';
import { EVAL3_SCALE, eval3Type, maxPoints, pointsOf } from '@/data/eval3Data';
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
        {row.score !== null && (
          <Badge size="lg" color="teal" variant="light" sx={{ textTransform: 'none' }}>
            Skor {row.score} dari 100
          </Badge>
        )}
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
          <Group position="apart" noWrap align="flex-start">
            <Text size="sm">
              {i + 1}. {q.text}
            </Text>
            {maxPoints(q) > 0 && (
              <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                {pointsOf(q, row.answers[q.id])} / {maxPoints(q)} poin
              </Text>
            )}
          </Group>
          {eval3Type(q) === 'scale' ? (
            <Group spacing="sm" noWrap mt={4}>
              <Progress value={maxPoints(q) ? (pointsOf(q, row.answers[q.id]) / maxPoints(q)) * 100 : 0} size="md" radius="xl" color="pelindo" sx={{ flex: 1, flexGrow: '1 !important' }} />
              <Text size="sm" weight={700} sx={{ width: 150, textAlign: 'right' }}>
                {EVAL3_SCALE.find((s) => s.value === row.answers[q.id])?.label || '-'}
              </Text>
            </Group>
          ) : (
            <Text size="sm" weight={600} mt={4} p="xs" sx={{ background: '#F8FAFC', borderRadius: 8, whiteSpace: 'pre-line' }}>
              {answerText(q, row.answers[q.id])}
            </Text>
          )}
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

function answerText(q, v) {
  if (v === undefined || v === null || v === '') return '-';
  if (eval3Type(q) === 'mc') return q.options?.[v] || '-';
  if (Array.isArray(v)) return v.map((i) => `• ${q.options?.[i] || '-'}`).join('\n');
  return eval3Type(q) === 'upload' ? `Berkas: ${v}` : v;
}
