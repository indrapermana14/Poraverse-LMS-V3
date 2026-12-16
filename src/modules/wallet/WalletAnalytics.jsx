// Analitik pemakaian wallet (catatan user 2026-12-07; grafik disusun ulang 2026-12-08):
// serapan anggaran (donat), pemakaian per bulan dan akumulasinya (garis), jenis wallet
// (donat), kategori kursus (pai), sebaran per entitas/group dan kursus terbesar (batang),
// serta serapan tiap wallet. Klik grafik untuk melihat transaksi di baliknya.
// Sejak 2026-12-15: pemanfaatan Individual Wallet (membeli tetapi belum selesai, belum memakai).
import { useMemo, useState } from 'react';
import { Badge, Box, Group, Modal, Progress, ScrollArea, SegmentedControl, Select, SimpleGrid, Table, Text, Tooltip, UnstyledButton } from '@mantine/core';
import dayjs from 'dayjs';
import { useScope, useWalletAnalytics } from '@/data/hooks';
import { ENROLLMENT_STATUS, descendantIds, entityName } from '@/data/rules';
import { formatDate, rupiahPlain, yearRange } from '@/data/format';
import { LineChart, PieChart } from '@/components/charts';
import { PageLoader, StatCard, Surface } from '@/components/ui';
import EntityFilter from '@/components/EntityFilter';
import PeriodPicker from '@/components/PeriodPicker';
import DataDownload, { col } from '@/components/DataDownload';
import { Panel } from '@/modules/certificate/CertAnalytics';
import { TYPE_META, TypeBadge, rpShort } from './walletBits';

const USED = '#2F6FB2';
const HELD = '#F2A93B';
const LEFT = '#CED4DA';
const REFUND = '#E03131';
const CATEGORY_COLORS = ['#0B5FA5', '#12B886', '#FD7E14', '#7048E8', '#15AABF', '#868E96'];
// Rupiah ringkas tanpa "Rp" untuk sumbu dan tengah donat yang sempit.
const short = (v) => rpShort(v).replace('Rp ', '');
// Paling banyak `top` irisan; sisanya digabung "Lainnya".
function topN(list, top = 6) {
  if (list.length <= top) return list;
  const rest = list.slice(top - 1);
  const sum = (k) => rest.reduce((s, g) => s + g[k], 0);
  return [...list.slice(0, top - 1), { key: 'lainnya', label: `Lainnya (${rest.length})`, used: sum('used'), held: sum('held'), value: sum('value'), rows: rest.flatMap((g) => g.rows) }];
}
// Pegawai penerima Individual Wallet menurut pemakaiannya tahun ini.
const IW_PARTS = [
  { key: 'UNFINISHED', label: 'Membeli, belum selesai', color: '#F2A93B' },
  { key: 'UNUSED', label: 'Belum memakai', color: '#CED4DA' },
  { key: 'DONE', label: 'Membeli, semua selesai', color: '#12B886' },
];
const enrollLabel = (c) => ENROLLMENT_STATUS[c.enrollStatus]?.label || 'Tidak terdaftar lagi';
const PERSON_COLS = [col('NIPP', 'nipp'), col('Nama', 'name'), col('Entitas', 'entityName'), col('Unit kerja', 'group')];
const IW_COLUMNS = {
  UNFINISHED: [...PERSON_COLS, col('Kursus', 'courseTitle'), col('Kelas', 'className'), col('Tanggal beli', (r) => formatDate(r.at)), col('Dibayar (Rp)', 'amount'), col('Status belajar', enrollLabel)],
  UNUSED: [...PERSON_COLS, col('Saldo Individual Wallet (Rp)', 'balance')],
  DONE: [...PERSON_COLS, col('Kursus selesai', (r) => r.courses.length), col('Terpakai (Rp)', 'used')],
};
const TYPE_OPTIONS = Object.entries(TYPE_META).map(([value, t]) => ({ value, label: t.label }));

