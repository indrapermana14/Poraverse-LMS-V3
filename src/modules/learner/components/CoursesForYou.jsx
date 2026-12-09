// Kategori kursus di Pengembangan Saya (catatan user 2026-12-08, menggantikan tab
// Jabatan dan Kompetensi). Satu tab per kategori:
// - Mandatori: sesuai rumpun dan fungsi jabatan, PICA, penugasan / Target Wajib Kelas
// - Fundamental: ditetapkan manual Admin Corpu saat atau setelah kelas terbit
// - Rekomendasi: aspirasi karier (IPD), lalu rumpun sama dengan fungsi berbeda
// - General (catatan user 2026-12-09): kursus terbit lain yang tidak masuk tiga kategori di atas
import { useState } from 'react';
import dayjs from 'dayjs';
import { Badge, Box, Group, Paper, Select, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconCircleCheck, IconCircleDashed } from '@tabler/icons-react';
import { EmptyState } from '@/components/ui';
import { formatDate } from '@/data/format';
import { CATEGORIES } from '@/data/seed';
import { courseRumpun } from '@/data/orgData';
import { enrollmentStatusByCourse } from './CuratedCourses';
import { CourseCard } from './LearnerUI';

const SOURCES = {
  assignment: { label: 'Penugasan / target wajib', color: 'orange' },
  mandatory: { label: 'Sesuai rumpun dan fungsi', color: 'blue' },
  pica: { label: 'PICA', color: 'grape' },
  fundamental: { label: 'Fundamental', color: 'teal' },
  aspiration: { label: 'Aspirasi karier (IPD)', color: 'violet' },
  rumpun: { label: 'Rumpun sama, fungsi lain', color: 'cyan' },
  other: { label: 'Rumpun lain', color: 'gray' },
};

export const CATEGORY = {
  mandatori: {
    title: 'Kursus mandatori',
    desc: 'Kursus yang rumpun dan fungsinya sama dengan jabatan Anda, kursus PICA, dan kursus yang ditugaskan kepada Anda (Target Wajib Kelas).',
    keys: ['assignment', 'mandatory', 'pica'],
    empty: ['Belum ada kursus mandatori', 'Kursus mandatori muncul bila Anda ditugaskan, ada kursus PICA, atau ada kursus untuk rumpun dan fungsi jabatan Anda.'],
  },
  fundamental: {
    title: 'Kursus fundamental',
    desc: 'Pelatihan dasar untuk seluruh pekerja (K3, regulasi, onboarding, tematik). Ditetapkan Admin Corpu saat kelas terbit atau sesudahnya.',
    keys: ['fundamental'],
    empty: ['Belum ada kursus fundamental', 'Kursus fundamental ditetapkan Admin Corpu per kelas.'],
  },
  rekomendasi: {
    title: 'Kursus rekomendasi',
    desc: 'Kursus sesuai aspirasi karier Anda (IPD), lalu kursus satu rumpun dengan jabatan Anda tetapi fungsinya berbeda.',
    keys: ['recommended'],
    empty: ['Belum ada rekomendasi', 'Rekomendasi muncul dari aspirasi karier Anda dan kursus lain di rumpun jabatan Anda.'],
  },
  general: {
    title: 'Kursus general',
    desc: 'Kursus lain yang terbuka untuk Anda dan tidak termasuk mandatori, fundamental, atau rekomendasi.',
    keys: [],
    empty: ['Belum ada kursus general', 'Semua kursus yang terbit saat ini sudah masuk mandatori, fundamental, atau rekomendasi Anda.'],
  },
};
const CORE = ['mandatori', 'fundamental', 'rekomendasi'];

