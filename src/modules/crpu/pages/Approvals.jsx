import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import useHashScroll from '@/components/useHashScroll';
import { Badge, Box, Button, Group, Modal, Stack, Table, Text, Textarea } from '@mantine/core';
import { useApprovals, useDecideEnrollment, useDecideTopup } from '@/data/hooks';
import { formatDate, formatDetik, formatDateRange, formatDateTime, rupiah, rupiahPlain } from '@/data/format';
import { PAYMENT_METHODS } from '@/data/classOptions';
import { CertDetailModal, claimedMinutes } from '@/modules/certificate/CertDialogs';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { WalletPaymentsTable } from '@/modules/wallet/WalletPayments';

// Lebar minimum: kolom kelas/peserta tidak terhimpit; sisanya digulir ke samping.
const tableSx = {
  minWidth: 880,
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
};

function RejectModal({ enr, onClose }) {
  const decide = useDecideEnrollment();
  const [reason, setReason] = useState('');
  const close = () => {
    setReason('');
    onClose();
  };
  return (
    <Modal opened={!!enr} onClose={close} centered radius="md" title={<Text weight={700}>Tolak pendaftaran?</Text>}>
      <Text size="sm" mb="sm">
        {enr?.user?.name} · {enr?.course.title}
      </Text>
      <Textarea
        label="Alasan penolakan"
        description="Minimal 10 huruf. Dikirim sebagai notifikasi ke peserta."
        withAsterisk
        autosize
        minRows={3}
        placeholder="Mis. kelas ini diprioritaskan untuk petugas yang bertugas di area terkait"
        value={reason}
        onChange={(e) => setReason(e.currentTarget.value)}
      />
      <Group position="right" mt="lg">
        <Button variant="default" onClick={close}>
          Batal
        </Button>
        <Button color="red" loading={decide.isLoading} disabled={reason.trim().length < 10} onClick={() => decide.mutate({ id: enr.id, approve: false, reason }, { onSuccess: close })}>
          Tolak pendaftaran
        </Button>
      </Group>
    </Modal>
  );
}

export default function Approvals() {
  const [params, setParams] = useSearchParams();
  // ?sertifikat=<id> dari notifikasi langsung membuka pemeriksaannya.
  const certId = params.get('sertifikat');
  const setCertId = (v) => setParams(v ? { sertifikat: v } : {}, { replace: true });
  const [rejecting, setRejecting] = useState(null);
  const { data, isLoading } = useApprovals();
  const decideEnr = useDecideEnrollment();
  const decideTop = useDecideTopup();
  useHashScroll(!isLoading);
  if (isLoading) return <PageLoader />;

  return (
    <>
      <PageHeader
        title="Persetujuan Peserta"
        subtitle="Pembayaran kelas dari wallet, klaim Learning Hour, pengajuan lama peserta di luar wajib kelas, dan top up wallet"
      />
      <RejectModal enr={rejecting} onClose={() => setRejecting(null)} />
      <CertDetailModal id={certId} onClose={() => setCertId(null)} canVerify />
      <Stack spacing={32}>
        <Box>
          <Text id="sertifikat" weight={700} size="lg" mb={2}>
            Klaim Learning Hour dan sertifikat keahlian
          </Text>
          <Text size="sm" color="dimmed" mb="sm">
            Diajukan pegawai dari Pengembangan Saya: klaim Learning Hour kursus di luar Portaverse (LH bertambah setelah diterima) dan sertifikat keahlian hasil kelas Portaverse (tanpa tambahan LH).
          </Text>
          <Surface p={0} sx={{ overflowX: 'auto' }}>
            {data.certificates.length === 0 ? (
              <EmptyState title="Tidak ada klaim atau sertifikat yang menunggu" />
            ) : (
              <Table verticalSpacing={14} horizontalSpacing={20} sx={tableSx}>
                <thead>
                  <tr>
                    <th>Pegawai</th>
                    <th>Pelatihan</th>
                    <th>LH diajukan</th>
                    <th>Diajukan</th>
                    <th style={{ width: 120 }} />
                  </tr>
                </thead>
                <tbody>
                  {data.certificates.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Text size="sm" weight={600}>
                          {r.name}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {r.nipp} · {r.entityName}
                        </Text>
                      </td>
                      <td>
                        <Group spacing={6}>
                          <Text size="sm">{r.title}</Text>
                          {r.resubmitted > 0 && (
                            <Badge size="sm" color="orange" variant="light" sx={{ textTransform: 'none' }}>
                              Kiriman ulang
                            </Badge>
                          )}
                        </Group>
                        <Text size="xs" color="dimmed">
                          {r.source === 'KEAHLIAN' ? 'Sertifikat keahlian' : 'Klaim Learning Hour'} · {r.issuer} · {r.startDate ? formatDateRange(r.startDate, r.endDate || r.startDate, false) : `terbit ${formatDate(r.issuedAt)}`}
                        </Text>
                      </td>
                      <td>{r.source === 'KEAHLIAN' ? 'Keahlian, tanpa LH' : claimedMinutes(r) ? formatDetik(claimedMinutes(r) * 60) : '-'}</td>
                      <td>
                        <Text size="sm" color="dimmed">
                          {r.submittedAt ? formatDateTime(r.submittedAt) : '-'}
                        </Text>
                      </td>
                      <td>
                        <Button size="xs" onClick={() => setCertId(r.id)}>
                          Periksa
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Surface>
        </Box>
        <Box>
          <Text id="pembayaran" weight={700} size="lg" mb={2}>
            Pembayaran kelas dari wallet
          </Text>
          <Text size="sm" color="dimmed" mb="sm">
            Harga Vendor kelas berbayar Corporate/Group Wallet ditahan dari saldo sampai approver menyetujui. Corporate Wallet dan Group Wallet Kantor Pusat diputuskan Admin Corpu Pusat; Group Wallet anak usaha cukup satu approver (GH atau DH).
          </Text>
          <Surface p={0} sx={{ overflowX: 'auto' }}>
            <WalletPaymentsTable />
          </Surface>
        </Box>

        <Box>
          <Text id="pendaftaran" weight={700} size="lg" mb="sm">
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
                        <Text size="sm">{PAYMENT_METHODS[e.cls.paymentMethod]?.label || rupiah(e.pricePaid)}</Text>
                        {e.payer && (
                          <Text size="xs" color="dimmed">
                            Ditanggung {e.payer}
                          </Text>
                        )}
                        {e.cls.paymentMethod === 'IW' && (
                          <Text size="xs" color="dimmed">
                            {rupiah(e.pricePaid)}
                          </Text>
                        )}
                        {e.outsideTarget && (
                          <Text size="xs" color="orange">
                            Di luar wajib kelas
                          </Text>
                        )}
                        {e.approval && (
                          <Text size="xs" color="dimmed">
                            Penyetuju{e.approval.steps?.length > 1 ? ` tahap ${e.approval.steps.indexOf(e.approval.step) + 1} dari ${e.approval.steps.length}` : ''}: {e.approval.label}
                            {(e.approval.approvals || []).map((a) => (
                              <Text key={a.step} component="span" display="block" size="xs" color="teal">
                                Disetujui {a.label}
                              </Text>
                            ))}
                          </Text>
                        )}
                        {e.paidWith && e.pricePaid > 0 && (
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
                            onClick={() => setRejecting(e)}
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
          <Text id="topup" weight={700} size="lg" mb="sm">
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
