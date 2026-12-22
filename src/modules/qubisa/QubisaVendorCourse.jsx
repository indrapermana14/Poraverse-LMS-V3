// Kursus Qubisa milik Vendor: kelas (jadwal, kuota, harga), peserta dan
// sertifikat, perubahan dari Qubisa. Freeze/Arsip tetap di Admin Corpu.
import { Badge, Box, Button, Group, Stack, Text } from '@mantine/core';
import { IconArrowLeft, IconExternalLink } from '@tabler/icons-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { formatDateTime, historyActor } from '@/data/format';
import { useQubisaCourse } from '@/data/qubisaHooks';
import { RichTextView } from '@/components/RichText';
import { EmptyState, PageLoader, SectionLabel, SegmentTabs, Surface } from '@/components/ui';
import { QubisaChangesPanel, QubisaClassTable, QubisaParticipants } from './QubisaCoursePanel';
import { QubisaTag } from './QubisaBits';

export default function QubisaVendorCourse() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data, isLoading, error } = useQubisaCourse(id);
  const tab = params.get('tab') || 'kelas';
  if (isLoading) return <PageLoader />;
  if (error || !data)
    return (
      <Surface>
        <EmptyState title="Kursus tidak bisa dibuka" body={error?.userMessage || error?.message} action={<Button variant="default" onClick={() => navigate('/vendor/qubisa')}>Kembali ke Katalog Qubisa</Button>} />
      </Surface>
    );
  const { course } = data;
  const people = data.classes.reduce((s, k) => s + k.participants.length, 0);

  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/vendor/kursus')}>
        Kursus Saya
      </Button>
      <Surface mb="lg">
        <Group position="apart" align="flex-start">
          <Box sx={{ minWidth: 0, flex: '1 1 320px' }}>
            <Group spacing={8} mb={4}>
              <Badge variant="outline" sx={{ textTransform: 'none' }}>
                {course.entityName}
              </Badge>
              <QubisaTag />
              {course.frozen && (
                <Badge color="yellow" sx={{ textTransform: 'none' }}>
                  Freeze
                </Badge>
              )}
              {course.archived && (
                <Badge color="gray" sx={{ textTransform: 'none' }}>
                  Diarsipkan
                </Badge>
              )}
            </Group>
            <Text weight={700} sx={{ fontSize: 24 }}>
              {course.title}
            </Text>
            <Text size="sm" color="dimmed">
              {data.classes.length} kelas · {people} peserta · peserta belajar di situs Qubisa
            </Text>
          </Box>
          <Button variant="subtle" rightIcon={<IconExternalLink size={16} />} onClick={() => navigate(`/belajar/kursus/${course.id}`)}>
            Lihat di katalog
          </Button>
        </Group>
      </Surface>

      <QubisaChangesPanel courseId={course.id} />

      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={(v) => setParams({ tab: v }, { replace: true })}
          items={[
            { value: 'kelas', label: 'Kelas', count: data.classes.length },
            { value: 'peserta', label: 'Peserta dan sertifikat', count: people },
            { value: 'info', label: 'Informasi' },
            { value: 'riwayat', label: 'Riwayat' },
          ]}
        />
      </Box>

      {tab === 'kelas' && <QubisaClassTable courseId={course.id} />}
      {tab === 'peserta' && <QubisaParticipants courseId={course.id} />}
      {tab === 'info' && (
        <Surface>
          <SectionLabel>Dari Qubisa</SectionLabel>
          <Text size="sm" mb="md">
            {course.objective}
          </Text>
          <Text size="xs" weight={700} color="dimmed" mb={4}>
            DESKRIPSI
          </Text>
          <RichTextView value={course.description} size="sm" />
          <Text size="xs" weight={700} color="dimmed" mt="md" mb={4}>
            OUTLINE
          </Text>
          <RichTextView value={course.outline} size="sm" />
          <Text size="xs" color="dimmed" mt="md">
            Judul, deskripsi, dan outline mengikuti Qubisa. Bila berubah di Qubisa, muncul penanda "Ada perubahan" untuk ditinjau.
          </Text>
        </Surface>
      )}
      {tab === 'riwayat' && (
        <Surface>
          <Stack spacing="sm">
            {[...(course.changeLog || [])].reverse().map((h, i) => (
              <Box key={i}>
                <Text size="sm" weight={600}>
                  {h.action}
                </Text>
                <Text size="xs" color="dimmed">
                  {formatDateTime(h.at)} · {historyActor(h)}
                </Text>
              </Box>
            ))}
          </Stack>
        </Surface>
      )}
    </>
  );
}