const Empty = () => (
  <Text size="sm" color="dimmed" py="md" align="center">
    Belum ada pemakaian pada saringan ini.
  </Text>
);

// Kelompokkan transaksi: terpakai dan ditahan dijumlah terpisah.
function groupBy(records, keyOf, labelOf = (k) => k) {
  const map = new Map();
  records.forEach((r) => {
    const key = keyOf(r);
    const g = map.get(key) || { key, label: labelOf(key, r), used: 0, held: 0, rows: [] };
    if (r.state === 'HELD') g.held += r.amount;
    else g.used += r.amount;
    g.rows.push(r);
    map.set(key, g);
  });
  return [...map.values()].map((g) => ({ ...g, value: g.used + g.held })).sort((a, b) => b.value - a.value);
}

const tip = (d) => `${d.label}: terpakai ${rupiahPlain(d.used)}${d.held ? `, ditahan ${rupiahPlain(d.held)}` : ''}. Klik untuk melihat transaksinya.`;

// Batang horizontal: bagian terpakai dan ditahan dalam satu batang.
function HBars({ data, onOpen }) {
  if (!data.length) return <Empty />;
  const max = Math.max(...data.map((d) => d.value), 1);
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <Box sx={{ display: 'grid', gap: 8 }}>
      {data.map((d) => (
        <Tooltip key={d.key} label={tip(d)} withArrow position="top-start" openDelay={150} multiline width={280}>
          <UnstyledButton
            onClick={() => onOpen(d)}
            aria-label={tip(d)}
            sx={{
              width: '100%',
              borderRadius: 8,
              padding: '2px 4px',
              '&:hover': { background: '#F1F5F9' },
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 34%) minmax(0, 1fr) 118px',
              alignItems: 'center',
              gap: 10,
              '@media (max-width: 600px)': { gridTemplateColumns: 'minmax(0, 1fr) 118px', rowGap: 2, '& > :first-of-type': { gridColumn: '1 / -1' } },
            }}
          >
            <Text size="sm" lineClamp={1}>
              {d.label}
            </Text>
            <Box sx={{ height: 12, background: '#F1F3F5', borderRadius: 6, overflow: 'hidden', display: 'flex' }}>
              <Box sx={{ width: `${(Math.max(0, d.used) / max) * 100}%`, background: d.color || USED, minWidth: d.used > 0 ? 4 : 0 }} />
              <Box sx={{ width: `${(d.held / max) * 100}%`, background: HELD, minWidth: d.held > 0 ? 4 : 0 }} />
            </Box>
            <Text size="sm" weight={600} align="right" sx={{ whiteSpace: 'nowrap' }}>
              {rpShort(d.value)}{' '}
              <Text component="span" size="xs" color="dimmed" weight={400}>
                {Math.round((d.value / total) * 100)}%
              </Text>
            </Text>
          </UnstyledButton>
        </Tooltip>
      ))}
    </Box>
  );
}

// Kolom unduhan: daftar transaksi dan ringkasan per kelompok.
const stateOf = (r) => (r.amount < 0 ? 'REFUND' : r.state);
const TX_COLUMNS = [
  col('Tanggal', (r) => formatDate(r.at)),
  col('Jenis wallet', (r) => TYPE_META[r.walletType]?.label || r.walletType),
  col('Wallet atau pemilik', (r) => (r.walletType === 'IW' ? r.who : r.walletName)),
  col('Entitas', 'entityName'),
  col('Group', 'group'),
  col('Kursus', 'courseTitle'),
  col('Kelas', 'className'),
  col('Kategori kursus', 'category'),
  col('Jumlah (Rp)', 'amount'),
  col('Status', (r) => STATE[stateOf(r)].label),
];
const groupCols = (first) => [col(first, 'label'), col('Terpakai (Rp)', 'used'), col('Ditahan (Rp)', 'held'), col('Jumlah (Rp)', 'value'), col('Transaksi', (r) => r.rows.length)];

