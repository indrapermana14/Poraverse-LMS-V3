import { useMemo, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Checkbox,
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
  UnstyledButton,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconCertificate, IconCloudUpload, IconDownload, IconRefresh, IconSearch, IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { ENTITIES, PEOPLE, USERS } from '@/data/seed';
import { CERT_CHANNELS, TEMPLATE_CATEGORIES } from '@/data/seedExtra';
import { useCertRecords, useCertTemplates, useIssueCertificates, useScope } from '@/data/hooks';
import { formatDate, toDate, toDateString } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';
import PeriodPicker from '@/components/PeriodPicker';
import CertificateStage, { sampleVars } from './certRender';
import { CertDetailModal, ChannelBadge, DownloadCertButton, RecordStatusBadge, SyncModal, lastSyncText, verificationInfo } from './CertDialogs';
import { CertificateMenu, UploadCertificateModal } from './CertUpload';
import { downloadExcel } from '@/components/download';
import { employeeProfile } from '@/data/dashboardApi';
import { CERT_RECORD_STATUS } from '@/data/rules';

// Lebar minimum supaya kolom tidak terhimpit; pembungkus menggulir ke samping.
const tableSx = {
  minWidth: 880,
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE', whiteSpace: 'nowrap' },
};

// Kolom Excel (UAT sertifikat). Pengguna memilih kolom yang diunduh; semua
// tercentang sejak awal. Tautan sertifikat sengaja tidak dicantumkan.
const statusText = (r) => (r.verification && r.verification !== 'VERIFIED' ? verificationInfo(r)?.label : CERT_RECORD_STATUS[r.status || 'ACTIVE']?.label) || '-';
const EXPORT_COLUMNS = [
  { key: 'nama', label: 'Nama', get: (r) => r.name },
  { key: 'nipp', label: 'NIPP', get: (r) => r.nipp },
  { key: 'jabatan', label: 'Jabatan', get: (r, p) => p.jabatan },
  { key: 'unit', label: 'Unit kerja', get: (r, p) => p.unit },
  { key: 'entitas', label: 'Entitas', get: (r) => r.entityName },
  { key: 'statusPekerja', label: 'Status pekerja', get: (r, p) => (p.exit ? `${p.workerStatus} (${p.exit})` : p.workerStatus) },
  { key: 'sertifikat', label: 'Nama sertifikat', get: (r) => r.title },
  { key: 'terbit', label: 'Tanggal terbit', get: (r) => r.issuedAt || '-' },
  { key: 'berakhir', label: 'Tanggal berakhir', get: (r) => r.expiresAt || 'Seumur hidup' },
  { key: 'status', label: 'Status sertifikat', get: (r) => statusText(r) },
  { key: 'sumber', label: 'Sumber', get: (r) => CERT_CHANNELS[r.source]?.label || r.source },
];

function downloadList(list, keys) {
  const cols = EXPORT_COLUMNS.filter((c) => keys.includes(c.key));
  downloadExcel(
    ['No', ...cols.map((c) => c.label)],
    list.map((r, i) => {
      const p = employeeProfile(r.nipp);
      return [i + 1, ...cols.map((c) => c.get(r, p) ?? '-')];
    }),
    `daftar-sertifikat-${dayjs().format('YYYY-MM-DD')}`,
    `Daftar sertifikat · diunduh ${dayjs().format('D MMM YYYY')} · ${list.length} sertifikat`,
  );
}

function ExportModal({ rows, opened, onClose }) {
  const [keys, setKeys] = useState(EXPORT_COLUMNS.map((c) => c.key));
  const all = keys.length === EXPORT_COLUMNS.length;
  return (
    <Modal opened={opened} onClose={onClose} centered size={560} title={<Text weight={700}>Unduh Excel</Text>}>
      <Stack spacing="md">
        <Text size="sm" color="dimmed">
          {rows.length.toLocaleString('id-ID')} baris sesuai filter. Pilih kolom yang ingin diunduh; kolom No selalu ada.
        </Text>
        <Checkbox
          label="Pilih semua"
          checked={all}
          indeterminate={!all && keys.length > 0}
          onChange={() => setKeys(all ? [] : EXPORT_COLUMNS.map((c) => c.key))}
          styles={{ label: { fontWeight: 600 } }}
        />
        <Checkbox.Group value={keys} onChange={setKeys} orientation="vertical" spacing={0}>
          <SimpleGrid cols={2} spacing={8} breakpoints={[{ maxWidth: 'xs', cols: 1 }]} sx={{ width: '100%' }}>
            {EXPORT_COLUMNS.map((c) => (
              <Checkbox key={c.key} value={c.key} label={c.label} />
            ))}
          </SimpleGrid>
        </Checkbox.Group>
        <Text size="xs" color="dimmed">
          Prototype: jabatan, unit kerja, dan status pekerja memakai data contoh per pegawai. Di produk diambil dari data kepegawaian.
        </Text>
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button
            leftIcon={<IconDownload size={16} />}
            disabled={!keys.length || !rows.length}
            onClick={() => {
              downloadList(rows, keys);
              onClose();
            }}
          >
            Unduh
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

const STATUS_OPTIONS = (admin) => [
  { value: 'ALL', label: 'Status: Semua' },
  { value: 'ACTIVE', label: 'Diterbitkan' },
  { value: 'EXPIRING', label: 'Segera kadaluarsa' },
  { value: 'EXPIRED', label: 'Kadaluarsa' },
  ...(admin ? [{ value: 'PENDING', label: 'Menunggu keputusan Admin' }] : []),
];

// Daftar sertifikat lintas kanal (Admin), sertifikat kelas milik Vendor, atau kelas
// mitra Subcon. Satu baris pencarian, filter, Sinkronisasi, dan Tambah sertifikat
// (catatan user 2026-12-10; menggantikan dua filter nama dari UAT sertifikat).
// Tanpa kartu dan analitik (ada di Ringkasan).
// Di ponsel tiap isian selebar layar.
const full = { '@media (max-width: 576px)': { width: '100%' } };
export default function CertRecordsTab({ initialStatus }) {
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const { data, isLoading } = useCertRecords();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState(STATUS_OPTIONS(admin).some((o) => o.value === initialStatus) ? initialStatus : 'ALL');
  const [channel, setChannel] = useState('ALL');
  const [entity, setEntity] = useState('ALL');
  // Periode (bawaan kosong = semua) menyaring menurut tanggal terbit saja, kapan pun
  // sertifikatnya berakhir (catatan user 2026-12-10).
  const [range, setRange] = useState([null, null]);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState('8');
  const [detail, setDetail] = useState(null);
  const [issueOpen, setIssueOpen] = useState(false);
  const [syncOpen, setSyncOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const rows = data?.rows || [];
  const filtered = useMemo(
    () => {
      const term = q.trim().toLowerCase();
      return rows.filter((r) => {
        if (term && !`${r.title} ${r.name} ${r.nipp} ${r.number}`.toLowerCase().includes(term)) return false;
        if (status === 'PENDING' && r.verification !== 'PENDING') return false;
        if (!['ALL', 'PENDING'].includes(status) && (r.status !== status || r.verification === 'PENDING')) return false;
        if (channel !== 'ALL' && r.source !== channel) return false;
        if (entity !== 'ALL' && r.entityId !== entity) return false;
        const start = toDateString(range[0]);
        const end = toDateString(range[1]);
        if (start && (r.issuedAt || '') < start) return false;
        if (end && (!r.issuedAt || r.issuedAt > end)) return false;
        return true;
      });
    },
    [rows, q, status, channel, entity, range],
  );

  if (isLoading) return <PageLoader />;

  const per = Number(perPage);
  const pages = Math.max(1, Math.ceil(filtered.length / per));
  const shown = filtered.slice((Math.min(page, pages) - 1) * per, Math.min(page, pages) * per);
  const filtersOn = q || status !== 'ALL' || channel !== 'ALL' || entity !== 'ALL' || range[0] || range[1];
  const reset = () => {
    setQ('');
    setStatus('ALL');
    setChannel('ALL');
    setEntity('ALL');
    setRange([null, null]);
    setPage(1);
  };
  const pick = (setter) => (v) => {
    setter(v);
    setPage(1);
  };

  return (
    <Stack spacing="md">
      <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
        <Group spacing="xs">
          <TextInput
            aria-label="Cari sertifikat"
            icon={<IconSearch size={16} />}
            placeholder="Cari sertifikat, nama, atau NIPP"
            value={q}
            onChange={(e) => pick(setQ)(e.currentTarget.value)}
            sx={{ flex: 1, flexGrow: '1 !important', minWidth: 140 }}
          />
          <Select aria-label="Status" value={status} onChange={pick(setStatus)} data={STATUS_OPTIONS(admin)} sx={{ width: 142, ...full }} />
          {admin && (
            <>
              <Select
                aria-label="Kanal"
                value={channel}
                onChange={pick(setChannel)}
                data={[{ value: 'ALL', label: 'Kanal: Semua sumber' }, ...Object.entries(CERT_CHANNELS).map(([value, c]) => ({ value, label: `${c.label} (${c.note})` }))]}
                sx={{ width: 198, ...full }}
              />
              <Select
                aria-label="Perusahaan"
                value={entity}
                onChange={pick(setEntity)}
                data={[{ value: 'ALL', label: 'Perusahaan: Semua' }, ...ENTITIES.filter((e) => scope.entityIds?.includes(e.id)).map((e) => ({ value: e.id, label: e.short }))]}
                sx={{ width: 180, ...full }}
              />
            </>
          )}
          <PeriodPicker
            aria-label="Periode terbit"
            title="Menurut tanggal terbit"
            placeholder="Periode: Semua"
            value={range}
            onChange={pick(setRange)}
            clearable
            sx={{ width: range[0] ? 250 : 156, ...full }}
          />
          {scope.kind !== 'subcon' && (
            // Dua aksi selalu satu baris, juga saat turun ke baris kedua di layar sempit.
            <Group spacing="xs" noWrap sx={{ marginLeft: 'auto', '@media (max-width: 576px)': { width: '100%', flexWrap: 'wrap', '& > *': { flex: 1 } } }}>
              {admin && (
                <Button variant="default" px="sm" leftIcon={<IconRefresh size={16} />} onClick={() => setSyncOpen(true)}>
                  Sinkronisasi
                </Button>
              )}
              <CertificateMenu
                px="sm"
                items={[
                  { icon: IconCertificate, label: 'Buat sertifikat', note: 'Terbitkan dari template untuk pelatihan di luar kelas LMS', onClick: () => setIssueOpen(true) },
                  { icon: IconCloudUpload, label: 'Unggah sertifikat', note: 'Sertifikat dari lembaga luar, mis. BNSP/LSP', onClick: () => setUploadOpen(true) },
                ]}
              />
            </Group>
          )}
        </Group>
        <Group position="apart" mt="sm" spacing="xs">
          <Group spacing="xs">
            <Text size="xs" color="dimmed">
              {admin ? `${lastSyncText(data.lastSyncAt)} dengan SAP` : `${rows.length} sertifikat dari kelas ${scope.kind === 'vendor' ? 'Vendor Anda' : 'yang materinya Anda susun'}`}
            </Text>
            {filtersOn && (
              <Button variant="subtle" size="xs" compact leftIcon={<IconX size={14} />} onClick={reset}>
                Hapus filter
              </Button>
            )}
          </Group>
          <Button variant="outline" size="xs" leftIcon={<IconDownload size={16} />} disabled={!filtered.length} onClick={() => setExportOpen(true)}>
            Unduh Excel ({filtered.length})
          </Button>
        </Group>
      </Paper>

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
                  <th>Kursus atau sertifikat</th>
                  <th>Periode sertifikat</th>
                  <th>Status</th>
                  <th>Sumber</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {shown.map((r, i) => {
                  const exit = employeeProfile(r.nipp).exit;
                  return (
                    <tr key={r.id}>
                      <td>{(Math.min(page, pages) - 1) * per + i + 1}</td>
                      <td>
                        <Group spacing={6} noWrap>
                          <Text size="sm" weight={600}>
                            {r.name}
                          </Text>
                          {exit && (
                            <Badge size="xs" color="gray" variant="filled" sx={{ textTransform: 'none' }}>
                              {exit}
                            </Badge>
                          )}
                        </Group>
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
                  );
                })}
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
      <SyncModal opened={syncOpen} onClose={() => setSyncOpen(false)} />
      <UploadCertificateModal opened={uploadOpen} onClose={() => setUploadOpen(false)} />
      <ExportModal rows={filtered} opened={exportOpen} onClose={() => setExportOpen(false)} />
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
