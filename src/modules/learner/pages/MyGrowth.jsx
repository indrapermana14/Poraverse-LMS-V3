// Pengembangan Saya (catatan user 2026-11-18): menu Sertifikat digabung dengan
// analitik pengembangan diri. Catatan user 2026-11-19: hanya data yang ada di
// Portaverse. Jalur karier, level keahlian, dan kursus per KPI belum punya
// sumber data, jadi ditampilkan sebagai catatan, bukan perkiraan.
import { ActionIcon, Badge, Box, Button, Container, Divider, Group, Menu, Paper, RingProgress, SegmentedControl, SimpleGrid, Stack, Table, Text, ThemeIcon, Tooltip, UnstyledButton } from '@mantine/core';
import { IconAlertCircle, IconArrowRight, IconBriefcase, IconCertificate, IconCheck, IconChevronDown, IconChevronLeft, IconChevronRight, IconCirclePlus, IconClock, IconCloudUpload, IconPrinter, IconWallet } from '@tabler/icons-react';
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { learner } from '@/data/learner';
import { ENROLLMENT_STATUS } from '@/data/rules';
import { PENDING_SOURCES } from '@/data/growthApi';
import useHashScroll from '@/components/useHashScroll';
import { useAchievements, useCurrentUser, useGrowthProfile, useHomeCatalog, useLearnerCourses, useMyCertificates, useMyEnrollments, useWallets } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader, SegmentTabs } from '@/components/ui';
import MyEval3Card from '@/modules/eval3/MyEval3Card';
import { STATS as CERT_STATS, StatCard as CertStatCard } from '@/modules/certificate/MyCertificates';
import { UploadCertificateModal } from '@/modules/certificate/CertUpload';
import { AddExternalModal, CertDetailModal } from '@/modules/certificate/CertDialogs';
import PendingSource from '../components/PendingSource';
import WalletPanel from '../components/WalletPanel';
import CoursesForYou from '../components/CoursesForYou';
import CourseHistory from '../components/CourseHistory';
import DashboardCharts from '../components/DashboardCharts';
import DataDownload from '@/components/DataDownload';
import { learnerDatasets } from '../learnerDownloads';
import DashboardInsights from '../components/DashboardInsights';
import { LineChart } from '@/components/charts';
import IwExpiryAlert from '../components/IwExpiryAlert';
import { iwExpiryWarning } from '@/data/iwPolicy';
import { MONTHS, competenciesFromCourses, coursesForPosition, kpiStatus, takenIds } from '../growth';

const TABS = [
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'mandatori', label: 'Mandatori' },
  { value: 'fundamental', label: 'Fundamental' },
  { value: 'rekomendasi', label: 'Rekomendasi' },
  // Catatan user 2026-12-09: kursus di luar tiga kategori di atas.
  { value: 'general', label: 'General' },
  // Catatan user 2026-12-08: Jabatan dan Kompetensi diganti tiga kategori kursus di atas.
  { value: 'karier', label: 'Jabatan', hidden: true },
  { value: 'kompetensi', label: 'Kompetensi', hidden: true },
  { value: 'kpi', label: 'KPI', hidden: true },
  { value: 'sertifikat', label: 'Sertifikat' },
  { value: 'cv', label: 'CV', hidden: true },
].filter((t) => !t.hidden); // Catatan user 2026-11-19: KPI dan CV disembunyikan dulu.
const card = { border: '1px solid #E4E8EE', borderRadius: 16 };
const hours = (sec) => (sec / 3600).toFixed(1).replace('.', ',');
const period = (from, to) => `${dayjs(from).format('MMM YYYY')} – ${to ? dayjs(to).format('MMM YYYY') : 'sekarang'}`;

const rupiah = (n) => `Rp ${Math.round(n || 0).toLocaleString('id-ID')}`;
const TONES = {
  blue: { from: '#E8F1FB', to: '#D3E5F8', ink: '#0B5FA5' },
  teal: { from: '#E6F6F1', to: '#CDEDE3', ink: '#0E7C66' },
  violet: { from: '#F1ECFB', to: '#E0D5F7', ink: '#5B3FA6' },
  orange: { from: '#FFF4E5', to: '#FDE3BF', ink: '#B54708' },
  navy: { from: '#E6EEF2', to: '#CFDDE5', ink: '#2F4858' },
};

