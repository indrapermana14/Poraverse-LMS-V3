// Analitik pemakaian wallet (catatan user 2026-12-07): pemakaian per bulan,
// jenis wallet, kategori kursus, entitas, dan group, serta serapan tiap wallet.
// Pola grafik mengikuti analitik sertifikat: batang yang bisa diklik untuk
// melihat transaksi di baliknya.
import { useMemo, useState } from 'react';
import { Badge, Box, Group, Modal, Progress, ScrollArea, Select, SimpleGrid, Table, Text, Tooltip, UnstyledButton } from '@mantine/core';
import dayjs from 'dayjs';
import { useScope, useWalletAnalytics } from '@/data/hooks';
import { descendantIds } from '@/data/rules';
import { formatDate, rupiahPlain, yearRange } from '@/data/format';
import { PageLoader, StatCard, Surface } from '@/components/ui';
import EntityFilter from '@/components/EntityFilter';
import PeriodPicker from '@/components/PeriodPicker';
import { Panel } from '@/modules/certificate/CertAnalytics';
import { TYPE_META, TypeBadge, rpShort } from './walletBits';

const USED = '#2F6FB2';
const HELD = '#F2A93B';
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

// Batang tegak per bulan.
function VBars({ data, onOpen, height = 150 }) {
  if (!data.some((d) => d.value > 0)) return <Empty />;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 6, minWidth: data.length * 36, height: height + 44 }}>
        {data.map((d) => (
          <Tooltip key={d.key} label={d.value > 0 ? tip(d) : `${d.label}: tidak ada pemakaian`} withArrow openDelay={150} multiline width={260}>
            <UnstyledButton
              onClick={() => d.value > 0 && onOpen(d)}
              disabled={!(d.value > 0)}
              aria-label={d.value > 0 ? tip(d) : `${d.label}: tidak ada pemakaian`}
              sx={{ flex: 1, minWidth: 30, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', borderRadius: 6, cursor: d.value > 0 ? 'pointer' : 'default', '&:hover': d.value > 0 ? { background: '#F1F5F9' } : undefined }}
            >
              <Text size="xs" weight={600} mb={2} sx={{ whiteSpace: 'nowrap' }}>
                {d.value > 0 ? rpShort(d.value).replace('Rp ', '') : ''}
              </Text>
              <Box sx={{ width: '70%', maxWidth: 36, display: 'flex', flexDirection: 'column', borderRadius: '4px 4px 0 0', overflow: 'hidden' }}>
                <Box sx={{ height: (d.held / max) * height, background: HELD }} />
                <Box sx={{ height: Math.max((Math.max(0, d.used) / max) * height, d.value > 0 ? 2 : 1), background: d.value > 0 ? USED : '#E9ECEF' }} />
              </Box>
              <Text size="xs" color="dimmed" mt={4} sx={{ whiteSpace: 'nowrap' }}>
                {d.label}
              </Text>
            </UnstyledButton>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
}

const STATE = { USED: { label: 'Terpakai', color: 'blue' }, HELD: { label: 'Ditahan', color: 'yellow' }, REFUND: { label: 'Pengembalian', color: 'teal' } };

function DetailModal({ detail, onClose }) {
  const rows = detail?.rows || [];
  return (
    <Modal opened={!!detail} onClose={onClose} centered size="xl" radius="md" title={<Text weight={700}>{detail?.title}</Text>}>
      <Text size="sm" color="dimmed" mb="sm">
        {rows.length} transaksi · terpakai {rupiahPlain(detail?.used)}
        {detail?.held ? ` · ditahan ${rupiahPlain(detail.held)}` : ''}
      </Text>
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
              const state = r.amount < 0 ? 'REFUND' : r.state;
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

    const months = [];
    const start = (from || dayjs(records[records.length - 1]?.at)).startOf('month');
    const end = (to || dayjs()).startOf('month');
    for (let m = start; !m.isAfter(end) && months.length < 24; m = m.add(1, 'month')) months.push(m.format('YYYY-MM'));
    const byMonth = groupBy(records, (r) => r.at.slice(0, 7));
    const monthLabel = (k) => dayjs(`${k}-01`).format(months.length > 12 ? "MMM 'YY" : 'MMM');

    return {
      records,
      used: sum(records, 'USED'),
      held: sum(records, 'HELD'),
      quota,
      absorbed,
      pct: quota > 0 ? Math.round((absorbed / quota) * 100) : 0,
      months: months.map((k) => ({ ...(byMonth.find((g) => g.key === k) || { key: k, used: 0, held: 0, value: 0, rows: [] }), label: monthLabel(k) })),
      byType: groupBy(records, (r) => r.walletType, (k) => TYPE_META[k]?.label || k).map((g) => ({ ...g, color: TYPE_META[g.key]?.color })),
      byCategory: groupBy(records, (r) => r.category),
      byEntity: groupBy(records, (r) => r.entityId, (_, r) => r.entityName),
      byGroup: groupBy(records, (r) => r.group),
      wallets: [...wallets].sort((a, b) => b.pct - a.pct || b.allocated - a.allocated),
    };
  }, [data, range, entity, type]);

  if (isLoading || !view) return <PageLoader />;
  const open = (title) => (d) => setDetail({ title: `${title}: ${d.label}`, rows: d.rows, used: d.used, held: d.held });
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
      <Box mb="sm">
        <Legend />
      </Box>
      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel title="Pemakaian per bulan" desc="Tanggal pembayaran disetujui atau pembelian kursus.">
          <VBars data={view.months} onOpen={open('Pemakaian bulan')} />
        </Panel>
        <Panel title="Per jenis wallet" desc="Individual, Corporate, dan Group Wallet.">
          <HBars data={view.byType} onOpen={open('Jenis wallet')} />
        </Panel>
        <Panel title="Per kategori kursus" desc="Kategori kursus = rumpun jabatan, sama seperti di katalog.">
          <HBars data={view.byCategory} onOpen={open('Kategori kursus')} />
        </Panel>
        <Panel title="Per entitas" desc="Entitas pemilik wallet; untuk Individual Wallet, entitas pegawainya.">
          <HBars data={view.byEntity} onOpen={open('Entitas')} />
        </Panel>
        <Panel title="Per group" desc="Group pemegang wallet; untuk Individual Wallet, unit kerja pegawainya.">
          <HBars data={view.byGroup} onOpen={open('Group')} />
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
      <DetailModal detail={detail} onClose={() => setDetail(null)} />
    </>
  );
}
