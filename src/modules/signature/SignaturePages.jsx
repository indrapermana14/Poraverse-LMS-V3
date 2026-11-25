// Manajemen Tanda Tangan (Admin Corpu) dan Tanda Tangan Saya (pemilik).
// Acuan: modul SignatureManagement lms-v2-frontend — pemilik tanda tangan,
// unggah atau undang pemilik (undang ulang), PIN, riwayat perubahan.
import { useState } from 'react';
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Drawer,
  Group,
  Image,
  Modal,
  ScrollArea,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
  Timeline,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { Link } from 'react-router-dom';
import { IconHistory, IconMailForward, IconPencil, IconPlus, IconSearch, IconSignature } from '@tabler/icons-react';
import { useCompleteMySignature, useMySignature, useReinviteSignature, useSaveSignature, useScope, useSetSignatureStatus, useSignatures } from '@/data/hooks';
import { RESPONDENT_DIRECTORY, SIGNATURE_STATUS } from '@/data/seedExtra';
import { entityTree } from '@/data/rules';
import { formatDateTime, initials } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { PinFields, SignatureImageInput, pinErrors } from './SignatureInput';

const PEOPLE = RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta');
const onError = (message) => showNotification({ color: 'red', title: 'Tidak bisa diproses', message });

const StatusBadge = ({ status }) => (
  <Badge color={SIGNATURE_STATUS[status]?.color} variant="light" sx={{ textTransform: 'none' }}>
    {SIGNATURE_STATUS[status]?.label}
  </Badge>
);

