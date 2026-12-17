// Dialog kartu modul di Beranda Portaverse: daftar menu modul (seperti Portaverse) dan
// tombol masuk. Menu LMS membuka halaman prototype; menu modul lain belum ada di sini.
import { Badge, Box, Button, Group, Modal, SimpleGrid, Stack, Text, UnstyledButton } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconArrowRight } from '@tabler/icons-react';
import { ModuleArt } from './art';
import { menusFor } from './moduleMenus';

function MenuCard({ it, color, onClick }) {
  const Icon = it.icon;
  return (
    <UnstyledButton
      onClick={onClick}
      aria-label={`Buka ${it.title}`}
      sx={(t) => ({
        display: 'flex',
        gap: 14,
        alignItems: 'flex-start',
        padding: '16px 18px',
        borderRadius: 14,
        border: '1px solid #E4E8EE',
        background: '#fff',
        transition: 'border-color 140ms, box-shadow 140ms',
        '&:hover, &:focus-visible': { borderColor: t.colors.pelindo[6], boxShadow: `0 0 0 1px ${t.colors.pelindo[6]}` },
      })}
    >
      <Box sx={{ color, flexShrink: 0, paddingTop: 2 }}>
        <Icon size={30} stroke={1.6} />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Group spacing={6} noWrap={false}>
          <Text weight={700} size="sm" sx={{ lineHeight: 1.3 }}>
            {it.title}
          </Text>
          {it.admin && (
            <Badge size="xs" color="orange" variant="light">
              Khusus admin
            </Badge>
          )}
        </Group>
        {it.description && (
          <Text size="xs" color="dimmed" mt={4} sx={{ lineHeight: 1.5 }}>
            {it.description}
          </Text>
        )}
      </Box>
    </UnstyledButton>
  );
}

// m: modul (dengan `target` bila dibuka dari tautan tertentu); onGo(to): buka halaman LMS;
// onMissing(text): beri tahu bahwa tujuan itu ada di modul yang belum dibangun.
export default function ModuleMenuModal({ m, role, onClose, onGo, onMissing }) {
  const phone = useMediaQuery('(max-width: 600px)');
  const menus = m && !m.target ? menusFor(m.key, role) : [];
  const go = (it) => {
    onClose();
    if (it.to) onGo(it.to);
    else onMissing(it.title);
  };
  const enter = () => {
    onClose();
    if (m.to) onGo(m.to);
    else onMissing(m.target || `modul ${m.code}`);
  };

  let intro = `Di Portaverse, kartu ini langsung membuka modul ${m?.code}.`;
  if (m?.target) intro = `Di Portaverse, ${m.target} dibuka di modul ${m.code}.`;
  else if (menus.length) intro = `Pilih menu di bawah atau langsung masuk ke modul ${m?.code}.`;

  return (
    <Modal opened={!!m} onClose={onClose} centered radius="lg" withCloseButton={false} size={menus.length ? 880 : 420} padding={phone ? 'md' : 'xl'}>
      {m && (
        <Stack spacing="lg">
          <Stack align="center" spacing="sm" sx={{ textAlign: 'center' }}>
            <Box sx={{ width: 80, height: 80, borderRadius: 22, background: m.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ModuleArt m={m} size={60} />
            </Box>
            <Text weight={700} size="lg">
              {m.code} — {m.name}
            </Text>
            <Text size="sm" color="dimmed">
              {intro}
              {!m.to && ' Prototype ini baru berisi modul Learning (LMS).'}
            </Text>
          </Stack>

          {menus.length > 0 && (
            <Box sx={{ maxHeight: '52vh', overflowY: 'auto', overscrollBehavior: 'contain', padding: 2, margin: -2 }}>
              <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 680, cols: 1 }]}>
                {menus.map((it) => (
                  <MenuCard key={it.title} it={it} color={m.color} onClick={() => go(it)} />
                ))}
              </SimpleGrid>
            </Box>
          )}

          <Group position="center">
            <Button variant="default" onClick={onClose}>
              Tutup
            </Button>
            <Button rightIcon={<IconArrowRight size={16} />} sx={{ background: m.color, '&:hover': { background: m.color, filter: 'brightness(0.92)' } }} onClick={enter}>
              Buka {m.code}
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
