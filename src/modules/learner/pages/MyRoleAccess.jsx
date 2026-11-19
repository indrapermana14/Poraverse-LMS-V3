// Akses Role Saya (pegawai): role yang dimiliki dan permintaan role baru.
// Acuan: RoleAccessInternal + UserRoleRequestView di tms-frontend. Permintaan
// disetujui atasan lebih dulu, lalu Superadmin.
import { useState } from 'react';
import { Badge, Button, Container, Group, Modal, MultiSelect, ScrollArea, SimpleGrid, Stack, Table, Text, Textarea } from '@mantine/core';
import { IconPlus } from '@tabler/icons-react';
import { useCurrentUser, useMyRoleAccess, useRequestRole } from '@/data/hooks';
import { STEP_LABEL } from '@/data/accessApi';
import { formatDateTime } from '@/data/format';
import { EmptyState, PageLoader, Surface } from '@/components/ui';
import { StatusPill } from '@/modules/admin/userRole/shared';

function RequestModal({ userId, available, onClose }) {
  const request = useRequestRole();
  const [ids, setIds] = useState([]);
  const [reason, setReason] = useState('');
  const [show, setShow] = useState(false);
  const short = reason.trim().length < 10;
  return (
    <Modal opened onClose={onClose} centered radius="md" size="lg" title={<Text weight={700}>Ajukan role</Text>}>
      <Stack spacing="sm">
        <MultiSelect label="Role yang diminta" withAsterisk placeholder="Cari role" data={available.map((m) => ({ value: m.id, label: `${m.name} — ${m.typeLabel}` }))} value={ids} onChange={setIds} searchable withinPortal error={show && !ids.length ? 'Silakan pilih minimal 1 role' : null} />
        <Textarea label="Alasan" withAsterisk placeholder="Jelaskan kebutuhan Anda (min. 10 karakter)" autosize minRows={2} value={reason} onChange={(e) => setReason(e.currentTarget.value)} error={show && short ? 'Alasan minimal 10 karakter' : null} />
        <Text size="xs" color="dimmed">
          Permintaan disetujui atasan Anda lebih dulu, lalu Superadmin. Role langsung aktif setelah keduanya menyetujui.
        </Text>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          loading={request.isLoading}
          onClick={() => {
            setShow(true);
            if (!ids.length || short) return;
            request.mutate({ userId, roleIds: ids, reason }, { onSuccess: onClose });
          }}
        >
          Kirim permintaan
        </Button>
      </Group>
    </Modal>
  );
}

export default function MyRoleAccess() {
  const me = useCurrentUser();
  const { data, isLoading } = useMyRoleAccess(me?.id);
  const [open, setOpen] = useState(false);
  if (isLoading || !data) return <PageLoader />;
  const waiting = data.requests.some((r) => r.status === 'WAITING');

  return (
    <Container size={1280}>
      <Group position="apart" align="flex-end" mb="lg">
        <div>
          <Text weight={700} sx={{ fontSize: 28 }}>
            Akses role saya
          </Text>
          <Text color="dimmed">Role yang Anda miliki di Portaverse dan permintaan role baru</Text>
        </div>
        <Button leftIcon={<IconPlus size={16} />} disabled={waiting} onClick={() => setOpen(true)}>
          Ajukan role
        </Button>
      </Group>
      {waiting && (
        <Text size="sm" color="dimmed" mb="md">
          Masih ada permintaan yang menunggu persetujuan. Permintaan baru bisa diajukan setelah itu selesai.
        </Text>
      )}
      <SimpleGrid cols={3} spacing="lg" mb="xl" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        {data.user?.roles.map((r) => (
          <Surface key={r.id}>
            <Badge variant="light" sx={{ textTransform: 'none' }}>
              {r.typeLabel}
            </Badge>
            <Text weight={700} mt={6}>
              {r.name}
            </Text>
          </Surface>
        ))}
      </SimpleGrid>
      <Text weight={700} size="lg">
        Request Approval
      </Text>
      <Text size="sm" color="dimmed" mb="md">
        Status permintaan role Anda
      </Text>
      <Surface p={0}>
        {data.requests.length ? (
          <ScrollArea>
            <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 760, '& thead tr th': { background: '#F8FAFC' } }}>
              <thead>
                <tr>
                  <th>Requested role</th>
                  <th>Diajukan</th>
                  <th>Approval progress</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {data.requests.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <Text weight={600}>{r.roles.map((x) => x.name).join(', ')}</Text>
                      <Text size="xs" color="dimmed">
                        {r.reason}
                      </Text>
                    </td>
                    <td>{formatDateTime(r.at)}</td>
                    <td>
                      {r.steps.map((s) => (
                        <Text key={s.step} size="xs" color={s.status === 'APPROVED' ? 'teal' : s.status === 'REJECTED' ? 'red' : 'dimmed'}>
                          {s.status === 'APPROVED' ? '✓' : s.status === 'REJECTED' ? '✕' : '○'} {STEP_LABEL[s.step]}
                          {s.note ? ` — ${s.note}` : ''}
                        </Text>
                      ))}
                    </td>
                    <td>
                      <StatusPill status={r.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
        ) : (
          <EmptyState title="Belum ada permintaan role" body="Ajukan role bila tugas Anda membutuhkan akses tambahan, misalnya admin entitas." />
        )}
      </Surface>
      {open && <RequestModal userId={me.id} available={data.available} onClose={() => setOpen(false)} />}
    </Container>
  );
}
