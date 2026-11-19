// Laporan (Fase 3, catatan user no. 15): menggantikan Unduhan. Bergaya
// dashboard SDM: kartu angka, filter langsung, tabel yang bisa dipilih
// kolom/barisnya, dan unduh Excel/CSV. Tab: Pegawai, Sertifikasi, Rekap
// entitas, Laporan lain (laporan Unduhan lama).
import { useMemo, useState } from 'react';
import { Alert, Badge, Box, Group, Select, SimpleGrid, Text, TextInput } from '@mantine/core';
import { DateRangePicker } from '@mantine/dates';
import { IconBuilding, IconCertificate, IconClock, IconInfoCircle, IconSchool, IconSearch, IconUsers } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useReportDashboard, useScope } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import ReportTable from './ReportTable';
import DownloadPage from './DownloadPage';

const num = (n) => Number(n || 0).toLocaleString('id-ID');
const CERT_STATUS = {
  ACTIVE: { label: 'Berlaku', color: 'teal' },
  EXPIRING: { label: 'Segera kadaluarsa', color: 'orange' },
  EXPIRED: { label: 'Kadaluarsa', color: 'red' },
  PENDING: { label: 'Menunggu verifikasi', color: 'yellow' },
  REJECTED: { label: 'Ditolak', color: 'gray' },
};
const ENR_STATUS = [
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'ONGOING', label: 'Berjalan' },
  { value: 'PENDING_APPROVAL', label: 'Menunggu persetujuan' },
];
const inRange = (d, range) => {
  if (!range?.[0] || !d) return true;
  const x = dayjs(d);
  return !x.isBefore(dayjs(range[0]).startOf('day')) && !x.isAfter(dayjs(range[1] || range[0]).endOf('day'));
};
const matchText = (q, ...parts) => !q || parts.join(' ').toLowerCase().includes(q.toLowerCase());

function Filters({ children }) {
  return (
    <Group spacing="sm" mb="md" align="flex-end">
      {children}
    </Group>
  );
}

function PeopleTab({ data }) {
  const [range, setRange] = useState([null, null]);
  const [entity, setEntity] = useState(null);
  const [rumpun, setRumpun] = useState(null);
  const [course, setCourse] = useState(null);
  const [status, setStatus] = useState(null);
  const [q, setQ] = useState('');
  const rows = useMemo(
    () =>
      data.participants.filter(
        (p) =>
          inRange(p.startDate, range) &&
          (!entity || p.entityId === entity) &&
          (!rumpun || p.rumpun === rumpun) &&
          (!course || p.courseId === course) &&
          (!status || p.status === status) &&
          matchText(q, p.name, p.nipp),
      ),
    [data, range, entity, rumpun, course, status, q],
  );
  const people = new Set(rows.map((r) => r.nipp)).size;
  const done = rows.filter((r) => r.status === 'COMPLETED').length;
  const columns = [
    { key: 'name', label: 'Nama', render: (r) => <Text size="sm" weight={600}>{r.name}</Text> },
    { key: 'nipp', label: 'NIPP' },
    { key: 'entityName', label: 'Entitas' },
    { key: 'course', label: 'Kursus' },
    { key: 'className', label: 'Kelas/batch' },
    { key: 'rumpun', label: 'Rumpun jabatan', defaultHidden: true },
    { key: 'organizer', label: 'Penyelenggara', defaultHidden: true },
    { key: 'method', label: 'Metode', defaultHidden: true },
    { key: 'startDate', label: 'Mulai', value: (r) => (r.startDate ? formatDate(r.startDate) : '-') },
    { key: 'statusLabel', label: 'Status', render: (r) => <Badge size="sm" variant="light" color={r.status === 'COMPLETED' ? 'teal' : r.status === 'PENDING_APPROVAL' ? 'yellow' : 'blue'} sx={{ textTransform: 'none' }}>{r.statusLabel}</Badge> },
    { key: 'progress', label: 'Progres (%)', align: 'right' },
    { key: 'preTest', label: 'Pre-test', align: 'right' },
    { key: 'postTest', label: 'Post-test', align: 'right' },
    { key: 'learningHours', label: 'Jam belajar', align: 'right' },
    { key: 'certificates', label: 'Sertifikat', value: (r) => r.certificates || '-' },
    { key: 'enrolledAt', label: 'Tanggal daftar', defaultHidden: true, value: (r) => (r.enrolledAt ? formatDate(r.enrolledAt) : '-') },
    { key: 'completedAt', label: 'Tanggal selesai', defaultHidden: true, value: (r) => (r.completedAt ? formatDate(r.completedAt) : '-') },
  ];
  return (
    <>
      <SimpleGrid cols={4} spacing="md" mb="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Pegawai ikut kursus" value={num(people)} color="blue" icon={<IconUsers size={20} />} />
        <StatCard label="Pendaftaran" value={num(rows.length)} foot={`${num(done)} selesai`} color="teal" icon={<IconSchool size={20} />} />
        <StatCard label="Tingkat penyelesaian" value={`${rows.length ? Math.round((done / rows.length) * 100) : 0}%`} color="yellow" icon={<IconSchool size={20} />} />
        <StatCard label="Total jam belajar" value={`${num(Math.round(rows.reduce((s, r) => s + (r.learningHours || 0), 0)))} jam`} color="gray" icon={<IconClock size={20} />} />
      </SimpleGrid>
      <Surface>
        <Filters>
          <DateRangePicker label="Periode kelas" placeholder="Semua periode" locale="id" inputFormat="D MMM YYYY" value={range} onChange={setRange} clearable sx={{ width: 240 }} />
          <Select label="Entitas" placeholder="Semua entitas" data={data.options.entities} value={entity} onChange={setEntity} clearable searchable sx={{ width: 220 }} withinPortal />
          <Select label="Rumpun jabatan" placeholder="Semua rumpun" data={data.options.rumpun} value={rumpun} onChange={setRumpun} clearable sx={{ width: 200 }} withinPortal />
          <Select label="Kursus" placeholder="Semua kursus" data={data.options.courses} value={course} onChange={setCourse} clearable searchable sx={{ width: 240 }} withinPortal />
          <Select label="Status" placeholder="Semua status" data={ENR_STATUS} value={status} onChange={setStatus} clearable sx={{ width: 190 }} withinPortal />
          <TextInput label="Cari" icon={<IconSearch size={16} />} placeholder="Nama atau NIPP" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 200 }} />
        </Filters>
        <ReportTable title="Laporan pegawai" columns={columns} rows={rows} />
      </Surface>
    </>
  );
}

