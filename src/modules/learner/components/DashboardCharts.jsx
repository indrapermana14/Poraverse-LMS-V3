// Grafik tambahan di Dashboard Pengembangan Saya (catatan user 2026-12-08):
// saldo Individual Wallet per bulan dan kursus yang akan berakhir per bulan.
import dayjs from 'dayjs';
import { Box, Group, Paper, SimpleGrid, Stack, Text, Tooltip } from '@mantine/core';
import { formatDate, rupiah } from '@/data/format';
import { MONTHS } from '../growth';
import { Columns, Legend } from './HomeAnalytics';

const card = { border: '1px solid #E4E8EE', borderRadius: 16, display: 'flex', flexDirection: 'column' };
const short = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',').replace(',0', '')} jt` : n >= 1e3 ? `${Math.round(n / 1e3)} rb` : String(n));

const FLOW = [
  { key: 'in', label: 'Masuk (alokasi, top up, pengembalian)', color: '#12B886' },
  { key: 'out', label: 'Terpakai', color: '#FD7E14' },
  { key: 'bal', label: 'Saldo akhir bulan', color: '#0B5FA5' },
];

// Saldo akhir bulan (garis) dengan uang masuk dan terpakai per bulan (batang).
function WalletByMonth({ wallets }) {
  const year = dayjs().year();
  const nowMonth = dayjs().month();
  const tx = (wallets?.transactions || []).filter((t) => t.wallet === 'personal');
  const sign = (t) => (t.action === 'addition' ? t.amount : -t.amount);
  let bal = tx.filter((t) => dayjs(t.at).year() < year).reduce((s, t) => s + sign(t), 0);
  const months = MONTHS.map((label, i) => {
    const inMonth = tx.filter((t) => dayjs(t.at).year() === year && dayjs(t.at).month() === i);
    const inn = inMonth.filter((t) => t.action === 'addition').reduce((s, t) => s + t.amount, 0);
    const out = inMonth.filter((t) => t.action === 'reduction').reduce((s, t) => s + t.amount, 0);
    bal += inn - out;
    return { label, inn, out, bal: i <= nowMonth ? bal : null };
  });
  const max = Math.max(1, ...months.flatMap((m) => [m.inn, m.out, m.bal || 0]));
  const balance = wallets?.wallets?.personal?.balance ?? bal;
  const W = 600;
  const H = 190;
  const top = 14;
  const base = H - 22;
  const col = W / 12;
  const y = (v) => base - (v / max) * (base - top);
  const pts = months.map((m, i) => (m.bal == null ? null : [col * i + col / 2, y(m.bal)])).filter(Boolean);

  return (
    <Paper p="lg" sx={card}>
      <Group position="apart" align="flex-start" mb={4}>
        <Box>
          <Text weight={700}>Saldo Individual Wallet per bulan</Text>
          <Text size="sm" color="dimmed">
            {year} · saldo sekarang {rupiah(balance)}, berlaku s.d. {formatDate(wallets?.policy?.validUntil)}
          </Text>
        </Box>
      </Group>
      <Legend items={FLOW} />
      <Box mt="sm" sx={{ position: 'relative' }}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: 'block', overflow: 'visible' }} role="img" aria-label="Grafik saldo wallet per bulan">
          {[0.25, 0.5, 0.75, 1].map((f) => (
            <line key={f} x1={0} x2={W} y1={y(max * f)} y2={y(max * f)} stroke="#EEF2F6" />
          ))}
          <line x1={0} x2={W} y1={base} y2={base} stroke="#D0D5DD" />
          {months.map((m, i) => {
            const x = col * i + col / 2;
            return (
              <g key={m.label}>
                {m.inn > 0 && <rect x={x - 11} y={y(m.inn)} width={10} height={base - y(m.inn)} rx={2} fill="#12B886" />}
                {m.out > 0 && <rect x={x + 1} y={y(m.out)} width={10} height={base - y(m.out)} rx={2} fill="#FD7E14" />}
                <text x={x} y={H - 6} textAnchor="middle" fontSize={11} fill={i === nowMonth ? '#101828' : '#98A2B3'} fontWeight={i === nowMonth ? 700 : 400}>
                  {m.label}
                </text>
              </g>
            );
          })}
          <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#0B5FA5" strokeWidth={2.5} strokeLinejoin="round" />
          {pts.map(([x, yy], i) => (
            <circle key={i} cx={x} cy={yy} r={3.5} fill="#fff" stroke="#0B5FA5" strokeWidth={2} />
          ))}
          {pts.length > 0 && (
            <text x={pts[pts.length - 1][0]} y={pts[pts.length - 1][1] - 9} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0B5FA5">
              {short(months[pts.length - 1].bal)}
            </text>
          )}
        </svg>
        {/* Area hover per bulan untuk tooltip rincian. */}
        <Box sx={{ position: 'absolute', inset: 0, display: 'flex' }}>
          {months.map((m) => (
            <Tooltip
              key={m.label}
              withArrow
              disabled={!m.inn && !m.out && m.bal == null}
              label={
                <Stack spacing={2}>
                  <Text size="xs" weight={700}>
                    {m.label} {year}
                  </Text>
                  <Text size="xs">Masuk: {rupiah(m.inn)}</Text>
                  <Text size="xs">Terpakai: {rupiah(m.out)}</Text>
                  {m.bal != null && <Text size="xs">Saldo akhir: {rupiah(m.bal)}</Text>}
                </Stack>
              }
            >
              <Box sx={{ flex: 1, '&:hover': { background: 'rgba(11,95,165,0.05)' } }} />
            </Tooltip>
          ))}
        </Box>
      </Box>
    </Paper>
  );
}

// Kursus yang akan berakhir: kelas yang belum selesai dan tanggal akhirnya jatuh
// dalam 12 bulan ke depan. Setelah tanggal itu kelas tidak bisa diselesaikan lagi.
const ENDING = [
  { key: 'running', label: 'Sedang berjalan', color: '#0B5FA5', match: ['ONGOING'] },
  { key: 'pending', label: 'Menunggu persetujuan', color: '#F59F00', match: ['PENDING_APPROVAL', 'PENDING_TRAVEL'] },
];
function EndingByMonth({ enrollments }) {
  const start = dayjs().startOf('month');
  const end = start.add(12, 'month');
  const today = dayjs().startOf('day');
  const rows = enrollments
    .filter((e) => ENDING.some((g) => g.match.includes(e.status)) && e.cls?.endDate && !e.cls.noEndDate)
    .filter((e) => !dayjs(e.cls.endDate).isBefore(today) && dayjs(e.cls.endDate).isBefore(end))
    .sort((a, b) => a.cls.endDate.localeCompare(b.cls.endDate));
  const months = Array.from({ length: 12 }, (_, i) => {
    const m = start.add(i, 'month');
    return { label: MONTHS[m.month()], title: `${MONTHS[m.month()]} ${m.year()}`, values: {} };
  });
  rows.forEach((e) => {
    const i = dayjs(e.cls.endDate).startOf('month').diff(start, 'month');
    const g = ENDING.find((x) => x.match.includes(e.status));
    months[i].values[g.key] = (months[i].values[g.key] || 0) + 1;
  });
  const thisMonth = rows.filter((e) => dayjs(e.cls.endDate).isBefore(start.add(1, 'month'))).length;

  return (
    <Paper p="lg" sx={card}>
      <Text weight={700}>Kursus yang akan berakhir per bulan</Text>
      <Text size="sm" color="dimmed">
        {rows.length} kursus belum selesai berakhir dalam 12 bulan ke depan{thisMonth ? ` · ${thisMonth} bulan ini` : ''}
      </Text>
      <Box mt={4}>
        <Legend items={ENDING} />
      </Box>
      <Box mt="sm" sx={{ display: 'flex', flexDirection: 'column' }}>
        <Columns months={months} series={ENDING} highlight={0} height={150} />
      </Box>
      {rows.length > 0 && (
        <Stack spacing={4} mt="sm">
          {rows.slice(0, 3).map((e) => (
            <Group key={e.id} position="apart" noWrap spacing="xs">
              <Text size="xs" lineClamp={1}>
                {e.course.title}
              </Text>
              <Text size="xs" color={dayjs(e.cls.endDate).diff(today, 'day') <= 30 ? 'red' : 'dimmed'} weight={600} sx={{ flexShrink: 0 }}>
                berakhir {formatDate(e.cls.endDate)}
              </Text>
            </Group>
          ))}
        </Stack>
      )}
    </Paper>
  );
}

export default function DashboardCharts({ wallets, enrollments }) {
  return (
    <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
      <WalletByMonth wallets={wallets} />
      <EndingByMonth enrollments={enrollments} />
    </SimpleGrid>
  );
}
