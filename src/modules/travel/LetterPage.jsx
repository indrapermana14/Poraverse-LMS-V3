// Surat Perjalanan Dinas (SPPD) satu halaman, siap cetak.
import { Box, Button, Container, Group, Table, Text } from '@mantine/core';
import { IconPrinter } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useParams } from 'react-router-dom';
import { useLetter } from '@/data/hooks';
import { entityName } from '@/data/rules';
import { BED_TYPES, TRAVEL_COST } from '@/data/travelData';
import { formatDate, formatDateRange } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';

export default function LetterPage() {
  const { id } = useParams();
  const { data: r, isLoading } = useLetter(id);
  if (isLoading) return <PageLoader />;
  if (!r) return <EmptyState title="Surat tidak ditemukan" body="Surat belum dibuat, atau Anda tidak berhak melihatnya. Buka dari akun peserta, atasan, Admin, atau Vendor kelas ini." />;
  const l = r.letter;
  const rows = [
    ['Nama', r.person.name],
    ['NIPP', r.person.nipp],
    ['Unit kerja', r.person.org],
    ['Perusahaan', entityName(r.person.entityId)],
    ['Keperluan', l.purpose],
    ['Kursus dan kelas', `${r.courseTitle} · ${r.className}`],
    ['Penyelenggara', r.organizer],
    ['Tempat', r.location?.includes(r.to) ? r.location : [r.location, r.to].filter(Boolean).join(', ')],
    ['Jadwal kelas', formatDateRange(r.startDate, r.endDate, r.noEndDate)],
    ['Berangkat dari', r.from || 'Belum diketahui'],
    ['Tujuan', r.to],
    ['Tanggal berangkat', formatDate(l.depart)],
    ['Tanggal kembali', formatDate(l.back)],
    ['Lama perjalanan', `${dayjs(l.back).diff(dayjs(l.depart), 'day') + 1} hari`],
    ['Beban biaya', l.cost === 'uko' ? `${TRAVEL_COST.uko}: ${l.costOwner}` : TRAVEL_COST.uks],
  ];
  const t = r.trip;
  const legText = (x) => [formatDate(x.date), x.time, x.mode, x.name].filter(Boolean).join(' · ');
  if (t?.transport) rows.push(['Transportasi berangkat', legText(t.go)], ['Transportasi pulang', legText(t.back)]);
  if (t?.hotel) rows.push(['Hotel', [t.hotelName, BED_TYPES[t.bed], r.mateName && `sekamar dengan ${r.mateName}`].filter(Boolean).join(' · ')], ['Menginap', `${formatDate(t.checkin)} sampai ${formatDate(t.checkout)}`]);
  if (t?.agent) rows.push(['Travel agent', t.agent]);
  return (
    <Box sx={{ background: '#EEF2F6', minHeight: '100vh', padding: '24px 0', '@media print': { background: '#fff', padding: 0, minHeight: 0 } }}>
      <Container size={860}>
        <Group position="right" mb="md" sx={{ '@media print': { display: 'none' } }}>
          <Button leftIcon={<IconPrinter size={16} />} onClick={() => window.print()}>
            Cetak atau simpan PDF
          </Button>
        </Group>
        <Box sx={{ background: '#fff', padding: '48px 56px', borderRadius: 8, boxShadow: '0 2px 16px rgba(16,24,40,.08)', '@media (max-width: 600px)': { padding: '28px 20px' }, '@media print': { boxShadow: 'none', padding: '8px 16px 0' } }}>
          <Text align="center" weight={700} sx={{ letterSpacing: 1 }}>
            PELINDO CORPORATE UNIVERSITY
          </Text>
          <Text align="center" weight={800} sx={{ fontSize: 22, marginTop: 20 }}>
            SURAT PERJALANAN DINAS
          </Text>
          <Text align="center" size="sm" mb="xl">
            Nomor: {l.number}
          </Text>
          <Text size="sm" mb="md">
            Dengan ini pegawai berikut ditugaskan melakukan perjalanan dinas untuk mengikuti pelatihan:
          </Text>
          <Table fontSize="sm" verticalSpacing={6} sx={{ '@media print': { '& td': { padding: '2px 10px !important' } }, '& td': { border: '0 !important' }, '& td:first-of-type': { width: 190, color: '#667085' } }}>
            <tbody>
              {rows.map(([k, v]) => (
                <tr key={k}>
                  <td>{k}</td>
                  <td>
                    <b>{v || '-'}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Group position="apart" align="flex-start" mt={40}>
            <Box>
              <Text size="xs" color="dimmed">
                Diizinkan atasan
              </Text>
              <Text weight={700}>{r.decidedBy}</Text>
              <Text size="xs" color="dimmed">
                {formatDate(r.decidedAt)} melalui Portaverse Learning
              </Text>
            </Box>
            <Box>
              <Text size="xs" color="dimmed">
                Diterbitkan oleh
              </Text>
              <Text weight={700}>{l.issuedBy || 'Admin Corpu'}</Text>
              {l.preparedBy && (
                <Text size="xs" color="dimmed">
                  Disiapkan {l.preparedBy}
                </Text>
              )}
              <Text size="xs" color="dimmed">
                {formatDate(l.issuedAt)}
              </Text>
            </Box>
          </Group>
          <Text size="sm" mt={32}>
            Tanda tangan: <b>menunggu integrasi PEO</b>
          </Text>
          <Text size="xs" color="dimmed" mt={24}>
            Dokumen prototype.{r.sent ? ` Pelindo Travel: menunggu integrasi (antrean ${formatDate(r.sent.at)}).` : ''}
          </Text>
        </Box>
      </Container>
    </Box>
  );
}
