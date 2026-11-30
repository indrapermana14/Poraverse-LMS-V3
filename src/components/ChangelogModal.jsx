// Riwayat Versi: dibuka dari menu profil (admin) atau menu pengguna (peserta).
import { useEffect, useState } from 'react';
import { Badge, Box, Group, Modal, Stack, Text, Timeline } from '@mantine/core';
import { CHANGELOG, CHANGE_TYPES, CURRENT_VERSION } from '@/data/changelog';
import { formatDate } from '@/data/format';

export const openChangelog = () => window.dispatchEvent(new Event('riwayat-versi'));

export default function ChangelogModal() {
  const [opened, setOpened] = useState(false);
  useEffect(() => {
    const show = () => setOpened(true);
    window.addEventListener('riwayat-versi', show);
    return () => window.removeEventListener('riwayat-versi', show);
  }, []);
  return (
    <Modal
      opened={opened}
      onClose={() => setOpened(false)}
      size={680}
      centered
      radius="md"
      zIndex={400}
      title={
        <Box>
          <Text weight={700}>Riwayat Versi</Text>
          <Text size="xs" color="dimmed">
            Versi saat ini {CURRENT_VERSION}. Perubahan terbaru di paling atas.
          </Text>
        </Box>
      }
    >
      <Timeline active={0} bulletSize={14} lineWidth={2} color="pelindo">
        {CHANGELOG.map((v) => (
          <Timeline.Item
            key={v.version}
            title={
              <Group spacing={8}>
                <Text weight={700}>Versi {v.version}</Text>
                {v.version === CURRENT_VERSION && (
                  <Badge size="xs" color="teal" sx={{ textTransform: 'none' }}>
                    Saat ini
                  </Badge>
                )}
              </Group>
            }
          >
            <Text size="xs" color="dimmed">
              {formatDate(v.date)} · {v.title}
            </Text>
            <Stack spacing={6} mt={8} mb="md">
              {v.changes.map((c, i) => (
                <Group key={i} spacing={8} noWrap align="flex-start">
                  <Badge size="xs" variant="light" color={CHANGE_TYPES[c.type].color} sx={{ textTransform: 'none', flexShrink: 0, minWidth: 72, marginTop: 2 }}>
                    {CHANGE_TYPES[c.type].label}
                  </Badge>
                  <Text size="sm" sx={{ lineHeight: 1.5 }}>
                    {c.text}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Timeline.Item>
        ))}
      </Timeline>
    </Modal>
  );
}

