import { Box, Button, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import {
  IconAlertTriangle,
  IconCircleCheck,
  IconClockHour4,
  IconFilePencil,
  IconFilePlus,
  IconSquarePlus,
} from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useAdminStats, useSubmissions } from '@/data/hooks';
import SubmissionTable from '@/components/SubmissionTable';
import { PageHeader, PageLoader, StatCard } from '@/components/ui';

export default function VendorHome() {
  const navigate = useNavigate();
  const vendorId = USERS.vendor.vendorId;
  const stats = useAdminStats({ vendorId });
  const subs = useSubmissions({ vendorId });

  if (stats.isLoading || subs.isLoading) return <PageLoader />;
  const s = stats.data.byStatus;
  const actionable = subs.data.filter((x) => ['DRAFT', 'REVISION'].includes(x.status));
  const inReview = subs.data.filter((x) => x.status === 'IN_REVIEW');

  return (
    <>
      <PageHeader
        title="Beranda"
        subtitle="Ajukan kursus dan kelas, lalu pantau sampai terbit"
        actions={
          <>
            <Button variant="default" leftIcon={<IconSquarePlus size={18} />} onClick={() => navigate('/vendor/ajukan/kelas')}>
              Ajukan kelas baru
            </Button>
            <Button leftIcon={<IconFilePlus size={18} />} onClick={() => navigate('/vendor/ajukan/kursus')}>
              Ajukan kursus baru
            </Button>
          </>
        }
      />

      <SimpleGrid cols={4} spacing="lg" mb={32} breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard
          label="Perlu tindakan Anda"
          value={s.DRAFT + s.REVISION}
          foot={`${s.REVISION} perlu revisi · ${s.DRAFT} draft`}
          color={s.REVISION > 0 ? 'red' : 'gray'}
          icon={<IconFilePencil size={20} />}
          onClick={() => navigate('/vendor/pengajuan?tab=aksi')}
        />
        <StatCard
          label="Menunggu review CRPU"
          value={s.IN_REVIEW}
          foot="Sedang diperiksa Admin CRPU"
          color="yellow"
          icon={<IconClockHour4 size={20} />}
          onClick={() => navigate('/vendor/pengajuan?tab=review')}
        />
        <StatCard
          label="Terbit"
          value={s.PUBLISHED}
          foot={`${stats.data.publishedCourses} kursus · ${stats.data.activeClasses} kelas di katalog`}
          color="teal"
          icon={<IconCircleCheck size={20} />}
          onClick={() => navigate('/vendor/pengajuan?tab=terbit')}
        />
        <StatCard
          label="Ditolak dan dibatalkan"
          value={s.REJECTED + s.CANCELLED}
          foot="Pengajuan ditutup"
          color="gray"
          icon={<IconAlertTriangle size={20} />}
          onClick={() => navigate('/vendor/pengajuan?tab=ditolak')}
        />
      </SimpleGrid>

      <Stack spacing={32}>
        <Box>
          <Group position="apart" mb="sm">
            <Box>
              <Text weight={700} size="lg">
                Perlu tindakan Anda
              </Text>
              <Text size="sm" color="dimmed">
                Draft yang belum dikirim dan pengajuan yang diminta revisi.
              </Text>
            </Box>
          </Group>
          <SubmissionTable
            rows={actionable}
            emptyTitle="Tidak ada yang perlu Anda tindak lanjuti"
            emptyBody="Semua pengajuan sudah dikirim. Anda akan melihat di sini bila Admin CRPU meminta revisi."
          />
        </Box>
        <Box>
          <Group position="apart" mb="sm">
            <Box>
              <Text weight={700} size="lg">
                Sedang diperiksa Admin CRPU
              </Text>
              <Text size="sm" color="dimmed">
                Anda tidak perlu melakukan apa pun sampai ada keputusan.
              </Text>
            </Box>
            <Button variant="subtle" onClick={() => navigate('/vendor/pengajuan')}>
              Lihat semua pengajuan
            </Button>
          </Group>
          <SubmissionTable rows={inReview} emptyTitle="Tidak ada pengajuan yang sedang direview" />
        </Box>
      </Stack>
    </>
  );
}
