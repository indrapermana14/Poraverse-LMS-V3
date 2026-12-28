// Kartu sertifikat di beranda peserta: hanya sertifikat keahlian (MoM 23 Des 2026 butir
// 2.8), empat kelompok; diklik membuka popup daftar sertifikat keahlian per kelompok.
import { useState } from 'react';
import { Badge, Box, Button, Group, Modal, Paper, ScrollArea, Stack, Tabs, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconCertificate, IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useMyCertificates } from '@/data/hooks';
import { SKILL_GROUPS, isSkillCert, skillCerts } from '@/data/certApi';
import { formatDate } from '@/data/format';
import { EmptyState } from '@/components/ui';
import { CertDetailModal, ChannelBadge, RecordStatusBadge } from '@/modules/certificate/CertDialogs';

const verified = (r) => !r.verification || r.verification === 'VERIFIED';
const HINT = { EXPIRING: 'Masa berlaku habis dalam 60 hari. Perpanjang lewat kursus penyegaran bila tersedia.' };
// Empat kelompok ringkasan, lalu yang belum disetujui (terlihat di sini, tidak ikut dihitung).
export const CERT_GROUPS = [
  ...SKILL_GROUPS.map((g) => ({ ...g, hint: HINT[g.value] })),
  { value: 'PENDING', label: 'Menunggu persetujuan', match: (r) => isSkillCert(r) && !verified(r), hint: 'Belum dihitung di ringkasan sampai disetujui Admin Corpu.' },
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
      <Modal opened={opened} onClose={onClose} size={760} centered radius="md" title={<Text weight={700}>Sertifikat keahlian saya</Text>}>
        <Tabs value={tab} onTabChange={setTab}>
          <Tabs.List sx={{ flexWrap: 'nowrap', overflowX: 'auto', overflowY: 'hidden' }}>
            {CERT_GROUPS.map((g) => {
              const n = data.filter(g.match).length;
              return (
                <Tabs.Tab key={g.value} value={g.value} sx={{ flexShrink: 0 }} rightSection={n ? <Badge size="xs" variant="light" color={g.value === 'EXPIRING' ? 'orange' : g.value === 'EXPIRED' ? 'red' : 'gray'}>{n}</Badge> : null}>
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
            <EmptyState title={`Tidak ada sertifikat keahlian ${group.label.toLowerCase()}`} />
          )}
        </ScrollArea.Autosize>
        <Group position="apart" mt="md" spacing="sm">
          <Text size="xs" color="dimmed" sx={{ flex: 1, minWidth: 180 }}>
            Sertifikat kehadiran dan kelulusan ada di Pengembangan Saya, tab Sertifikat.
          </Text>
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
  const total = skillCerts(data).length;
  // Klik kartu membuka kelompok pertama yang ada isinya, bukan tab Aktif yang mungkin kosong.
  const firstFilled = (SKILL_GROUPS.find((g) => count(g.value) > 0) || SKILL_GROUPS[0]).value;
  const openAt = (v) => (e) => {
    e?.stopPropagation();
    setOpen(v);
  };
  return (
    <>
      <UnstyledButton onClick={openAt(firstFilled)} aria-label="Lihat sertifikat keahlian saya" sx={{ height: '100%' }}>
        <Paper p="sm" sx={(t) => ({ border: '1px solid #E4E8EE', borderRadius: 14, height: '100%', '&:hover': { borderColor: t.colors.pelindo[4] }, '@media (max-width: 768px)': { padding: 10 } })}>
          <Group spacing={10} noWrap align="flex-start">
            <ThemeIcon size={34} radius="md" variant="light" sx={{ '@media (max-width: 768px)': { display: 'none' } }}>
              <IconCertificate size={18} />
            </ThemeIcon>
            <Box sx={{ minWidth: 0 }}>
              <Text size="xs" color="dimmed" lineClamp={1}>
                Sertifikat keahlian
              </Text>
              <Text weight={700}>{isLoading ? '…' : `${total} sertifikat`}</Text>
              <Group spacing={6} mt={2} sx={{ rowGap: 0, visibility: isLoading ? 'hidden' : 'visible' }}>
                {SKILL_GROUPS.map((g) => (
                  <Text key={g.value} component="span" size="xs" color={count(g.value) ? g.color : 'dimmed'} weight={600} onClick={openAt(g.value)} sx={{ cursor: 'pointer' }}>
                    {count(g.value)} {g.label.toLowerCase()}
                  </Text>
                ))}
              </Group>
            </Box>
          </Group>
        </Paper>
      </UnstyledButton>
      {open && <CertificateModal key={open} opened onClose={() => setOpen(null)} initial={open} />}
    </>
  );
}
