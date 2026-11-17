import { useMemo, useState } from 'react';
import { Badge, Box, Button, Chip, Group, Paper, SegmentedControl, SimpleGrid, Stack, Text, TextInput, UnstyledButton } from '@mantine/core';
import { IconCloudUpload, IconRefresh, IconSearch } from '@tabler/icons-react';
import { CERT_CHANNELS } from '@/data/seedExtra';
import { useCurrentUser, useMyCertificates } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';
import CertificateStage, { certVars, channelTemplate } from './certRender';
import { AddExternalModal, CertDetailModal, ChannelBadge, RecordStatusBadge, SyncModal } from './CertDialogs';

// Portofolio sertifikat milik pengguna yang sedang masuk: dari LMS, sistem
// kepegawaian (SAP/THANOS/ISMA), dan unggahan sendiri.
export default function MyCertificates() {
  const user = useCurrentUser();
  const { data, isLoading } = useMyCertificates();
  const [channel, setChannel] = useState('ALL');
  const [origin, setOrigin] = useState('ALL');
  const [q, setQ] = useState('');
  const [detail, setDetail] = useState(null);
  const [syncOpen, setSyncOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const rows = useMemo(
    () =>
      (data || []).filter(
        (r) =>
          (channel === 'ALL' || r.source === channel) &&
          (origin === 'ALL' || (origin === 'INTERNAL' ? r.source === 'LMS' : r.source !== 'LMS')) &&
          (!q || `${r.title} ${r.number} ${r.issuer || ''}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [data, channel, origin, q],
  );
  if (isLoading) return <PageLoader />;

  const all = data || [];
  const stats = [
    { label: 'Total sertifikat', value: all.length },
    { label: 'Aktif', value: all.filter((r) => !r.verification || r.verification === 'VERIFIED').filter((r) => r.status !== 'EXPIRED').length },
    { label: 'Segera kadaluarsa', value: all.filter((r) => r.status === 'EXPIRING').length },
    { label: 'Kadaluarsa', value: all.filter((r) => r.status === 'EXPIRED').length },
  ];

  return (
    <Stack spacing="md">
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
        {stats.map((s) => (
          <Paper key={s.label} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
            <Text size="xs" color="dimmed">
              {s.label}
            </Text>
            <Text weight={800} sx={{ fontSize: 24 }}>
              {s.value}
            </Text>
          </Paper>
        ))}
      </SimpleGrid>

      <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
        <Group position="apart" spacing="sm">
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari sertifikat" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 200, maxWidth: 360 }} />
          <Group spacing="sm">
            <Button variant="default" leftIcon={<IconRefresh size={16} />} onClick={() => setSyncOpen(true)}>
              Sinkronisasi
            </Button>
            <Button leftIcon={<IconCloudUpload size={16} />} onClick={() => setAddOpen(true)}>
              Tambah sertifikat luar LMS
            </Button>
          </Group>
        </Group>
        <Group spacing="md" mt="md">
          <SegmentedControl
            size="xs"
            value={origin}
            onChange={setOrigin}
            data={[
              { value: 'ALL', label: 'Semua asal' },
              { value: 'INTERNAL', label: 'LMS Portaverse' },
              { value: 'EXTERNAL', label: 'Di luar LMS' },
            ]}
          />
          <Chip.Group value={channel} onChange={setChannel} spacing={6}>
            <Chip value="ALL" size="xs" radius="md" variant="filled">
              Semua kanal
            </Chip>
            {Object.entries(CERT_CHANNELS).map(([k, c]) => (
              <Chip key={k} value={k} size="xs" radius="md" variant="filled">
                {c.label}
              </Chip>
            ))}
          </Chip.Group>
        </Group>
      </Paper>

      {rows.length === 0 ? (
        <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
          <EmptyState title="Belum ada sertifikat di sini" body="Selesaikan kelas, jalankan sinkronisasi, atau tambahkan sertifikat dari luar LMS." />
        </Paper>
      ) : (
        <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
          {rows.map((r) => {
            const tpl = r.template || channelTemplate(r);
            return (
              <UnstyledButton key={r.id} onClick={() => setDetail(r.id)}>
                <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16, overflow: 'hidden', height: '100%' }}>
                  <Box sx={{ background: '#EEF1F5', padding: 10, display: 'flex', justifyContent: 'center', opacity: r.status === 'EXPIRED' ? 0.55 : 1 }}>
                    <CertificateStage template={tpl} data={certVars(r, tpl)} width={tpl.orientation === 'PORTRAIT' ? 160 : 290} />
                  </Box>
                  <Stack spacing={6} p="md">
                    <Group spacing={6}>
                      <RecordStatusBadge r={r} />
                      <ChannelBadge source={r.source} />
                    </Group>
                    <Text weight={700} lineClamp={2}>
                      {r.title}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {r.kind}
                      {r.className ? ` · ${r.className}` : ''}
                    </Text>
                    <Text size="xs" color="dimmed">
                      Terbit {formatDate(r.issuedAt)} · {r.expiresAt ? `berlaku s.d. ${formatDate(r.expiresAt)}` : 'seumur hidup'}
                    </Text>
                    {r.verification === 'REJECTED' && r.verificationNote && (
                      <Badge color="red" variant="light" sx={{ textTransform: 'none', whiteSpace: 'normal', height: 'auto' }}>
                        {r.verificationNote}
                      </Badge>
                    )}
                  </Stack>
                </Paper>
              </UnstyledButton>
            );
          })}
        </SimpleGrid>
      )}

      <CertDetailModal id={detail} onClose={() => setDetail(null)} />
      <SyncModal opened={syncOpen} onClose={() => setSyncOpen(false)} userId={user?.id} />
      <AddExternalModal opened={addOpen} onClose={() => setAddOpen(false)} userId={user?.id} />
    </Stack>
  );
}
