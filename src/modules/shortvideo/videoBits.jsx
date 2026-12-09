// Bagian kecil Video singkat yang dipakai di Beranda, halaman peserta, dan
// halaman pengelola: sampul tegak 9:16, kartu, lencana status.
import { Badge, Box, Group, Text, UnstyledButton } from '@mantine/core';
import { IconEye, IconPinFilled, IconPlayerPlayFilled } from '@tabler/icons-react';
import { VIDEO_KINDS, VIDEO_STATE } from '@/data/shortVideoData';
import { formatDuration } from '@/data/videoStore';

// Warna sampul untuk video tanpa gambar (video contoh, atau sampul gagal dibuat).
const COVERS = [
  ['#0B3B66', '#1971C2'],
  ['#5F3DC4', '#1C7ED6'],
  ['#087F5B', '#0B7285'],
  ['#862E9C', '#C2255C'],
  ['#D9480F', '#E67700'],
  ['#364FC7', '#0B7285'],
  ['#2B8A3E', '#5C940D'],
  ['#343A40', '#1864AB'],
];

export const uploaderText = (v) => [v.createdBy?.name, v.createdBy?.role, v.createdBy?.org].filter(Boolean).join(' · ');

// Sampul tegak. `children` ditumpuk di atasnya (judul, lencana, tombol).
export function Poster({ video, radius = 14, children, sx }) {
  const [from, to] = COVERS[(video.cover || 0) % COVERS.length];
  return (
    <Box sx={{ position: 'relative', aspectRatio: '9 / 16', borderRadius: radius, overflow: 'hidden', background: `linear-gradient(160deg, ${from}, ${to})`, color: '#fff', ...sx }}>
      {video.poster && <Box component="img" src={video.poster} alt="" loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />}
      {children}
    </Box>
  );
}

export function StateBadge({ state, size = 'sm' }) {
  const s = VIDEO_STATE[state] || VIDEO_STATE.DRAFT;
  return (
    <Badge size={size} variant="light" color={s.color} sx={{ textTransform: 'none' }}>
      {s.label}
    </Badge>
  );
}

export function KindBadge({ kind, size = 'sm', filled }) {
  const k = VIDEO_KINDS[kind] || VIDEO_KINDS.OTHER;
  return (
    <Badge size={size} variant={filled ? 'filled' : 'light'} color={k.color} sx={{ textTransform: 'none' }}>
      {k.label}
    </Badge>
  );
}

// Kartu di baris Beranda dan di halaman Video singkat. Hanya gambar sampul yang
// dimuat; videonya baru diminta saat kartu dibuka.
export function VideoCard({ video, onClick }) {
  return (
    <UnstyledButton onClick={onClick} aria-label={`Putar video: ${video.title}`} sx={{ display: 'block', width: '100%', borderRadius: 14, '&:focus-visible': { outline: '3px solid #3D8BD0', outlineOffset: 2 }, '&:hover .sv-play': { transform: 'scale(1.08)' } }}>
      <Poster video={video}>
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(8,12,20,0.35), rgba(8,12,20,0) 30%, rgba(8,12,20,0) 45%, rgba(8,12,20,0.85))' }} />
        <Group position="apart" noWrap sx={{ position: 'absolute', top: 10, left: 10, right: 10 }}>
          <KindBadge kind={video.kind} filled />
          {video.pinned && <IconPinFilled size={16} aria-label="Disematkan" />}
        </Group>
        <Box className="sv-play" sx={{ position: 'absolute', top: '42%', left: '50%', marginLeft: -22, marginTop: -22, width: 44, height: 44, borderRadius: 44, background: 'rgba(255,255,255,0.92)', color: '#101828', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'transform 120ms ease' }}>
          <IconPlayerPlayFilled size={20} />
        </Box>
        <Box sx={{ position: 'absolute', left: 12, right: 12, bottom: 12 }}>
          <Text weight={700} size="sm" lineClamp={2} sx={{ lineHeight: 1.3 }}>
            {video.title}
          </Text>
          <Text size="xs" mt={2} lineClamp={1} sx={{ opacity: 0.85 }}>
            {video.createdBy?.name} · {video.createdBy?.role}
          </Text>
          <Group spacing={10} mt={4} noWrap>
            <Text size="xs" sx={{ opacity: 0.85 }}>
              {formatDuration(video.seconds)}
            </Text>
            <Group spacing={3} noWrap>
              <IconEye size={13} style={{ opacity: 0.85 }} />
              <Text size="xs" sx={{ opacity: 0.85 }}>
                {(video.views || 0).toLocaleString('id-ID')}
              </Text>
            </Group>
          </Group>
        </Box>
      </Poster>
    </UnstyledButton>
  );
}

// Baris geser berisi kartu tegak: enam kartu di layar lebar, dua setengah di ponsel.
export function VideoScroller({ children }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridAutoFlow: 'column',
        gridAutoColumns: 'max(176px, calc((100% - 80px) / 6))',
        gap: 16,
        overflowX: 'auto',
        scrollSnapType: 'x mandatory',
        paddingBottom: 8,
        '& > *': { scrollSnapAlign: 'start' },
        '@media (max-width: 768px)': { gridAutoColumns: '42%', gap: 12 },
      }}
    >
      {children}
    </Box>
  );
}

// Sampul dari satu bingkai video (potong tengah ke 9:16), disimpan sebagai gambar
// kecil supaya daftar tidak perlu memuat videonya. Gagal → null (pakai warna).
export function capturePoster(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement('video');
    const done = (value) => {
      clearTimeout(timer);
      URL.revokeObjectURL(url);
      resolve(value);
    };
    const timer = setTimeout(() => done(null), 5000);
    v.muted = true;
    v.playsInline = true;
    v.preload = 'auto';
    v.onloadeddata = () => {
      v.currentTime = Math.min(1, (v.duration || 2) / 2);
    };
    v.onseeked = () => {
      try {
        const [W, H] = [270, 480];
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const scale = Math.max(W / v.videoWidth, H / v.videoHeight);
        const [w, h] = [v.videoWidth * scale, v.videoHeight * scale];
        canvas.getContext('2d').drawImage(v, (W - w) / 2, (H - h) / 2, w, h);
        done(canvas.toDataURL('image/jpeg', 0.7));
      } catch {
        done(null);
      }
    };
    v.onerror = () => done(null);
    v.src = url;
  });
}
