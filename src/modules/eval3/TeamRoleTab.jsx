// Tim Saya, tab Permintaan role: Atasan memutuskan langkah pertama permintaan
// role bawahannya, lalu permintaan diteruskan ke Superadmin.
import { useState } from 'react';
import { Badge, Button, Group, Modal, Table, Text, Textarea } from '@mantine/core';
import { IconShieldLock } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { useDecideTeamRoleRequest, useTeamRoleRequests } from '@/data/hooks';
import { formatDateTime } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';
import { STACKED } from '@/modules/travel/stacked';

const STATE = {
  ATASAN: ['Menunggu keputusan Anda', 'yellow'],
  SUPERADMIN: ['Menunggu Superadmin', 'blue'],
  APPROVED: ['Disetujui', 'teal'],
  REJECTED: ['Ditolak', 'red'],
};
const stateOf = (r) => (r.status === 'WAITING' ? r.currentStep : r.status);
const ORDER = ['ATASAN', 'SUPERADMIN', 'APPROVED', 'REJECTED'];

function DecideModal({ req, approve, onClose }) {
  const decide = useDecideTeamRoleRequest();
  const [note, setNote] = useState('');
  const short = !approve && note.trim().length < 10;
  return (
    <Modal opened onClose={onClose} centered title={<Text weight={700}>{approve ? 'Setujui permintaan role?' : 'Tolak permintaan role?'}</Text>}>
      <Text size="sm">
        <b>{req.user?.name}</b> meminta role <b>{req.roles.map((x) => x.name).join(', ')}</b>.
      </Text>
      <Text size="sm" color="dimmed" mt="xs">
        {approve ? 'Permintaan diteruskan ke Superadmin untuk keputusan akhir.' : 'Permintaan selesai dan alasannya dikirim ke bawahan Anda.'}
      </Text>
      {!approve && (
        <Textarea mt="md" label="Alasan" description="10–150 huruf." withAsterisk autosize minRows={3} maxLength={150} placeholder="Mis. tugas ini sudah dipegang rekan lain" value={note} onChange={(e) => setNote(e.currentTarget.value)} />
      )}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button color={approve ? undefined : 'red'} loading={decide.isLoading} disabled={short} onClick={() => decide.mutate({ id: req.id, approve, note }, { onSuccess: onClose })}>
          {approve ? 'Setujui' : 'Tolak'}
        </Button>
      </Group>
    </Modal>
  );
}

export default function TeamRoleTab() {
  const { data = [], isLoading } = useTeamRoleRequests();
  const [params] = useSearchParams();
  const [ask, setAsk] = useState(null); // { req, approve }
  if (isLoading) return <PageLoader />;
  const focus = params.get('permintaan');
  const list = [...data].sort((a, b) => ORDER.indexOf(stateOf(a)) - ORDER.indexOf(stateOf(b)) || b.at.localeCompare(a.at));
  return (
    <>
      <Surface p={0}>
        <Table verticalSpacing={14} horizontalSpacing={16} sx={STACKED}>
          <thead>
            <tr>
              <th>Bawahan</th>
              <th>Role yang diminta</th>
              <th>Alasan</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((r) => {
              const [label, color] = STATE[stateOf(r)];
              const mine = r.status === 'WAITING' && r.currentStep === 'ATASAN';
              const decided = r.steps.find((s) => s.step === 'ATASAN');
              return (
                <tr key={r.id} style={focus === r.id ? { background: '#FFF8E1' } : undefined}>
                  <td>
                    <Text weight={700}>{r.user?.name}</Text>
                    <Text size="xs" color="dimmed">
                      {r.user?.nipp} · {r.user?.position}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.roles.map((x) => x.name).join(', ')}
                    </Text>
                    <Text size="xs" color="dimmed">
                      Role sekarang: {r.existing.join(', ') || '-'}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm" lineClamp={3}>
                      {r.reason}
                    </Text>
                  </td>
                  <td>
                    <Badge color={color} variant="light" sx={{ textTransform: 'none' }}>
                      {label}
                    </Badge>
                    <Text size="xs" color="dimmed">
                      {mine ? `Diajukan ${formatDateTime(r.at)}` : decided?.at ? `Anda memutuskan ${formatDateTime(decided.at)}` : ''}
                    </Text>
                    {decided?.status === 'REJECTED' && decided.note && (
                      <Text size="xs" color="dimmed">
                        Alasan: {decided.note}
                      </Text>
                    )}
                  </td>
                  <td>
                    {mine && (
                      <Group spacing={6} noWrap>
                        <Button size="xs" aria-label={`Setujui ${r.user?.name}`} onClick={() => setAsk({ req: r, approve: true })}>
                          Setujui
                        </Button>
                        <Button size="xs" variant="default" aria-label={`Tolak ${r.user?.name}`} onClick={() => setAsk({ req: r, approve: false })}>
                          Tolak
                        </Button>
                      </Group>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
        {!list.length && <EmptyState icon={<IconShieldLock size={26} />} title="Belum ada permintaan role" body="Permintaan role dari bawahan Anda akan tampil di sini untuk disetujui lebih dulu sebelum Superadmin." />}
      </Surface>
      {ask && <DecideModal req={ask.req} approve={ask.approve} onClose={() => setAsk(null)} />}
    </>
  );
}
