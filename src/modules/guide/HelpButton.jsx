// Tombol (?): menu Bantuan. Tanya jawab terbuka di panel samping, tanpa meninggalkan halaman.
// Dari menu akun (ponsel) dibuka lewat event window 'bantuan'.
import { useEffect, useState } from 'react';
import { Accordion, ActionIcon, Anchor, Badge, Box, Button, Chip, Drawer, Group, Menu, ScrollArea, Text, TextInput } from '@mantine/core';
import { IconArrowRight, IconBook, IconHelpCircle, IconInbox, IconMessageQuestion, IconPhone, IconSearch, IconTicket } from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCurrentUser, useTickets } from '@/data/hooks';
import { isAdminRole, isPusatRole, entityName } from '@/data/rules';
import { faqGroups } from './resolve';
import { guideLink, guideTopic } from './guideLink';

export const openHelp = () => window.dispatchEvent(new Event('bantuan'));

export const helpBase = (role) => ({ vendor: '/vendor', subcon: '/subcon', trainer: '/trainer', crpu: '/crpu', entitas: '/crpu', superadmin: '/crpu' })[role] || '/belajar';
// Nomor helpdesk resmi, sama dengan menu bantuan Portaverse.
const WHATSAPP = 'https://api.whatsapp.com/send/?phone=%2B628113117698';

const HERE = 'Halaman ini';

const Entry = ({ icon: Icon, title, desc, badge, ...rest }) => (
  <Menu.Item icon={<Icon size={20} />} rightSection={badge ? <Badge color="red" variant="light">{badge}</Badge> : null} py="sm" {...rest}>
    <Text weight={700} size="sm">
      {title}
    </Text>
    <Text size="xs" color="dimmed">
      {desc}
    </Text>
  </Menu.Item>
);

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
  const user = useCurrentUser();
  const admin = isAdminRole(role);
  const tickets = useTickets(admin);
  const waiting = (tickets.data?.list || []).filter((t) => t.status === 'SUBMITTED').length;
  const groups = opened ? faqGroups(role) : [];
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
      <Menu position="bottom-end" width={320} shadow="md">
        <Menu.Target>
          <ActionIcon size={40} radius="md" variant="subtle" color="gray" aria-label="Bantuan" title="Bantuan" sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
            <IconHelpCircle size={20} />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          <Entry icon={IconMessageQuestion} title="Tanya Jawab" desc="Jawaban singkat untuk halaman ini" onClick={() => setOpened(true)} />
          <Entry icon={IconTicket} title="Submit Ticket" desc="Pertanyaan, kendala, dan koreksi data, bisa dilacak" onClick={() => navigate(`${helpBase(role)}/tiket`)} />
          {admin && <Entry icon={IconInbox} title="Kelola Tiket" desc={isPusatRole(role) ? 'Semua company' : `${entityName(user?.entityId)} dan turunannya`} badge={waiting} onClick={() => navigate('/crpu/tanya-jawab?tab=tiket')} />}
          <Menu.Divider />
          <Entry icon={IconPhone} title="WhatsApp Helpdesk" desc="Kendala login/akses atau IT umum" component="a" href={WHATSAPP} target="_blank" rel="noreferrer" />
        </Menu.Dropdown>
      </Menu>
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
              <Accordion.Item key={x.group + x.id} value={x.group + x.id}>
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
                  <Text size="sm" sx={{ whiteSpace: 'pre-wrap' }}>{x.a}</Text>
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
              Tidak ada jawaban yang cocok. Coba kata lain, buka Panduan, atau kirim tiket.
            </Text>
          )}
        </ScrollArea>
        <Box pt="md" sx={{ borderTop: '1px solid #E4E8EE' }}>
          <Button fullWidth component="a" href={guideLink(role, pathname)} target="_blank" variant="default" leftIcon={<IconBook size={16} />}>
            Buka Panduan lengkap
          </Button>
          <Button fullWidth mt="xs" leftIcon={<IconTicket size={16} />} onClick={() => { const title = q; close(); navigate(`${helpBase(role)}/tiket`, { state: { title, from: pathname } }); }}>
            Belum terjawab? Submit Ticket
          </Button>
        </Box>
      </Drawer>
    </>
  );
}