function SignatureBox({ image, height = 90 }) {
  return (
    <Box sx={{ height, padding: '0 10px', borderRadius: 10, background: '#F8FAFC', border: '1px solid #EEF1F4', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      {/* Gambar mengikuti lebar kotak supaya tanda tangan tidak terpotong di kartu sempit. */}
      {image ? <Image src={image} height={height - 16} width="100%" fit="contain" alt="Tanda tangan" /> : <Text size="xs" color="dimmed">Belum ada tanda tangan</Text>}
    </Box>
  );
}

// ---------- Form tambah / ubah ----------
const blank = (entityId) => ({ id: null, ownerId: null, name: '', nipp: '', title: '', heading: '', entityId, image: null });

function SignatureDrawer({ value, onClose, scope }) {
  const save = useSaveSignature();
  const [s, setS] = useState(value);
  const [ownerMode, setOwnerMode] = useState(value.ownerId || !value.id ? 'employee' : 'manual');
  const [method, setMethod] = useState(value.id ? 'upload' : 'upload');
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const set = (p) => setS((x) => ({ ...x, ...p }));
  // Ubah data tanpa mengganti PIN: PIN boleh dikosongkan.
  const pinOptional = !!value.id && value.pinSet;
  const checkPin = !pinOptional || !!pin || !!confirm;
  const errors = {};
  if (show) {
    if (!s.name.trim()) errors.name = ownerMode === 'employee' ? 'Pilih pemilik tanda tangan' : 'Isi nama pemilik';
    if (!s.title.trim()) errors.title = 'Isi jabatan';
    if (method !== 'invite') {
      if (!s.image) errors.image = 'Unggah atau gambar tanda tangan';
      if (checkPin) Object.assign(errors, pinErrors(pin, confirm));
    }
    if (method === 'invite' && !s.ownerId) errors.name = 'Undangan hanya untuk pegawai terdaftar';
  }
  const entities = entityTree(scope.entityId).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));
  const submit = () => {
    setShow(true);
    const hasErr =
      !s.name.trim() ||
      !s.title.trim() ||
      (method !== 'invite' && (!s.image || (checkPin && Object.keys(pinErrors(pin, confirm)).length))) ||
      (method === 'invite' && !s.ownerId);
    if (hasErr) return;
    save.mutate({ scope, method, signature: { ...s, pin } }, { onSuccess: onClose });
  };
  return (
    <Drawer opened onClose={onClose} position="right" size={600} padding="lg" title={<Text weight={700}>{s.id ? 'Ubah tanda tangan' : 'Tambah tanda tangan'}</Text>}>
      <ScrollArea sx={{ height: 'calc(100vh - 150px)' }} offsetScrollbars>
        <Stack spacing="md">
          <Box>
            <Text size="sm" weight={500} mb={6}>
              Pemilik tanda tangan <span style={{ color: '#fa5252' }}>*</span>
            </Text>
            <SegmentedControl
              size="xs"
              mb="xs"
              value={ownerMode}
              onChange={(v) => {
                setOwnerMode(v);
                set({ ownerId: null, name: '', nipp: '' });
                if (v === 'manual' && method === 'invite') setMethod('upload');
              }}
              data={[
                { value: 'employee', label: 'Pegawai terdaftar' },
                { value: 'manual', label: 'Isi manual (pejabat eksternal)' },
              ]}
            />
            {ownerMode === 'employee' ? (
              <Select
                placeholder="Pilih pemilik tanda tangan"
                data={PEOPLE.map((p) => ({ value: p.id, label: `${p.name} · ${p.nipp}` }))}
                value={s.ownerId}
                onChange={(v) => {
                  const p = PEOPLE.find((x) => x.id === v);
                  set({ ownerId: v, name: p?.name || '', nipp: p?.nipp || '', entityId: p?.entityId || s.entityId });
                }}
                searchable
                withinPortal
                error={errors.name}
              />
            ) : (
              <TextInput placeholder="Nama lengkap beserta gelar" value={s.name} onChange={(e) => set({ name: e.currentTarget.value })} error={errors.name} />
            )}
          </Box>
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="Jabatan" withAsterisk placeholder="Mis. Kepala Pelindo Corporate University" value={s.title} onChange={(e) => set({ title: e.currentTarget.value })} error={errors.title} />
            <Select label="Entitas" data={entities} value={s.entityId} onChange={(v) => set({ entityId: v })} withinPortal />
          </SimpleGrid>
          <Textarea label="Instansi atau keterangan di atas tanda tangan" description="Tampil di atas tanda tangan pada sertifikat." autosize minRows={2} value={s.heading} onChange={(e) => set({ heading: e.currentTarget.value })} />
          <Box>
            <Text size="sm" weight={500} mb={6}>
              Cara mengisi tanda tangan
            </Text>
            <SegmentedControl
              fullWidth
              value={method}
              onChange={setMethod}
              data={[
                { value: 'upload', label: 'Isi sekarang' },
                { value: 'invite', label: 'Undang pemilik', disabled: ownerMode !== 'employee' },
              ]}
            />
          </Box>
          {method === 'invite' ? (
            <Alert color="blue" radius="md" icon={<IconMailForward size={18} />}>
              Pemilik menerima undangan dan mengisi sendiri tanda tangan serta PIN-nya di halaman <b>Tanda Tangan Saya</b>. Statusnya "Menunggu pemilik" sampai diisi.
            </Alert>
          ) : (
            <>
              <SignatureImageInput value={s.image} onChange={(image) => set({ image })} error={errors.image} onError={onError} />
              <PinFields pin={pin} confirm={confirm} onPin={setPin} onConfirm={setConfirm} errors={errors} />
              {pinOptional && (
                <Text size="xs" color="dimmed" mt={-8}>
                  Kosongkan PIN bila tidak ingin mengubahnya.
                </Text>
              )}
            </>
          )}
        </Stack>
      </ScrollArea>
      <Group position="right" mt="md">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={submit} loading={save.isLoading} leftIcon={method === 'invite' ? <IconMailForward size={16} /> : undefined}>
          {method === 'invite' ? 'Kirim undangan' : s.id ? 'Simpan perubahan' : 'Tambah tanda tangan'}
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
  const reinvite = useReinviteSignature();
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
        title="Manajemen Tanda Tangan"
        subtitle="Data penandatangan yang bisa dipilih saat membuat template sertifikat"
        actions={
          <Button leftIcon={<IconPlus size={16} />} onClick={() => setEdit(blank(scope.entityId))}>
            Tambah tanda tangan
          </Button>
        }
      />
      <Surface mb="lg" p="md">
        <Group spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau jabatan" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
          <Select placeholder="Status" data={Object.entries(SIGNATURE_STATUS).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={setStatusFilter} clearable withinPortal sx={{ width: 190, maxWidth: '100%' }} />
        </Group>
      </Surface>
      {!rows.length ? (
        <EmptyState icon={<IconSignature size={28} />} title="Belum ada tanda tangan" body="Tambahkan penandatangan atau undang pemiliknya." />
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
                    {s.nipp ? ` · ${s.nipp}` : ''}
                  </Text>
                  <Box mt={4}>
                    <StatusBadge status={s.status} />
                  </Box>
                </Box>
              </Group>
              <SignatureBox image={s.image} />
              <Text size="xs" color="dimmed" mt="xs" lineClamp={2} sx={{ whiteSpace: 'pre-line' }}>
                {s.heading || '-'}
              </Text>
              <Text size="xs" color="dimmed" mt={4}>
                {s.status === 'INVITED' ? `Terakhir diundang pada ${formatDateTime(s.invitedAt)}` : `PIN ${s.pinSet ? 'sudah dibuat' : 'belum dibuat'} · ${s.entityName}`}
              </Text>
              <Group spacing={6} mt="md">
                <Button size="xs" variant="default" leftIcon={<IconPencil size={14} />} onClick={() => setEdit({ ...s, image: s.image })}>
                  Ubah
                </Button>
                {s.status === 'INVITED' && (
                  <Button size="xs" variant="light" leftIcon={<IconMailForward size={14} />} loading={reinvite.isLoading} onClick={() => reinvite.mutate({ scope, id: s.id })}>
                    Undang ulang
                  </Button>
                )}
                <Button size="xs" variant="subtle" leftIcon={<IconHistory size={14} />} onClick={() => setHistory(s)}>
                  Riwayat
                </Button>
                {s.status !== 'INVITED' && (
                  <Button size="xs" variant="subtle" color={s.status === 'ACTIVE' ? 'red' : 'teal'} onClick={() => setStatus.mutate({ scope, id: s.id, active: s.status !== 'ACTIVE' })}>
                    {s.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                  </Button>
                )}
              </Group>
            </Surface>
          ))}
        </SimpleGrid>
      )}
      {edit && <SignatureDrawer value={edit} onClose={() => setEdit(null)} scope={scope} />}
      <HistoryModal sig={history} onClose={() => setHistory(null)} />
    </>
  );
}

