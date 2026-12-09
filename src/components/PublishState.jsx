// Aksi status kursus/kelas terbit (catatan user 2026-12-09): Freeze, Aktifkan kembali,
// Arsipkan, Pulihkan. Dipakai tabel Semua Kursus dan halaman detail kursus.
import { useEffect, useState } from 'react';
import { ActionIcon, Button, Group, Menu, Modal, Text, Textarea } from '@mantine/core';
import { IconArchive, IconDotsVertical, IconPlayerPause, IconPlayerPlay, IconRestore } from '@tabler/icons-react';
import { useSetArchived, useSetFrozen } from '@/data/hooks';
import { MIN_REASON } from '@/data/notify';

const KIND = { course: 'Kursus', class: 'Kelas' };

export const STATE_ACTIONS = {
  freeze: {
    label: 'Freeze',
    icon: IconPlayerPause,
    color: 'yellow',
    needReason: true,
    text: (what) =>
      `${what} tidak tampil di katalog dan tidak bisa didaftari untuk sementara. Peserta yang sudah terdaftar tetap bisa menyelesaikan kelasnya. Data kelas tetap bisa diubah selama Freeze.${what === 'Kursus' ? ' Kelas baru tidak bisa ditambah atau diajukan sampai kursus diaktifkan kembali.' : ''}`,
  },
  unfreeze: {
    label: 'Aktifkan kembali',
    icon: IconPlayerPlay,
    color: 'teal',
    text: (what) => `${what} tampil kembali di katalog dan bisa didaftari. Data kelas terkunci lagi. Peserta target baru di kelas Corporate Wallet langsung terdaftar.`,
  },
  archive: {
    label: 'Arsipkan',
    icon: IconArchive,
    color: 'red',
    needReason: true,
    text: (what) => `${what} tidak tampil lagi di katalog dan tidak bisa didaftari. Peserta yang sudah terdaftar tetap bisa menyelesaikan kelasnya. Data kelas tidak bisa diubah.`,
  },
  restore: {
    label: 'Pulihkan',
    icon: IconRestore,
    color: 'teal',
    text: (what) => `${what} tampil kembali di katalog dan bisa didaftari peserta.`,
  },
};

// Aksi yang tersedia per status.
export const actionsFor = (state) => ({ ACTIVE: ['freeze', 'archive'], FROZEN: ['unfreeze', 'archive'], ARCHIVED: ['restore'] })[state] || [];

// Menu titik tiga di baris tabel. onPick menerima kunci aksi.
export function StateMenu({ state, onPick, label = 'Aksi status' }) {
  return (
    <Menu position="bottom-end" withinPortal width={210}>
      <Menu.Target>
        <ActionIcon variant="subtle" color="gray" aria-label={label} onClick={(e) => e.stopPropagation()}>
          <IconDotsVertical size={18} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown onClick={(e) => e.stopPropagation()}>
        {actionsFor(state).map((key) => {
          const a = STATE_ACTIONS[key];
          return (
            <Menu.Item key={key} icon={<a.icon size={16} />} color={key === 'archive' ? 'red' : undefined} onClick={() => onPick(key)}>
              {a.label}
            </Menu.Item>
          );
        })}
      </Menu.Dropdown>
    </Menu>
  );
}

// target: { kind: 'course' | 'class', id, name, action }
export function StateDialog({ target, onClose }) {
  const freeze = useSetFrozen();
  const archive = useSetArchived();
  const [reason, setReason] = useState('');
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    setReason('');
    setTouched(false);
  }, [target]);
  const a = target ? STATE_ACTIONS[target.action] : null;
  const short = !!a?.needReason && reason.trim().length < MIN_REASON;
  const busy = freeze.isLoading || archive.isLoading;
  const submit = () => {
    setTouched(true);
    if (short) return;
    const base = { kind: target.kind, id: target.id, reason: reason.trim() };
    const opts = { onSuccess: onClose };
    if (target.action === 'freeze' || target.action === 'unfreeze') freeze.mutate({ ...base, frozen: target.action === 'freeze' }, opts);
    else archive.mutate({ ...base, archived: target.action === 'archive' }, opts);
  };
  return (
    <Modal opened={!!target} onClose={onClose} centered title={<Text weight={700}>{a ? `${a.label} “${target.name}”?` : ''}</Text>}>
      {a && (
        <>
          <Text size="sm">{a.text(KIND[target.kind])}</Text>
          {a.needReason && (
            <Textarea
              mt="md"
              label="Alasan"
              withAsterisk
              autosize
              minRows={2}
              placeholder="Contoh: jadwal dan trainer sedang disesuaikan"
              description="Dikirim ke Vendor penyelenggara dan tercatat di riwayat kursus."
              value={reason}
              onChange={(e) => setReason(e.currentTarget.value)}
              error={touched && short ? `Tuliskan alasannya, minimal ${MIN_REASON} huruf.` : null}
            />
          )}
          <Group position="right" mt="lg">
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button color={a.color} loading={busy} onClick={submit}>
              {a.label}
            </Button>
          </Group>
        </>
      )}
    </Modal>
  );
}
