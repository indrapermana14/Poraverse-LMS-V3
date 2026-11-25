import { useState } from 'react';
import { Box, Group, Select, Stack, Text, TextInput } from '@mantine/core';
import { IconSearch, IconStarFilled } from '@tabler/icons-react';
import { CATEGORIES } from '@/data/seed';
import { useCourses } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { CoverArt, PageHeader, PageLoader, Surface } from '@/components/ui';
import { CourseClassTable } from '@/modules/vendor/pages/VendorCourses';

export default function CrpuCourses() {
  const { data, isLoading } = useCourses();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(null);
  if (isLoading) return <PageLoader />;
  const rows = data
    .filter((c) => !cat || c.category === cat)
    .filter((c) => !q || c.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <PageHeader title="Katalog Kursus" subtitle="Semua kursus dan kelas yang sudah terbit" />
      <Group mb="md">
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari kursus"
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 320, maxWidth: '100%' }}
        />
        <Select placeholder="Semua rumpun jabatan" data={CATEGORIES} value={cat} onChange={setCat} clearable sx={{ width: 240, maxWidth: '100%' }} />
      </Group>
      <Stack spacing="lg">
        {rows.map((c) => (
          <Surface key={c.id}>
            <Group align="flex-start" noWrap spacing="lg">
              <Box sx={{ width: 180, flexShrink: 0 }}>
                <CoverArt cover={c.cover} title={c.title} height={100} label={c.category} />
              </Box>
              <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
                <Text weight={700} size="lg">
                  {c.title}
                </Text>
                <Group spacing={10} mt={4} mb="sm">
                  <Text size="sm" color="dimmed">
                    {c.vendorName} · terbit {formatDate(c.publishedAt)} · {c.enrolledCount.toLocaleString('id-ID')} peserta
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
                <CourseClassTable course={c} />
              </Box>
            </Group>
          </Surface>
        ))}
      </Stack>
    </>
  );
}
