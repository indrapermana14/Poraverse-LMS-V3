// Laporan saldo Entitas Wallet per anak perusahaan (catatan user 2026-12-15,
// menggantikan total anggaran entitas): Entitas Wallet tidak punya batas
// anggaran. Admin Corpu entitas menambah dan mengurangi saldonya kapan saja di
// tahun berjalan lewat Ubah saldo di detail wallet; kartu ini merangkum saldo
// masuk dan keluar supaya pelaporan cocok dengan riwayat transaksinya.
import { useState } from 'react';
import { Box, Button, Group, Select, Table, Text, Tooltip } from '@mantine/core';
import { IconAdjustments, IconDownload } from '@tabler/icons-react';
import { useLmsWallets, useWalletBudget } from '@/data/hooks';
import { isPusatRole } from '@/data/rules';
import { WALLET_TX_TYPES } from '@/data/seedExtra';
import { WALLET_TX_STATUS, canManageWallet } from '@/data/opsApi';
import { txYear } from '@/data/walletBudget';
import { formatDateTime, rupiahPlain } from '@/data/format';
import { Surface } from '@/components/ui';
import { downloadExcel } from '@/components/download';
import { rpShort } from './walletBits';

const Money = ({ value, color, weight }) => (
  <Tooltip label={rupiahPlain(value)} withArrow openDelay={200}>
    <Text size="sm" weight={weight} sx={{ color, whiteSpace: 'nowrap' }}>
      {rpShort(value)}
    </Text>
  </Tooltip>
);

// Rincian tiap transaksi Entitas Wallet tahun berjalan; pembayaran yang ditolak
// atau dibatalkan tidak memotong saldo, jadi tidak ikut.
const txRows = (wallets, year) =>
  wallets
    .filter((w) => w.type === 'EW')
    .flatMap((w) =>
      w.transactions
        .filter((t) => txYear(t) === year && !['REJECTED', 'CANCELLED'].includes(t.status))
        .map((t) => {
          const sign = WALLET_TX_TYPES[t.type]?.sign;
          return [year, formatDateTime(t.at), w.entityName, w.name, WALLET_TX_TYPES[t.type]?.label, WALLET_TX_STATUS[t.status || 'APPROVED']?.label, sign > 0 ? t.amount : '', sign < 0 ? t.amount : '', t.courseTitle || '-', t.className || '-', t.requester || '-', t.note || '-'];
        }),
    );

export default function EntityBudgetCard({ scope, onOpen }) {
  const { data: b } = useWalletBudget();
  const { data: wallets = [] } = useLmsWallets();
  const [entity, setEntity] = useState(null);
  const pusat = isPusatRole(scope.role);
  const all = b?.entities || [];
  if (!all.length) return null;
  // Saringan entitas berlaku untuk tabel dan berkas Unduh laporan.
  const rows = all.filter((r) => !entity || r.entityId === entity);
  const download = () =>
    downloadExcel(['Tahun anggaran', 'Waktu', 'Entitas', 'Wallet', 'Transaksi', 'Status', 'Saldo masuk (Rp)', 'Saldo keluar (Rp)', 'Kursus', 'Kelas', 'Oleh', 'Catatan'], txRows(wallets.filter((w) => !entity || w.entityId === entity), b.year), `laporan-saldo-entitas-wallet-${b.year}`);
  return (
    <Surface mb="lg" p={0}>
      <Group p="md" pb="xs" position="apart" align="flex-start" noWrap>
        <Box>
          <Text size="xs" weight={700} sx={{ letterSpacing: 0.6, textTransform: 'uppercase', color: '#475467' }}>
            Saldo Entitas Wallet {b.year}
          </Text>
          <Text size="xs" color="dimmed" mt={2}>
            {pusat
              ? 'Entitas Wallet tidak dibatasi anggaran Pusat. Admin Corpu tiap anak perusahaan menambah dan mengurangi saldonya sendiri kapan saja di tahun berjalan; Anda bisa melakukannya untuk semua entitas. Entitas yang belum punya wallet dibuatkan otomatis saat Anda klik Ubah saldo.'
              : 'Saldo Entitas Wallet entitas Anda tidak dibatasi: tambah atau kurangi kapan saja di tahun berjalan lewat tombol Ubah saldo. Entitas turunan mengelola saldonya sendiri; Anda hanya melihat.'}{' '}
            Sisa = masuk − keluar − terpakai − ditahan.
          </Text>
        </Box>
        <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} onClick={download} sx={{ flexShrink: 0 }}>
          Unduh laporan
        </Button>
      </Group>
      {all.length > 1 && (
        <Box px="md" pb="sm">
          <Select label="Entitas" placeholder="Semua entitas" data={all.map((r) => ({ value: r.entityId, label: r.entityName }))} value={entity} onChange={setEntity} clearable searchable withinPortal sx={{ width: 320, maxWidth: '100%' }} />
        </Box>
      )}
      <Box sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing={10} horizontalSpacing={12} fontSize="sm" sx={{ minWidth: 720 }}>
          <thead>
            <tr>
              <th>Entitas</th>
              <th style={{ textAlign: 'right' }}>Saldo masuk</th>
              <th style={{ textAlign: 'right' }}>Saldo keluar</th>
              <th style={{ textAlign: 'right' }}>Terpakai kelas</th>
              <th style={{ textAlign: 'right' }}>Sisa saldo</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.entityId}>
                <td>
                  <Text size="sm" weight={600}>
                    {r.entityName}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {r.walletCount ? 'Entitas Wallet aktif' : 'Belum punya Entitas Wallet aktif'}
                  </Text>
                </td>
                <td align="right">
                  <Money value={r.incoming} color="#0E7C66" />
                </td>
                <td align="right">
                  <Money value={r.outgoing} color={r.outgoing ? '#B26A00' : undefined} />
                </td>
                <td align="right">
                  <Money value={r.used} color="#B42318" />
                  <Text size="xs" sx={{ color: r.held > 0 ? '#B26A00' : '#98A2B3', whiteSpace: 'nowrap' }}>
                    ditahan {rpShort(r.held)}
                  </Text>
                </td>
                <td align="right">
                  <Money value={r.left} weight={700} />
                </td>
                <td align="right" style={{ whiteSpace: 'nowrap' }}>
                  {canManageWallet(scope, { type: 'EW', entityId: r.entityId }) ? (
                    <Button size="xs" variant="light" leftIcon={<IconAdjustments size={14} />} onClick={() => onOpen(r)} aria-label={`Ubah saldo ${r.entityName}`}>
                      Ubah saldo
                    </Button>
                  ) : (
                    <Text size="xs" color="dimmed">
                      {r.walletId ? 'Hanya lihat' : 'Belum ada wallet'}
                    </Text>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Box>
    </Surface>
  );
}
