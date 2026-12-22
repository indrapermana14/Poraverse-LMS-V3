// Manajemen Wallet (Admin Corpu). Acuan: modul Wallet lms-v2-frontend —
// wadah wallet Corporate/Group/Entitas, Individual Wallet pegawai, buat wallet,
// detail (admin, ubah saldo, riwayat transaksi), dan unduh e-statement.
// Sejak 2026-12-07: anggaran tahunan (BudgetCard), analitik pemakaian, dan
// log audit; saldo Corporate/Group/Individual Wallet hanya diubah Admin Corpu Pusat.
// Sejak 2026-12-15: Group Wallet hanya untuk grup di PT Pelabuhan Indonesia
// (Persero); anak perusahaan memakai Entitas Wallet dengan anggaran sendiri
// (EntityBudgetCard), dikelola Admin Corpu entitasnya atau Admin Corpu Pusat.
import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Drawer,
  Group,
  Modal,
  MultiSelect,
  NumberInput,
  ScrollArea,
  Select,
  SegmentedControl,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { IconCalendarRepeat, IconDownload, IconPencil, IconPlus, IconSearch, IconWallet } from '@tabler/icons-react';
import {
  useAdjustLmsWalletBalance,
  useBookClosing,
  useCreateLmsWallet,
  useIndividualWallets,
  useIwPolicy,
  useSetIwInitialBalance,
  useSimulateIwRollover,
  useLmsWallet,
  useLmsWallets,
  useScope,
  useSetIndividualBalances,
  useSetLmsWalletStatus,
  useUpdateLmsWallet,
  useWalletBudget,
} from '@/data/hooks';
import { WALLET_TX_TYPES, WALLET_TYPES } from '@/data/seedExtra';
import { HO_GROUPS, TARGET_GROUPS } from '@/data/classOptions';
import { CORPORATE_ENTITY_ID, canManageWallet, walletProblems } from '@/data/opsApi';
import { entityById, entityTree, isPusatRole } from '@/data/rules';
import { defaultWalletName } from '@/data/walletBudget';
import { closingText } from '@/data/bookClosing';
import { formatDate, formatDateTime, rupiahPlain } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import { downloadExcel } from '@/components/download';
import { BALANCE_MODES, WALLET_TX_STATUS } from '@/data/opsApi';
import { WalletPaymentsTable } from './WalletPayments';
import BudgetCard from './BudgetCard';
import EntityBudgetCard from './EntityBudgetCard';
import WalletAnalytics from './WalletAnalytics';
import WalletAuditLog from './WalletAuditLog';
import ClosingNotice from './ClosingNotice';
import { digits, fmt } from './walletBits';

const GROUPS = TARGET_GROUPS.map((g) => ({ value: g.value, label: g.value }));

