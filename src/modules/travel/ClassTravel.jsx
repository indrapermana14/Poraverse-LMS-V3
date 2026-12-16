// Admin/Vendor: izin perjalanan dinas dan surat peserta satu kelas offline.
import { useState } from 'react';
import { Alert, Badge, Box, Button, Checkbox, Group, Modal, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, Textarea, TextInput } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconDownload, IconFileText, IconPlane, IconSearch, IconSend } from '@tabler/icons-react';
import { useClassTravel, useFixCity, useIssueLetters, useReturnLetters, useSaveTravelBA, useScope, useSubmitLetters } from '@/data/hooks';
import { CITIES, TRAVEL_COST, TRAVEL_STATUS } from '@/data/travelData';
import { formatDate, formatDateRange, toDate, toDateString } from '@/data/format';
import { downloadExcel } from '@/components/download';
import SortHead, { sortRows, useSort } from '@/components/SortHead';
import { MIN_REASON } from '@/data/notify';
import { SendModal, TripModal } from './TripModals';
import { EmptyState, PageLoader, StatCard, Surface } from '@/components/ui';

const ORDER = ['SUBMITTED', 'APPROVED', 'WAITING', 'ISSUED', 'REJECTED', 'EXPIRED', 'LOCAL'];
const LOCAL = { label: 'Tidak perlu SPPD', color: 'gray' };
const COLUMNS = [
  ['person', 'Peserta', (r) => r.person.name],
  ['from', 'Kota kantor', (r) => r.from],
  ['supervisor', 'Atasan', (r) => r.supervisor?.name || null],
  ['status', 'Status', (r) => ORDER.indexOf(r.status)],
];
const byStatus = (a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.person.name.localeCompare(b.person.name, 'id');

function LetterModal({ rows, data, onClose }) {
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const issueMut = useIssueLetters();
  const submit = useSubmitLetters();
  const issue = admin ? issueMut : submit;
  const giveBack = useReturnLetters();
  const [back, setBack] = useState(null);
  // Satu peserta: lanjutkan isian Vendor. Beberapa pengajuan: terbitkan sesuai isian masing-masing.
  const asIs = admin && rows.length > 1 && rows.every((r) => r.proposal);
  const submitted = admin && rows.every((r) => r.proposal);
  // Beberapa peserta: isian lama dipakai hanya bila semuanya sama.
  const key = (x) => x && [x.depart, x.back, x.purpose, x.cost, x.costOwner].join('|');
  const olds = rows.map((r) => r.proposal || r.returned?.form || null);
  const prior = olds.every((x) => x && key(x) === key(olds[0])) ? olds[0] : null;
  const replaced = !asIs && !prior && olds.some(Boolean);
  const [f, setF] = useState(prior ? { depart: prior.depart, back: prior.back, purpose: prior.purpose, cost: prior.cost, costOwner: prior.costOwner } : { depart: data.startDate, back: data.noEndDate ? data.startDate : data.endDate, purpose: `Mengikuti ${rows[0].courseTitle} (${data.name})`, cost: 'uks', costOwner: '' });
  const [show, setShow] = useState(false);
  const set = (p) => setF((x) => ({ ...x, ...p }));
  const e = {
    depart: !f.depart ? 'Isi tanggal berangkat' : f.depart > data.startDate ? 'Paling lambat tanggal mulai kelas' : null,
    back: !f.back ? 'Isi tanggal kembali' : f.back < f.depart ? 'Tidak boleh sebelum tanggal berangkat' : !data.noEndDate && f.back < data.endDate ? 'Paling cepat tanggal selesai kelas' : null,
    purpose: f.purpose.trim() ? null : 'Isi keperluan perjalanan',
    costOwner: f.cost === 'uko' && !f.costOwner.trim() ? 'Isi pemilik anggaran' : null,
  };
  const err = (k) => (show ? e[k] : null);
  return (
    <Modal opened onClose={onClose} centered size={620} zIndex={400} title={<Text weight={700}>{admin ? 'Terbitkan' : 'Ajukan'} surat perjalanan dinas ({rows.length} peserta)</Text>}>
      <Stack spacing="md">
        <Box p="sm" sx={{ background: '#F8FAFC', borderRadius: 10 }}>
          {rows.map((r) => (
            <Text size="sm" key={r.id}>
              <b>{r.person.name}</b> · {r.from || 'kota belum diketahui'} ke {data.city} · diizinkan {r.decidedBy}
              {r.proposal && ` · diajukan ${r.proposal.by || 'Vendor'}: ${formatDate(r.proposal.depart)} sampai ${formatDate(r.proposal.back)}`}
            </Text>
          ))}
        </Box>
        {rows.filter((r) => r.returned).map((r) => (
          <Alert key={r.id} color="orange" radius="md" p="sm">
            {rows.length > 1 && `${r.person.name}: `}dikembalikan {r.returned.by || 'Admin Corpu'}: {r.returned.reason}
            {replaced && r.returned.form && ` · isian sebelumnya ${formatDate(r.returned.form.depart)} sampai ${formatDate(r.returned.form.back)}`}
          </Alert>
        ))}
        {replaced && (
          <Text size="sm" color="orange">
            Isian sebelumnya berbeda-beda. Isian di bawah dipakai untuk semua peserta terpilih; proses satu per satu bila tidak sama.
          </Text>
        )}
        {asIs && <Text size="sm">Surat diterbitkan sesuai isian yang diajukan untuk tiap peserta.</Text>}
        {!asIs && (
        <>
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          <DatePicker label="Tanggal berangkat" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(f.depart)} maxDate={toDate(data.startDate)} onChange={(d) => set({ depart: toDateString(d) })} error={err('depart')} zIndex={500} withinPortal />
          <DatePicker label="Tanggal kembali" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(f.back)} minDate={toDate(data.noEndDate ? data.startDate : data.endDate)} onChange={(d) => set({ back: toDateString(d) })} error={err('back')} zIndex={500} withinPortal />
        </SimpleGrid>
        <Textarea label="Keperluan" withAsterisk autosize minRows={2} value={f.purpose} onChange={(x) => set({ purpose: x.currentTarget.value })} error={err('purpose')} />
        <Box>
          <Text size="sm" weight={500} mb={6}>
            Beban biaya
          </Text>
          <SegmentedControl value={f.cost} onChange={(cost) => set({ cost })} data={Object.entries(TRAVEL_COST).map(([value, label]) => ({ value, label }))} />
        </Box>
        {f.cost === 'uko' && <TextInput label="Pemilik anggaran" withAsterisk placeholder="Mis. Grup Pengembangan SDM" value={f.costOwner} onChange={(x) => set({ costOwner: x.currentTarget.value })} error={err('costOwner')} />}
        </>
        )}
        {back !== null && <Textarea label="Alasan dikembalikan" withAsterisk description={`Minimal ${MIN_REASON} huruf, dikirim ke Vendor.`} value={back} onChange={(x) => setBack(x.currentTarget.value)} />}
        <Text size="xs" color="dimmed">
          Nama, unit, kota, kelas, dan atasan terisi otomatis. Nomor surat dibuat sistem{admin ? '' : ' saat diterbitkan Admin Corpu'}. Tanda tangan lewat PEO (menunggu integrasi). Transportasi dan hotel diatur setelah surat terbit.
        </Text>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        {submitted && (
          <Button
            variant="light"
            color="orange"
            loading={giveBack.isLoading}
            disabled={back !== null && back.trim().length < MIN_REASON}
            onClick={() => (back === null ? setBack('') : giveBack.mutate({ scope, ids: rows.map((r) => r.id), reason: back }, { onSuccess: onClose }))}
          >
            Kembalikan ke Vendor
          </Button>
        )}
        <Button
          disabled={back !== null}
          loading={issue.isLoading}
          onClick={() => {
            setShow(true);
            if (!asIs && Object.values(e).some(Boolean)) return;
            issue.mutate({ scope, ids: rows.map((r) => r.id), form: asIs ? null : f }, { onSuccess: onClose });
          }}
        >
          {admin ? 'Terbitkan' : 'Ajukan ke Admin'}
        </Button>
      </Group>
    </Modal>
  );
}

