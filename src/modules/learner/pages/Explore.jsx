// Jelajah (catatan user 2026-11-18): "Kursus Saya" masuk ke sini, dipilih lewat
// dropdown "Tampilkan". Tautan "Lihat semua" dari beranda membawa kategori,
// urutan, sertifikat, atau daftar pilihan lewat parameter URL.
import { useState } from 'react';
import { Box, Container, Group, Select, SimpleGrid, Text } from '@mantine/core';
import { useSearchParams } from 'react-router-dom';
import { useHomeCatalog, useLearnerCourses, useMyEnrollments } from '@/data/hooks';
import { EmptyState, PageLoader } from '@/components/ui';
import CourseExplorer from '../components/CourseExplorer';
import { CURATED_TABS, curatedLabel, enrollmentStatusByCourse, rowBadge } from '../components/CuratedCourses';
import { MyCourseCard } from '../components/HomeRows';
import { CourseCard } from '../components/LearnerUI';

const MY_STATUS = [
  { value: 'ONGOING', label: 'Sedang berjalan' },
  { value: 'PENDING_APPROVAL', label: 'Menunggu persetujuan' },
  { value: 'PENDING_TRAVEL', label: 'Menunggu izin atasan' },
  { value: 'COMPLETED', label: 'Selesai' },
];

export default function Explore() {
  const [params, setParams] = useSearchParams();
  const { data, isLoading } = useLearnerCourses();
  const enr = useMyEnrollments();
  const catalog = useHomeCatalog();
  const [myStatus, setMyStatus] = useState(null);
  if (isLoading || enr.isLoading || catalog.isLoading) return <PageLoader />;

  const pilihan = params.get('pilihan');
  const view = params.get('saya') ? 'mine' : pilihan ? `pilihan:${pilihan}` : 'all';
  const setView = (v) => {
    if (v === 'mine') setParams({ saya: '1' });
    else if (v.startsWith('pilihan:')) setParams({ pilihan: v.slice(8) });
    else setParams({});
  };
  const viewOptions = [
    { value: 'all', label: 'Semua kursus', group: 'Katalog' },
    { value: 'mine', label: 'Kursus saya', group: 'Katalog' },
    ...CURATED_TABS.flatMap((t) => t.subs.map((s) => ({ value: `pilihan:${s.value}`, label: s.label, group: `Pilihan · ${t.label}` }))),
  ];
  const mine = enr.data.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status) && (!myStatus || e.status === myStatus));
  const enrStatus = enrollmentStatusByCourse(enr.data);
  const picked = pilihan ? catalog.data[pilihan] || [] : [];

  return (
    <Container size={1440}>
      <Group position="apart" align="flex-end" mb="lg" spacing="sm">
        <Box>
          <Text weight={700} sx={{ fontSize: 28 }}>
            {view === 'mine' ? 'Kursus saya' : pilihan ? curatedLabel(pilihan) : 'Jelajah kursus'}
          </Text>
          <Text color="dimmed">{view === 'mine' ? 'Ringkasan kursus yang sedang dan pernah Anda ikuti' : `${data.length} kursus tersedia untuk pekerja Pelindo Group`}</Text>
        </Box>
        <Group spacing="sm">
          {view === 'mine' && <Select placeholder="Semua status" aria-label="Status" data={MY_STATUS} value={myStatus} onChange={setMyStatus} clearable withinPortal sx={{ width: 200, maxWidth: '100%' }} />}
          <Select label="Tampilkan" data={viewOptions} value={view} onChange={setView} withinPortal sx={{ width: 260, maxWidth: '100%' }} />
        </Group>
      </Group>

      {view === 'mine' ? (
        mine.length ? (
          <SimpleGrid cols={4} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            {mine.map((e) => (
              <MyCourseCard key={e.id} enr={e} />
            ))}
          </SimpleGrid>
        ) : (
          <Box sx={{ background: '#fff', borderRadius: 16, border: '1px solid #E4E8EE' }}>
            <EmptyState title="Belum ada kursus" body="Kursus yang Anda daftar atau yang ditugaskan untuk Anda muncul di sini." />
          </Box>
        )
      ) : pilihan ? (
        picked.length ? (
          <SimpleGrid cols={4} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            {picked.map((r) => (
              <CourseCard key={r.course.id} course={r.course} note={r.note} status={rowBadge(r, enrStatus)} showCategory />
            ))}
          </SimpleGrid>
        ) : (
          <Box sx={{ background: '#fff', borderRadius: 16, border: '1px solid #E4E8EE' }}>
            <EmptyState title="Belum ada kursus di daftar ini" />
          </Box>
        )
      ) : (
        <CourseExplorer key={params.toString()} courses={data} pageSize={12} initialCategory={params.get('kategori')} initialSort={params.get('urut') || 'newest'} initialQuery={params.get('q') || ''} initialPrice={params.get('harga') || 'all'} initialClassCategory={params.get('kategoriKelas')} />
      )}
    </Container>
  );
}