// Kartu ringkasan berwarna; bila punya tujuan, bisa diklik.
function Tile({ icon: Icon, label, value, hint, tone = 'blue', onClick }) {
  const t = TONES[tone];
  return (
    <UnstyledButton
      onClick={onClick}
      disabled={!onClick}
      sx={{
        display: 'block',
        width: '100%',
        height: '100%',
        padding: 16,
        borderRadius: 16,
        background: `linear-gradient(135deg, ${t.from} 0%, ${t.to} 100%)`,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 120ms ease, box-shadow 120ms ease',
        '&:hover': onClick ? { transform: 'translateY(-2px)', boxShadow: '0 6px 16px rgba(16, 24, 40, 0.10)' } : {},
      }}
    >
      <Group position="apart" noWrap align="flex-start">
        <Box sx={{ minWidth: 0 }}>
          <Text size="sm" weight={600} sx={{ color: t.ink }}>
            {label}
          </Text>
          <Text weight={800} sx={{ fontSize: 22, lineHeight: 1.25, color: '#101828', '@media (max-width: 600px)': { fontSize: 18 } }}>
            {value}
          </Text>
          {hint && (
            <Text size="xs" sx={{ color: t.ink, overflowWrap: 'anywhere' }}>
              {hint}
            </Text>
          )}
        </Box>
        <ThemeIcon size={38} radius="xl" sx={{ background: t.ink, flexShrink: 0 }}>
          <Icon size={20} />
        </ThemeIcon>
      </Group>
    </UnstyledButton>
  );
}

// Hal yang perlu ditindaklanjuti peserta (data yang ada di LMS).
function Attention({ items }) {
  const navigate = useNavigate();
  return (
    <Paper p="lg" sx={card}>
      <Group spacing={8} mb="sm">
        <IconAlertCircle size={18} color="#B54708" />
        <Text weight={700}>Perlu perhatian</Text>
      </Group>
      {items.length ? (
        <Stack spacing={6}>
          {items.map((it) => (
            <UnstyledButton key={it.key} onClick={() => navigate(it.to)} sx={{ borderRadius: 10, padding: '8px 10px', '&:hover': { background: '#F8FAFC' } }}>
              <Group position="apart" noWrap>
                <Box sx={{ minWidth: 0 }}>
                  <Group spacing={6} noWrap>
                    <Badge size="xs" color={it.color} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                      {it.tag}
                    </Badge>
                    <Text size="sm" weight={600} lineClamp={1}>
                      {it.title}
                    </Text>
                  </Group>
                  <Text size="xs" color="dimmed" lineClamp={1}>
                    {it.note}
                  </Text>
                </Box>
                <IconChevronRight size={16} color="#98A2B3" />
              </Group>
            </UnstyledButton>
          ))}
        </Stack>
      ) : (
        <Text size="sm" color="dimmed">Tidak ada yang perlu ditindaklanjuti. Semua beres.</Text>
      )}
    </Paper>
  );
}

