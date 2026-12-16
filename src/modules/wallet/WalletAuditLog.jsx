// Log audit Manajemen Wallet (catatan user 2026-12-07): setiap pemakaian dan
// setiap perubahan saldo atau data wallet, hanya bisa dibaca dan diunduh.
// Sejak 2026-12-15 disaring per tahun anggaran (bawaan: tahun berjalan), dengan
// jatah, pemakaian, dan sisa saldo tiap wallet pada tahun itu.
import { useMemo, useState } from 'react';
import { Badge, Box, Button, Group, Pagination, ScrollArea, Select, Table, Text, TextInput } from '@mantine/core';
import { IconDownload, IconHistory, IconLock, IconSearch } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useWalletAudit, useWalletBudget, useWalletYearBalances } from '@/data/hooks';
import { AUDIT_KINDS } from '@/data/walletBudget';
import { formatDateTime, rupiahPlain } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';
import { downloadExcel } from '@/components/download';
import PeriodPicker from '@/components/PeriodPicker';
import { TYPE_META } from './walletBits';

const PAGE = 25;
const TYPE_OPTIONS = [...Object.entries(TYPE_META).map(([value, t]) => ({ value, label: t.label })), { value: 'BUDGET', label: 'Anggaran' }];
const KIND_OPTIONS = Object.entries(AUDIT_KINDS).map(([value, k]) => ({ value, label: k.label }));
const show = (v) => (v === null || v === undefined || v === '' ? '-' : typeof v === 'number' ? rupiahPlain(v) : v);

function Change({ r }) {
  const money = typeof r.amount === 'number';
  const balances = typeof r.before === 'number' && typeof r.after === 'number';
  return (
    <Box>
      {money && (
        <Text size="sm" weight={700} sx={{ color: r.requested ? '#475467' : r.held ? '#B26A00' : r.amount < 0 ? '#C92A2A' : '#087F5B', whiteSpace: 'nowrap' }}>
          {r.requested ? 'Diajukan ' : r.held ? (r.amount < 0 ? 'Ditahan ' : 'Dilepas ') : r.amount < 0 ? '− ' : '+ '}
          {rupiahPlain(Math.abs(r.amount))}
        </Text>
      )}
      {balances ? (
        <Text size="xs" color="dimmed" sx={{ whiteSpace: 'nowrap' }}>
          {r.before === r.after ? `Saldo tetap ${rupiahPlain(r.after)}` : `Saldo ${rupiahPlain(r.before)} → ${rupiahPlain(r.after)}`}
        </Text>
      ) : (
        (r.before || r.after) && (
          <Box>
            <Text size="xs" color="dimmed">
              Sebelum: {show(r.before)}
            </Text>
            <Text size="xs">Sesudah: {show(r.after)}</Text>
          </Box>
        )
      )}
      {!money && !balances && !r.before && !r.after && (
        <Text size="xs" color="dimmed">
          -
        </Text>
      )}
    </Box>
  );
}

