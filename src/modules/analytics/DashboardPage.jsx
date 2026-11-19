// Dashboard LMS (menggantikan Learning Analytics, catatan user 2026-11-19).
// Ringkas dan bisa dianalisis: filter periode, entitas, dimensi pegawai dan
// kursus; angka utama dengan perbandingan periode sebelumnya; partisipasi,
// sebaran, kualitas, penyelenggaraan, biaya; tabel rinci yang bisa diunduh.
// Admin Corpu (cakupan entitas) dan Vendor (kursus miliknya) memakai halaman ini.
import { useMemo, useState } from 'react';
import { Alert, Anchor, Badge, Box, Button, CloseButton, Group, Indicator, Popover, Progress, Select, SimpleGrid, Stack, Text, ThemeIcon, Tooltip, UnstyledButton } from '@mantine/core';
import { DateRangePicker } from '@mantine/dates';
import {
  IconAdjustmentsHorizontal,
  IconArrowDownRight,
  IconArrowUpRight,
  IconCertificate,
  IconClock,
  IconInfoCircle,
  IconMinus,
  IconRefresh,
  IconSchool,
  IconStar,
  IconTarget,
  IconUsers,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useDashboard, useScope } from '@/data/hooks';
import { entityName } from '@/data/rules';
import { formatDate } from '@/data/format';
import { PageHeader, PageLoader, SectionLabel, SegmentTabs, Surface } from '@/components/ui';
import EntityFilter from '@/components/EntityFilter';
import { DonutChart } from '@/modules/assessment/AssessmentBits';
import ReportTable from '@/modules/downloads/ReportTable';
import ClassDrawer from './ClassDrawer';

