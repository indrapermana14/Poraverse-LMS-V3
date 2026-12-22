import { ActionIcon, Anchor, Badge, Box, Button, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon, Tooltip } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import {
  IconArrowLeft,
  IconArrowRight,
  IconArticle,
  IconBook,
  IconDownload,
  IconCalendar,
  IconCheck,
  IconClock,
  IconCopy,
  IconExternalLink,
  IconFileText,
  IconListNumbers,
  IconPlayerPlay,
  IconShare,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useScope, useTrainerClass } from '@/data/hooks';
import { CHAPTER_TYPES } from '@/data/rules';
import { formatDateRange } from '@/data/format';
import { VideoPlayer } from '@/modules/content/VideoUpload';
import { EmptyState, PageLoader, SectionLabel, Surface } from '@/components/ui';
import ForumPanel from '@/modules/forum/ForumPanel';

const TYPE_ICON = { video: IconPlayerPlay, artikel: IconArticle, dokumen: IconFileText, link: IconExternalLink, kuis: IconListNumbers };
const hms = (min) => {
  const m = Number(min) || 0;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}:00`;
};
const copy = (text, message) =>
  navigator.clipboard
    ?.writeText(text)
    .then(() => showNotification({ message, color: 'teal' }))
    .catch(() => showNotification({ message: 'Tidak bisa menyalin. Salin manual dari kolom tautan.', color: 'red' }));

// Status sesi dari jadwal kelas (chapter tidak punya jadwal sendiri).
function sessionOf(cls) {
  const today = dayjs().format('YYYY-MM-DD');
  if (!cls.startDate) return { label: 'Belajar mandiri', color: 'grape' };
  if (cls.startDate > today) return { label: 'Akan datang', color: 'blue' };
  if (!cls.noEndDate && cls.endDate && cls.endDate < today) return { label: 'Sesi selesai', color: 'gray' };
  return { label: 'Sesi pembelajaran aktif', color: 'teal' };
}

function Chip({ icon: Icon, label, value, color }) {
  return (
    <Group spacing={6} noWrap sx={{ border: '1px solid #E4E8EE', borderRadius: 10, padding: '6px 12px', background: color ? '#F0F7FF' : '#fff' }}>
      <Icon size={16} color={color || '#667085'} />
      <Text size="sm" color={color ? 'pelindo' : undefined}>
        <b>{label}:</b> {value}
      </Text>
    </Group>
  );
}

// Satu chapter dari silabus kelas, dibuka dari Detail Kursus trainer.
export default function TrainerChapterPage() {
  const { id: paramId, classId, no } = useParams();
  const scope = useScope();
  const self = scope.kind === 'trainer';
  const id = self ? scope.trainerId : paramId;
  const navigate = useNavigate();
  const root = `/${useLocation().pathname.split('/')[1]}`;
  const { data, isLoading, error } = useTrainerClass(id, classId);
  const base = self ? `/trainer/kelas/${classId}` : `${root}/trainer/${id}/kelas/${classId}`;
  if (isLoading) return <PageLoader />;
  const idx = Number(no) - 1;
  const ch = data?.chapters?.[idx];
  if (error || !ch) {
    return (
      <Surface>
        <EmptyState title="Chapter tidak ditemukan" body={error?.userMessage} action={<Button onClick={() => navigate(base)}>Kembali ke detail kursus</Button>} />
      </Surface>
    );
  }
  const { cls } = data;
  const next = data.chapters[idx + 1];
  const points = (ch.points || []).filter((x) => x && x.trim());
  const session = sessionOf(cls);
  const TypeIcon = TYPE_ICON[ch.type] || IconArticle;
  const typeLabel = CHAPTER_TYPES[ch.type]?.label || ch.type;
  const ext = (ch.fileName.split('.').pop() || 'pdf').toUpperCase();

  const crumbs = [
    ...(self ? [['Jadwal Mengajar', '/trainer/jadwal']] : [['Trainer', `${root}/trainer`], ['Trainer Profile', `${root}/trainer/${id}`]]),
    [data.course.title, base],
  ];
  const cardTitle = (Icon, title, right) => (
    <Group position="apart" pb="sm" mb="md" sx={{ borderBottom: '1px solid #EEF1F5' }}>
      <Group spacing={8}>
        <Icon size={20} color="#0B5FA5" />
        <Text weight={700}>{title}</Text>
      </Group>
      {right}
    </Group>
  );

  return (
    <>
      <Group spacing={8} mb="md" noWrap sx={{ overflow: 'hidden' }}>
        <Button variant="subtle" color="dark" leftIcon={<IconArrowLeft size={16} />} px={0} onClick={() => navigate(base)} sx={{ flexShrink: 0 }}>
          Kembali ke Detail Kursus
        </Button>
        <Text color="dimmed" sx={{ flexShrink: 0 }}>
          |
        </Text>
        <Group spacing={6} noWrap sx={{ minWidth: 0, overflow: 'hidden', '@media (max-width: 768px)': { display: 'none' } }}>
          {crumbs.map(([label, to]) => (
            <Group key={to} spacing={6} noWrap sx={{ minWidth: 0 }}>
              <Anchor size="sm" color="dimmed" onClick={() => navigate(to)} lineClamp={1}>
                {label}
              </Anchor>
              <Text size="sm" color="dimmed">
                ›
              </Text>
            </Group>
          ))}
          <Text size="sm" weight={600} sx={{ flexShrink: 0 }}>
            Chapter {idx + 1}
          </Text>
        </Group>
      </Group>

      <Surface mb="lg">
        <Group position="apart" align="center" noWrap>
          <Group spacing={8}>
            <Badge size="lg" variant="light" leftSection={<TypeIcon size={13} />}>
              Chapter {idx + 1}
            </Badge>
            <Badge size="lg" variant="outline" color={session.color} leftSection={<Box sx={(t) => ({ width: 7, height: 7, borderRadius: 4, background: t.colors[session.color][6] })} />} sx={{ textTransform: 'none' }}>
              {session.label}
            </Badge>
          </Group>
          <Group spacing={10} noWrap sx={{ minWidth: 0 }}>
            <Tooltip label="Bagikan chapter (salin tautan)" withinPortal>
              <ActionIcon variant="default" size="lg" radius="md" onClick={() => copy(window.location.href, 'Tautan chapter disalin')} aria-label="Bagikan chapter">
                <IconShare size={18} />
              </ActionIcon>
            </Tooltip>
            <Text size="sm" color="dimmed" lineClamp={1}>
              Instruktur: <b>{(data.trainers || []).join(', ') || data.trainer.name}</b>
            </Text>
          </Group>
        </Group>
        <Text size="xs" color="dimmed" weight={700} mt="lg" sx={{ letterSpacing: 0.5 }}>
          NAMA CHAPTER
        </Text>
        <Text weight={800} sx={{ fontSize: 26, lineHeight: 1.25 }}>
          {ch.title}
        </Text>
        <Group spacing="sm" mt="md" pt="md" sx={{ borderTop: '1px solid #EEF1F5' }}>
          <Chip icon={IconCalendar} label="Pelaksanaan" value={`${cls.startDate ? formatDateRange(cls.startDate, cls.noEndDate ? null : cls.endDate) : 'Mandiri, kapan saja'}${cls.location ? ` · ${cls.location}` : ''}`} />
          <Chip icon={IconClock} label="Learning Hour" value={hms(ch.minutes)} color="#0B5FA5" />
          <Chip icon={TypeIcon} label="Tipe" value={typeLabel} />
        </Group>
      </Surface>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 400px', gap: 20, alignItems: 'start', '@media (max-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Stack spacing="lg">
          <Surface>
            {cardTitle(
              IconFileText,
              'Deskripsi Chapter',
              <Text size="xs" color="dimmed">
                {data.course.category || data.course.title}
              </Text>,
            )}
            {ch.summary ? (
              <Box sx={{ borderLeft: '3px solid #0B5FA5', background: '#F5F9FF', borderRadius: '0 10px 10px 0', padding: '12px 16px' }}>
                <Text size="sm" italic>
                  “{ch.summary}”
                </Text>
              </Box>
            ) : (
              <Text size="sm" color="dimmed">
                Belum ada ringkasan.
              </Text>
            )}
            {ch.type === 'artikel' && ch.body && (
              <Text size="sm" mt="md" sx={{ lineHeight: 1.8, whiteSpace: 'pre-line', textAlign: 'justify' }}>
                {ch.body}
              </Text>
            )}
            {points.length > 0 && (
              <Box mt="md" pt="md" sx={{ borderTop: '1px solid #EEF1F5' }}>
                <Text weight={700} size="sm" mb="xs">
                  Pokok bahasan:
                </Text>
                <SimpleGrid cols={points.length >= 3 ? 3 : points.length} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
                  {points.map((x, i) => (
                    <Paper key={i} p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 10 }}>
                      <Text size="sm">
                        <b>{i + 1}.</b> {x}
                      </Text>
                    </Paper>
                  ))}
                </SimpleGrid>
              </Box>
            )}
          </Surface>

          {ch.type === 'dokumen' && (
            <Surface>
              {cardTitle(IconBook, 'Materi & Bahan Bacaan')}
              {ch.fileName ? (
                <Paper p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 10 }}>
                  <Group noWrap spacing={12} position="apart">
                    <Group noWrap spacing={12} sx={{ minWidth: 0 }}>
                      <Box sx={{ width: 42, height: 42, flexShrink: 0, borderRadius: 8, background: ext === 'PDF' ? '#FEF3F2' : '#EFF8FF', color: ext === 'PDF' ? '#D92D20' : '#175CD3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                        {ext}
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Text size="sm" weight={600} lineClamp={1}>
                          {ch.fileName}
                        </Text>
                        <Text size="xs" color="dimmed">
                          Dibaca peserta di ruang belajar
                        </Text>
                      </Box>
                    </Group>
                    <Tooltip label="Berkas contoh prototype tidak disertakan" withinPortal>
                      <Box>
                        <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} disabled>
                          Unduh
                        </Button>
                      </Box>
                    </Tooltip>
                  </Group>
                </Paper>
              ) : (
                <Text size="sm" color="dimmed">
                  Berkas belum diunggah.
                </Text>
              )}
            </Surface>
          )}

          {ch.type === 'kuis' && (
            <Surface>
              {cardTitle(IconListNumbers, `Soal Kuis (${ch.questions.length})`, <Text size="xs" color="dimmed">Centang = kunci jawaban, tidak terlihat peserta</Text>)}
              {ch.questions.length === 0 ? (
                <Text size="sm" color="dimmed">
                  Soal belum disusun.
                </Text>
              ) : (
                <Stack spacing="sm">
                  {ch.questions.map((q, i) => (
                    <Paper key={q.id || i} p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 10 }}>
                      <Text size="sm" weight={600} mb={6}>
                        {i + 1}. {q.text}
                      </Text>
                      <Stack spacing={4}>
                        {q.options.map((o, j) => (
                          <Group key={j} spacing={6} noWrap>
                            {j === q.answer ? (
                              <ThemeIcon size={18} radius="xl" color="teal">
                                <IconCheck size={12} />
                              </ThemeIcon>
                            ) : (
                              <Box sx={{ width: 18, height: 18, flexShrink: 0, borderRadius: 9, border: '1px solid #D0D5DD' }} />
                            )}
                            <Text size="sm" weight={j === q.answer ? 600 : 400}>
                              {o}
                            </Text>
                          </Group>
                        ))}
                      </Stack>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Surface>
          )}
        </Stack>

        <Surface>
          <Group position="apart" pb="sm" mb="md" sx={{ borderBottom: '1px solid #EEF1F5' }}>
            <Text weight={700}>Detail Chapter</Text>
            <Badge variant="outline" color="grape" sx={{ textTransform: 'none' }}>
              {typeLabel}
            </Badge>
          </Group>
          <SectionLabel>Tipe chapter</SectionLabel>
          <Group spacing={8} sx={{ border: '1px solid #E4E8EE', borderRadius: 10, padding: '10px 12px', background: '#F8FAFC' }}>
            <TypeIcon size={16} color="#0B5FA5" />
            <Text size="sm" weight={600}>
              {typeLabel}
            </Text>
            {ch.type === 'kuis' && (
              <Text size="sm" color="dimmed">
                · {ch.questions.length} soal
              </Text>
            )}
          </Group>
          {ch.url && (
            <Box mt="md">
              <SectionLabel>{ch.type === 'video' ? 'Tautan video' : 'Link pembelajaran'}</SectionLabel>
              <Box sx={{ border: '1px solid #B2DDFF', borderRadius: 12, padding: 12, background: '#F5F9FF' }}>
                <Text size="sm" color="pelindo" weight={600} sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}>
                  {ch.url}
                </Text>
                <SimpleGrid cols={2} spacing="xs" mt="sm">
                  <Button variant="default" leftIcon={<IconCopy size={16} />} onClick={() => copy(ch.url, 'Tautan disalin')}>
                    Salin Link
                  </Button>
                  <Button component="a" href={ch.url} target="_blank" rel="noreferrer" rightIcon={<IconExternalLink size={16} />}>
                    Buka Link
                  </Button>
                </SimpleGrid>
              </Box>
            </Box>
          )}
          {ch.type === 'video' && (
            <Box mt="md" sx={{ borderRadius: 14, overflow: 'hidden' }}>
              <VideoPlayer video={ch.video || { name: ch.title, sample: true }} minutes={ch.minutes} height={210} />
            </Box>
          )}
        </Surface>
      </Box>

      <Group position="apart" mt="xl" pt="lg" sx={{ borderTop: '1px solid #E4E8EE' }}>
        <Button variant="default" leftIcon={<IconArrowLeft size={16} />} onClick={() => navigate(base)}>
          Kembali ke Silabus Kursus
        </Button>
        {next ? (
          <Button rightIcon={<IconArrowRight size={16} />} onClick={() => navigate(`${base}/chapter/${idx + 2}`)}>
            Lanjut ke Chapter {idx + 2}
          </Button>
        ) : (
          <Text size="sm" color="dimmed">
            Chapter terakhir
          </Text>
        )}
      </Group>
      <Surface p="lg" mt="lg">
        <ForumPanel key={ch.id} level="chapter" classId={classId} chapterId={ch.id} />
      </Surface>
    </>
  );
}
