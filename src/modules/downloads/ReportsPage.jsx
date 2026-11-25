// Laporan (Fase 3, catatan user no. 15): menggantikan Unduhan. Bergaya
// dashboard SDM: kartu angka, filter langsung, tabel yang bisa dipilih
// kolom/barisnya, dan unduh Excel/CSV. Tab: Pegawai, Sertifikasi, Rekap
// entitas, Laporan lain (laporan Unduhan lama).
import { useMemo, useState } from 'react';
import { Alert, Anchor, Avatar, Badge, Box, Button, Group, Select, SimpleGrid, Text, TextInput } from '@mantine/core';
import { DateRangePicker } from '@mantine/dates';
import { IconBuilding, IconCertificate, IconClock, IconInfoCircle, IconListDetails, IconSchool, IconSearch, IconUsers, IconWallet } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useReportDashboard, useScope } from '@/data/hooks';
import { formatDate, yearRange } from '@/data/format';
import { PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import ReportTable from './ReportTable';
import DownloadPage from './DownloadPage';
import PeriodPicker from '@/components/PeriodPicker';
import EmployeeDetailDrawer from './EmployeeDetailDrawer';
import ClassDrawer from '@/modules/analytics/ClassDrawer';

const num = (n) => Number(n || 0).toLocaleString('id-ID');
const CERT_STATUS = {
  ACTIVE: { label: 'Berlaku', color: 'teal' },
  EXPIRING: { label: 'Segera kadaluarsa', color: 'orange' },
  EXPIRED: { label: 'Kadaluarsa', color: 'red' },
  PENDING: { label: 'Menunggu persetujuan', color: 'yellow' },
  REJECTED: { label: 'Ditolak', color: 'gray' },
};
const ENR_STATUS = [
  { value: 'COMPLETED', label: 'Selesai' },
  { value: 'ONGOING', label: 'Berjalan' },
  { value: 'PENDING_APPROVAL', label: 'Menunggu persetujuan' },
  { value: 'PENDING_TRAVEL', label: 'Menunggu izin atasan' },
];
const inRange = (d, range) => {
  if (!range?.[0] || !d) return true;
  const x = dayjs(d);
  return !x.isBefore(dayjs(range[0]).startOf('day')) && !x.isAfter(dayjs(range[1] || range[0]).endOf('day'));
};
// Kelas berlaku selamanya masuk semua periode sejak tanggal mulainya.
const classInRange = (k, range) => inRange(k.startDate, range) || (k.noEndDate && !dayjs(k.startDate).isAfter(dayjs(range[1] || range[0]).endOf('day')));
const matchText = (q, ...parts) => !q || parts.join(' ').toLowerCase().includes(q.toLowerCase());

function Filters({ children }) {
  return (
    <Group spacing="sm" mb="md" align="flex-end">
      {children}
    </Group>
  );
}

function PeopleTab({ data }) {
  const [range, setRange] = useState(yearRange);
  const [entity, setEntity] = useState(null);
  const [rumpun, setRumpun] = useState(null);
  const [course, setCourse] = useState(null);
  const [status, setStatus] = useState(null);
  const [q, setQ] = useState('');
  const [person, setPerson] = useState(null);
  const rows = useMemo(
    () =>
      data.participants.filter(
        (p) =>
          classInRange(p, range) &&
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
    {
      key: 'name',
      label: 'Nama',
      // Nama bisa diklik untuk membuka detail tanpa menggulir ke kolom Aksi.
      render: (r) => (
        <Anchor component="button" type="button" size="sm" weight={600} onClick={() => setPerson(r)}>
          {r.name}
        </Anchor>
      ),
    },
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
    {
      key: 'action',
      label: 'Aksi',
      noExport: true,
      render: (r) => (
        <Button size="xs" variant="light" leftIcon={<IconListDetails size={14} />} onClick={() => setPerson(r)}>
          Detail
        </Button>
      ),
    },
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
          <PeriodPicker label="Periode kelas" placeholder="Semua periode" value={range} onChange={setRange} clearable sx={{ width: 240, maxWidth: '100%' }} />
          <Select label="Entitas" placeholder="Semua entitas" data={data.options.entities} value={entity} onChange={setEntity} clearable searchable sx={{ width: 220, maxWidth: '100%' }} withinPortal />
          <Select label="Rumpun jabatan" placeholder="Semua rumpun" data={data.options.rumpun} value={rumpun} onChange={setRumpun} clearable sx={{ width: 200, maxWidth: '100%' }} withinPortal />
          <Select label="Kursus" placeholder="Semua kursus" data={data.options.courses} value={course} onChange={setCourse} clearable searchable sx={{ width: 240, maxWidth: '100%' }} withinPortal />
          <Select label="Status" placeholder="Semua status" data={ENR_STATUS} value={status} onChange={setStatus} clearable sx={{ width: 190, maxWidth: '100%' }} withinPortal />
          <TextInput label="Cari" icon={<IconSearch size={16} />} placeholder="Nama atau NIPP" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 200, maxWidth: '100%' }} />
        </Filters>
        <ReportTable title="Laporan pegawai" columns={columns} rows={rows} />
      </Surface>
      {/* Semua kelas pegawai dalam cakupan, tidak terbatas filter tabel. */}
      <EmployeeDetailDrawer person={person} certificates={data.certificates} rows={data.participants} onClose={() => setPerson(null)} />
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
    {
      key: 'name',
      label: 'Nama',
      // Nama bisa diklik untuk membuka detail tanpa menggulir ke kolom Aksi.
      render: (r) => (
        <Anchor component="button" type="button" size="sm" weight={600} onClick={() => setPerson(r)}>
          {r.name}
        </Anchor>
      ),
    },
    { key: 'nipp', label: 'NIPP' },
    { key: 'entityName', label: 'Entitas' },
    { key: 'title', label: 'Sertifikat' },
    { key: 'kind', label: 'Jenis' },
    { key: 'source', label: 'Asal' },
    { key: 'number', label: 'Nomor', defaultHidden: true },
    { key: 'issuedAt', label: 'Terbit', value: (r) => (r.issuedAt ? formatDate(r.issuedAt) : '-') },
    { key: 'learningHours', label: 'Learning Hour', align: 'right', value: (r) => r.learningHours || '-' },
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
          <DateRangePicker label="Tanggal terbit" placeholder="Semua tanggal" locale="id" inputFormat="D MMM YYYY" value={range} onChange={setRange} clearable sx={{ width: 240, maxWidth: '100%' }} />
          <Select label="Entitas" placeholder="Semua entitas" data={data.options.entities} value={entity} onChange={setEntity} clearable searchable sx={{ width: 220, maxWidth: '100%' }} withinPortal />
          <Select label="Asal" placeholder="Semua asal" data={sources} value={source} onChange={setSource} clearable sx={{ width: 190, maxWidth: '100%' }} withinPortal />
          <Select label="Status" placeholder="Semua status" data={Object.entries(CERT_STATUS).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={setStatus} clearable sx={{ width: 200, maxWidth: '100%' }} withinPortal />
          <TextInput label="Cari" icon={<IconSearch size={16} />} placeholder="Nama, NIPP, sertifikat" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 220, maxWidth: '100%' }} />
        </Filters>
        <ReportTable title="Laporan sertifikasi" columns={columns} rows={rows} />
      </Surface>
    </>
  );
}

