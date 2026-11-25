import { useState } from 'react';
import { Box, Group, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { useSubmissions } from '@/data/hooks';
import SubmissionTable from '@/components/SubmissionTable';
import { PageHeader, PageLoader, SegmentTabs } from '@/components/ui';

// Admin CRPU tidak melihat draft Vendor; draft belum dikirim.
const TABS = [
  { value: 'menunggu', label: 'Menunggu review', match: (s) => s.status === 'IN_REVIEW' },
  { value: 'revisi', label: 'Di Vendor (revisi)', match: (s) => s.status === 'REVISION' },
  { value: 'terbit', label: 'Terbit', match: (s) => s.status === 'PUBLISHED' },
  { value: 'ditolak', label: 'Ditolak dan dibatalkan', match: (s) => ['REJECTED', 'CANCELLED'].includes(s.status) },
];

export default function ReviewQueue() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const { data, isLoading } = useSubmissions();
  const tab = TABS.find((t) => t.value === params.get('tab')) || TABS[0];
  if (isLoading) return <PageLoader />;

  const rows = data
    .filter(tab.match)
    .filter((s) => !q || `${s.title} ${s.id} ${s.vendorName}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) =>
      tab.value === 'menunggu' ? (a.submittedAt || '').localeCompare(b.submittedAt || '') : b.updatedAt.localeCompare(a.updatedAt),
    );

  return (
    <>
      <PageHeader
        title="Antrean Review"
        subtitle="Periksa, beri catatan per bagian, lalu terbitkan dalam satu layar"
      />
      <Box mb="lg">
        <SegmentTabs
          value={tab.value}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length }))}
        />
      </Box>
      <Group mb="md">
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari kursus, nomor pengajuan, atau vendor"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 380, maxWidth: '100%' }}
        />
      </Group>
      <SubmissionTable
        rows={rows}
        mode="crpu"
        emptyTitle={tab.value === 'menunggu' ? 'Antrean kosong' : 'Tidak ada pengajuan di tab ini'}
      />
    </>
  );
}
