import { richPlain } from '@/data/richText';
import { useEffect, useRef, useState } from 'react';
import { ActionIcon, Avatar, Badge, Box, Button, Group, Modal, SegmentedControl, Pagination, Paper, Progress, Select, SimpleGrid, Stack, Table, Tabs, Text, Textarea, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconArrowLeft, IconBell, IconBook, IconCheck, IconChevronRight, IconClock, IconDownload, IconSend, IconStarFilled, IconUser, IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Crumbs } from '../components/TrainerBits';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useRemindParticipant, useScope, useTrainerClass } from '@/data/hooks';
import { CHAPTER_TYPES } from '@/data/rules';
import { formatDate, formatDateRange, formatDateTime, formatMinutes, initials } from '@/data/format';
import { downloadExcel } from '@/components/download';
import useWidth from '@/components/useWidth';
import Eval3Results from '@/modules/eval3/Eval3Results';
import ParticipantManager from '@/modules/classops/ParticipantManager';
import AttendancePanel, { confirmLeaveAttendance } from '@/modules/classops/AttendancePanel';
import ForumPanel from '@/modules/forum/ForumPanel';
import { EmptyState, PageLoader, SectionLabel, StatCard, Surface } from '@/components/ui';

const STATUS = {
  PENDING_APPROVAL: { label: 'Menunggu persetujuan', color: 'yellow' },
  NOT_STARTED: { label: 'Belum mulai', color: 'gray' },
  ONGOING: { label: 'Sedang belajar', color: 'blue' },
  COMPLETED: { label: 'Selesai', color: 'teal' },
};
const STEPS = ['PENDING_APPROVAL', 'NOT_STARTED', 'ONGOING', 'COMPLETED'];
// Sedang belajar tanpa progres = belum mulai.
const stepOf = (p) => (p.status === 'ONGOING' && !p.progress ? 'NOT_STARTED' : p.status);
const hms = (min) => `${String(Math.floor((Number(min) || 0) / 60)).padStart(2, '0')}:${String((Number(min) || 0) % 60).padStart(2, '0')}:00`;
const PER_PAGE = 10;
// Tab yang bisa dituju lewat tautan (notifikasi forum, daftar peserta di Dashboard trainer).
const LINK_TABS = { '?tab=forum': 'forum', '?tab=peserta': 'peserta' };

