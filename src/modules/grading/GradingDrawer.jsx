// Lembar penilaian satu jawaban: semua soal dan jawabannya, poin per soal
// essay/unggah berkas, catatan untuk peserta, dan nama trainer penilai.
// Satu tombol simpan (tanpa draf); nilai bisa diubah lagi dan riwayatnya dicatat.
import { useState } from 'react';
import { Alert, Badge, Box, Button, Divider, Drawer, Group, NumberInput, Paper, Select, Stack, Text, Textarea, ThemeIcon } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconCheck, IconFile, IconHistory, IconPencil } from '@tabler/icons-react';
import { useGradeSubmission, useGradingDetail } from '@/data/gradingHooks';
import { SELF_GRADER } from '@/data/gradingApi';
import { SUBMISSION_STATUS } from '@/data/gradingData';
import { formatDateTime } from '@/data/format';
import { InfoRow, PageLoader, SectionLabel } from '@/components/ui';
import { openAnswerFile } from './answerFiles';

const TYPE_LABEL = { mc: 'Pilihan ganda', checkbox: 'Pilihan lebih dari satu', essay: 'Essay', upload: 'Unggah berkas' };
const NOTE_MAX = 500;

function AutoAnswer({ q }) {
  const picked = q.type === 'checkbox' ? q.answer || [] : q.answer === null ? [] : [q.answer];
  if (!picked.length) return <Text size="sm" color="dimmed">Tidak dijawab</Text>;
  return (
    <Stack spacing={2}>
      {picked.map((i) => (
        <Text key={i} size="sm">
          {q.options?.[i] || '-'}
        </Text>
      ))}
    </Stack>
  );
}

function ManualAnswer({ q }) {
  if (!q.answered) return <Text size="sm" color="dimmed">Tidak dijawab{q.required ? '' : ' (soal tidak wajib)'}</Text>;
  if (q.type === 'essay') {
    return (
      <Text size="sm" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
        {q.answer}
      </Text>
    );
  }
  const open = async () => {
    const ok = await openAnswerFile(q.file);
    if (!ok) showNotification({ color: 'yellow', title: 'Berkas tidak bisa dibuka di sini', message: 'Prototype belum memakai server: berkas hanya tersimpan di browser tempat peserta mengunggahnya. Nama berkasnya tetap tercatat.' });
  };
  return (
    <Group spacing="sm" noWrap>
      <ThemeIcon variant="light" color="gray" size={32} radius="md">
        <IconFile size={16} />
      </ThemeIcon>
      <Text size="sm" sx={{ overflowWrap: 'anywhere', flex: 1, flexGrow: '1 !important' }}>
        {q.answer}
      </Text>
      <Button size="xs" variant="default" onClick={open}>
        Buka berkas
      </Button>
    </Group>
  );
}

