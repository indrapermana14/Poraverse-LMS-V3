import { useState } from 'react';
import { ActionIcon, Badge, Box, Button, Group, Menu, Modal, Paper, Select, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { IconCopy, IconDots, IconEdit, IconEye, IconPlayerPause, IconPlayerPlay, IconPlus, IconSearch, IconTrash } from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { TEMPLATE_CATEGORIES } from '@/data/seedExtra';
import { TEMPLATE_STATUS, validityLabel } from '@/data/rules';
import { useCertTemplates, useDeleteCertTemplate, useDuplicateCertTemplate, useScope, useSetCertTemplateStatus } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';
import CertificateStage, { sampleVars } from './certRender';

export default function TemplatesTab() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const base = `/${pathname.split('/')[1]}/sertifikat`;
  const scope = useScope();
  const { data, isLoading } = useCertTemplates();
  const setStatus = useSetCertTemplateStatus();
  const dup = useDuplicateCertTemplate();
  const del = useDeleteCertTemplate();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('ALL');
  const [status, setStatusFilter] = useState('ALL');
  const [owner, setOwner] = useState('ALL');
  const [preview, setPreview] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  if (isLoading) return <PageLoader />;

  const rows = data.filter(
    (t) =>
      (!q || `${t.title} ${t.desc}`.toLowerCase().includes(q.toLowerCase())) &&
      (cat === 'ALL' || t.category === cat) &&
      (status === 'ALL' || t.status === status) &&
      (owner === 'ALL' || (owner === 'mine' ? t.canEdit : t.ownerType === owner)),
  );

  return (
    <Stack spacing="md">
      <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
        <Group spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari template" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 200 }} />
          <Select value={cat} onChange={setCat} data={[{ value: 'ALL', label: 'Kategori: semua' }, ...Object.entries(TEMPLATE_CATEGORIES).map(([value, c]) => ({ value, label: c.label }))]} sx={{ width: 210, maxWidth: '100%' }} />
          <Select value={status} onChange={setStatusFilter} data={[{ value: 'ALL', label: 'Status: semua' }, { value: 'ACTIVE', label: 'Aktif' }, { value: 'INACTIVE', label: 'Nonaktif' }]} sx={{ width: 150, maxWidth: '100%' }} />
          <Select
            value={owner}
            onChange={setOwner}
            data={[
              { value: 'ALL', label: 'Pemilik: semua' },
              { value: 'corpu', label: 'Corpu' },
              { value: 'vendor', label: 'Vendor' },
              { value: 'mine', label: 'Bisa saya ubah' },
            ]}
            sx={{ width: 170, maxWidth: '100%' }}
          />
          <Button leftIcon={<IconPlus size={16} />} onClick={() => navigate(`${base}/template/baru`)}>
            Buat template
          </Button>
        </Group>
        <Text size="xs" color="dimmed" mt="sm">
          {scope.kind === 'vendor'
            ? 'Template Corpu bisa dipakai di semua kelas. Template buatan Anda hanya muncul di kelas yang Anda selenggarakan.'
            : 'Hanya template aktif yang bisa dipilih saat membuat kelas. Template Vendor hanya dipakai di kelas Vendor tersebut.'}
        </Text>
      </Paper>

      {rows.length === 0 ? (
        <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
          <EmptyState title="Tidak ada template" body="Ubah filter atau buat template baru." />
        </Paper>
      ) : (
        <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
          {rows.map((t) => (
            <Paper key={t.id} sx={{ border: '1px solid #E4E8EE', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <Box sx={{ background: '#EEF1F5', padding: 12, display: 'flex', justifyContent: 'center', cursor: 'pointer', opacity: t.status === 'ACTIVE' ? 1 : 0.6 }} onClick={() => setPreview(t)}>
                <Box sx={{ boxShadow: '0 4px 12px rgba(16,24,40,0.1)' }}>
                  <CertificateStage template={t} data={sampleVars(t)} width={t.orientation === 'PORTRAIT' ? 170 : 300} />
                </Box>
              </Box>
              <Stack spacing={6} p="md" sx={{ flex: 1, flexGrow: '1 !important' }}>
                <Group position="apart" noWrap align="flex-start">
                  <Box sx={{ minWidth: 0 }}>
                    <Text weight={700} lineClamp={1}>
                      {t.title}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={2}>
                      {t.desc || 'Tanpa deskripsi'}
                    </Text>
                  </Box>
                  <Menu position="bottom-end" withinPortal shadow="md">
                    <Menu.Target>
                      <ActionIcon variant="subtle" aria-label={`Menu ${t.title}`}>
                        <IconDots size={18} />
                      </ActionIcon>
                    </Menu.Target>
                    <Menu.Dropdown>
                      <Menu.Item icon={<IconEye size={14} />} onClick={() => setPreview(t)}>
                        Pratinjau
                      </Menu.Item>
                      {t.canEdit && (
                        <Menu.Item icon={<IconEdit size={14} />} onClick={() => navigate(`${base}/template/${t.id}`)}>
                          Ubah
                        </Menu.Item>
                      )}
                      <Menu.Item icon={<IconCopy size={14} />} onClick={() => dup.mutate({ id: t.id, scope })}>
                        Salin sebagai template baru
                      </Menu.Item>
                      {t.canEdit && (
                        <Menu.Item
                          icon={t.status === 'ACTIVE' ? <IconPlayerPause size={14} /> : <IconPlayerPlay size={14} />}
                          onClick={() => setStatus.mutate({ id: t.id, status: t.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE', scope })}
                        >
                          {t.status === 'ACTIVE' ? 'Nonaktifkan' : 'Aktifkan'}
                        </Menu.Item>
                      )}
                      {t.canEdit && (
                        <Menu.Item color="red" icon={<IconTrash size={14} />} onClick={() => setToDelete(t)}>
                          Hapus
                        </Menu.Item>
                      )}
                    </Menu.Dropdown>
                  </Menu>
                </Group>
                <Group spacing={6}>
                  <Badge size="sm" color={TEMPLATE_STATUS[t.status].color} variant="light" sx={{ textTransform: 'none' }}>
                    {TEMPLATE_STATUS[t.status].label}
                  </Badge>
                  <Badge size="sm" variant="outline" color="gray" sx={{ textTransform: 'none' }}>
                    {TEMPLATE_CATEGORIES[t.category]?.label}
                  </Badge>
                </Group>
                <Text size="xs" color="dimmed" mt="auto">
                  {t.ownerName} · masa aktif {validityLabel(t.validity).toLowerCase()} · dipakai {t.usage} kelas · {t.issued} sertifikat terbit
                </Text>
                <Text size="xs" color="dimmed">
                  Diperbarui {formatDate(t.updatedAt)} oleh {t.updatedBy}
                </Text>
              </Stack>
            </Paper>
          ))}
        </SimpleGrid>
      )}

      <Modal opened={!!preview} onClose={() => setPreview(null)} size={preview?.orientation === 'PORTRAIT' ? 560 : 820} centered title={<Text weight={700}>{preview?.title}</Text>}>
        {preview && (
          <Stack spacing="sm">
            <Box sx={{ border: '1px solid #E4E8EE', alignSelf: 'center' }}>
              <CertificateStage template={preview} data={sampleVars(preview)} width={preview.orientation === 'PORTRAIT' ? 500 : 760} />
            </Box>
            <Text size="xs" color="dimmed">
              Pratinjau memakai data contoh. Nama peserta, kursus, nomor, dan tanggal terisi otomatis saat sertifikat terbit.
            </Text>
          </Stack>
        )}
      </Modal>
      <Modal opened={!!toDelete} onClose={() => setToDelete(null)} centered title={<Text weight={700}>Hapus template?</Text>}>
        <Text size="sm">
          Template <b>{toDelete?.title}</b> akan dihapus permanen.
          {toDelete?.usage ? ` Template ini dipakai di ${toDelete.usage} kelas, jadi sebaiknya dinonaktifkan saja.` : ''}
          {toDelete?.issued ? ` ${toDelete.issued} sertifikat yang sudah terbit tetap tampil dengan desain tersimpannya.` : ''}
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setToDelete(null)}>
            Batal
          </Button>
          <Button color="red" loading={del.isLoading} onClick={() => del.mutate({ id: toDelete.id, scope }, { onSuccess: () => setToDelete(null) })}>
            Hapus
          </Button>
        </Group>
      </Modal>
    </Stack>
  );
}
