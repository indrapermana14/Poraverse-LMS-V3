import { useState } from 'react';
import { Badge, Box, Button, Drawer, Group, Paper, Select, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { IconThumbUp, IconThumbUpFilled } from '@tabler/icons-react';
import { CATEGORIES } from '@/data/seed';
import { useCourseRequests, useCreateCourseRequest, useToggleSupportRequest } from '@/data/hooks';
import { formatDate } from '@/data/format';

export const REQUEST_STATUS = {
  OPEN: { label: 'Menunggu tinjauan Corpu', color: 'yellow' },
  PLANNED: { label: 'Masuk rencana', color: 'teal' },
  DECLINED: { label: 'Belum bisa dipenuhi', color: 'gray' },
};

const EMPTY = { title: '', category: null, reason: '' };
// Kata umum diabaikan saat mencari usulan mirip supaya tidak salah cocok.
const STOPWORDS = new Set(['untuk', 'dengan', 'dalam', 'yang', 'bagi', 'pada', 'dari', 'kursus', 'pelatihan', 'dasar', 'tingkat', 'baru', 'petugas', 'pekerja']);

function RequestItem({ r, onSupport, busy }) {
  const st = REQUEST_STATUS[r.status];
  return (
    <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
      <Group position="apart" align="flex-start" noWrap>
        <Box sx={{ minWidth: 0 }}>
          <Group spacing={6} mb={4}>
            <Badge size="sm" color={st.color} variant="light" sx={{ textTransform: 'none' }}>
              {st.label}
            </Badge>
            {r.mine && (
              <Badge size="sm" color="pelindo" variant="outline" sx={{ textTransform: 'none' }}>
                Usulan Anda
              </Badge>
            )}
          </Group>
          <Text weight={600} size="sm">
            {r.title}
          </Text>
          <Text size="xs" color="dimmed">
            {r.category} · {r.requesterName}, {r.requesterOrg} · {formatDate(r.createdAt)}
          </Text>
          <Text size="xs" mt={6}>
            {r.reason}
          </Text>
          {r.adminNote && (
            <Text size="xs" mt={6} color="dimmed">
              Catatan Corpu: {r.adminNote}
            </Text>
          )}
        </Box>
        <Stack spacing={4} align="center" sx={{ flexShrink: 0 }}>
          <Button
            size="xs"
            variant={r.supported ? 'filled' : 'default'}
            leftIcon={r.supported ? <IconThumbUpFilled size={14} /> : <IconThumbUp size={14} />}
            disabled={r.mine || r.status !== 'OPEN'}
            loading={busy}
            onClick={() => onSupport(r.id)}
          >
            {r.supported ? 'Didukung' : 'Dukung'}
          </Button>
          <Text size="xs" color="dimmed">
            {r.supportCount} pendukung
          </Text>
        </Stack>
      </Group>
    </Paper>
  );
}

// Form usulan kursus. Usulan mirip yang masih dibuka tampil di bawah judul supaya
// peserta mendukungnya alih-alih membuat usulan ganda. Daftar lengkap ada di
// halaman Usulan Kursus.
export default function CourseRequestDrawer({ opened, onClose, onCreated }) {
  const list = useCourseRequests();
  const create = useCreateCourseRequest();
  const support = useToggleSupportRequest();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});

  const set = (key) => (val) => {
    setV((x) => ({ ...x, [key]: val }));
    setErrors((e) => ({ ...e, [key]: null }));
  };

  const words = v.title
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 4 && !STOPWORDS.has(w));
  const similar = (list.data || []).filter((r) => {
    if (r.status !== 'OPEN') return false;
    const hits = words.filter((w) => r.title.toLowerCase().includes(w)).length;
    return hits >= Math.min(2, words.length) && hits > 0;
  });

  const submit = () => {
    const err = {};
    if (v.title.trim().length < 5) err.title = 'Tulis judul kursus, minimal 5 huruf';
    if (!v.category) err.category = 'Pilih kategori';
    if (!v.reason.trim()) err.reason = 'Tuliskan alasan atau kebutuhan belajar Anda';
    setErrors(err);
    if (Object.keys(err).length) return;
    create.mutate(v, {
      onSuccess: () => {
        setV(EMPTY);
        onCreated?.();
      },
    });
  };

  return (
    <Drawer opened={opened} onClose={onClose} position="right" size={600} padding="xl" title={<Text weight={700} size="lg">Usulkan kursus</Text>}>
      <Box sx={{ height: 'calc(100vh - 90px)', overflowY: 'auto', paddingRight: 4 }}>
        <Text size="sm" color="dimmed" mb="md">
          Ceritakan kursus yang Anda butuhkan. Admin Corpu meninjau usulan dan memprioritaskan yang paling banyak didukung.
        </Text>
        <Stack spacing="sm">
          <TextInput
            label="Judul kursus yang diusulkan"
            placeholder="Contoh: Penanganan Barang Berbahaya di Terminal"
            withAsterisk
            value={v.title}
            onChange={(e) => set('title')(e.currentTarget.value)}
            error={errors.title}
          />
          {similar.length > 0 && (
            <Box sx={{ background: '#FFF9DB', borderRadius: 10, padding: 10 }}>
              <Text size="xs" color="orange.9" weight={600} mb={6}>
                Ada {similar.length} usulan mirip. Dukung saja bila isinya sama, supaya suara tidak terpecah.
              </Text>
              <Stack spacing={6}>
                {similar.map((r) => (
                  <RequestItem key={r.id} r={r} busy={support.isLoading && support.variables?.id === r.id} onSupport={(id) => support.mutate({ id })} />
                ))}
              </Stack>
            </Box>
          )}
          <Select label="Kategori" placeholder="Pilih kategori" withAsterisk data={CATEGORIES} value={v.category} onChange={set('category')} error={errors.category} />
          <Textarea
            label="Alasan atau kebutuhan belajar"
            placeholder="Apa masalah di pekerjaan yang ingin diselesaikan dengan kursus ini?"
            withAsterisk
            autosize
            minRows={3}
            value={v.reason}
            onChange={(e) => set('reason')(e.currentTarget.value)}
            error={errors.reason}
          />
          <Group position="right">
            <Button onClick={submit} loading={create.isLoading}>
              Kirim usulan
            </Button>
          </Group>
        </Stack>

        <Text size="xs" color="dimmed" mt="lg">
          Status usulan Anda dan usulan rekan kerja ada di menu Usulan.
        </Text>
      </Box>
    </Drawer>
  );
}