const num = (v) => (v === null || v === undefined ? '-' : Number(v).toLocaleString('id-ID'));
const rupiah = (v) => (v === null || v === undefined ? '-' : `Rp ${Number(v).toLocaleString('id-ID')}`);
const shortRp = (v) => (v >= 1e9 ? `Rp ${(v / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 })} M` : v >= 1e6 ? `Rp ${(v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : rupiah(v));

const PRESETS = [
  { value: 'month', label: 'Bulan ini', range: (t) => [t.startOf('month'), t.endOf('month')] },
  { value: 'quarter', label: 'Triwulan ini', range: (t) => [t.month(Math.floor(t.month() / 3) * 3).startOf('month'), t.month(Math.floor(t.month() / 3) * 3 + 2).endOf('month')] },
  { value: 'year', label: 'Tahun ini', range: (t) => [t.startOf('year'), t.endOf('year')] },
  { value: '12m', label: '12 bulan terakhir', range: (t) => [t.subtract(11, 'month').startOf('month'), t.endOf('month')] },
  { value: 'lastyear', label: 'Tahun lalu', range: (t) => [t.subtract(1, 'year').startOf('year'), t.subtract(1, 'year').endOf('year')] },
  { value: 'custom', label: 'Rentang tanggal sendiri' },
];

const EMPTY = { preset: 'year', range: [null, null], entity: 'all', org: null, rumpun: null, fungsi: null, courseRumpun: null, courseFungsi: null, courseOrg: null, organizer: null, method: null };
const COURSE_KEYS = ['courseRumpun', 'courseFungsi', 'courseOrg', 'organizer', 'method'];
const PHASE = { UPCOMING: { label: 'Akan datang', color: '#98A2B3' }, RUNNING: { label: 'Berjalan', color: '#228BE6' }, DONE: { label: 'Selesai', color: '#12B886' } };
const SUB_LABEL = { DRAFT: 'Draft', IN_REVIEW: 'Direview', REVISION: 'Revisi', PUBLISHED: 'Terbit', REJECTED: 'Ditolak' };

// ---------- Bilah filter ----------

function FilterBar({ f, set, reset, options, admin, period, previous }) {
  const course = COURSE_KEYS.filter((k) => f[k]).length;
  const fnOptions = f.rumpun ? options.functions[f.rumpun] || [] : Object.values(options.functions).flat();
  const courseFn = f.courseRumpun ? options.functions[f.courseRumpun] || [] : Object.values(options.functions).flat();
  const chips = [
    f.entity !== 'all' && { key: 'entity', label: `Entitas: ${entityName(f.entity)}`, clear: { entity: 'all' } },
    f.org && { key: 'org', label: `Organisasi: ${f.org}`, clear: { org: null } },
    f.rumpun && { key: 'rumpun', label: `Rumpun pegawai: ${f.rumpun}`, clear: { rumpun: null, fungsi: null } },
    f.fungsi && { key: 'fungsi', label: `Fungsi pegawai: ${f.fungsi}`, clear: { fungsi: null } },
    f.courseRumpun && { key: 'cr', label: `Rumpun kursus: ${f.courseRumpun}`, clear: { courseRumpun: null, courseFungsi: null } },
    f.courseFungsi && { key: 'cf', label: `Fungsi kursus: ${f.courseFungsi}`, clear: { courseFungsi: null } },
    f.courseOrg && { key: 'co', label: `Penyelenggara (organisasi): ${f.courseOrg}`, clear: { courseOrg: null } },
    f.organizer && { key: 'og', label: `Penyelenggara: ${options.organizers.find((o) => o.value === f.organizer)?.label || f.organizer}`, clear: { organizer: null } },
    f.method && { key: 'm', label: `Metode: ${options.methods.find((o) => o.value === f.method)?.label}`, clear: { method: null } },
  ].filter(Boolean);
  const sel = { size: 'sm', clearable: true, searchable: true, withinPortal: true };

  return (
    <Surface p="md" mb="lg" sx={{ position: 'sticky', top: 8, zIndex: 20, boxShadow: '0 6px 18px rgba(16,24,40,0.06)', '@media (max-width: 1200px)': { position: 'static' } }}>
      <Group spacing="sm" align="flex-end">
        <Select
          label="Periode"
          size="sm"
          data={PRESETS.map((p) => ({ value: p.value, label: p.label }))}
          value={f.preset}
          onChange={(v) => set({ preset: v || 'year' })}
          sx={{ width: 190 }}
          withinPortal
        />
        {f.preset === 'custom' && (
          <DateRangePicker label="Rentang" size="sm" locale="id" inputFormat="D MMM YYYY" value={f.range} onChange={(r) => set({ range: r })} sx={{ width: 250 }} placeholder="Pilih tanggal" />
        )}
        {admin && (
          <Box>
            <Text size="sm" weight={500} mb={1}>
              Entitas / company
            </Text>
            <EntityFilter value={f.entity} onChange={(v) => set({ entity: v })} width={230} />
          </Box>
        )}
        <Select label="Organisasi pegawai" placeholder="Semua" data={options.orgs} value={f.org} onChange={(v) => set({ org: v })} sx={{ width: 210 }} {...sel} />
        <Select label="Rumpun jabatan pegawai" placeholder="Semua" data={options.rumpun} value={f.rumpun} onChange={(v) => set({ rumpun: v, fungsi: null })} sx={{ width: 200 }} {...sel} />
        <Select label="Fungsi jabatan pegawai" placeholder="Semua" data={fnOptions} value={f.fungsi} onChange={(v) => set({ fungsi: v })} sx={{ width: 210 }} {...sel} />
        <Popover width={340} position="bottom-end" withinPortal shadow="md">
          <Popover.Target>
            <Indicator label={course} size={16} disabled={!course} color="pelindo">
              <Button variant="default" leftIcon={<IconAdjustmentsHorizontal size={16} />}>
                Filter kursus
              </Button>
            </Indicator>
          </Popover.Target>
          <Popover.Dropdown>
            <Stack spacing="sm">
              <Text size="xs" color="dimmed">
                Menyaring kursus dan kelas yang dihitung, terpisah dari filter pegawai.
              </Text>
              <Select label="Rumpun kursus" placeholder="Semua" data={options.courseRumpun} value={f.courseRumpun} onChange={(v) => set({ courseRumpun: v, courseFungsi: null })} {...sel} />
              <Select label="Fungsi jabatan target kursus" placeholder="Semua" data={courseFn} value={f.courseFungsi} onChange={(v) => set({ courseFungsi: v })} {...sel} />
              <Select label="Organisasi penyelenggara" placeholder="Semua" data={options.courseOrgs} value={f.courseOrg} onChange={(v) => set({ courseOrg: v })} {...sel} />
              {admin && <Select label="Penyelenggara" placeholder="Corpu dan semua Vendor" data={options.organizers} value={f.organizer} onChange={(v) => set({ organizer: v })} {...sel} />}
              <Select label="Metode belajar" placeholder="Semua" data={options.methods} value={f.method} onChange={(v) => set({ method: v })} {...sel} />
            </Stack>
          </Popover.Dropdown>
        </Popover>
        {(chips.length > 0 || f.preset !== 'year') && (
          <Button variant="subtle" leftIcon={<IconRefresh size={16} />} onClick={reset}>
            Reset
          </Button>
        )}
      </Group>
      <Group spacing={6} mt="sm">
        <Text size="xs" color="dimmed">
          {formatDate(period.from)} – {formatDate(period.to)} · dibandingkan dengan {formatDate(previous.from)} – {formatDate(previous.to)}
        </Text>
        {chips.map((c) => (
          <Badge
            key={c.key}
            variant="light"
            sx={{ textTransform: 'none', paddingRight: 3 }}
            rightSection={<CloseButton size="xs" iconSize={12} variant="transparent" onClick={() => set(c.clear)} aria-label={`Hapus filter ${c.label}`} />}
          >
            {c.label}
          </Badge>
        ))}
      </Group>
    </Surface>
  );
}

// ---------- Angka utama ----------

function Delta({ cur, prev, unit = '%', points = false, none = false }) {
  if (none || cur === null || cur === undefined || prev === null || prev === undefined || (!points && !prev)) {
    return (
      <Text size="xs" color="dimmed">
        Belum ada pembanding
      </Text>
    );
  }
  const d = points ? Math.round((cur - prev) * 10) / 10 : Math.round(((cur - prev) / prev) * 100);
  const Icon = d > 0 ? IconArrowUpRight : d < 0 ? IconArrowDownRight : IconMinus;
  const color = d > 0 ? 'teal' : d < 0 ? 'red' : 'dimmed';
  return (
    <Group spacing={2} noWrap>
      <Icon size={14} color={d > 0 ? '#0CA678' : d < 0 ? '#E03131' : '#98A2B3'} />
      <Text size="xs" weight={700} color={color}>
        {d > 0 ? '+' : ''}
        {d}
        {points ? ` ${unit}` : '%'}
      </Text>
      <Text size="xs" color="dimmed">
        vs periode lalu
      </Text>
    </Group>
  );
}

function Kpi({ icon: Icon, color, label, value, sub, delta, hint }) {
  return (
    <Surface p="md" sx={{ height: '100%' }}>
      <Group position="apart" noWrap align="flex-start">
        <Text size="xs" weight={700} color="dimmed" sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>
          {label}
        </Text>
        <Tooltip label={hint} withArrow multiline width={220} disabled={!hint}>
          <ThemeIcon size={32} radius="md" variant="light" color={color}>
            <Icon size={18} />
          </ThemeIcon>
        </Tooltip>
      </Group>
      <Text weight={800} sx={{ fontSize: 28, lineHeight: 1.15, color: '#101828' }} mt={4}>
        {value}
      </Text>
      <Text size="xs" color="dimmed" lineClamp={1}>
        {sub}
      </Text>
      <Box mt={6}>{delta}</Box>
    </Surface>
  );
}

// ---------- Grafik ----------

function TrendChart({ data }) {
  const w = 640;
  const h = 210;
  const pad = 34;
  const max = Math.max(1, ...data.flatMap((d) => [d.enrolled, d.completed]));
  const maxLh = Math.max(1, ...data.map((d) => d.learningHours));
  const bw = (w - pad * 2) / Math.max(1, data.length);
  const y = (v, m) => pad / 2 + (h - pad) * (1 - v / m);
  const line = data.map((d, i) => `${pad + i * bw + bw / 2},${y(d.learningHours, maxLh)}`).join(' ');
  return (
    <Box>
      <svg viewBox={`0 0 ${w} ${h + 24}`} width="100%" role="img" aria-label="Tren pendaftaran, penyelesaian, dan Learning Hours per bulan">
        {[0, 0.5, 1].map((t) => (
          <g key={t}>
            <line x1={pad} x2={w - pad} y1={y(max * t, max)} y2={y(max * t, max)} stroke="#EEF1F4" />
            <text x={pad - 6} y={y(max * t, max) + 4} fontSize="10" textAnchor="end" fill="#98A2B3">
              {Math.round(max * t)}
            </text>
            <text x={w - pad + 6} y={y(maxLh * t, maxLh) + 4} fontSize="10" fill="#F08C00">
              {Math.round(maxLh * t)}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const x = pad + i * bw + bw * 0.16;
          const bar = (v) => ((h - pad) * v) / max;
          return (
            <g key={d.label}>
              <rect x={x} y={y(d.enrolled, max)} width={bw * 0.32} height={bar(d.enrolled)} rx={3} fill="#228BE6">
                <title>{`${d.label}: ${d.enrolled} pendaftaran`}</title>
              </rect>
              <rect x={x + bw * 0.36} y={y(d.completed, max)} width={bw * 0.32} height={bar(d.completed)} rx={3} fill="#12B886">
                <title>{`${d.label}: ${d.completed} selesai`}</title>
              </rect>
              <text x={pad + i * bw + bw / 2} y={h + 14} fontSize="11" textAnchor="middle" fill="#667085">
                {d.label}
              </text>
            </g>
          );
        })}
        <polyline points={line} fill="none" stroke="#F08C00" strokeWidth="2" />
        {data.map((d, i) => (
          <circle key={d.label} cx={pad + i * bw + bw / 2} cy={y(d.learningHours, maxLh)} r="3.5" fill="#fff" stroke="#F08C00" strokeWidth="2">
            <title>{`${d.label}: ${d.learningHours} jam belajar`}</title>
          </circle>
        ))}
      </svg>
      <Group spacing="lg" mt={4}>
        {[
          ['#228BE6', 'Pendaftaran'],
          ['#12B886', 'Selesai'],
          ['#F08C00', 'Learning Hours (skala kanan)'],
        ].map(([c, l]) => (
          <Group spacing={6} key={l}>
            <Box sx={{ width: 10, height: 10, borderRadius: 2, background: c }} />
            <Text size="xs">{l}</Text>
          </Group>
        ))}
      </Group>
    </Box>
  );
}

function Funnel({ steps }) {
  const top = steps[0]?.value || 0;
  return (
    <Stack spacing={10}>
      {steps.map((s, i) => {
        const p = top ? Math.round((s.value / top) * 100) : 0;
        const drop = i > 0 && steps[i - 1].value ? steps[i - 1].value - s.value : 0;
        return (
          <Box key={s.label}>
            <Group position="apart" mb={3}>
              <Text size="sm" weight={600}>
                {s.label}
              </Text>
              <Text size="sm">
                <b>{num(s.value)}</b>{' '}
                <Text component="span" size="xs" color="dimmed">
                  ({p}%)
                </Text>
              </Text>
            </Group>
            <Box sx={{ height: 14, borderRadius: 8, background: '#F2F4F7', overflow: 'hidden' }}>
              <Box sx={{ width: `${p}%`, height: '100%', borderRadius: 8, background: `linear-gradient(90deg, #1C7ED6, ${['#1C7ED6', '#3B9BE8', '#12B886', '#0CA678', '#F08C00'][i]})` }} />
            </Box>
            {drop > 0 && (
              <Text size="xs" color="dimmed" mt={2}>
                {num(drop)} berhenti dari tahap sebelumnya
              </Text>
            )}
          </Box>
        );
      })}
    </Stack>
  );
}

