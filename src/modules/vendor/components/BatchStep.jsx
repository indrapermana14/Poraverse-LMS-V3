// Langkah "Kelas dan jadwal" (Fase 3, catatan user no. 14): satu batch = satu
// kelas. Daftar kartu batch di atas, lalu satu form berisi seluruh isian batch
// yang dipilih, dengan navigasi bagian dan jumlah isian yang kurang.
// Menggantikan tiga sub-langkah lama (Batch dan kelas → Detail → Atribut).
import { useState } from 'react';
import { ActionIcon, Badge, Box, Button, Checkbox, Group, Menu, Modal, Paper, Select, SimpleGrid, Stack, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { IconCopy, IconDots, IconFolders, IconPlus, IconTrash } from '@tabler/icons-react';
import { formatDateRange, rupiah as idr } from '@/data/format';
import { useVendorPortfolioItems } from '@/data/hooks';
import { portfolioClass } from '@/data/subconApi';
import { EmptyState } from '@/components/ui';
import { METHODS, emptyClass, missingClassAttributes, missingClassDetail, missingClassFields, missingRequestClass, renumberBatches } from '@/data/rules';
import { Surface } from '@/components/ui';
import ClassEditor from './ClassEditor';

// Bagian form ClassEditor dan isian yang termasuk di dalamnya.
const SECTIONS = [
  { key: 'identitas', label: 'Identitas kelas', fields: ['name', 'images', 'category', 'classType', 'difficulty', 'specificInfo', 'specificGoal'] },
  { key: 'jadwal', label: 'Metode dan jadwal', fields: ['method', 'startDate', 'endDate', 'startTime', 'endTime', 'location', 'city'] },
  { key: 'peserta', label: 'Peserta, akses, dan pembayaran', fields: ['quota', 'minParticipants', 'unlimitedQuota', 'salesCloseDate', 'isPublic', 'target', 'paymentMethod', 'walletId'] },
  { key: 'harga', label: 'Harga', fields: ['price', 'priceSubcon', 'priceVendor'] },
  { key: 'kontak', label: 'Subcon, trainer, dan contact person', fields: ['contactPerson', 'contactEmail', 'contactPhone'] },
  { key: 'evaluasi', label: 'Evaluasi, sertifikat, dan tes', fields: ['certificates', 'hasPostTest', 'passingGrade', 'evaluationLevel', 'evalStages', 'evalPeriod', 'evalQuestions'] },
  { key: 'jabatan', label: 'Kompetensi dan jabatan', fields: [] },
  { key: 'administrasi', label: 'Administrasi', fields: ['needBast'] },
];

// Bagian yang tetap diisi Admin saat kursus diserahkan ke Vendor.
const REQUEST_SECTIONS = SECTIONS.slice(0, 3);

export const batchMissing = (c, classes, request = false) =>
  request ? missingRequestClass(c, classes) : [...missingClassFields(c), ...missingClassDetail(c), ...missingClassAttributes(c, classes)];
const rupiah = (n) => (Number(n) > 0 ? `Rp ${Number(n).toLocaleString('id-ID')}` : 'Gratis');
// Salin batch: semua isian kecuali identitas dan tanggal.
const copyOf = (c, batch) => ({ ...c, key: emptyClass(batch).key, batch, name: '', startDate: null, endDate: null, noEndDate: false });

function BatchCard({ request, cls, index, selected, missing, onSelect, onCopy, onRemove, canRemove }) {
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
          </Box>
        </Group>
        <Text size="xs" color="dimmed" mt={4} lineClamp={1}>
          {cls.startDate ? formatDateRange(cls.startDate, cls.endDate, !!cls.noEndDate) : 'Jadwal belum diisi'} · {METHODS[cls.method]?.label || 'Metode belum dipilih'}
        </Text>
        <Text size="xs" color="dimmed" lineClamp={1}>
          {cls.unlimitedQuota ? 'Tanpa batas peserta' : cls.quota ? `${cls.quota} kursi` : 'Kuota belum diisi'}
          {request ? '' : ` · ${rupiah(cls.price)}`}
        </Text>
        <Badge mt={8} size="sm" color={missing ? 'orange' : 'teal'} variant="light" sx={{ textTransform: 'none' }}>
          {missing ? `${missing} isian wajib kurang` : 'Lengkap'}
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

// Batch yang belum disentuh sama sekali diganti, bukan ditambah di belakangnya.
const untouched = (c) => !c.name && !c.method && !c.startDate && !c.description && !c.specificInfo && !(c.images || []).length;

function PortfolioPicker({ vendorId, onClose, onAdd }) {
  const { data, isLoading, error } = useVendorPortfolioItems(vendorId, true);
  const [subcon, setSubcon] = useState(null);
  const [picked, setPicked] = useState([]);
  const list = (data || []).filter((x) => !subcon || x.subconId === subcon);
  const subcons = [...new Map((data || []).map((x) => [x.subconId, x.subconName])).entries()].map(([value, label]) => ({ value, label }));
  return (
    <Modal opened onClose={onClose} centered size={760} title={<Text weight={700}>Ambil dari portofolio Subcon</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Setiap kelas menjadi satu batch. Nama, deskripsi, keterangan, tujuan, dan Harga Subcon terisi, dan Subcon pemiliknya menjadi penyusun materi. Gambar, jadwal, dan isian lain tetap Anda lengkapi.
      </Text>
      {isLoading ? (
        <Text size="sm">Memuat…</Text>
      ) : error ? (
        <Text color="red">{error.userMessage}</Text>
      ) : !data.length ? (
        <EmptyState icon={<IconFolders size={26} />} title="Belum ada kelas portofolio" body="Subcon aktif Anda belum menambahkan kelas di menu Portofolio mereka." />
      ) : (
        <>
          {subcons.length > 1 && <Select mb="sm" placeholder="Semua Subcon" aria-label="Saring Subcon" clearable data={subcons} value={subcon} onChange={setSubcon} withinPortal />}
          <Stack spacing="xs">
            {list.map((x) => (
              <Paper key={x.id} withBorder p="sm" radius="md" sx={{ borderColor: picked.includes(x.id) ? '#0B5FA5' : undefined }}>
                <Checkbox
                  checked={picked.includes(x.id)}
                  onChange={(e) => setPicked(e.currentTarget.checked ? [...picked, x.id] : picked.filter((y) => y !== x.id))}
                  label={
                    <Box>
                      <Text weight={700}>{x.className}</Text>
                      <Text size="xs" color="dimmed">
                        {x.subconName} · {idr(x.price)} per kelas
                      </Text>
                      <Text size="sm" lineClamp={2}>
                        {x.description}
                      </Text>
                    </Box>
                  }
                />
              </Paper>
            ))}
          </Stack>
        </>
      )}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button disabled={!picked.length} onClick={() => onAdd(data.filter((x) => picked.includes(x.id)))}>
          Tambah {picked.length || ''} batch
        </Button>
      </Group>
    </Modal>
  );
}

export default function BatchStep({ classes, onChange, selected, onSelect, showErrors, notes, vendorId, organizerType, request = false }) {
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
  const missingOf = (c) => batchMissing(c, classes, request);
  const [picking, setPicking] = useState(false);
  // Hanya pengajuan berpenyelenggara Vendor yang memakai Subcon.
  const canPick = !request && !!vendorId && organizerType !== 'corpu';
  const addFromPortfolio = (items) => {
    const keep = classes.length === 1 && untouched(classes[0]) ? [] : classes;
    set([...keep, ...items.map((x, i) => portfolioClass(x, keep.length + i + 1))], keep.length);
    setPicking(false);
  };

  return (
    <Stack spacing="lg">
      <Surface>
        <Group position="apart" align="flex-start" mb="md">
          <Box>
            <Text weight={700}>Batch kelas</Text>
            <Text size="sm" color="dimmed">
              Satu batch adalah satu kelas dengan jadwalnya sendiri. Pilih batch untuk mengisi detailnya. Batch baru menyalin isian batch sebelumnya, kecuali nama dan tanggal.
            </Text>
          </Box>
          <Group spacing="sm">
            {canPick && (
              <Button variant="default" leftIcon={<IconFolders size={16} />} onClick={() => setPicking(true)}>
                Dari portofolio Subcon
              </Button>
            )}
            <Button leftIcon={<IconPlus size={16} />} onClick={add}>
              Tambah batch
            </Button>
          </Group>
        </Group>
        {classes.length ? (
          <SimpleGrid cols={4} spacing="sm" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            {classes.map((c, i) => (
              <BatchCard
                request={request}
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

      {cls && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 240px', gap: 20, alignItems: 'start', '@media (max-width: 992px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
          <ClassEditor
            key={cls.key}
            value={cls}
            index={idx}
            siblings={classes}
            onChange={(next) => set(classes.map((c, j) => (j === idx ? next : c)))}
            onRemove={() => remove(idx)}
            canRemove={classes.length > 1}
            notes={notes}
            showErrors={showErrors}
            vendorId={vendorId}
            organizerType={organizerType}
            request={request}
          />
          <Box sx={{ '@media (max-width: 992px)': { display: 'none' } }}>
            <SectionNav missing={missingOf(cls)} sections={request ? REQUEST_SECTIONS : SECTIONS} />
            <Tooltip label="Batch berikutnya" withArrow disabled={idx >= classes.length - 1}>
              <Button fullWidth mt="sm" variant="default" disabled={idx >= classes.length - 1} onClick={() => onSelect(idx + 1)}>
                Batch berikutnya
              </Button>
            </Tooltip>
          </Box>
        </Box>
      )}
      {picking && <PortfolioPicker vendorId={vendorId} onClose={() => setPicking(false)} onAdd={addFromPortfolio} />}
    </Stack>
  );
}
