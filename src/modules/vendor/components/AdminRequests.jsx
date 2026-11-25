// Permintaan kursus dari Admin Corpu di Pengajuan Saya: Vendor menerima (lewat
// detail) atau menolak dengan alasan tanpa pindah ke Tugas Saya.
import { useState } from 'react';
import { Badge, Box, Button, Group, Stack, Text } from '@mantine/core';
import { IconX } from '@tabler/icons-react';
import { useScope } from '@/data/hooks';
import { entityName } from '@/data/rules';
import { formatDate } from '@/data/format';
import { SectionLabel, Surface } from '@/components/ui';
import { DeclineModal, DetailDrawer } from '@/modules/requests/CourseRequestsPage';

export default function AdminRequests({ rows }) {
  const scope = useScope();
  const [detail, setDetail] = useState(null);
  const [declining, setDeclining] = useState(null);
  if (!rows.length) return null;
  return (
    <Surface mb="lg">
      <SectionLabel>Permintaan dari Admin Corpu</SectionLabel>
      <Stack spacing="sm">
        {rows.map((r) => (
          <Box key={r.id} sx={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', border: '1px solid #E4E8EE', borderRadius: 12, padding: '12px 16px' }}>
            <Box sx={{ flex: '1 1 280px', minWidth: 0 }}>
              <Group spacing={6} mb={2}>
                <Badge size="xs" radius="sm" color="grape" variant="light" sx={{ textTransform: 'none' }}>
                  Permintaan Admin
                </Badge>
                <Badge size="xs" radius="sm" color={r.stageInfo.color} variant="light" sx={{ textTransform: 'none' }}>
                  {r.stageInfo.label}
                </Badge>
              </Group>
              <Text weight={600} size="sm">
                {r.title}
              </Text>
              <Text size="xs" color="dimmed">
                Dari {r.requesterName} · {entityName(r.entityId)} · {formatDate(r.createdAt)}
              </Text>
              {r.declineReason && <Text size="xs">Alasan Anda: {r.declineReason}</Text>}
            </Box>
            <Group spacing="xs">
              {r.stage === 'SENT' && (
                <Button size="xs" variant="outline" color="red" leftIcon={<IconX size={14} />} onClick={() => setDeclining(r)}>
                  Tolak
                </Button>
              )}
              <Button size="xs" variant={r.stage === 'SENT' ? 'filled' : 'default'} onClick={() => setDetail(r.id)}>
                {r.stage === 'SENT' ? 'Lihat dan terima' : 'Lihat'}
              </Button>
            </Group>
          </Box>
        ))}
      </Stack>
      <DeclineModal request={declining} onClose={() => setDeclining(null)} scope={scope} />
      <DetailDrawer
        request={rows.find((r) => r.id === detail)}
        onClose={() => setDetail(null)}
        vendor
        scope={scope}
        onDecline={(r) => {
          setDetail(null);
          setDeclining(r);
        }}
      />
    </Surface>
  );
}