// ---------- Tanda Tangan Saya (pemilik yang diundang) ----------
export function MySignaturePage() {
  const { data: sig, isLoading } = useMySignature();
  const complete = useCompleteMySignature();
  const [image, setImage] = useState(null);
  const [pin, setPin] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState(false);
  if (isLoading) return <PageLoader />;
  const errors = show ? { ...(image ? {} : { image: 'Unggah atau gambar tanda tangan Anda' }), ...pinErrors(pin, confirm) } : {};
  const form = (
    <Surface>
      <Stack spacing="md">
        <SignatureImageInput value={image} onChange={setImage} error={errors.image} onError={onError} />
        <PinFields pin={pin} confirm={confirm} onPin={setPin} onConfirm={setConfirm} errors={errors} />
        <Group position="right">
          {editing && (
            <Button variant="default" onClick={() => setEditing(false)}>
              Batal
            </Button>
          )}
          <Button
            loading={complete.isLoading}
            onClick={() => {
              setShow(true);
              if (!image || Object.keys(pinErrors(pin, confirm)).length) return;
              complete.mutate(
                { image, pin },
                {
                  onSuccess: () => {
                    setEditing(false);
                    setShow(false);
                    setPin('');
                    setConfirm('');
                  },
                },
              );
            }}
          >
            Simpan tanda tangan dan PIN
          </Button>
        </Group>
      </Stack>
    </Surface>
  );
  return (
    <Box sx={{ maxWidth: 820, margin: '0 auto' }}>
      <PageHeader title="Tanda Tangan Saya" subtitle="Tanda tangan Anda dipakai pada sertifikat setelah PIN Anda dimasukkan" />
      {!sig ? (
        <EmptyState icon={<IconSignature size={28} />} title="Belum ada undangan tanda tangan" body="Admin Corpu akan mengundang Anda bila tanda tangan Anda dibutuhkan untuk sertifikat." />
      ) : (
        <Stack spacing="lg">
          <Surface>
            <Group position="apart" align="flex-start">
              <Box>
                <Text weight={700}>{sig.name}</Text>
                <Text size="sm" color="dimmed">
                  {sig.title}
                </Text>
                <Text size="xs" color="dimmed" sx={{ whiteSpace: 'pre-line' }}>
                  {sig.heading}
                </Text>
              </Box>
              <StatusBadge status={sig.status} />
            </Group>
            {sig.status === 'ACTIVE' && (
              <Box mt="md">
                <SignatureBox image={sig.image} height={120} />
              </Box>
            )}
          </Surface>
          {sig.status === 'INVITED' && (
            <>
              <Alert color="yellow" radius="md">
                Admin Corpu mengundang Anda pada {formatDateTime(sig.invitedAt)} untuk menambahkan tanda tangan dan membuat PIN. Tanda tangan ini akan tampil di sertifikat yang Anda tandatangani.
              </Alert>
              {form}
            </>
          )}
          {sig.status === 'ACTIVE' &&
            (editing ? (
              form
            ) : (
              <Group position="right">
                <Button variant="default" onClick={() => setEditing(true)}>
                  Ganti tanda tangan atau PIN
                </Button>
              </Group>
            ))}
          {sig.status === 'INACTIVE' && <Alert color="gray">Tanda tangan Anda dinonaktifkan oleh Admin Corpu.</Alert>}
        </Stack>
      )}
    </Box>
  );
}

// Banner beranda peserta saat ada undangan tanda tangan.
export function SignatureInviteBanner() {
  const { data: sig } = useMySignature();
  if (!sig || sig.status !== 'INVITED') return null;
  return (
    <Alert color="yellow" radius="md" mb="lg" icon={<IconSignature size={18} />} title="Anda diundang menambahkan tanda tangan">
      <Group position="apart" spacing="sm">
        <Text size="sm">Tanda tangan Anda dibutuhkan untuk sertifikat. Tambahkan tanda tangan dan buat PIN.</Text>
        <Button size="xs" component={Link} to="/belajar/tanda-tangan">
          Isi tanda tangan
        </Button>
      </Group>
    </Alert>
  );
}