function CertTab({ data }) {
  const [range, setRange] = useState([null, null]);
  const [entity, setEntity] = useState(null);
  const [source, setSource] = useState(null);
  const [status, setStatus] = useState(null);
  const [q, setQ] = useState('');
  const sources = [...new Set(data.certificates.map((c) => c.source))];
  const rows = useMemo(
    () =>
      data.certificates.filter(
        (c) =>
          inRange(c.issuedAt, range) &&
          (!entity || c.entityId === entity) &&
          (!source || c.source === source) &&
          (!status || c.status === status) &&
          matchText(q, c.name, c.nipp, c.title),
      ),
    [data, range, entity, source, status, q],
  );
  const count = (s) => rows.filter((r) => r.status === s).length;
  const columns = [
    { key: 'name', label: 'Nama', render: (r) => <Text size="sm" weight={600}>{r.name}</Text> },
    { key: 'nipp', label: 'NIPP' },
    { key: 'entityName', label: 'Entitas' },
    { key: 'title', label: 'Sertifikat' },
    { key: 'kind', label: 'Jenis' },
    { key: 'source', label: 'Asal' },
    { key: 'number', label: 'Nomor', defaultHidden: true },
    { key: 'issuedAt', label: 'Terbit', value: (r) => (r.issuedAt ? formatDate(r.issuedAt) : '-') },
    { key: 'expiresAt', label: 'Berlaku sampai', value: (r) => (r.expiresAt ? formatDate(r.expiresAt) : 'Seumur hidup') },
    { key: 'status', label: 'Status', value: (r) => CERT_STATUS[r.status]?.label || '-', render: (r) => <Badge size="sm" variant="light" color={CERT_STATUS[r.status]?.color || 'gray'} sx={{ textTransform: 'none' }}>{CERT_STATUS[r.status]?.label || '-'}</Badge> },
  ];
  return (
    <>
      <SimpleGrid cols={4} spacing="md" mb="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Total sertifikat" value={num(rows.length)} foot={`${num(new Set(rows.map((r) => r.nipp)).size)} pegawai`} color="blue" icon={<IconCertificate size={20} />} />
        <StatCard label="Berlaku" value={num(count('ACTIVE'))} color="teal" icon={<IconCertificate size={20} />} />
        <StatCard label="Segera kadaluarsa" value={num(count('EXPIRING'))} color="yellow" icon={<IconClock size={20} />} />
        <StatCard label="Kadaluarsa" value={num(count('EXPIRED'))} color="gray" icon={<IconClock size={20} />} />
      </SimpleGrid>
      <Surface>
        <Filters>
          <DateRangePicker label="Tanggal terbit" placeholder="Semua tanggal" locale="id" inputFormat="D MMM YYYY" value={range} onChange={setRange} clearable sx={{ width: 240 }} />
          <Select label="Entitas" placeholder="Semua entitas" data={data.options.entities} value={entity} onChange={setEntity} clearable searchable sx={{ width: 220 }} withinPortal />
          <Select label="Asal" placeholder="Semua asal" data={sources} value={source} onChange={setSource} clearable sx={{ width: 190 }} withinPortal />
          <Select label="Status" placeholder="Semua status" data={Object.entries(CERT_STATUS).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={setStatus} clearable sx={{ width: 200 }} withinPortal />
          <TextInput label="Cari" icon={<IconSearch size={16} />} placeholder="Nama, NIPP, sertifikat" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 220 }} />
        </Filters>
        <ReportTable title="Laporan sertifikasi" columns={columns} rows={rows} />
      </Surface>
    </>
  );
}

