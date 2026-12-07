// Penandatangan sertifikat (Admin Corpu). Tanda tangan memakai QR Code yang
// dibuat sistem saat sertifikat terbit (2026-12-07), jadi halaman ini hanya
// mengelola data penandatangan: nama, NIPP, jabatan, instansi. Tidak ada gambar
// tanda tangan, PIN, atau undangan ke pemilik.
import { useState } from 'react';
import { Avatar, Badge, Box, Button, Drawer, Group, Modal, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Text, TextInput, Textarea, Timeline } from '@mantine/core';
import { IconHistory, IconPencil, IconPlus, IconQrcode, IconSearch, IconSignature } from '@tabler/icons-react';
import { useSaveSignature, useScope, useSetSignatureStatus, useSignatures } from '@/data/hooks';
import { signatureProblems } from '@/data/opsApi';
import { RESPONDENT_DIRECTORY, SIGNATURE_STATUS } from '@/data/seedExtra';
import { entityTree } from '@/data/rules';
import { formatDateTime, initials } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';

const PEOPLE = RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta');

const StatusBadge = ({ status }) => (
  <Badge color={SIGNATURE_STATUS[status]?.color} variant="light" sx={{ textTransform: 'none' }}>
    {SIGNATURE_STATUS[status]?.label}
  </Badge>
);

// ---------- Form tambah / ubah ----------
const blank = (entityId) => ({ id: null, ownerId: null, name: '', nipp: '', title: '', heading: '', entityId });

function SignerDrawer({ value, onClose, scope }) {
  const save = useSaveSignature();
  const [s, setS] = useState(value);
  const [ownerMode, setOwnerMode] = useState(value.ownerId || !value.id ? 'employee' : 'manual');
  const [show, setShow] = useState(false);
  const set = (p) => setS((x) => ({ ...x, ...p }));
  const problems = signatureProblems(s);
  const errors = show ? problems : {};
  const entities = entityTree(scope.entityId).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));
  const submit = () => {
    setShow(true);
    if (Object.keys(problems).length) return;
    save.mutate({ scope, signature: s }, { onSuccess: onClose });
  };
  return (
    <Drawer opened onClose={onClose} position="right" size={560} padding="lg" title={<Text weight={700}>{s.id ? 'Ubah penandatangan' : 'Tambah penandatangan'}</Text>}>
      <ScrollArea sx={{ height: 'calc(100vh - 150px)' }} offsetScrollbars>
        <Stack spacing="md">
          <Box>
            <Text size="sm" weight={500} mb={6}>
              Penandatangan <span style={{ color: '#fa5252' }}>*</span>
            </Text>
            <SegmentedControl
              size="xs"
              mb="xs"
              value={ownerMode}
              onChange={(v) => {
                setOwnerMode(v);
                set({ ownerId: null, name: '', nipp: '' });
              }}
              data={[
                { value: 'employee', label: 'Pegawai terdaftar' },
                { value: 'manual', label: 'Isi manual (pejabat eksternal)' },
              ]}
            />
            {ownerMode === 'employee' ? (
              <Select
                placeholder="Pilih pegawai"
                data={PEOPLE.map((p) => ({ value: p.id, label: `${p.name} · ${p.nipp}` }))}
                value={s.ownerId}
                onChange={(v) => {
                  const p = PEOPLE.find((x) => x.id === v);
                  set({ ownerId: v, name: p?.name || '', nipp: p?.nipp || '', entityId: p?.entityId || s.entityId });
                }}
                searchable
                withinPortal
                error={errors.name}
                description="Nama dan NIPP diambil dari data pegawai."
                inputWrapperOrder={['label', 'input', 'description', 'error']}
              />
            ) : (
              <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
                <TextInput aria-label="Nama penandatangan" placeholder="Nama lengkap beserta gelar" value={s.name} onChange={(e) => set({ name: e.currentTarget.value })} error={errors.name} />
                <TextInput aria-label="NIPP" placeholder="NIPP (kosongkan bila bukan pegawai)" value={s.nipp} onChange={(e) => set({ nipp: e.currentTarget.value.replace(/\D/g, '').slice(0, 10) })} error={errors.nipp} />
              </SimpleGrid>
            )}
          </Box>
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="Jabatan" withAsterisk placeholder="Mis. Kepala Pelindo Corporate University" value={s.title} onChange={(e) => set({ title: e.currentTarget.value })} error={errors.title} />
            <Select label="Entitas" data={entities} value={s.entityId} onChange={(v) => set({ entityId: v })} withinPortal />
          </SimpleGrid>
          <Textarea label="Instansi atau keterangan di atas tanda tangan" description="Tampil di atas QR Code tanda tangan pada sertifikat." autosize minRows={2} value={s.heading} onChange={(e) => set({ heading: e.currentTarget.value })} />
          <Group spacing="sm" noWrap align="flex-start" p="sm" sx={{ background: '#F1F5F9', borderRadius: 10 }}>
            <IconQrcode size={22} color="#475569" style={{ flexShrink: 0, marginTop: 2 }} />
            <Text size="xs" color="dimmed">
              Tanda tangan di sertifikat berupa QR Code yang dibuat otomatis saat sertifikat terbit. Tidak perlu mengunggah gambar tanda tangan atau membuat PIN.
            </Text>
          </Group>
        </Stack>
      </ScrollArea>
      <Group position="right" mt="md">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={submit} loading={save.isLoading}>
          {s.id ? 'Simpan perubahan' : 'Tambah penandatangan'}
        </Button>
      </Group>
    </Drawer>
  );
}