function Summary({ ach, enrollments, allEnrollments, profile, certs, catalog, wallets, courses }) {
  const navigate = useNavigate();
  const toTab = (tab) => navigate(`/belajar/perkembangan?tab=${tab}`);
  const done = enrollments.filter((e) => e.status === 'COMPLETED');
  const activeCerts = certs.filter((c) => c.status === 'ACTIVE' || c.status === 'EXPIRING').length;
  const history = enrollments.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));
  const walletBalance = wallets?.wallets?.personal?.balance;
  const scrollTo = (id) => () => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const scrollToWallet = scrollTo('individual-wallet');

  // LH per rumpun jabatan (kategori kursus): jam yang sudah dijalani / total durasi chapter
  // kelas yang diikuti. Waktu tes bisa membuat jam dijalani melebihi durasi chapter, jadi
  // total tidak pernah lebih kecil dari jam dijalani. Sertifikat luar LMS dihitung penuh.
  const byRumpun = Object.entries(
    history.reduce((acc, e) => {
      const key = e.course.category || 'Lainnya';
      const total = (e.cls?.chapters || []).reduce((s, c) => s + (c.minutes || 0) * 60, 0);
      const cur = acc[key] || { done: 0, total: 0 };
      acc[key] = { done: cur.done + (e.learningSeconds || 0), total: cur.total + total };
      return acc;
    }, ach.externalSeconds ? { 'Sertifikat luar LMS': { done: ach.externalSeconds, total: ach.externalSeconds } } : {}),
  )
    .map(([name, v]) => [name, { ...v, total: Math.max(v.total, v.done) }])
    .filter(([, v]) => v.total > 0)
    .sort((a, b) => b[1].done - a[1].done || b[1].total - a[1].total);

  // Perlu perhatian: wajib belum selesai, sertifikat segera kadaluarsa,
  // pendaftaran menunggu, top up menunggu.
  const takenStatus = Object.fromEntries(history.map((e) => [e.courseId, e.status]));
  const attention = [
    ...(catalog?.assignment || [])
      .filter((r) => takenStatus[r.course.id] !== 'COMPLETED')
      .map((r) => ({ key: `a-${r.course.id}`, tag: 'Mandatori', color: 'orange', title: r.course.title, note: r.note, to: `/belajar/kursus/${r.course.id}` })),
    ...certs
      .filter((c) => c.status === 'EXPIRING')
      .map((c) => ({ key: `c-${c.id}`, tag: 'Sertifikat', color: 'red', title: c.title, note: `Berlaku s.d. ${formatDate(c.expiresAt)}`, to: '/belajar/perkembangan?tab=sertifikat' })),
    ...history
      .filter((e) => e.status === 'PENDING_APPROVAL')
      .map((e) => ({ key: `e-${e.id}`, tag: 'Pendaftaran', color: 'yellow', title: e.course.title, note: 'Menunggu persetujuan', to: `/belajar/kursus/${e.courseId}` })),
    ...(() => {
      const w = iwExpiryWarning(wallets?.policy, walletBalance);
      return w ? [{ key: 'iw-expiry', tag: 'Wallet', color: w.urgent ? 'red' : 'orange', title: `Manfaatkan saldo ${rupiah(w.balance)} sebelum hangus`, note: `Tinggal ${w.daysLeft} hari · berlaku sampai ${formatDate(w.validUntil)}`, to: '/belajar/perkembangan#individual-wallet' }] : [];
    })(),
    ...(wallets?.topups || [])
      .filter((t) => t.status === 'PENDING')
      .map((t) => ({ key: `t-${t.id}`, tag: 'Wallet', color: 'blue', title: `Top up ${rupiah(t.amount)}`, note: 'Menunggu Admin Corpu', to: '/belajar/perkembangan#individual-wallet' })),
  ];

  return (
    <Stack spacing="lg">
      <IwExpiryAlert />
      <SimpleGrid cols={4} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <Tile icon={IconClock} tone="blue" label="Jam belajar tahun ini" value={`${hours(ach.totalSeconds)} jam`} hint={`${dayjs().year()}, kursus dan sertifikat disetujui`} />
        <Tile icon={IconCheck} tone="teal" label="Kursus selesai" value={done.length} hint={`${history.length - done.length} sedang/menunggu · lihat riwayat`} onClick={scrollTo('riwayat-kursus')} />
        <Tile icon={IconCertificate} tone="orange" label="Sertifikat berlaku" value={activeCerts} hint={`${certs.length} seluruhnya · lihat`} onClick={() => toTab('sertifikat')} />
        <Tile icon={IconWallet} tone="navy" label="Individual Wallet" value={walletBalance == null ? '-' : rupiah(walletBalance)} hint="Saldo · lihat riwayat" onClick={scrollToWallet} />
      </SimpleGrid>

      <Attention items={attention} />

      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
      <Paper p="lg" sx={{ ...card, gridColumn: 'span 2', display: 'flex', flexDirection: 'column', '@media (max-width: 992px)': { gridColumn: 'auto' } }}>
        <CoursesByMonth enrollments={allEnrollments || enrollments} />
      </Paper>

      <Paper p="lg" sx={card}>
        <Text weight={700}>Jam belajar per rumpun jabatan</Text>
        <Text size="sm" color="dimmed" mb="md">
          Jam yang sudah dijalani dari total durasi kursus yang Anda ikuti, ditambah sertifikat yang disetujui
        </Text>
        {byRumpun.length ? (
          <RumpunDonut rows={byRumpun} />
        ) : (
          <Text size="sm" color="dimmed">Belum ada jam belajar.</Text>
        )}
      </Paper>
      </SimpleGrid>

      <DashboardInsights enrollments={enrollments} courses={courses || []} assignments={catalog?.assignment || []} certs={certs} catalog={catalog} />

      <DashboardCharts wallets={wallets} enrollments={enrollments} />

      <CourseHistory enrollments={enrollments} courses={courses || []} assignments={catalog?.assignment || []} certs={certs} />

      <WalletPanel />
    </Stack>
  );
}

// Status kursus untuk grafik per bulan; dua jenis menunggu digabung supaya mudah dibaca.
const MONTH_STATUS = [
  { key: 'COMPLETED', label: 'Selesai', color: '#12B886' },
  { key: 'ONGOING', label: 'Sedang berjalan', color: '#0B5FA5' },
  { key: 'PENDING', label: 'Menunggu persetujuan', color: '#F59F00', match: ['PENDING_APPROVAL', 'PENDING_TRAVEL'] },
  { key: 'REJECTED', label: 'Ditolak', color: '#E03131' },
  { key: 'CANCELLED', label: 'Dibatalkan', color: '#ADB5BD' },
];
const statusGroup = (s) => MONTH_STATUS.find((g) => (g.match || [g.key]).includes(s));

