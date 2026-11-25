// Pernyataan Evaluasi Level 3 di form kelas. null = bawaan; berlaku untuk semua tahap.
import { ActionIcon, Badge, Box, Button, Group, Stack, Text, Textarea } from '@mantine/core';
import { IconPlus, IconRotate, IconTrash } from '@tabler/icons-react';
import { EVAL3_SCALE, EVAL3_TEXT_MAX, eval3ScheduleText, evalQuestionsOf } from '@/data/eval3Data';

const newId = () => `q-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

export default function Eval3QuestionsEditor({ cls, onChange, error }) {
  const list = cls.evalQuestions || evalQuestionsOf(cls);
  const set = (next) => onChange({ evalQuestions: next });
  return (
    <Box id="field-evalQuestions" p="md" sx={{ border: `1px solid ${error ? '#fa5252' : '#E4E8EE'}`, borderRadius: 12 }}>
      <Group position="apart" mb={4}>
        <Group spacing={8}>
          <Text size="sm" weight={700}>
            Pernyataan Evaluasi Level 3
          </Text>
          <Badge size="sm" color={cls.evalQuestions ? 'blue' : 'gray'} variant="light" sx={{ textTransform: 'none' }}>
            {cls.evalQuestions ? 'Disesuaikan' : 'Bawaan'}
          </Badge>
        </Group>
        {cls.evalQuestions && (
          <Button size="xs" variant="subtle" leftIcon={<IconRotate size={14} />} onClick={() => set(null)}>
            Kembali ke bawaan
          </Button>
        )}
      </Group>
      <Text size="xs" color="dimmed">
        Dijawab atasan dengan skala {EVAL3_SCALE[0].label} sampai {EVAL3_SCALE[4].label}. Sama untuk semua tahap supaya hasilnya bisa dibandingkan.
      </Text>
      {cls.evalStages && cls.evalPeriod && (
        <Text size="xs" mt={4} weight={600}>
          {eval3ScheduleText(cls.evalStages, cls.evalPeriod)}
        </Text>
      )}
      <Stack spacing={8} mt="sm">
        {list.map((q, i) => (
          <Group key={q.id} spacing={8} noWrap align="flex-start">
            <Text size="sm" color="dimmed" pt={8} sx={{ width: 20 }}>
              {i + 1}.
            </Text>
            <Textarea
              aria-label={`Pernyataan ${i + 1}`}
              autosize
              minRows={1}
              maxLength={EVAL3_TEXT_MAX}
              value={q.text}
              onChange={(e) => set(list.map((x) => (x.id === q.id ? { ...x, text: e.currentTarget.value } : x)))}
              error={error && !q.text.trim() ? 'Isi pernyataan ini' : null}
              sx={{ flex: 1, flexGrow: '1 !important' }}
            />
            <ActionIcon mt={4} color="red" variant="subtle" disabled={list.length <= 1} onClick={() => set(list.filter((x) => x.id !== q.id))} aria-label={`Hapus pernyataan ${i + 1}`}>
              <IconTrash size={16} />
            </ActionIcon>
          </Group>
        ))}
      </Stack>
      <Button mt="sm" size="xs" variant="light" leftIcon={<IconPlus size={14} />} onClick={() => set([...list, { id: newId(), text: '' }])}>
        Tambah pernyataan
      </Button>
      {error && (
        <Text size="xs" color="red" mt={6}>
          Minimal satu pernyataan, dan tidak boleh ada yang kosong.
        </Text>
      )}
    </Box>
  );
}
