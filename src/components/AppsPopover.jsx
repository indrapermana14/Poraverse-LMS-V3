import { ActionIcon, Box, Group, Popover, Stack, Text, ThemeIcon, Tooltip, UnstyledButton } from '@mantine/core';
import { IconLayoutGrid } from '@tabler/icons-react';
import { PORTAVERSE_APPS } from '@/layouts/navConfig';

// Pemilih aplikasi "Portaverse Apps" seperti di Portaverse Performance.
export default function AppsPopover() {
  return (
    <Popover position="bottom-end" width={380} shadow="md" radius="md">
      <Popover.Target>
        <Tooltip label="Portaverse Apps" withArrow>
          <ActionIcon size={40} radius="md" variant="subtle" color="gray" aria-label="Portaverse Apps">
            <IconLayoutGrid size={20} />
          </ActionIcon>
        </Tooltip>
      </Popover.Target>
      <Popover.Dropdown p={8}>
        <Text weight={600} size="sm" px={10} pt={6} pb={8}>
          Portaverse Apps
        </Text>
        <Stack spacing={2}>
          {PORTAVERSE_APPS.map((app) => {
            const Icon = app.icon;
            return (
              <UnstyledButton
                key={app.name}
                sx={(t) => ({
                  padding: '10px 10px',
                  borderRadius: 10,
                  background: app.active ? t.colors.gray[0] : 'transparent',
                  '&:hover': { background: t.colors.gray[0] },
                })}
              >
                <Group noWrap spacing={12}>
                  <ThemeIcon
                    size={40}
                    radius="md"
                    variant={app.active ? 'filled' : 'default'}
                    color="pelindo"
                  >
                    <Icon size={20} />
                  </ThemeIcon>
                  <Box sx={{ minWidth: 0 }}>
                    <Text weight={600} size="sm">
                      {app.name}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {app.description}
                    </Text>
                  </Box>
                </Group>
              </UnstyledButton>
            );
          })}
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}
