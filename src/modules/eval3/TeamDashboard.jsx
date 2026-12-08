// Tim Saya, tab Dashboard (catatan user 2026-12-08): perkembangan bawahan dari Evaluasi
// Level 3, kursus yang diikuti, jam belajar, dan sertifikat. Semua angka dari data yang
// sama dengan tab Evaluasi Level 3 dan tab Bawahan.
import { useState } from 'react';
import dayjs from 'dayjs';
import { Badge, Box, Button, Group, Paper, Select, SimpleGrid, Stack, Text, Tooltip } from '@mantine/core';
import { IconAlertCircle, IconAlertTriangle, IconChartLine, IconCircleCheck, IconClipboardCheck, IconClock, IconUsers } from '@tabler/icons-react';
import { LineChart, PieChart } from '@/components/charts';
import { EmptyState, PageLoader, StatCard } from '@/components/ui';
import { EVAL3_STATUS } from '@/data/eval3Data';
import { formatDate, formatLH } from '@/data/format';
import { useTeamEval3, useTeamMembers } from '@/data/hooks';
import { Columns, Legend } from '@/modules/learner/components/HomeAnalytics';
import DataDownload, { col } from '@/components/DataDownload';
import { MONTHS } from '@/modules/learner/growth';

const card = { border: '1px solid #E4E8EE', borderRadius: 16, display: 'flex', flexDirection: 'column', height: '100%' };
const wide = { ...card, gridColumn: 'span 2', '@media (max-width: 992px)': { gridColumn: 'auto' } };
const PEOPLE = ['#0B5FA5', '#12B886', '#FD7E14', '#7048E8', '#E03131', '#15AABF'];
const HEX = { gray: '#98A2B3', blue: '#0B5FA5', yellow: '#F59F00', red: '#E03131', teal: '#12B886' };
const GROUPS = [
  { key: 'done', label: 'Selesai', color: '#12B886', match: (s) => s === 'COMPLETED' },
  { key: 'running', label: 'Sedang berjalan', color: '#0B5FA5', match: (s) => s === 'ONGOING' },
  { key: 'pending', label: 'Menunggu persetujuan', color: '#F59F00', match: (s) => s.startsWith('PENDING') },
];
const countBy = (courses) => Object.fromEntries(GROUPS.map((g) => [g.key, courses.filter((c) => g.match(c.status)).length]));
const COURSE_STATUS = { COMPLETED: 'Selesai', ONGOING: 'Sedang berjalan', PENDING_APPROVAL: 'Menunggu persetujuan', PENDING_TRAVEL: 'Menunggu izin atasan', REJECTED: 'Ditolak', CANCELLED: 'Dibatalkan' };
const day = (v) => (v ? formatDate(v) : '');
// Data unduhan: ringkasan tiap bawahan, kursus yang diikuti, dan penilaian Evaluasi Level 3.
const teamDatasets = (team, rows) => [
  {
    key: 'team',
    label: 'Ringkasan bawahan',
    rows: team,
    columns: [
      col('Nama', (m) => m.person.name),
      col('NIPP', (m) => m.person.nipp),
      col('Kursus selesai', 'completed'),
      col('Kursus sedang berjalan', 'ongoing'),
      col('Jam belajar tahun ini', (m) => Math.round(((m.lhSeconds || 0) / 3600) * 10) / 10),
      col('Sertifikat', 'certificates'),
      col('Penilaian menunggu atasan', 'pendingEval'),
    ],
  },
  {
    key: 'courses',
    label: 'Kursus bawahan',
    rows: team.flatMap((m) => m.courses.map((c) => ({ ...c, name: m.person.name, nipp: m.person.nipp }))),
    columns: [
      col('Nama', 'name'),
      col('NIPP', 'nipp'),
      col('Kursus', 'title'),
      col('Kelas', 'className'),
      col('Mulai', (c) => day(c.startDate)),
      col('Selesai', (c) => (c.noEndDate ? 'Tanpa batas waktu' : day(c.endDate))),
      col('Status', (c) => COURSE_STATUS[c.status] || c.status),
      col('Kursus wajib', (c) => (c.assigned ? 'Ya' : 'Tidak')),
      col('Progres (%)', 'progress'),
      col('Nilai post-test', 'postTest'),
    ],
  },
  {
    key: 'eval3',
    label: 'Evaluasi Level 3',
    rows,
    columns: [
      col('Nama', (r) => r.person?.name),
      col('NIPP', (r) => r.person?.nipp),
      col('Kursus', 'courseTitle'),
      col('Kelas', 'className'),
      col('Tahap', (r) => `${r.stage} dari ${r.stages}`),
      col('Dibuka', (r) => day(r.openAt)),
      col('Batas waktu', (r) => day(r.lateAt)),
      col('Status', (r) => EVAL3_STATUS[r.status]?.label || r.status),
      col('Nilai (0–100)', 'score'),
    ],
  },
];
const avg = (list) => (list.length ? Math.round(list.reduce((s, v) => s + v, 0) / list.length) : null);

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
const Empty = ({ children }) => (
  <Text size="sm" color="dimmed" sx={{ margin: 'auto 0' }}>
    {children}
  </Text>
);

