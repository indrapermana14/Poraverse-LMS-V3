// Satu form "Ubah profil" untuk pemilik profil (Vendor atau Subcon).
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Drawer, FileButton, Group, MultiSelect, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { IconInfoCircle, IconPhoto, IconTrash } from '@tabler/icons-react';
import { useSavePartnerProfile } from '@/data/partnerProfileHooks';
import { PROFILE_LIMIT, profileProblems } from '@/data/partnerProfileApi';
import { RUMPUN_NAMES, functionsOf } from '@/data/orgData';
import { SectionLabel } from '@/components/ui';
import { IMAGE_ACCEPT, IMAGE_RULE, MediaImage, removeMedia, storeImage } from './media';

const fnOptions = (rumpun) => (rumpun.length ? rumpun : RUMPUN_NAMES).flatMap((r) => functionsOf(r).map((f) => ({ value: f, label: f, group: r })));
const pick = { searchable: true, clearable: true, withinPortal: true, zIndex: 400, nothingFound: 'Tidak ditemukan' };

function ImageField({ label, hint, id, shape, busy, error, onPick, onRemove }) {
  const logo = shape === 'logo';
  return (
    <Box>
      <Text size="sm" weight={500} mb={6}>
        {label}
      </Text>
      <Group spacing="md" align="center" noWrap={logo}>
        <Box
          sx={{
            width: logo ? 88 : '100%',
            height: logo ? 88 : 120,
            flexShrink: 0,
            borderRadius: logo ? 18 : 12,
            border: '1px dashed #C9D1DC',
            background: '#F8FAFC',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <MediaImage id={id} alt={label} fit={logo ? 'contain' : 'cover'} fallback={<IconPhoto size={26} color="#98A2B3" />} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Group spacing="xs">
            <FileButton accept={IMAGE_ACCEPT} onChange={(file) => file && onPick(file)}>
              {(props) => (
                <Button {...props} variant="default" size="xs" loading={busy}>
                  {id ? 'Ganti gambar' : 'Pilih gambar'}
                </Button>
              )}
            </FileButton>
            {id && (
              <Button variant="subtle" color="red" size="xs" leftIcon={<IconTrash size={14} />} onClick={onRemove}>
                Hapus
              </Button>
            )}
          </Group>
          <Text size="xs" color={error ? 'red' : 'dimmed'} mt={6}>
            {error || hint}
          </Text>
        </Box>
      </Group>
    </Box>
  );
}

export default function ProfileForm({ opened, onClose, kind, data }) {
  const save = useSavePartnerProfile();
  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(null);
  // Gambar yang baru diunggah tetapi belum disimpan; dibuang bila form dibatalkan.
  const fresh = useRef([]);

  useEffect(() => {
    if (!opened) return;
    setV({ ...data.profile, rumpun: [...data.profile.rumpun], fields: [...data.profile.fields] });
    setErrors({});
    fresh.current = [];
  }, [opened]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!v) return null;
  const label = kind === 'vendor' ? 'Vendor' : 'Subcon';
  const set = (key) => (value) => {
    setV((x) => ({ ...x, [key]: value }));
    setErrors((x) => ({ ...x, [key]: null }));
  };
  const text = (key) => (e) => set(key)(e.currentTarget.value);

  const pickImage = (slot) => async (file) => {
    setBusy(slot);
    setErrors((x) => ({ ...x, [slot]: null }));
    try {
      const id = await storeImage(file, IMAGE_RULE[slot]);
      fresh.current.push(id);
      setV((x) => ({ ...x, [`${slot}Id`]: id }));
    } catch (e) {
      setErrors((x) => ({ ...x, [slot]: e.message || 'Gambar tidak bisa dipakai.' }));
    } finally {
      setBusy(null);
    }
  };

  const close = () => {
    fresh.current.forEach(removeMedia);
    fresh.current = [];
    onClose();
  };

  const submit = () => {
    const problems = profileProblems(v);
    setErrors(problems);
    if (Object.keys(problems).length) return;
    save.mutate(
      { kind, id: data.partner.id, values: v },
      {
        onSuccess: () => {
          const kept = [v.logoId, v.coverId];
          [data.profile.logoId, data.profile.coverId, ...fresh.current].filter((id) => id && !kept.includes(id)).forEach(removeMedia);
          fresh.current = [];
          onClose();
        },
      },
    );
  };

  return (
    <Drawer
      opened={opened}
      onClose={close}
      position="right"
      size="min(600px, 100vw)"
      padding="lg"
      closeOnClickOutside={false}
      title={<Text weight={700}>Ubah profil {label}</Text>}
      styles={{ drawer: { overflowY: 'auto' } }}
    >
      <Stack spacing="lg" pb="xl">
        <Alert color="gray" icon={<IconInfoCircle size={18} />} radius="md">
          <Text size="sm">
            Nama, PIC, email{kind === 'vendor' ? ', telepon, tipe, dan masa berlaku' : ''} dikelola {kind === 'vendor' ? 'Admin Corpu' : 'Vendor induk Anda'}. Hubungi mereka bila data itu perlu diubah.
          </Text>
        </Alert>

        <Box>
          <SectionLabel>Tampilan</SectionLabel>
          <Stack spacing="md">
            <ImageField label="Logo" hint="PNG atau JPG, maksimal 5 MB. Paling baik berbentuk persegi." id={v.logoId} shape="logo" busy={busy === 'logo'} error={errors.logo} onPick={pickImage('logo')} onRemove={() => set('logoId')(null)} />
            <ImageField label="Gambar sampul" hint="PNG atau JPG, maksimal 5 MB. Gambar melebar, misalnya foto kegiatan pelatihan." id={v.coverId} shape="cover" busy={busy === 'cover'} error={errors.cover} onPick={pickImage('cover')} onRemove={() => set('coverId')(null)} />
          </Stack>
        </Box>

        <Box>
          <SectionLabel>Tentang {label}</SectionLabel>
          <Stack spacing="md">
            <Textarea
              label="Tentang"
              description={`Ceritakan singkat perusahaan Anda: pengalaman, keahlian, dan jenis pelatihan. ${v.about.length}/${PROFILE_LIMIT.about} huruf.`}
              placeholder="Contoh: Kami menyelenggarakan pelatihan operasional pelabuhan sejak 2012."
              autosize
              minRows={4}
              maxRows={10}
              value={v.about}
              onChange={text('about')}
              error={errors.about}
            />
            <TextInput label="Alamat kantor" placeholder="Jalan, kota" value={v.address} onChange={text('address')} error={errors.address} />
            <TextInput label="Situs web" placeholder="namaperusahaan.co.id" value={v.website} onChange={text('website')} error={errors.website} />
          </Stack>
        </Box>

        <Box>
          <SectionLabel>Rumpun jabatan dan bidang terkait</SectionLabel>
          <Stack spacing="md">
            <MultiSelect
              label="Rumpun jabatan"
              description="Rumpun jabatan yang biasa Anda layani."
              placeholder="Pilih rumpun jabatan"
              data={RUMPUN_NAMES}
              value={v.rumpun}
              // Bidang dari rumpun yang dilepas ikut dilepas.
              onChange={(rumpun) => setV((x) => ({ ...x, rumpun, fields: x.fields.filter((f) => fnOptions(rumpun).some((o) => o.value === f)) }))}
              {...pick}
            />
            <MultiSelect
              label="Bidang terkait"
              description="Fungsi jabatan yang menjadi keahlian Anda."
              placeholder={v.rumpun.length ? 'Pilih bidang' : 'Pilih bidang dari semua rumpun'}
              data={fnOptions(v.rumpun)}
              value={v.fields}
              onChange={set('fields')}
              {...pick}
            />
          </Stack>
        </Box>

        <Group position="right">
          <Button variant="default" onClick={close} disabled={save.isLoading}>
            Batal
          </Button>
          <Button onClick={submit} loading={save.isLoading} disabled={!!busy}>
            Simpan profil
          </Button>
        </Group>
      </Stack>
    </Drawer>
  );
}
