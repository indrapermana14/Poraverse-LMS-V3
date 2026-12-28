import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Avatar,
  Badge,
  Box,
  Collapse,
  Divider,
  Drawer,
  Group,
  Kbd,
  Menu,
  Popover,
  ScrollArea,
  Stack,
  Text,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { openSpotlight } from '@mantine/spotlight';
import { useMediaQuery } from '@mantine/hooks';
import {
  IconBook,
  IconCheck,
  IconChevronDown,
  IconChevronUp,
  IconHelpCircle, IconHistory, IconRoute, IconTicket,
  IconLayoutSidebarLeftCollapse,
  IconLayoutSidebarLeftExpand,
  IconLogout,
  IconMenu2,
  IconSearch,
  IconUser,
  IconArrowsExchange,
} from '@tabler/icons-react';
import { useDispatch, useSelector } from 'react-redux';
import VendorAccessGate from '@/components/VendorAccess';
import { Outlet, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { setRole, toggleSidebar } from '@/app/sessionSlice';
import { usePartnerSwitch } from '@/components/partnerSwitch';
import { ui } from '@/app/theme';
import AppsPopover from '@/components/AppsPopover';
import ErrorBoundary from '@/components/ErrorBoundary';
import NotificationBell from '@/components/NotificationBell';
import RoleSwitcher from '@/components/RoleSwitcher';
import { useAdminStats, usePermissions, useUserFor } from '@/data/hooks';
import { initials } from '@/data/format';
import HelpButton, { helpBase, openHelp } from '@/modules/guide/HelpButton';
import ChangelogModal, { openChangelog } from '@/components/ChangelogModal';
import { openTourChooser } from '@/modules/tour/TourHost';
import PortaverseLogo from '@/components/PortaverseLogo';
import { CURRENT_VERSION } from '@/data/changelog';
import { guideLink } from '@/modules/guide/guideLink';
import { ADMIN_FOOTER_LINK, ADMIN_NAV } from './navConfig';

const SIDEBAR_W = 290;
const RAIL_W = 80;

function LogoMark({ size = 34 }) {
  return <PortaverseLogo size={size} />;
}

function useIsActive() {
  const { pathname } = useLocation();
  return (to, exact) => !!matchPath({ path: to, end: !!exact }, pathname);
}

function NavItem({ item, collapsed, badge }) {
  const navigate = useNavigate();
  const isActive = useIsActive();
  const Icon = item.icon;
  const childActive = item.children?.some((c) => isActive(c.to, c.exact));
  // Saat sidebar diciutkan, menu induk ikut tampak aktif bila salah satu turunannya aktif.
  const active = item.to ? isActive(item.to, item.exact) : collapsed && !!childActive;
  const [open, setOpen] = useState(childActive);

  useEffect(() => {
    if (childActive) setOpen(true);
  }, [childActive]);

  const onClick = () => {
    if (item.children) {
      // Sidebar ciut: turunan dipilih lewat menu melayang (lihat di bawah).
      if (!collapsed) setOpen((o) => !o);
    } else {
      navigate(item.to);
    }
  };

  const button = (
    <UnstyledButton
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      sx={(t) => ({
        width: '100%',
        borderRadius: 14,
        padding: collapsed ? '12px 0' : '12px 14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: collapsed ? 'center' : 'flex-start',
        gap: 14,
        background: active ? t.colors.pelindo[7] : 'transparent',
        color: active ? '#fff' : t.colors.gray[8],
        border: active ? `2px solid ${t.colors.pelindo[8]}` : '2px solid transparent',
        '&:hover': { background: active ? t.colors.pelindo[7] : t.colors.gray[0] },
      })}
    >
      <Box sx={{ position: 'relative', display: 'flex' }}>
        <Icon size={22} stroke={1.6} />
        {collapsed && badge > 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: -4,
              right: -6,
              width: 9,
              height: 9,
              borderRadius: 9,
              background: '#F04438',
            }}
          />
        )}
      </Box>
      {!collapsed && (
        <>
          <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
            <Text sx={{ fontSize: 16, fontWeight: 500, lineHeight: 1.3 }}>{item.label}</Text>
            <Text size="xs" sx={{ opacity: active ? 0.9 : 0.75, lineHeight: 1.4, fontSize: 13 }}>
              {item.description}
            </Text>
          </Box>
          {badge > 0 && (
            <Badge size="sm" color={active ? 'gray' : 'red'} variant={active ? 'white' : 'filled'}>
              {badge}
            </Badge>
          )}
          {item.children && (open ? <IconChevronUp size={18} /> : <IconChevronDown size={18} />)}
        </>
      )}
    </UnstyledButton>
  );

  return (
    <Box>
      {collapsed && item.children ? (
        // Sidebar ciut: turunan tampil sebagai menu melayang di kanan ikon,
        // terbuka saat ikon disentuh kursor atau diklik.
        <Menu trigger="hover" openDelay={60} closeDelay={150} position="right-start" offset={12} withinPortal zIndex={400} shadow="md" radius="md" width={220}>
          <Menu.Target>{button}</Menu.Target>
          <Menu.Dropdown>
            <Menu.Label>{item.label}</Menu.Label>
            {item.children.map((c) => {
              const a = isActive(c.to, c.exact);
              return (
                <Menu.Item
                  key={c.to}
                  onClick={() => navigate(c.to)}
                  rightSection={a ? <IconCheck size={14} /> : null}
                  sx={(t) => ({ fontWeight: a ? 600 : 500, color: a ? t.colors.pelindo[7] : undefined, background: a ? t.colors.pelindo[0] : undefined })}
                >
                  {c.label}
                </Menu.Item>
              );
            })}
          </Menu.Dropdown>
        </Menu>
      ) : collapsed ? (
        // Portal: tanpa ini tooltip terpotong oleh ScrollArea sidebar.
        <Tooltip label={item.label} position="right" withArrow withinPortal offset={12} zIndex={400}>
          {button}
        </Tooltip>
      ) : (
        button
      )}
      {item.children && !collapsed && (
        <Collapse in={open}>
          <Stack spacing={4} mt={6} ml={40} mr={6}>
            {item.children.map((c) => {
              const a = isActive(c.to, c.exact);
              return (
                <UnstyledButton
                  key={c.to}
                  onClick={() => navigate(c.to)}
                  sx={(t) => ({
                    padding: '11px 16px',
                    borderRadius: 12,
                    fontSize: 14,
                    fontWeight: 500,
                    color: a ? t.colors.pelindo[7] : t.colors.gray[8],
                    background: a ? t.colors.pelindo[0] : 'transparent',
                    border: `1.5px solid ${a ? t.colors.pelindo[7] : 'transparent'}`,
                    '&:hover': { background: a ? t.colors.pelindo[0] : t.colors.gray[0] },
                  })}
                >
                  {c.label}
                </UnstyledButton>
              );
            })}
          </Stack>
        </Collapse>
      )}
    </Box>
  );
}

