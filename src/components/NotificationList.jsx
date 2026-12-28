// Isi notifikasi: kategori, filter status, pilih banyak, dan aksi per baris.
// Dipakai panel lonceng dan halaman Notifikasi.
import { useRef, useState } from 'react';
import { ActionIcon, Badge, Box, Button, Checkbox, Group, Menu, Select, Text, Tooltip } from '@mantine/core';
import { IconChevronDown, IconChevronLeft, IconChevronRight, IconClock, IconMail, IconMailOpened, IconPin, IconPinnedOff, IconTrash } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAcceptPartnerInvitation, useNotifications, useUpdateNotifications } from '@/data/hooks';
import { NOTIF_CATEGORIES } from '@/data/notify';
import { formatDateTime } from '@/data/format';

const STATUS = [
  { value: 'all', label: 'Semua status' },
  { value: 'unread', label: 'Belum dibaca' },
  { value: 'read', label: 'Telah dibaca' },
];

function Chips({ items, value, onChange }) {
  const ref = useRef(null);
  const move = (d) => ref.current?.scrollBy({ left: d * 160, behavior: 'smooth' });
  return (
    <Group spacing={6} noWrap px="sm" py={10} sx={{ borderBottom: '1px solid #E4E8EE' }}>
      <ActionIcon radius="xl" variant="default" onClick={() => move(-1)} aria-label="Geser kategori ke kiri">
        <IconChevronLeft size={16} />
      </ActionIcon>
      <Box ref={ref} sx={{ display: 'flex', gap: 8, overflowX: 'auto', flexGrow: '1 !important', minWidth: 0, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
        {items.map((c) => (
          <Button
            key={c.value}
            size="xs"
            variant={value === c.value ? 'light' : 'default'}
            aria-pressed={value === c.value}
            onClick={() => onChange(c.value)}
            sx={(t) => ({ flexShrink: 0, borderColor: value === c.value ? t.colors.pelindo[7] : undefined })}
            rightIcon={
              c.unread ? (
                <Badge size="xs" color="red" variant="filled">
                  {c.unread > 99 ? '99+' : c.unread}
                </Badge>
              ) : null
            }
          >
            {c.label}
          </Button>
        ))}
      </Box>
      <ActionIcon radius="xl" variant="default" onClick={() => move(1)} aria-label="Geser kategori ke kanan">
        <IconChevronRight size={16} />
      </ActionIcon>
    </Group>
  );
}

const INVITE_NOTE = { ACCEPTED: 'Sudah diterima', CANCELLED: 'Undangan dibatalkan', EXPIRED: 'Undangan kedaluwarsa' };

function Row({ n, checked, onCheck, onOpen, onUpdate }) {
  const accept = useAcceptPartnerInvitation();
  const act = (label, Icon, patch) => (
    <Tooltip label={label} withArrow withinPortal zIndex={500}>
      <ActionIcon size={28} onClick={() => onUpdate([n.id], patch)} aria-label={`${label}: ${n.subject}`}>
        <Icon size={16} />
      </ActionIcon>
    </Tooltip>
  );
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 10,
        padding: '12px 14px',
        borderBottom: '1px solid #EEF1F5',
        background: n.read ? '#fff' : '#F3F8FD',
        '&:hover': { background: '#F2F4F7' },
        // Aksi muncul saat disorot; di layar sentuh selalu tampil.
        '& .nt-actions': { opacity: 0 },
        '&:hover .nt-actions, &:focus-within .nt-actions': { opacity: 1 },
        '@media (hover: none)': { '& .nt-actions': { opacity: 1 } },
      }}
    >
      <Checkbox size="xs" mt={3} checked={checked} onChange={onCheck} aria-label={`Pilih ${n.subject}`} />
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Group position="apart" noWrap spacing={6}>
          <Text size="sm" weight={700} color="pelindo.7">
            {NOTIF_CATEGORIES[n.category]}
            {n.reminder && (
              <Badge size="xs" ml={6} color="orange" variant="light" sx={{ textTransform: 'none' }}>
                Pengingat
              </Badge>
            )}
          </Text>
          <Group spacing={2} noWrap>
            <Group spacing={0} noWrap className="nt-actions">
              {n.read ? act('Tandai belum dibaca', IconMail, { read: false }) : act('Tandai dibaca', IconMailOpened, { read: true })}
              {act('Hapus', IconTrash, { deleted: true })}
              {!n.pinned && act('Sematkan', IconPin, { pinned: true })}
            </Group>
            {n.pinned && act('Lepas sematan', IconPinnedOff, { pinned: false })}
            <Box sx={{ width: 8, height: 8, borderRadius: 8, background: n.read ? 'transparent' : '#0B5FA5' }} />
          </Group>
        </Group>
        <Box
          component="button"
          type="button"
          onClick={() => onOpen(n)}
          sx={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%', '&:focus-visible': { outline: '2px solid #3D8BD0', borderRadius: 4 } }}
        >
          <Text size="sm" weight={n.read ? 400 : 600}>
            {n.title}
          </Text>
          <Text size="sm" lineClamp={2}>
            {n.subject}
          </Text>
          {n.reason && (
            <Text size="xs" mt={2} lineClamp={2}>
              {n.approved ? 'Catatan' : 'Alasan'}: {n.reason}
            </Text>
          )}
          <Group spacing={4} mt={4} noWrap>
            <IconClock size={13} color="#98A2B3" />
            <Text size="xs" color="dimmed" lineClamp={1}>
              {formatDateTime(n.at)}
              {n.from ? ` · ${n.from}` : ''}
            </Text>
          </Group>
        </Box>
        {n.invite === 'OPEN' && (
          <Button size="xs" mt={8} loading={accept.isLoading} onClick={() => accept.mutate({ id: n.inviteId }, { onSuccess: () => !n.read && onUpdate([n.id], { read: true }) })}>
            Terima
          </Button>
        )}
        {INVITE_NOTE[n.invite] && (
          <Text size="xs" color="dimmed" mt={4}>
            {INVITE_NOTE[n.invite]}
          </Text>
        )}
      </Box>
    </Box>
  );
}

