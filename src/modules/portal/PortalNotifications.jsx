// Pemberitahuan Beranda Portaverse untuk semua modul. Data LMS asli digabung dengan
// contoh untuk modul lain (belum ada di prototype, ditandai "Contoh"). Kartu di bagian
// atas menampilkan 4 teratas; panel samping berisi semuanya dengan filter dan aksi.
import { useState } from 'react';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Checkbox,
  Drawer,
  Group,
  Indicator,
  Paper,
  SegmentedControl,
  Stack,
  Text,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconArrowRight, IconBell, IconChecks, IconMail, IconMailOpened, IconTrash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNotifications, useUpdateNotifications } from '@/data/hooks';
import { NOTIF_CATEGORIES } from '@/data/notify';
import { formatDate } from '@/data/format';
import { MODULES, moduleOf } from './modules';

const SAMPLE_KEY = 'portal-notif-sample';
const isSample = (id) => String(id).startsWith('smp-');

function samples() {
  const ago = (h) => dayjs().subtract(h, 'hour').toISOString();
  return [
    { id: 'smp-pms-kpi', module: 'pms', area: 'Kinerja', title: 'Batas pengisian KPI TW 04 tinggal 3 hari', subject: 'Isi realisasi KPI triwulan 4 sebelum batas waktu', at: ago(2), action: true },
    { id: 'smp-kms-artikel', module: 'kms', area: 'Pengetahuan', title: 'Artikel Anda disetujui', subject: 'Prosedur Bongkar Muat Peti Kemas', at: ago(5) },
    { id: 'smp-pms-eval', module: 'pms', area: 'Evaluasi tahunan', title: 'Laporan evaluasi tahunan 2026 tersedia', subject: 'Lihat hasil akhir evaluasi Anda', at: ago(26) },
    { id: 'smp-tms-aspirasi', module: 'tms', area: 'Aspirasi karier', title: 'Perbarui aspirasi karier Anda', subject: 'Periode pengisian semester 2 segera ditutup', at: ago(30), action: true },
    { id: 'smp-ims-ide', module: 'ims', area: 'Inovasi', title: 'Ide Anda masuk tahap penilaian', subject: 'Digitalisasi Antrean Truk Peti Kemas', at: ago(50) },
    { id: 'smp-cms-survei', module: 'cms', area: 'Budaya', title: 'Survei budaya AKHLAK 2026 dibuka', subject: 'Isi survei sebelum akhir tahun', at: ago(72), action: true },
    { id: 'smp-em-data', module: 'em', area: 'Data pegawai', title: 'Lengkapi data keluarga', subject: 'Dibutuhkan untuk pembaruan data kepesertaan BPJS', at: ago(96), action: true },
  ];
}

function loadSampleState() {
  try {
    return JSON.parse(localStorage.getItem(SAMPLE_KEY)) || {};
  } catch {
    return {};
  }
}

export function timeAgo(value) {
  const m = dayjs().diff(dayjs(value), 'minute');
  if (m < 1) return 'Baru saja';
  if (m < 60) return `${m} menit lalu`;
  if (m < 60 * 24) return `${Math.floor(m / 60)} jam lalu`;
  if (m < 60 * 24 * 7) return `${Math.floor(m / 60 / 24)} hari lalu`;
  return formatDate(value);
}

// Dipanggil sekali di Beranda lalu diteruskan ke kartu, panel, dan lonceng supaya
// status baca contoh tetap sama di ketiganya.
export function usePortalNotifs() {
  const { data = [], isLoading } = useNotifications();
  const update = useUpdateNotifications();
  const [base] = useState(samples);
  const [state, setState] = useState(loadSampleState);

  const lms = data.map((n) => ({
    id: n.id,
    module: 'lms',
    area: NOTIF_CATEGORIES[n.category] || 'Info',
    title: n.title,
    subject: n.subject,
    at: n.at,
    read: n.read,
    action: !!n.reminder,
    link: n.link,
  }));
  const extra = base.filter((n) => !state[n.id]?.deleted).map((n) => ({ ...n, read: !!state[n.id]?.read, sample: true }));
  const items = [...lms, ...extra].sort((a, b) => dayjs(b.at).valueOf() - dayjs(a.at).valueOf());

  const patch = (ids, p) => {
    const real = ids.filter((id) => !isSample(id));
    if (real.length) update.mutate({ ids: real, patch: p });
    const smp = ids.filter(isSample);
    if (smp.length) {
      const next = { ...state };
      smp.forEach((id) => {
        next[id] = { ...next[id], ...p };
      });
      setState(next);
      localStorage.setItem(SAMPLE_KEY, JSON.stringify(next));
    }
  };

  return { items, isLoading, unread: items.filter((n) => !n.read).length, patch, busy: update.isLoading };
}

