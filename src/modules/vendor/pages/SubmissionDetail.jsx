import { useState } from 'react';
import { Alert, Badge, Box, Button, Group, Modal, SimpleGrid, Stack, Text, Timeline } from '@mantine/core';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconExternalLink,
  IconPencil,
  IconSquarePlus,
  IconTrash,
} from '@tabler/icons-react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { useCreateSubmission, useDeleteDraft, useSubmission } from '@/data/hooks';
import { STATUS, SUBMISSION_TYPES } from '@/data/rules';
import { formatDateTime } from '@/data/format';
import SubmissionSummary from '@/components/SubmissionSummary';
import RevisionNotes from '@/components/RevisionNotes';
import { PageLoader, SectionLabel, StageTracker, StatusBadge, Surface } from '@/components/ui';

export function StatusPanel({ sub, viewer = 'vendor' }) {
  const st = STATUS[sub.status];
  const yourTurn = viewer === 'vendor' ? ['DRAFT', 'REVISION'].includes(sub.status) : sub.status === 'IN_REVIEW';
  return (
    <Surface>
      <StageTracker status={sub.status} />
      <SimpleGrid cols={3} spacing="md" mt="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Box sx={{ background: '#F8FAFC', borderRadius: 12, padding: 14 }}>
          <SectionLabel>Tahap sekarang</SectionLabel>
          <StatusBadge status={sub.status} size="lg" />
        </Box>
        <Box sx={{ background: '#F8FAFC', borderRadius: 12, padding: 14 }}>
          <SectionLabel>Menunggu</SectionLabel>
          <Text weight={600}>{yourTurn ? 'Anda' : st.waiting}</Text>
        </Box>
        <Box sx={{ background: '#F8FAFC', borderRadius: 12, padding: 14 }}>
          <SectionLabel>Langkah berikutnya</SectionLabel>
          <Text size="sm">{st.next}</Text>
        </Box>
      </SimpleGrid>
    </Surface>
  );
}

export function HistoryCard({ history }) {
  return (
    <Surface>
      <Text weight={700} mb="md">
        Riwayat
      </Text>
      <Timeline active={history.length - 1} bulletSize={14} lineWidth={2}>
        {[...history].map((h, i) => (
          <Timeline.Item key={i} title={<Text size="sm" weight={600}>{h.action}</Text>}>
            <Text size="xs" color="dimmed">
              {h.actor} · {formatDateTime(h.at)}
            </Text>
            {h.note && (
              <Text size="xs" mt={4}>
                {h.note}
              </Text>
            )}
          </Timeline.Item>
        ))}
      </Timeline>
    </Surface>
  );
}

export default function SubmissionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: sub, isLoading } = useSubmission(id);
  const del = useDeleteDraft();
  const create = useCreateSubmission();
  const [confirmDelete, setConfirmDelete] = useState(false);

  if (isLoading) return <PageLoader />;
  if (!sub) return <Navigate to="/vendor/pengajuan" replace />;

  const rejectNote = sub.status === 'REJECTED' ? sub.history.filter((h) => h.action === 'Ditolak').pop()?.note : null;
  const startClass = () =>
    create.mutate(
      { type: 'CLASS', courseId: sub.courseId },
      { onSuccess: (newId) => navigate(`/vendor/pengajuan/${newId}/ubah`) },
    );

  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/vendor/pengajuan')}>
        Pengajuan Saya
      </Button>
      <Group position="apart" align="flex-end" mb="lg">
        <Box>
          <Group spacing={8} mb={6}>
            <Badge radius="sm" variant="outline" color={sub.type === 'CLASS' ? 'violet' : 'pelindo'}>
              {SUBMISSION_TYPES[sub.type]}
            </Badge>
            <Text size="sm" color="dimmed">
              {sub.id}
            </Text>
          </Group>
          <Text sx={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.3 }}>{sub.title}</Text>
        </Box>
        <Group spacing="sm">
          {sub.status === 'DRAFT' && (
            <>
              <Button variant="default" color="red" leftIcon={<IconTrash size={16} />} onClick={() => setConfirmDelete(true)}>
                Hapus draft
              </Button>
              <Button leftIcon={<IconPencil size={16} />} onClick={() => navigate(`/vendor/pengajuan/${id}/ubah`)}>
                Lanjutkan mengisi
              </Button>
            </>
          )}
          {sub.status === 'REVISION' && (
            <Button leftIcon={<IconPencil size={16} />} onClick={() => navigate(`/vendor/pengajuan/${id}/ubah`)}>
              Perbaiki sekarang
            </Button>
          )}
          {sub.status === 'PUBLISHED' && (
            <>
              <Button variant="default" leftIcon={<IconSquarePlus size={16} />} onClick={startClass} loading={create.isLoading}>
                Ajukan kelas baru di kursus ini
              </Button>
              <Button
                variant="light"
                rightIcon={<IconExternalLink size={16} />}
                onClick={() => navigate(`/belajar/kursus/${sub.courseId}`)}
              >
                Lihat di katalog peserta
              </Button>
            </>
          )}
        </Group>
      </Group>

      <Stack spacing="lg">
        <StatusPanel sub={sub} />
        {rejectNote && (
          <Alert color="red" radius="md" icon={<IconAlertTriangle size={20} />} title="Alasan penolakan">
            {rejectNote}
          </Alert>
        )}
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 20, alignItems: 'start' }}>
          <SubmissionSummary
            sub={sub}
            renderAside={
              sub.status === 'REVISION'
                ? (key) => {
                    const has = sub.notes.some((n) => n.section === key && !n.resolved);
                    return has ? <RevisionNotes notes={sub.notes} section={key} /> : (
                      <Text size="xs" color="dimmed">Tidak ada catatan untuk bagian ini.</Text>
                    );
                  }
                : undefined
            }
            renderItemAside={
              sub.status === 'REVISION'
                ? (key) => (sub.notes.some((n) => n.section === key && !n.resolved) ? <RevisionNotes notes={sub.notes} section={key} /> : null)
                : undefined
            }
            highlightSection={(key) =>
              sub.status === 'REVISION' && sub.notes.some((n) => (n.section === key || n.section.startsWith(`${key}:`)) && !n.resolved)
            }
          />
          <Box sx={{ position: 'sticky', top: 112 }}>
            <HistoryCard history={sub.history} />
          </Box>
        </Box>
      </Stack>

      <Modal opened={confirmDelete} onClose={() => setConfirmDelete(false)} title={<Text weight={700}>Hapus draft ini?</Text>} centered>
        <Text size="sm">Draft “{sub.title}” akan dihapus dan tidak bisa dikembalikan.</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirmDelete(false)}>
            Batal
          </Button>
          <Button
            color="red"
            loading={del.isLoading}
            onClick={() => del.mutate(id, { onSuccess: () => navigate('/vendor/pengajuan') })}
          >
            Hapus
          </Button>
        </Group>
      </Modal>
    </>
  );
}
