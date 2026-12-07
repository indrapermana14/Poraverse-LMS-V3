// Beranda Portaverse (pengganti landing portal lama). Modul tampil sebagai kartu
// ikon + nama saja; klik kartu langsung masuk ke modulnya. Hanya LMS yang ada di
// prototype ini: modul lain membuka penjelasan singkat.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Container,
  Group,
  Menu,
  Modal,
  Paper,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  Title,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import {
  IconArrowRight,
  IconAward,
  IconBook2,
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandX,
  IconBrandYoutube,
  IconBulb,
  IconBulbFilled,
  IconCalendarEvent,
  IconCalendarPlus,
  IconChartBar,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconHeartHandshake,
  IconInfoCircle,
  IconLink,
  IconLogout,
  IconMail,
  IconMapPin,
  IconSchool,
  IconSearch,
  IconTargetArrow,
  IconTrash,
  IconUserCircle,
  IconUsersGroup,
  IconWallet,
  IconX,
} from '@tabler/icons-react';
import { showNotification } from '@mantine/notifications';
import { useMediaQuery, useReducedMotion } from '@mantine/hooks';
import dayjs from 'dayjs';
import 'dayjs/locale/id';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setRole } from '@/app/sessionSlice';
import NotificationBell from '@/components/NotificationBell';
import NotificationList from '@/components/NotificationList';
import { learner } from '@/data/learner';
import { useAchievements, useMyEnrollments, useWallets } from '@/data/hooks';
import { formatLH, initials, rupiah } from '@/data/format';
import { MyCourseCard, Scroller } from '@/modules/learner/components/HomeRows';
import { EMPLOYEES } from '@/data/seed';
import AgendaForm from './AgendaForm';

dayjs.locale('id');

export const MODULES = [
  { key: 'kms', code: 'KMS', name: 'Knowledge Management', icon: IconBook2, color: '#0E9384', bg: '#E6F6F4' },
  { key: 'lms', code: 'LMS', name: 'Learning Management', icon: IconSchool, color: '#0B5FA5', bg: '#EAF3FB', to: '/belajar' },
  { key: 'tms', code: 'TMS', name: 'Talent Management', icon: IconUsersGroup, color: '#7A5AF8', bg: '#F1EEFE' },
  { key: 'ims', code: 'IMS', name: 'Innovation Management', icon: IconBulb, color: '#DC6803', bg: '#FEF4E6' },
  { key: 'cms', code: 'CMS', name: 'Culture Management', icon: IconHeartHandshake, color: '#DD2590', bg: '#FDEEF6' },
  { key: 'pms', code: 'PMS', name: 'Performance Management', icon: IconTargetArrow, color: '#D92D20', bg: '#FEEEEC' },
  { key: 'em', code: 'EM', name: 'Employee Management', icon: IconUserCircle, color: '#475467', bg: '#F0F2F5' },
];

const AGENDA_TYPES = {
  pribadi: { label: 'Agenda Pribadi', color: '#0B5FA5' },
  komunitas: { label: 'Agenda Komunitas', color: '#D92D20' },
  learning: { label: 'Agenda Learning', color: '#12B76A' },
};

const AGENDA_KEY = 'portal-agenda';

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

// Angka bertambah perlahan saat pertama tampil.
function useCountUp(target, duration = 900) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!Number.isFinite(target)) return undefined;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      setValue(target * (1 - (1 - p) ** 3));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);
  return value;
}

function Logo({ size = 36 }) {
  return (
    <Box
      sx={(t) => ({
        width: size,
        height: size,
        borderRadius: size / 3.2,
        background: t.colors.pelindo[7],
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 800,
        fontSize: size * 0.55,
        flexShrink: 0,
      })}
    >
      p
    </Box>
  );
}

// Batas layar ponsel; dipakai bersama sx '@media (max-width: 600px)'.
const PHONE = '(max-width: 600px)';