function ProfileRow({ user, collapsed }) {
  const partnerSwitch = usePartnerSwitch();
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [opened, setOpened] = useState(false);
  return (
    <Popover opened={opened} onChange={setOpened} position="top-start" width={248} shadow="md" radius="md">
      <Popover.Target>
        <UnstyledButton
          onClick={() => setOpened((o) => !o)}
          sx={(t) => ({
            width: '100%',
            borderRadius: 12,
            padding: collapsed ? '8px 0' : '8px 10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: collapsed ? 'center' : 'flex-start',
            gap: 12,
            '&:hover': { background: t.colors.gray[0] },
          })}
        >
          <Avatar radius="xl" color="pelindo" size={40}>
            {initials(user.name)}
          </Avatar>
          {!collapsed && (
            <>
              <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
                <Text size="sm" weight={600} lineClamp={1} sx={{ textTransform: 'uppercase' }}>
                  {user.name}
                </Text>
                <Text size="xs" color="dimmed">
                  {user.nipp}
                </Text>
              </Box>
              {opened ? <IconChevronDown size={18} /> : <IconChevronUp size={18} />}
            </>
          )}
        </UnstyledButton>
      </Popover.Target>
      <Popover.Dropdown p={0}>
        <Box p="sm">
          <Text size="sm" weight={600} sx={{ textTransform: 'uppercase' }}>
            {user.name}
          </Text>
          <Text size="xs" color="dimmed">
            {user.title} · {user.org}
          </Text>
        </Box>
        <Divider />
        <UnstyledButton
          onClick={
            user.role === 'trainer'
              ? () => {
                  setOpened(false);
                  navigate('/trainer/profil');
                }
              : undefined
          }
          sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', '&:hover': { background: t.colors.gray[0] } })}
        >
          <IconUser size={18} />
          <Text size="sm">Profil Saya</Text>
        </UnstyledButton>
        <Divider />
        {partnerSwitch && (
          <>
            <UnstyledButton
              onClick={() => {
                setOpened(false);
                partnerSwitch.onClick();
              }}
              sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', '&:hover': { background: t.colors.gray[0] } })}
            >
              <IconArrowsExchange size={18} />
              <Text size="sm">{partnerSwitch.label}</Text>
            </UnstyledButton>
            <Divider />
          </>
        )}
        <UnstyledButton
          component="a"
          href={guideLink(user.role, pathname)}
          target="_blank"
          onClick={() => setOpened(false)}
          sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', '&:hover': { background: t.colors.gray[0] } })}
        >
          <IconBook size={18} />
          <Text size="sm">Panduan</Text>
        </UnstyledButton>
        <Divider />
        <UnstyledButton
          onClick={() => {
            setOpened(false);
            openTourChooser();
          }}
          sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', '&:hover': { background: t.colors.gray[0] } })}
        >
          <IconRoute size={18} />
          <Text size="sm">Tutorial singkat</Text>
        </UnstyledButton>
        <Divider />
        <UnstyledButton
          onClick={() => {
            setOpened(false);
            openHelp();
          }}
          sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', '&:hover': { background: t.colors.gray[0] } })}
        >
          <IconHelpCircle size={18} />
          <Text size="sm">Tanya jawab</Text>
        </UnstyledButton>
        <Divider />
        <UnstyledButton
          onClick={() => {
            setOpened(false);
            navigate(`${helpBase(user.role)}/tiket`);
          }}
          sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', '&:hover': { background: t.colors.gray[0] } })}
        >
          <IconTicket size={18} />
          <Text size="sm">Submit Ticket</Text>
        </UnstyledButton>
        <Divider />
        <UnstyledButton
          onClick={() => {
            setOpened(false);
            openChangelog();
          }}
          sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', '&:hover': { background: t.colors.gray[0] } })}
        >
          <IconHistory size={18} />
          <Text size="sm">Riwayat Versi · {CURRENT_VERSION}</Text>
        </UnstyledButton>
        <Divider />
        <UnstyledButton
          onClick={() => {
            dispatch(setRole(null));
            navigate('/masuk');
          }}
          sx={(t) => ({ display: 'flex', gap: 10, padding: '12px 14px', width: '100%', color: t.colors.red[7], '&:hover': { background: t.colors.red[0] } })}
        >
          <IconLogout size={18} />
          <Text size="sm">Keluar</Text>
        </UnstyledButton>
      </Popover.Dropdown>
    </Popover>
  );
}

