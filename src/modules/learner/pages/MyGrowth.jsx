// Pengembangan Saya (catatan user 2026-11-18): menu Sertifikat digabung dengan
// analitik pengembangan diri. Catatan user 2026-11-19: hanya data yang ada di
// Portaverse. Jalur karier, level keahlian, dan kursus per KPI belum punya
// sumber data, jadi ditampilkan sebagai catatan, bukan perkiraan.
import { Badge, Box, Button, Container, Divider, Group, Paper, Progress, SimpleGrid, Stack, Table, Tabs, Text, ThemeIcon, Tooltip, UnstyledButton } from '@mantine/core';
import { IconAlertCircle, IconArrowRight, IconBriefcase, IconCertificate, IconCheck, IconChevronRight, IconClock, IconPrinter, IconTrendingUp, IconWallet } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { learner } from '@/data/learner';
import { ENROLLMENT_STATUS } from '@/data/rules';
import { PENDING_SOURCES } from '@/data/growthApi';
import useHashScroll from '@/components/useHashScroll';
import { useAchievements, useGrowthProfile, useHomeCatalog, useLearnerCourses, useMyCertificates, useMyEnrollments, useWallets } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';
import MyEval3Card from '@/modules/eval3/MyEval3Card';
import MyCertificates from '@/modules/certificate/MyCertificates';
import PendingSource from '../components/PendingSource';
import WalletPanel from '../components/WalletPanel';
import CoursesForYou from '../components/CoursesForYou';
import CourseHistory from '../components/CourseHistory';
import IwExpiryAlert from '../components/IwExpiryAlert';
import { iwExpiryWarning } from '@/data/iwPolicy';
import { MONTHS, competenciesFromCourses, coursesForPosition, kpiStatus, lhByMonth, takenIds, testGains } from '../growth';

