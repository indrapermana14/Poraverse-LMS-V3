import { useState } from 'react';
import { Box, Button, Group, TextInput } from '@mantine/core';
import { IconFilePlus, IconSearch } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useCourseRequests, useSubmissions } from '@/data/hooks';
import AdminRequests from '../components/AdminRequests';
import SubmissionTable from '@/components/SubmissionTable';
import { PageHeader, PageLoader, SegmentTabs } from '@/components/ui';

const TABS = [
  { value: 'semua', label: 'Semua', match: () => true },
  { value: 'aksi', label: 'Perlu tindakan', match: (s) => ['DRAFT', 'REVISION'].includes(s.status) },
  { value: 'review', label: 'Menunggu review', match: (s) => s.status === 'IN_REVIEW' },
  { value: 'terbit', label: 'Terbit', match: (s) => s.status === 'PUBLISHED' },
  { value: 'ditolak', label: 'Ditolak dan dibatalkan', match: (s) => ['REJECTED', 'CANCELLED'].includes(s.status) },
];

export default function SubmissionList() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  // Permintaan Admin yang belum jadi pengajuan: belum dijawab atau ditolak langsung.
  const requests = (useCourseRequests().data || []).filter((r) => !r.submissionId && ['SENT', 'DECLINED'].includes(r.stage));
  const requestsIn = (t) => requests.filter((r) => t === 'semua' || (t === 'aksi' && r.stage === 'SENT') || (t === 'ditolak' && r.stage === 'DECLINED'));
  const { data, isLoading } = useSubmissions({ vendorId: USERS.vendor.vendorId });
  const tab = TABS.find((t) => t.value === params.get('tab')) || TABS[0];

  if (isLoading) return <PageLoader />;
  const rows = data
    .filter(tab.match)
    .filter((s) => !q || `${s.title} ${s.id}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader
        title="Pengajuan Saya"
        subtitle="Setiap pengajuan menunjukkan tahapnya, menunggu siapa, dan langkah berikutnya"
        actions={
          <Button leftIcon={<IconFilePlus size={18} />} onClick={() => navigate('/vendor/ajukan/kursus')}>
            Ajukan kursus baru
          </Button>
        }
      />
      <Box mb="lg">
        <SegmentTabs
          value={tab.value}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length + requestsIn(t.value).length }))}
        />
      </Box>
      <Group mb="md">
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari nama kursus atau nomor pengajuan"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 380, maxWidth: '100%' }}
        />
      </Group>
      <AdminRequests rows={requestsIn(tab.value).filter((r) => !q || r.title.toLowerCase().includes(q.toLowerCase()))} />
      <SubmissionTable rows={rows} emptyTitle="Tidak ada pengajuan di tab ini" />
    </>
  );
}