// Detail kelas yang diajar trainer: silabus, peserta dan progres, evaluasi.
export default function TrainerClassPage() {
  const { id: paramId, classId } = useParams();
  const scope = useScope();
  // Panel Trainer: kelasnya sendiri, hanya melihat, tanpa data yang bukan urusannya.
  const self = scope.kind === 'trainer';
  const id = self ? scope.trainerId : paramId;
  const navigate = useNavigate();
  const root = `/${useLocation().pathname.split('/')[1]}`;
  const { data, isLoading, error } = useTrainerClass(id, classId);
  // Notifikasi balasan forum membuka tab Forum lewat ?tab=forum.
  const { search, state } = useLocation();
  const [tab, setTab] = useState(LINK_TABS[search] || 'silabus');
  useEffect(() => {
    if (LINK_TABS[search]) setTab(LINK_TABS[search]);
  }, [search]);
  const [attDirty, setAttDirty] = useState(false); // absensi belum disimpan
  const [level, setLevel] = useState('1');
  const [entity, setEntity] = useState('all');
  const [person, setPerson] = useState(null);
  const [page, setPage] = useState(1);
  // Daftar peserta mengikuti lebar tempatnya: tabel penuh, tabel ringkas, atau kartu.
  const [listRef, width] = useWidth();
  const compact = width > 0 && width < 990;
  const cards = width > 0 && width < 730;
  // Tab digeser ke samping di layar sempit; tab yang terbuka selalu terlihat.
  const tabList = useRef(null);
  useEffect(() => {
    const el = tabList.current?.querySelector('[data-active]');
    if (el) tabList.current.scrollLeft = el.offsetLeft - 24;
  }, [tab, !!data]); // eslint-disable-line react-hooks/exhaustive-deps
  const base = self ? `/trainer/kelas/${classId}` : `${root}/trainer/${id}/kelas/${classId}`;
  // Dari kalender, kembali ke kalender di bulan yang sama.
  const back = () => navigate(self ? state?.back || '/trainer/jadwal' : `${root}/trainer/${id}`);
  if (isLoading) return <PageLoader />;
  if (error || !data) {
    return (
      <Surface>
        <EmptyState title="Kelas tidak ditemukan" body={error?.userMessage} action={<Button onClick={back}>{self ? 'Kembali ke Jadwal Mengajar' : 'Kembali ke profil trainer'}</Button>} />
      </Surface>
    );
  }
  const { cls, course, chapters, participants } = data;
  const entities = [...new Set(participants.map((p) => p.entityName))].sort();
  const shown = participants.filter((p) => entity === 'all' || p.entityName === entity);
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE));
  const current = Math.min(page, pages);
  const exportXls = () =>
    downloadExcel(
      ['Nama', 'NIPP', 'Entitas', 'Progres (%)', 'Pre-test', 'Post-test', 'Status'],
      shown.map((p) => [p.name, p.nipp, p.entityName, p.progress, p.preTest ?? '-', p.postTest ?? '-', STATUS[stepOf(p)]?.label || p.status]),
      `peserta-${course.title}-${cls.name}`,
      `Peserta ${course.title} · ${cls.name}`,
    );

  return (
    <>
      <Group spacing={8} mb="md" noWrap sx={{ overflow: 'hidden' }}>
        <Button variant="subtle" color="dark" leftIcon={<IconArrowLeft size={16} />} px={0} onClick={back} sx={{ flexShrink: 0 }}>
          {self ? 'Kembali ke Jadwal Mengajar' : 'Kembali ke Profil Trainer'}
        </Button>
        {!self && (
          <>
            <Text color="dimmed">|</Text>
            <Box sx={{ minWidth: 0, '@media (max-width: 768px)': { display: 'none' } }}>
              <Crumbs items={[['LMS', null], ['Trainer', `${root}/trainer`], ['Trainer Profile', `${root}/trainer/${id}`], ['Detail Kursus', null]]} />
            </Box>
          </>
        )}
      </Group>
      <Surface mb="lg">
        <Group position="apart" align="flex-start">
          <Group spacing={8}>
            {course.category && (
              <Badge variant="light" sx={{ textTransform: 'uppercase' }}>
                {course.category}
              </Badge>
            )}
            <Text size="sm" weight={600}>
              {cls.name}
            </Text>
          </Group>
          {data.ratingCount > 0 && (
            <Group spacing={4}>
              <IconStarFilled size={16} style={{ color: "#F79009" }} />
              <Text weight={700}>{data.rating} / 5.0</Text>
              <Text size="sm" color="dimmed">
                ({data.ratingCount} Rating)
              </Text>
            </Group>
          )}
        </Group>
        <Text weight={800} mt={6} sx={{ fontSize: 24 }}>
          {course.title}
        </Text>
        {course.description && (
          <Text size="sm" color="dimmed" mt={4} sx={{ lineHeight: 1.7 }} lineClamp={3}>
            {richPlain(course.description)}
          </Text>
        )}
        <Text size="sm" mt="sm">
          Instruktur: <b>{(data.instructors || []).map((x) => (x.position ? `${x.name} (${x.position})` : x.name)).join(', ') || data.trainer.name}</b>
        </Text>
      </Surface>
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Learning Hour (LH)" value={cls.minutes ? formatMinutes(cls.minutes) : '-'} foot="Total durasi pembelajaran" color="blue" />
        <StatCard
          label="Periode Kursus"
          value={cls.startDate ? formatDateRange(cls.startDate, cls.noEndDate ? null : cls.endDate) : 'Tanpa jadwal'}
          foot={!cls.startDate ? 'Belajar kapan saja' : cls.startDate > dayjs().format('YYYY-MM-DD') ? 'Akan datang' : !cls.noEndDate && cls.endDate && cls.endDate < dayjs().format('YYYY-MM-DD') ? 'Selesai' : 'Aktif & terjadwal'}
          color="gray"
        />
        <StatCard label="List Peserta Terdaftar" value={`${participants.length} Orang`} foot={`Dari ${entities.length} entitas`} color="teal" />
        <StatCard label="Rating Kursus" value={data.rating != null ? `${data.rating} / 5.0` : '-'} foot={data.ratingCount ? `Tingkat kepuasan ${Math.round((data.satisfied / data.ratingCount) * 100)}%` : 'Belum ada evaluasi'} color="yellow" />
      </SimpleGrid>

      {/* Tab baru cukup ditambah di daftar ini dan diberi blok `tab === '...'` di bawah. */}
      <Tabs value={tab} onTabChange={(v) => confirmLeaveAttendance(attDirty) && setTab(v)} mb="lg">
        <Tabs.List ref={tabList} sx={{ position: 'relative', flexWrap: 'nowrap', overflowX: 'auto', overflowY: 'hidden', borderBottom: 'none', boxShadow: 'inset 0 -2px 0 #DEE2E6', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, '& > button': { flexShrink: 0, marginBottom: 0 } }}>
          <Tabs.Tab value="silabus">Chapter & Silabus Materi ({chapters.length})</Tabs.Tab>
          <Tabs.Tab value="peserta">List Peserta & Progress ({participants.length})</Tabs.Tab>
          {!self && <Tabs.Tab value="absensi">Absensi</Tabs.Tab>}
          {!self && <Tabs.Tab value="kelola">Kelola Peserta</Tabs.Tab>}
          <Tabs.Tab value="evaluasi">Evaluasi & Ulasan Rating</Tabs.Tab>
          <Tabs.Tab value="forum">Forum</Tabs.Tab>
        </Tabs.List>
      </Tabs>

      {/* Absensi dan kelola peserta: Vendor penyelenggara dan Admin Corpu mengubah, Subcon hanya melihat (diatur di komponennya). */}
      {tab === 'absensi' && <AttendancePanel classId={classId} onDirtyChange={setAttDirty} />}
      {tab === 'kelola' && <ParticipantManager classId={classId} />}
      {tab === 'forum' && (
        <Surface p="lg">
          <ForumPanel level="class" classId={classId} />
        </Surface>
      )}

      {tab === 'silabus' && (
        <Surface>
          <Group position="apart" mb="md" align="flex-start">
            <Box>
              <Group spacing={8}>
                <IconBook size={20} color="#0B5FA5" />
                <Text weight={700}>Struktur Kurikulum & Chapter Pembelajaran</Text>
              </Group>
              <Text size="xs" color="dimmed">
                Klik kartu chapter untuk membuka detail chapter, deskripsi, Learning Hour, dan materinya.
              </Text>
            </Box>
            <Badge variant="light" sx={{ textTransform: 'none' }}>
              Total: {formatMinutes(cls.minutes)} Learning Hours
            </Badge>
          </Group>
          {chapters.length === 0 ? (
            <EmptyState title="Chapter belum disusun" />
          ) : (
            <Stack spacing="sm">
              {chapters.map((c, i) => (
                <UnstyledButton
                  key={c.id}
                  onClick={() => navigate(`${base}/chapter/${i + 1}`)}
                  sx={{ border: '1px solid #E4E8EE', borderRadius: 14, padding: 14, '&:hover': { borderColor: '#A8CDEC', background: '#FAFCFF' } }}
                >
                  <Group position="apart" noWrap>
                    <Group noWrap spacing={14} sx={{ minWidth: 0 }}>
                      <ThemeIcon size={36} radius="md" variant="light">
                        <Text weight={700}>{i + 1}</Text>
                      </ThemeIcon>
                      <Box sx={{ minWidth: 0 }}>
                        <Text size="xs" color="dimmed" weight={600}>
                          Chapter {i + 1}
                        </Text>
                        <Text weight={700} lineClamp={2}>
                          {c.title}
                        </Text>
                        <Group spacing={6} mt={2} noWrap align="flex-start">
                          <IconClock size={13} color="#667085" style={{ flexShrink: 0, marginTop: 3 }} />
                          <Text size="xs" color="dimmed">
                            {hms(c.minutes)} • {cls.startDate ? formatDateRange(cls.startDate, cls.noEndDate ? null : cls.endDate) : 'Tanpa jadwal'} • Tipe: {CHAPTER_TYPES[c.type]?.label || c.type}
                          </Text>
                        </Group>
                      </Box>
                    </Group>
                    <Group spacing={4} noWrap sx={{ color: '#0B5FA5', flexShrink: 0 }}>
                      <Text size="sm" weight={600} color="pelindo" sx={{ '@media (max-width: 576px)': { display: 'none' } }}>
                        Buka Chapter
                      </Text>
                      <IconChevronRight size={16} />
                    </Group>
                  </Group>
                </UnstyledButton>
              ))}
            </Stack>
          )}
        </Surface>
      )}

      {tab === 'peserta' && (
        <Surface p={0} sx={{ overflow: 'hidden' }}>
          <Group position="apart" p="md">
            <Select
              aria-label="Entitas"
              placeholder="Semua entitas"
              data={entities}
              value={entity === 'all' ? null : entity}
              onChange={(v) => {
                setEntity(v || 'all');
                setPage(1);
              }}
              clearable
              searchable={entities.length > 8}
              nothingFound="Tidak ditemukan"
              sx={{ width: 320, maxWidth: '100%', '@media (max-width: 576px)': { width: '100%' } }}
            />
            {!self && (
              <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} onClick={exportXls} disabled={!shown.length}>
                Export Excel
              </Button>
            )}
          </Group>
          {shown.length === 0 ? (
            <EmptyState title="Belum ada peserta" />
          ) : (
            <Box ref={listRef} sx={{ overflowX: 'auto' }}>
              {cards && (
                <Stack spacing="sm" px="md" pb="md">
                  {shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((p) => (
                    <UnstyledButton key={p.id} onClick={() => setPerson(p)} aria-label={`Detail peserta ${p.name}`} sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: 12, '&:hover': { borderColor: '#A8CDEC', background: '#FAFCFF' } }}>
                      <Group position="apart" noWrap align="flex-start">
                        <Box sx={{ minWidth: 0 }}>
                          <Text size="sm" weight={600}>
                            {p.name}
                          </Text>
                          <Text size="xs" color="dimmed">
                            {[p.nipp, p.entityName].filter(Boolean).join(' · ')}
                          </Text>
                        </Box>
                        <Badge size="sm" variant="light" color={STATUS[stepOf(p)]?.color || 'gray'} sx={{ textTransform: 'none', flexShrink: 0 }}>
                          {STATUS[stepOf(p)]?.label || p.status}
                        </Badge>
                      </Group>
                      <Group spacing={8} noWrap mt={10}>
                        <Progress value={p.progress} sx={{ flex: 1 }} />
                        <Text size="xs">{p.progress}%</Text>
                        <Text size="xs" weight={600}>
                          Nilai {p.postTest ?? '-'}
                        </Text>
                        <IconChevronRight size={16} color="#0B5FA5" />
                      </Group>
                    </UnstyledButton>
                  ))}
                </Stack>
              )}
              {!cards && <Table verticalSpacing={10} horizontalSpacing={18} highlightOnHover sx={{ '& td:not(:first-of-type)': { minWidth: '0 !important' }, ...(compact ? { '& th:nth-of-type(2), & th:nth-of-type(3), & td:nth-of-type(2), & td:nth-of-type(3)': { display: 'none' } } : {}) }}>
                <thead>
                  <tr>
                    <th>Peserta</th>
                    <th>NIPP</th>
                    <th>Entitas / Company</th>
                    <th>Progress Belajar</th>
                    <th>Nilai Akhir</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.slice((current - 1) * PER_PAGE, current * PER_PAGE).map((p) => (
                    <tr key={p.id}>
                      <td>
                        <Text size="sm" weight={600}>
                          {p.name}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {compact ? [p.nipp, p.entityName].filter(Boolean).join(' · ') : 'Peserta aktif'}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm">{p.nipp}</Text>
                      </td>
                      <td>
                        <Text size="sm">{p.entityName}</Text>
                      </td>
                      <td style={{ minWidth: 140 }}>
                        <Group spacing={8} noWrap>
                          <Progress value={p.progress} sx={{ flex: 1, minWidth: 70 }} />
                          <Text size="xs">{p.progress}%</Text>
                        </Group>
                      </td>
                      <td>
                        <Text size="sm" weight={600}>
                          {p.postTest != null ? `${p.postTest} / 100` : '-'}
                        </Text>
                      </td>
                      <td>
                        <Badge size="sm" variant="light" color={STATUS[stepOf(p)]?.color || 'gray'} sx={{ textTransform: 'none' }}>
                          {STATUS[stepOf(p)]?.label || p.status}
                        </Badge>
                      </td>
                      <td>
                        <Button size="xs" variant="subtle" onClick={() => setPerson(p)}>
                          Detail Peserta
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>}
            </Box>
          )}
          {pages > 1 && (
            <Group position="apart" p="md">
              <Text size="sm" color="dimmed">
                {shown.length} peserta
              </Text>
              <Pagination page={current} onChange={setPage} total={pages} size="sm" />
            </Group>
          )}
        </Surface>
      )}

      {tab === 'evaluasi' && (
        <>
          {data.eval3 && (
            <Group position="apart" mb="md" spacing="sm">
              <SegmentedControl
                value={level}
                onChange={setLevel}
                data={[
                  { value: '1', label: 'Level 1 · Penilaian peserta' },
                  { value: '3', label: 'Level 3 · Penilaian atasan' },
                ]}
              />
              <Text size="xs" color="dimmed" sx={{ maxWidth: 520 }}>
                {level === '1'
                  ? 'Diisi peserta setelah kelas selesai: kepuasan terhadap materi, trainer, dan penyelenggaraan.'
                  : 'Diisi atasan untuk menilai penerapan di pekerjaan. Jadwal dihitung dari tanggal tiap peserta selesai, jadi tetap bisa diisi setelah periode kelas berakhir.'}
              </Text>
            </Group>
          )}
          {data.eval3 && level === '3' ? (
            <Eval3Results classId={classId} trainerId={id} />
          ) : (
          <Box sx={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: 20, alignItems: 'start', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
            <Surface>
              {!data.ratingCount ? (
                <Text size="sm" color="dimmed">
                  Belum ada evaluasi dari peserta.
                </Text>
              ) : (
                <>
                  <Box sx={{ textAlign: 'center' }}>
                    <Text weight={800} sx={{ fontSize: 44, lineHeight: 1.1 }}>
                      {data.rating}
                    </Text>
                    <Group spacing={2} position="center" my={4}>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <IconStarFilled key={n} size={16} style={{ color: n <= Math.round(data.rating) ? '#F79009' : '#E4E8EE' }} />
                      ))}
                    </Group>
                    <Text size="sm" color="dimmed">
                      Berdasarkan {data.ratingCount} peserta
                    </Text>
                  </Box>
                  <Stack spacing={6} mt="md">
                    {data.stars.map((s) => (
                      <Group key={s.star} spacing={8} noWrap>
                        <Text size="sm" sx={{ width: 30 }}>
                          {s.star} ★
                        </Text>
                        <Progress value={(s.count / data.ratingCount) * 100} color="yellow" sx={{ flex: 1 }} />
                        <Text size="xs" color="dimmed" sx={{ width: 36, textAlign: 'right' }}>
                          {Math.round((s.count / data.ratingCount) * 100)}%
                        </Text>
                      </Group>
                    ))}
                  </Stack>
                </>
              )}
            </Surface>
            <Surface>
              <Text weight={700} mb="sm">
                Ulasan Terbaru Peserta{data.reviewCount > data.reviews.length ? ` (10 dari ${data.reviewCount})` : ''}
              </Text>
              {data.reviews.length === 0 ? (
                <Text size="sm" color="dimmed">
                  Belum ada ulasan tertulis.
                </Text>
              ) : (
                <Stack spacing="xs">
                  {data.reviews.map((r, i) => (
                    <Paper key={i} p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 10 }}>
                      <Group position="apart" mb={4}>
                        <Text size="sm" weight={600}>
                          {r.name || 'Peserta'}
                          {r.entity ? ` (${r.entity})` : ''}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {r.rating ? `${r.rating} ★` : ''} {r.at ? `· ${formatDate(r.at)}` : r.month ? `· ${dayjs(`${r.month}-01`).locale('id').format('MMMM YYYY')}` : ''}
                        </Text>
                      </Group>
                      <Text size="sm" italic>
                        “{r.text}”
                      </Text>
                    </Paper>
                  ))}
                </Stack>
              )}
            </Surface>
          </Box>
          )}
        </>
      )}

      <ParticipantModal person={person && participants.find((x) => x.id === person.id)} chapters={chapters} data={data} trainerId={id} self={self} onClose={() => setPerson(null)} />
    </>
  );
}