function CityModal({ row, onClose }) {
  const scope = useScope();
  const fix = useFixCity();
  const [city, setCity] = useState(row.from);
  return (
    <Modal opened onClose={onClose} centered size={480} zIndex={400} title={<Text weight={700}>Betulkan kota kantor</Text>}>
      <Stack spacing="md">
        <Select label={`Kota kantor ${row.person.name}`} withAsterisk searchable data={CITIES} value={city} onChange={setCity} withinPortal zIndex={500} />
        <Text size="xs" color="dimmed">
          Sumber aslinya TMS. Kelas yang belum mulai dihitung ulang: kota berbeda perlu izin atasan, sekota langsung terdaftar. Surat yang sudah terbit tidak berubah.
        </Text>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button disabled={!city || city === row.from} loading={fix.isLoading} onClick={() => fix.mutate({ scope, id: row.id, city }, { onSuccess: onClose })}>
          Simpan
        </Button>
      </Group>
    </Modal>
  );
}

// Dicetak: tanpa tombol dan isian, semua kolom muat satu lembar A4.
const PRINT = {
  '@media print': {
    '& button, & a, & input, & .mantine-Input-wrapper, & .mantine-Checkbox-root': { display: 'none !important' },
    '&&&& table': { minWidth: 0, zoom: 0.8 },
    '& th:first-of-type, & td:first-of-type, & th svg': { display: 'none' },
    '&&&& td, &&&& th': { minWidth: '0 !important', padding: '5px 6px !important', whiteSpace: 'normal' },
    '& tr': { breakInside: 'avoid' },
    '& thead': { display: 'table-row-group' },
    '& th button': { display: 'inline-flex !important', padding: '0 !important' },
  },
};

