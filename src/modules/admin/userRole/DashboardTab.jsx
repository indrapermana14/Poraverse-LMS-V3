// Tab Dashboard User & Role: jumlah role per kelompok (Super Admin, Admin, User)
// per entitas, dan daftar user dengan role-nya. Acuan: DashboardRole TMS.
import { useMemo, useState } from 'react';
import { Badge, Button, Group, ScrollArea, Select, SimpleGrid, Table, Text, TextInput } from '@mantine/core';
import { IconDownload, IconSearch } from '@tabler/icons-react';
import { ROLE_GROUPS, roleType } from '@/data/accessApi';
import { ENTITIES } from '@/data/seed';
import { downloadExcel } from '@/components/download';
import { EmptyState, Surface } from '@/components/ui';
import { DonutChart } from '@/modules/assessment/AssessmentBits';
import { SectionTitle, StatusPill, UserCell } from './shared';

const ENTITY_OPTIONS = ENTITIES.map((e) => ({ value: e.id, label: e.name }));

export default function DashboardTab({ data }) {
  const [entity, setEntity] = useState(null);
  const [q, setQ] = useState('');
  const [group, setGroup] = useState(null);
  const active = data.users.filter((u) => !u.archived && (!entity || u.entityId === entity));

  // Satu user bisa dihitung di beberapa kelompok bila punya beberapa role.
  const charts = ROLE_GROUPS.map((g) => {
    const users = active.filter((u) => u.roles.some((r) => roleType(r.type)?.group === g.key));
    const by = {};
    users.forEach((u) => (by[u.entityName] = (by[u.entityName] || 0) + 1));
    return { ...g, total: users.length, rows: Object.entries(by).map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count) };
  });

  const rows = useMemo(
    () =>
      active.filter(
        (u) =>
          (!q || `${u.name} ${u.nipp} ${u.email}`.toLowerCase().includes(q.toLowerCase())) &&
          (!group || u.roles.some((r) => roleType(r.type)?.group === group)),
      ),
    [active, q, group],
  );
  const report = () =>
    downloadExcel(
      ['Nama', 'NIPP', 'Email', 'Tipe user', 'Entitas', 'Role', 'Tipe role', 'Status'],
      rows.map((u) => [u.name, u.nipp, u.email, u.kind === 'EXTERNAL' ? 'External' : 'Internal', u.entityName, u.roles.map((r) => r.name).join('; '), u.roles.map((r) => r.typeLabel).join('; '), 'Active']),
      'laporan-user-role',
    );

  return (
    <>
      <SectionTitle
        title="Dashboard Role"
        desc="Jumlah total Super Admin, Admin, dan User di Portaverse"
        right={
          <Group spacing="sm">
            <Select placeholder="Entitas: Semua" data={ENTITY_OPTIONS} value={entity} onChange={setEntity} clearable withinPortal sx={{ width: 260, maxWidth: '100%' }} />
            <Button variant="default" leftIcon={<IconDownload size={16} />} onClick={report}>
              Download Report
            </Button>
          </Group>
        }
      />
      <SimpleGrid cols={3} spacing="lg" mb="xl" breakpoints={[{ maxWidth: 'lg', cols: 1 }]}>
        {charts.map((c) => (
          <Surface key={c.key}>
            <Text weight={700}>{c.label}</Text>
            <Text size="xs" color="dimmed" mb="md">
              {c.desc}
            </Text>
            {c.total ? <DonutChart rows={c.rows} total={c.total} centerLabel={c.label} /> : <Text size="sm" color="dimmed">Belum ada.</Text>}
          </Surface>
        ))}
      </SimpleGrid>
      <SectionTitle title="User List" desc="Daftar user aktif beserta role yang dimiliki" />
      <Surface p={0}>
        <Group p="md" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari disini" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 220 }} />
          <Select placeholder="Tipe Role: Semua" data={ROLE_GROUPS.map((g) => ({ value: g.key, label: g.label }))} value={group} onChange={setGroup} clearable withinPortal sx={{ width: 200, maxWidth: '100%' }} />
        </Group>
        {rows.length ? (
          <ScrollArea>
            <Table verticalSpacing={10} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 900, '& thead tr th': { background: '#F8FAFC' } }}>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Entitas</th>
                  <th>Modul</th>
                  <th>Nama role</th>
                  <th>Tipe role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <UserCell name={u.name} nipp={u.nipp} email={u.email} sub={u.position} />
                    </td>
                    <td>{u.entityName}</td>
                    <td>{u.roles.some((r) => r.type === 'superadmin') ? 'All Modul' : 'LMS'}</td>
                    <td>
                      <Group spacing={4}>
                        {u.roles.map((r) => (
                          <Badge key={r.id} variant="light" color="gray" sx={{ textTransform: 'none' }}>
                            {r.name}
                          </Badge>
                        ))}
                      </Group>
                    </td>
                    <td>{[...new Set(u.roles.map((r) => r.typeLabel))].join(', ')}</td>
                    <td>
                      <StatusPill status="ACTIVE" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
        ) : (
          <EmptyState title="Tidak ada user yang cocok" />
        )}
      </Surface>
    </>
  );
}
