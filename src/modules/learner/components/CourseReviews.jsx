import { useState } from 'react';
import { Avatar, Badge, Box, Button, Group, Paper, Rating, Select, Stack, Text, UnstyledButton } from '@mantine/core';
import { IconStarFilled } from '@tabler/icons-react';
import { REVIEW_PAGE, REVIEW_SORTS } from '@/data/reviewApi';
import { useCourseReviews } from '@/data/reviewHooks';
import { formatDate, initials } from '@/data/format';

// Daftar ulasan peserta di halaman kursus: rata-rata, sebaran bintang (bisa
// diklik sebagai filter), urutan, dan daftar dengan "Muat lagi".
// Yang tampil nama dan entitas peserta, tanpa NIPP.

function StarBar({ star, count, total, active, dimmed, onClick }) {
  const pct = total ? Math.round((count / total) * 100) : 0;
  return (
    <UnstyledButton
      onClick={onClick}
      disabled={count === 0}
      aria-pressed={active}
      aria-label={`Bintang ${star}: ${count} ulasan${active ? ' (filter aktif)' : ''}`}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        width: '100%',
        padding: '3px 8px',
        borderRadius: 8,
        opacity: dimmed ? 0.45 : 1,
        background: active ? '#FFF6E5' : 'transparent',
        cursor: count === 0 ? 'default' : 'pointer',
        '&:hover': count === 0 ? {} : { background: active ? '#FFF6E5' : '#F5F7FA' },
      }}
    >
      <Group spacing={3} noWrap sx={{ width: 30, flexShrink: 0 }}>
        <Text size="sm" weight={600}>
          {star}
        </Text>
        <IconStarFilled size={12} color="#F79009" />
      </Group>
      <Box sx={{ flex: 1, height: 8, borderRadius: 99, background: '#EEF1F5', overflow: 'hidden' }}>
        <Box sx={{ width: `${pct}%`, height: '100%', borderRadius: 99, background: '#F79009' }} />
      </Box>
      <Text size="xs" color="dimmed" sx={{ width: 34, textAlign: 'right', flexShrink: 0 }}>
        {count}
      </Text>
    </UnstyledButton>
  );
}

function ReviewItem({ r, showBatch }) {
  return (
    <Box sx={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
      <Avatar radius="xl" size={36} color="gray" sx={{ flexShrink: 0 }}>
        {initials(r.name)}
      </Avatar>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Group spacing={6} align="center">
          <Text size="sm" weight={700}>
            {r.name}
          </Text>
          {r.mine && (
            <Badge size="xs" color="gray" variant="light" sx={{ textTransform: 'none' }}>
              Ulasan Anda
            </Badge>
          )}
        </Group>
        <Text size="xs" color="dimmed">
          {r.entityName}
          {showBatch && r.batch ? ` · ${r.batch}` : ''}
        </Text>
        <Group spacing={8} mt={6} align="center">
          <Rating value={r.rating} readOnly size="xs" />
          <Text size="xs" color="dimmed">
            {r.at ? formatDate(r.at) : ''}
          </Text>
        </Group>
        {r.text ? (
          <Text size="sm" mt={6} sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', lineHeight: 1.55 }}>
            {r.text}
          </Text>
        ) : (
          <Text size="sm" color="dimmed" italic mt={6}>
            Memberi bintang tanpa ulasan tertulis.
          </Text>
        )}
      </Box>
    </Box>
  );
}

export default function CourseReviews({ courseId }) {
  const [star, setStar] = useState(null);
  const [sort, setSort] = useState('new');
  const [limit, setLimit] = useState(REVIEW_PAGE);
  const { data, isFetching } = useCourseReviews({ courseId, star, sort, limit });

  // Ganti filter atau urutan: mulai lagi dari halaman pertama. (Ganti kursus:
  // komponen dipasang ulang lewat `key` di halaman kursus.)
  const pickStar = (v) => {
    setStar(v);
    setLimit(REVIEW_PAGE);
  };
  const pickSort = (v) => {
    setSort(v || 'new');
    setLimit(REVIEW_PAGE);
  };

  if (!data) return null;
  const { summary, items, total } = data;

  return (
    <Box id="ulasan" sx={{ scrollMarginTop: 96 }}>
      <Text weight={700} size="lg">
        Ulasan peserta
      </Text>
      {summary.count === 0 ? (
        <Text size="sm" color="dimmed" mt={4}>
          Belum ada ulasan. Ulasan muncul setelah peserta menyelesaikan kelas dan mengisi penilaian.
        </Text>
      ) : (
        <>
          <Text size="sm" color="dimmed" mb="sm">
            Diisi peserta setelah menyelesaikan kelas. Klik baris bintang untuk menyaring.
          </Text>
          <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 14, overflow: 'hidden', background: '#fff' }}>
            <Box p="md" sx={{ display: 'grid', gridTemplateColumns: '150px minmax(0, 1fr)', gap: 20, alignItems: 'center', borderBottom: '1px solid #EEF1F5', '@media (max-width: 560px)': { gridTemplateColumns: 'minmax(0, 1fr)', gap: 12 } }}>
              <Stack spacing={4} align="center">
                <Text sx={{ fontSize: 40, fontWeight: 700, lineHeight: 1 }}>{summary.average}</Text>
                <Rating value={summary.average} fractions={2} readOnly />
                <Text size="xs" color="dimmed">
                  dari 5 · {summary.count.toLocaleString('id-ID')} ulasan
                </Text>
              </Stack>
              <Stack spacing={2}>
                {summary.stars.map((s) => (
                  <StarBar key={s.star} star={s.star} count={s.count} total={summary.count} active={star === s.star} dimmed={!!star && star !== s.star} onClick={() => pickStar(star === s.star ? null : s.star)} />
                ))}
              </Stack>
            </Box>

            <Group position="apart" px="md" py="sm" spacing="xs" sx={{ borderBottom: '1px solid #EEF1F5' }}>
              <Group spacing={8}>
                <Text size="sm" color="dimmed">
                  {star ? `${total.toLocaleString('id-ID')} ulasan bintang ${star}` : `${total.toLocaleString('id-ID')} ulasan`}
                </Text>
                {star && (
                  <Button variant="subtle" size="xs" compact onClick={() => pickStar(null)}>
                    Tampilkan semua
                  </Button>
                )}
              </Group>
              <Select size="xs" aria-label="Urutkan ulasan" data={REVIEW_SORTS} value={sort} onChange={pickSort} withinPortal sx={{ width: 130 }} />
            </Group>

            {items.length === 0 ? (
              <Text size="sm" color="dimmed" p="md">
                Tidak ada ulasan dengan bintang {star}.
              </Text>
            ) : (
              items.map((r, i) => (
                <Box key={r.id} p="md" sx={{ borderTop: i === 0 ? 'none' : '1px solid #EEF1F5' }}>
                  <ReviewItem r={r} showBatch={data.multiBatch} />
                </Box>
              ))
            )}

            {items.length < total && (
              <Box p="sm" sx={{ borderTop: '1px solid #EEF1F5', textAlign: 'center' }}>
                <Button variant="subtle" size="xs" loading={isFetching} onClick={() => setLimit((n) => n + REVIEW_PAGE * 2)}>
                  Muat lagi ({items.length} dari {total.toLocaleString('id-ID')})
                </Button>
              </Box>
            )}
          </Paper>
          {data.hasSample && (
            <Text size="xs" color="dimmed" mt={6}>
              Prototype: sebagian ulasan adalah data contoh.
            </Text>
          )}
        </>
      )}
    </Box>
  );
}
