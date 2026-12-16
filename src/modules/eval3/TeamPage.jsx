// Tim Saya (atasan): dashboard perkembangan bawahan, Evaluasi Level 3, izin perjalanan
// dinas, dan daftar bawahan. Dashboard jadi tab pertama (catatan user 2026-12-08).
import { useState } from 'react';
import { Badge, Box, Button, Container, Group, Modal, Select, SimpleGrid, Table, Text, TextInput } from '@mantine/core';
import dayjs from 'dayjs';
import PeriodPicker from '@/components/PeriodPicker';
import { IconAlertTriangle, IconCalendarEvent, IconCircleCheck, IconClipboardCheck, IconSearch, IconUsers } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import MembersTab from '@/modules/travel/MembersTab';
import TravelTab from '@/modules/travel/TravelTab';
import { STACKED } from '@/modules/travel/stacked';
import { useTeamEnrollments, useTeamTopups, useTeamEval3, useTeamRoleRequests, useTeamTravel } from '@/data/hooks';
import { EVAL3_STATUS } from '@/data/eval3Data';
import { formatDate, formatDateTime } from '@/data/format';
import SortHead, { sortRows, useSort } from '@/components/SortHead';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import Eval3Answers from './Eval3Answers';
import TeamDashboard from './TeamDashboard';
import TeamRoleTab from './TeamRoleTab';
import TeamEnrollTab from './TeamEnrollTab';
import TeamTopupTab from './TeamTopupTab';

const ORDER = { LATE: 0, OPEN: 1, UPCOMING: 2, WAITING: 3, DONE: 4 };
const CARDS = [
  ['OPEN', 'Perlu dinilai', 'yellow', IconClipboardCheck],
  ['LATE', 'Terlambat', 'red', IconAlertTriangle],
  ['UPCOMING', 'Akan datang', 'blue', IconCalendarEvent],
  ['DONE', 'Selesai', 'teal', IconCircleCheck],
];
const when = (r) =>
  r.status === 'DONE' ? `Dinilai ${formatDateTime(r.at)}` : r.status === 'UPCOMING' ? `Dibuka ${formatDate(r.openAt)}` : r.status === 'WAITING' ? 'Dibuka setelah bawahan menyelesaikan kelas' : `Dibuka ${formatDate(r.openAt)} · sebaiknya sebelum ${formatDate(r.lateAt)}`;

