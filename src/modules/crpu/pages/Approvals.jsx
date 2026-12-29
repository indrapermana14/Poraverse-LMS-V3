import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useHashScroll from '@/components/useHashScroll';
import { Anchor, Badge, Box, Button, Group, Modal, Stack, Table, Text, Textarea } from '@mantine/core';
import { useApprovals, useDecideEnrollment, useDecideTopup, useScope } from '@/data/hooks';
import { formatDate, formatDetik, formatDateRange, formatDateTime, rupiah, rupiahPlain } from '@/data/format';
import { PAYMENT_METHODS } from '@/data/classOptions';
import { CertDetailModal, claimedMinutes, isClaim } from '@/modules/certificate/CertDialogs';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { WalletPaymentsTable } from '@/modules/wallet/WalletPayments';
import { SkillRequestQueue } from '@/modules/trainer/components/SkillRequest';
import { isPusatRole } from '@/data/rules';
import { useDecideDecline, useDeclineRequests } from '@/data/enrollCancelHooks';

// Lebar minimum: kolom kelas/peserta tidak terhimpit; sisanya digulir ke samping.
const tableSx = {
  minWidth: 880,
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
};

// Dipakai untuk pendaftaran (enr) dan top up Individual Wallet (topup).
function RejectModal({ enr, topup, onClose }) {
  const decideEnr = useDecideEnrollment();
  const decideTop = useDecideTopup();
  const scope = useScope();
  const decide = topup ? decideTop : decideEnr;
  const [reason, setReason] = useState('');
  const close = () => {
    setReason('');
    onClose();
  };
  return (
    <Modal opened={!!(enr || topup)} onClose={close} centered radius="md" title={<Text weight={700}>{topup ? 'Tolak top up?' : 'Tolak pendaftaran?'}</Text>}>
      <Text size="sm" mb="sm">
        {topup ? `${topup.userName} · ${topup.walletLabel} · ${rupiahPlain(topup.amount)}` : `${enr?.user?.name} · ${enr?.course.title}`}
      </Text>
      <Textarea
        label="Alasan penolakan"
        description="Minimal 10 huruf. Dikirim sebagai notifikasi ke peserta."
        withAsterisk
        autosize
        minRows={3}
        placeholder={topup ? 'Mis. saldo yang ada masih cukup untuk kursus tahun ini' : 'Mis. kelas ini diprioritaskan untuk petugas yang bertugas di area terkait'}
        value={reason}
        onChange={(e) => setReason(e.currentTarget.value)}
      />
      <Group position="right" mt="lg">
        <Button variant="default" onClick={close}>
          Batal
        </Button>
        <Button color="red" loading={decide.isLoading} disabled={reason.trim().length < 10} onClick={() => decide.mutate(topup ? { id: topup.id, approve: false, reason, scope } : { id: enr.id, approve: false, reason }, { onSuccess: close })}>
          {topup ? 'Tolak top up' : 'Tolak pendaftaran'}
        </Button>
      </Group>
    </Modal>
  );
}

