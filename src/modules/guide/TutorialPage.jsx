// Kelola Tutorial: daftar artikel Panduan semua peran.
import { useState } from 'react';
import { Alert, Box, Button, Group, Select, Table, Text, TextInput } from '@mantine/core';
import { IconBook, IconPlus, IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser, useHelpAdmin, useMoveHelp, useTutorialState } from '@/data/hooks';
import { HELP_ROLES, HELP_STATUS, TUTORIAL_GROUPS } from '@/data/helpApi';
import { ROLE_LABELS } from '@/data/seed';
import { formatDate } from '@/data/format';
import { isPusatRole } from '@/data/rules';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { ConfirmModal, HelpStatus, MoveButtons, RowMenu, roleText } from './HelpListBits';

export const PUSAT_ONLY = (
  <Alert color="orange" radius="md">
    Halaman ini hanya untuk Superadmin dan Admin Corpu Pusat.
  </Alert>
);

export default function TutorialPage() {
  const user = useCurrentUser();
  const navigate = useNavigate();
  const { data, isLoading } = useHelpAdmin();
  const state = useTutorialState();
  const move = useMoveHelp();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState(null);
  const [role, setRole] = useState(null);
  const [status, setStatus] = useState(null);
  const [ask, setAsk] = useState(null);
  if (!isPusatRole(user?.role)) return PUSAT_ONLY;
  if (isLoading) return <PageLoader />;
  const ordered = (key) => {
    const list = data.tutorials.filter((r) => r.content.group === key);
    const ids = data.order[`tutorial:${key}`] || [];
    const at = (r) => (ids.includes(r.id) ? ids.indexOf(r.id) : ids.length + list.indexOf(r));
    return [...list].sort((a, b) => at(a) - at(b));
  };
  const groups = TUTORIAL_GROUPS.filter((g) => !group || g.value === group).map((g) => {
    const all = ordered(g.value);
    return { ...g, all, rows: all.filter((r) => (!role || r.content.roles.includes(role)) && (!status || r.status === status) && (!q || `${r.content.title} ${r.content.intro}`.toLowerCase().includes(q.toLowerCase()))) };
  });
  // Draf artikel baru yang belum punya kategori.
  const loose = data.tutorials.filter((r) => !r.content.group && !group && (!status || r.status === status) && (!role || r.content.roles.includes(role)) && (!q || r.content.title.toLowerCase().includes(q.toLowerCase())));
  const shown = [...groups, { value: '', label: 'Belum dikategorikan', all: loose, rows: loose }].filter((g) => g.rows.length);
  const total = shown.reduce((n, g) => n + g.rows.length, 0);
  return (
    <>
      <PageHeader title="Kelola Tutorial" subtitle="Isi Panduan yang dibuka dari ikon buku" actions={<Button leftIcon={<IconPlus size={16} />} onClick={() => navigate('/crpu/tutorial/baru')}>Tambah tutorial</Button>} />
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari judul atau ringkasan" aria-label="Cari tutorial" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flexGrow: '1 !important', minWidth: 200 }} />
          <Select placeholder="Semua kategori" aria-label="Kategori" clearable data={TUTORIAL_GROUPS} value={group} onChange={setGroup} withinPortal />
          <Select placeholder="Semua peran" aria-label="Peran" clearable data={HELP_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))} value={role} onChange={setRole} withinPortal />
          <Select placeholder="Semua status" aria-label="Status" clearable data={Object.entries(HELP_STATUS).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={setStatus} withinPortal sx={{ width: 160 }} />
        </Group>
        <Text size="sm" color="dimmed" px="md" pb="sm">
          {total} tutorial. Urutan di sini sama dengan urutan di Panduan.
        </Text>
        <Box sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={10} horizontalSpacing="md" fontSize="sm" sx={{ minWidth: 980, '& td:not(:first-of-type)': { minWidth: '0 !important' } }}>
            <thead>
              <tr>
                <th>Judul</th>
                <th>Peran</th>
                <th>Status</th>
                <th>Terakhir diubah</th>
                <th>Urutan</th>
                <th aria-label="Aksi" />
              </tr>
            </thead>
            {shown.map((g) => (
              <tbody key={g.value || 'none'}>
                <tr>
                  <td colSpan={6} style={{ background: '#F8FAFC', fontWeight: 700 }}>
                    {g.label} ({g.rows.length})
                  </td>
                </tr>
                {g.rows.map((r) => {
                  const i = g.all.indexOf(r);
                  const name = r.content.title || 'Tanpa judul';
                  return (
                    <tr key={r.id}>
                      <td>
                        <Text size="sm" weight={600}>
                          {name}
                        </Text>
                      </td>
                      <td>
                        <Text size="xs">{roleText(r.content.roles) || '-'}</Text>
                      </td>
                      <td>
                        <HelpStatus r={r} />
                      </td>
                      <td>
                        <Text size="xs">{r.updatedAt ? `${formatDate(r.updatedAt)} · ${r.by}` : '-'}</Text>
                      </td>
                      <td>{g.value && <MoveButtons name={name} first={i === 0} last={i === g.all.length - 1} onMove={(dir) => move.mutate({ key: `tutorial:${g.value}`, ids: g.all.map((x) => x.id), id: r.id, dir })} />}</td>
                      <td>
                        <RowMenu r={r} name={name} onEdit={() => navigate(`/crpu/tutorial/${r.id}`)} onAction={(action) => state.mutate({ id: r.id, action })} onConfirm={(action) => setAsk({ id: r.id, name, action })} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            ))}
          </Table>
        </Box>
        {!total && <EmptyState icon={<IconBook size={26} />} title="Tidak ada tutorial" body="Ubah pencarian atau saringan." />}
      </Surface>
      <ConfirmModal ask={ask} loading={state.isLoading} onClose={() => setAsk(null)} onYes={() => state.mutate({ id: ask.id, action: ask.action }, { onSuccess: () => setAsk(null) })} />
    </>
  );
}
