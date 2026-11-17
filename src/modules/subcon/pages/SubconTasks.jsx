import { Box, SimpleGrid, Text } from '@mantine/core';
import { IconCircleCheck, IconClockHour4, IconFilePencil, IconHourglassEmpty } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useContentClasses } from '@/data/hooks';
import { PageHeader, PageLoader, SegmentTabs, StatCard } from '@/components/ui';
import ContentTable from '@/modules/content/ContentTable';

const TABS = [
  { value: 'aktif', label: 'Perlu dikerjakan', match: (k) => ['NOT_STARTED', 'IN_PROGRESS'].includes(k.contentStatus) },
  { value: 'vendor', label: 'Menunggu Vendor', match: (k) => k.contentStatus === 'WAITING_VENDOR' },
  { value: 'siap', label: 'Materi siap', match: (k) => k.contentStatus === 'READY' },
];

export default function SubconTasks() {
  const [params, setParams] = useSearchParams();
  const { data, isLoading } = useContentClasses({ subconId: USERS.subcon.subconId });
  const tab = TABS.find((t) => t.value === params.get('tab')) || TABS[0];
  if (isLoading) return <PageLoader />;
  const count = (s) => data.filter((k) => k.contentStatus === s).length;

  return (
    <>
      <PageHeader title="Tugas Saya" subtitle="Kelas yang ditugaskan Vendor kepada Anda untuk disusun materinya" />
      <SimpleGrid cols={4} spacing="lg" mb={28} breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard
          label="Belum mulai"
          value={count('NOT_STARTED')}
          foot="Belum ada materi"
          color={count('NOT_STARTED') ? 'red' : 'gray'}
          icon={<IconHourglassEmpty size={20} />}
          onClick={() => setParams({ tab: 'aktif' })}
        />
        <StatCard
          label="Sedang disusun"
          value={count('IN_PROGRESS')}
          foot="Lengkapi lalu kirim ke Vendor"
          color="blue"
          icon={<IconFilePencil size={20} />}
          onClick={() => setParams({ tab: 'aktif' })}
        />
        <StatCard
          label="Menunggu Vendor"
          value={count('WAITING_VENDOR')}
          foot="Vendor sedang memeriksa"
          color="yellow"
          icon={<IconClockHour4 size={20} />}
          onClick={() => setParams({ tab: 'vendor' })}
        />
        <StatCard
          label="Materi siap"
          value={count('READY')}
          foot="Dipakai peserta"
          color="teal"
          icon={<IconCircleCheck size={20} />}
          onClick={() => setParams({ tab: 'siap' })}
        />
      </SimpleGrid>
      <Box mb="lg">
        <SegmentTabs
          value={tab.value}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length }))}
        />
      </Box>
      <ContentTable
        rows={data.filter(tab.match)}
        role="subcon"
        emptyTitle={tab.value === 'aktif' ? 'Tidak ada materi yang perlu dikerjakan' : 'Tidak ada kelas di tab ini'}
        emptyBody={tab.value === 'aktif' ? 'Kelas baru akan muncul di sini setelah Vendor menugaskan Anda dan kursusnya terbit.' : undefined}
      />
      <Text size="xs" color="dimmed" mt="sm">
        Tenggat mengikuti tanggal mulai kelas. Yang paling dekat tenggatnya ada di atas.
      </Text>
    </>
  );
}