function Breakdown({ rows, onPick, picked }) {
  const max = Math.max(1, ...rows.map((r) => r.learners));
  if (!rows.length) return <Text size="sm" color="dimmed">Tidak ada data untuk filter ini.</Text>;
  return (
    <Stack spacing={6}>
      <Group position="apart">
        <Text size="xs" color="dimmed">
          Klik baris untuk menyaring
        </Text>
        <Text size="xs" color="dimmed">
          Peserta · selesai
        </Text>
      </Group>
      {rows.map((r) => (
        <UnstyledButton
          key={r.key}
          onClick={() => onPick(r.key)}
          sx={{ borderRadius: 8, padding: '6px 8px', background: picked === r.key ? '#E7F5FF' : 'transparent', '&:hover': { background: '#F2F4F7' } }}
        >
          <Group position="apart" noWrap spacing="sm">
            <Text size="sm" lineClamp={1} sx={{ flex: 1, flexGrow: '1 !important' }}>
              {r.label}
            </Text>
            <Text size="sm" weight={700}>
              {num(r.learners)}
            </Text>
            <Badge size="sm" variant="light" color={r.completionRate >= 50 ? 'teal' : r.completionRate >= 25 ? 'yellow' : 'red'} sx={{ width: 52 }}>
              {r.completionRate ?? 0}%
            </Badge>
          </Group>
          <Progress value={(r.learners / max) * 100} size={6} radius="xl" mt={4} color="pelindo" />
        </UnstyledButton>
      ))}
    </Stack>
  );
}

