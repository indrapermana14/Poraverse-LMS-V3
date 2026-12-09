// Pilihan kompetensi kelas yang mengikuti Manajemen Kompetensi (catatan user
// 2026-12-09): kompetensi yang dipetakan ke fungsi jabatan kelas tampil paling
// atas. Kalau yang dipilih untuk fungsi lain, ada saran menambah fungsinya.
import { Box, Button, MultiSelect, Stack, Text } from '@mantine/core';
import { useCompetencyOptions } from '@/data/hooks';

const GROUP_MATCH = 'Sesuai fungsi jabatan kelas';
const GROUP_GENERAL = 'Kompetensi umum (semua fungsi)';
const GROUP_OTHER = 'Lainnya';

export default function CompetencyField({ value = [], classFunctions = [], onChange, onAddFunctions }) {
  const { data: options = [] } = useCompetencyOptions();
  const matches = (o) => o.functions.some((f) => classFunctions.includes(f));
  const groupOf = (o) => (o.allFunctions ? GROUP_GENERAL : matches(o) ? GROUP_MATCH : GROUP_OTHER);
  const order = [GROUP_MATCH, GROUP_GENERAL, GROUP_OTHER];
  const data = [
    ...options.map((o) => ({ value: o.name, label: o.name, group: groupOf(o) })).sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group)),
    // Kompetensi yang sudah diarsipkan tetap tampil bila masih dipilih kelas ini.
    ...value.filter((v) => !options.some((o) => o.name === v)).map((v) => ({ value: v, label: `${v} (diarsipkan)`, group: 'Diarsipkan' })),
  ];
  const outside = value
    .map((v) => options.find((o) => o.name === v))
    .filter((o) => o && !o.allFunctions && o.functions.length && !matches(o));
  const matchCount = options.filter((o) => !o.allFunctions && matches(o)).length;

  return (
    <Box>
      <MultiSelect
        label="Kompetensi"
        description={classFunctions.length ? `${matchCount} kompetensi sesuai fungsi jabatan kelas ini tampil paling atas.` : 'Pilih fungsi jabatan kursus atau kelas supaya kompetensi yang sesuai tampil paling atas.'}
        placeholder="Pilih kompetensi"
        data={data}
        value={value}
        onChange={onChange}
        searchable
        withinPortal
        zIndex={400}
        maxDropdownHeight={300}
      />
      {outside.length > 0 && (
        <Stack spacing={4} mt={6}>
          {outside.map((o) => (
            <Text key={o.name} size="xs" color="orange.8">
              {o.name} dipetakan ke fungsi {o.functions.join(', ')}.{' '}
              {onAddFunctions && (
                <Button compact size="xs" variant="subtle" color="orange" px={4} onClick={() => onAddFunctions(o.functions)}>
                  Tambahkan fungsi dan rumpunnya ke kelas
                </Button>
              )}
            </Text>
          ))}
        </Stack>
      )}
    </Box>
  );
}
