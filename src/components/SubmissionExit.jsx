// Vendor menghentikan pengajuannya. Satu aksi per tahap, dipakai menu di
// Pengajuan Saya dan halaman detail pengajuan.
import { useEffect, useState } from 'react';
import { Button, Group, Modal, Text, Textarea } from '@mantine/core';
import { IconArrowBackUp, IconTrash, IconX } from '@tabler/icons-react';
import { useDeleteDraft, useExitSubmission, useScope } from '@/data/hooks';
import { submissionExit } from '@/data/rules';

export const EXIT = {
  delete: { label: 'Hapus draft', icon: IconTrash, body: 'Draft dihapus dan tidak bisa dikembalikan.' },
  return: {
    label: 'Tolak permintaan',
    icon: IconX,
    reason: 'Mis. jadwal tidak memungkinkan atau trainer belum tersedia',
    body: 'Admin yang mengajukan mendapat notifikasi beserta alasannya dan bisa memintanya ke Vendor lain. Isian Anda tetap tersimpan sebagai riwayat, tetapi tidak bisa dilanjutkan.',
  },
  cancel: {
    label: 'Batalkan pengajuan',
    icon: IconX,
    reason: 'Mis. kebutuhan kursus sudah berubah',
    body: 'Pengajuan ditutup dan tidak bisa dilanjutkan. Admin Corpu melihat alasannya.',
  },
  withdraw: {
    label: 'Tarik kembali',
    icon: IconArrowBackUp,
    color: 'pelindo',
    body: 'Pengajuan keluar dari Antrean Review dan kembali menjadi draft. Anda bisa mengubah lalu mengirimnya lagi.',
  },
};

export default function ExitModal({ sub, onClose, onDone }) {
  const scope = useScope();
  const del = useDeleteDraft();
  const exit = useExitSubmission();
  const [reason, setReason] = useState('');
  useEffect(() => setReason(''), [sub?.id]);
  const action = sub ? submissionExit(sub) : null;
  if (!action) return null;
  const a = EXIT[action];
  const done = () => {
    onClose();
    onDone?.(action);
  };
  const run = () => (action === 'delete' ? del.mutate(sub.id, { onSuccess: done }) : exit.mutate({ scope, id: sub.id, action, reason }, { onSuccess: done }));
  return (
    <Modal opened onClose={onClose} centered radius="md" title={<Text weight={700}>{a.label}?</Text>}>
      <Text size="sm" weight={600} mb={4}>
        {sub.title} · {sub.id}
      </Text>
      <Text size="sm">{a.body}</Text>
      {a.reason && (
        <Textarea mt="md" label="Alasan" description="Minimal 10 huruf, dibaca Admin Corpu." withAsterisk autosize minRows={3} placeholder={a.reason} value={reason} onChange={(e) => setReason(e.currentTarget.value)} />
      )}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Tutup
        </Button>
        <Button color={a.color || 'red'} loading={del.isLoading || exit.isLoading} disabled={!!a.reason && reason.trim().length < 10} onClick={run}>
          {a.label}
        </Button>
      </Group>
    </Modal>
  );
}
