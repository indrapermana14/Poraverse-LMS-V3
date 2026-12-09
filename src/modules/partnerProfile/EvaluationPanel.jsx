// Evaluasi mitra: ringkasan 12 bulan terakhir, riwayat per periode, dan form
// 11 pertanyaan. Admin Corpu menilai Vendor; Vendor menilai Subcon miliknya.
import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Box, Button, Chip, Collapse, Group, Modal, Progress, Rating, Select, SimpleGrid, Stack, Text, Textarea, UnstyledButton } from '@mantine/core';
import { IconChevronDown, IconChevronUp, IconClipboardCheck, IconInfoCircle, IconPencil } from '@tabler/icons-react';
import { useSavePartnerEvaluation } from '@/data/partnerProfileHooks';
import { EVAL_COUNT, EVAL_MONTHS, EVAL_SCALE, EVAL_SECTIONS, PROFILE_LIMIT, evalPeriods } from '@/data/partnerProfileApi';
import { formatDate } from '@/data/format';
import { EmptyState, SectionLabel, Surface } from '@/components/ui';

export const score = (n) => (n === null || n === undefined ? '–' : n.toFixed(1).replace('.', ','));
const tone = (n) => (n === null || n === undefined ? 'gray' : n >= 4 ? 'teal' : n >= 3 ? 'yellow' : 'red');
const scaleLabel = (value) => EVAL_SCALE.find((s) => s.value === value)?.label || '-';

// Nomor urut pertanyaan pertama tiap bagian.
const OFFSETS = EVAL_SECTIONS.reduce((acc, s, i) => [...acc, i === 0 ? 0 : acc[i - 1] + EVAL_SECTIONS[i - 1].questions.length], []);

export function EvaluationForm({ opened, onClose, kind, data, initialPeriod }) {
  const save = useSavePartnerEvaluation();
  const periods = useMemo(() => evalPeriods().filter((p) => !data.partner.addedAt || p.value >= data.partner.addedAt.slice(0, 7)), [data.partner.addedAt]);
  const [period, setPeriod] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [note, setNote] = useState('');
  const [tried, setTried] = useState(false);

  const mineOf = (p) => data.evaluation.history.find((h) => h.mine && h.period === p) || null;
  const load = (p) => {
    const mine = mineOf(p);
    setPeriod(p);
    setAnswers(mine ? [...mine.answers] : Array(EVAL_COUNT).fill(null));
    setNote(mine?.note || '');
    setTried(false);
  };
  useEffect(() => {
    if (opened) load(initialPeriod || periods[0]?.value || null);
  }, [opened, initialPeriod]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!opened) return null;
  const existing = mineOf(period);
  const answered = answers.filter(Boolean).length;
  const complete = answered === EVAL_COUNT;
  const label = kind === 'vendor' ? 'Vendor' : 'Subcon';

  const submit = () => {
    setTried(true);
    if (!complete || !period) return;
    save.mutate({ kind, id: data.partner.id, period, answers, note }, { onSuccess: onClose });
  };

  return (
    <Modal opened onClose={onClose} centered size={780} zIndex={300} closeOnClickOutside={false} title={<Text weight={700}>Evaluasi {label}: {data.partner.name}</Text>}>
      <Stack spacing="lg">
        <Select
          label="Periode evaluasi"
          description="Satu evaluasi per bulan. Bulan yang sudah Anda nilai bisa diperbarui."
          data={periods.map((p) => ({ value: p.value, label: mineOf(p.value) ? `${p.label} (sudah dinilai)` : p.label }))}
          value={period}
          onChange={load}
          withinPortal
          zIndex={400}
          sx={{ maxWidth: 320 }}
        />
        {existing && (
          <Alert color="blue" icon={<IconInfoCircle size={18} />} radius="md">
            Anda sudah menilai periode ini pada {formatDate(existing.updatedAt)}. Menyimpan akan mengganti jawaban sebelumnya.
          </Alert>
        )}

        {EVAL_SECTIONS.map((section, si) => (
          <Box key={section.key}>
            <SectionLabel>{section.label}</SectionLabel>
            <Stack spacing="md">
              {section.questions.map((question, qi) => {
                const index = OFFSETS[si] + qi;
                const missing = tried && !answers[index];
                return (
                  <Box key={question} sx={{ padding: 14, borderRadius: 12, border: `1px solid ${missing ? '#F2C0C0' : '#E4E8EE'}`, background: missing ? '#FFF5F5' : '#fff' }}>
                    <Text size="sm" weight={600} mb={10}>
                      {index + 1}. {question}
                    </Text>
                    <Chip.Group
                      value={answers[index] ? String(answers[index]) : null}
                      onChange={(value) => setAnswers((list) => list.map((a, i) => (i === index ? Number(value) : a)))}
                      spacing={8}
                    >
                      {EVAL_SCALE.map((s) => (
                        <Chip key={s.value} value={String(s.value)} variant="filled" size="sm" aria-label={`${question}: ${s.label}`}>
                          {s.label}
                        </Chip>
                      ))}
                    </Chip.Group>
                    {missing && (
                      <Text size="xs" color="red" mt={8}>
                        Pilih salah satu jawaban.
                      </Text>
                    )}
                  </Box>
                );
              })}
            </Stack>
          </Box>
        ))}

        <Textarea
          label="Catatan untuk mitra (opsional)"
          description={`Ditampilkan ke ${label} bersama nilainya. ${note.length}/${PROFILE_LIMIT.note} huruf.`}
          placeholder="Contoh: Laporan kelas tepat waktu, tagihan perlu dilampiri rekap kehadiran."
          autosize
          minRows={3}
          maxRows={8}
          maxLength={PROFILE_LIMIT.note}
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
        />

        <Group position="apart" align="center">
          <Text size="sm" color={tried && !complete ? 'red' : 'dimmed'} weight={500}>
            {answered} dari {EVAL_COUNT} pertanyaan terjawab
          </Text>
          <Group spacing="sm">
            <Button variant="default" onClick={onClose} disabled={save.isLoading}>
              Batal
            </Button>
            <Button onClick={submit} loading={save.isLoading}>
              {existing ? 'Simpan perubahan' : 'Simpan evaluasi'}
            </Button>
          </Group>
        </Group>
      </Stack>
    </Modal>
  );
}

