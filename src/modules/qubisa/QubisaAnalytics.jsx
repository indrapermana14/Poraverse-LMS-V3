// Analitik di atas daftar Katalog Qubisa (permintaan user 2026-12-10): angka utama yang
// selalu tampil, lalu grafik per kelompok yang bisa diciutkan. Aturan hitung ada di
// data/qubisaAnalytics.js. Klik grafik atau baris untuk melihat daftar pesertanya.
import { useMemo, useState } from 'react';
import { Badge, Box, Button, Group, Loader, Modal, Progress, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, ThemeIcon, Tooltip, UnstyledButton } from '@mantine/core';
import { IconArrowDownRight, IconArrowUpRight, IconBooks, IconChevronDown, IconChevronUp, IconFileInvoice, IconMinus, IconScale, IconUsers, IconWallet } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { PAYMENT_METHODS } from '@/data/classOptions';
import { formatDate, rupiahPlain, toDateString } from '@/data/format';
import { useScope } from '@/data/hooks';
import { useQubisaAnalytics } from '@/data/qubisaHooks';
import { REG_STATE, analyzeQubisa } from '@/data/qubisaAnalytics';
import { entityName } from '@/data/rules';
import { LineChart, PieChart } from '@/components/charts';
import DataDownload, { col } from '@/components/DataDownload';
import EntityFilter from '@/components/EntityFilter';
import PeriodPicker from '@/components/PeriodPicker';
import { Surface } from '@/components/ui';
import { Panel } from '@/modules/certificate/CertAnalytics';
import { rpShort } from '@/modules/wallet/walletBits';

