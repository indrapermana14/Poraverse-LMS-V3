import { Box, Button, Group, SimpleGrid, Text } from '@mantine/core';
import { IconClockHour4, IconRotate, IconUserCheck, IconWallet } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAdminStats, useSubmissions } from '@/data/hooks';
import SubmissionTable from '@/components/SubmissionTable';
import { PageHeader, PageLoader, StatCard } from '@/components/ui';

export default function CrpuHome() {
  const navigate = useNavigate();
  const stats = useAdminStats();
  const subs = useSubmissions();
  if (stats.isLoading || subs.isLoading) return <PageLoader />;
  const s = stats.data.byStatus;
  const queue = subs.data
    .filter((x) => x.status === 'IN_REVIEW')
    .sort((a, b) => (a.submittedAt || '').localeCompare(b.submittedAt || ''));

  return (
    <>
      <PageHeader title="Beranda" subtitle="Periksa pengajuan dan persetujuan yang menunggu Anda" />
      <SimpleGrid cols={4} spacing="lg" mb={32} breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard
          label="Menunggu review Anda"
          value={s.IN_REVIEW}
          foot="Pengajuan kursus dan kelas"
          color={s.IN_REVIEW ? 'yellow' : 'gray'}
          icon={<IconClockHour4 size={20} />}
          onClick={() => navigate('/crpu/review')}
        />
        <StatCard
          label="Sedang direvisi Vendor"
          value={s.REVISION}
          foot="Menunggu dikirim ulang"
          color="blue"
          icon={<IconRotate size={20} />}
          onClick={() => navigate('/crpu/review?tab=revisi')}
        />
        <StatCard
          label="Pendaftaran peserta"
          value={stats.data.pendingParticipants}
          foot="Menunggu persetujuan"
          color={stats.data.pendingParticipants ? 'red' : 'gray'}
          icon={<IconUserCheck size={20} />}
          onClick={() => navigate('/crpu/persetujuan')}
        />
        <StatCard
          label="Permintaan top up"
          value={stats.data.pendingTopups}
          foot="Wallet peserta"
          color={stats.data.pendingTopups ? 'red' : 'gray'}
          icon={<IconWallet size={20} />}
          onClick={() => navigate('/crpu/persetujuan')}
        />
      </SimpleGrid>
      <Group position="apart" mb="sm">
        <Box>
          <Text weight={700} size="lg">
            Antrean review
          </Text>
          <Text size="sm" color="dimmed">
            Yang paling lama menunggu ada di atas.
          </Text>
        </Box>
        <Button variant="subtle" onClick={() => navigate('/crpu/review')}>
          Buka antrean
        </Button>
      </Group>
      <SubmissionTable
        rows={queue}
        mode="crpu"
        emptyTitle="Antrean kosong"
        emptyBody="Tidak ada pengajuan yang menunggu keputusan Anda."
      />
    </>
  );
}
