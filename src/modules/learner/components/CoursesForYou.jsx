// Kategori kursus di Pengembangan Saya. Sejak Tahap 3 MoM 23 Desember (keputusan user
// 2026-12-28) satu tab per Kategori kelas: Corporate Foundation, Leadership, Business &
// Operational, Functional, Individual Development Program. Kategori melekat di kelas dan
// dipilih pembuat kelas; tidak ada aturan otomatis per kategori (menunggu BPO).
// Mandatori, Fundamental, Rekomendasi, dan General tidak lagi menjadi tab: penugasan dan
// saran tampil sebagai penanda di kartu, dan daftar penugasan ada di tab Dashboard.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { Badge, Box, Button, Group, Paper, Select, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconCircleCheck, IconCircleDashed, IconClipboardList } from '@tabler/icons-react';
import { EmptyState } from '@/components/ui';
import { formatDate } from '@/data/format';
import { CATEGORIES } from '@/data/seed';
import { CATEGORY_COLOR as COLORS, CLASS_CATEGORIES, NO_CATEGORY, categoryKey } from '@/data/classOptions';
import { inRumpun } from '@/data/orgData';
import { enrollmentStatusByCourse } from './CuratedCourses';
import { CourseCard } from './LearnerUI';

// Penanda di kartu, berurutan menurut pentingnya. Kursus yang rumpunnya sama tetapi
// fungsinya berbeda tidak diberi penanda.
const SOURCES = {
  assignment: { label: 'Penugasan', color: 'orange' },
  pica: { label: 'Penugasan PICA', color: 'grape' },
  mandatory: { label: 'Sesuai jabatan Anda', color: 'blue' },
  aspiration: { label: 'Sesuai aspirasi karier', color: 'violet' },
  other: { label: 'Tanpa penanda', color: 'gray' },
};
const SOURCE_RANK = Object.fromEntries(Object.keys(SOURCES).map((k, i) => [k, i]));
// Daftar di getHomeCatalog yang menjadi penanda, menurut urutan di atas.
const MARKS = [
  ['assignment', (r) => 'assignment'],
  ['pica', (r) => 'pica'],
  ['mandatory', (r) => 'mandatory'],
  ['recommended', (r) => (String(r.note || '').startsWith('Aspirasi') ? 'aspiration' : null)],
];

const DESC = {
  foundation: 'Pelatihan dasar untuk seluruh pekerja Pelindo Group, misalnya budaya perusahaan, K3, dan kepatuhan.',
  leadership: 'Kursus kepemimpinan dan pengelolaan tim.',
  business: 'Kursus bisnis dan operasional kepelabuhanan.',
  functional: 'Kursus keahlian sesuai fungsi pekerjaan.',
  idp: 'Kursus pengembangan diri di luar kategori lain.',
};
export const CATEGORY = Object.fromEntries(
  CLASS_CATEGORIES.map(({ value, label }) => [
    value,
    {
      title: `Kursus ${label}`,
      desc: `${DESC[value]} Berisi kursus yang punya kelas berkategori ini dan terbuka untuk Anda, serta kursus kategori ini yang pernah Anda ambil.`,
      empty: [`Belum ada kursus ${label}`, 'Kategori dipilih pembuat kelas. Kursus muncul di sini begitu ada kelas berkategori ini yang terbuka untuk Anda.'],
    },
  ]),
);

