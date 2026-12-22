// Panel Trainer (catatan user 2026-12-22): Dashboard, Jadwal Mengajar, Ulasan Peserta, dan
// Profil Saya. Hanya data trainer yang sedang masuk; detail kelas memakai TrainerClassPage.
import { useEffect, useRef, useState } from 'react';
import { Anchor, Badge, Box, Button, Group, Modal, Pagination, Paper, Select, SimpleGrid, Stack, Table, Text, Textarea, TextInput, UnstyledButton } from '@mantine/core';
import { IconCalendarEvent, IconChevronRight, IconClock, IconMapPin, IconMessageCircle, IconPresentation, IconSearch, IconStar, IconStarFilled, IconUsers } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser, useMyReviews, useScope, useTrainer, useUpdateMyTrainerProfile } from '@/data/hooks';
import { formatMinutes } from '@/data/format';
import { ABOUT_MAX } from '@/data/trainerAccountApi';
import { putVideo } from '@/data/videoStore';
import PeriodPicker from '@/components/PeriodPicker';
import SortHead, { sortRows, useSort } from '@/components/SortHead';
import useHashScroll from '@/components/useHashScroll';
import { EmptyState, PageHeader, PageLoader, SectionLabel, StatCard, Surface } from '@/components/ui';
import { TrainerAvatar } from '../components/TrainerBits';
import { SkillRequestModal } from '../components/SkillRequest';
import TeachingCharts from '../components/TeachingCharts';
import { TrainerProfileView } from './TrainerProfile';

const PHASE = {
  Berjalan: { label: 'Sedang berjalan', color: 'teal', order: 0 },
  Mandiri: { label: 'Belajar mandiri', color: 'grape', order: 1 },
  'Akan datang': { label: 'Akan datang', color: 'blue', order: 2 },
  Selesai: { label: 'Selesai', color: 'gray', order: 3 },
  stopped: { label: 'Dibatalkan atau dihentikan', color: 'orange', order: 4 },
};
// Kelas batal, Freeze, atau diarsipkan tidak ikut dihitung sebagai kelas yang akan diajar.
const phaseOf = (k) => (k.stopped && k.phase !== 'Selesai' ? 'stopped' : k.phase);
// Berjalan dulu, lalu yang terdekat; yang selesai dari yang terbaru.
const bySchedule = (a, b) =>
  PHASE[phaseOf(a)].order - PHASE[phaseOf(b)].order || (a.phase === 'Selesai' ? (b.startDate || '').localeCompare(a.startDate || '') : (a.startDate || '').localeCompare(b.startDate || ''));

function useMe() {
  const scope = useScope();
  return useTrainer(scope.trainerId);
}

function Fact({ icon: Icon, children }) {
  return (
    <Group spacing={6} noWrap>
      <Icon size={15} color="#667085" style={{ flexShrink: 0 }} />
      <Text size="sm" color="dimmed">
        {children}
      </Text>
    </Group>
  );
}

function PhaseBadges({ k, ...props }) {
  const phase = phaseOf(k);
  const p = PHASE[phase];
  return (
    <Group spacing={6} {...props}>
      <Badge variant="light" color={p.color} sx={{ textTransform: 'none' }}>
        {phase === 'stopped' ? k.stopped : p.label}
      </Badge>
      {k.stopped && phase !== 'stopped' && (
        <Badge variant="outline" color="orange" sx={{ textTransform: 'none' }}>
          {k.stopped}
        </Badge>
      )}
      {!k.contentReady && !k.stopped && k.phase !== 'Selesai' && (
        <Badge variant="outline" color="yellow" sx={{ textTransform: 'none' }}>
          Materi belum siap
        </Badge>
      )}
    </Group>
  );
}