// Hal yang perlu ditindaklanjuti atasan: penilaian yang menunggu dan kursus yang tertinggal.
function attentionItems(team, rows) {
  const today = dayjs().startOf('day');
  const out = [];
  team.forEach((m) => {
    const mine = rows.filter((r) => r.userId === m.id);
    const late = mine.filter((r) => r.status === 'LATE').length;
    const open = mine.filter((r) => r.status === 'OPEN').length;
    if (late) out.push({ key: `late-${m.id}`, tag: 'Evaluasi terlambat', color: 'red', title: `${late} penilaian untuk ${m.person.name} sudah terlambat`, sub: 'Evaluasi Level 3 tetap bisa diisi walau sudah lewat 30 hari', action: 'Nilai', tab: 'evaluasi' });
    if (open) out.push({ key: `open-${m.id}`, tag: 'Perlu dinilai', color: 'yellow', title: `${open} penilaian untuk ${m.person.name} sudah dibuka`, sub: 'Isi Evaluasi Level 3 sebelum ditandai terlambat', action: 'Nilai', tab: 'evaluasi' });
    m.courses.forEach((c) => {
      if (c.status !== 'ONGOING' || c.noEndDate || !c.endDate) return;
      const left = dayjs(c.endDate).diff(today, 'day');
      if (left < 0 && c.assigned) out.push({ key: c.id, tag: 'Kursus wajib', color: 'orange', title: `${m.person.name} belum menyelesaikan ${c.title}`, sub: `${c.className} berakhir ${formatDate(c.endDate)} · progres ${c.progress}%`, action: 'Lihat', tab: 'bawahan' });
      else if (left >= 0 && left <= 14 && c.progress < 50) out.push({ key: c.id, tag: 'Segera berakhir', color: 'yellow', title: `${m.person.name}: ${c.title} berakhir ${left ? `${left} hari lagi` : 'hari ini'}`, sub: `${c.className} · progres baru ${c.progress}%`, action: 'Lihat', tab: 'bawahan' });
    });
  });
  return out;
}

