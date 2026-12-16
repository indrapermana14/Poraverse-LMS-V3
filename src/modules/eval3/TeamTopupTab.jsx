// Tim Saya, tab Top up wallet: DH/GH (pegawai PT Pelabuhan Indonesia) atau atasan
// (pegawai anak perusahaan) memutuskan tahap pertama pengajuan top up Individual
// Wallet bawahannya, lalu diteruskan ke Admin Corpu (catatan user 2026-12-16).
import { useState } from 'react';
import { Button, Group, Modal, Table, Text, Textarea } from '@mantine/core';
import { IconWallet } from '@tabler/icons-react';
import { useDecideTeamTopup, useTeamTopups } from '@/data/hooks';
import { formatDateTime, rupiahPlain } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';
import { STACKED } from '@/modules/travel/stacked';

function DecideModal({ row, approve, onClose }) {
  const decide = useDecideTeamTopup();
  const [reason, setReason] = useState('');
  const short = !approve && reason.trim().length < 10;
  return (
    <Modal opened onClose={onClose} centered title={<Text weight={700}>{approve ? 'Setujui top up?' : 'Tolak top up?'}</Text>}>
      <Text size="sm">
        <b>{row.person?.name}</b> mengajukan top up Individual Wallet <b>{rupiahPlain(row.amount)}</b>.
      </Text>
      <Text size="sm" color="dimmed" mt="xs">
        {approve ? `Pengajuan diteruskan ke ${row.next || 'Admin Corpu'} untuk keputusan akhir. Saldo baru bertambah setelah itu.` : 'Pengajuan dibatalkan dan alasannya dikirim ke bawahan Anda.'}
      </Text>
      {!approve && <Textarea mt="md" label="Alasan" description="Minimal 10 huruf." withAsterisk autosize minRows={3} placeholder="Mis. saldo yang ada masih cukup untuk kursus tahun ini" value={reason} onChange={(e) => setReason(e.currentTarget.value)} />}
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

export default function TeamTopupTab() {
  const { data = [], isLoading } = useTeamTopups();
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
                <th>Jumlah top up</th>
                <th>Keterangan</th>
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
                      {rupiahPlain(r.amount)}
                    </Text>
                    <Text size="xs" color="dimmed">
                      Saldo sekarang {rupiahPlain(r.balance)}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" color="dimmed">
                      {r.note || '-'}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" color="dimmed">
                      {formatDateTime(r.at)}
                    </Text>
                  </td>
                  <td>
                    <Group spacing={6} noWrap>
                      <Button size="xs" aria-label={`Setujui top up ${r.person?.name}`} onClick={() => setAsk({ row: r, approve: true })}>
                        Setujui
                      </Button>
                      <Button size="xs" variant="default" aria-label={`Tolak top up ${r.person?.name}`} onClick={() => setAsk({ row: r, approve: false })}>
                        Tolak
                      </Button>
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        {!data.length && <EmptyState icon={<IconWallet size={26} />} title="Tidak ada top up yang menunggu" body="Pengajuan top up Individual Wallet dari bawahan tampil di sini untuk Anda setujui lebih dulu." />}
      </Surface>
      <Text size="xs" color="dimmed" mt="sm">
        Setelah Anda setujui, pengajuan diteruskan ke Admin Corpu Pusat (pegawai PT Pelabuhan Indonesia) atau Admin Corpu entitas (pegawai anak perusahaan). Prototype: hubungan atasan dan bawahan adalah data contoh.
      </Text>
      {ask && <DecideModal row={ask.row} approve={ask.approve} onClose={() => setAsk(null)} />}
    </>
  );
}
