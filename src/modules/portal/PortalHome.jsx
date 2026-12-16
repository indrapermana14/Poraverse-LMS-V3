// Beranda Portaverse (pengganti landing portal lama). Modul tampil sebagai kartu
// ikon + nama saja; klik kartu langsung masuk ke modulnya. Hanya LMS yang ada di
// prototype ini: modul lain membuka penjelasan singkat.
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionIcon,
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
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandX,
  IconBrandYoutube,
  IconCalendarEvent,
  IconCalendarPlus,
  IconChartBar,
  IconChevronLeft,
  IconChevronRight,
  IconClock,
  IconInfoCircle,
  IconLink,
  IconLogout,
  IconMail,
  IconMapPin,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUserCircle,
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
import { learner } from '@/data/learner';
import { useAchievements, useMyEnrollments, usePortalBanners, useWallets } from '@/data/hooks';
import { formatLH, initials, rupiah } from '@/data/format';
import { EMPLOYEES } from '@/data/seed';
import BatikPattern from '@/components/BatikPattern';
import PortaverseLogo from '@/components/PortaverseLogo';
import AgendaForm from './AgendaForm';
import { ModuleArt } from './art';
import BannerCarousel from './banner/BannerCarousel';
import CommunitySection from './CommunitySection';
import { communityAgenda, socialOf } from './communityData';
import { MODULES } from './modules';
import { NotifCard, NotifDrawer, usePortalNotifs } from './PortalNotifications';

dayjs.locale('id');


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
            <PortaverseLogo size={36} />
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
                <Menu.Item icon={<IconUserCircle size={16} />} onClick={() => navigate('/masuk/peran')}>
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

