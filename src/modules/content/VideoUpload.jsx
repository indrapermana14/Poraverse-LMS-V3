import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Box, Button, FileButton, Group, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconMovie, IconPlayerPlay, IconTrash, IconUpload } from '@tabler/icons-react';
import { uid } from '@/data/db';
import { LESSON_VIDEO_LIMITS, formatDuration, getVideo, putVideo } from '@/data/videoStore';
import { CompressStatus, useVideoJobs, videoFileLine, videoMeta } from '@/components/VideoCompress';

const ACCEPT = 'video/mp4,video/webm,video/quicktime';
const SOURCE_GB = Math.round(LESSON_VIDEO_LIMITS.sourceBytes / 1024 ** 3);
const LIMIT_TEXT = `MP4, WEBM, atau MOV · berkas sampai ${SOURCE_GB} GB. Durasi terbaca otomatis untuk Learning Hours.`;
const COMPRESS_HINT = 'Video dikompres otomatis di perangkat Anda tanpa mengubah resolusi dan durasi.';

const JOB_OPTIONS = { profile: 'lesson', sourceBytes: LESSON_VIDEO_LIMITS.sourceBytes };

// Proses kompres video materi dipegang editor materi, bukan form chapter, supaya
// tetap berjalan saat pengguna pindah ke chapter lain. Editor memanggil
// useLessonVideoJobs dan membagikannya lewat VideoJobsContext.
// onDone(chapterId, video) dan onFail(chapterId, pesan) selalu memakai versi terbaru.
export const VideoJobsContext = createContext(null);
export function useLessonVideoJobs({ onDone, onFail }) {
  const state = useVideoJobs(JOB_OPTIONS);
  const handlers = useRef(null);
  handlers.current = { onDone, onFail };
  return { ...state, handlers };
}

// Memasang video ke chapter; Learning Hours terisi dari durasi video bila belum diisi.
export const withVideo = (chapter, video) => ({
  ...chapter,
  video,
  minutes: !chapter.minutes && video?.duration ? Math.max(1, Math.ceil(video.duration / 60)) : chapter.minutes,
});

// Pemutar video chapter. Berkas diambil dari penyimpanan browser; video contoh
// (data awal prototype) tampil sebagai pratinjau tanpa berkas.
export function VideoPlayer({ video, height = 340, minutes }) {
  const [src, setSrc] = useState(null);
  const [state, setState] = useState('loading');
  useEffect(() => {
    let url = null;
    let alive = true;
    setState('loading');
    getVideo(video?.id)
      .then((blob) => {
        if (!alive) return;
        if (blob) {
          url = URL.createObjectURL(blob);
          setSrc(url);
          setState('ready');
        } else setState('missing');
      })
      .catch(() => alive && setState('missing'));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
      setSrc(null);
    };
  }, [video?.id]);

  if (state === 'ready' && src) {
    return <video src={src} controls preload="metadata" style={{ width: '100%', height, background: '#000', display: 'block' }} aria-label={`Video ${video.name}`} />;
  }
  return (
    <Box sx={{ height, background: '#101828', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, textAlign: 'center', padding: 16 }}>
      <ThemeIcon size={64} radius={64} color="gray" variant="white">
        <IconPlayerPlay size={30} />
      </ThemeIcon>
      <Text size="sm" sx={{ opacity: 0.85 }}>
        {video?.name || 'Video materi'}
        {video?.duration ? ` · ${formatDuration(video.duration)}` : minutes ? ` · ${minutes} menit` : ''}
      </Text>
      {state !== 'loading' && (
        <Text size="xs" sx={{ opacity: 0.55, maxWidth: 420 }}>
          {video?.sample ? 'Video contoh prototype (berkas tidak disertakan).' : 'Berkas video hanya tersimpan di browser tempat video diunggah.'}
        </Text>
      )}
    </Box>
  );
}

