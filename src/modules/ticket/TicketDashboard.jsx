// Dashboard Tiket: ringkasan, variasi, tiket per hari, dan SLA.
import { useState } from 'react';
import { Box, Button, Group, SegmentedControl, Select, SimpleGrid, Stack, Table, Text } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { useScope, useTickets } from '@/data/hooks';
import { OPEN_STATUS, TICKET_CATEGORIES, TICKET_MODULES, TICKET_STATUS, workMinutes } from '@/data/ticketData';
import { formatDate } from '@/data/format';
import { entityName } from '@/data/rules';
import { PageHeader, PageLoader, Surface } from '@/components/ui';
import DataDownload, { col } from '@/components/DataDownload';

// Urutan warna tetap per kategori (tervalidasi untuk buta warna).
const COLORS = ['#2a78d6', '#eb6834', '#1baf7a', '#eda100', '#e87ba4', '#008300', '#6250d6', '#e34948'];
const IN = '#0B5FA5';
const OUT = '#12A150';
const num = (n, d = 1) => n.toLocaleString('id-ID', { maximumFractionDigits: d });
const pct = (a, b) => (b ? `${num((a / b) * 100)}%` : '-');

const Stat = ({ label, value, foot, red }) => (
  <Surface p="md">
    <Text size="xs" color="dimmed">
      {label}
    </Text>
    <Text weight={800} sx={{ fontSize: 26, color: red ? '#C92A2A' : '#101828' }}>
      {value}
    </Text>
    <Text size="xs" color="dimmed">
      {foot}
    </Text>
  </Surface>
);
const Head = ({ title, sub, right }) => (
  <Group position="apart" mb="md" align="flex-start">
    <Box>
      <Text weight={700}>{title}</Text>
      <Text size="xs" color="dimmed">
        {sub}
      </Text>
    </Box>
    {right}
  </Group>
);
const Legend = ({ items }) => (
  <Group spacing="lg" position="center" mt="sm">
    {items.map(([c, l]) => (
      <Group key={l} spacing={6}>
        <Box sx={{ width: 10, height: 10, borderRadius: 3, background: c }} />
        <Text size="xs">{l}</Text>
      </Group>
    ))}
  </Group>
);

function Donut({ rows, total }) {
  const [hover, setHover] = useState(null);
  const R = 62;
  const len = 2 * Math.PI * R;
  let sum = 0;
  const shown = hover !== null ? rows[hover] : null;
  return (
    <Group spacing="xl" align="center" position="center">
      <svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label={rows.map((r) => `${r.label} ${r.n}`).join(', ')}>
        <circle cx="90" cy="90" r={R} fill="none" stroke="#EEF1F5" strokeWidth="28" />
        {rows.map((r, i) => {
          const part = total ? (r.n / total) * len : 0;
          const el = <circle key={r.label} cx="90" cy="90" r={R} fill="none" stroke={r.color} strokeWidth={hover === i ? 32 : 28} strokeDasharray={`${Math.max(0, part - 2)} ${len}`} strokeDashoffset={-sum} transform="rotate(-90 90 90)" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} />;
          sum += part;
          return r.n ? el : null;
        })}
        <text x="90" y="90" textAnchor="middle" fontSize="26" fontWeight="800" fill="#101828">
          {shown ? shown.n : total}
        </text>
        <text x="90" y="108" textAnchor="middle" fontSize="11" fill="#667085">
          {shown ? pct(shown.n, total) : 'tiket masuk'}
        </text>
      </svg>
      <Box sx={{ flex: '1 1 240px' }}>
        {rows.map((r, i) => (
          <Group key={r.label} noWrap spacing="sm" py={3} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
            <Box sx={{ width: 10, height: 10, borderRadius: 3, background: r.color, flexShrink: 0 }} />
            <Text size="sm" sx={{ flexGrow: '1 !important' }}>
              {r.label}
            </Text>
            <Text size="sm" weight={700}>
              {r.n}
            </Text>
            <Text size="sm" color="dimmed" sx={{ width: 52, textAlign: 'right' }}>
              {pct(r.n, total)}
            </Text>
          </Group>
        ))}
      </Box>
    </Group>
  );
}

