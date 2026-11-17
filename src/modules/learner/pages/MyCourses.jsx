import { useState } from 'react';
import { Badge, Box, Button, Container, Group, Paper, Progress, Stack, Text } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { useMyEnrollments } from '@/data/hooks';
import { ENROLLMENT_STATUS, buildSteps, certificateStatus, enrollmentProgress } from '@/data/rules';
import { formatDate, formatDateRange, formatLH } from '@/data/format';
import { CoverArt, EmptyState, PageLoader, SegmentTabs } from '@/components/ui';

const TABS = [
  { value: 'berjalan', label: 'Sedang berjalan', match: (e) => e.status === 'ONGOING' },
  { value: 'menunggu', label: 'Menunggu persetujuan', match: (e) => e.status === 'PENDING_APPROVAL' },
  { value: 'selesai', label: 'Selesai', match: (e) => e.status === 'COMPLETED' },
];

export default function MyCourses() {
  const navigate = useNavigate();
  const { data, isLoading } = useMyEnrollments();
  const [tab, setTab] = useState('berjalan');
  if (isLoading) return <PageLoader />;
  const current = TABS.find((t) => t.value === tab);
  const rows = data.filter(current.match);

  return (
    <Container size={1080}>
      <Text weight={700} sx={{ fontSize: 28 }} mb="lg">
        Kursus Saya
      </Text>
      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length }))}
        />
      </Box>
      {rows.length === 0 ? (
        <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
          <EmptyState
            title="Belum ada kelas di sini"
            body="Cari kursus yang sesuai pekerjaan Anda di halaman Jelajah."
            action={<Button onClick={() => navigate('/belajar/jelajah')}>Jelajah kursus</Button>}
          />
        </Paper>
      ) : (
        <Stack spacing="md">
          {rows.map((e) => {
            const pr = enrollmentProgress(e, e.cls);
            const next = buildSteps(e, e.cls).find((s) => s.status === 'current');
            const certs = certificateStatus(e, e.cls);
            return (
              <Paper key={e.id} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
                <Group noWrap align="stretch" spacing="lg">
                  <Box sx={{ width: 180, flexShrink: 0 }}>
                    <CoverArt cover={e.course.cover} title={e.course.title} height={110} />
                  </Box>
                  <Stack spacing={6} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
                    <Group position="apart" noWrap>
                      <Text weight={700} lineClamp={1}>
                        {e.course.title}
                      </Text>
                      <Badge color={ENROLLMENT_STATUS[e.status].color} variant="light" sx={{ textTransform: 'none' }}>
                        {ENROLLMENT_STATUS[e.status].label}
                      </Badge>
                    </Group>
                    <Text size="sm" color="dimmed">
                      {e.cls.name} · {formatDateRange(e.cls.startDate, e.cls.endDate)}
                    </Text>
                    {e.status !== 'PENDING_APPROVAL' && (
                      <Group spacing={8} noWrap>
                        <Progress value={pr.pct} sx={{ flex: 1, flexGrow: '1 !important', maxWidth: 360 }} radius="xl" color={pr.pct === 100 ? 'teal' : 'pelindo'} />
                        <Text size="xs" weight={600}>
                          {pr.pct}%
                        </Text>
                        <Text size="xs" color="dimmed">
                          · {formatLH(e.learningSeconds)} LH terkumpul
                        </Text>
                      </Group>
                    )}
                    <Group position="apart" mt="auto" noWrap>
                      <Text size="sm" color="dimmed" lineClamp={1}>
                        {e.status === 'PENDING_APPROVAL'
                          ? `Didaftarkan ${formatDate(e.enrolledAt)}. Menunggu persetujuan Admin CRPU.`
                          : e.status === 'COMPLETED'
                            ? `Selesai ${formatDate(e.completedAt)} · ${certs.filter((c) => c.earned).length} dari ${certs.length} sertifikat`
                            : `Berikutnya: ${next?.title}`}
                      </Text>
                      {e.status !== 'PENDING_APPROVAL' && (
                        <Button
                          size="sm"
                          variant={e.status === 'COMPLETED' ? 'default' : 'filled'}
                          onClick={() => navigate(`/belajar/kelas/${e.id}`)}
                        >
                          {e.status === 'COMPLETED' ? 'Lihat hasil' : 'Lanjutkan'}
                        </Button>
                      )}
                    </Group>
                  </Stack>
                </Group>
              </Paper>
            );
          })}
        </Stack>
      )}
    </Container>
  );
}
