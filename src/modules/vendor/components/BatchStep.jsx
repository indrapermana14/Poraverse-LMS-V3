// Langkah "Kelas dan jadwal" (Fase 3, catatan user no. 14): satu batch = satu
// kelas. Daftar kartu batch di atas, lalu satu form berisi seluruh isian batch
// yang dipilih, dengan navigasi bagian dan jumlah isian yang kurang.
// Menggantikan tiga sub-langkah lama (Batch dan kelas → Detail → Atribut).
import { ActionIcon, Badge, Box, Button, Checkbox, Group, Menu, Paper, SimpleGrid, Stack, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { IconCopy, IconDots, IconPlus, IconTrash } from '@tabler/icons-react';
import { formatDateRange } from '@/data/format';
import { METHODS, emptyClass, missingClassAttributes, missingClassDetail, missingClassFields, missingRequestClass, renumberBatches } from '@/data/rules';
import { Surface } from '@/components/ui';
import ClassEditor from './ClassEditor';

// Bagian form ClassEditor dan isian yang termasuk di dalamnya.
const SECTIONS = [
  { key: 'identitas', label: 'Identitas kelas', fields: ['name', 'images', 'category', 'classKind', 'classType', 'difficulty', 'specificInfo', 'specificGoal'] },
  { key: 'jadwal', label: 'Metode dan jadwal', fields: ['method', 'startDate', 'endDate', 'startTime', 'endTime', 'location', 'city'] },
  { key: 'peserta', label: 'Peserta, akses, dan pembayaran', fields: ['quota', 'minParticipants', 'unlimitedQuota', 'salesCloseDate', 'isPublic', 'target', 'paymentMethod', 'walletId'] },
  { key: 'harga', label: 'Harga', fields: ['price', 'priceSubcon', 'priceVendor'] },
  { key: 'kontak', label: 'Subcon, trainer, dan contact person', fields: ['contactPerson', 'contactEmail', 'contactPhone'] },
  { key: 'evaluasi', label: 'Evaluasi, sertifikat, dan tes', fields: ['certificates', 'hasPostTest', 'passingGrade', 'evaluationLevel', 'evalStages', 'evalPeriod', 'evalQuestions'] },
  { key: 'jabatan', label: 'Kompetensi dan jabatan', fields: [] },
  { key: 'administrasi', label: 'Administrasi', fields: [] },
];

// Bagian yang tetap diisi Admin saat kursus diserahkan ke Vendor.
const REQUEST_SECTIONS = SECTIONS.slice(0, 3);
// Kelas Qubisa tidak memakai Subcon.
const QUBISA_SECTIONS = SECTIONS.map((s) => (s.key === 'kontak' ? { ...s, label: 'Trainer dan contact person' } : s));

export const batchMissing = (c, request = false) =>
  request ? missingRequestClass(c) : [...missingClassFields(c), ...missingClassDetail(c), ...missingClassAttributes(c)];
const rupiah = (n) => (Number(n) > 0 ? `Rp ${Number(n).toLocaleString('id-ID')}` : 'Gratis');
// Salin batch: semua isian kecuali identitas dan tanggal.
const copyOf = (c, batch) => ({ ...c, key: emptyClass(batch).key, batch, name: '', startDate: null, endDate: null, noEndDate: false });

function BatchCard({ request, qubisa, onToggle, cls, index, selected, missing, onSelect, onCopy, onRemove, canRemove }) {
  return (
    <Box
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={onSelect}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget && onSelect()}
      sx={{ height: '100%', cursor: 'pointer', borderRadius: 14, outline: 'none', '&:focus-visible': { boxShadow: '0 0 0 2px #3D8BD0' } }}
    >
      <Paper
        p="md"
        sx={(t) => ({
          height: '100%',
          borderRadius: 14,
          border: `1.5px solid ${selected ? t.colors.pelindo[6] : '#E4E8EE'}`,
          background: selected ? t.colors.pelindo[0] : '#fff',
        })}
      >
        <Group position="apart" noWrap align="flex-start">
          <Box sx={{ minWidth: 0 }}>
            <Text size="xs" weight={700} color={selected ? 'pelindo.7' : 'dimmed'}>
              BATCH {index + 1}
            </Text>
            <Text weight={700} size="sm" lineClamp={1}>
              {cls.name || `Batch ${index + 1}`}
            </Text>
          </Box>
          <Box onClick={(e) => e.stopPropagation()}>
          {qubisa ? (
            <Checkbox label="Buka" checked={!!cls.selected} disabled={!onToggle} onChange={(e) => onToggle(e.currentTarget.checked)} aria-label={`Buka ${cls.name}`} />
          ) : (
          <Menu position="bottom-end" withinPortal>
            <Menu.Target>
              <ActionIcon size="sm" variant="subtle" aria-label={`Aksi Batch ${index + 1}`}>
                <IconDots size={16} />
              </ActionIcon>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Item icon={<IconCopy size={14} />} onClick={onCopy}>
                Salin jadi batch baru
              </Menu.Item>
              <Menu.Item icon={<IconTrash size={14} />} color="red" disabled={!canRemove} onClick={onRemove}>
                Hapus batch
              </Menu.Item>
            </Menu.Dropdown>
          </Menu>
          )}
          </Box>
        </Group>
        <Text size="xs" color="dimmed" mt={4} lineClamp={1}>
          {cls.startDate ? formatDateRange(cls.startDate, cls.endDate, !!cls.noEndDate) : 'Jadwal belum diisi'} · {METHODS[cls.method]?.label || 'Metode belum dipilih'}
        </Text>
        <Text size="xs" color="dimmed" lineClamp={1}>
          {cls.unlimitedQuota ? 'Tanpa batas peserta' : cls.quota ? `${cls.quota} kursi` : 'Kuota belum diisi'}
          {request ? '' : ` · ${rupiah(cls.price)}`}
        </Text>
        <Badge mt={8} size="sm" color={qubisa && !cls.selected ? 'gray' : missing ? 'orange' : 'teal'} variant="light" sx={{ textTransform: 'none' }}>
          {qubisa && !cls.selected ? 'Tidak dibuka' : missing ? `${missing} isian wajib kurang` : 'Lengkap'}
        </Badge>
      </Paper>
    </Box>
  );
}