// Kursus per bulan menurut tanggal mulai kelas (sama dengan Riwayat kursus), ditumpuk
// per status. Tahun bisa digeser; bulan berjalan ditebalkan.
function CoursesByMonth({ enrollments }) {
  const thisYear = dayjs().year();
  const startOf = (e) => dayjs(e.cls?.startDate || e.enrolledAt);
  const years = enrollments.map((e) => startOf(e).year());
  const [year, setYear] = useState(thisYear);
  // Batang bertumpuk atau garis per status (catatan user 2026-12-08).
  const [view, setView] = useState('bar');
  const [minYear, maxYear] = [Math.min(thisYear, ...years), Math.max(thisYear, ...years)];
  const rows = Array.from({ length: 12 }, () => Object.fromEntries(MONTH_STATUS.map((g) => [g.key, 0])));
  enrollments.forEach((e) => {
    const d = startOf(e);
    const g = statusGroup(e.status);
    if (g && d.year() === year) rows[d.month()][g.key] += 1;
  });
  const totals = rows.map((r) => MONTH_STATUS.reduce((s, g) => s + r[g.key], 0));
  const sum = totals.reduce((a, b) => a + b, 0);
  const max = Math.max(1, ...totals);
  const now = year === thisYear ? dayjs().month() : -1;

  return (
    <>
      <Group position="apart" align="flex-start" mb="md">
        <Box>
          <Text weight={700}>Kursus per bulan</Text>
          <Text size="sm" color="dimmed">
            {sum} kursus di {year}, menurut bulan mulai kelas
          </Text>
        </Box>
        <Group spacing="sm" noWrap>
          <SegmentedControl size="xs" value={view} onChange={setView} data={[{ value: 'bar', label: 'Batang' }, { value: 'line', label: 'Garis' }]} aria-label="Jenis grafik" />
        <Group spacing={4} noWrap>
          <ActionIcon size="sm" disabled={year <= minYear} onClick={() => setYear(year - 1)} aria-label="Tahun sebelumnya">
            <IconChevronLeft size={16} />
          </ActionIcon>
          <Text size="sm" weight={600}>
            {year}
          </Text>
          <ActionIcon size="sm" disabled={year >= maxYear} onClick={() => setYear(year + 1)} aria-label="Tahun berikutnya">
            <IconChevronRight size={16} />
          </ActionIcon>
        </Group>
        </Group>
      </Group>
      {view === 'line' && (
        <Box sx={{ flex: 1 }}>
          <LineChart
            labels={MONTHS}
            highlight={now}
            height={230}
            format={(v) => (Number.isInteger(v) ? v : v.toFixed(1).replace('.', ','))}
            series={[
              { key: 'total', label: 'Semua status', color: '#101828', values: totals, dashed: true },
              ...MONTH_STATUS.filter((g) => rows.some((r) => r[g.key])).map((g) => ({ key: g.key, label: g.label, color: g.color, values: rows.map((r) => r[g.key]) })),
            ]}
          />
        </Box>
      )}
      {view === 'bar' && (
      <>
      <Group spacing={12} mb="md">
        {MONTH_STATUS.map((g) => (
          <Group key={g.key} spacing={6} noWrap>
            <Box sx={{ width: 10, height: 10, borderRadius: 3, background: g.color }} />
            <Text size="xs" color="dimmed">
              {g.label}
            </Text>
          </Group>
        ))}
      </Group>
      {/* Grafik mengisi tinggi kartu, setinggi kartu donat di sebelahnya. */}
      <Group spacing={6} align="flex-end" noWrap sx={{ flex: 1, minHeight: 180 }}>
        {rows.map((r, i) => (
          <Tooltip
            key={i}
            withArrow
            disabled={!totals[i]}
            label={
              <Stack spacing={2}>
                <Text size="xs" weight={700}>
                  {MONTHS[i]} {year} · {totals[i]} kursus
                </Text>
                {MONTH_STATUS.filter((g) => r[g.key]).map((g) => (
                  <Group key={g.key} spacing={6} noWrap>
                    <Box sx={{ width: 8, height: 8, borderRadius: 2, background: g.color }} />
                    <Text size="xs">
                      {g.label}: {r[g.key]}
                    </Text>
                  </Group>
                ))}
              </Stack>
            }
          >
            <Stack spacing={4} align="center" sx={{ flex: 1, flexGrow: '1 !important', height: '100%', justifyContent: 'flex-end' }}>
              {totals[i] > 0 && (
                <Text size="xs" weight={600}>
                  {totals[i]}
                </Text>
              )}
              <Box
                sx={{
                  width: '100%',
                  maxWidth: 36,
                  height: totals[i] ? `calc(${(totals[i] / max) * 100}% - 44px)` : 2,
                  minHeight: 2,
                  borderRadius: 6,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  background: '#EEF2F6',
                }}
              >
                {MONTH_STATUS.filter((g) => r[g.key]).map((g) => (
                  <Box key={g.key} sx={{ flex: r[g.key], background: g.color }} />
                ))}
              </Box>
              <Text size="xs" color={i === now ? 'dark' : 'dimmed'} weight={i === now ? 700 : 400}>
                {MONTHS[i]}
              </Text>
            </Stack>
          </Tooltip>
        ))}
      </Group>
      </>
      )}
    </>
  );
}

