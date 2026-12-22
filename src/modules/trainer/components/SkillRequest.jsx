// Perubahan keahlian oleh trainer: form pengajuan, kartu status di profil, dan antrean
// Admin Corpu Pusat di Persetujuan (keputusan user 2026-12-22).
import { useState } from 'react';
import { Alert, Badge, Box, Button, Group, Modal, Stack, Text, Textarea } from '@mantine/core';
import { IconClockHour4, IconInfoCircle } from '@tabler/icons-react';
import { useCancelSkillChange, useDecideSkillChange, useRequestSkillChange, useSkillRequests } from '@/data/hooks';
import { formatDateTime } from '@/data/format';
import { sameSkills, skillError } from '@/data/trainerSkills';
import { MIN_REJECT, SKILL_NOTE_MAX } from '@/data/trainerSkillApi';
import { EmptyState, Surface } from '@/components/ui';
import { SkillDiff, SkillEditor } from './SkillEditor';
import { TrainerAvatar } from './TrainerBits';

export function SkillRequestModal({ trainer, opened, onClose }) {
  return (
    <Modal opened={opened} onClose={onClose} title={<Text weight={700}>Ubah keahlian</Text>} size="lg" centered>
      {opened && <RequestForm trainer={trainer} onClose={onClose} />}
    </Modal>
  );
}

function RequestForm({ trainer: t, onClose }) {
  const send = useRequestSkillChange();
  // Setelah ditolak, form dimulai dari daftar yang diajukan supaya tidak mengisi ulang.
  const last = t.skillRequest?.status === 'REJECTED' ? t.skillRequest : null;
  const [skills, setSkills] = useState((last?.after || t.skills).map(({ category }) => ({ category })));
  const [note, setNote] = useState(last?.note || '');
  const [tried, setTried] = useState(false);
  const problem = skillError(skills);
  const same = sameSkills(skills, t.skills);
  return (
    <Stack spacing="md">
      <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
        <Text size="sm">Perubahan berlaku setelah disetujui Admin Corpu Pusat. Selama menunggu, profil Anda memakai keahlian yang lama.</Text>
      </Alert>
      <SkillEditor value={skills} onChange={setSkills} error={tried ? problem : null} />
      <Textarea
        label="Keterangan untuk Admin (opsional)"
        description={`Misalnya sertifikat atau pengalaman yang mendukung. ${note.length}/${SKILL_NOTE_MAX} huruf.`}
        autosize
        minRows={2}
        maxLength={SKILL_NOTE_MAX}
        value={note}
        onChange={(e) => setNote(e.currentTarget.value)}
      />
      <Group position="right">
        {same && (
          <Text size="xs" color="dimmed">
            Belum ada keahlian yang diubah
          </Text>
        )}
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          loading={send.isLoading}
          disabled={same}
          onClick={() => {
            setTried(true);
            if (!problem) send.mutate({ skills, note }, { onSuccess: onClose });
          }}
        >
          Kirim untuk disetujui
        </Button>
      </Group>
    </Stack>
  );
}

// Status pengajuan di profil. `mine`: trainer sendiri, boleh membatalkan.
export function SkillRequestStatus({ trainer: t, mine }) {
  const cancel = useCancelSkillChange();
  const [asking, setAsking] = useState(false);
  const r = t.skillRequest;
  if (!r || (r.status === 'REJECTED' && !mine)) return null;
  if (r.status === 'REJECTED')
    return (
      <Alert color="red" radius="md" mb="md" icon={<IconInfoCircle size={18} />} title="Perubahan keahlian ditolak">
        <Text size="sm">{r.reason}</Text>
        <Text size="xs" color="dimmed" mt={4}>
          {r.decidedAs} · {formatDateTime(r.decidedAt)}. Anda bisa memperbaiki dan mengajukannya lagi.
        </Text>
      </Alert>
    );
  return (
    <Box p="md" mb="md" sx={{ border: '1px solid #FEDF89', background: '#FFFCF5', borderRadius: 12 }}>
      <Group position="apart" mb="sm" align="flex-start">
        <Box>
          <Badge color="yellow" variant="light" leftSection={<IconClockHour4 size={12} style={{ display: 'block' }} />} sx={{ textTransform: 'none' }}>
            Menunggu persetujuan
          </Badge>
          <Text size="xs" color="dimmed" mt={4}>
            Diajukan {formatDateTime(r.at)}, menunggu keputusan Admin Corpu Pusat
          </Text>
        </Box>
        {mine && (
          <Button size="xs" variant="default" onClick={() => setAsking(true)}>
            Batalkan pengajuan
          </Button>
        )}
      </Group>
      <SkillDiff before={r.before} after={r.after} />
      {r.note && (
        <Text size="sm" mt="sm">
          Keterangan: {r.note}
        </Text>
      )}
      <Modal opened={asking} onClose={() => setAsking(false)} centered radius="md" title={<Text weight={700}>Batalkan pengajuan?</Text>}>
        <Text size="sm">Keahlian Anda tetap seperti sekarang. Anda bisa mengajukan perubahan lagi kapan saja.</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setAsking(false)}>
            Kembali
          </Button>
          <Button color="red" loading={cancel.isLoading} onClick={() => cancel.mutate({}, { onSettled: () => setAsking(false) })}>
            Batalkan pengajuan
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}

