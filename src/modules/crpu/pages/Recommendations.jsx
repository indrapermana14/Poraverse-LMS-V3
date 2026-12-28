// Atur Rekomendasi: Admin Corpu Pusat dan Entitas memilih kursus untuk daftar
// pilihan di beranda peserta (docs/decisions/2026-11-25-atur-rekomendasi.md).
import { useEffect, useState } from 'react';
import { ActionIcon, Badge, Box, Button, Drawer, Group, Modal, MultiSelect, Select, SimpleGrid, Stack, Table, Text, TextInput, UnstyledButton } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconArrowDown, IconArrowUp, IconEye, IconHistory, IconPencil, IconPlus, IconTrash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useCuration, useCurationPreview, useMoveCurationItem, useRemoveCurationItem, useSaveCurationItem, useScope } from '@/data/hooks';
import { CURATION_LISTS, CURATION_MAX } from '@/data/curationApi';
import { RUMPUN_NAMES, functionsOf } from '@/data/orgData';
import { entityName, entityTree } from '@/data/rules';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';

const STATUS = {
  ACTIVE: { label: 'Tampil', color: 'teal' },
  SCHEDULED: { label: 'Terjadwal', color: 'blue' },
  ENDED: { label: 'Berakhir', color: 'gray' },
  UNAVAILABLE: { label: 'Kursus diarsipkan', color: 'red' },
  FROZEN: { label: 'Kursus di-freeze', color: 'yellow' },
};
const GROUPS = [...new Set(CURATION_LISTS.map((l) => l.group))];
const iso = (d) => (d ? dayjs(d).format('YYYY-MM-DD') : null);
const toDate = (s) => (s ? dayjs(s).toDate() : null);
const fnOf = (rumpun) => (rumpun.length ? rumpun : RUMPUN_NAMES).flatMap((r) => functionsOf(r).map((f) => ({ value: f, label: f, group: r })));
const treeOptions = (id) => entityTree(id).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));

