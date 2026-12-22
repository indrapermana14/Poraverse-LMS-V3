import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Divider, Group, Select, SimpleGrid, Stack, Switch, Text, TextInput, Textarea } from '@mantine/core';
import { IconArrowLeft, IconInfoCircle } from '@tabler/icons-react';
import { useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAddTrainer, usePartners, useScope, useSetTrainerActive, useTrainer, useUpdateTrainer } from '@/data/hooks';
import { canManageTrainer } from '@/data/api';
import { EMPLOYEES } from '@/data/seed';
import { putVideo } from '@/data/videoStore';
import { EmptyState, PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import { skillError } from '@/data/trainerSkills';
import { SkillEditor, blankSkills } from '../components/SkillEditor';
import { SkillRequestStatus } from '../components/SkillRequest';
import { TrainerAvatar } from '../components/TrainerBits';

const MAX_PHOTO = 2 * 1024 * 1024;

// Tambah Trainer Internal/Eksternal dan Ubah Profil dalam satu form halaman.
export default function TrainerForm() {
  const { id, kind: newKind } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const root = `/${useLocation().pathname.split('/')[1]}`;
  const scope = useScope();
  const editing = !!id;
  const existing = useTrainer(id);
  const partners = usePartners();
  const add = useAddTrainer();
  const update = useUpdateTrainer();
  const setActive = useSetTrainerActive();
  const fileRef = useRef(null);
  const [v, setV] = useState(null);
  const [errors, setErrors] = useState({});
  const t = existing.data;
  const kind = editing ? t?.kind : newKind === 'internal' ? 'internal' : 'external';
  const emp = kind === 'internal' ? EMPLOYEES.find((e) => e.nipp === (editing ? t?.nipp : params.get('nipp'))) : null;

  useEffect(() => {
    if (editing && !t) return;
    const src = t || {};
    setV({
      name: src.name || emp?.name || '',
      position: src.position || emp?.position || '',
      company: src.company || '',
      email: src.email || '',
      phone: src.phone || '',
      about: src.about || '',
      subconId: src.subconId || '',
      photoKey: src.photoKey || null,
      skills: src.skills?.length ? src.skills.map(({ category }) => ({ category })) : blankSkills(),
      npwp: src.payment?.npwp || '',
      bank: src.payment?.bank || '',
      account: src.payment?.account || '',
      active: src.status !== 'INACTIVE',
    });
  }, [editing, t?.id, emp?.nipp]); // eslint-disable-line react-hooks/exhaustive-deps

  const pending = editing && t?.skillRequest?.status === 'PENDING';
  const back = () => navigate(editing ? `${root}/trainer/${id}` : `${root}/trainer`);
  if (editing && existing.isLoading) return <PageLoader />;
  if (!canManageTrainer(scope) || (editing && !t) || (kind === 'internal' && !emp)) {
    return (
      <Surface>
        <EmptyState
          title={!canManageTrainer(scope) ? 'Anda hanya bisa melihat data trainer' : kind === 'internal' && !emp ? 'Pilih pegawai dari daftar dulu' : 'Trainer tidak ditemukan'}
          action={<Button onClick={() => navigate(`${root}/trainer`)}>Kembali ke daftar trainer</Button>}
        />
      </Surface>
    );
  }
  if (!v) return <PageLoader />;

  const set = (f) => (val) => {
    setV((x) => ({ ...x, [f]: val }));
    setErrors((x) => ({ ...x, [f]: null }));
  };
  const input = (f) => (e) => set(f)(e.currentTarget.value);
  const subconOptions = [{ value: '', label: scope.kind === 'vendor' ? 'Tanpa Subcon (trainer Vendor)' : 'Tanpa Subcon' }, ...(partners.data?.subcons || []).map((x) => ({ value: x.id, label: `${x.name} · ${x.vendorName}` }))];
  const subconName = (partners.data?.subcons || []).find((x) => x.id === scope.subconId)?.name;

  const pickPhoto = async (e) => {
    const f = e.currentTarget.files?.[0];
    e.currentTarget.value = '';
    if (!f) return;
    if (!['image/png', 'image/jpeg'].includes(f.type)) return setErrors((x) => ({ ...x, photo: 'Foto harus PNG atau JPG.' }));
    if (f.size > MAX_PHOTO) return setErrors((x) => ({ ...x, photo: 'Ukuran foto maksimal 2 MB.' }));
    const key = `trainer-photo-${Date.now()}`;
    await putVideo(key, f);
    set('photoKey')(key);
    setErrors((x) => ({ ...x, photo: null }));
  };

  const submit = () => {
    const err = {};
    if (kind === 'external' && !v.name.trim()) err.name = 'Nama wajib diisi';
    if (!v.position.trim()) err.position = 'Jabatan wajib diisi';
    if (!v.email.trim()) err.email = 'Email wajib diisi';
    else if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) err.email = 'Format email belum benar';
    if (!v.phone.trim()) err.phone = 'Nomor telepon wajib diisi';
    const sErr = pending ? null : skillError(v.skills);
    if (sErr) err.skills = sErr;
    setErrors(err);
    if (Object.keys(err).length) return;
    const body = {
      name: v.name,
      position: v.position,
      company: v.company,
      email: v.email,
      phone: v.phone,
      about: v.about,
      photoKey: v.photoKey,
      ...(pending ? {} : { skills: v.skills.filter((s) => s.category) }),
      ...(scope.kind !== 'subcon' ? { subconId: v.subconId || null } : {}),
      ...(kind === 'external' ? { payment: { npwp: v.npwp, bank: v.bank, account: v.account } } : {}),
    };
    if (editing)
      update.mutate(
        { id, patch: body },
        {
          onSuccess: () => {
            if (v.active !== (t.status !== 'INACTIVE')) setActive.mutate({ id, active: v.active }, { onSuccess: back });
            else back();
          },
        },
      );
    else add.mutate({ kind, role: scope.role, nipp: emp?.nipp, ...body }, { onSuccess: (r) => navigate(`${root}/trainer/${r.id}`) });
  };

  const title = editing ? 'Ubah Profil Trainer' : kind === 'internal' ? 'Tambah Trainer Internal' : 'Tambah Trainer Eksternal';
  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={back}>
        {editing ? 'Profil trainer' : 'Daftar trainer'}
      </Button>
      <PageHeader title={title} subtitle={kind === 'internal' ? 'Data pegawai diambil dari Employee Directory; lengkapi kontak dan keahliannya.' : 'Trainer dari luar Pelindo Group.'} />
      <Surface sx={{ maxWidth: 860 }}>
        <Stack spacing="lg">
          <Box>
            <SectionLabel>Foto</SectionLabel>
            <Group spacing="md">
              <TrainerAvatar trainer={{ name: v.name, kind }} photoKey={v.photoKey} size={72} />
              <Box>
                <Group spacing="xs">
                  <Button size="xs" variant="default" onClick={() => fileRef.current?.click()}>
                    {v.photoKey ? 'Ubah Foto' : 'Unggah Foto'}
                  </Button>
                  {v.photoKey && (
                    <Button size="xs" variant="subtle" color="red" onClick={() => set('photoKey')(null)}>
                      Hapus
                    </Button>
                  )}
                </Group>
                <Text size="xs" color={errors.photo ? 'red' : 'dimmed'} mt={4}>
                  {errors.photo || 'PNG atau JPG, maksimal 2 MB. Tersimpan di browser ini.'}
                </Text>
              </Box>
              <input ref={fileRef} type="file" accept="image/png,image/jpeg" hidden onChange={pickPhoto} />
            </Group>
          </Box>
          <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <TextInput label="Nama" withAsterisk value={v.name} onChange={input('name')} error={errors.name} disabled={kind === 'internal'} description={kind === 'internal' ? `NIPP ${emp.nipp}, dari data pegawai` : undefined} />
            <TextInput label="Jabatan" withAsterisk value={v.position} onChange={input('position')} error={errors.position} />
            {kind === 'internal' ? (
              <TextInput label="Perusahaan" withAsterisk value={emp.unit} disabled description="Dari data pegawai" />
            ) : (
              <TextInput label="Instansi atau lembaga" placeholder="Contoh: PT Konsultan K3" value={v.company} onChange={input('company')} />
            )}
            {scope.kind === 'subcon' ? (
              <TextInput label="Subcon" value={subconName || 'Subcon Anda'} disabled />
            ) : (
              <Select label="Subcon" data={subconOptions} value={v.subconId} onChange={set('subconId')} description="Subcon pemilik trainer ini" />
            )}
            <TextInput label="Email" withAsterisk placeholder="nama@contoh.id" value={v.email} onChange={input('email')} error={errors.email} />
            <TextInput label="No. Telepon" withAsterisk placeholder="0812-0000-0000" value={v.phone} onChange={input('phone')} error={errors.phone} />
          </SimpleGrid>
          <Textarea label="Tentang" placeholder="Pengalaman mengajar dan bidang yang dikuasai" autosize minRows={3} value={v.about} onChange={input('about')} />
          <Box>
            {pending ? (
              <>
                <SectionLabel>Keahlian</SectionLabel>
                <Text size="sm" color="dimmed" mb="sm">
                  Trainer sedang mengajukan perubahan keahlian, jadi keahliannya belum bisa diubah dari sini.
                </Text>
                <SkillRequestStatus trainer={t} />
              </>
            ) : (
              <SkillEditor value={v.skills} onChange={set('skills')} error={errors.skills} />
            )}
          </Box>
          {kind === 'external' && (
            <>
              <Divider label="Data pembayaran (opsional)" labelPosition="left" />
              <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
                <TextInput label="NPWP" value={v.npwp} onChange={input('npwp')} />
                <TextInput label="Bank" value={v.bank} onChange={input('bank')} />
                <TextInput label="Nomor rekening" value={v.account} onChange={input('account')} />
              </SimpleGrid>
            </>
          )}
          {editing && (
            <Switch
              label="Trainer aktif"
              description="Trainer nonaktif tidak bisa ditugaskan ke kelas baru. Kelas yang sudah berjalan tetap."
              checked={v.active}
              onChange={(e) => set('active')(e.currentTarget.checked)}
            />
          )}
          {!editing && (
            <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
              <Text size="sm">Trainer langsung bisa ditugaskan ke kelas setelah disimpan.</Text>
            </Alert>
          )}
          <Group position="right">
            <Button variant="default" onClick={back}>
              Batal
            </Button>
            <Button loading={add.isLoading || update.isLoading} onClick={submit}>
              Simpan
            </Button>
          </Group>
        </Stack>
      </Surface>
    </>
  );
}