const BILL = '#E8590C';
const INCOME = '#12B886';
const PEOPLE = '#228BE6';
const METHOD_COLOR = { IW: '#0B5FA5', CW: '#7048E8', GW: '#F08C00', EW: '#0E9384' };
const OPEN_KEY = 'lms-proto-qubisa-grafik';
const num = (v) => Number(v || 0).toLocaleString('id-ID');
// Rupiah ringkas tanpa "Rp" untuk sumbu grafik dan tengah donat yang sempit.
const short = (v) => (v >= 1e6 ? `${(v / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : num(Math.round(v)));
const pctText = (v) => `${v > 0 ? '+' : ''}${v}%`;
const METRICS = {
  participants: { label: 'Peserta', color: PEOPLE, format: num, full: (v) => `${num(v)} peserta` },
  billing: { label: 'Penagihan', color: BILL, format: rpShort, full: rupiahPlain },
  income: { label: 'Pendapatan', color: INCOME, format: rpShort, full: rupiahPlain },
};
const GROUPS = [
  { value: 'uang', label: 'Keuangan' },
  { value: 'peserta', label: 'Peserta dan hasil' },
  { value: 'kursus', label: 'Kursus dan kelas' },
  { value: 'katalog', label: 'Kondisi katalog' },
];
const growth = (cur, prev) => (prev ? Math.round(((cur - prev) / prev) * 100) : null);

// Naik/turun dibanding periode sebelumnya. `neutral`: naik tidak berarti baik (penagihan).
function Delta({ cur, prev, neutral }) {
  const d = growth(cur, prev);
  if (d === null)
    return (
      <Text size="xs" color="dimmed">
        Belum ada pembanding
      </Text>
    );
  const Icon = d > 0 ? IconArrowUpRight : d < 0 ? IconArrowDownRight : IconMinus;
  const color = neutral || !d ? '#475467' : d > 0 ? '#0CA678' : '#E03131';
  return (
    <Group spacing={2} noWrap>
      <Icon size={14} color={color} style={{ flexShrink: 0 }} />
      <Text size="xs" weight={700} sx={{ color, whiteSpace: 'nowrap' }}>
        {pctText(d)}
      </Text>
      <Text size="xs" color="dimmed" sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
        vs periode lalu
      </Text>
    </Group>
  );
}

function Kpi({ icon: Icon, color, label, value, full, sub, delta, hint }) {
  return (
    <Surface p="md" sx={{ height: '100%' }}>
      <Group position="apart" noWrap align="flex-start">
        <Text size="xs" weight={700} color="dimmed" sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>
          {label}
        </Text>
        <Tooltip label={hint} withArrow multiline width={240} withinPortal>
          <ThemeIcon size={30} radius="md" variant="light" color={color}>
            <Icon size={17} />
          </ThemeIcon>
        </Tooltip>
      </Group>
      <Tooltip label={full} disabled={!full} withArrow withinPortal position="bottom-start">
        <Text weight={800} sx={{ fontSize: 24, lineHeight: 1.2, color: '#101828' }} mt={4}>
          {value}
        </Text>
      </Tooltip>
      <Text size="xs" color="dimmed" lineClamp={2}>
        {sub}
      </Text>
      <Box mt={6}>{delta}</Box>
    </Surface>
  );
}

const Empty = ({ children = 'Belum ada data pada saringan ini.' }) => (
  <Text size="sm" color="dimmed" py="sm">
    {children}
  </Text>
);

// Batang mendatar yang bisa diklik. rows: [{ key, label, value, note, color, tip }]
function Bars({ rows, max: fixedMax, format, onOpen }) {
  if (!rows.length) return <Empty />;
  const max = fixedMax || Math.max(...rows.map((r) => r.value), 1);
  return (
    <Box sx={{ display: 'grid', gap: 6 }}>
      {rows.map((r) => (
        <Tooltip key={r.key} label={r.tip} withArrow position="top-start" openDelay={150} multiline width={260} withinPortal>
          <UnstyledButton onClick={() => onOpen(r)} sx={{ display: 'block', padding: '4px 6px', borderRadius: 8, '&:hover': { background: '#F2F4F7' } }}>
            <Group position="apart" noWrap spacing="sm" mb={3}>
              <Text size="sm" lineClamp={1}>
                {r.label}
              </Text>
              <Text size="sm" weight={700} sx={{ whiteSpace: 'nowrap' }}>
                {format(r.value)}
                {r.note && (
                  <Text span size="xs" color="dimmed" weight={400}>
                    {` ${r.note}`}
                  </Text>
                )}
              </Text>
            </Group>
            <Box sx={{ height: 10, background: '#F1F3F5', borderRadius: 5, overflow: 'hidden' }}>
              <Box sx={{ width: `${Math.min(100, (r.value / max) * 100)}%`, minWidth: r.value ? 4 : 0, height: '100%', background: r.color, borderRadius: 5 }} />
            </Box>
          </UnstyledButton>
        </Tooltip>
      ))}
    </Box>
  );
}

const MetricSwitch = ({ value, onChange, keys = ['participants', 'billing', 'income'] }) => (
  <SegmentedControl size="xs" value={value} onChange={onChange} data={keys.map((k) => ({ value: k, label: METRICS[k].label }))} />
);

function Figure({ label, value, hint }) {
  return (
    <Box sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: '10px 12px' }}>
      <Text size="xs" color="dimmed">
        {label}
      </Text>
      <Text weight={700} size="lg">
        {value}
      </Text>
      {hint && (
        <Text size="xs" color="dimmed">
          {hint}
        </Text>
      )}
    </Box>
  );
}

function PeopleModal({ view, cls, onClose }) {
  const rows = view?.rows || [];
  return (
    <Modal opened={!!view} onClose={onClose} size="xl" centered radius="md" title={<Text weight={700}>{view?.title}</Text>}>
      <Text size="sm" color="dimmed" mb="sm">
        {num(rows.length)} peserta
      </Text>
      {rows.length === 0 ? (
        <Empty>Tidak ada peserta pada periode ini.</Empty>
      ) : (
        <ScrollArea style={{ height: Math.min(440, 60 + rows.length * 54) }}>
          <Table fontSize="sm" verticalSpacing={8} sx={{ minWidth: 680 }}>
            <thead>
              <tr>
                <th>Peserta</th>
                <th>Kursus dan kelas</th>
                <th>Pembayaran</th>
                <th>Terdaftar</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const c = cls[r.classId];
                return (
                  <tr key={r.id}>
                    <td>
                      <Text size="sm" weight={600}>
                        {r.name}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {r.nipp} · {entityName(r.entityId)}
                      </Text>
                    </td>
                    <td>
                      <Text size="sm">{c.title}</Text>
                      <Text size="xs" color="dimmed">
                        {c.name}
                      </Text>
                    </td>
                    <td>{PAYMENT_METHODS[c.method]?.label}</td>
                    <td style={{ whiteSpace: 'nowrap' }}>{formatDate(r.at)}</td>
                    <td>
                      <Badge size="sm" variant="light" color={{ DONE: 'teal', LEARNING: 'blue', PENDING: 'yellow', CANCELLED: 'gray' }[r.state]} sx={{ textTransform: 'none' }}>
                        {REG_STATE[r.state].label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </ScrollArea>
      )}
    </Modal>
  );
}

// ---------- Kelompok grafik ----------

const grid = { cols: 3, spacing: 'lg', breakpoints: [{ maxWidth: 992, cols: 1 }] };

function MoneyCharts({ a, onMonth, onMethod }) {
  const [mode, setMode] = useState('bulan');
  const [metric, setMetric] = useState('billing');
  const next = a.months.findIndex((m) => m.future);
  const total = mode === 'total';
  const line = (key, label, color, area) => ({ key, label, color, area, values: a.months.map((m) => m[total ? `${key}Total` : key]) });
  return (
    <SimpleGrid {...grid}>
      <Panel
        wide
        title="Penagihan dan pendapatan"
        desc={total ? 'Jumlah berjalan sejak awal periode' : 'Per bulan. Klik satu bulan untuk melihat pesertanya'}
        right={<SegmentedControl size="xs" value={mode} onChange={setMode} data={[{ value: 'bulan', label: 'Per bulan' }, { value: 'total', label: 'Akumulasi' }]} />}
      >
        {a.cur.billing || a.cur.income ? (
          <LineChart key={mode} labels={a.months.map((m) => m.label)} series={[line('billing', 'Penagihan', BILL, true), line('income', 'Pendapatan', INCOME)]} height={230} left={58} inset={a.months.length < 4 ? 60 : 12} format={short} until={next === -1 ? null : next - 1} onPoint={(i) => onMonth(a.months[i])} />
        ) : (
          <Empty />
        )}
      </Panel>
      <Panel title="Menurut metode pembayaran" desc="Dalam rupiah. Klik untuk melihat pesertanya" right={<MetricSwitch value={metric} onChange={setMetric} keys={['billing', 'income']} />}>
        <PieChart
          key={metric}
          donut
          size={150}
          legend="bottom"
          format={short}
          emptyText="Belum ada data pada saringan ini."
          data={a.byMethod.map((g) => ({ key: g.key, label: PAYMENT_METHODS[g.key]?.label || g.key, value: g[metric], color: METHOD_COLOR[g.key] || '#868E96' }))}
          onSelect={(d) => onMethod(d)}
        />
      </Panel>
    </SimpleGrid>
  );
}

function PeopleCharts({ a, onMonth, onOpen }) {
  const [by, setBy] = useState('byEntity');
  const [metric, setMetric] = useState('participants');
  const next = a.months.findIndex((m) => m.future);
  const m = METRICS[metric];
  const spread = [...a[by]].filter((g) => g[metric] > 0).sort((x, y) => y[metric] - x[metric]);
  const open = (r) =>
    onOpen(
      r.label,
      a.cur.active.filter((x) => (by === 'byEntity' ? x.entityId === r.key : by === 'byRumpun' ? a.cls[x.classId].rumpun === r.key : a.cls[x.classId].organizer === r.key)),
    );
  return (
    <SimpleGrid {...grid}>
      <Panel wide title="Pertumbuhan peserta" desc="Klik satu bulan untuk melihat pendaftarnya">
        {a.months.some((x) => x.enrolled || x.completed) ? (
          <LineChart
            labels={a.months.map((x) => x.label)}
            series={[
              { key: 'enrolled', label: 'Pendaftar baru', color: PEOPLE, area: true, values: a.months.map((x) => x.enrolled) },
              { key: 'completed', label: 'Selesai belajar', color: INCOME, values: a.months.map((x) => x.completed) },
            ]}
            height={230}
            inset={a.months.length < 4 ? 60 : 12}
            format={(v) => num(Math.round(v))}
            until={next === -1 ? null : next - 1}
            onPoint={(i) => onMonth(a.months[i])}
          />
        ) : (
          <Empty />
        )}
      </Panel>
      <Panel title="Hasil belajar" desc="Peserta yang mendaftar pada periode ini">
        <PieChart
          donut
          size={140}
          legend="bottom"
          format={num}
          centerLabel="peserta"
          emptyText="Belum ada data pada saringan ini."
          data={Object.entries(REG_STATE).map(([key, s]) => ({ key, label: s.label, color: s.color, value: a.cur.all.filter((r) => r.state === key).length }))}
          onSelect={(d) => onOpen(d.label, a.cur.all.filter((r) => r.state === d.key))}
        />
        <SimpleGrid cols={2} spacing="xs" mt="md">
          <Figure label="Tingkat selesai" value={a.cur.completionRate === null ? '-' : `${a.cur.completionRate}%`} />
          <Figure label="Sertifikat diterima" value={num(a.cur.certificates)} />
          <Figure label="Learning hour" value={`${num(a.cur.hours)} jam`} />
          <Figure label="Rata-rata selesai" value={a.cur.avgDays === null ? '-' : `${a.cur.avgDays} hari`} />
        </SimpleGrid>
      </Panel>
      <Box sx={{ gridColumn: '1 / -1' }}>
        <Panel
          title="Sebaran peserta dan biaya"
          desc={by === 'byEntity' ? 'Menurut entitas peserta. Biaya kelas Corporate, Group, dan Entitas Wallet masuk ke entitas pemilik kursus' : by === 'byRumpun' ? 'Menurut rumpun jabatan kursus' : 'Menurut penyelenggara kursus'}
          right={
            <Group spacing="xs">
              <SegmentedControl size="xs" value={by} onChange={setBy} data={[{ value: 'byEntity', label: 'Entitas' }, { value: 'byRumpun', label: 'Rumpun' }, { value: 'byOrganizer', label: 'Penyelenggara' }]} />
              <MetricSwitch value={metric} onChange={setMetric} />
            </Group>
          }
        >
          <Bars
            rows={spread.map((g) => ({ key: g.key, label: g.label, value: g[metric], color: m.color, tip: `${g.label}: ${num(g.participants)} peserta, penagihan ${rupiahPlain(g.billing)}, pendapatan ${rupiahPlain(g.income)}` }))}
            format={m.format}
            onOpen={open}
          />
        </Panel>
      </Box>
    </SimpleGrid>
  );
}

const fillColor = (pct) => (pct >= 90 ? '#0CA678' : pct >= 50 ? PEOPLE : '#F59F00');

function CourseCharts({ a, courses, onOpen }) {
  const [metric, setMetric] = useState('participants');
  const [order, setOrder] = useState('penuh');
  const m = METRICS[metric];
  const ofCourse = (qid) => a.cur.active.filter((r) => a.cls[r.classId].qid === qid);
  const top = courses.filter((c) => c[metric] > 0).sort((x, y) => y[metric] - x[metric]);
  const fill = [...a.fill].sort((x, y) => (order === 'penuh' ? y.pct - x.pct : x.pct - y.pct)).slice(0, 6);
  return (
    <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 992, cols: 1 }]}>
      <Panel title="Kursus paling dipakai" desc="Klik untuk melihat pesertanya" right={<MetricSwitch value={metric} onChange={setMetric} />}>
        <Bars rows={top.map((c) => ({ key: c.qid, label: c.title, value: c[metric], color: m.color, tip: `${c.title}: ${m.full(c[metric])}` }))} format={m.format} onOpen={(r) => onOpen(r.label, ofCourse(r.key))} />
      </Panel>
      <Panel title="Keterisian kelas" desc="Peserta dibanding kuota. Kuning di bawah 50%, hijau mulai 90%" right={<SegmentedControl size="xs" value={order} onChange={setOrder} data={[{ value: 'penuh', label: 'Paling penuh' }, { value: 'sepi', label: 'Paling sepi' }]} />}>
        <Bars
          max={100}
          rows={fill.map((c) => ({ key: c.id, label: `${c.title} · ${c.name}`, value: c.pct, note: `${c.filled}/${c.quota}`, color: fillColor(c.pct), tip: `${c.title} · ${c.name}: ${c.filled} dari ${c.quota} kursi terisi` }))}
          format={(v) => `${v}%`}
          onOpen={(r) => onOpen(r.label, a.cur.active.filter((x) => x.classId === r.key))}
        />
      </Panel>
      <Box sx={{ gridColumn: '1 / -1', minWidth: 0 }}>
        <Panel title="Rincian per kursus" desc="Termasuk kursus yang belum dipakai pada periode ini. Klik baris untuk melihat pesertanya">
          <ScrollArea>
            <Table fontSize="sm" verticalSpacing={8} highlightOnHover sx={{ minWidth: 860 }}>
              <thead>
                <tr>
                  <th>Kursus</th>
                  <th style={{ textAlign: 'right' }}>Peserta</th>
                  <th style={{ textAlign: 'right' }}>Pertumbuhan</th>
                  <th>Selesai</th>
                  <th style={{ textAlign: 'right' }}>Penagihan</th>
                  <th style={{ textAlign: 'right' }}>Pendapatan</th>
                  <th style={{ textAlign: 'right' }}>Selisih</th>
                </tr>
              </thead>
              <tbody>
                {courses.map((c) => {
                  const g = growth(c.participants, c.prevParticipants);
                  const margin = c.income - c.billing;
                  const done = c.participants ? Math.round((c.completed / c.participants) * 100) : 0;
                  return (
                    <tr key={c.qid} style={{ cursor: c.participants ? 'pointer' : 'default' }} onClick={c.participants ? () => onOpen(c.title, ofCourse(c.qid)) : undefined}>
                      <td>
                        <Text size="sm" weight={600}>
                          {c.title}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {c.used ? `${c.classes} kelas dipakai` : 'Belum dipakai pada periode ini'}
                        </Text>
                      </td>
                      <td align="right">{c.used ? num(c.participants) : '-'}</td>
                      <td align="right">
                        <Text size="sm" color={g > 0 ? 'teal' : g < 0 ? 'red' : 'dimmed'}>
                          {g === null ? (c.participants ? 'Baru' : '-') : pctText(g)}
                        </Text>
                      </td>
                      <td style={{ width: 120 }}>
                        {c.participants > 0 && (
                          <Group spacing={6} noWrap>
                            <Progress value={done} size="sm" color="teal" sx={{ flex: 1 }} />
                            <Text size="xs">{done}%</Text>
                          </Group>
                        )}
                      </td>
                      <td align="right" style={{ whiteSpace: 'nowrap' }}>{c.used ? rupiahPlain(c.billing) : '-'}</td>
                      <td align="right" style={{ whiteSpace: 'nowrap' }}>{c.used ? rupiahPlain(c.income) : '-'}</td>
                      <td align="right" style={{ whiteSpace: 'nowrap' }}>
                        <Text size="sm" weight={600} color={!c.used ? 'dimmed' : margin < 0 ? 'red' : 'teal'}>
                          {c.used ? `${margin < 0 ? '−' : ''}${rupiahPlain(Math.abs(margin))}` : '-'}
                        </Text>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </ScrollArea>
        </Panel>
      </Box>
    </SimpleGrid>
  );
}

const STATUS_COLOR = { baru: '#228BE6', disiapkan: '#868E96', berubah: '#7048E8', terbit: '#12B886', dihapus: '#E03131' };

function CatalogCharts({ a, rows, tabs, integration, onTab, onOpen, superadmin }) {
  const navigate = useNavigate();
  const cancelled = a.cur.all.filter((r) => r.state === 'CANCELLED');
  const items = [
    { label: 'Pendaftaran batal', value: a.cur.cancelled, hint: 'Pada periode ini, tidak ikut ditagih', open: () => onOpen('Pendaftaran batal', cancelled) },
    { label: 'Pembatalan menunggu integrasi', value: integration.cancelWaiting, hint: 'Belum bisa dikirim ke Qubisa' },
    { label: 'Pengiriman gagal', value: integration.failed, hint: superadmin ? 'Klik untuk kirim ulang di Integrasi Qubisa' : 'Dikirim ulang oleh Superadmin', open: superadmin ? () => navigate('/admin/integrasi-qubisa') : null },
    { label: 'Jadwal menunggu integrasi', value: integration.scheduleWaiting, hint: 'Belum bisa dikirim ke Qubisa' },
  ];
  return (
    <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 992, cols: 1 }]}>
      <Panel title="Kursus per status" desc="Keadaan sekarang. Klik status untuk menyaring daftar kursus di bawah">
        <PieChart donut size={160} centerLabel="kursus" data={tabs.map((t) => ({ key: t.value, label: t.label, color: STATUS_COLOR[t.value], value: rows.filter(t.match).length }))} onSelect={(d) => onTab(d.key)} />
      </Panel>
      <Panel title="Pembatalan dan pengiriman ke Qubisa" desc="Yang perlu diperhatikan pada kursus Qubisa Anda">
        <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          {items.map((x) => {
            const click = x.open && x.value > 0;
            return (
              <Box key={x.label} component={click ? UnstyledButton : 'div'} onClick={click ? x.open : undefined} sx={click ? { borderRadius: 12, '&:hover': { background: '#F2F4F7' } } : undefined}>
                <Figure label={x.label} value={num(x.value)} hint={x.hint} />
              </Box>
            );
          })}
        </SimpleGrid>
      </Panel>
    </SimpleGrid>
  );
}

// ---------- Utama ----------

const defaultPeriod = () => [dayjs().subtract(5, 'month').startOf('month').toDate(), dayjs().endOf('month').startOf('day').toDate()];
function readOpen() {
  try {
    return localStorage.getItem(OPEN_KEY) !== '0';
  } catch {
    return true;
  }
}

// rows: baris katalog; tabs: tab status (tanpa Semua); onTab: menyaring daftar kursus.
export default function QubisaAnalytics({ rows, tabs, onTab }) {
  const scope = useScope();
  const { data } = useQubisaAnalytics();
  const [period, setPeriod] = useState(defaultPeriod);
  const [entity, setEntity] = useState('all');
  const [method, setMethod] = useState('');
  const [open, setOpen] = useState(readOpen);
  const [group, setGroup] = useState('uang');
  const [view, setView] = useState(null);

  const from = toDateString(period[0]);
  const to = toDateString(period[1]);
  const a = useMemo(() => (data ? analyzeQubisa(data, { from, to, entity, method }) : null), [data, from, to, entity, method]);
  if (!a)
    return (
      <Group position="center" py="xl">
        <Loader size="sm" />
      </Group>
    );

  const { cur, prev } = a;
  const usage = Object.fromEntries(a.byCourse.map((g) => [g.key, g]));
  const zero = { participants: 0, prevParticipants: 0, completed: 0, billing: 0, income: 0, classes: 0 };
  const courses = rows
    .map((r) => ({ ...zero, ...usage[r.qid], qid: r.qid, title: r.title, used: !!usage[r.qid] }))
    .sort((x, y) => y.participants - x.participants || y.billing - x.billing);
  const openPeople = (title, list) => setView({ title, rows: [...list].sort((x, y) => y.at.localeCompare(x.at)) });
  const openMonth = (m) => openPeople(`Pendaftar ${dayjs(`${m.key}-01`).toDate().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}`, cur.active.filter((r) => r.at.startsWith(m.key)));
  const toggle = () => {
    try {
      localStorage.setItem(OPEN_KEY, open ? '0' : '1');
    } catch {
      /* tanpa penyimpanan: pilihan hanya berlaku di halaman ini */
    }
    setOpen(!open);
  };
  const range = `${formatDate(from)} – ${formatDate(to)}`;
  const spreadCols = (name) => [col(name, 'label'), col('Peserta', 'participants'), col('Penagihan', 'billing'), col('Pendapatan', 'income')];
  const datasets = [
    { key: 'bulan', label: 'Per bulan', columns: [col('Bulan', 'key'), col('Pendaftar baru', 'enrolled'), col('Selesai belajar', 'completed'), col('Learning hour', 'hours'), col('Penagihan', 'billing'), col('Pendapatan', 'income'), col('Selisih', (m) => m.income - m.billing)], rows: a.months.filter((m) => !m.future) },
    { key: 'kursus', label: 'Per kursus', columns: [col('Kursus', 'title'), col('Kelas dipakai', 'classes'), col('Peserta', 'participants'), col('Peserta periode lalu', 'prevParticipants'), col('Selesai', 'completed'), col('Penagihan', 'billing'), col('Pendapatan', 'income'), col('Selisih', (c) => c.income - c.billing)], rows: courses },
    { key: 'kelas', label: 'Keterisian kelas', columns: [col('Kursus', 'title'), col('Kelas', 'name'), col('Penyelenggara', 'organizer'), col('Metode pembayaran', (c) => PAYMENT_METHODS[c.method]?.label), col('Peserta', 'filled'), col('Kuota', 'quota'), col('Terisi (%)', 'pct')], rows: a.fill },
    { key: 'entitas', label: 'Per entitas', columns: spreadCols('Entitas'), rows: a.byEntity },
    { key: 'rumpun', label: 'Per rumpun jabatan', columns: spreadCols('Rumpun jabatan'), rows: a.byRumpun },
    { key: 'penyelenggara', label: 'Per penyelenggara', columns: spreadCols('Penyelenggara'), rows: a.byOrganizer },
    { key: 'peserta', label: 'Daftar peserta', columns: [col('Nama', 'name'), col('NIPP', 'nipp'), col('Entitas', (r) => entityName(r.entityId)), col('Kursus', (r) => a.cls[r.classId].title), col('Kelas', (r) => a.cls[r.classId].name), col('Metode pembayaran', (r) => PAYMENT_METHODS[a.cls[r.classId].method]?.label), col('Terdaftar', 'at'), col('Status', (r) => REG_STATE[r.state].label), col('Selesai', (r) => r.completedAt || '')], rows: cur.all },
  ];

  return (
    <Box mb="lg" data-qubisa-analytics>
      <Group spacing="sm" mb="sm" align="center">
        <PeriodPicker value={period} onChange={setPeriod} aria-label="Periode" sx={{ width: 240 }} />
        {scope.kind === 'admin' && <EntityFilter value={entity} onChange={setEntity} width={260} />}
        <Select aria-label="Metode pembayaran" value={method} onChange={(v) => setMethod(v || '')} data={[{ value: '', label: 'Semua metode pembayaran' }, ...Object.entries(PAYMENT_METHODS).map(([value, x]) => ({ value, label: x.label }))]} sx={{ width: 250 }} />
        <Box sx={{ marginLeft: 'auto' }}>
          <DataDownload title="Analitik Katalog Qubisa" note={`Periode ${range}`} datasets={datasets} />
        </Box>
      </Group>

      <SimpleGrid cols={5} spacing="sm" breakpoints={[{ maxWidth: 1300, cols: 3 }, { maxWidth: 'sm', cols: 2 }]}>
        <Kpi icon={IconBooks} color="violet" label="Kursus dipakai" value={`${cur.courses} dari ${rows.length}`} sub={`${prev.courses} pada periode lalu`} hint="Kursus Qubisa yang punya peserta pada periode ini." delta={<Delta cur={cur.courses} prev={prev.courses} />} />
        <Kpi icon={IconUsers} color="blue" label="Peserta" value={num(cur.participants)} sub={`${num(cur.certificates)} sertifikat diterima`} hint="Pendaftaran pada periode ini, tidak termasuk yang batal." delta={<Delta cur={cur.participants} prev={prev.participants} />} />
        <Kpi icon={IconFileInvoice} color="orange" label="Penagihan" value={rpShort(cur.billing)} full={rupiahPlain(cur.billing)} sub="Dibayar Pelindo ke Qubisa" hint="Individual Wallet: harga Qubisa × peserta. Corporate, Group, dan Entitas Wallet: harga Qubisa × kuota, sejak kelas terbit. Pendaftaran batal tidak ditagih." delta={<Delta neutral cur={cur.billing} prev={prev.billing} />} />
        <Kpi icon={IconWallet} color="teal" label="Pendapatan" value={rpShort(cur.income)} full={rupiahPlain(cur.income)} sub="Dari peserta" hint="Yang dibayar peserta Individual Wallet, ditambah harga katalog peserta Group dan Entitas Wallet. Corporate Wallet Rp 0." delta={<Delta cur={cur.income} prev={prev.income} />} />
        <Kpi
          icon={IconScale}
          color={cur.margin < 0 ? 'red' : 'teal'}
          label="Selisih"
          value={rpShort(cur.margin)}
          full={`${cur.margin < 0 ? '−' : ''}${rupiahPlain(Math.abs(cur.margin))}`}
          sub="Pendapatan − penagihan"
          hint="Minus berarti biaya Qubisa lebih besar dari yang dibayar peserta, misalnya karena ada kelas Corporate Wallet."
          delta={
            <Text size="xs" color="dimmed">
              {prev.billing || prev.income ? `Periode lalu ${rpShort(prev.margin)}` : 'Belum ada pembanding'}
            </Text>
          }
        />
      </SimpleGrid>

      <Group position="apart" mt={6} spacing="xs">
        <Text size="xs" color="dimmed" sx={{ flex: '1 1 260px' }}>
          Dibandingkan dengan {formatDate(a.period.prevFrom)} – {formatDate(a.period.prevTo)}.
          {a.hasSample && ' Riwayat Januari–November 2026 adalah data contoh untuk grafik ini saja.'}
        </Text>
        <Button variant="subtle" size="xs" rightIcon={open ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />} onClick={toggle}>
          {open ? 'Sembunyikan grafik' : 'Tampilkan grafik'}
        </Button>
      </Group>

      {open && (
        <Stack spacing="sm" mt={6}>
          <Box sx={{ overflowX: 'auto' }}>
            <SegmentedControl value={group} onChange={setGroup} data={GROUPS} aria-label="Kelompok grafik" sx={{ flexWrap: 'nowrap' }} />
          </Box>
          {group === 'uang' && <MoneyCharts a={a} onMonth={openMonth} onMethod={(d) => openPeople(d.label, cur.active.filter((r) => a.cls[r.classId].method === d.key))} />}
          {group === 'peserta' && <PeopleCharts a={a} onMonth={openMonth} onOpen={openPeople} />}
          {group === 'kursus' && <CourseCharts a={a} courses={courses} onOpen={openPeople} />}
          {group === 'katalog' && <CatalogCharts a={a} rows={rows} tabs={tabs} integration={data.integration} onTab={onTab} onOpen={openPeople} superadmin={scope.role === 'superadmin'} />}
        </Stack>
      )}
      <PeopleModal view={view} cls={a.cls} onClose={() => setView(null)} />
    </Box>
  );
}
