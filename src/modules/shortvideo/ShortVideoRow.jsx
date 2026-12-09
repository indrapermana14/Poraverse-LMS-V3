// Baris "Video singkat" di Beranda peserta (menggantikan "Belajar singkat",
// catatan user 2026-12-09): kartu tegak yang membuka pemutar layar penuh.
import { useState } from 'react';
import { Box, Button, Paper, Text } from '@mantine/core';
import { IconVideoPlus } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useShortVideoFeed } from '@/data/hooks';
import { RowHeader } from '@/modules/learner/components/HomeRows';
import ShortVideoForm from './ShortVideoForm';
import ShortVideoPlayer from './ShortVideoPlayer';
import { VideoCard, VideoScroller } from './videoBits';

export const learnerCourseHref = (v) => `/belajar/kursus/${v.courseId}`;

export default function ShortVideoRow() {
  const navigate = useNavigate();
  const { data } = useShortVideoFeed();
  const [playing, setPlaying] = useState(null);
  const [form, setForm] = useState(null);
  // Dimuat terpisah dari Beranda supaya baris lain tidak menunggu.
  if (!data) return null;
  const feed = data.feed.slice(0, 12);

  return (
    <Box>
      <RowHeader
        title="Video singkat"
        subtitle="Ulasan peserta, info kelas, dan pengumuman dalam 1 menit atau kurang"
        to="/belajar/video"
        right={
          <Button variant="default" size="sm" leftIcon={<IconVideoPlus size={16} />} onClick={() => setForm({})}>
            Buat video ulasan
          </Button>
        }
      />
      {feed.length ? (
        <VideoScroller>
          {feed.map((v) => (
            <VideoCard key={v.id} video={v} onClick={() => setPlaying(v.id)} />
          ))}
        </VideoScroller>
      ) : (
        <Paper withBorder radius="md" p="lg">
          <Text weight={600}>Belum ada video untuk Anda</Text>
          <Text size="sm" color="dimmed">
            Video dari Admin Corpu, Vendor, dan rekan satu rumpun jabatan akan tampil di sini.
          </Text>
        </Paper>
      )}
      {playing && <ShortVideoPlayer videos={feed} startId={playing} onClose={() => setPlaying(null)} courseHref={learnerCourseHref} onOpenCourse={(href) => navigate(href)} />}
      <ShortVideoForm mode="peserta" value={form} reviewable={data.reviewable} viewer={data.viewer} onClose={() => setForm(null)} />
    </Box>
  );
}