// Kategori satu kursus untuk grafik dan unduhan (catatan user 2026-12-09). Kursus yang
// masuk lebih dari satu kategori dihitung sekali dengan urutan Mandatori, Fundamental,
// Rekomendasi; sisanya General. Kursus yang sudah tidak tayang memakai `catalog.pastCategory`
// (aturan yang sama, dihitung di getHomeCatalog). Mengembalikan fungsi id kursus → kunci CATEGORY.
export const CATEGORY_LABEL = { mandatori: 'Mandatori', fundamental: 'Fundamental', rekomendasi: 'Rekomendasi', general: 'General' };
export const CATEGORY_COLOR = { mandatori: '#FD7E14', fundamental: '#12B886', rekomendasi: '#7048E8', general: '#0B5FA5' };
export function courseCategoryOf(catalog) {
  const ids = Object.fromEntries(CORE.map((g) => [g, new Set(CATEGORY[g].keys.flatMap((key) => (catalog?.[key] || []).map((r) => r.course.id)))]));
  return (courseId) => CORE.find((g) => ids[g].has(courseId)) || catalog?.pastCategory?.[courseId] || 'general';
}
// Nama lama tetap diterima.
const ALIAS = { wajib: 'mandatori' };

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

const srcOf = (r) => (r.key === 'other' ? 'other' : r.key === 'recommended' ? (String(r.note || '').startsWith('Aspirasi') ? 'aspiration' : 'rumpun') : r.key);

// Kelas yang menentukan tanggal: kelas yang Anda ikuti, atau kelas berikutnya
// yang belum dimulai bila Anda belum terdaftar.
function classOf(r, enrollments, status, today) {
  const mine = enrollments.filter((e) => e.courseId === r.course.id && !['REJECTED', 'CANCELLED'].includes(e.status));
  if (mine.length) return (mine.find((e) => e.status === status) || mine[0]).cls || null;
  return (r.course.classes || []).filter((k) => k.startDate && k.startDate > today).sort((a, b) => a.startDate.localeCompare(b.startDate))[0] || null;
}

// Satu baris per kursus; kursus yang muncul di beberapa daftar mengambil sumber pertama.
// General tidak punya daftar sendiri: isinya kursus terbit (`courses`) di luar tiga kategori lain.
export function forYouRows(catalog, group, enrollments = [], courses = []) {
  if (group === 'general') {
    const used = new Set(CORE.flatMap((g) => CATEGORY[g].keys).flatMap((key) => (catalog?.[key] || []).map((r) => r.course.id)));
    const rest = courses.filter((c) => !used.has(c.id) && c.classes?.length > 0);
    return decorate(rest.map((course) => ({ course, key: 'general', note: courseRumpun(course).length ? `Rumpun ${courseRumpun(course).join(', ')}` : '' })), enrollments);
  }
  const seen = new Set();
  const rows = CATEGORY[ALIAS[group] || group].keys
    .flatMap((key) => (catalog?.[key] || []).map((r) => ({ ...r, key })))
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
      return { ...r, src: srcOf(r), status: st, late, state, startsAt, taken: !!st };
    })
    .sort((a, b) => (a.status === 'COMPLETED') - (b.status === 'COMPLETED') || (a.due || '9999').localeCompare(b.due || '9999'));
}

export const openCount = (rows) => rows.filter((r) => r.status !== 'COMPLETED').length;

// Daftar tiap kategori dibagi dua (catatan user 2026-12-09): kursus yang belum dan yang sudah diambil.
const PARTS = [
  { key: 'no', label: 'Belum Anda ambil', short: 'Belum diambil', hint: 'Anda belum terdaftar di kursus ini.', color: 'gray', icon: IconCircleDashed, match: (r) => !r.taken },
  { key: 'yes', label: 'Sudah Anda ambil', short: 'Sudah diambil', hint: 'Anda terdaftar, sedang mengikuti, atau sudah menyelesaikannya.', color: 'teal', icon: IconCircleCheck, match: (r) => r.taken },
];

