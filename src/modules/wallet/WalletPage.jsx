// Manajemen Wallet (Admin Corpu). Acuan: modul Wallet lms-v2-frontend —
// wadah wallet Corporate/Group, Individual Wallet pegawai, buat wallet,
// detail (admin, top up, riwayat transaksi), dan unduh e-statement.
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
import { IconBuildingBank, IconDownload, IconPencil, IconPlus, IconSearch, IconTrash, IconUsersGroup, IconWallet } from '@tabler/icons-react';
import {
  useCreateLmsWallet,
  useIndividualWallets,
  useLmsWallet,
  useLmsWallets,
  useScope,
  useSetIndividualBalances,
  useSetLmsWalletStatus,
  useTopUpLmsWallet,
  useUpdateLmsWallet,
  useUpdateLmsWalletAdmins,
  useWalletSummary,
} from '@/data/hooks';
import { RESPONDENT_DIRECTORY, WALLET_ADMIN_ROLES, WALLET_TX_TYPES, WALLET_TYPES } from '@/data/seedExtra';
import { TARGET_GROUPS } from '@/data/classOptions';
import { CORPORATE_ENTITY_ID, walletProblems } from '@/data/opsApi';
import { entityById, entityTree } from '@/data/rules';
import { formatDate, formatDateTime, rupiahPlain } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';
import { downloadCsv } from '@/components/download';
import { WALLET_TX_STATUS } from '@/data/opsApi';
import { WalletPaymentsTable } from './WalletPayments';