function TopBar({ user, query, setQuery, onSearch }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const phone = useMediaQuery(PHONE);
  return (
    <Box sx={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #E4E8EE' }}>
      <Container size={1440} py={10}>
        <Group position="apart" noWrap spacing="md">
          <Group spacing={10} noWrap>
            <Logo />
            <Text weight={700} size="lg" sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
              Portaverse
            </Text>
          </Group>
          <TextInput
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            onKeyDown={(e) => e.key === 'Enter' && onSearch()}
            placeholder={phone ? 'Cari modul' : 'Cari modul, mis. Learning atau KMS'}
            icon={<IconSearch size={16} />}
            rightSection={
              query ? (
                <ActionIcon size="sm" onClick={() => setQuery('')} aria-label="Hapus pencarian">
                  <IconX size={14} />
                </ActionIcon>
              ) : null
            }
            radius="xl"
            sx={{ flex: 1, maxWidth: 420 }}
          />
          <Group spacing={6} noWrap>
            <NotificationBell />
            <Menu position="bottom-end" width={240} shadow="md">
              <Menu.Target>
                <UnstyledButton aria-label="Menu profil">
                  <Avatar radius="xl" color="pelindo" variant="filled">
                    {initials(user.name)}
                  </Avatar>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Box px="sm" py={8}>
                  <Text weight={600} size="sm">
                    {user.name}
                  </Text>
                  <Text size="xs" color="dimmed">
                    NIPP {user.nipp}
                  </Text>
                </Box>
                <Menu.Divider />
                <Menu.Item icon={<IconUserCircle size={16} />} onClick={() => navigate('/masuk')}>
                  Coba sebagai peran lain
                </Menu.Item>
                <Menu.Item
                  color="red"
                  icon={<IconLogout size={16} />}
                  onClick={() => {
                    dispatch(setRole(null));
                    navigate('/masuk');
                  }}
                >
                  Keluar
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </Group>
        </Group>
      </Container>
    </Box>
  );
}

// Ilustrasi kapal dari portal Portaverse lama. GIF aslinya ~9 MB, jadi diubah ke
// MP4 berulang (~110 KB) dengan poster; bila pengguna mematikan animasi, hanya poster.
function ShipCard() {
  const still = useReducedMotion();
  const src = '/portal/kapal-pelindo';
  const play = (v) => {
    if (!v) return;
    v.muted = true;
    v.play().catch(() => {});
  };
  return (
    <Box
      aria-hidden
      sx={{
        flexShrink: 0,
        width: 'clamp(200px, 20vw, 290px)',
        aspectRatio: '558 / 470',
        background: '#fff',
        borderRadius: 22,
        overflow: 'hidden',
        boxShadow: '0 12px 32px rgba(6,58,102,0.25)',
        animation: still ? 'none' : 'portalFloat 6s ease-in-out infinite',
        // Disembunyikan di ponsel, dan di 992–1199 px saat kolom sapaan terlalu sempit.
        '@media (max-width: 768px), (min-width: 992px) and (max-width: 1199px)': { display: 'none' },
        '& video, & img': { width: '100%', height: '100%', objectFit: 'cover', display: 'block' },
      }}
    >
      {still ? (
        <img src={`${src}.jpg`} alt="" />
      ) : (
        // React tidak menulis atribut `muted`, sehingga autoplay bisa diblokir; putar lewat ref.
        <video ref={play} src={`${src}.mp4`} poster={`${src}.jpg`} autoPlay muted loop playsInline />
      )}
    </Box>
  );
}

function ModuleCard({ m, onOpen, dim }) {
  const Icon = m.icon;
  return (
    <UnstyledButton
      onClick={() => onOpen(m.key)}
      aria-label={`Masuk ke ${m.code} — ${m.name}`}
      sx={{
        position: 'relative',
        background: '#fff',
        border: '1px solid #E4E8EE',
        borderRadius: 18,
        padding: '22px 14px 18px',
        '@media (max-width: 600px)': { padding: '16px 6px 12px', gap: 8, '& .portal-icon': { width: 48, height: 48, borderRadius: 14 } },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 12,
        opacity: dim ? 0.35 : 1,
        transition: 'transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease, opacity 160ms ease',
        '&:hover, &:focus-visible': {
          transform: 'translateY(-4px)',
          borderColor: m.color,
          boxShadow: `0 14px 28px -12px ${m.color}66`,
        },
        '&:hover .portal-icon, &:focus-visible .portal-icon': { background: m.color, color: '#fff', transform: 'scale(1.06)' },
        '&:hover .portal-go, &:focus-visible .portal-go': { opacity: 1, transform: 'translateX(0)' },
      }}
    >
      <Box
        className="portal-icon"
        sx={{
          width: 64,
          height: 64,
          borderRadius: 18,
          background: m.bg,
          color: m.color,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 160ms ease',
        }}
      >
        <Icon size={32} stroke={1.6} />
      </Box>
      <Box>
        <Text weight={800} size={20} sx={{ letterSpacing: 0.3, lineHeight: 1.1 }}>
          {m.code}
        </Text>
        <Text size="xs" color="dimmed" mt={4} sx={{ lineHeight: 1.3 }}>
          {m.name}
        </Text>
      </Box>
      <Box
        className="portal-go"
        sx={{ position: 'absolute', top: 12, right: 12, color: m.color, opacity: 0, transform: 'translateX(-4px)', transition: 'all 160ms ease' }}
      >
        <IconArrowRight size={18} />
      </Box>
    </UnstyledButton>
  );
}

function StatTile({ icon: Icon, color, label, value, format, foot, hint, onClick, row }) {
  const n = useCountUp(typeof value === 'number' ? value : NaN);
  const shown = typeof value === 'number' ? format(n) : value;
  const info = (
    <Tooltip label={hint} withArrow multiline width={220} position="top-end" events={{ hover: true, focus: true, touch: true }}>
      <Box sx={{ color: '#98A2B3', display: 'flex' }}>
        <IconInfoCircle size={16} />
      </Box>
    </Tooltip>
  );
  // Di ponsel: satu baris per statistik (ikon kiri, angka kanan) supaya teks tidak terpotong.
  if (row) {
    return (
      <UnstyledButton
        onClick={onClick}
        disabled={!onClick}
        sx={{ background: '#fff', borderRadius: 14, padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12, cursor: onClick ? 'pointer' : 'default' }}
      >
        <ThemeIcon size={40} radius="md" variant="light" color={color} sx={{ flexShrink: 0 }}>
          <Icon size={22} />
        </ThemeIcon>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {label}
          </Text>
          <Text weight={800} size={18} sx={{ lineHeight: 1.25, fontVariantNumeric: 'tabular-nums' }}>
            {shown}
          </Text>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {foot}
          </Text>
        </Box>
        {onClick ? <IconChevronRight size={18} color="#98A2B3" /> : info}
      </UnstyledButton>
    );
  }
  return (
    <UnstyledButton
      onClick={onClick}
      disabled={!onClick}
      sx={{
        background: '#fff',
        borderRadius: 16,
        padding: 16,
        height: '100%',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 160ms ease, box-shadow 160ms ease',
        '&:hover': onClick ? { transform: 'translateY(-3px)', boxShadow: '0 12px 24px -12px rgba(6,58,102,0.45)' } : {},
      }}
    >
      <Group position="apart" noWrap align="flex-start">
        <ThemeIcon size={40} radius="md" variant="light" color={color}>
          <Icon size={22} />
        </ThemeIcon>
        {info}
      </Group>
      <Text size="xs" color="dimmed" mt="sm">
        {label}
      </Text>
      <Text weight={800} size={22} sx={{ lineHeight: 1.25, fontVariantNumeric: 'tabular-nums' }}>
        {shown}
      </Text>
      <Text size="xs" color="dimmed" mt={2} lineClamp={1}>
        {foot}
      </Text>
    </UnstyledButton>
  );
}

function loadAgenda() {
  try {
    return JSON.parse(localStorage.getItem(AGENDA_KEY)) || [];
  } catch {
    return [];
  }
}

// Satu sumber agenda untuk kalender mingguan (bagian atas) dan bulanan (bagian Agenda).
function useAgenda(learningAgenda) {
  const [own, setOwn] = useState(loadAgenda);
  const sample = useMemo(() => {
    const today = dayjs();
    return [
      { date: today.add(3, 'day').format('YYYY-MM-DD'), title: 'Town hall Regional 2', type: 'komunitas' },
      { date: today.add(9, 'day').format('YYYY-MM-DD'), title: 'Sharing session K3 pelabuhan', type: 'komunitas' },
    ];
  }, []);
  const store = (next) => {
    setOwn(next);
    localStorage.setItem(AGENDA_KEY, JSON.stringify(next));
  };
  return {
    items: [...own, ...sample, ...learningAgenda],
    add: (item) => {
      store([...own, item]);
      showNotification({
        color: 'teal',
        title: 'Agenda dibuat',
        message: item.people.length ? `${item.title} · ${item.people.length} pekerja diundang` : item.title,
      });
    },
    remove: (id) => store(own.filter((a) => a.id !== id)),
  };
}

const byStart = (a, b) => `${a.date}${a.start || ''}`.localeCompare(`${b.date}${b.start || ''}`);

function groupByDay(items) {
  const map = {};
  items.forEach((a) => {
    (map[a.date] = map[a.date] || []).push(a);
  });
  return map;
}

function AgendaItem({ a, onRemove }) {
  const t = AGENDA_TYPES[a.type];
  const names = (a.people || []).map((n) => EMPLOYEES.find((e) => e.nipp === n)?.name).filter(Boolean);
  const when = a.start ? `${a.start}${a.end ? `–${a.end}` : ''}` : null;
  return (
    <Group spacing={10} noWrap align="flex-start">
      <Box sx={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: t.color, flexShrink: 0 }} />
      <Box sx={{ minWidth: 0, flex: 1 }}>
        <Text size="sm" weight={500} lineClamp={1}>
          {a.title}
        </Text>
        <Text size="xs" color="dimmed" lineClamp={1}>
          {[when, t.label].filter(Boolean).join(' · ')}
        </Text>
        {a.mode && (
          <Group spacing={4} noWrap mt={2}>
            {a.mode === 'online' ? <IconLink size={12} color="#667085" /> : <IconMapPin size={12} color="#667085" />}
            <Text size="xs" color="dimmed" lineClamp={1}>
              {a.mode === 'online' ? 'Online' : 'Offline'}
              {a.location ? ` · ${a.location}` : ''}
            </Text>
          </Group>
        )}
        {names.length > 0 && (
          <Tooltip label={names.join(', ')} withArrow multiline width={260}>
            <Text size="xs" color="dimmed" mt={2} sx={{ width: 'fit-content' }}>
              {names.length} pekerja diundang
            </Text>
          </Tooltip>
        )}
      </Box>
      {onRemove && (
        <Tooltip label="Hapus agenda" withArrow>
          <ActionIcon size="sm" color="red" variant="subtle" onClick={onRemove} aria-label={`Hapus agenda ${a.title}`}>
            <IconTrash size={14} />
          </ActionIcon>
        </Tooltip>
      )}
    </Group>
  );
}