// Unggah video chapter: seret atau pilih berkas. Video diperiksa dan dikompres
// di browser dulu (sama seperti video singkat), lalu durasinya mengisi Learning Hours.
// Dengan jobKey (id chapter) di dalam editor materi, proses dipegang editor dan
// hasilnya dipasang ke chapter itu walau form ini sudah ditutup.
export default function VideoUpload({ video, onChange, error, jobKey }) {
  const shared = useContext(VideoJobsContext);
  const local = useVideoJobs(JOB_OPTIONS);
  const held = !!(shared && jobKey);
  const source = held ? shared : local;
  const key = held ? jobKey : 'one';
  const job = source.jobs[key] || null;
  const problem = source.problems[key] || null;
  const cancel = () => source.cancel(key);
  const [dragOver, setDragOver] = useState(false);
  // Kompres bisa berjalan lama; hasilnya dikirim ke onChange terbaru supaya isian
  // chapter yang diubah selama menunggu tidak tertimpa.
  const latest = useRef(onChange);
  latest.current = onChange;

  const upload = async (file) => {
    const failed = await source.run(key, file, async (r) => {
      const id = uid('vid');
      await putVideo(id, r.blob);
      const meta = { ...videoMeta(id, r), uploadedAt: new Date().toISOString() };
      if (held) shared.handlers.current.onDone(jobKey, meta);
      else latest.current(meta);
    });
    if (failed && held) shared.handlers.current.onFail?.(jobKey, failed);
  };
  const hint = held ? 'Anda bisa mengisi chapter lain sambil menunggu, tetapi jangan keluar dari halaman ini.' : undefined;

  const message = problem || error;

  if (video) {
    return (
      <Box>
        <Text size="sm" weight={500} mb={6}>
          Berkas video
        </Text>
        <Box sx={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #E4E8EE' }}>
          <VideoPlayer video={video} height={260} />
          <Group position="apart" px="md" py="sm" sx={{ background: '#F8FAFC' }}>
            <Group spacing="sm" noWrap sx={{ minWidth: 0 }}>
              <IconMovie size={20} color="#0B5FA5" />
              <Box sx={{ minWidth: 0 }}>
                <Text size="sm" weight={600} lineClamp={1}>
                  {video.name}
                </Text>
                <Text size="xs" color="dimmed">
                  {videoFileLine(video) || 'Video contoh'}
                </Text>
              </Box>
            </Group>
            <Group spacing="xs" noWrap>
              <Button size="xs" variant="subtle" color="red" leftIcon={<IconTrash size={14} />} onClick={() => onChange(null)} disabled={!!job}>
                Hapus
              </Button>
              <FileButton accept={ACCEPT} onChange={upload}>
                {(props) => (
                  <Button {...props} size="xs" variant="default" leftIcon={<IconUpload size={14} />} disabled={!!job}>
                    Ganti video
                  </Button>
                )}
              </FileButton>
            </Group>
          </Group>
          {job && (
            <Box px="md" py="sm" sx={{ borderTop: '1px solid #E4E8EE' }}>
              <CompressStatus job={job} onCancel={cancel} hint={hint} />
            </Box>
          )}
        </Box>
        {message && (
          <Text size="xs" color="red" mt={4}>
            {message}
          </Text>
        )}
      </Box>
    );
  }

  return (
    <Box>
      <Text size="sm" weight={500} mb={6}>
        Berkas video <span style={{ color: '#fa5252' }}>*</span>
      </Text>
      <Box
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          upload(e.dataTransfer.files?.[0]);
        }}
        sx={{
          border: `2px dashed ${message ? '#FA5252' : dragOver ? '#0B5FA5' : '#A8CDEC'}`,
          background: dragOver ? '#EAF3FB' : '#F7FBFE',
          borderRadius: 14,
          padding: 24,
        }}
      >
        {job ? (
          <CompressStatus job={job} onCancel={cancel} hint={hint} />
        ) : (
          <Stack align="center" spacing={6}>
            <ThemeIcon size={48} radius="xl" variant="light">
              <IconUpload size={24} />
            </ThemeIcon>
            <Text weight={600}>Seret video ke sini atau pilih berkas</Text>
            <Text size="xs" color="dimmed" align="center">
              {LIMIT_TEXT}
              <br />
              {COMPRESS_HINT}
            </Text>
            <FileButton accept={ACCEPT} onChange={upload}>
              {(props) => (
                <Button {...props} mt={4} leftIcon={<IconMovie size={16} />}>
                  Pilih video
                </Button>
              )}
            </FileButton>
          </Stack>
        )}
      </Box>
      {message && (
        <Text size="xs" color="red" mt={4}>
          {message}
        </Text>
      )}
    </Box>
  );
}