// Kategori untuk grafik dan unduhan. Kursus di luar LMS (unggahan, klaim, SAP) dan kelas
// lama tanpa kategori masuk "Tanpa kategori".
export const CATEGORY_LABEL = { ...Object.fromEntries(CLASS_CATEGORIES.map((c) => [c.value, c.label])), [NO_CATEGORY]: 'Tanpa kategori' };
export const CATEGORY_COLOR = COLORS;
// Kategori satu kursus bagi peserta = kategori kelas yang ia ikuti (`catalog.myCategory`,
// dihitung di getHomeCatalog). Mengembalikan fungsi id kursus → kunci CATEGORY_LABEL.
export function courseCategoryOf(catalog) {
  return (courseId) => catalog?.myCategory?.[courseId] || NO_CATEGORY;
}
// Tautan lama ke tab yang sudah tidak ada: ke mana diarahkan (null = tab Dashboard, bagian Penugasan Anda).
export const OLD_TABS = { wajib: null, mandatori: null, fundamental: 'foundation', rekomendasi: 'dashboard', general: 'dashboard' };
export const ASSIGNED_ANCHOR = 'penugasan-anda';

// Status kartu dan filter status (catatan user 2026-12-08).
const STATES = {
  ongoing: { label: 'Sedang Anda ikuti', color: 'blue' },
  registered: { label: 'Sudah terdaftar', color: 'indigo' },
  pending: { label: 'Menunggu persetujuan', color: 'yellow' },
  notyet: { label: 'Belum diambil', color: 'gray' },
  done: { label: 'Sudah selesai', color: 'teal' },
  late: { label: 'Terlewat', color: 'red' },
};
const UPCOMING = { label: 'Akan datang', color: 'cyan' };

// Kelas yang menentukan tanggal: kelas yang Anda ikuti, atau kelas berikutnya
// yang belum dimulai bila Anda belum terdaftar.
function classOf(r, enrollments, status, today) {
  const mine = enrollments.filter((e) => e.courseId === r.course.id && !['REJECTED', 'CANCELLED'].includes(e.status));
  if (mine.length) return (mine.find((e) => e.status === status) || mine[0]).cls || null;
  return (r.course.classes || []).filter((k) => k.startDate && k.startDate > today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0] || null;
}

// Penanda tiap kursus: daftar pertama di MARKS yang memuatnya.
function marksOf(catalog) {
  const out = {};
  MARKS.forEach(([key, of]) =>
    (catalog?.[key] || []).forEach((r) => {
      const src = of(r);
      if (src && !out[r.course.id]) out[r.course.id] = { src, note: r.note || '', due: r.due || null };
    }),
  );
  return out;
}

// Satu baris per kursus di satu kategori: kursus terbit (`courses`) yang punya kelas
// berkategori itu, ditambah kursus kategori itu yang pernah Anda ambil walau sudah tidak
// tayang. Kartu hanya menghitung kelas di kategori tab, karena satu kursus bisa punya
// kelas dengan kategori berbeda dan muncul di tiap tab yang cocok.
export function forYouRows(catalog, group, enrollments = [], courses = []) {
  const marks = marksOf(catalog);
  const inGroup = (k) => categoryKey(k?.category) === group;
  const open = courses.filter((c) => (c.classes || []).some(inGroup)).map((c) => ({ ...c, classes: c.classes.filter(inGroup) }));
  const ids = new Set(open.map((c) => c.id));
  const past = enrollments.filter((e) => e.course && inGroup(e.cls) && !ids.has(e.courseId) && ids.add(e.courseId)).map((e) => ({ ...e.course, classes: [e.cls] }));
  return decorate(
    [...open, ...past].map((course) => ({ course, ...(marks[course.id] || { src: 'other', note: '', due: null }) })),
    enrollments,
  );
}

// Penugasan Anda: kursus yang ditugaskan (Target Wajib Kelas, Penugasan, PICA) dari kategori
// apa pun. Dipakai tab Dashboard dan kartu pengingat di Beranda.
export function assignedRows(catalog, enrollments = []) {
  const seen = new Set();
  const rows = ['assignment', 'pica']
    .flatMap((key) => (catalog?.[key] || []).map((r) => ({ ...r, src: key })))
    .filter((r) => !seen.has(r.course.id) && seen.add(r.course.id));
  return decorate(rows, enrollments);
}

