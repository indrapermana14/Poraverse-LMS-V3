import { Box, Button, Group, Stack, Table, Text } from '@mantine/core';
import { useApprovals, useDecideEnrollment, useDecideTopup, useDecideTrainer } from '@/data/hooks';
import { formatDateRange, formatDateTime, rupiah, rupiahPlain } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { WalletPaymentsTable } from '@/modules/wallet/WalletPayments';

// Lebar minimum: kolom kelas/peserta tidak terhimpit; sisanya digulir ke samping.
const tableSx = {
  minWidth: 880,
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
};

export default function Approvals() {
  const { data, isLoading } = useApprovals();
  const decideEnr = useDecideEnrollment();
  const decideTop = useDecideTopup();
  const decideTrainer = useDecideTrainer();
  if (isLoading) return <PageLoader />;

  return (
    <>
      <PageHeader
        title="Persetujuan Peserta"
        subtitle="Pembayaran kelas dari wallet, verifikasi trainer eksternal, pendaftaran ke kelas yang memerlukan persetujuan, dan top up wallet"
      />
      <Stack spacing={32}>
        <Box>
          <Text weight={700} size="lg" mb={2}>
            Pembayaran kelas dari wallet
          </Text>
          <Text size="sm" color="dimmed" mb="sm">
            Harga Vendor kelas berbayar Corporate/Group Wallet ditahan dari saldo sampai approver menyetujui. Corporate Wallet diputuskan Admin Corpu Pusat; Group Wallet cukup satu approver (GH atau DH).
          </Text>
          <Surface p={0} sx={{ overflowX: 'auto' }}>
            <WalletPaymentsTable />
          </Surface>
        </Box>
        <Box>
          <Text weight={700} size="lg" mb={2}>
            Verifikasi trainer eksternal
          </Text>
          <Text size="sm" color="dimmed" mb="sm">
            Cukup sekali per trainer. Setelah diverifikasi, trainer bisa ditugaskan ke kelas mana pun.
          </Text>
          <Surface p={0} sx={{ overflowX: 'auto' }}>
            {data.trainers.length === 0 ? (
              <EmptyState title="Tidak ada trainer yang menunggu verifikasi" />
            ) : (
              <Table verticalSpacing={14} horizontalSpacing={20} sx={tableSx}>
                <thead>
                  <tr>
                    <th>Trainer</th>
                    <th>Keahlian</th>
                    <th>Kontak</th>
                    <th>Diajukan</th>
                    <th style={{ width: 220 }} />
                  </tr>
                </thead>
                <tbody>
                  {data.trainers.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <Text size="sm" weight={600}>
                          {t.name}
                        </Text>
                        <Text size="xs" color="dimmed" lineClamp={2}>
                          {t.bio || 'Tanpa biodata'}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm">{t.expertise}</Text>
                      </td>
                      <td>
                        <Text size="sm">{t.email}</Text>
                        <Text size="xs" color="dimmed">
                          {t.phone}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm" color="dimmed">
                          {t.addedBy} · {formatDateTime(t.addedAt)}
                        </Text>
                      </td>
                      <td>
                        <Group spacing={8} position="right">
                          <Button size="xs" variant="default" onClick={() => decideTrainer.mutate({ id: t.id, approve: false })}>
                            Tolak
                          </Button>
                          <Button size="xs" onClick={() => decideTrainer.mutate({ id: t.id, approve: true })}>
                            Verifikasi
                          </Button>
                        </Group>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Surface>
        </Box>

        <Box>
          <Text weight={700} size="lg" mb="sm">
            Pendaftaran menunggu persetujuan
          </Text>
          <Surface p={0} sx={{ overflowX: 'auto' }}>
            {data.enrollments.length === 0 ? (
              <EmptyState title="Tidak ada pendaftaran yang menunggu" />
            ) : (
              <Table verticalSpacing={14} horizontalSpacing={20} sx={tableSx}>
                <thead>
                  <tr>
                    <th>Peserta</th>
                    <th>Kelas</th>
                    <th>Pembayaran</th>
                    <th>Didaftarkan</th>
                    <th style={{ width: 220 }} />
                  </tr>
                </thead>
                <tbody>
                  {data.enrollments.map((e) => (
                    <tr key={e.id}>
                      <td>
                        <Text size="sm" weight={600}>
                          {e.user?.name}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {e.user?.nipp} · {e.user?.org}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm" weight={500}>
                          {e.course.title}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {e.cls.name} · {formatDateRange(e.cls.startDate, e.cls.endDate)}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm">{rupiah(e.pricePaid)}</Text>
                        {e.paidWith && (
                          <Text size="xs" color="dimmed">
                            Dikembalikan bila ditolak
                          </Text>
                        )}
                      </td>
                      <td>
                        <Text size="sm" color="dimmed">
                          {formatDateTime(e.enrolledAt)}
                        </Text>
                      </td>
                      <td>
                        <Group spacing={8} position="right">
                          <Button
                            size="xs"
                            variant="default"
                            color="red"
                            onClick={() => decideEnr.mutate({ id: e.id, approve: false })}
                          >
                            Tolak
                          </Button>
                          <Button size="xs" onClick={() => decideEnr.mutate({ id: e.id, approve: true })}>
                            Setujui
                          </Button>
                        </Group>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Surface>
        </Box>

        <Box>
          <Text weight={700} size="lg" mb="sm">
            Permintaan top up wallet
          </Text>
          <Surface p={0} sx={{ overflowX: 'auto' }}>
            {data.topups.length === 0 ? (
              <EmptyState title="Tidak ada permintaan top up" />
            ) : (
              <Table verticalSpacing={14} horizontalSpacing={20} sx={tableSx}>
                <thead>
                  <tr>
                    <th>Peserta</th>
                    <th>Wallet</th>
                    <th>Jumlah</th>
                    <th>Keterangan</th>
                    <th style={{ width: 220 }} />
                  </tr>
                </thead>
                <tbody>
                  {data.topups.map((t) => (
                    <tr key={t.id}>
                      <td>
                        <Text size="sm" weight={600}>
                          {t.userName}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {formatDateTime(t.at)}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm">{t.walletLabel}</Text>
                      </td>
                      <td>
                        <Text size="sm" weight={600}>
                          {rupiahPlain(t.amount)}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm" color="dimmed" lineClamp={2}>
                          {t.note || '-'}
                        </Text>
                      </td>
                      <td>
                        <Group spacing={8} position="right">
                          <Button size="xs" variant="default" onClick={() => decideTop.mutate({ id: t.id, approve: false })}>
                            Tolak
                          </Button>
                          <Button size="xs" onClick={() => decideTop.mutate({ id: t.id, approve: true })}>
                            Setujui
                          </Button>
                        </Group>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Surface>
        </Box>
      </Stack>
    </>
  );
}
