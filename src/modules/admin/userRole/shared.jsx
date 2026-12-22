// Komponen kecil yang dipakai bersama di User & Role Management.
import { Avatar, Badge, Box, Button, Group, Text } from '@mantine/core';
import { initials } from '@/data/format';

export const KIND_LABEL = { INTERNAL: 'User Internal', EXTERNAL: 'User External' };

export function KindBadge({ kind }) {
  return (
    <Badge color={kind === 'EXTERNAL' ? 'orange' : 'blue'} variant="light" sx={{ textTransform: 'none' }}>
      {KIND_LABEL[kind] || kind}
    </Badge>
  );
}

export function UserCell({ name, nipp, email, sub }) {
  return (
    <Group spacing={10} noWrap>
      <Avatar radius="xl" size={34} color="pelindo">
        {initials(name)}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Text size="sm" weight={600} lineClamp={1}>
          {name}
          {nipp && nipp !== '-' ? (
            <Text span size="xs" color="dimmed" weight={400}>
              {' '}
              · {nipp}
            </Text>
          ) : null}
        </Text>
        {sub && (
          <Text size="xs" color="dimmed" lineClamp={1}>
            {sub}
          </Text>
        )}
        <Text size="xs" color="dimmed" lineClamp={1}>
          {email}
        </Text>
      </Box>
    </Group>
  );
}

const STATUS = {
  WAITING: ['Waiting Approval', 'blue'],
  APPROVED: ['Approved', 'teal'],
  REJECTED: ['Rejected', 'red'],
  SKIPPED: ['Dilewati', 'gray'],
  SENT: ['Terkirim', 'teal'],
  FAILED: ['Gagal', 'red'],
  EXPIRED: ['Kadaluwarsa', 'gray'],
  REGISTERED: ['Sudah registrasi', 'pelindo'],
  CANCELLED: ['Dibatalkan', 'gray'],
  ACTIVE: ['Active', 'teal'],
  ARCHIVED: ['Archived', 'gray'],
};
export function StatusPill({ status }) {
  const [label, color] = STATUS[status] || [status, 'gray'];
  return (
    <Badge color={color} variant="outline" radius="sm" sx={{ textTransform: 'none' }}>
      {label}
    </Badge>
  );
}

// Sub-tab bergaya tombol garis, seperti acuan Figma.
export function SubTabs({ value, onChange, items }) {
  return (
    <Group spacing={8} mb="md">
      {items.map((it) => (
        <Button
          key={it.value}
          size="sm"
          variant={value === it.value ? 'light' : 'default'}
          onClick={() => onChange(it.value)}
          rightIcon={
            it.badge ? (
              <Badge size="sm" variant="filled" sx={{ minWidth: 20, padding: '0 6px' }}>
                {it.badge}
              </Badge>
            ) : null
          }
        >
          {it.label}
        </Button>
      ))}
    </Group>
  );
}

export function SectionTitle({ title, desc, right }) {
  return (
    <Group position="apart" align="flex-end" mb="md" spacing="sm">
      <Box>
        <Text weight={700} size="lg">
          {title}
        </Text>
        <Text size="sm" color="dimmed">
          {desc}
        </Text>
      </Box>
      {right}
    </Group>
  );
}