// Antrean di Persetujuan, hanya untuk Admin Corpu Pusat dan Superadmin.
export function SkillRequestQueue() {
  const { data = [] } = useSkillRequests();
  const decide = useDecideSkillChange();
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const close = () => {
    setReason('');
    setRejecting(null);
  };
  return (
    <Box>
      <Text id="keahlian" weight={700} size="lg" mb={2}>
        Perubahan keahlian trainer
      </Text>
      <Text size="sm" color="dimmed" mb="sm">
        Diajukan trainer dari Profil Saya. Setelah disetujui, keahlian baru tampil di profil dan saat memilih trainer kelas. Jam mengajar dihitung dari kelas yang sudah selesai di LMS.
      </Text>
      {data.length === 0 ? (
        <Surface p={0}>
          <EmptyState title="Tidak ada perubahan keahlian yang menunggu" />
        </Surface>
      ) : (
        <Stack spacing="sm">
          {data.map((r) => (
            <Surface key={r.id}>
              <Group position="apart" align="flex-start" mb="md">
                <Group spacing="sm" noWrap>
                  <TrainerAvatar trainer={r.trainer} size={40} />
                  <Box>
                    <Text size="sm" weight={700}>
                      {r.trainer.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {[r.trainer.kind === 'internal' ? 'Internal' : 'Eksternal', r.trainer.position, r.trainer.owner, formatDateTime(r.at)].filter(Boolean).join(' · ')}
                    </Text>
                  </Box>
                </Group>
                <Group spacing={8} noWrap>
                  <Button size="xs" variant="default" onClick={() => setRejecting(r)}>
                    Tolak
                  </Button>
                  <Button size="xs" loading={decide.isLoading && decide.variables?.id === r.id && decide.variables?.approve} onClick={() => decide.mutate({ id: r.id, approve: true })}>
                    Setujui
                  </Button>
                </Group>
              </Group>
              <SkillDiff before={r.before} after={r.after} />
              {r.note && (
                <Text size="sm" mt="md">
                  Keterangan trainer: {r.note}
                </Text>
              )}
            </Surface>
          ))}
        </Stack>
      )}
      <Modal opened={!!rejecting} onClose={close} centered radius="md" title={<Text weight={700}>Tolak perubahan keahlian?</Text>}>
        <Text size="sm" mb="sm">
          {rejecting?.trainer.name}. Keahlian di profilnya tetap seperti sekarang.
        </Text>
        <Textarea
          label="Alasan penolakan"
          description={`Minimal ${MIN_REJECT} huruf. Dikirim sebagai notifikasi ke trainer.`}
          withAsterisk
          autosize
          minRows={3}
          placeholder="Mis. lampirkan dulu sertifikat keahlian yang diajukan"
          value={reason}
          onChange={(e) => setReason(e.currentTarget.value)}
        />
        <Group position="right" mt="lg">
          <Button variant="default" onClick={close}>
            Batal
          </Button>
          <Button color="red" loading={decide.isLoading} disabled={reason.trim().length < MIN_REJECT} onClick={() => decide.mutate({ id: rejecting.id, approve: false, reason }, { onSuccess: close })}>
            Tolak perubahan
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}
