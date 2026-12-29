// Individual Wallet peserta di Dashboard Pengembangan Saya (catatan user
// 2026-11-19). Sumber produk: saldo tb_employee.learning_wallet, status beku
// tb_employee.learning_wallet_is_freeze, riwayat tb_lms_transaction
// (addition/reduction + kursus/kelas). Aturan masa berlaku (catatan user
// 2026-11-19): saldo berlaku satu tahun kalender, sisa hangus tiap 1 Januari
// lalu direset ke saldo awal dari Admin Corpu Pusat (src/data/iwPolicy.js).
import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Box, Button, Group, Menu, Modal, NumberInput, Pagination, Paper, Select, SimpleGrid, Table, Text, Textarea, ThemeIcon } from '@mantine/core';
import { IconArrowDownLeft, IconArrowUpRight, IconCalendarRepeat, IconClockHour4, IconDownload, IconPlus, IconWallet } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useRequestTopup, useWallets } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { exportTable } from '@/data/exportTable';
import { iwExpiryWarning } from '@/data/iwPolicy';
import { closingText } from '@/data/bookClosing';
import PeriodPicker from '@/components/PeriodPicker';

const rupiah = (n) => `Rp ${Math.round(n || 0).toLocaleString('id-ID')}`;
const card = { border: '1px solid #E4E8EE', borderRadius: 16 };
const KINDS = [
  { value: 'ALL', label: 'Semua riwayat' },
  { value: 'IN', label: 'Saldo masuk' },
  { value: 'OUT', label: 'Pembelian kursus' },
  { value: 'EXPIRE', label: 'Saldo hangus' },
  { value: 'REQUEST', label: 'Permintaan top up' },
];
const TOPUP_STATUS = {
  PENDING: { label: 'Menunggu persetujuan', color: 'yellow' },
  APPROVED: { label: 'Disetujui', color: 'teal' },
  REJECTED: { label: 'Ditolak', color: 'red' },
};

// Sedang menunggu siapa, atau ditolak siapa dan alasannya.
const topupProgress = (t) => {
  if (t.status === 'REJECTED') return `Ditolak ${t.decidedBy || 'Admin Corpu'}${t.rejectNote ? `: ${t.rejectNote}` : ''}`;
  const a = t.approval;
  return a?.steps.length > 1 ? `Tahap ${a.approvals.length + 1} dari ${a.steps.length}, menunggu ${a.label}` : `Menunggu ${a?.label || 'Admin Corpu'}`;
};

const PAGE = 10;

function Mini({ icon: Icon, label, value, hint, color }) {
  return (
    <Group spacing={10} noWrap align="flex-start">
      <ThemeIcon size={34} radius="md" variant="light" color={color}>
        <Icon size={18} />
      </ThemeIcon>
      <Box>
        <Text size="xs" color="dimmed">
          {label}
        </Text>
        <Text weight={700}>{value}</Text>
        {hint && (
          <Text size="xs" color="dimmed">
            {hint}
          </Text>
        )}
      </Box>
    </Group>
  );
}

function TopupModal({ opened, onClose }) {
  const [amount, setAmount] = useState(100000);
  const [note, setNote] = useState('');
  const req = useRequestTopup();
  return (
    <Modal opened={opened} onClose={onClose} title={<Text weight={700}>Minta top up Individual Wallet</Text>} centered>
      <NumberInput
        label="Jumlah"
        min={10000}
        step={50000}
        value={amount}
        onChange={(v) => setAmount(v || 0)}
        parser={(v) => v.replace(/\D/g, '')}
        formatter={(v) => (v ? `Rp ${Number(v).toLocaleString('id-ID')}` : '')}
      />
      <Textarea label="Keperluan" placeholder="Mis. untuk kursus yang akan diikuti" mt="sm" value={note} onChange={(e) => setNote(e.currentTarget.value)} />
      <Text size="xs" color="dimmed" mt="xs">
        Disetujui dua tahap: DH/GH atau atasan Anda, lalu Admin Corpu. Saldo bertambah setelah keduanya menyetujui. Permintaan yang belum diputuskan sampai tutup buku atau akhir tahun otomatis ditolak.
      </Text>
      <Group position="right" mt="md">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button loading={req.isLoading} onClick={() => req.mutate({ wallet: 'personal', amount, note }, { onSuccess: onClose })}>
          Kirim permintaan
        </Button>
      </Group>
    </Modal>
  );
}