function Sheet({ data, onClose }) {
  const save = useGradeSubmission();
  const graded = data.status === 'GRADED';
  const manualQs = data.questions.filter((q) => q.manual);
  const [points, setPoints] = useState(() => Object.fromEntries(manualQs.map((q) => [q.id, graded ? q.points : q.answered ? '' : 0])));
  const [note, setNote] = useState(data.note || '');
  const [trainerId, setTrainerId] = useState(data.trainerId || (graded && data.trainers.length ? SELF_GRADER : null));
  const [showErrors, setShowErrors] = useState(false);

  const filled = (q) => points[q.id] !== '' && points[q.id] !== undefined && points[q.id] !== null;
  const missing = manualQs.filter((q) => !filled(q));
  const manualGot = manualQs.reduce((s, q) => s + (filled(q) ? Number(points[q.id]) : 0), 0);
  const final = data.maxPoints ? Math.round(Math.max(0, Math.min(100, ((data.autoPoints + manualGot) / data.maxPoints) * 100))) : 100;
  const passed = data.decides ? final >= data.passingGrade : null;
  const needTrainer = data.trainers.length > 0 && !trainerId;
  const trainerOptions = [...data.trainers.map((t) => ({ value: t.id, label: t.name })), { value: SELF_GRADER, label: 'Dinilai langsung oleh saya (tanpa trainer)' }];

  const submit = () => {
    if (missing.length || needTrainer) {
      setShowErrors(true);
      return;
    }
    save.mutate({ id: data.id, points, note, trainerId }, { onSuccess: onClose });
  };

  return (
    <Stack spacing="md">
      <Box>
        <Group position="apart" align="flex-start" noWrap spacing="sm">
          <Box sx={{ minWidth: 0 }}>
            <Text weight={700} size="lg">
              {data.userName}
            </Text>
            <Text size="sm" color="dimmed">
              NIPP {data.nipp}
              {data.org ? ` · ${data.org}` : ''}
            </Text>
          </Box>
          <Badge color={SUBMISSION_STATUS[data.status].color} variant="light" radius="sm" sx={{ textTransform: 'none', flexShrink: 0 }}>
            {SUBMISSION_STATUS[data.status].label}
          </Badge>
        </Group>
        <Box mt="sm">
          <InfoRow label="Kursus">{data.courseTitle}</InfoRow>
          <InfoRow label="Kelas">{data.className}</InfoRow>
          <InfoRow label="Tes">
            {data.testLabel}
            {data.test === 'postTest' ? ` · percobaan ke-${data.attempt} dari ${data.maxAttempts}` : ''}
          </InfoRow>
          <InfoRow label="Dikirim">{formatDateTime(data.at)}</InfoRow>
        </Box>
      </Box>

      <Divider />
      <Box>
        <SectionLabel>Jawaban peserta</SectionLabel>
        <Stack spacing="sm">
          {data.questions.map((q) => {
            const bad = showErrors && q.manual && !filled(q);
            return (
              <Paper key={q.id} p="md" sx={{ border: `1px solid ${bad ? '#FDA29B' : q.manual ? '#B9D6F2' : '#E4E8EE'}`, borderRadius: 12, background: q.manual ? '#F7FBFF' : '#fff' }}>
                <Group position="apart" align="flex-start" noWrap spacing="sm">
                  <Text size="sm" weight={600}>
                    {q.no}. {q.text}
                  </Text>
                  {!q.manual && (
                    <Badge color="gray" variant="light" radius="sm" sx={{ textTransform: 'none', flexShrink: 0 }}>
                      {q.points} dari {q.max} poin
                    </Badge>
                  )}
                </Group>
                <Text size="xs" color="dimmed" mt={4} mb={6}>
                  {TYPE_LABEL[q.type]}
                  {q.manual ? '' : ' · dinilai otomatis'}
                </Text>
                {q.manual ? <ManualAnswer q={q} /> : <AutoAnswer q={q} />}
                {q.manual && (
                  <Group spacing="sm" mt="md" align="flex-end">
                    <NumberInput
                      label="Poin untuk jawaban ini"
                      aria-label={`Poin soal ${q.no}`}
                      placeholder="0"
                      min={0}
                      max={q.max}
                      step={1}
                      precision={Number.isInteger(q.max) ? 0 : 1}
                      value={points[q.id] === '' || points[q.id] === undefined ? undefined : points[q.id]}
                      onChange={(v) => setPoints((p) => ({ ...p, [q.id]: v === undefined || v === '' ? '' : Math.max(0, Math.min(q.max, v)) }))}
                      error={bad ? 'Isi poin' : null}
                      sx={{ width: 190 }}
                    />
                    <Text size="sm" color="dimmed" pb={8}>
                      dari {q.max} poin
                    </Text>
                  </Group>
                )}
              </Paper>
            );
          })}
        </Stack>
      </Box>

      <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
        <SectionLabel>Hitungan nilai</SectionLabel>
        <InfoRow label="Soal pilihan (otomatis)">
          {data.autoPoints} dari {data.maxPoints - data.manualMax} poin
        </InfoRow>
        <InfoRow label="Essay dan unggah berkas">
          {missing.length ? `${missing.length} soal belum diberi poin` : `${manualGot} dari ${data.manualMax} poin`}
        </InfoRow>
        <Divider my={6} />
        <Group position="apart" noWrap>
          <Text size="sm" weight={600}>
            Nilai akhir
          </Text>
          <Group spacing={8} noWrap>
            <Text weight={800} sx={{ fontSize: 22 }}>
              {missing.length ? '-' : final}
            </Text>
            {!missing.length && passed !== null && (
              <Badge color={passed ? 'teal' : 'red'} variant="light" radius="sm" sx={{ textTransform: 'none' }}>
                {passed ? 'Lulus' : 'Belum lulus'} · batas {data.passingGrade}
              </Badge>
            )}
          </Group>
        </Group>
        {!data.decides && (
          <Text size="xs" color="dimmed" mt={4}>
            Pre-test kelas ini tidak menentukan kelulusan.
          </Text>
        )}
      </Paper>

      {data.trainers.length > 0 ? (
        <Select
          label="Trainer penilai"
          description="Trainer belum punya akun sendiri. Pilih trainer kelas yang memberi nilai ini."
          placeholder="Pilih trainer"
          data={trainerOptions}
          value={trainerId}
          onChange={setTrainerId}
          error={showErrors && needTrainer ? 'Pilih trainer penilai' : null}
          withinPortal
          withAsterisk
        />
      ) : (
        <Alert color="gray">Kelas ini belum punya trainer, jadi nilai dicatat atas nama Anda.</Alert>
      )}
      <Textarea
        label="Catatan untuk peserta (opsional)"
        description="Tampil di ruang belajar peserta bersama nilainya."
        placeholder="Contoh: jawaban sudah tepat, lengkapi dengan jadwal pelaksanaan."
        autosize
        minRows={3}
        maxLength={NOTE_MAX}
        value={note}
        onChange={(e) => setNote(e.currentTarget.value)}
      />

      {showErrors && (missing.length > 0 || needTrainer) && (
        <Text size="sm" color="red">
          {missing.length ? `Isi poin untuk soal ${missing.map((q) => q.no).join(', ')}.` : ''} {needTrainer ? 'Pilih trainer penilai.' : ''}
        </Text>
      )}
      <Group position="apart" spacing="sm">
        <Text size="xs" color="dimmed" sx={{ flex: 1, flexGrow: '1 !important', minWidth: 200 }}>
          {graded ? 'Perubahan nilai dicatat di riwayat dan peserta diberi tahu.' : 'Setelah disimpan, peserta langsung diberi tahu. Nilai masih bisa diubah nanti.'}
        </Text>
        <Group spacing="sm">
          <Button variant="default" onClick={onClose}>
            Tutup
          </Button>
          <Button leftIcon={graded ? <IconPencil size={16} /> : <IconCheck size={16} />} loading={save.isLoading} onClick={submit}>
            {graded ? 'Simpan perubahan nilai' : 'Simpan nilai'}
          </Button>
        </Group>
      </Group>

      {data.history.length > 0 && (
        <Box>
          <Divider mb="md" />
          <SectionLabel>
            <Group spacing={6}>
              <IconHistory size={14} /> Riwayat nilai
            </Group>
          </SectionLabel>
          <Stack spacing={8}>
            {data.history.map((h, i) => (
              <Box key={i}>
                <Text size="sm">
                  {h.from === null || h.from === undefined ? `Dinilai ${h.to}` : `Nilai diubah dari ${h.from} menjadi ${h.to}`}
                  {h.trainerName ? ` · trainer ${h.trainerName}` : ''}
                </Text>
                <Text size="xs" color="dimmed">
                  {formatDateTime(h.at)} · {h.by}
                  {h.role ? ` (${h.role})` : ''}
                </Text>
              </Box>
            ))}
          </Stack>
        </Box>
      )}
    </Stack>
  );
}

export default function GradingDrawer({ id, onClose }) {
  // Lembar dibuat ulang (key) tiap jawaban atau nilai tersimpan berganti supaya isian awalnya ikut segar.
  const { data, isLoading, error } = useGradingDetail(id);
  return (
    <Drawer
      opened={!!id}
      onClose={onClose}
      position="right"
      size="min(760px, 100vw)"
      padding="lg"
      title={<Text weight={700}>{data?.status === 'GRADED' ? 'Lihat atau ubah nilai' : 'Nilai jawaban'}</Text>}
      styles={{ drawer: { overflowY: 'auto' } }}
    >
      {!id ? null : error ? (
        <Alert color="red">{error.userMessage || 'Jawaban tidak ditemukan.'}</Alert>
      ) : isLoading || !data || data.id !== id ? (
        <PageLoader />
      ) : (
        <Sheet key={`${data.id}-${data.gradedAt || 'baru'}`} data={data} onClose={onClose} />
      )}
    </Drawer>
  );
}
