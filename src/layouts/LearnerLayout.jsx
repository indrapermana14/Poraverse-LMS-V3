import { useEffect } from 'react';
import { useMediaQuery } from '@mantine/hooks';
import { ActionIcon, Avatar, Box, Container, Group, Menu, Text, UnstyledButton } from '@mantine/core';
import { IconBook, IconClock, IconHeart, IconHelpCircle, IconHistory, IconRoute, IconTicket, IconLogout, IconShieldLock } from '@tabler/icons-react';
import { useDispatch, useSelector } from 'react-redux';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { setRole } from '@/app/sessionSlice';
import HelpButton, { openHelp } from '@/modules/guide/HelpButton';
import ChangelogModal, { openChangelog } from '@/components/ChangelogModal';
import { openTourChooser } from '@/modules/tour/TourHost';
import { CURRENT_VERSION } from '@/data/changelog';
import { guideLink } from '@/modules/guide/guideLink';
import AppsPopover from '@/components/AppsPopover';
import ErrorBoundary from '@/components/ErrorBoundary';
import NotificationBell from '@/components/NotificationBell';
import RoleSwitcher from '@/components/RoleSwitcher';
import { USERS } from '@/data/seed';
import { useAchievements, usePermissions } from '@/data/hooks';
import { formatLH, initials } from '@/data/format';
import { LEARNER_NAV, TEAM_NAV } from './navConfig';

// Titik patah header: di layar sedang jarak dirapatkan dan label LH
// disembunyikan; di layar sempit menu pindah ke baris kedua yang bisa digeser.
// Ponsel (catatan user 2026-11-18): menu pindah ke bilah bawah berikon.
const MEDIUM = '@media (max-width: 1320px)';
const NARROW = '@media (max-width: 1180px)';
const PHONE = '@media (max-width: 768px)';

