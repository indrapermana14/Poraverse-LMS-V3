import { useEffect, useRef, useState } from 'react';
import { Alert, Anchor, Badge, Box, Breadcrumbs, Button, Container, Group, Image, Modal, Paper, Progress, SimpleGrid, Stack, Text, ThemeIcon } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconAlertTriangle, IconChartLine, IconChevronLeft, IconChevronRight, IconCircleCheck, IconClipboardList, IconClock, IconCloudCheck, IconLock, IconShieldCheck } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAssessmentToFill, useCurrentUser, useMyAssessments, useSaveAssessmentDraft, useSubmitAssessment } from '@/data/hooks';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { BANNER_COLORS, QuestionInput } from './AssessmentBits';
import { isAnswered, otherKey, plainText } from '@/data/assessmentApi';
import { RichText } from '@/components/RichTextEditor';


function useRoot() {
  const { pathname } = useLocation();
  return `/${pathname.split('/')[1]}`;
}

// Peserta memakai kontainer lebar; Vendor/Subcon memakai tata letak admin.
function Shell({ children }) {
  const user = useCurrentUser();
  return user?.role === 'peserta' ? <Container size={1100}>{children}</Container> : children;
}

function deadlineText(a, lower = false) {
  const first = (t) => (lower ? t.charAt(0).toLowerCase() + t.slice(1) : t);
  if (a.daysLeft < 0) return first('Periode sudah ditutup');
  if (a.daysLeft === 0) return first('Batas akhir hari ini');
  return `${first('Sisa')} ${a.daysLeft} hari · batas ${formatDate(a.schedule.end)}`;
}

// Kartu pengingat asesmen wajib di beranda peserta.
export function MandatoryAssessmentBanner() {
  const navigate = useNavigate();
  const { data } = useMyAssessments();
  const open = (data || []).filter((a) => a.target.mandatory && !a.submittedAt && a.status === 'ACTIVE');
  if (!open.length) return null;
  const a = open[0];
  return (
    <Alert color="orange" radius="md" icon={<IconClipboardList size={20} />} mt="lg" title={`${open.length} asesmen wajib belum diisi`}>
      <Group position="apart" spacing="sm">
        <Text size="sm">
          {a.title} · {deadlineText(a, true)}
        </Text>
        <Button size="xs" color="orange" onClick={() => navigate(`/belajar/asesmen/${a.id}`)}>
          {a.draftAnswered ? 'Lanjutkan mengisi' : 'Isi sekarang'}
        </Button>
      </Group>
    </Alert>
  );
}

