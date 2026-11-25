// Tim Saya, tab SPPD: izin perjalanan dinas bawahan ke kelas offline.
import { useState } from 'react';
import { Badge, Button, Checkbox, Group, Modal, Select, SimpleGrid, Table, Text, Textarea, TextInput } from '@mantine/core';
import { IconCheck, IconClockPause, IconFileText, IconPlane, IconSearch, IconX } from '@tabler/icons-react';
import { useDecideTravel, useTeamTravel } from '@/data/hooks';
import { TRAVEL_STATUS } from '@/data/travelData';
import { formatDate, formatDateRange } from '@/data/format';
import SortHead, { sortRows, useSort } from '@/components/SortHead';
import { EmptyState, PageLoader, StatCard, Surface } from '@/components/ui';
import { STACKED } from './stacked';

const ORDER = ['WAITING', 'APPROVED', 'SUBMITTED', 'ISSUED', 'REJECTED', 'EXPIRED'];
const CARDS = [
  ['WAITING', 'Menunggu izin', 'yellow', IconClockPause],
  ['APPROVED', 'Diizinkan', 'teal', IconCheck],
  ['REJECTED', 'Ditolak', 'red', IconX],
  ['ISSUED', 'Surat terbit', 'blue', IconFileText],
];
const route = (r) => `${r.from || 'Kota belum diketahui'} ke ${r.to}`;
const COLUMNS = [
  ['person', 'Bawahan', (r) => r.person.name],
  ['course', 'Kursus dan kelas', (r) => r.courseTitle],
  ['route', 'Perjalanan', route],
  ['date', 'Jadwal kelas', (r) => r.startDate],
  ['status', 'Status', (r) => ORDER.indexOf(r.status)],
];
const byStatus = (a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || String(a.startDate).localeCompare(String(b.startDate));

function DecideModal({ rows, approve, onClose }) {
  const decide = useDecideTravel();
  const [reason, setReason] = useState('');
  return (
    <Modal opened onClose={onClose} centered title={<Text weight={700}>{approve ? 'Izinkan perjalanan dinas?' : 'Tolak perjalanan dinas?'}</Text>}>
      {rows.map((r) => (
        <Text size="sm" key={r.id}>
          <b>{r.person.name}</b> · {r.courseTitle} · {route(r)} · {formatDateRange(r.startDate, r.endDate, r.noEndDate)}
        </Text>
      ))}
      <Text size="sm" color="dimmed" mt="sm">
        {approve ? 'Bawahan resmi terdaftar, dan Admin atau Vendor bisa membuat surat perjalanan dinasnya. Keputusan tidak bisa diubah.' : 'Kursi bawahan dilepas. Alasannya dikirim ke bawahan, Admin, dan Vendor. Keputusan tidak bisa diubah.'}
      </Text>
      {!approve && <Textarea mt="md" label="Alasan" description="Minimal 10 huruf." withAsterisk autosize minRows={3} placeholder="Mis. bertugas pada tanggal kelas" value={reason} onChange={(e) => setReason(e.currentTarget.value)} />}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button color={approve ? undefined : 'red'} loading={decide.isLoading} disabled={!approve && reason.trim().length < 10} onClick={() => decide.mutate({ ids: rows.map((r) => r.id), approve, reason }, { onSettled: onClose })}>
          {approve ? `Izinkan${rows.length > 1 ? ` (${rows.length})` : ''}` : `Tolak${rows.length > 1 ? ` (${rows.length})` : ''}`}
        </Button>
      </Group>
    </Modal>
  );
}

export default function TravelTab() {
  const { data = [], isLoading } = useTeamTravel();
  const [status, setStatus] = useState(null);
  const [course, setCourse] = useState(null);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState([]);
  const [ask, setAsk] = useState(null); // { rows, approve }
  const [sort, toggleSort] = useSort();
  if (isLoading) return <PageLoader />;
  const list = sortRows(
    data.filter((r) => (!status || r.status === status) && (!course || r.courseId === course) && (!q || `${r.person.name} ${r.person.nipp} ${r.courseTitle} ${r.to}`.toLowerCase().includes(q.toLowerCase()))).sort(byStatus),
    COLUMNS,
    sort,
    byStatus,
  );
  const waiting = list.filter((r) => r.status === 'WAITING');
  // Yang tersaring keluar atau sudah diputuskan tidak ikut diproses.
  const chosen = waiting.filter((r) => picked.includes(r.id));
  const close = () => {
    setAsk(null);
    setPicked([]);
  };
  return (
    <>
      <SimpleGrid cols={4} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        {CARDS.map(([key, label, color, Icon]) => (
          <StatCard key={key} label={label} value={data.filter((r) => r.status === key).length} color={color} icon={<Icon size={20} />} foot={status === key ? 'Sedang disaring' : 'Klik untuk menyaring'} onClick={() => setStatus(status === key ? null : key)} />
        ))}
      </SimpleGrid>
      <Surface p={0}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, kursus, atau kota" aria-label="Cari perjalanan dinas" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
          <Select placeholder="Semua kursus" aria-label="Kursus" data={[...new Map(data.map((r) => [r.courseId, { value: r.courseId, label: r.courseTitle }])).values()]} value={course} onChange={setCourse} clearable withinPortal sx={{ width: 240 }} />
          <Select placeholder="Semua status" aria-label="Status perjalanan dinas" data={Object.entries(TRAVEL_STATUS).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={setStatus} clearable withinPortal sx={{ width: 180 }} />
        </Group>
        {waiting.length > 0 && (
          <Group px="md" pb="md" spacing="sm">
            <Checkbox label={`Pilih semua yang menunggu (${waiting.length})`} checked={chosen.length === waiting.length} indeterminate={chosen.length > 0 && chosen.length < waiting.length} onChange={(e) => setPicked(e.currentTarget.checked ? waiting.map((r) => r.id) : [])} />
            <Button size="xs" disabled={!chosen.length} onClick={() => setAsk({ rows: chosen, approve: true })}>
              Izinkan terpilih ({chosen.length})
            </Button>
            <Button size="xs" variant="default" color="red" disabled={!chosen.length} onClick={() => setAsk({ rows: chosen, approve: false })}>
              Tolak terpilih ({chosen.length})
            </Button>
          </Group>
        )}
        <Table verticalSpacing={14} horizontalSpacing={16} highlightOnHover sx={STACKED}>
          <thead>
            <tr>
              <th style={{ width: 40 }} aria-label="Pilih" />
              <SortHead columns={COLUMNS} sort={sort} onToggle={toggleSort} />
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => (
              <tr key={r.id}>
                <td>
                  <Checkbox aria-label={`Pilih ${r.person.name}`} disabled={r.status !== 'WAITING'} checked={r.status === 'WAITING' && picked.includes(r.id)} onChange={(e) => setPicked(e.currentTarget.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} />
                </td>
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
                    {r.className} · {r.assigned ? 'peserta wajib' : 'di luar wajib kelas'}
                  </Text>
                </td>
                <td>
                  <Text size="sm">{route(r)}</Text>
                  <Text size="xs" color="dimmed">
                    {r.location || ''}
                  </Text>
                </td>
                <td>{formatDateRange(r.startDate, r.endDate, r.noEndDate)}</td>
                <td>
                  <Badge color={TRAVEL_STATUS[r.status].color} variant="light" sx={{ textTransform: 'none' }}>
                    {TRAVEL_STATUS[r.status].label}
                  </Badge>
                  <Text size="xs" color="dimmed">
                    {r.reason || (r.decidedAt ? `diputuskan ${formatDate(r.decidedAt)}` : `diminta ${formatDate(r.requestedAt)}`)}
                  </Text>
                </td>
                <td>
                  {r.status === 'WAITING' && (
                    <Group spacing={6} noWrap>
                      <Button size="xs" aria-label={`Izinkan ${r.person.name}`} onClick={() => setAsk({ rows: [r], approve: true })}>
                        Izinkan
                      </Button>
                      <Button size="xs" variant="default" aria-label={`Tolak ${r.person.name}`} onClick={() => setAsk({ rows: [r], approve: false })}>
                        Tolak
                      </Button>
                    </Group>
                  )}
                  {r.status === 'ISSUED' && (
                    <Button size="xs" variant="light" component="a" href={`/surat/${r.id}`} target="_blank" rel="noreferrer">
                      Lihat surat
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        {!list.length && <EmptyState icon={<IconPlane size={26} />} title="Tidak ada perjalanan dinas" body="Bawahan yang terdaftar di kelas offline di kota lain akan tampil di sini." />}
      </Surface>
      {ask && <DecideModal rows={ask.rows} approve={ask.approve} onClose={close} />}
    </>
  );
}
