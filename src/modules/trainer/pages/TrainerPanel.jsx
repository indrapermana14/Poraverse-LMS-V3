// Panel Trainer (catatan user 2026-12-22): Dashboard, Jadwal Mengajar, Ulasan Peserta, dan
// Profil Saya. Hanya data trainer yang sedang masuk; detail kelas memakai TrainerClassPage.
import { useEffect, useRef, useState } from 'react';
import { Anchor, Box, Button, Group, Modal, Pagination, Paper, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, Textarea, TextInput, UnstyledButton } from '@mantine/core';
import { IconCalendarEvent, IconList, IconMessageCircle, IconPresentation, IconSearch, IconStar, IconStarFilled } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCurrentUser, useMyReviews, useScope, useTrainer, useUpdateMyTrainerProfile } from '@/data/hooks';
import { formatMinutes } from '@/data/format';
import { ABOUT_MAX } from '@/data/trainerAccountApi';
import { putVideo } from '@/data/videoStore';
import PeriodPicker from '@/components/PeriodPicker';
import SortHead, { sortRows, useSort } from '@/components/SortHead';
import useHashScroll from '@/components/useHashScroll';
import useWidth from '@/components/useWidth';
import { EmptyState, PageHeader, PageLoader, StatCard, Surface } from '@/components/ui';
import { ClassCard, PhaseBadges, TrainerAvatar } from '../components/TrainerBits';
import { SkillRequestModal } from '../components/SkillRequest';
import TeachingCalendar from '../components/TeachingCalendar';
import TeachingCharts from '../components/TeachingCharts';
import { bandOf, bandOptions, fit, inPeriod, PHASE, phaseOf } from '../filters';
import { TrainerProfileView } from './TrainerProfile';

// Berjalan dulu, lalu yang terdekat; yang selesai dari yang terbaru.
const bySchedule = (a, b) =>
  PHASE[phaseOf(a)].order - PHASE[phaseOf(b)].order || (a.phase === 'Selesai' ? (b.startDate || '').localeCompare(a.startDate || '') : (a.startDate || '').localeCompare(b.startDate || ''));

function useMe() {
  const scope = useScope();
  return useTrainer(scope.trainerId);
}

// Hanya bulannya, supaya penulis ulasan tidak mudah ditebak.
const monthOf = (r) => (r.month ? dayjs(`${r.month}-01`).locale('id').format('MMMM YYYY') : '');

function Stars({ value, size = 'sm' }) {
  return (
    <Group spacing={4} noWrap>
      <IconStarFilled size={size === 'xs' ? 13 : 14} style={{ color: '#F79009', flexShrink: 0 }} />
      <Text size={size} weight={700}>
        {value}
      </Text>
    </Group>
  );
}