function HistoryItem({ item, canEdit, onEdit }) {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ border: '1px solid #E4E8EE', borderRadius: 14, padding: 16 }}>
      <Group position="apart" align="flex-start" spacing="md">
        <Box sx={{ minWidth: 0 }}>
          <Text weight={700}>{item.periodLabel}</Text>
          <Text size="sm" color="dimmed">
            Dinilai {item.evaluatorName} · {item.evaluatorRole} · {formatDate(item.updatedAt)}
          </Text>
        </Box>
        <Group spacing="xs">
          <Badge size="lg" color={tone(item.avg)} variant="light" sx={{ textTransform: 'none' }}>
            {score(item.avg)} dari 5
          </Badge>
          {canEdit && item.mine && (
            <Button size="xs" variant="default" leftIcon={<IconPencil size={14} />} onClick={() => onEdit(item.period)}>
              Ubah
            </Button>
          )}
        </Group>
      </Group>
      <SimpleGrid cols={4} spacing="sm" mt="sm" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
        {EVAL_SECTIONS.map((s, i) => (
          <Box key={s.key}>
            <Text size="xs" color="dimmed">
              {s.short}
            </Text>
            <Text size="sm" weight={600}>
              {score(item.sections[i])}
            </Text>
          </Box>
        ))}
      </SimpleGrid>
      {item.note && (
        <Box mt="sm" sx={{ background: '#F8FAFC', borderRadius: 10, padding: '10px 12px' }}>
          <Text size="xs" color="dimmed" weight={600}>
            Catatan penilai
          </Text>
          <Text size="sm" sx={{ whiteSpace: 'pre-wrap' }}>
            {item.note}
          </Text>
        </Box>
      )}
      <UnstyledButton mt="sm" onClick={() => setOpen((x) => !x)} aria-expanded={open} sx={(t) => ({ color: t.colors.pelindo[7], fontSize: 13, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4 })}>
        {open ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />}
        {open ? 'Sembunyikan jawaban' : 'Lihat jawaban per pertanyaan'}
      </UnstyledButton>
      <Collapse in={open}>
        <Stack spacing={14} mt="sm">
          {EVAL_SECTIONS.map((s, si) => (
            <Box key={s.key}>
              <Text size="xs" weight={700} color="dimmed" mb={4}>
                {s.label}
              </Text>
              <Stack spacing={4}>
                {s.questions.map((q, qi) => {
                  const a = item.answers[OFFSETS[si] + qi];
                  return (
                    <Group key={q} position="apart" noWrap align="flex-start" spacing="md">
                      <Text size="sm">{q}</Text>
                      <Text size="sm" weight={600} sx={{ flexShrink: 0 }}>
                        {a} · {scaleLabel(a)}
                      </Text>
                    </Group>
                  );
                })}
              </Stack>
            </Box>
          ))}
        </Stack>
      </Collapse>
    </Box>
  );
}