function AgendaCard({ agenda, selfNipp }) {
  const [month, setMonth] = useState(dayjs().startOf('month'));
  const [selected, setSelected] = useState(dayjs().format('YYYY-MM-DD'));
  const [hidden, setHidden] = useState({});
  const [adding, setAdding] = useState(false);

  const byDay = groupByDay(agenda.items.filter((a) => !hidden[a.type]));

  const start = month.startOf('month');
  const offset = (start.day() + 6) % 7; // Senin di kolom pertama
  const cells = Array.from({ length: 42 }, (_, k) => start.add(k - offset, 'day'));
  const today = dayjs().format('YYYY-MM-DD');
  // Agenda berjam diurutkan menurut waktu mulai; agenda tanpa jam di atas.
  const dayItems = [...(byDay[selected] || [])].sort((a, b) => (a.start || '').localeCompare(b.start || ''));

  const save = (item) => {
    agenda.add(item);
    setSelected(item.date);
    setMonth(dayjs(item.date).startOf('month'));
    setAdding(false);
  };

  return (
    <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 18, flex: 1, display: 'flex', flexDirection: 'column', '@media (max-width: 600px)': { padding: 12 } }}>
      <Group position="apart" mb="sm">
        <Group spacing={4}>
          <ActionIcon onClick={() => setMonth(month.subtract(1, 'month'))} aria-label="Bulan sebelumnya">
            <IconChevronLeft size={18} />
          </ActionIcon>
          <Text weight={700} sx={{ minWidth: 130, textAlign: 'center' }}>
            {month.format('MMMM YYYY')}
          </Text>
          <ActionIcon onClick={() => setMonth(month.add(1, 'month'))} aria-label="Bulan berikutnya">
            <IconChevronRight size={18} />
          </ActionIcon>
          {!month.isSame(dayjs(), 'month') && (
            <Button
              variant="subtle"
              size="xs"
              compact
              onClick={() => {
                setMonth(dayjs().startOf('month'));
                setSelected(today);
              }}
            >
              Hari ini
            </Button>
          )}
        </Group>
        <Button size="xs" leftIcon={<IconCalendarPlus size={16} />} onClick={() => setAdding(true)} sx={{ '@media (max-width: 600px)': { flex: '1 1 100%' } }}>
          Buat Agenda
        </Button>
      </Group>
      <Group spacing={6} mb="sm">
        {Object.entries(AGENDA_TYPES).map(([k, t]) => (
          <Badge
            key={k}
            component="button"
            onClick={() => setHidden((h) => ({ ...h, [k]: !h[k] }))}
            variant="outline"
            color="gray"
            leftSection={<Box sx={{ width: 8, height: 8, borderRadius: 4, background: hidden[k] ? '#D0D5DD' : t.color }} />}
            sx={{ textTransform: 'none', cursor: 'pointer', opacity: hidden[k] ? 0.5 : 1, textDecoration: hidden[k] ? 'line-through' : 'none' }}
          >
            {t.label}
          </Badge>
        ))}
      </Group>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
          <Text key={d} size="xs" color="dimmed" weight={600} align="center" py={4}>
            {d}
          </Text>
        ))}
        {cells.map((d) => {
          const key = d.format('YYYY-MM-DD');
          const items = byDay[key] || [];
          const inMonth = d.isSame(month, 'month');
          const isSel = key === selected;
          const isToday = key === today;
          return (
            <UnstyledButton
              key={key}
              onClick={() => setSelected(key)}
              aria-label={`${d.format('D MMMM YYYY')}${items.length ? `, ${items.length} agenda` : ''}`}
              sx={(t) => ({
                height: 44,
                borderRadius: 10,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
                background: isSel ? t.colors.pelindo[7] : isToday ? t.colors.pelindo[0] : 'transparent',
                color: isSel ? '#fff' : inMonth ? t.colors.gray[8] : t.colors.gray[4],
                fontWeight: isToday || isSel ? 700 : 400,
                '&:hover': { background: isSel ? t.colors.pelindo[7] : t.colors.gray[0] },
              })}
            >
              <Text size="sm" inherit>
                {d.date()}
              </Text>
              <Group spacing={3} sx={{ height: 5 }}>
                {[...new Set(items.map((a) => a.type))].map((ty) => (
                  <Box key={ty} sx={{ width: 5, height: 5, borderRadius: 3, background: isSel ? '#fff' : AGENDA_TYPES[ty].color }} />
                ))}
              </Group>
            </UnstyledButton>
          );
        })}
      </Box>
      <Box mt="md" pt="sm" sx={{ borderTop: '1px solid #EEF1F5', flex: 1 }}>
        <Text size="sm" weight={600} mb={6}>
          {dayjs(selected).format('dddd, D MMMM YYYY')}
        </Text>
        {dayItems.length ? (
          <Stack spacing={8}>
            {dayItems.map((a, k) => (
              <AgendaItem key={a.id || k} a={a} onRemove={a.id ? () => agenda.remove(a.id) : null} />
            ))}
          </Stack>
        ) : (
          <Text size="sm" color="dimmed">
            Tidak ada agenda di tanggal ini.
          </Text>
        )}
      </Box>
      <AgendaForm opened={adding} onClose={() => setAdding(false)} onSave={save} defaultDate={selected} selfNipp={selfNipp} />
    </Paper>
  );
}

