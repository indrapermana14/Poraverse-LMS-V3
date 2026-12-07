// Manajemen Wallet (Admin Corpu). Acuan: modul Wallet lms-v2-frontend —
// wadah wallet Corporate/Group, Individual Wallet pegawai, buat wallet,
// detail (admin, ubah saldo, riwayat transaksi), dan unduh e-statement.
// Sejak 2026-12-07: anggaran tahunan (BudgetCard), analitik pemakaian, dan
// log audit; saldo hanya diubah Admin Corpu Pusat.
import { useMemo, useState } from 'react';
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
import { IconCalendarRepeat, IconDownload, IconPencil, IconPlus, IconSearch, IconTrash, IconWallet } from '@tabler/icons-react';
import {
  useAdjustLmsWalletBalance,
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
  useUpdateLmsWalletAdmins,
  useWalletBudget,
} from '@/data/hooks';
import { WALLET_ADMIN_ROLES, WALLET_TX_TYPES, WALLET_TYPES } from '@/data/seedExtra';
import { TARGET_GROUPS } from '@/data/classOptions';
import { CORPORATE_ENTITY_ID, walletProblems } from '@/data/opsApi';
import { entityById, entityTree, isPusatRole } from '@/data/rules';
import { formatDate, formatDateTime, rupiahPlain } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import { downloadCsv } from '@/components/download';
import { BALANCE_MODES, WALLET_TX_STATUS } from '@/data/opsApi';
import { WalletPaymentsTable } from './WalletPayments';
import BudgetCard from './BudgetCard';
import WalletAnalytics from './WalletAnalytics';
import WalletAuditLog from './WalletAuditLog';
import { digits, fmt } from './walletBits';

const GROUPS = TARGET_GROUPS.map((g) => ({ value: g.value, label: g.value }));
// Admin dan approver wallet dicatat per peran + entitas, bukan nama orang
// (catatan user 2026-11-18).
const ENTITY_OPTIONS = entityTree('e0').map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));
const adminOf = (role, entityId) => ({ role, entityId, nipp: `${role}-${entityId}`, name: entityById(entityId)?.name || '' });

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
  downloadCsv(
    ['Wallet', 'Jenis', 'Tanggal', 'Transaksi', 'Jumlah (Rp)', 'Kursus', 'Kelas', 'Requester', 'Approver', 'Catatan'],
    wallets.flatMap((w) =>
      w.transactions.map((t) => [w.name, WALLET_TYPES[w.type]?.label, formatDateTime(t.at), WALLET_TX_TYPES[t.type]?.label, WALLET_TX_TYPES[t.type]?.sign * t.amount, t.courseTitle || '-', t.className || '-', t.requester || '-', t.approver || '-', t.note || '-']),
    ),
    name,
  );
}

// ---------- Form buat wallet ----------
const emptyWallet = (entityId) => ({ name: '', type: 'GW', entityId, ownerGroup: null, userGroups: [], initial: '', note: '', admins: [adminOf('ADMIN', entityId || 'e0')] });

function AdminRows({ admins, onChange, error }) {
  const used = admins.map((a) => a.nipp);
  return (
    <Box>
      <Text size="sm" weight={500}>
        Admin wallet <span style={{ color: '#fa5252' }}>*</span>
      </Text>
      <Text size="xs" color="dimmed" mb={6}>
        Minimal satu Admin Wallet. Approver GH/DH menyetujui pemakaian dan top up. Dicatat per entitas, bukan per orang.
      </Text>
      <Stack spacing={6}>
        {admins.map((a, i) => (
          <Group key={`${a.nipp}-${i}`} spacing={6} noWrap>
            <Select
              size="xs"
              data={Object.entries(WALLET_ADMIN_ROLES).map(([value, label]) => ({ value, label, disabled: value !== a.role && used.includes(`${value}-${a.entityId}`) }))}
              value={a.role}
              onChange={(v) => onChange(admins.map((x, j) => (j === i ? adminOf(v, x.entityId) : x)))}
              withinPortal
              sx={{ width: 230, maxWidth: '100%' }}
              aria-label={`Peran admin ${i + 1}`}
            />
            <Select
              size="xs"
              data={ENTITY_OPTIONS.map((o) => ({ ...o, disabled: o.value !== a.entityId && used.includes(`${a.role}-${o.value}`) }))}
              value={a.entityId}
              onChange={(v) => onChange(admins.map((x, j) => (j === i ? adminOf(x.role, v) : x)))}
              withinPortal
              sx={{ flex: 1, flexGrow: '1 !important' }}
              aria-label={`Entitas admin ${i + 1}`}
            />
            <ActionIcon color="red" variant="subtle" disabled={admins.length <= 1} onClick={() => onChange(admins.filter((_, j) => j !== i))} aria-label="Hapus admin">
              <IconTrash size={15} />
            </ActionIcon>
          </Group>
        ))}
      </Stack>
      <Button
        size="xs"
        variant="subtle"
        leftIcon={<IconPlus size={14} />}
        mt={4}
        onClick={() => {
          const role = ['GH', 'DH', 'ADMIN'].find((r) => !used.includes(`${r}-e0`)) || 'GH';
          const entityId = ENTITY_OPTIONS.find((o) => !used.includes(`${role}-${o.value}`))?.value || 'e0';
          onChange([...admins, adminOf(role, entityId)]);
        }}
      >
        Tambah admin
      </Button>
      {error && (
        <Text size="xs" color="red">
          {error}
        </Text>
      )}
    </Box>
  );
}