// Satu sumbu: kedua seri sama-sama jumlah tiket.
function DayChart({ days, series, kind }) {
  const [at, setAt] = useState(null);
  const W = kind === 'line' ? 1400 : 720;
  const H = 220;
  const L = 32;
  const B = 24;
  const T = 10;
  const top = Math.max(4, ...days.flatMap((d) => series.map(([k]) => d[k])));
  const max = Math.ceil(top / 4) * 4;
  const step = (W - L) / days.length;
  const x = (i) => L + step * i + step / 2;
  const y = (v) => T + (H - T - B) * (1 - v / max);
  const every = Math.ceil(days.length / 8);
  const bar = Math.max(2, Math.min(10, (step - 4) / 2 - 1));
  const d = at !== null ? days[at] : null;
  return (
    <Box sx={{ position: 'relative' }} onMouseLeave={() => setAt(null)}>
      <svg viewBox={`0 0 ${W} ${H}`} width="100%" role="img" aria-label={`${series.map(([, , l]) => l).join(' dan ')} per hari, ${days.length} hari`}>
        {[0, 1, 2, 3, 4].map((g) => (
          <g key={g}>
            <line x1={L} x2={W} y1={y((max / 4) * g)} y2={y((max / 4) * g)} stroke="#EEF1F5" />
            <text x={L - 6} y={y((max / 4) * g) + 4} textAnchor="end" fontSize="11" fill="#667085">
              {(max / 4) * g}
            </text>
          </g>
        ))}
        {d && <line x1={x(at)} x2={x(at)} y1={T} y2={H - B} stroke="#98A2B3" />}
        {kind === 'line'
          ? series.map(([k, c]) => <polyline key={k} fill="none" stroke={c} strokeWidth="2" strokeLinejoin="round" points={days.map((r, i) => `${x(i)},${y(r[k])}`).join(' ')} />)
          : days.map((r, i) => series.map(([k, c], s) => r[k] > 0 && <path key={k + i} fill={c} d={`M${x(i) + (s ? 1 : -1 - bar)},${H - B} V${y(r[k]) + 2} q0,-2 2,-2 h${Math.max(0, bar - 4)} q2,0 2,2 V${H - B} Z`} />))}
        {kind === 'line' && d && series.map(([k, c]) => <circle key={k} cx={x(at)} cy={y(d[k])} r="4" fill={c} stroke="#fff" strokeWidth="2" />)}
        {days.map((r, i) => i % every === 0 && (
          <text key={r.date} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="#667085">
            {dayjs(r.date).format('D MMM')}
          </text>
        ))}
        {days.map((r, i) => (
          <rect key={r.date} x={L + step * i} y={T} width={step} height={H - T - B} fill="transparent" onMouseEnter={() => setAt(i)} onTouchStart={() => setAt(i)} />
        ))}
      </svg>
      {d && (
        <Box p="xs" sx={{ position: 'absolute', top: 0, [at > days.length / 2 ? 'left' : 'right']: 0, background: '#fff', border: '1px solid #E4E8EE', borderRadius: 8, boxShadow: '0 4px 12px rgba(16,24,40,.1)', pointerEvents: 'none' }}>
          <Text size="xs" weight={700}>
            {formatDate(d.date)}
          </Text>
          {series.map(([k, c, l]) => (
            <Group key={k} spacing={6}>
              <Box sx={{ width: 8, height: 8, borderRadius: 8, background: c }} />
              <Text size="xs">
                {l}: <b>{d[k]} tiket</b>
              </Text>
            </Group>
          ))}
        </Box>
      )}
      <Legend items={series.map(([, c, l]) => [c, l])} />
    </Box>
  );
}