// Warna potongan donat per rumpun; berulang bila rumpun lebih dari delapan.
const RUMPUN_COLORS = ['#0B5FA5', '#12B886', '#F08C00', '#7048E8', '#E64980', '#1098AD', '#74B816', '#C92A2A'];

// Donat jam yang sudah dijalani per rumpun jabatan; keterangan di bawahnya tetap
// menyebut jam dijalani dari total durasi tiap rumpun.
function RumpunDonut({ rows }) {
  const done = rows.reduce((s, [, r]) => s + r.done, 0);
  const total = rows.reduce((s, [, r]) => s + r.total, 0);
  const color = (i) => RUMPUN_COLORS[i % RUMPUN_COLORS.length];
  return (
    <Stack spacing="md" align="center">
      <RingProgress
        size={190}
        thickness={24}
        roundCaps={false}
        sections={done ? rows.map(([, r], i) => ({ value: (r.done / done) * 100, color: color(i) })) : [{ value: 100, color: '#EEF2F6' }]}
        label={
          <Box sx={{ textAlign: 'center' }}>
            <Text weight={800} size="xl" sx={{ lineHeight: 1.1 }}>
              {hours(done)} jam
            </Text>
            <Text size="xs" color="dimmed">
              dari {hours(total)} jam
            </Text>
          </Box>
        }
      />
      <Stack spacing={8} sx={{ width: '100%' }}>
        {rows.map(([name, r], i) => (
          <Group key={name} position="apart" noWrap spacing="sm">
            <Group spacing={8} noWrap sx={{ minWidth: 0 }}>
              <Box sx={{ width: 10, height: 10, borderRadius: 3, background: r.done ? color(i) : '#D0D5DD', flexShrink: 0 }} />
              <Text size="sm" lineClamp={1} color={r.done ? undefined : 'dimmed'}>
                {name}
              </Text>
            </Group>
            <Text size="sm" weight={600} sx={{ flexShrink: 0 }}>
              {hours(r.done)} / {hours(r.total)} jam
            </Text>
          </Group>
        ))}
      </Stack>
    </Stack>
  );
}