function Sidebar({ role, collapsed, inDrawer = false }) {
  const navigate = useNavigate();
  const user = useUserFor(role);
  const stats = useAdminStats();
  const badges = {
    review: stats.data?.byStatus.IN_REVIEW || 0,
    approvals:
      (stats.data?.pendingParticipants || 0) + (stats.data?.pendingTopups || 0) + (stats.data?.pendingTrainers || 0) + (stats.data?.pendingSkills || 0) + (stats.data?.pendingWalletPayments || 0) + (stats.data?.pendingCertificates || 0),
    contentReview: (stats.data?.contentReview || 0) + (role === 'vendor' ? 0 : stats.data?.contentNoSubcon || 0),
    adminTasks: stats.data?.adminTasks || 0,
    vendorTasks: (stats.data?.vendorRequestAction || 0) + (stats.data?.contentReview || 0) + (stats.data?.contentNoSubcon || 0),
    requests: stats.data?.openRequests || 0,
  };
  const FooterIcon = ADMIN_FOOTER_LINK.icon;
  // Menu mengikuti hak "Lihat" di Manajemen Role (Superadmin).
  const can = usePermissions(role);
  const items = ADMIN_NAV[role].filter((item) => can(item.perm)).map((item) => (item.children ? { ...item, children: item.children.filter((x) => can(x.perm)) } : item)).filter((item) => !item.children || item.children.length);

  return (
    <Box
      component="nav"
      sx={{
        ...(inDrawer ? { background: '#fff' } : ui.card),
        '@media print': { display: 'none' },
        width: inDrawer ? '100%' : collapsed ? RAIL_W : SIDEBAR_W,
        flexShrink: 0,
        position: inDrawer ? 'relative' : 'sticky',
        top: inDrawer ? 0 : 18,
        height: inDrawer ? '100vh' : 'calc(100vh - 36px)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 160ms ease',
        overflow: 'hidden',
      }}
    >
      <Group
        spacing={14}
        px={collapsed ? 0 : 22}
        position={collapsed ? 'center' : 'left'}
        sx={{ height: 76, flexShrink: 0 }}
        noWrap
      >
        <LogoMark />
        {!collapsed && (
          <Box>
            <Text sx={{ fontSize: 20, fontWeight: 700, lineHeight: 1.1 }}>Portaverse</Text>
            <Text size="xs" color="dimmed">
              Learning
            </Text>
          </Box>
        )}
      </Group>
      <Divider mx={collapsed ? 12 : 18} />
      <ScrollArea sx={{ flex: 1, flexGrow: '1 !important' }} px={collapsed ? 12 : 14} py={14}>
        <Stack spacing={6}>
          {items.map((item) => (
            <NavItem key={item.label} item={item} collapsed={collapsed} badge={item.badgeKey ? badges[item.badgeKey] : 0} />
          ))}
        </Stack>
      </ScrollArea>
      {/* Trainer eksternal tidak punya portal peserta. */}
      {user.trainerKind !== 'external' && (
        <>
          <Divider mx={collapsed ? 12 : 18} />
          <Box px={collapsed ? 12 : 14} py={10}>
            <UnstyledButton
              onClick={() => navigate('/belajar/jelajah')}
              sx={(t) => ({
                width: '100%',
                borderRadius: 14,
                padding: collapsed ? '12px 0' : '12px 14px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: collapsed ? 'center' : 'flex-start',
                gap: 14,
                color: t.colors.gray[8],
                '&:hover': { background: t.colors.gray[0] },
              })}
            >
              <FooterIcon size={22} stroke={1.6} />
              {!collapsed && (
                <Box>
                  <Text sx={{ fontSize: 16, fontWeight: 500, lineHeight: 1.3 }}>{ADMIN_FOOTER_LINK.label}</Text>
                  <Text size="xs" color="dimmed" sx={{ fontSize: 13 }}>
                    {ADMIN_FOOTER_LINK.description}
                  </Text>
                </Box>
              )}
            </UnstyledButton>
          </Box>
        </>
      )}
      <Divider mx={collapsed ? 12 : 18} />
      <Box px={collapsed ? 8 : 12} py={10}>
        <ProfileRow user={user} collapsed={collapsed} />
      </Box>
    </Box>
  );
}

