// Integrasi Qubisa (Superadmin): koneksi Open API, pengiriman yang gagal atau
// menunggu integrasi, dan riwayat. Simulasi perubahan katalog khusus prototype.
import { useEffect, useState } from 'react';
import { Alert, Badge, Box, Button, Group, PasswordInput, SimpleGrid, Text, TextInput } from '@mantine/core';
import { IconFlask, IconInfoCircle, IconPlugConnected } from '@tabler/icons-react';
import { formatDateTime } from '@/data/format';
import { useQubisaIntegration, useSaveQubisaConnection, useSimulateQubisaChange, useTestQubisaConnection } from '@/data/qubisaHooks';
import { EmptyState, PageHeader, PageLoader, SectionLabel, SegmentTabs, StatCard, Surface } from '@/components/ui';
import { LogTable } from './QubisaFailures';

const CONN = {
  CONNECTED: { label: 'Tersambung', color: 'teal' },
  UNTESTED: { label: 'Belum dites', color: 'yellow' },
  FAILED: { label: 'Gagal tersambung', color: 'red' },
};

export default function QubisaIntegrationPage() {
  const { data, isLoading } = useQubisaIntegration();
  const save = useSaveQubisaConnection();
  const test = useTestQubisaConnection();
  const sim = useSimulateQubisaChange();
  const [form, setForm] = useState({ url: '', username: '', secret: '' });
  const [tab, setTab] = useState('gagal');

  useEffect(() => {
    if (data) setForm((f) => ({ ...f, url: data.connection.url, username: data.connection.username }));
  }, [data?.connection.url, data?.connection.username]); // eslint-disable-line react-hooks/exhaustive-deps

  if (isLoading) return <PageLoader />;
  const conn = CONN[data.connection.status] || CONN.UNTESTED;
  const rows = tab === 'gagal' ? data.failed : tab === 'menunggu' ? data.waiting : data.recent;

  return (
    <>
      <PageHeader title="Integrasi Qubisa" subtitle="Koneksi ke Open API Qubisa dan pengiriman data pendaftaran, jadwal, serta hasil belajar" />
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
        <StatCard label="Koneksi" value={conn.label} foot={data.connection.checkedAt ? `Dicek ${formatDateTime(data.connection.checkedAt)}` : 'Belum dicek'} color={conn.color} />
        <StatCard label="Kursus di katalog" value={data.catalogCount} foot={`Diperbarui ${formatDateTime(data.refreshedAt)}`} color="blue" />
        <StatCard label="Pengiriman gagal" value={data.failed.length} foot="Perlu dikirim ulang" color={data.failed.length ? 'red' : 'gray'} onClick={() => setTab('gagal')} />
        <StatCard label="Menunggu integrasi" value={data.waiting.length} foot="Jadwal dan pembatalan" color="yellow" onClick={() => setTab('menunggu')} />
      </SimpleGrid>

      <SimpleGrid cols={2} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'lg', cols: 1 }]}>
        <Surface>
          <Group position="apart" mb="sm">
            <SectionLabel mb={0}>Koneksi Open API</SectionLabel>
            <Badge color={conn.color} variant="light" sx={{ textTransform: 'none' }}>
              {conn.label}
            </Badge>
          </Group>
          <TextInput label="Alamat API" value={form.url} onChange={(e) => setForm({ ...form, url: e.currentTarget.value })} mb="sm" />
          <SimpleGrid cols={2} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <TextInput label="Nama pengguna API" value={form.username} onChange={(e) => setForm({ ...form, username: e.currentTarget.value })} />
            <PasswordInput label="Kata sandi API" placeholder="Tersimpan, isi untuk mengganti" value={form.secret} onChange={(e) => setForm({ ...form, secret: e.currentTarget.value })} />
          </SimpleGrid>
          <Group spacing="sm">
            <Button variant="default" loading={save.isLoading} onClick={() => save.mutate({ url: form.url, username: form.username }, { onSuccess: () => setForm((f) => ({ ...f, secret: '' })) })}>
              Simpan
            </Button>
            <Button leftIcon={<IconPlugConnected size={16} />} loading={test.isLoading} onClick={() => test.mutate({})}>
              Tes koneksi
            </Button>
          </Group>
          <Text size="xs" color="dimmed" mt="sm">
            Kata sandi API tidak ditampilkan dan tidak disimpan di prototype.
          </Text>
        </Surface>

        <Surface>
          <SectionLabel>Yang dikirim dan diterima</SectionLabel>
          <Text size="sm" mb={6}>
            <b>Dikirim LMS:</b> pendaftaran peserta (saat mendaftar), pembatalan, dan jadwal kelas.
          </Text>
          <Text size="sm" mb="md">
            <b>Diterima dari Qubisa:</b> katalog kursus (tiap hari), sertifikat, dan learning hour.
          </Text>
          <Alert icon={<IconInfoCircle size={16} />} color="blue" radius="md">
            API Qubisa belum menyediakan pembatalan dan pengiriman jadwal. Keduanya ditandai <b>Menunggu integrasi</b> sampai tersedia.
          </Alert>
          <Box mt="md" pt="md" sx={{ borderTop: '1px dashed #DEE2E6' }}>
            <Group spacing={6} mb={6}>
              <IconFlask size={16} color="#7048E8" />
              <Text size="sm" weight={600}>
                Simulasi prototype
              </Text>
            </Group>
            <Text size="xs" color="dimmed" mb="sm">
              Meniru perubahan di Qubisa supaya penanda "Ada perubahan" dan "Dihapus di Qubisa" bisa dicoba.
            </Text>
            <Group spacing="xs">
              <Button size="xs" variant="light" color="violet" loading={sim.isLoading && sim.variables?.kind === 'perubahan'} onClick={() => sim.mutate({ kind: 'perubahan' })}>
                Ubah kursus di Qubisa
              </Button>
              <Button size="xs" variant="light" color="red" loading={sim.isLoading && sim.variables?.kind === 'hapus'} onClick={() => window.confirm('Simulasikan kursus Qubisa yang sudah terbit dihapus di Qubisa?') && sim.mutate({ kind: 'hapus' })}>
                Hapus kursus di Qubisa
              </Button>
            </Group>
          </Box>
        </Surface>
      </SimpleGrid>

      <Box mb="md">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={[
            { value: 'gagal', label: 'Gagal', count: data.failed.length },
            { value: 'menunggu', label: 'Menunggu integrasi', count: data.waiting.length },
            { value: 'riwayat', label: 'Riwayat' },
          ]}
        />
      </Box>
      <Surface p={rows.length ? 0 : 'lg'}>
        {rows.length ? <LogTable rows={rows} retry={tab === 'gagal'} /> : <EmptyState title={tab === 'gagal' ? 'Tidak ada pengiriman yang gagal' : 'Belum ada data'} />}
      </Surface>
    </>
  );
}