export function useNotifFilter() {
  const [cat, setCat] = useState('ALL');
  const [status, setStatus] = useState('all');
  return { cat, setCat, status, setStatus };
}

export default function NotificationList({ onNavigate, maxHeight, limit, filter }) {
  const navigate = useNavigate();
  const { data = [] } = useNotifications();
  const update = useUpdateNotifications();
  // Halaman Notifikasi memegang filternya supaya counter dan grafik ikut mengatur.
  const own = useNotifFilter();
  const { cat, setCat, status, setStatus } = filter || own;
  const [picked, setPicked] = useState([]);
  const unread = (list) => list.filter((n) => !n.read).length;
  // Hanya kategori yang ada isinya untuk pengguna ini.
  const cats = [
    { value: 'ALL', label: 'Semua', unread: unread(data) },
    ...(data.some((n) => n.reminder) ? [{ value: 'REMINDER', label: 'Pengingat', unread: unread(data.filter((n) => n.reminder)) }] : []),
    ...Object.entries(NOTIF_CATEGORIES)
      .map(([value, label]) => ({ value, label, list: data.filter((n) => n.category === value) }))
      .filter((c) => c.list.length)
      .map(({ list, ...c }) => ({ ...c, unread: unread(list) })),
  ];
  const active = cats.some((c) => c.value === cat) ? cat : 'ALL';
  const rows = data.filter((n) => (active === 'ALL' || (active === 'REMINDER' ? n.reminder : n.category === active)) && (status === 'all' || (status === 'read') === n.read));
  const shown = limit ? rows.slice(0, limit) : rows;
  const ids = picked.filter((id) => shown.some((n) => n.id === id));
  const all = shown.length > 0 && ids.length === shown.length;
  const run = (list, patch) => update.mutate({ ids: list, patch }, { onSuccess: () => setPicked([]) });
  const open = (n) => {
    if (!n.read) update.mutate({ ids: [n.id], patch: { read: true } });
    onNavigate?.();
    navigate(n.link);
  };
  return (
    <>
      <Chips
        items={cats}
        value={active}
        onChange={(v) => {
          setCat(v);
          setPicked([]);
        }}
      />
      <Group position="apart" px="sm" py={8} noWrap spacing="xs" sx={{ borderBottom: '1px solid #E4E8EE' }}>
        <Group spacing={6} noWrap>
          <Checkbox size="xs" checked={all} indeterminate={ids.length > 0 && !all} disabled={!shown.length} onChange={() => setPicked(all ? [] : shown.map((n) => n.id))} aria-label="Pilih semua" />
          {/* Tanpa portal: klik di portal dianggap di luar panel dan menutupnya. */}
          <Menu position="bottom-start" withinPortal={false} zIndex={500}>
            <Menu.Target>
              <Button size="xs" variant="subtle" color="gray" compact rightIcon={<IconChevronDown size={14} />} disabled={!ids.length}>
                {ids.length ? `${ids.length} dipilih` : 'Pilih semua'}
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item icon={<IconMailOpened size={14} />} onClick={() => run(ids, { read: true })}>
                Tandai dibaca
              </Menu.Item>
              <Menu.Item icon={<IconMail size={14} />} onClick={() => run(ids, { read: false })}>
                Tandai belum dibaca
              </Menu.Item>
              <Menu.Item icon={<IconTrash size={14} />} color="red" onClick={() => run(ids, { deleted: true })}>
                Hapus
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
        <Select size="xs" data={STATUS} value={status} onChange={(v) => setStatus(v || 'all')} aria-label="Status notifikasi" withinPortal={false} zIndex={500} sx={{ width: 150 }} />
      </Group>
      <Box sx={{ maxHeight, overflowY: maxHeight ? 'auto' : undefined }}>
        {shown.map((n) => (
          <Row key={n.id} n={n} checked={ids.includes(n.id)} onCheck={() => setPicked((p) => (p.includes(n.id) ? p.filter((x) => x !== n.id) : [...p, n.id]))} onOpen={open} onUpdate={run} />
        ))}
        {!shown.length && (
          <Text size="sm" color="dimmed" align="center" py="xl">
            {data.length ? 'Tidak ada notifikasi yang cocok.' : 'Belum ada notifikasi.'}
          </Text>
        )}
      </Box>
    </>
  );
}
