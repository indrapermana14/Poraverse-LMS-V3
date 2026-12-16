import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Drawer,
  Group,
  Modal,
  Radio,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  Timeline,
  UnstyledButton,
  Switch,
  Tooltip,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import dayjs from 'dayjs';
import { IconBriefcase, IconEye, IconId, IconPencil, IconPlus, IconSearch, IconToggleRight } from '@tabler/icons-react';
import { usePartners, useSavePartner, useScope, useSetPartnerStatus, useSubconPortfolio } from '@/data/hooks';
import { PortfolioView } from '@/modules/subcon/pages/SubconPortfolio';
import { PARTNER_STATUS, VENDOR_SOON_DAYS, VENDOR_STATUS_EFFECT, VENDOR_TYPE, entityTree, vendorDaysLeft } from '@/data/rules';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, InfoRow, PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';
import PeriodPicker from '@/components/PeriodPicker';

// Lebar minimum supaya kolom tidak terhimpit; pembungkus menggulir ke samping.
const tableSx = {
  minWidth: 960,
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
  '& tbody tr': { cursor: 'pointer' },
  // Kolom angka cukup sempit (tema memberi semua sel minimal 130 px).
  '& td.num': { minWidth: '72px !important' },
  // Kolom Aksi menempel di kanan supaya tetap terlihat saat tabel digulir ke samping.
  '& th.aksi, & td.aksi': { position: 'sticky', right: 0, minWidth: '0 !important', width: 1, whiteSpace: 'nowrap', boxShadow: '-6px 0 8px -8px rgba(16,24,40,0.35)' },
  '& td.aksi': { background: '#fff' },
  '& tbody tr:hover td.aksi': { background: '#F8F9FA' },
};

const EMPTY = { name: '', pic: '', email: '', phone: '', field: '', entityId: null, vendorId: null, type: null, validFrom: null, validUntil: null, noEnd: false, qubisa: false };
const toDate = (x) => (x ? dayjs(x).toDate() : null);
const toIso = (d) => (d ? dayjs(d).format('YYYY-MM-DD') : null);
// Filter periode: masa berlaku Vendor beririsan dengan periode. Subcon ikut Vendor induknya.
const inPeriod = (v, range) => {
  if (!range?.[0] || !range?.[1] || !v) return true;
  if (!v.validFrom) return true;
  // Tanpa tanggal berakhir = berlaku selamanya sejak tanggal mulai.
  return v.validFrom <= toIso(range[1]) && (!v.validUntil || v.validUntil >= toIso(range[0]));
};

// Teks masa berlaku: tanggal berakhir + sisa hari.
function Validity({ v, compact }) {
  const left = vendorDaysLeft(v);
  if (left === null) return <Text size="sm">{!v.validFrom ? '-' : compact ? 'Selamanya' : `${formatDate(v.validFrom)} – selamanya`}</Text>;
  const tone = left < 0 ? 'red' : left <= VENDOR_SOON_DAYS ? 'orange' : 'dimmed';
  const hint = left < 0 ? 'Habis' : left === 0 ? 'Berakhir hari ini' : left <= VENDOR_SOON_DAYS ? `Tinggal ${left} hari` : null;
  return (
    <Box>
      <Text size="sm">{compact ? formatDate(v.validUntil) : `${formatDate(v.validFrom)} – ${formatDate(v.validUntil)}`}</Text>
      {hint && (
        <Text size="xs" color={tone} weight={600}>
          {hint}
        </Text>
      )}
    </Box>
  );
}

