// Form Evaluasi Level 3 yang diisi atasan: satu halaman, draft tersimpan otomatis.
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Checkbox, Container, Group, Modal, Progress, Stack, Text, Textarea, UnstyledButton } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconArrowLeft, IconCheck, IconCloudCheck, IconSend } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useCurrentUser, useEval3Form, useSaveEval3Draft, useSubmitEval3 } from '@/data/hooks';
import { EVAL3_SCALE, EVAL3_STATUS, eval3Answered, eval3Type, hasOptions, isRequired, selectRange } from '@/data/eval3Data';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';

export default function Eval3FormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const user = useCurrentUser();
  const { data, isLoading } = useEval3Form(id);
  const draft = useSaveEval3Draft();
  const submit = useSubmitEval3();
  const [answers, setAnswers] = useState(null);
  const [note, setNote] = useState('');
  const [show, setShow] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const saved = useRef(null);
  const [debounced] = useDebouncedValue(answers ? JSON.stringify([answers, note]) : null, 600);

  useEffect(() => {
    if (!data || answers) return;
    const a = data.draft?.answers || {};
    setAnswers(a);
    setNote(data.draft?.note || '');
    saved.current = JSON.stringify([a, data.draft?.note || '']);
  }, [data, answers]);

  const open = data && ['OPEN', 'LATE'].includes(data.status);
  useEffect(() => {
    if (!debounced || !open || debounced === saved.current || submit.isLoading || submit.isSuccess) return;
    saved.current = debounced;
    const [a, n] = JSON.parse(debounced);
    draft.mutate({ userId: user.id, id, answers: a, note: n });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced, open]);

  if (isLoading || (data && !answers)) return <PageLoader />;
  if (!data || !open) {
    return (
      <Container size={900}>
        <EmptyState
          title={data ? `Penilaian ini ${EVAL3_STATUS[data.status].label.toLowerCase()}` : 'Penilaian tidak ditemukan'}
          body={data?.status === 'UPCOMING' ? `Dibuka ${formatDate(data.openAt)}.` : 'Buka Tim Saya untuk melihat daftar penilaian.'}
          action={<Button onClick={() => navigate('/tim?tab=evaluasi')}>Ke Tim Saya</Button>}
        />
      </Container>
    );
  }
  const ok = (q) => eval3Answered(q, answers[q.id]);
  const blank = (q) => { const v = answers[q.id]; return v === undefined || v === null || v === '' || (Array.isArray(v) && !v.length); };
  // Soal wajib harus terjawab; soal tidak wajib boleh kosong, tapi bila diisi harus sah (mis. batas centang).
  const bad0 = (q) => (isRequired(q) ? !ok(q) : !blank(q) && !ok(q));
  const required = data.questions.filter(isRequired);
  const done = required.filter(ok).length;
  const total = required.length;
  const trySubmit = () => {
    setShow(true);
    const first = data.questions.find(bad0);
    if (first) document.getElementById(`soal-${first.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else setConfirm(true);
  };
  const send = () => submit.mutate({ userId: user.id, id, answers, note, submit: true }, { onSuccess: () => navigate('/tim?tab=evaluasi'), onError: () => setConfirm(false) });

  return (
    <Container size={900}>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/tim?tab=evaluasi')}>
        Tim Saya
      </Button>
      <Surface mb="lg">
        <Text size="xs" weight={700} color="dimmed" sx={{ letterSpacing: 1, textTransform: 'uppercase' }}>
          Evaluasi Level 3 · tahap {data.stage} dari {data.stages}
        </Text>
        <Text component="h1" sx={{ fontSize: 26, fontWeight: 800, margin: '4px 0 2px' }}>
          {data.person.name}
        </Text>
        <Text size="sm" color="dimmed">
          {data.person.nipp} · {data.person.org}
        </Text>
        <Text mt="sm" weight={600}>
          {data.courseTitle}
        </Text>
        <Text size="sm" color="dimmed">
          {data.className} · selesai {formatDate(data.completedAt)}
          {data.preTest !== null ? ` · pre-test ${data.preTest}` : ''}
          {data.postTest !== null ? ` · post-test ${data.postTest}` : ''}
        </Text>
        {data.goal && (
          <Text size="sm" mt="sm">
            <b>Tujuan pelatihan:</b> {data.goal}
          </Text>
        )}
      </Surface>
      <Alert color="blue" radius="md" mb="lg">
        Nilai perilaku bawahan di pekerjaan setelah pelatihan, bukan isi pelatihannya. Soal bertanda * wajib dijawab, dan penilaian tidak bisa diubah setelah dikirim.
      </Alert>
      <Stack spacing="md">
        {data.questions.map((q, i) => {
          const bad = show && bad0(q);
          const type = eval3Type(q);
          const choices = type === 'scale' ? EVAL3_SCALE : hasOptions(type) ? (q.options || []).map((o, j) => ({ value: j, label: o })).filter((o) => o.label.trim()) : null;
          const setAnswer = (v) => setAnswers((a) => ({ ...a, [q.id]: v }));
          return (
            <Surface key={q.id} id={`soal-${q.id}`} sx={bad ? { borderColor: '#fa5252' } : undefined}>
              <Text weight={600} mb="sm" id={`teks-${q.id}`}>
                {i + 1}. {q.text}
                {isRequired(q) ? (
                  <Text component="span" color="red" aria-label="wajib">
                    {' '}*
                  </Text>
                ) : (
                  <Text component="span" size="xs" color="dimmed" weight={400}>
                    {' '}(tidak wajib)
                  </Text>
                )}
              </Text>
              {type === 'checkbox' && (
                <Text size="xs" color="dimmed" mt={-8} mb="sm">
                  {(({ min, max }) => (min === max ? `Pilih ${min} jawaban.` : `Pilih ${min} sampai ${max} jawaban.`))(selectRange(q))}
                </Text>
              )}
              {choices && (
                <Box role={type === 'checkbox' ? 'group' : 'radiogroup'} aria-labelledby={`teks-${q.id}`} sx={{ display: 'grid', gridTemplateColumns: type === 'scale' ? 'repeat(5, 1fr)' : '1fr', gap: 8, '@media (max-width: 768px)': { gridTemplateColumns: '1fr' } }}>
                  {choices.map((s) => {
                    const multi = type === 'checkbox';
                    const cur = Array.isArray(answers[q.id]) ? answers[q.id] : [];
                    const on = multi ? cur.includes(s.value) : answers[q.id] === s.value;
                    return (
                      <UnstyledButton
                        key={s.value}
                        role={multi ? 'checkbox' : 'radio'}
                        aria-checked={on}
                        onClick={() => setAnswer(multi ? (on ? cur.filter((x) => x !== s.value) : cur.length >= selectRange(q).max ? cur : [...cur, s.value].sort((a, b) => a - b)) : s.value)}
                        sx={(t) => ({ border: `2px solid ${on ? t.colors.pelindo[7] : '#E4E8EE'}`, background: on ? t.colors.pelindo[0] : '#fff', borderRadius: 10, padding: '10px 12px', textAlign: type === 'scale' ? 'center' : 'left', fontSize: 14, fontWeight: on ? 700 : 500, '&:hover': { borderColor: t.colors.pelindo[4] }, '&:focus-visible': { outline: `3px solid ${t.colors.pelindo[2]}` } })}
                      >
                        {multi ? (
                          <Group spacing={10} noWrap>
                            <Checkbox checked={on} readOnly tabIndex={-1} aria-hidden sx={{ pointerEvents: 'none' }} />
                            <span>{s.label}</span>
                          </Group>
                        ) : (
                          s.label
                        )}
                      </UnstyledButton>
                    );
                  })}
                </Box>
              )}
              {type === 'essay' && (
                <Textarea aria-labelledby={`teks-${q.id}`} placeholder="Tulis jawaban Anda" autosize minRows={3} maxLength={1000} value={answers[q.id] || ''} onChange={(e) => setAnswer(e.currentTarget.value)} />
              )}
              {type === 'upload' && (
                <Group spacing="sm">
                  <Button component="label" variant="default" size="sm">
                    {answers[q.id] ? 'Ganti berkas' : 'Pilih berkas'}
                    <input
                      type="file"
                      hidden
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={(e) => {
                        const f = e.currentTarget.files?.[0];
                        if (f) setAnswer(f.name);
                      }}
                    />
                  </Button>
                  <Text size="sm" color="dimmed">
                    {answers[q.id] || 'PDF, JPG, atau PNG'}
                  </Text>
                </Group>
              )}
              {bad && (
                <Text size="xs" color="red" mt={6}>
                  {type === 'essay' ? 'Tulis jawabannya' : type === 'upload' ? 'Unggah berkasnya' : type === 'checkbox' ? (({ min, max }) => (min === max ? `Centang ${min} jawaban` : `Centang ${min} sampai ${max} jawaban`))(selectRange(q)) : 'Pilih salah satu jawaban'}
                </Text>
              )}
            </Surface>
          );
        })}
        <Surface>
          <Textarea label="Catatan" description="Opsional. Contoh perilaku yang terlihat dan hal yang masih perlu didukung. Dibaca Admin Corpu." autosize minRows={3} maxLength={1000} value={note} onChange={(e) => setNote(e.currentTarget.value)} />
        </Surface>
      </Stack>
      <Surface mt="lg" sx={{ position: 'sticky', bottom: 16, zIndex: 10, '@media (max-width: 768px)': { bottom: 76 } }}>
        <Group position="apart">
          <Box sx={{ flex: '1 1 180px', flexGrow: '1 !important' }}>
            <Text size="sm" weight={600}>
              {done} dari {total} soal wajib terjawab
            </Text>
            <Progress value={total ? (done / total) * 100 : 100} color={done === total ? 'teal' : 'pelindo'} mt={4} />
          </Box>
          <Group spacing={6} sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
            <IconCloudCheck size={18} color="#12B886" />
            <Text size="sm" color="dimmed">
              {draft.isLoading ? 'Menyimpan…' : 'Draft tersimpan otomatis'}
            </Text>
          </Group>
          <Button leftIcon={<IconSend size={16} />} onClick={trySubmit}>
            Kirim penilaian
          </Button>
        </Group>
      </Surface>
      <Modal opened={confirm} onClose={() => setConfirm(false)} centered title={<Text weight={700}>Kirim penilaian {data.person.name}?</Text>}>
        <Text size="sm">Penilaian tahap {data.stage} tidak bisa diubah setelah dikirim. Bawahan Anda hanya melihat rata-rata nilainya, tanpa jawaban lain dan catatan.</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Periksa lagi
          </Button>
          <Button leftIcon={<IconCheck size={16} />} loading={submit.isLoading} onClick={send}>
            Ya, kirim
          </Button>
        </Group>
      </Modal>
    </Container>
  );
}
