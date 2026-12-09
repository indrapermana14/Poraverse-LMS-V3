// Manajemen Kompetensi (catatan user 2026-12-09): kamus kompetensi dan
// pemetaannya ke fungsi jabatan; rumpun ikut dari fungsinya. Admin Corpu Pusat
// dan Superadmin mengelola, Admin Corpu Entitas hanya melihat.
// Keputusan: docs/decisions/2026-12-09-manajemen-kompetensi.md.
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Accordion, ActionIcon, Alert, Badge, Box, Button, Drawer, Group, MultiSelect, Select, SimpleGrid, Stack, Switch, Table, Text, TextInput, Textarea, Tooltip, UnstyledButton } from '@mantine/core';
import { IconAlertTriangle, IconArchive, IconEye, IconInfoCircle, IconPencil, IconPlus, IconRestore, IconSearch, IconX } from '@tabler/icons-react';
import { useArchiveCompetency, useCompetencyAdmin, useSaveCompetency, useSetFunctionCompetencies } from '@/data/hooks';
import { CLASSIFICATIONS, GENERAL_CLASSIFICATIONS, LEVELS, competencyRumpun } from '@/data/competencyApi';
import { RUMPUN_JABATAN, rumpunOfFunction } from '@/data/orgData';
import { formatDateTime } from '@/data/format';
import DataDownload from '@/components/DataDownload';
import { EmptyState, PageHeader, PageLoader, SectionLabel, SegmentTabs, StatCard, Surface } from '@/components/ui';

const CLASS_OF = Object.fromEntries(CLASSIFICATIONS.map((c) => [c.value, c]));
const FUNCTION_OPTIONS = RUMPUN_JABATAN.flatMap((r) => r.functions.map((f) => ({ value: f, label: f, group: r.name })));
const STAT_COLOR = { Inti: 'blue', 'Teknis Generik': 'teal' };
const unmapped = (it) => !it.allFunctions && !it.functions.length;
const rumpunText = (it) => (it.allFunctions ? 'Semua rumpun' : competencyRumpun(it).join(', ') || '-');

function ClassBadge({ value }) {
  return (
    <Badge size="sm" variant="light" color={CLASS_OF[value]?.color || 'gray'}>
      {value}
    </Badge>
  );
}

function FunctionCell({ item }) {
  if (item.allFunctions) return <Badge size="sm" color="blue" variant="outline">Semua fungsi jabatan</Badge>;
  if (!item.functions.length)
    return (
      <Badge size="sm" color="orange" variant="light" leftSection={<IconAlertTriangle size={12} style={{ marginTop: 3 }} />}>
        Belum dipetakan
      </Badge>
    );
  const shown = item.functions.slice(0, 2);
  const rest = item.functions.length - shown.length;
  return (
    <Group spacing={4}>
      {shown.map((f) => (
        <Badge key={f} size="sm" color="gray" variant="light" sx={{ textTransform: 'none', maxWidth: 220 }}>
          {f}
        </Badge>
      ))}
      {rest > 0 && (
        <Tooltip label={item.functions.slice(2).join(', ')} multiline width={260} withArrow>
          <Badge size="sm" color="gray" variant="outline">+{rest}</Badge>
        </Tooltip>
      )}
    </Group>
  );
}

