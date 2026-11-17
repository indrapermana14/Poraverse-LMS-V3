import { Box, Button, Group, List, SimpleGrid, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconArrowRight, IconCloudCheck, IconFilePencil } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useCreateSubmission, useSubmissions } from '@/data/hooks';
import { formatDateTime } from '@/data/format';
import { PageHeader, SectionLabel, Surface } from '@/components/ui';

const STEPS = [
  {
    title: 'Tentang kursus',
    body: 'Nama, kategori, alasan dan tujuan kursus, deskripsi, dan outline.',
    was: 'Dulu langkah 1 dan 2',
  },
  {
    title: 'Kelas dan jadwal',
    body: 'Setiap kelas diisi di satu panel: jadwal, metode, kuota, harga, sertifikat, dan tes.',
    was: 'Dulu langkah 3, 4, dan 5',
  },
  {
    title: 'Periksa dan kirim',
    body: 'Lihat isian yang belum lengkap, langsung lompat ke kolomnya, lalu kirim.',
    was: 'Dulu langkah 6',
  },
];

export default function NewCourseStart() {
  const navigate = useNavigate();
  const create = useCreateSubmission();
  const subs = useSubmissions({ vendorId: USERS.vendor.vendorId });
  const drafts = (subs.data || []).filter((s) => s.type === 'COURSE' && s.status === 'DRAFT');

  const start = () =>
    create.mutate({ type: 'COURSE' }, { onSuccess: (id) => navigate(`/vendor/pengajuan/${id}/ubah?langkah=1`) });

  return (
    <>
      <PageHeader title="Ajukan kursus baru" subtitle="Tiga langkah, draft tersimpan otomatis" />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: 20, alignItems: 'start' }}>
        <Surface p="xl">
          <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            {STEPS.map((s, i) => (
              <Box key={s.title}>
                <ThemeIcon radius="xl" size={34} variant="light">
                  <Text weight={700}>{i + 1}</Text>
                </ThemeIcon>
                <Text weight={700} mt="sm">
                  {s.title}
                </Text>
                <Text size="sm" color="dimmed" mt={4}>
                  {s.body}
                </Text>
                <Text size="xs" color="dimmed" mt={8} sx={{ fontStyle: 'italic' }}>
                  {s.was}
                </Text>
              </Box>
            ))}
          </SimpleGrid>
          <Group mt="xl" position="apart" sx={{ borderTop: '1px solid #EEF1F5', paddingTop: 20 }}>
            <Group spacing={8}>
              <IconCloudCheck size={18} color="#12B886" />
              <Text size="sm" color="dimmed">
                Setiap perubahan tersimpan otomatis. Anda bisa berhenti dan melanjutkan kapan saja.
              </Text>
            </Group>
            <Button size="md" rightIcon={<IconArrowRight size={18} />} onClick={start} loading={create.isLoading}>
              Mulai mengisi
            </Button>
          </Group>
        </Surface>
        <Stack spacing="md">
          <Surface>
            <SectionLabel>Yang perlu disiapkan</SectionLabel>
            <List size="sm" spacing={6}>
              <List.Item>Alasan kursus dibutuhkan dan tujuannya</List.Item>
              <List.Item>Outline materi</List.Item>
              <List.Item>Jadwal, metode, kuota, dan harga tiap kelas</List.Item>
              <List.Item>Jenis sertifikat dan batas nilai lulus</List.Item>
            </List>
            <Text size="xs" color="dimmed" mt="sm">
              Chapter dan soal tes disusun Subcon setelah kursus terbit.
            </Text>
          </Surface>
          {drafts.length > 0 && (
            <Surface>
              <SectionLabel>Lanjutkan draft</SectionLabel>
              <Stack spacing={6}>
                {drafts.map((d) => (
                  <Button
                    key={d.id}
                    variant="default"
                    leftIcon={<IconFilePencil size={16} />}
                    onClick={() => navigate(`/vendor/pengajuan/${d.id}/ubah`)}
                    styles={{ inner: { justifyContent: 'flex-start' } }}
                    sx={{ height: 'auto', padding: '10px 12px' }}
                  >
                    <Box sx={{ textAlign: 'left' }}>
                      <Text size="sm" weight={600} lineClamp={1}>
                        {d.title}
                      </Text>
                      <Text size="xs" color="dimmed">
                        Diubah {formatDateTime(d.updatedAt)}
                      </Text>
                    </Box>
                  </Button>
                ))}
              </Stack>
            </Surface>
          )}
        </Stack>
      </Box>
    </>
  );
}