function ClassCard({ k }) {
  const navigate = useNavigate();
  return (
    <UnstyledButton
      onClick={() => navigate(`/trainer/kelas/${k.id}`)}
      sx={{ border: '1px solid #E4E8EE', borderRadius: 14, padding: 16, background: '#fff', width: '100%', '&:hover': { borderColor: '#A8CDEC', background: '#FAFCFF' } }}
    >
      <Group position="apart" noWrap align="center">
        <Box sx={{ minWidth: 0 }}>
          <PhaseBadges k={k} mb={6} />
          <Text weight={700} lineClamp={2}>
            {k.courseTitle}
          </Text>
          <Text size="sm" color="dimmed" lineClamp={1}>
            {k.name}
          </Text>
          <Group spacing="md" mt={8} sx={{ rowGap: 4 }}>
            <Fact icon={IconCalendarEvent}>{k.when}</Fact>
            <Fact icon={IconMapPin}>{k.location || '-'}</Fact>
            <Fact icon={IconUsers}>{k.participants} peserta</Fact>
            {k.minutes > 0 && (
              <Fact icon={IconClock}>
                {k.chapters} chapter · {formatMinutes(k.minutes)}
              </Fact>
            )}
          </Group>
        </Box>
        <IconChevronRight size={20} color="#0B5FA5" style={{ flexShrink: 0 }} />
      </Group>
    </UnstyledButton>
  );
}

function ReviewCard({ r }) {
  return (
    <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
      <Text size="sm" sx={{ lineHeight: 1.6 }}>
        “{r.text}”
      </Text>
      <Group spacing={8} mt={8}>
        {r.rating != null && (
          <Group spacing={3} noWrap>
            <IconStarFilled size={13} style={{ color: '#F79009' }} />
            <Text size="xs" weight={700}>
              {r.rating}
            </Text>
          </Group>
        )}
        <Text size="xs" color="dimmed">
          {r.classId ? [r.courseTitle, r.className, r.month && dayjs(`${r.month}-01`).locale('id').format('MMMM YYYY')].filter(Boolean).join(' · ') : 'Kelas sebelumnya'}
        </Text>
      </Group>
    </Paper>
  );
}

function Failed({ error }) {
  return (
    <Surface>
      <EmptyState title="Data trainer tidak ditemukan" body={error?.userMessage || 'Hubungi pengelola trainer Anda atau Admin Corpu.'} />
    </Surface>
  );
}

// ---------- Dashboard ----------
export function TrainerHome() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const { data: t, isLoading, error } = useMe();
  const reviews = useMyReviews();
  if (isLoading) return <PageLoader />;
  if (error || !t) return <Failed error={error} />;
  const active = t.classes.filter((k) => !k.stopped && k.phase !== 'Selesai').sort(bySchedule);
  const running = active.filter((k) => k.phase !== 'Akan datang').length;
  return (
    <>
      <PageHeader title={`Halo, ${user?.firstName || t.name}`} subtitle="Kelas yang Anda ajar, perkembangan mengajar, dan ulasan peserta." />
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Jam mengajar" value={`${Math.round((t.teachingMinutes || 0) / 60)} jam`} foot="Dari kelas yang sudah selesai" color="blue" />
        <StatCard label="Kelas berjalan" value={running} foot={`${active.length - running} akan datang`} color="teal" onClick={() => navigate('/trainer/jadwal')} />
        <StatCard label="Total kelas" value={t.classes.length} foot="Termasuk yang selesai" onClick={() => navigate('/trainer/jadwal')} />
        <StatCard label="Rata-rata nilai" value={t.ratingCount ? `${t.rating} / 5` : '-'} foot={t.ratingCount ? `Dari ${t.ratingCount} penilaian peserta` : 'Belum ada penilaian'} color="yellow" onClick={() => navigate('/trainer/ulasan')} />
      </SimpleGrid>
      <TeachingCharts trainer={t} />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 3fr) minmax(0, 2fr)', gap: 20, alignItems: 'start', '@media (max-width: 1000px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Surface>
          <Group position="apart" mb="md">
            <Text weight={700}>Kelas berjalan dan akan datang</Text>
            <Anchor size="sm" component="button" onClick={() => navigate('/trainer/jadwal')}>
              Lihat semua
            </Anchor>
          </Group>
          {active.length ? (
            <Stack spacing="sm">
              {active.slice(0, 4).map((k) => (
                <ClassCard key={k.id} k={k} />
              ))}
            </Stack>
          ) : (
            <EmptyState icon={<IconPresentation size={28} />} title="Belum ada kelas yang dijadwalkan" body="Anda diberi tahu lewat lonceng notifikasi saat ditugaskan mengajar." />
          )}
        </Surface>
        <Surface>
          <Group position="apart" mb="md">
            <Text weight={700}>Ulasan terbaru</Text>
            <Anchor size="sm" component="button" onClick={() => navigate('/trainer/ulasan')}>
              Lihat semua
            </Anchor>
          </Group>
          {reviews.data?.length ? (
            <Stack spacing="sm">
              {reviews.data.slice(0, 3).map((r) => (
                <ReviewCard key={r.id} r={r} />
              ))}
            </Stack>
          ) : (
            <EmptyState icon={<IconMessageCircle size={28} />} title="Belum ada ulasan" body="Ulasan muncul setelah peserta mengisi evaluasi kelas." />
          )}
        </Surface>
      </Box>
    </>
  );
}

