// Tim Saya, tab Pendaftaran kelas: atasan memutuskan tahap pertama pendaftaran
// bawahannya ke kelas yang dibayar Entitas Wallet, lalu diteruskan ke Admin
// Corpu entitas pemilik wallet (keputusan user 2026-12-15).
import { useState } from 'react';
import { Button, Group, Modal, Table, Text, Textarea } from '@mantine/core';
import { IconUserCheck } from '@tabler/icons-react';
import { useDecideTeamEnrollment, useTeamEnrollments } from '@/data/hooks';
import { formatDateTime } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';
import { STACKED } from '@/modules/travel/stacked';

function DecideModal({ row, approve, onClose }) {
  const decide = useDecideTeamEnrollment();
  const [reason, setReason] = useState('');
  const short = !approve && reason.trim().length < 10;
  return (
    <Modal opened onClose={onClose} centered title={<Text weight={700}>{approve ? 'Setujui pendaftaran?' : 'Tolak pendaftaran?'}</Text>}>
      <Text size="sm">
        <b>{row.person?.name}</b> mendaftar ke <b>{row.courseTitle}</b> · {row.className}.
      </Text>
      <Text size="sm" color="dimmed" mt="xs">
        {approve
          ? row.next
            ? `Pendaftaran diteruskan ke ${row.next} untuk keputusan akhir.`
            : 'Bawahan Anda langsung terdaftar di kelas.'
          : 'Pendaftaran dibatalkan dan alasannya dikirim ke bawahan Anda.'}
      </Text>
      {!approve && <Textarea mt="md" label="Alasan" description="Minimal 10 huruf." withAsterisk autosize minRows={3} placeholder="Mis. jadwal kelas bentrok dengan penugasan" value={reason} onChange={(e) => setReason(e.currentTarget.value)} />}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button color={approve ? undefined : 'red'} loading={decide.isLoading} disabled={short} onClick={() => decide.mutate({ id: row.id, approve, reason }, { onSuccess: onClose })}>
          {approve ? 'Setujui' : 'Tolak'}
        </Button>
      </Group>
    </Modal>
  );
}

export default function TeamEnrollTab() {
  const { data = [], isLoading } = useTeamEnrollments();
  const [ask, setAsk] = useState(null); // { row, approve }
  if (isLoading) return <PageLoader />;
  return (
    <>
      <Surface p={0}>
        {data.length > 0 && (
          <Table verticalSpacing={14} horizontalSpacing={16} sx={STACKED}>
            <thead>
              <tr>
                <th>Bawahan</th>
                <th>Kursus dan kelas</th>
                <th>Pembayaran</th>
                <th>Diajukan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Text weight={700}>{r.person?.name}</Text>
                    <Text size="xs" color="dimmed">
                      {r.person?.nipp} · {r.person?.org}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.courseTitle}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {r.className} · {r.period}
                      {r.method ? ` · ${r.method}` : ''}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm">Entitas Wallet</Text>
                    <Text size="xs" color="dimmed">
                      Ditanggung {r.payer || 'entitas'}; bawahan Anda tidak membayar
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" color="dimmed">
                      {formatDateTime(r.enrolledAt)}
                    </Text>
                    {r.addedBy && (
                      <Text size="xs" color="dimmed">
                        Didaftarkan {r.addedBy}
                      </Text>
                    )}
                  </td>
                  <td>
                    <Group spacing={6} noWrap>
                      <Button size="xs" aria-label={`Setujui ${r.person?.name}`} onClick={() => setAsk({ row: r, approve: true })}>
                        Setujui
                      </Button>
                      <Button size="xs" variant="default" aria-label={`Tolak ${r.person?.name}`} onClick={() => setAsk({ row: r, approve: false })}>
                        Tolak
                      </Button>
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        {!data.length && <EmptyState icon={<IconUserCheck size={26} />} title="Tidak ada pendaftaran yang menunggu" body="Pendaftaran bawahan ke kelas yang dibayar Entitas Wallet tampil di sini untuk Anda setujui lebih dulu." />}
      </Surface>
      <Text size="xs" color="dimmed" mt="sm">
        Setelah Anda setujui, pendaftaran diteruskan ke Admin Corpu entitas pemilik wallet. Prototype: hubungan atasan dan bawahan adalah data contoh.
      </Text>
      {ask && <DecideModal row={ask.row} approve={ask.approve} onClose={() => setAsk(null)} />}
    </>
  );
}
