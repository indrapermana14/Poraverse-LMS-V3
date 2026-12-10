// Form template sertifikat Versi 1: isian berurutan seperti LMS-v2, tanpa kanvas.
// Semua isian ditulis ke desain yang sama dengan Versi 2 (editor kanvas), jadi
// pengguna bisa berpindah versi tanpa kehilangan isian.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Box, Button, Group, Input, Loader, NumberInput, Paper, Radio, Select, SimpleGrid, Stack, Text, TextInput, Textarea, UnstyledButton } from '@mantine/core';
import { IconCloudUpload, IconInfoCircle, IconQrcode } from '@tabler/icons-react';
import { BG_PRESETS, DEFAULT_LOGO, makeBgPreset, pageSize, withSlot, withoutSignatureImage } from '@/data/certDesign';
import { footerHtml, withFooterHtml } from '@/data/certRich';
import { ENTITIES } from '@/data/seed';
import { TEMPLATE_CATEGORIES } from '@/data/seedExtra';
import { compressImage } from '@/components/imageTools';
import RichTextEditor, { sanitizeHtml } from '@/components/RichTextEditor';
import { Surface } from '@/components/ui';

const BLUE = '#016DB2';
const MAX_BYTES = 5 * 1024 * 1024;
const FILE_HINT = 'Maksimal 5 MB, format png, jpg, atau jpeg.';
const ONE_COL = [{ maxWidth: 'sm', cols: 1 }];
// Isian terkunci tetap terbaca; Instansi setinggi isian di sebelahnya.
const SIGNER_FIELDS = {
  '& input:disabled, & textarea:disabled': { opacity: 1, color: '#495057', WebkitTextFillColor: '#495057' },
  '& textarea': { paddingTop: '6px !important', paddingBottom: '6px !important' },
};

export const LOGO_SLOTS = [
  { slot: 'logo_kiri_atas', label: 'Logo Kiri Atas', required: true },
  { slot: 'logo_kanan_atas', label: 'Logo Kanan Atas', required: true },
  { slot: 'logo_kiri_bawah', label: 'Logo Kiri Bawah' },
  { slot: 'logo_kanan_bawah', label: 'Logo Kanan Bawah' },
];