// Penolakan kursus wajib dari peserta (kelas Individual Wallet, keputusan user 2026-12-16).
function DeclineSection() {
  const { data = [] } = useDeclineRequests();
  const decide = useDecideDecline();
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const close = () => {
    setReason('');
    setRejecting(null);
  };
  return (
    <Box>
      <Text id="penolakan" weight={700} size="lg" mb={2}>
        Penolakan kursus wajib
      </Text>
      <Text size="sm" color="dimmed" mb="sm">
        Diajukan peserta sebelum kelas Individual Wallet yang wajib untuknya dimulai. Bila disetujui, pendaftaran dibatalkan dan saldo yang dibayar dikembalikan penuh. Selama menunggu, peserta tetap terdaftar.
      </Text>
      <Surface p={0} sx={{ overflowX: 'auto' }}>
        {data.length === 0 ? (
          <EmptyState title="Tidak ada penolakan kursus wajib yang menunggu" />
        ) : (
          <Table verticalSpacing={14} horizontalSpacing={20} sx={tableSx}>
            <thead>
              <tr>
                <th>Peserta</th>
                <th>Kursus dan kelas</th>
                <th>Alasan</th>
                <th>Saldo dikembalikan</th>
                <th style={{ width: 200 }} />
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.user.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {r.user.nipp} · {r.entityName} · {formatDateTime(r.at)}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm">{r.course.title}</Text>
                    <Text size="xs" color="dimmed">
                      {r.cls.name} · {formatDateRange(r.cls.startDate, r.cls.endDate, !!r.cls.noEndDate)}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" color="dimmed" lineClamp={3}>
                      {r.reason}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.refund > 0 ? rupiahPlain(r.refund) : 'Tanpa biaya'}
                    </Text>
                  </td>
                  <td>
                    <Group spacing={8} position="right" noWrap>
                      <Button size="xs" variant="default" onClick={() => setRejecting(r)}>
                        Tolak
                      </Button>
                      <Button size="xs" loading={decide.isLoading && decide.variables?.id === r.id && decide.variables?.approve} onClick={() => decide.mutate({ id: r.id, approve: true })}>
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
      <Modal opened={!!rejecting} onClose={close} centered radius="md" title={<Text weight={700}>Tolak pengajuan penolakan?</Text>}>
        <Text size="sm" mb="sm">
          {rejecting?.user.name} · {rejecting?.course.title}
        </Text>
        <Text size="sm" color="dimmed" mb="sm">
          Peserta tetap terdaftar di kelas wajib ini.
        </Text>
        <Textarea
          label="Alasan"
          description="Minimal 10 huruf. Dikirim sebagai notifikasi ke peserta."
          withAsterisk
          autosize
          minRows={3}
          placeholder="Mis. kursus ini wajib untuk semua petugas operasional tahun ini"
          value={reason}
          onChange={(e) => setReason(e.currentTarget.value)}
        />
        <Group position="right" mt="lg">
          <Button variant="default" onClick={close}>
            Batal
          </Button>
          <Button color="red" loading={decide.isLoading} disabled={reason.trim().length < 10} onClick={() => decide.mutate({ id: rejecting.id, approve: false, reason }, { onSuccess: close })}>
            Tolak pengajuan
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}

export default function Approvals() {
  const [params, setParams] = useSearchParams();
  // ?sertifikat=<id> dari notifikasi langsung membuka pemeriksaannya.
  const certId = params.get('sertifikat');
  const setCertId = (v) => setParams(v ? { sertifikat: v } : {}, { replace: true });
  const [rejecting, setRejecting] = useState(null);
  const [rejectingTop, setRejectingTop] = useState(null);
  const { data, isLoading } = useApprovals();
  const decideEnr = useDecideEnrollment();
  const decideTop = useDecideTopup();
  const scope = useScope();
  useHashScroll(!isLoading);
  if (isLoading) return <PageLoader />;

  return (
    <>
      <PageHeader
        title="Persetujuan"
        subtitle={`Pembayaran kelas dari wallet, klaim Learning Hour, pengajuan lama peserta di luar wajib kelas, penolakan kursus wajib, ${isPusatRole(scope.role) ? 'perubahan keahlian trainer, ' : ''}dan top up wallet`}
      />
      <RejectModal enr={rejecting} onClose={() => setRejecting(null)} />
      <RejectModal topup={rejectingTop} onClose={() => setRejectingTop(null)} />
      <CertDetailModal id={certId} onClose={() => setCertId(null)} canVerify />
      <Stack spacing={32}>
        <Box>
          <Text id="sertifikat" weight={700} size="lg" mb={2}>
            Klaim Learning Hour dan sertifikat
          </Text>
          <Text size="sm" color="dimmed" mb="sm">
            Diajukan pegawai dari Pengembangan Saya: klaim Learning Hour sertifikasi di luar Portaverse (LH bertambah setelah diterima) dan sertifikat yang ditambahkan sendiri (tanpa tambahan LH).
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
                          {isClaim(r) ? 'Klaim Learning Hour' : r.source === 'KEAHLIAN' ? 'Sertifikat keahlian' : 'Sertifikat'} · {r.issuer} · {r.startDate ? formatDateRange(r.startDate, r.endDate || r.startDate, false) : `terbit ${formatDate(r.issuedAt)}`}
                        </Text>
                      </td>
                      <td>{!isClaim(r) ? 'Tanpa LH' : claimedMinutes(r) ? formatDetik(claimedMinutes(r) * 60) : '-'}</td>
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
            Harga Vendor kelas berbayar Corporate, Group, atau Entitas Wallet ditahan dari saldo sampai disetujui. Corporate dan Group Wallet diputuskan Admin Corpu Pusat; Entitas Wallet diputuskan Admin Corpu entitas pemilik wallet (Admin Corpu Pusat juga bisa).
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
                        {e.canDecide === false ? (
                          <Text size="xs" color="dimmed" align="right">
                            Menunggu keputusan {e.approval?.label}
                          </Text>
                        ) : (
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
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Surface>
        </Box>

        <DeclineSection />

        {isPusatRole(scope.role) && <SkillRequestQueue />}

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
                    <th>Tahap persetujuan</th>
                    <th style={{ width: 200 }} />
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
                          {t.entityName} · {formatDateTime(t.at)}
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
                        <Text size="sm">{t.approval ? `Tahap ${t.approval.approvals.length + 1} dari ${t.approval.steps.length}` : 'Admin Corpu'}</Text>
                        <Text size="xs" color="dimmed">
                          {t.approval?.approvals.length ? `Disetujui ${t.approval.approvals.map((a) => a.by).join(', ')}` : `Menunggu ${t.approval?.label || 'Admin Corpu'}`}
                        </Text>
                        {t.short && (
                          <Text size="xs" color="orange.8" mt={4}>
                            Anggaran yang belum dibagi tinggal {rupiahPlain(t.short.left)}, kurang {rupiahPlain(t.short.by)}. Sesuaikan dulu di{' '}
                            <Anchor component={Link} to="/crpu/wallet" size="xs">
                              Manajemen Wallet
                            </Anchor>
                            , atau tolak.
                          </Text>
                        )}
                      </td>
                      <td>
                        {t.canDecide ? (
                          <Group spacing={8} position="right" noWrap>
                            <Button size="xs" variant="default" onClick={() => setRejectingTop(t)}>
                              Tolak
                            </Button>
                            <Button size="xs" disabled={!!t.short} onClick={() => decideTop.mutate({ id: t.id, approve: true, scope })}>
                              Setujui
                            </Button>
                          </Group>
                        ) : (
                          <Text size="xs" color="dimmed" align="right">
                            {t.approval?.bossId ? 'Belum giliran Admin Corpu Pusat' : 'Menunggu Admin Corpu Pusat'}
                          </Text>
                        )}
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
