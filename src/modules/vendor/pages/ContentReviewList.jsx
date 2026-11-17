import { Box } from '@mantine/core';
import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useContentClasses } from '@/data/hooks';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';
import { PageHeader, PageLoader, SegmentTabs } from '@/components/ui';
import ContentTable from '@/modules/content/ContentTable';

const TABS = [
  { value: 'menunggu', label: 'Menunggu konfirmasi', match: (k) => k.contentStatus === 'WAITING_VENDOR' },
  {
    value: 'tanpa',
    label: 'Tanpa Subcon',
    match: (k) => !k.subconId && k.contentStatus !== 'READY',
  },
  {
    value: 'disusun',
    label: 'Sedang disusun Subcon',
    match: (k) => !!k.subconId && ['NOT_STARTED', 'IN_PROGRESS'].includes(k.contentStatus),
  },
  { value: 'siap', label: 'Materi siap', match: (k) => k.contentStatus === 'READY' },
];

export default function ContentReviewList({ role = 'vendor' }) {
  const [params, setParams] = useSearchParams();
  const { data, isLoading } = useContentClasses();
  const [entity, setEntity] = useState('all');
  const tab = TABS.find((t) => t.value === params.get('tab')) || TABS[0];
  if (isLoading) return <PageLoader />;
  const admin = role === 'admin';
  const scoped = data.filter((k) => matchesEntity(entity, k.course.entityId));

  return (
    <>
      <PageHeader
        title={admin ? 'Materi Kelas' : 'Review Materi'}
        subtitle={
          admin
            ? 'Status materi semua kelas dalam cakupan Anda; buka untuk mengubah atau mengonfirmasi'
            : 'Periksa materi dari Subcon, ubah langsung bila perlu, lalu konfirmasi'
        }
        actions={admin ? <EntityFilter value={entity} onChange={setEntity} /> : null}
      />
      <Box mb="lg">
        <SegmentTabs
          value={tab.value}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          items={TABS.map((t) => ({ value: t.value, label: t.label, count: scoped.filter(t.match).length }))}
        />
      </Box>
      <ContentTable
        rows={scoped.filter(tab.match)}
        role={role}
        emptyTitle={tab.value === 'menunggu' ? 'Tidak ada materi yang menunggu konfirmasi' : 'Tidak ada kelas di tab ini'}
        emptyBody={
          tab.value === 'menunggu' ? 'Materi yang dikirim Subcon akan muncul di sini.' : undefined
        }
      />
    </>
  );
}
