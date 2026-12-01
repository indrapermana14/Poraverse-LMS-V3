import { csvCell } from '@/data/sheetSafe';
import { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Drawer,
  Group,
  Modal,
  MultiSelect,
  Pagination,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { DatePicker, DateRangePicker } from '@mantine/dates';
import { IconAlertTriangle, IconCalendarDue, IconDownload, IconChevronDown, IconChevronUp, IconCertificate, IconCircleCheck, IconFileSpreadsheet, IconPlus, IconSearch, IconShieldCheck, IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { ENTITIES, PEOPLE, USERS } from '@/data/seed';
import { CERT_CHANNELS, TEMPLATE_CATEGORIES } from '@/data/seedExtra';
import { useCertRecords, useCertTemplates, useExpiryRecap, useIssueCertificates, useScope } from '@/data/hooks';
import { formatDate, toDate, toDateString } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';
import CertificateStage, { sampleVars } from './certRender';
import CertAnalytics from './CertAnalytics';
import { CertDetailModal, ChannelBadge, DownloadCertButton, RecordStatusBadge, VERIFICATION, lastSyncText } from './CertDialogs';
import { downloadXls } from '@/components/download';
import { employeeDims } from '@/data/dashboardApi';
import { CERT_RECORD_STATUS } from '@/data/rules';

// Lebar minimum supaya kolom tidak terhimpit; pembungkus menggulir ke samping.
const tableSx = {
  minWidth: 880,
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE', whiteSpace: 'nowrap' },
};

function Stat({ icon: Icon, label, value, color, active, onClick }) {
  return (
    <UnstyledButton onClick={onClick} sx={{ flex: 1, flexGrow: '1 !important' }}>
      <Paper p="md" sx={{ border: `1px solid ${active ? '#0B5FA5' : '#E4E8EE'}`, borderRadius: 14, background: active ? '#F5F9FE' : '#fff' }}>
        <Group spacing="sm" noWrap>
          <ThemeIcon size={40} radius="md" variant="light" color={color}>
            <Icon size={20} />
          </ThemeIcon>
          <Box>
            <Text size="xs" color="dimmed">
              {label}
            </Text>
            <Text weight={800} sx={{ fontSize: 22, lineHeight: 1.1 }}>
              {value.toLocaleString('id-ID')}
            </Text>
          </Box>
        </Group>
      </Paper>
    </UnstyledButton>
  );
}

function downloadCsv(rows, name) {
  const head = ['Nama', 'NIPP', 'Entitas', 'Sertifikat', 'Jenis', 'Nomor', 'Terbit', 'Berakhir', 'Sumber'];
  const esc = csvCell;
  const body = rows.map((r) => [r.name, r.nipp, r.entityName, r.title, r.kind, r.number, r.issuedAt, r.expiresAt || 'Seumur hidup', CERT_CHANNELS[r.source]?.label].map(esc).join(','));
  const blob = new Blob([`﻿${[head.map(esc).join(','), ...body].join('\n')}`], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// Daftar sertifikat lintas kanal (Admin), sertifikat kelas milik Vendor, atau
// kelas mitra Subcon.
// Unduh daftar sertifikat yang sedang tersaring (semua halaman, bukan hanya yang tampil).
function downloadList(list) {
  const statusText = (r) => (r.verification && r.verification !== 'VERIFIED' ? VERIFICATION[r.verification]?.label : CERT_RECORD_STATUS[r.status || 'ACTIVE']?.label) || '-';
  downloadXls(
    ['No', 'Nama', 'NIPP', 'Entitas', 'Organisasi', 'Rumpun jabatan', 'Fungsi jabatan', 'Kursus atau pelatihan', 'Kelas', 'Jenis sertifikat', 'Sumber', 'Penerbit', 'Nomor sertifikat', 'Tanggal terbit', 'Berlaku sampai', 'Status'],
    list.map((r, i) => {
      const d = employeeDims(r.nipp);
      return [i + 1, r.name, r.nipp, r.entityName, d.org, d.rumpun, d.fungsi, r.title, r.className || '-', r.kind, CERT_CHANNELS[r.source]?.label || r.source, r.issuer || r.penyelenggara || '-', r.number || '-', r.issuedAt || '-', r.expiresAt || 'Seumur hidup', statusText(r)];
    }),
    `daftar-sertifikat-${dayjs().format('YYYY-MM-DD')}`,
    `Daftar sertifikat · diunduh ${dayjs().format('D MMM YYYY')} · ${list.length} sertifikat`,
  );
}

export default function CertRecordsTab() {
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const { data, isLoading } = useCertRecords();
  const recap = useExpiryRecap();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('ALL');
  const [channel, setChannel] = useState('ALL');
  const [entity, setEntity] = useState('ALL');
  const [range, setRange] = useState([null, null]);
  // Periode sertifikat: sertifikat yang masa berlakunya bersinggungan dengan periode; bawaan tahun ini.
  const yearRange = () => [dayjs().startOf('year').toDate(), dayjs().endOf('year').toDate()];
  const [valid, setValid] = useState(yearRange);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState('8');
  const [detail, setDetail] = useState(null);
  const [issueOpen, setIssueOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [showCharts, setShowCharts] = useState(true);

  const rows = data?.rows || [];
  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return rows.filter((r) => {
      if (term && !`${r.name} ${r.nipp} ${r.title} ${r.number}`.toLowerCase().includes(term)) return false;
      if (status === 'PENDING' && r.verification !== 'PENDING') return false;
      if (!['ALL', 'PENDING'].includes(status) && (r.status !== status || r.verification === 'PENDING')) return false;
      if (channel !== 'ALL' && r.source !== channel) return false;
      if (entity !== 'ALL' && r.entityId !== entity) return false;
      const from = toDateString(range[0]);
      const to = toDateString(range[1]);
      if (from && (r.issuedAt || '') < from) return false;
      if (to && (r.issuedAt || '') > to) return false;
      const vFrom = toDateString(valid[0]);
      const vTo = toDateString(valid[1]);
      if (vTo && r.issuedAt && r.issuedAt > vTo) return false;
      if (vFrom && r.expiresAt && r.expiresAt < vFrom) return false;
      return true;
    });
  }, [rows, q, status, channel, entity, range, valid]);

  if (isLoading) return <PageLoader />;

  const count = (fn) => rows.filter(fn).length;
  const per = Number(perPage);
  const pages = Math.max(1, Math.ceil(filtered.length / per));
  const shown = filtered.slice((Math.min(page, pages) - 1) * per, Math.min(page, pages) * per);
  const validDefault = toDateString(valid[0]) === toDateString(yearRange()[0]) && toDateString(valid[1]) === toDateString(yearRange()[1]);
  const filtersOn = q || status !== 'ALL' || channel !== 'ALL' || entity !== 'ALL' || range[0] || range[1] || !validDefault;
  const reset = () => {
    setQ('');
    setStatus('ALL');
    setChannel('ALL');
    setEntity('ALL');
    setRange([null, null]);
    setValid(yearRange());
    setPage(1);
  };
  const decemberYear = dayjs().year();

  return (
    <Stack spacing="md">

      {admin && (recap.data || []).length > 0 && (
        <Alert color="yellow" radius="md" icon={<IconCalendarDue size={20} />} title={`Rekap kadaluarsa Desember ${decemberYear}`}>
          <Group position="apart" spacing="sm">
            <Text size="sm">
              {recap.data.length} sertifikat berakhir bulan Desember. Gunakan rekap ini untuk perencanaan TNA dan uji kompetensi ulang.
            </Text>
            <Button size="xs" variant="white" leftIcon={<IconFileSpreadsheet size={14} />} onClick={() => setRecapOpen(true)}>
              Lihat rekap
            </Button>
          </Group>
        </Alert>
      )}

      <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
        <Group spacing="sm" align="flex-end">
          <TextInput
            icon={<IconSearch size={16} />}
            placeholder="Cari nama, NIPP, kursus, atau nomor"
            value={q}
            onChange={(e) => {
              setQ(e.currentTarget.value);
              setPage(1);
            }}
            sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }}
          />
          <Select
            value={status}
            onChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
            data={[
              { value: 'ALL', label: 'Status: semua' },
              { value: 'ACTIVE', label: 'Diterbitkan' },
              { value: 'EXPIRING', label: 'Segera kadaluarsa' },
              { value: 'EXPIRED', label: 'Kadaluarsa' },
              ...(admin ? [{ value: 'PENDING', label: 'Menunggu persetujuan' }] : []),
            ]}
            sx={{ width: 190, maxWidth: '100%' }}
          />
          {admin && (
            <>
              <Select
                value={channel}
                onChange={(v) => {
                  setChannel(v);
                  setPage(1);
                }}
                data={[{ value: 'ALL', label: 'Kanal: semua' }, ...Object.entries(CERT_CHANNELS).map(([value, c]) => ({ value, label: `${c.label} (${c.note})` }))]}
                sx={{ width: 220, maxWidth: '100%' }}
              />
              <Select
                value={entity}
                onChange={(v) => {
                  setEntity(v);
                  setPage(1);
                }}
                data={[{ value: 'ALL', label: 'Entitas: semua' }, ...ENTITIES.filter((e) => scope.entityIds?.includes(e.id)).map((e) => ({ value: e.id, label: e.short }))]}
                sx={{ width: 170, maxWidth: '100%' }}
              />
            </>
          )}
          <DateRangePicker
            placeholder="Periode sertifikat: semua"
            label="Periode sertifikat"
            description="Sertifikat yang berlaku dalam periode ini"
            locale="id"
            inputFormat="D MMM YYYY"
            labelSeparator="–"
            value={valid}
            onChange={(v) => {
              setValid(v);
              setPage(1);
            }}
            clearable
            allowSingleDateInRange
            sx={{ width: 250, maxWidth: '100%' }}
          />
          <DateRangePicker
            label="Periode terbit"
            description="Tanggal sertifikat diterbitkan"
            placeholder="Periode terbit: semua"
            locale="id"
            inputFormat="D MMM YYYY"
            labelSeparator="–"
            value={range}
            onChange={(v) => {
              setRange(v);
              setPage(1);
            }}
            clearable
            allowSingleDateInRange
            sx={{ width: 250, maxWidth: '100%' }}
            aria-label="Periode terbit"
          />
          {filtersOn && (
            <Button variant="subtle" leftIcon={<IconX size={14} />} onClick={reset}>
              Hapus filter
            </Button>
          )}
        </Group>
        <Group position="apart" mt="md">
          <Text size="xs" color="dimmed">
            {admin ? `${lastSyncText(data.lastSyncAt)} dengan SAP · dijalankan Superadmin` : `${rows.length} sertifikat dari kelas ${scope.kind === 'vendor' ? 'Vendor Anda' : 'yang materinya Anda susun'}`}
          </Text>
          <Group spacing="sm">
            {scope.kind !== 'subcon' && (
              <Button leftIcon={<IconPlus size={16} />} onClick={() => setIssueOpen(true)}>
                Buat sertifikat
              </Button>
            )}
          </Group>
        </Group>
      </Paper>

      <SimpleGrid cols={admin ? 4 : 3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <Stat icon={IconCertificate} label="Total sertifikat" value={rows.length} color="pelindo" active={status === 'ALL'} onClick={() => setStatus('ALL')} />
        <Stat icon={IconCircleCheck} label="Diterbitkan (aktif)" value={count((r) => r.status === 'ACTIVE' || r.status === 'EXPIRING')} color="teal" active={status === 'ACTIVE'} onClick={() => setStatus('ACTIVE')} />
        <Stat icon={IconAlertTriangle} label="Kadaluarsa" value={count((r) => r.status === 'EXPIRED')} color="red" active={status === 'EXPIRED'} onClick={() => setStatus('EXPIRED')} />
        {admin && <Stat icon={IconShieldCheck} label="Menunggu persetujuan" value={count((r) => r.verification === 'PENDING')} color="yellow" active={status === 'PENDING'} onClick={() => setStatus('PENDING')} />}
      </SimpleGrid>

      <Group position="apart" mt={4}>
        <Box>
          <Text weight={700} size="lg">
            Analitik sertifikat
          </Text>
          <Text size="xs" color="dimmed">
            Mengikuti filter di atas · berlaku {valid[0] && valid[1] ? `${formatDate(toDateString(valid[0]))} – ${formatDate(toDateString(valid[1]))}` : 'semua periode'}
          </Text>
        </Box>
        <Button variant="subtle" size="xs" leftIcon={showCharts ? <IconChevronUp size={14} /> : <IconChevronDown size={14} />} onClick={() => setShowCharts((v) => !v)}>
          {showCharts ? 'Sembunyikan grafik' : 'Tampilkan grafik'}
        </Button>
      </Group>
      {showCharts && <CertAnalytics rows={filtered} />}

      <Group position="apart" mt={4}>
        <Text weight={700} size="lg">
          Daftar sertifikat
        </Text>
        <Button variant="default" leftIcon={<IconDownload size={16} />} disabled={!filtered.length} onClick={() => downloadList(filtered)}>
          Unduh Excel ({filtered.length})
        </Button>
      </Group>
      <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16, overflow: 'hidden' }}>
        {shown.length === 0 ? (
          <EmptyState title="Tidak ada sertifikat" body={filtersOn ? 'Coba ubah atau hapus filter.' : 'Sertifikat akan muncul setelah peserta menyelesaikan kelas.'} />
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table verticalSpacing={12} horizontalSpacing={16} sx={tableSx} highlightOnHover>
              <thead>
                <tr>
                  <th>No</th>
                  <th>Pegawai</th>
                  <th>Entitas</th>
                  <th>Kursus atau pelatihan</th>
                  <th>Periode sertifikat</th>
                  <th>Status</th>
                  <th>Sumber</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((r, i) => (
                  <tr key={r.id}>
                    <td>{(Math.min(page, pages) - 1) * per + i + 1}</td>
                    <td>
                      <Text size="sm" weight={600}>
                        {r.name}
                      </Text>
                      <Text size="xs" color="dimmed">
                        NIPP {r.nipp}
                      </Text>
                    </td>
                    <td>
                      <Text size="sm">{r.entityName}</Text>
                    </td>
                    <td style={{ maxWidth: 260 }}>
                      <Text size="sm" lineClamp={2}>
                        {r.title}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {r.kind}
                        {r.className ? ` · ${r.className}` : ''}
                      </Text>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Text size="sm">{formatDate(r.issuedAt)}</Text>
                      <Text size="xs" color="dimmed">
                        s.d. {r.expiresAt ? formatDate(r.expiresAt) : 'seumur hidup'}
                      </Text>
                    </td>
                    <td>
                      <RecordStatusBadge r={r} />
                    </td>
                    <td>
                      <ChannelBadge source={r.source} />
                    </td>
                    <td>
                      <Group spacing={6} noWrap>
                        <Button size="xs" variant={r.verification === 'PENDING' && admin ? 'filled' : 'light'} onClick={() => setDetail(r.id)}>
                          {r.verification === 'PENDING' && admin ? 'Periksa' : 'Detail'}
                        </Button>
                        <DownloadCertButton id={r.id} />
                      </Group>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Box>
        )}
        <Group position="apart" p="md" sx={{ borderTop: '1px solid #E4E8EE' }}>
          <Group spacing="xs">
            <Text size="xs" color="dimmed">
              Tampilkan
            </Text>
            <Select
              size="xs"
              value={perPage}
              onChange={(v) => {
                setPerPage(v);
                setPage(1);
              }}
              data={['8', '16', '32']}
              sx={{ width: 70 }}
            />
            <Text size="xs" color="dimmed">
              {filtered.length ? `${(Math.min(page, pages) - 1) * per + 1}–${Math.min(Math.min(page, pages) * per, filtered.length)} dari ${filtered.length}` : '0'} sertifikat
            </Text>
          </Group>
          <Pagination page={Math.min(page, pages)} onChange={setPage} total={pages} size="sm" />
        </Group>
      </Paper>

      <CertDetailModal id={detail} onClose={() => setDetail(null)} canVerify={admin} />
      <IssueDrawer opened={issueOpen} onClose={() => setIssueOpen(false)} />
      <Modal opened={recapOpen} onClose={() => setRecapOpen(false)} size={760} centered title={<Text weight={700}>Rekap kadaluarsa Desember {decemberYear}</Text>}>
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            Sertifikat yang berakhir bulan Desember {decemberYear}. Unduh untuk dibagikan ke tim TNA dan perencanaan uji kompetensi ulang.
          </Text>
          <Table fontSize="xs" verticalSpacing={6}>
            <thead>
              <tr>
                <th>Pegawai</th>
                <th>Sertifikat</th>
                <th>Berakhir</th>
                <th>Sumber</th>
              </tr>
            </thead>
            <tbody>
              {(recap.data || []).map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.name} · {r.nipp}
                    <Text size="xs" color="dimmed">
                      {r.entityName}
                    </Text>
                  </td>
                  <td>{r.title}</td>
                  <td>{formatDate(r.expiresAt)}</td>
                  <td>
                    <ChannelBadge source={r.source} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Group position="right">
            <Button variant="default" onClick={() => setRecapOpen(false)}>
              Tutup
            </Button>
            <Button leftIcon={<IconFileSpreadsheet size={16} />} onClick={() => downloadCsv(recap.data || [], `rekap-kadaluarsa-desember-${decemberYear}`)}>
              Unduh rekap (CSV)
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}

const PERSON_OPTIONS = [
  { value: USERS.peserta.id, label: `${USERS.peserta.name} · ${USERS.peserta.nipp}` },
  ...PEOPLE.map((p) => ({ value: p.id, label: `${p.name} · ${p.nipp}` })),
];
const EMPTY = { title: '', className: '', issuedAt: toDateString(new Date()), templateId: null, participantIds: [] };

// Penerbitan sertifikat manual, mis. untuk pelatihan tatap muka di luar kelas LMS.
function IssueDrawer({ opened, onClose }) {
  const scope = useScope();
  const templates = useCertTemplates();
  const issue = useIssueCertificates();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(false);
  const active = (templates.data || []).filter((t) => t.status === 'ACTIVE' && (t.ownerType === 'corpu' || t.canEdit));
  const tpl = active.find((t) => t.id === v.templateId);
  const set = (k) => (val) => {
    setV((x) => ({ ...x, [k]: val }));
    setErrors((e) => ({ ...e, [k]: null }));
  };
  const close = () => {
    onClose();
    setTimeout(() => {
      setV(EMPTY);
      setErrors({});
      setConfirm(false);
    }, 200);
  };
  const check = () => {
    const e = {};
    if (!v.title.trim()) e.title = 'Isi nama kursus atau pelatihan';
    if (!v.issuedAt) e.issuedAt = 'Isi tanggal terbit';
    if (!v.templateId) e.templateId = 'Pilih template';
    if (!v.participantIds.length) e.participantIds = 'Pilih minimal satu peserta';
    setErrors(e);
    if (!Object.keys(e).length) setConfirm(true);
  };
  const first = PERSON_OPTIONS.find((o) => o.value === v.participantIds[0]);

  return (
    <Drawer opened={opened} onClose={close} position="right" size={720} padding="xl" title={<Text weight={700} size="lg">Buat sertifikat</Text>}>
      <Box sx={{ height: 'calc(100vh - 90px)', overflowY: 'auto', paddingRight: 4 }}>
        <Stack spacing="md" pb="xl">
          <Text size="sm" color="dimmed">
            Terbitkan sertifikat untuk pelatihan yang tidak berjalan sebagai kelas LMS. Sertifikat kelas LMS terbit otomatis saat peserta menyelesaikan kelas.
          </Text>
          <Text weight={600}>1. Informasi sertifikat</Text>
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <TextInput label="Nama kursus atau pelatihan" withAsterisk value={v.title} onChange={(e) => set('title')(e.currentTarget.value)} error={errors.title} />
            <TextInput label="Nama kelas atau angkatan" placeholder="Opsional" value={v.className} onChange={(e) => set('className')(e.currentTarget.value)} />
            <DatePicker label="Tanggal terbit" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(v.issuedAt)} onChange={(d) => set('issuedAt')(toDateString(d))} error={errors.issuedAt} zIndex={400} />
          </SimpleGrid>
          <Text weight={600}>2. Pilih template</Text>
          {errors.templateId && (
            <Text size="xs" color="red">
              {errors.templateId}
            </Text>
          )}
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            {active.map((t) => (
              <UnstyledButton key={t.id} onClick={() => set('templateId')(t.id)}>
                <Paper p="xs" sx={{ border: `2px solid ${v.templateId === t.id ? '#0B5FA5' : '#E4E8EE'}`, borderRadius: 12 }}>
                  <CertificateStage template={t} data={sampleVars(t)} width={300} />
                  <Text size="sm" weight={600} mt={6} lineClamp={1}>
                    {t.title}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {TEMPLATE_CATEGORIES[t.category]?.label} · {t.ownerName}
                  </Text>
                </Paper>
              </UnstyledButton>
            ))}
          </SimpleGrid>
          <Text weight={600}>3. Peserta</Text>
          <MultiSelect
            data={PERSON_OPTIONS}
            value={v.participantIds}
            onChange={set('participantIds')}
            searchable
            placeholder="Cari nama atau NIPP"
            error={errors.participantIds}
            withinPortal
          />
          {tpl && first && (
            <Box>
              <Text size="xs" color="dimmed" mb={4}>
                Pratinjau untuk {first.label}
              </Text>
              <CertificateStage
                template={tpl}
                data={sampleVars(tpl, { nama_peserta: first.label.split(' · ')[0], nipp: first.label.split(' · ')[1], nama_kursus: v.title || '-', nama_kelas: v.className || '-', tanggal_terbit: dayjs(v.issuedAt).format('D MMMM YYYY') })}
                width={620}
              />
            </Box>
          )}
          <Group position="right">
            <Button variant="default" onClick={close}>
              Batal
            </Button>
            <Button onClick={check}>Terbitkan</Button>
          </Group>
        </Stack>
      </Box>
      <Modal opened={confirm} onClose={() => setConfirm(false)} centered zIndex={400} title={<Text weight={700}>Terbitkan sertifikat?</Text>}>
        <Text size="sm">
          {v.participantIds.length} sertifikat “{v.title}” akan terbit dengan template {tpl?.title}. Nomor sertifikat dibuat otomatis.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Batal
          </Button>
          <Button
            loading={issue.isLoading}
            onClick={() =>
              issue.mutate({ ...v, scope }, {
                onSuccess: () => {
                  setConfirm(false);
                  close();
                },
              })
            }
          >
            Terbitkan
          </Button>
        </Group>
      </Modal>
    </Drawer>
  );
}