export default function CoursesForYou({ catalog, enrollments, group = 'mandatori', courses = [], ownRumpun }) {
  const cat = CATEGORY[group];
  const rec = forYouRows(catalog, group, enrollments, courses);
  // Rekomendasi: filter rumpun selain rumpun peserta (catatan user 2026-12-08). Memilih
  // satu rumpun menampilkan rekomendasi di rumpun itu dan kursus terbit lain di rumpun itu.
  const [rumpun, setRumpun] = useState('ALL');
  const withRumpun = group === 'rekomendasi';
  const inRumpun = (c, name) => courseRumpun(c).includes(name);
  // General: daftar bisa panjang dan lintas rumpun, jadi bisa disaring per rumpun.
  const generalRumpun = group === 'general' ? CATEGORIES.map((name) => ({ name, n: rec.filter((r) => inRumpun(r.course, name)).length })).filter((x) => x.n > 0) : [];
  const rumpunRows = (name) => {
    const own = rec.filter((r) => inRumpun(r.course, name));
    const ids = new Set(own.map((r) => r.course.id));
    const extra = courses.filter((c) => inRumpun(c, name) && !ids.has(c.id)).map((course) => ({ course, key: 'other', note: `Rumpun ${name}` }));
    return [...own, ...decorate(extra, enrollments)];
  };
  // Rumpun tanpa kursus tidak ditampilkan.
  const rumpunOpts = withRumpun
    ? CATEGORIES.filter((c) => c !== ownRumpun)
        .map((name) => ({ name, n: rumpunRows(name).length }))
        .filter((x) => x.n > 0)
        .map((x) => ({ value: x.name, label: `${x.name} (${x.n})` }))
    : [];
  const all = rumpun === 'ALL' ? rec : withRumpun ? rumpunRows(rumpun) : rec.filter((r) => inRumpun(r.course, rumpun));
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
      {/* Filter sumber dan status sebagai dropdown (catatan user 2026-12-08). */}
      <Group spacing="sm" mb="md" align="flex-end">
        {withRumpun && (
          <Select
            label={ownRumpun ? `Rumpun lain (selain ${ownRumpun})` : 'Rumpun lain'}
            value={rumpun}
            onChange={(v) => {
              setRumpun(v || 'ALL');
              setSrc('ALL');
              setPart('ALL');
              setState('ALL');
            }}
            data={[{ value: 'ALL', label: `Rekomendasi untuk Anda (${rec.length})` }, ...rumpunOpts]}
            searchable
            nothingFound="Rumpun tidak ditemukan"
            sx={{ width: 300, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
        )}
        {generalRumpun.length > 1 && (
          <Select
            label="Rumpun"
            value={rumpun}
            onChange={(v) => {
              setRumpun(v || 'ALL');
              setPart('ALL');
              setState('ALL');
            }}
            data={[{ value: 'ALL', label: `Semua rumpun (${rec.length})` }, ...generalRumpun.map((x) => ({ value: x.name, label: `${x.name} (${x.n})` }))]}
            searchable
            nothingFound="Rumpun tidak ditemukan"
            sx={{ width: 300, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
        )}
        {present.length > 1 && (
          <Select
            label="Sumber"
            value={src}
            onChange={(v) => setSrc(v || 'ALL')}
            data={[{ value: 'ALL', label: `Semua sumber (${all.length})` }, ...present.map((k) => ({ value: k, label: `${SOURCES[k].label} (${all.filter((r) => r.src === k).length})` }))]}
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
                      tags={[SOURCES[r.src], r.startsAt && { label: `${UPCOMING.label} · ${dayjs(r.startsAt).format('D MMM YYYY')}`, color: UPCOMING.color }].filter(Boolean)}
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
          {all.length ? <EmptyState title="Tidak ada kursus untuk filter ini" body="Pilih sumber, keikutsertaan, atau status lain." /> : <EmptyState title={cat.empty[0]} body={cat.empty[1]} />}
        </Paper>
      )}
    </Box>
  );
}
