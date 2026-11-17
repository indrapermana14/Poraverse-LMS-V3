import { Box, Container, Text } from '@mantine/core';
import { IconCertificate, IconLayoutGrid, IconUserCircle } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { useScope } from '@/data/hooks';
import { PageHeader, SegmentTabs } from '@/components/ui';
import CertRecordsTab from './CertRecordsTab';
import TemplatesTab from './TemplatesTab';
import MyCertificates from './MyCertificates';

const SUBTITLE = {
  admin: 'Kelola sertifikat terbit dari semua kanal dan template sertifikat untuk kelas',
  vendor: 'Sertifikat peserta kelas Anda dan template sertifikat yang bisa dipakai',
  subcon: 'Sertifikat peserta di kelas yang materinya Anda susun',
};

// Halaman Sertifikat untuk Admin Corpu, Vendor, dan Subcon. Tab yang tampil
// mengikuti peran: Subcon hanya melihat daftar, Vendor tanpa "Sertifikat Saya".
export function CertificatesPage() {
  const scope = useScope();
  const [params, setParams] = useSearchParams();
  const tabs = [
    { value: 'semua', label: 'Semua sertifikat', icon: <IconCertificate size={16} /> },
    ...(scope.kind !== 'subcon' ? [{ value: 'template', label: 'Template', icon: <IconLayoutGrid size={16} /> }] : []),
    ...(scope.kind === 'admin' ? [{ value: 'saya', label: 'Sertifikat saya', icon: <IconUserCircle size={16} /> }] : []),
  ];
  const tab = tabs.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'semua';

  return (
    <>
      <PageHeader title="Sertifikat" subtitle={SUBTITLE[scope.kind]} />
      {tabs.length > 1 && (
        <Box mb="lg">
          <SegmentTabs value={tab} onChange={(v) => setParams({ tab: v }, { replace: true })} items={tabs} />
        </Box>
      )}
      {tab === 'semua' && <CertRecordsTab />}
      {tab === 'template' && <TemplatesTab />}
      {tab === 'saya' && <MyCertificates />}
    </>
  );
}

// Halaman Sertifikat Saya untuk peserta.
export function LearnerCertificatesPage() {
  return (
    <Container size={1280}>
      <Text weight={700} sx={{ fontSize: 28 }}>
        Sertifikat saya
      </Text>
      <Text color="dimmed" mb="lg">
        Semua sertifikat Anda dari kelas LMS, sistem kepegawaian, dan pelatihan di luar LMS, dalam satu tempat.
      </Text>
      <MyCertificates />
    </Container>
  );
}