// Status, sumber, dan tanggal mulai tiap baris.
function decorate(rows, enrollments) {
  const status = enrollmentStatusByCourse(enrollments);
  const today = dayjs().format('YYYY-MM-DD');
  return rows
    .map((r) => {
      const st = status[r.course.id] || null;
      const late = (!!r.due && r.due < today && st !== 'COMPLETED') || st === 'MISSED';
      const cls = classOf(r, enrollments, st, today);
      const startsAt = cls?.startDate && cls.startDate > today && st !== 'COMPLETED' ? cls.startDate : null;
      const state =
        st === 'COMPLETED' ? 'done'
        : late ? 'late'
        : st === 'PENDING_APPROVAL' || st === 'PENDING_TRAVEL' ? 'pending'
        : st === 'ONGOING' ? (startsAt ? 'registered' : 'ongoing')
        : 'notyet';
      // Sudah diambil = Anda punya pendaftaran di kursus ini (apa pun statusnya, kecuali ditolak/dibatalkan).
      return { ...r, status: st, late, state, startsAt, taken: !!st };
    })
    // Belum selesai dulu, lalu menurut penanda (penugasan paling atas), lalu batas waktu terdekat.
    .sort((a, b) => (a.status === 'COMPLETED') - (b.status === 'COMPLETED') || (SOURCE_RANK[a.src] ?? 9) - (SOURCE_RANK[b.src] ?? 9) || (a.due || '9999').localeCompare(b.due || '9999'));
}

export const openCount = (rows) => rows.filter((r) => r.status !== 'COMPLETED').length;

// Daftar tiap kategori dibagi dua (catatan user 2026-12-09): kursus yang belum dan yang sudah diambil.
const PARTS = [
  { key: 'no', label: 'Belum Anda ambil', short: 'Belum diambil', hint: 'Anda belum terdaftar di kursus ini.', color: 'gray', icon: IconCircleDashed, match: (r) => !r.taken },
  { key: 'yes', label: 'Sudah Anda ambil', short: 'Sudah diambil', hint: 'Anda terdaftar, sedang mengikuti, atau sudah menyelesaikannya.', color: 'teal', icon: IconCircleCheck, match: (r) => r.taken },
];

