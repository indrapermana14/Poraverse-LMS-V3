import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Box, Group, SimpleGrid, Stack, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconAlertTriangle, IconCertificate, IconCircleCheck, IconClockExclamation } from '@tabler/icons-react';
import { useCurrentUser, useMyCertificates, useUserEnrollments } from '@/data/hooks';
import { PageLoader } from '@/components/ui';
import CourseHistory from '@/modules/learner/components/CourseHistory';
import { AddCertificateMenu } from './CertUpload';
import { CertDetailModal } from './CertDialogs';

const valid = (r) => !r.verification || r.verification === 'VERIFIED';
export const STATS = [
  { key: 'ALL', label: 'Total sertifikat', icon: IconCertificate, from: '#E8F1FB', to: '#D3E5F8', ink: '#0B5FA5', match: () => true },
  { key: 'ACTIVE', label: 'Aktif', icon: IconCircleCheck, from: '#E6F6F1', to: '#CDEDE3', ink: '#0E7C66', match: (r) => valid(r) && r.status !== 'EXPIRED' },
  { key: 'EXPIRING', label: 'Segera kadaluarsa', icon: IconClockExclamation, from: '#FFF4E5', to: '#FDE3BF', ink: '#B54708', match: (r) => r.status === 'EXPIRING' },
  { key: 'EXPIRED', label: 'Kadaluarsa', icon: IconAlertTriangle, from: '#FDECEC', to: '#F9D3D3', ink: '#B42318', match: (r) => r.status === 'EXPIRED' },
];

export function StatCard({ s, value, active, onClick }) {
  const Icon = s.icon;
  return (
    <UnstyledButton
      onClick={onClick}
      aria-pressed={active}
      sx={{
        // Tombol menaruh isinya di tengah; disusun kolom supaya label di atas
        // dan angka di bawah sejajar antar kartu walau label jadi dua baris.
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 8,
        width: '100%',
        height: '100%',
        textAlign: 'left',
        borderRadius: 16,
        padding: 16,
        background: `linear-gradient(135deg, ${s.from} 0%, ${s.to} 100%)`,
        border: `2px solid ${active ? s.ink : 'transparent'}`,
        boxShadow: active ? '0 6px 16px rgba(16, 24, 40, 0.12)' : 'none',
        transition: 'box-shadow 120ms ease, transform 120ms ease',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 6px 16px rgba(16, 24, 40, 0.10)' },
      }}
    >
      <Group position="apart" noWrap align="flex-start" spacing="xs">
        <Text size="sm" weight={600} sx={{ color: s.ink, lineHeight: 1.35 }}>
          {s.label}
        </Text>
        <ThemeIcon size={40} radius="xl" sx={{ background: s.ink, flexShrink: 0 }}>
          <Icon size={22} />
        </ThemeIcon>
      </Group>
      <Box>
        <Text weight={800} sx={{ fontSize: 30, lineHeight: 1.2, color: '#101828' }}>
          {value}
        </Text>
        <Text size="xs" mt={2} sx={{ color: s.ink }}>
          {active ? 'Sedang ditampilkan' : 'Klik untuk melihat'}
        </Text>
      </Box>
    </UnstyledButton>
  );
}

// Tab Sertifikat (catatan user 2026-12-08): daftar kartu sertifikat diganti riwayat
// kursus semua tahun. Sertifikat tampil di baris kursusnya; pelatihan luar LMS
// (Klaim Learning Hour) dan SAP menjadi baris sendiri. Kartu ringkasan menyaring baris.
export function CertificateHistory({ enrollments, courses, assignments, certs, linkCourses = true }) {
  // Notifikasi klaim Learning Hour dan sertifikat membuka detailnya lewat ?sertifikat=.
  const [params, setParams] = useSearchParams();
  const fromNotif = params.get('sertifikat');
  const closeNotif = () => {
    const next = new URLSearchParams(params);
    next.delete('sertifikat');
    setParams(next, { replace: true });
  };
  const [stat, setStat] = useState('ALL');
  const active = STATS.find((x) => x.key === stat);
  return (
    <Stack spacing="lg">
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
        {STATS.map((s) => (
          <StatCard key={s.key} s={s} value={certs.filter(s.match).length} active={stat === s.key} onClick={() => setStat(s.key)} />
        ))}
      </SimpleGrid>
      <CourseHistory
        enrollments={enrollments}
        courses={courses}
        assignments={assignments}
        certs={certs}
        linkCourses={linkCourses}
        yearOnly={false}
        certMatch={stat === 'ALL' ? null : active.match}
        subtitle={`Semua kursus dan pelatihan Anda beserta sertifikatnya${stat === 'ALL' ? '' : ` · hanya yang punya sertifikat ${active.label.toLowerCase()}`}. Klik sertifikat untuk melihatnya.`}
        actions={<AddCertificateMenu size="xs" />}
      />
      <CertDetailModal id={certs.some((c) => c.id === fromNotif) ? fromNotif : null} onClose={closeNotif} />
    </Stack>
  );
}

// Sertifikat saya untuk Admin Corpu: tampilan yang sama dengan tab Sertifikat di
// Pengembangan Saya (catatan user 2026-12-10). Datanya milik admin yang masuk, jadi
// undangan dan penugasan (milik akun peserta contoh) tidak ikut. Ruang belajar hanya
// terbuka untuk peserta, jadi tombol ke kelas disembunyikan.
export default function MyCertificates() {
  const user = useCurrentUser();
  const certs = useMyCertificates();
  const enr = useUserEnrollments(user?.id);
  if (certs.isLoading || enr.isLoading || !user) return <PageLoader />;
  const enrollments = (enr.data || []).filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));
  return <CertificateHistory enrollments={enrollments} courses={[]} assignments={[]} certs={certs.data || []} linkCourses={false} />;
}
