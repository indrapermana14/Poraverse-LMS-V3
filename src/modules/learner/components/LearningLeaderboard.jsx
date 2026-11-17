import { Avatar, Box, Button, Divider, Group, Paper, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconArrowUpRight, IconTrophy } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { formatLH, initials } from '@/data/format';

const MEDAL = { 1: '#F5B82E', 2: '#A9B4C2', 3: '#C9834A' };
const TOP_N = 10;

function RankBadge({ rank }) {
  const color = MEDAL[rank];
  return (
    <Box
      sx={{
        width: 28,
        height: 28,
        borderRadius: '50%',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 12,
        fontWeight: 700,
        background: color || '#EEF1F5',
        color: color ? '#fff' : '#475467',
      }}
    >
      {rank}
    </Box>
  );
}

function LeaderRow({ r }) {
  return (
    <Group
      noWrap
      spacing={12}
      px="sm"
      py={10}
      sx={{ borderRadius: 12, background: r.me ? '#EAF3FB' : 'transparent', border: r.me ? '1px solid #A8CDEC' : '1px solid transparent' }}
    >
      <RankBadge rank={r.rank} />
      <Avatar radius="xl" size={36} color={r.me ? 'pelindo' : 'gray'}>
        {initials(r.name)}
      </Avatar>
      <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
        <Text size="sm" weight={600} lineClamp={1}>
          {r.name}
          {r.me ? ' (Anda)' : ''}
          <Text component="span" size="xs" color="dimmed" weight={400}>
            {r.nipp ? ` · ${r.nipp}` : ''}
          </Text>
        </Text>
        <Text size="xs" color="dimmed" lineClamp={1}>
          {[r.title, r.org].filter(Boolean).join(' · ')}
        </Text>
      </Box>
      <Text size="sm" weight={600} color="pelindo.7" sx={{ whiteSpace: 'nowrap' }}>
        {formatLH(r.seconds)}
      </Text>
    </Group>
  );
}

// Papan peringkat Learning Hours. Baris peserta disematkan di atas supaya
// posisinya selalu terlihat walau di luar 10 besar.
export default function LearningLeaderboard({ ranking = [] }) {
  const navigate = useNavigate();
  const me = ranking.find((r) => r.me);
  const top = ranking.slice(0, TOP_N);
  const above = me && me.rank > 1 ? ranking[me.rank - 2] : null;
  const gap = above ? above.seconds - me.seconds : 0;
  const year = new Date().getFullYear();

  return (
    <Box sx={{ display: 'grid', gap: 20, alignItems: 'start', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1.6fr)', '@media (max-width: 992px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
      <Paper p="xl" sx={{ borderRadius: 16, border: '1px solid #E4E8EE', display: 'flex', flexDirection: 'column' }}>
        <Group spacing={10}>
          <ThemeIcon size={40} radius="md" color="yellow" variant="light">
            <IconTrophy size={22} />
          </ThemeIcon>
          <Text weight={700} sx={{ fontSize: 20 }}>
            Top Learner {year}
          </Text>
        </Group>
        <Text size="sm" color="dimmed" mt="md">
          Raih peringkat teratas dengan mengumpulkan Learning Hours sebanyak-banyaknya. Learning Hours bertambah saat Anda
          menyelesaikan chapter dan kelas. Papan ini diperbarui otomatis.
        </Text>
        {me && (
          <Box mt="lg" p="md" sx={{ borderRadius: 14, background: '#F7F9FC', border: '1px solid #E4E8EE' }}>
            <Text size="xs" color="dimmed">
              Posisi Anda
            </Text>
            <Group spacing={8} align="baseline" mt={2}>
              <Text weight={800} sx={{ fontSize: 28 }}>
                #{me.rank}
              </Text>
              <Text size="sm" color="dimmed">
                dari {ranking.length} pekerja
              </Text>
            </Group>
            <Text size="sm" mt={4}>
              {formatLH(me.seconds)} Learning Hours tahun ini
            </Text>
            {above && (
              <Group spacing={6} mt={8} noWrap>
                <IconArrowUpRight size={16} color="#0E7C66" />
                <Text size="xs" color="dimmed">
                  Tambah {formatLH(gap + 60)} lagi untuk naik ke peringkat {above.rank}.
                </Text>
              </Group>
            )}
          </Box>
        )}
        <Button variant="light" mt="lg" sx={{ alignSelf: 'flex-start' }} onClick={() => navigate('/belajar/pencapaian')}>
          Lihat pencapaian saya
        </Button>
      </Paper>

      <Paper p="md" sx={{ borderRadius: 16, border: '1px solid #E4E8EE' }}>
        <Group spacing={8} px="sm" pt={4}>
          <IconTrophy size={18} color="#F5B82E" />
          <Text weight={700}>Learning Leaderboard</Text>
        </Group>
        <Divider my="sm" />
        {me && (
          <>
            <LeaderRow r={me} />
            <Divider my="sm" label={`${TOP_N} besar`} labelPosition="center" />
          </>
        )}
        <Stack spacing={2}>
          {top.map((r) => (
            <LeaderRow key={`${r.rank}-${r.name}`} r={r} />
          ))}
        </Stack>
      </Paper>
    </Box>
  );
}
