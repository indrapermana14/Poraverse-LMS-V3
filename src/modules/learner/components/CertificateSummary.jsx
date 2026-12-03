// Kartu sertifikat di beranda peserta (catatan user): total, aktif, dan segera
// kadaluarsa; diklik membuka popup daftar sertifikat per status.
import { useState } from 'react';
import { Badge, Box, Button, Group, Modal, Paper, ScrollArea, Stack, Tabs, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconCertificate, IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useMyCertificates } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState } from '@/components/ui';
import { CertDetailModal, ChannelBadge, RecordStatusBadge } from '@/modules/certificate/CertDialogs';

const verified = (r) => !r.verification || r.verification === 'VERIFIED';
export const CERT_GROUPS = [
  { value: 'ACTIVE', label: 'Aktif', match: (r) => verified(r) && r.status === 'ACTIVE' },
  { value: 'EXPIRING', label: 'Segera kadaluarsa', match: (r) => verified(r) && r.status === 'EXPIRING', hint: 'Masa berlaku habis dalam 60 hari. Perpanjang lewat kursus penyegaran bila tersedia.' },
  { value: 'EXPIRED', label: 'Kadaluarsa', match: (r) => verified(r) && r.status === 'EXPIRED' },
  { value: 'PENDING', label: 'Menunggu persetujuan', match: (r) => !verified(r) },
];

export function CertificateModal({ opened, onClose, initial = 'ACTIVE' }) {
  const navigate = useNavigate();
  const { data = [] } = useMyCertificates();
  const [tab, setTab] = useState(initial);
  const [detail, setDetail] = useState(null);
  const group = CERT_GROUPS.find((g) => g.value === tab);
  const rows = data.filter(group.match);
  return (
    <>
      <Modal opened={opened} onClose={onClose} size="lg" centered radius="md" title={<Text weight={700}>Sertifikat saya</Text>}>
        <Tabs value={tab} onTabChange={setTab}>
          <Tabs.List grow>
            {CERT_GROUPS.map((g) => {
              const n = data.filter(g.match).length;
              return (
                <Tabs.Tab key={g.value} value={g.value} rightSection={n ? <Badge size="xs" variant="light" color={g.value === 'EXPIRING' ? 'orange' : g.value === 'EXPIRED' ? 'red' : 'gray'}>{n}</Badge> : null}>
                  {g.label}
                </Tabs.Tab>
              );
            })}
          </Tabs.List>
        </Tabs>
        {group.hint && rows.length > 0 && (
          <Text size="xs" color="dimmed" mt="sm">
            {group.hint}
          </Text>
        )}
        <ScrollArea.Autosize maxHeight="55vh" mt="sm">
          {rows.length ? (
            <Stack spacing={8}>
              {rows.map((r) => (
                <UnstyledButton key={r.id} onClick={() => setDetail(r.id)} sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: '10px 12px', '&:hover': { background: '#F8FAFC' } }}>
                  <Group position="apart" noWrap spacing="sm">
                    <Box sx={{ minWidth: 0 }}>
                      <Text size="sm" weight={600} lineClamp={1}>
                        {r.title}
                      </Text>
                      <Text size="xs" color="dimmed">
                        Terbit {formatDate(r.issuedAt)} · {r.expiresAt ? `berlaku sampai ${formatDate(r.expiresAt)}` : 'tanpa masa berlaku'}
                      </Text>
                      <Group spacing={6} mt={4}>
                        <ChannelBadge source={r.source} />
                        <RecordStatusBadge r={r} />
                      </Group>
                    </Box>
                    <IconChevronRight size={18} color="#98A2B3" />
                  </Group>
                </UnstyledButton>
              ))}
            </Stack>
          ) : (
            <EmptyState title={`Tidak ada sertifikat ${group.label.toLowerCase()}`} />
          )}
        </ScrollArea.Autosize>
        <Group position="right" mt="md">
          <Button variant="default" onClick={() => navigate('/belajar/perkembangan?tab=sertifikat')}>
            Buka Pengembangan Saya
          </Button>
        </Group>
      </Modal>
      <CertDetailModal id={detail} onClose={() => setDetail(null)} />
    </>
  );
}

export default function CertificateSummaryCard() {
  const { data = [], isLoading } = useMyCertificates();
  const [open, setOpen] = useState(null);
  const count = (v) => data.filter(CERT_GROUPS.find((g) => g.value === v).match).length;
  const active = count('ACTIVE');
  const expiring = count('EXPIRING');
  const openAt = (v) => (e) => {
    e?.stopPropagation();
    setOpen(v);
  };
  return (
    <>
      <UnstyledButton onClick={openAt('ACTIVE')} aria-label="Lihat sertifikat saya" sx={{ height: '100%' }}>
        <Paper p="sm" sx={(t) => ({ border: '1px solid #E4E8EE', borderRadius: 14, height: '100%', '&:hover': { borderColor: t.colors.pelindo[4] }, '@media (max-width: 768px)': { padding: 10 } })}>
          <Group spacing={10} noWrap align="flex-start">
            <ThemeIcon size={34} radius="md" variant="light" sx={{ '@media (max-width: 768px)': { display: 'none' } }}>
              <IconCertificate size={18} />
            </ThemeIcon>
            <Box sx={{ minWidth: 0 }}>
              <Text size="xs" color="dimmed" lineClamp={1}>
                Sertifikat
              </Text>
              <Text weight={700}>{isLoading ? '…' : `${data.length} sertifikat`}</Text>
              <Group spacing={6} mt={2} sx={{ rowGap: 0, visibility: isLoading ? 'hidden' : 'visible' }}>
                <Text component="span" size="xs" color="teal" weight={600} onClick={openAt('ACTIVE')}>
                  {active} aktif
                </Text>
                <Text component="span" size="xs" color={expiring ? 'orange' : 'dimmed'} weight={600} onClick={openAt('EXPIRING')} sx={{ cursor: 'pointer' }}>
                  {expiring} segera kadaluarsa
                </Text>
              </Group>
            </Box>
          </Group>
        </Paper>
      </UnstyledButton>
      {open && <CertificateModal key={open} opened onClose={() => setOpen(null)} initial={open} />}
    </>
  );
}