function PortfolioDrawer({ subconId, mode, onClose }) {
  const { data, isLoading, error } = useSubconPortfolio(subconId);
  const [tab, setTab] = useState('kursus');
  return (
    <Drawer opened onClose={onClose} position="right" size="min(1040px, 100vw)" padding="lg" title={<Text weight={700}>Portofolio {data?.subcon.name || ''}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
      {isLoading ? <PageLoader /> : error ? <Text color="red">{error.userMessage}</Text> : <PortfolioView data={data} mode={mode} tab={tab} onTab={setTab} />}
    </Drawer>
  );
}

const STATUS_CARDS = [
  { key: 'ACTIVE', label: 'Aktif', bg: 'linear-gradient(135deg,#E6FCF5,#C3FAE8)', ink: '#087F5B', match: (v) => v.status === 'ACTIVE' },
  { key: 'FREEZE', label: 'Freeze', bg: 'linear-gradient(135deg,#FFF9DB,#FFEC99)', ink: '#E67700', match: (v) => v.status === 'FREEZE' },
  { key: 'INACTIVE', label: 'Nonaktif', bg: 'linear-gradient(135deg,#F1F3F5,#DEE2E6)', ink: '#495057', match: (v) => v.status === 'INACTIVE' },
  {
    key: 'SOON',
    label: `Akan habis (${VENDOR_SOON_DAYS} hari)`,
    bg: 'linear-gradient(135deg,#FFF4E6,#FFD8A8)',
    ink: '#D9480F',
    match: (v) => v.status === 'ACTIVE' && vendorDaysLeft(v) !== null && vendorDaysLeft(v) >= 0 && vendorDaysLeft(v) <= VENDOR_SOON_DAYS,
  },
];

function StatusModal({ vendor, onClose }) {
  const scope = useScope();
  const setStatus = useSetPartnerStatus();
  const [to, setTo] = useState(null);
  const [reason, setReason] = useState('');
  const [until, setUntil] = useState(null);
  useEffect(() => {
    setTo(null);
    setReason('');
    setUntil(null);
  }, [vendor?.id]);
  if (!vendor) return null;
  const expired = vendorDaysLeft(vendor) < 0;
  const needReason = to && to !== 'ACTIVE';
  // Vendor yang masa berlakunya habis bisa diaktifkan lagi sekaligus diperpanjang di sini.
  const needUntil = to === 'ACTIVE' && expired;
  const today = dayjs().startOf('day').toDate();
  const ok = to && to !== vendor.status && (!needReason || reason.trim().length >= 5) && (!needUntil || !!until);
  return (
    <Modal opened={!!vendor} onClose={onClose} centered size={520} zIndex={310} title={<Text weight={700}>Ubah status {vendor.name}</Text>}>
      <Stack spacing="md">
        <Text size="sm" color="dimmed">
          Status sekarang: <b>{PARTNER_STATUS[vendor.status].label}</b>. Status berlaku juga untuk semua Subcon di bawah Vendor ini.
        </Text>
        <Radio.Group value={to} onChange={setTo} orientation="vertical" spacing="sm">
          {Object.keys(PARTNER_STATUS).map((k) => (
            <Radio
              key={k}
              value={k}
              disabled={k === vendor.status}
              label={
                <Box>
                  <Text size="sm" weight={600}>
                    {PARTNER_STATUS[k].label}
                    {k === vendor.status ? ' (sekarang)' : ''}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {VENDOR_STATUS_EFFECT[k]}
                    {k === 'ACTIVE' && expired ? ' Masa berlaku sudah habis, jadi perlu diperpanjang.' : ''}
                  </Text>
                </Box>
              }
            />
          ))}
        </Radio.Group>
        {expired && to !== 'ACTIVE' && (
          <Alert color="orange">Masa berlaku berakhir {formatDate(vendor.validUntil)}. Pilih Aktif untuk memperpanjang dan mengaktifkan kembali.</Alert>
        )}
        {needUntil && (
          <DatePicker
            label="Berlaku sampai"
            description={`Masa berlaku lama: ${formatDate(vendor.validFrom)} – ${formatDate(vendor.validUntil)}. Isi tanggal berakhir kontrak yang baru.`}
            withAsterisk
            locale="id"
            inputFormat="D MMM YYYY"
            minDate={today}
            value={until}
            onChange={setUntil}
            zIndex={400}
          />
        )}
        {needReason && (
          <Textarea
            label="Alasan"
            description="Ditampilkan ke Vendor dan dicatat di riwayat status."
            withAsterisk
            minRows={2}
            value={reason}
            onChange={(e) => setReason(e.currentTarget.value)}
            error={reason && reason.trim().length < 5 ? 'Minimal 5 huruf' : null}
          />
        )}
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button
            color={to === 'INACTIVE' ? 'red' : to === 'FREEZE' ? 'yellow' : 'teal'}
            disabled={!ok}
            loading={setStatus.isLoading}
            onClick={() => setStatus.mutate({ kind: 'vendor', id: vendor.id, status: to, reason, validUntil: needUntil ? toIso(until) : null, scope }, { onSuccess: onClose })}
          >
            {needUntil ? 'Perpanjang dan aktifkan' : 'Simpan status'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

// Subcon hanya Aktif atau Nonaktif; perubahan dikonfirmasi dulu. Subcon yang masa
// berlakunya habis diaktifkan kembali sekaligus diperpanjang di sini.
function SubconStatusModal({ subcon, onClose }) {
  const setStatus = useSetPartnerStatus();
  const [until, setUntil] = useState(null);
  useEffect(() => setUntil(null), [subcon?.id]);
  if (!subcon) return null;
  const active = subcon.status === 'ACTIVE';
  const needUntil = !active && vendorDaysLeft(subcon) < 0;
  return (
    <Modal opened onClose={onClose} centered size={480} zIndex={310} title={<Text weight={700}>{active ? 'Nonaktifkan' : 'Aktifkan kembali'} {subcon.name}?</Text>}>
      <Stack spacing="md">
        <Text size="sm">
          {active
            ? 'Subcon nonaktif tidak muncul di pilihan penyusun materi dan tidak bisa membuat pengajuan baru. Tugas yang sudah ada tetap berjalan.'
            : 'Subcon bisa dipilih lagi sebagai penyusun materi dan bisa membuat pengajuan baru.'}
        </Text>
        {needUntil && (
          <DatePicker
            label="Berlaku sampai"
            description={`Masa berlaku berakhir ${formatDate(subcon.validUntil)}. Isi tanggal berakhir kontrak yang baru.`}
            withAsterisk
            locale="id"
            inputFormat="D MMM YYYY"
            minDate={dayjs().startOf('day').toDate()}
            value={until}
            onChange={setUntil}
            zIndex={400}
          />
        )}
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          color={active ? 'red' : 'teal'}
          disabled={needUntil && !until}
          loading={setStatus.isLoading}
          onClick={() => setStatus.mutate({ kind: 'subcon', id: subcon.id, active: !active, validUntil: needUntil ? toIso(until) : null }, { onSuccess: onClose })}
        >
          {active ? 'Nonaktifkan' : needUntil ? 'Perpanjang dan aktifkan' : 'Aktifkan kembali'}
        </Button>
      </Group>
    </Modal>
  );
}

// Tombol ikon di kolom Aksi; klik tidak ikut membuka detail baris.
function RowAction({ label, color, onClick, children }) {
  return (
    <Tooltip label={label} withinPortal>
      <ActionIcon
        variant="subtle"
        color={color}
        aria-label={label}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        {children}
      </ActionIcon>
    </Tooltip>
  );
}

function PartnerForm({ kind, opened, onClose, initial, vendors, fixedVendorId }) {
  const scope = useScope();
  const save = useSavePartner();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  useEffect(() => {
    setV(initial ? { ...EMPTY, ...initial, noEnd: !!initial.validFrom && !initial.validUntil } : { ...EMPTY, entityId: scope.entityId || null, vendorId: fixedVendorId || null });
    setErrors({});
  }, [initial, opened, scope.entityId, fixedVendorId]);
  const set = (f) => (e) => {
    const val = e.currentTarget.value;
    setV((x) => ({ ...x, [f]: val }));
    setErrors((x) => ({ ...x, [f]: null }));
  };
  const submit = () => {
    const err = {};
    if (!v.name.trim()) err.name = 'Nama wajib diisi';
    if (kind === 'vendor' && !v.entityId) err.entityId = 'Pilih entitas';
    if (kind === 'vendor' && !v.type) err.type = 'Pilih tipe Vendor';
    if (!v.validFrom) err.validFrom = 'Isi tanggal mulai';
    if (!v.noEnd && !v.validUntil) err.validUntil = 'Isi tanggal berakhir atau pilih berlaku selamanya';
    if (!v.noEnd && v.validFrom && v.validUntil && v.validUntil < v.validFrom) err.validUntil = 'Harus sesudah tanggal mulai';
    if (kind === 'subcon' && !fixedVendorId && !v.vendorId) err.vendorId = 'Pilih Vendor induk';
    if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) err.email = 'Format email belum benar';
    setErrors(err);
    if (Object.keys(err).length) return;
    const data =
      kind === 'vendor'
        ? { name: v.name, pic: v.pic, email: v.email, phone: v.phone, field: v.field, entityId: v.entityId, type: v.type, validFrom: v.validFrom, validUntil: v.noEnd ? null : v.validUntil, noEnd: !!v.noEnd, qubisa: !!v.qubisa }
        : { name: v.name, pic: v.pic, email: v.email, field: v.field, vendorId: fixedVendorId || v.vendorId, validFrom: v.validFrom, validUntil: v.noEnd ? null : v.validUntil, noEnd: !!v.noEnd };
    save.mutate({ kind, id: initial?.id, data, scope }, { onSuccess: onClose });
  };
  const label = kind === 'vendor' ? 'Vendor' : 'Subcon';
  // Masa berlaku dipakai Vendor dan Subcon (Subcon sejak catatan user 2026-12-16).
  const validityFields = (
            <Box>
              <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                <DatePicker
                  label="Berlaku mulai"
                  withAsterisk
                  locale="id"
                  inputFormat="D MMM YYYY"
                  value={toDate(v.validFrom)}
                  error={errors.validFrom}
                  zIndex={400}
                  onChange={(d) => {
                    setV((y) => ({ ...y, validFrom: toIso(d) }));
                    setErrors((y) => ({ ...y, validFrom: null }));
                  }}
                />
                <DatePicker
                  label="Berlaku sampai"
                  withAsterisk={!v.noEnd}
                  locale="id"
                  inputFormat="D MMM YYYY"
                  minDate={toDate(v.validFrom) || undefined}
                  value={v.noEnd ? null : toDate(v.validUntil)}
                  placeholder={v.noEnd ? 'Berlaku selamanya' : undefined}
                  disabled={v.noEnd}
                  error={errors.validUntil}
                  zIndex={400}
                  onChange={(d) => {
                    setV((y) => ({ ...y, validUntil: toIso(d) }));
                    setErrors((y) => ({ ...y, validUntil: null }));
                  }}
                />
              </SimpleGrid>
              <Checkbox
                mt="sm"
                label="Berlaku selamanya (tanpa tanggal berakhir)"
                checked={!!v.noEnd}
                onChange={(e) => {
                  const on = e.currentTarget.checked;
                  setV((y) => ({ ...y, noEnd: on }));
                  setErrors((y) => ({ ...y, validUntil: null }));
                }}
              />
              <Text size="xs" color="dimmed" mt={6}>
                {v.noEnd
                  ? `${label} tidak pernah ${kind === 'vendor' ? 'dibekukan' : 'dinonaktifkan'} otomatis. Status tetap bisa diubah lewat Ubah status.`
                  : kind === 'vendor'
                    ? 'Isi dari tanggal kontrak. Setelah tanggal berakhir, Vendor otomatis dibekukan (Freeze).'
                    : 'Isi dari tanggal kontrak dengan Vendor induk. Setelah tanggal berakhir, Subcon otomatis dinonaktifkan.'}
                {initial?.frozenBySystem || initial?.expiredBySystem ? ` ${v.noEnd ? 'Memilih berlaku selamanya' : 'Memperpanjang tanggal'} akan mengaktifkan ${label} kembali.` : ''}
              </Text>
            </Box>
  );
  return (
    <Modal opened={opened} onClose={onClose} centered size={560} zIndex={300} title={<Text weight={700}>{initial ? `Ubah ${label}` : `Tambah ${label}`}</Text>}>
      <Stack spacing="md">
        <TextInput label={`Nama ${label}`} withAsterisk value={v.name} onChange={set('name')} error={errors.name} />
        {kind === 'vendor' ? (
          <Select
            label="Terdaftar di entitas"
            description="Admin entitas ini dan entitas di atasnya bisa melihat dan mengatur Vendor ini."
            data={entityTree(scope.entityId || 'e0').map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }))}
            withAsterisk
            value={v.entityId}
            error={errors.entityId}
            onChange={(x) => {
              setV((y) => ({ ...y, entityId: x }));
              setErrors((y) => ({ ...y, entityId: null }));
            }}
          />
        ) : null}
        {kind === 'vendor' && (
          <>
            <Select
              label="Tipe Vendor"
              withAsterisk
              data={Object.entries(VENDOR_TYPE).map(([value, t]) => ({ value, label: `${t.label} · ${t.hint}` }))}
              value={v.type}
              error={errors.type}
              onChange={(x) => {
                setV((y) => ({ ...y, type: x }));
                setErrors((y) => ({ ...y, type: null }));
              }}
            />
            {validityFields}
            <Switch
              label="Boleh kelola kursus Qubisa"
              description="Vendor bisa memilih kursus dari Katalog Qubisa dan mengajukannya ke Admin Corpu."
              checked={!!v.qubisa}
              onChange={(e) => {
                const on = e.currentTarget.checked;
                setV((y) => ({ ...y, qubisa: on }));
              }}
            />
          </>
        )}
        {kind !== 'vendor' && (
          !fixedVendorId && (
            <Select
              label="Vendor induk"
              data={vendors.filter((x) => x.status === 'ACTIVE').map((x) => ({ value: x.id, label: `${x.name} · ${x.entityName}` }))}
              withAsterisk
              value={v.vendorId}
              error={errors.vendorId}
              onChange={(x) => {
                setV((y) => ({ ...y, vendorId: x }));
                setErrors((y) => ({ ...y, vendorId: null }));
              }}
              searchable
            />
          )
        )}
        {kind !== 'vendor' && validityFields}
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <TextInput label="PIC" value={v.pic} onChange={set('pic')} />
          <TextInput label="Email" placeholder="nama@contoh.id" value={v.email} onChange={set('email')} error={errors.email} />
          {kind === 'vendor' && <TextInput label="Telepon" value={v.phone} onChange={set('phone')} />}
          <TextInput label="Bidang" placeholder="Contoh: Materi K3" value={v.field} onChange={set('field')} />
        </SimpleGrid>
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button loading={save.isLoading} onClick={submit}>
            Simpan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

// Halaman Mitra: daftar Vendor atau Subcon dalam cakupan pengguna.
// mode 'admin' = Admin Corpu; mode 'vendor' = Subcon Saya milik Vendor.
export default function Partners({ kind, mode = 'admin' }) {
  const scope = useScope();
  const navigate = useNavigate();
  const { data, isLoading } = usePartners();
  const [entity, setEntity] = useState('all');
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // {initial}
  const [detail, setDetail] = useState(null);
  const [statusOf, setStatusOf] = useState(null);
  const [subconStatusOf, setSubconStatusOf] = useState(null);
  const [portfolio, setPortfolio] = useState(null);
  const [card, setCard] = useState(null);
  const [type, setType] = useState(null);
  const [range, setRange] = useState([null, null]);
  if (isLoading) return <PageLoader />;

  const isVendorKind = kind === 'vendor';
  const ownVendorId = mode === 'vendor' ? scope.vendorId : null;
  const ownVendor = data.vendors.find((v) => v.id === ownVendorId);
  const vendorById = Object.fromEntries(data.vendors.map((v) => [v.id, v]));
  const periodOk = (x) => inPeriod(isVendorKind || x.validFrom ? x : vendorById[x.vendorId], range);
  const list = (isVendorKind ? data.vendors : data.subcons)
    .filter((x) => matchesEntity(entity, x.entityId))
    .filter(periodOk)
    .filter((x) => !q || `${x.name} ${x.pic} ${x.vendorName || ''}`.toLowerCase().includes(q.toLowerCase()))
    .filter((x) => !isVendorKind || ((!card || STATUS_CARDS.find((c) => c.key === card).match(x)) && (!type || x.type === type)));
  const scopedVendors = data.vendors.filter((x) => matchesEntity(entity, x.entityId) && inPeriod(x, range));
  const current = detail && (isVendorKind ? data.vendors : data.subcons).find((x) => x.id === detail);
  const vendorSubcons = current && isVendorKind ? data.subcons.filter((s) => s.vendorId === current.id) : [];
  const title = isVendorKind ? 'Vendor' : mode === 'vendor' ? 'Subcon Saya' : 'Subcon';
  // Halaman profil mitra: galeri, dokumen, dan evaluasi (catatan user 2026-12-09).
  const profilePath = (x) => (mode === 'vendor' ? `/vendor/subcon/${x.id}` : `/crpu/${kind}/${x.id}`);
  const subtitle = isVendorKind
    ? 'Vendor yang terdaftar di entitas Anda dan entitas di bawahnya'
    : mode === 'vendor'
      ? 'Subcon di bawah Vendor Anda; Subcon nonaktif tidak bisa dipilih untuk menyusun materi'
      : 'Subcon milik Vendor dalam cakupan Anda';

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <Button
            leftIcon={<IconPlus size={18} />}
            onClick={() => setForm({ initial: null })}
            disabled={mode === 'vendor' && ownVendor && ownVendor.status !== 'ACTIVE'}
            title={mode === 'vendor' && ownVendor && ownVendor.status !== 'ACTIVE' ? 'Akun Vendor sedang dibekukan (Freeze). Hubungi Admin Corpu.' : undefined}
          >
            Tambah {isVendorKind ? 'Vendor' : 'Subcon'}
          </Button>
        }
      />
      {isVendorKind && (
        <SimpleGrid cols={4} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
          {STATUS_CARDS.map((c) => {
            const on = card === c.key;
            return (
              <UnstyledButton
                key={c.key}
                onClick={() => setCard(on ? null : c.key)}
                aria-pressed={on}
                sx={{ padding: '14px 16px', borderRadius: 14, background: c.bg, outline: on ? `2px solid ${c.ink}` : 'none', '&:hover': { filter: 'brightness(0.98)' } }}
              >
                <Text size="xs" weight={700} sx={{ color: c.ink }}>
                  {c.label}
                </Text>
                <Text weight={800} sx={{ fontSize: 26, lineHeight: 1.2, color: '#101828' }}>
                  {scopedVendors.filter(c.match).length}
                </Text>
                <Text size="xs" color="dimmed">
                  {on ? 'Klik lagi untuk semua' : 'Klik untuk menyaring'}
                </Text>
              </UnstyledButton>
            );
          })}
        </SimpleGrid>
      )}
      <Group mb="md" spacing="sm">
        {mode === 'admin' && <EntityFilter value={entity} onChange={setEntity} />}
        {isVendorKind && (
          <Select
            placeholder="Semua tipe"
            clearable
            data={Object.entries(VENDOR_TYPE).map(([value, t]) => ({ value, label: t.label }))}
            value={type}
            onChange={setType}
            sx={{ width: 160, maxWidth: '100%' }}
          />
        )}
        <PeriodPicker
          aria-label={isVendorKind ? 'Periode masa berlaku' : 'Periode masa berlaku Vendor induk'}
          placeholder="Semua periode"
          title={isVendorKind ? 'Vendor yang masa berlakunya mencakup periode ini' : 'Subcon yang Vendor induknya berlaku pada periode ini'}
          value={range}
          onChange={setRange}
          clearable
          sx={{ width: 250, '@media (max-width: 576px)': { width: '100%' } }}
        />
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari nama atau PIC"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 320, maxWidth: '100%' }}
        />
      </Group>
      <Surface p={0} sx={{ overflowX: 'auto' }}>
        {list.length === 0 ? (
          <EmptyState
            title={range[0] || q || card || type ? `Tidak ada ${isVendorKind ? 'Vendor' : 'Subcon'} yang cocok` : `Belum ada ${isVendorKind ? 'Vendor' : 'Subcon'}`}
            body={range[0] ? `Coba ubah periode${isVendorKind ? ' masa berlaku' : ''}, kata kunci, atau saringan lain.` : undefined}
          />
        ) : (
          <Table verticalSpacing={12} horizontalSpacing={18} highlightOnHover sx={tableSx}>
            <thead>
              <tr>
                <th>Nama</th>
                {isVendorKind && <th>Tipe</th>}
                {isVendorKind ? <th>Entitas</th> : mode === 'admin' && <th>Vendor induk</th>}
                <th>Masa berlaku</th>
                <th>PIC</th>
                {isVendorKind ? (
                  <>
                    <th>Kursus</th>
                    <th>Pengajuan aktif</th>
                    <th>Subcon</th>
                  </>
                ) : (
                  <>
                    <th>Kelas ditugaskan</th>
                    <th>Materi belum siap</th>
                  </>
                )}
                <th>Status</th>
                <th className="aksi">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id} onClick={() => setDetail(x.id)} style={x.status === 'INACTIVE' ? { opacity: 0.6 } : undefined}>
                  <td>
                    <Text size="sm" weight={600}>
                      {x.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {x.field || '-'}
                    </Text>
                  </td>
                  {isVendorKind && (
                    <td>
                      <Text size="sm">{VENDOR_TYPE[x.type]?.label || '-'}</Text>
                    </td>
                  )}
                  {isVendorKind ? (
                    <>
                      <td>
                        <Text size="sm">{x.entityName}</Text>
                      </td>
                    </>
                  ) : (
                    mode === 'admin' && (
                      <td>
                        <Text size="sm">{x.vendorName}</Text>
                        <Text size="xs" color="dimmed">
                          {x.entityName}
                        </Text>
                      </td>
                    )
                  )}
                  <td>
                    <Validity v={x} compact />
                  </td>
                  <td>
                    <Text size="sm">{x.pic || '-'}</Text>
                  </td>
                  {isVendorKind ? (
                    <>
                      <td className="num">{x.courseCount}</td>
                      <td className="num">{x.activeSubmissions}</td>
                      <td className="num">{x.subconCount}</td>
                    </>
                  ) : (
                    <>
                      <td className="num">{x.classCount}</td>
                      <td className="num">{x.pendingCount}</td>
                    </>
                  )}
                  <td>
                    <Badge color={PARTNER_STATUS[x.status].color} variant="light" sx={{ textTransform: 'none' }}>
                      {PARTNER_STATUS[x.status].label}
                    </Badge>
                    {x.status !== 'ACTIVE' && x.statusReason && (
                      <Text size="xs" color="dimmed" lineClamp={1} mt={2}>
                        {x.statusReason}
                      </Text>
                    )}
                  </td>
                  <td className="aksi">
                    <Group spacing={2} noWrap>
                      <RowAction label={`Detail ${x.name}`} onClick={() => setDetail(x.id)}>
                        <IconEye size={18} />
                      </RowAction>
                      <RowAction label={`Ubah data ${x.name}`} onClick={() => setForm({ initial: x })}>
                        <IconPencil size={18} />
                      </RowAction>
                      <RowAction label={`Ubah status ${x.name}`} color={x.status === 'ACTIVE' ? 'red' : 'teal'} onClick={() => (isVendorKind ? setStatusOf(x) : setSubconStatusOf(x))}>
                        <IconToggleRight size={18} />
                      </RowAction>
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Surface>

      <PartnerForm
        kind={kind}
        opened={!!form}
        onClose={() => setForm(null)}
        initial={form?.initial}
        vendors={data.vendors}
        fixedVendorId={ownVendorId}
      />

      <Drawer
        opened={!!current}
        onClose={() => setDetail(null)}
        position="right"
        size={460}
        padding="lg"
        title={<Text weight={700}>Detail {isVendorKind ? 'Vendor' : 'Subcon'}</Text>}
      >
        {current && (
          <Stack spacing="lg">
            <Box>
              <Text weight={700} size="lg">
                {current.name}
              </Text>
              <Badge mt={6} color={PARTNER_STATUS[current.status].color} variant="light" sx={{ textTransform: 'none' }}>
                {PARTNER_STATUS[current.status].label}
              </Badge>
            </Box>
            <Box>
              {isVendorKind ? (
                <>
                  <InfoRow label="Terdaftar di">{current.entityName}</InfoRow>
                  <InfoRow label="Tipe">{VENDOR_TYPE[current.type]?.label || '-'}</InfoRow>
                  <InfoRow label="Masa berlaku">
                    <Validity v={current} />
                  </InfoRow>
                </>
              ) : (
                <>
                  <InfoRow label="Vendor induk">{current.vendorName}</InfoRow>
                  <InfoRow label="Masa berlaku">
                    <Validity v={current} />
                  </InfoRow>
                </>
              )}
              <InfoRow label="PIC">{current.pic || '-'}</InfoRow>
              <InfoRow label="Email">{current.email || '-'}</InfoRow>
              {isVendorKind && <InfoRow label="Telepon">{current.phone || '-'}</InfoRow>}
              {isVendorKind && <InfoRow label="Kursus Qubisa">{current.qubisa ? 'Boleh mengelola' : 'Tidak'}</InfoRow>}
              <InfoRow label="Bidang">{current.field || '-'}</InfoRow>
              <InfoRow label="Terdaftar sejak">{formatDate(current.addedAt)}</InfoRow>
            </Box>
            {isVendorKind && (
              <Box>
                <SectionLabel>Subcon di bawah Vendor ini</SectionLabel>
                {vendorSubcons.length === 0 ? (
                  <Text size="sm" color="dimmed">
                    Belum ada Subcon.
                  </Text>
                ) : (
                  <Stack spacing={6}>
                    {vendorSubcons.map((s) => (
                      <Group key={s.id} position="apart">
                        <Text size="sm">{s.name}</Text>
                        <Text size="xs" color="dimmed">
                          {s.classCount} kelas · {PARTNER_STATUS[s.status].label}
                        </Text>
                      </Group>
                    ))}
                  </Stack>
                )}
              </Box>
            )}
            {isVendorKind && (
              <Alert color={PARTNER_STATUS[current.status].color} radius="md" title={`Status: ${PARTNER_STATUS[current.status].label}`}>
                <Text size="sm">{VENDOR_STATUS_EFFECT[current.status]}</Text>
                {current.status !== 'ACTIVE' && current.statusReason && (
                  <Text size="sm" mt={4}>
                    Alasan: {current.statusReason}
                  </Text>
                )}
              </Alert>
            )}
            {isVendorKind && (
              <Box>
                <SectionLabel>Riwayat status</SectionLabel>
                <Timeline active={0} bulletSize={14} lineWidth={2}>
                  {(current.statusHistory || []).map((h, i) => (
                    <Timeline.Item key={i} color={PARTNER_STATUS[h.to]?.color} title={<Text size="sm" weight={600}>{h.from ? `${PARTNER_STATUS[h.from]?.label} → ${PARTNER_STATUS[h.to]?.label}` : PARTNER_STATUS[h.to]?.label}</Text>}>
                      <Text size="xs" color="dimmed">
                        {formatDateTime(h.at)} · {h.by}
                      </Text>
                      {h.reason && <Text size="xs">{h.reason}</Text>}
                    </Timeline.Item>
                  ))}
                </Timeline>
              </Box>
            )}
            {!isVendorKind && (
            <Text size="xs" color="dimmed">
              {current.status === 'ACTIVE'
                ? isVendorKind
                  ? 'Menonaktifkan Vendor membuatnya tidak bisa mengajukan kursus baru. Kursus yang sudah terbit tetap berjalan.'
                  : 'Menonaktifkan Subcon membuatnya tidak muncul di pilihan penyusun materi. Tugas yang sudah ada tetap berjalan.'
                : 'Aktifkan kembali untuk mengizinkan pengajuan atau penugasan baru.'}
            </Text>
            )}
            <Button leftIcon={<IconId size={16} />} onClick={() => navigate(profilePath(current))}>
              Lihat profil{isVendorKind || mode === 'vendor' ? ' dan evaluasi' : ''}
            </Button>
            {!isVendorKind && (
              <Button variant="light" leftIcon={<IconBriefcase size={16} />} onClick={() => setPortfolio(current.id)}>
                Lihat portofolio
              </Button>
            )}
            <Group>
              <Button variant="default" onClick={() => setForm({ initial: current })}>
                Ubah data
              </Button>
              {isVendorKind ? (
                <Button onClick={() => setStatusOf(current)}>Ubah status</Button>
              ) : (
              <Button variant="default" color={current.status === 'ACTIVE' ? 'red' : 'teal'} onClick={() => setSubconStatusOf(current)}>
                {current.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan kembali'}
              </Button>
              )}
            </Group>
          </Stack>
        )}
      </Drawer>
      <StatusModal vendor={statusOf} onClose={() => setStatusOf(null)} />
      <SubconStatusModal subcon={subconStatusOf} onClose={() => setSubconStatusOf(null)} />
      {portfolio && <PortfolioDrawer subconId={portfolio} mode={scope.kind === 'vendor' ? 'vendor' : 'admin'} onClose={() => setPortfolio(null)} />}
    </>
  );
}
