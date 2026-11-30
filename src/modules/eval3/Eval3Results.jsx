// Hasil Evaluasi Level 3 satu kelas (Admin dan Vendor). Catatan atasan hanya sampai ke Admin.
import { useState } from 'react';
import { Alert, Badge, Box, Button, Group, Modal, Pagination, Progress, Select, SimpleGrid, Stack, Table, Text, TextInput } from '@mantine/core';
import { IconClipboardCheck, IconDownload, IconSearch } from '@tabler/icons-react';
import { useClassEval3, useScope, useTrainerClassEval3 } from '@/data/hooks';
import { EVAL3_STATUS, eval3ScheduleText } from '@/data/eval3Data';
import { entityName } from '@/data/rules';
import { formatDate, formatDateTime } from '@/data/format';
import { downloadXls } from '@/components/download';
import SortHead, { sortRows, useSort } from '@/components/SortHead';
import { EmptyState, PageLoader, StatCard, Surface } from '@/components/ui';
import Eval3Answers from './Eval3Answers';

const PAGE = 20;
const STATUS_ORDER = ['LATE', 'OPEN', 'UPCOMING', 'WAITING', 'DONE'];
// Nilai untuk mengurutkan; null selalu di bawah.
const COLUMNS = [
  ['person', 'Peserta', (r) => r.person.name],
  ['company', 'Company', (r) => entityName(r.person.entityId)],
  ['supervisor', 'Atasan', (r) => r.supervisor?.name || null],
  ['stage', 'Tahap', (r) => r.stage],
  ['status', 'Status', (r) => STATUS_ORDER.indexOf(r.status)],
  ['score', 'Skor', (r) => r.score],
];
const tie = (x, y) => x.person.name.localeCompare(y.person.name, 'id') || x.stage - y.stage;

