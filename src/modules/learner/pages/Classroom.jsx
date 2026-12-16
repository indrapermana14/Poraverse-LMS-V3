import { useState } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import {
  Alert,
  Badge,
  Box,
  Button,
  Container,
  Drawer,
  Group,
  List,
  Paper,
  Progress,
  Rating,
  RingProgress,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Text,
  Textarea,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconArrowRight,
  IconArticle,
  IconCertificate,
  IconCheck,
  IconClock,
  IconFileText,
  IconExternalLink,
  IconHourglass,
  IconListNumbers,
  IconLock,
  IconPlayerPlay,
  IconRotate,
  IconStar,
  IconTrophy,
} from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  useCompleteChapter,
  useEnrollment,
  useSubmitEvaluation,
  useSubmitPostTest,
  useSubmitPreTest,
} from '@/data/hooks';
import {
  buildSteps,
  certificateStatus,
  classTotalMinutes,
  enrollmentProgress,
  enrollmentWaitingStart,
  gradedTests,
  needsGrading,
  postTestAttemptsLeft,
} from '@/data/rules';
import { useMyTestResults } from '@/data/gradingHooks';
import { storeAnswerFiles } from '@/modules/grading/answerFiles';
import ClassroomForum from '@/modules/forum/ClassroomForum';
import { formatDate, formatDateRange, formatLH, formatMinutes } from '@/data/format';
import { CoverArt, PageLoader, SectionLabel, Surface } from '@/components/ui';
import { TestRunner } from '../components/LearnerUI';
import TravelWait, { TravelLetterBar } from '@/modules/travel/LearnerTravel';
import { RelatedCourses } from '../components/HomeRows';
import { CertDetailModal, EarnedCertificate } from '@/modules/certificate/CertDialogs';
import { VideoPlayer } from '@/modules/content/VideoUpload';
import QubisaClassStatus from '@/modules/qubisa/QubisaClassStatus';

const STEP_ICON = {
  pretest: IconListNumbers,
  chapter: IconArticle,
  posttest: IconListNumbers,
  evaluation: IconStar,
  certificate: IconCertificate,
};
const CHAPTER_ICON = { video: IconPlayerPlay, artikel: IconArticle, dokumen: IconFileText, link: IconExternalLink, kuis: IconListNumbers };
const CHAPTER_TYPE = { video: 'Video', artikel: 'Artikel', dokumen: 'Dokumen', link: 'Link', kuis: 'Kuis' };

function StepList({ steps, activeKey, onSelect }) {
  return (
    <Stack spacing={4}>
      {steps.map((s) => {
        const Icon = s.type === 'chapter' ? IconArticle : STEP_ICON[s.type];
        const active = s.key === activeKey;
        const locked = s.status === 'locked';
        return (
          <UnstyledButton
            key={s.key}
            disabled={locked}
            onClick={() => !locked && onSelect(s.key)}
            sx={(t) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '9px 10px',
              borderRadius: 10,
              background: active ? t.colors.pelindo[0] : 'transparent',
              cursor: locked ? 'not-allowed' : 'pointer',
              '&:hover': { background: locked ? 'transparent' : active ? t.colors.pelindo[0] : t.colors.gray[0] },
            })}
          >
            <ThemeIcon
              size={26}
              radius="xl"
              color={s.status === 'done' ? 'teal' : 'pelindo'}
              variant={s.status === 'done' ? 'filled' : s.status === 'current' ? 'light' : 'default'}
            >
              {s.status === 'done' ? <IconCheck size={14} /> : locked ? <IconLock size={13} /> : <Icon size={14} />}
            </ThemeIcon>
            <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
              <Text size="sm" weight={active ? 700 : 500} color={locked ? 'dimmed' : undefined} lineClamp={1}>
                {s.type === 'chapter' ? `${s.number}. ${s.title}` : s.title}
              </Text>
            </Box>
            {s.type === 'chapter' && (
              <Text size="xs" color="dimmed">
                {formatMinutes(s.minutes)}
              </Text>
            )}
          </UnstyledButton>
        );
      })}
    </Stack>
  );
}

function ScoreRing({ score, passing, passed }) {
  return (
    <RingProgress
      size={120}
      thickness={10}
      roundCaps
      sections={[{ value: score, color: passed === false ? 'red' : 'teal' }]}
      label={
        <Box sx={{ textAlign: 'center' }}>
          <Text weight={800} sx={{ fontSize: 26, lineHeight: 1 }}>
            {score}
          </Text>
          {passing ? (
            <Text size="xs" color="dimmed">
              lulus ≥ {passing}
            </Text>
          ) : null}
        </Box>
      }
    />
  );
}