const tripText = (t) => (!t ? 'Belum diatur' : [t.transport && `${t.go.mode}, ${t.back.mode}`, t.hotel && `${t.hotelName} (${t.bed})`].filter(Boolean).join(' · '));

export default function ClassTravel({ classId }) {
  const { data, isLoading } = useClassTravel(classId);
  const [status, setStatus] = useState(null);
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState([]);
  const [make, setMake] = useState(null);
  const [trip, setTrip] = useState(null);
  const [send, setSend] = useState(null);
  const [sort, toggleSort] = useSort();
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const saveBA = useSaveTravelBA();
  const [city, setCity] = useState(null);
  if (isLoading) return <PageLoader />;
  if (!data) return <EmptyState title="Data tidak tersedia" body="Kursus diarsipkan atau di luar cakupan Anda." />;
  const all = [...data.rows, ...data.local.map((r) => ({ ...r, status: 'LOCAL', supervisor: null }))];
  const list = sortRows(all.filter((r) => (!status || r.status === status) && (!q || `${r.person.name} ${r.person.nipp}`.toLowerCase().includes(q.toLowerCase()))).sort(byStatus), COLUMNS, sort, byStatus);
  // Yang bisa dicentang: siap dibuat surat, atau surat terbit yang belum dikirim.
  const ready = list.filter((r) => r.status === 'APPROVED' || (admin && r.status === 'SUBMITTED') || (r.status === 'ISSUED' && !r.sent));
  const chosen = ready.filter((r) => picked.includes(r.id));
  const toLetter = chosen.filter((r) => ['APPROVED', 'SUBMITTED'].includes(r.status));
  // Isian tiap pengajuan bisa berbeda, jadi tidak dicampur dengan yang belum diajukan.
  const mixed = toLetter.some((r) => r.proposal) && toLetter.some((r) => !r.proposal);
  const toTrip = chosen.filter((r) => r.status === 'ISSUED');
  const toSend = toTrip.filter((r) => r.trip);
  const done = () => {
    setCity(null);
    setMake(null);
    setTrip(null);
    setSend(null);
    setPicked([]);
  };
  const count = (s) => all.filter((r) => r.status === s).length;
  const issued = data.rows.filter((r) => r.status === 'ISSUED');
  const missing = data.ba ? issued.filter((r) => !data.ba.ids.includes(r.id)).length : 0;
  const noBoss = data.rows.filter((r) => r.status === 'WAITING' && !r.supervisor).length;
  const statusOf = (s) => TRAVEL_STATUS[s] || LOCAL;
  const download = () =>
    downloadExcel(
      ['Peserta', 'NIPP', 'Unit', 'Kota kantor', 'Kota kelas', 'Atasan', 'Status', 'Diputuskan', 'Alasan', 'Nomor surat', 'Berangkat', 'Kembali', 'Transportasi dan hotel', 'Pelindo Travel'],
      list.map((r) => [r.person.name, r.person.nipp, r.person.org, r.from || 'Belum diketahui', data.city || '-', r.supervisor?.name || '-', statusOf(r.status).label, r.decidedAt ? formatDate(r.decidedAt) : '-', r.reason || '-', r.letter?.number || '-', r.letter ? formatDate(r.letter.depart) : '-', r.letter ? formatDate(r.letter.back) : '-', r.letter ? tripText(r.trip) : '-', r.sent ? 'Menunggu integrasi' : '-']),
      `Perjalanan dinas ${data.name}`,
      `Perjalanan dinas - ${data.name}`,
    );
  return (
    <Stack spacing="lg" sx={PRINT}>
      <Text size="sm" color="dimmed">
        {data.name} · {data.city || 'kota belum diisi'}
        {data.location ? ` (${data.location})` : ''} · {formatDateRange(data.startDate, data.endDate, data.noEndDate)}
      </Text>
      {!data.companyPaid && (
        <Alert color="blue" radius="md">
          Peserta kelas ini membayar sendiri, jadi tidak memakai izin perjalanan dinas.
        </Alert>
      )}
      {noBoss > 0 && (
        <Alert color="orange" radius="md">
          {noBoss} peserta belum punya data atasan, jadi belum ada yang bisa mengizinkan. Data atasan diatur di TMS.
        </Alert>
      )}
      <SimpleGrid cols={5} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Menunggu izin" value={count('WAITING')} color="yellow" foot="Belum dijawab atasan" />
        <StatCard label="Siap dibuat surat" value={count('APPROVED')} color="teal" foot="Sudah diizinkan" />
        <StatCard label="Menunggu Admin" value={count('SUBMITTED')} color="yellow" foot="Diajukan Vendor" />
        <StatCard label="Surat terbit" value={count('ISSUED')} color="blue" />
        <StatCard label="Ditolak" value={count('REJECTED')} color="red" foot="Kursi dilepas, biaya kelas tetap" />
      </SimpleGrid>
      <Surface p="md">
        <Group position="apart" spacing="sm">
          <Box>
            <Text weight={700} size="sm">
              Berita acara perjalanan dinas
            </Text>
            <Text size="xs" color="dimmed">
              {data.ba ? `${data.ba.number} · ${data.ba.ids.length} peserta · ${formatDate(data.ba.at)} · tanda tangan menunggu integrasi PEO` : 'Satu per kelas, berisi peserta dengan surat terbit.'}
              {missing > 0 && ` ${missing} peserta belum masuk.`}
            </Text>
          </Box>
          <Group spacing="sm">
            {data.ba && (
              <Button size="xs" variant="default" component="a" href={`/berita-acara/${classId}`} target="_blank" rel="noreferrer">
                Lihat berita acara
              </Button>
            )}
            {(!data.ba || missing > 0) && (
              <Button size="xs" disabled={!issued.length} loading={saveBA.isLoading} onClick={() => saveBA.mutate({ scope, id: classId })}>
                {data.ba ? 'Perbarui berita acara' : 'Buat berita acara'}
              </Button>
            )}
          </Group>
        </Group>
      </Surface>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari peserta" aria-label="Cari peserta" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 200 }} />
          <Select placeholder="Semua status" aria-label="Status perjalanan dinas" data={[...Object.entries(TRAVEL_STATUS).map(([value, s]) => ({ value, label: s.label })), { value: 'LOCAL', label: LOCAL.label }]} value={status} onChange={setStatus} clearable withinPortal sx={{ width: 190 }} />
          <Button variant="default" leftIcon={<IconDownload size={16} />} disabled={!list.length} onClick={download}>
            Unduh Excel
          </Button>
        </Group>
        <Group px="md" pb="md" spacing="sm">
          <Button size="xs" leftIcon={<IconFileText size={14} />} disabled={!toLetter.length || mixed} onClick={() => setMake(toLetter)}>
            {admin ? 'Terbitkan' : 'Ajukan'} surat terpilih ({toLetter.length})
          </Button>
          <Button size="xs" variant="default" leftIcon={<IconPlane size={14} />} disabled={!toTrip.length} onClick={() => setTrip(toTrip)}>
            Atur transportasi dan hotel ({toTrip.length})
          </Button>
          <Button size="xs" variant="default" leftIcon={<IconSend size={14} />} disabled={!toSend.length} onClick={() => setSend(toSend)}>
            Kirim ke Pelindo Travel ({toSend.length})
          </Button>
          {mixed && (
            <Text size="xs" color="orange">
              Pilih hanya yang sudah diajukan Vendor, atau hanya yang belum.
            </Text>
          )}
        </Group>
        <Box sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 1180, '& thead th': { background: '#F8FAFC' } }}>
            <thead>
              <tr>
                <th style={{ width: 40 }}>
                  <Checkbox aria-label="Pilih semua yang bisa diproses" disabled={!ready.length} checked={ready.length > 0 && chosen.length === ready.length} indeterminate={chosen.length > 0 && chosen.length < ready.length} onChange={(e) => setPicked(e.currentTarget.checked ? ready.map((r) => r.id) : [])} />
                </th>
                <SortHead columns={COLUMNS} sort={sort} onToggle={toggleSort} />
                <th>Surat</th>
                <th>Transportasi dan hotel</th>
                <th>Pelindo Travel</th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Checkbox aria-label={`Pilih ${r.person.name}`} disabled={!ready.includes(r)} checked={ready.includes(r) && picked.includes(r.id)} onChange={(e) => setPicked(e.currentTarget.checked ? [...picked, r.id] : picked.filter((x) => x !== r.id))} />
                  </td>
                  <td>
                    <Text weight={600} size="sm">
                      {r.person.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {r.person.nipp} · {r.person.org}
                    </Text>
                  </td>
                  <td>
                    {r.from || 'Belum diketahui'}
                    {admin && data.offline && !data.started && !r.letter && r.status !== 'REJECTED' && (
                      <Button size="xs" compact variant="subtle" px={0} display="block" aria-label={`Betulkan kota ${r.person.name}`} onClick={() => setCity(r)}>
                        Betulkan
                      </Button>
                    )}
                  </td>
                  <td>{r.status === 'LOCAL' ? '-' : r.supervisor?.name || 'Belum ada data'}</td>
                  <td>
                    <Badge color={statusOf(r.status).color} variant="light" sx={{ textTransform: 'none' }}>
                      {statusOf(r.status).label}
                    </Badge>
                    <Text size="xs" color="dimmed">
                      {r.returned ? `Dikembalikan: ${r.returned.reason}` : r.reason || (r.decidedAt ? formatDate(r.decidedAt) : r.requestedAt ? `diminta ${formatDate(r.requestedAt)}` : r.from ? 'Sekota dengan kelas' : '')}
                    </Text>
                  </td>
                  <td>
                    {['APPROVED', 'SUBMITTED'].includes(r.status) && (
                      <Button size="xs" variant="light" aria-label={`${admin ? 'Terbitkan' : 'Ajukan'} surat ${r.person.name}`} onClick={() => setMake([r])}>
                        {admin ? (r.proposal ? 'Periksa' : 'Terbitkan') : r.proposal ? 'Ubah' : 'Ajukan surat'}
                      </Button>
                    )}
                    {r.status === 'ISSUED' && (
                      <>
                        <Text size="xs">{r.letter.number}</Text>
                        <Text size="xs" color="dimmed">
                          Tanda tangan: menunggu PEO
                        </Text>
                        <Button size="xs" compact variant="subtle" px={0} component="a" href={`/surat/${r.id}`} target="_blank" rel="noreferrer">
                          Lihat surat
                        </Button>
                      </>
                    )}
                  </td>
                  <td>
                    {r.status === 'ISSUED' && (
                      <>
                        <Text size="xs">{tripText(r.trip)}</Text>
                        {!r.sent && (
                          <Button size="xs" compact variant="subtle" px={0} aria-label={`Atur perjalanan ${r.person.name}`} onClick={() => setTrip([r])}>
                            {r.trip ? 'Ubah' : 'Atur'}
                          </Button>
                        )}
                      </>
                    )}
                  </td>
                  <td>
                    {r.sent ? (
                      <>
                        <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                          Menunggu integrasi
                        </Badge>
                        <Text size="xs" color="dimmed">
                          {formatDate(r.sent.at)} · {r.sent.fileName}
                        </Text>
                      </>
                    ) : r.trip ? (
                      <Text size="xs" color="dimmed">
                        Siap dikirim
                      </Text>
                    ) : (
                      '-'
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Box>
        {!list.length && <EmptyState icon={<IconPlane size={26} />} title="Belum ada peserta" body="Peserta wajib masuk otomatis saat kelas terbit." />}
      </Surface>
      {make && (
        <LetterModal
          rows={make}
          data={data}
          onClose={done}
        />
      )}
      {city && <CityModal row={city} onClose={done} />}
      {trip && <TripModal rows={trip} data={data} mates={data.rows.filter((r) => r.status === 'ISSUED' && !r.sent)} onClose={done} />}
      {send && <SendModal rows={send} onClose={done} />}
    </Stack>
  );
}
