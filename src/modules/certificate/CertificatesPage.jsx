import { Box, Button, Container, Text } from '@mantine/core';
import { IconArrowLeft } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { useScope } from '@/data/hooks';
import { PageHeader } from '@/components/ui';
import CertOverview from './CertOverview';
import CertRecordsTab from './CertRecordsTab';
import TemplatesTab from './TemplatesTab';
import MyCertificates from './MyCertificates';

const SUBTITLE = {
  admin: 'Kelola sertifikat terbit dari semua kanal dan template sertifikat untuk kelas',
  vendor: 'Sertifikat peserta kelas Anda dan template sertifikat yang bisa dipakai',
  subcon: 'Sertifikat peserta di kelas yang materinya Anda susun',
};
const TITLES = { semua: 'Semua sertifikat', template: 'Template sertifikat', saya: 'Sertifikat saya' };

// Halaman Sertifikat untuk Admin Corpu, Vendor, dan Subcon (UAT sertifikat):
// halaman awal = Ringkasan (kartu dan analitik). Semua sertifikat, Template, dan
// Sertifikat saya dibuka dari kartu "Buka" dan punya tombol kembali ke Ringkasan.
// Subcon tanpa Template; hanya Admin yang punya Sertifikat saya.
export function CertificatesPage() {
  const scope = useScope();
  const [params, setParams] = useSearchParams();
  const allowed = ['semua', ...(scope.kind !== 'subcon' ? ['template'] : []), ...(scope.kind === 'admin' ? ['saya'] : [])];
  const tab = allowed.includes(params.get('tab')) ? params.get('tab') : 'ringkasan';
  const open = (next, extra = {}) => {
    setParams({ tab: next, ...extra });
    window.scrollTo({ top: 0 });
  };

  return (
    <>
      <PageHeader title={tab === 'ringkasan' ? 'Sertifikat' : TITLES[tab]} subtitle={tab === 'ringkasan' ? SUBTITLE[scope.kind] : undefined} />
      {tab !== 'ringkasan' && (
        <Box mb="md" mt={-8}>
          <Button variant="subtle" size="xs" px={6} leftIcon={<IconArrowLeft size={14} />} onClick={() => setParams({}, { replace: false })}>
            Ringkasan sertifikat
          </Button>
        </Box>
      )}
      {tab === 'ringkasan' && <CertOverview onOpen={open} />}
      {tab === 'semua' && <CertRecordsTab initialStatus={params.get('status')} />}
      {tab === 'template' && <TemplatesTab />}
      {tab === 'saya' && <MyCertificates />}
    </>
  );
}

// Halaman Sertifikat Saya untuk peserta.
export function LearnerCertificatesPage() {
  return (
    <Container size={1440}>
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