export function MyAssessments() {
  const navigate = useNavigate();
  const root = useRoot();
  const { data, isLoading } = useMyAssessments();
  if (isLoading) return <PageLoader />;
  const todo = data.filter((a) => !a.submittedAt && a.status === 'ACTIVE');
  const done = data.filter((a) => a.submittedAt || a.status !== 'ACTIVE');

  const card = (a) => {
    const color = BANNER_COLORS[a.color % BANNER_COLORS.length];
    const closed = a.status !== 'ACTIVE';
    return (
      <Paper key={a.id} sx={{ border: '1px solid #E4E8EE', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Box
          sx={{
            background: a.banner?.dataUrl ? `linear-gradient(rgba(16,24,40,0.5), rgba(16,24,40,0.7)), url(${a.banner.dataUrl}) center / cover` : color.bg,
            color: '#fff',
            padding: '14px 16px',
          }}
        >
          <Group position="apart" noWrap>
            <Text size="xs" weight={700} sx={{ opacity: 0.9, textTransform: 'uppercase' }}>
              {a.category}
            </Text>
            {a.target.mandatory && (
              <Badge color="orange" variant="filled" size="sm" sx={{ textTransform: 'none' }}>
                Wajib
              </Badge>
            )}
          </Group>
          <Text weight={700} mt={4} lineClamp={2}>
            {a.title}
          </Text>
        </Box>
        <Stack spacing={8} p="md" sx={{ flex: 1, flexGrow: '1 !important' }}>
          <Text size="sm" color="dimmed" lineClamp={2}>
            {plainText(a.description)}
          </Text>
          <Text size="xs" color={a.daysLeft <= 3 && !a.submittedAt ? 'orange.8' : 'dimmed'}>
            {a.questions.length} pertanyaan · {deadlineText(a)}
          </Text>
          {a.submittedAt ? (
            <Group spacing={6}>
              <IconCircleCheck size={16} color="#12B886" />
              <Text size="sm">
                Dikirim {formatDateTime(a.submittedAt)}
                {a.maxScore ? ` · skor ${a.myScore}/${a.maxScore}` : ''}
              </Text>
            </Group>
          ) : a.draftAnswered ? (
            <Box>
              <Text size="xs" color="dimmed" mb={4}>
                Draft tersimpan · {a.draftAnswered}/{a.questions.length} terjawab
              </Text>
              <Progress value={(a.draftAnswered / a.questions.length) * 100} />
            </Box>
          ) : null}
          <Group mt="auto" pt={4}>
            <Button
              size="xs"
              variant={a.submittedAt || closed ? 'light' : 'filled'}
              onClick={() => navigate(`${root}/asesmen/${a.id}`)}
            >
              {a.submittedAt ? 'Lihat jawaban' : closed ? 'Lihat' : a.draftAnswered ? 'Lanjutkan mengisi' : 'Isi sekarang'}
            </Button>
          </Group>
        </Stack>
      </Paper>
    );
  };

  return (
    <Shell>
      <PageHeader title="Asesmen saya" subtitle="Survei dan asesmen yang ditugaskan kepada Anda. Jawaban tersimpan otomatis sebagai draft." />
      {data.length === 0 ? (
        <Surface>
          <EmptyState title="Belum ada asesmen untuk Anda" body="Asesmen dari Admin Corpu akan muncul di sini." />
        </Surface>
      ) : (
        <Stack spacing="xl">
          <Box>
            <Text weight={700} size="lg" mb="sm">
              Perlu diisi ({todo.length})
            </Text>
            {todo.length ? (
              <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
                {todo.map(card)}
              </SimpleGrid>
            ) : (
              <Text size="sm" color="dimmed">
                Semua asesmen sudah Anda isi.
              </Text>
            )}
          </Box>
          {done.length > 0 && (
            <Box>
              <Text weight={700} size="lg" mb="sm">
                Sudah diisi atau ditutup ({done.length})
              </Text>
              <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
                {done.map(card)}
              </SimpleGrid>
            </Box>
          )}
        </Stack>
      )}
    </Shell>
  );
}

export function FillAssessment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const root = useRoot();
  const user = useCurrentUser();
  const { data: a, isLoading, error } = useAssessmentToFill(id);
  const saveDraft = useSaveAssessmentDraft();
  const submit = useSubmitAssessment();
  const [answers, setAnswers] = useState(null);
  const [savedAt, setSavedAt] = useState(null);
  const [missing, setMissing] = useState([]);
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState(null);
  const startedAt = useRef(dayjs().format('YYYY-MM-DDTHH:mm:ss'));
  const lastSaved = useRef(null);
  const [debounced] = useDebouncedValue(answers, 800);

  useEffect(() => {
    if (a && answers === null) {
      const initial = a.myResponse?.answers || a.draft?.answers || {};
      setAnswers(initial);
      lastSaved.current = JSON.stringify(initial);
      if (a.draft) setSavedAt(a.draft.savedAt);
    }
  }, [a, answers]);

  const editable = a && !a.myResponse && a.status === 'ACTIVE' && !result;

  useEffect(() => {
    if (!editable || !debounced) return;
    const snap = JSON.stringify(debounced);
    if (snap === lastSaved.current) return;
    lastSaved.current = snap;
    saveDraft.mutate({ id, role: user?.role, answers: debounced }, { onSuccess: (at) => setSavedAt(at) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  if (isLoading || (a && answers === null)) return <PageLoader />;
  if (error || !a) {
    return (
      <Shell>
        <Surface>
          <EmptyState title="Asesmen tidak tersedia" body="Asesmen ini tidak ditugaskan kepada Anda atau sudah diarsipkan." action={<Button onClick={() => navigate(`${root}/asesmen`)}>Kembali</Button>} />
        </Surface>
      </Shell>
    );
  }

  const answered = a.questions.filter((q) => isAnswered(q, answers)).length;
  const setAnswer = (qid, v) => {
    setAnswers((x) => ({ ...x, [qid]: v }));
    setMissing((m) => m.filter((x) => x !== qid && `${x}__other` !== qid));
  };
  const trySubmit = () => {
    const miss = a.questions.filter((q) => q.required && !isAnswered(q, answers)).map((q) => q.id);
    setMissing(miss);
    if (miss.length) {
      document.getElementById(`q-${miss[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setConfirm(true);
  };
  const doSubmit = () =>
    submit.mutate(
      { id, role: user?.role, answers, startedAt: startedAt.current },
      {
        onSuccess: (score) => {
          setConfirm(false);
          setResult({ score });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        onError: () => setConfirm(false),
      },
    );

  return (
    <Shell>
      <Breadcrumbs separator={<IconChevronRight size={14} color="#98A2B3" />} mb="md">
        <Anchor size="sm" color="dimmed" onClick={() => navigate(root === '/belajar' ? '/belajar' : root)}>
          Beranda
        </Anchor>
        <Anchor size="sm" color="dimmed" onClick={() => navigate(`${root}/asesmen`)}>
          Asesmen saya
        </Anchor>
        <Text size="sm" weight={600} color="pelindo.7">
          Isi survey
        </Text>
      </Breadcrumbs>
      <Text weight={800} sx={{ fontSize: 26, lineHeight: 1.25 }}>
        {a.title}
      </Text>
      {a.description && <RichText html={a.description} sx={{ color: '#475467', marginTop: 4 }} />}
      <Group spacing={6} mt="xs">
        <Badge variant="light" sx={{ textTransform: 'none' }}>
          {a.category}
        </Badge>
        {a.target.mandatory && (
          <Badge color="orange" variant="light" sx={{ textTransform: 'none' }}>
            Wajib diisi
          </Badge>
        )}
        <Text size="xs" color="dimmed">
          {a.questions.length} pertanyaan · batas {formatDate(a.schedule.end)}
          {a.anonymous ? ' · jawaban anonim, nama Anda tidak tampil di laporan' : ''}
        </Text>
      </Group>

      {(result || a.myResponse) && (
        <Alert color="teal" radius="md" mt="lg" icon={<IconCircleCheck size={20} />} title={result ? 'Terima kasih, jawaban Anda terkirim' : 'Anda sudah mengisi asesmen ini'}>
          {a.maxScore ? `Skor Anda ${result ? result.score : a.myResponse.score} dari ${a.maxScore}. ` : ''}
          {a.myResponse ? `Dikirim ${formatDateTime(a.myResponse.submittedAt)}.` : 'Pendapat Anda membantu Corpu memperbaiki layanan belajar.'}
        </Alert>
      )}
      {!a.myResponse && !result && a.status !== 'ACTIVE' && (
        <Alert color="gray" radius="md" mt="lg" icon={<IconLock size={20} />}>
          Periode pengisian sudah ditutup.
        </Alert>
      )}

      {editable && (
        <Paper p="sm" mt="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 12, position: 'sticky', top: 80, zIndex: 5 }}>
          <Group position="apart">
            <Box sx={{ flex: 1, flexGrow: '1 !important' }}>
              <Text size="xs" color="dimmed" mb={4}>
                {answered}/{a.questions.length} terjawab
              </Text>
              <Progress value={(answered / a.questions.length) * 100} />
            </Box>
            <Group spacing={6} ml="lg">
              <IconCloudCheck size={16} color="#12B886" />
              <Text size="xs" color="dimmed">
                {savedAt ? `Draft tersimpan ${formatDateTime(savedAt)}` : 'Draft tersimpan otomatis'}
              </Text>
            </Group>
          </Group>
        </Paper>
      )}

      <Stack spacing="md" mt="lg">
        {a.questions.map((q, i) => {
          const miss = missing.includes(q.id);
          return (
            <Paper key={q.id} id={`q-${q.id}`} p="lg" sx={{ border: `1px solid ${miss ? '#F2C0C0' : '#E4E8EE'}`, borderRadius: 14, background: miss ? '#FFF8F8' : '#fff' }}>
              <Group spacing="md" noWrap align="flex-start" mb="md">
                <Text weight={700} sx={{ minWidth: 20 }}>
                  {i + 1}.
                </Text>
                <Text weight={700}>
                  {q.text}
                  {q.required && <span style={{ color: '#fa5252' }}> *</span>}
                </Text>
              </Group>
              {q.image && (
                <Box mb="md" sx={{ border: '1px dashed #8CC4EC', borderRadius: 10, background: '#EEF2F6', padding: 8 }}>
                  <Image src={q.image.dataUrl} alt="" height={220} fit="contain" />
                </Box>
              )}
              <QuestionInput
                q={q}
                value={answers[q.id]}
                onChange={(v) => setAnswer(q.id, v)}
                other={answers[otherKey(q)]}
                onOtherChange={(v) => setAnswer(otherKey(q), v)}
                readOnly={!editable}
              />
              {miss && (
                <Text size="xs" color="red" mt={6}>
                  {answers[q.id] === '__other' || (answers[q.id] || []).includes?.('__other') ? 'Isi jawaban “Lainnya” atau pilih jawaban lain.' : 'Pertanyaan wajib, jawab dulu sebelum mengirim.'}
                </Text>
              )}
            </Paper>
          );
        })}
      </Stack>

      {editable && (
        <Group position="apart" mt="lg" mb="xl">
          {missing.length > 0 ? (
            <Group spacing={6}>
              <IconAlertTriangle size={16} color="#E8590C" />
              <Text size="sm">{missing.length} pertanyaan wajib belum dijawab</Text>
            </Group>
          ) : (
            <span />
          )}
          <Button size="md" onClick={trySubmit}>
            Kirim jawaban
          </Button>
        </Group>
      )}

      <Modal opened={confirm} onClose={() => setConfirm(false)} centered title={<Text weight={700}>Kirim jawaban?</Text>}>
        <Text size="sm">{a.singleResponse ? 'Jawaban tidak bisa diubah setelah dikirim.' : 'Anda bisa mengisi lagi setelah ini bila diperlukan.'}</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Periksa lagi
          </Button>
          <Button loading={submit.isLoading} onClick={doSubmit}>
            Kirim
          </Button>
        </Group>
      </Modal>
    </Shell>
  );
}

const DISMISS_KEY = 'lms-proto-survey-popup';
const readDismissed = () => {
  try {
    return JSON.parse(sessionStorage.getItem(DISMISS_KEY) || '[]');
  } catch {
    return [];
  }
};

// Pop-up ajakan mengisi survey saat peserta membuka beranda. Muncul sekali per
// sesi untuk tiap assessment yang belum diisi.
export function AssessmentInvitation() {
  const navigate = useNavigate();
  const { data } = useMyAssessments();
  const [dismissed, setDismissed] = useState(readDismissed);
  const [index, setIndex] = useState(0);
  const pending = (data || []).filter((a) => a.status === 'ACTIVE' && !a.submittedAt && !dismissed.includes(a.id));
  const a = pending[Math.min(index, pending.length - 1)];
  const close = () => {
    const next = [...new Set([...dismissed, ...pending.map((x) => x.id)])];
    try {
      sessionStorage.setItem(DISMISS_KEY, JSON.stringify(next));
    } catch {
      // Penyimpanan sesi tidak tersedia; pop-up muncul lagi saat dimuat ulang.
    }
    setDismissed(next);
  };
  if (!a) return null;
  const color = BANNER_COLORS[a.color % BANNER_COLORS.length];
  const minutes = Math.max(2, Math.round(a.questions.length * 0.8));
  const perks = [
    { icon: IconClock, title: 'Cepat dan mudah', body: `Sekitar ${minutes} menit untuk ${a.questions.length} pertanyaan.` },
    { icon: IconShieldCheck, title: 'Pendapat Anda berarti', body: a.anonymous ? 'Jawaban anonim, nama tidak tampil di laporan.' : 'Masukan dipakai Corpu untuk perbaikan.' },
    { icon: IconChartLine, title: 'Pengalaman lebih baik', body: 'Hasil survey dipakai untuk meningkatkan layanan.' },
  ];

  return (
    <Modal opened onClose={close} size={1040} centered radius="lg" title={<Text weight={700} size="lg">Survey</Text>} styles={{ body: { padding: 0 } }}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 24, padding: 24, '@media (max-width: 800px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Box sx={{ borderRadius: 16, overflow: 'hidden', background: color.soft, display: 'flex', flexDirection: 'column' }}>
          {a.banner?.dataUrl ? (
            <Box sx={{ height: 190, background: `url(${a.banner.dataUrl}) center / cover no-repeat` }} role="img" aria-label="Banner survey" />
          ) : (
            <Box p="lg" pb={0}>
              <Badge size="lg" variant="filled" leftSection={<IconClipboardList size={14} style={{ marginTop: 4 }} />} sx={{ background: color.bg }}>
                Isi survey
              </Badge>
              <Text weight={800} mt="sm" sx={{ fontSize: 26, lineHeight: 1.2, color: '#101828' }}>
                {a.title}
              </Text>
            </Box>
          )}
          <Stack spacing="md" p="lg">
            {perks.map((p) => (
              <Group key={p.title} noWrap spacing="sm" align="flex-start">
                <ThemeIcon size={40} radius="xl" variant="white" sx={{ color: color.bg }}>
                  <p.icon size={20} />
                </ThemeIcon>
                <Box>
                  <Text size="sm" weight={700}>
                    {p.title}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {p.body}
                  </Text>
                </Box>
              </Group>
            ))}
          </Stack>
        </Box>
        <Box>
          <Text weight={800} sx={{ fontSize: 24, lineHeight: 1.25 }}>
            {a.title}
          </Text>
          <Group spacing={6} mt={6} mb="md">
            {a.target.mandatory && (
              <Badge color="orange" variant="light" sx={{ textTransform: 'none' }}>
                Wajib diisi
              </Badge>
            )}
            <Text size="xs" color="dimmed">
              Batas {formatDate(a.schedule.end)} · sisa {Math.max(0, a.daysLeft)} hari
            </Text>
          </Group>
          {a.description ? <RichText html={a.description} sx={{ fontSize: 15, lineHeight: 1.75 }} /> : <Text color="dimmed">Bantu kami dengan mengisi survey singkat ini.</Text>}
        </Box>
      </Box>
      <Group position="apart" px={24} py="md" sx={{ borderTop: '1px solid #E4E8EE' }}>
        {pending.length > 1 ? (
          <Group spacing={6}>
            <Button variant="default" size="xs" px={8} disabled={index === 0} onClick={() => setIndex((i) => i - 1)} aria-label="Survey sebelumnya">
              <IconChevronLeft size={16} />
            </Button>
            <Text size="sm" color="dimmed">
              {Math.min(index, pending.length - 1) + 1} dari {pending.length} survey
            </Text>
            <Button variant="default" size="xs" px={8} disabled={index >= pending.length - 1} onClick={() => setIndex((i) => i + 1)} aria-label="Survey berikutnya">
              <IconChevronRight size={16} />
            </Button>
          </Group>
        ) : (
          <span />
        )}
        <Group spacing="sm">
          <Button variant="outline" size="md" onClick={close}>
            Tutup
          </Button>
          <Button
            size="md"
            onClick={() => {
              close();
              navigate(`/belajar/asesmen/${a.id}`);
            }}
          >
            {a.draftAnswered ? 'Lanjutkan mengisi' : 'Isi survey sekarang'}
          </Button>
        </Group>
      </Group>
    </Modal>
  );
}
