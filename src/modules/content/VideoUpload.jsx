import { useEffect, useState } from 'react';
import { Box, Button, FileButton, Group, Progress, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconMovie, IconPlayerPlay, IconTrash, IconUpload } from '@tabler/icons-react';
import { uid } from '@/data/db';
import { formatDuration, formatSize, getVideo, putVideo, readDuration } from '@/data/videoStore';

const ACCEPT = 'video/mp4,video/webm,video/quicktime';
const MAX_BYTES = 500 * 1024 * 1024;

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

// Unggah video chapter: seret atau pilih berkas, durasi terbaca otomatis.
export default function VideoUpload({ video, onChange, error }) {
  const [progress, setProgress] = useState(null);
  const [problem, setProblem] = useState(null);
  const [dragOver, setDragOver] = useState(false);

  const upload = async (file) => {
    setProblem(null);
    if (!file) return;
    if (!/^video\/(mp4|webm|quicktime)$/.test(file.type)) {
      setProblem('Format video harus MP4, WEBM, atau MOV.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setProblem('Ukuran video maksimal 500 MB.');
      return;
    }
    setProgress(5);
    // Kemajuan simulasi selama berkas disimpan; prototype tidak punya server unggah.
    const timer = setInterval(() => setProgress((p) => (p < 90 ? p + 7 : p)), 120);
    try {
      const id = uid('vid');
      const [duration] = await Promise.all([readDuration(file), putVideo(id, file)]);
      clearInterval(timer);
      setProgress(100);
      onChange({ id, name: file.name, size: file.size, type: file.type, duration, uploadedAt: new Date().toISOString() });
      setTimeout(() => setProgress(null), 400);
    } catch (e) {
      clearInterval(timer);
      setProgress(null);
      setProblem(e.message || 'Video gagal diunggah.');
    }
  };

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
                  {[formatSize(video.size), video.duration ? `durasi ${formatDuration(video.duration)}` : null].filter(Boolean).join(' · ') || 'Video contoh'}
                </Text>
              </Box>
            </Group>
            <Group spacing="xs" noWrap>
              <Button size="xs" variant="subtle" color="red" leftIcon={<IconTrash size={14} />} onClick={() => onChange(null)} disabled={progress !== null}>
                Hapus
              </Button>
              <FileButton accept={ACCEPT} onChange={upload}>
                {(props) => (
                  <Button {...props} size="xs" variant="default" leftIcon={<IconUpload size={14} />} loading={progress !== null}>
                    Ganti video
                  </Button>
                )}
              </FileButton>
            </Group>
          </Group>
          {progress !== null && <Progress value={progress} radius={0} size="sm" animate />}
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
        {progress !== null ? (
          <Stack spacing={6}>
            <Text size="sm" weight={600}>
              Mengunggah video… {progress}%
            </Text>
            <Progress value={progress} animate />
          </Stack>
        ) : (
          <Stack align="center" spacing={6}>
            <ThemeIcon size={48} radius="xl" variant="light">
              <IconUpload size={24} />
            </ThemeIcon>
            <Text weight={600}>Seret video ke sini atau pilih berkas</Text>
            <Text size="xs" color="dimmed">
              MP4, WEBM, atau MOV · maks. 500 MB. Durasi terbaca otomatis untuk Learning Hours.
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
