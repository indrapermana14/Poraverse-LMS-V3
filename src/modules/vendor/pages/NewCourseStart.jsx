import { Box, Button, Group, List, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconArrowRight, IconCloudCheck, IconFilePencil } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { USERS } from '@/data/seed';
import { useCreateSubmission, useSubmissions } from '@/data/hooks';
import { formatDateTime } from '@/data/format';
import { PageHeader, SectionLabel, Surface } from '@/components/ui';
import { StartBlocked, useCanStartNew } from '@/components/VendorAccess';

const STEPS = [
  {
    title: 'Tentang kursus',
    body: 'Nama, kategori, alasan dan tujuan kursus, deskripsi, dan outline.',
  },
  {
    title: 'Kelas dan jadwal',
    body: 'Setiap kelas diisi di satu panel: jadwal, metode, kuota, harga, sertifikat, dan tes.',
  },
  {
    title: 'Materi',
    body: 'Susun chapter dan soal tes sendiri, atau serahkan ke Subcon setelah kursus disetujui.',
  },
  {
    title: 'Periksa dan kirim',
    body: 'Lihat isian yang belum lengkap, langsung lompat ke kolomnya, lalu kirim.',
  },
];

export default function NewCourseStart() {
  const navigate = useNavigate();
  const create = useCreateSubmission();
  const canStartNew = useCanStartNew();
  const subs = useSubmissions({ vendorId: USERS.vendor.vendorId });
  const drafts = (subs.data || []).filter((s) => s.type === 'COURSE' && s.status === 'DRAFT');

  const start = () =>
    create.mutate({ type: 'COURSE' }, { onSuccess: (id) => navigate(`/vendor/pengajuan/${id}/ubah?langkah=1`) });

  return (
    <>
      <PageHeader title="Ajukan kursus baru" subtitle="Empat langkah, draft tersimpan otomatis" />
      {!canStartNew && <StartBlocked />}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: 20, alignItems: 'start', '@media (max-width: 1280px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Surface p="xl">
          {/* Kolom langkah mengikuti lebar kartu, bukan lebar layar (sidebar ikut memakan tempat). */}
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
            <Group spacing={8} noWrap align="flex-start" sx={{ flex: 1, flexGrow: '1 !important', minWidth: 240 }}>
              <IconCloudCheck size={18} color="#12B886" style={{ flexShrink: 0, marginTop: 2 }} />
              <Text size="sm" color="dimmed">
                Setiap perubahan tersimpan otomatis. Anda bisa berhenti dan melanjutkan kapan saja.
              </Text>
            </Group>
            <Button size="md" rightIcon={<IconArrowRight size={18} />} onClick={start} loading={create.isLoading} disabled={!canStartNew}>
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
              Chapter dan soal tes boleh disusun sekarang di langkah Materi, atau diserahkan ke Subcon setelah kursus disetujui.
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
