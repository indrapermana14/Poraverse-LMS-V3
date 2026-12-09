import { useState } from 'react';
import { ActionIcon, Badge, Box, Button, Checkbox, Group, NumberInput, Paper, Radio, Select, Stack, Text, TextInput, Textarea, Tooltip } from '@mantine/core';
import { IconCopy, IconFileImport, IconPlus, IconTrash, IconX } from '@tabler/icons-react';
import { uid } from '@/data/db';
import { QUESTION_TYPES, missingQuestion, missingTestQuestion, testQuestion } from '@/data/rules';
import { hasOptions, isRequired, maxPoints, optionPoints } from '@/data/eval3Data';
import { PointInput } from '@/modules/eval3/Eval3QuestionsEditor';
import ImportDialog from './ImportDialog';
import { cloneQuestion } from './contentImport';

export function newQuestion(type = 'mc', scoring = false) {
  if (!scoring) return type === 'mc' ? { id: uid('q'), type, text: '', options: ['', '', ''], answer: null } : { id: uid('q'), type, text: '' };
  const base = { id: uid('q'), type, text: '', required: true };
  if (hasOptions(type)) return { ...base, options: ['', '', ''], points: [0, 0, 0], ...(type === 'checkbox' ? { minSelect: 1, maxSelect: 3 } : {}) };
  return { ...base, points: 0 };
}