const TABS = [
  { value: 'dashboard', label: 'Dashboard' },
  { value: 'untuk-anda', label: 'Kursus untuk Anda' },
  { value: 'karier', label: 'Jabatan' },
  { value: 'kompetensi', label: 'Kompetensi' },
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

function Summary({ ach, enrollments, profile, certs, catalog, wallets, courses }) {
  const navigate = useNavigate();
  const toTab = (tab) => navigate(`/belajar/perkembangan?tab=${tab}`);
  const months = lhByMonth(enrollments, certs);
  const max = Math.max(...months, 1);
  const gains = testGains(enrollments);
  const avgGain = gains.length ? Math.round(gains.reduce((s, g) => s + g.post - g.pre, 0) / gains.length) : null;
  const done = enrollments.filter((e) => e.status === 'COMPLETED');
  const activeCerts = certs.filter((c) => c.status === 'ACTIVE' || c.status === 'EXPIRING').length;
  const now = dayjs().month();
  const history = enrollments.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));
  const walletBalance = wallets?.wallets?.personal?.balance;
  const scrollToWallet = () => document.getElementById('individual-wallet')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  // LH per rumpun jabatan (kategori kursus) dari kursus yang diikuti.
  const byRumpun = Object.entries({
    ...history.reduce((acc, e) => {
      const key = e.course.category || 'Lainnya';
      acc[key] = (acc[key] || 0) + (e.learningSeconds || 0);
      return acc;
    }, {}),
    ...(ach.externalSeconds ? { 'Sertifikat luar LMS': ach.externalSeconds } : {}),
  })
    .filter(([, sec]) => sec > 0)
    .sort((a, b) => b[1] - a[1]);
  const maxRumpun = Math.max(1, ...byRumpun.map(([, s]) => s));

  // Perlu perhatian: wajib belum selesai, sertifikat segera kadaluarsa,
  // pendaftaran menunggu, top up menunggu.
  const takenStatus = Object.fromEntries(history.map((e) => [e.courseId, e.status]));
  const attention = [
    ...(catalog?.assignment || [])
      .filter((r) => takenStatus[r.course.id] !== 'COMPLETED')
      .map((r) => ({ key: `a-${r.course.id}`, tag: 'Wajib', color: 'orange', title: r.course.title, note: r.note, to: `/belajar/kursus/${r.course.id}` })),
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
      <SimpleGrid cols={5} spacing="sm" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'sm', cols: 2 }]}>
        <Tile icon={IconClock} tone="blue" label="Jam belajar tahun ini" value={`${hours(ach.totalSeconds)} jam`} hint={`${dayjs().year()}, kursus dan sertifikat disetujui`} />
        <Tile icon={IconCheck} tone="teal" label="Kursus selesai" value={done.length} hint={`${history.length - done.length} sedang/menunggu`} />
        <Tile icon={IconTrendingUp} tone="violet" label="Peningkatan nilai" value={avgGain == null ? '-' : `+${avgGain} poin`} hint="Rata-rata pre-test ke post-test" />
        <Tile icon={IconCertificate} tone="orange" label="Sertifikat berlaku" value={activeCerts} hint={`${certs.length} seluruhnya · lihat`} onClick={() => toTab('sertifikat')} />
        <Tile icon={IconWallet} tone="navy" label="Individual Wallet" value={walletBalance == null ? '-' : rupiah(walletBalance)} hint="Saldo · lihat riwayat" onClick={scrollToWallet} />
      </SimpleGrid>

      <Attention items={attention} />

      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
      <Paper p="lg" sx={{ ...card, gridColumn: 'span 2', '@media (max-width: 992px)': { gridColumn: 'auto' } }}>
        <Group position="apart" mb="xs">
          <Box>
            <Text weight={700}>Jam belajar per bulan</Text>
            <Text size="sm" color="dimmed">
              {dayjs().year()} · total {hours(ach.totalSeconds)} jam
            </Text>
          </Box>
        </Group>
        <Box mb="md" />
        <Group spacing={6} align="flex-end" noWrap sx={{ height: 160 }}>
          {months.map((s, i) => (
            <Tooltip key={i} label={`${MONTHS[i]}: ${hours(s)} jam`} withArrow>
              <Stack spacing={4} align="center" sx={{ flex: 1, flexGrow: '1 !important', height: '100%', justifyContent: 'flex-end' }}>
                <Box sx={{ width: '100%', maxWidth: 36, height: `${Math.max(2, (s / max) * 120)}px`, borderRadius: 6, background: s ? (i === now ? '#0B5FA5' : '#7FB3DD') : '#EEF2F6' }} />
                <Text size="xs" color={i === now ? 'dark' : 'dimmed'} weight={i === now ? 700 : 400}>
                  {MONTHS[i]}
                </Text>
              </Stack>
            </Tooltip>
          ))}
        </Group>
      </Paper>

      <Paper p="lg" sx={card}>
        <Text weight={700}>Jam belajar per rumpun jabatan</Text>
        <Text size="sm" color="dimmed" mb="md">
          Dari kursus yang Anda ikuti dan sertifikat yang disetujui
        </Text>
        {byRumpun.length ? (
          <Stack spacing="sm">
            {byRumpun.map(([name, sec]) => (
              <Box key={name}>
                <Group position="apart" noWrap>
                  <Text size="sm" lineClamp={1}>
                    {name}
                  </Text>
                  <Text size="sm" weight={600} sx={{ flexShrink: 0 }}>
                    {hours(sec)} jam
                  </Text>
                </Group>
                <Progress value={(sec / maxRumpun) * 100} mt={4} sx={{ flex: 1, flexGrow: '1 !important' }} />
              </Box>
            ))}
          </Stack>
        ) : (
          <Text size="sm" color="dimmed">Belum ada jam belajar.</Text>
        )}
      </Paper>
      </SimpleGrid>

      <SimpleGrid cols={1} spacing="lg">
        <Paper p="lg" sx={card}>
          <Text weight={700}>Hasil tes</Text>
          <Text size="sm" color="dimmed" mb="md">
            Perbandingan nilai sebelum dan sesudah belajar
          </Text>
          {gains.length ? (
            <Stack spacing="md">
              {gains.map((g) => (
                <Box key={g.id}>
                  <Group position="apart" noWrap>
                    <Text size="sm" weight={600} lineClamp={1}>
                      {g.title}
                    </Text>
                    <Badge color={g.post >= g.pre ? 'teal' : 'red'} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                      {g.post >= g.pre ? '+' : ''}
                      {g.post - g.pre} poin
                    </Badge>
                  </Group>
                  <Group spacing={8} mt={6} noWrap>
                    <Text size="xs" color="dimmed" sx={{ width: 64 }}>
                      Pre-test
                    </Text>
                    <Progress value={g.pre} color="gray" sx={{ flex: 1, flexGrow: '1 !important' }} />
                    <Text size="xs" sx={{ width: 28 }}>
                      {g.pre}
                    </Text>
                  </Group>
                  <Group spacing={8} mt={4} noWrap>
                    <Text size="xs" color="dimmed" sx={{ width: 64 }}>
                      Post-test
                    </Text>
                    <Progress value={g.post} color="teal" sx={{ flex: 1, flexGrow: '1 !important' }} />
                    <Text size="xs" sx={{ width: 28 }}>
                      {g.post}
                    </Text>
                  </Group>
                </Box>
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed">Hasil muncul setelah Anda menyelesaikan pre-test dan post-test sebuah kelas.</Text>
          )}
        </Paper>

      </SimpleGrid>

      <CourseHistory enrollments={enrollments} courses={courses || []} assignments={catalog?.assignment || []} />

      <WalletPanel />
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

export default function MyGrowth() {
  const [params, setParams] = useSearchParams();
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'dashboard';
  const ach = useAchievements();
  const enr = useMyEnrollments();
  const growth = useGrowthProfile();
  const courses = useLearnerCourses();
  const certs = useMyCertificates();
  const catalog = useHomeCatalog();
  const wallets = useWallets();
  useHashScroll(!wallets.isLoading && !!ach.data && !!enr.data && !!growth.data && !!courses.data && !!certs.data);
  if (ach.isLoading || enr.isLoading || growth.isLoading || courses.isLoading || certs.isLoading) return <PageLoader />;

  const profile = growth.data;
  const enrollments = enr.data.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));
  const taken = takenIds(enr.data);

  return (
    <Container size={1280}>
      <Group position="apart" align="flex-end" mb="md" spacing="sm">
        <Box>
          <Text weight={700} sx={{ fontSize: 28 }}>
            Pengembangan saya
          </Text>
          <Text color="dimmed">Hasil belajar, kursus wajib, jabatan, kompetensi, dan sertifikat Anda di satu tempat.</Text>
        </Box>
        <Badge size="lg" radius="sm" variant="light" leftSection={<IconBriefcase size={14} />} sx={{ textTransform: 'none' }}>
          {profile.position.title} · rumpun {profile.position.rumpun}
        </Badge>
      </Group>

      <Tabs value={tab} onTabChange={(v) => setParams(v === 'dashboard' ? {} : { tab: v })} mb="lg">
        <Tabs.List sx={{ flexWrap: 'nowrap', overflowX: 'auto' }}>
          {TABS.map((t) => (
            <Tabs.Tab key={t.value} value={t.value}>
              {t.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>

      {tab === 'dashboard' && <Summary ach={ach.data} enrollments={enrollments} profile={profile} certs={certs.data || []} catalog={catalog.data} wallets={wallets.data} courses={courses.data} />}
      {tab === 'dashboard' && <MyEval3Card />}
      {tab === 'untuk-anda' && <CoursesForYou catalog={catalog.data} enrollments={enrollments} />}
      {tab === 'karier' && <Career profile={profile} courses={courses.data} taken={taken} />}
      {tab === 'kompetensi' && <Competencies profile={profile} enrollments={enrollments} />}
      {tab === 'kpi' && <Kpi profile={profile} />}
      {tab === 'sertifikat' && <MyCertificates />}
      {tab === 'cv' && <Cv profile={profile} enrollments={enrollments} certs={certs.data || []} />}
      {!enrollments.length && tab === 'dashboard' && <EmptyState title="Mulai kursus pertama Anda" body="Perkembangan Anda akan tampil di sini." />}
    </Container>
  );
}