const STATE = { USED: { label: 'Terpakai', color: 'blue' }, HELD: { label: 'Ditahan', color: 'yellow' }, REFUND: { label: 'Pengembalian', color: 'teal' } };

function DetailModal({ detail, onClose }) {
  const rows = detail?.rows || [];
  return (
    <Modal opened={!!detail} onClose={onClose} centered size="xl" radius="md" title={<Text weight={700}>{detail?.title}</Text>}>
      <Text size="sm" color="dimmed" mb="sm">
        {rows.length} transaksi · terpakai {rupiahPlain(detail?.used)}
        {detail?.held ? ` · ditahan ${rupiahPlain(detail.held)}` : ''}
      </Text>
      <Group position="right" mb="xs">
        <DataDownload size="xs" label="Unduh daftar ini" title={`Wallet ${detail?.title || ''}`} datasets={[{ key: 'tx', label: detail?.title || 'Transaksi', rows, columns: TX_COLUMNS }]} />
      </Group>
      <ScrollArea sx={{ maxHeight: '60vh' }}>
        <Table verticalSpacing={8} horizontalSpacing={12} fontSize="sm" sx={{ minWidth: 680 }}>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Wallet</th>
              <th>Kursus / kelas</th>
              <th>Kategori</th>
              <th style={{ textAlign: 'right' }}>Jumlah</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const state = stateOf(r);
              return (
                <tr key={`${r.walletId}-${r.id}`}>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDate(r.at)}</td>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.walletType === 'IW' ? r.who : r.walletName}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {TYPE_META[r.walletType]?.label} · {r.entityName}
                    </Text>
                  </td>
                  <td>
                    {r.courseTitle}
                    {r.className && (
                      <Text size="xs" color="dimmed">
                        {r.className}
                      </Text>
                    )}
                  </td>
                  <td>{r.category}</td>
                  <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                    <Text size="sm" weight={600}>
                      {rupiahPlain(r.amount)}
                    </Text>
                    <Badge size="xs" color={STATE[state].color} variant="light" sx={{ textTransform: 'none' }}>
                      {STATE[state].label}
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      </ScrollArea>
    </Modal>
  );
}

function Legend() {
  return (
    <Group spacing="md">
      {[
        ['Terpakai', USED],
        ['Ditahan (menunggu persetujuan)', HELD],
      ].map(([label, color]) => (
        <Group key={label} spacing={6}>
          <Box sx={{ width: 10, height: 10, borderRadius: 3, background: color }} />
          <Text size="xs" color="dimmed">
            {label}
          </Text>
        </Group>
      ))}
    </Group>
  );
}