const byUrgency = (a, b) => ORDER[a.status] - ORDER[b.status] || String(a.openAt).localeCompare(String(b.openAt));
const COLUMNS = [
  ['person', 'Bawahan', (r) => r.person.name],
  ['course', 'Kursus dan kelas', (r) => r.courseTitle],
  ['stage', 'Tahap', (r) => (r.status === 'WAITING' ? null : r.stage)],
  ['status', 'Status', (r) => ORDER[r.status]],
  ['when', 'Jadwal', (r) => r.at || r.openAt],
];
function EvalTab() {
  const navigate = useNavigate();
  const { data = [], isLoading } = useTeamEval3();
  const [status, setStatus] = useState(null);
  const [q, setQ] = useState('');
  const [stage, setStage] = useState(null);
  const [range, setRange] = useState([null, null]);
  const [view, setView] = useState(null);
  const [sort, toggleSort] = useSort();
  if (isLoading) return <PageLoader />;
  const count = (s) => data.filter((r) => r.status === s).length;
  const maxStage = Math.max(0, ...data.map((r) => r.stages || 0));
  const stageOptions = Array.from({ length: maxStage }, (_, i) => ({ value: String(i + 1), label: `Tahap ${i + 1}` }));
  // Tahap yang menunggu kelas selesai cukup ditampilkan sekali per peserta.
  const list = sortRows(data
    .filter((r) => r.status !== 'WAITING' || r.stage === 1)
    .filter((r) => (!status || r.status === status) && (!q || `${r.person.name} ${r.person.nipp} ${r.courseTitle}`.toLowerCase().includes(q.toLowerCase())))
    // Tahap: baris "Belum selesai kelas" belum punya tahap berjalan, jadi tidak ikut.
    .filter((r) => !stage || (r.status !== 'WAITING' && r.stage === Number(stage)))
    // Periode jadwal: jendela penilaian (dibuka s.d. batas) beririsan dengan rentang.
    .filter((r) => !range[0] || (r.openAt && !dayjs(r.openAt).isAfter(range[1], 'day') && !dayjs(r.lateAt || r.openAt).isBefore(range[0], 'day')))
    .sort(byUrgency), COLUMNS, sort, byUrgency);
  return (
    <>
      <SimpleGrid cols={4} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        {CARDS.map(([key, label, color, Icon]) => (
          <StatCard key={key} label={label} value={count(key)} color={color} icon={<Icon size={20} />} foot={status === key ? 'Sedang disaring' : 'Klik untuk menyaring'} onClick={() => setStatus(status === key ? null : key)} />
        ))}
      </SimpleGrid>
      <Surface p={0}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau kursus" aria-label="Cari bawahan" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
          <Select
            aria-label="Status"
            placeholder="Semua status"
            clearable
            value={status}
            onChange={setStatus}
            data={Object.entries(EVAL3_STATUS).map(([value, s]) => ({ value, label: s.label }))}
            sx={{ width: 190, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
          <Select
            aria-label="Tahap"
            placeholder="Semua tahap"
            clearable
            value={stage}
            onChange={setStage}
            data={stageOptions}
            sx={{ width: 160, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
          <PeriodPicker aria-label="Periode jadwal" placeholder="Semua periode jadwal" value={range} onChange={setRange} clearable sx={{ width: 250, '@media (max-width: 576px)': { width: '100%' } }} />
          {(status || stage || range[0] || q) && (
            <Button
              variant="subtle"
              onClick={() => {
                setStatus(null);
                setStage(null);
                setRange([null, null]);
                setQ('');
              }}
            >
              Hapus filter
            </Button>
          )}
        </Group>
        <Table verticalSpacing={14} horizontalSpacing={16} highlightOnHover sx={STACKED}>
          <thead>
            <tr>
              <SortHead columns={COLUMNS} sort={sort} onToggle={toggleSort} />
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => {
              const s = EVAL3_STATUS[r.status];
              const fill = ['OPEN', 'LATE'].includes(r.status);
              return (
                <tr key={r.id}>
                  <td>
                    <Text weight={700}>{r.person.name}</Text>
                    <Text size="xs" color="dimmed">
                      {r.person.nipp} · {r.person.org}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.courseTitle}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {r.className}
                    </Text>
                  </td>
                  <td>{r.status === 'WAITING' ? `${r.stages} tahap` : `Tahap ${r.stage} dari ${r.stages}`}</td>
                  <td>
                    <Badge color={s.color} variant="light" sx={{ textTransform: 'none' }}>
                      {s.label}
                    </Badge>
                    {r.hasDraft && (
                      <Badge ml={6} color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                        Draft
                      </Badge>
                    )}
                  </td>
                  <td>
                    <Text size="sm" color="dimmed">
                      {when(r)}
                    </Text>
                  </td>
                  <td>
                    {fill && (
                      <Button size="sm" onClick={() => navigate(`/tim/nilai/${r.id}`)} aria-label={`Nilai ${r.person.name} tahap ${r.stage}`}>
                        {r.hasDraft ? 'Lanjutkan' : 'Nilai'}
                      </Button>
                    )}
                    {r.status === 'DONE' && (
                      <Button size="sm" variant="default" onClick={() => setView(r)} aria-label={`Lihat penilaian ${r.person.name} tahap ${r.stage}`}>
                        Lihat ({r.score ?? '-'})
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        {!list.length && <EmptyState icon={<IconUsers size={26} />} title="Tidak ada penilaian" body="Bawahan yang mengikuti kelas dengan Evaluasi Level 3 akan tampil di sini." />}
      </Surface>
      <Text size="xs" color="dimmed" mt="sm">
        Prototype: hubungan atasan dan bawahan adalah data contoh. Di sistem asli diambil dari struktur organisasi.
      </Text>
      <Modal opened={!!view} onClose={() => setView(null)} size={720} centered title={<Text weight={700}>Penilaian tahap {view?.stage}</Text>}>
        {view && <Eval3Answers row={view} showNote />}
      </Modal>
    </>
  );
}

// Catatan user 2026-12-03: tab SPPD dan Permintaan role disembunyikan dulu.
const HIDDEN = ['sppd', 'role'];
const TABS = ['dashboard', 'evaluasi', 'pendaftaran', 'topup', 'sppd', 'role', 'bawahan'].filter((t) => !HIDDEN.includes(t));

export default function TeamPage() {
  const [params, setParams] = useSearchParams();
  const evals = useTeamEval3();
  const trips = useTeamTravel();
  const roles = useTeamRoleRequests();
  const enrolls = useTeamEnrollments();
  const topups = useTeamTopups();
  const tab = TABS.includes(params.get('tab')) ? params.get('tab') : 'dashboard';
  const setTab = (v) => setParams(v === 'dashboard' ? {} : { tab: v }, { replace: true });
  const todo = (evals.data || []).filter((r) => ['OPEN', 'LATE'].includes(r.status)).length;
  const waiting = (trips.data || []).filter((r) => r.status === 'WAITING').length;
  const roleWaiting = (roles.data || []).filter((r) => r.status === 'WAITING' && r.currentStep === 'ATASAN').length;
  return (
    <Container size={1440}>
      <PageHeader title="Tim Saya" subtitle="Penilaian hasil pelatihan dan perkembangan bawahan Anda" />
      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'dashboard', label: 'Dashboard' },
            { value: 'evaluasi', label: 'Evaluasi Level 3', count: todo || undefined },
            { value: 'pendaftaran', label: 'Pendaftaran kelas', count: (enrolls.data || []).length || undefined },
            { value: 'topup', label: 'Top up wallet', count: (topups.data || []).length || undefined },
            { value: 'sppd', label: 'SPPD', count: waiting || undefined },
            { value: 'role', label: 'Permintaan role', count: roleWaiting || undefined },
            { value: 'bawahan', label: 'Bawahan' },
          ].filter((t) => TABS.includes(t.value))}
        />
      </Box>
      {tab === 'dashboard' && <TeamDashboard onTab={setTab} />}
      {tab === 'evaluasi' && <EvalTab />}
      {tab === 'pendaftaran' && <TeamEnrollTab />}
      {tab === 'topup' && <TeamTopupTab />}
      {tab === 'sppd' && <TravelTab />}
      {tab === 'role' && <TeamRoleTab />}
      {tab === 'bawahan' && <MembersTab onTab={setTab} showTravel={TABS.includes('sppd')} />}
    </Container>
  );
}
