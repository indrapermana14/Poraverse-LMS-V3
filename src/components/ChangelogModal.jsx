// Riwayat Versi: dibuka dari menu profil (admin) atau menu pengguna (peserta).
// Pilihan versi menampilkan perubahan satu versi saja; "Lihat versi" membuka
// tampilan versi itu di /[versi]/[halaman yang sedang dibuka] (src/data/snapshots.js).
import { useEffect, useState } from 'react';
import { Badge, Box, Button, Group, Modal, Select, Stack, Text, Timeline } from '@mantine/core';
import { IconExternalLink } from '@tabler/icons-react';
import { CHANGELOG, CHANGE_TYPES, CURRENT_VERSION } from '@/data/changelog';
import { formatDate } from '@/data/format';
import { snapshotOf } from '@/data/snapshots';

export const openChangelog = () => window.dispatchEvent(new Event('riwayat-versi'));

const OPTIONS = [
  { value: 'ALL', label: 'Semua versi' },
  ...CHANGELOG.map((v) => ({ value: v.version, label: `${v.version} · ${formatDate(v.date)} · ${v.title}` })),
];

export default function ChangelogModal() {
  const [opened, setOpened] = useState(false);
  const [version, setVersion] = useState('ALL');
  useEffect(() => {
    const show = () => setOpened(true);
    window.addEventListener('riwayat-versi', show);
    return () => window.removeEventListener('riwayat-versi', show);
  }, []);
  const shown = version === 'ALL' ? CHANGELOG : CHANGELOG.filter((v) => v.version === version);
  const picked = version === 'ALL' ? null : shown[0];
  const isCurrent = picked?.version === CURRENT_VERSION;
  const snap = picked && !isCurrent ? snapshotOf(picked.version) : null;
  // Versi saat ini sudah terbuka: tombol cukup menutup Riwayat Versi.
  const view = () => (isCurrent ? setOpened(false) : window.open(`/${snap}${window.location.pathname}${window.location.search}`, '_blank', 'noopener'));
  const hint = !picked
    ? 'Pilih satu versi untuk melihat tampilannya.'
    : isCurrent
      ? 'Ini versi yang sedang Anda buka.'
      : snap
        ? `Membuka halaman ini di versi ${snap} pada tab baru${snap !== picked.version ? ` (versi ${picked.version} dirilis bersama ${snap})` : ''}. Data contoh versi lama terpisah dari versi ini.`
        : 'Tampilan versi ini tidak tersimpan: versi sebelum 1.10.0 belum dicatat di riwayat kode.';
  return (
    <Modal
      opened={opened}
      onClose={() => setOpened(false)}
      size={680}
      centered
      radius="md"
      zIndex={400}
      title={
        <Box>
          <Text weight={700}>Riwayat Versi</Text>
          <Text size="xs" color="dimmed">
            Versi saat ini {CURRENT_VERSION}. Perubahan terbaru di paling atas.
          </Text>
        </Box>
      }
    >
      <Group spacing="sm" align="flex-end" noWrap>
        <Select label="Pilih versi" data={OPTIONS} value={version} onChange={(v) => setVersion(v || 'ALL')} searchable nothingFound="Versi tidak ditemukan" zIndex={410} withinPortal sx={{ flex: 1, minWidth: 0 }} />
        <Button leftIcon={<IconExternalLink size={16} />} onClick={view} disabled={!picked || (!isCurrent && !snap)} sx={{ flexShrink: 0 }}>
          Lihat versi
        </Button>
      </Group>
      <Text size="xs" color="dimmed" mt={6} mb="lg">
        {hint}
      </Text>
      <Timeline active={0} bulletSize={14} lineWidth={2} color="pelindo">
        {shown.map((v) => (
          <Timeline.Item
            key={v.version}
            title={
              <Group spacing={8}>
                <Text weight={700}>Versi {v.version}</Text>
                {v.version === CURRENT_VERSION && (
                  <Badge size="xs" color="teal" sx={{ textTransform: 'none' }}>
                    Saat ini
                  </Badge>
                )}
              </Group>
            }
          >
            <Text size="xs" color="dimmed">
              {formatDate(v.date)} · {v.title}
            </Text>
            <Stack spacing={6} mt={8} mb="md">
              {v.changes.map((c, i) => (
                <Group key={i} spacing={8} noWrap align="flex-start">
                  <Badge size="xs" variant="light" color={CHANGE_TYPES[c.type].color} sx={{ textTransform: 'none', flexShrink: 0, minWidth: 72, marginTop: 2 }}>
                    {CHANGE_TYPES[c.type].label}
                  </Badge>
                  <Text size="sm" sx={{ lineHeight: 1.5 }}>
                    {c.text}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Timeline.Item>
        ))}
      </Timeline>
    </Modal>
  );
}
