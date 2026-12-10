// Sinkronisasi SAP (Superadmin): tarik sertifikat dari SAP dan antrean kirim
// sertifikat Portaverse ke SAP. Mekanisme kirim masih ditentukan IT, jadi
// statusnya ditampilkan sebagai "Menunggu integrasi".
import { useState } from 'react';
import { Alert, Badge, Button, Group, ScrollArea, SimpleGrid, Table, Text } from '@mantine/core';
import { IconInfoCircle, IconRefresh } from '@tabler/icons-react';
import { useSapSync } from '@/data/hooks';
import { formatDate, formatDateTime } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SectionLabel, StatCard, Surface } from '@/components/ui';
import { SyncModal } from '@/modules/certificate/CertDialogs';

export default function SapSyncPage() {
  const { data, isLoading } = useSapSync();
  const [open, setOpen] = useState(false);
  if (isLoading) return <PageLoader />;

  return (
    <>
      <PageHeader
        title="Sinkronisasi SAP"
        subtitle="Sertifikat pegawai dari SAP masuk ke Portaverse, dan sertifikat Portaverse dikirim ke SAP"
        actions={
          <Button leftIcon={<IconRefresh size={16} />} onClick={() => setOpen(true)}>
            Jalankan sinkronisasi
          </Button>
        }
      />
      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
        <StatCard label="Sinkronisasi terakhir" value={data.lastAt ? formatDate(data.lastAt) : 'Belum pernah'} foot={data.lastAt ? formatDateTime(data.lastAt) : ''} color="blue" />
        <StatCard label="Siap ditarik dari SAP" value={data.pendingPull} foot="Data baru di SAP" color="yellow" />
        <StatCard label="Sertifikat dari SAP" value={data.sapCount} foot="Sudah ada di Portaverse" color="teal" />
        <StatCard label="Antre dikirim ke SAP" value={data.toSapCount} foot="Sertifikat terbitan Portaverse" color="gray" />
      </SimpleGrid>
      <Alert icon={<IconInfoCircle size={16} />} color="blue" radius="md" mb="lg">
        Pengiriman sertifikat Portaverse ke SAP masih menunggu keputusan IT (format dan jadwal). Di prototype, sertifikat ditandai <b>Menunggu integrasi</b>.
      </Alert>
      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 1 }]}>
        <Surface p={0}>
          <Group p="md" pb={0}>
            <SectionLabel>Antrean kirim ke SAP</SectionLabel>
          </Group>
          {data.toSap.length ? (
            <ScrollArea>
              <Table verticalSpacing={8} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 520 }}>
                <thead>
                  <tr>
                    <th>Pegawai</th>
                    <th>Sertifikat</th>
                    <th>Terbit</th>
                    <th>Status SAP</th>
                  </tr>
                </thead>
                <tbody>
                  {data.toSap.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <Text weight={600}>{r.name}</Text>
                        <Text size="xs" color="dimmed">
                          {r.nipp} · {r.entityName}
                        </Text>
                      </td>
                      <td style={{ minWidth: 220 }}>{r.title}</td>
                      <td>{formatDate(r.issuedAt)}</td>
                      <td>
                        <Badge color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                          Menunggu integrasi
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </ScrollArea>
          ) : (
            <EmptyState title="Belum ada sertifikat terbitan Portaverse" />
          )}
        </Surface>
        <Surface p={0}>
          <Group p="md" pb={0}>
            <SectionLabel>Riwayat sinkronisasi</SectionLabel>
          </Group>
          {data.log.length ? (
            <Table verticalSpacing={8} horizontalSpacing={16} fontSize="sm">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Ditarik</th>
                  <th>Antre kirim</th>
                  <th>Oleh</th>
                </tr>
              </thead>
              <tbody>
                {data.log.map((l, i) => (
                  <tr key={i}>
                    <td>{formatDateTime(l.at)}</td>
                    <td>+{l.pulled}</td>
                    <td>{l.queued}</td>
                    <td>{l.by}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState title="Belum ada riwayat" body="Riwayat muncul setelah sinkronisasi pertama dijalankan." />
          )}
        </Surface>
      </SimpleGrid>
      <Text size="xs" color="dimmed" mt="md">
        Admin Corpu Pusat dan Entitas juga bisa menjalankan sinkronisasi dari Semua sertifikat. Admin Entitas hanya menarik data entitasnya. Integrasi hanya ke SAP.
      </Text>
      <SyncModal opened={open} onClose={() => setOpen(false)} />
    </>
  );
}