// Form buat / ubah wallet. Corporate Wallet selalu milik PT Pelabuhan Indonesia
// (Persero) dan hanya bisa dibuat/diubah Admin Corpu Pusat.
function WalletFormDrawer({ opened, onClose, scope, initial = null }) {
  const editing = !!initial;
  const create = useCreateLmsWallet();
  const update = useUpdateLmsWallet();
  const start = () => (initial ? { ...initial, initial: '', note: '' } : emptyWallet(scope.entityId));
  const [w, setW] = useState(start);
  const [show, setShow] = useState(false);
  const pusat = isPusatRole(scope.role);
  // Admin Corpu Entitas tidak mengisi saldo awal.
  const draft = pusat ? w : { ...w, initial: 0 };
  const errors = show ? walletProblems(draft, editing) : {};
  const set = (p) => setW((x) => ({ ...x, ...p }));
  const isCW = w.type === 'CW';
  const typeLocked = editing && (initial.transactions || []).some((t) => t.type === 'DEBIT');
  // Wallet yang dibuat otomatis untuk anak perusahaan memakai nama entitas sebagai group.
  const groups = [...GROUPS, ...[w.ownerGroup, ...w.userGroups].filter((g, i, all) => g && all.indexOf(g) === i && !GROUPS.some((x) => x.value === g)).map((g) => ({ value: g, label: g }))];
  const tree = entityTree(scope.entityId).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));
  const entities = tree.some((e) => e.value === CORPORATE_ENTITY_ID) ? tree : [{ value: CORPORATE_ENTITY_ID, label: entityById(CORPORATE_ENTITY_ID)?.name }, ...tree];
  const setType = (type) => set(type === 'CW' ? { type, entityId: CORPORATE_ENTITY_ID } : { type, entityId: w.type === 'CW' && !editing ? scope.entityId : w.entityId });
  const submit = () => {
    setShow(true);
    if (Object.keys(walletProblems(draft, editing)).length) return;
    const done = {
      onSuccess: () => {
        if (!editing) setW(emptyWallet(scope.entityId));
        setShow(false);
        onClose();
      },
    };
    if (editing) update.mutate({ scope, id: initial.id, wallet: w }, done);
    else create.mutate({ scope, wallet: draft }, done);
  };
  return (
    <Drawer opened={opened} onClose={onClose} position="right" size={560} padding="lg" title={<Text weight={700}>{editing ? 'Ubah wallet' : 'Buat wallet'}</Text>}>
      <ScrollArea sx={{ height: 'calc(100vh - 150px)' }} offsetScrollbars>
        <Stack spacing="md">
          <TextInput label="Nama wallet" withAsterisk placeholder="Tulis nama wallet di sini" value={w.name} onChange={(e) => set({ name: e.currentTarget.value })} error={errors.name} />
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
                { value: 'CW', label: 'Corporate Wallet', disabled: !pusat },
                { value: 'GW', label: 'Group Wallet' },
              ]}
            />
            <Text size="xs" color="dimmed" mt={4}>
              {typeLocked
                ? 'Jenis wallet tidak bisa diubah karena sudah dipakai membayar kelas.'
                : isCW
                  ? 'Menanggung semua peserta kelas atas nama perusahaan induk, PT Pelabuhan Indonesia (Persero). Disetujui Admin Corpu Pusat.'
                  : `Menanggung semua peserta kelas atas nama anak perusahaan atau Regional pemilik wallet.${pusat ? '' : ' Corporate Wallet hanya bisa dibuat Admin Corpu Pusat.'}`}
            </Text>
          </Box>
          <Select
            label="Entitas"
            data={entities}
            value={isCW ? CORPORATE_ENTITY_ID : w.entityId}
            onChange={(v) => set({ entityId: v })}
            disabled={isCW}
            description={isCW ? 'Corporate Wallet otomatis milik PT Pelabuhan Indonesia (Persero).' : null}
            withinPortal
          />
          <Select label="Group pemegang wallet" withAsterisk placeholder="Pilih group yang akan menjadi owner wallet ini" data={groups} value={w.ownerGroup} onChange={(v) => set({ ownerGroup: v, userGroups: w.userGroups.length ? w.userGroups : v ? [v] : [] })} error={errors.ownerGroup} withinPortal />
          <MultiSelect label="Group pengguna wallet" withAsterisk placeholder="Pilih group yang dapat menggunakan budget wallet ini" data={groups} value={w.userGroups} onChange={(v) => set({ userGroups: v })} error={errors.userGroups} withinPortal />
          {editing ? (
            <Text size="sm" color="dimmed">
              Saldo saat ini {rupiahPlain(initial.balance)}. {pusat ? 'Saldo diubah lewat Ubah saldo di detail wallet.' : 'Saldo diatur Admin Corpu Pusat dari anggaran tahunan.'}
            </Text>
          ) : pusat ? (
            <>
              <NumberInput label="Saldo awal" withAsterisk placeholder="Cth. Rp 100.000" description="Diambil dari bagian anggaran yang belum dibagi. Boleh Rp 0." min={0} hideControls parser={digits} formatter={fmt} value={w.initial === '' ? undefined : Number(w.initial)} onChange={(v) => set({ initial: v ?? '' })} error={errors.initial} />
              <Textarea label="Catatan" description="Opsional, mis. sumber anggaran." autosize minRows={2} value={w.note} onChange={(e) => set({ note: e.currentTarget.value })} />
            </>
          ) : (
            <Text size="sm" color="dimmed">
              Wallet dibuat dengan saldo Rp 0. Saldonya diisi Admin Corpu Pusat dari anggaran tahunan.
            </Text>
          )}
          <AdminRows admins={w.admins} onChange={(admins) => set({ admins })} error={errors.admins} />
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