export default function WalletAnalytics() {
  const scope = useScope();
  const { data, isLoading } = useWalletAnalytics();
  const [range, setRange] = useState(yearRange);
  const [entity, setEntity] = useState('all');
  const [type, setType] = useState(null);
  const [detail, setDetail] = useState(null);
  const [spread, setSpread] = useState('byEntity');
  const [iwTab, setIwTab] = useState('UNFINISHED');

  const view = useMemo(() => {
    if (!data) return null;
    const ids = entity === 'all' ? null : descendantIds(entity);
    const inEntity = (id) => !ids || ids.includes(id);
    const from = range?.[0] ? dayjs(range[0]).startOf('day') : null;
    const to = range?.[1] ? dayjs(range[1]).endOf('day') : null;
    const scoped = data.records.filter((r) => inEntity(r.entityId) && (!type || r.walletType === type));
    const records = scoped.filter((r) => (!from || !dayjs(r.at).isBefore(from)) && (!to || !dayjs(r.at).isAfter(to)));
    const sum = (list, state) => list.filter((r) => r.state === state).reduce((s, r) => s + r.amount, 0);

    // Jatah dan serapan dihitung untuk tahun anggaran berjalan pada saringan yang sama.
    const wallets = data.wallets.filter((w) => inEntity(w.entityId) && (!type || w.type === type));
    const staff = Object.entries(data.staff).reduce((s, [id, n]) => s + (inEntity(id) ? n : 0), 0);
    const iwQuota = type && type !== 'IW' ? 0 : !ids && !data.budget.scoped ? data.budget.alloc.iw : data.budget.iwPerPerson * staff;
    const quota = wallets.reduce((s, w) => s + w.allocated, 0) + iwQuota;
    const yearRecords = scoped.filter((r) => dayjs(r.at).year() === data.year);
    const absorbed = sum(yearRecords, 'USED') + sum(yearRecords, 'HELD');
    const yearPart = (state, label, color) => {
      const rows = yearRecords.filter((r) => r.state === state);
      const total = sum(yearRecords, state);
      return { label, color, value: Math.max(0, total), rows, used: state === 'USED' ? total : 0, held: state === 'HELD' ? total : 0 };
    };

    const months = [];
    const start = (from || dayjs(records[records.length - 1]?.at)).startOf('month');
    const end = (to || dayjs()).startOf('month');
    for (let m = start; !m.isAfter(end) && months.length < 24; m = m.add(1, 'month')) months.push(m.format('YYYY-MM'));
    const byMonth = groupBy(records, (r) => r.at.slice(0, 7));
    const monthLabel = (k) => dayjs(`${k}-01`).format(months.length > 12 ? "MMM 'YY" : 'MMM');

    // Pemanfaatan Individual Wallet: tahun anggaran berjalan, mengikuti saringan entitas.
    const iwPeople = !type || type === 'IW' ? data.iw.filter((p) => inEntity(p.entityId)) : [];
    const iwRows = (key) => {
      const list = iwPeople.filter((p) => p.status === key);
      // Belum selesai: satu baris per kursus yang belum selesai.
      return key === 'UNFINISHED' ? list.flatMap((p) => p.courses.filter((c) => !c.done).map((c) => ({ ...p, ...c }))) : list;
    };
    const iwParts = IW_PARTS.map((s) => ({ ...s, value: iwPeople.filter((p) => p.status === s.key).length, rows: iwRows(s.key) }));
    const iwByEntity = [...new Set(iwPeople.map((p) => p.entityId))].map((id) => {
      const list = iwPeople.filter((p) => p.entityId === id);
      return { id, name: list[0].entityName, total: list.length, parts: IW_PARTS.map((s) => ({ ...s, value: list.filter((p) => p.status === s.key).length })) };
    });

    return {
      records,
      iwPeople,
      iwParts,
      iwByEntity: iwByEntity.sort((a, b) => b.total - a.total),
      used: sum(records, 'USED'),
      held: sum(records, 'HELD'),
      quota,
      absorbed,
      pct: quota > 0 ? Math.round((absorbed / quota) * 100) : 0,
      budget: [yearPart('USED', 'Terpakai', USED), yearPart('HELD', 'Ditahan', HELD), { label: 'Sisa jatah', color: LEFT, value: Math.max(0, quota - absorbed), rows: [] }],
      // Kursus yang seluruh pembayarannya sudah dikembalikan (Rp 0) tidak ditampilkan.
      byCourse: topN(groupBy(records, (r) => r.courseTitle).filter((g) => g.value > 0), 7),
      allCourses: groupBy(records, (r) => r.courseTitle).filter((g) => g.value > 0),
      months: months.map((k) => ({ ...(byMonth.find((g) => g.key === k) || { key: k, used: 0, held: 0, value: 0, rows: [] }), label: monthLabel(k) })),
      byType: groupBy(records, (r) => r.walletType, (k) => TYPE_META[k]?.label || k).map((g) => ({ ...g, color: TYPE_META[g.key]?.color })),
      byCategory: groupBy(records, (r) => r.category),
      byEntity: groupBy(records, (r) => r.entityId, (_, r) => r.entityName),
      byGroup: groupBy(records, (r) => r.group),
      wallets: [...wallets].sort((a, b) => b.pct - a.pct || b.allocated - a.allocated),
    };
  }, [data, range, entity, type]);

  if (isLoading || !view) return <PageLoader />;
  const open = (title) => (d) => d.rows?.length && setDetail({ title: `${title}: ${d.label}`, rows: d.rows, used: d.used, held: d.held });
  // Garis per bulan berhenti di bulan ini; akumulasi = terpakai + ditahan sejak awal periode.
  const nowIdx = view.months.findIndex((m) => m.key === dayjs().format('YYYY-MM'));
  let run = 0;
  const cumulative = view.months.map((m) => (run += m.value));
  // Pengembalian dana (transaksi bernilai negatif) digambar sebagai garis sendiri, supaya
  // terlihat kenapa akumulasi turun di bulan itu. "Terpakai" = pembayaran sebelum dikurangi.
  const flow = view.months.map((m) => {
    const used = m.rows.filter((r) => r.state !== 'HELD');
    return {
      label: m.label,
      paid: used.filter((r) => r.amount > 0).reduce((s, r) => s + r.amount, 0),
      refund: -used.filter((r) => r.amount < 0).reduce((s, r) => s + r.amount, 0),
    };
  });
  const refunded = flow.filter((m) => m.refund > 0);
  const refundNote = refunded.length ? ` Akumulasi berkurang oleh pengembalian dana ${rpShort(refunded.reduce((s, m) => s + m.refund, 0))} di ${refunded.map((m) => m.label).join(', ')}.` : '';
  const peak = flow.reduce((best, m) => (m.paid > best.paid ? m : best), flow[0] || { paid: 0 });
  const filterNote = [
    range?.[0] && range?.[1] ? `Periode pemakaian ${formatDate(dayjs(range[0]).format('YYYY-MM-DD'))} – ${formatDate(dayjs(range[1]).format('YYYY-MM-DD'))}` : 'Semua periode',
    entity !== 'all' && `Entitas: ${entityName(entity)}`,
    type && `Jenis wallet: ${TYPE_META[type]?.label}`,
  ]
    .filter(Boolean)
    .join(' · ');
  const datasets = [
    { key: 'tx', label: 'Daftar transaksi', rows: view.records, columns: TX_COLUMNS },
    { key: 'budget', label: `Serapan anggaran ${data.year}`, rows: view.budget, columns: [col('Keterangan', 'label'), col('Jumlah (Rp)', 'value')] },
    {
      key: 'months',
      label: 'Pemakaian per bulan',
      rows: view.months.map((m, i) => ({ label: m.label, paid: flow[i].paid, refund: flow[i].refund, held: m.held, cumulative: cumulative[i] })),
      columns: [col('Bulan', 'label'), col('Terpakai (Rp)', 'paid'), col('Pengembalian dana (Rp)', 'refund'), col('Ditahan (Rp)', 'held'), col('Akumulasi setelah pengembalian (Rp)', 'cumulative')],
    },
    { key: 'type', label: 'Per jenis wallet', rows: view.byType, columns: groupCols('Jenis wallet') },
    { key: 'category', label: 'Per kategori kursus', rows: view.byCategory, columns: groupCols('Kategori kursus') },
    {
      key: 'wallets',
      label: `Serapan per wallet ${data.year}`,
      rows: view.wallets,
      columns: [col('Wallet', 'name'), col('Jenis wallet', (w) => TYPE_META[w.type]?.label || w.type), col('Jatah (Rp)', 'allocated'), col('Terpakai (Rp)', 'used'), col('Ditahan (Rp)', 'held'), col('Saldo (Rp)', 'balance'), col('Serapan (%)', 'pct')],
    },
    { key: 'entity', label: 'Sebaran per entitas', rows: view.byEntity, columns: groupCols('Entitas') },
    { key: 'group', label: 'Sebaran per group', rows: view.byGroup, columns: groupCols('Group') },
    ...view.iwParts.map((s) => ({ key: `iw-${s.key}`, label: `Individual Wallet ${data.year}: ${s.label.toLowerCase()}`, rows: s.rows, columns: IW_COLUMNS[s.key] })),
    // Daftar lengkap; kursus yang seluruh pembayarannya sudah dikembalikan tidak ikut.
    { key: 'course', label: 'Pemakaian per kursus', rows: view.allCourses, columns: groupCols('Kursus') },
  ];
  const SPREAD = { byEntity: ['Entitas', 'Entitas pemilik wallet; untuk Individual Wallet, entitas pegawainya.'], byGroup: ['Group', 'Group pemegang wallet; untuk Individual Wallet, unit kerja pegawainya.'] };
  return (
    <>
      <Surface mb="lg" p="md">
        <Group spacing="sm" align="flex-end">
          <PeriodPicker label="Periode pemakaian" size="sm" value={range} onChange={setRange} sx={{ width: 250, maxWidth: '100%' }} />
          <Box>
            <Text size="sm" weight={500} mb={2}>
              Entitas
            </Text>
            <EntityFilter value={entity} onChange={setEntity} width={260} />
          </Box>
          <Select label="Jenis wallet" placeholder="Semua jenis" data={TYPE_OPTIONS} value={type} onChange={setType} clearable withinPortal sx={{ width: 200, maxWidth: '100%' }} />
          <Box sx={{ marginLeft: 'auto' }}>
            <DataDownload title="Analitik wallet" note={filterNote} datasets={datasets} />
          </Box>
        </Group>
        {scope.kind === 'admin' && data.budget.scoped && (
          <Text size="xs" color="dimmed" mt="xs">
            Menampilkan wallet dan pegawai di entitas Anda dan turunannya.
          </Text>
        )}
      </Surface>
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
        <StatCard label="Terpakai pada periode" value={rpShort(view.used)} foot={`${view.records.filter((r) => r.state === 'USED').length} transaksi`} color="blue" />
        <StatCard label="Ditahan" value={rpShort(view.held)} foot="menunggu persetujuan" color="yellow" />
        <StatCard label={`Jatah ${data.year}`} value={rpShort(view.quota)} foot="pada saringan ini" />
        <StatCard label={`Serapan ${data.year}`} value={`${view.pct}%`} foot={`${rpShort(view.absorbed)} terpakai + ditahan`} color="teal" />
      </SimpleGrid>
      <SimpleGrid cols={3} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel title={`Serapan anggaran ${data.year}`} desc="Terpakai dan ditahan dibanding jatah tahun ini pada saringan yang sama.">
          <Box sx={{ margin: 'auto 0' }}>
            <PieChart donut data={view.budget} format={short} centerLabel={`jatah ${data.year}`} legend="bottom" emptyText="Belum ada jatah pada saringan ini." onSelect={open(`Serapan ${data.year}`)} />
          </Box>
        </Panel>
        <Panel wide title="Pemakaian per bulan" desc={`Menurut tanggal pembayaran disetujui atau pembelian kursus.${peak?.paid > 0 ? ` Tertinggi di ${peak.label} (${rpShort(peak.paid)}).` : ''}${refundNote}`}>
          {!flow.some((m) => m.paid > 0) && !view.months.some((m) => m.value > 0) ? (
            <Empty />
          ) : (
            <LineChart
              labels={view.months.map((m) => m.label)}
              until={nowIdx >= 0 ? nowIdx : null}
              highlight={nowIdx}
              left={50}
              height={210}
              format={short}
              series={[
                { key: 'cum', label: 'Akumulasi (setelah pengembalian)', color: '#475467', dashed: true, area: true, values: cumulative },
                { key: 'used', label: 'Terpakai', color: USED, values: flow.map((m) => m.paid) },
                ...(refunded.length ? [{ key: 'refund', label: 'Pengembalian dana', color: REFUND, values: flow.map((m) => m.refund) }] : []),
                ...(view.held > 0 ? [{ key: 'held', label: 'Ditahan', color: HELD, values: view.months.map((m) => m.held) }] : []),
              ]}
              onPoint={(i) => open('Pemakaian bulan')(view.months[i])}
            />
          )}
        </Panel>
      </SimpleGrid>
      <SimpleGrid cols={3} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel title="Jenis wallet" desc="Individual, Corporate, Group, dan Entitas Wallet.">
          <Box sx={{ margin: 'auto 0' }}>
            <PieChart donut data={view.byType} format={short} centerLabel="pemakaian" legend="bottom" emptyText="Belum ada pemakaian pada saringan ini." onSelect={open('Jenis wallet')} />
          </Box>
        </Panel>
        <Panel title="Kategori kursus" desc="Kategori kursus = rumpun jabatan, sama seperti di katalog.">
          <Box sx={{ margin: 'auto 0' }}>
            <PieChart data={topN(view.byCategory).map((g, i) => ({ ...g, color: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }))} format={short} legend="bottom" emptyText="Belum ada pemakaian pada saringan ini." onSelect={open('Kategori kursus')} />
          </Box>
        </Panel>
        <Panel title={`Serapan per wallet ${data.year}`} desc="Terpakai dan ditahan dibanding jatah tahun ini, dari yang tertinggi.">
          {!view.wallets.length ? (
            <Empty />
          ) : (
            <Box sx={{ display: 'grid', gap: 10 }}>
              {view.wallets.map((w) => (
                <Box key={w.id}>
                  <Group position="apart" noWrap spacing="xs">
                    <Group spacing={6} noWrap sx={{ minWidth: 0 }}>
                      <Text size="sm" weight={600} lineClamp={1}>
                        {w.name}
                      </Text>
                      <TypeBadge type={w.type} />
                    </Group>
                    <Text size="sm" weight={700} sx={{ whiteSpace: 'nowrap' }}>
                      {w.pct}%
                    </Text>
                  </Group>
                  <Progress
                    mt={4}
                    size="md"
                    radius="xl"
                    sections={[
                      { value: w.allocated > 0 ? Math.min(100, (w.used / w.allocated) * 100) : 0, color: USED },
                      { value: w.allocated > 0 ? Math.min(100, (w.held / w.allocated) * 100) : 0, color: HELD },
                    ]}
                    aria-label={`Serapan ${w.name} ${w.pct}%`}
                  />
                  <Text size="xs" color="dimmed" mt={2}>
                    Jatah {rpShort(w.allocated)} · terpakai {rpShort(w.used)}
                    {w.held ? ` · ditahan ${rpShort(w.held)}` : ''} · saldo {rpShort(w.balance)}
                  </Text>
                </Box>
              ))}
            </Box>
          )}
        </Panel>
      </SimpleGrid>
      <Box mb="sm">
        <Legend />
      </Box>
      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel
          title={`Sebaran per ${SPREAD[spread][0].toLowerCase()}`}
          desc={SPREAD[spread][1]}
          right={<SegmentedControl size="xs" aria-label="Kelompokkan sebaran menurut" value={spread} onChange={setSpread} data={Object.entries(SPREAD).map(([value, [label]]) => ({ value, label }))} />}
        >
          <HBars data={view[spread]} onOpen={open(SPREAD[spread][0])} />
        </Panel>
        <Panel title="Kursus dengan pemakaian terbesar" desc="Kursus atau kelas yang paling banyak menyerap saldo wallet pada periode ini.">
          <HBars data={view.byCourse} onOpen={open('Kursus')} />
        </Panel>
      </SimpleGrid>
      {(!type || type === 'IW') && <IwUsage year={data.year} view={view} tab={iwTab} onTab={setIwTab} />}
      <DetailModal detail={detail} onClose={() => setDetail(null)} />
    </>
  );
}