function Attention({ team, rows, onTab }) {
  const [all, setAll] = useState(false);
  const items = attentionItems(team, rows);
  const shown = all ? items : items.slice(0, 4);
  return (
    <Paper p="lg" sx={card}>
      <Group spacing={8} mb="sm">
        <IconAlertCircle size={18} color="#D9480F" />
        <Text weight={700}>Perlu perhatian</Text>
        {items.length > 0 && (
          <Badge color="orange" variant="light">
            {items.length}
          </Badge>
        )}
      </Group>
      {!items.length && <Text size="sm" color="dimmed">Tidak ada penilaian yang menunggu atau kursus bawahan yang tertinggal.</Text>}
      <Stack spacing={0}>
        {shown.map((it) => (
          <Group key={it.key} position="apart" noWrap py={10} sx={{ borderTop: '1px solid #F2F4F7' }}>
            <Box sx={{ minWidth: 0 }}>
              <Group spacing={8} noWrap>
                <Badge size="xs" color={it.color} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                  {it.tag}
                </Badge>
                <Text size="sm" weight={600} lineClamp={1}>
                  {it.title}
                </Text>
              </Group>
              <Text size="xs" color="dimmed" lineClamp={1}>
                {it.sub}
              </Text>
            </Box>
            <Button size="xs" variant="light" onClick={() => onTab(it.tab)} sx={{ flexShrink: 0 }}>
              {it.action}
            </Button>
          </Group>
        ))}
      </Stack>
      {items.length > 4 && (
        <Button variant="subtle" size="xs" mt={6} onClick={() => setAll(!all)} sx={{ alignSelf: 'flex-start' }}>
          {all ? 'Tampilkan lebih sedikit' : `Lihat ${items.length - 4} lainnya`}
        </Button>
      )}
    </Paper>
  );
}

// Nilai Evaluasi Level 3 tiap tahap: garis naik = penerapan hasil pelatihan membaik.
function Eval3Trend({ team, rows, color }) {
  const done = rows.filter((r) => r.status === 'DONE' && r.score != null);
  const stages = Math.max(0, ...rows.map((r) => r.stages || 0));
  const labels = Array.from({ length: stages }, (_, i) => `Tahap ${i + 1}`);
  const at = (list, i) => avg(list.filter((r) => r.stage === i + 1).map((r) => r.score));
  const people = team
    .map((m) => ({ m, values: labels.map((_, i) => at(done.filter((r) => r.userId === m.id), i)) }))
    .filter((p) => p.values.some((v) => v != null));
  const series = people.map(({ m, values }) => ({ key: m.id, label: m.person.name, color: color[m.id], values }));
  if (series.length > 1) series.unshift({ key: 'team', label: 'Rata-rata tim', color: '#475467', dashed: true, values: labels.map((_, i) => at(done, i)) });
  return (
    <Paper p="lg" sx={wide}>
      <Head title="Perkembangan nilai Evaluasi Level 3" hint="Nilai 0–100 dari penilaian Anda di tiap tahap. Garis yang naik berarti penerapan hasil pelatihan membaik." />
      {!series.length ? (
        <Empty>Belum ada penilaian yang dikirim. Grafik muncul setelah Anda menilai bawahan.</Empty>
      ) : (
        <>
          <LineChart labels={labels} series={series} max={100} height={210} inset={labels.length < 6 ? 60 : 0} />
          <Group spacing={8} mt="sm">
            {people.map(({ m, values }) => {
              const got = values.filter((v) => v != null);
              const diff = got[got.length - 1] - got[0];
              return (
                <Badge key={m.id} variant="outline" color="gray" size="lg" sx={{ textTransform: 'none', fontWeight: 500 }} leftSection={<Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color[m.id] }} />}>
                  {m.person.name}: {got.join(' → ')}
                  {got.length > 1 ? ` (${diff > 0 ? 'naik' : diff < 0 ? 'turun' : 'tetap'}${diff ? ` ${Math.abs(diff)}` : ''})` : ''}
                </Badge>
              );
            })}
          </Group>
        </>
      )}
    </Paper>
  );
}

