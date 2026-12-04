import { Alert, Stack, Text } from '@mantine/core';
import { IconMessageExclamation } from '@tabler/icons-react';
import { formatDateTime } from '@/data/format';

// Catatan Admin CRPU yang tampil tepat di bagian yang dimaksud.
export default function RevisionNotes({ notes, section }) {
  const list = (notes || []).filter((n) => n.section === section && !n.resolved);
  if (!list.length) return null;
  return (
    <Stack spacing={8} mb="md">
      {list.map((n) => (
        <Alert
          key={n.id}
          color="orange"
          radius="md"
          icon={<IconMessageExclamation size={20} />}
          title="Catatan dari Admin Corpu"
        >
          <Text size="sm">{n.text}</Text>
          <Text size="xs" color="dimmed" mt={4}>
            {n.by} · {formatDateTime(n.at)}
          </Text>
        </Alert>
      ))}
    </Stack>
  );
}