const endOf = (t) => t.doneAt || t.closedAt || null;
export default function TicketDashboard() {
  const scope = useScope();
  const { data, isLoading } = useTickets();
  const [company, setCompany] = useState(null);
  const [span, setSpan] = useState('30');
  const [by, setBy] = useState('module');
  if (isLoading) return <PageLoader />;
  const all = (data?.list || []).filter((t) => !company || t.reporter.entityId === company);
  const today = dayjs().startOf('day');
  const from = today.subtract(Number(span) - 1, 'day');
  const within = all.filter((t) => !dayjs(t.createdAt).isBefore(from));
  const days = Array.from({ length: Number(span) }, (_, i) => from.add(i, 'day').format('YYYY-MM-DD')).map((date) => {
    const end = `${date}T23:59:59`;
    return { date, in: all.filter((t) => t.createdAt.startsWith(date)).length, out: all.filter((t) => endOf(t)?.startsWith(date)).length, open: all.filter((t) => t.createdAt <= end && (!endOf(t) || endOf(t) > end)).length };
  });
  const open = all.filter((t) => OPEN_STATUS.includes(t.status));
  const done = all.filter((t) => t.doneAt);
  const rated = all.filter((t) => t.rating);
  const verified = all.filter((t) => t.status === 'VERIFIED');
  const manual = verified.filter((t) => !t.autoVerified);
  const waiting = all.filter((t) => t.status === 'DONE');
  const late = done.filter((t) => t.sla.late);
  const hours = done.length ? done.reduce((n, t) => n + Math.max(0, workMinutes(t.createdAt, t.doneAt) - (t.pausedMinutes || 0)), 0) / done.length / 60 : null;
  const rating = rated.length ? rated.reduce((n, t) => n + t.rating, 0) / rated.length : null;
  const GROUPS = {
    module: TICKET_MODULES.map((m) => [m, (t) => t.module === m]),
    category: Object.entries(TICKET_CATEGORIES).map(([k, c]) => [c.label, (t) => t.category === k]),
    status: Object.entries(TICKET_STATUS).map(([k, c]) => [c.label, (t) => t.status === k]),
  };
  const rows = GROUPS[by].map(([label, test], i) => ({ label, n: within.filter(test).length, color: COLORS[i] }));
  const companies = scope.entityIds || [];
  const perCompany = companies.filter((c) => !company || c === company).map((c) => ({ c, n: open.filter((t) => t.reporter.entityId === c).length })).sort((a, b) => b.n - a.n || entityName(a.c).localeCompare(entityName(b.c), 'id'));
  const when = (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '');
  const countCols = (first) => [col(first, 'label'), col('Jumlah tiket', 'n')];
  const summary = [
    ['Tiket masuk dalam rentang', within.length],
    ['Terbuka sekarang', open.length],
    ['Rata-rata selesai (jam kerja)', hours === null ? '' : Math.round(hours * 10) / 10],
    ['Tiket selesai', done.length],
    ['Lewat SLA penyelesaian', late.length],
    ['Terbuka dan sudah lewat SLA', open.filter((t) => t.sla.late).length],
    ['Nilai rata-rata (dari 5)', rating === null ? '' : Math.round(rating * 10) / 10],
    ['Jumlah penilaian', rated.length],
    ['Terverifikasi oleh pelapor', manual.length],
    ['Terverifikasi otomatis', verified.length - manual.length],
    ['Menunggu verifikasi', waiting.length],
  ].map(([label, value]) => ({ label, value }));
  const group = (key) => GROUPS[key].map(([label, test]) => ({ label, n: within.filter(test).length }));
  const datasets = [
    { key: 'summary', label: 'Ringkasan', rows: summary, columns: [col('Ukuran', 'label'), col('Nilai', 'value')] },
    { key: 'module', label: 'Tiket per modul', rows: group('module'), columns: countCols('Modul') },
    { key: 'category', label: 'Tiket per kategori', rows: group('category'), columns: countCols('Kategori') },
    { key: 'status', label: 'Tiket per status', rows: group('status'), columns: countCols('Status') },
    { key: 'days', label: 'Tiket per hari', rows: days, columns: [col('Tanggal', (d) => formatDate(d.date)), col('Masuk', 'in'), col('Ditutup', 'out'), col('Total terbuka di akhir hari', 'open')] },
    { key: 'company', label: 'Terbuka per company', rows: perCompany, columns: [col('Company', (r) => entityName(r.c)), col('Tiket terbuka', 'n')] },
    {
      key: 'tickets',
      label: 'Daftar tiket dalam rentang',
      rows: within,
      columns: [
        col('Nomor', 'no'),
        col('Judul', 'title'),
        col('Modul', 'module'),
        col('Kategori', (t) => TICKET_CATEGORIES[t.category]?.label),
        col('Status', (t) => TICKET_STATUS[t.status]?.label),
        col('Pelapor', (t) => t.reporter.name),
        col('Company', (t) => entityName(t.reporter.entityId)),
        col('Dibuat', (t) => when(t.createdAt)),
        col('Selesai', (t) => when(t.doneAt)),
        col('SLA', (t) => (t.sla.late ? 'Lewat SLA' : 'Sesuai SLA')),
        col('Nilai', 'rating'),
      ],
    },
  ];
  return (
    <>
      <Button variant="default" size="xs" mb="sm" leftIcon={<IconArrowLeft size={14} />} component={Link} to="/crpu/tanya-jawab?tab=tiket">
        Kelola Tiket
      </Button>
      <PageHeader
        title="Dashboard Tiket"
        subtitle={`${formatDate(from.format('YYYY-MM-DD'))} sampai ${formatDate(today.format('YYYY-MM-DD'))}`}
        actions={
          <>
            <Select aria-label="Company" placeholder="Semua company" clearable data={companies.map((c) => ({ value: c, label: entityName(c) }))} value={company} onChange={setCompany} sx={{ width: 260 }} />
            <SegmentedControl value={span} onChange={setSpan} data={[{ value: '7', label: '7 hari' }, { value: '30', label: '30 hari' }, { value: '90', label: '90 hari' }]} />
            <DataDownload title="Dashboard Tiket" note={`${span} hari terakhir · ${company ? entityName(company) : 'semua company'}`} datasets={datasets} />
          </>
        }
      />
      <Stack spacing="lg">
        <SimpleGrid cols={6} spacing="md" breakpoints={[{ maxWidth: 1400, cols: 3 }, { maxWidth: 'sm', cols: 2 }]}>
          <Stat label="Tiket masuk" value={within.length} foot={`${span} hari terakhir`} />
          <Stat label="Terbuka sekarang" value={open.length} foot={`${all.length - open.length} sudah selesai atau ditutup`} />
          <Stat label="Rata-rata selesai" value={hours === null ? '-' : `${num(hours)} jam`} foot="Jam kerja, sepanjang waktu" />
          <Stat label="Lewat SLA penyelesaian" value={pct(late.length, done.length)} red={late.length > 0} foot={`${late.length} dari ${done.length} tiket selesai, sepanjang waktu`} />
          <Stat label="Nilai rata-rata" value={rating === null ? '-' : `${num(rating)} dari 5`} foot={`Dari ${rated.length} tiket yang dinilai`} />
          <Stat label="Diverifikasi pelapor" value={pct(manual.length, verified.length)} foot={`${manual.length} dari ${verified.length} terverifikasi, ${waiting.length} menunggu`} />
        </SimpleGrid>
        <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 1 }]}>
          <Surface>
            <Head title="Variasi tiket" sub="Tiket yang masuk dalam rentang" right={<SegmentedControl size="xs" value={by} onChange={setBy} data={[{ value: 'module', label: 'Modul' }, { value: 'category', label: 'Kategori' }, { value: 'status', label: 'Status' }]} />} />
            <Donut key={by} rows={rows} total={within.length} />
          </Surface>
          <Surface>
            <Head title="Progres penyelesaian per hari" sub="Ditutup = selesai (termasuk terverifikasi) dan dibatalkan" />
            <DayChart days={days} series={[['in', IN, 'Masuk'], ['out', OUT, 'Ditutup']]} />
          </Surface>
        </SimpleGrid>
        <Surface>
          <Head title="Pertumbuhan tiket per hari" sub="Tiket masuk dan total terbuka di akhir hari" />
          <DayChart kind="line" days={days} series={[['in', IN, 'Masuk per hari'], ['open', '#B26A00', 'Total terbuka']]} />
        </Surface>
        <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
          <Surface>
            <Head title="Terbuka per company" sub="Tiket yang belum selesai saat ini" />
            <Table verticalSpacing={8} fontSize="sm">
              <tbody>
                {perCompany.map((r) => (
                  <tr key={r.c}>
                    <td>{entityName(r.c)}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{r.n}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Surface>
          <Surface>
            <Head title="SLA, nilai, dan verifikasi" sub="Sepanjang waktu, mengikuti cakupan dan filter company" />
            <Table verticalSpacing={8} fontSize="sm">
              <tbody>
                {[
                  ['Lewat SLA penyelesaian', pct(late.length, done.length)],
                  ['Terbuka dan sudah lewat SLA', open.filter((t) => t.sla.late).length],
                  ['Rata-rata selesai', hours === null ? '-' : `${num(hours)} jam kerja`],
                  ['Jumlah penilaian', rated.length],
                  ['Terverifikasi oleh pelapor', manual.length],
                  ['Terverifikasi otomatis', verified.length - manual.length],
                  ['Menunggu verifikasi', waiting.length],
                ].map(([a, b]) => (
                  <tr key={a}>
                    <td>{a}</td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>{b}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Surface>
        </SimpleGrid>
      </Stack>
    </>
  );
}