const MANUAL_TYPE = { essay: 'Essay', upload: 'Unggah berkas' };
const MANUAL_NOTE = 'Soal essay dan unggah berkas dinilai oleh penyelenggara kelas, jadi nilai akhir keluar setelah jawaban Anda dinilai.';

// Jawaban terkirim tetapi essay/unggah berkasnya belum dinilai.
function WaitingGrade({ label, result, children }) {
  return (
    <Surface>
      <Group spacing="xl" align="center" noWrap sx={{ '@media (max-width: 600px)': { flexWrap: 'wrap' } }}>
        <ThemeIcon size={96} radius={96} color="yellow" variant="light" sx={{ flexShrink: 0 }}>
          <IconHourglass size={44} />
        </ThemeIcon>
        <Box sx={{ flex: 1, flexGrow: '1 !important' }}>
          <Badge color="yellow" variant="light" radius="sm" sx={{ textTransform: 'none' }}>
            Menunggu penilaian
          </Badge>
          <Text weight={700} size="lg" mt={6}>
            Jawaban {label} sudah terkirim
          </Text>
          <Text size="sm" color="dimmed" mt={4}>
            Jawaban essay dan unggah berkas Anda sedang dinilai oleh penyelenggara kelas. Anda akan mendapat pemberitahuan saat nilainya
            keluar; Anda tidak perlu melakukan apa pun.
            {result ? ` Soal pilihan sudah dinilai otomatis: ${result.autoPoints} dari ${result.autoMax} poin.` : ''}
          </Text>
          {children}
        </Box>
      </Group>
    </Surface>
  );
}

// Rincian nilai essay/unggah berkas dan catatan penilai, tampil setelah dinilai.
function GradeDetail({ result }) {
  if (!result || result.status !== 'GRADED') return null;
  return (
    <Surface>
      <Group position="apart" align="flex-start" spacing="sm">
        <Box>
          <Text weight={700}>Rincian penilaian</Text>
          <Text size="sm" color="dimmed" mt={2}>
            Dinilai {formatDate(result.gradedAt)}
            {result.trainerName ? ` oleh trainer ${result.trainerName}` : ' oleh penyelenggara kelas'}
            {result.regraded ? ' · nilai pernah diperbarui' : ''}
          </Text>
        </Box>
        <Text size="sm" weight={600}>
          Soal pilihan {result.autoPoints}/{result.autoMax} poin · essay dan berkas {result.manualGot}/{result.manualMax} poin
        </Text>
      </Group>
      <Stack spacing="sm" mt="md">
        {result.manualQuestions.map((q) => (
          <Paper key={q.id} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
            <Group position="apart" align="flex-start" noWrap spacing="sm">
              <Text size="sm" weight={600}>
                {q.no}. {q.text}
              </Text>
              <Badge color={q.points >= q.max ? 'teal' : q.points > 0 ? 'yellow' : 'red'} variant="light" radius="sm" sx={{ textTransform: 'none', flexShrink: 0 }}>
                {q.points} dari {q.max} poin
              </Badge>
            </Group>
            <Text size="xs" color="dimmed" mt={6}>
              Jawaban Anda ({MANUAL_TYPE[q.type]})
            </Text>
            <Text size="sm" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {q.answered ? q.answer : 'Tidak dijawab'}
            </Text>
          </Paper>
        ))}
      </Stack>
      {result.note && (
        <Alert color="blue" mt="md" title="Catatan penilai">
          <Text size="sm" sx={{ whiteSpace: 'pre-wrap' }}>
            {result.note}
          </Text>
        </Alert>
      )}
    </Surface>
  );
}