function ModuleIcon({ m, size = 36 }) {
  const Icon = m.icon;
  return (
    <Box sx={{ width: size, height: size, borderRadius: size / 2, background: m.bg, color: m.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <Icon size={size / 2} />
    </Box>
  );
}

function Chip({ on, onClick, children, count }) {
  return (
    <UnstyledButton
      onClick={onClick}
      aria-pressed={on}
      sx={(t) => ({
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        padding: '5px 12px',
        borderRadius: 999,
        fontSize: 13,
        fontWeight: 600,
        background: on ? t.colors.pelindo[7] : t.colors.gray[1],
        color: on ? '#fff' : t.colors.gray[7],
        '&:hover': { background: on ? t.colors.pelindo[7] : t.colors.gray[2] },
      })}
    >
      {children}
      {count > 0 && (
        <Box component="span" sx={{ fontSize: 11, opacity: on ? 0.9 : 0.7 }}>
          {count}
        </Box>
      )}
    </UnstyledButton>
  );
}

// Filter per modul; hanya modul yang punya pemberitahuan. Angka = belum dibaca.
function ModuleChips({ items, value, onChange }) {
  const unreadOf = (list) => list.filter((n) => !n.read).length;
  const mods = MODULES.map((m) => ({ m, list: items.filter((n) => n.module === m.key) })).filter((x) => x.list.length);
  return (
    <Box sx={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2, scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}>
      <Chip on={value === 'ALL'} onClick={() => onChange('ALL')} count={unreadOf(items)}>
        Semua
      </Chip>
      {mods.map(({ m, list }) => (
        <Chip key={m.key} on={value === m.key} onClick={() => onChange(m.key)} count={unreadOf(list)}>
          {m.code}
        </Chip>
      ))}
    </Box>
  );
}

// dense: dua baris (judul; modul · bidang · isi) untuk kartu ringkas di Beranda.
function NotifRow({ n, onOpen, selectable, checked, onCheck, onPatch, dense }) {
  const m = moduleOf(n.module);
  const act = (label, Icon, p) => (
    <Tooltip label={label} withArrow withinPortal zIndex={500}>
      <ActionIcon size={26} onClick={() => onPatch([n.id], p)} aria-label={`${label}: ${n.title}`}>
        <Icon size={15} />
      </ActionIcon>
    </Tooltip>
  );
  return (
    <Box
      sx={(t) => ({
        display: 'flex',
        gap: 12,
        alignItems: 'flex-start',
        padding: dense ? '7px 8px' : '10px 8px',
        borderRadius: 12,
        background: n.read ? 'transparent' : '#F5F9FD',
        '&:hover': { background: t.colors.gray[0] },
        '& .row-actions': { opacity: 0 },
        '&:hover .row-actions, &:focus-within .row-actions': { opacity: 1 },
        '@media (hover: none)': { '& .row-actions': { opacity: 1 } },
      })}
    >
      {selectable && <Checkbox size="xs" mt={10} checked={checked} onChange={onCheck} aria-label={`Pilih ${n.title}`} />}
      <ModuleIcon m={m} size={dense ? 32 : 36} />
      {dense ? (
        <UnstyledButton onClick={() => onOpen(n)} sx={{ flex: 1, minWidth: 0 }}>
          <Group spacing={6} noWrap>
            <Text size="sm" weight={n.read ? 500 : 700} lineClamp={1}>
              {n.title}
            </Text>
            {n.action && !n.read && (
              <Badge size="xs" color="orange" variant="light" sx={{ textTransform: 'none', flexShrink: 0, '@media (max-width: 600px)': { display: 'none' } }}>
                Perlu tindakan
              </Badge>
            )}
          </Group>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {/* Di ponsel label "Perlu tindakan" pindah ke baris kedua supaya judul tidak terpotong. */}
            {n.action && !n.read && (
              <Text component="span" weight={600} color="orange.7" sx={{ '@media (min-width: 601px)': { display: 'none' } }}>
                Perlu tindakan ·{' '}
              </Text>
            )}
            <Text component="span" weight={700} sx={{ color: m.color }}>
              {m.code}
            </Text>
            {` · ${n.area} · ${n.subject}`}
            {n.sample ? ' (contoh)' : ''}
          </Text>
        </UnstyledButton>
      ) : (
      <UnstyledButton onClick={() => onOpen(n)} sx={{ flex: 1, minWidth: 0 }}>
        <Group spacing={6} noWrap>
          <Text size="xs" weight={700} sx={{ color: m.color, flexShrink: 0 }}>
            {m.code}
          </Text>
          <Text size="xs" color="dimmed" lineClamp={1}>
            · {n.area}
          </Text>
          {n.action && (
            <Badge size="xs" color="orange" variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
              Perlu tindakan
            </Badge>
          )}
          {n.sample && (
            <Tooltip label="Data contoh: modul ini belum ada di prototype" withArrow withinPortal zIndex={500}>
              <Badge size="xs" color="gray" variant="outline" sx={{ textTransform: 'none', flexShrink: 0 }}>
                Contoh
              </Badge>
            </Tooltip>
          )}
        </Group>
        <Text size="sm" weight={n.read ? 500 : 700} lineClamp={1} mt={2}>
          {n.title}
        </Text>
        <Text size="xs" color="dimmed" lineClamp={1}>
          {n.subject}
        </Text>
      </UnstyledButton>
      )}
      <Stack spacing={6} align="flex-end" sx={{ flexShrink: 0 }}>
        <Text size={11} color="dimmed">
          {timeAgo(n.at)}
        </Text>
        {onPatch && (
          <Group spacing={0} noWrap className="row-actions">
            {n.read ? act('Tandai belum dibaca', IconMail, { read: false }) : act('Tandai dibaca', IconMailOpened, { read: true })}
            {act('Hapus', IconTrash, { deleted: true })}
          </Group>
        )}
        {!n.read && <Box aria-label="Belum dibaca" sx={(t) => ({ width: 8, height: 8, borderRadius: 4, background: t.colors.pelindo[6] })} />}
      </Stack>
    </Box>
  );
}

function ReadAll({ notifs, ids }) {
  if (!ids.length) return null;
  return (
    <UnstyledButton
      onClick={() => notifs.patch(ids, { read: true })}
      disabled={notifs.busy}
      sx={(t) => ({ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, color: t.colors.pelindo[7], '&:hover': { textDecoration: 'underline' } })}
    >
      <IconChecks size={14} />
      Tandai semua dibaca
    </UnstyledButton>
  );
}

const byModule = (items, mod) => (mod === 'ALL' ? items : items.filter((n) => n.module === mod));

// Kartu ringkas di bagian atas Beranda: 3 teratas, yang perlu tindakan dan belum
// dibaca lebih dulu. Daftar lengkap dan aksi ada di panel samping.
export function NotifCard({ notifs, onOpen, onSeeAll }) {
  const [mod, setMod] = useState('ALL');
  const list = byModule(notifs.items, mod);
  const rank = (n) => (!n.read && n.action ? 0 : !n.read ? 1 : 2);
  const rows = [...list].sort((a, b) => rank(a) - rank(b)).slice(0, 3);
  const unreadIds = notifs.items.filter((n) => !n.read).map((n) => n.id);
  const more = list.length - rows.length;

  return (
    <Paper
      p="md"
      style={{ borderRadius: 20, display: 'flex', flexDirection: 'column', boxShadow: '0 12px 32px rgba(6,58,102,0.18)' }}
    >
      <Group position="apart" noWrap spacing="xs">
        <Group spacing={8} noWrap sx={{ minWidth: 0 }}>
          <ThemeIcon size={30} radius="md" variant="light">
            <IconBell size={18} />
          </ThemeIcon>
          <Text weight={700}>Pemberitahuan</Text>
          {notifs.unread > 0 && (
            <Badge color="red" variant="filled" size="sm" sx={{ flexShrink: 0, textTransform: 'none' }}>
              {notifs.unread}
              <Box component="span" sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
                {' '}baru
              </Box>
            </Badge>
          )}
        </Group>
        <Group spacing={2} noWrap>
          {unreadIds.length > 0 && (
            <Tooltip label="Tandai semua dibaca" withArrow>
              <ActionIcon
                variant="subtle"
                color="pelindo"
                onClick={() => notifs.patch(unreadIds, { read: true })}
                disabled={notifs.busy}
                aria-label="Tandai semua dibaca"
                // Di ponsel cukup lewat panel "Lihat semua", supaya judul tidak sesak.
                sx={{ '@media (max-width: 600px)': { display: 'none' } }}
              >
                <IconChecks size={18} />
              </ActionIcon>
            </Tooltip>
          )}
          <Button variant="subtle" size="xs" compact rightIcon={<IconArrowRight size={14} />} onClick={onSeeAll}>
            Lihat semua
          </Button>
        </Group>
      </Group>

      <Box mt="sm">
        <ModuleChips items={notifs.items} value={mod} onChange={setMod} />
      </Box>

      <Stack spacing={0} mt={6} mx={-8}>
        {rows.map((n) => (
          <NotifRow key={n.id} n={n} onOpen={onOpen} dense />
        ))}
        {!notifs.isLoading && !rows.length && (
          <Text size="sm" color="dimmed" align="center" py="md">
            Belum ada pemberitahuan.
          </Text>
        )}
      </Stack>
      {more > 0 && (
        <UnstyledButton onClick={onSeeAll} mt={4} sx={(t) => ({ fontSize: 12, fontWeight: 600, color: t.colors.pelindo[7], alignSelf: 'flex-start', '&:hover': { textDecoration: 'underline' } })}>
          +{more} pemberitahuan lain
        </UnstyledButton>
      )}
    </Paper>
  );
}

const STATUS = [
  { value: 'all', label: 'Semua' },
  { value: 'unread', label: 'Belum dibaca' },
  { value: 'action', label: 'Perlu tindakan' },
];

// Panel samping "Lihat semua": filter modul dan status, pilih banyak, aksi per baris.
export function NotifDrawer({ opened, onClose, notifs, onOpen }) {
  const phone = useMediaQuery('(max-width: 600px)');
  const [mod, setMod] = useState('ALL');
  const [status, setStatus] = useState('all');
  const [picked, setPicked] = useState([]);

  const list = byModule(notifs.items, mod).filter((n) => status === 'all' || (status === 'unread' ? !n.read : n.action));
  const ids = picked.filter((id) => list.some((n) => n.id === id));
  const all = list.length > 0 && ids.length === list.length;
  const run = (p) => {
    notifs.patch(ids, p);
    setPicked([]);
  };
  const toggle = (id) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  return (
    <Drawer
      opened={opened}
      onClose={onClose}
      position="right"
      size={phone ? '100%' : 480}
      padding={0}
      withCloseButton={false}
      zIndex={300}
      styles={{ drawer: { display: 'flex', flexDirection: 'column' } }}
    >
      <Box p="md" sx={{ borderBottom: '1px solid #E4E8EE' }}>
        <Group position="apart" noWrap>
          <Box>
            <Text weight={700} size="lg">
              Semua pemberitahuan
            </Text>
            <Text size="xs" color="dimmed">
              {notifs.unread ? `${notifs.unread} belum dibaca dari semua modul Portaverse` : 'Semua sudah dibaca'}
            </Text>
          </Box>
          <Button variant="default" size="xs" onClick={onClose}>
            Tutup
          </Button>
        </Group>
        <Box mt="md">
          <ModuleChips
            items={notifs.items}
            value={mod}
            onChange={(v) => {
              setMod(v);
              setPicked([]);
            }}
          />
        </Box>
        <SegmentedControl
          mt="sm"
          size="xs"
          fullWidth
          data={STATUS}
          value={status}
          onChange={(v) => {
            setStatus(v);
            setPicked([]);
          }}
        />
      </Box>

      <Group position="apart" px="md" py={8} noWrap spacing="xs" sx={{ borderBottom: '1px solid #E4E8EE', minHeight: 44 }}>
        <Checkbox
          size="xs"
          checked={all}
          indeterminate={ids.length > 0 && !all}
          disabled={!list.length}
          onChange={() => setPicked(all ? [] : list.map((n) => n.id))}
          label={ids.length ? `${ids.length} dipilih` : 'Pilih semua'}
        />
        {ids.length > 0 ? (
          <Group spacing={4} noWrap>
            <Button size="xs" variant="subtle" compact leftIcon={<IconMailOpened size={14} />} onClick={() => run({ read: true })}>
              Dibaca
            </Button>
            <Button size="xs" variant="subtle" compact leftIcon={<IconMail size={14} />} onClick={() => run({ read: false })}>
              Belum dibaca
            </Button>
            <Button size="xs" variant="subtle" color="red" compact leftIcon={<IconTrash size={14} />} onClick={() => run({ deleted: true })}>
              Hapus
            </Button>
          </Group>
        ) : (
          <ReadAll notifs={notifs} ids={notifs.items.filter((n) => !n.read).map((n) => n.id)} />
        )}
      </Group>

      <Box px="xs" py="xs" sx={{ flex: 1, overflowY: 'auto' }}>
        <Stack spacing={2}>
          {list.map((n) => (
            <NotifRow
              key={n.id}
              n={n}
              selectable
              checked={ids.includes(n.id)}
              onCheck={() => toggle(n.id)}
              onPatch={notifs.patch}
              onOpen={(x) => {
                onClose();
                onOpen(x);
              }}
            />
          ))}
        </Stack>
        {!list.length && (
          <Text size="sm" color="dimmed" align="center" py="xl">
            {notifs.items.length ? 'Tidak ada pemberitahuan yang cocok.' : 'Belum ada pemberitahuan.'}
          </Text>
        )}
      </Box>
    </Drawer>
  );
}

// Lonceng bilah atas Beranda: membuka panel pemberitahuan semua modul.
export function PortalBell({ unread, onClick }) {
  return (
    <Indicator label={unread > 99 ? '99+' : unread} size={16} color="red" disabled={!unread} offset={6}>
      <ActionIcon size={40} radius="md" variant="subtle" color="gray" onClick={onClick} aria-label={`Pemberitahuan, ${unread} belum dibaca`}>
        <IconBell size={20} />
      </ActionIcon>
    </Indicator>
  );
}