const TypeBadge = ({ type }) => (
  <Badge color={WALLET_TYPES[type]?.color} variant="light" sx={{ textTransform: 'none' }}>
    {WALLET_TYPES[type]?.label}
  </Badge>
);
const StatusBadge = ({ status }) => (
  <Badge color={status === 'ACTIVE' ? 'teal' : 'gray'} variant="light" sx={{ textTransform: 'none' }}>
    {status === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
  </Badge>
);

function eStatement(wallets, name) {
  downloadExcel(
    ['Wallet', 'Jenis', 'Tanggal', 'Transaksi', 'Jumlah (Rp)', 'Kursus', 'Kelas', 'Requester', 'Approver', 'Catatan'],
    wallets.flatMap((w) =>
      w.transactions.map((t) => [w.name, WALLET_TYPES[w.type]?.label, formatDateTime(t.at), WALLET_TX_TYPES[t.type]?.label, WALLET_TX_TYPES[t.type]?.sign * t.amount, t.courseTitle || '-', t.className || '-', t.requester || '-', t.approver || '-', t.note || '-']),
    ),
    name,
  );
}

// ---------- Form buat wallet ----------
// Admin Corpu Pusat membuat semua jenis; Admin Corpu Entitas hanya Entitas Wallet entitasnya.
const emptyWallet = (scope) => {
  const pusat = isPusatRole(scope.role);
  const entityId = pusat ? CORPORATE_ENTITY_ID : scope.entityId;
  return { name: '', type: pusat ? 'GW' : 'EW', entityId, ownerGroup: null, userGroups: [], initial: '', note: '' };
};
const SUBSIDIARIES = entityTree('e0')
  .filter((e) => e.id !== CORPORATE_ENTITY_ID)
  .map((e) => ({ value: e.id, label: `${'— '.repeat(Math.max(0, e.depth - 1))}${e.name}` }));
const TYPE_HELP = {
  CW: 'Menanggung semua peserta kelas penugasan atas nama perusahaan induk, PT Pelabuhan Indonesia (Persero). Disetujui Admin Corpu Pusat.',
  GW: 'Untuk Group di Kantor Pusat PT Pelabuhan Indonesia (Persero), satu wallet per Group. Saldonya dari anggaran pembelajaran Pusat.',
  EW: 'Untuk satu anak perusahaan dan hanya berlaku bagi entitas itu. Saldonya tidak dibatasi anggaran Pusat: ditambah dan dikurangi Admin Corpu entitas itu (atau Admin Corpu Pusat) kapan saja di tahun berjalan.',
};

// Form buat / ubah wallet. Corporate dan Group Wallet selalu milik PT Pelabuhan
// Indonesia (Persero) dan hanya dibuat/diubah Admin Corpu Pusat. Entitas Wallet
// milik satu anak perusahaan: dibuat Admin Corpu entitas itu atau Admin Corpu Pusat.
function WalletFormDrawer({ opened, onClose, scope, initial = null }) {
  const editing = !!initial;
  const create = useCreateLmsWallet();
  const update = useUpdateLmsWallet();
  const { data: budget } = useWalletBudget();
  const { data: wallets = [] } = useLmsWallets();
  const start = () => (initial ? { ...initial, initial: '', note: '' } : emptyWallet(scope));
  const [w, setW] = useState(start);
  const [show, setShow] = useState(false);
  const pusat = isPusatRole(scope.role);
  const errors = show ? walletProblems(w, editing) : {};
  const set = (p) => setW((x) => ({ ...x, ...p }));
  const isEW = w.type === 'EW';
  // Nama wallet dibuat sistem dari jenis dan pemiliknya; tiap pemilik hanya punya satu wallet.
  const owned = w.type === 'CW' || (isEW ? w.entityId : w.ownerGroup);
  const autoName = editing && initial.type === w.type && initial.ownerGroup === w.ownerGroup ? initial.name : owned ? defaultWalletName(w.type, w.entityId, w.ownerGroup) : '';
  const exists = !!autoName && wallets.some((x) => x.name === autoName && x.id !== initial?.id);
  const paid = editing && (initial.transactions || []).some((t) => t.type === 'DEBIT');
  // Entitas Wallet memakai anggaran entitas, jadi tidak bertukar jenis dengan Corporate/Group Wallet.
  const typeLocked = paid || (editing && initial.type === 'EW') || !pusat;
  // Wallet lama bisa memakai nama group di luar daftar; tetap ditampilkan.
  const known = w.type === 'GW' ? HO_GROUPS : GROUPS;
  const groups = [...known, ...[w.ownerGroup, ...w.userGroups].filter((g, i, all) => g && all.indexOf(g) === i && !known.some((x) => x.value === g)).map((g) => ({ value: g, label: g }))];
  const setType = (type) => {
    if (type === 'EW') set({ type, entityId: null, ownerGroup: null, userGroups: [] });
    else set({ type, entityId: CORPORATE_ENTITY_ID, ownerGroup: null, userGroups: [] });
  };
  // Saldo awal Corporate/Group Wallet diambil dari anggaran Pusat yang belum dibagi; Entitas Wallet tidak dibatasi.
  const free = Math.max(0, budget?.unallocated ?? 0);
  const overFree = !editing && !isEW && Number(w.initial) > free;
  const submit = () => {
    setShow(true);
    if (Object.keys(walletProblems(w, editing)).length || overFree || exists) return;
    const done = {
      onSuccess: () => {
        if (!editing) setW(emptyWallet(scope));
        setShow(false);
        onClose();
      },
    };
    if (editing) update.mutate({ scope, id: initial.id, wallet: w }, done);
    else create.mutate({ scope, wallet: w }, done);
  };
  return (
    <Drawer opened={opened} onClose={onClose} position="right" size={560} padding="lg" title={<Text weight={700}>{editing ? 'Ubah wallet' : 'Buat wallet'}</Text>}>
      <ScrollArea sx={{ height: 'calc(100vh - 150px)' }} offsetScrollbars>
        <Stack spacing="md">
          <TextInput
            label="Nama wallet"
            value={autoName}
            disabled
            placeholder={isEW ? 'Terisi setelah entitas pemilik dipilih' : 'Terisi setelah group pemegang dipilih'}
            description="Dibuat otomatis dari jenis dan pemilik wallet."
            error={exists ? 'Wallet ini sudah ada. Tiap pemilik hanya punya satu wallet.' : null}
          />
          <Box>
            <Text size="sm" weight={500} mb={6}>
              Jenis wallet <span style={{ color: '#fa5252' }}>*</span>
            </Text>
            <SegmentedControl
              fullWidth
              value={w.type}
              onChange={setType}
              disabled={typeLocked}
              data={[
                { value: 'CW', label: 'Corporate Wallet', disabled: editing && isEW },
                { value: 'GW', label: 'Group Wallet', disabled: editing && isEW },
                { value: 'EW', label: 'Entitas Wallet', disabled: editing && !isEW },
              ]}
            />
            <Text size="xs" color="dimmed" mt={4}>
              {TYPE_HELP[w.type]}
              {paid ? ' Jenis wallet tidak bisa diubah karena sudah dipakai membayar kelas.' : editing && isEW ? ' Entitas Wallet tidak bisa diubah menjadi jenis lain.' : !pusat ? ' Corporate dan Group Wallet hanya bisa dibuat Admin Corpu Pusat.' : ''}
            </Text>
          </Box>
          {isEW ? (
            <Select
              label="Entitas pemilik"
              withAsterisk
              placeholder="Pilih anak perusahaan"
              data={SUBSIDIARIES}
              value={w.entityId}
              onChange={(v) => set({ entityId: v })}
              disabled={editing || !pusat}
              description={`Wallet ini hanya berlaku untuk entitas pemiliknya: wallet pembayar kelas entitas itu, dan hanya pegawainya yang bisa didaftarkan.${editing ? ' Entitas pemilik tidak bisa diganti.' : ''}`}
              error={errors.entityId}
              withinPortal
            />
          ) : (
            <>
              <Select label="Entitas" data={[{ value: CORPORATE_ENTITY_ID, label: entityById(CORPORATE_ENTITY_ID)?.name }]} value={CORPORATE_ENTITY_ID} disabled description="Corporate dan Group Wallet otomatis milik PT Pelabuhan Indonesia (Persero)." withinPortal />
              <Select label="Group pemegang wallet" withAsterisk placeholder="Pilih group yang akan menjadi owner wallet ini" data={groups} value={w.ownerGroup} onChange={(v) => set({ ownerGroup: v, userGroups: w.userGroups.length ? w.userGroups : v ? [v] : [] })} error={errors.ownerGroup} withinPortal />
              <MultiSelect label="Group pengguna wallet" withAsterisk placeholder="Pilih group yang dapat menggunakan budget wallet ini" data={groups} value={w.userGroups} onChange={(v) => set({ userGroups: v })} error={errors.userGroups} withinPortal />
            </>
          )}
          {editing ? (
            <Text size="sm" color="dimmed">
              Saldo saat ini {rupiahPlain(initial.balance)}. Saldo diubah lewat Ubah saldo di detail wallet.
            </Text>
          ) : (
            <>
              <NumberInput
                label="Saldo awal"
                withAsterisk
                placeholder="Cth. Rp 100.000"
                description={isEW ? 'Tercatat sebagai saldo masuk pertama. Bisa ditambah atau dikurangi kapan saja lewat Ubah saldo. Boleh Rp 0.' : `Diambil dari bagian anggaran Pusat yang belum dibagi: ${rupiahPlain(free)}. Boleh Rp 0.`}
                min={0}
                hideControls
                parser={digits}
                formatter={fmt}
                value={w.initial === '' ? undefined : Number(w.initial)}
                onChange={(v) => set({ initial: v ?? '' })}
                error={errors.initial || (overFree ? `Melebihi anggaran yang belum dibagi (${rupiahPlain(free)}).` : null)}
              />
              <Textarea label="Catatan" description="Opsional, mis. sumber anggaran." autosize minRows={2} value={w.note} onChange={(e) => set({ note: e.currentTarget.value })} />
            </>
          )}
          <Text size="xs" color="dimmed">
            Admin wallet diatur di menu Role Management pada modul TMS, bukan di sini.
          </Text>
        </Stack>
      </ScrollArea>
      <Group position="right" mt="md">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={submit} loading={create.isLoading || update.isLoading}>
          {editing ? 'Simpan perubahan' : 'Buat wallet'}
        </Button>
      </Group>
    </Drawer>
  );
}

// ---------- Ubah saldo ----------
// Tambah mengambil dari bagian anggaran yang belum dibagi, Kurangi
// mengembalikannya, Pindahkan memindah ke wallet lain. Alasan wajib diisi.
// Corporate/Group Wallet memakai anggaran Pusat (Admin Corpu Pusat). Entitas
// Wallet tidak dibatasi anggaran (catatan user 2026-12-15): Admin Corpu entitas
// itu atau Pusat menambah dan mengurangi kapan saja; tiap entitas hanya punya
// satu Entitas Wallet, jadi tidak ada Pindahkan.
function BalanceChange({ w, scope, unallocated, year }) {
  const ew = w.type === 'EW';
  const adjust = useAdjustLmsWalletBalance();
  const { data: wallets = [] } = useLmsWallets();
  const shut = closingText(useBookClosing().data?.now, [w.type], 'saldonya');
  const active = w.status === 'ACTIVE';
  const [mode, setMode] = useState(active ? 'ADD' : 'REDUCE');
  const [amount, setAmount] = useState('');
  const [toId, setToId] = useState(null);
  const [note, setNote] = useState('');
  // Anggaran tambahan: saldo baru di tahun berjalan, total anggaran ikut naik.
  const [extra, setExtra] = useState(false);
  const value = Number(amount) || 0;
  const free = Math.max(0, unallocated);
  // Pindahan hanya sesama Corporate/Group Wallet.
  const targets = wallets.filter((x) => x.id !== w.id && x.status === 'ACTIVE' && x.type !== 'EW');
  const to = targets.find((x) => x.id === toId) || null;
  const problem = !value
    ? null
    : mode === 'ADD' && !ew && !extra && value > free
      ? `Bagian anggaran yang belum dibagi tinggal ${rupiahPlain(free)}. Centang Anggaran tambahan, atau kurangi saldo wallet lain lebih dulu.`
      : mode !== 'ADD' && value > w.available
        ? `Saldo tersedia hanya ${rupiahPlain(w.available)}${w.held ? ` (${rupiahPlain(w.held)} sedang ditahan untuk kelas terbit)` : ''}.`
        : null;
  const after = w.balance + (mode === 'ADD' ? value : -value);
  const ready = value > 0 && !problem && note.trim().length >= 5 && (mode !== 'TRANSFER' || !!to);
  const hint = ew
    ? {
        ADD: `Tidak dibatasi: saldo bisa ditambah kapan saja selama tahun anggaran ${year}. Tercatat sebagai saldo masuk di laporan dan Log audit.`,
        REDUCE: `Tercatat sebagai saldo keluar di laporan dan Log audit. Paling banyak ${rupiahPlain(w.available)} (saldo tersedia).`,
      }[mode]
    : {
        ADD: extra ? `Saldo baru di luar anggaran yang sudah disetel. Total anggaran ${year} ikut naik sebesar jumlah ini dan tercatat di Log audit.` : `Diambil dari bagian anggaran yang belum dibagi: ${rupiahPlain(free)}.`,
        REDUCE: `Dikembalikan ke bagian anggaran yang belum dibagi. Paling banyak ${rupiahPlain(w.available)} (saldo tersedia).`,
        TRANSFER: `Dipindahkan ke Corporate atau Group Wallet lain tanpa mengubah total anggaran. Paling banyak ${rupiahPlain(w.available)} (saldo tersedia).`,
      }[mode];
  if (shut)
    return (
      <Alert color="orange" radius="md" variant="light" title="Saldo terkunci">
        {shut}
      </Alert>
    );
  return (
    <Surface>
      <Text weight={700} mb="xs">
        Ubah saldo
      </Text>
      <SegmentedControl fullWidth value={mode} onChange={setMode} data={Object.entries(BALANCE_MODES).filter(([value]) => !ew || value !== 'TRANSFER').map(([value, label]) => ({ value, label, disabled: value === 'ADD' && !active }))} />
      <Text size="xs" color="dimmed" mt={6} mb="sm">
        {hint}
        {!active ? ' Wallet nonaktif tidak bisa ditambah saldonya.' : ''}
      </Text>
      <Stack spacing="sm">
        {mode === 'ADD' && !ew && <Checkbox label={`Anggaran tambahan ${year} (total anggaran ikut naik)`} checked={extra} onChange={(e) => setExtra(e.currentTarget.checked)} />}
        {mode === 'TRANSFER' && (
          <Select
            label="Wallet tujuan"
            withAsterisk
            placeholder="Pilih wallet aktif"
            data={targets.map((x) => ({ value: x.id, label: `${x.name} · saldo ${rupiahPlain(x.balance)}` }))}
            value={toId}
            onChange={setToId}
            searchable
            withinPortal
            nothingFound="Tidak ada wallet aktif lain"
          />
        )}
        <Group align="flex-start" spacing="sm">
          <NumberInput label="Jumlah" withAsterisk placeholder="Rp 0" min={1} hideControls parser={digits} formatter={fmt} value={amount === '' ? undefined : Number(amount)} onChange={(v) => setAmount(v ?? '')} error={problem} sx={{ width: 220, maxWidth: '100%' }} />
          <TextInput label="Alasan" withAsterisk placeholder="Mis. tambahan kebutuhan pelatihan triwulan IV" value={note} onChange={(e) => setNote(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
        </Group>
        <Group position="apart" align="center">
          <Box>
            {value > 0 && !problem && (
              <>
                <Text size="sm">
                  Saldo {w.name}: {rupiahPlain(w.balance)} → <b>{rupiahPlain(after)}</b>
                </Text>
                {mode === 'TRANSFER' && to && (
                  <Text size="sm">
                    Saldo {to.name}: {rupiahPlain(to.balance)} → <b>{rupiahPlain(to.balance + value)}</b>
                  </Text>
                )}
              </>
            )}
          </Box>
          <Button
            disabled={!ready}
            loading={adjust.isLoading}
            onClick={() =>
              adjust.mutate(
                { scope, id: w.id, mode, amount: value, toId, note, extra: mode === 'ADD' && !ew && extra },
                {
                  onSuccess: () => {
                    setAmount('');
                    setNote('');
                    setToId(null);
                    setExtra(false);
                  },
                },
              )
            }
          >
            Simpan perubahan saldo
          </Button>
        </Group>
      </Stack>
    </Surface>
  );
}

// ---------- Detail wallet ----------
function WalletDetail({ id, onClose, scope }) {
  const { data: w } = useLmsWallet(id);
  const { data: budget } = useWalletBudget();
  const setStatus = useSetLmsWalletStatus();
  const [type, setType] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const canEdit = !!w && canManageWallet(scope, w);
  const ew = w?.type === 'EW';
  const unallocated = budget?.unallocated ?? 0;
  const txs = useMemo(() => [...(w?.transactions || [])].sort((a, b) => b.at.localeCompare(a.at)).filter((t) => !type || t.type === type), [w, type]);
  return (
    <Drawer opened={!!id} onClose={onClose} position="right" size={760} padding="lg" title={<Text weight={700}>Detail wallet</Text>}>
      {!w ? (
        <PageLoader />
      ) : (
        // Isi mengikuti lebar panel; hanya tabel riwayat yang boleh digulir ke samping.
        <ScrollArea sx={{ height: 'calc(100vh - 90px)' }} styles={{ viewport: { '& > div': { display: 'block !important' } } }} offsetScrollbars>
          <Stack spacing="md">
            <Group position="apart" align="flex-start">
              <Box>
                <Text weight={700} size="lg">
                  {w.name}
                </Text>
                <Group spacing={6} mt={4}>
                  <TypeBadge type={w.type} />
                  <StatusBadge status={w.status} />
                  <Text size="xs" color="dimmed">
                    Dibuat {formatDate(w.createdAt)} · {w.entityName}
                  </Text>
                </Group>
              </Box>
              <Group spacing={6}>
                {/* Entitas Wallet tidak punya isian yang bisa diubah: nama otomatis, jenis dan pemilik terkunci. */}
                {canEdit && !ew && (
                  <Button size="xs" variant="default" leftIcon={<IconPencil size={14} />} onClick={() => setEditOpen(true)}>
                    Ubah wallet
                  </Button>
                )}
                <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} onClick={() => eStatement([w], `e-statement-${w.name}`)}>
                  Unduh e-statement
                </Button>
              </Group>
            </Group>
            {/* Entitas Wallet tidak dibatasi anggaran, jadi angkanya bukan jatah. */}
            <StatCard label={`${ew ? 'Total saldo masuk' : 'Jatah'} ${budget?.year || ''}`} value={rupiahPlain(w.allocated)} foot={`${w.absorbed}% terserap${ew ? ' · setelah dikurangi pengurangan saldo' : ''}`} />
            <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <StatCard label="Saldo tersedia" value={rupiahPlain(w.available)} valueSize={20} foot={`saldo ${rupiahPlain(w.balance)}`} color="blue" />
              <StatCard label="Terpakai tahun ini" value={rupiahPlain(w.used)} valueSize={20} foot={w.lastTransaction ? `transaksi terakhir ${formatDate(w.lastTransaction.at)}` : ''} color="red" />
              <StatCard label="Ditahan" value={rupiahPlain(w.held)} valueSize={20} foot="menunggu persetujuan" color="yellow" />
            </SimpleGrid>
            {w.held > 0 && (
              <Surface p={0}>
                <Text weight={700} p="md" pb={4}>
                  Menunggu persetujuan
                </Text>
                <WalletPaymentsTable walletId={w.id} compact />
              </Surface>
            )}
            <Surface>
              <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                <Box>
                  <Text size="xs" color="dimmed">
                    {ew ? 'Entitas pemilik' : 'Group pemegang'}
                  </Text>
                  <Text size="sm" weight={600}>
                    {ew ? w.entityName : w.ownerGroup}
                  </Text>
                </Box>
                <Box>
                  <Text size="xs" color="dimmed">
                    {ew ? 'Berlaku untuk' : 'Group pengguna'}
                  </Text>
                  <Text size="sm" weight={600}>
                    {ew ? `Hanya kelas dan pegawai ${w.entityName}` : w.userGroups.join(', ')}
                  </Text>
                </Box>
              </SimpleGrid>
            </Surface>
            <Surface>
              <Text weight={700} mb="xs">
                Admin wallet
              </Text>
              <Text size="sm" color="dimmed">
                Admin wallet diatur di menu Role Management pada modul TMS, bukan di sini.
              </Text>
            </Surface>
            {canEdit ? (
              <BalanceChange w={w} scope={scope} unallocated={unallocated} year={budget?.year || ''} />
            ) : (
              <Alert color="blue" radius="md" variant="light">
                {ew
                  ? `Entitas Wallet ini hanya berlaku untuk ${w.entityName}. Data dan saldonya dikelola Admin Corpu ${w.entityName} atau Admin Corpu Pusat; Anda hanya bisa melihat.`
                  : 'Saldo wallet ini diatur Admin Corpu Pusat dari anggaran tahunan. Hubungi Admin Corpu Pusat bila jatahnya perlu ditambah.'}
              </Alert>
            )}
            <Surface p={0}>
              <Group position="apart" p="md" pb="xs">
                <Text weight={700}>Riwayat transaksi</Text>
                <Select
                  size="xs"
                  placeholder="Tipe transaksi"
                  data={Object.entries(WALLET_TX_TYPES).map(([value, t]) => ({ value, label: t.label }))}
                  value={type}
                  onChange={setType}
                  clearable
                  withinPortal
                  sx={{ width: 190, maxWidth: '100%' }}
                />
              </Group>
              <ScrollArea>
                <Table verticalSpacing={8} horizontalSpacing={14} fontSize="sm" sx={{ minWidth: 640 }}>
                  <thead>
                    <tr>
                      <th>Tanggal</th>
                      <th>Transaksi</th>
                      <th>Kursus / kelas</th>
                      <th>Requester</th>
                      <th>Approver</th>
                      <th style={{ textAlign: 'right' }}>Jumlah</th>
                    </tr>
                  </thead>
                  <tbody>
                    {txs.map((t) => (
                      <tr key={t.id}>
                        <td>{formatDateTime(t.at)}</td>
                        <td>
                          <Group spacing={4}>
                            <Badge color={WALLET_TX_TYPES[t.type]?.color} variant="light" sx={{ textTransform: 'none' }}>
                              {WALLET_TX_TYPES[t.type]?.label}
                            </Badge>
                            {t.status !== 'APPROVED' && (
                              <Badge color={WALLET_TX_STATUS[t.status]?.color} variant="outline" sx={{ textTransform: 'none' }}>
                                {WALLET_TX_STATUS[t.status]?.label}
                              </Badge>
                            )}
                          </Group>
                          {t.rejectNote && (
                            <Text size="xs" color="red">
                              Alasan: {t.rejectNote}
                            </Text>
                          )}
                          {t.note && (
                            <Text size="xs" color="dimmed">
                              {t.note}
                            </Text>
                          )}
                        </td>
                        <td>
                          {t.courseTitle || '-'}
                          {t.className && (
                            <Text size="xs" color="dimmed">
                              {t.className}
                            </Text>
                          )}
                        </td>
                        <td>{t.requester || '-'}</td>
                        <td>{t.approver || '-'}</td>
                        <td style={{ textAlign: 'right', fontWeight: 600, color: t.status !== 'APPROVED' ? '#98A2B3' : WALLET_TX_TYPES[t.type]?.sign < 0 ? '#C92A2A' : '#087F5B', textDecoration: ['REJECTED', 'CANCELLED'].includes(t.status) ? 'line-through' : 'none' }}>
                          {WALLET_TX_TYPES[t.type]?.sign < 0 ? '−' : '+'}
                          {rupiahPlain(t.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollArea>
              {!txs.length && (
                <Text size="sm" color="dimmed" align="center" py="md">
                  Tidak ada transaksi.
                </Text>
              )}
            </Surface>
            {editOpen && <WalletFormDrawer opened initial={w} onClose={() => setEditOpen(false)} scope={scope} />}
            {canEdit && (
              <Group position="right">
                <Button variant="default" color={w.status === 'ACTIVE' ? 'red' : 'teal'} loading={setStatus.isLoading} onClick={() => setStatus.mutate({ scope, id: w.id, active: w.status !== 'ACTIVE' })}>
                  {w.status === 'ACTIVE' ? 'Nonaktifkan wallet' : 'Aktifkan kembali'}
                </Button>
              </Group>
            )}
          </Stack>
        </ScrollArea>
      )}
    </Drawer>
  );
}

// ---------- Tab Wadah Wallet ----------
function ContainerTab({ scope }) {
  const { data = [], isLoading } = useLmsWallets();
  const { data: budget } = useWalletBudget();
  const [q, setQ] = useState('');
  const [type, setType] = useState(null);
  const [status, setStatus] = useState(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [detail, setDetail] = useState(null);
  const rows = data.filter((w) => (!q || `${w.name} ${w.ownerGroup}`.toLowerCase().includes(q.toLowerCase())) && (!type || w.type === type) && (!status || w.status === status));
  if (isLoading) return <PageLoader />;
  return (
    <>
      <Surface p={0}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama wallet atau group" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
          <Select placeholder="Tipe wallet" data={Object.entries(WALLET_TYPES).map(([value, t]) => ({ value, label: t.label }))} value={type} onChange={setType} clearable withinPortal sx={{ width: 180, maxWidth: '100%' }} />
          <Select placeholder="Status" data={[{ value: 'ACTIVE', label: 'Aktif' }, { value: 'INACTIVE', label: 'Nonaktif' }]} value={status} onChange={setStatus} clearable withinPortal sx={{ width: 140, maxWidth: '100%' }} />
          <Button variant="default" leftIcon={<IconDownload size={16} />} onClick={() => eStatement(rows, 'e-statement-wadah-wallet')}>
            Unduh e-statement
          </Button>
          {/* Admin Corpu Entitas hanya bisa membuat Entitas Wallet entitasnya; bila sudah ada, tidak ada lagi yang bisa dibuat. */}
          {(isPusatRole(scope.role) || !data.some((w) => w.type === 'EW' && w.entityId === scope.entityId)) && (
            <Button leftIcon={<IconPlus size={16} />} onClick={() => setCreateOpen(true)}>
              Buat wallet
            </Button>
          )}
        </Group>
        <ScrollArea>
          <Table verticalSpacing={12} horizontalSpacing={18} highlightOnHover sx={{ minWidth: 1160 }}>
            <thead>
              <tr>
                <th>Nama wallet</th>
                <th>Tipe</th>
                <th>Pemegang</th>
                <th>Pengguna</th>
                <th>Tahun</th>
                <th style={{ textAlign: 'right' }}>{!rows.some((w) => w.type === 'EW') ? 'Jatah' : rows.every((w) => w.type === 'EW') ? 'Total saldo masuk' : 'Jatah / saldo masuk'}</th>
                <th style={{ textAlign: 'right' }}>Saldo</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((w) => (
                <tr key={w.id} style={{ cursor: 'pointer' }} onClick={() => setDetail(w.id)}>
                  <td>
                    <Text size="sm" weight={600}>
                      {w.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {w.entityName}
                    </Text>
                  </td>
                  <td>
                    <TypeBadge type={w.type} />
                  </td>
                  <td>{w.type === 'EW' ? w.entityName : w.ownerGroup}</td>
                  <td>{w.type === 'EW' ? 'Entitas ini saja' : `${w.userGroups.length} group`}</td>
                  <td>{budget?.year || '-'}</td>
                  <td style={{ textAlign: 'right' }}>
                    <Text size="sm">{rupiahPlain(w.allocated)}</Text>
                    <Text size="xs" color="dimmed">
                      {w.absorbed}% terserap
                    </Text>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <Text size="sm" weight={700}>
                      {rupiahPlain(w.balance)}
                    </Text>
                    <Text size="xs" color={w.held ? 'orange' : 'dimmed'}>
                      {w.held ? `ditahan ${rupiahPlain(w.held)}` : `terpakai ${rupiahPlain(w.used)}`}
                    </Text>
                  </td>
                  <td>
                    <StatusBadge status={w.status} />
                  </td>
                  <td>
                    <Button size="xs" variant="light">
                      Detail
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ScrollArea>
        {!rows.length && <EmptyState icon={<IconWallet size={28} />} title="Tidak ada wallet" body="Ubah filter atau buat wallet baru." />}
      </Surface>
      {createOpen && <WalletFormDrawer opened onClose={() => setCreateOpen(false)} scope={scope} />}
      <WalletDetail id={detail} onClose={() => setDetail(null)} scope={scope} />
    </>
  );
}

// ---------- Aturan saldo Individual Wallet (catatan user 2026-11-19) ----------
// Saldo berlaku satu tahun kalender; 1 Januari sisa saldo hangus dan direset
// ke nominal per orang. Sejak 2026-12-07 nominal per orang yang diubah Admin
// Corpu Pusat berlaku langsung untuk semua pegawai.
function IwPolicyCard({ scope }) {
  const { data: p, isLoading } = useIwPolicy();
  const { data: budget } = useWalletBudget();
  const save = useSetIwInitialBalance();
  const simulate = useSimulateIwRollover();
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const pusat = isPusatRole(scope.role);
  const shut = !!p?.closing?.IW?.closed;
  if (isLoading || !p) return null;
  const delta = amount === '' ? 0 : Number(amount) - p.initialBalance;
  const head = budget?.headcount || 0;
  const free = Math.max(0, budget?.unallocated ?? 0);
  const need = delta > 0 ? delta * head : 0;
  const problem = need > free ? `Butuh ${rupiahPlain(need)}, sedangkan bagian anggaran yang belum dibagi tinggal ${rupiahPlain(free)}. Naikkan total anggaran lewat Setel anggaran.` : null;
  return (
    <Surface mb="lg">
      <Group position="apart" align="flex-start">
        <Group spacing="md" noWrap align="flex-start">
          <Box sx={{ width: 44, height: 44, borderRadius: 22, background: '#E8F1FB', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <IconCalendarRepeat size={22} color="#0B5FA5" />
          </Box>
          <Box>
            <Text weight={700}>Aturan saldo Individual Wallet</Text>
            <Text size="sm" color="dimmed">
              Saldo berlaku satu tahun, dipakai paling lambat sampai tanggal di Jadwal Tutup Buku. Pada 1 Januari, sisa saldo tahun sebelumnya hangus dan saldo kembali Rp 0. Saldo baru diisi untuk pegawai penerima saat anggaran tahun itu disetel, biasanya Februari sampai Maret. Top up di tengah tahun ikut hangus di akhir tahun.
            </Text>
          </Box>
        </Group>
        {pusat && (
          <Group spacing="sm">
            <Button
              variant="light"
              leftIcon={<IconPencil size={16} />}
              disabled={shut}
              onClick={() => {
                setAmount(p.initialBalance);
                setNote('');
                setOpen(true);
              }}
            >
              Ubah nominal per orang
            </Button>
            <Button variant="subtle" color="gray" onClick={() => setConfirm(true)}>
              Simulasikan pergantian tahun
            </Button>
          </Group>
        )}
      </Group>
      <SimpleGrid cols={4} spacing="md" mt="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <Box>
          <Text size="xs" color="dimmed">
            Periode berjalan
          </Text>
          <Text weight={700}>{p.periodYear}</Text>
        </Box>
        <Box>
          <Text size="xs" color="dimmed">
            Saldo berlaku sampai
          </Text>
          <Text weight={700}>{formatDate(p.validUntil)}</Text>
          <Text size="xs" color="dimmed">
            {dayjs(p.validUntil).isBefore(dayjs(), 'day') ? 'Sudah tutup buku' : `${p.daysLeft} hari lagi`}
          </Text>
        </Box>
        <Box>
          <Text size="xs" color="dimmed">
            Nominal per orang
          </Text>
          <Text weight={700}>{rupiahPlain(p.initialBalance)}</Text>
          <Text size="xs" color="dimmed">
            Tahun berikutnya disetel lagi lewat Setel anggaran
          </Text>
        </Box>
        <Box>
          <Text size="xs" color="dimmed">
            Terakhir diubah
          </Text>
          <Text weight={700}>{p.history[0] ? formatDate(p.history[0].at) : '-'}</Text>
          <Text size="xs" color="dimmed">
            {p.history[0]?.by || ''}
          </Text>
        </Box>
      </SimpleGrid>
      {!pusat && (
        <Text size="xs" color="dimmed" mt="sm">
          Nominal per orang dan saldo pegawai diatur Admin Corpu Pusat dari anggaran tahunan.
        </Text>
      )}
      <Modal opened={open} onClose={() => setOpen(false)} centered radius="md" title={<Text weight={700}>Ubah nominal Individual Wallet per orang</Text>}>
        <Stack spacing="sm">
          <NumberInput label="Nominal per orang" withAsterisk min={0} hideControls parser={digits} formatter={fmt} value={amount === '' ? undefined : Number(amount)} onChange={(v) => setAmount(v ?? '')} error={problem} />
          <TextInput label="Alasan" withAsterisk placeholder="Mis. penyesuaian anggaran semester II" value={note} onChange={(e) => setNote(e.currentTarget.value)} />
          <Text size="sm">
            {delta === 0
              ? `Nominal sekarang ${rupiahPlain(p.initialBalance)}. Berlaku langsung untuk semua pegawai.`
              : delta > 0
                ? `Saldo setiap pegawai langsung bertambah ${rupiahPlain(delta)}. Untuk ${head.toLocaleString('id-ID')} pegawai dibutuhkan ${rupiahPlain(need)} dari bagian anggaran yang belum dibagi (${rupiahPlain(free)}).`
                : `Saldo setiap pegawai langsung berkurang ${rupiahPlain(-delta)}. Pegawai yang saldonya lebih kecil dari itu menjadi Rp 0; saldo tidak pernah minus.`}
          </Text>
        </Stack>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button loading={save.isLoading} disabled={amount === '' || delta === 0 || !!problem || note.trim().length < 5} onClick={() => save.mutate({ scope, amount, note }, { onSuccess: () => setOpen(false) })}>
            Simpan dan terapkan
          </Button>
        </Group>
      </Modal>
      <Modal opened={confirm} onClose={() => setConfirm(false)} centered radius="md" title={<Text weight={700}>Simulasikan pergantian tahun?</Text>}>
        <Text size="sm">
          Khusus prototype. Sistem akan menjalankan pergantian 1 Januari {p.periodYear + 1} sekarang: sisa saldo semua pegawai hangus, dan sisa saldo Corporate, Group, dan Entitas Wallet ditutup (kecuali yang ditahan untuk kelas terbit). Semua saldo kembali Rp 0 sampai anggaran {p.periodYear + 1} disetel. Tindakan ini tidak bisa dibatalkan kecuali dengan mengatur ulang data contoh.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Batal
          </Button>
          <Button color="orange" loading={simulate.isLoading} onClick={() => simulate.mutate({ scope }, { onSuccess: () => setConfirm(false) })}>
            Jalankan pergantian tahun
          </Button>
        </Group>
      </Modal>
    </Surface>
  );
}

// ---------- Tab Individual Wallet ----------
function IndividualTab({ scope }) {
  const { data = [], isLoading } = useIndividualWallets();
  const setBalances = useSetIndividualBalances();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState([]);
  const [open, setOpen] = useState(false);
  const [balance, setBalance] = useState('');
  const [note, setNote] = useState('');
  const [extra, setExtra] = useState(false);
  const { data: budget } = useWalletBudget();
  const pusat = isPusatRole(scope.role);
  const shut = !!useBookClosing().data?.now.IW.closed;
  const rows = data.filter((p) => !q || `${p.name} ${p.nipp} ${p.org}`.toLowerCase().includes(q.toLowerCase()));
  const allOn = rows.length > 0 && rows.every((r) => picked.includes(r.id));
  if (isLoading) return <PageLoader />;
  return (
    <>
      <IwPolicyCard scope={scope} />
      <Surface p={0}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau unit kerja" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
          <Button
            variant="default"
            leftIcon={<IconDownload size={16} />}
            onClick={() => downloadExcel(['Nama', 'NIPP', 'Unit kerja', 'Entitas', 'Saldo (Rp)', 'Terpakai tahun ini (Rp)', 'Hangus pada reset terakhir (Rp)'], rows.map((r) => [r.name, r.nipp, r.org, r.entityName, r.balance, r.spent, r.expiredLast]), 'e-statement-individual-wallet')}
          >
            Unduh e-statement
          </Button>
          {pusat && (
            <Button disabled={!picked.length || shut} onClick={() => setOpen(true)}>
              Ganti saldo pegawai ({picked.length})
            </Button>
          )}
        </Group>
        <ScrollArea>
          <Table verticalSpacing={10} horizontalSpacing={18} highlightOnHover sx={{ minWidth: 760 }}>
            <thead>
              <tr>
                {pusat && (
                  <th style={{ width: 40 }}>
                    <Checkbox checked={allOn} indeterminate={picked.length > 0 && !allOn} onChange={(e) => setPicked(e.currentTarget.checked ? rows.map((r) => r.id) : [])} aria-label="Pilih semua pegawai" />
                  </th>
                )}
                <th>Nama pegawai</th>
                <th>NIPP</th>
                <th>Unit kerja</th>
                <th style={{ textAlign: 'right' }}>Saldo</th>
                <th style={{ textAlign: 'right' }}>Terpakai tahun ini</th>
                <th style={{ textAlign: 'right' }}>Hangus saat reset</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  {pusat && (
                    <td>
                      <Checkbox checked={picked.includes(r.id)} onChange={(e) => setPicked((p) => (e.currentTarget.checked ? [...p, r.id] : p.filter((x) => x !== r.id)))} aria-label={`Pilih ${r.name}`} />
                    </td>
                  )}
                  <td>
                    <Text size="sm" weight={600}>
                      {r.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {r.entityName}
                    </Text>
                  </td>
                  <td>{r.nipp}</td>
                  <td>{r.org}</td>
                  <td style={{ textAlign: 'right', fontWeight: 700 }}>{rupiahPlain(r.balance)}</td>
                  <td style={{ textAlign: 'right' }}>{rupiahPlain(r.spent)}</td>
                  <td style={{ textAlign: 'right', color: r.expiredLast ? '#B42318' : undefined }}>{r.expiredLast ? rupiahPlain(r.expiredLast) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </ScrollArea>
        {!rows.length && <EmptyState icon={<IconWallet size={28} />} title="Tidak ada pegawai" body="Ubah kata pencarian." />}
        <Modal opened={open} onClose={() => setOpen(false)} centered radius="md" title={<Text weight={700}>Ganti saldo pegawai</Text>}>
          <Text size="sm" mb="xs">
            Pegawai terpilih: <b>{picked.length}</b>
          </Text>
          <Text size="xs" color="dimmed" mb="sm">
            {data.filter((p) => picked.includes(p.id)).map((p) => p.name).join(', ')}
          </Text>
          <Stack spacing="sm">
            <NumberInput label="Saldo baru" withAsterisk placeholder="Rp 0" min={0} hideControls parser={digits} formatter={fmt} value={balance === '' ? undefined : Number(balance)} onChange={(v) => setBalance(v ?? '')} />
            <TextInput label="Alasan" withAsterisk placeholder="Mis. tambahan untuk sertifikasi wajib" value={note} onChange={(e) => setNote(e.currentTarget.value)} />
            <Checkbox label={`Anggaran tambahan ${budget?.year || ''} (total anggaran ikut naik)`} checked={extra} onChange={(e) => setExtra(e.currentTarget.checked)} />
            <Text size="xs" color="dimmed">
              Menggantikan saldo lama. {extra ? 'Tambahan saldo menaikkan total anggaran tahun ini' : 'Tambahan saldo diambil dari bagian anggaran yang belum dibagi'}; pengurangan dikembalikan ke bagian yang belum dibagi.
            </Text>
          </Stack>
          <Group position="right" mt="lg">
            <Button variant="default" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              loading={setBalances.isLoading}
              disabled={balance === '' || note.trim().length < 5}
              onClick={() =>
                setBalances.mutate(
                  { scope, userIds: picked, balance, note, extra },
                  {
                    onSuccess: () => {
                      setOpen(false);
                      setPicked([]);
                      setBalance('');
                      setNote('');
                      setExtra(false);
                    },
                  },
                )
              }
            >
              Simpan saldo
            </Button>
          </Group>
        </Modal>
      </Surface>
    </>
  );
}

const TABS = [
  { value: 'analytics', label: 'Analitik' },
  { value: 'entity', label: 'Saldo Entitas Wallet' },
  { value: 'container', label: 'Wadah Wallet (Corporate, Group & Entitas)' },
  { value: 'individual', label: 'Individual Wallet' },
  { value: 'audit', label: 'Log audit' },
];

export default function WalletPage() {
  const scope = useScope();
  const [tab, setTab] = useState('analytics');
  // Detail wallet yang dibuka dari tombol Ubah saldo (kartu ringkasan dan tab Saldo Entitas Wallet).
  const [entityWallet, setEntityWallet] = useState(null);
  const create = useCreateLmsWallet();
  // Entitas yang belum punya Entitas Wallet dibuatkan dulu dengan saldo Rp 0 (catatan user 2026-12-16):
  // Admin Corpu Pusat dan Superadmin untuk semua entitas, Admin Corpu Entitas untuk entitasnya sendiri.
  const openEntity = (r) => (r.walletId ? setEntityWallet(r.walletId) : create.mutate({ scope, wallet: { type: 'EW', entityId: r.entityId, initial: 0 } }, { onSuccess: setEntityWallet }));
  return (
    <>
      <PageHeader title="Manajemen Wallet" subtitle="Anggaran pembelajaran tahunan, saldo Corporate, Group, Entitas, dan Individual Wallet, serta pemakaiannya" />
      <ClosingNotice />
      <BudgetCard scope={scope} onOpen={openEntity} />
      <WalletDetail id={entityWallet} onClose={() => setEntityWallet(null)} scope={scope} />
      <Box mb="lg">
        <SegmentTabs value={tab} onChange={setTab} items={TABS} />
      </Box>
      {tab === 'analytics' && <WalletAnalytics />}
      {tab === 'container' && <ContainerTab scope={scope} />}
      {tab === 'entity' && <EntityBudgetCard scope={scope} onOpen={openEntity} />}
      {tab === 'individual' && <IndividualTab scope={scope} />}
      {tab === 'audit' && <WalletAuditLog />}
      {tab === 'container' && (
        <Alert color="blue" radius="md" mt="lg" variant="light">
          Wallet aktif dipilih sebagai <b>Wallet pembayar</b> saat membuat kelas berbayar Corporate, Group, atau Entitas Wallet. Group Wallet hanya untuk Group di Kantor Pusat PT Pelabuhan Indonesia (Persero); anak perusahaan memakai Entitas Wallet. Saldonya ditahan sebesar Harga Vendor ketika kelas diterbitkan, lalu dipotong setelah pembayaran disetujui.
        </Alert>
      )}
    </>
  );
}
