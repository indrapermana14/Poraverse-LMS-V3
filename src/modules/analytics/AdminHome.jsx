// Halaman pertama Admin Corpu dan Vendor (Fase 3, catatan user no. 13):
// Dashboard (dulu Learning Analytics) menggantikan beranda. Isi beranda lama dipindah menjadi
// baris "Perlu tindakan" di atas Analytics, supaya pekerjaan yang menunggu
// tetap terlihat.
import { Box, Button, Group, SimpleGrid, Text, UnstyledButton } from '@mantine/core';
import { IconChevronRight, IconFilePlus, IconSquarePlus } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useAdminStats, useContentClasses, useCourseRequests, useScope, useSubmissions } from '@/data/hooks';
import DashboardPage from './DashboardPage';
import { FREEZE_HINT, useCanStartNew } from '@/components/VendorAccess';

const TONE = {
  red: { bg: '#FEF3F2', ink: '#B42318' },
  yellow: { bg: '#FFFAEB', ink: '#B54708' },
  blue: { bg: '#EFF8FF', ink: '#175CD3' },
  gray: { bg: '#F2F4F7', ink: '#475467' },
};

function ActionItem({ label, value, hint, tone, to }) {
  const navigate = useNavigate();
  const t = TONE[value ? tone : 'gray'];
  return (
    <UnstyledButton
      onClick={() => navigate(to)}
      sx={{ display: 'block', width: '100%', padding: '12px 14px', borderRadius: 12, background: t.bg, '&:hover': { filter: 'brightness(0.97)' } }}
    >
      <Group position="apart" noWrap>
        <Box sx={{ minWidth: 0 }}>
          <Text size="xs" weight={600} sx={{ color: t.ink }}>
            {label}
          </Text>
          <Text weight={800} sx={{ fontSize: 22, lineHeight: 1.2, color: '#101828' }}>
            {value}
          </Text>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {hint}
          </Text>
        </Box>
        <IconChevronRight size={18} color={t.ink} />
      </Group>
    </UnstyledButton>
  );
}

function CrpuActions() {
  const stats = useAdminStats();
  if (stats.isLoading || !stats.data) return null;
  const s = stats.data;
  const items = [
    { label: 'Menunggu review Anda', value: s.byStatus.IN_REVIEW, hint: 'Pengajuan kursus dan kelas', tone: 'yellow', to: '/crpu/review' },
    { label: 'Sedang direvisi Vendor', value: s.byStatus.REVISION, hint: 'Menunggu dikirim ulang', tone: 'blue', to: '/crpu/review?tab=revisi' },
    { label: 'Pendaftaran peserta', value: s.pendingParticipants, hint: 'Menunggu persetujuan', tone: 'red', to: '/crpu/persetujuan' },
    { label: 'Top up wallet', value: s.pendingTopups, hint: 'Permintaan peserta', tone: 'red', to: '/crpu/persetujuan' },
    { label: 'Pembayaran wallet', value: s.pendingWalletPayments ?? 0, hint: 'Kelas menunggu persetujuan bayar', tone: 'red', to: '/crpu/persetujuan' },
    { label: 'Video singkat', value: s.pendingVideos ?? 0, hint: 'Menunggu persetujuan Anda', tone: 'red', to: '/crpu/video-singkat?status=menunggu' },
  ];
  return <Actions items={items} />;
}

function VendorActions() {
  const navigate = useNavigate();
  const subs = useSubmissions();
  const content = useContentClasses();
  const requests = useCourseRequests();
  const canStartNew = useCanStartNew();
  if (subs.isLoading || content.isLoading || requests.isLoading) return null;
  const list = subs.data || [];
  const items = [
    { label: 'Permintaan kursus masuk', value: (requests.data || []).filter((r) => r.stage === 'SENT').length, hint: 'Dari Admin Corpu, perlu dijawab', tone: 'red', to: '/vendor/tugas?jenis=permintaan' },
    { label: 'Perlu tindakan Anda', value: list.filter((x) => ['DRAFT', 'REVISION'].includes(x.status)).length, hint: 'Draft dan pengajuan yang perlu direvisi', tone: 'red', to: '/vendor/pengajuan?tab=aksi' },
    { label: 'Menunggu review Admin Corpu', value: list.filter((x) => x.status === 'IN_REVIEW').length, hint: 'Sudah dikirim', tone: 'yellow', to: '/vendor/pengajuan?tab=review' },
    { label: 'Materi perlu dikonfirmasi', value: (content.data || []).filter((k) => k.contentStatus === 'WAITING_VENDOR').length, hint: 'Dikirim Subcon', tone: 'blue', to: '/vendor/tugas?jenis=review' },
    { label: 'Materi yang Anda kerjakan', value: (content.data || []).filter((k) => !k.subconId && k.contentStatus !== 'READY').length, hint: 'Kerjakan sendiri, tanpa Subcon', tone: 'blue', to: '/vendor/tugas?jenis=sendiri' },
  ];
  return (
    <Actions
      items={items}
      right={
        <Group spacing="sm">
          <Button size="xs" variant="default" disabled={!canStartNew} title={!canStartNew ? FREEZE_HINT : undefined} leftIcon={<IconSquarePlus size={16} />} onClick={() => navigate('/vendor/kursus')}>
            Ajukan kelas baru
          </Button>
          <Button size="xs" disabled={!canStartNew} title={!canStartNew ? FREEZE_HINT : undefined} leftIcon={<IconFilePlus size={16} />} onClick={() => navigate('/vendor/ajukan/kursus')}>
            Ajukan kursus baru
          </Button>
        </Group>
      }
    />
  );
}

function Actions({ items, right }) {
  const waiting = items.reduce((s, i) => s + (i.value || 0), 0);
  return (
    <Box mb="xl">
      <Group position="apart" mb="sm">
        <Box>
          <Text weight={700}>Perlu tindakan</Text>
          <Text size="sm" color="dimmed">
            {waiting ? `${waiting} hal menunggu Anda` : 'Tidak ada yang menunggu Anda saat ini'}
          </Text>
        </Box>
        {right}
      </Group>
      <SimpleGrid cols={items.length} spacing="sm" breakpoints={[{ maxWidth: 1440, cols: 3 }, { maxWidth: 'sm', cols: 1 }]}>
        {items.map((i) => (
          <ActionItem key={i.label} {...i} />
        ))}
      </SimpleGrid>
    </Box>
  );
}

export default function AdminHome() {
  const scope = useScope();
  // Baris "Perlu tindakan" tepat di bawah judul halaman Analytics.
  return <DashboardPage top={scope.kind === 'vendor' ? <VendorActions /> : <CrpuActions />} />;
}
