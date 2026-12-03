// Riwayat kursus detail di Dashboard Pengembangan Saya (catatan user
// 2026-11-19): asal kursus (undangan Target Wajib Kelas dari Admin Corpu atau
// Vendor, penugasan, daftar sendiri) dan status waktu (segera dimulai,
// berlangsung, dikerjakan, selesai, terlewat, dan lainnya).
import { useEffect, useMemo, useState } from 'react';
import { Badge, Box, Button, Group, Menu, Pagination, Paper, Progress, Select, Table, Text, TextInput, UnstyledButton } from '@mantine/core';
import { IconDownload, IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { formatDateRange } from '@/data/format';
import { METHODS } from '@/data/rules';
import { exportTable } from '@/data/exportTable';
import PeriodPicker from '@/components/PeriodPicker';
import { SOURCE, TIMELINE, courseHistory } from '../growth';

const card = { border: '1px solid #E4E8EE', borderRadius: 16 };
const hours = (sec) => (sec / 3600).toFixed(1).replace('.', ',');
const SOURCE_FILTER = [
  { value: 'ALL', label: 'Semua asal' },
  { value: 'TARGET', label: 'Undangan Target Wajib Kelas' },
  { value: 'ASSIGNMENT', label: 'Ditugaskan' },
  { value: 'SELF', label: 'Daftar sendiri' },
];

function actionOf(r) {
  if (r.status === 'COMPLETED') return { label: 'Lihat hasil', to: `/belajar/kelas/${r.enrollmentId}` };
  if (r.status === 'INVITED') return { label: 'Lihat kursus', to: `/belajar/kursus/${r.course.id}` };
  if (r.status === 'ONGOING' && !['SOON', 'UPCOMING', 'MISSED'].includes(r.timeline.key)) return { label: r.done ? 'Lanjutkan' : 'Mulai belajar', to: `/belajar/kelas/${r.enrollmentId}`, primary: true };
  if (r.enrollmentId && r.status === 'ONGOING') return { label: 'Buka kelas', to: `/belajar/kelas/${r.enrollmentId}` };
  return { label: 'Lihat kursus', to: `/belajar/kursus/${r.course.id}` };
}

const PAGE = 10;

export default function CourseHistory({ enrollments, courses, assignments }) {
  const navigate = useNavigate();
  const [timeline, setTimeline] = useState('ALL');
  const [source, setSource] = useState('ALL');
  const [q, setQ] = useState('');
  const [range, setRange] = useState([null, null]);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [timeline, source, q, range]);
  const history = useMemo(() => courseHistory({ enrollments, courses, assignments }), [enrollments, courses, assignments]);
  // Periode: jadwal kelas beririsan dengan rentang. Kelas tanpa tanggal selesai dianggap terus berjalan.
  const all = range[0]
    ? history.filter((r) => {
        const start = r.cls?.startDate;
        const end = r.cls?.noEndDate ? null : r.cls?.endDate;
        return (!start || !dayjs(start).isAfter(range[1], 'day')) && (!end || !dayjs(end).isBefore(range[0], 'day'));
      })
    : history;
  const counts = all.reduce((acc, r) => ({ ...acc, [r.timeline.key]: (acc[r.timeline.key] || 0) + 1 }), {});
  const rows = all.filter(
    (r) =>
      (timeline === 'ALL' || r.timeline.key === timeline) &&
      (source === 'ALL' || r.source.key === source) &&
      (!q || `${r.course.title} ${r.cls?.name || ''}`.toLowerCase().includes(q.toLowerCase())),
  );

  const columns = [
    { key: 'course', label: 'Kursus', value: (r) => r.course.title },
    { key: 'class', label: 'Kelas/batch', value: (r) => r.cls?.name || '' },
    { key: 'rumpun', label: 'Rumpun jabatan', value: (r) => r.course.category || '' },
    { key: 'method', label: 'Metode', value: (r) => METHODS[r.cls?.method]?.label || '' },
    { key: 'source', label: 'Asal', value: (r) => SOURCE[r.source.key].label },
    { key: 'sourceDetail', label: 'Keterangan asal', value: (r) => r.source.detail },
    { key: 'start', label: 'Mulai', value: (r) => (r.cls?.startDate ? dayjs(r.cls.startDate).format('DD/MM/YYYY') : '') },
    { key: 'end', label: 'Selesai', value: (r) => (r.cls?.noEndDate ? 'Selamanya' : r.cls?.endDate ? dayjs(r.cls.endDate).format('DD/MM/YYYY') : '') },
    { key: 'status', label: 'Status', value: (r) => TIMELINE[r.timeline.key].label },
    { key: 'statusNote', label: 'Keterangan status', value: (r) => r.timeline.note },
    { key: 'progress', label: 'Materi selesai', value: (r) => `${r.done}/${r.total}` },
    { key: 'lh', label: 'Jam belajar', value: (r) => hours(r.learningSeconds) },
    { key: 'pre', label: 'Nilai pre-test', value: (r) => r.pre ?? '' },
    { key: 'post', label: 'Nilai post-test', value: (r) => r.post ?? '' },
    { key: 'certs', label: 'Sertifikat', value: (r) => r.certificates },
    { key: 'enrolled', label: 'Tanggal daftar', value: (r) => (r.enrolledAt ? dayjs(r.enrolledAt).format('DD/MM/YYYY') : '') },
    { key: 'completed', label: 'Tanggal selesai', value: (r) => (r.completedAt ? dayjs(r.completedAt).format('DD/MM/YYYY') : '') },
    { key: 'paid', label: 'Biaya (Rp)', value: (r) => r.pricePaid },
  ];
  const download = (format) => exportTable({ title: `Riwayat kursus ${dayjs().format('YYYY-MM-DD')}`, columns, rows, format });
  const chips = Object.entries(TIMELINE).filter(([k]) => counts[k]);

  return (
    <Paper p="lg" sx={{ ...card, scrollMarginTop: 120 }} id="riwayat-kursus">
      <Group position="apart" align="flex-start" mb="md">
        <Box>
          <Text weight={700}>Riwayat kursus</Text>
          <Text size="sm" color="dimmed">
            Semua kursus Anda: undangan dari Admin Corpu atau Vendor, penugasan, dan yang Anda daftar sendiri
          </Text>
        </Box>
        <Menu position="bottom-end" withinPortal>
          <Menu.Target>
            <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />}>
              Unduh
            </Button>
          </Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>{rows.length} kursus sesuai filter</Menu.Label>
            <Menu.Item onClick={() => download('xls')}>Excel (.xls)</Menu.Item>
            <Menu.Item onClick={() => download('csv')}>CSV</Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </Group>

      {/* Ringkasan status: klik untuk memfilter. */}
      <Group spacing={8} mb="md">
        <UnstyledButton onClick={() => setTimeline('ALL')}>
          <Badge size="lg" radius="sm" variant={timeline === 'ALL' ? 'filled' : 'light'} color="dark" sx={{ textTransform: 'none', cursor: 'pointer' }}>
            Semua · {all.length}
          </Badge>
        </UnstyledButton>
        {chips.map(([k, t]) => (
          <UnstyledButton key={k} onClick={() => setTimeline(timeline === k ? 'ALL' : k)}>
            <Badge size="lg" radius="sm" variant={timeline === k ? 'filled' : 'light'} color={t.color} sx={{ textTransform: 'none', cursor: 'pointer' }}>
              {t.label} · {counts[k]}
            </Badge>
          </UnstyledButton>
        ))}
      </Group>

      <Group spacing="sm" mb="sm">
        <TextInput icon={<IconSearch size={16} />} placeholder="Cari kursus atau kelas" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 200, maxWidth: 320 }} />
        <Select data={SOURCE_FILTER} value={source} onChange={(v) => setSource(v || 'ALL')} aria-label="Asal kursus" sx={{ width: 240, '@media (max-width: 576px)': { width: '100%' } }} withinPortal />
        <PeriodPicker aria-label="Periode jadwal kelas" placeholder="Semua periode" value={range} onChange={setRange} clearable sx={{ width: 250, '@media (max-width: 576px)': { width: '100%' } }} />
      </Group>

      <Box sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing="sm" sx={{ minWidth: 900 }}>
          <thead>
            <tr>
              <th>Kursus</th>
              <th>Asal</th>
              <th>Jadwal</th>
              <th>Status</th>
              <th>Progres</th>
              <th>Hasil</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.slice((page - 1) * PAGE, page * PAGE).map((r) => {
              const t = TIMELINE[r.timeline.key];
              const s = SOURCE[r.source.key];
              const act = actionOf(r);
              return (
                <tr key={r.id}>
                  <td style={{ minWidth: 220, maxWidth: 300 }}>
                    <Text size="sm" weight={600} lineClamp={2}>
                      {r.course.title}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {r.cls?.name} · {METHODS[r.cls?.method]?.label || '-'}
                    </Text>
                  </td>
                  <td style={{ minWidth: 180, maxWidth: 240 }}>
                    <Badge size="sm" color={s.color} variant="light" sx={{ textTransform: 'none' }}>
                      {s.label}
                    </Badge>
                    <Text size="xs" color="dimmed" mt={2} lineClamp={2}>
                      {r.source.detail}
                      {r.autoEnrolled ? ' · didaftarkan otomatis' : ''}
                    </Text>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <Text size="sm">{r.cls?.startDate ? formatDateRange(r.cls.startDate, r.cls.endDate) : '-'}</Text>
                  </td>
                  <td style={{ maxWidth: 220 }}>
                    <Badge size="sm" color={t.color} variant="filled" sx={{ textTransform: 'none' }}>
                      {t.label}
                    </Badge>
                    <Text size="xs" color="dimmed" mt={2} lineClamp={2}>
                      {r.timeline.note}
                    </Text>
                  </td>
                  <td style={{ width: 130 }}>
                    {r.total ? (
                      <>
                        <Text size="xs" color="dimmed">
                          {r.done}/{r.total} materi · {hours(r.learningSeconds)} jam
                        </Text>
                        <Progress value={(r.done / r.total) * 100} size="sm" mt={4} color={r.timeline.key === 'MISSED' ? 'red' : r.status === 'COMPLETED' ? 'teal' : 'blue'} />
                      </>
                    ) : (
                      <Text size="xs" color="dimmed">
                        Materi disiapkan
                      </Text>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <Text size="xs" color="dimmed">
                      {r.pre != null ? `Pre ${r.pre}` : 'Pre -'} · {r.post != null ? `Post ${r.post}` : 'Post -'}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {r.certificates ? `${r.certificates} sertifikat` : 'Belum ada sertifikat'}
                    </Text>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Button size="xs" variant={act.primary ? 'filled' : 'default'} onClick={() => navigate(act.to)}>
                      {act.label}
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        {!rows.length && (
          <Text size="sm" color="dimmed" align="center" py="md">
            Tidak ada kursus untuk filter ini.
          </Text>
        )}
        {Math.ceil(rows.length / PAGE) > 1 && (
          <Group position="center" mt="md">
            <Pagination page={page} onChange={setPage} total={Math.ceil(rows.length / PAGE)} size="sm" />
          </Group>
        )}
      </Box>
    </Paper>
  );
}