function Career({ profile, courses, taken }) {
  const navigate = useNavigate();
  const p = profile.position;
  const items = coursesForPosition(p, courses, taken, 6);
  return (
    <Stack spacing="lg">
      <Paper p="lg" sx={card}>
        <Text size="xs" color="dimmed" weight={600}>
          Jabatan sekarang
        </Text>
        <Text weight={700} size="lg" mt={2}>
          {p.title}
        </Text>
        <Text size="sm" color="dimmed">
          {[p.classLevel && `Kelas jabatan ${p.classLevel}`, p.unit, p.since && `sejak ${formatDate(p.since)}`].filter(Boolean).join(' · ')}
        </Text>
        <Group spacing={6} mt="sm">
          <Badge variant="light" sx={{ textTransform: 'none' }}>
            Rumpun {p.rumpun}
          </Badge>
          <Badge variant="light" color="teal" sx={{ textTransform: 'none' }}>
            Fungsi {p.fungsi}
          </Badge>
        </Group>
      </Paper>

      <PendingSource>{PENDING_SOURCES.career}</PendingSource>

      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Paper p="lg" sx={card}>
          <Text weight={700}>Riwayat jabatan</Text>
          <Text size="sm" color="dimmed" mb="md">
            Dari data jabatan definitif Anda
          </Text>
          <Stack spacing={10}>
            {!profile.positionHistory.length && <Text color="dimmed">Belum ada data riwayat jabatan.</Text>}
            {profile.positionHistory.map((h) => (
              <Box key={h.from}>
                <Text size="sm" weight={600}>
                  {h.title}
                </Text>
                <Text size="xs" color="dimmed">
                  {h.unit} · kelas jabatan {h.classLevel} · {h.type} · {period(h.from, h.to)}
                </Text>
              </Box>
            ))}
          </Stack>
        </Paper>

        <Paper p="lg" sx={card}>
          <Text weight={700}>Kursus untuk jabatan Anda</Text>
          <Text size="sm" color="dimmed" mb="md">
            Kelas dengan fungsi atau rumpun jabatan yang sama
          </Text>
          {items.length ? (
            <Stack spacing={6}>
              {items.map(({ course, note }) => (
                // Judul utuh (2 baris), alasan rekomendasi di bawahnya.
                <Group key={course.id} spacing={8} noWrap align="flex-start" sx={{ cursor: 'pointer' }} onClick={() => navigate(`/belajar/kursus/${course.id}`)}>
                  <IconArrowRight size={14} color="#0B5FA5" style={{ flexShrink: 0, marginTop: 4 }} />
                  <Box sx={{ minWidth: 0, flexGrow: '1 !important' }}>
                    <Text size="sm" color="pelindo.7" weight={500} lineClamp={2}>
                      {course.title}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {note}
                    </Text>
                  </Box>
                </Group>
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed">Belum ada kelas untuk rumpun {p.rumpun} di katalog.</Text>
          )}
        </Paper>
      </SimpleGrid>
    </Stack>
  );
}

function Competencies({ profile, enrollments }) {
  const fromCourses = competenciesFromCourses(enrollments);
  const assessed = profile.competencyAssessments;
  return (
    <Stack spacing="lg">
      <Paper p="lg" sx={card}>
        <Text weight={700}>Kompetensi dari kursus yang Anda selesaikan</Text>
        <Text size="sm" color="dimmed" mb="md">
          Kompetensi yang tercantum di kelas yang sudah selesai
        </Text>
        {fromCourses.length ? (
          <Box sx={{ overflowX: 'auto' }}>
            <Table verticalSpacing="sm" sx={{ minWidth: 480 }}>
              <thead>
                <tr>
                  <th>Kompetensi</th>
                  <th>Dari kursus</th>
                </tr>
              </thead>
              <tbody>
                {fromCourses.map((c) => (
                  <tr key={c.name}>
                    <td>
                      <Text size="sm" weight={600}>
                        {c.name}
                      </Text>
                    </td>
                    <td>
                      <Text size="xs" color="dimmed">
                        {c.courses.join(', ')}
                      </Text>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Box>
        ) : (
          <Text size="sm" color="dimmed">Kompetensi muncul setelah Anda menyelesaikan kelas yang mencantumkan kompetensi.</Text>
        )}
      </Paper>

      <Paper p="lg" sx={card}>
        <Text weight={700}>Hasil asesmen kompetensi</Text>
        <Text size="sm" color="dimmed" mb="md">
          Dari asesmen kompetensi Portaverse
        </Text>
        {assessed.length ? null : <Text size="sm" color="dimmed">Belum ada hasil asesmen kompetensi untuk Anda.</Text>}
      </Paper>

      <PendingSource>{PENDING_SOURCES.skills}</PendingSource>
    </Stack>
  );
}

function Kpi({ profile }) {
  return (
    <Stack spacing="lg">
      <Text size="sm" color="dimmed">
        KPI {profile.kpis.period} dari Portaverse Performance. Target dan realisasi diisi di Performance; LMS hanya menampilkannya.
      </Text>
      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        {profile.kpis.items.map((raw) => {
          const k = kpiStatus(raw);
          return (
            <Paper key={k.key} p="lg" sx={card}>
              <Group position="apart" noWrap align="flex-start">
                <Box>
                  <Text weight={700}>{k.name}</Text>
                  <Text size="sm" color="dimmed">
                    Target {k.polarity === 'MINIMIZE' ? '≤ ' : ''}
                    {String(k.target).replace('.', ',')} {k.unit} · realisasi {String(k.actual).replace('.', ',')} {k.unit}
                  </Text>
                </Box>
                <Badge color={k.met ? 'teal' : 'orange'} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                  {k.met ? 'Tercapai' : 'Belum tercapai'}
                </Badge>
              </Group>
            </Paper>
          );
        })}
      </SimpleGrid>
      <PendingSource>{PENDING_SOURCES.kpiCourses}</PendingSource>
    </Stack>
  );
}

function Cv({ profile, enrollments, certs }) {
  const u = learner();
  const p = profile.position;
  const done = enrollments.filter((e) => e.status === 'COMPLETED');
  const validCerts = certs.filter((c) => !c.verification || c.verification === 'VERIFIED');
  const comps = competenciesFromCourses(enrollments);
  const Section = ({ title, children }) => (
    <Box mt="lg">
      <Text weight={700} size="sm" sx={{ letterSpacing: 1, textTransform: 'uppercase', color: '#0B5FA5' }}>
        {title}
      </Text>
      <Divider mt={4} mb="sm" />
      {children}
    </Box>
  );
  return (
    <Stack spacing="md">
      {/* Saat dicetak, hanya kertas CV yang tampil. */}
      <style>{`@media print { body * { visibility: hidden !important; } #cv-print, #cv-print * { visibility: visible !important; } #cv-print { position: absolute; left: 0; top: 0; width: 100%; border: 0 !important; box-shadow: none !important; } }`}</style>
      <Group position="apart">
        <Text size="sm" color="dimmed">
          Disusun otomatis dari data jabatan, pendidikan, kursus, dan sertifikat Anda.
        </Text>
        <Button leftIcon={<IconPrinter size={16} />} onClick={() => window.print()}>
          Unduh PDF
        </Button>
      </Group>
      <Paper id="cv-print" p={40} sx={{ ...card, maxWidth: 820, '@media (max-width: 768px)': { padding: 20 } }}>
        <Text weight={800} sx={{ fontSize: 26 }}>
          {u.name}
        </Text>
        <Text>
          {p.title} · {p.unit}
        </Text>
        <Text size="sm" color="dimmed">
          NIPP {u.nipp} · bergabung {formatDate(profile.joinedAt)} · rumpun {p.rumpun}
        </Text>

        <Section title="Riwayat jabatan">
          <Stack spacing={6}>
            {profile.positionHistory.map((h) => (
              <Group key={h.from} position="apart" noWrap>
                <Text size="sm">
                  <b>{h.title}</b> · {h.unit}
                </Text>
                <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                  {period(h.from, h.to)}
                </Text>
              </Group>
            ))}
          </Stack>
        </Section>

        <Section title="Pendidikan">
          <Stack spacing={6}>
            {profile.education.map((ed) => (
              <Text key={ed.level + ed.major} size="sm">
                <b>{ed.level}</b> {ed.major}
              </Text>
            ))}
          </Stack>
        </Section>

        <Section title="Pelatihan yang diselesaikan">
          {done.length ? (
            <Stack spacing={6}>
              {done.map((e) => (
                <Group key={e.id} position="apart" noWrap>
                  <Text size="sm">
                    <b>{e.course.title}</b> · {e.course.vendorName || e.course.organizer || 'Portaverse Learning'}
                  </Text>
                  <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                    {formatDate(e.completedAt)}
                    {e.progress?.postTest ? ` · nilai ${e.progress.postTest.score}` : ''}
                  </Text>
                </Group>
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed">Belum ada.</Text>
          )}
        </Section>

        {comps.length > 0 && (
          <Section title="Kompetensi dari pelatihan">
            <Text size="sm">{comps.map((c) => c.name).join(', ')}</Text>
          </Section>
        )}

        <Section title="Sertifikat">
          {validCerts.length ? (
            <Stack spacing={6}>
              {validCerts.map((c) => (
                <Group key={c.id} position="apart" noWrap>
                  <Text size="sm">
                    {c.title}
                    {c.kind ? <Text span color="dimmed"> · {c.kind}</Text> : null}
                  </Text>
                  <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                    {formatDate(c.issuedAt)}
                    {c.expiresAt ? ` · berlaku s.d. ${formatDate(c.expiresAt)}` : ''}
                  </Text>
                </Group>
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed">Belum ada.</Text>
          )}
        </Section>
      </Paper>
    </Stack>
  );
}

// Tab Sertifikat (catatan user 2026-12-08): daftar kartu sertifikat diganti riwayat
// kursus semua tahun. Sertifikat tampil di baris kursusnya; pelatihan luar LMS
// (Klaim Learning Hour) dan SAP menjadi baris sendiri. Kartu ringkasan menyaring baris.
function CertificateHistory({ enrollments, courses, assignments, certs }) {
  const user = useCurrentUser();
  // Notifikasi klaim Learning Hour dan sertifikat membuka detailnya lewat ?sertifikat=.
  const [params, setParams] = useSearchParams();
  const fromNotif = params.get('sertifikat');
  const closeNotif = () => {
    const next = new URLSearchParams(params);
    next.delete('sertifikat');
    setParams(next, { replace: true });
  };
  const [stat, setStat] = useState('ALL');
  const [addOpen, setAddOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const active = CERT_STATS.find((x) => x.key === stat);
  return (
    <Stack spacing="lg">
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
        {CERT_STATS.map((s) => (
          <CertStatCard key={s.key} s={s} value={certs.filter(s.match).length} active={stat === s.key} onClick={() => setStat(s.key)} />
        ))}
      </SimpleGrid>
      <CourseHistory
        enrollments={enrollments}
        courses={courses}
        assignments={assignments}
        certs={certs}
        yearOnly={false}
        certMatch={stat === 'ALL' ? null : active.match}
        subtitle={`Semua kursus dan pelatihan Anda beserta sertifikatnya${stat === 'ALL' ? '' : ` · hanya yang punya sertifikat ${active.label.toLowerCase()}`}. Klik sertifikat untuk melihatnya.`}
        actions={
          // Dua tombol digabung menjadi satu menu (catatan user 2026-12-09).
          <Menu position="bottom-start" withinPortal width={320}>
            <Menu.Target>
              <Button size="xs" leftIcon={<IconCirclePlus size={14} />} rightIcon={<IconChevronDown size={14} />}>
                Tambah sertifikat
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item icon={<IconCirclePlus size={18} />} onClick={() => setAddOpen(true)}>
                <Text size="sm" weight={600}>
                  Klaim Learning Hour
                </Text>
                <Text size="xs" color="dimmed">
                  Kursus atau pelatihan di luar Portaverse beserta sertifikatnya
                </Text>
              </Menu.Item>
              <Menu.Item icon={<IconCloudUpload size={18} />} onClick={() => setUploadOpen(true)}>
                <Text size="sm" weight={600}>
                  Unggah sertifikat keahlian
                </Text>
                <Text size="xs" color="dimmed">
                  Sertifikat BNSP/LSP dari kelas Portaverse yang Anda ikuti
                </Text>
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        }
      />
      <AddExternalModal opened={addOpen} onClose={() => setAddOpen(false)} userId={user?.id} />
      <UploadCertificateModal opened={uploadOpen} onClose={() => setUploadOpen(false)} selfOnly />
      <CertDetailModal id={certs.some((c) => c.id === fromNotif) ? fromNotif : null} onClose={closeNotif} />
    </Stack>
  );
}

export default function MyGrowth() {
  const [params, setParams] = useSearchParams();
  // Tab lama "Kursus untuk Anda" kini ada di Kompetensi.
  // Tautan lama (Kursus untuk Anda, Jabatan, Kompetensi) diarahkan ke tab kategori kursus.
  const OLD = { 'untuk-anda': 'mandatori', kompetensi: 'mandatori', karier: 'rekomendasi' };
  const asked = OLD[params.get('tab')] || params.get('tab');
  const tab = TABS.some((t) => t.value === asked) ? asked : 'dashboard';
  const ach = useAchievements();
  const enr = useMyEnrollments();
  const growth = useGrowthProfile();
  const courses = useLearnerCourses();
  const certs = useMyCertificates();
  const catalog = useHomeCatalog();
  const wallets = useWallets();
  useHashScroll(!wallets.isLoading && !!ach.data && !!enr.data && !!growth.data && !!courses.data && !!certs.data);
  if (ach.isLoading || enr.isLoading || growth.isLoading || courses.isLoading || certs.isLoading || catalog.isLoading) return <PageLoader />;

  const profile = growth.data;
  const enrollments = enr.data.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));
  const taken = takenIds(enr.data);

  return (
    <Container size={1440}>
      <Group position="apart" align="flex-end" mb="md" spacing="sm">
        <Box>
          <Text weight={700} sx={{ fontSize: 28 }}>
            Pengembangan saya
          </Text>
          <Text color="dimmed">Hasil belajar, kursus mandatori, fundamental, rekomendasi, general, dan sertifikat Anda di satu tempat.</Text>
        </Box>
        <Badge size="lg" radius="sm" variant="light" leftSection={<IconBriefcase size={14} />} sx={{ textTransform: 'none' }}>
          {profile.position.title} · rumpun {profile.position.rumpun}
        </Badge>
      </Group>

      <Box mb="lg" sx={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
          <SegmentTabs value={tab} onChange={(v) => setParams(v === 'dashboard' ? {} : { tab: v })} items={TABS} />
        </Box>
        {tab === 'dashboard' && <DataDownload title="Pengembangan saya" datasets={learnerDatasets({ enrollments: enr.data || [], wallets: wallets.data, certs: certs.data || [], catalog: catalog.data })} />}
      </Box>

      {tab === 'dashboard' && <Summary ach={ach.data} enrollments={enrollments} allEnrollments={enr.data} profile={profile} certs={certs.data || []} catalog={catalog.data} wallets={wallets.data} courses={courses.data} />}
      {tab === 'dashboard' && <MyEval3Card />}
      {tab === 'karier' && <Career profile={profile} courses={courses.data} taken={taken} />}
      {tab === 'kompetensi' && <Competencies profile={profile} enrollments={enrollments} />}
      {['mandatori', 'fundamental', 'rekomendasi', 'general'].includes(tab) && <CoursesForYou key={tab} group={tab} catalog={catalog.data} enrollments={enrollments} courses={courses.data || []} ownRumpun={profile.position.rumpun} />}
      {tab === 'kpi' && <Kpi profile={profile} />}
      {tab === 'sertifikat' && <CertificateHistory enrollments={enrollments} courses={courses.data || []} assignments={catalog.data?.assignment || []} certs={certs.data || []} />}
      {tab === 'cv' && <Cv profile={profile} enrollments={enrollments} certs={certs.data || []} />}
      {!enrollments.length && tab === 'dashboard' && <EmptyState title="Mulai kursus pertama Anda" body="Perkembangan Anda akan tampil di sini." />}
    </Container>
  );
}
