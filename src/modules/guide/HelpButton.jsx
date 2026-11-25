// Tombol (?): tanya jawab singkat di panel samping, tanpa meninggalkan halaman.
// Dari menu akun (ponsel) dibuka lewat event window 'bantuan'.
import { useEffect, useState } from 'react';
import { Accordion, ActionIcon, Anchor, Badge, Box, Button, Chip, Drawer, Group, ScrollArea, Text, TextInput, Tooltip } from '@mantine/core';
import { IconArrowRight, IconBook, IconHelpCircle, IconSearch } from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { faqFor } from './faqContent';
import { guideLink, guideTopic } from './guideLink';

export const openHelp = () => window.dispatchEvent(new Event('bantuan'));

const HERE = 'Halaman ini';

export default function HelpButton({ role }) {
  const [opened, setOpened] = useState(false);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [open, setOpen] = useState(null);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => {
    const show = () => setOpened(true);
    window.addEventListener('bantuan', show);
    return () => window.removeEventListener('bantuan', show);
  }, []);
  const groups = opened ? faqFor(role) : [];
  const all = groups.flatMap((g) => g.items.map((x) => ({ ...x, group: g.name })));
  const topic = opened ? guideTopic(role, pathname) : null;
  const here = topic ? all.filter((x) => x.topic === topic) : [];
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  // Pencarian selalu mencakup semua kategori; tanpa pencarian, bawaannya halaman ini.
  const picked = cat || (here.length ? HERE : groups[0]?.name);
  const list = words.length ? all.filter((x) => words.every((w) => `${x.q} ${x.a}`.toLowerCase().includes(w))) : picked === HERE ? here : all.filter((x) => x.group === picked);
  const close = () => {
    setOpened(false);
    setQ('');
    setCat('');
    setOpen(null);
  };
  return (
    <>
      <Tooltip label="Tanya jawab" withArrow>
        <ActionIcon size={40} radius="md" variant="subtle" color="gray" aria-label="Tanya jawab" onClick={() => setOpened(true)} sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
          <IconHelpCircle size={20} />
        </ActionIcon>
      </Tooltip>
      <Drawer opened={opened} onClose={close} position="right" size={520} padding="lg" title={<Text weight={700} size="lg">Ada yang bisa dibantu?</Text>} closeButtonLabel="Tutup tanya jawab" styles={{ drawer: { display: 'flex', flexDirection: 'column', maxWidth: '100vw' }, body: { flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' } }}>
        <TextInput data-autofocus icon={<IconSearch size={18} />} size="md" placeholder="Cari pertanyaan, mis. wallet, sertifikat" aria-label="Cari pertanyaan" value={q} onChange={(e) => { setQ(e.currentTarget.value); setOpen(null); }} />
        {!words.length && (
          <Chip.Group value={picked} onChange={(v) => { setCat(v); setOpen(null); }} mt="md" spacing={6}>
            {[...(here.length ? [HERE] : []), ...groups.map((g) => g.name)].map((n) => (
              <Chip key={n} value={n} size="sm">
                {n}
              </Chip>
            ))}
          </Chip.Group>
        )}
        <Text size="sm" color="dimmed" mt="md" mb="xs">
          {words.length ? `${list.length} jawaban ditemukan` : `${list.length} pertanyaan`}
        </Text>
        <ScrollArea sx={{ flex: 1, minHeight: 0 }} offsetScrollbars>
          <Accordion variant="separated" value={open} onChange={setOpen}>
            {list.map((x) => (
              <Accordion.Item key={x.group + x.q} value={x.group + x.q}>
                <Accordion.Control>
                  <Text size="sm" weight={600}>
                    {x.q}
                  </Text>
                  {words.length > 0 && (
                    <Badge size="xs" variant="light" mt={4} sx={{ textTransform: 'none' }}>
                      {x.group}
                    </Badge>
                  )}
                </Accordion.Control>
                <Accordion.Panel>
                  <Text size="sm">{x.a}</Text>
                  <Group spacing="sm" mt="sm">
                    {x.page && (
                      <Button size="xs" variant="light" rightIcon={<IconArrowRight size={14} />} onClick={() => { close(); navigate(x.page); }}>
                        Buka halaman
                      </Button>
                    )}
                    {x.topic && (
                      <Anchor size="sm" href={`/panduan?peran=${role}&topik=${x.topic}`} target="_blank">
                        Baca panduan lengkap
                      </Anchor>
                    )}
                  </Group>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
          {!list.length && (
            <Text size="sm" color="dimmed" align="center" mt="xl">
              Tidak ada jawaban yang cocok. Coba kata lain atau buka Panduan.
            </Text>
          )}
        </ScrollArea>
        <Box pt="md" sx={{ borderTop: '1px solid #E4E8EE' }}>
          <Button fullWidth component="a" href={guideLink(role, pathname)} target="_blank" variant="default" leftIcon={<IconBook size={16} />}>
            Buka Panduan lengkap
          </Button>
        </Box>
      </Drawer>
    </>
  );
}