function EntityTab({ data }) {
  const [q, setQ] = useState('');
  const rows = data.entities.filter((e) => matchText(q, e.entityName));
  const sum = (k) => rows.reduce((s, r) => s + (r[k] || 0), 0);
  const columns = [
    { key: 'entityName', label: 'Entitas', render: (r) => <Text size="sm" weight={600}>{r.entityName}</Text> },
    { key: 'people', label: 'Pegawai ikut', align: 'right' },
    { key: 'enrollments', label: 'Pendaftaran', align: 'right' },
    { key: 'completed', label: 'Selesai', align: 'right' },
    { key: 'completionRate', label: 'Penyelesaian (%)', align: 'right' },
    { key: 'hours', label: 'Jam belajar', align: 'right' },
    { key: 'certificates', label: 'Sertifikat terbit', align: 'right' },
  ];
  return (
    <>
      <SimpleGrid cols={4} spacing="md" mb="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Entitas" value={num(rows.length)} color="blue" icon={<IconBuilding size={20} />} />
        <StatCard label="Pegawai ikut kursus" value={num(sum('people'))} color="teal" icon={<IconUsers size={20} />} />
        <StatCard label="Total jam belajar" value={`${num(Math.round(sum('hours')))} jam`} color="gray" icon={<IconClock size={20} />} />
        <StatCard label="Sertifikat terbit" value={num(sum('certificates'))} color="yellow" icon={<IconCertificate size={20} />} />
      </SimpleGrid>
      <Surface>
        <Filters>
          <TextInput label="Cari entitas" icon={<IconSearch size={16} />} placeholder="Nama entitas" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 260 }} />
        </Filters>
        <ReportTable title="Rekap entitas" columns={columns} rows={rows} />
      </Surface>
    </>
  );
}

export default function ReportsPage() {
  const scope = useScope();
  const { data, isLoading } = useReportDashboard();
  const [tab, setTab] = useState('people');
  return (
    <>
      <PageHeader
        title="Laporan"
        subtitle={scope.kind === 'vendor' ? 'Peserta, sertifikasi, dan rekap dari kursus yang Anda selenggarakan' : 'Siapa mengikuti apa, sertifikasi pegawai, dan rekap per entitas dalam cakupan Anda'}
      />
      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'people', label: 'Pegawai' },
            { value: 'certs', label: 'Sertifikasi' },
            { value: 'entities', label: 'Rekap entitas' },
            { value: 'other', label: 'Laporan lain' },
          ]}
        />
      </Box>
      {tab === 'other' ? (
        <DownloadPage embedded />
      ) : isLoading || !data ? (
        <PageLoader />
      ) : (
        <>
          {data.hasSample && tab !== 'entities' && (
            <Alert color="blue" radius="md" mb="md" icon={<IconInfoCircle size={18} />}>
              Prototype: selain pendaftaran nyata, peserta kelas dilengkapi data contoh sesuai jumlah kursi terisi (sama dengan Dashboard).
            </Alert>
          )}
          {tab === 'people' && <PeopleTab data={data} />}
          {tab === 'certs' && <CertTab data={data} />}
          {tab === 'entities' && <EntityTab data={data} />}
        </>
      )}
    </>
  );
}
