// Kartu "Akses LMS" di profil trainer (catatan user 2026-12-22): trainer eksternal diundang
// lewat email, trainer internal otomatis memakai akun pegawainya.
import { useState } from 'react';
import { Badge, Box, Button, Group, Modal, Text } from '@mantine/core';
import { IconExternalLink, IconMailForward, IconSend, IconX } from '@tabler/icons-react';
import { useCancelTrainerInvitation, useInviteTrainer, useResendTrainerInvitation, useTrainerAccount } from '@/data/hooks';
import { INVITE_DAYS } from '@/data/partnerAccountApi';
import { formatDateTime } from '@/data/format';
import { Surface } from '@/components/ui';

const BADGE = {
  active: ['Aktif', 'teal'],
  off: ['Nonaktif', 'gray'],
  sent: ['Undangan terkirim', 'blue'],
  expired: ['Undangan kedaluwarsa', 'orange'],
  none: ['Belum punya akun', 'gray'],
};

export default function AccountCard({ trainer: t }) {
  const { data } = useTrainerAccount(t.id);
  const invite = useInviteTrainer();
  const resend = useResendTrainerInvitation();
  const cancel = useCancelTrainerInvitation();
  const [confirm, setConfirm] = useState(false);
  if (!data) return null;
  const { account, invitation, canManage } = data;
  const internal = t.kind === 'internal';
  const state = account ? (account.active ? 'active' : 'off') : invitation ? (invitation.expired ? 'expired' : 'sent') : 'none';
  const [label, color] = BADGE[state];
  const text = {
    active: `${internal ? 'Masuk memakai akun pegawainya' : 'Masuk memakai email'} (${account?.email}). ${account?.lastLogin ? `Terakhir masuk ${formatDateTime(account.lastLogin)}.` : 'Belum pernah masuk.'}`,
    off: 'Akun ini diarsipkan Superadmin, jadi trainer tidak bisa masuk.',
    sent: `Dikirim ke ${invitation?.email}${invitation?.by ? ` oleh ${invitation.by}` : ''}. Berlaku sampai ${formatDateTime(invitation?.expiresAt)}.`,
    expired: `Undangan ke ${invitation?.email} sudah lewat ${formatDateTime(invitation?.expiresAt)}. Kirim ulang bila masih diperlukan.`,
    none: internal
      ? 'Pegawai ini belum mengaktifkan akun Portaverse. Setelah aktif, Panel Trainer terbuka otomatis tanpa undangan.'
      : 'Undang trainer supaya bisa melihat jadwal mengajar, ulasan, dan profilnya sendiri.',
  }[state];

  return (
    <Surface mb="lg">
      <Group position="apart" spacing="md">
        <Box sx={{ flex: '1 1 320px', minWidth: 0 }}>
          <Group spacing={8}>
            <Text weight={700}>Akses LMS</Text>
            <Badge variant="light" color={color} sx={{ textTransform: 'none' }}>
              {label}
            </Badge>
          </Group>
          <Text size="sm" color="dimmed" mt={4}>
            {text}
          </Text>
        </Box>
        {canManage && !internal && state === 'none' && (
          <Button leftIcon={<IconSend size={16} />} disabled={t.status === 'INACTIVE'} onClick={() => setConfirm(true)}>
            Undang ke LMS
          </Button>
        )}
        {canManage && invitation && (
          <Group spacing="xs">
            {!invitation.expired && (
              <Button variant="default" leftIcon={<IconExternalLink size={16} />} component="a" href={`/undangan/${invitation.id}`} target="_blank" rel="noreferrer">
                Buka tautan (prototype)
              </Button>
            )}
            <Button variant="default" leftIcon={<IconMailForward size={16} />} loading={resend.isLoading} onClick={() => resend.mutate({ id: invitation.id })}>
              Kirim ulang
            </Button>
            <Button variant="subtle" color="red" leftIcon={<IconX size={16} />} loading={cancel.isLoading} onClick={() => cancel.mutate({ id: invitation.id })}>
              Batalkan
            </Button>
          </Group>
        )}
      </Group>
      <Modal opened={confirm} onClose={() => setConfirm(false)} title={<Text weight={700}>Undang {t.name} ke LMS?</Text>} centered>
        <Text size="sm">
          Undangan dikirim ke <b>{data.email || '(email belum diisi)'}</b> dan berlaku {INVITE_DAYS} hari. Setelah mendaftar, trainer hanya bisa melihat kelas yang diajarnya, ulasan peserta tanpa nama, dan profilnya sendiri.
        </Text>
        <Text size="sm" color="dimmed" mt="xs">
          Email salah? Perbaiki dulu lewat Edit Profile.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Batal
          </Button>
          <Button loading={invite.isLoading} disabled={!data.email} onClick={() => invite.mutate({ trainerId: t.id }, { onSuccess: () => setConfirm(false) })}>
            Kirim undangan
          </Button>
        </Group>
      </Modal>
    </Surface>
  );
}