function ReviewCard({ r }) {
  return (
    <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
      <Text size="sm" sx={{ lineHeight: 1.6 }}>
        “{r.text}”
      </Text>
      <Group spacing={8} mt={8}>
        {r.rating != null && <Stars value={r.rating} size="xs" />}
        <Text size="xs" color="dimmed">
          {r.classId ? [r.courseTitle, r.className, monthOf(r)].filter(Boolean).join(' · ') : 'Kelas sebelumnya'}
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
          <Group position="apart" mb="md" noWrap align="flex-start">
            <Text weight={700}>Kelas berjalan dan akan datang</Text>
            <Anchor size="sm" component="button" sx={{ flexShrink: 0 }} onClick={() => navigate('/trainer/jadwal')}>
              Lihat semua
            </Anchor>
          </Group>
          {active.length ? (
            <Stack spacing="sm">
              {active.slice(0, 4).map((k) => (
                <ClassCard key={k.id} k={k} onOpen={() => navigate(`/trainer/kelas/${k.id}`)} />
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

function Pager({ total, unit, page, onChange }) {
  const pages = Math.ceil(total / PER_PAGE);
  if (pages < 2) return null;
  return (
    <Group position="apart" p="md">
      <Text size="sm" color="dimmed">
        {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, total)} dari {total} {unit}
      </Text>
      <Pagination size="sm" total={pages} page={page} onChange={onChange} />
    </Group>
  );
}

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
  const open = (k) => navigate(`/trainer/kelas/${k.id}`);
  const [ref, width] = useWidth();
  const compact = width > 0 && width < 1036; // lokasi pindah ke bawah nama kelas
  if (width > 0 && width < 890)
    return (
      <Box ref={ref}>
        <Stack spacing="sm">
          {[...rows].sort(bySchedule).slice((page - 1) * PER_PAGE, page * PER_PAGE).map((k) => (
            <ClassCard key={k.id} k={k} onOpen={open} />
          ))}
        </Stack>
        <Pager total={rows.length} unit="kelas" page={page} onChange={setPage} />
      </Box>
    );
  return (
    <Surface p={0} sx={{ overflow: 'hidden' }}>
      <Box ref={ref} sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing={12} horizontalSpacing={16} highlightOnHover sx={{ '& tbody tr': { cursor: 'pointer' }, '& tbody tr td:not(#x)': { minWidth: '0 !important' }, '& tbody tr td:first-of-type:not(#x)': { minWidth: '220px !important', width: 'auto !important' }, ...(compact ? { '& th:nth-of-type(3), & td:nth-of-type(3)': { display: 'none' } } : {}) }}>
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
                    <Text size="xs" color="dimmed" lineClamp={1} title={(compact && k.location) || undefined}>
                      {[k.category, compact && k.location].filter(Boolean).join(' · ')}
                    </Text>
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
                      <Text size="xs" color="dimmed" sx={{ whiteSpace: 'nowrap' }}>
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
      <Pager total={rows.length} unit="kelas" page={page} onChange={setPage} />
    </Surface>
  );
}

// Kelas yang jadwalnya beririsan dengan periode. Tanpa tanggal selesai (atau belajar mandiri
// tanpa tanggal) berarti masih berjalan pada periode mana pun sejak dimulai.
const EMPTY_FILTER = { q: '', category: null, range: [null, null], phase: 'all' };
const fullOnPhone = { '@media (max-width: 576px)': { flex: '1 1 100%' } };

export function TeachingSchedule() {
  const { data: t, isLoading, error } = useMe();
  const navigate = useNavigate();
  const [f, setF] = useState(EMPTY_FILTER);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  // Tampilan dan bulannya ada di alamat, supaya tidak hilang setelah membuka kelas.
  const [params, setParams] = useSearchParams();
  const calendar = params.get('tampilan') === 'kalender';
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(params.get('bulan')) ? params.get('bulan') : dayjs().format('YYYY-MM');
  const openMonth = (bulan) => setParams({ tampilan: 'kalender', bulan }, { replace: true });
  // Di kalender, periodenya adalah bulan yang dibuka.
  const range = calendar ? EMPTY_FILTER.range : f.range;
  if (isLoading) return <PageLoader />;
  if (error || !t) return <Failed error={error} />;
  const rows = [...t.classes].sort(bySchedule);
  const categories = [...new Set(rows.map((k) => k.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id'));
  const q = f.q.trim().toLowerCase();
  const matched = rows.filter((k) => (!q || `${k.courseTitle} ${k.name}`.toLowerCase().includes(q)) && (!f.category || k.category === f.category) && inPeriod(k, range));
  // Tombol status mengikuti semua kelas trainer; angkanya mengikuti saringan lain.
  const statuses = [['all', 'Semua'], ...Object.entries(PHASE).filter(([key]) => rows.some((k) => phaseOf(k) === key)).map(([key, p]) => [key, p.label])];
  const ofStatus = (key) => (key === 'all' ? matched : matched.filter((k) => phaseOf(k) === key));
  const current = statuses.some(([key]) => key === f.phase) ? f.phase : 'all';
  const shown = ofStatus(current);
  const filtered = !!q || !!f.category || !!range[0] || current !== 'all';
  return (
    <>
      <PageHeader
        title="Jadwal Mengajar"
        subtitle={calendar ? 'Klik tanggal untuk melihat kelas di hari itu dan membukanya.' : 'Klik kelas untuk melihat materi, peserta, dan progres belajarnya.'}
        actions={
          rows.length > 0 && (
            <SegmentedControl
              aria-label="Tampilan jadwal"
              sx={{ '@media (max-width: 576px)': { flex: 1 } }}
              value={calendar ? 'kalender' : 'daftar'}
              onChange={(v) => setParams(v === 'kalender' ? { tampilan: v } : {}, { replace: true })}
              data={[['daftar', 'Daftar', IconList], ['kalender', 'Kalender', IconCalendarEvent]].map(([value, text, Icon]) => ({
                value,
                label: (
                  <Group spacing={6} noWrap position="center">
                    <Icon size={16} />
                    <span>{text}</span>
                  </Group>
                ),
              }))}
            />
          )
        }
      />
      {rows.length === 0 ? (
        <Surface>
          <EmptyState icon={<IconPresentation size={28} />} title="Anda belum ditugaskan ke kelas" body="Kelas muncul di sini setelah Vendor, Subcon, atau Admin Corpu memilih Anda sebagai trainer." />
        </Surface>
      ) : (
        <>
          <Group spacing="sm" mb="sm">
            <TextInput aria-label="Cari kelas" placeholder="Cari nama kursus atau kelas" icon={<IconSearch size={16} />} value={f.q} onChange={(e) => patch({ q: e.currentTarget.value })} sx={{ flex: '1.4 1 240px', ...fullOnPhone }} />
            <Select aria-label="Kategori" placeholder="Semua kategori" data={categories} value={f.category} onChange={(category) => patch({ category })} clearable sx={{ flex: '1 1 180px', ...fullOnPhone }} />
            {!calendar && <PeriodPicker aria-label="Periode jadwal" title="Kelas yang jadwalnya masuk dalam periode ini" placeholder="Semua periode" value={f.range} onChange={(range) => patch({ range })} clearable sx={{ flex: '1 1 230px', ...fullOnPhone }} />}
          </Group>
          <Group spacing="xs" mb="md" role="group" aria-label="Status kelas">
            {statuses.map(([key, label]) => (
              <Button key={key} size="sm" radius="xl" variant={current === key ? 'filled' : 'default'} aria-pressed={current === key} onClick={() => patch({ phase: key })}>
                {label} ({ofStatus(key).length})
              </Button>
            ))}
            {filtered && (
              <Button size="sm" variant="subtle" ml="auto" onClick={() => setF(EMPTY_FILTER)}>
                Hapus filter
              </Button>
            )}
          </Group>
          {shown.length && calendar ? (
            <TeachingCalendar rows={shown} month={month} onMonth={openMonth} onClass={(k) => navigate(`/trainer/kelas/${k.id}`, { state: { back: `/trainer/jadwal?tampilan=kalender&bulan=${month}` } })} />
          ) : shown.length ? (
            <ScheduleTable rows={shown} resetKey={JSON.stringify(f)} />
          ) : (
            <Surface>
              <EmptyState icon={<IconSearch size={28} />} title="Tidak ada kelas yang cocok" body={`Ubah kata pencarian, kategori, ${calendar ? '' : 'periode, '}atau statusnya.`} />
            </Surface>
          )}
        </>
      )}
    </>
  );
}

// ---------- Ulasan peserta ----------
const PHONE = '@media (max-width: 700px)';
const NOT_PHONE = '@media (min-width: 701px)';
const REVIEW_COLUMNS = [
  ['class', 'Kelas', (r) => (r.classId ? `${r.courseTitle} ${r.className}` : null)],
  ['month', 'Waktu', (r) => r.month || null],
  ['rating', 'Nilai kelas', (r) => r.rating ?? null],
];
const RATED_COLUMNS = [
  ['when', 'Jadwal', (k) => k.startDate || null],
  ['rating', 'Nilai Anda', (k) => k.rating],
];

// Kolom pertama teks panjang, kolom terakhir nilainya. Di HP kolom di antaranya
// disembunyikan; isinya ditulis di bawah kolom pertama (note). filters: isian saringan di
// atas tabel; resetKey berubah saat saringan berubah supaya kembali ke halaman 1.
function RatingTable({ title, desc, first, columns, rows, unit, main, note, cells, filters, onClear, resetKey }) {
  const [sort, toggle] = useSort();
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [resetKey]);
  return (
    <Surface p={0} mb="lg" sx={{ overflow: 'hidden' }}>
      <Box p="md" pb="sm">
        <Group position="apart" noWrap align="flex-start">
          <Box>
            <Text weight={700}>{title}</Text>
            <Text size="xs" color="dimmed">
              {desc}
            </Text>
          </Box>
          {onClear && (
            <Button size="xs" variant="subtle" onClick={onClear} sx={{ flexShrink: 0 }}>
              Hapus filter
            </Button>
          )}
        </Group>
        {filters}
      </Box>
      <Table
        verticalSpacing={12}
        horizontalSpacing={16}
        sx={{
          '& tbody tr td:not(#x)': { minWidth: '0 !important' },
          '& tbody tr td:first-of-type:not(#x)': { width: 'auto !important' },
          '& th:last-of-type, & td:last-of-type': { width: 140 },
          [PHONE]: { '& th:not(:first-of-type):not(:last-of-type), & td:not(:first-of-type):not(:last-of-type)': { display: 'none' } },
        }}
      >
        <thead>
          <tr>
            <th>{first}</th>
            <SortHead
              columns={columns}
              sort={sort}
              onToggle={(key) => {
                toggle(key);
                setPage(1);
              }}
            />
          </tr>
        </thead>
        <tbody>
          {sortRows(rows, columns, sort)
            .slice((page - 1) * PER_PAGE, page * PER_PAGE)
            .map((r) => (
              <tr key={r.id}>
                <td>
                  {main(r)}
                  <Text size="xs" color="dimmed" mt={4} sx={{ [NOT_PHONE]: { display: 'none' } }}>
                    {note(r)}
                  </Text>
                </td>
                {cells(r).map((cell, i) => (
                  <td key={columns[i][0]}>{cell}</td>
                ))}
                <td>{r.rating != null ? <Stars value={r.rating} /> : <Text size="sm">-</Text>}</td>
              </tr>
            ))}
        </tbody>
      </Table>
      {!rows.length && <EmptyState icon={<IconSearch size={28} />} title={`Tidak ada ${unit} yang cocok`} body="Ubah kata pencarian atau filternya." />}
      <Pager total={rows.length} unit={unit} page={page} onChange={setPage} />
    </Surface>
  );
}

const ClassName = ({ course, name }) => (
  <>
    <Text size="sm" weight={600} lineClamp={2}>
      {course}
    </Text>
    <Text size="xs" color="dimmed" lineClamp={1}>
      {name}
    </Text>
  </>
);

// Nilai kelas bisa pecahan (rata-rata beberapa pertanyaan), jadi disaring per rentang.
const classKey = (r) => r.classId || 'before';
// Ulasan hanya menyimpan bulannya, jadi periode mencakup setiap bulan yang disentuhnya.
const inMonths = (r, [from, to]) => !from || !to || (!!r.month && r.month >= dayjs(from).format('YYYY-MM') && r.month <= dayjs(to).format('YYYY-MM'));
const EMPTY_REVIEW_FILTER = { q: '', cls: null, band: null, range: [null, null] };

function CommentTable({ rows }) {
  const [f, setF] = useState(EMPTY_REVIEW_FILTER);
  const patch = (p) => setF((x) => ({ ...x, ...p }));
  const classes = [...new Map(rows.map((r) => [classKey(r), r.classId ? `${r.courseTitle} · ${r.className}` : 'Kelas sebelumnya']))].map(([value, label]) => ({ value, label }));
  const bands = bandOptions(rows);
  const q = f.q.trim().toLowerCase();
  const shown = rows.filter((r) => (!q || r.text.toLowerCase().includes(q)) && (!f.cls || classKey(r) === f.cls) && (!f.band || bandOf(r) === f.band) && inMonths(r, f.range));
  const filtered = !!q || !!f.cls || !!f.band || !!f.range[0];
  return (
    <RatingTable
      title="Komentar peserta"
      desc="Nilai pada komentar adalah nilai peserta untuk kelas secara keseluruhan. Periode dihitung per bulan."
      first="Komentar"
      columns={REVIEW_COLUMNS}
      rows={shown}
      unit="komentar"
      resetKey={JSON.stringify(f)}
      onClear={filtered && (() => setF(EMPTY_REVIEW_FILTER))}
      filters={
        <Group spacing={10} mt="md">
          <TextInput aria-label="Cari komentar" placeholder="Cari isi komentar" icon={<IconSearch size={16} />} value={f.q} onChange={(e) => patch({ q: e.currentTarget.value })} sx={fit(210)} />
          <Select aria-label="Kelas" placeholder="Semua kelas" data={classes} value={f.cls} onChange={(cls) => patch({ cls })} clearable sx={fit(260)} />
          <Select aria-label="Saring nilai kelas" placeholder="Semua nilai" data={bands} value={f.band} onChange={(band) => patch({ band })} clearable sx={fit(130)} />
          <PeriodPicker aria-label="Periode ulasan" title="Ulasan dari bulan-bulan dalam periode ini" placeholder="Semua periode" value={f.range} onChange={(range) => patch({ range })} clearable sx={fit(240)} />
        </Group>
      }
      main={(r) => <Text size="sm">{r.text}</Text>}
      note={(r) => (r.classId ? [r.courseTitle, r.className, monthOf(r)].filter(Boolean).join(' · ') : 'Kelas sebelumnya')}
      cells={(r) => [
        r.classId ? <ClassName course={r.courseTitle} name={r.className} /> : <Text size="sm" color="dimmed">Kelas sebelumnya</Text>,
        <Text size="sm" sx={{ whiteSpace: 'nowrap' }}>{monthOf(r) || '-'}</Text>,
      ]}
    />
  );
}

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
        <RatingTable
          title="Nilai Anda per kelas"
          desc="Rata-rata nilai peserta khusus untuk Anda sebagai trainer."
          first="Kelas"
          columns={RATED_COLUMNS}
          rows={rated}
          unit="kelas"
          main={(k) => <ClassName course={k.courseTitle} name={k.name} />}
          note={(k) => k.when}
          cells={(k) => [<Text size="sm">{k.when}</Text>]}
        />
      )}
      {rows.length ? (
        <CommentTable rows={rows} />
      ) : (
        <Surface>
          <Text weight={700}>Komentar peserta</Text>
          <EmptyState icon={<IconMessageCircle size={28} />} title="Belum ada ulasan" body="Ulasan muncul setelah peserta mengisi evaluasi kelas." />
        </Surface>
      )}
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