function SectionNav({ missing, sections }) {
  const count = (s) => missing.filter((m) => s.fields.includes(m.field)).length;
  const other = missing.filter((m) => !sections.some((s) => s.fields.includes(m.field))).length;
  const go = (s) => {
    const first = missing.find((m) => s.fields.includes(m.field));
    const el = (first && document.getElementById(`field-${first.field}`)) || document.getElementById(`sec-${s.key}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  return (
    <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14, position: 'sticky', top: 90 }}>
      <Text size="xs" weight={700} color="dimmed" mb="xs" sx={{ letterSpacing: 0.6, textTransform: 'uppercase' }}>
        Bagian form
      </Text>
      <Stack spacing={2}>
        {sections.map((s) => {
          const n = count(s);
          return (
            <UnstyledButton key={s.key} onClick={() => go(s)} sx={{ borderRadius: 8, padding: '6px 8px', '&:hover': { background: '#F2F4F7' } }}>
              <Group position="apart" noWrap spacing={6}>
                <Text size="sm" lineClamp={1}>
                  {s.label}
                </Text>
                {n ? (
                  <Badge size="xs" color="orange" variant="filled">
                    {n}
                  </Badge>
                ) : (
                  <Text size="xs" color="teal">
                    ✓
                  </Text>
                )}
              </Group>
            </UnstyledButton>
          );
        })}
      </Stack>
      {other > 0 && (
        <Text size="xs" color="orange" mt="xs">
          {other} isian lain belum lengkap
        </Text>
      )}
    </Paper>
  );
}

export default function BatchStep({ classes, onChange, selected, onSelect, showErrors, notes, vendorId, organizerType, request = false, courseFunctions = [], allRumpun = false, qubisa = null }) {
  const idx = Math.min(selected, Math.max(classes.length - 1, 0));
  const cls = classes[idx];
  const set = (list, nextSelected) => {
    onChange(renumberBatches(list));
    if (typeof nextSelected === 'number') onSelect(nextSelected);
  };
  const add = () => {
    const last = classes[classes.length - 1];
    set([...classes, last ? copyOf(last, classes.length + 1) : emptyClass(classes.length + 1)], classes.length);
  };
  const copy = (i) => set([...classes.slice(0, i + 1), copyOf(classes[i], i + 2), ...classes.slice(i + 1)], i + 1);
  const remove = (i) => set(classes.filter((_, j) => j !== i), Math.max(0, i - 1));
  // qubisa = { missingOf }: kelas dari katalog Qubisa, tinggal dipilih mana yang dibuka.
  const missingOf = qubisa ? qubisa.missingOf : (c) => batchMissing(c, request);
  const toggle = (i, selected) => onChange(classes.map((c, j) => (j === i ? { ...c, selected } : c)));

  return (
    <Stack spacing="lg">
      <Surface>
        <Group position="apart" align="flex-start" mb="md">
          <Box>
            <Text weight={700}>{qubisa ? 'Kelas yang dibuka' : 'Batch kelas'}</Text>
            <Text size="sm" color="dimmed">
              {qubisa ? 'Kelas dan jadwalnya dari Qubisa. Centang Buka pada kelas yang dibuka untuk pegawai, lalu pilih kartunya untuk mengisi detailnya. Isian abu-abu sudah terisi dari Qubisa.' : <>Satu batch adalah satu kelas dengan jadwalnya sendiri. Pilih batch untuk mengisi detailnya. Batch baru menyalin isian batch sebelumnya, kecuali nama dan tanggal.</>}
            </Text>
          </Box>
          {!qubisa && (
            <Button leftIcon={<IconPlus size={16} />} onClick={add}>
              Tambah batch
            </Button>
          )}
        </Group>
        {classes.length ? (
          <SimpleGrid cols={4} spacing="sm" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            {classes.map((c, i) => (
              <BatchCard
                request={request}
                qubisa={!!qubisa}
                onToggle={(v) => {
                  toggle(i, v);
                  onSelect(i);
                }}
                key={c.key || i}
                cls={c}
                index={i}
                selected={i === idx}
                missing={missingOf(c).length}
                onSelect={() => onSelect(i)}
                onCopy={() => copy(i)}
                onRemove={() => remove(i)}
                canRemove={classes.length > 1}
              />
            ))}
          </SimpleGrid>
        ) : (
          <Text size="sm" color="dimmed">
            Belum ada batch. Klik Tambah batch untuk mulai.
          </Text>
        )}
      </Surface>

      {cls && qubisa && !cls.selected && (
        <Surface>
          <Group position="apart">
            <Text size="sm" color="dimmed">
              {cls.name} tidak dibuka untuk pegawai, jadi tidak perlu diisi.
            </Text>
            <Button variant="light" onClick={() => toggle(idx, true)}>
              Buka kelas ini
            </Button>
          </Group>
        </Surface>
      )}

      {cls && (!qubisa || cls.selected) && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 240px', gap: 20, alignItems: 'start', '@media (max-width: 992px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
          <ClassEditor
            key={cls.key}
            value={cls}
            index={idx}
            siblings={qubisa ? classes.filter((c) => c.selected) : classes}
            qubisa={!!qubisa}
            missingList={qubisa ? missingOf(cls) : null}
            onChange={(next) => set(classes.map((c, j) => (j === idx ? next : c)))}
            onRemove={() => remove(idx)}
            canRemove={!qubisa && classes.length > 1}
            notes={notes}
            showErrors={showErrors}
            vendorId={vendorId}
            organizerType={organizerType}
            request={request}
            courseFunctions={courseFunctions}
            allRumpun={allRumpun}
          />
          <Box sx={{ '@media (max-width: 992px)': { display: 'none' } }}>
            <SectionNav missing={missingOf(cls)} sections={request ? REQUEST_SECTIONS : qubisa ? QUBISA_SECTIONS : SECTIONS} />
            <Tooltip label="Batch berikutnya" withArrow disabled={idx >= classes.length - 1}>
              <Button fullWidth mt="sm" variant="default" disabled={idx >= classes.length - 1} onClick={() => onSelect(idx + 1)}>
                Batch berikutnya
              </Button>
            </Tooltip>
          </Box>
        </Box>
      )}
    </Stack>
  );
}
