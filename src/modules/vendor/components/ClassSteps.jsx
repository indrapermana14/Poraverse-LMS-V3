// Langkah "Kelas dan jadwal" dipecah seperti LMS lama menjadi tiga bagian:
// Batch dan kelas → Detail kelas → Atribut kelas. Datanya tetap satu daftar
// kelas datar; nomor batch disimpan di tiap kelas.
import { useRef, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Drawer,
  FileButton,
  Group,
  Modal,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  Textarea,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { showNotification } from '@mantine/notifications';
import {
  IconArrowRight,
  IconCheck,
  IconCopy,
  IconDownload,
  IconEdit,
  IconGripVertical,
  IconInfoCircle,
  IconLayoutList,
  IconTable,
  IconPlus,
  IconSearch,
  IconTrash,
  IconUpload,
  IconX,
} from '@tabler/icons-react';
import {
  CERT_TYPES,
  METHODS,
  classDisplayName,
  classTrainerIds,
  defaultClassName,
  emptyClass,
  missingClassDetail,
  missingClassFields,
  missingClassAttributes,
  applyClassRules,
} from '@/data/rules';
import { formatDateRange, toDate, toDateString } from '@/data/format';
import { SectionLabel, Surface } from '@/components/ui';
import ClassEditor from './ClassEditor';
import { attributeColumns } from './attributeColumns';
import { CLASS_CATEGORIES, PAYMENT_METHODS, hasTarget, labelOf, targetCount } from '@/data/classOptions';
import { downloadTemplate, importAttributes } from './classImport';

const batchOf = (c) => Number(c.batch) || 1;
const newKey = () => `dk-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;

// Susun ulang daftar: dikelompokkan per batch sesuai urutan `order`, lalu
// nomor batch dibuat berurutan 1, 2, 3, ...
function regroup(classes, order) {
  const out = [];
  order.forEach((b, i) => classes.filter((c) => batchOf(c) === b).forEach((c) => out.push({ ...c, batch: i + 1 })));
  return out;
}
export const classMissing = (c, classes) => [...missingClassFields(c), ...missingClassAttributes(c, classes)];
const batchList = (classes) => [...new Set(classes.map(batchOf))].sort((a, b) => a - b);

export const CLASS_PARTS = [
  { key: 'batch', label: 'Batch dan kelas' },
  { key: 'detail', label: 'Detail kelas' },
  { key: 'atribut', label: 'Atribut kelas' },
];

export function partDone(classes) {
  return {
    batch: classes.length > 0,
    detail: classes.length > 0 && classes.every((c) => missingClassDetail(c).length === 0),
    atribut: classes.length > 0 && classes.every((c) => classMissing(c, classes).length === 0),
  };
}

export function ClassPartBar({ part, onPart, classes }) {
  const done = partDone(classes);
  return (
    <Group spacing={8} mb="lg" noWrap sx={{ overflowX: 'auto' }}>
      {CLASS_PARTS.map((p, i) => {
        const active = p.key === part;
        return (
          <Group key={p.key} spacing={8} noWrap>
            {i > 0 && <Box sx={{ width: 24, height: 1, background: '#D0D5DD' }} />}
            <UnstyledButton
              onClick={() => onPart(p.key)}
              sx={(t) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '7px 14px',
                borderRadius: 999,
                border: `1px solid ${active ? t.colors.pelindo[6] : '#E4E8EE'}`,
                background: active ? t.colors.pelindo[0] : '#fff',
                whiteSpace: 'nowrap',
              })}
            >
              <Box
                sx={(t) => ({
                  width: 20,
                  height: 20,
                  borderRadius: 20,
                  fontSize: 11,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  background: done[p.key] ? t.colors.teal[6] : active ? t.colors.pelindo[6] : t.colors.gray[5],
                })}
              >
                {done[p.key] ? <IconCheck size={12} /> : i + 1}
              </Box>
              <Text size="sm" weight={active ? 700 : 500} color={active ? 'pelindo' : undefined}>
                {p.label}
              </Text>
            </UnstyledButton>
          </Group>
        );
      })}
    </Group>
  );
}

// ---------------------------------------------------------------- Batch ----

export function BatchPart({ classes, onChange }) {
  const batches = batchList(classes);
  const drag = useRef(null);
  const [over, setOver] = useState(null);

  const addBatchAfter = (b) => {
    const shifted = classes.map((c) => (batchOf(c) > b ? { ...c, batch: batchOf(c) + 1 } : c));
    const lastIdx = shifted.map(batchOf).lastIndexOf(b);
    const next = [...shifted];
    next.splice(lastIdx + 1, 0, emptyClass(b + 1));
    onChange(next);
  };
  const duplicateBatch = (b) => {
    const shifted = classes.map((c) => (batchOf(c) > b ? { ...c, batch: batchOf(c) + 1 } : c));
    const copies = classes
      .filter((c) => batchOf(c) === b)
      .map((c) => ({
        ...JSON.parse(JSON.stringify(c)),
        key: newKey(),
        batch: b + 1,
      }));
    const lastIdx = shifted.map(batchOf).lastIndexOf(b);
    const next = [...shifted];
    next.splice(lastIdx + 1, 0, ...copies);
    onChange(next);
  };
  const deleteBatch = (b) =>
    onChange(
      regroup(
        classes.filter((c) => batchOf(c) !== b),
        batches.filter((x) => x !== b),
      ),
    );
  const addClass = (b) => {
    const lastIdx = classes.map(batchOf).lastIndexOf(b);
    const next = [...classes];
    next.splice(lastIdx + 1, 0, emptyClass(b));
    onChange(next);
  };
  const removeClass = (key) => {
    const rest = classes.filter((c) => c.key !== key);
    onChange(regroup(rest, batchList(rest)));
  };
  const setName = (key, name) => onChange(classes.map((c) => (c.key === key ? { ...c, name } : c)));

  const dropRow = (targetKey) => {
    const d = drag.current;
    setOver(null);
    drag.current = null;
    if (!d || d.type !== 'row' || d.key === targetKey) return;
    const from = classes.findIndex((c) => c.key === d.key);
    const to = classes.findIndex((c) => c.key === targetKey);
    if (from < 0 || to < 0 || batchOf(classes[from]) !== batchOf(classes[to])) return;
    const next = [...classes];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onChange(next);
  };
  const dropBatch = (target) => {
    const d = drag.current;
    setOver(null);
    drag.current = null;
    if (!d || d.type !== 'batch' || d.batch === target) return;
    const order = batches.filter((b) => b !== d.batch);
    order.splice(order.indexOf(target) + (d.batch < target ? 1 : 0), 0, d.batch);
    onChange(regroup(classes, order));
  };

  return (
    <Stack spacing="md">
      <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
        Batch adalah periode penyelenggaraan. Bila satu batch berisi lebih dari 1 kelas, kelasnya otomatis dinamai <b>Tier 1, Tier 2</b>, dan seterusnya. Nama
        kelas boleh dikosongkan.
      </Alert>
      {batches.map((b) => {
        const rows = classes.map((c, i) => ({ c, i })).filter((x) => batchOf(x.c) === b);
        return (
          <Surface
            key={b}
            p={0}
            onDragOver={(e) => {
              if (drag.current?.type === 'batch') {
                e.preventDefault();
                setOver(`batch-${b}`);
              }
            }}
            onDrop={() => dropBatch(b)}
            sx={{
              outline: over === `batch-${b}` ? '2px dashed #3D8BD0' : 'none',
            }}
          >
            <Group position="apart" px="lg" py="sm" sx={{ borderBottom: '1px solid #EEF1F4' }} noWrap>
              <Group spacing={10} noWrap>
                <Box
                  draggable={batches.length > 1}
                  onDragStart={() => {
                    drag.current = { type: 'batch', batch: b };
                  }}
                  onDragEnd={() => setOver(null)}
                  sx={{
                    cursor: batches.length > 1 ? 'grab' : 'default',
                    color: '#98A2B3',
                    display: 'flex',
                  }}
                  aria-label={`Geser Batch ${b}`}
                >
                  <IconGripVertical size={18} />
                </Box>
                <Text weight={700}>Batch {b}</Text>
                <Badge size="sm" variant="light" color="gray" sx={{ textTransform: 'none' }}>
                  {rows.length} kelas
                </Badge>
              </Group>
              <Group spacing={8} noWrap>
                <Tooltip label="Duplikat batch beserta kelasnya" withArrow>
                  <ActionIcon variant="default" size={34} onClick={() => duplicateBatch(b)} aria-label={`Duplikat Batch ${b}`}>
                    <IconCopy size={16} />
                  </ActionIcon>
                </Tooltip>
                <Button variant="outline" leftIcon={<IconPlus size={16} />} onClick={() => addBatchAfter(b)}>
                  Tambah batch
                </Button>
                <Tooltip label={batches.length > 1 ? 'Hapus batch beserta kelasnya' : 'Minimal ada satu batch'} withArrow>
                  <span>
                    <ActionIcon
                      variant="default"
                      size={34}
                      color="red"
                      disabled={batches.length <= 1}
                      onClick={() => deleteBatch(b)}
                      aria-label={`Hapus Batch ${b}`}
                    >
                      <IconTrash size={16} />
                    </ActionIcon>
                  </span>
                </Tooltip>
              </Group>
            </Group>
            <Stack spacing={10} px="lg" py="md">
              {rows.map(({ c, i }) => (
                <Group
                  key={c.key}
                  spacing={12}
                  noWrap
                  onDragOver={(e) => {
                    if (drag.current?.type === 'row' && batchOf(classes.find((x) => x.key === drag.current.key) || {}) === b) {
                      e.preventDefault();
                      e.stopPropagation();
                      setOver(c.key);
                    }
                  }}
                  onDrop={(e) => {
                    e.stopPropagation();
                    dropRow(c.key);
                  }}
                  sx={(t) => ({
                    borderRadius: 8,
                    outline: over === c.key ? `2px dashed ${t.colors.pelindo[4]}` : 'none',
                    outlineOffset: 3,
                  })}
                >
                  <Box
                    draggable={rows.length > 1}
                    onDragStart={() => {
                      drag.current = { type: 'row', key: c.key };
                    }}
                    onDragEnd={() => setOver(null)}
                    sx={{
                      cursor: rows.length > 1 ? 'grab' : 'default',
                      color: '#98A2B3',
                      display: 'flex',
                    }}
                    aria-label="Geser kelas"
                  >
                    <IconGripVertical size={18} />
                  </Box>
                  <Text size="sm" weight={600} sx={{ width: 64, flexShrink: 0 }}>
                    {defaultClassName(classes, i)}
                  </Text>
                  <TextInput
                    value={c.name || ''}
                    onChange={(e) => setName(c.key, e.currentTarget.value)}
                    placeholder="Nama kelas (opsional), mis. Kelas pagi atau Kelas Surabaya"
                    aria-label={`Nama ${defaultClassName(classes, i, true)}`}
                    sx={{ flex: 1, flexGrow: '1 !important' }}
                  />
                  <Tooltip label={classes.length > 1 ? 'Hapus kelas' : 'Minimal ada satu kelas'} withArrow>
                    <span>
                      <ActionIcon
                        variant="subtle"
                        disabled={classes.length <= 1}
                        onClick={() => removeClass(c.key)}
                        aria-label={`Hapus ${defaultClassName(classes, i, true)}`}
                      >
                        <IconX size={16} />
                      </ActionIcon>
                    </span>
                  </Tooltip>
                </Group>
              ))}
              <Box>
                <Button variant="subtle" leftIcon={<IconPlus size={16} />} onClick={() => addClass(b)} px={6}>
                  Tambah kelas
                </Button>
              </Box>
            </Stack>
          </Surface>
        );
      })}
      {batches.length === 0 && (
        <Surface>
          <Group position="apart">
            <Text color="dimmed">Belum ada batch.</Text>
            <Button leftIcon={<IconPlus size={16} />} onClick={() => onChange([emptyClass(1)])}>
              Tambah batch
            </Button>
          </Group>
        </Surface>
      )}
    </Stack>
  );
}

// --------------------------------------------------------------- Detail ----

function ClassNav({ classes, selected, onSelect, status }) {
  return (
    <Surface p={0}>
      <Text weight={700} px="lg" py="md" sx={{ borderBottom: '1px solid #EEF1F4' }}>
        Informasi kelas
      </Text>
      <Box>
        {classes.map((c, i) => {
          const active = i === selected;
          const ok = status(c);
          return (
            <UnstyledButton
              key={c.key}
              onClick={() => onSelect(i)}
              sx={(t) => ({
                display: 'block',
                width: '100%',
                padding: '12px 20px',
                background: active ? t.colors.gray[1] : '#fff',
                borderLeft: `3px solid ${active ? t.colors.pelindo[6] : 'transparent'}`,
                borderBottom: '1px solid #F2F4F7',
              })}
            >
              <Text size="sm" weight={600}>
                Batch {batchOf(c)} · {defaultClassName(classes, i)}
              </Text>
              <Text size="xs" color="dimmed" lineClamp={1}>
                {c.name || 'Nama otomatis'}
              </Text>
              <Text size="xs" mt={2} weight={500} color={ok ? 'teal' : 'orange'} sx={{ fontStyle: 'italic' }}>
                {ok ? 'Terisi' : 'Belum diisi'}
              </Text>
            </UnstyledButton>
          );
        })}
      </Box>
    </Surface>
  );
}

export function DetailPart({ classes, selected, onSelect, onChange, showErrors }) {
  const [copyOpen, setCopyOpen] = useState(false);
  const [copyTo, setCopyTo] = useState([]);
  const i = Math.min(selected, classes.length - 1);
  const cls = classes[i];
  if (!cls) return null;
  const err = (field) => (showErrors && missingClassDetail(cls).some((m) => m.field === field) ? 'Wajib diisi' : null);
  const set = (field) => (e) => onChange(classes.map((c, j) => (j === i ? { ...c, [field]: e.currentTarget.value } : c)));
  const others = classes.map((c, j) => ({ c, j })).filter((x) => x.j !== i);
  const doCopy = () => {
    onChange(
      classes.map((c) =>
        copyTo.includes(c.key)
          ? {
              ...c,
              specificInfo: cls.specificInfo,
              specificGoal: cls.specificGoal,
            }
          : c,
      ),
    );
    showNotification({
      color: 'teal',
      title: 'Disalin',
      message: `Keterangan dan tujuan spesifik disalin ke ${copyTo.length} kelas.`,
    });
    setCopyOpen(false);
    setCopyTo([]);
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '300px minmax(0, 1fr)',
        gap: 20,
        alignItems: 'start',
        '@media (max-width: 1000px)': { gridTemplateColumns: 'minmax(0, 1fr)' },
      }}
    >
      <Box
        sx={{
          position: 'sticky',
          top: 112,
          '@media (max-width: 1000px)': { position: 'static' },
        }}
      >
        <ClassNav classes={classes} selected={i} onSelect={onSelect} status={(c) => missingClassDetail(c).length === 0} />
      </Box>
      <Surface>
        <SectionLabel>
          Batch {batchOf(cls)} · {defaultClassName(classes, i)}
        </SectionLabel>
        <Text weight={700} size="lg" mt={-4} mb="md">
          {cls.name || defaultClassName(classes, i)}
        </Text>
        <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />} mb="md">
          Isi keterangan dan tujuan khusus kelas ini. Isian yang sama bisa disalin ke kelas lain sekaligus.
        </Alert>
        <Stack spacing="md">
          <Textarea
            id="field-specificInfo"
            label="Keterangan spesifik"
            withAsterisk
            placeholder="Contoh: Kelas untuk operator alat berat shift malam di Terminal Petikemas Surabaya"
            autosize
            minRows={5}
            value={cls.specificInfo || ''}
            onChange={set('specificInfo')}
            error={err('specificInfo')}
          />
          <Textarea
            id="field-specificGoal"
            label="Tujuan spesifik"
            withAsterisk
            placeholder="Contoh: Peserta mampu melakukan inspeksi harian reach stacker sesuai SOP"
            autosize
            minRows={5}
            value={cls.specificGoal || ''}
            onChange={set('specificGoal')}
            error={err('specificGoal')}
          />
        </Stack>
        <Group position="right" mt="lg" spacing="sm">
          {others.length > 0 && (
            <Button
              variant="subtle"
              leftIcon={<IconCopy size={16} />}
              disabled={!cls.specificInfo && !cls.specificGoal}
              onClick={() => {
                setCopyTo([]);
                setCopyOpen(true);
              }}
            >
              Salin ke kelas lain
            </Button>
          )}
          {i < classes.length - 1 && (
            <Button variant="outline" rightIcon={<IconArrowRight size={16} />} onClick={() => onSelect(i + 1)}>
              Kelas berikutnya
            </Button>
          )}
        </Group>
      </Surface>

      <Modal opened={copyOpen} onClose={() => setCopyOpen(false)} centered radius="md" title={<Text weight={700}>Salin ke kelas lain</Text>}>
        <Text size="sm" color="dimmed" mb="sm">
          Keterangan dan tujuan spesifik dari {classDisplayName(classes, i)} akan menimpa isian kelas yang dipilih.
        </Text>
        <Checkbox
          mb="xs"
          label="Pilih semua"
          checked={copyTo.length === others.length}
          indeterminate={copyTo.length > 0 && copyTo.length < others.length}
          onChange={(e) => setCopyTo(e.currentTarget.checked ? others.map((x) => x.c.key) : [])}
        />
        <Stack spacing={8} pl="md">
          {others.map(({ c, j }) => (
            <Checkbox
              key={c.key}
              label={`${classDisplayName(classes, j)}${missingClassDetail(c).length === 0 ? ' (sudah terisi)' : ''}`}
              checked={copyTo.includes(c.key)}
              onChange={(e) => setCopyTo((v) => (e.currentTarget.checked ? [...v, c.key] : v.filter((k) => k !== c.key)))}
            />
          ))}
        </Stack>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setCopyOpen(false)}>
            Batal
          </Button>
          <Button disabled={!copyTo.length} onClick={doCopy}>
            Salin ke {copyTo.length || ''} kelas
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}

// -------------------------------------------------------------- Atribut ----

const rupiah = (v) => {
  const d = String(v ?? '').replace(/\D/g, '');
  return d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
};
const digits = (v) => String(v ?? '').replace(/\D/g, '');

const STICKY = [
  { w: 48, left: 0 },
  { w: 210, left: 48 },
  { w: 80, left: 258 },
  { w: 90, left: 338 },
];

function Th({ children, w, sticky, required, hint }) {
  return (
    <Box
      component="th"
      sx={{
        minWidth: w,
        width: w,
        textAlign: 'left',
        fontSize: 11,
        fontWeight: 700,
        letterSpacing: 0.4,
        textTransform: 'uppercase',
        color: '#667085',
        padding: '12px 10px',
        background: '#F8FAFC',
        borderBottom: '1px solid #E4E8EE',
        whiteSpace: 'nowrap',
        ...(sticky
          ? {
              position: 'sticky',
              left: sticky.left,
              zIndex: 2,
              boxShadow: sticky.left === 338 ? '2px 0 0 #E4E8EE' : undefined,
            }
          : {}),
      }}
    >
      {children}
      {required && <span style={{ color: '#fa5252' }}> *</span>}
      {hint && (
        <Tooltip label={hint} multiline width={260} withArrow withinPortal>
          <Box component="span" sx={{ display: 'inline-flex', verticalAlign: 'middle', marginLeft: 4, cursor: 'help' }}>
            <IconInfoCircle size={14} />
          </Box>
        </Tooltip>
      )}
    </Box>
  );
}
function Td({ children, sticky, w }) {
  return (
    <Box
      component="td"
      sx={{
        padding: '8px 10px',
        borderBottom: '1px solid #F2F4F7',
        verticalAlign: 'middle',
        minWidth: w,
        background: '#fff',
        ...(sticky
          ? {
              position: 'sticky',
              left: sticky.left,
              zIndex: 1,
              boxShadow: sticky.left === 338 ? '2px 0 0 #E4E8EE' : undefined,
            }
          : {}),
      }}
    >
      {children}
    </Box>
  );
}

// Kartu satu kelas (gaya daftar pertanyaan assessment): ringkasan atribut,
// isian yang belum lengkap, dan tombol untuk membuka form kelas.
function ClassCard({ cls, index, classes, onEdit, showErrors }) {
  const missing = classMissing(cls, classes);
  const trainers = classTrainerIds(cls).length;
  const chips = [
    labelOf(CLASS_CATEGORIES, cls.category),
    METHODS[cls.method]?.label,
    cls.startDate ? `${formatDateRange(cls.startDate, cls.endDate)}${cls.startTime ? ` · ${cls.startTime}–${cls.endTime || '?'}` : ''}` : null,
    cls.unlimitedQuota ? 'Tanpa batas peserta' : cls.quota ? `${cls.minParticipants || '?'}–${cls.quota} peserta` : null,
    hasTarget(cls) ? `Target: ${targetCount(cls.target)} orang` : null,
    PAYMENT_METHODS[cls.paymentMethod]?.label,
    cls.price !== '' && cls.price !== undefined ? (Number(cls.price) ? `Rp ${rupiah(cls.price)}` : 'Gratis') : null,
    (cls.certificates || []).length ? `Sertifikat: ${(cls.certificates || []).map((k) => CERT_TYPES[k]?.short).join(', ')}` : null,
    trainers ? `${trainers} trainer` : null,
  ].filter(Boolean);
  const warn = showErrors && missing.length > 0;
  return (
    <Box
      sx={(t) => ({
        border: `1px solid ${warn ? t.colors.orange[4] : '#E4E8EE'}`,
        borderRadius: 14,
        padding: '16px 18px',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        '@media (max-width: 720px)': { flexWrap: 'wrap' },
      })}
    >
      <Box
        sx={(t) => ({
          width: 44,
          height: 44,
          borderRadius: 44,
          flexShrink: 0,
          border: `2px solid ${t.colors.pelindo[6]}`,
          color: t.colors.pelindo[7],
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        })}
      >
        {index + 1}
      </Box>
      <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
        <Text weight={700} lineClamp={1}>
          {cls.name || defaultClassName(classes, index)}
        </Text>
        <Group spacing={6} mt={6}>
          <Badge variant="outline" color="gray" radius="xl" sx={{ textTransform: 'none' }}>
            Batch {batchOf(cls)} · {defaultClassName(classes, index)}
          </Badge>
          {chips.map((c) => (
            <Badge key={c} variant="outline" color="pelindo" radius="xl" sx={{ textTransform: 'none' }}>
              {c}
            </Badge>
          ))}
        </Group>
        {missing.length > 0 ? (
          <Text size="xs" color={warn ? 'orange' : 'dimmed'} mt={6} lineClamp={1}>
            Belum lengkap: {missing.map((m) => m.label).join(', ')}
          </Text>
        ) : (
          <Text size="xs" color="teal" mt={6} weight={500}>
            Atribut lengkap
          </Text>
        )}
      </Box>
      <Button variant="default" leftIcon={<IconEdit size={16} />} onClick={onEdit} sx={{ flexShrink: 0 }}>
        {missing.length ? 'Isi atribut kelas' : 'Ubah atribut kelas'}
      </Button>
    </Box>
  );
}

export function AttributePart({ organizerType, classes, onChange, showErrors, editing, onEdit, notes, vendorId, courseTitle }) {
  const [query, setQuery] = useState('');
  const [importing, setImporting] = useState(false);
  const [problems, setProblems] = useState([]);
  const resetRef = useRef(null);
  const update = (i, patch) => onChange(classes.map((c, j) => (j === i ? applyClassRules({ ...c, ...patch }) : c)));
  const bad = (c, field) => showErrors && classMissing(c, classes).some((m) => m.field === field);
  const batches = batchList(classes);
  const complete = classes.filter((c) => classMissing(c, classes).length === 0).length;
  const columns = attributeColumns({ classes, update, bad, onEdit, vendorId, organizerType });
  const q = query.trim().toLowerCase();
  const rows = classes.map((c, i) => ({ c, i })).filter(({ c, i }) => !q || `${c.name} ${defaultClassName(classes, i, true)}`.toLowerCase().includes(q));

  const onImport = async (file) => {
    if (!file) return;
    setImporting(true);
    try {
      const res = await importAttributes(file, classes);
      onChange(res.classes);
      setProblems(res.problems);
      showNotification({
        color: res.problems.length ? 'yellow' : 'teal',
        title: 'Import selesai',
        message: `${res.updated} kelas diperbarui${res.problems.length ? `, ${res.problems.length} isian perlu dicek` : ''}.`,
      });
    } catch {
      showNotification({
        color: 'red',
        title: 'Import gagal',
        message: 'Berkas tidak bisa dibaca. Gunakan template CSV dari halaman ini.',
      });
    } finally {
      setImporting(false);
      resetRef.current?.();
    }
  };

  const [view, setView] = useState(() => {
    try {
      return localStorage.getItem('lms-proto-class-view') === 'table' ? 'table' : 'card';
    } catch {
      return 'card';
    }
  });
  const changeView = (v) => {
    setView(v);
    try {
      localStorage.setItem('lms-proto-class-view', v);
    } catch {
      /* tampilan tetap berganti walau tidak tersimpan */
    }
  };

  const editingCls = editing !== null && editing !== undefined ? classes[editing] : null;

  return (
    <Stack spacing="lg">
      <Surface>
        <Group position="apart" align="flex-start">
          <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 260 }}>
            <Text weight={700} size="lg">
              Import atribut kelas
            </Text>
            <Text size="sm" color="dimmed" mt={4}>
              Unduh template berisi semua kelas, isi di Excel, lalu import. Atribut kelas terisi otomatis sesuai nomor kelas. Isian juga bisa diubah per kelas
              lewat kartu, atau langsung di tampilan tabel.
            </Text>
          </Box>
          <Group spacing="sm">
            <Button variant="outline" leftIcon={<IconDownload size={16} />} onClick={() => downloadTemplate(classes, courseTitle)}>
              Unduh template
            </Button>
            <FileButton resetRef={resetRef} accept=".csv,text/csv" onChange={onImport}>
              {(props) => (
                <Button {...props} leftIcon={<IconUpload size={16} />} loading={importing}>
                  Import
                </Button>
              )}
            </FileButton>
          </Group>
        </Group>
        {problems.length > 0 && (
          <Alert color="yellow" radius="md" mt="md" title="Beberapa isian dari berkas tidak dipakai" withCloseButton onClose={() => setProblems([])}>
            {problems.slice(0, 8).map((p) => (
              <Text size="sm" key={p}>
                • {p}
              </Text>
            ))}
            {problems.length > 8 && <Text size="sm">dan {problems.length - 8} lainnya.</Text>}
          </Alert>
        )}
      </Surface>

      <Surface p={0}>
        <Group position="apart" px="lg" pt="lg" pb="md" align="flex-end">
          <Box>
            <Text weight={700} size="lg">
              Informasi kelas
            </Text>
            <Text size="sm" color="dimmed">
              Pilih tampilan kartu untuk mengisi per kelas lewat form, atau tabel untuk mengisi banyak kelas sekaligus.
            </Text>
          </Box>
          <SimpleGrid cols={3} spacing="xl">
            {[
              { label: 'Total batch', value: batches.length, color: '#0B5FA5' },
              { label: 'Total kelas', value: classes.length, color: '#0CA678' },
              {
                label: 'Belum lengkap',
                value: classes.length - complete,
                color: classes.length - complete ? '#E8590C' : '#98A2B3',
              },
            ].map((s) => (
              <Box key={s.label} sx={{ textAlign: 'right' }}>
                <Text size="xs" color="dimmed">
                  {s.label}
                </Text>
                <Text weight={800} sx={{ fontSize: 26, lineHeight: 1.1, color: s.color }}>
                  {s.value}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
        </Group>
        <Group px="lg" pb="md" position="apart" spacing="sm">
          <TextInput
            icon={<IconSearch size={16} />}
            placeholder="Cari nama kelas"
            value={query}
            onChange={(e) => setQuery(e.currentTarget.value)}
            sx={{ flex: 1, flexGrow: '1 !important', maxWidth: 420 }}
          />
          <SegmentedControl
            value={view}
            onChange={changeView}
            data={[
              {
                value: 'card',
                label: (
                  <Group spacing={6} noWrap>
                    <IconLayoutList size={16} />
                    <span>Kartu</span>
                  </Group>
                ),
              },
              {
                value: 'table',
                label: (
                  <Group spacing={6} noWrap>
                    <IconTable size={16} />
                    <span>Tabel</span>
                  </Group>
                ),
              },
            ]}
            aria-label="Tampilan daftar kelas"
          />
        </Group>
        {view === 'card' && (
          <Stack spacing="sm" px="lg" pb="lg">
            {rows.map(({ c, i }) => (
              <ClassCard key={c.key} cls={c} index={i} classes={classes} onEdit={() => onEdit(i)} showErrors={showErrors} />
            ))}
            {rows.length === 0 && (
              <Text size="sm" color="dimmed" align="center" py="lg">
                Tidak ada kelas yang cocok dengan pencarian.
              </Text>
            )}
          </Stack>
        )}
        {view === 'table' && (
          <Box sx={{ overflowX: 'auto', borderTop: '1px solid #E4E8EE' }}>
            <Box
              component="table"
              sx={{
                borderCollapse: 'separate',
                borderSpacing: 0,
                width: 'max-content',
                minWidth: '100%',
              }}
            >
              <thead>
                <tr>
                  <Th w={STICKY[0].w} sticky={STICKY[0]}>
                    No
                  </Th>
                  <Th w={STICKY[1].w} sticky={STICKY[1]}>
                    Nama kelas
                  </Th>
                  <Th w={STICKY[2].w} sticky={STICKY[2]}>
                    Batch
                  </Th>
                  <Th w={STICKY[3].w} sticky={STICKY[3]}>
                    Tipe
                  </Th>
                  {columns.map((col) => (
                    <Th key={col.h} w={col.w} required={col.req} hint={col.hint}>
                      {col.h}
                    </Th>
                  ))}
                  <Th w={150}>Kelengkapan</Th>
                  <Th w={90}>Aksi</Th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ c, i }) => {
                  const missing = classMissing(c, classes).length;
                  return (
                    <tr key={c.key}>
                      <Td sticky={STICKY[0]}>
                        <Text size="sm">{i + 1}</Text>
                      </Td>
                      <Td sticky={STICKY[1]}>
                        <Text size="sm" weight={600} lineClamp={2}>
                          {c.name || <span style={{ color: '#98A2B3', fontWeight: 400 }}>Nama otomatis</span>}
                        </Text>
                      </Td>
                      <Td sticky={STICKY[2]}>
                        <Text size="sm">Batch {batchOf(c)}</Text>
                      </Td>
                      <Td sticky={STICKY[3]}>
                        <Text size="sm">{defaultClassName(classes, i)}</Text>
                      </Td>
                      {columns.map((col) => (
                        <Td key={col.h} w={col.w}>
                          {col.cell(c, i)}
                        </Td>
                      ))}
                      <Td>
                        {missing === 0 ? (
                          <Badge color="teal" variant="light" sx={{ textTransform: 'none' }}>
                            Lengkap
                          </Badge>
                        ) : (
                          <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                            {missing} belum lengkap
                          </Badge>
                        )}
                      </Td>
                      <Td>
                        <Button size="xs" variant="default" leftIcon={<IconEdit size={14} />} onClick={() => onEdit(i)}>
                          Ubah
                        </Button>
                      </Td>
                    </tr>
                  );
                })}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={columns.length + 6} style={{ padding: 24, textAlign: 'center', color: '#667085', fontSize: 14 }}>
                      Tidak ada kelas yang cocok dengan pencarian.
                    </td>
                  </tr>
                )}
              </tbody>
            </Box>
          </Box>
        )}
      </Surface>

      <Drawer
        opened={!!editingCls}
        onClose={() => onEdit(null)}
        position="right"
        size={820}
        padding="lg"
        title={<Text weight={700}>Ubah {editingCls ? classDisplayName(classes, editing) : 'kelas'}</Text>}
      >
        {editingCls && (
          <Box
            sx={{
              height: 'calc(100vh - 140px)',
              overflowY: 'auto',
              paddingRight: 8,
            }}
          >
            <ClassEditor
              key={editingCls.key}
              value={editingCls}
              index={editing}
              onChange={(next) => update(editing, next)}
              siblings={classes}
              notes={notes}
              showErrors={showErrors}
              canRemove={false}
              lockBatch
              vendorId={vendorId}
              organizerType={organizerType}
            />
            <Group position="right" mt="md" mb="xl">
              <Button onClick={() => onEdit(null)}>Selesai</Button>
            </Group>
          </Box>
        )}
      </Drawer>
    </Stack>
  );
}
