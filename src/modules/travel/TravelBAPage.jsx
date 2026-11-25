// Berita Acara Perjalanan Dinas satu kelas, siap cetak.
import { Box, Button, Container, Group, Table, Text } from '@mantine/core';
import { IconPrinter } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { useTravelBA } from '@/data/hooks';
import { formatDate, formatDateRange } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';

export default function TravelBAPage() {
  const { id } = useParams();
  const { data: d, isLoading } = useTravelBA(id);
  if (isLoading) return <PageLoader />;
  if (!d?.rows.length) return <EmptyState title="Berita acara tidak ditemukan" body="Berita acara belum dibuat, atau Anda bukan Admin atau Vendor kelas ini." />;
  const r = d.rows[0];
  return (
    <Box sx={{ background: '#EEF2F6', minHeight: '100vh', padding: '24px 0', '@media print': { background: '#fff', padding: 0, minHeight: 0 } }}>
      <Container size={1040} sx={{ '@media print': { padding: 0 } }}>
        <Group position="right" mb="md" sx={{ '@media print': { display: 'none' } }}>
          <Button leftIcon={<IconPrinter size={16} />} onClick={() => window.print()}>
            Cetak atau simpan PDF
          </Button>
        </Group>
        <Box sx={{ background: '#fff', padding: '48px 56px', borderRadius: 8, '@media (max-width: 600px)': { padding: '28px 20px' }, '@media print': { padding: '24px 0' } }}>
          <Text align="center" weight={700} sx={{ letterSpacing: 1 }}>
            PELINDO CORPORATE UNIVERSITY
          </Text>
          <Text align="center" weight={800} sx={{ fontSize: 22, marginTop: 20 }}>
            BERITA ACARA PERJALANAN DINAS
          </Text>
          <Text align="center" size="sm" mb="xl">
            Nomor: {d.number}
          </Text>
          <Text size="sm" mb="md">
            Peserta berikut melakukan perjalanan dinas untuk mengikuti {r.courseTitle} ({r.className}) yang diselenggarakan {r.organizer} di {r.location?.includes(r.to) ? r.location : [r.location, r.to].filter(Boolean).join(', ')}, {formatDateRange(r.startDate, r.endDate, r.noEndDate)}.
          </Text>
          <Box sx={{ overflowX: 'auto' }}>
            <Table fontSize="xs" withBorder withColumnBorders sx={{ minWidth: 760, '&&&& td, &&&& th': { minWidth: '0 !important' }, '@media print': { minWidth: 0, '& td, & th': { padding: '5px 6px !important' }, '& tr': { breakInside: 'avoid' } } }}>
              <thead>
                <tr>
                  {['Nama', 'NIPP', 'Unit kerja', 'Dari', 'Nomor surat', 'Berangkat', 'Kembali', 'Diizinkan'].map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {d.rows.map((x) => (
                  <tr key={x.id}>
                    {[x.person.name, x.person.nipp, x.person.org, x.from || 'Belum diketahui', x.letter.number, formatDate(x.letter.depart), formatDate(x.letter.back), x.decidedBy].map((v, n) => (
                      <td key={n} style={{ whiteSpace: n > 3 && n < 7 ? 'nowrap' : undefined }}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </Table>
          </Box>
          <Text size="sm" mt="lg">
            Jumlah peserta: <b>{d.rows.length}</b>
          </Text>
          <Group position="apart" align="flex-start" mt={32}>
            <Text size="sm">
              Dibuat oleh <b>{d.by || 'Admin Corpu'}</b>, {formatDate(d.at)}
            </Text>
            <Text size="sm">
              Tanda tangan: <b>menunggu integrasi PEO</b>
            </Text>
          </Group>
          <Text size="xs" color="dimmed" mt={32}>
            Dokumen prototype.
          </Text>
        </Box>
      </Container>
    </Box>
  );
}
