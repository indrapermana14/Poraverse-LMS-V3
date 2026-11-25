// Potongan bersama Kelola Tutorial dan Kelola Tanya Jawab.
import { ActionIcon, Badge, Button, Group, Menu, Modal, Text } from '@mantine/core';
import { IconArrowBackUp, IconArrowDown, IconArrowUp, IconDots, IconEye, IconEyeOff, IconPencil, IconTrash } from '@tabler/icons-react';
import { HELP_STATUS } from '@/data/helpApi';
import { ROLE_LABELS } from '@/data/seed';

export const roleText = (roles) => roles.map((r) => ROLE_LABELS[r]).join(', ');
export const HelpStatus = ({ r }) => (
  <Group spacing={4}>
    <Badge color={HELP_STATUS[r.status].color} variant="light" sx={{ textTransform: 'none' }}>
      {HELP_STATUS[r.status].label}
    </Badge>
    {r.draft && r.status === 'PUBLISHED' && (
      <Badge color="yellow" variant="outline" sx={{ textTransform: 'none' }}>
        Ada draf
      </Badge>
    )}
    <Badge color="gray" variant="outline" sx={{ textTransform: 'none' }}>
      {r.base ? (r.edited ? 'Bawaan, diubah' : 'Bawaan') : 'Buatan admin'}
    </Badge>
  </Group>
);
export function MoveButtons({ name, first, last, onMove }) {
  return (
    <Group spacing={2} noWrap>
      <ActionIcon size="sm" disabled={first} aria-label={`Naikkan ${name}`} onClick={() => onMove(-1)}>
        <IconArrowUp size={14} />
      </ActionIcon>
      <ActionIcon size="sm" disabled={last} aria-label={`Turunkan ${name}`} onClick={() => onMove(1)}>
        <IconArrowDown size={14} />
      </ActionIcon>
    </Group>
  );
}
export function RowMenu({ r, name, onEdit, onAction, onConfirm }) {
  return (
    <Group spacing={4} noWrap position="right">
      <Button size="xs" variant="light" leftIcon={<IconPencil size={14} />} aria-label={`Ubah ${name}`} onClick={onEdit}>
        Ubah
      </Button>
      <Menu position="bottom-end" withinPortal shadow="md">
        <Menu.Target>
          <ActionIcon aria-label={`Tindakan ${name}`}>
            <IconDots size={16} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          {r.status === 'HIDDEN' ? (
            <Menu.Item icon={<IconEye size={14} />} onClick={() => onAction('show')}>
              Tampilkan
            </Menu.Item>
          ) : (
            r.status === 'PUBLISHED' && (
              <Menu.Item icon={<IconEyeOff size={14} />} onClick={() => onAction('hide')}>
                Sembunyikan
              </Menu.Item>
            )
          )}
          {r.draft && (r.base || r.status !== 'DRAFT') && (
            <Menu.Item icon={<IconArrowBackUp size={14} />} onClick={() => onConfirm('discard')}>
              Buang draf
            </Menu.Item>
          )}
          {r.base && (r.edited || r.draft) && (
            <Menu.Item icon={<IconArrowBackUp size={14} />} onClick={() => onConfirm('reset')}>
              Kembalikan ke bawaan
            </Menu.Item>
          )}
          {!r.base && (
            <Menu.Item color="red" icon={<IconTrash size={14} />} onClick={() => onConfirm('delete')}>
              Hapus
            </Menu.Item>
          )}
        </Menu.Dropdown>
      </Menu>
    </Group>
  );
}
const ASK = {
  delete: ['Hapus', 'akan dihapus dan tidak bisa dikembalikan.'],
  reset: ['Kembalikan ke bawaan', 'kembali ke isi bawaan. Semua perubahan dan draf hilang.'],
  discard: ['Buang draf', 'kehilangan perubahan yang belum terbit.'],
};
export function ConfirmModal({ ask, onClose, onYes, loading }) {
  return (
    <Modal opened={!!ask} onClose={onClose} centered title={<Text weight={700}>{ask && ASK[ask.action][0]}?</Text>}>
      <Text size="sm">
        <b>{ask?.name}</b> {ask && ASK[ask.action][1]}
      </Text>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button color="red" loading={loading} onClick={onYes}>
          {ask && ASK[ask.action][0]}
        </Button>
      </Group>
    </Modal>
  );
}
