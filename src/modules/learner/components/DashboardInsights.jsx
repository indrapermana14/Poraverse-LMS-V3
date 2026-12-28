// Analitik tambahan Dashboard Pengembangan Saya (catatan user 2026-12-08), semuanya dari
// data yang sudah ada: jam belajar per bulan (garis), asal kursus (pai), metode belajar
// dan status sertifikat (donat), serta bidang (rumpun) yang dipelajari (radar).
// Catatan user 2026-12-09: pai kursus yang pernah diambil per kategori; klik kategori
// membuka daftar kursus dan kelas yang diikuti di kategori itu.
import { useState } from 'react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { Badge, Box, Button, Group, Modal, Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import { LineChart, PieChart, RadarChart } from '@/components/charts';
import { formatDateRange } from '@/data/format';
import { METHODS } from '@/data/rules';
import { CATEGORIES } from '@/data/seed';
import { ALL_RUMPUN } from '@/data/orgData';
import { SKILL_GROUPS } from '@/data/certApi';
import { MONTHS, SOURCE, TIMELINE, courseHistory, lhByMonth, rowOverlaps, withCertificates } from '../growth';
import { actionOf } from './CourseHistory';
import { CATEGORY_COLOR, CATEGORY_LABEL, courseCategoryOf } from './CoursesForYou';

const card = { border: '1px solid #E4E8EE', borderRadius: 16, display: 'flex', flexDirection: 'column', height: '100%' };
const HEX = { grape: '#AE3EC9', orange: '#FD7E14', gray: '#868E96', cyan: '#15AABF', violet: '#7048E8', teal: '#12B886', yellow: '#FAB005', red: '#E03131', blue: '#0B5FA5' };
const jam = (v) => `${(Math.round(v * 10) / 10).toString().replace('.', ',')} jam`;

function Head({ title, hint }) {
  return (
    <Box mb="md">
      <Text weight={700}>{title}</Text>
      <Text size="sm" color="dimmed">
        {hint}
      </Text>
    </Box>
  );
}

// Jam belajar per bulan dan akumulasinya sepanjang tahun berjalan.
function LearningHours({ enrollments, certs }) {
  const year = dayjs().year();
  const monthly = lhByMonth(enrollments, certs, year).map((s) => s / 3600);
  let run = 0;
  const cumulative = monthly.map((v) => (run += v));
  const best = monthly.indexOf(Math.max(...monthly));
  return (
    <Paper p="lg" sx={{ ...card, gridColumn: 'span 2', '@media (max-width: 992px)': { gridColumn: 'auto' } }}>
      <Head title="Jam belajar per bulan" hint={`${jam(run)} di ${year}${monthly[best] > 0 ? ` · paling banyak di ${MONTHS[best]} (${jam(monthly[best])})` : ''}`} />
      <LineChart
        labels={MONTHS}
        until={dayjs().month()}
        highlight={dayjs().month()}
        format={jam}
        series={[
          { key: 'cum', label: 'Akumulasi tahun ini', color: '#0B5FA5', values: cumulative, area: true },
          { key: 'month', label: 'Jam per bulan', color: '#12B886', values: monthly },
        ]}
      />
    </Paper>
  );
}

