import { useState } from 'react';
import { Badge, Box, Button, Container, Group, Paper, SimpleGrid, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconCertificate, IconClock, IconHourglass, IconMessagePlus, IconTrophy } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useAchievements, useLearnerCourses, useMyEnrollments } from '@/data/hooks';
import { formatLH } from '@/data/format';
import { PageLoader } from '@/components/ui';
import { ContinueCard } from '../components/LearnerUI';
import HomeBanner from '../components/HomeBanner';
import CuratedCourses from '../components/CuratedCourses';
import LearningLeaderboard from '../components/LearningLeaderboard';
import CourseExplorer from '../components/CourseExplorer';
import CourseRequestDrawer from '../components/CourseRequestDrawer';
import { AssessmentInvitation, MandatoryAssessmentBanner } from '@/modules/assessment/RespondentPages';
import { SignatureInviteBanner } from '@/modules/signature/SignaturePages';

function Row({ title, subtitle, action, children }) {
  return (
    <Box>
      <Group position="apart" align="flex-end" mb="md">
        <Box>
          <Text weight={700} sx={{ fontSize: 20 }}>
            {title}
          </Text>
          {subtitle && (
            <Text size="sm" color="dimmed">
              {subtitle}
            </Text>
          )}
        </Box>
        {action}
      </Group>
      {children}
    </Box>
  );
}

export default function LearnerHome() {
  const navigate = useNavigate();
  const user = USERS.peserta;
  const courses = useLearnerCourses();
  const enr = useMyEnrollments();
  const ach = useAchievements();
  const [requestOpen, setRequestOpen] = useState(false);
  if (courses.isLoading || enr.isLoading || ach.isLoading) return <PageLoader />;

  const ongoing = enr.data.filter((e) => e.status === 'ONGOING');
  const pending = enr.data.filter((e) => e.status === 'PENDING_APPROVAL');
  const me = ach.data.ranking.find((r) => r.me);

  return (
    <Container size={1280}>
      <Paper
        p={32}
        mb={24}
        sx={(t) => ({
          borderRadius: 20,
          background: t.colors.pelindo[8],
          color: '#fff',
          position: 'relative',
          overflow: 'hidden',
        })}
      >
        <Box
          sx={{
            position: 'absolute',
            right: -80,
            top: -80,
            width: 320,
            height: 320,
            borderRadius: '50%',
            border: '40px solid rgba(255,255,255,0.07)',
          }}
        />
        <Text size="sm" sx={{ opacity: 0.8 }}>
          Selamat datang kembali
        </Text>
        <Text weight={700} sx={{ fontSize: 30 }} mt={4}>
          Halo, {user.firstName}
        </Text>
        <Text sx={{ opacity: 0.85 }} mt={4}>
          {ongoing.length > 0
            ? `Anda punya ${ongoing.length} kelas yang sedang berjalan. Lanjutkan dari langkah terakhir.`
            : 'Cari kursus yang sesuai dengan pekerjaan Anda dan mulai belajar.'}
        </Text>
        <SimpleGrid cols={3} spacing="md" mt={24} breakpoints={[{ maxWidth: 'sm', cols: 1 }]} sx={{ maxWidth: 760 }}>
          {[
            { icon: IconClock, label: 'Learning Hours tahun ini', value: formatLH(ach.data.totalSeconds) },
            { icon: IconCertificate, label: 'Sertifikat', value: ach.data.certificates.length },
            { icon: IconTrophy, label: 'Peringkat LH', value: me ? `#${me.rank} dari ${ach.data.ranking.length}` : '-' },
          ].map((s) => (
            <Group
              key={s.label}
              spacing={12}
              noWrap
              sx={{ background: 'rgba(255,255,255,0.1)', borderRadius: 14, padding: '12px 14px', cursor: 'pointer' }}
              onClick={() => navigate('/belajar/pencapaian')}
            >
              <ThemeIcon size={38} radius="md" sx={{ background: 'rgba(255,255,255,0.16)' }}>
                <s.icon size={20} />
              </ThemeIcon>
              <Box>
                <Text size="xs" sx={{ opacity: 0.8 }}>
                  {s.label}
                </Text>
                <Text weight={700}>{s.value}</Text>
              </Box>
            </Group>
          ))}
        </SimpleGrid>
      </Paper>

      <HomeBanner courses={courses.data} onRequest={() => setRequestOpen(true)} />
      <SignatureInviteBanner />
      <MandatoryAssessmentBanner />
      <AssessmentInvitation />

      <Stack spacing={44} mt={44}>
        {(ongoing.length > 0 || pending.length > 0) && (
          <Row title="Lanjutkan belajar" subtitle="Kelas yang sedang Anda ikuti">
            <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
              {ongoing.map((e) => (
                <ContinueCard key={e.id} enr={e} />
              ))}
              {pending.map((e) => (
                <Paper key={e.id} p="md" sx={{ border: '1px dashed #F3D9A4', borderRadius: 16, background: '#FFFBF2' }}>
                  <Group noWrap spacing={14}>
                    <ThemeIcon size={44} radius="md" color="yellow" variant="light">
                      <IconHourglass size={22} />
                    </ThemeIcon>
                    <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
                      <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                        Menunggu persetujuan CRPU
                      </Badge>
                      <Text weight={700} mt={6} lineClamp={1}>
                        {e.course.title}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {e.cls.name}. Ruang belajar terbuka setelah pendaftaran disetujui.
                      </Text>
                    </Box>
                  </Group>
                </Paper>
              ))}
            </SimpleGrid>
          </Row>
        )}

        <CuratedCourses enrollments={enr.data} />

        <LearningLeaderboard ranking={ach.data.ranking} />

        <Paper
          p="xl"
          sx={(t) => ({
            borderRadius: 16,
            background: t.colors.pelindo[0],
            border: `1px solid ${t.colors.pelindo[1]}`,
          })}
        >
          <Group position="apart" noWrap sx={{ '@media (max-width: 768px)': { flexWrap: 'wrap' } }}>
            <Group noWrap spacing={14}>
              <ThemeIcon size={44} radius="md" variant="light">
                <IconMessagePlus size={22} />
              </ThemeIcon>
              <Box>
                <Text weight={700}>Tidak menemukan kursus yang Anda butuhkan?</Text>
                <Text size="sm" color="dimmed">
                  Usulkan kursus baru atau dukung usulan rekan kerja. Admin Corpu meninjau usulan yang paling banyak didukung.
                </Text>
              </Box>
            </Group>
            <Group spacing="sm" noWrap>
              <Button variant="default" onClick={() => navigate('/belajar/usulan')}>
                Lihat semua usulan
              </Button>
              <Button onClick={() => setRequestOpen(true)}>Usulkan kursus</Button>
            </Group>
          </Group>
        </Paper>

        <Row title="Learning Explore" subtitle="Cari seluruh kursus yang ingin Anda pelajari">
          <CourseExplorer courses={courses.data} />
        </Row>
      </Stack>
      <CourseRequestDrawer
        opened={requestOpen}
        onClose={() => setRequestOpen(false)}
        onCreated={() => {
          setRequestOpen(false);
          navigate('/belajar/usulan?tab=mine');
        }}
      />
    </Container>
  );
}
