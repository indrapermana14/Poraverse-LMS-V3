import { ActionIcon, Badge, Box, Button, Group, Select, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import { SKILL_CATALOG } from '@/data/seedExtra';
import { MIN_SKILLS } from '@/data/trainerSkills';
import { formatMinutes } from '@/data/format';

export const blankSkills = () => Array.from({ length: MIN_SKILLS }, () => ({ category: '' }));
export const skillTime = (minutes) => (minutes ? formatMinutes(minutes) : '0 jam');

// Daftar keahlian trainer (minimal 3). Lama mengajar tidak diisi, dihitung dari kelas di LMS.
export function SkillEditor({ value = [], onChange, error }) {
  const used = value.map((s) => s.category).filter(Boolean);
  const set = (i, category) => onChange(value.map((s, j) => (j === i ? { category } : s)));
  return (
    <Box>
      <Text size="sm" weight={500}>
        Keahlian <span style={{ color: '#fa5252' }}>*</span>
      </Text>
      <Text size="xs" color="dimmed" mb={6}>
        Minimal {MIN_SKILLS}. Pilih dari daftar atau ketik keahlian baru. Lama mengajar tidak perlu diisi, dihitung otomatis dari kelas yang sudah selesai di LMS.
      </Text>
      <Stack spacing={6}>
        {value.map((s, i) => (
          <Group key={i} spacing="xs" noWrap align="center">
            <Select
              aria-label={`Keahlian ${i + 1}`}
              placeholder="Pilih atau ketik keahlian"
              data={[...new Set([...SKILL_CATALOG, ...used])].map((c) => ({ value: c, label: c, disabled: used.includes(c) && c !== s.category }))}
              value={s.category || null}
              onChange={(v) => set(i, v || '')}
              searchable
              creatable
              getCreateLabel={(q) => `+ Tambah "${q}"`}
              onCreate={(q) => {
                set(i, q.trim());
                return q.trim();
              }}
              withinPortal
              sx={{ flex: 1, flexGrow: '1 !important' }}
            />
            <ActionIcon variant="subtle" color="red" disabled={value.length <= MIN_SKILLS} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Hapus keahlian">
              <IconTrash size={16} />
            </ActionIcon>
          </Group>
        ))}
      </Stack>
      <Group position="apart" mt={6}>
        <Button size="xs" variant="subtle" leftIcon={<IconPlus size={14} />} onClick={() => onChange([...value, { category: '' }])}>
          Tambah keahlian lainnya
        </Button>
        {error && (
          <Text size="xs" color="red">
            {error}
          </Text>
        )}
      </Group>
    </Box>
  );
}

function DiffList({ title, rows, mark, color, label }) {
  return (
    <Box>
      <Text size="xs" color="dimmed" mb={6}>
        {title}
      </Text>
      <Stack spacing={6}>
        {rows.map((s) => {
          const on = mark(s.category);
          return (
            <Box key={s.category}>
              <Group spacing={6} sx={{ rowGap: 2 }}>
                <Text size="sm" weight={on ? 600 : 400}>
                  {s.category}
                </Text>
                {on && (
                  <Badge size="xs" color={color} variant="light" sx={{ textTransform: 'none' }}>
                    {label}
                  </Badge>
                )}
              </Group>
              <Text size="xs" color="dimmed">
                {skillTime(s.minutes)} mengajar
              </Text>
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
}

// Perbandingan keahlian sekarang dan yang diajukan, untuk trainer dan Admin Corpu Pusat.
export function SkillDiff({ before, after }) {
  const has = (list, c) => list.some((s) => s.category === c);
  return (
    <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
      <DiffList title="Sekarang" rows={before} mark={(c) => !has(after, c)} color="red" label="Dihapus" />
      <DiffList title="Diajukan" rows={after} mark={(c) => !has(before, c)} color="teal" label="Baru" />
    </SimpleGrid>
  );
}