function Eval3Status({ rows }) {
  // Tahap yang menunggu kelas selesai dihitung sekali per kelas, sama seperti di daftar.
  const list = rows.filter((r) => r.status !== 'WAITING' || r.stage === 1);
  const data = ['OPEN', 'LATE', 'UPCOMING', 'DONE', 'WAITING'].map((k) => ({ label: EVAL3_STATUS[k].label, color: HEX[EVAL3_STATUS[k].color], value: list.filter((r) => r.status === k).length }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Status penilaian" hint="Semua tahap Evaluasi Level 3 bawahan Anda" />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart donut data={data} unit="penilaian" centerLabel="" legend="bottom" emptyText="Belum ada bawahan di kelas dengan Evaluasi Level 3" />
      </Box>
    </Paper>
  );
}

function CoursesByMember({ team }) {
  const list = team.map((m) => ({ m, n: countBy(m.courses), total: m.courses.length, assigned: m.courses.filter((c) => c.assigned).length }));
  const max = Math.max(1, ...list.map((r) => r.total));
  return (
    <Paper p="lg" sx={wide}>
      <Head title="Kursus per bawahan" hint="Semua kursus yang diikuti tiap bawahan, menurut statusnya" />
      <Box mb="sm">
        <Legend items={GROUPS} />
      </Box>
      <Stack spacing="md" sx={{ margin: 'auto 0' }}>
        {list.map(({ m, n, total, assigned }) => (
          <Box key={m.id}>
            <Group position="apart" noWrap spacing="xs" mb={4}>
              <Text size="sm" weight={600} lineClamp={1}>
                {m.person.name}
              </Text>
              <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                {total} kursus · {assigned} wajib
              </Text>
            </Group>
            <Box sx={{ display: 'flex', height: 16, borderRadius: 8, overflow: 'hidden', background: '#EEF2F6', width: total ? `${Math.max(8, (total / max) * 100)}%` : '100%' }}>
              {GROUPS.filter((g) => n[g.key]).map((g) => (
                <Tooltip key={g.key} withArrow label={`${m.person.name} · ${g.label}: ${n[g.key]} kursus`}>
                  <Box sx={{ flex: n[g.key], background: g.color, color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', '&:hover': { opacity: 0.85 } }}>{n[g.key]}</Box>
                </Tooltip>
              ))}
            </Box>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}

function AssignedDonut({ team }) {
  const n = countBy(team.flatMap((m) => m.courses.filter((c) => c.assigned)));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Kursus wajib tim" hint="Kursus yang ditugaskan ke bawahan Anda" />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart donut data={GROUPS.map((g) => ({ label: g.label, color: g.color, value: n[g.key] }))} unit="kursus" centerLabel="wajib" legend="bottom" emptyText="Belum ada kursus wajib untuk bawahan Anda" />
      </Box>
    </Paper>
  );
}

function CoursesByMonth({ team }) {
  const year = dayjs().year();
  const courses = team.flatMap((m) => m.courses).filter((c) => c.startDate && dayjs(c.startDate).year() === year);
  const months = MONTHS.map((label, i) => ({ label, title: `${label} ${year}`, values: countBy(courses.filter((c) => dayjs(c.startDate).month() === i)) }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Kursus tim per bulan" hint={`${courses.length} kursus dimulai di ${year}, menurut bulan mulai kelas`} />
      <Box mb="sm">
        <Legend items={GROUPS} />
      </Box>
      <Columns months={months} series={GROUPS} highlight={dayjs().month()} height={170} />
    </Paper>
  );
}

function HoursByMember({ team, color }) {
  const max = Math.max(1, ...team.map((m) => m.lhSeconds || 0));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Jam belajar dan sertifikat" hint={`Jam belajar ${dayjs().year()} dan sertifikat berlaku tiap bawahan`} />
      <Stack spacing="md" sx={{ margin: 'auto 0' }}>
        {team.map((m) => (
          <Box key={m.id}>
            <Group position="apart" noWrap spacing="xs" mb={4}>
              <Text size="sm" weight={600} lineClamp={1}>
                {m.person.name}
              </Text>
              <Text size="sm" weight={700} sx={{ flexShrink: 0 }}>
                {formatLH(m.lhSeconds)}
              </Text>
            </Group>
            <Tooltip withArrow label={`${m.person.name}: ${formatLH(m.lhSeconds)} di ${dayjs().year()}`}>
              <Box sx={{ height: 10, borderRadius: 5, background: '#EEF2F6' }}>
                <Box sx={{ height: '100%', borderRadius: 5, background: color[m.id], width: `${((m.lhSeconds || 0) / max) * 100}%`, minWidth: m.lhSeconds ? 6 : 0 }} />
              </Box>
            </Tooltip>
            <Text size="xs" color="dimmed" mt={4}>
              {m.certificates} sertifikat · {m.completed} kursus selesai
            </Text>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}

export default function TeamDashboard({ onTab }) {
  const members = useTeamMembers();
  const evals = useTeamEval3();
  const [who, setWho] = useState(null);
  if (members.isLoading || evals.isLoading) return <PageLoader />;
  const all = members.data || [];
  if (!all.length) return <EmptyState icon={<IconUsers size={26} />} title="Belum ada bawahan" body="Data bawahan diatur di TMS." />;
  const color = Object.fromEntries(all.map((m, i) => [m.id, PEOPLE[i % PEOPLE.length]]));
  const team = all.filter((m) => !who || m.id === who);
  const rows = (evals.data || []).filter((r) => !who || r.userId === who);
  const sum = (k) => team.reduce((s, m) => s + (m[k] || 0), 0);
  const scores = rows.filter((r) => r.status === 'DONE' && r.score != null).map((r) => r.score);
  const todo = rows.filter((r) => ['OPEN', 'LATE'].includes(r.status));
  const late = todo.filter((r) => r.status === 'LATE').length;
  return (
    <Stack spacing="lg">
      <Group position="apart" spacing="sm">
        <Text size="sm" color="dimmed">
          {who ? `Menampilkan perkembangan ${team[0].person.name}` : `Menampilkan perkembangan ${all.length} bawahan`}
        </Text>
        <Group spacing="sm" sx={{ '@media (max-width: 576px)': { width: '100%' } }}>
          <Select
            aria-label="Pilih bawahan"
            placeholder="Semua bawahan"
            clearable
            value={who}
            onChange={setWho}
            data={all.map((m) => ({ value: m.id, label: m.person.name }))}
            sx={{ width: 240, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
          <DataDownload title="Dashboard Tim Saya" note={who ? `Bawahan: ${team[0].person.name}` : `Semua bawahan (${all.length} orang)`} datasets={teamDatasets(team, rows)} />
        </Group>
      </Group>
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Jam belajar tahun ini" value={formatLH(sum('lhSeconds'))} color="blue" icon={<IconClock size={20} />} foot={who ? `Tahun ${dayjs().year()}` : `Rata-rata ${formatLH(sum('lhSeconds') / team.length)} per orang`} />
        <StatCard label="Kursus selesai" value={sum('completed')} color="teal" icon={<IconCircleCheck size={20} />} foot={`${sum('ongoing')} sedang berjalan`} />
        <StatCard label="Nilai Evaluasi Level 3" value={scores.length ? avg(scores) : '-'} color="gray" icon={<IconChartLine size={20} />} foot={scores.length ? `Rata-rata dari ${scores.length} penilaian` : 'Belum ada penilaian'} />
        <StatCard
          label="Penilaian menunggu Anda"
          value={todo.length}
          color={late ? 'red' : 'yellow'}
          icon={late ? <IconAlertTriangle size={20} /> : <IconClipboardCheck size={20} />}
          foot={todo.length ? `${late} terlambat · klik untuk menilai` : 'Semua sudah dinilai'}
          onClick={() => onTab('evaluasi')}
        />
      </SimpleGrid>
      <Attention team={team} rows={rows} onTab={onTab} />
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Eval3Trend team={team} rows={rows} color={color} />
        <Eval3Status rows={rows} />
      </SimpleGrid>
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <CoursesByMember team={team} />
        <AssignedDonut team={team} />
      </SimpleGrid>
      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <CoursesByMonth team={team} />
        <HoursByMember team={team} color={color} />
      </SimpleGrid>
      <Text size="xs" color="dimmed">
        Prototype: hubungan atasan dan bawahan adalah data contoh. Di sistem asli diambil dari struktur organisasi.
      </Text>
    </Stack>
  );
}
