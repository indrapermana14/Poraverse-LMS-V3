import { forwardRef } from 'react';
import { Avatar, Badge, Box, Group, MultiSelect, Paper, SimpleGrid, Text } from '@mantine/core';
import { IconStarFilled } from '@tabler/icons-react';
import { canAssignTrainer } from '@/data/rules';
import { useTrainers } from '@/data/hooks';
import { formatMinutes, initials } from '@/data/format';
import { skillTime } from './SkillEditor';

const kindLabel = (t) => (t.kind === 'internal' ? 'Internal' : 'Eksternal');
// Tag jenis trainer, dipakai di daftar pilihan dan kartu trainer terpilih.
const KindBadge = ({ trainer }) => (
  <Badge size="xs" variant="outline" color={trainer.kind === 'internal' ? 'blue' : 'orange'} sx={{ textTransform: 'none', flexShrink: 0 }}>
    {kindLabel(trainer)}
  </Badge>
);
// Sudah diurutkan dari jam mengajar terbanyak.
const topSkills = (t) => (t.skills || []).slice(0, 3);

const Item = forwardRef(({ label, trainer, ...others }, ref) => (
  <div ref={ref} {...others}>
    <Group noWrap spacing="sm">
      <Avatar radius="xl" size={32} color={trainer.kind === 'internal' ? 'pelindo' : 'grape'}>
        {initials(trainer.name)}
      </Avatar>
      <Box sx={{ minWidth: 0 }}>
        <Group spacing={6} noWrap>
          <Text size="sm" weight={600} lineClamp={1}>
            {trainer.name}
          </Text>
          <KindBadge trainer={trainer} />
        </Group>
        <Text size="xs" color="dimmed" lineClamp={1}>
          {topSkills(trainer)
            .map((s) => `${s.category} ${skillTime(s.minutes)}`)
            .join(' · ') || trainer.expertise}
        </Text>
      </Box>
    </Group>
  </div>
));

// Pilih satu atau lebih trainer (internal/eksternal, bertag) untuk kelas. Hanya trainer aktif yang bisa dipilih.
export default function TrainerPicker({ value = [], onChange, label = 'Trainer', description, disabled }) {
  const trainers = useTrainers();
  const list = (trainers.data || []).filter((t) => canAssignTrainer(t) || value.includes(t.id));
  const chosen = list.filter((t) => value.includes(t.id));

  return (
    <Box>
      <MultiSelect
        label={label}
        description={description || 'Bisa lebih dari satu, trainer internal maupun eksternal.'}
        placeholder={value.length ? '' : 'Cari nama atau keahlian trainer'}
        searchable
        clearable
        disabled={disabled}
        nothingFound="Trainer tidak ditemukan"
        itemComponent={Item}
        filter={(q, selected, item) => !selected && `${item.trainer.name} ${item.trainer.expertise} ${(item.trainer.skills || []).map((s) => s.category).join(' ')}`.toLowerCase().includes(q.toLowerCase().trim())}
        data={list.map((t) => ({ value: t.id, label: `${t.name} · ${kindLabel(t)}`, trainer: t }))}
        value={value}
        onChange={onChange}
        withinPortal
      />
      {chosen.length > 0 && (
        <SimpleGrid cols={2} spacing="xs" mt="xs" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          {chosen.map((t) => (
            <Paper key={t.id} p="xs" sx={{ border: '1px solid #E4E8EE', borderRadius: 10 }}>
              <Group noWrap spacing="sm" align="flex-start">
                <Avatar radius="xl" size={30} color={t.kind === 'internal' ? 'pelindo' : 'grape'}>
                  {initials(t.name)}
                </Avatar>
                <Box sx={{ minWidth: 0, flex: 1, flexGrow: '1 !important' }}>
                  <Group spacing={6} noWrap>
                    <Text size="sm" weight={600} lineClamp={1}>
                      {t.name}
                    </Text>
                    <KindBadge trainer={t} />
                  </Group>
                  <Group spacing={8}>
                    <Group spacing={2}>
                      <IconStarFilled size={12} style={{ color: "#F79009" }} />
                      <Text size="xs">{t.rating || '-'}</Text>
                    </Group>
                    <Text size="xs" color="dimmed">
                      {formatMinutes(t.teachingMinutes)} mengajar
                    </Text>
                  </Group>
                  <Group spacing={4} mt={4}>
                    {topSkills(t).map((s) => (
                      <Badge key={s.category} size="xs" variant="light" sx={{ textTransform: 'none' }}>
                        {s.category} · {skillTime(s.minutes)}
                      </Badge>
                    ))}
                  </Group>
                </Box>
              </Group>
            </Paper>
          ))}
        </SimpleGrid>
      )}
    </Box>
  );
}
