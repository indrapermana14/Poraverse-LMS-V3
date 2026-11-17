import { useEffect, useState } from 'react';
import {
  Badge,
  Box,
  Button,
  Drawer,
  Group,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
} from '@mantine/core';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { usePartners, useSavePartner, useScope, useSetPartnerStatus } from '@/data/hooks';
import { PARTNER_STATUS, entityTree } from '@/data/rules';
import { formatDate } from '@/data/format';
import { EmptyState, InfoRow, PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';

const tableSx = {
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
  '& tbody tr': { cursor: 'pointer' },
};

const EMPTY = { name: '', pic: '', email: '', phone: '', field: '', entityId: null, vendorId: null };

function PartnerForm({ kind, opened, onClose, initial, vendors, fixedVendorId }) {
  const scope = useScope();
  const save = useSavePartner();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  useEffect(() => {
    setV(initial ? { ...EMPTY, ...initial } : { ...EMPTY, entityId: scope.entityId || null, vendorId: fixedVendorId || null });
    setErrors({});
  }, [initial, opened, scope.entityId, fixedVendorId]);
  const set = (f) => (e) => {
    const val = e.currentTarget.value;
    setV((x) => ({ ...x, [f]: val }));
    setErrors((x) => ({ ...x, [f]: null }));
  };
  const submit = () => {
    const err = {};
    if (!v.name.trim()) err.name = 'Nama wajib diisi';
    if (kind === 'vendor' && !v.entityId) err.entityId = 'Pilih entitas';
    if (kind === 'subcon' && !fixedVendorId && !v.vendorId) err.vendorId = 'Pilih Vendor induk';
    if (v.email.trim() && !/^\S+@\S+\.\S+$/.test(v.email.trim())) err.email = 'Format email belum benar';
    setErrors(err);
    if (Object.keys(err).length) return;
    const data =
      kind === 'vendor'
        ? { name: v.name, pic: v.pic, email: v.email, phone: v.phone, field: v.field, entityId: v.entityId }
        : { name: v.name, pic: v.pic, email: v.email, field: v.field, vendorId: fixedVendorId || v.vendorId };
    save.mutate({ kind, id: initial?.id, data }, { onSuccess: onClose });
  };
  const label = kind === 'vendor' ? 'Vendor' : 'Subcon';
  return (
    <Modal opened={opened} onClose={onClose} centered size={560} zIndex={300} title={<Text weight={700}>{initial ? `Ubah ${label}` : `Tambah ${label}`}</Text>}>
      <Stack spacing="md">
        <TextInput label={`Nama ${label}`} withAsterisk value={v.name} onChange={set('name')} error={errors.name} />
        {kind === 'vendor' ? (
          <Select
            label="Terdaftar di entitas"
            description="Admin entitas ini dan entitas di atasnya bisa melihat dan mengatur Vendor ini."
            data={entityTree(scope.entityId || 'e0').map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }))}
            withAsterisk
            value={v.entityId}
            error={errors.entityId}
            onChange={(x) => {
              setV((y) => ({ ...y, entityId: x }));
              setErrors((y) => ({ ...y, entityId: null }));
            }}
          />
        ) : (
          !fixedVendorId && (
            <Select
              label="Vendor induk"
              data={vendors.filter((x) => x.status === 'ACTIVE').map((x) => ({ value: x.id, label: `${x.name} · ${x.entityName}` }))}
              withAsterisk
              value={v.vendorId}
              error={errors.vendorId}
              onChange={(x) => {
                setV((y) => ({ ...y, vendorId: x }));
                setErrors((y) => ({ ...y, vendorId: null }));
              }}
              searchable
            />
          )
        )}
        <SimpleGrid cols={2} spacing="md">
          <TextInput label="PIC" value={v.pic} onChange={set('pic')} />
          <TextInput label="Email" placeholder="nama@contoh.id" value={v.email} onChange={set('email')} error={errors.email} />
          {kind === 'vendor' && <TextInput label="Telepon" value={v.phone} onChange={set('phone')} />}
          <TextInput label="Bidang" placeholder="Contoh: Materi K3" value={v.field} onChange={set('field')} />
        </SimpleGrid>
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button loading={save.isLoading} onClick={submit}>
            Simpan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