// Daftar soal. Kuis chapter (`scoring` mati): pilihan ganda dengan satu jawaban benar.
// Pre/post-test (`scoring`): tipe soal, wajib diisi, poin per pilihan, batas pilihan.
export default function QuestionsEditor({ questions, onChange, types, showErrors, scoring = false }) {
  const allowed = types || (scoring ? ['mc', 'checkbox', 'essay', 'upload'] : ['mc', 'essay', 'upload']);
  const update = (i, next) => onChange(questions.map((q, j) => (j === i ? next : q)));
  const remove = (i) => onChange(questions.filter((_, j) => j !== i));
  // Salinan soal diletakkan tepat di bawah soal aslinya.
  const duplicate = (i) => onChange([...questions.slice(0, i + 1), cloneQuestion(questions[i]), ...questions.slice(i + 1)]);
  const [importing, setImporting] = useState(false);
  const total = scoring ? questions.reduce((s, q) => s + maxPoints(testQuestion(q)), 0) : 0;

  return (
    <Stack spacing="sm">
      {scoring && (
        <Text size="xs" color="dimmed">
          Nilai tes = poin yang didapat ÷ poin maksimal × 100. Jawaban benar adalah pilihan yang diberi poin. Poin maksimal tes ini: <b>{total}</b>.
        </Text>
      )}
      {questions.length === 0 && (
        <Text size="sm" color={showErrors ? 'red' : 'dimmed'}>
          Belum ada soal. Tambahkan minimal satu soal.
        </Text>
      )}
      {questions.map((raw, i) => {
        const q = scoring ? testQuestion(raw) : raw;
        const type = q.type || 'mc';
        const missing = showErrors ? (scoring ? missingTestQuestion(raw) : missingQuestion(raw)) : [];
        const pts = scoring ? optionPoints(q) : [];
        const setPoint = (j, v) => update(i, { ...q, points: pts.map((p, x) => (x === j ? v : p)) });
        const filled = (q.options || []).filter((o) => o && o.trim()).length;
        const changeType = (t) => {
          if (scoring) return update(i, { ...newQuestion(t, true), id: q.id, text: q.text, required: isRequired(q) });
          return update(i, t === 'mc' ? { ...q, type: t, options: q.options || ['', '', ''], answer: q.answer ?? null } : { id: q.id, type: t, text: q.text });
        };
        return (
          <Paper key={q.id} p="md" sx={{ border: `1px solid ${missing.length ? '#FDA29B' : '#E4E8EE'}`, borderRadius: 12 }}>
            {/* Di ponsel tombol Wajib dan hapus turun ke baris sendiri supaya tidak keluar kartu. */}
            <Group position="apart" mb="sm" sx={{ '@media (min-width: 769px)': { flexWrap: 'nowrap' } }}>
              <Group spacing={8}>
                <Text weight={700} size="sm">
                  Soal {i + 1}
                </Text>
                {allowed.length > 1 ? (
                  <Select size="xs" aria-label={`Tipe soal ${i + 1}`} data={allowed.map((t) => ({ value: t, label: QUESTION_TYPES[t] }))} value={type} onChange={changeType} withinPortal zIndex={400} sx={{ width: 200, maxWidth: '100%' }} />
                ) : (
                  <Badge variant="light" sx={{ textTransform: 'none' }}>
                    {QUESTION_TYPES[type]}
                  </Badge>
                )}
                {scoring && (
                  <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
                    Maks {maxPoints(q)} poin
                  </Badge>
                )}
              </Group>
              <Group spacing="sm" noWrap>
                {scoring && <Checkbox size="xs" label="Wajib diisi" checked={isRequired(q)} onChange={(e) => update(i, { ...q, required: e.currentTarget.checked })} />}
                <Tooltip label="Duplikat soal" withArrow>
                  <ActionIcon variant="subtle" onClick={() => duplicate(i)} aria-label={`Duplikat soal ${i + 1}`}>
                    <IconCopy size={16} />
                  </ActionIcon>
                </Tooltip>
                <Tooltip label="Hapus soal" withArrow>
                  <ActionIcon variant="subtle" color="red" onClick={() => remove(i)} aria-label="Hapus soal">
                    <IconTrash size={16} />
                  </ActionIcon>
                </Tooltip>
              </Group>
            </Group>
            <Textarea
              placeholder="Tulis pertanyaan"
              autosize
              minRows={2}
              value={q.text}
              onChange={(e) => update(i, { ...q, text: e.currentTarget.value })}
              error={missing.includes('pertanyaan') ? 'Tulis pertanyaannya' : null}
            />
            {scoring && hasOptions(type) && (
              <Box mt="sm">
                <Text size="xs" color="dimmed" mb={6}>
                  {type === 'mc' ? 'Tulis pilihan dan poinnya. Peserta memilih satu.' : 'Tulis pilihan dan poinnya. Peserta boleh mencentang lebih dari satu; poinnya dijumlahkan.'}
                </Text>
                <Stack spacing={6}>
                  {(q.options || []).map((opt, j) => (
                    <Group key={j} spacing={8} noWrap>
                      {type === 'mc' ? <Radio disabled checked={false} readOnly aria-hidden /> : <Checkbox disabled checked={false} readOnly aria-hidden />}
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
                      <PointInput label={`Poin pilihan ${j + 1}`} value={pts[j]} onChange={(v) => setPoint(j, v)} />
                      <ActionIcon
                        variant="subtle"
                        disabled={q.options.length <= 2}
                        onClick={() => update(i, { ...q, options: q.options.filter((_, x) => x !== j), points: pts.filter((_, x) => x !== j) })}
                        aria-label="Hapus pilihan"
                      >
                        <IconX size={14} />
                      </ActionIcon>
                    </Group>
                  ))}
                </Stack>
                <Button size="xs" variant="subtle" mt={6} leftIcon={<IconPlus size={14} />} onClick={() => update(i, { ...q, options: [...(q.options || []), ''], points: [...pts, 0] })}>
                  Tambah pilihan
                </Button>
                {type === 'checkbox' && (
                  <Group spacing="md" mt="xs" align="flex-end">
                    <NumberInput size="xs" label="Minimal dipilih" min={1} max={filled || 1} value={q.minSelect ?? 1} onChange={(v) => update(i, { ...q, minSelect: v ?? 1 })} sx={{ width: 130 }} />
                    <NumberInput size="xs" label="Maksimal dipilih" min={1} max={filled || 1} value={q.maxSelect ?? filled} onChange={(v) => update(i, { ...q, maxSelect: v ?? filled })} sx={{ width: 130 }} />
                    <Text size="xs" color="dimmed" pb={6}>
                      dari {filled} pilihan terisi
                    </Text>
                  </Group>
                )}
                {missing.filter((m) => m !== 'pertanyaan').length > 0 && (
                  <Text size="xs" color="red" mt={4}>
                    Lengkapi: {missing.filter((m) => m !== 'pertanyaan').join(', ')}
                  </Text>
                )}
              </Box>
            )}
            {!scoring && type === 'mc' && (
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
                <Button size="xs" variant="subtle" mt={6} leftIcon={<IconPlus size={14} />} onClick={() => update(i, { ...q, options: [...(q.options || []), ''] })}>
                  Tambah pilihan
                </Button>
                {missing.filter((m) => m !== 'pertanyaan').length > 0 && (
                  <Text size="xs" color="red" mt={4}>
                    Lengkapi: {missing.filter((m) => m !== 'pertanyaan').join(', ')}
                  </Text>
                )}
              </Box>
            )}
            {(type === 'essay' || type === 'upload') && (
              <Group spacing="sm" mt="sm" noWrap>
                <Text size="xs" color="dimmed" sx={{ flex: 1, flexGrow: '1 !important' }}>
                  {type === 'essay' ? 'Peserta menjawab dengan teks.' : 'Peserta mengunggah berkas PDF, JPG, atau PNG.'}{' '}
                  {scoring ? 'Dinilai Vendor atau Admin Corpu setelah peserta mengirim jawaban.' : 'Dihitung “dikerjakan”, tidak dinilai otomatis.'}
                </Text>
                {scoring && <PointInput label="Poin maksimal" value={Number(q.points) || 0} onChange={(v) => update(i, { ...q, points: v })} />}
              </Group>
            )}
          </Paper>
        );
      })}
      <Group spacing="xs">
        {allowed.map((t) => (
          <Button key={t} size="xs" variant="default" leftIcon={<IconPlus size={14} />} onClick={() => onChange([...questions, newQuestion(t, scoring)])}>
            {allowed.length > 1 ? QUESTION_TYPES[t] : 'Tambah soal'}
          </Button>
        ))}
        <Button size="xs" variant="subtle" leftIcon={<IconFileImport size={14} />} onClick={() => setImporting(true)}>
          Impor soal dari berkas
        </Button>
      </Group>
      <ImportDialog
        opened={importing}
        onClose={() => setImporting(false)}
        kind="question"
        scoring={scoring}
        allowed={allowed}
        existingCount={questions.length}
        onApply={({ values, replace }) => onChange(replace ? values : [...questions, ...values])}
      />
    </Stack>
  );
}