export default function WalletAuditLog() {
  const { data = [], isLoading } = useWalletAudit();
  const { data: budget } = useWalletBudget();
  const [pickedYear, setPickedYear] = useState(null);
  const year = pickedYear || budget?.year;
  const { data: balances = [] } = useWalletYearBalances(year);
  const years = useMemo(() => [...new Set([budget?.year, ...data.map((r) => r.year)].filter(Boolean))].sort((a, b) => b - a), [data, budget]);
  const [range, setRange] = useState([null, null]);
  const [type, setType] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [kind, setKind] = useState(null);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);

  const wallets = useMemo(() => [...new Set(data.map((r) => r.walletName).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'id')), [data]);
  const rows = useMemo(() => {
    const from = range?.[0] ? dayjs(range[0]).startOf('day') : null;
    const to = range?.[1] ? dayjs(range[1]).endOf('day') : null;
    const text = q.trim().toLowerCase();
    return data.filter(
      (r) =>
        r.year === year &&
        (!from || !dayjs(r.at).isBefore(from)) &&
        (!to || !dayjs(r.at).isAfter(to)) &&
        (!type || (type === 'BUDGET' ? !r.walletType : r.walletType === type)) &&
        (!wallet || r.walletName === wallet) &&
        (!kind || r.kind === kind) &&
        (!text || `${r.action} ${r.actor} ${r.walletName} ${r.note} ${r.detail}`.toLowerCase().includes(text)),
    );
  }, [data, year, range, type, wallet, kind, q]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PAGE, current * PAGE);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };
  const download = () =>
    downloadExcel(
      ['Tahun anggaran', 'Waktu', 'Jenis aktivitas', 'Aktivitas', 'Wallet', 'Jenis wallet', 'Entitas', 'Pelaku', 'Jumlah (Rp)', 'Sebelum', 'Sesudah', 'Kursus / kelas', 'Catatan'],
      rows.map((r) => [r.year, formatDateTime(r.at), r.kindLabel, r.action, r.walletName || '-', r.walletTypeLabel, r.entityName, r.actor, typeof r.amount === 'number' ? r.amount : '', r.before ?? '', r.after ?? '', r.detail || '-', r.note || '-']),
      `log-audit-wallet-${year}`,
    );

  if (isLoading) return <PageLoader />;
  return (
    <Surface p={0}>
      <Group p="md" spacing="sm" align="flex-end">
        <TextInput label="Cari" icon={<IconSearch size={16} />} placeholder="Aktivitas, pelaku, atau catatan" value={q} onChange={(e) => reset(setQ)(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
        <Select label="Tahun anggaran" data={years.map((y) => ({ value: String(y), label: y === budget?.year ? `${y} (berjalan)` : String(y) }))} value={year ? String(year) : null} onChange={reset((v) => setPickedYear(Number(v)))} withinPortal sx={{ width: 170, maxWidth: '100%' }} />
        <PeriodPicker label="Periode" size="sm" clearable placeholder="Semua waktu" value={range} onChange={reset(setRange)} sx={{ width: 240, maxWidth: '100%' }} />
        <Select label="Jenis aktivitas" placeholder="Semua" data={KIND_OPTIONS} value={kind} onChange={reset(setKind)} clearable withinPortal sx={{ width: 180, maxWidth: '100%' }} />
        <Select label="Jenis wallet" placeholder="Semua" data={TYPE_OPTIONS} value={type} onChange={reset(setType)} clearable withinPortal sx={{ width: 180, maxWidth: '100%' }} />
        <Select label="Wallet" placeholder="Semua wallet" data={wallets} value={wallet} onChange={reset(setWallet)} clearable searchable withinPortal sx={{ width: 240, maxWidth: '100%' }} />
        <Button variant="default" leftIcon={<IconDownload size={16} />} onClick={download} disabled={!rows.length}>
          Unduh log
        </Button>
      </Group>
      <Box px="md" pb="md">
        <Text size="sm" weight={700}>
          Saldo wallet tahun anggaran {year}
        </Text>
        <Text size="xs" color="dimmed" mb={6}>
          {year === budget?.year
            ? 'Saldo masuk: saldo awal, alokasi, tambah saldo, dan pindahan masuk. Saldo keluar: pengurangan dan pindahan keluar. Sisa = masuk − keluar − terpakai, termasuk yang masih ditahan untuk kelas terbit.'
            : `Tahun ${year} sudah ditutup: sisa di bawah ini hangus di akhir tahun dan saldo kembali Rp 0 sampai anggaran tahun berikutnya disetel.`}
        </Text>
        {balances.length ? (
          <ScrollArea>
            <Table verticalSpacing={6} horizontalSpacing={12} fontSize="sm" withBorder sx={{ minWidth: 860 }}>
              <thead>
                <tr>
                  <th>Wallet</th>
                  <th>Jenis</th>
                  <th style={{ textAlign: 'right' }}>Saldo masuk</th>
                  <th style={{ textAlign: 'right' }}>Saldo keluar</th>
                  <th style={{ textAlign: 'right' }}>Terpakai</th>
                  <th style={{ textAlign: 'right' }}>Sisa</th>
                </tr>
              </thead>
              <tbody>
                {balances.map((b) => (
                  <tr key={b.id}>
                    <td>
                      <Text size="sm" weight={600}>
                        {b.name}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {b.entityName}
                      </Text>
                    </td>
                    <td>{b.typeLabel}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{rupiahPlain(b.incoming)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{rupiahPlain(b.outgoing)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>{rupiahPlain(b.used)}</td>
                    <td style={{ textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 700 }}>{rupiahPlain(b.left)}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
        ) : (
          <Text size="sm" color="dimmed">
            Belum ada anggaran yang disetel untuk tahun {year}.
          </Text>
        )}
      </Box>
      <Group spacing={6} px="md" pb="xs">
        <IconLock size={14} color="#667085" />
        <Text size="xs" color="dimmed">
          Log dicatat otomatis oleh sistem dan tidak bisa diubah atau dihapus. {rows.length.toLocaleString('id-ID')} catatan.
        </Text>
      </Group>
      <ScrollArea>
        <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 1080 }}>
          <thead>
            <tr>
              <th>Waktu</th>
              <th>Aktivitas</th>
              <th style={{ minWidth: 210 }}>Wallet</th>
              <th style={{ minWidth: 170 }}>Pelaku</th>
              <th style={{ minWidth: 190 }}>Perubahan</th>
              <th>Catatan / alasan</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={`${r.walletId || 'a'}-${r.id}`}>
                <td style={{ whiteSpace: 'nowrap', verticalAlign: 'top' }}>{formatDateTime(r.at)}</td>
                <td style={{ verticalAlign: 'top' }}>
                  <Badge size="sm" color={AUDIT_KINDS[r.kind]?.color} variant="light" sx={{ textTransform: 'none' }}>
                    {r.kindLabel}
                  </Badge>
                  <Text size="sm" weight={600} mt={2}>
                    {r.action}
                  </Text>
                  {r.detail && (
                    <Text size="xs" color="dimmed">
                      {r.detail}
                    </Text>
                  )}
                </td>
                <td style={{ verticalAlign: 'top' }}>
                  <Text size="sm">{r.walletName || '-'}</Text>
                  <Text size="xs" color="dimmed">
                    {r.walletTypeLabel} · {r.entityName}
                  </Text>
                </td>
                <td style={{ verticalAlign: 'top' }}>{r.actor}</td>
                <td style={{ verticalAlign: 'top' }}>
                  <Change r={r} />
                </td>
                <td style={{ verticalAlign: 'top', maxWidth: 260 }}>
                  <Text size="sm" color={r.note ? undefined : 'dimmed'}>
                    {r.note || '-'}
                  </Text>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      {!rows.length && <EmptyState icon={<IconHistory size={28} />} title="Tidak ada catatan" body="Ubah saringan untuk melihat catatan lain." />}
      {pages > 1 && (
        <Group position="apart" p="md">
          <Text size="xs" color="dimmed">
            Menampilkan {(current - 1) * PAGE + 1}–{Math.min(current * PAGE, rows.length)} dari {rows.length.toLocaleString('id-ID')}
          </Text>
          <Pagination page={current} onChange={setPage} total={pages} size="sm" />
        </Group>
      )}
    </Surface>
  );
}
