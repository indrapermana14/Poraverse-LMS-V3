// Lonceng notifikasi masuk di bilah atas (semua peran).
import { useState } from 'react';
import { ActionIcon, Box, Button, Indicator, Popover, Text } from '@mantine/core';
import { IconBell } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser, useNotifications } from '@/data/hooks';
import NotificationList from './NotificationList';

const PAGE = { vendor: '/vendor/notifikasi', subcon: '/subcon/notifikasi', trainer: '/trainer/notifikasi', peserta: '/belajar/notifikasi', atasan: '/belajar/notifikasi' };

export default function NotificationBell() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const [opened, setOpened] = useState(false);
  const { data = [] } = useNotifications();
  const unread = data.filter((n) => !n.read).length;
  return (
    <Popover opened={opened} onChange={setOpened} position="bottom-end" width={430} shadow="md" radius="md" withinPortal zIndex={400}>
      <Popover.Target>
        <Indicator label={unread > 99 ? '99+' : unread} size={16} color="red" disabled={!unread} offset={6}>
          <ActionIcon size={40} radius="md" variant={opened ? 'light' : 'subtle'} color={opened ? 'pelindo' : 'gray'} onClick={() => setOpened((o) => !o)} aria-label={`Notifikasi, ${unread} belum dibaca`}>
            <IconBell size={20} />
          </ActionIcon>
        </Indicator>
      </Popover.Target>
      <Popover.Dropdown p={0} sx={{ maxWidth: 'calc(100vw - 20px)' }}>
        <Text weight={700} size="lg" px="sm" pt="sm">
          Notifikasi
        </Text>
        <NotificationList onNavigate={() => setOpened(false)} maxHeight="min(420px, 50vh)" limit={20} />
        <Box p={6} sx={{ borderTop: '1px solid #E4E8EE', textAlign: 'center' }}>
          <Button
            variant="subtle"
            onClick={() => {
              setOpened(false);
              navigate(PAGE[user?.role] || '/crpu/notifikasi');
            }}
          >
            Lihat semua
          </Button>
        </Box>
      </Popover.Dropdown>
    </Popover>
  );
}
