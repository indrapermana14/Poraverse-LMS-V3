// Persetujuan pembayaran kelas dari Corporate, Group, dan Entitas Wallet.
// Corporate dan Group Wallet (grup di PT Pelabuhan Indonesia): diputuskan Admin Corpu Pusat.
// Entitas Wallet: Admin Corpu entitas pemilik wallet, atau Admin Corpu Pusat.
import { useState } from 'react';
import { Badge, Button, Group, Modal, ScrollArea, Select, Stack, Table, Text, Textarea } from '@mantine/core';
import { useDecideWalletPayment, useScope, useWalletPayments } from '@/data/hooks';
import { WALLET_TYPES } from '@/data/seedExtra';
import { formatDateTime, rupiahPlain } from '@/data/format';
import { EmptyState } from '@/components/ui';

function DecisionModal({ item, approve, onClose }) {
  const scope = useScope();
  const decide = useDecideWalletPayment();
  const [who, setWho] = useState(item.approvers[0] || null);
  const [note, setNote] = useState('');
  const [show, setShow] = useState(false);
  return (
    <Modal opened onClose={onClose} centered radius="md" title={<Text weight={700}>{approve ? 'Setujui pembayaran' : 'Tolak pembayaran'}</Text>}>
      <Stack spacing="sm">
        <Text size="sm">
          {item.courseTitle} · <b>{item.className}</b>
          <br />
          {rupiahPlain(item.amount)} dari {item.walletName}
        </Text>
        <Select
          label={`Diputuskan oleh (${item.stepLabel})`}
          description={item.step === 'CORPU' ? 'Corporate Wallet diputuskan Admin Corpu Pusat.' : item.step === 'ENTITY' ? 'Entitas Wallet diputuskan Admin Corpu entitas pemilik wallet; Admin Corpu Pusat juga bisa. Keputusan dicatat atas nama Anda.' : item.step === 'HO' ? 'Group Wallet Kantor Pusat tidak punya admin sendiri; diputuskan Admin Wallet Corpu Pusat.' : 'Approver dicatat per entitas. Prototype: Admin Corpu bertindak atas nama approver.'}
          data={item.approvers.length ? item.approvers : ['Admin Wallet']}
          value={who}
          onChange={setWho}
          withinPortal
        />
        <Textarea
          label={approve ? 'Catatan (opsional)' : 'Alasan penolakan'}
          withAsterisk={!approve}
          autosize
          minRows={2}
          value={note}
          onChange={(e) => setNote(e.currentTarget.value)}
          error={show && !approve && !note.trim() ? 'Isi alasan penolakan' : null}
        />
        {!approve && (
          <Text size="xs" color="dimmed">
            Saldo yang ditahan dilepas. Kelas ditandai "Pembayaran ditolak" sampai Admin Corpu mengganti wallet pembayar. Peserta wajib tetap terdaftar dan tidak membayar.
          </Text>
        )}
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          color={approve ? undefined : 'red'}
          loading={decide.isLoading}
          onClick={() => {
            setShow(true);
            if (!approve && !note.trim()) return;
            decide.mutate({ scope, walletId: item.walletId, txId: item.id, approve, approverName: who, note }, { onSuccess: onClose });
          }}
        >
          {approve ? 'Setujui' : 'Tolak'}
        </Button>
      </Group>
    </Modal>
  );
}

export function WalletPaymentsTable({ walletId = null, compact = false }) {
  const { data = [], isLoading } = useWalletPayments();
  const [action, setAction] = useState(null);
  const rows = data.filter((r) => !walletId || r.walletId === walletId);
  if (isLoading) return null;
  if (!rows.length) return compact ? null : <EmptyState title="Tidak ada pembayaran kelas yang menunggu persetujuan" />;
  return (
    <>
      <ScrollArea>
        <Table verticalSpacing={12} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: compact ? 620 : 900, '& thead tr th': { background: '#F8FAFC' } }}>
          <thead>
            <tr>
              <th>Kelas</th>
              {!compact && <th>Wallet</th>}
              <th style={{ textAlign: 'right' }}>Jumlah</th>
              <th>Menunggu</th>
              <th>Diajukan</th>
              <th style={{ width: 190 }} />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Text size="sm" weight={600}>
                    {r.courseTitle}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {r.className}
                  </Text>
                </td>
                {!compact && (
                  <td>
                    <Text size="sm">{r.walletName}</Text>
                    <Badge size="xs" variant="light" color={WALLET_TYPES[r.walletType]?.color} sx={{ textTransform: 'none' }}>
                      {WALLET_TYPES[r.walletType]?.short} · tersedia {rupiahPlain(r.available)}
                    </Badge>
                  </td>
                )}
                <td style={{ textAlign: 'right', fontWeight: 700 }}>{rupiahPlain(r.amount)}</td>
                <td>
                  <Text size="sm">{r.stepLabel}</Text>
                  <Text size="xs" color="dimmed">
                    Langkah {r.progress}
                    {r.approvers.length ? ` · ${r.approvers.join(', ')}` : ''}
                  </Text>
                  {(r.approvals || []).map((a) => (
                    <Text key={a.at} size="xs" color="teal">
                      ✓ {a.name}
                    </Text>
                  ))}
                </td>
                <td>
                  <Text size="xs">{formatDateTime(r.at)}</Text>
                  <Text size="xs" color="dimmed">
                    {r.requester}
                  </Text>
                </td>
                <td>
                  {r.canDecide ? (
                    <Group spacing={6} position="right" noWrap>
                      <Button size="xs" variant="default" onClick={() => setAction({ item: r, approve: false })}>
                        Tolak
                      </Button>
                      <Button size="xs" onClick={() => setAction({ item: r, approve: true })}>
                        Setujui
                      </Button>
                    </Group>
                  ) : (
                    <Text size="xs" color="dimmed" align="right">
                      Menunggu keputusan {r.stepLabel}
                    </Text>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      {action && <DecisionModal item={action.item} approve={action.approve} onClose={() => setAction(null)} />}
    </>
  );
}
