import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Divider,
  Group,
  Modal,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { IconBriefcase, IconInfoCircle, IconUserPlus } from '@tabler/icons-react';
import { EMPLOYEES } from '@/data/seed';
import { useAddTrainer } from '@/data/hooks';
import { SkillEditor, blankSkills, skillError } from './SkillEditor';

const EMPTY_EXT = { name: '', company: '', email: '', phone: '', about: '', npwp: '', bank: '', account: '' };

// Tambah trainer: internal (pekerja, langsung aktif) atau eksternal (diverifikasi CRPU sekali).
export default function AddTrainerModal({ opened, onClose, role, existingNipps = [] }) {
  const add = useAddTrainer();
  const [kind, setKind] = useState(null);
  const [nipp, setNipp] = useState(null);
  const [skills, setSkills] = useState(blankSkills());
  const [about, setAbout] = useState('');
  const [skillErr, setSkillErr] = useState(null);
  const [ext, setExt] = useState(EMPTY_EXT);
  const [error, setError] = useState('');

  const close = () => {
    setKind(null);
    setNipp(null);
    setSkills(blankSkills());
    setAbout('');
    setSkillErr(null);
    setExt(EMPTY_EXT);
    setError('');
    onClose();
  };

  const submit = () => {
    const sErr = skillError(skills);
    setSkillErr(sErr);
    const cleanSkills = skills.filter((x) => x.category);
    if (kind === 'internal') {
      if (!nipp) return setError('Pilih pekerja dari daftar.');
      if (sErr) return setError(sErr);
      return add.mutate({ kind, role, nipp, skills: cleanSkills, about }, { onSuccess: close });
    }
    const missing = ['name', 'email', 'phone'].filter((f) => !ext[f].trim());
    if (missing.length) return setError('Lengkapi nama, email, dan telepon.');
    if (!/^\S+@\S+\.\S+$/.test(ext.email)) return setError('Format email belum benar.');
    if (sErr) return setError(sErr);
    return add.mutate(
      {
        kind,
        role,
        name: ext.name,
        company: ext.company,
        email: ext.email,
        phone: ext.phone,
        skills: cleanSkills,
        about: ext.about,
        payment: { npwp: ext.npwp, bank: ext.bank, account: ext.account },
      },
      { onSuccess: close },
    );
  };

  const setE = (f) => (e) => {
    const v = e.currentTarget.value;
    setExt((x) => ({ ...x, [f]: v }));
    setError('');
  };
  const emp = EMPLOYEES.find((e) => e.nipp === nipp);

  return (
    <Modal opened={opened} onClose={close} size={680} centered zIndex={300} title={<Text weight={700}>Tambah trainer</Text>}>
      {!kind && (
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          {[
            {
              key: 'internal',
              icon: IconBriefcase,
              title: 'Pekerja internal',
              body: 'Pilih dari Employee Directory. Langsung bisa ditugaskan ke kelas.',
            },
            {
              key: 'external',
              icon: IconUserPlus,
              title: 'Trainer eksternal',
              body: 'Isi data trainer. Diverifikasi Admin CRPU sekali, lalu bisa dipakai di kelas mana pun.',
            },
          ].map((o) => (
            <UnstyledButton
              key={o.key}
              onClick={() => setKind(o.key)}
              sx={(t) => ({
                border: '1px solid #E4E8EE',
                borderRadius: 14,
                padding: 18,
                '&:hover': { borderColor: t.colors.pelindo[5], background: t.colors.pelindo[0] },
              })}
            >
              <ThemeIcon size={40} radius="md" variant="light">
                <o.icon size={22} />
              </ThemeIcon>
              <Text weight={700} mt="sm">
                {o.title}
              </Text>
              <Text size="sm" color="dimmed" mt={4}>
                {o.body}
              </Text>
            </UnstyledButton>
          ))}
        </SimpleGrid>
      )}

      {kind === 'internal' && (
        <Stack spacing="md">
          <Select
            label="Pekerja"
            placeholder="Ketik nama atau NIPP"
            searchable
            nothingFound="Pekerja tidak ditemukan"
            data={EMPLOYEES.map((e) => ({
              value: e.nipp,
              label: `${e.name} · ${e.nipp}`,
              disabled: existingNipps.includes(e.nipp),
            }))}
            value={nipp}
            onChange={(v) => {
              setNipp(v);
              setError('');

            }}
          />
          {emp && (
            <Box sx={{ background: '#F8FAFC', borderRadius: 10, padding: 12 }}>
              <Text size="sm" weight={600}>
                {emp.name}
              </Text>
              <Text size="xs" color="dimmed">
                {emp.position} · {emp.unit}
              </Text>
            </Box>
          )}
          <SkillEditor
            value={skills}
            onChange={(v) => {
              setSkills(v);
              setSkillErr(null);
              setError('');
            }}
            error={skillErr}
          />
          <Textarea label="Tentang trainer (opsional)" placeholder="Pengalaman mengajar dan bidang yang dikuasai" autosize minRows={2} value={about} onChange={(e) => setAbout(e.currentTarget.value)} />
          <Text size="xs" color="dimmed">
            Pekerja yang sudah terdaftar sebagai trainer tidak bisa dipilih lagi.
          </Text>
        </Stack>
      )}

      {kind === 'external' && (
        <Stack spacing="md">
          <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <TextInput label="Nama lengkap" withAsterisk value={ext.name} onChange={setE('name')} />
            <TextInput label="Instansi atau lembaga" placeholder="Contoh: PT Konsultan K3" value={ext.company} onChange={setE('company')} />
            <TextInput label="Email" withAsterisk placeholder="nama@contoh.id" value={ext.email} onChange={setE('email')} />
            <TextInput label="Telepon" withAsterisk placeholder="0812-0000-0000" value={ext.phone} onChange={setE('phone')} />
          </SimpleGrid>
          <SkillEditor
            value={skills}
            onChange={(v) => {
              setSkills(v);
              setSkillErr(null);
              setError('');
            }}
            error={skillErr}
          />
          <Textarea
            label="Tentang trainer (opsional)"
            placeholder="Pengalaman dan sertifikasi singkat"
            autosize
            minRows={2}
            value={ext.about}
            onChange={setE('about')}
          />
          <Divider label="Data pembayaran (opsional, bisa dilengkapi nanti)" labelPosition="left" />
          <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="NPWP" value={ext.npwp} onChange={setE('npwp')} />
            <TextInput label="Bank" value={ext.bank} onChange={setE('bank')} />
            <TextInput label="Nomor rekening" value={ext.account} onChange={setE('account')} />
          </SimpleGrid>
          <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
            <Text size="sm">
              {['crpu', 'entitas', 'superadmin'].includes(role)
                ? 'Trainer eksternal yang ditambahkan Admin Corpu langsung terverifikasi.'
                : 'Trainer eksternal baru bisa ditugaskan ke kelas setelah diverifikasi Admin Corpu.'}
            </Text>
          </Alert>
        </Stack>
      )}

      {kind && (
        <Group position="apart" mt="lg">
          <Button variant="subtle" onClick={() => setKind(null)}>
            Ganti jenis trainer
          </Button>
          <Group spacing="sm">
            {error && (
              <Text size="sm" color="red">
                {error}
              </Text>
            )}
            <Button loading={add.isLoading} onClick={submit}>
              {kind === 'internal' || ['crpu', 'entitas', 'superadmin'].includes(role) ? 'Tambah trainer' : 'Kirim untuk verifikasi'}
            </Button>
          </Group>
        </Group>
      )}
    </Modal>
  );
}
