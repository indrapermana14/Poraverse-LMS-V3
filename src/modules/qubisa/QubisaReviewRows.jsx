import { Box, Button, Group, ScrollArea, Table, Text } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { formatDateTime } from '@/data/format';
import { Surface, SectionLabel } from '@/components/ui';
import { QubisaStatusBadge, QubisaTag } from './QubisaBits';

// Pengajuan kursus/kelas Qubisa dari Vendor di Antrean Review. Disimpan terpisah
// dari pengajuan biasa, jadi ditampilkan sebagai tabel sendiri di atasnya.
export default function QubisaReviewRows({ rows }) {
  const navigate = useNavigate();
  if (!rows.length) return null;
  return (
    <Surface p={0} mb="lg">
      <Group px="lg" pt="md" spacing={8}>
        <SectionLabel mb={0}>Kursus Qubisa dari Vendor</SectionLabel>
        <QubisaTag size="xs" />
      </Group>
      <Text size="xs" color="dimmed" px="lg" mt={4}>
        Data kursus dari Qubisa tidak perlu diperiksa; cukup isian LMS, kelas, dan pembayarannya.
      </Text>
      <ScrollArea>
        <Table verticalSpacing={10} horizontalSpacing={16} sx={{ minWidth: 720 }}>
          <thead>
            <tr>
              <th>Kursus</th>
              <th>Vendor</th>
              <th>Status</th>
              <th>Dikirim</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>
                  <Text size="sm" weight={600}>
                    {r.title}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {r.type === 'CLASS' ? 'Kelas baru' : 'Kursus baru'} · {r.classCount} kelas
                  </Text>
                </td>
                <td>
                  <Text size="sm">{r.vendorName}</Text>
                  <Text size="xs" color="dimmed">
                    {r.entityName}
                  </Text>
                </td>
                <td>
                  <QubisaStatusBadge status={r.status} />
                </td>
                <td>
                  <Text size="sm">{formatDateTime(r.submittedAt)}</Text>
                </td>
                <td>
                  <Box sx={{ textAlign: 'right' }}>
                    <Button size="xs" variant={r.status === 'IN_REVIEW' ? 'filled' : 'default'} onClick={() => navigate(`/crpu/qubisa/draft/${r.id}`)}>
                      {r.status === 'IN_REVIEW' ? 'Review' : 'Lihat'}
                    </Button>
                  </Box>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
    </Surface>
  );
}