// Pemanfaatan Individual Wallet: donat dan batang per entitas, lalu daftar pegawainya.
function IwUsage({ year, view, tab, onTab }) {
  const part = view.iwParts.find((s) => s.key === tab);
  const columns = IW_COLUMNS[tab];
  const DESC = {
    UNFINISHED: 'Kursus yang dibayar dengan Individual Wallet tahun ini tetapi belum berstatus Selesai, termasuk kelas yang masih berjalan.',
    UNUSED: 'Pegawai penerima yang tahun ini belum membeli kursus apa pun dengan Individual Wallet.',
    DONE: 'Pegawai yang semua kursus berbayar Individual Wallet-nya tahun ini sudah selesai.',
  };
  return (
    <SimpleGrid cols={3} spacing="lg" mt="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
      <Panel title={`Pemanfaatan Individual Wallet ${year}`} desc={`${view.iwPeople.length.toLocaleString('id-ID')} pegawai penerima pada saringan entitas ini. Klik irisan untuk melihat daftarnya.`}>
        <PieChart donut data={view.iwParts} centerLabel="pegawai" legend="bottom" emptyText="Belum ada penerima Individual Wallet pada saringan ini." selected={part.value ? part.label : null} onSelect={(d) => onTab(d.key)} />
        {view.iwByEntity.length > 0 && (
          <Box mt="md" sx={{ display: 'grid', gap: 8 }}>
            <Text size="xs" weight={600}>
              Per entitas
            </Text>
            {view.iwByEntity.map((e) => (
              <Box key={e.id}>
                <Text size="xs" lineClamp={1}>
                  {e.name}
                </Text>
                <Progress size="md" radius="xl" sections={e.parts.map((s) => ({ value: (s.value / e.total) * 100, color: s.color, tooltip: `${s.label}: ${s.value} pegawai` }))} aria-label={`${e.name}: ${e.parts.map((s) => `${s.label} ${s.value}`).join(', ')}`} />
                <Text size="xs" color="dimmed">
                  {e.parts.map((s) => `${s.value} ${s.label.toLowerCase()}`).join(' · ')}
                </Text>
              </Box>
            ))}
          </Box>
        )}
      </Panel>
      <Panel
        wide
        title={`${part.label}: ${part.value.toLocaleString('id-ID')} pegawai`}
        desc={DESC[tab]}
        right={<SegmentedControl size="xs" aria-label="Kelompok pegawai" value={tab} onChange={onTab} data={view.iwParts.map((s) => ({ value: s.key, label: `${s.label} (${s.value})` }))} />}
      >
        {!part.rows.length ? (
          <Text size="sm" color="dimmed" py="md" align="center">
            Tidak ada pegawai pada kelompok ini.
          </Text>
        ) : (
          // width 0 + minWidth 100%: tabel lebar tidak ikut melebarkan kartu dan halaman di layar kecil; cukup digeser di dalam kartu.
          <Box sx={{ width: 0, minWidth: '100%', overflowX: 'auto' }}>
            <ScrollArea.Autosize maxHeight={380}>
              <Table verticalSpacing={8} horizontalSpacing={12} fontSize="sm" sx={{ minWidth: 640 }}>
                <thead>
                  <tr>
                    {columns.map((c) => (
                      <th key={c.label}>{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {part.rows.map((r) => (
                    <tr key={`${r.id}-${r.classId || r.courseId || ''}`}>
                      {columns.map((c) => {
                        const v = c.value(r);
                        return <td key={c.label}>{c.label.includes('(Rp)') ? rupiahPlain(v) : v || '-'}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </Table>
            </ScrollArea.Autosize>
          </Box>
        )}
      </Panel>
    </SimpleGrid>
  );
}
