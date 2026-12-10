// Riwayat kursus detail di Dashboard Pengembangan Saya (catatan user
// 2026-11-19): asal kursus (undangan Target Wajib Kelas dari Admin Corpu atau
// Vendor, penugasan, daftar sendiri) dan status waktu (segera dimulai,
// berlangsung, dikerjakan, selesai, terlewat, dan lainnya).
// Catatan user 2026-12-08: sertifikat tampil di baris kursusnya; pelatihan luar LMS
// dan SAP menjadi baris sendiri. Dashboard: tahun berjalan; tab Sertifikat: semua tahun.
import { useEffect, useMemo, useState } from 'react';
import { Badge, Box, Button, Group, Menu, Pagination, Paper, Progress, Select, Stack, Table, Text, TextInput, UnstyledButton } from '@mantine/core';
import { IconDownload, IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { formatDate, formatDateRange } from '@/data/format';
import { METHODS } from '@/data/rules';
import { exportTable } from '@/data/exportTable';
import PeriodPicker from '@/components/PeriodPicker';
import { CertDetailModal } from '@/modules/certificate/CertDialogs';
import { SOURCE, TIMELINE, courseHistory, withCertificates } from '../growth';

const card = { border: '1px solid #E4E8EE', borderRadius: 16 };
const hours = (sec) => (sec / 3600).toFixed(1).replace('.', ',');
const SOURCE_FILTER = [
  { value: 'ALL', label: 'Semua asal' },
  { value: 'TARGET', label: 'Undangan Target Wajib Kelas' },
  { value: 'ASSIGNMENT', label: 'Ditugaskan' },
  { value: 'SELF', label: 'Daftar sendiri' },
  { value: 'EXTERNAL', label: 'Pelatihan luar LMS' },
  { value: 'SAP', label: 'SAP' },
];

// Status satu sertifikat untuk chip di kolom Sertifikat.
export function certState(c) {
  if (c.verification === 'PENDING') return { label: 'Menunggu persetujuan', color: 'yellow' };
  if (c.verification === 'REJECTED') return { label: 'Ditolak', color: 'red' };
  if (c.status === 'EXPIRING') return { label: 'Segera kadaluarsa', color: 'orange' };
  if (c.status === 'EXPIRED') return { label: 'Kadaluarsa', color: 'gray' };
  return { label: 'Aktif', color: 'teal' };
}
// Jadwal kelas, atau tanggal terbit untuk baris sertifikat di luar LMS.
const startOf = (r) => r.cls?.startDate || r.startDate || null;
const endOf = (r) => (r.cls ? (r.cls.noEndDate ? null : r.cls.endDate) : r.startDate || null);

export function actionOf(r) {
  if (r.external) return { label: 'Lihat sertifikat', cert: r.certs[0]?.id };
  if (r.status === 'COMPLETED') return { label: 'Lihat hasil', to: `/belajar/kelas/${r.enrollmentId}` };
  if (r.status === 'INVITED') return { label: 'Lihat kursus', to: `/belajar/kursus/${r.course.id}` };
  if (r.status === 'ONGOING' && !['SOON', 'UPCOMING', 'MISSED'].includes(r.timeline.key)) return { label: r.done ? 'Lanjutkan' : 'Mulai belajar', to: `/belajar/kelas/${r.enrollmentId}`, primary: true };
  if (r.enrollmentId && r.status === 'ONGOING') return { label: 'Buka kelas', to: `/belajar/kelas/${r.enrollmentId}` };
  return { label: 'Lihat kursus', to: `/belajar/kursus/${r.course.id}` };
}

const PAGE = 10;

export default function CourseHistory({ enrollments, courses, assignments, certs = [], yearOnly = true, certMatch, actions, subtitle, linkCourses = true }) {
  const navigate = useNavigate();
  const [timeline, setTimeline] = useState('ALL');
  const [source, setSource] = useState('ALL');
  const [q, setQ] = useState('');
  const [range, setRange] = useState([null, null]);
  const [page, setPage] = useState(1);
  const [detail, setDetail] = useState(null);
  useEffect(() => setPage(1), [timeline, source, q, range, certMatch]);
  // Hanya tahun berjalan: kelas yang jadwalnya beririsan dengan 1 Jan–31 Des tahun ini.
  // Periode: jadwal kelas beririsan dengan rentang. Kelas tanpa tanggal selesai dianggap terus berjalan.
  const year = dayjs().year();
  const overlaps = (r, from, to) => {
    const start = startOf(r);
    const end = endOf(r);
    return (!start || !dayjs(start).isAfter(to, 'day')) && (!end || !dayjs(end).isBefore(from, 'day'));
  };
  const history = useMemo(() => {
    const merged = withCertificates(courseHistory({ enrollments, courses, assignments }), certs);
    return yearOnly ? merged.filter((r) => overlaps(r, dayjs().startOf('year'), dayjs().endOf('year'))) : merged;
  }, [enrollments, courses, assignments, certs, yearOnly]);
  // Kartu ringkasan sertifikat (tab Sertifikat) menyaring baris yang punya sertifikat sesuai kartu.
  const byCert = certMatch ? history.filter((r) => r.certs.some(certMatch)) : history;
  const all = range[0] ? byCert.filter((r) => overlaps(r, range[0], range[1])) : byCert;
  const counts = all.reduce((acc, r) => ({ ...acc, [r.timeline.key]: (acc[r.timeline.key] || 0) + 1 }), {});
  const rows = all.filter(
    (r) =>
      (timeline === 'ALL' || r.timeline.key === timeline) &&
      (source === 'ALL' || r.source.key === source) &&
      (!q || `${r.course.title} ${r.cls?.name || ''}`.toLowerCase().includes(q.toLowerCase())),
  );

  const columns = [
    { key: 'course', label: 'Kursus', value: (r) => r.course.title },
    { key: 'class', label: 'Kelas/batch', value: (r) => r.cls?.name || r.subtitle || '' },
    { key: 'rumpun', label: 'Rumpun jabatan', value: (r) => r.course.category || '' },
    { key: 'method', label: 'Metode', value: (r) => METHODS[r.cls?.method]?.label || '' },
    { key: 'source', label: 'Asal', value: (r) => SOURCE[r.source.key].label },
    { key: 'sourceDetail', label: 'Keterangan asal', value: (r) => r.source.detail },
    { key: 'start', label: 'Mulai', value: (r) => (startOf(r) ? dayjs(startOf(r)).format('DD/MM/YYYY') : '') },
    { key: 'end', label: 'Selesai', value: (r) => (r.cls?.noEndDate ? 'Selamanya' : endOf(r) ? dayjs(endOf(r)).format('DD/MM/YYYY') : '') },
    { key: 'status', label: 'Status', value: (r) => TIMELINE[r.timeline.key].label },
    { key: 'statusNote', label: 'Keterangan status', value: (r) => r.timeline.note },
    { key: 'progress', label: 'Materi selesai', value: (r) => `${r.done}/${r.total}` },
    { key: 'lh', label: 'Jam belajar', value: (r) => hours(r.learningSeconds) },
    { key: 'pre', label: 'Nilai pre-test', value: (r) => r.pre ?? '' },
    { key: 'post', label: 'Nilai post-test', value: (r) => r.post ?? '' },
    { key: 'certs', label: 'Sertifikat', value: (r) => r.certs.map((c) => `${c.kind} (${certState(c).label})`).join('; ') },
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
            {subtitle || `Kursus Anda di tahun ${year}: undangan dari Admin Corpu atau Vendor, penugasan, daftar sendiri, dan pelatihan di luar LMS`}
          </Text>
        </Box>
        <Group spacing="xs">
          {actions}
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
        <PeriodPicker aria-label="Periode jadwal kelas" placeholder={yearOnly ? `Sepanjang ${year}` : 'Semua periode'} value={range} onChange={setRange} clearable sx={{ width: 250, '@media (max-width: 576px)': { width: '100%' } }} />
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
              <th>Hasil dan sertifikat</th>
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
                      {r.cls ? `${r.cls.name} · ${METHODS[r.cls.method]?.label || '-'}` : r.subtitle}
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
                    <Text size="sm">{r.cls?.startDate ? formatDateRange(r.cls.startDate, r.cls.endDate) : r.startDate ? `Terbit ${formatDate(r.startDate)}` : '-'}</Text>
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
                    {r.cls?.qubisa ? (
                      <Text size="xs" color="dimmed">
                        {r.learningSeconds ? `Di Qubisa · ${hours(r.learningSeconds)} jam LH` : 'Belajar di situs Qubisa'}
                      </Text>
                    ) : r.external ? (
                      <Text size="xs" color="dimmed">
                        {r.learningSeconds ? `${hours(r.learningSeconds)} jam LH` : r.claimedSeconds ? `${hours(r.claimedSeconds)} jam LH diajukan` : 'Tanpa LH'}
                      </Text>
                    ) : r.total ? (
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
                  <td style={{ minWidth: 200 }}>
                    {!r.external && !r.cls?.qubisa && (
                      <Text size="xs" color="dimmed">
                        {r.pre != null ? `Pre ${r.pre}` : 'Pre -'} · {r.post != null ? `Post ${r.post}` : 'Post -'}
                      </Text>
                    )}
                    {r.certs.length ? (
                      <Stack spacing={4} mt={r.external ? 0 : 4} align="flex-start">
                        {r.certs.map((c) => {
                          const st = certState(c);
                          return (
                            <UnstyledButton key={c.id} onClick={() => setDetail(c.id)} aria-label={`Lihat sertifikat ${c.kind}`}>
                              <Badge size="sm" color={st.color} variant="light" sx={{ textTransform: 'none', cursor: 'pointer', '&:hover': { filter: 'brightness(0.95)' } }}>
                                {c.kind} · {st.label}
                              </Badge>
                            </UnstyledButton>
                          );
                        })}
                      </Stack>
                    ) : (
                      <Text size="xs" color="dimmed">
                        Belum ada sertifikat
                      </Text>
                    )}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {(act.cert || linkCourses) && (
                      <Button size="xs" variant={act.primary ? 'filled' : 'default'} onClick={() => (act.cert ? setDetail(act.cert) : navigate(act.to))}>
                        {act.label}
                      </Button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        {!rows.length && (
          <Text size="sm" color="dimmed" align="center" py="md">
            {history.length || !actions ? 'Tidak ada kursus untuk filter ini.' : 'Belum ada kursus atau sertifikat. Klik Tambah sertifikat untuk menambahkan yang pertama.'}
          </Text>
        )}
        {Math.ceil(rows.length / PAGE) > 1 && (
          <Group position="center" mt="md">
            <Pagination page={page} onChange={setPage} total={Math.ceil(rows.length / PAGE)} size="sm" />
          </Group>
        )}
      </Box>
      <CertDetailModal id={detail} onClose={() => setDetail(null)} />
    </Paper>
  );
}
