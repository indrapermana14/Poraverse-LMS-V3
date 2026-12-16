// Form banner Beranda Portaverse (Superadmin dan Admin Corpu Pusat).
// Isinya: gambar (wajib), judul, keterangan, penyelenggara, dan masa tayang.
// Banner langsung terbit saat disimpan; tayang mengikuti tanggal mulai.
import { useEffect, useState } from 'react';
import { Box, Button, FileButton, Group, Loader, Modal, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconAlertTriangle, IconPhotoUp, IconRefresh, IconTrash } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { BANNER_IMAGE, BANNER_LIMITS, formatBytes } from '@/data/bannerData';
import { useSaveBanner } from '@/data/hooks';
import { putVideo } from '@/data/videoStore';
import { SectionLabel } from '@/components/ui';
import { compressImage } from '@/components/imageTools';
import { removeMedia, useMediaUrl } from '@/modules/partnerProfile/media';
import BannerSlide, { SampleImage } from './BannerSlide';

const iso = (d) => (d ? dayjs(d).format('YYYY-MM-DD') : null);
const toDate = (s) => (s ? dayjs(s).toDate() : null);
const date = { locale: 'id', inputFormat: 'D MMM YYYY', zIndex: 400, withinPortal: true };
const counter = (v, max) => `${(v || '').length}/${max}`;
const RATIO = BANNER_IMAGE.width / BANNER_IMAGE.height;
const RULES = `${BANNER_IMAGE.formats} · maksimal ${formatBytes(BANNER_IMAGE.maxBytes)} · minimal ${BANNER_IMAGE.minWidth} × ${BANNER_IMAGE.minHeight} piksel · disarankan ${BANNER_IMAGE.width} × ${BANNER_IMAGE.height} piksel (±3 : 1)`;

const blank = () => ({ title: '', description: '', organizer: '', image: null, sample: null, from: iso(new Date()), until: iso(dayjs().add(30, 'day')) });

