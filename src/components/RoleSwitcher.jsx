import { ActionIcon, Badge, Button, Menu, Text, Tooltip } from '@mantine/core';
import { IconChevronDown, IconRefresh, IconUserCircle } from '@tabler/icons-react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setRole } from '@/app/sessionSlice';
import { ROLE_LABELS } from '@/data/seed';
import { useResetData } from '@/data/hooks';

const HOME = { superadmin: '/admin', vendor: '/vendor', crpu: '/crpu', entitas: '/crpu', subcon: '/subcon', trainer: '/trainer', atasan: '/belajar', peserta: '/belajar' };

// Khusus prototype: pengganti login supaya satu orang bisa mencoba semua peran.
// compact: hanya ikon (bilah atas di layar sempit).
export default function RoleSwitcher({ compact = false }) {
  const role = useSelector((s) => s.session.role);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const reset = useResetData();

  const go = (r) => {
    dispatch(setRole(r));
    navigate(HOME[r]);
  };

  return (
    <Menu position="bottom-end" width={240} shadow="md">
      <Menu.Target>
        {compact ? (
          <Tooltip label={`Peran: ${ROLE_LABELS[role] || 'Pilih peran'}`} withArrow>
            <ActionIcon size={40} radius="md" variant="default" sx={{ borderStyle: 'dashed' }} aria-label="Ganti peran">
              <IconUserCircle size={20} />
            </ActionIcon>
          </Tooltip>
        ) : (
        <Button
          variant="default"
          radius="md"
          rightIcon={<IconChevronDown size={16} />}
          leftIcon={<IconUserCircle size={18} />}
          sx={{ borderStyle: 'dashed' }}
        >
          <Text size="sm" weight={500}>
            {ROLE_LABELS[role] || 'Pilih peran'}
          </Text>
        </Button>
        )}
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>
          Lihat prototype sebagai{' '}
          <Badge size="xs" color="gray" variant="outline" ml={4}>
            Prototype
          </Badge>
        </Menu.Label>
        {Object.entries(ROLE_LABELS).map(([key, label]) => (
          <Menu.Item key={key} onClick={() => go(key)} sx={key === role ? { fontWeight: 600 } : undefined}>
            {label}
          </Menu.Item>
        ))}
        <Menu.Divider />
        <Menu.Item icon={<IconRefresh size={16} />} color="red" onClick={() => reset.mutate()}>
          Atur ulang data contoh
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}

export { HOME as ROLE_HOME };
