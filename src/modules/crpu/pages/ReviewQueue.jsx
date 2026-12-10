import { useState } from 'react';
import { Box, Button, Group, Select, Text, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useSearchParams } from 'react-router-dom';
import { useSubmissions } from '@/data/hooks';
import { SUBMISSION_TYPES } from '@/data/rules';
import PeriodPicker from '@/components/PeriodPicker';
import SubmissionTable from '@/components/SubmissionTable';
import { PageHeader, PageLoader, SegmentTabs } from '@/components/ui';
import { useQubisaReviews } from '@/data/qubisaHooks';
import QubisaReviewRows from '@/modules/qubisa/QubisaReviewRows';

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
  // Catatan user 2026-12-09: filter jenis pengajuan dan periode. Periode memakai
  // tanggal pengajuan dikirim (pilihan user), yang tampil di kolom Dikirim.
  const [type, setType] = useState(null);
  const [range, setRange] = useState([null, null]);
  const { data, isLoading } = useSubmissions();
  const { data: qubisa = [] } = useQubisaReviews();
  const tab = TABS.find((t) => t.value === params.get('tab')) || TABS[0];
  if (isLoading) return <PageLoader />;

  const inTab = data.filter(tab.match);
  const rows = inTab
    .filter((s) => !q || `${s.title} ${s.id} ${s.vendorName}`.toLowerCase().includes(q.toLowerCase()))
    .filter((s) => !type || s.type === type)
    .filter((s) => !range[0] || (s.submittedAt && !dayjs(s.submittedAt).isBefore(range[0], 'day') && !dayjs(s.submittedAt).isAfter(range[1], 'day')))
    .sort((a, b) =>
      tab.value === 'menunggu' ? (a.submittedAt || '').localeCompare(b.submittedAt || '') : b.updatedAt.localeCompare(a.updatedAt),
    );
  const filtered = !!(q || type || range[0]);
  const reset = () => {
    setQ('');
    setType(null);
    setRange([null, null]);
  };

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
          items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length + qubisa.filter(t.match).length }))}
        />
      </Box>
      <Group mb="md" spacing="sm">
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari kursus, nomor pengajuan, atau vendor"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 380, maxWidth: '100%' }}
        />
        <Select
          aria-label="Jenis pengajuan"
          placeholder="Semua pengajuan"
          data={Object.entries(SUBMISSION_TYPES).map(([value, label]) => ({ value, label }))}
          value={type}
          onChange={setType}
          clearable
          withinPortal
          sx={{ width: 190, '@media (max-width: 576px)': { width: '100%' } }}
        />
        <PeriodPicker aria-label="Periode tanggal dikirim" placeholder="Semua tanggal dikirim" value={range} onChange={setRange} clearable sx={{ width: 250, '@media (max-width: 576px)': { width: '100%' } }} />
        {filtered && (
          <Button variant="subtle" onClick={reset}>
            Hapus filter
          </Button>
        )}
      </Group>
      {filtered && (
        <Text size="sm" color="dimmed" mb="sm">
          Menampilkan {rows.length} dari {inTab.length} pengajuan di tab ini
        </Text>
      )}
      <QubisaReviewRows rows={qubisa.filter(tab.match).filter((r) => !q || `${r.title} ${r.vendorName}`.toLowerCase().includes(q.toLowerCase()))} />
      <SubmissionTable
        rows={rows}
        mode="crpu"
        emptyTitle={filtered && inTab.length ? 'Tidak ada pengajuan yang cocok' : tab.value === 'menunggu' ? 'Antrean kosong' : 'Tidak ada pengajuan di tab ini'}
        emptyBody={filtered && inTab.length ? 'Coba ubah kata kunci, jenis pengajuan, atau periode tanggal dikirimnya.' : undefined}
      />
    </>
  );
}
