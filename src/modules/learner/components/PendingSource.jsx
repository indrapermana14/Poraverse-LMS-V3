// Catatan untuk fitur yang datanya belum ada di Portaverse (catatan user
// 2026-11-19): tampilkan apa adanya, jangan isi dengan perkiraan.
import { Alert } from '@mantine/core';
import { IconDatabaseOff } from '@tabler/icons-react';

export default function PendingSource({ title = 'Fitur ini menunggu sumber data', children, ...props }) {
  return (
    <Alert icon={<IconDatabaseOff size={18} />} color="gray" radius="md" title={title} {...props}>
      {children}
    </Alert>
  );
}