// Kalender mingguan di bagian atas: 7 hari bertanda titik agenda, lalu agenda terdekat
// mulai hari yang dipilih. Kalender bulanan lengkap ada di bagian Agenda.
function WeekAgendaCard({ agenda, selfNipp, onSeeMonth }) {
  const todayKey = dayjs().format('YYYY-MM-DD');
  const monday = dayjs().startOf('day').subtract((dayjs().day() + 6) % 7, 'day');
  const [week, setWeek] = useState(monday);
  const [selected, setSelected] = useState(todayKey);
  const [adding, setAdding] = useState(false);

  const days = Array.from({ length: 7 }, (_, k) => week.add(k, 'day'));
  const end = days[6];
  const range = week.isSame(end, 'month') ? `${week.format('D')}–${end.format('D MMMM YYYY')}` : `${week.format('D MMM')} – ${end.format('D MMM YYYY')}`;
  const byDay = groupByDay(agenda.items);
  const upcoming = agenda.items.filter((a) => a.date >= selected).sort(byStart).slice(0, 3);
  const thisWeek = week.isSame(monday, 'day');

  const shift = (n) => {
    const next = week.add(n, 'week');
    setWeek(next);
    setSelected(next.isSame(monday, 'day') ? todayKey : next.format('YYYY-MM-DD'));
  };
  const save = (item) => {
    agenda.add(item);
    setAdding(false);
  };

  return (
    <Paper
      p="lg"
      sx={{ '@media (max-width: 600px)': { padding: 16 } }}
      style={{ borderRadius: 20, height: '100%', display: 'flex', flexDirection: 'column', boxShadow: '0 12px 32px rgba(6,58,102,0.18)' }}
    >
      <Group position="apart" noWrap align="flex-start" spacing="xs">
        <Box sx={{ minWidth: 0 }}>
          <Text size="xs" color="dimmed" weight={600}>
            {thisWeek ? 'Agenda minggu ini' : 'Agenda'}
          </Text>
          <Text weight={700} lineClamp={1}>
            {range}
          </Text>
        </Box>
        <Group spacing={4} noWrap>
          <ActionIcon variant="default" radius="xl" onClick={() => shift(-1)} aria-label="Minggu sebelumnya">
            <IconChevronLeft size={16} />
          </ActionIcon>
          <ActionIcon variant="default" radius="xl" onClick={() => shift(1)} aria-label="Minggu berikutnya">
            <IconChevronRight size={16} />
          </ActionIcon>
          <Tooltip label="Buat Agenda" withArrow>
            <ActionIcon variant="filled" color="pelindo" radius="xl" onClick={() => setAdding(true)} aria-label="Buat Agenda">
              <IconCalendarPlus size={16} />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>

      <Box mt="sm" sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4 }}>
        {days.map((d) => {
          const key = d.format('YYYY-MM-DD');
          const types = [...new Set((byDay[key] || []).map((a) => a.type))];
          const isSel = key === selected;
          const isToday = key === todayKey;
          return (
            <UnstyledButton
              key={key}
              onClick={() => setSelected(key)}
              aria-label={`${d.format('dddd, D MMMM')}${types.length ? `, ${byDay[key].length} agenda` : ''}`}
              aria-pressed={isSel}
              sx={(t) => ({
                borderRadius: 12,
                padding: '6px 0 7px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                background: isSel ? t.colors.pelindo[7] : isToday ? t.colors.pelindo[0] : 'transparent',
                color: isSel ? '#fff' : t.colors.gray[8],
                '&:hover': { background: isSel ? t.colors.pelindo[7] : t.colors.gray[0] },
              })}
            >
              <Text size={11} sx={{ opacity: isSel ? 0.85 : 0.6 }} inherit={false} color={isSel ? '#fff' : undefined}>
                {d.format('ddd')}
              </Text>
              <Text weight={isToday || isSel ? 700 : 500} size="md">
                {d.date()}
              </Text>
              <Group spacing={3} sx={{ height: 5 }}>
                {types.map((ty) => (
                  <Box key={ty} sx={{ width: 5, height: 5, borderRadius: 3, background: isSel ? '#fff' : AGENDA_TYPES[ty].color }} />
                ))}
              </Group>
            </UnstyledButton>
          );
        })}
      </Box>

      <Box mt="sm" pt="sm" sx={{ borderTop: '1px solid #EEF1F5', flex: 1 }}>
        <Text size="xs" color="dimmed" weight={600} mb={8}>
          {selected === todayKey ? 'Agenda terdekat' : `Agenda mulai ${dayjs(selected).format('D MMMM')}`}
        </Text>
        {upcoming.length ? (
          <Stack spacing={10}>
            {upcoming.map((a, k) => (
              <Group key={a.id || k} spacing={12} noWrap align="flex-start">
                <Box sx={{ width: 36, textAlign: 'center', flexShrink: 0 }}>
                  <Text size={11} color="dimmed" sx={{ lineHeight: 1.2 }}>
                    {dayjs(a.date).format('ddd')}
                  </Text>
                  <Text weight={700} sx={{ lineHeight: 1.2 }}>
                    {dayjs(a.date).format('D')}
                  </Text>
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <AgendaItem a={a} />
                </Box>
              </Group>
            ))}
          </Stack>
        ) : (
          <Text size="sm" color="dimmed">
            Belum ada agenda mendatang.
          </Text>
        )}
      </Box>

      <Button variant="subtle" size="xs" compact mt="sm" rightIcon={<IconArrowRight size={14} />} onClick={onSeeMonth} sx={{ alignSelf: 'flex-start' }}>
        Lihat kalender bulan ini
      </Button>
      <AgendaForm opened={adding} onClose={() => setAdding(false)} onSave={save} defaultDate={selected} selfNipp={selfNipp} />
    </Paper>
  );
}