function HistoryModal({ sig, onClose }) {
  return (
    <Modal opened={!!sig} onClose={onClose} centered radius="md" title={<Text weight={700}>Riwayat perubahan</Text>}>
      {sig && (
        <Timeline active={sig.history.length} bulletSize={14} lineWidth={2}>
          {sig.history.map((h, i) => (
            <Timeline.Item key={`${h.at}-${i}`} title={<Text size="sm">{h.action}</Text>}>
              <Text size="xs" color="dimmed">
                {h.actor} · {formatDateTime(h.at)}
              </Text>
            </Timeline.Item>
          ))}
        </Timeline>
      )}
    </Modal>
  );
}

export function SignatureManagementPage() {
  const scope = useScope();
  const { data = [], isLoading } = useSignatures();
  const setStatus = useSetSignatureStatus();
  const [q, setQ] = useState('');
  const [status, setStatusFilter] = useState(null);
  const [edit, setEdit] = useState(null);
  const [history, setHistory] = useState(null);
  const rows = data.filter((s) => (!q || `${s.name} ${s.nipp} ${s.title}`.toLowerCase().includes(q.toLowerCase())) && (!status || s.status === status));
  if (isLoading) return <PageLoader />;
  return (
    <>
      <PageHeader
        title="Penandatangan"
        subtitle="Data penandatangan yang bisa dipilih di template sertifikat. Tanda tangannya berupa QR Code yang dibuat otomatis."
        actions={
          <Button leftIcon={<IconPlus size={16} />} onClick={() => setEdit(blank(scope.entityId))}>
            Tambah penandatangan
          </Button>
        }
      />
      <Surface mb="lg" p="md">
        <Group spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau jabatan" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
          <Select placeholder="Status" data={Object.entries(SIGNATURE_STATUS).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={setStatusFilter} clearable withinPortal sx={{ width: 200 }} />
        </Group>
      </Surface>
      {!rows.length ? (
        <EmptyState
          icon={<IconSignature size={28} />}
          title={data.length ? 'Tidak ada penandatangan yang cocok' : 'Belum ada penandatangan'}
          body={data.length ? 'Ubah kata pencarian atau pilihan status.' : 'Tambahkan penandatangan supaya bisa dipilih di template sertifikat.'}
        />
      ) : (
        <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
          {rows.map((s) => (
            <Surface key={s.id}>
              <Group spacing="sm" noWrap mb="sm" align="flex-start">
                <Avatar radius="xl" color="pelindo">
                  {initials(s.name)}
                </Avatar>
                {/* Badge status di bawah nama supaya nama tidak terpotong di kartu sempit. */}
                <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
                  <Text weight={700} lineClamp={2}>
                    {s.name}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={2}>
                    {s.title}
                  </Text>
                  <Box mt={4}>
                    <StatusBadge status={s.status} />
                  </Box>
                </Box>
              </Group>
              <Stack spacing={4}>
                {[
                  ['NIPP', s.nipp || 'Bukan pegawai'],
                  ['Instansi', s.heading || '-'],
                  ['Entitas', s.entityName],
                  ['Dipakai di', s.templateCount ? `${s.templateCount} template sertifikat` : 'Belum dipakai di template'],
                ].map(([label, value]) => (
                  <Group key={label} spacing="xs" noWrap align="flex-start">
                    <Text size="xs" color="dimmed" sx={{ width: 68, flexShrink: 0 }}>
                      {label}
                    </Text>
                    <Text size="xs" lineClamp={2} sx={{ whiteSpace: 'pre-line', minWidth: 0 }}>
                      {value}
                    </Text>
                  </Group>
                ))}
              </Stack>
              <Group spacing={6} mt="md">
                <Button size="xs" variant="default" leftIcon={<IconPencil size={14} />} onClick={() => setEdit(s)}>
                  Ubah
                </Button>
                <Button size="xs" variant="subtle" leftIcon={<IconHistory size={14} />} onClick={() => setHistory(s)}>
                  Riwayat
                </Button>
                <Button size="xs" variant="subtle" color={s.status === 'ACTIVE' ? 'red' : 'teal'} onClick={() => setStatus.mutate({ scope, id: s.id, active: s.status !== 'ACTIVE' })}>
                  {s.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                </Button>
              </Group>
            </Surface>
          ))}
        </SimpleGrid>
      )}
      {edit && <SignerDrawer value={edit} onClose={() => setEdit(null)} scope={scope} />}
      <HistoryModal sig={history} onClose={() => setHistory(null)} />
    </>
  );
}