export default function CoursesForYou({ catalog, enrollments, group = 'foundation', courses = [] }) {
  const cat = CATEGORY[group];
  const rec = forYouRows(catalog, group, enrollments, courses);
  // Daftar bisa panjang dan lintas rumpun, jadi bisa disaring per rumpun.
  const [rumpun, setRumpun] = useState('ALL');
  const rumpunOpts = CATEGORIES.map((name) => ({ name, n: rec.filter((r) => inRumpun(r.course, name)).length })).filter((x) => x.n > 0);
  const all = rumpun === 'ALL' ? rec : rec.filter((r) => inRumpun(r.course, rumpun));
  const present = Object.keys(SOURCES).filter((s) => all.some((r) => r.src === s));
  const [src, setSrc] = useState('ALL');
  const [state, setState] = useState('ALL');
  const [part, setPart] = useState('ALL');
  // Filter sumber, keikutsertaan, dan status digabung; jumlah di pilihan status mengikuti dua filter lainnya.
  const takenCount = all.filter((r) => r.taken).length;
  const inSrc = src === 'ALL' ? all : all.filter((r) => r.src === src);
  const bySrc = part === 'ALL' ? inSrc : inSrc.filter(PARTS.find((p) => p.key === part).match);
  const inState = (r, k) => (k === 'upcoming' ? !!r.startsAt : r.state === k);
  const rows = state === 'ALL' ? bySrc : bySrc.filter((r) => inState(r, state));
  const open = openCount(all);
  const upcomingCount = all.filter((r) => r.startsAt).length;
  const stateKeys = ['upcoming', ...Object.keys(STATES)].filter((k) => bySrc.some((r) => inState(r, k)) || state === k);

  return (
    <Box>
      <Text weight={700} sx={{ fontSize: 19 }}>
        {cat.title}
      </Text>
      <Text size="sm" color="dimmed">
        {cat.desc}
      </Text>
      <Text size="sm" mt={6} mb="sm">
        <b>{all.length}</b> kursus · <b>{takenCount}</b> sudah Anda ambil · <b>{all.length - takenCount}</b> belum diambil · {all.length - open} selesai{upcomingCount ? ` · ${upcomingCount} akan datang` : ''}
      </Text>
      {/* Filter penanda dan status sebagai dropdown (catatan user 2026-12-08). */}
      <Group spacing="sm" mb="md" align="flex-end">
        {rumpunOpts.length > 1 && (
          <Select
            label="Rumpun"
            value={rumpun}
            onChange={(v) => {
              setRumpun(v || 'ALL');
              setSrc('ALL');
              setPart('ALL');
              setState('ALL');
            }}
            data={[{ value: 'ALL', label: `Semua rumpun (${rec.length})` }, ...rumpunOpts.map((x) => ({ value: x.name, label: `${x.name} (${x.n})` }))]}
            searchable
            nothingFound="Rumpun tidak ditemukan"
            sx={{ width: 300, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
        )}
        {present.length > 1 && (
          <Select
            label="Penanda"
            value={src}
            onChange={(v) => setSrc(v || 'ALL')}
            data={[{ value: 'ALL', label: `Semua kursus (${all.length})` }, ...present.map((k) => ({ value: k, label: `${SOURCES[k].label} (${all.filter((r) => r.src === k).length})` }))]}
            sx={{ width: 260, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
        )}
        <Select
          label="Keikutsertaan"
          value={part}
          onChange={(v) => {
            setPart(v || 'ALL');
            setState('ALL');
          }}
          data={[{ value: 'ALL', label: `Semua (${inSrc.length})` }, ...PARTS.slice().reverse().map((p) => ({ value: p.key, label: `${p.short} (${inSrc.filter(p.match).length})` }))]}
          sx={{ width: 220, '@media (max-width: 576px)': { width: '100%' } }}
          withinPortal
        />
        <Select
          label="Status"
          value={state}
          onChange={(v) => setState(v || 'ALL')}
          data={[
            { value: 'ALL', label: `Semua status (${bySrc.length})` },
            ...stateKeys.map((k) => ({ value: k, label: `${(k === 'upcoming' ? UPCOMING : STATES[k]).label} (${bySrc.filter((r) => inState(r, k)).length})` })),
          ]}
          sx={{ width: 260, '@media (max-width: 576px)': { width: '100%' } }}
          withinPortal
        />
      </Group>
      {rows.length ? (
        // Dua bagian: belum diambil lalu sudah diambil. Kartu kursus seperti di Beranda (catatan user 2026-12-08).
        <Stack spacing="xl">
          {PARTS.map((p) => ({ ...p, list: rows.filter(p.match) }))
            .filter((p) => p.list.length)
            .map((p) => (
              <Box key={p.key} data-part={p.key}>
                <Group spacing={8} mb={4} noWrap>
                  <p.icon size={20} color={p.color === 'teal' ? '#0CA678' : '#868E96'} style={{ flexShrink: 0 }} />
                  <Text weight={700}>{p.label}</Text>
                  <Badge color={p.color} variant="light" radius="sm">
                    {p.list.length}
                  </Badge>
                </Group>
                <Text size="sm" color="dimmed" mb="sm">
                  {p.hint}
                </Text>
                <SimpleGrid cols={4} spacing={16} breakpoints={[{ maxWidth: 1200, cols: 3 }, { maxWidth: 900, cols: 2 }, { maxWidth: 560, cols: 1 }]}>
                  {p.list.map((r) => (
                    <CourseCard
                      key={r.course.id}
                      course={r.course}
                      compact
                      tags={[r.src !== 'other' && SOURCES[r.src], r.startsAt && { label: `${UPCOMING.label} · ${dayjs(r.startsAt).format('D MMM YYYY')}`, color: UPCOMING.color }].filter(Boolean)}
                      status={STATES[r.state]}
                      note={[r.note, r.due && !String(r.note || '').includes('batas') ? `batas ${formatDate(r.due)}` : null].filter(Boolean).join(' · ')}
                    />
                  ))}
                </SimpleGrid>
              </Box>
            ))}
        </Stack>
      ) : (
        <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
          {all.length ? <EmptyState title="Tidak ada kursus untuk filter ini" body="Pilih penanda, keikutsertaan, atau status lain." /> : <EmptyState title={cat.empty[0]} body={cat.empty[1]} />}
        </Paper>
      )}
    </Box>
  );
}

// Bagian "Penugasan Anda" di tab Dashboard: semua kursus yang ditugaskan, dari kategori
// apa pun, dengan batas waktu dan tombol lanjut. Menggantikan tab Mandatori.
export function AssignedCourses({ catalog, enrollments = [] }) {
  const navigate = useNavigate();
  const rows = assignedRows(catalog, enrollments);
  const open = openCount(rows);
  const today = dayjs().format('YYYY-MM-DD');
  return (
    <Paper id={ASSIGNED_ANCHOR} p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 16, scrollMarginTop: 90 }}>
      <Group spacing={8} noWrap>
        <IconClipboardList size={20} color="#F76707" style={{ flexShrink: 0 }} />
        <Text weight={700}>Penugasan Anda</Text>
        {rows.length > 0 && (
          <Badge color={open ? 'orange' : 'teal'} variant="light" radius="sm" sx={{ textTransform: 'none' }}>
            {open ? `${open} belum selesai` : 'Semua selesai'}
          </Badge>
        )}
      </Group>
      <Text size="sm" color="dimmed" mb={rows.length ? 'sm' : 0}>
        Kursus yang ditugaskan kepada Anda oleh Admin Corpu atau lewat Target Wajib Kelas, dari kategori apa pun. Selesaikan sebelum batas waktunya.
      </Text>
      {rows.length ? (
        <Stack spacing={8}>
          {rows.map((r) => {
            const cats = [...new Set((r.course.classes || []).map((k) => CATEGORY_LABEL[categoryKey(k.category)]))].join(' · ');
            const done = r.status === 'COMPLETED';
            return (
              <Group key={r.course.id} position="apart" spacing="sm" p="sm" sx={{ border: '1px solid #EEF1F5', borderRadius: 12 }}>
                <Box sx={{ minWidth: 0, flex: '1 1 260px' }}>
                  <Group spacing={6} mb={2}>
                    <Badge size="sm" color={SOURCES[r.src].color} variant="light" sx={{ textTransform: 'none' }}>
                      {SOURCES[r.src].label}
                    </Badge>
                    <Badge size="sm" color={STATES[r.state].color} variant="light" sx={{ textTransform: 'none' }}>
                      {STATES[r.state].label}
                    </Badge>
                  </Group>
                  <Text weight={600} size="sm" lineClamp={2}>
                    {r.course.title}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {[cats, r.note].filter(Boolean).join(' · ')}
                  </Text>
                </Box>
                <Group spacing="sm" noWrap sx={{ flexShrink: 0 }}>
                  {r.due && (
                    <Text size="xs" weight={600} color={!done && r.due < today ? 'red' : 'dimmed'}>
                      Batas {formatDate(r.due)}
                    </Text>
                  )}
                  <Button size="xs" variant={done ? 'default' : 'filled'} onClick={() => navigate(`/belajar/kursus/${r.course.id}`)}>
                    {done ? 'Lihat kursus' : r.taken ? 'Lanjutkan' : 'Daftar'}
                  </Button>
                </Group>
              </Group>
            );
          })}
        </Stack>
      ) : (
        <Text size="sm" color="dimmed" mt="xs">
          Belum ada kursus yang ditugaskan kepada Anda.
        </Text>
      )}
    </Paper>
  );
}
