// Kartu Group Wallet di Dashboard Tim Saya (catatan user 2026-12-09): saldo, dana
// ditahan, dana tersedia, dan riwayat transaksi untuk atasan yang menjadi approver
// wallet. Baca saja; persetujuan tetap di menu Persetujuan Admin Corpu.
import { useState } from 'react';
import dayjs from 'dayjs';
import { Badge, Box, Group, Pagination, Paper, ScrollArea, Select, SimpleGrid, Table, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { IconClockPause, IconCoin, IconInfoCircle, IconWallet } from '@tabler/icons-react';
import { formatDateTime, rupiahPlain } from '@/data/format';
import { WALLET_TX_STATUS, WALLET_TX_TYPES } from '@/data/opsApi';
import { useTeamGroupWallets } from '@/data/teamWalletHooks';

const PAGE = 5;
const card = { border: '1px solid #E4E8EE', borderRadius: 16 };
const SAMPLE_NOTE = 'Prototype: penetapan admin wallet adalah data contoh; aslinya diatur di Role Management modul TMS.';

function Figure({ label, value, hint, color = '#101828', icon }) {
  return (
    <Box sx={{ border: '1px solid #EEF2F6', borderRadius: 12, padding: '12px 14px', background: '#fff' }}>
      <Group spacing={6} mb={2} noWrap>
        {icon}
        <Text size="xs" color="dimmed" weight={600}>
          {label}
        </Text>
        {hint && (
          <Tooltip label={hint} withArrow multiline width={240}>
            <Box component="span" sx={{ display: 'inline-flex', color: '#98A2B3' }} tabIndex={0} aria-label={hint}>
              <IconInfoCircle size={14} />
            </Box>
          </Tooltip>
        )}
      </Group>
      <Text weight={800} sx={{ fontSize: 20, color, lineHeight: 1.3 }}>
        {rupiahPlain(value)}
      </Text>
    </Box>
  );
}

const StatusBadge = ({ status }) => (
  <Badge color={status === 'ACTIVE' ? 'teal' : 'gray'} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
    {status === 'ACTIVE' ? 'Aktif' : 'Nonaktif'}
  </Badge>
);

function History({ wallet }) {
  const [month, setMonth] = useState(null);
  const [page, setPage] = useState(1);
  const months = [...new Set(wallet.transactions.map((t) => t.at.slice(0, 7)))].map((m) => ({ value: m, label: dayjs(`${m}-01`).format('MMMM YYYY') }));
  const rows = wallet.transactions.filter((t) => !month || t.at.startsWith(month));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PAGE, current * PAGE);
  return (
    <Box mt="md">
      <Group position="apart" spacing="sm" mb="sm">
        <Box>
          <Text weight={700} size="sm">
            Riwayat transaksi
          </Text>
          <Text size="xs" color="dimmed">
            {rows.length} transaksi{month ? ` pada ${dayjs(`${month}-01`).format('MMMM YYYY')}` : ''}
          </Text>
        </Box>
        <Select
          aria-label="Filter bulan transaksi"
          placeholder="Semua bulan"
          clearable
          data={months}
          value={month}
          onChange={(v) => {
            setMonth(v);
            setPage(1);
          }}
          withinPortal
          sx={{ width: 200, '@media (max-width: 576px)': { width: '100%' } }}
        />
      </Group>
      {!rows.length ? (
        <Text size="sm" color="dimmed" align="center" py="lg">
          {month ? 'Tidak ada transaksi pada bulan ini.' : 'Belum ada transaksi di wallet ini.'}
        </Text>
      ) : (
        <>
          <ScrollArea>
            <Table verticalSpacing={8} horizontalSpacing={12} fontSize="sm" sx={{ minWidth: 820 }}>
              <thead>
                <tr>
                  <th>Tanggal</th>
                  <th>Transaksi</th>
                  <th>Pemohon</th>
                  <th>Penyetuju</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Nominal</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((t) => {
                  const type = WALLET_TX_TYPES[t.type] || { label: t.type, sign: 0, color: 'gray' };
                  const st = WALLET_TX_STATUS[t.status] || WALLET_TX_STATUS.APPROVED;
                  // Transaksi yang ditolak atau dibatalkan tidak mengubah saldo.
                  const void_ = ['REJECTED', 'CANCELLED'].includes(t.status);
                  return (
                    <tr key={t.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>{formatDateTime(t.at)}</td>
                      <td>
                        <Badge color={type.color} variant="light" sx={{ textTransform: 'none' }}>
                          {type.label}
                        </Badge>
                        {(t.courseTitle || t.note) && (
                          <Text size="sm" mt={2}>
                            {t.courseTitle || t.note}
                          </Text>
                        )}
                        {t.className && (
                          <Text size="xs" color="dimmed">
                            {/^kelas\b/i.test(t.className) ? t.className : `Kelas ${t.className}`}
                          </Text>
                        )}
                        {t.courseTitle && t.note && (
                          <Text size="xs" color="dimmed">
                            {t.note}
                          </Text>
                        )}
                        {t.rejectNote && (
                          <Text size="xs" color="red">
                            Alasan: {t.rejectNote}
                          </Text>
                        )}
                      </td>
                      <td>{t.requester || '-'}</td>
                      <td>{t.approver || (t.status === 'PENDING' ? 'Belum diputuskan' : '-')}</td>
                      <td>
                        <Badge color={st.color} variant="outline" sx={{ textTransform: 'none' }}>
                          {st.label}
                        </Badge>
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <Text weight={700} sx={{ color: void_ ? '#98A2B3' : type.sign > 0 ? '#0CA678' : '#E03131', textDecoration: void_ ? 'line-through' : 'none' }}>
                          {type.sign > 0 ? '+' : '−'} {rupiahPlain(t.amount)}
                        </Text>
                        {t.status === 'PENDING' && (
                          <Text size="xs" color="dimmed">
                            ditahan
                          </Text>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </ScrollArea>
          {pages > 1 && (
            <Group position="right" mt="sm">
              <Pagination size="sm" page={current} onChange={setPage} total={pages} aria-label="Halaman riwayat transaksi" />
            </Group>
          )}
        </>
      )}
    </Box>
  );
}

export default function GroupWalletCard() {
  const q = useTeamGroupWallets();
  const [picked, setPicked] = useState(null);
  if (q.isLoading || !q.data) return null;
  const { wallets, roleLabel } = q.data;
  const wallet = wallets.find((w) => w.id === picked) || wallets[0] || null;
  return (
    <Paper p="lg" sx={card} data-section="group-wallet">
      <Group position="apart" align="flex-start" spacing="sm" mb="md">
        <Box>
          <Group spacing={8}>
            <IconWallet size={20} color="#0B5FA5" />
            <Text weight={700}>Group Wallet</Text>
            {roleLabel && (
              <Badge variant="light" sx={{ textTransform: 'none' }}>
                Anda sebagai {roleLabel}
              </Badge>
            )}
          </Group>
          <Text size="xs" color="dimmed" mt={2}>
            Saldo untuk membayar kelas pegawai di grup Anda. Hanya untuk dilihat.
          </Text>
        </Box>
        {wallets.length > 1 && (
          <Text size="xs" color="dimmed">
            {wallets.length} wallet · pilih untuk melihat riwayatnya
          </Text>
        )}
      </Group>

      {!wallet ? (
        <Box py="lg" sx={{ textAlign: 'center' }}>
          <IconWallet size={28} color="#98A2B3" />
          <Text weight={600} mt={4}>
            Anda belum menjadi admin Group Wallet
          </Text>
          <Text size="sm" color="dimmed">
            Kartu ini terisi bila Anda ditetapkan sebagai admin atau approver sebuah Group Wallet di Manajemen Wallet.
          </Text>
        </Box>
      ) : (
        <>
          {wallets.length > 1 && (
            <SimpleGrid cols={3} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
              {wallets.map((w) => {
                const on = w.id === wallet.id;
                return (
                  <UnstyledButton
                    key={w.id}
                    onClick={() => setPicked(w.id)}
                    aria-pressed={on}
                    sx={(t) => ({ border: `1px solid ${on ? t.colors.pelindo[5] : '#E4E8EE'}`, background: on ? t.colors.pelindo[0] : '#fff', borderRadius: 12, padding: '10px 12px', '&:hover': { borderColor: t.colors.pelindo[4] } })}
                  >
                    <Group position="apart" noWrap spacing={6} align="flex-start">
                      <Text size="sm" weight={700} lineClamp={2}>
                        {w.name}
                      </Text>
                      <StatusBadge status={w.status} />
                    </Group>
                    <Text size="xs" color="dimmed" mt={2}>
                      Tersedia {rupiahPlain(w.available)}
                    </Text>
                  </UnstyledButton>
                );
              })}
            </SimpleGrid>
          )}
          <Group position="apart" spacing="sm" mb="sm" align="flex-start">
            <Box sx={{ minWidth: 0 }}>
              <Text weight={700}>{wallet.name}</Text>
              <Text size="xs" color="dimmed">
                {[wallet.ownerGroup, wallet.entityName].filter(Boolean).join(' · ')}
              </Text>
            </Box>
            <StatusBadge status={wallet.status} />
          </Group>
          <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <Figure label="Saldo" value={wallet.balance} icon={<IconWallet size={16} color="#475467" />} hint="Saldo wallet saat ini, termasuk dana yang sedang ditahan." />
            <Figure label="Dana ditahan" value={wallet.held} color={wallet.held ? '#B54708' : '#101828'} icon={<IconClockPause size={16} color="#B54708" />} hint="Pembayaran kelas yang masih menunggu persetujuan. Belum dipotong, tetapi tidak bisa dipakai untuk kelas lain." />
            <Figure label="Dana tersedia" value={wallet.available} color="#087F5B" icon={<IconCoin size={16} color="#087F5B" />} hint="Saldo dikurangi dana ditahan. Inilah yang masih bisa dipakai untuk membayar kelas." />
          </SimpleGrid>
          <History key={wallet.id} wallet={wallet} />
        </>
      )}
      <Text size="xs" color="dimmed" mt="md">
        Persetujuan pembayaran kelas dari Group Wallet diputuskan Admin Wallet Corpu Pusat di menu Persetujuan. Dari sini Anda hanya memantau saldo dan riwayatnya. {SAMPLE_NOTE}
      </Text>
    </Paper>
  );
}
