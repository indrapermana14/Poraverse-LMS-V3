// Analitik tambahan Dashboard Pengembangan Saya (catatan user 2026-12-08), semuanya dari
// data yang sudah ada: jam belajar per bulan (garis), asal kursus (pai), metode belajar
// dan status sertifikat (donat), serta bidang (rumpun) yang dipelajari (radar).
import dayjs from 'dayjs';
import { Box, Paper, SimpleGrid, Text } from '@mantine/core';
import { LineChart, PieChart, RadarChart } from '@/components/charts';
import { METHODS } from '@/data/rules';
import { CATEGORIES } from '@/data/seed';
import { MONTHS, SOURCE, courseHistory, lhByMonth, withCertificates } from '../growth';
import { certState } from './CourseHistory';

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

// Dari mana kursus Anda berasal: undangan, penugasan, daftar sendiri, luar LMS.
function SourcePie({ enrollments, courses, assignments, certs }) {
  const rows = withCertificates(courseHistory({ enrollments, courses, assignments }), certs);
  const data = Object.entries(SOURCE).map(([key, s]) => ({ label: s.label, color: HEX[s.color], value: rows.filter((r) => r.source.key === key).length }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Asal kursus" hint={`${rows.length} kursus dan pelatihan, menurut cara Anda terdaftar`} />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart data={data} unit="kursus" legend="bottom" />
      </Box>
    </Paper>
  );
}

const METHOD_COLOR = { osl: '#0B5FA5', olv: '#12B886', off: '#FD7E14', hyb: '#7048E8' };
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
  const order = ['Aktif', 'Segera kadaluarsa', 'Kadaluarsa', 'Menunggu persetujuan', 'Ditolak'];
  const data = order.map((label) => {
    const match = certs.filter((c) => certState(c).label === label);
    return { label, color: HEX[match[0] ? certState(match[0]).color : 'gray'], value: match.length };
  });
  return (
    <Paper p="lg" sx={card}>
      <Head title="Status sertifikat" hint="Semua sertifikat Anda, termasuk dari luar LMS dan SAP" />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart donut data={data} unit="sertifikat" centerLabel="" legend="bottom" />
      </Box>
    </Paper>
  );
}

// Bidang yang dipelajari: jumlah kursus diikuti dan selesai per rumpun (kategori kursus).
function FieldRadar({ enrollments }) {
  const active = enrollments.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));
  const count = (name, done) => active.filter((e) => e.course?.category === name && (!done || e.status === 'COMPLETED')).length;
  const filled = CATEGORIES.filter((c) => count(c) > 0).sort((a, b) => count(b) - count(a));
  // Radar butuh beberapa sudut: bila rumpun yang diikuti masih sedikit, lengkapi dengan rumpun lain (0).
  const axes = [...filled, ...CATEGORIES.filter((c) => !filled.includes(c))].slice(0, Math.min(8, Math.max(filled.length, 5)));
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

export default function DashboardInsights({ enrollments, courses, assignments, certs }) {
  return (
    <>
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <LearningHours enrollments={enrollments} certs={certs} />
        <SourcePie enrollments={enrollments} courses={courses} assignments={assignments} certs={certs} />
      </SimpleGrid>
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <MethodDonut enrollments={enrollments} />
        <CertStatusDonut certs={certs} />
        <FieldRadar enrollments={enrollments} />
      </SimpleGrid>
    </>
  );
}