const rupiah = (n) => `${n < 0 ? '−' : ''}Rp ${num(Math.abs(n))}`;
// Nominal ringkas untuk kartu supaya tidak meluber; angka lengkap di keterangan.
const shortRp = (n) => (Math.abs(n) >= 1e9 ? `Rp ${(n / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 })} M` : Math.abs(n) >= 1e6 ? `Rp ${(n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt` : rupiah(n));

function ClassTab({ data }) {
  const [range, setRange] = useState(yearRange);
  const [rumpun, setRumpun] = useState(null);
  const [phase, setPhase] = useState(null);
  const [q, setQ] = useState('');
  const [classId, setClassId] = useState(null);
  const rows = data.classes.filter(
    (k) => classInRange(k, range) && (!rumpun || k.rumpun === rumpun) && (!phase || k.phase === phase) && matchText(q, k.course, k.className, k.organizer),
  );
  const sum = (key) => rows.reduce((x, r) => x + (r[key] || 0), 0);
  const columns = [
    {
      key: 'course',
      label: 'Kursus',
      render: (r) => (
        <Anchor component="button" type="button" size="sm" weight={600} align="left" onClick={() => setClassId(r.id)}>
          {r.course}
        </Anchor>
      ),
    },
    { key: 'className', label: 'Kelas/batch' },
    { key: 'rumpun', label: 'Rumpun jabatan', defaultHidden: true },
    { key: 'organizer', label: 'Penyelenggara' },
    { key: 'entityName', label: 'Entitas', defaultHidden: true },
    { key: 'method', label: 'Metode' },
    { key: 'startDate', label: 'Mulai', value: (r) => (r.startDate ? formatDate(r.startDate) : '-') },
    { key: 'endDate', label: 'Selesai', value: (r) => (r.noEndDate ? 'Selamanya' : formatDate(r.endDate)) },
    { key: 'phase', label: 'Status' },
    { key: 'quota', label: 'Kuota', align: 'right' },
    { key: 'participants', label: 'Peserta', align: 'right' },
    { key: 'completionRate', label: 'Selesai (%)', align: 'right' },
    { key: 'hours', label: 'Jam belajar', align: 'right' },
    { key: 'content', label: 'Materi' },
    { key: 'price', label: 'Harga', align: 'right', value: (r) => (r.price ? rupiah(r.price) : 'Gratis') },
    { key: 'payment', label: 'Pembayaran', defaultHidden: true },
    {
      key: 'action',
      label: 'Aksi',
      noExport: true,
      render: (r) => (
        <Button size="xs" variant="light" leftIcon={<IconListDetails size={14} />} onClick={() => setClassId(r.id)}>
          Detail
        </Button>
      ),
    },
  ];
  return (
    <>
      <SimpleGrid cols={4} spacing="md" mb="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Kursus" value={num(new Set(rows.map((r) => r.courseId)).size)} foot={`${num(rows.length)} kelas`} color="blue" icon={<IconSchool size={20} />} />
        <StatCard label="Peserta" value={num(sum('participants'))} foot={`kuota ${num(sum('quota'))}`} color="teal" icon={<IconUsers size={20} />} />
        <StatCard label="Kelas berjalan" value={num(rows.filter((r) => r.phase === 'Berjalan').length)} color="yellow" icon={<IconSchool size={20} />} />
        <StatCard label="Total jam belajar" value={`${num(Math.round(sum('hours')))} jam`} color="gray" icon={<IconClock size={20} />} />
      </SimpleGrid>
      <Surface>
        <Filters>
          <PeriodPicker label="Periode kelas" placeholder="Semua periode" value={range} onChange={setRange} clearable sx={{ width: 240, maxWidth: '100%' }} />
          <Select label="Rumpun jabatan" placeholder="Semua rumpun" data={data.options.rumpun} value={rumpun} onChange={setRumpun} clearable sx={{ width: 200, maxWidth: '100%' }} withinPortal />
          <Select label="Status" placeholder="Semua status" data={['Akan datang', 'Berjalan', 'Selesai']} value={phase} onChange={setPhase} clearable sx={{ width: 170, maxWidth: '100%' }} withinPortal />
          <TextInput label="Cari" icon={<IconSearch size={16} />} placeholder="Kursus, kelas, penyelenggara" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 240, maxWidth: '100%' }} />
        </Filters>
        <ReportTable title="Laporan kursus dan kelas" columns={columns} rows={rows} />
      </Surface>
      {/* Peserta kelas: status, progres, nilai, jam belajar, sertifikat (sama dengan Dashboard). */}
      <ClassDrawer id={classId} onClose={() => setClassId(null)} />
    </>
  );
}

