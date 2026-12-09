import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Box, Button, Group, Paper, Select, SimpleGrid, Stack, Text, TextInput, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconAlertTriangle, IconCertificate, IconCircleCheck, IconCirclePlus, IconClockExclamation, IconCloudUpload, IconSearch } from '@tabler/icons-react';
import { CERT_CHANNELS } from '@/data/seedExtra';
import { useCurrentUser, useMyCertificates } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageLoader } from '@/components/ui';
import CertificateStage, { certVars, channelTemplate } from './certRender';
import { UploadCertificateModal } from './CertUpload';
import { AddExternalModal, CertDetailModal, ChannelBadge, RecordStatusBadge, hoursLabel } from './CertDialogs';

// Portofolio sertifikat milik pengguna yang sedang masuk: dari LMS, sistem
// kepegawaian (SAP), dan unggahan sendiri.
// Catatan user 2026-11-19: filter asal dan kanal berupa dropdown; kartu
// ringkasan bisa diklik untuk menampilkan sertifikat sesuai kartu itu.

const valid = (r) => !r.verification || r.verification === 'VERIFIED';
export const STATS = [
  { key: 'ALL', label: 'Total sertifikat', icon: IconCertificate, from: '#E8F1FB', to: '#D3E5F8', ink: '#0B5FA5', match: () => true },
  { key: 'ACTIVE', label: 'Aktif', icon: IconCircleCheck, from: '#E6F6F1', to: '#CDEDE3', ink: '#0E7C66', match: (r) => valid(r) && r.status !== 'EXPIRED' },
  { key: 'EXPIRING', label: 'Segera kadaluarsa', icon: IconClockExclamation, from: '#FFF4E5', to: '#FDE3BF', ink: '#B54708', match: (r) => r.status === 'EXPIRING' },
  { key: 'EXPIRED', label: 'Kadaluarsa', icon: IconAlertTriangle, from: '#FDECEC', to: '#F9D3D3', ink: '#B42318', match: (r) => r.status === 'EXPIRED' },
];
const ORIGINS = [
  { value: 'ALL', label: 'Semua asal' },
  { value: 'INTERNAL', label: 'LMS Portaverse' },
  { value: 'EXTERNAL', label: 'Di luar LMS' },
];

