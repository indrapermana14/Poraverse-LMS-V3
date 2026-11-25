import { Avatar, Badge, Box, Drawer, Group, Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconStarFilled } from '@tabler/icons-react';
import { TRAINER_STATUS } from '@/data/rules';
import { formatDate, formatDateRange, formatMinutes, initials } from '@/data/format';
import { SectionLabel } from '@/components/ui';

export function TrainerStatusBadge({ trainer }) {
  const st = TRAINER_STATUS[trainer.status];
  return (
    <Badge color={st.color} variant={trainer.status === 'ACTIVE' ? 'outline' : 'light'} sx={{ textTransform: 'none' }}>
      {st.label}
    </Badge>
  );
}

export function RatingText({ trainer }) {
  if (!trainer.ratingCount) return <Text size="sm" color="dimmed">Belum ada rating</Text>;
  return (
    <Group spacing={4} noWrap>
      <IconStarFilled size={14} color="#F79009" />
      <Text size="sm" weight={600}>
        {trainer.rating}
      </Text>
      <Text size="xs" color="dimmed">
        ({trainer.ratingCount})
      </Text>
    </Group>
  );
}

export function TrainerCard({ trainer, onClick }) {
  return (
    <Paper
      p="md"
      onClick={onClick}
      sx={{
        border: '1px solid #E4E8EE',
        borderRadius: 16,
        cursor: onClick ? 'pointer' : 'default',
        '&:hover': onClick ? { borderColor: '#A8CDEC' } : undefined,
      }}
    >
      <Group noWrap spacing={12} align="flex-start">
        <Avatar radius="xl" size={44} color={trainer.kind === 'internal' ? 'pelindo' : 'violet'}>
          {initials(trainer.name)}
        </Avatar>
        <Box sx={{ minWidth: 0, flex: 1, flexGrow: '1 !important' }}>
          <Text weight={700} lineClamp={1}>
            {trainer.name}
          </Text>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {trainer.kind === 'internal' ? `Internal · ${trainer.nipp}` : 'Eksternal'} · {trainer.expertise}
          </Text>
        </Box>
      </Group>
      <Group position="apart" mt="md">
        <RatingText trainer={trainer} />
        <Text size="xs" color="dimmed">
          {trainer.teachingMinutes ? `${formatMinutes(trainer.teachingMinutes)} mengajar` : 'Belum mengajar'}
        </Text>
      </Group>
      <Box mt="sm">
        <TrainerStatusBadge trainer={trainer} />
      </Box>
    </Paper>
  );
}

export function TrainerDrawer({ trainer, onClose, showPayment, actions }) {
  return (
    <Drawer
      opened={!!trainer}
      onClose={onClose}
      position="right"
      size={460}
      padding="lg"
      title={<Text weight={700}>Detail trainer</Text>}
    >
      {trainer && (
        <Stack spacing="lg">
          <Group noWrap spacing={14}>
            <Avatar radius="xl" size={56} color={trainer.kind === 'internal' ? 'pelindo' : 'violet'}>
              {initials(trainer.name)}
            </Avatar>
            <Box>
              <Text weight={700} size="lg">
                {trainer.name}
              </Text>
              <Text size="sm" color="dimmed">
                {trainer.kind === 'internal'
                  ? `Pekerja internal · ${trainer.nipp} · ${trainer.unit}`
                  : `Trainer eksternal · ${trainer.ownerVendorName || trainer.entityName || ''}`}
              </Text>
              <Box mt={6}>
                <TrainerStatusBadge trainer={trainer} />
              </Box>
            </Box>
          </Group>
          <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            <Paper p="sm" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
              <Text size="xs" color="dimmed">
                Rating
              </Text>
              <Text weight={700}>{trainer.ratingCount ? trainer.rating : '-'}</Text>
            </Paper>
            <Paper p="sm" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
              <Text size="xs" color="dimmed">
                Jam mengajar
              </Text>
              <Text weight={700}>{formatMinutes(trainer.teachingMinutes)}</Text>
            </Paper>
            <Paper p="sm" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
              <Text size="xs" color="dimmed">
                Kelas
              </Text>
              <Text weight={700}>{trainer.classes.length}</Text>
            </Paper>
          </SimpleGrid>
          <Box>
            <SectionLabel>Keahlian</SectionLabel>
            <Text size="sm">{trainer.expertise}</Text>
            {trainer.bio && (
              <Text size="sm" color="dimmed" mt={4}>
                {trainer.bio}
              </Text>
            )}
          </Box>
          {trainer.kind === 'external' && (
            <Box>
              <SectionLabel>Kontak</SectionLabel>
              <Text size="sm">
                {trainer.email} · {trainer.phone}
              </Text>
              {showPayment && (
                <Text size="sm" color="dimmed" mt={4}>
                  NPWP {trainer.payment?.npwp || '-'} · {trainer.payment?.bank || '-'} {trainer.payment?.account || ''}
                </Text>
              )}
            </Box>
          )}
          <Box>
            <SectionLabel>Kelas yang diajar</SectionLabel>
            {trainer.classes.length === 0 ? (
              <Text size="sm" color="dimmed">
                Belum ditugaskan ke kelas.
              </Text>
            ) : (
              <Stack spacing={6}>
                {trainer.classes.map((k) => (
                  <Box key={k.id}>
                    <Text size="sm" weight={500}>
                      {k.courseTitle}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {k.name} · {formatDateRange(k.startDate, k.endDate)}
                    </Text>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
          <Box>
            <SectionLabel>Ulasan peserta</SectionLabel>
            {trainer.reviews.length === 0 ? (
              <Text size="sm" color="dimmed">
                Belum ada ulasan.
              </Text>
            ) : (
              <Stack spacing={6}>
                {trainer.reviews.map((r, i) => (
                  <Text key={i} size="sm" sx={{ fontStyle: 'italic' }}>
                    “{r}”
                  </Text>
                ))}
              </Stack>
            )}
          </Box>
          {actions}
          <Text size="xs" color="dimmed">
            Ditambahkan {trainer.addedBy} · {formatDate(trainer.addedAt)}
            {trainer.verifiedAt ? ` · diputuskan CRPU ${formatDate(trainer.verifiedAt)}` : ''}
          </Text>
        </Stack>
      )}
    </Drawer>
  );
}
