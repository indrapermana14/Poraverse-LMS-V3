import { useState } from 'react';
import { Badge, Box, Button, Drawer, Group, Stack, Table, Text } from '@mantine/core';
import { IconExternalLink, IconSquarePlus, IconStarFilled } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useCourses, useCreateSubmission } from '@/data/hooks';
import { isOffline } from '@/data/travelData';
import ClassTravel from '@/modules/travel/ClassTravel';
import { isEval3Class } from '@/data/eval3Data';
import Eval3Results from '@/modules/eval3/Eval3Results';
import { CONTENT_STATUS, METHODS } from '@/data/rules';
import { formatDateRange, formatMinutes, rupiah } from '@/data/format';
import { CoverArt, PageHeader, PageLoader, Surface } from '@/components/ui';

export function CourseClassTable({ course, onEval, onTravel }) {
  return (
    // Digulir ke samping di layar sempit, bukan membuat halaman melebar.
    <Box sx={{ overflowX: 'auto' }}>
    <Table verticalSpacing={10} horizontalSpacing={14} fontSize="sm" sx={{ minWidth: 820, '& thead th': { color: '#667085', fontWeight: 600 } }}>
      <thead>
        <tr>
          <th>Kelas</th>
          <th>Metode</th>
          <th>Jadwal</th>
          <th>Terisi</th>
          <th>Harga</th>
          <th>Learning Hours</th>
          <th>Materi</th>
        </tr>
      </thead>
      <tbody>
        {course.classes.map((k) => (
          <tr key={k.id}>
            <td>
              <Text weight={600}>{k.name}</Text>
              {onEval && isEval3Class(k) && (
                <Button size="xs" compact variant="light" mt={4} onClick={() => onEval(k)}>
                  Hasil Evaluasi Level 3
                </Button>
              )}
              {onTravel && isOffline(k.method) && k.city && (
                <Button size="xs" compact variant="light" mt={4} onClick={() => onTravel(k)}>
                  Perjalanan dinas
                </Button>
              )}
              <Group spacing={4} mt={2}>
                <Text size="xs" color="dimmed">
                  Batch {k.batch}
                </Text>
                {k.sampleMaterial && (
                  <Badge size="xs" color="gray" variant="outline" sx={{ textTransform: 'none' }}>
                    Materi contoh
                  </Badge>
                )}
                {k.needApproval && (
                  <Badge size="xs" color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                    Perlu persetujuan
                  </Badge>
                )}
              </Group>
            </td>
            <td>{METHODS[k.method]?.label}</td>
            <td>{formatDateRange(k.startDate, k.endDate)}</td>
            <td>
              {k.seatsTaken}/{k.quota}
            </td>
            <td>{rupiah(k.price)}</td>
            <td>{k.contentStatus === 'READY' ? formatMinutes(k.chapters.reduce((s, c) => s + (Number(c.minutes) || 0), 0)) : '-'}</td>
            <td>
              <Badge size="sm" color={CONTENT_STATUS[k.contentStatus]?.color} variant="light" sx={{ textTransform: 'none' }}>
                {CONTENT_STATUS[k.contentStatus]?.label}
              </Badge>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
    </Box>
  );
}

export default function VendorCourses() {
  const navigate = useNavigate();
  const { data, isLoading } = useCourses();
  const create = useCreateSubmission();
  const [evalClass, setEvalClass] = useState(null);
  const [tripClass, setTripClass] = useState(null);
  if (isLoading) return <PageLoader />;
  const mine = data.filter((c) => c.vendorId === USERS.vendor.vendorId);

  return (
    <>
      <PageHeader title="Kursus Saya" subtitle="Kursus yang sudah terbit di katalog peserta" />
      <Stack spacing="lg">
        {mine.map((c) => (
          <Surface key={c.id}>
            <Group align="flex-start" spacing="lg">
              <Box sx={{ width: 200, flexShrink: 0 }}>
                <CoverArt cover={c.cover} title={c.title} height={110} label={c.category} />
              </Box>
              <Box sx={{ flex: '1 1 280px', flexGrow: '1 !important', minWidth: 0 }}>
                <Group position="apart" align="flex-start">
                  <Box>
                    <Text weight={700} size="lg">
                      {c.title}
                    </Text>
                    <Group spacing={10} mt={4}>
                      <Text size="sm" color="dimmed">
                        {c.level || 'Semua tingkat'} · {c.enrolledCount.toLocaleString('id-ID')} peserta
                      </Text>
                      {c.ratingCount > 0 && (
                        <Group spacing={4}>
                          <IconStarFilled size={14} color="#F79009" />
                          <Text size="sm" weight={600}>
                            {c.rating}
                          </Text>
                        </Group>
                      )}
                    </Group>
                  </Box>
                  <Group spacing="xs">
                    <Button
                      size="xs"
                      variant="default"
                      rightIcon={<IconExternalLink size={14} />}
                      onClick={() => navigate(`/belajar/kursus/${c.id}`)}
                    >
                      Lihat di katalog
                    </Button>
                    <Button
                      size="xs"
                      leftIcon={<IconSquarePlus size={14} />}
                      loading={create.isLoading && create.variables?.courseId === c.id}
                      onClick={() =>
                        create.mutate(
                          { type: 'CLASS', courseId: c.id },
                          { onSuccess: (id) => navigate(`/vendor/pengajuan/${id}/ubah`) },
                        )
                      }
                    >
                      Ajukan kelas baru
                    </Button>
                  </Group>
                </Group>
                <Box mt="md">
                  <CourseClassTable course={c} onEval={setEvalClass} onTravel={setTripClass} />
                </Box>
              </Box>
            </Group>
          </Surface>
        ))}
      </Stack>
      <Drawer opened={!!evalClass} onClose={() => setEvalClass(null)} position="right" size="min(980px, 100vw)" padding="lg" title={<Text weight={700}>Evaluasi Level 3 · {evalClass?.name}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
        {evalClass && <Eval3Results classId={evalClass.id} />}
      </Drawer>
      <Drawer opened={!!tripClass} onClose={() => setTripClass(null)} position="right" size="min(1040px, 100vw)" padding="lg" title={<Text weight={700}>Perjalanan dinas · {tripClass?.name}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
        {tripClass && <ClassTravel classId={tripClass.id} />}
      </Drawer>
    </>
  );
}