// Pengikut, diikuti, dan postingan di kartu profil hero, sama dengan profil
// Portaverse Knowledge (KMS). Jumlah CoP dan CoI ada di bagian Komunitas Saya.
function SocialStats({ social, onOpen }) {
  const items = [
    { label: 'Pengikut', value: social.followers, hint: 'Pegawai yang mengikuti Anda di Portaverse Knowledge' },
    { label: 'Diikuti', value: social.following, hint: 'Pegawai yang Anda ikuti di Portaverse Knowledge' },
    { label: 'Postingan', value: social.posts, hint: 'Postingan Anda di Portaverse Knowledge' },
  ];
  return (
    <UnstyledButton
      onClick={onOpen}
      aria-label="Buka profil sosial di Portaverse Knowledge"
      sx={{ '@media (max-width: 600px)': { display: 'none' }, maxWidth: 460, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(255,255,255,0.06)', color: '#fff', overflow: 'hidden', transition: 'background 140ms', '&:hover, &:focus-visible': { background: 'rgba(255,255,255,0.14)' } }}
    >
      {items.map((it, i) => (
        <Tooltip key={it.label} label={it.hint || `${it.label} di Portaverse Knowledge`} withinPortal>
          <Box py={8} px={10} sx={{ textAlign: 'center', borderLeft: i ? '1px solid rgba(255,255,255,0.14)' : 'none' }}>
            <Text weight={800} size="lg" sx={{ lineHeight: 1.1 }}>
              {it.value.toLocaleString('id-ID')}
            </Text>
            <Text size="xs" sx={{ opacity: 0.8 }}>
              {it.label}
            </Text>
          </Box>
        </Tooltip>
      ))}
    </UnstyledButton>
  );
}

function ModuleCard({ m, onOpen, dim }) {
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
        '@media (max-width: 600px)': { padding: '16px 6px 12px', gap: 8, '& .portal-icon': { width: 52, height: 52, borderRadius: 14 }, '& .portal-icon svg': { width: 40, height: 40 } },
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
        '&:hover .portal-icon, &:focus-visible .portal-icon': { boxShadow: `inset 0 0 0 2px ${m.tint}`, transform: 'scale(1.06) rotate(-3deg)' },
        '&:hover .portal-go, &:focus-visible .portal-go': { opacity: 1, transform: 'translateX(0)' },
      }}
    >
      <Box
        className="portal-icon"
        sx={{
          width: 72,
          height: 72,
          borderRadius: 20,
          background: m.bg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 160ms ease',
        }}
      >
        <ModuleArt m={m} size={54} />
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
function useAgenda(learningAgenda, social) {
  const [own, setOwn] = useState(loadAgenda);
  // Agenda komunitas dari CoP dan CoI yang diikuti (data contoh KMS).
  const sample = useMemo(() => communityAgenda(social), [social]);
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

// Jarak dari hari ini untuk agenda mendatang: "Besok", "5 hari lagi".
function relDay(date) {
  const d = dayjs(date).diff(dayjs().startOf('day'), 'day');
  return d === 0 ? 'Hari ini' : d === 1 ? 'Besok' : d > 1 ? `${d} hari lagi` : null;
}

function groupByDay(items) {
  const map = {};
  items.forEach((a) => {
    (map[a.date] = map[a.date] || []).push(a);
  });
  return map;
}

function AgendaItem({ a, onRemove, onOpen }) {
  const t = AGENDA_TYPES[a.type];
  const names = (a.people || []).map((n) => EMPLOYEES.find((e) => e.nipp === n)?.name).filter(Boolean);
  const when = a.start ? `${a.start}${a.end ? `–${a.end}` : ''}` : null;
  // Agenda yang punya tujuan (kelas Learning) bisa diklik seluruh barisnya.
  const Root = onOpen ? UnstyledButton : Box;
  return (
    <Root
      {...(onOpen ? { onClick: onOpen, 'aria-label': `Buka ${a.title}` } : {})}
      sx={(th) => ({
        display: 'block',
        padding: '8px 10px',
        margin: '0 -10px',
        borderRadius: 10,
        width: 'calc(100% + 20px)',
        transition: 'background 120ms',
        '&:hover': { background: th.colors.gray[0] },
      })}
    >
    <Group spacing={10} noWrap align="flex-start">
      <Box sx={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: t.color, flexShrink: 0 }} />
      <Box sx={{ minWidth: 0, flex: 1, flexGrow: '1 !important' }}>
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
      {onOpen && <IconChevronRight size={16} color="#98A2B3" style={{ alignSelf: 'center', flexShrink: 0 }} />}
      {onRemove && (
        <Tooltip label="Hapus agenda" withArrow>
          <ActionIcon size="sm" color="red" variant="subtle" onClick={onRemove} aria-label={`Hapus agenda ${a.title}`}>
            <IconTrash size={14} />
          </ActionIcon>
        </Tooltip>
      )}
    </Group>
    </Root>
  );
}

function AgendaCard({ agenda, selfNipp, onOpen }) {
  const [month, setMonth] = useState(dayjs().startOf('month'));
  const [selected, setSelected] = useState(dayjs().format('YYYY-MM-DD'));
  const [hidden, setHidden] = useState({});
  // false | true (dari tombol Buat Agenda) | 'day' (dari popup tanggal; batal kembali ke popup)
  const [adding, setAdding] = useState(false);
  const [dayOpen, setDayOpen] = useState(false);

  const visible = agenda.items.filter((a) => !hidden[a.type]);
  const byDay = groupByDay(visible);

  const start = month.startOf('month');
  const offset = (start.day() + 6) % 7; // Senin di kolom pertama
  const cells = Array.from({ length: 42 }, (_, k) => start.add(k - offset, 'day'));
  const today = dayjs().format('YYYY-MM-DD');
  // Agenda berjam diurutkan menurut waktu mulai; agenda tanpa jam di atas.
  const dayItems = [...(byDay[selected] || [])].sort((a, b) => (a.start || '').localeCompare(b.start || ''));
  // Tiga agenda terdekat setelah tanggal yang dipilih; klik untuk melompat ke tanggalnya.
  const upcoming = visible
    .filter((a) => a.date > selected)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.start || '').localeCompare(b.start || ''))
    .slice(0, 3);
  const jump = (date) => {
    setSelected(date);
    setMonth(dayjs(date).startOf('month'));
  };
  const monthCount = visible.filter((a) => dayjs(a.date).isSame(month, 'month')).length;

  const save = (item) => {
    agenda.add(item);
    setSelected(item.date);
    setMonth(dayjs(item.date).startOf('month'));
    setAdding(false);
    setDayOpen(true);
  };
  const closeForm = () => {
    if (adding === 'day') setDayOpen(true);
    setAdding(false);
  };

  return (
    <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 18, flex: 1, display: 'flex', flexDirection: 'column', '@media (max-width: 600px)': { padding: 12 } }}>
      <Group position="apart" mb="sm">
        <Group spacing={4}>
          <ActionIcon onClick={() => setMonth(month.subtract(1, 'month'))} aria-label="Bulan sebelumnya">
            <IconChevronLeft size={18} />
          </ActionIcon>
          <Box sx={{ minWidth: 130, textAlign: 'center' }}>
            <Text weight={700} sx={{ lineHeight: 1.2 }}>
              {month.format('MMMM YYYY')}
            </Text>
            <Text size="xs" color="dimmed">
              {monthCount ? `${monthCount} agenda` : 'Belum ada agenda'}
            </Text>
          </Box>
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
      <Box sx={{ display: 'grid', gap: 24, flex: 1 }}>
        {/* Baris tanggal ikut memanjang setinggi Statistik di sebelahnya. */}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gridTemplateRows: 'auto repeat(6, minmax(44px, 1fr))', gap: 4 }}>
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
            <Text key={d} size="xs" color="dimmed" weight={600} align="center" py={4}>
              {d}
            </Text>
          ))}
          {cells.map((d) => {
            const key = d.format('YYYY-MM-DD');
            const items = byDay[key] || [];
            const inMonth = d.isSame(month, 'month');
            const isSel = dayOpen && key === selected;
            const isToday = key === today;
            return (
              <Tooltip
                key={key}
                withArrow
                openDelay={250}
                disabled={!items.length}
                label={
                  <Stack spacing={2}>
                    {items.slice(0, 3).map((a, k) => (
                      <Group key={a.id || k} spacing={6} noWrap>
                        <Box sx={{ width: 6, height: 6, borderRadius: 3, background: AGENDA_TYPES[a.type].color, flexShrink: 0 }} />
                        <Text size="xs" lineClamp={1} sx={{ maxWidth: 220 }}>
                          {a.start ? `${a.start} · ` : ''}
                          {a.title}
                        </Text>
                      </Group>
                    ))}
                    {items.length > 3 && <Text size="xs">+{items.length - 3} lainnya</Text>}
                  </Stack>
                }
              >
              <UnstyledButton
                onClick={() => {
                  setSelected(key);
                  setDayOpen(true);
                }}
                aria-label={`${d.format('D MMMM YYYY')}${items.length ? `, ${items.length} agenda` : ''}`}
                sx={(t) => ({
                  height: '100%',
                  minHeight: 44,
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
              </Tooltip>
            );
          })}
        </Box>
      </Box>
      <Text size="xs" color="dimmed" align="center" mt="sm">
        Klik tanggal untuk melihat atau menambah agenda.
      </Text>
      <AgendaForm opened={!!adding} onClose={closeForm} onSave={save} defaultDate={selected} selfNipp={selfNipp} />
      <Modal
        opened={dayOpen}
        onClose={() => setDayOpen(false)}
        centered
        radius="lg"
        size={460}
        title={
          <Group spacing={8} noWrap>
            <Text weight={700}>{dayjs(selected).format('dddd, D MMMM YYYY')}</Text>
            {selected === today && (
              <Badge size="xs" variant="light" sx={{ textTransform: 'none' }}>
                Hari ini
              </Badge>
            )}
          </Group>
        }
      >
          {dayItems.length ? (
            <Stack spacing={0}>
              {dayItems.map((a, k) => (
                <AgendaItem
                  key={a.id || k}
                  a={a}
                  onRemove={a.id && !a.link ? () => agenda.remove(a.id) : null}
                  onOpen={a.link ? () => onOpen(a.link) : null}
                />
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed" py={6}>
              Tidak ada agenda di tanggal ini.
            </Text>
          )}
          {upcoming.length > 0 && (
            <>
              <Text size="xs" color="dimmed" weight={600} mt="md" mb={4} sx={{ textTransform: 'uppercase', letterSpacing: 0.4 }}>
                Berikutnya
              </Text>
              <Stack spacing={2}>
                {upcoming.map((a, k) => (
                  <UnstyledButton
                    key={a.id || k}
                    onClick={() => jump(a.date)}
                    aria-label={`Lihat ${dayjs(a.date).format('D MMMM')}: ${a.title}`}
                    sx={(th) => ({ display: 'flex', alignItems: 'center', gap: 12, padding: '6px 10px', margin: '0 -10px', borderRadius: 10, '&:hover': { background: th.colors.gray[0] } })}
                  >
                    <Box sx={{ width: 40, flexShrink: 0, textAlign: 'center', borderRadius: 8, background: '#F2F4F7', padding: '3px 0' }}>
                      <Text weight={700} sx={{ fontSize: 15, lineHeight: 1.1 }}>
                        {dayjs(a.date).date()}
                      </Text>
                      <Text color="dimmed" sx={{ fontSize: 10, lineHeight: 1.2, textTransform: 'uppercase' }}>
                        {dayjs(a.date).format('MMM')}
                      </Text>
                    </Box>
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Text size="sm" lineClamp={1}>
                        {a.title}
                      </Text>
                      <Group spacing={6} noWrap>
                        <Box sx={{ width: 6, height: 6, borderRadius: 3, background: AGENDA_TYPES[a.type].color, flexShrink: 0 }} />
                        <Text size="xs" color="dimmed" lineClamp={1}>
                          {[a.start, AGENDA_TYPES[a.type].label, relDay(a.date)].filter(Boolean).join(' · ')}
                        </Text>
                      </Group>
                    </Box>
                  </UnstyledButton>
                ))}
              </Stack>
            </>
          )}
        <Button
          fullWidth
          variant="light"
          mt="md"
          leftIcon={<IconPlus size={16} />}
          onClick={() => {
            setDayOpen(false);
            setAdding('day');
          }}
        >
          Tambah agenda di tanggal ini
        </Button>
      </Modal>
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
        <SimpleGrid cols={2} spacing={32} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <Box>
            <Group spacing={10}>
              <Box sx={{ width: 32, height: 32, borderRadius: 10, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <PortaverseLogo size={24} />
              </Box>
              <Text weight={700}>Portaverse</Text>
            </Group>
            <Text size="sm" mt="sm" sx={{ opacity: 0.75 }}>
              PT Pelabuhan Indonesia (Persero)
              <br />
              Jl. Pasoso No.1, Tanjung Priok, Jakarta Utara 14310
            </Text>
          </Box>
          <Box sx={{ justifySelf: 'end', '@media (max-width: 768px)': { justifySelf: 'start' } }}>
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
  const [notifOpen, setNotifOpen] = useState(false);
  const modulesRef = useRef(null);
  const phone = useMediaQuery(PHONE);

  // Portal dibuka sebagai pegawai (peserta contoh, atau atasan bila sedang dipilih).
  useEffect(() => {
    if (!['peserta', 'atasan'].includes(role)) dispatch(setRole('peserta'));
  }, [role, dispatch]);

  const user = learner();
  const social = useMemo(() => socialOf(user.id), [user.id]);
  const banners = usePortalBanners();
  const enr = useMyEnrollments();
  const ach = useAchievements();
  const wallets = useWallets();

  const q = query.trim().toLowerCase();
  const matches = MODULES.filter((m) => !q || m.code.toLowerCase().includes(q) || m.name.toLowerCase().includes(q));

  // target: apa yang dibuka di modul itu (mis. "komunitas K3 Pelabuhan"), untuk teks dialog.
  const open = (key, target) => {
    const m = MODULES.find((x) => x.key === key);
    if (m.to) {
      dispatch(setRole(['peserta', 'atasan'].includes(role) ? role : 'peserta'));
      navigate(m.to);
    } else setMissing({ ...m, target });
  };

  const onSearch = () => {
    modulesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    if (matches.length === 1) open(matches[0].key);
  };

  const learningAgenda = (enr.data || [])
    .filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status) && e.cls?.startDate)
    .flatMap((e) => {
      // Kelas yang sudah bisa dibuka menuju ruang belajar; yang belum, ke halaman kursus.
      const open = e.status === 'COMPLETED' || (e.status === 'ONGOING' && e.cls.startDate <= dayjs().format('YYYY-MM-DD'));
      const link = open ? `/belajar/kelas/${e.id}` : `/belajar/kursus/${e.courseId}`;
      return [
        { id: `lrn-s-${e.id}`, date: dayjs(e.cls.startDate).format('YYYY-MM-DD'), title: `Mulai: ${e.course.title}`, type: 'learning', link },
        ...(e.cls.endDate ? [{ id: `lrn-e-${e.id}`, date: dayjs(e.cls.endDate).format('YYYY-MM-DD'), title: `Berakhir: ${e.course.title}`, type: 'learning', link }] : []),
      ];
    });
  const agenda = useAgenda(learningAgenda, social);
  const notifs = usePortalNotifs();
  // Buka pemberitahuan: LMS ke halamannya; modul lain belum ada di prototype.
  const goLearn = (link) => {
    dispatch(setRole(['peserta', 'atasan'].includes(role) ? role : 'peserta'));
    navigate(link);
  };
  const openNotif = (n) => {
    if (!n.read) notifs.patch([n.id], { read: true });
    if (n.module === 'lms') {
      goLearn(n.link);
    } else open(n.module);
  };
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
        {/* Ornamen batik di kiri dan kanan, memudar ke tengah; disembunyikan di ponsel. */}
        <Box sx={{ position: 'absolute', left: -24, top: 16, maskImage: 'linear-gradient(to right, #000 35%, transparent)', WebkitMaskImage: 'linear-gradient(to right, #000 35%, transparent)', '@media (max-width: 600px)': { display: 'none' } }}>
          <BatikPattern />
        </Box>
        <Box sx={{ position: 'absolute', right: -24, top: 16, maskImage: 'linear-gradient(to left, #000 35%, transparent)', WebkitMaskImage: 'linear-gradient(to left, #000 35%, transparent)', '@media (max-width: 600px)': { display: 'none' } }}>
          <BatikPattern flip />
        </Box>
        <Container size={1440} pt={phone ? 20 : 40} sx={{ position: 'relative' }}>
          <SimpleGrid cols={2} spacing={phone ? 20 : 32} breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            <Group noWrap spacing="xl" align="center">
              <Stack spacing={phone ? 6 : 14} justify="center" sx={{ flex: 1, minWidth: 0 }}>
                <Text size="sm" sx={{ opacity: 0.8 }}>
                  {dayjs().format('dddd, D MMMM YYYY')}
                </Text>
                <Title order={1} sx={{ fontSize: 34, lineHeight: 1.2, letterSpacing: -0.4, '@media (max-width: 600px)': { fontSize: 26 } }}>
                  {greeting()}, {user.firstName}!
                </Title>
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
                {/* Profil sosial Portaverse Knowledge (data contoh KMS). */}
                <SocialStats social={social} onOpen={() => open('kms', 'profil sosial Anda')} />
              </Stack>
              {/* Ilustrasi kapal dinonaktifkan sementara; hapus komentar untuk menampilkannya lagi. */}
              {/* <ShipCard /> */}
            </Group>
            <NotifCard notifs={notifs} onOpen={openNotif} onSeeAll={() => setNotifOpen(true)} />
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

        {/* Banner event, lomba, dan job bidding dari Kelola Banner (Superadmin dan Admin Corpu Pusat). */}
        {banners.data?.length > 0 && (
          <Box mt="lg">
            <BannerCarousel banners={banners.data} />
          </Box>
        )}

        {/* Statistik dan Agenda berdampingan dengan tinggi sama; bertumpuk di layar sempit */}
        <SimpleGrid mt={40} cols={2} spacing={32} breakpoints={[{ maxWidth: 'md', cols: 1, spacing: 40 }]}>
        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Title order={3}>Statistik Penting</Title>
          <Text size="sm" color="dimmed" mb="md">
            Ringkasan kinerja dan pembelajaran Anda.
          </Text>
          <Box
            p={phone ? 'xs' : 'md'}
            sx={(t) => ({ flex: 1, display: 'flex', borderRadius: phone ? 18 : 22, background: `linear-gradient(135deg, ${t.colors.pelindo[7]}, ${t.colors.pelindo[8]})` })}
          >
            <SimpleGrid cols={2} spacing={phone ? 8 : 'md'} breakpoints={[{ maxWidth: 600, cols: 1 }]} sx={{ flex: 1 }}>
              <StatTile icon={IconChartBar} color="red" row={phone} label="Nilai Kinerja Individu 2024" value={21.59} format={(n) => n.toFixed(2)} foot="Portaverse Performance" hint="Nilai kinerja individu tahun terakhir dari Portaverse Performance." />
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

        <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Box mb="md">
            <Title order={3}>Agenda</Title>
            <Text size="sm" color="dimmed">
              Jadwal kelas dan kegiatan Anda.
            </Text>
          </Box>
          <AgendaCard agenda={agenda} selfNipp={user.nipp} onOpen={goLearn} />
        </Box>
        </SimpleGrid>

        <CommunitySection social={social} onOpen={(c) => open('kms', `komunitas ${c.name}`)} />
      </Container>

      <Footer />

      <NotifDrawer opened={notifOpen} onClose={() => setNotifOpen(false)} notifs={notifs} onOpen={openNotif} />

      <Modal opened={!!missing} onClose={() => setMissing(null)} centered radius="lg" withCloseButton={false} size={420}>
        {missing && (
          <Stack align="center" spacing="sm" py="sm" sx={{ textAlign: 'center' }}>
            <Box sx={{ width: 80, height: 80, borderRadius: 22, background: missing.bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ModuleArt m={missing} size={60} />
            </Box>
            <Text weight={700} size="lg">
              {missing.code} — {missing.name}
            </Text>
            <Text size="sm" color="dimmed">
              {missing.target ? `Di Portaverse, ${missing.target} dibuka di modul ${missing.code}.` : `Di Portaverse, kartu ini langsung membuka modul ${missing.code}.`} Prototype ini baru berisi modul Learning (LMS).
            </Text>
            <Group mt="sm">
              <Button variant="default" onClick={() => setMissing(null)}>
                Tutup
              </Button>
              <Button
                rightIcon={<IconArrowRight size={16} />}
                sx={{ background: missing.color, '&:hover': { background: missing.color, filter: 'brightness(0.92)' } }}
                onClick={() => {
                  setMissing(null);
                  showNotification({ color: 'gray', title: `Modul ${missing.code} belum ada di prototype`, message: `Di Portaverse, tombol ini membuka ${missing.target || `modul ${missing.code}`}.` });
                }}
              >
                Buka {missing.code}
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </Box>
  );
}