const REMINDERS = [
  ['Lanjut belajar', (p, title) => `Halo ${p.name}, progres Anda di ${title} baru ${p.progress}%. Yuk lanjutkan chapter berikutnya agar kelas selesai tepat waktu.`],
  ['Kerjakan post-test', (p, title) => `Halo ${p.name}, jangan lupa mengerjakan post-test ${title} supaya nilai akhir dan sertifikat Anda bisa diterbitkan.`],
  ['Isi evaluasi', (p, title) => `Halo ${p.name}, terima kasih sudah mengikuti ${title}. Mohon isi evaluasi kelas untuk membantu kami memperbaiki pelatihan.`],
];
const WALLET = { IW: 'Individual Wallet', CW: 'Corporate Wallet', GW: 'Group Wallet', EW: 'Entitas Wallet' };

function StepDot({ done, current }) {
  return (
    <ThemeIcon size={30} radius="xl" color={done ? (current ? 'pelindo' : 'teal') : 'gray'} variant={done ? 'filled' : 'light'}>
      {done ? <IconCheck size={16} /> : <Box sx={{ width: 8, height: 8, borderRadius: 4, background: '#D0D5DD' }} />}
    </ThemeIcon>
  );
}

function ParticipantModal({ person: p, chapters, data, trainerId, self, onClose }) {
  const remind = useRemindParticipant();
  const [msg, setMsg] = useState('');
  const [composing, setComposing] = useState(false);
  const close = () => {
    setComposing(false);
    setMsg('');
    onClose();
  };
  if (!p) return <Modal opened={false} onClose={close} />;
  const step = STEPS.indexOf(stepOf(p));
  const title = `${data.course.title} · ${data.cls.name}`;
  const doneCount = (p.chapterDone || []).filter(Boolean).length;
  const steps = [
    { key: 'PENDING_APPROVAL', label: data.wallet.needApproval ? `Persetujuan ${WALLET[data.wallet.method]}` : 'Terdaftar', date: p.enrolledAt },
    { key: 'NOT_STARTED', label: 'Belum mulai', date: data.cls.startDate },
    { key: 'ONGOING', label: 'Sedang belajar', date: null },
    { key: 'COMPLETED', label: 'Selesai', date: p.completedAt },
  ];
  const send = () => remind.mutate({ trainerId, classId: data.cls.id, enrollmentId: p.id, message: msg }, { onSuccess: () => { setComposing(false); setMsg(''); } });
  return (
    <Modal
      opened={!!p}
      onClose={close}
      size={980}
      centered
      zIndex={300}
      padding={0}
      withCloseButton={false}
      styles={{ modal: { overflow: 'hidden', borderRadius: 18 } }}
    >
      <Group position="apart" p="lg" sx={{ borderBottom: '1px solid #EEF1F5' }} noWrap>
        <Group spacing="sm" noWrap>
          <ThemeIcon size={44} radius="md" variant="light">
            <IconUser size={22} />
          </ThemeIcon>
          <Box>
            <Text weight={800} size="lg">
              Detail Peserta
            </Text>
            <Text size="sm" color="dimmed">
              {self ? 'Progres, tahapan kelas, dan sertifikat peserta' : 'Progres, tahapan kelas, atasan, sertifikat, dan pengingat peserta'}
            </Text>
          </Box>
        </Group>
        <ActionIcon size="lg" onClick={close} aria-label="Tutup">
          <IconX size={20} />
        </ActionIcon>
      </Group>

      <Box p="lg" sx={{ maxHeight: 'calc(100vh - 220px)', overflowY: 'auto' }}>
        <Paper p="lg" mb="lg" sx={{ background: 'linear-gradient(90deg, #F5F9FF, #FFFFFF)', border: '1px solid #E4EEF8', borderRadius: 16 }}>
          <Group position="apart" align="center" spacing="md">
            <Group noWrap spacing="md" sx={{ minWidth: 0 }}>
              <Avatar size={64} radius={32} color="pelindo" sx={{ '@media (max-width: 576px)': { display: 'none' } }}>
                {initials(p.name)}
              </Avatar>
              <Box>
                <Group spacing={8}>
                  <Text weight={800} size="lg">
                    {p.name}
                  </Text>
                  <Badge variant="outline" color={STATUS[stepOf(p)]?.color || 'gray'} sx={{ textTransform: 'none' }}>
                    {STATUS[stepOf(p)]?.label || p.status}
                  </Badge>
                  {p.sample && (
                    <Badge variant="light" color="gray" sx={{ textTransform: 'none' }}>
                      Peserta contoh
                    </Badge>
                  )}
                </Group>
                <Text size="sm" color="dimmed">
                  <b>{p.nipp}</b> • {p.entityName}
                  {p.org ? ` • ${p.org}` : ''}
                </Text>
                <Text size="xs" color="dimmed" mt={2}>
                  Terdaftar {p.enrolledAt ? formatDate(p.enrolledAt) : '-'}
                  {p.completedAt ? ` • Selesai ${formatDate(p.completedAt)}` : ''}
                </Text>
              </Box>
            </Group>
            <Box sx={{ textAlign: 'right', flexShrink: 0, '@media (max-width: 576px)': { textAlign: 'left' } }}>
              <Text size="xs" color="dimmed" weight={700}>
                NILAI AKHIR
              </Text>
              <Text weight={800} sx={{ fontSize: 30, lineHeight: 1.1 }}>
                {p.postTest != null ? `${p.postTest} / 100` : '-'}
              </Text>
              {p.passed != null && (
                <Text size="xs" color={p.passed ? 'teal' : 'red'} weight={600}>
                  {p.passed ? 'Lulus' : 'Belum lulus'}
                </Text>
              )}
            </Box>
          </Group>
          <SimpleGrid cols={self ? 3 : 4} spacing="sm" mt="md" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
            {[
              ['Pre-test', p.preTest != null ? `${p.preTest} / 100` : '-'],
              ['Post-test', p.postTest != null ? `${p.postTest} / 100` : '-'],
              ['Learning Hours', `${p.learningHours || 0} jam`],
              ...(self ? [] : [['Rating dari peserta', p.rating != null ? `${p.rating} / 5` : 'Belum menilai']]),
            ].map(([k, v]) => (
              <Box key={k} sx={{ background: '#fff', border: '1px solid #EEF1F5', borderRadius: 10, padding: '8px 12px' }}>
                <Text size="xs" color="dimmed">
                  {k}
                </Text>
                <Text size="sm" weight={700}>
                  {v}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Paper>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1fr)', gap: 24, '@media (max-width: 860px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
          <Box>
            <Group position="apart" mb="sm">
              <Text weight={700}>Progress Chapter</Text>
              <Text size="sm" color="dimmed" weight={600}>
                {doneCount} / {chapters.length} Selesai
              </Text>
            </Group>
            <Stack spacing="xs">
              {chapters.map((c, i) => {
                const done = p.chapterDone?.[i];
                return (
                  <Group key={c.id} position="apart" noWrap sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: '10px 14px' }}>
                    <Group noWrap spacing={10} sx={{ minWidth: 0 }}>
                      <ThemeIcon size={26} radius="xl" variant="light" color={done ? 'teal' : 'gray'}>
                        <Text size="xs" weight={700}>
                          {i + 1}
                        </Text>
                      </ThemeIcon>
                      <Box sx={{ minWidth: 0 }}>
                        <Text size="sm" lineClamp={1}>
                          {c.title}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {done ? (p.chapterAt?.[i] ? `Selesai ${formatDate(p.chapterAt[i])}` : 'Selesai') : 'Belum dikerjakan'}
                        </Text>
                      </Box>
                    </Group>
                    {done ? (
                      <ThemeIcon size={24} radius="xl" color="teal">
                        <IconCheck size={14} />
                      </ThemeIcon>
                    ) : (
                      <Box sx={{ width: 24, height: 24, borderRadius: 12, border: '2px solid #E4E8EE' }} />
                    )}
                  </Group>
                );
              })}
            </Stack>
          </Box>

          <Stack spacing="lg">
            <Box>
              <Group position="apart" mb={6}>
                <Text weight={700}>Progress Kelas</Text>
                <Text weight={700} color="pelindo">
                  {p.progress}%
                </Text>
              </Group>
              <Progress value={p.progress} size="lg" radius="xl" />
            </Box>

            <Box>
              <Text weight={700} mb="sm">
                Status Kelas
              </Text>
              <Box sx={{ position: 'relative' }}>
                <Box sx={{ position: 'absolute', top: 14, left: '12%', right: '12%', height: 2, background: '#E4E8EE' }} />
                <Box sx={{ position: 'absolute', top: 14, left: '12%', width: `${(Math.max(step, 0) / (steps.length - 1)) * 76}%`, height: 2, background: '#12B76A' }} />
                <SimpleGrid cols={steps.length} spacing={4} sx={{ position: 'relative' }}>
                  {steps.map((s, i) => (
                    <Box key={s.key} sx={{ textAlign: 'center' }}>
                      <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                        <StepDot done={i <= step} current={i === step} />
                      </Box>
                      <Text size="xs" mt={6} weight={i === step ? 700 : 500} color={i === step ? 'pelindo' : i < step ? undefined : 'dimmed'}>
                        {s.label}
                      </Text>
                      {s.date && i <= step && (
                        <Text size="xs" color="dimmed">
                          {formatDate(s.date)}
                        </Text>
                      )}
                    </Box>
                  ))}
                </SimpleGrid>
              </Box>
            </Box>

            {!self && (
              <>
                <Box>
                  <Text weight={700} mb="sm">
                    Informasi Atasan
                  </Text>
                  {p.supervisor ? (
                    <Group noWrap spacing="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: 14, background: '#FAFBFC' }}>
                      <Avatar radius="xl" size={44} color="gray">
                        {initials(p.supervisor.name)}
                      </Avatar>
                      <Box>
                        <Text size="sm" weight={700}>
                          {p.supervisor.name}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {[p.supervisor.nipp, p.supervisor.title || p.supervisor.position].filter(Boolean).join(' • ') || '-'}
                        </Text>
                      </Box>
                    </Group>
                  ) : (
                    <Text size="sm" color="dimmed" italic>
                      Data atasan tidak tersedia untuk peserta ini.
                    </Text>
                  )}
                </Box>

                <Box>
                  <Text weight={700} mb={4}>
                    Pembayaran Kelas
                  </Text>
                  <Text size="sm">
                    {WALLET[data.wallet.method] || data.wallet.method}
                    {data.wallet.name ? ` • ${data.wallet.name}` : ''}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {data.wallet.needApproval ? 'Pendaftaran memerlukan persetujuan pengelola wallet.' : 'Dibayar dari saldo pribadi peserta, tanpa persetujuan.'}
                  </Text>
                </Box>
              </>
            )}

            {p.eval3?.length > 0 && (
              <Box>
                <Text weight={700} mb={6}>
                  Evaluasi Level 3 (atasan)
                </Text>
                <Stack spacing={6}>
                  {p.eval3.map((r) => (
                    <Group key={r.stage} position="apart" noWrap sx={{ border: '1px solid #E4E8EE', borderRadius: 10, padding: '8px 12px' }}>
                      <Box>
                        <Text size="sm" weight={600}>
                          Tahap {r.stage}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {r.at ? `Dinilai ${formatDate(r.at)}` : r.openAt ? `Dibuka ${formatDate(r.openAt)}` : 'Dibuka setelah peserta selesai kelas'}
                        </Text>
                      </Box>
                      <Group spacing={8} noWrap>
                        {r.score != null && (
                          <Text size="sm" weight={700}>
                            {r.score} / 100
                          </Text>
                        )}
                        <Badge variant="light" color={r.color} sx={{ textTransform: 'none' }}>
                          {r.label}
                        </Badge>
                      </Group>
                    </Group>
                  ))}
                </Stack>
              </Box>
            )}

            <Box>
              <Text weight={700} mb={6}>
                Status Sertifikat
              </Text>
              {p.certs.length === 0 ? (
                <Text size="sm" color="dimmed">
                  Kelas ini tidak menerbitkan sertifikat.
                </Text>
              ) : (
                <Group spacing="xs">
                  {p.certs.map((c) => (
                    <Badge key={c.type} size="lg" variant="light" color={c.issued ? 'teal' : 'gray'} leftSection={c.issued ? <IconCheck size={12} /> : null} sx={{ textTransform: 'none' }}>
                      {c.label}: {c.issued ? 'Terbit' : 'Belum terbit'}
                    </Badge>
                  ))}
                </Group>
              )}
            </Box>

            {!self && (
              <Box pt="md" sx={{ borderTop: '1px solid #EEF1F5' }}>
                <Text weight={700} mb={2}>
                  Notifikasi Peserta
                </Text>
                <Text size="sm" color="dimmed" mb="sm">
                  Kirim pengingat ke lonceng notifikasi peserta, misalnya untuk melanjutkan kursus atau menyelesaikan tugas.
                </Text>
                {!data.canRemind ? (
                  <Text size="sm" color="dimmed" italic>
                    Anda hanya bisa melihat data peserta.
                  </Text>
                ) : p.sample ? (
                  <Text size="sm" color="dimmed" italic>
                    Peserta contoh tidak punya akun, jadi tidak bisa menerima notifikasi.
                  </Text>
                ) : !composing ? (
                  <Button leftIcon={<IconBell size={18} />} onClick={() => { setComposing(true); setMsg(REMINDERS[p.progress < 100 ? 0 : p.rating == null ? 2 : 1][1](p, title)); }}>
                    Kirim Notifikasi
                  </Button>
                ) : (
                  <Stack spacing="xs">
                    <Group spacing={6}>
                      {REMINDERS.map(([label, fn]) => (
                        <Button key={label} size="xs" variant="light" onClick={() => setMsg(fn(p, title))}>
                          {label}
                        </Button>
                      ))}
                    </Group>
                    <Textarea autosize minRows={3} value={msg} onChange={(e) => setMsg(e.currentTarget.value)} error={msg.trim() && msg.trim().length < 10 ? 'Pesan minimal 10 huruf' : null} />
                    <Group position="right" spacing="xs">
                      <Button variant="default" onClick={() => setComposing(false)}>
                        Batal
                      </Button>
                      <Button leftIcon={<IconSend size={16} />} loading={remind.isLoading} disabled={msg.trim().length < 10} onClick={send}>
                        Kirim
                      </Button>
                    </Group>
                  </Stack>
                )}
                {p.reminders?.length > 0 && (
                  <Text size="xs" color="dimmed" mt="xs">
                    Terakhir dikirim {formatDateTime(p.reminders[0].at)}
                    {p.reminders[0].by ? ` oleh ${p.reminders[0].by}` : ''}
                  </Text>
                )}
              </Box>
            )}
          </Stack>
        </Box>
      </Box>

      <Group position="apart" px="lg" py="md" sx={{ borderTop: '1px solid #EEF1F5', background: '#FAFBFC' }}>
        <Text size="sm" color="dimmed">
          LMS Portaverse • {title}
        </Text>
        <Button variant="default" onClick={close}>
          Tutup
        </Button>
      </Group>
    </Modal>
  );
}
