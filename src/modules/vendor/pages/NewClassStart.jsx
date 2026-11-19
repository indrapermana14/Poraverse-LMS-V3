import { Badge, Box, Button, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { IconArrowRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useCourses, useCreateSubmission, useSubmissions } from '@/data/hooks';
import { formatDateRange } from '@/data/format';
import { CoverArt, PageHeader, PageLoader, Surface } from '@/components/ui';
import { StartBlocked, useCanStartNew } from '@/components/VendorAccess';

// Kelas baru di kursus terbit: pilih kursus, lalu isi satu layar.
export default function NewClassStart() {
  const navigate = useNavigate();
  const courses = useCourses();
  const subs = useSubmissions({ vendorId: USERS.vendor.vendorId });
  const create = useCreateSubmission();
  const canStartNew = useCanStartNew();

  if (courses.isLoading || subs.isLoading) return <PageLoader />;
  const mine = courses.data.filter((c) => c.vendorId === USERS.vendor.vendorId);
  const pendingByCourse = {};
  subs.data
    .filter((s) => s.type === 'CLASS' && ['DRAFT', 'IN_REVIEW', 'REVISION'].includes(s.status))
    .forEach((s) => {
      pendingByCourse[s.courseId] = s;
    });

  return (
    <>
      <PageHeader
        title="Ajukan kelas baru"
        subtitle="Pilih kursus yang sudah terbit. Data kursus diwarisi, Anda cukup mengisi jadwal kelas."
      />
      {!canStartNew && <StartBlocked />}
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
        {mine.map((c) => {
          const pending = pendingByCourse[c.id];
          return (
            <Surface key={c.id} p="md" sx={{ display: 'flex', flexDirection: 'column' }}>
              <CoverArt cover={c.cover} title={c.title} height={110} label={c.category} />
              <Stack spacing={4} mt="md" sx={{ flex: 1, flexGrow: '1 !important' }}>
                <Text size="sm" color="dimmed">
                  {c.classes.length} kelas terbit
                </Text>
                {c.classes.slice(-2).map((k) => (
                  <Text key={k.id} size="xs" color="dimmed" lineClamp={1}>
                    • {k.name} · {formatDateRange(k.startDate, k.endDate)}
                  </Text>
                ))}
              </Stack>
              <Box mt="md">
                {pending ? (
                  <Group position="apart" noWrap>
                    <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                      Ada pengajuan kelas berjalan
                    </Badge>
                    <Button
                      size="xs"
                      variant="subtle"
                      onClick={() =>
                        navigate(
                          ['DRAFT', 'REVISION'].includes(pending.status)
                            ? `/vendor/pengajuan/${pending.id}/ubah`
                            : `/vendor/pengajuan/${pending.id}`,
                        )
                      }
                    >
                      Buka
                    </Button>
                  </Group>
                ) : (
                  <Button
                    fullWidth
                    rightIcon={<IconArrowRight size={16} />}
                    loading={create.isLoading && create.variables?.courseId === c.id}
                    disabled={!canStartNew}
                    onClick={() =>
                      create.mutate(
                        { type: 'CLASS', courseId: c.id },
                        { onSuccess: (id) => navigate(`/vendor/pengajuan/${id}/ubah`) },
                      )
                    }
                  >
                    Ajukan kelas baru
                  </Button>
                )}
              </Box>
            </Surface>
          );
        })}
      </SimpleGrid>
    </>
  );
}
