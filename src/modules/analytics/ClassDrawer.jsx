// Detail kelas di Dashboard: daftar peserta dengan progres, nilai, LH, dan sertifikat.
import { Badge, Drawer, Group, Progress, ScrollArea, SimpleGrid, Table, Text } from '@mantine/core';
import { IconUsers } from '@tabler/icons-react';
import { useClassAnalytics } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader, StatCard } from '@/components/ui';

export default function ClassDrawer({ id, onClose }) {
  const { data, isLoading } = useClassAnalytics(id);
  return (
    <Drawer opened={!!id} onClose={onClose} position="right" size={900} padding="lg" title={<Text weight={700}>Detail kelas</Text>}>
      {isLoading || !data ? (
        <PageLoader />
      ) : (
        <ScrollArea sx={{ height: 'calc(100vh - 90px)' }} offsetScrollbars>
          <Text weight={700} size="lg">
            {data.courseTitle}
          </Text>
          <Text size="sm" color="dimmed" mb="md">
            {data.name} · {data.method} · {formatDate(data.startDate)} – {formatDate(data.endDate)} · kuota {data.quota}
          </Text>
          <SimpleGrid cols={4} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
            <StatCard label="Peserta" value={data.participants.length} color="blue" />
            <StatCard label="Selesai" value={data.participants.filter((p) => p.status === 'COMPLETED').length} color="teal" />
            <StatCard
              label="Rata-rata post-test"
              value={(() => {
                const s = data.participants.filter((p) => p.postTest !== null);
                return s.length ? Math.round(s.reduce((a, p) => a + p.postTest, 0) / s.length) : '-';
              })()}
            />
            <StatCard label="Sertifikat" value={data.participants.reduce((s, p) => s + p.certificates.length, 0)} color="yellow" />
          </SimpleGrid>
          <ScrollArea>
            <Table verticalSpacing={8} horizontalSpacing={12} fontSize="sm" highlightOnHover sx={{ minWidth: 820 }}>
              <thead>
                <tr>
                  <th>Peserta</th>
                  <th>Entitas</th>
                  <th>Status</th>
                  <th style={{ width: 150 }}>Progres</th>
                  <th>Pre</th>
                  <th>Post</th>
                  <th>LH</th>
                  <th>Eval. L1</th>
                  <th>Sertifikat</th>
                </tr>
              </thead>
              <tbody>
                {data.participants.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <Text size="sm" weight={600}>
                        {p.name}
                        {p.sample && (
                          <Badge size="xs" ml={6} color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                            contoh
                          </Badge>
                        )}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {p.nipp}
                      </Text>
                    </td>
                    <td>{p.entityName}</td>
                    <td>
                      <Badge color={p.status === 'COMPLETED' ? 'teal' : 'blue'} variant="light" sx={{ textTransform: 'none' }}>
                        {p.status === 'COMPLETED' ? 'Selesai' : p.status === 'PENDING_APPROVAL' ? 'Menunggu' : 'Berjalan'}
                      </Badge>
                    </td>
                    <td>
                      <Group spacing={6} noWrap>
                        <Progress value={p.progress} size="sm" sx={{ flex: 1, flexGrow: '1 !important' }} color={p.progress === 100 ? 'teal' : 'blue'} />
                        <Text size="xs">{p.progress}%</Text>
                      </Group>
                    </td>
                    <td>{p.preTest ?? '-'}</td>
                    <td>
                      {p.postTest ?? '-'}
                      {p.passed !== null && (
                        <Text size="xs" color={p.passed ? 'teal' : 'red'}>
                          {p.passed ? 'lulus' : 'belum lulus'}
                        </Text>
                      )}
                    </td>
                    <td>{p.learningHours}</td>
                    <td>{p.rating ?? '-'}</td>
                    <td>{p.certificateLabels.join(', ') || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
          {!data.participants.length && <EmptyState icon={<IconUsers size={26} />} title="Belum ada peserta" body="Kelas ini belum memiliki peserta." />}
        </ScrollArea>
      )}
    </Drawer>
  );
}