// Dari mana kursus Anda berasal: penugasan, pendaftaran mandiri, luar LMS. Hanya tahun
// berjalan, sama dengan Riwayat kursus di bawahnya (MoM 23 Des 2026 butir 2.1). Pelatihan
// luar LMS yang masih menunggu atau ditolak belum dihitung.
function SourcePie({ enrollments, courses, assignments, certs }) {
  const year = dayjs().year();
  const rows = withCertificates(courseHistory({ enrollments, courses, assignments }), certs).filter(
    (r) => rowOverlaps(r, dayjs().startOf('year'), dayjs().endOf('year')) && !(r.status === 'CERT' && ['PENDING', 'REJECTED'].includes(r.timeline.key)),
  );
  const data = Object.entries(SOURCE).map(([key, s]) => ({ label: s.label, color: HEX[s.color], value: rows.filter((r) => r.source.key === key).length }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Asal kursus" hint={`Tahun ${year} · ${rows.length} kursus dan pelatihan, menurut cara Anda terdaftar`} />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart data={data} unit="kursus" legend="bottom" showZero />
      </Box>
    </Paper>
  );
}

// Kursus yang pernah Anda ambil menurut kategori di Pengembangan Saya. Satu kursus dihitung
// sekali walau diikuti di beberapa kelas. Klik irisan atau legenda membuka daftar kursus
// dan kelas yang Anda ikuti di kategori itu.

// Satu baris per kelas yang diikuti, dikelompokkan per kursus. Status dan tombolnya sama
// dengan Riwayat kursus (courseHistory, actionOf).
function CategoryCoursesModal({ group, rows, onClose }) {
  const navigate = useNavigate();
  const label = CATEGORY_LABEL[group] || '';
  const courses = Object.values(
    rows.reduce((acc, r) => {
      (acc[r.course.id] = acc[r.course.id] || { course: r.course, classes: [] }).classes.push(r);
      return acc;
    }, {}),
  ).sort((a, b) => a.course.title.localeCompare(b.course.title));
  const go = (to) => {
    onClose();
    navigate(to);
  };
  return (
    <Modal opened={!!group} onClose={onClose} size="lg" centered radius="md" title={<Text weight={700}>Kursus {label} yang Anda ikuti</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        {courses.length} kursus · {rows.length} kelas. Termasuk yang sedang berjalan, menunggu persetujuan, dan sudah selesai.
      </Text>
      <Stack spacing="sm">
        {courses.map(({ course, classes }) => (
          <Box key={course.id} data-course={course.id} sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: '12px 14px' }}>
            <Text weight={700} sx={{ lineHeight: 1.3 }}>
              {course.title}
            </Text>
            <Text size="xs" color="dimmed" mb={8}>
              {[course.category, classes.length > 1 ? `${classes.length} kelas diikuti` : null].filter(Boolean).join(' · ')}
            </Text>
            <Stack spacing={8}>
              {classes.map((r) => {
                const t = TIMELINE[r.timeline.key] || { label: r.timeline.key, color: 'gray' };
                const act = actionOf(r);
                return (
                  <Group key={r.id} position="apart" spacing="sm" noWrap align="center" sx={{ borderTop: '1px solid #F1F3F5', paddingTop: 8, '@media (max-width: 576px)': { flexWrap: 'wrap' } }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Group spacing={8}>
                        <Text size="sm" weight={600}>
                          {r.cls?.name || 'Kelas'}
                        </Text>
                        <Badge size="sm" color={t.color} variant="light" sx={{ textTransform: 'none' }}>
                          {t.label}
                        </Badge>
                      </Group>
                      <Text size="xs" color="dimmed">
                        {[METHODS[r.cls?.method]?.label, r.cls?.startDate ? formatDateRange(r.cls.startDate, r.cls.endDate) : null].filter(Boolean).join(' · ') || 'Jadwal belum ada'}
                      </Text>
                    </Box>
                    <Button size="xs" variant={act.primary ? 'filled' : 'default'} onClick={() => go(act.to)} sx={{ flexShrink: 0 }}>
                      {act.label}
                    </Button>
                  </Group>
                );
              })}
            </Stack>
          </Box>
        ))}
      </Stack>
      <Group position="apart" mt="md" spacing="sm">
        <Button variant="subtle" size="xs" onClick={() => go(`/belajar/perkembangan?tab=${group}`)}>
          Lihat semua kursus {label}
        </Button>
        <Button variant="default" onClick={onClose}>
          Tutup
        </Button>
      </Group>
    </Modal>
  );
}

function CategoryPie({ enrollments, courses, assignments, catalog }) {
  const [open, setOpen] = useState(null);
  const categoryOf = courseCategoryOf(catalog);
  // Hanya kelas yang benar-benar diikuti; undangan yang belum menjadi pendaftaran tidak dihitung.
  const rows = courseHistory({ enrollments, courses, assignments }).filter((r) => r.enrollmentId);
  const taken = [...new Set(rows.map((r) => r.course.id))];
  // Tanpa kategori hanya ditampilkan bila ada isinya.
  const data = Object.keys(CATEGORY_LABEL)
    .map((key) => ({ key, label: CATEGORY_LABEL[key], color: CATEGORY_COLOR[key], value: taken.filter((id) => categoryOf(id) === key).length }))
    .filter((d) => d.key !== 'none' || d.value > 0);
  return (
    <Paper p="lg" sx={card}>
      <Head title="Kursus per kategori" hint={taken.length ? `${taken.length} kursus yang pernah Anda ambil · klik kategori untuk melihat daftarnya` : 'Kursus yang pernah Anda ambil menurut kategorinya'} />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart data={data} unit="kursus" legend="bottom" selected={open ? CATEGORY_LABEL[open] : null} onSelect={(d) => setOpen(d.key)} />
      </Box>
      <CategoryCoursesModal group={open} rows={open ? rows.filter((r) => categoryOf(r.course.id) === open) : []} onClose={() => setOpen(null)} />
    </Paper>
  );
}

const METHOD_COLOR = { olv: '#0B5FA5', off: '#FD7E14' };
function MethodDonut({ enrollments }) {
  const data = Object.entries(METHODS).map(([key, m]) => ({ label: m.label, color: METHOD_COLOR[key], value: enrollments.filter((e) => e.cls?.method === key).length }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Metode belajar" hint="Kursus yang Anda ikuti menurut cara belajarnya" />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart donut data={data} unit="kursus" centerLabel="diikuti" legend="bottom" />
      </Box>
    </Paper>
  );
}

function CertStatusDonut({ certs }) {
  // Hanya sertifikat keahlian yang sudah disetujui (MoM 23 Des 2026 butir 2.8). Kelompok
  // berjumlah 0 tetap ditulis di keterangan.
  const data = SKILL_GROUPS.map((g) => ({ label: g.label, color: HEX[g.color], value: certs.filter(g.match).length }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Status sertifikat keahlian" hint="Sertifikat keahlian yang sudah disetujui, termasuk dari luar LMS dan SAP" />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart donut data={data} unit="sertifikat" centerLabel="" legend="bottom" showZero />
      </Box>
    </Paper>
  );
}

// Bidang yang dipelajari: jumlah kursus diikuti dan selesai per rumpun (kategori kursus).
function FieldRadar({ enrollments }) {
  const active = enrollments.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));
  const count = (name, done) => active.filter((e) => e.course?.category === name && (!done || e.status === 'COMPLETED')).length;
  // Kursus untuk semua rumpun jabatan punya sudutnya sendiri bila pernah diikuti.
  const filled = [...CATEGORIES, ALL_RUMPUN].filter((c) => count(c) > 0).sort((a, b) => count(b) - count(a));
  // Semua rumpun yang diikuti tampil. Radar butuh beberapa sudut: bila masih sedikit, lengkapi dengan rumpun lain (0).
  const axes = [...filled, ...CATEGORIES.filter((c) => !filled.includes(c))].slice(0, Math.max(filled.length, 5));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Bidang yang Anda pelajari" hint={filled.length ? `${active.length} kursus di ${filled.length} rumpun · paling banyak ${filled[0]}` : 'Muncul setelah Anda mengikuti kursus'} />
      <Box sx={{ margin: 'auto 0' }}>
        {filled.length ? (
          <RadarChart
            axes={axes}
            unit="kursus"
            hint="Arahkan kursor atau ketuk salah satu rumpun untuk melihat jumlah kursusnya"
            series={[
              { key: 'all', label: 'Diikuti', color: '#0B5FA5', values: axes.map((a) => count(a)) },
              { key: 'done', label: 'Selesai', color: '#12B886', values: axes.map((a) => count(a, true)) },
            ]}
          />
        ) : (
          <Text size="sm" color="dimmed" align="center">
            Belum ada data
          </Text>
        )}
      </Box>
    </Paper>
  );
}

export default function DashboardInsights({ enrollments, courses, assignments, certs, catalog }) {
  return (
    <>
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <LearningHours enrollments={enrollments} certs={certs} />
        <SourcePie enrollments={enrollments} courses={courses} assignments={assignments} certs={certs} />
      </SimpleGrid>
      <SimpleGrid cols={4} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'md', cols: 1 }]}>
        <CategoryPie enrollments={enrollments} courses={courses} assignments={assignments} catalog={catalog} />
        <MethodDonut enrollments={enrollments} />
        <CertStatusDonut certs={certs} />
        <FieldRadar enrollments={enrollments} />
      </SimpleGrid>
    </>
  );
}