// Sisi peserta: menu atas dan katalog berbasis kartu, tanpa sidebar.
// Atasan adalah pegawai biasa yang punya bawahan: menu peserta ditambah Tim Saya.
export default function LearnerLayout() {
  const role = useSelector((s) => s.session.role) === 'atasan' ? 'atasan' : 'peserta';
  const user = USERS[role];
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const ach = useAchievements();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const inClassroom = /^\/belajar\/kelas\//.test(pathname);
  const phone = useMediaQuery('(max-width: 768px)');

  const can = usePermissions('peserta');
  const items = [...LEARNER_NAV.filter((item) => can(item.perm)), ...(role === 'atasan' ? TEAM_NAV : [])];
  const navLinks = items.map((item) => (
    <Box
      key={item.to}
      component={NavLink}
      to={item.to}
      end={item.exact}
      sx={(t) => ({
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        padding: '0 14px',
        fontSize: 15,
        fontWeight: 500,
        whiteSpace: 'nowrap',
        flexShrink: 0,
        color: t.colors.gray[7],
        textDecoration: 'none',
        borderBottom: '2px solid transparent',
        '&.active': { color: t.colors.pelindo[7], borderBottomColor: t.colors.pelindo[7], fontWeight: 600 },
        '&:hover': { color: t.colors.pelindo[7] },
        [MEDIUM]: { padding: '0 10px' },
      })}
    >
      {item.label}
    </Box>
  ));

  return (
    <Box sx={{ minHeight: '100vh', background: '#F3F5F8' }}>
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: '#fff',
          borderBottom: '1px solid #E4E8EE',
        }}
      >
        <Container size={1440} sx={{ height: 68, display: 'flex', alignItems: 'center', gap: 28, [MEDIUM]: { gap: 12 }, [NARROW]: { height: 60 } }}>
          <UnstyledButton onClick={() => navigate('/belajar')} sx={{ flexShrink: 0 }}>
            <Group spacing={10} noWrap>
              <Box
                sx={(t) => ({
                  width: 32,
                  height: 32,
                  borderRadius: 10,
                  background: t.colors.pelindo[7],
                  color: '#fff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: 18,
                })}
              >
                p
              </Box>
              <Box sx={{ '@media (max-width: 480px)': { display: 'none' } }}>
                <Text weight={700} sx={{ fontSize: 17, lineHeight: 1.1 }}>
                  Portaverse
                </Text>
                <Text size="xs" color="dimmed" sx={{ lineHeight: 1.1 }}>
                  Learning
                </Text>
              </Box>
            </Group>
          </UnstyledButton>

          <Group spacing={4} noWrap sx={{ height: '100%', [NARROW]: { display: 'none' } }}>
            {navLinks}
          </Group>

          <Group spacing={10} noWrap ml="auto">
            <UnstyledButton
              onClick={() => navigate('/belajar')}
              sx={(t) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '6px 12px',
                borderRadius: 999,
                background: t.colors.pelindo[0],
                color: t.colors.pelindo[8],
                whiteSpace: 'nowrap',
                [MEDIUM]: { '& .lh-label': { display: 'none' } },
                '@media (max-width: 480px)': { display: 'none' },
              })}
            >
              <IconClock size={16} />
              <Text size="sm" weight={600}>
                {ach.data ? formatLH(ach.data.totalSeconds) : '…'}
              </Text>
              <Text size="xs" className="lh-label" sx={{ opacity: 0.8 }}>
                LH tahun ini
              </Text>
            </UnstyledButton>
            <RoleSwitcher compact={phone} />
            <ActionIcon size={40} radius="md" variant="subtle" color="gray" aria-label="Panduan (tab baru)" title="Panduan halaman ini" component="a" href={guideLink(role, pathname)} target="_blank" sx={{ [PHONE]: { display: 'none' } }}>
              <IconBook size={20} />
            </ActionIcon>
            <HelpButton role={role} />
            <ChangelogModal />
            <NotificationBell />
            <Box sx={{ [PHONE]: { display: 'none' } }}>
              <AppsPopover />
            </Box>
            <Menu position="bottom-end" width={240} shadow="md">
              <Menu.Target>
                <UnstyledButton aria-label="Menu akun">
                  <Avatar radius="xl" color="pelindo">
                    {initials(user.name)}
                  </Avatar>
                </UnstyledButton>
              </Menu.Target>
              <Menu.Dropdown>
                <Box px="sm" py={6}>
                  <Text size="sm" weight={600}>
                    {user.name}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {user.nipp} · {user.title}
                  </Text>
                </Box>
                <Menu.Divider />
                <Menu.Item icon={<IconBook size={16} />} component="a" href={guideLink(role, pathname)} target="_blank">
                  Panduan
                </Menu.Item>
                <Menu.Item icon={<IconHelpCircle size={16} />} onClick={openHelp}>
                  Tanya jawab
                </Menu.Item>
                <Menu.Item icon={<IconRoute size={16} />} onClick={openTourChooser}>
                  Tutorial singkat
                </Menu.Item>
                <Menu.Item icon={<IconHistory size={16} />} onClick={openChangelog}>
                  Riwayat Versi · {CURRENT_VERSION}
                </Menu.Item>
                <Menu.Item icon={<IconTicket size={16} />} onClick={() => navigate('/belajar/tiket')}>
                  Submit Ticket
                </Menu.Item>
                <Menu.Item icon={<IconHeart size={16} />} onClick={() => navigate('/belajar?minat=1')}>
                  Minat saya
                </Menu.Item>
                {can('learn.roleaccess') && (
                  <Menu.Item icon={<IconShieldLock size={16} />} onClick={() => navigate('/belajar/akses-role')}>
                    Akses role saya
                  </Menu.Item>
                )}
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
        </Container>
        <Box
          component="nav"
          aria-label="Menu peserta"
          sx={{
            display: 'none',
            height: 44,
            overflowX: 'auto',
            borderTop: '1px solid #E4E8EE',
            padding: '0 6px',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': { display: 'none' },
            [NARROW]: { display: 'flex' },
            [PHONE]: { display: 'none' },
          }}
        >
          {navLinks}
        </Box>
      </Box>
      <Box component="main" py={inClassroom ? 24 : 32} sx={{ [PHONE]: { paddingTop: inClassroom ? 12 : 20, paddingBottom: inClassroom ? 12 : 88 } }}>
        <ErrorBoundary resetKey={pathname}>
          <Outlet />
        </ErrorBoundary>
      </Box>
      {phone && !inClassroom && (
        <Box
          component="nav"
          aria-label="Menu bawah"
          sx={{
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 40,
            background: '#fff',
            borderTop: '1px solid #E4E8EE',
            display: 'grid',
            gridTemplateColumns: `repeat(${items.length}, 1fr)`,
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Box
                key={item.to}
                component={NavLink}
                to={item.to}
                end={item.exact}
                sx={(t) => ({
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 2,
                  padding: '8px 0 10px',
                  fontSize: 12,
                  fontWeight: 500,
                  color: t.colors.gray[6],
                  textDecoration: 'none',
                  '&.active': { color: t.colors.pelindo[7], fontWeight: 700 },
                })}
              >
                {Icon && <Icon size={22} />}
                {item.label}
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
