// Penilaian: satu antrean lintas kelas untuk jawaban essay dan unggah file di
// pre-test dan post-test. Dipakai Vendor (/vendor/penilaian) dan Admin Corpu
// (/crpu/penilaian). Vendor melihat kelas dari kursus yang ia selenggarakan;
// Admin melihat kursus entitasnya dan turunannya.
import { useEffect, useState } from 'react';
import { Badge, Box, Button, Group, Pagination, Select, SimpleGrid, Table, Text, TextInput } from '@mantine/core';
import { IconChecks, IconClipboardCheck, IconHourglass, IconSearch } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { useScope } from '@/data/hooks';
import { useGradingQueue } from '@/data/gradingHooks';
import { TEST_LABEL } from '@/data/gradingData';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import GradingDrawer from './GradingDrawer';

const PAGE = 10;
const TEST_OPTIONS = Object.entries(TEST_LABEL).map(([value, label]) => ({ value, label }));

const waitText = (days) => (days <= 0 ? 'Hari ini' : days === 1 ? 'Kemarin' : `${days} hari lalu`);

export default function GradingPage() {
  const scope = useScope();
  const { data, isLoading, error } = useGradingQueue();
  const [params, setParams] = useSearchParams();
  const openId = params.get('buka');
  const [tab, setTab] = useState('waiting');
  const [filter, setFilter] = useState({ q: '', course: null, cls: null, test: null });
  const [page, setPage] = useState(1);

  // Tautan dari pemberitahuan (?buka=) membuka tab tempat jawaban itu berada.
  useEffect(() => {
    if (openId && data?.graded.some((r) => r.id === openId)) setTab('graded');
  }, [openId, data]);

  if (error) return <EmptyState icon={<IconClipboardCheck size={24} />} title="Menu ini tidak tersedia" body={error.userMessage || 'Penilaian hanya untuk Vendor dan Admin Corpu.'} />;
  if (isLoading || !data) return <PageLoader />;

  const change = (patch) => {
    setFilter((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const open = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set('buka', id);
    else next.delete('buka');
    setParams(next, { replace: true });
  };

  const q = filter.q.trim().toLowerCase();
  const source = tab === 'waiting' ? data.waiting : data.graded;
  const rows = source.filter(
    (r) =>
      (!filter.course || r.courseId === filter.course) &&
      (!filter.cls || r.classId === filter.cls) &&
      (!filter.test || r.test === filter.test) &&
      (!q || [r.userName, r.nipp, r.org].some((t) => (t || '').toLowerCase().includes(q))),
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PAGE, current * PAGE);
  const classOptions = data.classes.filter((c) => !filter.course || c.courseId === filter.course).map(({ value, label }) => ({ value, label }));
  const filtered = !!(q || filter.course || filter.cls || filter.test);

  return (
    <Box>
      <PageHeader
        title="Penilaian"
        subtitle={
          scope.kind === 'vendor'
            ? 'Nilai jawaban essay dan unggah berkas peserta di kelas yang Anda selenggarakan.'
            : 'Nilai jawaban essay dan unggah berkas peserta di kursus dalam cakupan Anda.'
        }
      />

      <SimpleGrid cols={3} spacing="md" mb="lg" breakpoints={[{ maxWidth: 900, cols: 1 }]}>
        <StatCard
          label="Perlu dinilai"
          value={data.waiting.length}
          color={data.waiting.length ? 'yellow' : 'gray'}
          foot={data.waiting.length ? 'Peserta menunggu nilai dan sertifikat' : 'Tidak ada jawaban yang menunggu'}
          icon={<IconHourglass size={20} />}
          onClick={() => setTab('waiting')}
        />
        <StatCard
          label="Paling lama menunggu"
          value={data.waiting.length ? waitText(data.oldestDays) : '-'}
          color={data.oldestDays >= 3 ? 'red' : 'gray'}
          foot={data.oldestDays >= 3 ? 'Dahulukan jawaban yang paling lama' : 'Antrean diurutkan dari yang terlama'}
        />
        <StatCard label="Sudah dinilai" value={data.graded.length} color="teal" foot="Nilai masih bisa diubah" icon={<IconChecks size={20} />} onClick={() => setTab('graded')} />
      </SimpleGrid>

      <SegmentTabs
        value={tab}
        onChange={(v) => {
          setTab(v);
          setPage(1);
        }}
        items={[
          { value: 'waiting', label: `Perlu dinilai (${data.waiting.length})` },
          { value: 'graded', label: `Sudah dinilai (${data.graded.length})` },
        ]}
      />

      <Surface mt="md">
        <SimpleGrid cols={4} spacing="sm" breakpoints={[{ maxWidth: 1100, cols: 2 }, { maxWidth: 600, cols: 1 }]}>
          <TextInput
            label="Cari peserta"
            placeholder="Nama atau NIPP"
            icon={<IconSearch size={16} />}
            value={filter.q}
            onChange={(e) => change({ q: e.currentTarget.value })}
          />
          <Select label="Kursus" placeholder="Semua kursus" data={data.courses} value={filter.course} onChange={(v) => change({ course: v, cls: null })} clearable searchable nothingFound="Tidak ditemukan" />
          <Select label="Kelas" placeholder="Semua kelas" data={classOptions} value={filter.cls} onChange={(v) => change({ cls: v })} clearable searchable nothingFound="Tidak ditemukan" />
          <Select label="Jenis tes" placeholder="Pre-test dan post-test" data={TEST_OPTIONS} value={filter.test} onChange={(v) => change({ test: v })} clearable />
        </SimpleGrid>

        {rows.length === 0 ? (
          <EmptyState
            icon={<IconClipboardCheck size={24} />}
            title={filtered ? 'Tidak ada jawaban yang cocok' : tab === 'waiting' ? 'Semua jawaban sudah dinilai' : 'Belum ada jawaban yang dinilai'}
            body={
              filtered
                ? 'Ubah atau kosongkan pencarian dan saringan di atas.'
                : tab === 'waiting'
                  ? 'Jawaban essay dan unggah berkas peserta akan muncul di sini begitu dikirim.'
                  : 'Jawaban yang sudah Anda nilai tercatat di sini dan nilainya masih bisa diubah.'
            }
            action={
              filtered ? (
                <Button variant="default" onClick={() => change({ q: '', course: null, cls: null, test: null })}>
                  Kosongkan saringan
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <Text size="sm" color="dimmed" mt="md" mb="xs">
              {rows.length} jawaban{tab === 'waiting' ? ', dari yang paling lama menunggu' : ', dari yang terakhir dinilai'}
            </Text>
            <Box sx={{ overflowX: 'auto' }}>
              <Table verticalSpacing={10} horizontalSpacing="xs" sx={{ minWidth: 860 }}>
                <thead>
                  <tr>
                    <th>Peserta</th>
                    <th>Kursus dan kelas</th>
                    <th>Tes</th>
                    <th>{tab === 'waiting' ? 'Dikirim' : 'Nilai'}</th>
                    <th style={{ textAlign: 'right' }}>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {shown.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Text size="sm" weight={600}>
                          {r.userName}
                        </Text>
                        <Text size="xs" color="dimmed">
                          NIPP {r.nipp}
                          {r.org ? ` · ${r.org}` : ''}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm" lineClamp={2}>
                          {r.courseTitle}
                        </Text>
                        <Text size="xs" color="dimmed" lineClamp={1}>
                          {r.className}
                        </Text>
                      </td>
                      <td>
                        <Badge color={r.test === 'postTest' ? 'pelindo' : 'gray'} variant="light" radius="sm" sx={{ textTransform: 'none' }}>
                          {r.testLabel}
                        </Badge>
                        <Text size="xs" color="dimmed" mt={4}>
                          {r.manualCount} soal perlu dinilai
                          {r.test === 'postTest' && r.attempt > 1 ? ` · percobaan ke-${r.attempt}` : ''}
                        </Text>
                      </td>
                      <td>
                        {tab === 'waiting' ? (
                          <>
                            <Text size="sm" weight={r.waitingDays >= 3 ? 700 : 500} color={r.waitingDays >= 3 ? 'red' : undefined}>
                              {waitText(r.waitingDays)}
                            </Text>
                            <Text size="xs" color="dimmed">
                              {formatDateTime(r.at)}
                            </Text>
                          </>
                        ) : (
                          <>
                            <Group spacing={6} noWrap>
                              <Text size="sm" weight={700}>
                                {r.score}
                              </Text>
                              {r.decides && (
                                <Badge color={r.score >= r.passingGrade ? 'teal' : 'red'} variant="light" radius="sm" size="sm" sx={{ textTransform: 'none' }}>
                                  {r.score >= r.passingGrade ? 'Lulus' : 'Belum lulus'}
                                </Badge>
                              )}
                            </Group>
                            <Text size="xs" color="dimmed">
                              {formatDate(r.gradedAt)} · {r.trainerName || r.gradedBy}
                            </Text>
                          </>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <Button size="xs" variant={tab === 'waiting' ? 'filled' : 'default'} onClick={() => open(r.id)}>
                          {tab === 'waiting' ? 'Nilai' : 'Lihat atau ubah'}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Box>
            {pages > 1 && (
              <Group position="right" mt="md">
                <Pagination page={current} onChange={setPage} total={pages} size="sm" />
              </Group>
            )}
          </>
        )}
      </Surface>

      <GradingDrawer id={openId} onClose={() => open(null)} />
    </Box>
  );
}
