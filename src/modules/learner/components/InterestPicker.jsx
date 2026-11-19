// Layar pilih minat (catatan user 2026-11-18): muncul saat peserta pertama kali
// membuka beranda, bisa dilewati, dan dibuka lagi dari menu akun "Minat saya".
// Catatan user 2026-11-19: bila belum pernah memilih, isian awal diambil dari
// aspirasi karyawan (rumpun yang diminati dan rumpun jabatan aspirasi).
import { useState } from 'react';
import { Alert, Button, Group, Modal, SimpleGrid, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconCheck, IconTargetArrow } from '@tabler/icons-react';
import { INTEREST_TOPICS, MAX_INTERESTS, aspirationRumpun } from '@/data/growthApi';
import { useSaveInterests } from '@/data/hooks';

export default function InterestPicker({ opened, onClose, initial = [], firstTime, aspiration }) {
  const fromAspiration = aspirationRumpun(aspiration).slice(0, MAX_INTERESTS);
  const prefilled = !initial.length && fromAspiration.length > 0;
  const [picked, setPicked] = useState(prefilled ? fromAspiration : initial);
  const save = useSaveInterests();
  const toggle = (v) =>
    setPicked((p) => (p.includes(v) ? p.filter((x) => x !== v) : p.length >= MAX_INTERESTS ? p : [...p, v]));
  const submit = (skipped) => save.mutate({ interests: picked, skipped }, { onSuccess: onClose });

  return (
    <Modal
      opened={opened}
      onClose={() => (firstTime ? submit(true) : onClose())}
      size={720}
      centered
      radius="lg"
      padding="xl"
      title={
        <div>
          <Text weight={700} sx={{ fontSize: 22 }}>
            {firstTime ? 'Apa yang ingin Anda pelajari?' : 'Minat saya'}
          </Text>
          <Text size="sm" color="dimmed">
            Pilih sampai {MAX_INTERESTS} rumpun jabatan yang ingin Anda pelajari. Beranda akan menampilkan kursus sesuai minat dan jabatan Anda.
          </Text>
        </div>
      }
    >
      {prefilled && (
        <Alert icon={<IconTargetArrow size={18} />} color="blue" radius="md" mb="md">
          Sudah kami pilihkan dari aspirasi karier Anda
          {aspiration.positions?.length ? ` (${aspiration.positions.map((p) => `${p.type}: ${p.title}`).join('; ')})` : ''}. Ubah bila perlu.
        </Alert>
      )}
      <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        {INTEREST_TOPICS.map((t) => {
          const on = picked.includes(t.value);
          return (
            <UnstyledButton
              key={t.value}
              onClick={() => toggle(t.value)}
              aria-pressed={on}
              sx={(th) => ({
                position: 'relative',
                padding: 14,
                borderRadius: 14,
                border: `1.5px solid ${on ? th.colors.pelindo[6] : '#E4E8EE'}`,
                background: on ? th.colors.pelindo[0] : '#fff',
                minHeight: 92,
                '&:hover': { borderColor: th.colors.pelindo[4] },
              })}
            >
              {on && (
                <ThemeIcon size={20} radius="xl" sx={{ position: 'absolute', top: 10, right: 10 }}>
                  <IconCheck size={13} />
                </ThemeIcon>
              )}
              <Text weight={700} size="sm" pr={24}>
                {t.value}
              </Text>
              <Text size="xs" color="dimmed" mt={4}>
                {t.desc}
              </Text>
            </UnstyledButton>
          );
        })}
      </SimpleGrid>
      <Group position="apart" mt="xl">
        <Text size="sm" color="dimmed">
          {picked.length} dari {MAX_INTERESTS} rumpun dipilih
        </Text>
        <Group spacing="sm">
          {firstTime && (
            <Button variant="subtle" color="gray" onClick={() => submit(true)} loading={save.isLoading && save.variables?.skipped}>
              Lewati
            </Button>
          )}
          <Button disabled={!picked.length} onClick={() => submit(false)} loading={save.isLoading && !save.variables?.skipped}>
            {firstTime ? 'Mulai belajar' : 'Simpan minat'}
          </Button>
        </Group>
      </Group>
    </Modal>
  );
}
