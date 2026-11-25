import { useState } from 'react';
import { Avatar, Badge, Box, Button, Group, Select, SimpleGrid, Table, Text, TextInput } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { useCurrentUser, useTrainers } from '@/data/hooks';
import AddTrainerModal from '../components/AddTrainerModal';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';
import { formatMinutes, initials } from '@/data/format';
import { PageHeader, PageLoader, StatCard, Surface } from '@/components/ui';
import { RatingText, TrainerStatusBadge } from '../components/TrainerBits';

const SORTS = {
  rating: { label: 'Rating tertinggi', fn: (a, b) => b.rating - a.rating },
  jam: { label: 'Jam mengajar terbanyak', fn: (a, b) => b.teachingMinutes - a.teachingMinutes },
  nama: { label: 'Nama (A–Z)', fn: (a, b) => a.name.localeCompare(b.name) },
};

// Direktori dan pengelolaan trainer untuk Admin Corpu, dibatasi cakupan entitas.
export default function TrainerDirectory() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const { data, isLoading } = useTrainers();
  const [adding, setAdding] = useState(false);
  const [entity, setEntity] = useState('all');
  const [q, setQ] = useState('');
  const [kind, setKind] = useState(null);
  const [sort, setSort] = useState('rating');
  if (isLoading) return <PageLoader />;

  const rows = data
    .filter((t) => matchesEntity(entity, t.entityId))
    .filter((t) => !kind || t.kind === kind)
    .filter((t) => !q || `${t.name} ${t.expertise} ${t.nipp || ''} ${(t.skills || []).map((x) => x.category).join(' ')}`.toLowerCase().includes(q.toLowerCase()))
    .sort(SORTS[sort].fn);
  const usable = data.filter((t) => t.status !== 'PENDING' && t.status !== 'REJECTED');
  const totalMinutes = data.reduce((s, t) => s + t.teachingMinutes, 0);
  const rated = data.filter((t) => t.ratingCount);
  const avgRating = rated.length ? Math.round((rated.reduce((s, t) => s + t.rating, 0) / rated.length) * 10) / 10 : 0;

  return (
    <>
      <PageHeader
        title="Trainer"
        subtitle="Ketersediaan, jam mengajar, dan rating trainer dalam cakupan entitas Anda"
        actions={
          <Button leftIcon={<IconPlus size={18} />} onClick={() => setAdding(true)}>
            Tambah trainer
          </Button>
        }
      />
      <SimpleGrid cols={4} spacing="lg" mb={28} breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Trainer aktif" value={usable.length} foot={`${data.filter((t) => t.kind === 'internal').length} pekerja internal`} color="blue" />
        <StatCard
          label="Menunggu verifikasi"
          value={data.filter((t) => t.status === 'PENDING').length}
          foot="Trainer eksternal baru"
          color={data.some((t) => t.status === 'PENDING') ? 'yellow' : 'gray'}
        />
        <StatCard label="Total jam mengajar" value={formatMinutes(totalMinutes)} color="gray" />
        <StatCard label="Rata-rata rating" value={avgRating || '-'} foot="Dari Evaluasi Level 1 peserta" color="teal" />
      </SimpleGrid>
      <Group mb="md">
        <EntityFilter value={entity} onChange={setEntity} width={260} />
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari nama, NIPP, atau keahlian"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 320, maxWidth: '100%' }}
        />
        <Select
          placeholder="Semua jenis"
          data={[
            { value: 'internal', label: 'Internal' },
            { value: 'external', label: 'Eksternal' },
          ]}
          value={kind}
          onChange={setKind}
          clearable
          sx={{ width: 180, maxWidth: '100%' }}
        />
        <Select
          data={Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }))}
          value={sort}
          onChange={setSort}
          sx={{ width: 230, maxWidth: '100%' }}
        />
      </Group>
      <Surface p={0} sx={{ overflowX: 'auto' }}>
        <Table
          verticalSpacing={12}
          horizontalSpacing={18}
          highlightOnHover
          sx={{
            '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
            '& tbody tr': { cursor: 'pointer' },
          }}
        >
          <thead>
            <tr>
              <th>Trainer</th>
              <th>Keahlian</th>
              <th>Kelas</th>
              <th>Jam mengajar</th>
              <th>Rating</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => (
              <tr key={t.id} onClick={() => navigate(`/crpu/trainer/${t.id}`)}>
                <td>
                  <Group noWrap spacing={10}>
                    <Avatar radius="xl" size={34} color={t.kind === 'internal' ? 'pelindo' : 'violet'}>
                      {initials(t.name)}
                    </Avatar>
                    <Box>
                      <Text size="sm" weight={600}>
                        {t.name}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {t.kind === 'internal' ? `Internal · ${t.nipp}` : 'Eksternal'}
                      </Text>
                    </Box>
                  </Group>
                </td>
                <td>
                  <Group spacing={4}>
                    {[...(t.skills || [])]
                      .sort((a, b) => b.rate - a.rate)
                      .slice(0, 3)
                      .map((x) => (
                        <Badge key={x.category} size="sm" variant="light" sx={{ textTransform: 'none' }}>
                          {x.category} {x.rate}
                        </Badge>
                      ))}
                  </Group>
                </td>
                <td>{t.classes.length}</td>
                <td>{t.teachingMinutes ? formatMinutes(t.teachingMinutes) : '-'}</td>
                <td>
                  <RatingText trainer={t} />
                </td>
                <td>
                  <TrainerStatusBadge trainer={t} />
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Surface>
      <Text size="xs" color="dimmed" mt="sm">
        Verifikasi trainer eksternal yang didaftarkan Vendor atau Subcon ada di halaman Persetujuan. Trainer nonaktif tidak bisa ditugaskan ke kelas baru.
      </Text>
      <AddTrainerModal
        opened={adding}
        onClose={() => setAdding(false)}
        role={user?.role}
        existingNipps={data.filter((t) => t.nipp).map((t) => t.nipp)}
      />
    </>
  );
}