// Gambar diperiksa, diperkecil sampai lebar 1600 piksel bila lebih besar, lalu disimpan di browser.
async function storeBannerImage(file) {
  if (!/image\/(png|jpe?g)/.test(file.type)) throw new Error(`Format gambar harus ${BANNER_IMAGE.formats}.`);
  if (file.size > BANNER_IMAGE.maxBytes) throw new Error(`Ukuran berkas ${formatBytes(file.size)}. Maksimal ${formatBytes(BANNER_IMAGE.maxBytes)}.`);
  const out = await compressImage(file, { maxWidth: BANNER_IMAGE.width, maxHeight: 4000, maxBytes: BANNER_IMAGE.maxBytes });
  if (out.naturalWidth < BANNER_IMAGE.minWidth || out.naturalHeight < BANNER_IMAGE.minHeight)
    throw new Error(`Gambar ${out.naturalWidth} × ${out.naturalHeight} piksel terlalu kecil. Minimal ${BANNER_IMAGE.minWidth} × ${BANNER_IMAGE.minHeight} piksel supaya tetap tajam.`);
  const blob = await (await fetch(out.dataUrl)).blob();
  const id = await putVideo(`bn-img-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, blob);
  return { id, name: file.name, width: out.width, height: out.height, bytes: blob.size, originalWidth: out.naturalWidth, originalHeight: out.naturalHeight, originalBytes: file.size };
}

function ImageInfo({ image }) {
  const resized = image.originalWidth !== image.width || image.originalBytes !== image.bytes;
  const ratio = image.width / image.height;
  const cropped = Math.abs(ratio - RATIO) / RATIO > 0.15;
  return (
    <Stack spacing={2} sx={{ minWidth: 0 }}>
      <Text size="sm" weight={600} lineClamp={1}>
        {image.name}
      </Text>
      <Text size="xs" color="dimmed">
        {image.width} × {image.height} piksel · {formatBytes(image.bytes)}
        {resized ? ` (asli ${image.originalWidth} × ${image.originalHeight} piksel · ${formatBytes(image.originalBytes)}, diperkecil otomatis)` : ''}
      </Text>
      {cropped && (
        <Group spacing={4} noWrap align="flex-start">
          <IconAlertTriangle size={14} color="#DC6803" style={{ flexShrink: 0, marginTop: 2 }} />
          <Text size="xs" color="orange.8">
            Perbandingan gambar bukan ±3 : 1. Bagian {ratio < RATIO ? 'atas dan bawah' : 'kiri dan kanan'} akan terpotong di Beranda; lihat pratinjau.
          </Text>
        </Group>
      )}
    </Stack>
  );
}

export default function BannerForm({ value, onClose }) {
  const save = useSaveBanner();
  const [f, setF] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [imgError, setImgError] = useState('');
  const [drag, setDrag] = useState(false);
  const imageSrc = useMediaUrl(f?.image?.id);

  useEffect(() => {
    setF(value && (value.id ? { ...blank(), ...value } : blank()));
    setImgError('');
  }, [value]);
  if (!f) return null;

  const set = (key) => (v) => setF((x) => ({ ...x, [key]: v }));
  const editing = !!value?.id;
  const hasImage = !!f.image?.id || !!f.sample;
  // Gambar unggahan yang belum tersimpan dihapus lagi bila diganti atau form dibatalkan.
  const dropUnsaved = (image) => image?.id && image.id !== value?.image?.id && removeMedia(image.id);

  const upload = async (file) => {
    if (!file) return;
    setImgError('');
    setUploading(true);
    try {
      const image = await storeBannerImage(file);
      dropUnsaved(f.image);
      setF((x) => ({ ...x, image, sample: null }));
    } catch (e) {
      setImgError(e.message || 'Gambar tidak bisa diunggah.');
    } finally {
      setUploading(false);
    }
  };
  const clearImage = () => {
    dropUnsaved(f.image);
    setF((x) => ({ ...x, image: null, sample: null }));
  };
  const cancel = () => {
    dropUnsaved(f.image);
    onClose();
  };
  const dropProps = {
    onDragOver: (e) => {
      e.preventDefault();
      setDrag(true);
    },
    onDragLeave: () => setDrag(false),
    onDrop: (e) => {
      e.preventDefault();
      setDrag(false);
      upload(e.dataTransfer.files?.[0]);
    },
  };

  return (
    <Modal opened onClose={cancel} size={820} title={<Text weight={700}>{editing ? 'Ubah banner' : 'Tambah banner'}</Text>} zIndex={300}>
      <Stack spacing="md">
        <Box>
          <Text size="sm" weight={500}>
            Gambar banner <span style={{ color: '#fa5252' }}>*</span>
          </Text>
          <Text size="xs" color="dimmed">
            {RULES}
          </Text>
          <Text size="xs" color="dimmed" mb={6}>
            Judul dan keterangan tampil di kiri bawah gambar. Letakkan logo atau teks penting di tengah gambar, karena tepi atas dan bawah bisa terpotong di layar lebar.
          </Text>
          {hasImage ? (
            <Box {...dropProps} sx={{ border: `1px solid ${drag ? '#0B5FA5' : '#E4E8EE'}`, borderRadius: 14, padding: 10 }}>
              <Box sx={{ position: 'relative', borderRadius: 10, overflow: 'hidden', aspectRatio: `${BANNER_IMAGE.width} / ${BANNER_IMAGE.height}`, background: '#F2F4F7' }}>
                {f.image?.id ? (
                  imageSrc ? (
                    <Box component="img" src={imageSrc} alt={`Gambar banner ${f.title}`} sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                  ) : (
                    <Loader size="sm" sx={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                  )
                ) : (
                  <SampleImage kind={f.sample} artSize={180} />
                )}
              </Box>
              <Group position="apart" mt="sm" noWrap align="flex-start">
                {f.image?.id ? (
                  <ImageInfo image={f.image} />
                ) : (
                  <Text size="xs" color="dimmed">
                    Gambar bawaan banner contoh. Unggah gambar untuk menggantinya.
                  </Text>
                )}
                <Group spacing={6} noWrap>
                  <FileButton accept={BANNER_IMAGE.accept} onChange={upload}>
                    {(props) => (
                      <Button {...props} size="xs" variant="default" leftIcon={<IconRefresh size={14} />} loading={uploading}>
                        Ganti
                      </Button>
                    )}
                  </FileButton>
                  {f.image?.id && (
                    <Button size="xs" variant="subtle" color="red" leftIcon={<IconTrash size={14} />} onClick={clearImage}>
                      Hapus
                    </Button>
                  )}
                </Group>
              </Group>
            </Box>
          ) : (
            <FileButton accept={BANNER_IMAGE.accept} onChange={upload}>
              {(props) => (
                <Box
                  component="button"
                  type="button"
                  {...props}
                  {...dropProps}
                  disabled={uploading}
                  sx={(t) => ({
                    width: '100%',
                    height: 200,
                    border: `2px dashed ${imgError ? t.colors.red[5] : drag ? t.colors.pelindo[6] : '#D0D5DD'}`,
                    borderRadius: 14,
                    background: drag ? t.colors.pelindo[0] : '#F9FAFB',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 6,
                    color: '#475467',
                    font: 'inherit',
                    '&:hover': { borderColor: t.colors.pelindo[5], background: t.colors.pelindo[0] },
                  })}
                >
                  {uploading ? <Loader size="sm" /> : <IconPhotoUp size={32} stroke={1.5} />}
                  <Text size="sm" weight={600}>
                    {uploading ? 'Memeriksa dan memperkecil gambar…' : 'Pilih gambar atau tarik ke sini'}
                  </Text>
                  <Text size="xs" color="dimmed">
                    Ukuran ideal {BANNER_IMAGE.width} × {BANNER_IMAGE.height} piksel
                  </Text>
                </Box>
              )}
            </FileButton>
          )}
          {imgError && (
            <Text size="xs" color="red" mt={6}>
              {imgError}
            </Text>
          )}
        </Box>

        <TextInput label="Judul" withAsterisk maxLength={BANNER_LIMITS.title} description={counter(f.title, BANNER_LIMITS.title)} placeholder="Mis. Lomba Inovasi Pelabuhan 2027" value={f.title} onChange={(e) => set('title')(e.currentTarget.value)} />
        <Textarea label="Keterangan singkat" maxLength={BANNER_LIMITS.description} description={`Satu sampai dua kalimat · ${counter(f.description, BANNER_LIMITS.description)}`} autosize minRows={2} value={f.description} onChange={(e) => set('description')(e.currentTarget.value)} />
        <SimpleGrid cols={3} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <TextInput label="Penyelenggara" withAsterisk maxLength={BANNER_LIMITS.organizer} placeholder="Mis. Divisi Pengembangan SDM" value={f.organizer} onChange={(e) => set('organizer')(e.currentTarget.value)} />
          <DatePicker {...date} label="Mulai tayang" withAsterisk clearable={false} value={toDate(f.from)} onChange={(d) => set('from')(iso(d))} />
          <DatePicker {...date} label="Berakhir tayang" withAsterisk value={toDate(f.until)} minDate={toDate(f.from)} onChange={(d) => set('until')(iso(d))} />
        </SimpleGrid>
        <Text size="xs" color="dimmed" mt={-8}>
          Banner tampil untuk semua pegawai selama masa tayang. Banner baru tampil paling depan; paling banyak {BANNER_LIMITS.live} banner tampil bergantian.
        </Text>

        {hasImage && (
          <Box>
            <SectionLabel>Pratinjau di Beranda Portaverse</SectionLabel>
            <Box mt={6}>
              <BannerSlide b={f} imageSrc={imageSrc || undefined} />
            </Box>
          </Box>
        )}

        <Group position="right" mt="xs">
          <Button variant="default" onClick={cancel}>
            Batal
          </Button>
          <Button loading={save.isLoading} disabled={uploading} onClick={() =>
              save.mutate(
                { id: value?.id, data: f },
                {
                  onSuccess: () => {
                    // Gambar lama yang sudah diganti tidak dipakai lagi.
                    if (value?.image?.id && value.image.id !== f.image?.id) removeMedia(value.image.id);
                    onClose();
                  },
                },
              )
            }>
            {editing ? 'Simpan perubahan' : 'Terbitkan'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
