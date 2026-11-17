import { useEffect, useState } from 'react';
import { Button, Group, Modal, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { useUpdateTrainer } from '@/data/hooks';
import { SkillEditor, blankSkills, skillError } from './SkillEditor';

// Ubah profil trainer: keahlian (1–10), tentang, dan kontak trainer eksternal.
export default function EditTrainerModal({ trainer, onClose }) {
  const update = useUpdateTrainer();
  const [v, setV] = useState({});
  const [errors, setErrors] = useState({});
  useEffect(() => {
    if (trainer) {
      setV({
        about: trainer.about || trainer.bio || '',
        company: trainer.company || '',
        email: trainer.email || '',
        phone: trainer.phone || '',
        skills: trainer.skills?.length ? trainer.skills.map((s) => ({ ...s })) : blankSkills(),
      });
    }
    setErrors({});
  }, [trainer]);
  const set = (f) => (val) => {
    setV((x) => ({ ...x, [f]: val }));
    setErrors((x) => ({ ...x, [f]: null }));
  };
  const submit = () => {
    const err = {};
    const sErr = skillError(v.skills);
    if (sErr) err.skills = sErr;
    if (trainer.kind === 'external') {
      if (!v.email?.trim()) err.email = 'Email wajib diisi';
      else if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) err.email = 'Format email belum benar';
      if (!v.phone?.trim()) err.phone = 'Telepon wajib diisi';
    }
    setErrors(err);
    if (Object.keys(err).length) return;
    const patch = { about: v.about, skills: v.skills.filter((s) => s.category) };
    if (trainer.kind === 'external') Object.assign(patch, { email: v.email, phone: v.phone, company: v.company, bio: v.about });
    update.mutate({ id: trainer.id, patch }, { onSuccess: onClose });
  };
  return (
    <Modal opened={!!trainer} onClose={onClose} centered size={660} zIndex={300} title={<Text weight={700}>Ubah profil trainer</Text>}>
      <Stack spacing="md">
        {trainer?.kind === 'external' && (
          <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <TextInput label="Instansi" value={v.company || ''} onChange={(e) => set('company')(e.currentTarget.value)} />
            <TextInput label="Email" withAsterisk value={v.email || ''} onChange={(e) => set('email')(e.currentTarget.value)} error={errors.email} />
            <TextInput label="Telepon" withAsterisk value={v.phone || ''} onChange={(e) => set('phone')(e.currentTarget.value)} error={errors.phone} />
          </SimpleGrid>
        )}
        {v.skills && <SkillEditor value={v.skills} onChange={set('skills')} error={errors.skills} />}
        <Textarea label="Tentang trainer" autosize minRows={3} value={v.about || ''} onChange={(e) => set('about')(e.currentTarget.value)} />
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button loading={update.isLoading} onClick={submit}>
            Simpan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