export function StatCard({ s, value, active, onClick }) {
  const Icon = s.icon;
  return (
    <UnstyledButton
      onClick={onClick}
      aria-pressed={active}
      sx={{
        // Tombol menaruh isinya di tengah; disusun kolom supaya label di atas
        // dan angka di bawah sejajar antar kartu walau label jadi dua baris.
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 8,
        width: '100%',
        height: '100%',
        textAlign: 'left',
        borderRadius: 16,
        padding: 16,
        background: `linear-gradient(135deg, ${s.from} 0%, ${s.to} 100%)`,
        border: `2px solid ${active ? s.ink : 'transparent'}`,
        boxShadow: active ? '0 6px 16px rgba(16, 24, 40, 0.12)' : 'none',
        transition: 'box-shadow 120ms ease, transform 120ms ease',
        '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 6px 16px rgba(16, 24, 40, 0.10)' },
      }}
    >
      <Group position="apart" noWrap align="flex-start" spacing="xs">
        <Text size="sm" weight={600} sx={{ color: s.ink, lineHeight: 1.35 }}>
          {s.label}
        </Text>
        <ThemeIcon size={40} radius="xl" sx={{ background: s.ink, flexShrink: 0 }}>
          <Icon size={22} />
        </ThemeIcon>
      </Group>
      <Box>
        <Text weight={800} sx={{ fontSize: 30, lineHeight: 1.2, color: '#101828' }}>
          {value}
        </Text>
        <Text size="xs" mt={2} sx={{ color: s.ink }}>
          {active ? 'Sedang ditampilkan' : 'Klik untuk melihat'}
        </Text>
      </Box>
    </UnstyledButton>
  );
}
export default function MyCertificates() {
  const user = useCurrentUser();
  const { data, isLoading } = useMyCertificates();
  const [channel, setChannel] = useState('ALL');
  const [origin, setOrigin] = useState('ALL');
  const [stat, setStat] = useState('ALL');
  const [q, setQ] = useState('');
  const [params] = useSearchParams();
  const fromNotif = params.get('sertifikat'); // dari notifikasi
  const [detail, setDetail] = useState(fromNotif);
  useEffect(() => {
    if (fromNotif) setDetail(fromNotif);
  }, [fromNotif]);
  const [addOpen, setAddOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);

  const rows = useMemo(
    () =>
      (data || []).filter(
        (r) =>
          STATS.find((x) => x.key === stat).match(r) &&
          (channel === 'ALL' || r.source === channel) &&
          (origin === 'ALL' || (origin === 'INTERNAL' ? r.source === 'LMS' : r.source !== 'LMS')) &&
          (!q || `${r.title} ${r.number} ${r.issuer || ''}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [data, stat, channel, origin, q],
  );
  if (isLoading) return <PageLoader />;

  const all = data || [];

  return (
    <Stack spacing="md">
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 2 }]}>
        {STATS.map((s) => (
          <StatCard key={s.key} s={s} value={all.filter(s.match).length} active={stat === s.key} onClick={() => setStat(s.key)} />
        ))}
      </SimpleGrid>

      <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
        <Group position="apart" spacing="sm">
          <Group spacing="sm" sx={{ flex: 1, flexGrow: '1 !important' }}>
            <TextInput icon={<IconSearch size={16} />} placeholder="Cari sertifikat" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1, flexGrow: '1 !important', minWidth: 200, maxWidth: 320, '@media (max-width: 576px)': { maxWidth: 'none', width: '100%' } }} />
            <Select aria-label="Asal sertifikat" data={ORIGINS} value={origin} onChange={(v) => setOrigin(v || 'ALL')} sx={{ width: 170, '@media (max-width: 576px)': { width: '100%' } }} withinPortal />
            <Select
              aria-label="Kanal sertifikat"
              data={[{ value: 'ALL', label: 'Semua kanal' }, ...Object.entries(CERT_CHANNELS).map(([k, c]) => ({ value: k, label: c.label }))]}
              value={channel}
              onChange={(v) => setChannel(v || 'ALL')}
              sx={{ width: 190, '@media (max-width: 576px)': { width: '100%' } }}
              withinPortal
            />
          </Group>
          <Group spacing="xs" sx={{ '@media (max-width: 576px)': { width: '100%', '& > *': { flex: 1 } } }}>
            <Button variant="default" leftIcon={<IconCloudUpload size={16} />} onClick={() => setUploadOpen(true)} title="Sertifikat BNSP/LSP dari kelas Portaverse yang Anda ikuti">
              Unggah sertifikat keahlian
            </Button>
            <Button leftIcon={<IconCirclePlus size={16} />} onClick={() => setAddOpen(true)} title="Kursus atau pelatihan di luar Portaverse beserta sertifikatnya">
              Klaim Learning Hour
            </Button>
          </Group>
        </Group>
        <Text size="sm" color="dimmed" mt="sm">
          Menampilkan {rows.length} sertifikat · {STATS.find((x) => x.key === stat).label.toLowerCase()}
        </Text>
      </Paper>

      {rows.length === 0 ? (
        <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
          <EmptyState title="Belum ada sertifikat di sini" body="Selesaikan kelas, atau klaim Learning Hour untuk pelatihan di luar Portaverse." />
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
                    {(r.source === 'EKSTERNAL' || r.learningHours) && (
                      <Text size="xs" color="dimmed">
                        LH: {hoursLabel(r)}
                      </Text>
                    )}
                    {r.verification === 'REJECTED' && r.verificationNote && (
                      <Badge color="red" variant="light" sx={{ textTransform: 'none', whiteSpace: 'normal', height: 'auto' }}>
                        {r.verificationNote}
                      </Badge>
                    )}
                    {r.verification === 'REJECTED' && r.source === 'EKSTERNAL' && (
                      <Text size="xs" weight={600} color="red">
                        Buka untuk memperbaiki dan mengirim ulang
                      </Text>
                    )}
                  </Stack>
                </Paper>
              </UnstyledButton>
            );
          })}
        </SimpleGrid>
      )}

      <CertDetailModal id={detail} onClose={() => setDetail(null)} />
      <AddExternalModal opened={addOpen} onClose={() => setAddOpen(false)} userId={user?.id} />
      <UploadCertificateModal opened={uploadOpen} onClose={() => setUploadOpen(false)} selfOnly />
    </Stack>
  );
}