export default function EvaluationPanel({ kind, data, onEvaluate }) {
  const { evaluation, can, evaluatorLabel } = data;
  const label = kind === 'vendor' ? 'Vendor' : 'Subcon';
  // Hanya periode yang masih terbuka (12 bulan terakhir) yang bisa diperbarui.
  const open = evalPeriods().map((p) => p.value);
  const evaluateButton = can.evaluate && (
    <Button leftIcon={<IconClipboardCheck size={18} />} onClick={() => onEvaluate(null)}>
      Beri evaluasi
    </Button>
  );

  return (
    <Stack spacing="lg">
      <Surface>
        <Group position="apart" align="flex-start" spacing="md" mb="md">
          <Box>
            <Text weight={700} size="lg">
              Evaluasi dari {evaluatorLabel}
            </Text>
            <Text size="sm" color="dimmed">
              Nilai rata-rata {EVAL_MONTHS} bulan terakhir, skala 1 sampai 5. Terpisah dari penilaian peserta.
            </Text>
          </Box>
          {evaluateButton}
        </Group>
        {evaluation.count === 0 ? (
          <Text size="sm" color="dimmed">
            Belum ada evaluasi dalam {EVAL_MONTHS} bulan terakhir.
          </Text>
        ) : (
          <SimpleGrid cols={2} spacing="xl" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <Box>
              <Group spacing="sm" align="baseline">
                <Text sx={{ fontSize: 40, fontWeight: 700, lineHeight: 1 }}>{score(evaluation.avg)}</Text>
                <Text color="dimmed">dari 5</Text>
              </Group>
              <Rating value={evaluation.avg} fractions={10} readOnly mt={8} />
              <Text size="sm" color="dimmed" mt={8}>
                Dari {evaluation.count} evaluasi
              </Text>
            </Box>
            <Stack spacing={12}>
              {evaluation.sections.map((s) => (
                <Box key={s.key}>
                  <Group position="apart" mb={4}>
                    <Text size="sm">{s.label}</Text>
                    <Text size="sm" weight={600}>
                      {score(s.avg)}
                    </Text>
                  </Group>
                  <Progress value={((s.avg || 0) / 5) * 100} color={tone(s.avg)} size="md" radius="xl" aria-label={`${s.label}: ${score(s.avg)} dari 5`} />
                </Box>
              ))}
            </Stack>
          </SimpleGrid>
        )}
      </Surface>

      <Surface>
        <Text weight={700} mb={4}>
          Riwayat evaluasi
        </Text>
        <Text size="sm" color="dimmed" mb="md">
          Satu evaluasi per penilai per bulan. Evaluasi lama tetap tersimpan.
        </Text>
        {evaluation.history.length === 0 ? (
          <EmptyState
            icon={<IconClipboardCheck size={24} />}
            title="Belum ada evaluasi"
            body={can.evaluate ? `Nilai kinerja ${label} ini lewat 11 pertanyaan singkat.` : `${evaluatorLabel} belum mengisi evaluasi.`}
            action={evaluateButton || undefined}
          />
        ) : (
          <Stack spacing="sm">
            {evaluation.history.map((item) => (
              <HistoryItem key={item.id} item={item} canEdit={can.evaluate && open.includes(item.period)} onEdit={onEvaluate} />
            ))}
          </Stack>
        )}
      </Surface>
    </Stack>
  );
}
