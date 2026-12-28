// Halaman Video singkat peserta (dibuka dari "Lihat semua" di Beranda):
// semua video yang tampil untuknya, dan video ulasan yang ia kirim beserta statusnya.
import { useState } from 'react';
import { Box, Button, Chip, Container, Group, Paper, SimpleGrid, Stack, Text, Title, UnstyledButton } from '@mantine/core';
import { IconVideo, IconVideoPlus } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useShortVideoFeed } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { VIDEO_KINDS, VIDEO_STATE } from '@/data/shortVideoData';
import { EmptyState, PageLoader, SegmentTabs } from '@/components/ui';
import ShortVideoForm from './ShortVideoForm';
import ShortVideoPlayer from './ShortVideoPlayer';
import { learnerCourseHref } from './ShortVideoRow';
import { Poster, StateBadge, VideoCard } from './videoBits';

function statusNote(v) {
  if (v.state === 'REJECTED') return `Ditolak ${formatDate(v.rejection?.at)} oleh ${v.rejection?.by}. Alasan: ${v.rejection?.reason}`;
  if (v.state === 'INACTIVE') return `Dinonaktifkan ${formatDate(v.inactive?.at)} oleh ${v.inactive?.by}. Alasan: ${v.inactive?.reason}`;
  if (v.state === 'ENDED') return `Masa tayang habis ${formatDate(v.endsAt)}.`;
  if (v.state === 'LIVE') return v.endsAt ? `Tayang sampai ${formatDate(v.endsAt)}.` : 'Tayang tanpa batas waktu.';
  return VIDEO_STATE[v.state]?.hint;
}

export default function ShortVideoPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { data, isLoading } = useShortVideoFeed();
  const [kind, setKind] = useState('ALL');
  const [playing, setPlaying] = useState(null);
  const [form, setForm] = useState(null);
  if (isLoading || !data) return <PageLoader />;

  const tab = params.get('tab') === 'saya' ? 'saya' : 'semua';
  const feed = data.feed.filter((v) => kind === 'ALL' || v.kind === kind);
  const kinds = Object.keys(VIDEO_KINDS).filter((k) => data.feed.some((v) => v.kind === k));
  const list = playing?.list === 'saya' ? data.mine : feed;

  return (
    <Container size={1440}>
      <Group position="apart" align="flex-end" mb="lg" spacing="md">
        <Box>
          <Title order={1} sx={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3 }}>
            Video singkat
          </Title>
          <Text color="dimmed">Ulasan peserta, info kelas, dan pengumuman dalam 1 menit atau kurang.</Text>
        </Box>
        <Button leftIcon={<IconVideoPlus size={16} />} onClick={() => setForm({})}>
          Buat video ulasan
        </Button>
      </Group>

      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={(v) => setParams(v === 'saya' ? { tab: 'saya' } : {}, { replace: true })}
          items={[
            { value: 'semua', label: `Untuk Anda (${data.feed.length})` },
            { value: 'saya', label: `Video saya (${data.mine.length})` },
          ]}
        />
      </Box>

      {tab === 'semua' ? (
        <>
          {kinds.length > 1 && (
            <Chip.Group value={kind} onChange={setKind} mb="md">
              <Chip value="ALL">Semua jenis</Chip>
              {kinds.map((k) => (
                <Chip key={k} value={k}>
                  {VIDEO_KINDS[k].label}
                </Chip>
              ))}
            </Chip.Group>
          )}
          {feed.length ? (
            <SimpleGrid cols={6} spacing="md" breakpoints={[{ maxWidth: 'lg', cols: 4 }, { maxWidth: 'sm', cols: 3 }, { maxWidth: 520, cols: 2 }]}>
              {feed.map((v) => (
                <VideoCard key={v.id} video={v} onClick={() => setPlaying({ id: v.id, list: 'semua' })} />
              ))}
            </SimpleGrid>
          ) : (
            <EmptyState icon={<IconVideo size={26} />} title="Belum ada video untuk Anda" body="Video dari Admin Corpu, Vendor, dan rekan satu rumpun jabatan akan tampil di sini." />
          )}
        </>
      ) : data.mine.length ? (
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            Video ulasan diperiksa Admin Corpu lebih dulu, lalu tayang untuk pegawai {data.viewer.entityName} di rumpun jabatan {data.viewer.rumpun}. Berkas video tidak dihapus; setelah masa tayang habis video hanya tidak ditampilkan lagi.
          </Text>
          {data.mine.map((v) => (
            <Paper key={v.id} withBorder radius="md" p="md">
              <Group noWrap align="flex-start" spacing="md">
                <UnstyledButton onClick={() => setPlaying({ id: v.id, list: 'saya' })} aria-label={`Putar video: ${v.title}`} sx={{ width: 64, flexShrink: 0, borderRadius: 8, '&:focus-visible': { outline: '3px solid #3D8BD0', outlineOffset: 2 } }}>
                  <Poster video={v} radius={8} />
                </UnstyledButton>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Group spacing="xs">
                    <Text weight={600}>{v.title}</Text>
                    <StateBadge state={v.state} />
                  </Group>
                  {v.courseTitle && (
                    <Text size="sm" color="dimmed">
                      {v.courseTitle}
                      {v.className ? ` · ${v.className}` : ''}
                    </Text>
                  )}
                  <Text size="sm" mt={4}>
                    {statusNote(v)}
                  </Text>
                  <Text size="xs" color="dimmed" mt={4}>
                    {v.publishedAt && v.state !== 'PENDING' ? `Diterbitkan ${formatDate(v.publishedAt)} · ditonton ${(v.views || 0).toLocaleString('id-ID')} kali` : `Dikirim ${formatDate(v.submittedAt)}`}
                  </Text>
                  {v.state === 'REJECTED' && (
                    <Button size="xs" mt="sm" onClick={() => setForm(v)}>
                      Perbaiki dan kirim ulang
                    </Button>
                  )}
                </Box>
              </Group>
            </Paper>
          ))}
        </Stack>
      ) : (
        <EmptyState
          icon={<IconVideoPlus size={26} />}
          title="Anda belum mengirim video"
          body="Bagikan pengalaman Anda setelah menyelesaikan sebuah kelas. Video maksimal 1 menit."
          action={<Button onClick={() => setForm({})}>Buat video ulasan</Button>}
        />
      )}

      {playing && <ShortVideoPlayer videos={list} startId={playing.id} countViews={playing.list !== 'saya'} onClose={() => setPlaying(null)} courseHref={learnerCourseHref} onOpenCourse={(href) => navigate(href)} />}
      <ShortVideoForm mode="peserta" value={form} reviewable={data.reviewable} viewer={data.viewer} onClose={() => setForm(null)} />
    </Container>
  );
}