// ---------- Ubah saldo (Admin Corpu Pusat) ----------
// Tambah mengambil dari bagian anggaran yang belum dibagi, Kurangi
// mengembalikannya, Pindahkan memindah ke wallet lain. Alasan wajib diisi.
function BalanceChange({ w, scope, unallocated }) {
  const adjust = useAdjustLmsWalletBalance();
  const { data: wallets = [] } = useLmsWallets();
  const active = w.status === 'ACTIVE';
  const [mode, setMode] = useState(active ? 'ADD' : 'REDUCE');
  const [amount, setAmount] = useState('');
  const [toId, setToId] = useState(null);
  const [note, setNote] = useState('');
  const value = Number(amount) || 0;
  const free = Math.max(0, unallocated);
  const targets = wallets.filter((x) => x.id !== w.id && x.status === 'ACTIVE');
  const to = targets.find((x) => x.id === toId) || null;
  const problem = !value
    ? null
    : mode === 'ADD' && value > free
      ? `Bagian anggaran yang belum dibagi tinggal ${rupiahPlain(free)}. Naikkan total anggaran lewat Setel anggaran, atau kurangi saldo wallet lain lebih dulu.`
      : mode !== 'ADD' && value > w.available
        ? `Saldo tersedia hanya ${rupiahPlain(w.available)}${w.held ? ` (${rupiahPlain(w.held)} sedang ditahan untuk kelas terbit)` : ''}.`
        : null;
  const after = w.balance + (mode === 'ADD' ? value : -value);
  const ready = value > 0 && !problem && note.trim().length >= 5 && (mode !== 'TRANSFER' || !!to);
  const hint = {
    ADD: `Diambil dari bagian anggaran yang belum dibagi: ${rupiahPlain(free)}.`,
    REDUCE: `Dikembalikan ke bagian anggaran yang belum dibagi. Paling banyak ${rupiahPlain(w.available)} (saldo tersedia).`,
    TRANSFER: `Dipindahkan ke wallet lain tanpa mengubah total anggaran. Paling banyak ${rupiahPlain(w.available)} (saldo tersedia).`,
  }[mode];
  return (
    <Surface>
      <Text weight={700} mb="xs">
        Ubah saldo
      </Text>
      <SegmentedControl fullWidth value={mode} onChange={setMode} data={Object.entries(BALANCE_MODES).map(([value, label]) => ({ value, label, disabled: value === 'ADD' && !active }))} />
      <Text size="xs" color="dimmed" mt={6} mb="sm">
        {hint}
        {!active ? ' Wallet nonaktif tidak bisa ditambah saldonya.' : ''}
      </Text>
      <Stack spacing="sm">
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
                { scope, id: w.id, mode, amount: value, toId, note },
                {
                  onSuccess: () => {
                    setAmount('');
                    setNote('');
                    setToId(null);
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
  const setAdmins = useUpdateLmsWalletAdmins();
  const [type, setType] = useState(null);
  const [admins, setAdminsDraft] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const canEdit = w && (w.type !== 'CW' || isPusatRole(scope.role));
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
                {canEdit && (
                  <Button size="xs" variant="default" leftIcon={<IconPencil size={14} />} onClick={() => setEditOpen(true)}>
                    Ubah wallet
                  </Button>
                )}
                <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} onClick={() => eStatement([w], `e-statement-${w.name}`)}>
                  Unduh e-statement
                </Button>
              </Group>
            </Group>
            <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <StatCard label={`Jatah ${budget?.year || ''}`} value={rupiahPlain(w.allocated)} foot={`${w.absorbed}% terserap`} />
              <StatCard label="Saldo tersedia" value={rupiahPlain(w.available)} foot={`saldo ${rupiahPlain(w.balance)}`} color="blue" />
              <StatCard label="Ditahan" value={rupiahPlain(w.held)} foot="menunggu persetujuan" color="yellow" />
              <StatCard label="Terpakai tahun ini" value={rupiahPlain(w.used)} foot={w.lastTransaction ? `transaksi terakhir ${formatDate(w.lastTransaction.at)}` : ''} color="red" />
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
                    Group pemegang
                  </Text>
                  <Text size="sm" weight={600}>
                    {w.ownerGroup}
                  </Text>
                </Box>
                <Box>
                  <Text size="xs" color="dimmed">
                    Group pengguna
                  </Text>
                  <Text size="sm" weight={600}>
                    {w.userGroups.join(', ')}
                  </Text>
                </Box>
              </SimpleGrid>
            </Surface>
            <Surface>
              <Group position="apart" mb="xs">
                <Text weight={700}>Admin wallet ({w.admins.length})</Text>
                {!admins ? (
                  <Button size="xs" variant="subtle" onClick={() => setAdminsDraft(w.admins)}>
                    Ubah admin
                  </Button>
                ) : (
                  <Group spacing={6}>
                    <Button size="xs" variant="default" onClick={() => setAdminsDraft(null)}>
                      Batal
                    </Button>
                    <Button size="xs" loading={setAdmins.isLoading} onClick={() => setAdmins.mutate({ scope, id: w.id, admins }, { onSuccess: () => setAdminsDraft(null) })}>
                      Simpan
                    </Button>
                  </Group>
                )}
              </Group>
              {admins ? (
                <AdminRows admins={admins} onChange={setAdminsDraft} />
              ) : (
                <Stack spacing={4}>
                  {w.admins.map((a) => (
                    <Group key={a.nipp} position="apart">
                      <Text size="sm">{a.name}</Text>
                      <Badge variant="outline" color="gray" sx={{ textTransform: 'none' }}>
                        {WALLET_ADMIN_ROLES[a.role]}
                      </Badge>
                    </Group>
                  ))}
                </Stack>
              )}
            </Surface>
            {isPusatRole(scope.role) ? (
              <BalanceChange w={w} scope={scope} unallocated={budget?.unallocated ?? 0} />
            ) : (
              <Alert color="blue" radius="md" variant="light">
                Saldo wallet ini diatur Admin Corpu Pusat dari anggaran tahunan. Hubungi Admin Corpu Pusat bila jatahnya perlu ditambah.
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
            <Group position="right">
              <Button variant="default" color={w.status === 'ACTIVE' ? 'red' : 'teal'} loading={setStatus.isLoading} onClick={() => setStatus.mutate({ scope, id: w.id, active: w.status !== 'ACTIVE' })}>
                {w.status === 'ACTIVE' ? 'Nonaktifkan wallet' : 'Aktifkan kembali'}
              </Button>
            </Group>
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
          <Button leftIcon={<IconPlus size={16} />} onClick={() => setCreateOpen(true)}>
            Buat wallet
          </Button>
        </Group>
        <ScrollArea>
          <Table verticalSpacing={12} horizontalSpacing={18} highlightOnHover sx={{ minWidth: 1040 }}>
            <thead>
              <tr>
                <th>Nama wallet</th>
                <th>Tipe</th>
                <th>Pemegang</th>
                <th>Pengguna</th>
                <th>Admin</th>
                <th style={{ textAlign: 'right' }}>Jatah {budget?.year || ''}</th>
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
                  <td>{w.ownerGroup}</td>
                  <td>{w.userGroups.length} group</td>
                  <td>{w.admins.length} admin</td>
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
              Saldo berlaku satu tahun (1 Januari – 31 Desember). Pada 1 Januari, sisa saldo tahun sebelumnya hangus dan saldo setiap pegawai direset ke nominal per orang di bawah ini. Top up di tengah tahun ikut hangus di akhir tahun.
            </Text>
          </Box>
        </Group>
        {pusat && (
          <Group spacing="sm">
            <Button
              variant="light"
              leftIcon={<IconPencil size={16} />}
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
            {p.daysLeft} hari lagi
          </Text>
        </Box>
        <Box>
          <Text size="xs" color="dimmed">
            Nominal per orang
          </Text>
          <Text weight={700}>{rupiahPlain(p.initialBalance)}</Text>
          <Text size="xs" color="dimmed">
            Dipakai lagi pada reset {formatDate(p.resetAt)}, kecuali rencana tahun depan berbeda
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
          Khusus prototype. Sistem akan menjalankan pergantian 1 Januari {p.periodYear + 1} sekarang: sisa saldo semua pegawai hangus lalu diisi nominal per orang, sisa saldo Corporate dan Group Wallet ditutup (kecuali yang ditahan untuk kelas terbit), lalu anggaran {p.periodYear + 1} diterapkan
          {budget?.planned ? ' sesuai rencana yang sudah disimpan' : ' memakai setelan tahun ini karena belum ada rencana'}. Tindakan ini tidak bisa dibatalkan kecuali dengan mengatur ulang data contoh.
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
  const pusat = isPusatRole(scope.role);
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
            onClick={() => downloadCsv(['Nama', 'NIPP', 'Unit kerja', 'Entitas', 'Saldo (Rp)', 'Terpakai tahun ini (Rp)', 'Hangus pada reset terakhir (Rp)'], rows.map((r) => [r.name, r.nipp, r.org, r.entityName, r.balance, r.spent, r.expiredLast]), 'e-statement-individual-wallet')}
          >
            Unduh e-statement
          </Button>
          {pusat && (
            <Button disabled={!picked.length} onClick={() => setOpen(true)}>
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
            <Text size="xs" color="dimmed">
              Menggantikan saldo lama. Tambahan saldo diambil dari bagian anggaran yang belum dibagi; pengurangan dikembalikan ke sana.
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
                  { scope, userIds: picked, balance, note },
                  {
                    onSuccess: () => {
                      setOpen(false);
                      setPicked([]);
                      setBalance('');
                      setNote('');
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
  { value: 'container', label: 'Wadah Wallet (Corporate & Group)' },
  { value: 'individual', label: 'Individual Wallet' },
  { value: 'audit', label: 'Log audit' },
];

export default function WalletPage() {
  const scope = useScope();
  const [tab, setTab] = useState('analytics');
  return (
    <>
      <PageHeader title="Manajemen Wallet" subtitle="Anggaran pembelajaran tahunan, saldo Corporate, Group, dan Individual Wallet, serta pemakaiannya" />
      <BudgetCard scope={scope} />
      <Box mb="lg">
        <SegmentTabs value={tab} onChange={setTab} items={TABS} />
      </Box>
      {tab === 'analytics' && <WalletAnalytics />}
      {tab === 'container' && <ContainerTab scope={scope} />}
      {tab === 'individual' && <IndividualTab scope={scope} />}
      {tab === 'audit' && <WalletAuditLog />}
      {tab === 'container' && (
        <Alert color="blue" radius="md" mt="lg" variant="light">
          Wallet aktif dipilih sebagai <b>Wallet pembayar</b> saat membuat kelas berbayar Corporate/Group Wallet. Saldonya ditahan sebesar Harga Vendor ketika kelas diterbitkan, lalu dipotong setelah pembayaran disetujui.
        </Alert>
      )}
    </>
  );
}