function PreTestView({ enr, cls, onNext }) {
  const submit = useSubmitPreTest();
  const { data: results } = useMyTestResults(enr.id);
  const [storing, setStoring] = useState(false);
  const done = enr.progress.preTest;
  const next = (
    <Button mt="md" rightIcon={<IconArrowRight size={16} />} onClick={onNext}>
      Mulai Chapter 1
    </Button>
  );
  if (done?.review === 'WAITING') {
    return (
      <WaitingGrade label="pre-test" result={results?.preTest}>
        <Text size="sm" color="dimmed" mt={4}>
          Anda tetap bisa langsung mulai belajar.{' '}
          {cls.preTestGraded ? `Nilai minimal ${cls.passingGrade} diperlukan untuk Sertifikat Kelulusan.` : 'Nilai pre-test tidak menentukan kelulusan.'}
        </Text>
        {next}
      </WaitingGrade>
    );
  }
  if (done) {
    return (
      <Stack spacing="md">
        <Surface>
          <Group spacing="xl" align="center">
            <ScoreRing score={done.score} />
            <Box sx={{ flex: 1, flexGrow: '1 !important' }}>
              <Text weight={700} size="lg">
                Pre-test selesai
              </Text>
              <Text size="sm" color="dimmed" mt={4}>
                Nilai pre-test mengukur pengetahuan awal Anda.{' '}
                {cls.preTestGraded ? `Nilai minimal ${cls.passingGrade} diperlukan untuk Sertifikat Kelulusan.` : 'Nilai ini tidak menentukan kelulusan.'}
              </Text>
              {next}
            </Box>
          </Group>
        </Surface>
        <GradeDetail result={results?.preTest} />
      </Stack>
    );
  }
  const manual = needsGrading(cls.preTest);
  return (
    <Stack spacing="md">
      <Surface>
        <Text weight={700} size="lg">
          Pre-test
        </Text>
        <Text size="sm" color="dimmed" mt={4}>
          {cls.preTest.questions.length} soal untuk mengukur pengetahuan awal.{' '}
          {cls.preTestGraded ? 'Nilai pre-test ikut menentukan Sertifikat Kelulusan.' : 'Nilainya tidak menentukan kelulusan, jawab sesuai pemahaman Anda.'}
          {manual ? ` ${MANUAL_NOTE} Anda tetap bisa langsung mulai belajar.` : ''}
        </Text>
      </Surface>
      <TestRunner
        test={cls.preTest}
        loading={submit.isLoading || storing}
        onSubmit={async (answers, picked) => {
          setStoring(true);
          const files = await storeAnswerFiles(enr.id, 'preTest', picked);
          setStoring(false);
          submit.mutate(
            { enrollmentId: enr.id, answers, files },
            {
              onSuccess: (r) => {
                if (r.review === 'WAITING') showNotification({ color: 'blue', title: 'Jawaban terkirim', message: 'Nilai akhir keluar setelah essay dan berkas Anda dinilai.' });
              },
            },
          );
        }}
      />
    </Stack>
  );
}

