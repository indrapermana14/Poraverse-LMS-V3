// Pilihan kompetensi kelas yang mengikuti Manajemen Kompetensi, dikelompokkan
// menurut fungsi jabatan (catatan user 2026-12-10). Bila fungsi jabatan kursus atau
// kelas diisi, hanya kompetensi fungsi itu dan kompetensi umum yang tampil. Kalau yang
// dipilih untuk fungsi lain, ada saran menambah fungsinya.
import { Box, Button, MultiSelect, Stack, Text } from '@mantine/core';
import { JOB_FUNCTIONS } from '@/data/classOptions';
import { useCompetencyOptions } from '@/data/hooks';

const GROUP_ALL = 'Umum (semua fungsi jabatan)';
const GROUP_NONE = 'Belum dipetakan ke fungsi jabatan';
const FUNCTIONS = JOB_FUNCTIONS.map((f) => f.value);
// Satu kompetensi bisa punya beberapa fungsi, jadi tampil di tiap kelompoknya.
// Yang kedua dan seterusnya diberi akhiran supaya nilainya tetap unik.
const SEP = '||';
const nameOf = (v) => v.split(SEP)[0];

export default function CompetencyField({ value = [], classFunctions = [], onChange, onAddFunctions }) {
  const { data: options = [] } = useCompetencyOptions();
  const matches = (o) => o.functions.some((f) => classFunctions.includes(f));
  const ofClass = classFunctions.filter((f) => options.some((o) => !o.allFunctions && o.functions.includes(f)));
  const restricted = classFunctions.length > 0;
  const inFunction = (f) => [f, (o) => !o.allFunctions && o.functions.includes(f)];
  const groups = restricted
    ? [...ofClass.map(inFunction), [GROUP_ALL, (o) => o.allFunctions]]
    : [
        [GROUP_ALL, (o) => o.allFunctions],
        ...FUNCTIONS.map(inFunction),
        [GROUP_NONE, (o) => !o.allFunctions && !o.functions.some((f) => FUNCTIONS.includes(f))],
      ];
  const used = new Set();
  const data = groups.flatMap(([group, has]) =>
    options.filter(has).map((o) => {
      const first = !used.has(o.name);
      used.add(o.name);
      return { value: first ? o.name : `${o.name}${SEP}${group}`, label: o.name, group };
    }),
  );
  // Yang sudah dipilih kelas ini tetap tampil sebagai pilihan, walau untuk fungsi lain atau sudah diarsipkan.
  data.push(
    ...value
      .filter((v) => !used.has(v))
      .map((v) => ({ value: v, label: options.some((o) => o.name === v) ? v : `${v} (diarsipkan)`, group: 'Dipilih sebelumnya' })),
  );
  const outside = value
    .map((v) => options.find((o) => o.name === v))
    .filter((o) => o && !o.allFunctions && o.functions.length && !matches(o));

  return (
    <Box>
      <MultiSelect
        label="Kompetensi"
        description={
          !restricted
            ? 'Dikelompokkan menurut fungsi jabatan. Isi fungsi jabatan kursus atau kelas untuk menampilkan yang sesuai saja.'
            : ofClass.length
              ? 'Menampilkan kompetensi untuk fungsi jabatan kelas ini dan kompetensi umum.'
              : 'Belum ada kompetensi khusus untuk fungsi jabatan kelas ini, jadi hanya kompetensi umum yang tampil.'
        }
        placeholder="Pilih kompetensi"
        data={data}
        value={value}
        onChange={(v) => onChange([...new Set(v.map(nameOf))])}
        searchable
        nothingFound={restricted ? 'Tidak ada di fungsi jabatan kelas ini atau kompetensi umum' : 'Kompetensi tidak ditemukan'}
        // Bisa dicari lewat nama kompetensi atau fungsi jabatannya.
        filter={(q, selected, item) => !selected && !value.includes(nameOf(item.value)) && `${item.label} ${item.group}`.toLowerCase().includes(q.trim().toLowerCase())}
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
