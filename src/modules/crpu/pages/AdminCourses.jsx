import { useState } from 'react';
import { Badge, Box, Button, Group, SegmentedControl, Table, Text, TextInput } from '@mantine/core';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAdminCourses } from '@/data/hooks';
import { CoverArt, EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';

// Semua kursus dalam cakupan admin (entitasnya dan seluruh turunannya).
export default function AdminCourses() {
  const navigate = useNavigate();
  const { data, isLoading } = useAdminCourses();
  const [entity, setEntity] = useState('all');
  const [status, setStatus] = useState('aktif');
  const [q, setQ] = useState('');
  if (isLoading) return <PageLoader />;

  const rows = data
    .filter((c) => matchesEntity(entity, c.entityId))
    .filter((c) => (status === 'aktif' ? !c.archived : c.archived))
    .filter((c) => !q || `${c.title} ${c.vendorName}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader
        title="Semua Kursus"
        subtitle="Kursus milik entitas Anda dan seluruh entitas di bawahnya"
        actions={
          <Button leftIcon={<IconPlus size={18} />} onClick={() => navigate('/crpu/buat')}>
            Buat kursus
          </Button>
        }
      />
      <Group mb="md" spacing="sm">
        <EntityFilter value={entity} onChange={setEntity} />
        <SegmentedControl
          value={status}
          onChange={setStatus}
          data={[
            { value: 'aktif', label: `Terbit (${data.filter((c) => !c.archived && matchesEntity(entity, c.entityId)).length})` },
            { value: 'arsip', label: `Diarsipkan (${data.filter((c) => c.archived && matchesEntity(entity, c.entityId)).length})` },
          ]}
        />
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari kursus atau penyelenggara"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }}
        />
      </Group>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <EmptyState title="Tidak ada kursus" body="Ubah filter entitas atau status." />
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table
              verticalSpacing={12}
              horizontalSpacing={18}
              highlightOnHover
              sx={{
                minWidth: 960,
                '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
                '& tbody tr': { cursor: 'pointer' },
              }}
            >
              <thead>
                <tr>
                  <th>Kursus</th>
                  <th>Entitas</th>
                  <th>Penyelenggara</th>
                  <th style={{ width: 80 }}>Kelas</th>
                  <th style={{ width: 90 }}>Peserta</th>
                  <th style={{ width: 150 }}>Materi</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} onClick={() => navigate(`/crpu/kursus/${c.id}`)}>
                    <td>
                      <Group noWrap spacing={12}>
                        <Box sx={{ width: 64, flexShrink: 0 }}>
                          <CoverArt cover={c.cover} height={40} radius={8} />
                        </Box>
                        <Box>
                          <Text size="sm" weight={600} lineClamp={1}>
                            {c.title}
                          </Text>
                          <Text size="xs" color="dimmed">
                            {c.category}
                            {c.archived ? ' · diarsipkan' : ''}
                          </Text>
                        </Box>
                      </Group>
                    </td>
                    <td>
                      <Text size="sm">{c.entityName}</Text>
                    </td>
                    <td>
                      <Text size="sm">{c.vendorName}</Text>
                      <Text size="xs" color="dimmed">
                        {c.organizerType === 'corpu' ? 'Corpu (internal)' : 'Vendor'}
                      </Text>
                    </td>
                    <td>{c.classCount}</td>
                    <td>{c.participants}</td>
                    <td>
                      {c.contentPending ? (
                        <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                          {c.contentPending} kelas belum siap
                        </Badge>
                      ) : (
                        <Badge color="teal" variant="light" sx={{ textTransform: 'none' }}>
                          Semua siap
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Box>
        )}
      </Surface>
    </>
  );
}