function ChapterView({ enr, cls, chapterId, onNext }) {
  const complete = useCompleteChapter();
  const idx = cls.chapters.findIndex((c) => c.id === chapterId);
  const ch = cls.chapters[idx];
  const done = !!enr.progress.chapters[ch.id];
  const Icon = CHAPTER_ICON[ch.type] || IconArticle;
  const isLast = idx === cls.chapters.length - 1;

  const markDone = () =>
    complete.mutate(
      { enrollmentId: enr.id, chapterId: ch.id },
      {
        onSuccess: (r) => {
          if (r.added > 0) {
            showNotification({
              color: 'teal',
              icon: <IconClock size={18} />,
              title: `+${formatMinutes(r.added / 60)} Learning Hours`,
              message: `Total di kelas ini: ${formatLH(r.total)}`,
            });
          }
          onNext();
        },
      },
    );

  return (
    <Surface p={0} sx={{ overflow: 'hidden' }}>
      {ch.type === 'video' ? (
        <VideoPlayer video={ch.video} minutes={ch.minutes} />
      ) : ch.type === 'dokumen' ? (
        <Box sx={{ height: 220, background: '#F2F4F7', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <IconFileText size={44} color="#667085" />
          <Box>
            <Text weight={600}>{ch.fileName || `${ch.title}.pdf`}</Text>
            <Text size="sm" color="dimmed">
              Dokumen materi · dibaca di dalam aplikasi
            </Text>
          </Box>
        </Box>
      ) : ch.type === 'link' ? (
        <Box sx={{ height: 180, background: '#F0F7FF', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <IconExternalLink size={40} color="#0B5FA5" />
          <Box>
            <Text weight={600}>Materi di halaman lain</Text>
            <Button component="a" href={ch.url} target="_blank" rel="noreferrer" size="xs" variant="light" mt={6}>
              Buka materi
            </Button>
          </Box>
        </Box>
      ) : null}
      <Box p="xl">
        <Group spacing={8} mb={6}>
          <Badge variant="light" leftSection={<Icon size={12} />} sx={{ textTransform: 'none' }}>
            {CHAPTER_TYPE[ch.type]}
          </Badge>
          <Badge variant="light" color="gray" leftSection={<IconClock size={12} />} sx={{ textTransform: 'none' }}>
            {formatMinutes(ch.minutes)} LH
          </Badge>
          {cls.sampleMaterial && (
            <Badge variant="outline" color="gray" sx={{ textTransform: 'none' }}>
              Materi contoh
            </Badge>
          )}
        </Group>
        <Text weight={700} sx={{ fontSize: 24 }}>
          Chapter {idx + 1} · {ch.title}
        </Text>
        {ch.summary && (
          <Text mt="md" sx={{ lineHeight: 1.75 }}>
            {ch.summary}
          </Text>
        )}
        {ch.type === 'artikel' && ch.body && (
          <Text mt="md" sx={{ lineHeight: 1.8, whiteSpace: 'pre-line' }}>
            {ch.body}
          </Text>
        )}
        {(ch.points || []).filter((x) => x && x.trim()).length > 0 && (
          <>
            <Text weight={600} mt="lg" mb={6}>
              Poin penting
            </Text>
            <List spacing={6}>
              {ch.points
                .filter((x) => x && x.trim())
                .map((p) => (
                  <List.Item key={p}>{p}</List.Item>
                ))}
            </List>
          </>
        )}
        {ch.type === 'kuis' && !done && (
          <Box mt="lg">
            <Text weight={600} mb="sm">
              Kerjakan kuis untuk menyelesaikan chapter ini
            </Text>
            <TestRunner test={{ questions: ch.questions || [] }} loading={complete.isLoading} onSubmit={markDone} />
          </Box>
        )}
        <Group position="apart" mt={32} pt="lg" sx={{ borderTop: '1px solid #EEF1F5' }}>
          {done ? (
            <Group spacing={8}>
              <ThemeIcon color="teal" radius="xl" size={26}>
                <IconCheck size={15} />
              </ThemeIcon>
              <Text size="sm">Selesai · {formatMinutes(ch.minutes)} Learning Hours tercatat</Text>
            </Group>
          ) : (
            <Text size="sm" color="dimmed">
              {ch.type === 'kuis' ? 'Kirim jawaban kuis' : 'Tandai selesai'} untuk mencatat {formatMinutes(ch.minutes)} Learning Hours.
            </Text>
          )}
          {done ? (
            <Button variant="default" rightIcon={<IconArrowRight size={16} />} onClick={onNext}>
              {isLast ? 'Lanjut' : 'Chapter berikutnya'}
            </Button>
          ) : ch.type === 'kuis' ? null : (
            <Button leftIcon={<IconCheck size={16} />} loading={complete.isLoading} onClick={markDone}>
              Tandai selesai
            </Button>
          )}
        </Group>
      </Box>
    </Surface>
  );
}

function PostTestView({ enr, cls, onNext, onSubmitted, startRetake = false }) {
  const submit = useSubmitPostTest();
  const { data: results } = useMyTestResults(enr.id);
  const [storing, setStoring] = useState(false);
  const result = enr.progress.postTest;
  const left = postTestAttemptsLeft(enr, cls);
  const waiting = result?.review === 'WAITING';
  const [retake, setRetake] = useState(startRetake && left > 0 && !result?.passed && !waiting);
  const nextStep = !enr.progress.evaluation && (
    <Button rightIcon={<IconArrowRight size={16} />} onClick={onNext}>
      Lanjut ke penilaian kelas
    </Button>
  );

  if (waiting) {
    return (
      <WaitingGrade label="post-test" result={results?.postTest}>
        <Text size="sm" color="dimmed" mt={4}>
          Batas lulus {cls.passingGrade}. Kelulusan dan sertifikat ditentukan setelah nilai keluar
          {result.attempts > 1 ? `; nilai terbaik Anda sejauh ini ${result.score}` : ''}. Sambil menunggu, Anda bisa mengisi penilaian kelas.
        </Text>
        {nextStep && <Group mt="md">{nextStep}</Group>}
      </WaitingGrade>
    );
  }

  if (result && !retake) {
    return (
      <Stack spacing="md">
        <Surface>
          <Group spacing="xl" align="center" noWrap>
            <ScoreRing score={result.score} passing={cls.passingGrade} passed={result.passed} />
            <Box sx={{ flex: 1, flexGrow: '1 !important' }}>
              <Text weight={700} size="lg">
                {result.passed ? 'Anda lulus post-test' : 'Belum lulus post-test'}
              </Text>
              <Text size="sm" color="dimmed" mt={4}>
                Nilai terbaik {result.score} dari {result.attempts} kali mengerjakan. Batas lulus {cls.passingGrade}.
                {!result.passed &&
                  (left > 0
                    ? ` Anda masih punya ${left} kesempatan. Sertifikat Kelulusan hanya diberikan bila lulus.`
                    : ' Kesempatan mengerjakan sudah habis. Anda tetap bisa mendapat Sertifikat Kehadiran.')}
              </Text>
              <Group mt="md" spacing="sm">
                {!result.passed && left > 0 && (
                  <Button variant="default" leftIcon={<IconRotate size={16} />} onClick={() => setRetake(true)}>
                    Ulangi post-test
                  </Button>
                )}
                {nextStep}
              </Group>
            </Box>
          </Group>
        </Surface>
        <GradeDetail result={results?.postTest} />
      </Stack>
    );
  }

  return (
    <Stack spacing="md">
      <Surface>
        <Text weight={700} size="lg">
          {retake ? 'Ulangi post-test' : 'Post-test'}
        </Text>
        <Text size="sm" color="dimmed" mt={4}>
          {cls.postTest.questions.length} soal. Nilai minimal {cls.passingGrade} untuk lulus. Kesempatan tersisa {left} kali;
          nilai terbaik yang dipakai.{needsGrading(cls.postTest) ? ` ${MANUAL_NOTE}` : ''}
        </Text>
      </Surface>
      <TestRunner
        test={cls.postTest}
        loading={submit.isLoading || storing}
        submitLabel="Kirim jawaban"
        onSubmit={async (answers, picked) => {
          setStoring(true);
          const files = await storeAnswerFiles(enr.id, 'postTest', picked);
          setStoring(false);
          submit.mutate(
            { enrollmentId: enr.id, answers, files },
            {
              onSuccess: (r) => {
                setRetake(false);
                onSubmitted?.();
                if (r.review === 'WAITING') {
                  showNotification({ color: 'blue', title: 'Jawaban terkirim', message: 'Menunggu penilaian essay dan berkas Anda. Nilai akhir menyusul.' });
                  return;
                }
                showNotification({
                  color: r.passed ? 'teal' : 'yellow',
                  title: r.passed ? `Lulus dengan nilai ${r.lastScore}` : `Nilai ${r.lastScore}, belum lulus`,
                  message: r.passed ? 'Sertifikat Kelulusan bisa didapat.' : `Batas lulus ${cls.passingGrade}.`,
                });
              },
            },
          );
        }}
      />
    </Stack>
  );
}

const L1_QUESTIONS = [
  { key: 'materi', label: 'Materi relevan dengan pekerjaan saya' },
  { key: 'trainer', label: 'Trainer atau penyampaian materi mudah dipahami' },
  { key: 'penyelenggaraan', label: 'Penyelenggaraan kelas berjalan baik' },
];

// Rating dan Evaluasi Level 1 dijadikan satu form (dulu dua halaman terpisah).
function EvaluationView({ enr }) {
  const submit = useSubmitEvaluation();
  const done = enr.progress.evaluation;
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState('');
  const [l1, setL1] = useState({});
  const [error, setError] = useState('');

  if (done) {
    return (
      <Surface>
        <Text weight={700} size="lg">
          Terima kasih atas penilaian Anda
        </Text>
        <Rating value={done.rating} readOnly mt="sm" />
        {done.review && (
          <Text size="sm" mt="sm" sx={{ fontStyle: 'italic' }}>
            “{done.review}”
          </Text>
        )}
      </Surface>
    );
  }

  const send = () => {
    if (!rating) return setError('Beri rating bintang terlebih dulu.');
    if (L1_QUESTIONS.some((q) => !l1[q.key])) return setError('Jawab semua pertanyaan evaluasi.');
    setError('');
    submit.mutate({ enrollmentId: enr.id, rating, review, l1 });
  };

  return (
    <Surface>
      <Text weight={700} size="lg">
        Penilaian kelas
      </Text>
      <Text size="sm" color="dimmed" mt={4}>
        Rating dan Evaluasi Level 1 dalam satu form. Setelah dikirim, sertifikat Anda langsung diproses.
      </Text>
      <SectionLabel mt="xl">Rating kelas</SectionLabel>
      <Rating value={rating} onChange={(v) => { setRating(v); setError(''); }} size="xl" />
      <Textarea
        mt="md"
        label="Ulasan (opsional)"
        placeholder="Apa yang paling bermanfaat dari kelas ini?"
        autosize
        minRows={2}
        value={review}
        onChange={(e) => setReview(e.currentTarget.value)}
      />
      <SectionLabel mt="xl">Evaluasi Level 1</SectionLabel>
      <Stack spacing="md">
        {L1_QUESTIONS.map((q) => (
          <Box key={q.key}>
            <Text size="sm" weight={500} mb={6}>
              {q.label}
            </Text>
            <SegmentedControl
              fullWidth
              value={l1[q.key] ? String(l1[q.key]) : ''}
              onChange={(v) => {
                setL1((x) => ({ ...x, [q.key]: Number(v) }));
                setError('');
              }}
              data={[
                { value: '1', label: 'Sangat tidak setuju' },
                { value: '2', label: 'Tidak setuju' },
                { value: '3', label: 'Netral' },
                { value: '4', label: 'Setuju' },
                { value: '5', label: 'Sangat setuju' },
              ]}
            />
          </Box>
        ))}
      </Stack>
      <Group position="apart" mt="xl">
        <Text size="sm" color="red">
          {error}
        </Text>
        <Button onClick={send} loading={submit.isLoading}>
          Kirim penilaian
        </Button>
      </Group>
    </Surface>
  );
}

function CompletionView({ enr, cls, onRetake }) {
  const navigate = useNavigate();
  const [preview, setPreview] = useState(null);
  const certs = certificateStatus(enr, cls);
  const left = postTestAttemptsLeft(enr, cls);

  return (
    <Stack spacing="md">
      <Surface sx={{ textAlign: 'center' }} p="xl">
        <ThemeIcon size={64} radius={64} color="teal" variant="light" mx="auto">
          <IconTrophy size={32} />
        </ThemeIcon>
        <Text weight={800} sx={{ fontSize: 26 }} mt="md">
          Kelas selesai
        </Text>
        <Text color="dimmed">{enr.course.title}</Text>
        <SimpleGrid cols={2} spacing="md" mt="xl" sx={{ maxWidth: 480, margin: '24px auto 0' }}>
          <Paper p="md" sx={{ background: '#F0F7FF', borderRadius: 14 }}>
            <Text size="xs" color="dimmed">
              Learning Hours dari kelas ini
            </Text>
            <Text weight={800} sx={{ fontSize: 22 }} color="pelindo">
              {formatLH(enr.learningSeconds)}
            </Text>
          </Paper>
          <Paper p="md" sx={{ background: '#EDFCF4', borderRadius: 14 }}>
            <Text size="xs" color="dimmed">
              Sertifikat didapat
            </Text>
            <Text weight={800} sx={{ fontSize: 22 }} color="teal">
              {certs.filter((c) => c.earned).length} dari {certs.length}
            </Text>
          </Paper>
        </SimpleGrid>
      </Surface>

      {/* Di samping daftar langkah, dua kartu berdampingan terlalu sempit untuk sertifikat. */}
      <SimpleGrid cols={certs.length > 1 ? 2 : 1} spacing="md" breakpoints={[{ maxWidth: 1100, cols: 1 }]}>
        {certs.map((c) => (
          <Surface key={c.type}>
            {c.earned ? (
              <>
                <EarnedCertificate enrollmentId={enr.id} type={c.type} width={360} />
                <Button fullWidth variant="light" mt="md" onClick={() => setPreview(`lms-${enr.id}-${c.type}`)}>
                  Lihat sertifikat
                </Button>
              </>
            ) : (
              <Stack spacing="sm" align="center" justify="center" py="lg" sx={{ textAlign: 'center', height: '100%' }}>
                <ThemeIcon size={48} radius="xl" color="gray" variant="light">
                  <IconLock size={24} />
                </ThemeIcon>
                <Text weight={700}>{c.label}</Text>
                <Text size="sm" color="dimmed">
                  {c.reason}
                </Text>
                {c.type === 'completion' && left > 0 && enr.progress.postTest?.review !== 'WAITING' && (
                  <Button variant="default" leftIcon={<IconRotate size={16} />} onClick={onRetake}>
                    Ulangi post-test
                  </Button>
                )}
              </Stack>
            )}
          </Surface>
        ))}
      </SimpleGrid>
      <Group position="center">
        <Button variant="subtle" onClick={() => navigate('/belajar/perkembangan?tab=sertifikat')}>
          Lihat semua sertifikat
        </Button>
      </Group>

      <CertDetailModal id={preview} onClose={() => setPreview(null)} />
    </Stack>
  );
}

export default function Classroom() {
  const { enrollmentId } = useParams();
  const navigate = useNavigate();
  const { data: enr, isLoading } = useEnrollment(enrollmentId);
  const [selectedKey, setSelectedKeyRaw] = useState(null);
  // Ponsel (catatan user 2026-11-18): materi layar penuh, daftar langkah di laci bawah.
  const phone = useMediaQuery('(max-width: 768px)');
  const [stepsOpen, setStepsOpen] = useState(false);
  const [retakeIntent, setRetakeIntent] = useState(false);
  const setSelectedKey = (key) => {
    setRetakeIntent(false);
    setSelectedKeyRaw(key);
  };

  if (isLoading) return <PageLoader />;
  if (!enr) return null;
  const cls = enr.cls;
  // Kelas Qubisa: belajar di situs Qubisa, tanpa ruang belajar LMS.
  if (cls?.qubisa && enr.status !== 'PENDING_APPROVAL') return <QubisaClassStatus enr={enr} />;

  if (enr.status === 'PENDING_TRAVEL') return <TravelWait enr={enr} />;
  if (enr.status === 'PENDING_APPROVAL' || enr.status === 'REJECTED') {
    const pending = enr.status === 'PENDING_APPROVAL';
    return (
      <Container size={720}>
        <Surface p="xl" sx={{ textAlign: 'center' }}>
          <ThemeIcon size={60} radius={60} color={pending ? 'yellow' : 'red'} variant="light" mx="auto">
            <IconHourglass size={30} />
          </ThemeIcon>
          <Text weight={700} size="xl" mt="md">
            {pending ? 'Menunggu persetujuan Admin Corpu' : 'Pendaftaran ditolak'}
          </Text>
          <Text color="dimmed" mt={6}>
            {pending
              ? 'Ruang belajar terbuka setelah pendaftaran Anda disetujui. Anda tidak perlu melakukan apa pun.'
              : enr.travel?.status === 'REJECTED'
                ? `Atasan tidak mengizinkan perjalanan dinas. Alasan: ${enr.travel.reason}`
                : 'Biaya pendaftaran sudah dikembalikan ke wallet Anda.'}
          </Text>
          <Button mt="lg" variant="default" onClick={() => navigate('/belajar')}>
            Kembali ke beranda
          </Button>
        </Surface>
      </Container>
    );
  }

  // Ruang belajar terkunci sampai tanggal mulai kelas (keputusan user 2026-12-16).
  if (enrollmentWaitingStart(enr, cls)) {
    return (
      <Container size={720}>
        <TravelLetterBar enr={enr} />
        <Surface p="xl" sx={{ textAlign: 'center' }}>
          <ThemeIcon size={60} radius={60} color="cyan" variant="light" mx="auto">
            <IconHourglass size={30} />
          </ThemeIcon>
          <Text weight={700} size="xl" mt="md">
            Kelas belum dimulai
          </Text>
          <Text color="dimmed" mt={6}>
            Anda sudah terdaftar di {cls.name}. Ruang belajar, termasuk pre-test, dibuka saat kelas dimulai pada {formatDate(cls.startDate)}.
          </Text>
          <Group position="center" mt="lg">
            <Button variant="default" onClick={() => navigate('/belajar')}>
              Kembali ke beranda
            </Button>
            <Button variant="light" onClick={() => navigate(`/belajar/kursus/${cls.courseId}`)}>
              Lihat kursus
            </Button>
          </Group>
        </Surface>
      </Container>
    );
  }

  if (cls.contentStatus !== 'READY') {
    return (
      <Container size={720}>
        <TravelLetterBar enr={enr} />
        <Surface p="xl" sx={{ textAlign: 'center' }}>
          <ThemeIcon size={60} radius={60} color="blue" variant="light" mx="auto">
            <IconHourglass size={30} />
          </ThemeIcon>
          <Text weight={700} size="xl" mt="md">
            Materi sedang disiapkan
          </Text>
          <Text color="dimmed" mt={6}>
            Anda sudah terdaftar di {cls.name}. Ruang belajar terbuka setelah materi selesai disusun, sebelum kelas dimulai
            pada {formatDate(cls.startDate)}.
          </Text>
          <Button mt="lg" variant="default" onClick={() => navigate('/belajar')}>
            Kembali ke beranda
          </Button>
        </Surface>
      </Container>
    );
  }

  const steps = buildSteps(enr, cls);
  const current = steps.find((s) => s.status === 'current') || steps[steps.length - 1];
  const active = steps.find((s) => s.key === selectedKey && s.status !== 'locked') || current;
  const pr = enrollmentProgress(enr, cls);
  const totalMinutes = classTotalMinutes(cls);
  const goNext = () => {
    setSelectedKey(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Container size={1440}>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/belajar/jelajah?saya=1')}>
        Kursus Saya
      </Button>
      <TravelLetterBar enr={enr} />
      {phone && (
        <Surface p="sm" mb="md">
          <Group position="apart" noWrap spacing="sm">
            <Box sx={{ minWidth: 0 }}>
              <Text size="xs" color="dimmed" lineClamp={1}>
                {enr.course.title}
              </Text>
              <Text size="sm" weight={700} lineClamp={1}>
                {active.title}
              </Text>
            </Box>
            <Button size="xs" variant="light" onClick={() => setStepsOpen(true)}>
              Materi {pr.done}/{pr.total}
            </Button>
          </Group>
          <Progress value={pr.pct} radius="xl" mt={8} size="sm" color={pr.pct === 100 ? 'teal' : 'pelindo'} />
        </Surface>
      )}
      <Drawer opened={phone && stepsOpen} onClose={() => setStepsOpen(false)} position="bottom" size="80%" padding="md" title={<Text weight={700}>Daftar materi</Text>}>
        <Box sx={{ overflowY: 'auto', height: 'calc(100% - 40px)' }}>
          <StepList
            steps={steps}
            activeKey={active.key}
            onSelect={(k) => {
              setSelectedKey(k);
              setStepsOpen(false);
            }}
          />
        </Box>
      </Drawer>
      <Box sx={{ display: 'grid', gridTemplateColumns: '330px minmax(0, 1fr)', gap: 24, alignItems: 'start', '@media (max-width: 768px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Box sx={{ position: 'sticky', top: 88, '@media (max-width: 768px)': { display: 'none' } }}>
          <Surface p="md">
            <CoverArt cover={enr.course.cover} image={cls.images?.[0]?.dataUrl} title={enr.course.title} height={96} />
            <Text size="xs" color="dimmed" mt="sm">
              {cls.name} · {formatDateRange(cls.startDate, cls.endDate)}
            </Text>
            <Group position="apart" mt="md" mb={6}>
              <Text size="sm" weight={600}>
                Progres {pr.done} dari {pr.total}
              </Text>
              <Text size="sm" weight={600} color="pelindo">
                {pr.pct}%
              </Text>
            </Group>
            <Progress value={pr.pct} radius="xl" color={pr.pct === 100 ? 'teal' : 'pelindo'} />
            <Group spacing={8} mt="md" p={10} sx={{ background: '#F0F7FF', borderRadius: 10 }} noWrap>
              <IconClock size={18} color="#0B5FA5" />
              <Text size="sm">
                <b>{formatLH(enr.learningSeconds)}</b>{' '}
                <Text component="span" color="dimmed">
                  dari {formatMinutes(totalMinutes)} Learning Hours
                </Text>
              </Text>
            </Group>
            <Box mt="md">
              <StepList steps={steps} activeKey={active.key} onSelect={setSelectedKey} />
            </Box>
          </Surface>
        </Box>

        <Box>
          {active.type === 'pretest' && <PreTestView enr={enr} cls={cls} onNext={goNext} />}
          {active.type === 'chapter' && (
            <ChapterView key={active.chapterId} enr={enr} cls={cls} chapterId={active.chapterId} onNext={goNext} />
          )}
          {active.type === 'posttest' && (
            <PostTestView
              enr={enr}
              cls={cls}
              onNext={goNext}
              onSubmitted={() => setSelectedKey('posttest')}
              startRetake={retakeIntent}
            />
          )}
          {active.type === 'evaluation' && <EvaluationView enr={enr} />}
          {active.type === 'certificate' &&
            (enr.status === 'COMPLETED' ? (
              <CompletionView
                enr={enr}
                cls={cls}
                onRetake={() => {
                  setSelectedKeyRaw('posttest');
                  setRetakeIntent(true);
                }}
              />
            ) : gradedTests(cls).some((t) => enr.progress[t]?.review === 'WAITING') ? (
              <Surface p="xl" sx={{ textAlign: 'center' }}>
                <ThemeIcon size={60} radius={60} color="yellow" variant="light" mx="auto">
                  <IconHourglass size={30} />
                </ThemeIcon>
                <Text weight={700} size="xl" mt="md">
                  Sertifikat menunggu penilaian
                </Text>
                <Text color="dimmed" mt={6} maw={520} mx="auto">
                  Semua langkah kelas sudah Anda kerjakan. Kelas dinyatakan selesai dan sertifikat terbit setelah jawaban essay dan unggah
                  berkas Anda dinilai oleh penyelenggara kelas. Anda akan mendapat pemberitahuan.
                </Text>
              </Surface>
            ) : (
              <Alert color="gray">Selesaikan semua langkah untuk melihat sertifikat.</Alert>
            ))}
          {(() => {
            const ch = active.type === 'chapter' ? cls.chapters.find((c) => c.id === active.chapterId) : null;
            return (
              <ClassroomForum
                classId={cls.id}
                chapterId={ch?.id}
                chapterTitle={ch?.title}
                hideChapter={ch?.type === 'kuis' && !enr.progress.chapters[ch.id]}
              />
            );
          })()}
        </Box>
      </Box>
      {/* Catatan user: lanjutan dan kursus terkait di bawah ruang belajar. */}
      <Box mt={48}>
        <RelatedCourses course={enr.course} title={enr.status === 'COMPLETED' ? 'Lanjutkan ke kursus berikutnya' : 'Kursus lanjutan dan terkait'} />
      </Box>
    </Container>
  );
}
