// Batalkan pendaftaran (peserta mendaftar sendiri) atau ajukan penolakan
// (kelas wajib), hanya kelas Individual Wallet dan sebelum kelas mulai
// (keputusan user 2026-12-16, lihat enrollCancelApi.js).
import { useState } from 'react';
import { Alert, Button, Group, Modal, Stack, Text, Textarea } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { cancelOption } from '@/data/enrollCancelApi';
import { useCancelMyEnrollment, useRequestDecline } from '@/data/enrollCancelHooks';
import { formatDate, rupiah } from '@/data/format';
import { MIN_REASON } from '@/data/notify';

function CancelModal({ enr, kind, refund, opened, onClose }) {
  const cancel = useCancelMyEnrollment();
  const decline = useRequestDecline();
  const [reason, setReason] = useState('');
  const isDecline = kind === 'DECLINE';
  const m = isDecline ? decline : cancel;
  const close = () => {
    if (m.isLoading) return;
    setReason('');
    onClose();
  };
  const ok = !isDecline || reason.trim().length >= MIN_REASON;
  const money = refund > 0 ? `Saldo ${rupiah(refund)} dikembalikan penuh ke Individual Wallet Anda.` : 'Kelas ini tanpa biaya, jadi tidak ada saldo yang dikembalikan.';
  return (
    <Modal opened={opened} onClose={close} centered radius="md" title={<Text weight={700}>{isDecline ? 'Ajukan penolakan kursus wajib?' : 'Batalkan pendaftaran?'}</Text>}>
      <Stack spacing="sm">
        <Text size="sm">
          {enr.course?.title} · {enr.cls?.name}
        </Text>
        <Alert color={isDecline ? 'orange' : 'blue'} radius="md" icon={<IconInfoCircle size={18} />}>
          <Text size="sm">
            {isDecline
              ? `Kelas ini wajib untuk Anda, jadi penolakan perlu disetujui Admin Corpu. Selama menunggu, Anda tetap terdaftar dan bisa belajar. Bila disetujui, pendaftaran dibatalkan. ${money}`
              : `Pendaftaran langsung dibatalkan dan kursi Anda dilepas. ${money}`}
          </Text>
        </Alert>
        <Textarea
          label={isDecline ? 'Alasan penolakan' : 'Alasan (opsional)'}
          description={isDecline ? `Minimal ${MIN_REASON} huruf. Dibaca Admin Corpu saat memutuskan.` : 'Membantu penyelenggara memahami alasan pembatalan.'}
          withAsterisk={isDecline}
          autosize
          minRows={3}
          placeholder={isDecline ? 'Mis. materi ini sudah saya ikuti tahun lalu di kelas lain' : 'Mis. jadwal bentrok dengan tugas kantor'}
          value={reason}
          onChange={(e) => setReason(e.currentTarget.value)}
        />
        <Text size="xs" color="dimmed">
          Bisa dilakukan sampai sebelum kelas mulai {formatDate(enr.cls?.startDate)}. Setelah itu, hanya Admin Corpu atau Vendor penyelenggara yang bisa membatalkan.
        </Text>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={close}>
          Kembali
        </Button>
        <Button color={isDecline ? 'orange' : 'red'} loading={m.isLoading} disabled={!ok} onClick={() => m.mutate({ enrollmentId: enr.id, reason }, { onSuccess: () => { setReason(''); onClose(); } })}>
          {isDecline ? 'Kirim pengajuan' : 'Batalkan pendaftaran'}
        </Button>
      </Group>
    </Modal>
  );
}

// compact: untuk kartu Kursus saya (tanpa keterangan panjang).
export default function CancelEnrollment({ enr, compact = false }) {
  const [open, setOpen] = useState(false);
  const opt = cancelOption(enr, enr?.cls);
  const rejected = enr?.decline?.status === 'REJECTED' && opt.kind !== 'PENDING';
  return (
    <>
      {rejected && !compact && (
        <Text size="xs" color="red">
          Penolakan Anda tidak disetujui {enr.decline.decidedBy}: {enr.decline.rejectReason}
        </Text>
      )}
      {opt.kind === 'PENDING' && (
        <Text size="xs" color="orange.8">
          {compact ? 'Penolakan menunggu keputusan Admin Corpu' : 'Pengajuan penolakan Anda menunggu keputusan Admin Corpu. Anda tetap terdaftar dan bisa belajar.'}
        </Text>
      )}
      {opt.kind === 'LOCKED' && !compact && (
        <Text size="xs" color="dimmed">
          {opt.note}
        </Text>
      )}
      {(opt.kind === 'CANCEL' || opt.kind === 'DECLINE') && (
        <>
          <Button size="xs" variant="subtle" color={opt.kind === 'DECLINE' ? 'orange' : 'red'} compact={compact} onClick={() => setOpen(true)} sx={{ alignSelf: compact ? 'center' : 'flex-start' }}>
            {opt.kind === 'DECLINE' ? 'Ajukan penolakan' : 'Batalkan pendaftaran'}
          </Button>
          <CancelModal enr={enr} kind={opt.kind} refund={opt.refund} opened={open} onClose={() => setOpen(false)} />
        </>
      )}
    </>
  );
}