function Mini({ label, value, sub, color = '#101828' }) {
  return (
    <Box sx={{ padding: '10px 12px', borderRadius: 12, background: '#F8FAFC' }}>
      <Text size="xs" color="dimmed">
        {label}
      </Text>
      <Text weight={800} size="xl" sx={{ color }}>
        {value}
      </Text>
      {sub && (
        <Text size="xs" color="dimmed">
          {sub}
        </Text>
      )}
    </Box>
  );
}

function CourseList({ title, rows, tone }) {
  return (
    <Box>
      <Text size="xs" weight={700} color="dimmed" mb={6} sx={{ textTransform: 'uppercase' }}>
        {title}
      </Text>
      {rows.length ? (
        <Stack spacing={4}>
          {rows.map((c) => (
            <Group key={c.id} position="apart" noWrap>
              <Text size="sm" lineClamp={1} sx={{ flex: 1, flexGrow: '1 !important' }}>
                {c.title}
              </Text>
              <Badge size="sm" color={tone} variant="light">
                ★ {c.rating}
              </Badge>
            </Group>
          ))}
        </Stack>
      ) : (
        <Text size="sm" color="dimmed">
          Belum cukup penilaian.
        </Text>
      )}
    </Box>
  );
}

function Section({ title, desc, children, sx }) {
  return (
    <Surface sx={{ height: '100%', ...sx }}>
      <SectionLabel>{title}</SectionLabel>
      {desc && (
        <Text size="xs" color="dimmed" mt={-6} mb="sm">
          {desc}
        </Text>
      )}
      {children}
    </Surface>
  );
}

