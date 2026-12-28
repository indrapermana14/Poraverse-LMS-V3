// Pemutar video singkat layar penuh: satu video diputar, geser ke atas/bawah
// (atau tombol panah) untuk video berikutnya. Hanya video yang sedang dibuka
// yang dimuat, supaya daftar panjang tidak membebani jaringan.
// Video contoh prototype tidak punya berkas: sampulnya dianimasikan dan
// kemajuannya ditirukan sepanjang durasinya.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActionIcon, Box, Button, Group, Portal, Text } from '@mantine/core';
import { IconChevronDown, IconChevronRight, IconChevronUp, IconPlayerPlayFilled, IconVolume, IconVolumeOff, IconX } from '@tabler/icons-react';
import { recordShortVideoEvent } from '@/data/shortVideoApi';
import { formatDate } from '@/data/format';
import { getVideo } from '@/data/videoStore';
import { KindBadge, Poster, uploaderText } from './videoBits';

const round = { background: 'rgba(255,255,255,0.14)', color: '#fff', '&:hover': { background: 'rgba(255,255,255,0.26)' }, '&:disabled': { background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.3)' } };

// Berkas dari penyimpanan browser; null bila tidak ada (video contoh, atau diunggah di browser lain).
export function useClip(video) {
  const [clip, setClip] = useState({ id: null, src: null, ready: false });
  useEffect(() => {
    let url = null;
    let alive = true;
    setClip({ id: video.id, src: null, ready: false });
    getVideo(video.file?.id)
      .then((blob) => {
        if (!alive) return;
        url = blob ? URL.createObjectURL(blob) : null;
        setClip({ id: video.id, src: url, ready: true });
      })
      .catch(() => alive && setClip({ id: video.id, src: null, ready: true }));
    return () => {
      alive = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [video.id, video.file?.id]);
  return clip.id === video.id ? clip : { src: null, ready: false };
}

// courseHref: fungsi (video) → alamat kursus, atau null bila tidak ditautkan.
export default function ShortVideoPlayer({ videos, startId, onClose, courseHref, onOpenCourse, countViews = true }) {
  const [index, setIndex] = useState(() => Math.max(0, videos.findIndex((v) => v.id === startId)));
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(0);
  const video = videos[Math.min(index, videos.length - 1)];
  const clip = useClip(video);
  const el = useRef(null);
  const lock = useRef(0);
  const touch = useRef(null);
  const closeBtn = useRef(null);
  const counted = useRef(null);
  const simulated = clip.ready && !clip.src;

  const go = useCallback(
    (step) => {
      setIndex((i) => Math.min(videos.length - 1, Math.max(0, i + step)));
    },
    [videos.length],
  );
  const finish = useCallback(() => {
    if (countViews) recordShortVideoEvent(video.id, 'complete');
    if (index < videos.length - 1) go(1);
    else setPaused(true);
  }, [countViews, video.id, index, videos.length, go]);

  // Video baru: hitung tayangan, mulai dari awal.
  useEffect(() => {
    setProgress(0);
    setPaused(false);
    // Satu tayangan per video yang dibuka (efek bisa berjalan dua kali di mode pengembangan).
    if (countViews && counted.current !== video.id) recordShortVideoEvent(video.id, 'view');
    counted.current = video.id;
  }, [video.id, countViews]);

  // Tiruan pemutaran untuk video tanpa berkas.
  useEffect(() => {
    if (!simulated || paused) return undefined;
    const total = Math.max(5, video.seconds || 30);
    const timer = setInterval(() => setProgress((p) => Math.min(1, p + 0.1 / total)), 100);
    return () => clearInterval(timer);
  }, [simulated, paused, video.id, video.seconds]);
  useEffect(() => {
    if (simulated && progress >= 1 && !paused) finish();
  }, [simulated, progress, paused, finish]);

  // Putar/jeda berkas asli; bila browser menolak putar bersuara, putar tanpa suara.
  useEffect(() => {
    const v = el.current;
    if (!v || !clip.src) return;
    if (paused) v.pause();
    else v.play().catch(() => setMuted(true));
  }, [paused, clip.src]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') go(-1);
      else if (e.key === ' ' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtn.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [go, onClose]);

  // Jeda/putar; di akhir video terakhir, putar ulang dari awal.
  const toggle = () => {
    if (paused && progress >= 1) {
      setProgress(0);
      if (el.current) el.current.currentTime = 0;
    }
    setPaused((p) => !p);
  };
  // Satu geseran roda atau jari = satu video.
  const step = (dir) => {
    const now = Date.now();
    if (now - lock.current < 450) return;
    lock.current = now;
    go(dir);
  };
  const href = video.courseId && video.courseOpen && courseHref ? courseHref(video) : null;

  return (
    <Portal>
      <Box
        role="dialog"
        aria-modal="true"
        aria-label={`Pemutar video singkat: ${video.title}`}
        onWheel={(e) => Math.abs(e.deltaY) > 30 && step(e.deltaY > 0 ? 1 : -1)}
        onTouchStart={(e) => (touch.current = e.touches[0].clientY)}
        onTouchEnd={(e) => {
          const dy = e.changedTouches[0].clientY - (touch.current ?? e.changedTouches[0].clientY);
          if (Math.abs(dy) > 60) step(dy < 0 ? 1 : -1);
        }}
        sx={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(8,12,20,0.96)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}
      >
        <Box sx={{ position: 'relative', height: 'min(calc(100dvh - 32px), 880px)', aspectRatio: '9 / 16', maxWidth: '100vw', borderRadius: 18, overflow: 'hidden', background: '#000', '@media (max-width: 600px)': { height: '100dvh', width: '100vw', aspectRatio: 'auto', borderRadius: 0 } }}>
          {clip.src ? (
            <Box
              component="video"
              key={video.id}
              ref={el}
              src={clip.src}
              autoPlay
              playsInline
              muted={muted}
              preload="auto"
              onTimeUpdate={(e) => setProgress(e.currentTarget.duration ? e.currentTarget.currentTime / e.currentTarget.duration : 0)}
              onEnded={finish}
              onClick={toggle}
              aria-label={video.title}
              sx={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', cursor: 'pointer' }}
            />
          ) : (
            <Box onClick={toggle} sx={{ position: 'absolute', inset: 0, cursor: 'pointer' }}>
              {/* Sampul bergerak pelan sebagai pengganti video. */}
              <Poster video={video} radius={0} sx={{ position: 'absolute', inset: 0, aspectRatio: 'auto', '@keyframes svZoom': { from: { transform: 'scale(1)' }, to: { transform: 'scale(1.12)' } }, animation: 'svZoom 14s ease-in-out infinite alternate', animationPlayState: paused ? 'paused' : 'running' }} />
              {simulated && (
                <Text size="xs" align="center" sx={{ position: 'absolute', top: '46%', left: 24, right: 24, color: '#fff', opacity: 0.75 }}>
                  {video.sample ? 'Video contoh prototype (berkas tidak disertakan).' : 'Berkas video hanya tersimpan di browser tempat video diunggah.'}
                </Text>
              )}
            </Box>
          )}

          {paused && (
            <Box sx={{ position: 'absolute', top: '38%', left: '50%', marginLeft: -32, width: 64, height: 64, borderRadius: 64, background: 'rgba(0,0,0,0.5)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
              <IconPlayerPlayFilled size={30} />
            </Box>
          )}

          {/* Atas: kemajuan, urutan, suara, tutup. */}
          <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, padding: '12px 12px 28px', background: 'linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0))', color: '#fff' }}>
            <Box role="progressbar" aria-label="Kemajuan video" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress * 100)} sx={{ height: 3, borderRadius: 3, background: 'rgba(255,255,255,0.3)', overflow: 'hidden' }}>
              <Box sx={{ height: '100%', width: `${progress * 100}%`, background: '#fff', transition: 'width 100ms linear' }} />
            </Box>
            <Group position="apart" mt={10} noWrap>
              <Text size="xs" sx={{ opacity: 0.9 }}>
                {index + 1} dari {videos.length}
              </Text>
              <Group spacing={8} noWrap>
                {clip.src && (
                  <ActionIcon radius="xl" size={36} sx={round} onClick={() => setMuted((m) => !m)} aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}>
                    {muted ? <IconVolumeOff size={18} /> : <IconVolume size={18} />}
                  </ActionIcon>
                )}
                <ActionIcon ref={closeBtn} radius="xl" size={36} sx={round} onClick={onClose} aria-label="Tutup pemutar">
                  <IconX size={18} />
                </ActionIcon>
              </Group>
            </Group>
          </Box>

          {/* Bawah: jenis, judul, pengunggah, kursus terkait. */}
          <Box sx={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '48px 16px 18px', background: 'linear-gradient(rgba(0,0,0,0), rgba(0,0,0,0.82))', color: '#fff' }}>
            <KindBadge kind={video.kind} filled />
            <Text weight={700} mt={8} sx={{ fontSize: 18, lineHeight: 1.3 }}>
              {video.title}
            </Text>
            {video.caption && (
              <Text size="sm" mt={4} sx={{ opacity: 0.92 }}>
                {video.caption}
              </Text>
            )}
            <Text size="xs" mt={8} sx={{ opacity: 0.8 }}>
              Diunggah oleh {uploaderText(video)}
              {video.publishedAt ? ` · ${formatDate(video.publishedAt)}` : ''}
            </Text>
            {video.courseTitle &&
              (href ? (
                <Button
                  mt={12}
                  fullWidth
                  variant="white"
                  color="dark"
                  rightIcon={<IconChevronRight size={16} />}
                  styles={{ inner: { justifyContent: 'space-between' }, label: { overflow: 'hidden', textOverflow: 'ellipsis' } }}
                  onClick={() => {
                    if (countViews) recordShortVideoEvent(video.id, 'course');
                    onOpenCourse(href);
                  }}
                >
                  Lihat kursus: {video.courseTitle}
                </Button>
              ) : (
                <Text size="xs" mt={8} sx={{ opacity: 0.8 }}>
                  Kursus: {video.courseTitle}
                  {video.className ? ` · ${video.className}` : ''}
                </Text>
              ))}
          </Box>

          {/* Ponsel: tombol di dalam video, selain geser jari. */}
          <Group spacing={8} sx={{ position: 'absolute', right: 10, top: '50%', flexDirection: 'column', display: videos.length > 1 ? undefined : 'none', '@media (min-width: 601px)': { display: 'none' } }}>
            <ActionIcon radius="xl" size={40} sx={round} disabled={index === 0} onClick={() => go(-1)} aria-label="Video sebelumnya">
              <IconChevronUp size={20} />
            </ActionIcon>
            <ActionIcon radius="xl" size={40} sx={round} disabled={index === videos.length - 1} onClick={() => go(1)} aria-label="Video berikutnya">
              <IconChevronDown size={20} />
            </ActionIcon>
          </Group>
        </Box>

        {videos.length > 1 && (
          <Group spacing={10} sx={{ flexDirection: 'column', '@media (max-width: 600px)': { display: 'none' } }}>
            <ActionIcon radius="xl" size={48} sx={round} disabled={index === 0} onClick={() => go(-1)} aria-label="Video sebelumnya">
              <IconChevronUp size={24} />
            </ActionIcon>
            <ActionIcon radius="xl" size={48} sx={round} disabled={index === videos.length - 1} onClick={() => go(1)} aria-label="Video berikutnya">
              <IconChevronDown size={24} />
            </ActionIcon>
          </Group>
        )}
      </Box>
    </Portal>
  );
}