// Isian nama akun saja; tautan lengkap yang ditempel dirapikan menjadi nama akun.
const SOCIALS = [
  { key: 'instagram', label: 'Instagram', prefix: 'instagram.com/', hosts: 'instagram\\.com' },
  { key: 'twitter', label: 'Twitter/X', prefix: 'x.com/', hosts: 'x\\.com|twitter\\.com' },
  { key: 'youtube', label: 'YouTube', prefix: 'youtube.com/@', hosts: 'youtube\\.com' },
  { key: 'facebook', label: 'Facebook', prefix: 'facebook.com/', hosts: 'facebook\\.com|fb\\.com' },
  { key: 'website', label: 'Website', placeholder: 'corpu.pelindo.co.id' },
];
const toUsername = (v, hosts) =>
  hosts
    ? v
        .replace(new RegExp(`^(https?://)?(www\\.|m\\.)?(${hosts})/`, 'i'), '')
        .replace(/^@/, '')
        .split(/[/?#]/)[0]
    : v;

const slotOf = (design, slot) => design.elements.find((e) => e.slot === slot);

// Isian wajib yang hanya ada di Versi 1. → { kunci: pesan }
export function formV1Problems(t, { restricted, bgMode }) {
  const e = {};
  if (!restricted && bgMode === 'upload' && !t.design.bgImage) e.background = 'Unggah gambar background, atau pilih Gunakan Template';
  LOGO_SLOTS.forEach((l) => {
    if (l.required && !slotOf(t.design, l.slot)?.src) e[l.slot] = 'Logo wajib diunggah';
  });
  if (!(t.signer.heading || '').trim()) e.company = 'Pilih perusahaan';
  return e;
}

function Card({ title, children, id }) {
  return (
    <Surface id={id}>
      <Text weight={700} size="md" mb="md">
        {title}
      </Text>
      <Stack spacing="md">{children}</Stack>
    </Surface>
  );
}

// Pilih berkas gambar lalu perkecil sebelum disimpan.
function usePicker({ onDone, onError, ...opts }) {
  const ref = useRef(null);
  const [busy, setBusy] = useState(false);
  const read = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      const { dataUrl, name } = await compressImage(file, { maxBytes: MAX_BYTES, ...opts });
      onDone(dataUrl, name);
    } catch (e) {
      onError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const input = (
    <input
      ref={ref}
      type="file"
      accept="image/png,image/jpeg"
      hidden
      onChange={(e) => {
        const f = e.target.files?.[0];
        e.target.value = '';
        read(f);
      }}
    />
  );
  return { open: () => ref.current?.click(), read, input, busy };
}

function Dropzone({ title, changeLabel, src, error, onDone, onError, onRemove, maxHeight = 220, ...opts }) {
  const [over, setOver] = useState(false);
  const picker = usePicker({ onDone, onError, ...opts });
  return (
    <Box>
      {picker.input}
      <UnstyledButton
        onClick={picker.open}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          picker.read(e.dataTransfer.files?.[0]);
        }}
        sx={{
          width: '100%',
          minHeight: 190,
          padding: 16,
          borderRadius: 16,
          border: `1px dashed ${error ? '#fa5252' : over ? BLUE : '#4EAEEC'}`,
          background: over ? '#E0F2FE' : '#F8FCFF',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          textAlign: 'center',
        }}
      >
        {src ? (
          <img src={src} alt={title} style={{ maxWidth: '100%', maxHeight, objectFit: 'contain', borderRadius: 6 }} />
        ) : (
          <>
            <Box sx={{ width: 44, height: 44, borderRadius: '50%', background: '#D7E9F7', color: BLUE, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {picker.busy ? <Loader size="sm" /> : <IconCloudUpload size={22} />}
            </Box>
            <Text size="sm" weight={600}>
              {title}
            </Text>
            <Text size="xs" color="dimmed">
              Klik atau seret berkas ke sini
            </Text>
          </>
        )}
        <Text size="sm" weight={600} color={BLUE}>
          {src ? changeLabel : 'Pilih file'}
        </Text>
      </UnstyledButton>
      <Group position="apart" mt={6} spacing="xs">
        <Text size="xs" color="dimmed">
          {FILE_HINT}
        </Text>
        {src && onRemove && (
          <Button size="xs" compact variant="subtle" color="red" onClick={onRemove}>
            Hapus gambar
          </Button>
        )}
      </Group>
      {error && <Input.Error mt={4}>{error}</Input.Error>}
    </Box>
  );
}

function LogoInput({ label, required, el, error, onDone, onRemove, onError }) {
  const picker = usePicker({ onDone, onError, maxWidth: 700, maxHeight: 360, keepAlpha: true });
  const name = !el?.src ? '' : el.src === DEFAULT_LOGO ? 'Logo Pelindo (bawaan)' : el.fileName || 'Logo terpasang';
  return (
    <Input.Wrapper label={label} withAsterisk={required} error={error} description={FILE_HINT} inputWrapperOrder={['label', 'input', 'description', 'error']}>
      {picker.input}
      <Group noWrap spacing="sm" pl="sm" pr={5} py={5} sx={{ border: `1px solid ${error ? '#fa5252' : '#DDE2E8'}`, borderRadius: 10, background: '#fff' }}>
        {el?.src && <img src={el.src} alt={label} style={{ height: 24, maxWidth: 90, objectFit: 'contain', flexShrink: 0 }} />}
        <Text size="sm" color={name ? undefined : 'dimmed'} lineClamp={1} sx={{ flex: '1 1 0', flexGrow: '1 !important', minWidth: 0 }}>
          {name || 'Belum ada file dipilih'}
        </Text>
        {el?.src && !required && (
          <Button size="xs" variant="subtle" color="red" onClick={onRemove} aria-label={`Hapus file ${label}`} sx={{ flexShrink: 0 }}>
            Hapus
          </Button>
        )}
        <Button size="xs" loading={picker.busy} onClick={picker.open} aria-label={`${el?.src ? 'Ganti' : 'Pilih'} file ${label}`} sx={{ flexShrink: 0 }}>
          {el?.src ? 'Ganti file' : 'Pilih file'}
        </Button>
      </Group>
    </Input.Wrapper>
  );
}

function PresetPicker({ design, page, onPick }) {
  const { w, h } = pageSize(page.orientation, page.size);
  const tiles = useMemo(() => [{ id: null, label: 'Polos' }, ...BG_PRESETS.map((p) => ({ ...p, src: makeBgPreset(p.id, w, h) }))], [w, h]);
  return (
    <SimpleGrid cols={5} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 3 }, { maxWidth: 'xs', cols: 2 }]}>
      {tiles.map((p) => {
        const active = !design.bgImage && (design.bgPreset || null) === p.id;
        return (
          <UnstyledButton key={p.label} onClick={() => onPick(p.id)} aria-pressed={active} sx={{ border: `2px solid ${active ? BLUE : '#E4E8EE'}`, borderRadius: 12, overflow: 'hidden' }}>
            <Box sx={{ aspectRatio: `${w} / ${h}`, background: design.bgColor }}>{p.src && <img src={p.src} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />}</Box>
            <Text size="xs" weight={600} px={10} py={6} color={active ? BLUE : undefined}>
              {p.label}
            </Text>
          </UnstyledButton>
        );
      })}
    </SimpleGrid>
  );
}

