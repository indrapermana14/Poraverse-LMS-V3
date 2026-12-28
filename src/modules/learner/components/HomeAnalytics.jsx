// Analitik di Beranda peserta (catatan user 2026-12-08): kursus yang diambil,
// saldo Individual Wallet yang terpakai, dan sertifikat yang akan kadaluarsa.
// Grafik dibuat dengan komponen Mantine, tanpa library grafik tambahan.
import dayjs from 'dayjs';
import { Box, Group, Paper, RingProgress, SimpleGrid, Stack, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { formatDate, rupiah } from '@/data/format';
import { skillCerts } from '@/data/certApi';
import { MONTHS } from '../growth';

const card = { border: '1px solid #E4E8EE', borderRadius: 16, display: 'flex', flexDirection: 'column', height: '100%' };

const COURSE_STATUS = [
  { key: 'done', label: 'Selesai', color: '#12B886', match: ['COMPLETED'] },
  { key: 'running', label: 'Berjalan', color: '#0B5FA5', match: ['ONGOING'] },
  { key: 'pending', label: 'Menunggu', color: '#F59F00', match: ['PENDING_APPROVAL', 'PENDING_TRAVEL'] },
];

export function Legend({ items }) {
  return (
    <Group spacing={12}>
      {items.map((g) => (
        <Group key={g.label} spacing={6} noWrap>
          <Box sx={{ width: 10, height: 10, borderRadius: 3, background: g.color }} />
          <Text size="xs" color="dimmed">
            {g.label}
          </Text>
        </Group>
      ))}
    </Group>
  );
}

function CardHead({ title, value, hint, to }) {
  const navigate = useNavigate();
  return (
    <Group position="apart" align="flex-start" noWrap mb="sm">
      <Box sx={{ minWidth: 0 }}>
        <Text size="sm" color="dimmed">
          {title}
        </Text>
        <Text weight={700} sx={{ fontSize: 22, lineHeight: 1.25 }}>
          {value}
        </Text>
        <Text size="xs" color="dimmed">
          {hint}
        </Text>
      </Box>
      {to && (
        <UnstyledButton onClick={() => navigate(to)} aria-label={`Lihat rincian ${title}`} sx={{ color: '#0B5FA5', display: 'flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 600, flexShrink: 0 }}>
          Rincian <IconChevronRight size={14} />
        </UnstyledButton>
      )}
    </Group>
  );
}

// Kolom bulanan bertumpuk; tiap kolom punya tooltip rincian.
export function Columns({ months, series, highlight, height = 130 }) {
  const totals = months.map((m) => series.reduce((s, g) => s + (m.values[g.key] || 0), 0));
  const max = Math.max(1, ...totals);
  return (
    <Group spacing={4} align="flex-end" noWrap sx={{ height, marginTop: 'auto' }}>
      {months.map((m, i) => (
        <Tooltip
          key={m.label + i}
          withArrow
          disabled={!totals[i]}
          label={
            <Stack spacing={2}>
              <Text size="xs" weight={700}>
                {m.title} · {totals[i]}
              </Text>
              {series
                .filter((g) => m.values[g.key])
                .map((g) => (
                  <Text key={g.key} size="xs">
                    {g.label}: {m.values[g.key]}
                  </Text>
                ))}
            </Stack>
          }
        >
          <Stack spacing={4} align="center" justify="flex-end" sx={{ flex: 1, flexGrow: '1 !important', height: '100%', minWidth: 0 }}>
            {totals[i] > 0 && (
              <Text size={10} weight={600}>
                {totals[i]}
              </Text>
            )}
            <Box
              sx={{
                width: '100%',
                maxWidth: 22,
                height: totals[i] ? `calc(${(totals[i] / max) * 100}% - 36px)` : 2,
                minHeight: 2,
                borderRadius: 4,
                overflow: 'hidden',
                display: 'flex',
                flexDirection: 'column-reverse',
                background: '#EEF2F6',
              }}
            >
              {series
                .filter((g) => m.values[g.key])
                .map((g) => (
                  <Box key={g.key} sx={{ flex: m.values[g.key], background: g.color }} />
                ))}
            </Box>
            <Text size={10} color={highlight === i ? 'dark' : 'dimmed'} weight={highlight === i ? 700 : 400}>
              {m.label}
            </Text>
          </Stack>
        </Tooltip>
      ))}
    </Group>
  );
}

// 1. Kursus yang diambil tahun ini, per bulan mulai kelas.
function CoursesTaken({ enrollments }) {
  const year = dayjs().year();
  const mine = enrollments.filter((e) => COURSE_STATUS.some((g) => g.match.includes(e.status)));
  const startOf = (e) => dayjs(e.cls?.startDate || e.enrolledAt);
  const thisYear = mine.filter((e) => startOf(e).year() === year);
  const months = MONTHS.map((label, i) => ({ label: label.slice(0, 1), title: `${label} ${year}`, values: {} }));
  thisYear.forEach((e) => {
    const g = COURSE_STATUS.find((x) => x.match.includes(e.status));
    const v = months[startOf(e).month()].values;
    v[g.key] = (v[g.key] || 0) + 1;
  });
  const done = thisYear.filter((e) => e.status === 'COMPLETED').length;
  return (
    <Paper p="lg" sx={card}>
      <CardHead title={`Kursus diambil ${year}`} value={`${thisYear.length} kursus`} hint={`${done} selesai · ${thisYear.length - done} berjalan atau menunggu`} to="/belajar/perkembangan" />
      <Legend items={COURSE_STATUS} />
      <Box mt="sm" sx={{ flex: 1, display: 'flex' }}>
        <Box sx={{ width: '100%', display: 'flex', flexDirection: 'column' }}>
          <Columns months={months} series={COURSE_STATUS} highlight={dayjs().month()} />
        </Box>
      </Box>
    </Paper>
  );
}

// 2. Saldo Individual Wallet tahun ini: terpakai vs sisa.
function WalletUse({ wallets }) {
  const year = dayjs().year();
  const balance = wallets?.wallets?.personal?.balance || 0;
  const tx = (wallets?.transactions || []).filter((t) => t.wallet === 'personal' && dayjs(t.at).year() === year);
  // Pengembalian kelas batal (addition yang menyebut kursus) mengurangi jumlah terpakai.
  const spent = tx.filter((t) => t.action === 'reduction').reduce((s, t) => s + t.amount, 0);
  const refund = tx.filter((t) => t.action === 'addition' && t.courseId).reduce((s, t) => s + t.amount, 0);
  const used = Math.max(0, spent - refund);
  const total = used + balance;
  const pct = total ? Math.round((used / total) * 100) : 0;
  // Pembelian yang sudah dikembalikan (kelas batal) tidak ditampilkan.
  const refunded = new Set(tx.filter((t) => t.action === 'addition' && t.classId).map((t) => t.classId));
  const recent = tx.filter((t) => t.action === 'reduction' && !(t.classId && refunded.has(t.classId))).slice(-2).reverse();
  return (
    <Paper p="lg" sx={card}>
      <CardHead title={`Saldo wallet terpakai ${year}`} value={rupiah(used)} hint={`Sisa ${rupiah(balance)} · berlaku s.d. ${formatDate(wallets?.policy?.validUntil)}`} to="/belajar/perkembangan#individual-wallet" />
      <Group noWrap spacing="md" mt="auto" align="center">
        <RingProgress
          size={130}
          thickness={16}
          roundCaps
          sections={total ? [{ value: (used / total) * 100, color: 'orange', tooltip: `Terpakai ${rupiah(used)}` }, { value: (balance / total) * 100, color: 'teal', tooltip: `Sisa ${rupiah(balance)}` }] : [{ value: 100, color: 'gray.2' }]}
          label={
            <Text align="center" weight={700} size="lg">
              {pct}%
              <Text component="span" display="block" size={10} color="dimmed" weight={400}>
                terpakai
              </Text>
            </Text>
          }
        />
        <Stack spacing={6} sx={{ minWidth: 0 }}>
          <Legend items={[{ label: `Terpakai ${rupiah(used)}`, color: '#FD7E14' }]} />
          <Legend items={[{ label: `Sisa ${rupiah(balance)}`, color: '#12B886' }]} />
          {recent.length > 0 && (
            <Box mt={4}>
              <Text size={11} color="dimmed" weight={600}>
                Pembelian terakhir
              </Text>
              {recent.map((t) => (
                <Text key={t.id} size={11} lineClamp={1}>
                  {t.courseTitle || t.note || 'Pembelian kursus'} · {rupiah(t.amount)}
                </Text>
              ))}
            </Box>
          )}
        </Stack>
      </Group>
    </Paper>
  );
}

// 3. Sertifikat keahlian yang akan kadaluarsa dalam 12 bulan ke depan, per bulan.
const EXPIRY = [
  { key: 'soon', label: '≤ 3 bulan', color: '#E8590C' },
  { key: 'later', label: '4–12 bulan', color: '#FAB005' },
];
function CertExpiry({ certs }) {
  const start = dayjs().startOf('month');
  const end = start.add(12, 'month');
  const valid = skillCerts(certs).filter((c) => c.expiresAt && c.status !== 'EXPIRED');
  const upcoming = valid.filter((c) => dayjs(c.expiresAt).isBefore(end) && !dayjs(c.expiresAt).isBefore(start)).sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  const months = Array.from({ length: 12 }, (_, i) => {
    const m = start.add(i, 'month');
    return { label: MONTHS[m.month()].slice(0, 1), title: `${MONTHS[m.month()]} ${m.year()}`, values: {} };
  });
  upcoming.forEach((c) => {
    const i = dayjs(c.expiresAt).startOf('month').diff(start, 'month');
    const key = i < 3 ? 'soon' : 'later';
    months[i].values[key] = (months[i].values[key] || 0) + 1;
  });
  const soon = upcoming.filter((c) => dayjs(c.expiresAt).isBefore(start.add(3, 'month'))).length;
  const next = upcoming[0];
  return (
    <Paper p="lg" sx={card}>
      <CardHead
        title="Sertifikat keahlian akan kadaluarsa"
        value={`${upcoming.length} sertifikat`}
        hint={next ? `Terdekat: ${next.title} · ${formatDate(next.expiresAt)}` : 'Tidak ada dalam 12 bulan ke depan'}
        to="/belajar/perkembangan?tab=sertifikat"
      />
      <Legend items={EXPIRY.map((g) => (g.key === 'soon' ? { ...g, label: `${g.label} (${soon})` } : { ...g, label: `${g.label} (${upcoming.length - soon})` }))} />
      <Box mt="sm" sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Columns months={months} series={EXPIRY} highlight={0} />
      </Box>
    </Paper>
  );
}

export default function HomeAnalytics({ enrollments, wallets, certs }) {
  return (
    <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 1100, cols: 2 }, { maxWidth: 700, cols: 1 }]}>
      <CoursesTaken enrollments={enrollments} />
      <WalletUse wallets={wallets} />
      <CertExpiry certs={certs} />
    </SimpleGrid>
  );
}
