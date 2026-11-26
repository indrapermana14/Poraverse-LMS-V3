import { useState } from 'react';
import { Box, Button, Group, Menu, Select, SimpleGrid, Text, TextInput } from '@mantine/core';
import { IconBriefcase, IconChevronDown, IconPlus, IconSearch, IconUserPlus } from '@tabler/icons-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { usePartners, useScope, useTrainers } from '@/data/hooks';
import { canManageTrainer } from '@/data/api';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { Crumbs, PagerBar, TrainerCard } from '../components/TrainerBits';
import EmployeePickerModal from '../components/EmployeePickerModal';

// Manajemen Trainer untuk semua role yang punya akses; cakupan dan hak ubah
// mengikuti role ([[2026-11-26-manajemen-trainer-acuan]]).
export default function Trainers() {
  const navigate = useNavigate();
  const root = `/${useLocation().pathname.split('/')[1]}`;
  const scope = useScope();
  const canManage = canManageTrainer(scope);
  const { data, isLoading } = useTrainers(true);
  const partners = usePartners();
  const [q, setQ] = useState('');
  const [skill, setSkill] = useState(null);
  const [kind, setKind] = useState(null);
  const [subcon, setSubcon] = useState(null);
  const [entity, setEntity] = useState('all');
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const [picking, setPicking] = useState(false);
  if (isLoading) return <PageLoader />;

  const admin = scope.kind === 'admin';
  const skills = [...new Set(data.flatMap((t) => (t.skills || []).map((x) => x.category)))].sort();
  const subcons = (partners.data?.subcons || []).map((x) => ({ value: x.id, label: x.name }));
  const rows = data
    .filter((t) => !admin || matchesEntity(entity, t.entityId))
    .filter((t) => !kind || t.kind === kind)
    .filter((t) => !skill || (t.skills || []).some((x) => x.category === skill))
    .filter((t) => !subcon || (subcon === 'none' ? !t.subconId : t.subconId === subcon))
    .filter((t) => !q || `${t.name} ${t.nipp || ''} ${t.expertise} ${(t.skills || []).map((x) => x.category).join(' ')}`.toLowerCase().includes(q.toLowerCase()));
  const size = perPage;
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * size, current * size);
  const reset = (fn) => (v) => {
    fn(v);
    setPage(1);
  };

  return (
    <>
      <Box mb={4}>
        <Crumbs items={[['LMS', null], ['Manajemen Trainer', null]]} />
      </Box>
      <PageHeader
        title="Manajemen Trainer"
        subtitle={canManage ? 'Modul berisi trainer internal maupun eksternal yang tergabung pada aplikasi Portaverse.' : 'Trainer internal maupun eksternal dari Subcon dalam cakupan entitas Anda (hanya lihat).'}
        actions={
          canManage && (
            <Menu position="bottom-end" width={240} zIndex={300}>
              <Menu.Target>
                <Button leftIcon={<IconPlus size={18} />} rightIcon={<IconChevronDown size={16} />}>
                  Tambah Trainer
                </Button>
              </Menu.Target>
              <Menu.Dropdown>
                <Menu.Item icon={<IconBriefcase size={16} />} onClick={() => setPicking(true)}>
                  Tambah Trainer Internal
                </Menu.Item>
                <Menu.Item icon={<IconUserPlus size={16} />} onClick={() => navigate(`${root}/trainer/baru/eksternal`)}>
                  Tambah Trainer Eksternal
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          )
        }
      />
      <Group mb="md" spacing="sm">
        <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau keahlian" value={q} onChange={(e) => reset(setQ)(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 240 }} />
        <Select placeholder="Kompetensi: Semua" data={skills} value={skill} onChange={reset(setSkill)} clearable searchable sx={{ width: 220, maxWidth: '100%' }} />
        <Select
          placeholder="Kategori: Semua"
          data={[
            { value: 'internal', label: 'Internal' },
            { value: 'external', label: 'Eksternal' },
          ]}
          value={kind}
          onChange={reset(setKind)}
          clearable
          sx={{ width: 170, maxWidth: '100%' }}
        />
        {scope.kind !== 'subcon' && subcons.length > 0 && (
          <Select placeholder="Semua Subcon" data={[...subcons, { value: 'none', label: 'Tanpa Subcon' }]} value={subcon} onChange={reset(setSubcon)} clearable sx={{ width: 230, maxWidth: '100%' }} />
        )}
        {admin && <EntityFilter value={entity} onChange={reset(setEntity)} width={240} />}
      </Group>
      <Text size="sm" weight={600} mb="sm">
        Total {rows.length} Trainer
      </Text>
      {rows.length === 0 ? (
        <Surface>
          <EmptyState title="Tidak ada trainer yang cocok" body="Ubah kata kunci atau filter." />
        </Surface>
      ) : (
        <SimpleGrid cols={4} spacing="lg" breakpoints={[{ maxWidth: 'xl', cols: 3 }, { maxWidth: 'md', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
          {shown.map((t) => (
            <TrainerCard key={t.id} trainer={t} onClick={() => navigate(`${root}/trainer/${t.id}`)} />
          ))}
        </SimpleGrid>
      )}
      {rows.length > 0 && <PagerBar total={rows.length} page={current} perPage={size} onPage={setPage} onPerPage={reset(setPerPage)} />}
      <EmployeePickerModal
        opened={picking}
        onClose={() => setPicking(false)}
        existingNipps={data.filter((t) => t.nipp).map((t) => t.nipp)}
        onPick={(nipp) => navigate(`${root}/trainer/baru/internal?nipp=${nipp}`)}
      />
    </>
  );
}