function TopBar({ role, collapsed, mobile, compact, onOpenMenu }) {
  const dispatch = useDispatch();
  const { pathname } = useLocation();
  const user = useUserFor(role);
  return (
    // Lapisan latar menutup konten yang tergulir di atas bilah atas.
    <Box sx={{ '@media print': { display: 'none' }, position: 'sticky', top: 0, zIndex: 20, marginTop: mobile ? -10 : -18, paddingTop: mobile ? 10 : 18, background: ui.pageBg }}>
    <Box
      sx={{
        ...ui.card,
        height: mobile ? 64 : 76,
        display: 'flex',
        alignItems: 'center',
        gap: mobile ? 8 : 16,
        padding: mobile ? '0 8px 0 8px' : '0 16px 0 14px',
      }}
    >
      {mobile ? (
        <ActionIcon size={40} radius="md" variant="subtle" color="gray" onClick={onOpenMenu} aria-label="Buka menu">
          <IconMenu2 size={22} />
        </ActionIcon>
      ) : (
      <Tooltip label={collapsed ? 'Buka sidebar' : 'Ciutkan sidebar'} withArrow>
        <ActionIcon
          size={40}
          radius="md"
          variant="subtle"
          color="gray"
          onClick={() => dispatch(toggleSidebar())}
          aria-label={collapsed ? 'Buka sidebar' : 'Ciutkan sidebar'}
        >
          {collapsed ? <IconLayoutSidebarLeftExpand size={20} /> : <IconLayoutSidebarLeftCollapse size={20} />}
        </ActionIcon>
      </Tooltip>
      )}
      <Box sx={{ minWidth: 0, flex: compact ? 1 : undefined }}>
        <Text weight={700} sx={{ fontSize: mobile ? 15 : 17 }} lineClamp={1}>
          Hey, {user.firstName}
        </Text>
        <Text size={mobile ? 'xs' : 'sm'} color="dimmed" lineClamp={1}>
          {user.title} · {user.org}
        </Text>
      </Box>
      {compact ? (
        <Tooltip label={role === 'trainer' ? 'Cari menu' : 'Cari kursus, pengajuan, atau menu'} withArrow>
          <ActionIcon size={40} radius="md" variant="subtle" color="gray" onClick={() => openSpotlight()} aria-label="Cari" ml="auto">
            <IconSearch size={20} />
          </ActionIcon>
        </Tooltip>
      ) : (
      <UnstyledButton
        onClick={() => openSpotlight()}
        sx={(t) => ({
          flex: 1, flexGrow: '1 !important',
          maxWidth: 540,
          marginLeft: 'auto',
          height: 46,
          borderRadius: 12,
          border: `1px solid ${ui.border}`,
          background: '#F8FAFC',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '0 10px 0 14px',
          color: t.colors.gray[6],
          '&:hover': { borderColor: t.colors.gray[4] },
        })}
      >
        <IconSearch size={18} />
        <Text size="sm" sx={{ flex: 1, flexGrow: '1 !important' }} lineClamp={1}>
          {role === 'trainer' ? 'Cari menu…' : 'Cari kursus, pengajuan, atau menu…'}
        </Text>
        <Kbd size="xs">⌘ K</Kbd>
      </UnstyledButton>
      )}
      <Group spacing={4} noWrap ml={compact ? 0 : 'auto'} sx={{ flexShrink: 0 }}>
        <RoleSwitcher compact={compact} />
        <NotificationBell />
        <AppsPopover />
        <Tooltip label="Panduan halaman ini" withArrow>
          <ActionIcon size={40} radius="md" variant="subtle" color="gray" aria-label="Panduan (tab baru)" component="a" href={guideLink(role, pathname)} target="_blank" sx={{ '@media (max-width: 600px)': { display: 'none' } }}>
            <IconBook size={20} />
          </ActionIcon>
        </Tooltip>
        <HelpButton role={role} />
        <ChangelogModal />
      </Group>
    </Box>
    </Box>
  );
}