export default function WalletPanel() {
  const navigate = useNavigate();
  const { data, isLoading } = useWallets();
  const [kind, setKind] = useState('ALL');
  const [range, setRange] = useState([null, null]);
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [kind, range]);
  const [topupOpen, setTopupOpen] = useState(false);

  const rows = useMemo(() => {
    if (!data) return [];
    let bal = 0;
    const ledger = (data.transactions || [])
      .filter((t) => t.wallet === 'personal')
      .map((t) => {
        bal += t.action === 'addition' ? t.amount : -t.amount;
        return { ...t, kind: t.action === 'addition' ? 'IN' : t.action === 'expire' ? 'EXPIRE' : 'OUT', balanceAfter: bal };
      });
    const requests = (data.topups || [])
      .filter((t) => t.wallet === 'personal' && t.status !== 'APPROVED')
      .map((t) => ({ id: t.id, kind: 'REQUEST', at: t.at, amount: t.amount, status: t.status, note: [t.note, topupProgress(t)].filter(Boolean).join(' · ') }));
    return [...ledger, ...requests].sort((a, b) => b.at.localeCompare(a.at));
  }, [data]);

  if (isLoading || !data) return null;
  const wallet = data.wallets.personal;
  if (!wallet) return null;
  const policy = data.policy;
  const year = policy?.periodYear || dayjs().year();
  const shut = closingText(policy?.closing, ['IW', 'PURCHASE'], 'pembelian kursus dengan saldo ini');
  const noTopup = !!policy?.closing?.IW?.closed;
  const thisYear = rows.filter((r) => dayjs(r.at).year() === year);
  const inYear = thisYear.filter((r) => r.kind === 'IN').reduce((s, r) => s + r.amount, 0);
  const outYear = thisYear.filter((r) => r.kind === 'OUT').reduce((s, r) => s + r.amount, 0);
  const bought = rows.filter((r) => r.kind === 'OUT');
  const pending = rows.filter((r) => r.kind === 'REQUEST' && r.status === 'PENDING');
  const inRange = (at) => !range[0] || (!dayjs(at).isBefore(range[0], 'day') && !dayjs(at).isAfter(range[1], 'day'));
  const shown = rows.filter((r) => (kind === 'ALL' || r.kind === kind) && inRange(r.at));

  const columns = [
    { key: 'at', label: 'Tanggal', value: (r) => dayjs(r.at).format('DD/MM/YYYY HH:mm') },
    { key: 'kind', label: 'Jenis', value: (r) => KINDS.find((k) => k.value === r.kind)?.label },
    { key: 'desc', label: 'Keterangan', value: (r) => (r.kind === 'OUT' && r.courseTitle ? `${r.courseTitle} · ${r.className}` : r.note) },
    { key: 'amount', label: 'Jumlah (Rp)', value: (r) => (r.kind === 'OUT' || r.kind === 'EXPIRE' ? -r.amount : r.amount) },
    { key: 'status', label: 'Status', value: (r) => (r.kind === 'REQUEST' ? TOPUP_STATUS[r.status]?.label : 'Selesai') },
    { key: 'balance', label: 'Saldo setelah (Rp)', value: (r) => r.balanceAfter ?? '' },
  ];
  const download = () => exportTable({ title: `Riwayat Individual Wallet ${dayjs().format('YYYY-MM-DD')}`, columns, rows: shown });

  return (
    <Paper p="lg" sx={card} id="individual-wallet">
      <Group position="apart" align="flex-start" mb="md">
        <Group spacing="md" noWrap>
          <ThemeIcon size={48} radius="xl" sx={{ background: 'linear-gradient(135deg, #0B5FA5 0%, #3D8BD0 100%)' }}>
            <IconWallet size={26} />
          </ThemeIcon>
          <Box>
            <Text size="sm" color="dimmed">
              Individual Wallet
            </Text>
            <Text weight={800} sx={{ fontSize: 28, lineHeight: 1.1 }}>
              {rupiah(wallet.balance)}
            </Text>
            <Group spacing={6} mt={4}>
              <Badge color={wallet.frozen ? 'red' : 'teal'} variant="light" sx={{ textTransform: 'none' }}>
                {wallet.frozen ? 'Dibekukan' : 'Aktif'}
              </Badge>
              <Text size="xs" color="dimmed">
                {shut ? 'Saldo terkunci, tutup buku' : 'Saldo tersedia untuk membeli kursus'}
              </Text>
            </Group>
          </Box>
        </Group>
        <Group spacing="sm">
          <Button variant="light" leftIcon={<IconPlus size={16} />} disabled={noTopup} onClick={() => setTopupOpen(true)}>
            Minta top up
          </Button>
          <Button variant="default" leftIcon={<IconDownload size={16} />} disabled={!shown.length} onClick={download} title={`Unduh ${shown.length} baris sesuai filter sebagai Excel (.xlsx)`}>
            Unduh riwayat
          </Button>
        </Group>
      </Group>

      <SimpleGrid cols={4} spacing="md" mb="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <Mini icon={IconArrowDownLeft} color="teal" label={`Saldo masuk ${year}`} value={rupiah(inYear)} hint="Alokasi dan top up" />
        <Mini icon={IconArrowUpRight} color="orange" label={`Dipakai ${year}`} value={rupiah(outYear)} hint={`${bought.length} pembelian kursus`} />
        <Mini icon={IconClockHour4} color="yellow" label="Top up menunggu" value={pending.length ? rupiah(pending.reduce((s, r) => s + r.amount, 0)) : '-'} hint={pending.length ? `${pending.length} permintaan` : 'Tidak ada'} />
        <Mini
          icon={IconCalendarRepeat}
          color="red"
          label="Saldo berlaku sampai"
          value={policy ? formatDate(policy.validUntil) : '-'}
          hint={!policy ? '' : shut ? 'Sudah tutup buku' : `${policy.daysLeft} hari lagi`}
        />
      </SimpleGrid>

      {shut && (
        <Alert color="orange" radius="md" mb="md" title="Saldo terkunci">
          {shut} Sisa saldo {rupiah(wallet.balance)} hangus pada {formatDate(policy.resetAt)}. Pengembalian dari pembatalan kursus tetap masuk ke saldo ini.
        </Alert>
      )}
      {policy && !shut && (
        <Alert icon={<IconCalendarRepeat size={18} />} color={iwExpiryWarning(policy, wallet.balance) ? 'orange' : 'blue'} radius="md" mb="md" title={`Saldo berlaku sampai ${formatDate(policy.validUntil)}`}>
          Sisa saldo {rupiah(wallet.balance)} akan hangus pada {formatDate(policy.resetAt)} dan saldo Anda direset ke saldo awal {rupiah(policy.initialBalance)} yang ditetapkan Admin Corpu. Top up yang disetujui tahun ini juga ikut hangus. Gunakan saldo sebelum {formatDate(policy.validUntil)}.
        </Alert>
      )}

      <Group position="apart" mb="xs">
        <Text weight={700}>Riwayat</Text>
        <Group spacing="sm">
          <PeriodPicker aria-label="Periode transaksi" placeholder="Semua periode" value={range} onChange={setRange} clearable sx={{ width: 250, maxWidth: '100%' }} />
          <Select data={KINDS} value={kind} onChange={(v) => setKind(v || 'ALL')} sx={{ width: 200, maxWidth: '100%' }} aria-label="Jenis riwayat" withinPortal />
        </Group>
      </Group>
      <Box sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing="sm" sx={{ minWidth: 640 }}>
          <thead>
            <tr>
              <th>Tanggal</th>
              <th>Keterangan</th>
              <th style={{ textAlign: 'right' }}>Jumlah</th>
              <th style={{ textAlign: 'right' }}>Saldo setelah</th>
            </tr>
          </thead>
          <tbody>
            {shown.slice((page - 1) * PAGE, page * PAGE).map((r) => (
              <tr key={r.id}>
                <td>
                  <Text size="sm">{formatDate(r.at)}</Text>
                  <Text size="xs" color="dimmed">
                    {dayjs(r.at).format('HH:mm')}
                  </Text>
                </td>
                <td>
                  {r.kind === 'OUT' && r.courseTitle ? (
                    <Box sx={{ cursor: 'pointer' }} onClick={() => navigate(`/belajar/kursus/${r.courseId}`)}>
                      <Text size="sm" weight={600} color="pelindo.7">
                        {r.courseTitle}
                      </Text>
                      <Text size="xs" color="dimmed">
                        Pembelian kursus · {r.className}
                      </Text>
                    </Box>
                  ) : (
                    <Box>
                      <Group spacing={6}>
                        <Text size="sm" weight={600}>
                          {{ IN: 'Saldo masuk', OUT: 'Saldo keluar', EXPIRE: 'Saldo hangus', REQUEST: 'Permintaan top up' }[r.kind]}
                        </Text>
                        {r.kind === 'REQUEST' && (
                          <Badge size="xs" color={TOPUP_STATUS[r.status]?.color} variant="light" sx={{ textTransform: 'none' }}>
                            {TOPUP_STATUS[r.status]?.label}
                          </Badge>
                        )}
                      </Group>
                      <Text size="xs" color="dimmed">
                        {r.note || '-'}
                      </Text>
                    </Box>
                  )}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <Text size="sm" weight={700} color={r.kind === 'OUT' ? 'orange.8' : r.kind === 'EXPIRE' ? 'red.7' : r.kind === 'IN' ? 'teal.8' : 'dimmed'}>
                    {r.kind === 'OUT' || r.kind === 'EXPIRE' ? '−' : '+'} {rupiah(r.amount)}
                  </Text>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <Text size="sm" color="dimmed">
                    {r.balanceAfter != null ? rupiah(r.balanceAfter) : '-'}
                  </Text>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
        {!shown.length && (
          <Text size="sm" color="dimmed" align="center" py="md">
            {range[0] ? 'Tidak ada riwayat di periode ini.' : kind === 'OUT' ? 'Belum ada kursus yang dibeli dengan Individual Wallet.' : 'Belum ada riwayat.'}
          </Text>
        )}
        {Math.ceil(shown.length / PAGE) > 1 && (
          <Group position="center" mt="md">
            <Pagination page={page} onChange={setPage} total={Math.ceil(shown.length / PAGE)} size="sm" />
          </Group>
        )}
      </Box>
      <TopupModal opened={topupOpen} onClose={() => setTopupOpen(false)} />
    </Paper>
  );
}