// Halaman Mitra: daftar Vendor atau Subcon dalam cakupan pengguna.
// mode 'admin' = Admin Corpu; mode 'vendor' = Subcon Saya milik Vendor.
export default function Partners({ kind, mode = 'admin' }) {
  const scope = useScope();
  const { data, isLoading } = usePartners();
  const setStatus = useSetPartnerStatus();
  const [entity, setEntity] = useState('all');
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // {initial}
  const [detail, setDetail] = useState(null);
  if (isLoading) return <PageLoader />;

  const isVendorKind = kind === 'vendor';
  const ownVendorId = mode === 'vendor' ? scope.vendorId : null;
  const ownVendor = data.vendors.find((v) => v.id === ownVendorId);
  const list = (isVendorKind ? data.vendors : data.subcons)
    .filter((x) => matchesEntity(entity, x.entityId))
    .filter((x) => !q || `${x.name} ${x.pic} ${x.vendorName || ''}`.toLowerCase().includes(q.toLowerCase()));
  const current = detail && (isVendorKind ? data.vendors : data.subcons).find((x) => x.id === detail);
  const vendorSubcons = current && isVendorKind ? data.subcons.filter((s) => s.vendorId === current.id) : [];
  const title = isVendorKind ? 'Vendor' : mode === 'vendor' ? 'Subcon Saya' : 'Subcon';
  const subtitle = isVendorKind
    ? 'Vendor yang terdaftar di entitas Anda dan entitas di bawahnya'
    : mode === 'vendor'
      ? 'Subcon di bawah Vendor Anda; Subcon nonaktif tidak bisa dipilih untuk menyusun materi'
      : 'Subcon milik Vendor dalam cakupan Anda';

  return (
    <>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <Button
            leftIcon={<IconPlus size={18} />}
            onClick={() => setForm({ initial: null })}
            disabled={mode === 'vendor' && ownVendor?.status === 'INACTIVE'}
          >
            Tambah {isVendorKind ? 'Vendor' : 'Subcon'}
          </Button>
        }
      />
      <Group mb="md" spacing="sm">
        {mode === 'admin' && <EntityFilter value={entity} onChange={setEntity} />}
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari nama atau PIC"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 320 }}
        />
      </Group>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        {list.length === 0 ? (
          <EmptyState title={`Belum ada ${isVendorKind ? 'Vendor' : 'Subcon'}`} />
        ) : (
          <Table verticalSpacing={12} horizontalSpacing={18} highlightOnHover sx={tableSx}>
            <thead>
              <tr>
                <th>Nama</th>
                {isVendorKind ? <th>Entitas</th> : mode === 'admin' && <th>Vendor induk</th>}
                <th>PIC</th>
                {isVendorKind ? (
                  <>
                    <th>Kursus</th>
                    <th>Pengajuan aktif</th>
                    <th>Subcon</th>
                  </>
                ) : (
                  <>
                    <th>Kelas ditugaskan</th>
                    <th>Materi belum siap</th>
                  </>
                )}
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((x) => (
                <tr key={x.id} onClick={() => setDetail(x.id)} style={x.status === 'INACTIVE' ? { opacity: 0.6 } : undefined}>
                  <td>
                    <Text size="sm" weight={600}>
                      {x.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {x.field || '-'}
                    </Text>
                  </td>
                  {isVendorKind ? (
                    <td>
                      <Text size="sm">{x.entityName}</Text>
                    </td>
                  ) : (
                    mode === 'admin' && (
                      <td>
                        <Text size="sm">{x.vendorName}</Text>
                        <Text size="xs" color="dimmed">
                          {x.entityName}
                        </Text>
                      </td>
                    )
                  )}
                  <td>
                    <Text size="sm">{x.pic || '-'}</Text>
                  </td>
                  {isVendorKind ? (
                    <>
                      <td>{x.courseCount}</td>
                      <td>{x.activeSubmissions}</td>
                      <td>{x.subconCount}</td>
                    </>
                  ) : (
                    <>
                      <td>{x.classCount}</td>
                      <td>{x.pendingCount}</td>
                    </>
                  )}
                  <td>
                    <Badge color={PARTNER_STATUS[x.status].color} variant="light" sx={{ textTransform: 'none' }}>
                      {PARTNER_STATUS[x.status].label}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Surface>

      <PartnerForm
        kind={kind}
        opened={!!form}
        onClose={() => setForm(null)}
        initial={form?.initial}
        vendors={data.vendors}
        fixedVendorId={ownVendorId}
      />

      <Drawer
        opened={!!current}
        onClose={() => setDetail(null)}
        position="right"
        size={460}
        padding="lg"
        title={<Text weight={700}>Detail {isVendorKind ? 'Vendor' : 'Subcon'}</Text>}
      >
        {current && (
          <Stack spacing="lg">
            <Box>
              <Text weight={700} size="lg">
                {current.name}
              </Text>
              <Badge mt={6} color={PARTNER_STATUS[current.status].color} variant="light" sx={{ textTransform: 'none' }}>
                {PARTNER_STATUS[current.status].label}
              </Badge>
            </Box>
            <Box>
              {isVendorKind ? (
                <InfoRow label="Terdaftar di">{current.entityName}</InfoRow>
              ) : (
                <InfoRow label="Vendor induk">{current.vendorName}</InfoRow>
              )}
              <InfoRow label="PIC">{current.pic || '-'}</InfoRow>
              <InfoRow label="Email">{current.email || '-'}</InfoRow>
              {isVendorKind && <InfoRow label="Telepon">{current.phone || '-'}</InfoRow>}
              <InfoRow label="Bidang">{current.field || '-'}</InfoRow>
              <InfoRow label="Terdaftar sejak">{formatDate(current.addedAt)}</InfoRow>
            </Box>
            {isVendorKind && (
              <Box>
                <SectionLabel>Subcon di bawah Vendor ini</SectionLabel>
                {vendorSubcons.length === 0 ? (
                  <Text size="sm" color="dimmed">
                    Belum ada Subcon.
                  </Text>
                ) : (
                  <Stack spacing={6}>
                    {vendorSubcons.map((s) => (
                      <Group key={s.id} position="apart">
                        <Text size="sm">{s.name}</Text>
                        <Text size="xs" color="dimmed">
                          {s.classCount} kelas · {PARTNER_STATUS[s.status].label}
                        </Text>
                      </Group>
                    ))}
                  </Stack>
                )}
              </Box>
            )}
            <Text size="xs" color="dimmed">
              {current.status === 'ACTIVE'
                ? isVendorKind
                  ? 'Menonaktifkan Vendor membuatnya tidak bisa mengajukan kursus baru. Kursus yang sudah terbit tetap berjalan.'
                  : 'Menonaktifkan Subcon membuatnya tidak muncul di pilihan penyusun materi. Tugas yang sudah ada tetap berjalan.'
                : 'Aktifkan kembali untuk mengizinkan pengajuan atau penugasan baru.'}
            </Text>
            <Group>
              <Button variant="default" onClick={() => setForm({ initial: current })}>
                Ubah
              </Button>
              <Button
                variant="default"
                color={current.status === 'ACTIVE' ? 'red' : 'teal'}
                loading={setStatus.isLoading}
                onClick={() => setStatus.mutate({ kind, id: current.id, active: current.status !== 'ACTIVE' })}
              >
                {current.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan kembali'}
              </Button>
            </Group>
          </Stack>
        )}
      </Drawer>
    </>
  );
}
