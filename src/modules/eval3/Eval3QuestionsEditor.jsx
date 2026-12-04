// Pertanyaan Evaluasi Level 3 di form kelas, bentuknya sama dengan soal pre/post-test.
// null = bawaan; berlaku untuk semua tahap. Skor = poin didapat ÷ poin maksimal × 100.
import { ActionIcon, Badge, Box, Button, Checkbox, Group, NumberInput, Paper, Radio, Select, Stack, Text, TextInput, Textarea, Tooltip } from '@mantine/core';
import { IconPlus, IconRotate, IconTrash, IconX } from '@tabler/icons-react';
import {
  EVAL3_SCALE,
  EVAL3_TEXT_MAX,
  EVAL3_TYPES,
  eval3ScheduleText,
  eval3Type,
  evalQuestionsOf,
  hasOptions,
  isRequired,
  maxPoints,
  missingEval3Question,
  newEval3Question,
  optionPoints,
} from '@/data/eval3Data';

const newId = () => `q-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
const TYPES = Object.keys(EVAL3_TYPES);
const HINT = {
  essay: 'Atasan menjawab dengan teks.',
  upload: 'Atasan mengunggah berkas PDF, JPG, atau PNG.',
};

// Isian poin kecil di sebelah pilihan.
export function PointInput({ value, onChange, label = 'Poin' }) {
  return (
    <NumberInput
      size="sm"
      aria-label={label}
      min={0}
      max={100}
      value={value}
      onChange={(v) => onChange(v ?? 0)}
      rightSection={
        <Text size="xs" color="dimmed" pr={8}>
          poin
        </Text>
      }
      rightSectionWidth={44}
      hideControls
      sx={{ width: 96, flexShrink: 0 }}
    />
  );
}

export default function Eval3QuestionsEditor({ cls, onChange, error }) {
  const list = cls.evalQuestions || evalQuestionsOf(cls);
  const set = (next) => onChange({ evalQuestions: next });
  const update = (id, next) => set(list.map((x) => (x.id === id ? next : x)));
  const total = list.reduce((s, q) => s + maxPoints(q), 0);
  return (
    <Box id="field-evalQuestions" p="md" sx={{ border: `1px solid ${error ? '#fa5252' : '#E4E8EE'}`, borderRadius: 12 }}>
      <Group position="apart" mb={4}>
        <Group spacing={8}>
          <Text size="sm" weight={700}>
            Pertanyaan Evaluasi Level 3
          </Text>
          <Badge size="sm" color={cls.evalQuestions ? 'blue' : 'gray'} variant="light" sx={{ textTransform: 'none' }}>
            {cls.evalQuestions ? 'Disesuaikan' : 'Bawaan'}
          </Badge>
          <Badge size="sm" color="teal" variant="light" sx={{ textTransform: 'none' }}>
            Poin maksimal {total}
          </Badge>
        </Group>
        {cls.evalQuestions && (
          <Button size="xs" variant="subtle" leftIcon={<IconRotate size={14} />} onClick={() => set(null)}>
            Kembali ke bawaan
          </Button>
        )}
      </Group>
      <Text size="xs" color="dimmed">
        Dijawab atasan, sama untuk semua tahap supaya hasilnya bisa dibandingkan. Skor penilaian = poin yang didapat ÷ poin maksimal × 100. Soal tidak wajib yang dikosongkan tetap dihitung ke poin maksimal.
      </Text>
      {cls.evalStages && cls.evalPeriod && (
        <Text size="xs" mt={4} weight={600}>
          {eval3ScheduleText(cls.evalStages, cls.evalPeriod)}
        </Text>
      )}
      <Stack spacing="sm" mt="sm">
        {list.map((q, i) => {
          const type = eval3Type(q);
          const pts = optionPoints(q);
          const missing = error ? missingEval3Question(q) : [];
          const setPoint = (j, v) => update(q.id, { ...q, points: pts.map((p, x) => (x === j ? v : p)) });
          const filled = (q.options || []).filter((o) => o && o.trim()).length;
          return (
            <Paper key={q.id} p="md" sx={{ border: `1px solid ${missing.length ? '#FDA29B' : '#E4E8EE'}`, borderRadius: 12 }}>
              {/* Di ponsel tombol Wajib dan hapus turun ke baris sendiri supaya tidak keluar kartu. */}
              <Group position="apart" mb="sm" sx={{ '@media (min-width: 769px)': { flexWrap: 'nowrap' } }}>
                <Group spacing={8}>
                  <Text weight={700} size="sm">
                    Soal {i + 1}
                  </Text>
                  <Select
                    size="xs"
                    aria-label={`Tipe soal ${i + 1}`}
                    data={TYPES.map((t) => ({ value: t, label: EVAL3_TYPES[t] }))}
                    value={type}
                    onChange={(t) => update(q.id, { ...newEval3Question(q.id, t), text: q.text, required: isRequired(q) })}
                    withinPortal
                    zIndex={400}
                    sx={{ width: 200, maxWidth: '100%' }}
                  />
                  <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
                    Maks {maxPoints(q)} poin
                  </Badge>
                </Group>
                <Group spacing="sm" noWrap>
                  <Checkbox size="xs" label="Wajib diisi" checked={isRequired(q)} onChange={(e) => update(q.id, { ...q, required: e.currentTarget.checked })} />
                  <Tooltip label={list.length <= 1 ? 'Minimal satu soal' : 'Hapus soal'} withArrow>
                    <span>
                      <ActionIcon color="red" variant="subtle" disabled={list.length <= 1} onClick={() => set(list.filter((x) => x.id !== q.id))} aria-label={`Hapus soal ${i + 1}`}>
                        <IconTrash size={16} />
                      </ActionIcon>
                    </span>
                  </Tooltip>
                </Group>
              </Group>
              <Textarea
                aria-label={`Pertanyaan soal ${i + 1}`}
                placeholder="Tulis pertanyaan"
                autosize
                minRows={2}
                maxLength={EVAL3_TEXT_MAX}
                value={q.text}
                onChange={(e) => update(q.id, { ...q, text: e.currentTarget.value })}
                error={missing.includes('pertanyaan') ? 'Tulis pertanyaannya' : null}
              />
              {type === 'scale' && (
                <Box mt="sm">
                  <Text size="xs" color="dimmed" mb={6}>
                    Pilihan jawaban tetap; atur poin tiap pilihan.
                  </Text>
                  <Stack spacing={6}>
                    {EVAL3_SCALE.map((s, j) => (
                      <Group key={s.value} spacing={8} noWrap>
                        <Radio disabled checked={false} readOnly aria-hidden />
                        <Text size="sm" sx={{ flex: 1, flexGrow: '1 !important' }}>
                          {s.label}
                        </Text>
                        <PointInput label={`Poin ${s.label}`} value={pts[j]} onChange={(v) => setPoint(j, v)} />
                      </Group>
                    ))}
                  </Stack>
                </Box>
              )}
              {hasOptions(type) && (
                <Box mt="sm">
                  <Text size="xs" color="dimmed" mb={6}>
                    {type === 'mc' ? 'Tulis pilihan dan poinnya. Atasan memilih satu.' : 'Tulis pilihan dan poinnya. Atasan boleh mencentang lebih dari satu; poinnya dijumlahkan.'}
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
                            update(q.id, { ...q, options: q.options.map((o, x) => (x === j ? v : o)) });
                          }}
                          sx={{ flex: 1, flexGrow: '1 !important' }}
                        />
                        <PointInput label={`Poin pilihan ${j + 1}`} value={pts[j]} onChange={(v) => setPoint(j, v)} />
                        <ActionIcon
                          variant="subtle"
                          disabled={q.options.length <= 2}
                          onClick={() => update(q.id, { ...q, options: q.options.filter((_, x) => x !== j), points: pts.filter((_, x) => x !== j) })}
                          aria-label="Hapus pilihan"
                        >
                          <IconX size={14} />
                        </ActionIcon>
                      </Group>
                    ))}
                  </Stack>
                  <Button size="xs" variant="subtle" mt={6} leftIcon={<IconPlus size={14} />} onClick={() => update(q.id, { ...q, options: [...(q.options || []), ''], points: [...pts, 0] })}>
                    Tambah pilihan
                  </Button>
                  {type === 'checkbox' && (
                    <Group spacing="md" mt="xs" align="flex-end">
                      <NumberInput size="xs" label="Minimal dipilih" min={1} max={filled || 1} value={q.minSelect ?? 1} onChange={(v) => update(q.id, { ...q, minSelect: v ?? 1 })} sx={{ width: 130 }} />
                      <NumberInput size="xs" label="Maksimal dipilih" min={1} max={filled || 1} value={q.maxSelect ?? filled} onChange={(v) => update(q.id, { ...q, maxSelect: v ?? filled })} sx={{ width: 130 }} />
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
              {HINT[type] && (
                <Group spacing="sm" mt="sm" noWrap>
                  <Text size="xs" color="dimmed" sx={{ flex: 1, flexGrow: '1 !important' }}>
                    {HINT[type]} Poin diberikan bila diisi.
                  </Text>
                  <PointInput label="Poin bila diisi" value={Number(q.points) || 0} onChange={(v) => update(q.id, { ...q, points: v })} />
                </Group>
              )}
            </Paper>
          );
        })}
      </Stack>
      <Group spacing="xs" mt="sm">
        {TYPES.map((t) => (
          <Button key={t} size="xs" variant="default" leftIcon={<IconPlus size={14} />} onClick={() => set([...list, newEval3Question(newId(), t)])}>
            {EVAL3_TYPES[t]}
          </Button>
        ))}
      </Group>
      {error && (
        <Text size="xs" color="red" mt={6}>
          Minimal satu soal, setiap soal harus lengkap, dan total poin maksimal lebih dari 0.
        </Text>
      )}
    </Box>
  );
}