// trainerId: dibuka dari Manajemen Trainer (akses lewat trainer kelas, termasuk Subcon).
export default function Eval3Results({ classId, trainerId }) {
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const byClass = useClassEval3(trainerId ? null : classId);
  const byTrainer = useTrainerClassEval3(trainerId, trainerId ? classId : null);
  const { data, isLoading } = trainerId ? byTrainer : byClass;
  const [status, setStatus] = useState(null);
  const [q, setQ] = useState('');
  const [view, setView] = useState(null);
  const [page, setPage] = useState(1);
  const [company, setCompany] = useState(null);
  const [stage, setStage] = useState(null);
  const [sort, toggleSort] = useSort();
  // Saringan berubah: kembali ke halaman pertama.
  const change = (set) => (v) => {
    set(v);
    setPage(1);
  };
  if (isLoading) return <PageLoader />;
  if (!data?.enabled) return <EmptyState icon={<IconClipboardCheck size={26} />} title="Kelas ini tidak memakai Evaluasi Level 3" />;
  const s = data.summary;
  const rows = sortRows(
    data.rows.filter(
      (r) =>
        (!status || r.status === status) &&
        (!company || r.person.entityId === company) &&
        (!stage || r.stage === Number(stage)) &&
        (!q || `${r.person.name} ${r.person.nipp} ${r.supervisor?.name || ''}`.toLowerCase().includes(q.toLowerCase())),
    ),
    COLUMNS,
    sort,
    tie,
  );
  const companies = [...new Set(data.rows.map((r) => r.person.entityId))].map((value) => ({ value, label: entityName(value) })).sort((a, b) => a.label.localeCompare(b.label, 'id'));
  const filtered = status || company || stage || q;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const now = Math.min(page, pages);
  const download = () =>
    downloadXls(
      ['Peserta', 'NIPP', 'Company', 'Unit', 'Atasan', 'Tahap', 'Status', 'Dibuka', 'Dinilai', 'Pre-test', 'Post-test', ...data.questions.map((x) => x.text), 'Skor (0-100)', ...(admin ? ['Catatan atasan'] : [])],
      rows.map((r) => [r.person.name, r.person.nipp, entityName(r.person.entityId), r.person.org, r.sample ? 'Contoh' : r.supervisor?.name || 'Belum ada data', r.stage, EVAL3_STATUS[r.status].label, r.openAt || '-', r.at ? r.at.replace('T', ' ') : '-', r.preTest ?? '-', r.postTest ?? '-', ...data.questions.map((x) => excelAnswer(x, r.answers?.[x.id])), r.score ?? '-', ...(admin ? [r.note || '-'] : [])]),
      `Evaluasi Level 3 ${data.name}`,
      `Evaluasi Level 3 - ${data.name}`,
    );
  return (
    <Stack spacing="lg">
      <Text size="sm" color="dimmed">
        {data.stages} tahap. {eval3ScheduleText(data.stages, data.period)}
      </Text>
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Peserta selesai kelas" value={s.people} color="blue" />
        <StatCard label="Sudah dinilai" value={s.rate === null ? '-' : `${s.rate}%`} foot={`${s.done} dari ${s.due} penilaian`} color="teal" />
        <StatCard label="Terlambat" value={s.late} foot={`${s.open} masih perlu dinilai`} color="red" />
        <StatCard label="Rata-rata nilai" value={s.average ?? '-'} foot="skor 0 sampai 100" color="yellow" />
      </SimpleGrid>
      {s.noSupervisor > 0 && (
        <Alert color="orange" radius="md">
          {s.noSupervisor} peserta belum punya data atasan, jadi belum ada yang bisa menilai. Data atasan diatur di TMS.
        </Alert>
      )}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.7fr)', gap: 16, '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Surface>
          <Text weight={700} mb="sm">
            Progres per tahap
          </Text>
          <Stack spacing="sm">
            {s.stages.map((x) => (
              <Box key={x.stage}>
                <Group position="apart">
                  <Text size="sm">Tahap {x.stage}</Text>
                  <Text size="sm" weight={700}>
                    {x.due ? `${x.done}/${x.due} dinilai` : 'belum dibuka'}
                  </Text>
                </Group>
                <Progress value={x.due ? (x.done / x.due) * 100 : 0} size="lg" radius="xl" color="teal" />
                <Text size="xs" color="dimmed">
                  Rata-rata skor {x.average ?? '-'}
                </Text>
              </Box>
            ))}
          </Stack>
        </Surface>
        <Surface sx={{ overflowX: 'auto' }}>
          <Text weight={700} mb="sm">
            Hasil per soal
          </Text>
          <Text size="xs" color="dimmed" mb="xs">
            Persen poin yang didapat dari poin maksimal soal, rata-rata semua penilaian terkirim.
          </Text>
          <Table verticalSpacing={8} horizontalSpacing={8} fontSize="sm" sx={{ minWidth: 380, '& td:not(:first-of-type)': { minWidth: '0 !important' } }}>
            <thead>
              <tr>
                <th>Soal</th>
                {s.stages.map((x) => (
                  <th key={x.stage} style={{ width: 64 }}>
                    Tahap {x.stage}
                  </th>
                ))}
                <th style={{ width: 64 }}>Semua</th>
              </tr>
            </thead>
            <tbody>
              {data.questions.filter((x) => x.maxPoints > 0).map((x) => (
                <tr key={x.id}>
                  <td>{x.text}</td>
                  {x.byStage.map((v, i) => (
                    <td key={i}>{v ?? '-'}</td>
                  ))}
                  <td>
                    <b>{x.average ?? '-'}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          {!data.questions.some((x) => x.maxPoints > 0) && (
            <Text size="sm" color="dimmed" mt="xs">
              Belum ada soal berpoin di kelas ini.
            </Text>
          )}
          {data.questions.filter((x) => x.type !== 'scale').map((x) => (
            <Box key={x.id} mt="md">
              <Text size="sm" weight={600}>
                {x.text}
              </Text>
              {x.choices ? (
                x.choices.map((c) => (
                  <Group key={c.label} spacing="sm" noWrap mt={4}>
                    <Text size="sm" sx={{ flex: 1, flexGrow: '1 !important' }}>
                      {c.label}
                    </Text>
                    <Progress value={x.count ? (c.count / x.count) * 100 : 0} size="md" radius="xl" color="pelindo" sx={{ width: 120 }} />
                    <Text size="sm" weight={700} sx={{ width: 32, textAlign: 'right' }}>
                      {c.count}
                    </Text>
                  </Group>
                ))
              ) : (
                <Text size="xs" color="dimmed">
                  {x.type === 'essay' ? 'Essay' : 'Unggah file'} · {x.count} jawaban. Buka penilaian per peserta untuk membacanya.
                </Text>
              )}
            </Box>
          ))}
        </Surface>
      </Box>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari peserta atau atasan" aria-label="Cari peserta atau atasan" value={q} onChange={(e) => change(setQ)(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 200 }} />
          <Select placeholder="Semua company" aria-label="Company" data={companies} value={company} onChange={change(setCompany)} clearable searchable withinPortal sx={{ width: 230 }} />
          <Select placeholder="Semua tahap" aria-label="Tahap" data={Array.from({ length: data.stages }, (_, i) => ({ value: String(i + 1), label: `Tahap ${i + 1}` }))} value={stage} onChange={change(setStage)} clearable withinPortal sx={{ width: 150 }} />
          <Select placeholder="Semua status" aria-label="Status penilaian" data={Object.entries(EVAL3_STATUS).map(([value, x]) => ({ value, label: x.label }))} value={status} onChange={change(setStatus)} clearable withinPortal sx={{ width: 200 }} />
          <Button variant="default" leftIcon={<IconDownload size={16} />} disabled={!rows.length} onClick={download}>
            Unduh Excel
          </Button>
        </Group>
        {filtered && (
          <Group px="md" pb="sm" spacing="sm">
            <Text size="sm" color="dimmed">
              {rows.length} dari {data.rows.length} penilaian
            </Text>
            <Button size="xs" compact variant="subtle" onClick={() => {
              [setStatus, setCompany, setStage].forEach((f) => f(null));
              change(setQ)('');
            }}>
              Hapus saringan
            </Button>
          </Group>
        )}
        <Box sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 980, '& thead th': { background: '#F8FAFC' } }}>
            <thead>
              <tr>
                <SortHead
                  columns={COLUMNS}
                  sort={sort}
                  onToggle={(key) => {
                    toggleSort(key);
                    setPage(1);
                  }}
                />
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.slice((now - 1) * PAGE, now * PAGE).map((r) => (
                <tr key={r.id}>
                  <td>
                    <Text weight={600} size="sm">
                      {r.person.name}
                      {r.sample && (
                        <Badge size="xs" ml={6} color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                          contoh
                        </Badge>
                      )}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {[r.person.nipp, r.person.org].filter(Boolean).join(' · ')}
                    </Text>
                  </td>
                  <td>{entityName(r.person.entityId)}</td>
                  <td>
                    <Text size="sm" color={r.supervisor ? undefined : 'dimmed'}>
                      {r.sample ? 'Contoh' : r.supervisor?.name || 'Belum ada data'}
                    </Text>
                  </td>
                  <td>{r.stage}</td>
                  <td>
                    <Badge color={EVAL3_STATUS[r.status].color} variant="light" sx={{ textTransform: 'none' }}>
                      {EVAL3_STATUS[r.status].label}
                    </Badge>
                    <Text size="xs" color="dimmed">
                      {r.at ? formatDateTime(r.at) : r.openAt ? `dibuka ${formatDate(r.openAt)}` : ''}
                    </Text>
                  </td>
                  <td>{r.score ?? '-'}</td>
                  <td>
                    {r.status === 'DONE' && (
                      <Button size="xs" variant="light" onClick={() => setView(r)} aria-label={`Lihat jawaban ${r.person.name} tahap ${r.stage}`}>
                        Lihat jawaban
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Box>
        {pages > 1 && (
          <Group position="apart" p="md">
            <Text size="sm" color="dimmed">
              {(now - 1) * PAGE + 1}–{Math.min(now * PAGE, rows.length)} dari {rows.length}
            </Text>
            <Pagination page={now} onChange={setPage} total={pages} size="sm" />
          </Group>
        )}
        {!rows.length && <EmptyState title="Belum ada peserta yang cocok" />}
      </Surface>
      {s.sample > 0 && (
        <Text size="xs" color="dimmed">
          Termasuk {s.sample} peserta pelengkap bertanda contoh. Penilaiannya data contoh prototype, bukan dari pegawai sungguhan.
        </Text>
      )}
      <Modal opened={!!view} onClose={() => setView(null)} size={720} centered zIndex={400} title={<Text weight={700}>Jawaban atasan · tahap {view?.stage}</Text>}>
        {view && <Eval3Answers row={view} questions={data.questions} showNote={admin} />}
      </Modal>
    </Stack>
  );
}

function excelAnswer(q, v) {
  if (v === undefined || v === null || v === '') return '-';
  if (Array.isArray(v)) return v.map((i) => q.options?.[i] || '-').join('; ');
  return q.type === 'mc' ? q.options?.[v] || '-' : v;
}
