import { ActionIcon, Box, Button, Group, NumberInput, Progress, Select, Stack, Text } from '@mantine/core';
import { IconPlus, IconTrash } from '@tabler/icons-react';
import { SKILL_CATALOG } from '@/data/seedExtra';

export const MIN_SKILLS = 3;
export const blankSkills = () => Array.from({ length: MIN_SKILLS }, () => ({ category: '', rate: 7 }));

export function skillError(skills = []) {
  const list = skills.filter((s) => s.category);
  if (list.length < MIN_SKILLS) return `Isi minimal ${MIN_SKILLS} kategori keahlian`;
  if (new Set(list.map((s) => s.category)).size !== list.length) return 'Kategori keahlian tidak boleh sama';
  if (list.some((s) => !(s.rate >= 1 && s.rate <= 10))) return 'Nilai keahlian harus 1 sampai 10';
  return null;
}

// Katalog keahlian trainer dengan nilai kemahiran 1–10 (minimal 3 kategori).
export function SkillEditor({ value = [], onChange, error }) {
  const used = value.map((s) => s.category).filter(Boolean);
  const set = (i, patch) => onChange(value.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <Box>
      <Text size="sm" weight={500}>
        Keahlian dan nilai kemahiran (1–10) <span style={{ color: '#fa5252' }}>*</span>
      </Text>
      <Text size="xs" color="dimmed" mb={6}>
        Minimal {MIN_SKILLS} kategori. Nilai dipakai untuk mencocokkan trainer saat memilih trainer kelas.
      </Text>
      <Stack spacing={6}>
        {value.map((s, i) => (
          <Group key={i} spacing="xs" noWrap align="center">
            <Select
              placeholder="Pilih atau ketik kategori"
              data={[...new Set([...SKILL_CATALOG, ...used])].map((c) => ({ value: c, label: c, disabled: used.includes(c) && c !== s.category }))}
              value={s.category || null}
              onChange={(v) => set(i, { category: v || '' })}
              searchable
              creatable
              getCreateLabel={(q) => `+ Tambah "${q}"`}
              onCreate={(q) => {
                set(i, { category: q });
                return q;
              }}
              withinPortal
              sx={{ flex: 1, flexGrow: '1 !important' }}
            />
            <NumberInput value={s.rate} min={1} max={10} onChange={(v) => set(i, { rate: v ?? 1 })} sx={{ width: 76 }} aria-label="Nilai kemahiran" />
            <Progress value={(s.rate || 0) * 10} sx={{ width: 80 }} color={s.rate >= 8 ? 'teal' : s.rate >= 5 ? 'pelindo' : 'orange'} />
            <ActionIcon variant="subtle" color="red" disabled={value.length <= MIN_SKILLS} onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Hapus keahlian">
              <IconTrash size={16} />
            </ActionIcon>
          </Group>
        ))}
      </Stack>
      <Group position="apart" mt={6}>
        <Button size="xs" variant="subtle" leftIcon={<IconPlus size={14} />} onClick={() => onChange([...value, { category: '', rate: 7 }])}>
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

// Tampilan baca-saja untuk profil.
export function SkillBars({ skills = [] }) {
  return (
    <Stack spacing="sm">
      {[...skills]
        .sort((a, b) => b.rate - a.rate)
        .map((s) => (
          <Box key={s.category}>
            <Group position="apart" mb={4}>
              <Text size="sm">{s.category}</Text>
              <Text size="sm" weight={700}>
                {s.rate}/10
              </Text>
            </Group>
            <Progress value={s.rate * 10} size="lg" radius="xl" color={s.rate >= 8 ? 'teal' : s.rate >= 5 ? 'pelindo' : 'orange'} />
          </Box>
        ))}
    </Stack>
  );
}
