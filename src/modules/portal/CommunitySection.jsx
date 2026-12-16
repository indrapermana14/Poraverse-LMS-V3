// Komunitas Saya di Beranda Portaverse: CoP dan CoI yang diikuti pegawai, dengan
// anggota, aktivitas terbaru, dan agenda terdekat. Data contoh dari Portaverse
// Knowledge (KMS); klik kartu membuka modul KMS.
import { useState } from 'react';
import { Badge, Box, Group, SegmentedControl, SimpleGrid, Text, Title, Tooltip, UnstyledButton } from '@mantine/core';
import { IconArrowRight, IconCalendarEvent, IconMessageCircle, IconUsers } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { initials } from '@/data/format';
import { COMMUNITY_TYPES } from './communityData';

function ago(date) {
  const d = dayjs().startOf('day').diff(dayjs(date).startOf('day'), 'day');
  return d <= 0 ? 'hari ini' : d === 1 ? 'kemarin' : `${d} hari lalu`;
}

function soon(date) {
  const d = dayjs(date).startOf('day').diff(dayjs().startOf('day'), 'day');
  return d === 0 ? 'Hari ini' : d === 1 ? 'Besok' : `${dayjs(date).format('D MMM')} · ${d} hari lagi`;
}

function CommunityCard({ c, onOpen }) {
  const t = COMMUNITY_TYPES[c.type];
  return (
    <UnstyledButton
      onClick={() => onOpen(c)}
      aria-label={`Buka ${t.short} ${c.name} di Portaverse Knowledge`}
      sx={{
        background: '#fff',
        border: '1px solid #E4E8EE',
        borderRadius: 18,
        padding: 18,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        position: 'relative',
        overflow: 'hidden',
        transition: 'transform 160ms ease, box-shadow 160ms ease, border-color 160ms ease',
        '&:hover, &:focus-visible': { transform: 'translateY(-3px)', borderColor: t.color, boxShadow: `0 14px 28px -16px ${t.color}88` },
        '&:hover .com-go, &:focus-visible .com-go': { opacity: 1, transform: 'none' },
      }}
    >
      <Box sx={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, background: t.color }} />
      <Group position="apart" noWrap align="flex-start">
        <Group spacing={6}>
          <Tooltip label={t.hint} withinPortal multiline width={240}>
            <Badge radius="sm" sx={{ background: t.bg, color: t.color, textTransform: 'none' }}>
              {t.short}
            </Badge>
          </Tooltip>
          <Badge radius="sm" variant="outline" color="gray" sx={{ textTransform: 'none', fontWeight: 500 }}>
            {c.role}
          </Badge>
        </Group>
        {c.newPosts > 0 && (
          <Badge radius="xl" color="red" variant="filled" sx={{ textTransform: 'none' }}>
            {c.newPosts} kiriman baru
          </Badge>
        )}
      </Group>

      <Box>
        <Text weight={700} lineClamp={1}>
          {c.name}
        </Text>
        <Text size="xs" color="dimmed" lineClamp={2} mt={2}>
          {c.topic}
        </Text>
      </Box>

      <Group spacing={8} noWrap>
        <Group spacing={0} noWrap aria-hidden>
          {c.people.slice(0, 3).map((p, i) => (
            <Box key={p} sx={{ width: 30, height: 30, borderRadius: '50%', border: '2px solid #fff', marginLeft: i ? -6 : 0, background: t.bg, color: t.color, fontSize: 10, letterSpacing: -0.2, position: 'relative', zIndex: 3 - i, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {initials(p)}
            </Box>
          ))}
        </Group>
        <Group spacing={4} noWrap>
          <IconUsers size={14} color="#667085" />
          <Text size="xs" color="dimmed">
            {c.members.toLocaleString('id-ID')} anggota
          </Text>
        </Group>
      </Group>

      <Box sx={{ borderTop: '1px dashed #E4E8EE', paddingTop: 10, paddingRight: 22, display: 'flex', flexDirection: 'column', gap: 6, marginTop: 'auto' }}>
        {c.activity && (
          <Group spacing={6} noWrap align="flex-start">
            <IconMessageCircle size={15} color="#667085" style={{ flexShrink: 0, marginTop: 2 }} />
            <Text size="xs" color="dimmed" lineClamp={2}>
              <Text component="span" weight={600} color="dark">
                {c.activity.who}
              </Text>{' '}
              {c.activity.what} · {ago(c.activity.date)}
            </Text>
          </Group>
        )}
        <Group spacing={6} noWrap>
          <IconCalendarEvent size={15} color={c.agenda ? t.color : '#98A2B3'} style={{ flexShrink: 0 }} />
          <Text size="xs" color={c.agenda ? 'dark' : 'dimmed'} lineClamp={1}>
            {c.agenda ? `${c.agenda.title} · ${soon(c.agenda.date)}` : 'Belum ada agenda'}
          </Text>
        </Group>
      </Box>
      <Box className="com-go" sx={{ position: 'absolute', right: 14, bottom: 14, color: t.color, opacity: 0, transform: 'translateX(-4px)', transition: 'all 160ms ease' }}>
        <IconArrowRight size={16} />
      </Box>
    </UnstyledButton>
  );
}

export default function CommunitySection({ social, onOpen }) {
  const [type, setType] = useState('ALL');
  const rows = social.communities.filter((c) => type === 'ALL' || c.type === type);
  return (
    <Box mt={40}>
      <Group position="apart" align="flex-end" mb="md">
        <Box>
          <Title order={3}>Komunitas Saya</Title>
          <Text size="sm" color="dimmed">
            Community of Practice (CoP) untuk keahlian kerja dan Community of Interest (CoI) untuk minat, dari Portaverse Knowledge.
          </Text>
        </Box>
        <SegmentedControl
          size="xs"
          value={type}
          onChange={setType}
          data={[
            { value: 'ALL', label: `Semua (${social.communities.length})` },
            { value: 'COP', label: `CoP (${social.cop})` },
            { value: 'COI', label: `CoI (${social.coi})` },
          ]}
        />
      </Group>
      {rows.length ? (
        <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 600, cols: 1 }]}>
          {rows.map((c) => (
            <CommunityCard key={c.id} c={c} onOpen={onOpen} />
          ))}
        </SimpleGrid>
      ) : (
        <Text size="sm" color="dimmed">
          Anda belum bergabung dengan komunitas jenis ini. Cari komunitas di Portaverse Knowledge.
        </Text>
      )}
    </Box>
  );
}
