import { Box, Button, Group, List, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconArrowRight, IconFilePencil, IconWorldUpload } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useCreateSubmission, useCurrentUser, useSubmissions } from '@/data/hooks';
import { formatDateTime } from '@/data/format';
import { PageHeader, SectionLabel, Surface } from '@/components/ui';

const STEPS = [
  { title: 'Tentang kursus', body: 'Entitas pemilik, penyelenggara, nama, tujuan, deskripsi, dan outline.' },
  { title: 'Kelas dan jadwal', body: 'Jadwal, metode, kuota, harga, sertifikat, dan tes tiap kelas.' },
  { title: 'Materi', body: 'Susun chapter dan soal sendiri, atau serahkan ke Subcon.' },
  { title: 'Periksa dan terbitkan', body: 'Langsung tampil di katalog, tanpa review.' },
];

// Admin Corpu membuat kursus sendiri; langsung terbit karena admin yang menyetujui.
export default function AdminNewCourse() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const create = useCreateSubmission();
  const subs = useSubmissions();
  const drafts = (subs.data || []).filter((s) => s.createdBy !== 'vendor' && s.status === 'DRAFT');

  const start = () =>
    create.mutate(
      { type: 'COURSE', actor: 'admin', adminRole: user.role, entityId: user.entityId },
      { onSuccess: (id) => navigate(`/crpu/buat/${id}?langkah=1`) },
    );

  return (
    <>
      <PageHeader title="Buat kursus" subtitle="Empat langkah, tersimpan otomatis, langsung terbit" />
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 20, alignItems: 'start', '@media (max-width: 1280px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Surface p="xl">
          {/* Kolom langkah mengikuti lebar kartu, bukan lebar layar. */}
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 24 }}>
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
              </Box>
            ))}
          </Box>
          <Group mt="xl" position="apart" sx={{ borderTop: '1px solid #EEF1F5', paddingTop: 20 }}>
            <Group spacing={8}>
              <IconWorldUpload size={18} color="#0B5FA5" />
              <Text size="sm" color="dimmed">
                Kursus milik {user?.org} atau entitas di bawahnya.
              </Text>
            </Group>
            <Button size="md" rightIcon={<IconArrowRight size={18} />} onClick={start} loading={create.isLoading}>
              Mulai mengisi
            </Button>
          </Group>
        </Surface>
        <Stack spacing="md">
          <Surface>
            <SectionLabel>Perlu diketahui</SectionLabel>
            <List size="sm" spacing={6}>
              <List.Item>Bila penyelenggaranya Vendor, Anda cukup mengisi langkah 1 dan 2 lalu mengirimnya sebagai permintaan ke Vendor.</List.Item>
              <List.Item>Pengajuan dari Vendor tetap direview di Antrean Review.</List.Item>
              <List.Item>Kelas baru di kursus yang ada dibuat dari halaman detail kursus.</List.Item>
            </List>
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
                    onClick={() => navigate(`/crpu/buat/${d.id}`)}
                    styles={{ inner: { justifyContent: 'flex-start' } }}
                    sx={{ height: 'auto', padding: '10px 12px' }}
                  >
                    <Box sx={{ textAlign: 'left' }}>
                      <Text size="sm" weight={600} lineClamp={1}>
                        {d.title || 'Kursus tanpa nama'}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {d.type === 'CLASS' ? 'Kelas baru · ' : ''}Diubah {formatDateTime(d.updatedAt)}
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
