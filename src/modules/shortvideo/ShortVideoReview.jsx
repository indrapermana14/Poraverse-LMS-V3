// Peninjauan satu video peserta atau Vendor oleh Admin Corpu: tonton, lalu
// setujui dan tayangkan, atau tolak dengan alasan (keputusan user 2026-12-28).
import { useState } from 'react';
import { Alert, Box, Button, Group, Modal, Stack, Text, Textarea } from '@mantine/core';
import { useDecideShortVideo } from '@/data/hooks';
import { formatDate, formatDateTime } from '@/data/format';
import { VIDEO_LIMITS } from '@/data/shortVideoData';
import { formatDuration } from '@/data/videoStore';
import { useClip } from './ShortVideoPlayer';
import { KindBadge, Poster, uploaderText } from './videoBits';

const MIN = 10;
const Field = ({ label, children }) => (
  <Box>
    <Text size="xs" color="dimmed">
      {label}
    </Text>
    <Text size="sm">{children}</Text>
  </Box>
);

export default function ShortVideoReview({ video: v, onClose }) {
  const decide = useDecideShortVideo();
  const clip = useClip(v);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const last = (v.rejections || []).slice(-1)[0];
  const send = (approve) => decide.mutate({ id: v.id, approve, reason: approve ? '' : reason }, { onSuccess: onClose });

  return (
    <Modal opened onClose={onClose} centered size={760} zIndex={300} title={<Text weight={700}>Tinjau video singkat</Text>}>
      <Box sx={{ display: 'grid', gridTemplateColumns: '240px 1fr', gap: 24, '@media (max-width: 600px)': { gridTemplateColumns: '1fr' } }}>
        <Box sx={{ '@media (max-width: 600px)': { width: 200, margin: '0 auto' } }}>
          {clip.src ? (
            <Box component="video" src={clip.src} controls playsInline aria-label={v.title} sx={{ width: '100%', aspectRatio: '9 / 16', objectFit: 'contain', background: '#000', borderRadius: 14, display: 'block' }} />
          ) : (
            <Poster video={v}>
              <Text size="xs" align="center" sx={{ position: 'absolute', top: '44%', left: 16, right: 16 }}>
                {v.sample ? 'Video contoh prototype (berkas tidak disertakan).' : clip.ready ? 'Berkas video hanya tersimpan di browser tempat video diunggah.' : ''}
              </Text>
            </Poster>
          )}
        </Box>
        <Stack spacing="sm">
          <Box>
            <KindBadge kind={v.kind} />
            <Text weight={700} size="lg" mt={6} sx={{ lineHeight: 1.3 }}>
              {v.title}
            </Text>
            {v.caption && <Text size="sm">{v.caption}</Text>}
          </Box>
          <Field label="Pengirim">{uploaderText(v)}</Field>
          <Field label="Kursus">{v.courseTitle ? `${v.courseTitle}${v.className ? ` · ${v.className}` : ''}` : 'Tanpa kursus'}</Field>
          <Field label="Tampil untuk">{v.audienceText}</Field>
          <Field label="Masa tayang">{v.source === 'PESERTA' ? `${VIDEO_LIMITS.learnerMonths} bulan sejak disetujui` : `${formatDate(v.from)} – ${v.until ? formatDate(v.until) : 'tanpa akhir'}`}</Field>
          <Field label="Dikirim">{`${formatDateTime(v.submittedAt)} · durasi ${formatDuration(v.seconds)}`}</Field>
          {last && (
            <Alert color="yellow" radius="md" title="Pernah ditolak">
              {last.reason}
            </Alert>
          )}
        </Stack>
      </Box>
      {rejecting && <Textarea mt="md" label="Alasan penolakan" withAsterisk description={`Minimal ${MIN} huruf. Dikirim ke pengirim supaya bisa diperbaiki.`} minRows={2} autosize data-autofocus autoFocus value={reason} onChange={(e) => setReason(e.currentTarget.value)} />}
      <Group position="right" mt="lg">
        {rejecting ? (
          <>
            <Button variant="default" onClick={() => setRejecting(false)}>
              Kembali
            </Button>
            <Button color="red" disabled={reason.trim().length < MIN} loading={decide.isLoading} onClick={() => send(false)}>
              Tolak video
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" color="red" onClick={() => setRejecting(true)}>
              Tolak
            </Button>
            <Button loading={decide.isLoading} onClick={() => send(true)}>
              Setujui dan tayangkan
            </Button>
          </>
        )}
      </Group>
    </Modal>
  );
}