function WalletTab({ data }) {
  const [range, setRange] = useState(yearRange);
  const [entity, setEntity] = useState(null);
  const [type, setType] = useState(null);
  const [kind, setKind] = useState(null);
  const [q, setQ] = useState('');
  const rows = data.wallet.filter(
    (t) =>
      inRange(t.at, range) &&
      (!entity || t.entityId === entity) &&
      (!type || t.walletType === type) &&
      (!kind || t.kind === kind) &&
      matchText(q, t.wallet, t.detail, t.person?.name, t.person?.nipp),
  );
  const uniq = (key) => [...new Set(data.wallet.map((t) => t[key]))];
  const entities = [...new Map(data.wallet.filter((t) => t.entityId).map((t) => [t.entityId, t.entityName])).entries()].map(([value, label]) => ({ value, label }));
  // Transaksi ditolak tidak dihitung; saldo hangus mengurangi sisa tetapi bukan dana terpakai.
  const counted = rows.filter((r) => r.status !== 'Ditolak');
  const total = counted.filter((r) => r.amount > 0).reduce((x, r) => x + r.amount, 0);
  const used = counted.filter((r) => r.amount < 0 && r.kind !== 'Saldo hangus').reduce((x, r) => x - r.amount, 0);
  const expired = counted.filter((r) => r.kind === 'Saldo hangus').reduce((x, r) => x - r.amount, 0);
  const users = new Set(counted.flatMap((r) => r.users)).size;
  const columns = [
    { key: 'at', label: 'Tanggal', value: (r) => (r.at ? formatDate(r.at) : '-') },
    {
      key: 'person',
      label: 'Karyawan',
      value: (r) => (r.person ? `${r.person.name} (${r.person.nipp})` : r.users.length ? `${r.users.length} peserta kelas` : '-'),
      render: (r) =>
        r.person ? (
          <Group spacing="sm" noWrap>
            <Avatar radius="xl" size={34} color="pelindo" alt={r.person.name}>
              {r.person.name.split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0 }}>
              <Text size="sm" weight={600} sx={{ whiteSpace: 'nowrap' }}>
                {r.person.name}
              </Text>
              <Text size="xs" color="dimmed">
                NIPP {r.person.nipp}
              </Text>
            </Box>
          </Group>
        ) : (
          <Text size="sm" color="dimmed">
            {r.users.length ? `${r.users.length} peserta kelas` : '-'}
          </Text>
        ),
    },
    { key: 'title', label: 'Jabatan', value: (r) => r.person?.title || '-' },
    { key: 'entityName', label: 'Company' },
    { key: 'wallet', label: 'Wallet', value: (r) => r.wallet },
    { key: 'kind', label: 'Transaksi' },
    { key: 'detail', label: 'Keterangan' },
    { key: 'amount', label: 'Jumlah', align: 'right', value: (r) => r.amount, render: (r) => <Text size="sm" weight={600} color={r.amount < 0 ? 'red' : 'teal'}>{rupiah(r.amount)}</Text> },
    { key: 'status', label: 'Status' },
  ];
  return (
    <>
      <Surface mb="md">
        <Filters>
          <PeriodPicker label="Periode transaksi" placeholder="Semua periode" value={range} onChange={setRange} clearable sx={{ width: 240, maxWidth: '100%' }} />
          <Select label="Company / entitas" placeholder="Semua entitas" data={entities} value={entity} onChange={setEntity} clearable searchable sx={{ width: 230, maxWidth: '100%' }} withinPortal />
          <Select label="Jenis wallet" placeholder="Semua jenis" data={uniq('walletType')} value={type} onChange={setType} clearable sx={{ width: 190, maxWidth: '100%' }} withinPortal />
          <Select label="Transaksi" placeholder="Semua transaksi" data={uniq('kind')} value={kind} onChange={setKind} clearable sx={{ width: 190, maxWidth: '100%' }} withinPortal />
          <TextInput label="Cari" icon={<IconSearch size={16} />} placeholder="Nama, NIPP, wallet, keterangan" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 240, maxWidth: '100%' }} />
        </Filters>
      </Surface>
      <SimpleGrid cols={5} spacing="md" mb="md" breakpoints={[{ maxWidth: 1400, cols: 3 }, { maxWidth: 'sm', cols: 1 }]}>
        <StatCard label="Total dana" value={shortRp(total)} foot={`${rupiah(total)} · saldo awal, top up, penambahan`} color="blue" icon={<IconWallet size={20} />} />
        <StatCard label="Sisa dana" value={shortRp(total - used - expired)} foot={`${rupiah(total - used - expired)}${expired ? ` · setelah saldo hangus ${rupiah(expired)}` : ''}`} color="teal" icon={<IconWallet size={20} />} />
        <StatCard label="Dana terpakai" value={shortRp(used)} foot={`${rupiah(used)}${total ? ` · ${Math.round((used / total) * 100)}% dari total` : ''}`} color="red" icon={<IconWallet size={20} />} />
        <StatCard label="Peserta yang menggunakan" value={num(users)} foot="Pegawai yang kelasnya dibayar wallet" color="yellow" icon={<IconUsers size={20} />} />
        <StatCard label="Jumlah transaksi" value={num(rows.length)} color="gray" icon={<IconClock size={20} />} />
      </SimpleGrid>
      <Surface>
        <ReportTable title="Laporan wallet" columns={columns} rows={rows} />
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
          <TextInput label="Cari entitas" icon={<IconSearch size={16} />} placeholder="Nama entitas" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ width: 260, maxWidth: '100%' }} />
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
            { value: 'classes', label: 'Kursus dan kelas' },
            ...(scope.kind === 'admin' ? [{ value: 'wallet', label: 'Wallet' }] : []),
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
          {data.hasSample && !['entities', 'wallet'].includes(tab) && (
            <Alert color="blue" radius="md" mb="md" icon={<IconInfoCircle size={18} />}>
              Prototype: selain pendaftaran nyata, peserta kelas dilengkapi data contoh sesuai jumlah kursi terisi (sama dengan Dashboard).
            </Alert>
          )}
          {tab === 'people' && <PeopleTab data={data} />}
          {tab === 'certs' && <CertTab data={data} />}
          {tab === 'classes' && <ClassTab data={data} />}
          {tab === 'wallet' && data.wallet && <WalletTab data={data} />}
          {tab === 'entities' && <EntityTab data={data} />}
        </>
      )}
    </>
  );
}