// ---------- Panel detail ----------
function DetailDrawer({ item, canEdit, onClose, onEdit }) {
  const archive = useArchiveCompetency();
  if (!item) return null;
  const byRumpun = RUMPUN_JABATAN.map((r) => ({ name: r.name, fns: item.functions.filter((f) => r.functions.includes(f)) })).filter((r) => r.fns.length);
  const hasIndicator = LEVELS.some((l) => item.indicators?.[l.key]);
  return (
    <Drawer opened onClose={onClose} position="right" size="min(560px, 100vw)" padding="lg" styles={{ drawer: { overflowY: 'auto' } }} title={<Text weight={700}>Detail kompetensi</Text>}>
      <Stack spacing="md">
        <Box>
          <Group spacing={6} mb={4}>
            {item.code && <Badge size="sm" variant="outline" color="gray">{item.code}</Badge>}
            <ClassBadge value={item.classification} />
            {item.archived && <Badge size="sm" color="gray">Diarsipkan</Badge>}
          </Group>
          <Text weight={700} size="lg">{item.name}</Text>
          <Text size="sm" color="dimmed">Kelompok: {item.groupName}</Text>
        </Box>
        {item.description && <Text size="sm">{item.description}</Text>}

        <Box>
          <SectionLabel>Fungsi jabatan dan rumpun</SectionLabel>
          {item.allFunctions ? (
            <Text size="sm">Berlaku untuk semua fungsi jabatan di semua rumpun.</Text>
          ) : byRumpun.length ? (
            <Stack spacing={8}>
              {byRumpun.map((r) => (
                <Box key={r.name}>
                  <Text size="sm" weight={600}>{r.name}</Text>
                  <Text size="sm" color="dimmed">{r.fns.join(', ')}</Text>
                </Box>
              ))}
            </Stack>
          ) : (
            <Alert color="orange" icon={<IconAlertTriangle size={16} />}>
              Belum dipetakan ke fungsi jabatan, jadi tidak disarankan otomatis di form kelas.
            </Alert>
          )}
        </Box>

        <Box>
          <SectionLabel>Indikator per level</SectionLabel>
          {hasIndicator ? (
            <Stack spacing={6}>
              {LEVELS.map((l) => (
                <Group key={l.key} noWrap align="flex-start" spacing="sm">
                  <Badge size="sm" variant="light" sx={{ width: 96, flexShrink: 0 }}>{l.label}</Badge>
                  <Text size="sm">{item.indicators[l.key] || '-'}</Text>
                </Group>
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed">Belum ada indikator.</Text>
          )}
        </Box>

        <Box>
          <SectionLabel>Dipakai di {item.classCount} kelas</SectionLabel>
          {item.classes.length ? (
            <Stack spacing={4}>
              {item.classes.map((k) => (
                <Text key={k.id} size="sm">
                  {k.courseTitle} <Text span color="dimmed">· {k.name}</Text>
                </Text>
              ))}
            </Stack>
          ) : (
            <Text size="sm" color="dimmed">Belum dipakai kelas mana pun.</Text>
          )}
        </Box>

        <Text size="xs" color="dimmed">Terakhir diubah {formatDateTime(item.updatedAt)} oleh {item.updatedBy}</Text>

        {canEdit && (
          <Group>
            <Button leftIcon={<IconPencil size={16} />} onClick={() => onEdit(item)} disabled={item.archived}>
              Ubah
            </Button>
            <Button
              variant="default"
              leftIcon={item.archived ? <IconRestore size={16} /> : <IconArchive size={16} />}
              loading={archive.isLoading}
              onClick={() => archive.mutate({ id: item.id, archived: !item.archived }, { onSuccess: onClose })}
            >
              {item.archived ? 'Pulihkan' : 'Arsipkan'}
            </Button>
          </Group>
        )}
        {canEdit && !item.archived && item.classCount > 0 && (
          <Text size="xs" color="dimmed">Kompetensi yang diarsipkan tetap tercatat di kelas lama, tetapi tidak bisa dipilih lagi untuk kelas baru.</Text>
        )}
      </Stack>
    </Drawer>
  );
}

// ---------- Panel tambah/ubah ----------
const EMPTY = { code: '', name: '', classification: '', groupId: null, description: '', allFunctions: false, functions: [], indicators: {} };

function FormDrawer({ initial, groups, onClose }) {
  const save = useSaveCompetency();
  const [v, setV] = useState(() => ({ ...EMPTY, ...initial, indicators: { ...(initial?.indicators || {}) } }));
  const [newGroup, setNewGroup] = useState('');
  const [tried, setTried] = useState(false);
  const set = (p) => setV((x) => ({ ...x, ...p }));
  const groupOptions = [
    ...groups.map((g) => ({ value: g.id, label: g.name, group: g.classification })),
    ...(newGroup ? [{ value: '__new', label: newGroup, group: 'Baru' }] : []),
  ];
  const errors = {
    name: !v.name.trim() && 'Nama kompetensi wajib diisi',
    classification: !v.classification && 'Pilih klasifikasi',
    groupId: !v.groupId && 'Pilih kelompok atau ketik nama kelompok baru',
  };
  const missing = Object.values(errors).filter(Boolean);
  const rumpun = [...new Set(v.functions.map(rumpunOfFunction))];
  const submit = () => {
    setTried(true);
    if (missing.length) return;
    const item = { ...v, groupId: v.groupId === '__new' ? null : v.groupId };
    save.mutate({ item, newGroup: v.groupId === '__new' ? { name: newGroup } : null }, { onSuccess: onClose });
  };
  const err = (k) => (tried && errors[k]) || null;

  return (
    <Drawer opened onClose={onClose} position="right" size="min(600px, 100vw)" padding="lg" styles={{ drawer: { overflowY: 'auto' } }} title={<Text weight={700}>{v.id ? 'Ubah kompetensi' : 'Tambah kompetensi'}</Text>}>
      <Stack spacing="md">
        <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          <TextInput label="Kode" placeholder="Contoh: TS-07" value={v.code} onChange={(e) => set({ code: e.currentTarget.value })} />
          <TextInput label="Nama kompetensi" withAsterisk placeholder="Contoh: Port Operation Planning" value={v.name} onChange={(e) => set({ name: e.currentTarget.value })} error={err('name')} sx={{ gridColumn: 'span 2', '@media (max-width: 576px)': { gridColumn: 'auto' } }} />
        </SimpleGrid>
        <Select
          label="Klasifikasi"
          withAsterisk
          placeholder="Pilih klasifikasi"
          data={CLASSIFICATIONS.map((c) => ({ value: c.value, label: `${c.label} · ${c.hint}` }))}
          value={v.classification || null}
          onChange={(classification) => set({ classification, ...(!v.id && GENERAL_CLASSIFICATIONS.includes(classification) ? { allFunctions: true } : {}), ...(!v.id && !GENERAL_CLASSIFICATIONS.includes(classification) ? { allFunctions: false } : {}) })}
          error={err('classification')}
          withinPortal
        />
        <Select
          label="Kelompok kompetensi"
          withAsterisk
          description="Belum ada kelompok yang cocok? Ketik namanya lalu pilih “Buat kelompok”."
          placeholder="Pilih atau ketik kelompok baru"
          data={groupOptions}
          value={v.groupId}
          onChange={(groupId) => set({ groupId })}
          searchable
          creatable
          getCreateLabel={(q) => `+ Buat kelompok "${q}"`}
          onCreate={(q) => {
            setNewGroup(q);
            return { value: '__new', label: q, group: 'Baru' };
          }}
          error={err('groupId')}
          withinPortal
        />
        <Textarea label="Definisi" placeholder="Jelaskan singkat apa yang dimaksud kompetensi ini" autosize minRows={2} value={v.description} onChange={(e) => set({ description: e.currentTarget.value })} />

        <Surface p="md" sx={{ background: '#F8FAFC' }}>
          <SectionLabel>Fungsi jabatan</SectionLabel>
          <Switch
            label="Berlaku untuk semua fungsi jabatan"
            description="Cocok untuk kompetensi Inti dan Kepemimpinan yang dibutuhkan semua pegawai."
            checked={v.allFunctions}
            onChange={(e) => set({ allFunctions: e.currentTarget.checked })}
            mb="sm"
          />
          {!v.allFunctions && (
            <>
              <MultiSelect
                label="Fungsi jabatan terkait"
                placeholder="Pilih satu atau lebih fungsi jabatan"
                data={FUNCTION_OPTIONS}
                value={v.functions}
                onChange={(functions) => set({ functions })}
                searchable
                clearable
                withinPortal
                maxDropdownHeight={280}
              />
              <Text size="xs" color="dimmed" mt={6}>
                {rumpun.length ? `Rumpun otomatis: ${rumpun.join(', ')}` : 'Rumpun jabatan terisi otomatis dari fungsi yang dipilih. Boleh dikosongkan dulu; kompetensi akan ditandai “Belum dipetakan”.'}
              </Text>
            </>
          )}
        </Surface>

        <Accordion variant="contained" defaultValue={LEVELS.some((l) => v.indicators[l.key]) ? 'ind' : null}>
          <Accordion.Item value="ind">
            <Accordion.Control>Indikator per level (opsional)</Accordion.Control>
            <Accordion.Panel>
              <Stack spacing="sm">
                {LEVELS.map((l) => (
                  <Textarea key={l.key} label={l.label} autosize minRows={1} value={v.indicators[l.key] || ''} onChange={(e) => set({ indicators: { ...v.indicators, [l.key]: e.currentTarget.value } })} />
                ))}
              </Stack>
            </Accordion.Panel>
          </Accordion.Item>
        </Accordion>

        {tried && missing.length > 0 && (
          <Text size="sm" color="red">Masih ada {missing.length} isian wajib yang kosong.</Text>
        )}
        <Group position="right">
          <Button variant="default" onClick={onClose}>Batal</Button>
          <Button onClick={submit} loading={save.isLoading}>Simpan</Button>
        </Group>
      </Stack>
    </Drawer>
  );
}

// ---------- Tab Daftar Kompetensi ----------
const STATUS_LABEL = { active: 'Aktif', unmapped: 'Belum dipetakan', archived: 'Diarsipkan' };
function applyFilters(items, { search, cls, group, rumpun, status }) {
  const q = search.trim().toLowerCase();
  return items.filter((it) => {
    if (status === 'archived' ? !it.archived : it.archived) return false;
    if (status === 'unmapped' && !unmapped(it)) return false;
    if (cls && it.classification !== cls) return false;
    if (group && it.groupId !== group) return false;
    if (rumpun && !it.allFunctions && !it.rumpun.includes(rumpun)) return false;
    return !q || `${it.code} ${it.name} ${it.groupName}`.toLowerCase().includes(q);
  });
}
// Keterangan filter untuk file unduhan.
function filterNote(f, groups) {
  const parts = [
    `Status: ${STATUS_LABEL[f.status]}`,
    f.cls && `Klasifikasi: ${f.cls}`,
    f.group && `Kelompok: ${groups.find((g) => g.id === f.group)?.name || '-'}`,
    f.rumpun && `Rumpun: ${f.rumpun}`,
    f.search.trim() && `Kata kunci: "${f.search.trim()}"`,
  ];
  return parts.filter(Boolean).join(' · ');
}

function ListTab({ data, rows, filters, setFilters, onOpen, onEdit }) {
  const { search, cls, group, rumpun, status } = filters;
  const set = (p) => setFilters((f) => ({ ...f, ...p }));
  const active = !!(search || cls || group || rumpun || status !== 'active');
  return (
    <Surface>
      <SimpleGrid cols={5} spacing="sm" mb="md" breakpoints={[{ maxWidth: 1280, cols: 3 }, { maxWidth: 'sm', cols: 1 }]}>
        <TextInput placeholder="Cari kode, nama, kelompok" icon={<IconSearch size={16} />} value={search} onChange={(e) => set({ search: e.currentTarget.value })} />
        <Select placeholder="Semua klasifikasi" data={CLASSIFICATIONS.map((c) => c.value)} value={cls} onChange={(v) => set({ cls: v })} clearable />
        <Select placeholder="Semua kelompok" data={data.groups.map((g) => ({ value: g.id, label: g.name }))} value={group} onChange={(v) => set({ group: v })} clearable searchable />
        <Select placeholder="Semua rumpun" data={RUMPUN_JABATAN.map((r) => r.name)} value={rumpun} onChange={(v) => set({ rumpun: v })} clearable searchable />
        <Select
          data={[
            { value: 'active', label: 'Aktif' },
            { value: 'unmapped', label: 'Belum dipetakan' },
            { value: 'archived', label: 'Diarsipkan' },
          ]}
          value={status}
          onChange={(v) => set({ status: v || 'active' })}
        />
      </SimpleGrid>
      <Group position="apart" mb="xs">
        <Text size="sm" color="dimmed">{rows.length} kompetensi</Text>
        {active && (
          <Button size="xs" variant="subtle" leftIcon={<IconX size={14} />} onClick={() => setFilters({ search: '', cls: null, group: null, rumpun: null, status: 'active' })}>
            Hapus filter
          </Button>
        )}
      </Group>
      {rows.length ? (
        <Box sx={{ overflowX: 'auto' }}>
          <Table highlightOnHover verticalSpacing="sm">
            <thead>
              <tr>
                <th style={{ width: '28%' }}>Kompetensi</th>
                <th style={{ width: 140 }}>Klasifikasi</th>
                <th>Fungsi jabatan</th>
                <th style={{ width: 180 }}>Rumpun</th>
                <th style={{ width: 70, textAlign: 'right' }}>Kelas</th>
                <th style={{ width: 80 }} />
              </tr>
            </thead>
            <tbody>
              {rows.map((it) => (
                <tr key={it.id} style={{ cursor: 'pointer' }} onClick={() => onOpen(it.id)}>
                  <td>
                    <Text size="sm" weight={600}>{it.name}</Text>
                    <Text size="xs" color="dimmed">{[it.code, it.groupName].filter(Boolean).join(' · ')}</Text>
                  </td>
                  <td><ClassBadge value={it.classification} /></td>
                  <td><FunctionCell item={it} /></td>
                  <td><Text size="sm">{rumpunText(it)}</Text></td>
                  <td style={{ textAlign: 'right' }}><Text size="sm">{it.classCount}</Text></td>
                  <td onClick={(e) => e.stopPropagation()}>
                    <Group spacing={4} noWrap position="right">
                      <Tooltip label="Lihat detail" withArrow>
                        <ActionIcon onClick={() => onOpen(it.id)} aria-label={`Lihat ${it.name}`}><IconEye size={16} /></ActionIcon>
                      </Tooltip>
                      {data.canEdit && !it.archived && (
                        <Tooltip label="Ubah" withArrow>
                          <ActionIcon onClick={() => onEdit(it)} aria-label={`Ubah ${it.name}`}><IconPencil size={16} /></ActionIcon>
                        </Tooltip>
                      )}
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Box>
      ) : (
        <EmptyState title="Tidak ada kompetensi yang cocok" body="Ubah kata kunci atau hapus filter." />
      )}
    </Surface>
  );
}

// ---------- Tab Pemetaan Fungsi Jabatan ----------
function MappingTab({ data, onOpen }) {
  const setMap = useSetFunctionCompetencies();
  const firstFn = RUMPUN_JABATAN.find((r) => r.functions.length).functions[0];
  const [fn, setFn] = useState(firstFn);
  const [adding, setAdding] = useState([]);
  const active = data.items.filter((it) => !it.archived);
  const general = active.filter((it) => it.allFunctions);
  const specific = active.filter((it) => !it.allFunctions);
  const mapped = specific.filter((it) => it.functions.includes(fn));
  const countOf = (f) => specific.filter((it) => it.functions.includes(f)).length;
  const save = (ids) => setMap.mutate({ fn, ids }, { onSuccess: () => setAdding([]) });

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '340px minmax(0, 1fr)', gap: 20, alignItems: 'start', '@media (max-width: 1280px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
      <Surface p="md" sx={{ maxHeight: 640, overflowY: 'auto' }}>
        <Text size="sm" color="dimmed" mb="sm">Pilih fungsi jabatan untuk melihat dan mengatur kompetensinya.</Text>
        <Accordion multiple defaultValue={[rumpunOfFunction(firstFn)]} variant="filled" chevronPosition="left">
          {RUMPUN_JABATAN.map((r) => (
            <Accordion.Item key={r.name} value={r.name}>
              <Accordion.Control>
                <Group position="apart" noWrap>
                  <Text size="sm" weight={600}>{r.name}</Text>
                  <Badge size="sm" variant="light" color="gray">{r.functions.reduce((n, f) => n + countOf(f), 0)}</Badge>
                </Group>
              </Accordion.Control>
              <Accordion.Panel>
                {r.functions.length ? (
                  r.functions.map((f) => (
                    <UnstyledButton key={f} aria-pressed={f === fn} onClick={() => { setFn(f); setAdding([]); }} sx={(t) => ({ display: 'block', width: '100%', padding: '6px 8px', borderRadius: 6, background: f === fn ? t.colors.pelindo[0] : 'transparent' })}>
                      <Group position="apart" noWrap>
                        <Text size="sm" weight={f === fn ? 700 : 400}>{f}</Text>
                        <Text size="xs" color={countOf(f) ? 'dimmed' : 'orange'} sx={{ whiteSpace: 'nowrap', flexShrink: 0 }}>{countOf(f) || 'kosong'}</Text>
                      </Group>
                    </UnstyledButton>
                  ))
                ) : (
                  <Text size="xs" color="dimmed">Fungsi jabatan rumpun ini belum tercatat, jadi belum bisa dipetakan.</Text>
                )}
              </Accordion.Panel>
            </Accordion.Item>
          ))}
        </Accordion>
      </Surface>

      <Surface>
        <Text size="xs" color="dimmed">{rumpunOfFunction(fn)}</Text>
        <Text weight={700} size="lg" mb="xs">{fn}</Text>
        <Text size="sm" color="dimmed" mb="md">
          {mapped.length} kompetensi khusus fungsi ini, ditambah {general.length} kompetensi umum yang berlaku untuk semua fungsi jabatan.
        </Text>

        {data.canEdit && (
          <Group align="flex-end" mb="md" noWrap sx={{ '@media (max-width: 576px)': { flexWrap: 'wrap' } }}>
            <MultiSelect
              sx={{ flex: 1 }}
              label="Tambah kompetensi ke fungsi ini"
              placeholder="Pilih kompetensi"
              data={specific.filter((it) => !it.functions.includes(fn)).map((it) => ({ value: it.id, label: it.name, group: it.classification }))}
              value={adding}
              onChange={setAdding}
              searchable
              withinPortal
              nothingFound="Semua kompetensi sudah dipetakan"
            />
            <Button leftIcon={<IconPlus size={16} />} disabled={!adding.length} loading={setMap.isLoading} onClick={() => save([...mapped.map((it) => it.id), ...adding])}>
              Tambahkan
            </Button>
          </Group>
        )}

        <SectionLabel>Kompetensi khusus</SectionLabel>
        {mapped.length ? (
          <Table verticalSpacing="xs" mb="lg">
            <tbody>
              {mapped.map((it) => (
                <tr key={it.id}>
                  <td>
                    <UnstyledButton onClick={() => onOpen(it.id)}>
                      <Text size="sm" weight={600}>{it.name}</Text>
                    </UnstyledButton>
                    <Text size="xs" color="dimmed">{it.code} · {it.groupName}</Text>
                  </td>
                  <td style={{ width: 150 }}><ClassBadge value={it.classification} /></td>
                  {data.canEdit && (
                    <td style={{ width: 60, textAlign: 'right' }}>
                      <Tooltip label="Lepas dari fungsi ini" withArrow>
                        <ActionIcon color="red" aria-label={`Lepas ${it.name}`} onClick={() => save(mapped.filter((x) => x.id !== it.id).map((x) => x.id))}>
                          <IconX size={16} />
                        </ActionIcon>
                      </Tooltip>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </Table>
        ) : (
          <Alert color="orange" icon={<IconAlertTriangle size={16} />} mb="lg">
            Belum ada kompetensi khusus untuk fungsi ini.{data.canEdit ? ' Tambahkan lewat isian di atas.' : ''}
          </Alert>
        )}

        <SectionLabel>Kompetensi umum (semua fungsi)</SectionLabel>
        <Group spacing={6}>
          {general.map((it) => (
            <Badge key={it.id} variant="light" color={CLASS_OF[it.classification]?.color} sx={{ textTransform: 'none', cursor: 'pointer' }} onClick={() => onOpen(it.id)}>
              {it.name}
            </Badge>
          ))}
        </Group>
      </Surface>
    </Box>
  );
}

const downloadSets = (items) => [
  {
    key: 'kompetensi',
    label: 'Kompetensi',
    rows: items,
    columns: [
      { label: 'Kode', value: (r) => r.code },
      { label: 'Kompetensi', value: (r) => r.name },
      { label: 'Klasifikasi', value: (r) => r.classification },
      { label: 'Kelompok', value: (r) => r.groupName },
      { label: 'Definisi', value: (r) => r.description },
      { label: 'Fungsi jabatan', value: (r) => (r.allFunctions ? 'Semua fungsi jabatan' : r.functions.join(', ') || 'Belum dipetakan') },
      { label: 'Rumpun', value: rumpunText },
      { label: 'Jumlah kelas', value: (r) => r.classCount },
      { label: 'Status', value: (r) => (r.archived ? 'Diarsipkan' : 'Aktif') },
    ],
  },
  {
    key: 'pemetaan',
    label: 'Pemetaan fungsi jabatan',
    rows: items.flatMap((r) => (r.allFunctions ? [{ ...r, fn: 'Semua fungsi jabatan', rp: 'Semua rumpun' }] : r.functions.map((f) => ({ ...r, fn: f, rp: rumpunOfFunction(f) })))),
    columns: [
      { label: 'Rumpun', value: (r) => r.rp },
      { label: 'Fungsi jabatan', value: (r) => r.fn },
      { label: 'Kode', value: (r) => r.code },
      { label: 'Kompetensi', value: (r) => r.name },
      { label: 'Klasifikasi', value: (r) => r.classification },
    ],
  },
];

export default function CompetencyPage() {
  const { data, isLoading } = useCompetencyAdmin();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'pemetaan' ? 'pemetaan' : 'daftar';
  const [filters, setFilters] = useState({ search: '', cls: null, group: null, rumpun: null, status: 'active' });
  const [openId, setOpenId] = useState(null);
  const [editing, setEditing] = useState(null); // null | {} (baru) | item
  const counts = useMemo(() => {
    const act = (data?.items || []).filter((it) => !it.archived);
    return { by: Object.fromEntries(CLASSIFICATIONS.map((c) => [c.value, act.filter((it) => it.classification === c.value).length])), unmapped: act.filter(unmapped).length };
  }, [data]);
  if (isLoading || !data) return <PageLoader />;
  const opened = data.items.find((it) => it.id === openId) || null;
  const rows = applyFilters(data.items, filters);
  // Unduhan mengikuti filter di tab Daftar; tab Pemetaan memakai semua kompetensi aktif.
  const download = tab === 'daftar' ? { rows, note: filterNote(filters, data.groups) } : { rows: data.items.filter((it) => !it.archived), note: 'Semua kompetensi aktif' };
  const edit = (item) => {
    setOpenId(null);
    setEditing(item);
  };

  return (
    <>
      <PageHeader
        title="Kompetensi"
        subtitle="Kamus kompetensi dan pemetaannya ke fungsi jabatan. Rumpun jabatan ikut dari fungsinya."
        actions={
          <>
            <DataDownload title="Kompetensi" note={download.note} datasets={downloadSets(download.rows)} />
            {data.canEdit && (
              <Button leftIcon={<IconPlus size={16} />} onClick={() => edit({})}>
                Tambah kompetensi
              </Button>
            )}
          </>
        }
      />
      {!data.canEdit && (
        <Alert icon={<IconInfoCircle size={16} />} color="blue" mb="md">
          Kamus kompetensi berlaku untuk seluruh grup dan diatur Admin Corpu Pusat. Anda bisa melihat dan mengunduhnya.
        </Alert>
      )}
      <SimpleGrid cols={5} spacing="md" mb="lg" breakpoints={[{ maxWidth: 1280, cols: 3 }, { maxWidth: 'sm', cols: 2 }]}>
        {CLASSIFICATIONS.map((c) => (
          <StatCard key={c.value} label={c.label} value={counts.by[c.value]} foot="kompetensi aktif" color={STAT_COLOR[c.value] || 'gray'} onClick={() => { setParams({}); setFilters((f) => ({ ...f, cls: c.value, status: 'active' })); }} />
        ))}
        <StatCard label="Belum dipetakan" value={counts.unmapped} foot="belum punya fungsi jabatan" color={counts.unmapped ? 'yellow' : 'gray'} icon={counts.unmapped ? <IconAlertTriangle size={18} /> : null} onClick={() => { setParams({}); setFilters((f) => ({ ...f, cls: null, status: 'unmapped' })); }} />
      </SimpleGrid>
      <Box mb="md">
        <SegmentTabs
          value={tab}
          onChange={(v) => setParams(v === 'pemetaan' ? { tab: 'pemetaan' } : {})}
          items={[
            { value: 'daftar', label: 'Daftar Kompetensi', count: data.items.filter((it) => !it.archived).length },
            { value: 'pemetaan', label: 'Pemetaan Fungsi Jabatan' },
          ]}
        />
      </Box>
      {tab === 'daftar' ? (
        <ListTab data={data} rows={rows} filters={filters} setFilters={setFilters} onOpen={setOpenId} onEdit={edit} />
      ) : (
        <MappingTab data={data} onOpen={setOpenId} />
      )}
      <DetailDrawer item={opened} canEdit={data.canEdit} onClose={() => setOpenId(null)} onEdit={edit} />
      {editing && <FormDrawer key={editing.id || 'new'} initial={editing} groups={data.groups} onClose={() => setEditing(null)} />}
    </>
  );
}