export default function TemplateFormV1({ t, set, setSigner, setDesign, errors, clearError, signatures, restricted, bgMode, setBgMode, onError }) {
  const { design, signer } = t;
  const setValidity = (patch) => set({ validity: { ...t.validity, ...patch } });

  // Perusahaan = instansi di atas tanda tangan. Template baru: entitas pembuatnya.
  useEffect(() => {
    if (!t.id && !signer.heading) setSigner({ heading: (ENTITIES.find((e) => e.id === t.entityId) || ENTITIES[0]).name.toUpperCase() });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const companies = useMemo(() => {
    const list = ENTITIES.map((e) => ({ value: e.name.toUpperCase(), label: e.name }));
    if (signer.heading && !list.some((c) => c.value === signer.heading)) list.unshift({ value: signer.heading, label: signer.heading.split('\n').filter(Boolean).join(' · ') });
    return list;
  }, [signer.heading]);

  const manual = signer.mode !== 'preset';
  // Tanda tangan selalu QR Code (permintaan user 2026-12-10); gambar lama dilepas.
  const hasSignImage = !!slotOf(design, 'signature_image');
  useEffect(() => {
    if (hasSignImage) setDesign(withoutSignatureImage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasSignImage]);

  const changeMode = (mode) => {
    if (mode === signer.mode) return;
    setSigner({ mode, presetId: null, name: '', nipp: '', title: '' });
    clearError('signer', 'signerNipp', 'signerTitle');
  };
  const pickPreset = (id) => {
    const p = signatures.find((s) => s.id === id);
    if (!p) return;
    setSigner({ presetId: p.id, name: p.name, nipp: p.nipp || '', title: p.title, heading: p.heading || signer.heading });
    clearError('signer', 'signerNipp', 'signerTitle', 'company');
  };
  const signerError = errors.signer || errors.signerTitle || errors.signerNipp;

  const links = slotOf(design, 'social')?.links || {};
  const setLink = (key, value) => setDesign((d) => withSlot(d, 'social', { links: { ...(slotOf(d, 'social')?.links || {}), [key]: value } }, t));
  const setFooter = (html) => setDesign((d) => withFooterHtml(withSlot(d, 'footer', {}, t), sanitizeHtml(html)));

  return (
    <>
      <Card title="Informasi Template">
        <TextInput
          label="Nama Template"
          placeholder="Template Sertifikat Pelatihan Umum"
          description="Masukkan nama template yang mudah dikenali"
          inputWrapperOrder={['label', 'input', 'description', 'error']}
          withAsterisk
          value={t.title}
          onChange={(e) => set({ title: e.currentTarget.value })}
          error={errors.title}
        />
        <Textarea
          label="Deskripsi Template"
          placeholder="Tulis deskripsi template di sini..."
          description={`${(t.desc || '').length}/200 karakter`}
          inputWrapperOrder={['label', 'input', 'description', 'error']}
          autosize
          minRows={3}
          maxLength={200}
          value={t.desc}
          onChange={(e) => set({ desc: e.currentTarget.value })}
          error={errors.desc}
        />
        <SimpleGrid cols={2} spacing="md" breakpoints={ONE_COL}>
          <Select
            label="Kategori"
            withAsterisk
            placeholder="Pilih kategori"
            data={Object.entries(TEMPLATE_CATEGORIES).map(([value, c]) => ({ value, label: c.label }))}
            value={t.category}
            onChange={(v) => set({ category: v })}
          />
          <Select
            label="Status Template"
            withAsterisk
            data={[
              { value: 'ACTIVE', label: 'Aktif' },
              { value: 'INACTIVE', label: 'Nonaktif' },
            ]}
            value={t.status}
            onChange={(v) => set({ status: v })}
          />
        </SimpleGrid>
        <Box>
          <Radio.Group label="Masa Aktif Sertifikat" withAsterisk value={t.validity.lifetime ? 'life' : 'limited'} onChange={(v) => setValidity({ lifetime: v === 'life' })}>
            <Radio value="limited" label="Jangka waktu tertentu" />
            <Radio value="life" label="Seumur hidup" />
          </Radio.Group>
          {!t.validity.lifetime && (
            <Group spacing="xs" mt="xs" align="flex-start">
              <NumberInput aria-label="Lama masa aktif" min={1} max={50} value={t.validity.value} onChange={(v) => setValidity({ value: v ?? '' })} error={errors.validity} sx={{ width: 110 }} />
              <Select
                aria-label="Satuan masa aktif"
                data={[
                  { value: 'YEAR', label: 'Tahun' },
                  { value: 'MONTH', label: 'Bulan' },
                ]}
                value={t.validity.unit}
                onChange={(v) => setValidity({ unit: v })}
                sx={{ width: 120 }}
              />
              <Text size="xs" color="dimmed" mt={10}>
                sejak tanggal terbit
              </Text>
            </Group>
          )}
        </Box>
      </Card>

      <Card title="Pengaturan Template">
        {restricted ? (
          <Alert color="gray" radius="md" icon={<IconInfoCircle size={18} />}>
            Anda dapat mengubah logo, penandatangan, dan footer. Background mengikuti desain resmi Admin Corpu Pusat.
          </Alert>
        ) : (
          <Box>
            <Radio.Group
              label="Background"
              value={bgMode}
              onChange={(v) => {
                setBgMode(v);
                clearError('background');
              }}
              mb="sm"
            >
              <Radio value="template" label="Gunakan Template" />
              <Radio value="upload" label="Upload Gambar" />
            </Radio.Group>
            {bgMode === 'template' ? (
              <PresetPicker design={design} page={t} onPick={(id) => setDesign((d) => ({ ...d, bgPreset: id, bgImage: null }))} />
            ) : (
              <Dropzone
                title="Upload Background"
                changeLabel="Ganti background"
                src={design.bgImage}
                error={errors.background}
                maxWidth={1684}
                maxHeight={1684}
                onError={onError}
                onDone={(src) => {
                  setDesign((d) => ({ ...d, bgImage: src, bgPreset: null, bgFit: d.bgFit || 'cover' }));
                  clearError('background');
                }}
                // Kembali ke background bawaan supaya sertifikat tidak polos.
                onRemove={() => {
                  setDesign((d) => ({ ...d, bgImage: null, bgPreset: 'ornamen' }));
                  setBgMode('template');
                }}
              />
            )}
          </Box>
        )}

        <SimpleGrid cols={2} spacing="md" breakpoints={ONE_COL}>
          {LOGO_SLOTS.map((l) => (
            <LogoInput
              key={l.slot}
              label={l.label}
              required={l.required}
              onRemove={() => setDesign((d) => withSlot(d, l.slot, { src: null, fileName: null }, t))}
              el={slotOf(design, l.slot)}
              error={errors[l.slot]}
              onError={onError}
              onDone={(src, fileName) => {
                setDesign((d) => withSlot(d, l.slot, { src, fileName }, t));
                clearError(l.slot);
              }}
            />
          ))}
        </SimpleGrid>

        <Box>
          <Group position="apart" mb={4}>
            <Text size="sm" weight={500}>
              Footer Data
            </Text>
            <Button size="xs" compact variant="default" onClick={() => setFooter('')}>
              Hapus isi
            </Button>
          </Group>
          <RichTextEditor label="Footer Data" value={footerHtml(design)} onChange={setFooter} placeholder="Nama perusahaan, alamat, telepon, dan email" minHeight={110} />
        </Box>

        <Select
          label="Company"
          description="Nama perusahaan yang tampil di atas tanda tangan. Sama dengan Instansi di bagian Penandatangan."
          inputWrapperOrder={['label', 'input', 'description', 'error']}
          withAsterisk
          searchable
          placeholder="Pilih perusahaan"
          data={companies}
          value={signer.heading || null}
          onChange={(v) => {
            if (!v) return;
            setSigner({ heading: v });
            clearError('company');
          }}
          error={errors.company}
        />

        <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
          <Text size="sm" weight={600} mb="sm">
            Social Media Links
          </Text>
          <SimpleGrid cols={5} spacing="sm" breakpoints={[{ maxWidth: 1600, cols: 3 }, { maxWidth: 'sm', cols: 1 }]}>
            {SOCIALS.map((s) => (
              <TextInput
                key={s.key}
                label={s.label}
                placeholder={s.placeholder || 'nama akun'}
                icon={
                  s.prefix && (
                    <Text size={11} color="dimmed">
                      {s.prefix}
                    </Text>
                  )
                }
                iconWidth={s.prefix ? s.prefix.length * 6 + 18 : undefined}
                value={toUsername(links[s.key] || '', s.hosts)}
                onChange={(e) => setLink(s.key, toUsername(e.currentTarget.value.trimStart(), s.hosts))}
              />
            ))}
          </SimpleGrid>
        </Paper>
      </Card>

      <Card title="Penandatangan" id="signer-form">
        <Radio.Group value={manual ? 'manual' : 'preset'} onChange={changeMode} aria-label="Sumber penandatangan">
          <Radio value="manual" label="Input Manual" />
          <Radio value="preset" label="Pilih dari Data Penandatangan" />
        </Radio.Group>
        {!manual && (
          <Select
            label="Data Penandatangan"
            withAsterisk
            searchable
            nothingFound="Penandatangan tidak ditemukan"
            placeholder={signatures.length ? 'Cari nama atau NIPP penandatangan' : 'Belum ada penandatangan aktif'}
            data={signatures.map((s) => ({ value: s.id, label: [s.name, s.nipp].filter(Boolean).join(' · ') }))}
            value={signer.presetId}
            onChange={pickPreset}
            error={signerError}
          />
        )}
        {/* Data yang tampil saat QR Code dipindai. Input Manual: diketik sendiri, termasuk
            pejabat di luar data pegawai; dari data penandatangan: terisi otomatis. */}
        {(manual || signer.name) && (
          <SimpleGrid cols={2} spacing="md" breakpoints={ONE_COL} sx={SIGNER_FIELDS}>
            <TextInput
              label="Nama Penandatangan"
              withAsterisk={manual}
              disabled={!manual}
              placeholder="Tulis nama lengkap"
              value={signer.name || ''}
              onChange={(e) => {
                setSigner({ name: e.currentTarget.value });
                clearError('signer');
              }}
              error={manual && errors.signer}
            />
            <TextInput
              label="NIPP"
              disabled={!manual}
              placeholder={manual ? 'Kosongkan bila bukan pegawai' : '-'}
              inputMode="numeric"
              value={signer.nipp || ''}
              onChange={(e) => {
                setSigner({ nipp: e.currentTarget.value.replace(/\D/g, '').slice(0, 10) });
                clearError('signerNipp');
              }}
              error={manual && errors.signerNipp}
            />
            <TextInput
              label="Jabatan"
              withAsterisk={manual}
              disabled={!manual}
              placeholder="Tulis jabatan"
              value={signer.title || ''}
              onChange={(e) => {
                setSigner({ title: e.currentTarget.value });
                clearError('signerTitle');
              }}
              error={manual && errors.signerTitle}
            />
            <Textarea
              label="Instansi"
              withAsterisk={manual}
              disabled={!manual}
              autosize
              minRows={1}
              placeholder="Tulis nama instansi"
              value={signer.heading || ''}
              onChange={(e) => {
                setSigner({ heading: e.currentTarget.value });
                clearError('company');
              }}
              error={manual && errors.company && 'Isi instansi penandatangan'}
            />
          </SimpleGrid>
        )}
        <Box>
          <Text size="sm" weight={500} mb={4}>
            Tanda tangan
          </Text>
          <Group spacing="md" noWrap p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14, background: '#F8FAFC' }}>
            <IconQrcode size={48} stroke={1.2} style={{ flexShrink: 0 }} />
            <Text size="sm" color="dimmed">
              Berupa QR Code yang dibuat otomatis saat sertifikat terbit.
            </Text>
          </Group>
        </Box>
      </Card>
    </>
  );
}