export function ItemModal({ list, value, courses, classes = [], onClose, lockCourse = false }) {
  const scope = useScope();
  const save = useSaveCurationItem();
  const [f, setF] = useState(null);
  useEffect(() => setF(value && { note: '', entityIds: [], rumpun: [], functions: [], from: iso(new Date()), until: null, due: null, ...value }), [value]);
  if (!f) return null;
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const date = (k, label, extra) => <DatePicker label={label} locale="id" inputFormat="D MMM YYYY" value={toDate(f[k])} onChange={(d) => set(k)(iso(d))} zIndex={400} withinPortal {...extra} />;
  const pick = { searchable: true, clearable: true, withinPortal: true, zIndex: 400 };
  return (
    <Modal opened onClose={onClose} centered size={620} title={<Text weight={700}>{f.id ? 'Ubah' : 'Tambah'} {list.perClass ? 'kelas' : 'kursus'} di {list.label}</Text>}>
      <Stack spacing="md">
        <Select label="Kursus" withAsterisk placeholder="Cari kursus terbit" data={courses} value={f.courseId || null} onChange={(courseId) => setF((x) => ({ ...x, courseId, classId: null }))} disabled={lockCourse} {...pick} />
        {list.perClass && (
          <Select label="Kelas" withAsterisk description="Daftar ini diatur per kelas." placeholder={f.courseId ? 'Pilih kelas' : 'Pilih kursus dulu'} data={classes.filter((k) => k.courseId === f.courseId)} value={f.classId || null} onChange={set('classId')} disabled={!f.courseId} {...pick} />
        )}
        <TextInput label="Alasan yang tampil ke peserta" withAsterisk placeholder="Contoh: Pilihan Corpu bulan ini" value={f.note} onChange={(e) => set('note')(e.currentTarget.value)} />
        <Box>
          <SectionLabel>Sasaran (kosong berarti semua di {entityName(f.ownerEntityId || scope.entityId)} dan turunannya)</SectionLabel>
          <Stack spacing="sm">
            <MultiSelect label="Entitas" placeholder="Semua" data={treeOptions(f.ownerEntityId || scope.entityId)} value={f.entityIds} onChange={set('entityIds')} {...pick} />
            <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <MultiSelect
                label="Rumpun jabatan"
                placeholder="Semua"
                data={RUMPUN_NAMES}
                value={f.rumpun}
                // Fungsi dari rumpun yang dilepas ikut dilepas.
                onChange={(rumpun) => setF((x) => ({ ...x, rumpun, functions: x.functions.filter((fn) => fnOf(rumpun).some((o) => o.value === fn)) }))}
                {...pick}
              />
              <MultiSelect label="Fungsi jabatan" placeholder="Semua" data={fnOf(f.rumpun)} value={f.functions} onChange={set('functions')} {...pick} />
            </SimpleGrid>
          </Stack>
        </Box>
        <SimpleGrid cols={list.due ? 3 : 2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          {date('from', 'Mulai tampil', { withAsterisk: true, clearable: false })}
          {date('until', 'Selesai tampil', { placeholder: 'Tanpa akhir' })}
          {list.due && date('due', 'Batas waktu', { withAsterisk: true })}
        </SimpleGrid>
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button loading={save.isLoading} onClick={() => save.mutate({ scope, key: list.key, id: f.id, data: f }, { onSuccess: onClose })}>
            Simpan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

function PreviewDrawer({ opened, onClose }) {
  const scope = useScope();
  const [t, setT] = useState({ entityId: scope.entityId, rumpun: null, fungsi: null });
  const { data = [] } = useCurationPreview(t, opened);
  return (
    <Drawer opened={opened} onClose={onClose} position="right" size="min(520px, 100vw)" padding="lg" styles={{ drawer: { overflowY: 'auto' } }} title={<Text weight={700}>Pratinjau beranda</Text>}>
      <Stack spacing="sm">
        <Select label="Entitas peserta" data={treeOptions(scope.entityId)} value={t.entityId} onChange={(entityId) => setT({ ...t, entityId })} />
        <Select label="Rumpun jabatan" placeholder="Belum dipilih" clearable data={RUMPUN_NAMES} value={t.rumpun} onChange={(rumpun) => setT({ ...t, rumpun, fungsi: null })} />
        <Select label="Fungsi jabatan" placeholder="Belum dipilih" clearable searchable data={functionsOf(t.rumpun)} value={t.fungsi} onChange={(fungsi) => setT({ ...t, fungsi })} disabled={!t.rumpun} />
        <Text size="xs" color="dimmed">
          Kursus dengan sasaran rumpun atau fungsi hanya tampil bila sasarannya dipilih di atas. Target Wajib Kelas tidak termasuk.
        </Text>
        {data.map((l) => (
          <Box key={l.key}>
            <SectionLabel>{l.label}</SectionLabel>
            {l.rows.length ? (
              l.rows.map((r, i) => (
                <Text key={r.courseId} size="sm">
                  {i + 1}. {r.title}{' '}
                  <Text component="span" size="xs" color="dimmed">
                    {r.note}
                  </Text>
                </Text>
              ))
            ) : (
              <Text size="sm" color="dimmed">
                Kosong
              </Text>
            )}
          </Box>
        ))}
      </Stack>
    </Drawer>
  );
}

export default function Recommendations() {
  const scope = useScope();
  const { data, isLoading } = useCuration();
  const move = useMoveCurationItem();
  const remove = useRemoveCurationItem();
  const [key, setKey] = useState('highlight');
  const [item, setItem] = useState(null);
  const [del, setDel] = useState(null);
  const [drawer, setDrawer] = useState(null);
  if (isLoading || !data) return <PageLoader />;
  const list = CURATION_LISTS.find((l) => l.key === key);
  const rows = data.lists[key];
  const own = rows.filter((r) => r.ownerEntityId === scope.entityId && r.status !== 'ENDED').length;
  const target = (r) => [...(r.entityIds || []).map(entityName), ...(r.rumpun || []), ...(r.functions || [])].join(', ') || `Semua di ${r.ownerName}`;

  return (
    <>
      <PageHeader
        title="Atur Rekomendasi"
        subtitle="Kursus pilihan di beranda peserta. Perubahan langsung tampil."
        actions={
          <>
            <Button variant="default" leftIcon={<IconHistory size={16} />} onClick={() => setDrawer('log')}>
              Riwayat
            </Button>
            <Button variant="default" leftIcon={<IconEye size={16} />} onClick={() => setDrawer('preview')}>
              Pratinjau
            </Button>
          </>
        }
      />
      <Box sx={{ display: 'grid', gridTemplateColumns: '240px minmax(0, 1fr)', gap: 20, alignItems: 'start', '@media (max-width: 1280px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Surface p="md">
          {GROUPS.map((g) => (
            <Box key={g} mb="sm">
              <SectionLabel>{g}</SectionLabel>
              <Group spacing={4}>
                {CURATION_LISTS.filter((l) => l.group === g).map((l) => (
                  <UnstyledButton key={l.key} aria-pressed={l.key === key} onClick={() => setKey(l.key)} sx={(t) => ({ minWidth: 200, padding: '8px 10px', borderRadius: 8, background: l.key === key ? t.colors.pelindo[0] : 'transparent' })}>
                    <Group position="apart" noWrap>
                      <Text size="sm" weight={l.key === key ? 700 : 400}>
                        {l.label}
                      </Text>
                      <Badge size="sm" variant="light">
                        {data.lists[l.key].filter((r) => r.status === 'ACTIVE').length}
                      </Badge>
                    </Group>
                  </UnstyledButton>
                ))}
              </Group>
            </Box>
          ))}
          <Text size="xs" color="dimmed" mt="xs">
            Penanda Sesuai jabatan (rumpun dan fungsi sama) dan Sesuai aspirasi karier (dari profil Talent) dihitung otomatis, jadi tidak diatur di sini. Corporate Foundation kini Kategori kelas yang dipilih di form kelas; daftar Fundamental sudah dihapus, dan kelasnya yang punya batas waktu dipindahkan ke Penugasan.
          </Text>
        </Surface>
        <Surface>
          <Group position="apart" mb="md">
            <Box>
              <Text weight={700}>{list.label}</Text>
              <Text size="sm" color="dimmed">
                {own} dari {CURATION_MAX} kursus milik {entityName(scope.entityId)}. Daftar entitas di atas Anda tampil lebih dulu.
              </Text>
            </Box>
            <Button leftIcon={<IconPlus size={16} />} disabled={own >= CURATION_MAX} onClick={() => setItem({})}>
              Tambah {list.perClass ? 'kelas' : 'kursus'}
            </Button>
          </Group>
          {rows.length === 0 ? (
            <EmptyState title="Daftar ini masih kosong" body="Tambahkan kursus supaya tampil di beranda peserta." />
          ) : (
            <Box sx={{ overflowX: 'auto' }}>
              <Table verticalSpacing={10} sx={{ minWidth: 980 }}>
                <thead>
                  <tr>
                    <th>{list.perClass ? 'Kursus dan kelas' : 'Kursus'}</th>
                    <th>Sasaran</th>
                    <th>Masa tampil</th>
                    {list.due && <th>Batas waktu</th>}
                    <th>Pengelola</th>
                    <th>Status</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const peers = rows.filter((x) => x.ownerEntityId === r.ownerEntityId);
                    const i = peers.indexOf(r);
                    const step = (n) => move.mutate({ scope, key, id: r.id, step: n });
                    return (
                      <tr key={r.id}>
                        <td>
                          <Text size="sm" weight={600}>
                            {i + 1}. {r.title}
                          </Text>
                          {r.className && (
                            <Text size="xs" weight={500}>
                              Kelas {r.className}
                            </Text>
                          )}
                          <Text size="xs" color="dimmed">
                            {r.note}
                          </Text>
                        </td>
                        <td>{target(r)}</td>
                        <td>
                          {formatDate(r.from)} – {r.until ? formatDate(r.until) : 'tanpa akhir'}
                        </td>
                        {list.due && <td>{r.due ? formatDate(r.due) : <Text size="sm" color="orange">Belum diisi</Text>}</td>}
                        <td>{r.ownerName}</td>
                        <td>
                          <Badge variant="light" color={STATUS[r.status].color} sx={{ textTransform: 'none' }}>
                            {STATUS[r.status].label}
                          </Badge>
                        </td>
                        <td>
                          {r.editable ? (
                            <Group spacing={4} noWrap>
                              <ActionIcon aria-label={`Naikkan ${r.title}`} disabled={i === 0 || move.isLoading} onClick={() => step(-1)}>
                                <IconArrowUp size={16} />
                              </ActionIcon>
                              <ActionIcon aria-label={`Turunkan ${r.title}`} disabled={i === peers.length - 1 || move.isLoading} onClick={() => step(1)}>
                                <IconArrowDown size={16} />
                              </ActionIcon>
                              <ActionIcon aria-label={`Ubah ${r.title}`} onClick={() => setItem(r)}>
                                <IconPencil size={16} />
                              </ActionIcon>
                              <ActionIcon color="red" aria-label={`Hapus ${r.title}`} onClick={() => setDel(r)}>
                                <IconTrash size={16} />
                              </ActionIcon>
                            </Group>
                          ) : (
                            <Text size="xs" color="dimmed">
                              Hanya lihat
                            </Text>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Box>
          )}
        </Surface>
      </Box>

      <ItemModal list={list} value={item} courses={data.courses} classes={data.classes} onClose={() => setItem(null)} />
      <Modal opened={!!del} onClose={() => setDel(null)} centered title={<Text weight={700}>Hapus dari daftar?</Text>}>
        <Text size="sm">{del?.title} tidak lagi tampil di {list.label}. Kursusnya sendiri tidak terhapus.</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setDel(null)}>
            Batal
          </Button>
          <Button color="red" loading={remove.isLoading} onClick={() => remove.mutate({ scope, key, id: del.id }, { onSuccess: () => setDel(null) })}>
            Hapus
          </Button>
        </Group>
      </Modal>
      <PreviewDrawer opened={drawer === 'preview'} onClose={() => setDrawer(null)} />
      <Drawer opened={drawer === 'log'} onClose={() => setDrawer(null)} position="right" size="min(460px, 100vw)" padding="lg" styles={{ drawer: { overflowY: 'auto' } }} title={<Text weight={700}>Riwayat perubahan</Text>}>
        <Stack spacing="sm">
          {data.log.map((l, i) => (
            <Box key={i}>
              <Text size="sm">
                {l.action} · {CURATION_LISTS.find((x) => x.key === l.key)?.label}
              </Text>
              <Text size="xs" color="dimmed">
                {formatDateTime(l.at)} · {l.by}
              </Text>
            </Box>
          ))}
          {!data.log.length && (
            <Text size="sm" color="dimmed">
              Belum ada perubahan.
            </Text>
          )}
        </Stack>
      </Drawer>
    </>
  );
}
