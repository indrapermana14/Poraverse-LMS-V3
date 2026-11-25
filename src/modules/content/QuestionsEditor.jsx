import { ActionIcon, Badge, Box, Button, Group, Paper, Radio, Select, Stack, Text, TextInput, Textarea, Tooltip } from '@mantine/core';
import { IconPlus, IconTrash, IconX } from '@tabler/icons-react';
import { uid } from '@/data/db';
import { QUESTION_TYPES, missingQuestion } from '@/data/rules';

export function newQuestion(type = 'mc') {
  return type === 'mc'
    ? { id: uid('q'), type, text: '', options: ['', '', ''], answer: null }
    : { id: uid('q'), type, text: '' };
}

// Daftar soal: pilihan ganda, essay, atau unggah file. `types` membatasi tipe
// yang boleh dipakai (kuis chapter hanya pilihan ganda).
export default function QuestionsEditor({ questions, onChange, types = ['mc', 'essay', 'upload'], showErrors }) {
  const update = (i, next) => onChange(questions.map((q, j) => (j === i ? next : q)));
  const remove = (i) => onChange(questions.filter((_, j) => j !== i));

  return (
    <Stack spacing="sm">
      {questions.length === 0 && (
        <Text size="sm" color={showErrors ? 'red' : 'dimmed'}>
          Belum ada soal. Tambahkan minimal satu soal.
        </Text>
      )}
      {questions.map((q, i) => {
        const type = q.type || 'mc';
        const missing = showErrors ? missingQuestion(q) : [];
        return (
          <Paper key={q.id} p="md" sx={{ border: `1px solid ${missing.length ? '#FDA29B' : '#E4E8EE'}`, borderRadius: 12 }}>
            <Group position="apart" mb="sm" noWrap>
              <Group spacing={8}>
                <Text weight={700} size="sm">
                  Soal {i + 1}
                </Text>
                {types.length > 1 ? (
                  <Select
                    size="xs"
                    data={types.map((t) => ({ value: t, label: QUESTION_TYPES[t] }))}
                    value={type}
                    onChange={(t) =>
                      update(i, t === 'mc' ? { ...q, type: t, options: q.options || ['', '', ''], answer: q.answer ?? null } : { id: q.id, type: t, text: q.text })
                    }
                    sx={{ width: 150, maxWidth: '100%' }}
                  />
                ) : (
                  <Badge variant="light" sx={{ textTransform: 'none' }}>
                    {QUESTION_TYPES[type]}
                  </Badge>
                )}
              </Group>
              <Tooltip label="Hapus soal" withArrow>
                <ActionIcon variant="subtle" color="red" onClick={() => remove(i)} aria-label="Hapus soal">
                  <IconTrash size={16} />
                </ActionIcon>
              </Tooltip>
            </Group>
            <Textarea
              placeholder="Tulis pertanyaan"
              autosize
              minRows={2}
              value={q.text}
              onChange={(e) => update(i, { ...q, text: e.currentTarget.value })}
              error={missing.includes('pertanyaan') ? 'Tulis pertanyaannya' : null}
            />
            {type === 'mc' && (
              <Box mt="sm">
                <Text size="xs" color="dimmed" mb={6}>
                  Pilih lingkaran di sebelah jawaban yang benar.
                </Text>
                <Radio.Group
                  value={q.answer === null || q.answer === undefined ? null : String(q.answer)}
                  onChange={(v) => update(i, { ...q, answer: Number(v) })}
                  orientation="vertical"
                  spacing={6}
                >
                  {(q.options || []).map((opt, j) => (
                    <Group key={j} spacing={8} noWrap>
                      <Radio value={String(j)} aria-label={`Jawaban benar: pilihan ${j + 1}`} />
                      <TextInput
                        size="sm"
                        placeholder={`Pilihan ${j + 1}`}
                        value={opt}
                        onChange={(e) => {
                          const v = e.currentTarget.value;
                          update(i, { ...q, options: q.options.map((o, x) => (x === j ? v : o)) });
                        }}
                        sx={{ flex: 1, flexGrow: '1 !important' }}
                      />
                      <ActionIcon
                        variant="subtle"
                        disabled={q.options.length <= 2}
                        onClick={() =>
                          update(i, {
                            ...q,
                            options: q.options.filter((_, x) => x !== j),
                            answer: q.answer === j ? null : q.answer > j ? q.answer - 1 : q.answer,
                          })
                        }
                        aria-label="Hapus pilihan"
                      >
                        <IconX size={14} />
                      </ActionIcon>
                    </Group>
                  ))}
                </Radio.Group>
                <Button
                  size="xs"
                  variant="subtle"
                  mt={6}
                  leftIcon={<IconPlus size={14} />}
                  onClick={() => update(i, { ...q, options: [...(q.options || []), ''] })}
                >
                  Tambah pilihan
                </Button>
                {missing.filter((m) => m !== 'pertanyaan').length > 0 && (
                  <Text size="xs" color="red" mt={4}>
                    Lengkapi: {missing.filter((m) => m !== 'pertanyaan').join(', ')}
                  </Text>
                )}
              </Box>
            )}
            {type === 'essay' && (
              <Text size="xs" color="dimmed" mt="sm">
                Peserta menjawab dengan teks. Jawaban dihitung “dikerjakan”, tidak dinilai otomatis.
              </Text>
            )}
            {type === 'upload' && (
              <Text size="xs" color="dimmed" mt="sm">
                Peserta mengunggah berkas PDF, JPG, atau PNG. Dihitung “dikerjakan”, tidak dinilai otomatis.
              </Text>
            )}
          </Paper>
        );
      })}
      <Group spacing="xs">
        {types.map((t) => (
          <Button key={t} size="xs" variant="default" leftIcon={<IconPlus size={14} />} onClick={() => onChange([...questions, newQuestion(t)])}>
            {types.length > 1 ? QUESTION_TYPES[t] : 'Tambah soal'}
          </Button>
        ))}
      </Group>
    </Stack>
  );
}