const digits = (v) => String(v ?? '').replace(/\D/g, '');
const fmt = (v) => {
  const d = digits(v);
  return d ? `Rp ${d.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : '';
};
const GROUPS = TARGET_GROUPS.map((g) => ({ value: g.value, label: g.value }));
// Admin wallet dipilih dari pegawai terdaftar + admin Corpu contoh.
const PEOPLE = [
  { name: 'Bagus Prasetyo', nipp: '104522' },
  { name: 'Dr. Ratna Kusumawati, M.M.', nipp: '100118' },
  ...RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta').map((p) => ({ name: p.name, nipp: p.nipp })),
];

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
const emptyWallet = (entityId) => ({ name: '', type: 'GW', entityId, ownerGroup: null, userGroups: [], initial: '', note: '', admins: [{ name: 'Bagus Prasetyo', nipp: '104522', role: 'ADMIN' }] });

function AdminRows({ admins, onChange, error }) {
  const used = admins.map((a) => a.nipp);
  return (
    <Box>
      <Text size="sm" weight={500}>
        Admin wallet <span style={{ color: '#fa5252' }}>*</span>
      </Text>
      <Text size="xs" color="dimmed" mb={6}>
        Minimal satu Admin Wallet. Approver GH/DH menyetujui pemakaian dan top up.
      </Text>
      <Stack spacing={6}>
        {admins.map((a, i) => (
          <Group key={`${a.nipp}-${i}`} spacing={6} noWrap>
            <Select
              size="xs"
              data={PEOPLE.map((p) => ({ value: p.nipp, label: `${p.name} · ${p.nipp}`, disabled: used.includes(p.nipp) && p.nipp !== a.nipp }))}
              value={a.nipp}
              onChange={(v) => {
                const p = PEOPLE.find((x) => x.nipp === v);
                onChange(admins.map((x, j) => (j === i ? { ...x, name: p.name, nipp: p.nipp } : x)));
              }}
              searchable
              withinPortal
              sx={{ flex: 1 }}
              aria-label={`Admin ${i + 1}`}
            />
            <Select
              size="xs"
              data={Object.entries(WALLET_ADMIN_ROLES).map(([value, label]) => ({ value, label }))}
              value={a.role}
              onChange={(v) => onChange(admins.map((x, j) => (j === i ? { ...x, role: v } : x)))}
              withinPortal
              sx={{ width: 210 }}
              aria-label={`Peran admin ${i + 1}`}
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
        disabled={admins.length >= PEOPLE.length}
        onClick={() => {
          const p = PEOPLE.find((x) => !used.includes(x.nipp));
          onChange([...admins, { name: p.name, nipp: p.nipp, role: 'GH' }]);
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
  const errors = show ? walletProblems(w, editing) : {};
  const set = (p) => setW((x) => ({ ...x, ...p }));
  const pusat = scope.role === 'crpu';
  const isCW = w.type === 'CW';
  const typeLocked = editing && (initial.transactions || []).some((t) => t.type === 'DEBIT');
  const tree = entityTree(scope.entityId).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));
  const entities = tree.some((e) => e.value === CORPORATE_ENTITY_ID) ? tree : [{ value: CORPORATE_ENTITY_ID, label: entityById(CORPORATE_ENTITY_ID)?.name }, ...tree];
  const setType = (type) => set(type === 'CW' ? { type, entityId: CORPORATE_ENTITY_ID } : { type, entityId: w.type === 'CW' && !editing ? scope.entityId : w.entityId });
  const submit = () => {
    setShow(true);
    if (Object.keys(walletProblems(w, editing)).length) return;
    const done = {
      onSuccess: () => {
        if (!editing) setW(emptyWallet(scope.entityId));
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
                  ? 'Anggaran perusahaan untuk kelas wajib lintas unit. Disetujui Admin Corpu Pusat.'
                  : `Anggaran unit/grup untuk kelas pegawai unit tersebut.${pusat ? '' : ' Corporate Wallet hanya bisa dibuat Admin Corpu Pusat.'}`}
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
          <Select label="Group pemegang wallet" withAsterisk placeholder="Pilih group yang akan menjadi owner wallet ini" data={GROUPS} value={w.ownerGroup} onChange={(v) => set({ ownerGroup: v, userGroups: w.userGroups.length ? w.userGroups : v ? [v] : [] })} error={errors.ownerGroup} withinPortal />
          <MultiSelect label="Group pengguna wallet" withAsterisk placeholder="Pilih group yang dapat menggunakan budget wallet ini" data={GROUPS} value={w.userGroups} onChange={(v) => set({ userGroups: v })} error={errors.userGroups} withinPortal />
          {editing ? (
            <Text size="sm" color="dimmed">
              Saldo saat ini {rupiahPlain(initial.balance)}. Tambah saldo lewat Top up di detail wallet.
            </Text>
          ) : (
            <>
              <NumberInput label="Saldo awal" withAsterisk placeholder="Cth. Rp 100.000" min={0} hideControls parser={digits} formatter={fmt} value={w.initial === '' ? undefined : Number(w.initial)} onChange={(v) => set({ initial: v ?? '' })} error={errors.initial} />
              <Textarea label="Catatan" description="Opsional, mis. sumber anggaran." autosize minRows={2} value={w.note} onChange={(e) => set({ note: e.currentTarget.value })} />
            </>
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

// ---------- Detail wallet ----------
function WalletDetail({ id, onClose, scope }) {
  const { data: w } = useLmsWallet(id);
  const topUp = useTopUpLmsWallet();
  const setStatus = useSetLmsWalletStatus();
  const setAdmins = useUpdateLmsWalletAdmins();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [type, setType] = useState(null);
  const [admins, setAdminsDraft] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const canEdit = w && (w.type !== 'CW' || scope.role === 'crpu');
  const txs = useMemo(() => [...(w?.transactions || [])].sort((a, b) => b.at.localeCompare(a.at)).filter((t) => !type || t.type === type), [w, type]);
  return (
    <Drawer opened={!!id} onClose={onClose} position="right" size={760} padding="lg" title={<Text weight={700}>Detail wallet</Text>}>
      {!w ? (
        <PageLoader />
      ) : (
        <ScrollArea sx={{ height: 'calc(100vh - 90px)' }} offsetScrollbars>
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
            <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <StatCard label="Saldo tersedia" value={rupiahPlain(w.available)} foot={`saldo ${rupiahPlain(w.balance)}`} color="blue" />
              <StatCard label="Ditahan" value={rupiahPlain(w.held)} foot="menunggu persetujuan" color="yellow" />
              <StatCard label="Terpakai" value={rupiahPlain(w.used)} foot={w.lastTransaction ? `terakhir ${formatDate(w.lastTransaction.at)}` : ''} color="red" />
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
              <SimpleGrid cols={2} spacing="sm">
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
                      <Text size="sm">
                        {a.name} <Text span color="dimmed" size="xs">· {a.nipp}</Text>
                      </Text>
                      <Badge variant="outline" color="gray" sx={{ textTransform: 'none' }}>
                        {WALLET_ADMIN_ROLES[a.role]}
                      </Badge>
                    </Group>
                  ))}
                </Stack>
              )}
            </Surface>
            {w.status === 'ACTIVE' && (
              <Surface>
                <Text weight={700} mb="xs">
                  Top up saldo
                </Text>
                <Group align="flex-end" spacing="sm">
                  <NumberInput label="Jumlah" placeholder="Rp 0" min={1} hideControls parser={digits} formatter={fmt} value={amount === '' ? undefined : Number(amount)} onChange={(v) => setAmount(v ?? '')} sx={{ width: 180 }} />
                  <TextInput label="Catatan" placeholder="Mis. tambahan anggaran triwulan IV" value={note} onChange={(e) => setNote(e.currentTarget.value)} sx={{ flex: 1, minWidth: 220 }} />
                  <Button
                    loading={topUp.isLoading}
                    onClick={() =>
                      topUp.mutate(
                        { scope, id: w.id, amount, note },
                        {
                          onSuccess: () => {
                            setAmount('');
                            setNote('');
                          },
                        },
                      )
                    }
                  >
                    Tambah saldo
                  </Button>
                </Group>
              </Surface>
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
                  sx={{ width: 190 }}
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
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama wallet atau group" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, minWidth: 220 }} />
          <Select placeholder="Tipe wallet" data={Object.entries(WALLET_TYPES).map(([value, t]) => ({ value, label: t.label }))} value={type} onChange={setType} clearable withinPortal sx={{ width: 180 }} />
          <Select placeholder="Status" data={[{ value: 'ACTIVE', label: 'Aktif' }, { value: 'INACTIVE', label: 'Nonaktif' }]} value={status} onChange={setStatus} clearable withinPortal sx={{ width: 140 }} />
          <Button variant="default" leftIcon={<IconDownload size={16} />} onClick={() => eStatement(rows, 'e-statement-wadah-wallet')}>
            Unduh e-statement
          </Button>
          <Button leftIcon={<IconPlus size={16} />} onClick={() => setCreateOpen(true)}>
            Buat wallet
          </Button>
        </Group>
        <ScrollArea>
          <Table verticalSpacing={12} horizontalSpacing={18} highlightOnHover sx={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th>Nama wallet</th>
                <th>Tipe</th>
                <th>Pemegang</th>
                <th>Pengguna</th>
                <th>Admin</th>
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

// ---------- Tab Individual Wallet ----------
function IndividualTab({ scope }) {
  const { data = [], isLoading } = useIndividualWallets();
  const setBalances = useSetIndividualBalances();
  const [q, setQ] = useState('');
  const [picked, setPicked] = useState([]);
  const [open, setOpen] = useState(false);
  const [balance, setBalance] = useState('');
  const rows = data.filter((p) => !q || `${p.name} ${p.nipp} ${p.org}`.toLowerCase().includes(q.toLowerCase()));
  const allOn = rows.length > 0 && rows.every((r) => picked.includes(r.id));
  if (isLoading) return <PageLoader />;
  return (
    <Surface p={0}>
      <Group p="md" spacing="sm">
        <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau unit kerja" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, minWidth: 220 }} />
        <Button
          variant="default"
          leftIcon={<IconDownload size={16} />}
          onClick={() => downloadCsv(['Nama', 'NIPP', 'Unit kerja', 'Entitas', 'Saldo (Rp)', 'Terpakai (Rp)'], rows.map((r) => [r.name, r.nipp, r.org, r.entityName, r.balance, r.spent]), 'e-statement-individual-wallet')}
        >
          Unduh e-statement
        </Button>
        <Button disabled={!picked.length} onClick={() => setOpen(true)}>
          Ganti saldo pegawai ({picked.length})
        </Button>
      </Group>
      <ScrollArea>
        <Table verticalSpacing={10} horizontalSpacing={18} highlightOnHover sx={{ minWidth: 760 }}>
          <thead>
            <tr>
              <th style={{ width: 40 }}>
                <Checkbox checked={allOn} indeterminate={picked.length > 0 && !allOn} onChange={(e) => setPicked(e.currentTarget.checked ? rows.map((r) => r.id) : [])} aria-label="Pilih semua pegawai" />
              </th>
              <th>Nama pegawai</th>
              <th>NIPP</th>
              <th>Unit kerja</th>
              <th style={{ textAlign: 'right' }}>Saldo</th>
              <th style={{ textAlign: 'right' }}>Terpakai</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Checkbox checked={picked.includes(r.id)} onChange={(e) => setPicked((p) => (e.currentTarget.checked ? [...p, r.id] : p.filter((x) => x !== r.id)))} aria-label={`Pilih ${r.name}`} />
                </td>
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
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      <Modal opened={open} onClose={() => setOpen(false)} centered radius="md" title={<Text weight={700}>Ganti saldo pegawai</Text>}>
        <Text size="sm" mb="xs">
          Pegawai terpilih: <b>{picked.length}</b>
        </Text>
        <Text size="xs" color="dimmed" mb="sm">
          {data.filter((p) => picked.includes(p.id)).map((p) => p.name).join(', ')}
        </Text>
        <NumberInput label="Saldo baru" placeholder="Rp 0" min={0} hideControls parser={digits} formatter={fmt} value={balance === '' ? undefined : Number(balance)} onChange={(v) => setBalance(v ?? '')} />
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button
            loading={setBalances.isLoading}
            disabled={balance === ''}
            onClick={() =>
              setBalances.mutate(
                { scope, userIds: picked, balance },
                {
                  onSuccess: () => {
                    setOpen(false);
                    setPicked([]);
                    setBalance('');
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
  );
}

export default function WalletPage() {
  const scope = useScope();
  const summary = useWalletSummary();
  const [tab, setTab] = useState('container');
  const s = summary.data || {};
  return (
    <>
      <PageHeader title="Manajemen Wallet" subtitle="Wadah Corporate/Group Wallet untuk membayar kelas wajib, dan saldo Individual Wallet pegawai" />
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
        <StatCard label="Total saldo Corporate Wallet" value={rupiahPlain(s.corporate)} color="blue" icon={<IconBuildingBank size={20} />} />
        <StatCard label="Total saldo Group Wallet" value={rupiahPlain(s.group)} color="teal" icon={<IconUsersGroup size={20} />} />
        <StatCard label="Total saldo Individual Wallet" value={rupiahPlain(s.individual)} color="yellow" icon={<IconWallet size={20} />} />
        <StatCard label="Total wadah wallet" value={s.containers ?? '-'} foot="wallet aktif" />
      </SimpleGrid>
      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'container', label: 'Wadah Wallet (Corporate & Group)' },
            { value: 'individual', label: 'Individual Wallet' },
          ]}
        />
      </Box>
      {tab === 'container' ? <ContainerTab scope={scope} /> : <IndividualTab scope={scope} />}
      <Alert color="blue" radius="md" mt="lg" variant="light">
        Wallet aktif dipilih sebagai <b>Wallet pembayar</b> saat membuat kelas berbayar Corporate/Group Wallet. Saldonya dipotong sebesar Harga Vendor ketika kelas diterbitkan.
      </Alert>
    </>
  );
}
