// Pratinjau trainer dan contact person kelas Qubisa (hanya baca, datanya dari Qubisa).
import { Avatar, Box, Group, Paper, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconHeadset, IconMail, IconPhone } from '@tabler/icons-react';
import { initials } from '@/data/format';

function PersonCard({ avatar, name, children }) {
  return (
    <Paper p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 10 }}>
      <Group noWrap spacing="sm" align="flex-start">
        <Avatar radius="xl" size={36} color="pelindo">
          {avatar}
        </Avatar>
        <Box sx={{ minWidth: 0 }}>
          <Text size="sm" weight={600}>
            {name}
          </Text>
          {children}
        </Box>
      </Group>
    </Paper>
  );
}

const Line = ({ icon: Icon, children }) => (
  <Group spacing={6} noWrap>
    <Icon size={14} color="#667085" style={{ flexShrink: 0 }} />
    <Text size="xs" color="dimmed" sx={{ overflowWrap: 'anywhere' }}>
      {children}
    </Text>
  </Group>
);

const Empty = () => (
  <Text size="sm" color="dimmed">
    Belum ada data dari Qubisa.
  </Text>
);

export default function QubisaPeople({ cls }) {
  const trainers = cls.qubisaTrainers || [];
  return (
    <Stack spacing="md">
      <Text size="sm" color="dimmed">
        Data dari Qubisa, tidak perlu diisi.
      </Text>
      <Box>
        <Text size="sm" weight={500} mb={6}>
          Trainer
        </Text>
        {trainers.length ? (
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            {trainers.map((t) => (
              <PersonCard key={t.name} avatar={initials(t.name)} name={t.name}>
                <Text size="xs" color="dimmed">
                  {t.expertise}
                </Text>
              </PersonCard>
            ))}
          </SimpleGrid>
        ) : (
          <Empty />
        )}
      </Box>
      <Box>
        <Text size="sm" weight={500} mb={6}>
          Contact person
        </Text>
        {cls.contactPerson ? (
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <PersonCard avatar={<IconHeadset size={18} />} name={cls.contactPerson}>
              {cls.contactEmail && <Line icon={IconMail}>{cls.contactEmail}</Line>}
              {cls.contactPhone && <Line icon={IconPhone}>{cls.contactPhone}</Line>}
            </PersonCard>
          </SimpleGrid>
        ) : (
          <Empty />
        )}
      </Box>
    </Stack>
  );
}
