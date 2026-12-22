// Pilihan tunggal sebagai tombol besar berisi judul dan keterangan (bukan daftar tarik-turun).
import { Box, SimpleGrid, Text, UnstyledButton } from '@mantine/core';

export default function ChoiceCards({ label, value, onChange, options, error, note }) {
  return (
    <Box>
      <Text size="sm" weight={500} mb={6}>
        {label}{' '}
        <Text span color="red">
          *
        </Text>
      </Text>
      <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]} role="radiogroup" aria-label={label}>
        {options.map((o) => {
          const on = value === o.value;
          return (
            <UnstyledButton
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={o.disabled}
              onClick={() => onChange(o.value)}
              sx={(t) => ({
                padding: 12,
                borderRadius: 12,
                border: `1px solid ${on ? t.colors.pelindo[6] : error ? t.colors.red[6] : '#D0D7E2'}`,
                background: on ? t.colors.pelindo[0] : '#fff',
                opacity: o.disabled ? 0.5 : 1,
                cursor: o.disabled ? 'not-allowed' : 'pointer',
              })}
            >
              <Text size="sm" weight={600}>
                {o.label}
              </Text>
              <Text size="xs" color="dimmed">
                {o.hint}
              </Text>
            </UnstyledButton>
          );
        })}
      </SimpleGrid>
      {error && (
        <Text size="xs" color="red" mt={6}>
          {error}
        </Text>
      )}
      {note && (
        <Text size="xs" color="dimmed" mt={6}>
          {note}
        </Text>
      )}
    </Box>
  );
}