function Footer() {
  const social = [
    { icon: IconBrandInstagram, label: 'Instagram' },
    { icon: IconBrandYoutube, label: 'Youtube' },
    { icon: IconBrandX, label: 'Twitter' },
    { icon: IconBrandFacebook, label: 'Facebook' },
    { icon: IconMail, label: 'info@pelindo.co.id' },
  ];
  return (
    <Box sx={(t) => ({ background: t.colors.pelindo[9], color: '#fff' })} mt={56}>
      <Container size={1440} py={36}>
        <SimpleGrid cols={3} spacing={32} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <Box>
            <Group spacing={10}>
              <Box sx={{ width: 32, height: 32, borderRadius: 10, background: '#fff', color: '#063A66', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800 }}>p</Box>
              <Text weight={700}>Portaverse</Text>
            </Group>
            <Text size="sm" mt="sm" sx={{ opacity: 0.75 }}>
              People Development Super Apps PT Pelabuhan Indonesia (Persero): pengetahuan, pembelajaran, talenta, dan kinerja dalam satu tempat.
            </Text>
          </Box>
          <Box>
            <Text weight={700} size="sm">
              Kantor Pusat
            </Text>
            <Text size="sm" mt="sm" sx={{ opacity: 0.75 }}>
              PT Pelabuhan Indonesia (Persero)
              <br />
              Jl. Pasoso No.1, Tanjung Priok, Jakarta Utara 14310
            </Text>
          </Box>
          <Box>
            <Text weight={700} size="sm">
              Ikuti kami
            </Text>
            <Group spacing={8} mt="sm">
              {social.map(({ icon: Icon, label }) => (
                <Tooltip key={label} label={label} withArrow>
                  <ActionIcon size={36} radius="xl" variant="outline" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)', '&:hover': { background: 'rgba(255,255,255,0.12)' } }} aria-label={label}>
                    <Icon size={18} />
                  </ActionIcon>
                </Tooltip>
              ))}
            </Group>
          </Box>
        </SimpleGrid>
        <Text size="xs" mt={32} pt="md" sx={{ opacity: 0.6, borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          © {dayjs().year()} PT Pelabuhan Indonesia (Persero) · Portaverse
        </Text>
      </Container>
    </Box>
  );
}

export default function PortalHome() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const role = useSelector((s) => s.session.role);
  const [query, setQuery] = useState('');
  const [missing, setMissing] = useState(null);
  const [notice, setNotice] = useState(true);
  const modulesRef = useRef(null);
  const agendaRef = useRef(null);
  const phone = useMediaQuery(PHONE);

  // Portal dibuka sebagai pegawai (peserta contoh, atau atasan bila sedang dipilih).
  useEffect(() => {
    if (!['peserta', 'atasan'].includes(role)) dispatch(setRole('peserta'));
  }, [role, dispatch]);

  const user = learner();
  const enr = useMyEnrollments();
  const ach = useAchievements();
  const wallets = useWallets();

  const q = query.trim().toLowerCase();
  const matches = MODULES.filter((m) => !q || m.code.toLowerCase().includes(q) || m.name.toLowerCase().includes(q));

  const open = (key) => {
    const m = MODULES.find((x) => x.key === key);
    if (m.to) {
      dispatch(setRole(['peserta', 'atasan'].includes(role) ? role : 'peserta'));
      navigate(m.to);
    } else setMissing(m);
  };

  const onSearch = () => {
    modulesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (matches.length === 1) open(matches[0].key);
  };

  const ongoing = (enr.data || []).filter((e) => ['ONGOING', 'PENDING_APPROVAL', 'PENDING_TRAVEL'].includes(e.status));
  const learningAgenda = (enr.data || [])
    .filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status) && e.cls?.startDate)
    .flatMap((e) => [
      { date: dayjs(e.cls.startDate).format('YYYY-MM-DD'), title: `Mulai: ${e.course.title}`, type: 'learning' },
      ...(e.cls.endDate ? [{ date: dayjs(e.cls.endDate).format('YYYY-MM-DD'), title: `Berakhir: ${e.course.title}`, type: 'learning' }] : []),
    ]);
  const agenda = useAgenda(learningAgenda);
  const balance = wallets.data?.wallets?.personal?.balance;
  const quarter = Math.ceil((dayjs().month() + 1) / 3);

  return (
    <Box sx={{ minHeight: '100vh', background: '#F3F5F8', '@keyframes portalFade': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } }, '@keyframes portalFloat': { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-6px)' } } }}>
      <TopBar user={user} query={query} setQuery={setQuery} onSearch={onSearch} />

      {/* Hero */}
      <Box
        sx={(t) => ({
          background: `radial-gradient(circle at 85% 10%, ${t.colors.pelindo[5]} 0%, transparent 45%), linear-gradient(135deg, ${t.colors.pelindo[8]} 0%, ${t.colors.pelindo[7]} 55%, ${t.colors.pelindo[6]} 100%)`,
          color: '#fff',
          paddingBottom: 96,
          '@media (max-width: 600px)': { paddingBottom: 80 },
          position: 'relative',
          overflow: 'hidden',
        })}
      >
        <Box sx={{ position: 'absolute', right: -80, bottom: -120, width: 360, height: 360, borderRadius: '50%', border: '48px solid rgba(255,255,255,0.06)' }} />
        <Container size={1440} pt={phone ? 20 : 40}>
          <SimpleGrid cols={2} spacing={phone ? 20 : 32} breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            <Group noWrap spacing="xl" align="center">
              <Stack spacing={phone ? 6 : 14} justify="center" sx={{ flex: 1, minWidth: 0 }}>
                <Text size="sm" sx={{ opacity: 0.8 }}>
                  {dayjs().format('dddd, D MMMM YYYY')}
                </Text>
                <Title order={1} sx={{ fontSize: 34, lineHeight: 1.2, letterSpacing: -0.4, '@media (max-width: 600px)': { fontSize: 26 } }}>
                  {greeting()}, {user.firstName}!
                </Title>
                <Text sx={{ opacity: 0.85 }}>Menghubungkan BUMN 1 Pelabuhan bersama Portaverse.</Text>
                {/* Di ponsel nama sudah ada di sapaan dan avatar bilah atas. */}
                <Group spacing={12} noWrap mt="xs" p="sm" sx={{ '@media (max-width: 600px)': { display: 'none' }, background: 'rgba(255,255,255,0.1)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.18)', maxWidth: 460 }}>
                  <Avatar size={48} radius="xl" sx={{ border: '2px solid rgba(255,255,255,0.6)' }} color="pelindo" variant="filled">
                    {initials(user.name)}
                  </Avatar>
                  <Box sx={{ minWidth: 0 }}>
                    <Text weight={700} lineClamp={1}>
                      {user.name}
                    </Text>
                    <Text size="xs" sx={{ opacity: 0.85 }} lineClamp={1}>
                      NIPP {user.nipp} · {user.title}
                    </Text>
                    <Text size="xs" sx={{ opacity: 0.85 }} lineClamp={1}>
                      {user.org}
                    </Text>
                  </Box>
                </Group>
              </Stack>
              <ShipCard />
            </Group>
            <WeekAgendaCard
              agenda={agenda}
              selfNipp={user.nipp}
              onSeeMonth={() => agendaRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            />
          </SimpleGrid>
        </Container>
      </Box>

      <Container size={1440} sx={{ marginTop: -64, position: 'relative' }}>
        {/* Modul */}
        <Paper ref={modulesRef} p={phone ? 'md' : 'lg'} sx={{ borderRadius: 22, boxShadow: '0 16px 40px -20px rgba(6,58,102,0.35)' }}>
          <Group position="apart" mb="md" align="flex-end">
            <Box>
              <Title order={3}>Modul Portaverse</Title>
              <Text size="sm" color="dimmed">
                Pilih modul untuk langsung masuk.
              </Text>
            </Box>
            {q && (
              <Text size="sm" color="dimmed">
                {matches.length ? `${matches.length} modul cocok dengan "${query.trim()}"` : `Tidak ada modul "${query.trim()}"`}
              </Text>
            )}
          </Group>
          <SimpleGrid
            cols={7}
            spacing="md"
            breakpoints={[
              { maxWidth: 'lg', cols: 4 },
              { maxWidth: 'sm', cols: 3, spacing: 'xs' },
            ]}
          >
            {MODULES.map((m) => (
              <ModuleCard key={m.key} m={m} onOpen={open} dim={q && !matches.includes(m)} />
            ))}
          </SimpleGrid>
        </Paper>

        {notice && (
        <Alert icon={<IconInfoCircle size={18} />} color="pelindo" radius="md" mt="lg" variant="light" withCloseButton closeButtonLabel="Tutup pengumuman" onClose={() => setNotice(false)}>
          Mohon maaf atas ketidaknyamanannya. Fitur Learning Hours sedang dalam tahap perbaikan.
        </Alert>
        )}

        {/* Statistik */}
        <Box mt={40}>
          <Title order={3}>Statistik Penting</Title>
          <Text size="sm" color="dimmed" mb="md">
            Ringkasan kinerja dan pembelajaran Anda.
          </Text>
          <Box
            p={phone ? 'xs' : 'md'}
            sx={(t) => ({ borderRadius: phone ? 18 : 22, background: `linear-gradient(135deg, ${t.colors.pelindo[7]}, ${t.colors.pelindo[8]})` })}
          >
            <SimpleGrid cols={5} spacing={phone ? 8 : 'md'} breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'sm', cols: 2 }, { maxWidth: 600, cols: 1 }]}>
              <StatTile icon={IconChartBar} color="red" row={phone} label="Nilai Kinerja Individu 2024" value={21.59} format={(n) => n.toFixed(2)} foot="Portaverse Performance" hint="Nilai kinerja individu tahun terakhir dari Portaverse Performance." />
              <StatTile icon={IconAward} color="yellow" row={phone} label="Portaverse Point" value={2} format={(n) => `${Math.round(n)} pts`} foot="Learning 2 pts · KM –" hint="Poin dari aktivitas Learning dan Knowledge Management." />
              <StatTile
                icon={IconClock}
                color="teal"
                row={phone} label="Learning Hours"
                value={ach.data ? formatLH(ach.data.totalSeconds) : '–'}
                foot="Tahun ini · lihat rinciannya"
                hint="Jam belajar dari kursus LMS dan sertifikat luar yang disetujui, tahun berjalan."
                onClick={() => {
                  dispatch(setRole('peserta'));
                  navigate('/belajar/perkembangan');
                }}
              />
              <StatTile icon={IconWallet} color="pelindo" row={phone} label="Individual Wallet" value={typeof balance === 'number' ? balance : '–'} format={(n) => rupiah(Math.round(n))} foot="Saldo untuk membeli kursus" hint="Saldo Individual Wallet untuk membayar kursus di Portaverse Learning." />
              <StatTile icon={IconCalendarEvent} color="grape" row={phone} label={`Batas Waktu KPI TW 0${quarter}`} value="Belum diatur" foot={`Triwulan ${quarter} · ${dayjs().year()}`} hint="Batas waktu pengisian KPI triwulan dari Portaverse Performance." />
            </SimpleGrid>
          </Box>
        </Box>

        {/* Agenda & pemberitahuan */}
        <SimpleGrid cols={2} spacing="lg" mt={40} breakpoints={[{ maxWidth: 'md', cols: 1 }]} sx={{ alignItems: 'stretch' }}>
          <Box ref={agendaRef} sx={{ display: 'flex', flexDirection: 'column', scrollMarginTop: 80 }}>
            <Title order={3} mb="md">
              Agenda
            </Title>
            <AgendaCard agenda={agenda} selfNipp={user.nipp} />
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <Group position="apart" mb="md">
              <Title order={3}>Pemberitahuan</Title>
              <Button variant="subtle" size="sm" compact rightIcon={<IconChevronRight size={16} />} onClick={() => navigate('/belajar/notifikasi')}>
                Lihat semua
              </Button>
            </Group>
            <Paper
              sx={(t) => ({
                border: '1px solid #E4E8EE',
                borderRadius: 18,
                flex: '1 1 0',
                minHeight: 0,
                overflowY: 'auto',
                [t.fn.smallerThan('md')]: { flex: 'none', maxHeight: 520 },
                '@media (max-width: 600px)': { maxHeight: 'none', overflowY: 'visible' },
              })}
            >
              <NotificationList limit={phone ? 4 : 8} />
            </Paper>
          </Box>
        </SimpleGrid>

        {/* Lanjutkan belajar */}
        <Box mt={40}>
          <Group position="apart" mb="md" align="flex-end" noWrap>
            <Box>
              <Title order={3}>Proses Kursus</Title>
              <Text size="sm" color="dimmed">
                Lanjutkan pembelajaran kursus Anda.
              </Text>
            </Box>
            <Button variant="subtle" compact={phone} rightIcon={<IconArrowRight size={16} />} onClick={() => open('lms')} sx={{ flexShrink: 0 }}>
              {phone ? 'Lihat semua' : 'Buka Portaverse Learning'}
            </Button>
          </Group>
          {ongoing.length ? (
            <Scroller>
              {ongoing.slice(0, 8).map((e) => (
                <MyCourseCard key={e.id} enr={e} />
              ))}
            </Scroller>
          ) : (
            <Paper p={32} sx={{ border: '1px dashed #D0D5DD', borderRadius: 18, textAlign: 'center' }}>
              <ThemeIcon size={56} radius="xl" variant="light" mx="auto">
                <IconBulbFilled size={28} />
              </ThemeIcon>
              <Text weight={700} mt="sm">
                Anda belum mengikuti kursus
              </Text>
              <Text size="sm" color="dimmed">
                Temukan kursus yang sesuai dengan jabatan dan minat Anda.
              </Text>
              <Button
                mt="md"
                onClick={() => {
                  dispatch(setRole('peserta'));
                  navigate('/belajar/jelajah');
                }}
              >
                Jelajahi kursus
              </Button>
            </Paper>
          )}
        </Box>
      </Container>

      <Footer />

      <Modal opened={!!missing} onClose={() => setMissing(null)} centered radius="lg" withCloseButton={false} size={420}>
        {missing && (
          <Stack align="center" spacing="sm" py="sm" sx={{ textAlign: 'center' }}>
            <Box sx={{ width: 64, height: 64, borderRadius: 18, background: missing.bg, color: missing.color, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <missing.icon size={32} stroke={1.6} />
            </Box>
            <Text weight={700} size="lg">
              {missing.code} — {missing.name}
            </Text>
            <Text size="sm" color="dimmed">
              Di Portaverse, kartu ini langsung membuka modul {missing.code}. Prototype ini baru berisi modul Learning (LMS).
            </Text>
            <Group mt="sm">
              <Button variant="default" onClick={() => setMissing(null)}>
                Tutup
              </Button>
              <Button
                rightIcon={<IconArrowRight size={16} />}
                onClick={() => {
                  setMissing(null);
                  open('lms');
                }}
              >
                Buka LMS
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Box>
  );
}
