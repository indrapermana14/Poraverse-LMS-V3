// Satu banner Beranda Portaverse: gambar mengisi seluruh banner, judul dan
// keterangan di atas lapisan gelap supaya tetap terbaca. Dipakai di carousel
// Beranda dan sebagai pratinjau di form Kelola Banner.
import { Box, Text } from '@mantine/core';
import { IconBuildingCommunity } from '@tabler/icons-react';
import { SAMPLE_ART } from '@/data/bannerData';
import { MediaImage } from '@/modules/partnerProfile/media';
import { BannerArt } from '../art';

// Gambar bawaan banner contoh (data contoh belum punya berkas gambar).
export function SampleImage({ kind, artSize = 250 }) {
  const s = SAMPLE_ART[kind] || SAMPLE_ART.EVENT;
  return (
    <Box sx={{ position: 'absolute', inset: 0, background: `linear-gradient(120deg, ${s.from} 0%, ${s.to} 100%)`, overflow: 'hidden' }}>
      <Box sx={{ position: 'absolute', right: -60, top: -80, width: 300, height: 300, borderRadius: '50%', background: 'rgba(255,255,255,0.06)' }} />
      <Box sx={{ position: 'absolute', right: 'clamp(16px, 4vw, 56px)', top: '50%', transform: 'translateY(-50%)', '@media (max-width: 768px)': { right: -24, opacity: 0.35 }, '@media (max-width: 600px)': { right: 12, opacity: 1, transform: 'translateY(-50%) scale(0.42)', transformOrigin: 'right center' } }}>
        <BannerArt kind={kind} accent={s.accent} size={artSize} />
      </Box>
    </Box>
  );
}

// b: { title, description, organizer, image, sample }. imageSrc: gambar pratinjau di form.
// Di ponsel gambar tampil utuh (3 : 1) di atas, teks di bawahnya; di layar lebih
// besar teks berada di atas gambar dengan lapisan gelap di kiri.
const PHONE = '@media (max-width: 600px)';

export default function BannerSlide({ b, imageSrc }) {
  return (
    <Box
      sx={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 20,
        width: '100%',
        // Tinggi mengikuti lebar layar dengan batas 220–300 px; gambar dipotong rata tengah.
        height: 'clamp(220px, 26vw, 300px)',
        background: '#101828',
        color: '#fff',
        display: 'flex',
        alignItems: 'flex-end',
        [PHONE]: { height: 'auto', borderRadius: 16, flexDirection: 'column', alignItems: 'stretch' },
      }}
    >
      <Box sx={{ position: 'absolute', inset: 0, [PHONE]: { position: 'relative', inset: 'auto', width: '100%', aspectRatio: '1600 / 520', flexShrink: 0 } }}>
        {imageSrc ? (
          <Box component="img" src={imageSrc} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        ) : b.image?.id ? (
          <MediaImage id={b.image.id} />
        ) : (
          <SampleImage kind={b.sample} artSize={250} />
        )}
      </Box>
      {/* Lapisan gelap di kiri supaya teks terbaca di atas gambar apa pun. */}
      <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(16,24,40,0.78) 0%, rgba(16,24,40,0.45) 45%, rgba(16,24,40,0) 75%)', [PHONE]: { display: 'none' } }} />

      <Box sx={{ position: 'relative', zIndex: 1, padding: '26px 30px', maxWidth: 620, display: 'flex', flexDirection: 'column', gap: 8, [PHONE]: { padding: '14px 16px 16px', gap: 6, maxWidth: 'none' } }}>
        {b.organizer && (
          <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start', background: 'rgba(255,255,255,0.16)', borderRadius: 6, padding: '3px 8px' }}>
            <IconBuildingCommunity size={14} />
            <Text size="xs" weight={600}>
              {b.organizer}
            </Text>
          </Box>
        )}
        <Text component="h3" m={0} weight={800} sx={{ fontSize: 26, lineHeight: 1.2, letterSpacing: -0.3, textShadow: '0 1px 8px rgba(0,0,0,0.25)', [PHONE]: { fontSize: 18 } }}>
          {b.title || 'Judul banner'}
        </Text>
        {b.description && (
          <Text size="sm" sx={{ opacity: 0.92, lineHeight: 1.5 }} lineClamp={2}>
            {b.description}
          </Text>
        )}
      </Box>
    </Box>
  );
}