// ---------- Halaman ----------

export default function DashboardPage({ top = null }) {
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const [f, setF] = useState(EMPTY);
  const [breakdown, setBreakdown] = useState('entitas');
  const [table, setTable] = useState('courses');
  const [classId, setClassId] = useState(null);
  const set = (patch) => setF((x) => ({ ...x, ...patch }));

  const filters = useMemo(() => {
    const t = dayjs();
    let from = null;
    let to = null;
    if (f.preset === 'custom') {
      if (f.range[0] && f.range[1]) [from, to] = f.range.map((d) => dayjs(d).format('YYYY-MM-DD'));
    } else {
      const [a, b] = PRESETS.find((p) => p.value === f.preset).range(t);
      from = a.format('YYYY-MM-DD');
      to = b.format('YYYY-MM-DD');
    }
    const out = { from, to };
    ['entity', 'org', 'rumpun', 'fungsi', ...COURSE_KEYS].forEach((key) => {
      if (f[key] && f[key] !== 'all') out[key] = f[key];
    });
    return out;
  }, [f]);
  const { data, isLoading, isFetching } = useDashboard(filters);
  if (isLoading || !data) return <PageLoader />;

  const k = data.kpi;
  const p = data.kpiPrev;
  // Periode pembanding tanpa pendaftaran sama sekali: jangan tampilkan perubahan.
  const noPrev = !p.enrollments;
  const q = data.quality;
  const o = data.operations;
  const pick = {
    entitas: { rows: data.byEntity, onPick: (v) => set({ entity: f.entity === v ? 'all' : v }), picked: f.entity },
    rumpun: { rows: data.byRumpun, onPick: (v) => set({ rumpun: f.rumpun === v ? null : v, fungsi: null }), picked: f.rumpun },
    organisasi: { rows: data.byOrg, onPick: (v) => set({ org: f.org === v ? null : v }), picked: f.org },
  };
  const bTabs = [
    ...(admin ? [{ value: 'entitas', label: 'Entitas' }] : []),
    { value: 'rumpun', label: 'Rumpun pegawai' },
    { value: 'organisasi', label: 'Organisasi pegawai' },
  ];
  const bKey = bTabs.some((t) => t.value === breakdown) ? breakdown : bTabs[0].value;

  const courseCols = [
    { key: 'title', label: 'Kursus' },
    { key: 'rumpun', label: 'Rumpun' },
    { key: 'organizer', label: 'Penyelenggara' },
    { key: 'entityName', label: 'Entitas', defaultHidden: !admin },
    { key: 'classes', label: 'Kelas', align: 'right' },
    { key: 'learners', label: 'Peserta', align: 'right' },
    { key: 'completionRate', label: 'Selesai (%)', align: 'right' },
    { key: 'learningHours', label: 'LH (jam)', align: 'right' },
    { key: 'avgScore', label: 'Rata-rata post-test', align: 'right' },
    { key: 'rating', label: 'Rating', align: 'right' },
  ];
  const classCols = [
    { key: 'courseTitle', label: 'Kursus', render: (r) => <Anchor size="sm" onClick={() => setClassId(r.id)}>{r.courseTitle}</Anchor> , value: (r) => r.courseTitle },
    { key: 'name', label: 'Kelas' },
    { key: 'method', label: 'Metode' },
    { key: 'startDate', label: 'Mulai', value: (r) => formatDate(r.startDate) },
    { key: 'phase', label: 'Status', value: (r) => PHASE[r.phase].label },
    { key: 'learners', label: 'Peserta', align: 'right' },
    { key: 'quota', label: 'Kuota', align: 'right' },
    { key: 'completionRate', label: 'Selesai (%)', align: 'right' },
    { key: 'contentReady', label: 'Materi', value: (r) => (r.contentReady ? 'Siap' : 'Belum siap') },
    { key: 'avgScore', label: 'Post-test', align: 'right' },
  ];
  const entityCols = [
    { key: 'label', label: 'Entitas' },
    { key: 'learners', label: 'Peserta', align: 'right' },
    { key: 'enrollments', label: 'Pendaftaran', align: 'right' },
    { key: 'completionRate', label: 'Selesai (%)', align: 'right' },
    { key: 'learningHours', label: 'LH (jam)', align: 'right' },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={admin ? 'Ringkasan seluruh pembelajaran di entitas dalam cakupan Anda' : 'Ringkasan kursus dan kelas yang Anda selenggarakan'}
      />
      {top}
      <FilterBar
        f={f}
        set={set}
        reset={() => setF(EMPTY)}
        options={data.options}
        admin={admin}
        period={data.period}
        previous={data.previous}
      />
      {data.hasSample && (
        <Alert color="blue" radius="md" mb="lg" icon={<IconInfoCircle size={18} />}>
          Prototype: peserta kelas dilengkapi data contoh sesuai kursi terisi, termasuk organisasi, rumpun, dan fungsi jabatan dari daftar nyata. Di produk, nilainya diambil dari data pegawai (tb_employee).
        </Alert>
      )}

      <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 150ms' }}>
        <SimpleGrid cols={6} spacing="md" mb="lg" breakpoints={[{ maxWidth: 1500, cols: 3 }, { maxWidth: 'sm', cols: 2 }]}>
          <Kpi icon={IconUsers} color="blue" label="Peserta aktif" value={num(k.learners)} sub={`${num(k.enrollments)} pendaftaran`} delta={<Delta none={noPrev} cur={k.learners} prev={p.learners} />} hint="Jumlah pegawai unik yang mengikuti kelas dalam periode." />
          {admin ? (
            <Kpi icon={IconTarget} color="grape" label="Jangkauan pegawai" value={k.reach === null ? '-' : `${k.reach}%`} sub={`${num(k.reached)} dari ${num(k.directory)} pegawai`} delta={<Delta none={noPrev} cur={k.reach} prev={p.reach} unit="poin" points />} hint="Persentase pegawai dalam filter yang mengikuti minimal satu kelas." />
          ) : (
            <Kpi icon={IconTarget} color="grape" label="Kursi terisi" value={o.occupancy === null ? '-' : `${o.occupancy}%`} sub={`${num(o.seats)} dari ${num(o.quota)} kursi`} delta={<Text size="xs" color="dimmed">Kelas dalam periode</Text>} />
          )}
          <Kpi icon={IconSchool} color="teal" label="Tingkat penyelesaian" value={k.completionRate === null ? '-' : `${k.completionRate}%`} sub={`${num(k.completed)} pendaftaran selesai`} delta={<Delta none={noPrev} cur={k.completionRate} prev={p.completionRate} unit="poin" points />} />
          <Kpi icon={IconClock} color="orange" label="Learning Hours" value={`${num(k.learningHours)} jam`} sub={`${k.lhPerLearner ?? '-'} jam per peserta`} delta={<Delta none={noPrev} cur={k.learningHours} prev={p.learningHours} />} />
          <Kpi icon={IconCertificate} color="yellow" label="Sertifikat terbit" value={num(k.certificates)} sub="Kehadiran dan kelulusan" delta={<Delta none={noPrev} cur={k.certificates} prev={p.certificates} />} />
          <Kpi icon={IconStar} color="pink" label="Kepuasan (Eval. L1)" value={k.satisfaction === null ? '-' : `${k.satisfaction} / 5`} sub={`${num(k.responses)} responden`} delta={<Delta none={noPrev} cur={k.satisfaction} prev={p.satisfaction} unit="poin" points />} />
        </SimpleGrid>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr)', gap: 20, marginBottom: 20, '@media (max-width: 1200px)': { gridTemplateColumns: 'minmax(0,1fr)' } }}>
          <Section title="Partisipasi per bulan" desc="Pendaftaran dan penyelesaian (batang) serta Learning Hours (garis) dalam periode.">
            <TrendChart data={data.trend} />
          </Section>
          <Section title="Corong pembelajaran" desc="Di tahap mana peserta berhenti.">
            <Funnel steps={data.funnel} />
          </Section>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 20, marginBottom: 20, '@media (max-width: 1200px)': { gridTemplateColumns: 'minmax(0,1fr)' } }}>
          <Section title="Sebaran peserta" desc="10 teratas. Warna persentase: hijau ≥ 50% selesai, kuning ≥ 25%, merah di bawahnya.">
            <Box mb="sm">
              <SegmentTabs value={bKey} onChange={setBreakdown} items={bTabs} />
            </Box>
            <Breakdown {...pick[bKey]} />
          </Section>
          <Section title="Kualitas pembelajaran" desc="Nilai tes, kepuasan peserta, dan kursus dengan rating tertinggi/terendah (minimal 3 peserta).">
            <SimpleGrid cols={3} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
              <Mini label="Rata-rata post-test" value={q.avgPost ?? '-'} sub={q.passRate !== null ? `${q.passRate}% lulus` : 'belum ada nilai'} />
              <Mini
                label="Kenaikan pre → post"
                value={q.avgPre !== null && q.avgPostPaired !== null ? `+${Math.round((q.avgPostPaired - q.avgPre) * 10) / 10}` : '-'}
                sub={q.paired ? `${q.avgPre} → ${q.avgPostPaired} (${num(q.paired)} peserta)` : 'belum ada pasangan nilai'}
                color="#0CA678"
              />
              <Mini label="Responden Eval. L1" value={q.l1 ? num(q.l1.responses) : '-'} sub="skala 1–5" />
            </SimpleGrid>
            {q.l1 && (
              <Stack spacing={6} mb="md">
                {[
                  ['Materi', q.l1.materi],
                  ['Trainer', q.l1.trainer],
                  ['Penyelenggaraan', q.l1.penyelenggaraan],
                ].map(([label, v]) => (
                  <Group key={label} spacing="sm" noWrap>
                    <Text size="sm" sx={{ width: 130 }}>
                      {label}
                    </Text>
                    <Progress value={(v / 5) * 100} size="lg" radius="xl" color="yellow" sx={{ flex: 1, flexGrow: '1 !important' }} />
                    <Text size="sm" weight={700} sx={{ width: 30 }}>
                      {v}
                    </Text>
                  </Group>
                ))}
              </Stack>
            )}
            <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
              <CourseList title="Rating tertinggi" rows={q.top} tone="teal" />
              <CourseList title="Rating terendah" rows={q.bottom} tone="red" />
            </SimpleGrid>
          </Section>
        </Box>

        <Box sx={{ display: 'grid', gridTemplateColumns: admin ? 'minmax(0, 1.4fr) minmax(0, 1fr)' : 'minmax(0,1fr)', gap: 20, marginBottom: 20, '@media (max-width: 1200px)': { gridTemplateColumns: 'minmax(0,1fr)' } }}>
          <Section title="Penyelenggaraan" desc="Kelas dalam periode, kesiapan materi, alur pengajuan, dan permintaan kursus.">
            <Box sx={{ display: 'grid', gridTemplateColumns: '200px minmax(0,1fr)', gap: 20, alignItems: 'center', '@media (max-width: 700px)': { gridTemplateColumns: 'minmax(0,1fr)' } }}>
              <DonutChart rows={o.byPhase.map((r) => ({ label: PHASE[r.key].label, count: r.value }))} total={o.classes} centerLabel="Kelas" />
              <Stack spacing="sm">
                <Box>
                  <Group position="apart">
                    <Text size="sm">Kursi terisi</Text>
                    <Text size="sm" weight={700}>
                      {o.occupancy ?? 0}% · {num(o.seats)}/{num(o.quota)}
                    </Text>
                  </Group>
                  <Progress value={o.occupancy || 0} size="lg" radius="xl" color="pelindo" />
                </Box>
                <Box>
                  <Group position="apart">
                    <Text size="sm">Materi siap</Text>
                    <Text size="sm" weight={700}>
                      {o.contentReady}/{o.classes} kelas
                    </Text>
                  </Group>
                  <Progress value={o.classes ? (o.contentReady / o.classes) * 100 : 0} size="lg" radius="xl" color="teal" />
                </Box>
                <Group spacing={6}>
                  {o.byMethod.map((m) => (
                    <Badge key={m.label} variant="outline" color="gray" sx={{ textTransform: 'none' }}>
                      {m.label}: {m.value}
                    </Badge>
                  ))}
                </Group>
              </Stack>
            </Box>
            <SimpleGrid cols={2} spacing="md" mt="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
              <Box>
                <Text size="xs" weight={700} color="dimmed" mb={6} sx={{ textTransform: 'uppercase' }}>
                  Alur pengajuan kursus
                </Text>
                <Group spacing={6}>
                  {o.submissions.map((s) => (
                    <Badge key={s.key} size="lg" variant="light" color={s.key === 'PUBLISHED' ? 'teal' : s.key === 'REJECTED' ? 'red' : s.key === 'REVISION' ? 'orange' : s.key === 'IN_REVIEW' ? 'yellow' : 'gray'} sx={{ textTransform: 'none' }}>
                      {SUB_LABEL[s.key]} {s.value}
                    </Badge>
                  ))}
                </Group>
              </Box>
              <Box>
                <Text size="xs" weight={700} color="dimmed" mb={6} sx={{ textTransform: 'uppercase' }}>
                  Permintaan kursus
                </Text>
                <Group spacing={6}>
                  {o.requests.map((r) => (
                    <Badge key={r.key} size="lg" variant="light" color={r.key === 'DECLINED' ? 'red' : r.key === 'SENT' ? 'yellow' : 'violet'} sx={{ textTransform: 'none' }}>
                      {r.label} {r.value}
                    </Badge>
                  ))}
                </Group>
              </Box>
            </SimpleGrid>
          </Section>
          {admin && data.cost && (
            <Section title="Biaya dan wallet" desc="Pembayaran kelas yang disetujui dalam periode, dari semua jenis wallet.">
              <SimpleGrid cols={3} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
                <Mini label="Total biaya" value={shortRp(data.cost.total)} />
                <Mini label="Per peserta" value={shortRp(data.cost.perLearner || 0)} />
                <Mini label="Per jam belajar" value={shortRp(data.cost.perHour || 0)} />
              </SimpleGrid>
              <Stack spacing="sm">
                {data.cost.byWallet.map((w, i) => (
                  <Box key={w.label}>
                    <Group position="apart">
                      <Text size="sm">{w.label}</Text>
                      <Text size="sm" weight={700}>
                        {rupiah(w.value)}
                      </Text>
                    </Group>
                    <Progress value={data.cost.total ? (w.value / data.cost.total) * 100 : 0} size="lg" radius="xl" color={['pelindo', 'grape', 'teal'][i]} />
                  </Box>
                ))}
              </Stack>
            </Section>
          )}
        </Box>

        <Surface>
          <Group position="apart" mb="md">
            <Box>
              <SectionLabel>Data rinci</SectionLabel>
              <Text size="xs" color="dimmed" mt={-6}>
                Mengikuti filter di atas. Pilih kolom, centang baris, lalu unduh Excel/CSV.
              </Text>
            </Box>
            <SegmentTabs
              value={table}
              onChange={setTable}
              items={[
                { value: 'courses', label: 'Kursus', count: data.courses.length },
                { value: 'classes', label: 'Kelas', count: data.classes.length },
                ...(admin ? [{ value: 'entities', label: 'Entitas', count: data.entities.length }] : []),
              ]}
            />
          </Group>
          {table === 'courses' && <ReportTable key="c" title="Dashboard - Kursus" columns={courseCols} rows={data.courses} />}
          {table === 'classes' && <ReportTable key="k" title="Dashboard - Kelas" columns={classCols} rows={data.classes} />}
          {table === 'entities' && <ReportTable key="e" title="Dashboard - Entitas" columns={entityCols} rows={data.entities.map((e) => ({ ...e, id: e.key }))} />}
        </Surface>
      </Box>

      <ClassDrawer id={classId} onClose={() => setClassId(null)} />
    </>
  );
}