// ---------- Jadwal mengajar ----------
const PER_PAGE = 10;
// Diurutkan menurut kolom; nilai null selalu di bawah. Urutan awal: bySchedule.
const COLUMNS = [
  ['course', 'Kelas', (k) => `${k.courseTitle} ${k.name}`],
  ['when', 'Jadwal', (k) => k.startDate || null],
  ['location', 'Lokasi', (k) => k.location || null],
  ['participants', 'Peserta', (k) => k.participants],
  ['minutes', 'Materi', (k) => k.minutes || null],
  ['status', 'Status', (k) => PHASE[phaseOf(k)].order],
];

function ScheduleTable({ rows, resetKey }) {
  const navigate = useNavigate();
  const [sort, toggle] = useSort();
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [resetKey]);
  const pages = Math.ceil(rows.length / PER_PAGE);
  const open = (k) => navigate(`/trainer/kelas/${k.id}`);
  return (
    <Surface p={0} sx={{ overflow: 'hidden' }}>
      <Box sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing={12} horizontalSpacing={16} highlightOnHover sx={{ minWidth: 980, '& tbody tr': { cursor: 'pointer' }, '& tbody tr td:first-of-type:not(#x)': { minWidth: '240px !important' }, '& tbody tr td:nth-of-type(3)': { minWidth: 200 }, '& tbody tr td:nth-of-type(4)': { minWidth: '0 !important' } }}>
          <thead>
            <tr>
              <SortHead
                columns={COLUMNS}
                sort={sort}
                onToggle={(key) => {
                  toggle(key);
                  setPage(1);
                }}
              />
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {sortRows(rows, COLUMNS, sort, bySchedule)
              .slice((page - 1) * PER_PAGE, page * PER_PAGE)
              .map((k) => (
                <tr key={k.id} onClick={() => open(k)}>
                  <td>
                    <Text size="sm" weight={600} lineClamp={2}>
                      {k.courseTitle}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {k.name}
                    </Text>
                    {k.category && (
                      <Text size="xs" color="dimmed" lineClamp={1}>
                        {k.category}
                      </Text>
                    )}
                  </td>
                  <td>
                    <Text size="sm" sx={{ whiteSpace: 'nowrap' }}>{k.when}</Text>
                  </td>
                  <td>
                    <Text size="sm" lineClamp={2} title={k.location || undefined}>
                      {k.location || '-'}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm">{k.participants}</Text>
                  </td>
                  <td>
                    <Text size="sm">{k.minutes > 0 ? `${k.chapters} chapter` : '-'}</Text>
                    {k.minutes > 0 && (
                      <Text size="xs" color="dimmed">
                        {formatMinutes(k.minutes)}
                      </Text>
                    )}
                  </td>
                  <td>
                    <PhaseBadges k={k} />
                  </td>
                  <td>
                    <Button
                      size="xs"
                      variant="light"
                      aria-label={`Buka kelas ${k.courseTitle}, ${k.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        open(k);
                      }}
                    >
                      Buka kelas
                    </Button>
                  </td>
                </tr>
              ))}
          </tbody>
        </Table>
      </Box>
      {pages > 1 && (
        <Group position="apart" p="md">
          <Text size="sm" color="dimmed">
            {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, rows.length)} dari {rows.length} kelas
          </Text>
          <Pagination size="sm" total={pages} page={page} onChange={setPage} />
        </Group>
      )}
    </Surface>
  );
}

// Kelas yang jadwalnya beririsan dengan periode. Tanpa tanggal selesai (atau belajar mandiri
// tanpa tanggal) berarti masih berjalan pada periode mana pun sejak dimulai.
const inPeriod = (k, [from, to]) => {
  if (!from || !to) return true;
  return (k.noEndDate || !k.endDate || k.endDate >= dayjs(from).format('YYYY-MM-DD')) && (!k.startDate || k.startDate <= dayjs(to).format('YYYY-MM-DD'));
};
const EMPTY_FILTER = { q: '', category: null, range: [null, null], phase: 'all' };
const fullOnPhone = { '@media (max-width: 576px)': { width: '100%' } };

export function TeachingSchedule() {
  const { data: t, isLoading, error } = useMe();
  const [f, setF] = useState(EMPTY_FILTER);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  if (isLoading) return <PageLoader />;
  if (error || !t) return <Failed error={error} />;
  const rows = [...t.classes].sort(bySchedule);
  const categories = [...new Set(rows.map((k) => k.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id'));
  const q = f.q.trim().toLowerCase();
  const matched = rows.filter((k) => (!q || `${k.courseTitle} ${k.name}`.toLowerCase().includes(q)) && (!f.category || k.category === f.category) && inPeriod(k, f.range));
  // Tombol status mengikuti semua kelas trainer; angkanya mengikuti saringan lain.
  const statuses = [['all', 'Semua'], ...Object.entries(PHASE).filter(([key]) => rows.some((k) => phaseOf(k) === key)).map(([key, p]) => [key, p.label])];
  const ofStatus = (key) => (key === 'all' ? matched : matched.filter((k) => phaseOf(k) === key));
  const current = statuses.some(([key]) => key === f.phase) ? f.phase : 'all';
  const shown = ofStatus(current);
  const filtered = !!q || !!f.category || !!f.range[0] || current !== 'all';
  return (
    <>
      <PageHeader title="Jadwal Mengajar" subtitle="Klik baris kelas untuk melihat materi, peserta, dan progres belajarnya." />
      {rows.length === 0 ? (
        <Surface>
          <EmptyState icon={<IconPresentation size={28} />} title="Anda belum ditugaskan ke kelas" body="Kelas muncul di sini setelah Vendor, Subcon, atau Admin Corpu memilih Anda sebagai trainer." />
        </Surface>
      ) : (
        <>
          <Group spacing="sm" mb="sm">
            <TextInput aria-label="Cari kelas" placeholder="Cari nama kursus atau kelas" icon={<IconSearch size={16} />} value={f.q} onChange={(e) => patch({ q: e.currentTarget.value })} sx={{ flex: '1 1 240px', maxWidth: 380, '@media (max-width: 576px)': { flex: '1 1 100%', maxWidth: 'none' } }} />
            <Select aria-label="Kategori" placeholder="Semua kategori" data={categories} value={f.category} onChange={(category) => patch({ category })} clearable sx={{ width: 230, ...fullOnPhone }} />
            <PeriodPicker aria-label="Periode jadwal" title="Kelas yang jadwalnya masuk dalam periode ini" placeholder="Semua periode" value={f.range} onChange={(range) => patch({ range })} clearable sx={{ width: 250, ...fullOnPhone }} />
            {filtered && (
              <Button variant="subtle" onClick={() => setF(EMPTY_FILTER)}>
                Hapus filter
              </Button>
            )}
          </Group>
          <Group spacing="xs" mb="md" role="group" aria-label="Status kelas">
            {statuses.map(([key, label]) => (
              <Button key={key} size="sm" radius="xl" variant={current === key ? 'filled' : 'default'} aria-pressed={current === key} onClick={() => patch({ phase: key })}>
                {label} ({ofStatus(key).length})
              </Button>
            ))}
          </Group>
          {shown.length ? (
            <ScheduleTable rows={shown} resetKey={JSON.stringify(f)} />
          ) : (
            <Surface>
              <EmptyState icon={<IconSearch size={28} />} title="Tidak ada kelas yang cocok" body="Ubah kata pencarian, kategori, periode, atau statusnya." />
            </Surface>
          )}
        </>
      )}
    </>
  );
}

// ---------- Ulasan peserta ----------
export function TrainerReviews() {
  const { data: t, isLoading, error } = useMe();
  const reviews = useMyReviews();
  if (isLoading || reviews.isLoading) return <PageLoader />;
  if (error || !t) return <Failed error={error} />;
  const rated = t.classes.filter((k) => k.rating);
  const rows = reviews.data || [];
  return (
    <>
      <PageHeader title="Ulasan Peserta" subtitle="Nama peserta tidak ditampilkan supaya mereka bebas memberi masukan." />
      <SimpleGrid cols={3} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        <StatCard label="Rata-rata nilai Anda" value={t.ratingCount ? `${t.rating} / 5` : '-'} foot="Nilai peserta khusus untuk trainer" color="yellow" icon={<IconStar size={18} />} />
        <StatCard label="Jumlah penilaian" value={t.ratingCount} foot="Peserta yang sudah menilai" />
        <StatCard label="Ulasan tertulis" value={rows.length} foot="Komentar dari evaluasi kelas" color="blue" />
      </SimpleGrid>
      {rated.length > 0 && (
        <Surface mb="lg">
          <SectionLabel>Nilai Anda per kelas</SectionLabel>
          <Stack spacing={8}>
            {rated.map((k) => (
              <Group key={k.id} position="apart" noWrap>
                <Box sx={{ minWidth: 0 }}>
                  <Text size="sm" weight={600} lineClamp={1}>
                    {k.courseTitle}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={1}>
                    {k.name}
                  </Text>
                </Box>
                <Group spacing={4} noWrap>
                  <IconStarFilled size={14} style={{ color: '#F79009' }} />
                  <Text size="sm" weight={700}>
                    {k.rating}
                  </Text>
                </Group>
              </Group>
            ))}
          </Stack>
        </Surface>
      )}
      <Surface>
        <Text weight={700}>Komentar peserta</Text>
        <Text size="xs" color="dimmed" mb="md">
          Angka bintang pada komentar adalah nilai peserta untuk kelas secara keseluruhan.
        </Text>
        {rows.length ? (
          <Stack spacing="sm">
            {rows.map((r) => (
              <ReviewCard key={r.id} r={r} />
            ))}
          </Stack>
        ) : (
          <EmptyState icon={<IconMessageCircle size={28} />} title="Belum ada ulasan" body="Ulasan muncul setelah peserta mengisi evaluasi kelas." />
        )}
      </Surface>
    </>
  );
}

// ---------- Profil saya ----------
const MAX_PHOTO = 2 * 1024 * 1024;

function ProfileForm({ t, onClose }) {
  const save = useUpdateMyTrainerProfile();
  const fileRef = useRef(null);
  const [v, setV] = useState({ phone: t.phone || '', about: t.about || '', photoKey: t.photoKey || null });
  const [photoError, setPhotoError] = useState('');
  const phoneOk = /^[+\d][\d\s-]{7,19}$/.test(v.phone.trim());
  const pick = async (e) => {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!f) return;
    if (!['image/png', 'image/jpeg'].includes(f.type)) return setPhotoError('Foto harus PNG atau JPG.');
    if (f.size > MAX_PHOTO) return setPhotoError('Ukuran foto maksimal 2 MB.');
    const key = `trainer-photo-${Date.now()}`;
    await putVideo(key, f);
    setV((x) => ({ ...x, photoKey: key }));
    setPhotoError('');
  };
  return (
    <Stack spacing="md">
      <Group spacing="md" noWrap>
        <TrainerAvatar trainer={t} photoKey={v.photoKey} size={72} />
        <Box>
          <Group spacing="xs">
            <Button size="xs" variant="default" onClick={() => fileRef.current?.click()}>
              {v.photoKey ? 'Ubah foto' : 'Unggah foto'}
            </Button>
            {v.photoKey && (
              <Button size="xs" variant="subtle" color="red" onClick={() => setV({ ...v, photoKey: null })}>
                Hapus
              </Button>
            )}
          </Group>
          <Text size="xs" color={photoError ? 'red' : 'dimmed'} mt={4}>
            {photoError || 'PNG atau JPG, maksimal 2 MB.'}
          </Text>
        </Box>
        <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={pick} />
      </Group>
      <TextInput label="Nomor telepon" withAsterisk placeholder="0812-0000-0000" value={v.phone} onChange={(e) => setV({ ...v, phone: e.currentTarget.value })} error={!phoneOk && 'Isi nomor telepon yang benar'} />
      <Textarea
        label="Tentang"
        description={`Pengalaman mengajar dan bidang yang dikuasai. ${v.about.length}/${ABOUT_MAX} huruf.`}
        autosize
        minRows={4}
        maxLength={ABOUT_MAX}
        value={v.about}
        onChange={(e) => setV({ ...v, about: e.currentTarget.value })}
      />
      <Text size="xs" color="dimmed">
        Nama, jabatan, dan email diubah oleh pengelola trainer (Vendor, Subcon, atau Admin Corpu Pusat). Keahlian diubah lewat tombol Ubah keahlian di profil.
      </Text>
      <Group position="right">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button loading={save.isLoading} disabled={!phoneOk} onClick={() => save.mutate(v, { onSuccess: onClose })}>
          Simpan
        </Button>
      </Group>
    </Stack>
  );
}

// Tampilannya sama dengan Trainer Profile di Manajemen Trainer (catatan user 2026-12-22).
export function MyTrainerProfile() {
  const navigate = useNavigate();
  const { data: t, isLoading, error } = useMe();
  const [editing, setEditing] = useState(false);
  const [skills, setSkills] = useState(false);
  useHashScroll(!isLoading);
  if (isLoading) return <PageLoader />;
  if (error || !t) return <Failed error={error} />;
  return (
    <>
      <TrainerProfileView
        trainer={t}
        crumbs={[['Panel Trainer', '/trainer'], ['Profil Saya', null]]}
        onEdit={() => setEditing(true)}
        onEditSkills={() => setSkills(true)}
        onOpenClass={(k) => navigate(`/trainer/kelas/${k.id}`)}
      />
      <SkillRequestModal trainer={t} opened={skills} onClose={() => setSkills(false)} />
      <Modal opened={editing} onClose={() => setEditing(false)} title={<Text weight={700}>Edit Profile</Text>} size="lg" centered>
        {editing && <ProfileForm t={t} onClose={() => setEditing(false)} />}
      </Modal>
    </>
  );
}