export default function AdminLayout({ role: areaRole }) {
  const sessionRole = useSelector((s) => s.session.role);
  // Area /crpu dipakai Admin Corpu Pusat dan Admin Corpu Entitas.
  // Superadmin juga memakai area /crpu (semua fitur LMS) dengan menunya sendiri.
  const role = areaRole === 'crpu' && ['crpu', 'entitas', 'superadmin'].includes(sessionRole) ? sessionRole : areaRole;
  const collapsed = useSelector((s) => s.session.sidebarCollapsed);
  const { pathname } = useLocation();
  // Ponsel dan tablet: sidebar jadi laci dari kiri, supaya isi tidak terhimpit
  // sidebar. Layar sedang: bilah atas diringkas.
  const mobile = useMediaQuery('(max-width: 1024px)');
  const compact = useMediaQuery('(max-width: 1100px)');
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [pathname]);
  // Tutorial singkat dibuka dari menu profil di dalam drawer: tutup drawer supaya tidak menutupi sorotan.
  useEffect(() => {
    const close = () => setMenuOpen(false);
    window.addEventListener('tutorial-singkat', close);
    return () => window.removeEventListener('tutorial-singkat', close);
  }, []);

  return (
    <Box sx={{ display: 'flex', gap: mobile ? 0 : 24, padding: mobile ? 10 : 18, minHeight: '100vh', background: ui.pageBg }}>
      {mobile ? (
        <Drawer opened={menuOpen} onClose={() => setMenuOpen(false)} size={300} padding={0} withCloseButton={false} aria-label="Menu navigasi">
          <Sidebar role={role} collapsed={false} inDrawer />
        </Drawer>
      ) : (
        <Sidebar role={role} collapsed={collapsed} />
      )}
      <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
        <TopBar role={role} collapsed={collapsed} mobile={mobile} compact={compact} onOpenMenu={() => setMenuOpen(true)} />
        <Box pt={mobile ? 20 : 32} pb={48} sx={{ maxWidth: 1360, margin: '0 auto' }}>
          <ErrorBoundary resetKey={pathname}>
            <VendorAccessGate>
              <Outlet />
            </VendorAccessGate>
          </ErrorBoundary>
        </Box>
      </Box>
    </Box>
  );
}
