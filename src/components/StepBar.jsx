import { Group, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';

// Penanda langkah form bertahap (pengajuan kursus, builder assessment).
// `done` = { [nomorLangkah]: true } untuk langkah yang sudah lengkap.
export default function StepBar({ steps, step, onStep, done }) {
  return (
    <Group spacing="sm" mb="lg">
      {steps.map((s) => {
        const active = s.n === step;
        const isDone = done[s.n] && !active;
        return (
          <UnstyledButton
            key={s.n}
            onClick={() => onStep(s.n)}
            sx={(t) => ({
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 16px 10px 10px',
              borderRadius: 999,
              border: `1px solid ${active ? t.colors.pelindo[7] : isDone ? '#A6E9D5' : '#E4E8EE'}`,
              background: active ? t.colors.pelindo[0] : '#fff',
            })}
          >
            <ThemeIcon radius="xl" size={26} color={isDone ? 'teal' : 'pelindo'} variant={active || isDone ? 'filled' : 'light'}>
              {isDone ? <IconCheck size={15} /> : <Text size="xs" weight={700}>{s.text ?? s.n}</Text>}
            </ThemeIcon>
            <Text size="sm" weight={active ? 700 : 500} color={active ? 'pelindo' : undefined}>
              {s.label}
            </Text>
          </UnstyledButton>
        );
      })}
    </Group>
  );
}
