// Detail kelas di Dashboard: daftar peserta dengan progres, nilai, LH, dan sertifikat.
import { useEffect, useRef, useState } from 'react';
import { Badge, Box, Drawer, Group, Pagination, Progress, SimpleGrid, Table, Text } from '@mantine/core';
import { IconUsers } from '@tabler/icons-react';
import { useClassAnalytics } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader, StatCard } from '@/components/ui';

export default function ClassDrawer({ id, onClose }) {
  const { data, isLoading } = useClassAnalytics(id);
  const [page, setPage] = useState(1);
  const box = useRef(null);
  useEffect(() => setPage(1), [id]);
  const PAGE = 20;
  const all = data?.participants || [];
  const pages = Math.max(1, Math.ceil(all.length / PAGE));
  return (
    <Drawer opened={!!id} onClose={onClose} position="right" size="min(900px, 100vw)" padding="lg" title={<Text weight={700}>Detail kelas</Text>}>
      {isLoading || !data ? (
        <PageLoader />
      ) : (
        // Judul dan kartu tetap; hanya tabel peserta yang tergulir.
        <Box sx={{ height: 'calc(100vh - 90px)', display: 'flex', flexDirection: 'column' }}>
          <Text weight={700} size="lg">
            {data.courseTitle}
          </Text>
          <Text size="sm" color="dimmed" mb="md">
            {data.name} · {data.method} · {formatDate(data.startDate)} – {formatDate(data.endDate)} · kuota {data.quota}
          </Text>
          <SimpleGrid cols={4} spacing="sm" mb="md" sx={{ flexShrink: 0 }} breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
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
          <Box ref={box} sx={{ flex: 1, minHeight: 0, overflow: 'auto', border: '1px solid #EEF1F4', borderRadius: 10 }}>
            <Table verticalSpacing={8} horizontalSpacing={12} fontSize="sm" highlightOnHover sx={{ minWidth: 820, '& thead th': { position: 'sticky', top: 0, zIndex: 1, background: '#F8FAFC' } }}>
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
                {all.slice((page - 1) * PAGE, page * PAGE).map((p) => (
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
            {!data.participants.length && <EmptyState icon={<IconUsers size={26} />} title="Belum ada peserta" body="Kelas ini belum memiliki peserta." />}
          </Box>
          {all.length > PAGE && (
            <Group position="apart" mt="sm" sx={{ flexShrink: 0 }}>
              <Text size="sm" color="dimmed">
                {(page - 1) * PAGE + 1}–{Math.min(page * PAGE, all.length)} dari {all.length.toLocaleString('id-ID')} peserta
              </Text>
              <Pagination
                page={page}
                onChange={(n) => {
                  setPage(n);
                  if (box.current) box.current.scrollTop = 0;
                }}
                total={pages}
                size="sm"
              />
            </Group>
          )}
        </Box>
      )}
    </Drawer>
  );
}
