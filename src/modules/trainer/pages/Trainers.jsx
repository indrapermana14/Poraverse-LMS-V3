import { useState } from 'react';
import { Box, Button, Group, SimpleGrid, TextInput } from '@mantine/core';
import { IconPlus, IconSearch } from '@tabler/icons-react';
import { useTrainers } from '@/data/hooks';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, Surface } from '@/components/ui';
import AddTrainerModal from '../components/AddTrainerModal';
import { useNavigate } from 'react-router-dom';
import { TrainerCard } from '../components/TrainerBits';

const TABS = [
  { value: 'semua', label: 'Semua', match: () => true },
  { value: 'internal', label: 'Internal', match: (t) => t.kind === 'internal' },
  { value: 'eksternal', label: 'Eksternal', match: (t) => t.kind === 'external' },
  { value: 'verifikasi', label: 'Menunggu verifikasi', match: (t) => t.status === 'PENDING' },
];

// Halaman Trainer untuk Subcon dan Vendor.
export default function Trainers({ role }) {
  const { data, isLoading } = useTrainers();
  const [tab, setTab] = useState('semua');
  const [q, setQ] = useState('');
  const [adding, setAdding] = useState(false);
  const navigate = useNavigate();
  if (isLoading) return <PageLoader />;
  const current = TABS.find((t) => t.value === tab);
  const rows = data
    .filter(current.match)
    .filter((t) => !q || `${t.name} ${t.expertise} ${t.nipp || ''} ${(t.skills || []).map((x) => x.category).join(' ')}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader
        title="Trainer"
        subtitle="Pekerja internal langsung bisa ditugaskan; trainer eksternal diverifikasi Admin CRPU sekali"
        actions={
          <Button leftIcon={<IconPlus size={18} />} onClick={() => setAdding(true)}>
            Tambah trainer
          </Button>
        }
      />
      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length }))}
        />
      </Box>
      <Group mb="md">
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari nama, NIPP, atau keahlian"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 360, maxWidth: '100%' }}
        />
      </Group>
      {rows.length === 0 ? (
        <Surface>
          <EmptyState title="Tidak ada trainer di tab ini" />
        </Surface>
      ) : (
        <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
          {rows.map((t) => (
            <TrainerCard key={t.id} trainer={t} onClick={() => navigate(`/${role}/trainer/${t.id}`)} />
          ))}
        </SimpleGrid>
      )}
      <AddTrainerModal
        opened={adding}
        onClose={() => setAdding(false)}
        role={role}
        existingNipps={data.filter((t) => t.nipp).map((t) => t.nipp)}
      />
    </>
  );
}
