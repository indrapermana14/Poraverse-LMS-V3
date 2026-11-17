import { useState } from 'react';
import { Avatar, Badge, Box, Button, Container, Group, Paper, SimpleGrid, Stack, Table, Text } from '@mantine/core';
import { IconLock } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { CertDetailModal, EarnedCertificate } from '@/modules/certificate/CertDialogs';
import { useAchievements } from '@/data/hooks';
import { CERT_TYPES, ENROLLMENT_STATUS } from '@/data/rules';
import { formatLH, initials } from '@/data/format';
import { EmptyState, PageLoader, StatCard, Surface } from '@/components/ui';

// "Pencapaian Saya" menggantikan menu "Inventory": sertifikat, riwayat LH,
// dan peringkat LH tahunan di satu halaman.
export default function Achievements() {
  const navigate = useNavigate();
  const { data, isLoading } = useAchievements();
  const [preview, setPreview] = useState(null);
  if (isLoading) return <PageLoader />;
  const me = data.ranking.find((r) => r.me);
  const completed = data.history.filter((h) => h.status === 'COMPLETED').length;

  return (
    <Container size={1280}>
      <Text weight={700} sx={{ fontSize: 28 }}>
        Pencapaian Saya
      </Text>
      <Text color="dimmed" mb="lg">
        Learning Hours bertambah setiap Anda menyelesaikan satu chapter. Peringkat direset setiap awal tahun.
      </Text>

      <SimpleGrid cols={4} spacing="lg" mb={36} breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Learning Hours tahun ini" value={formatLH(data.totalSeconds)} color="blue" />
        <StatCard label="Sertifikat" value={data.certificates.length} foot={`${data.pendingCerts.length} belum didapat`} color="teal" />
        <StatCard label="Kelas selesai" value={completed} foot={`${data.history.length} kelas pernah diikuti`} color="gray" />
        <StatCard label="Peringkat LH" value={me ? `#${me.rank}` : '-'} foot={`dari ${data.ranking.length} pekerja`} color="yellow" />
      </SimpleGrid>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: 24, alignItems: 'start' }}>
        <Stack spacing={36}>
          <Box>
            <Text weight={700} size="lg" mb="md">
              Sertifikat saya
            </Text>
            {data.certificates.length === 0 ? (
              <Surface>
                <EmptyState title="Belum ada sertifikat" body="Selesaikan kelas pertama Anda untuk mendapat Sertifikat Kehadiran." />
              </Surface>
            ) : (
              <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
                {data.certificates.map((c) => (
                  <Surface key={c.number} p="md">
                    <EarnedCertificate enrollmentId={c.enrollmentId} type={c.type} width={300} />
                    <Group position="apart" mt="md">
                      <Text size="xs" color="dimmed" lineClamp={1} sx={{ flex: 1, flexGrow: '1 !important' }}>
                        {c.className}
                      </Text>
                      <Button size="xs" variant="light" onClick={() => setPreview(`lms-${c.enrollmentId}-${c.type}`)}>
                        Lihat
                      </Button>
                    </Group>
                  </Surface>
                ))}
              </SimpleGrid>
            )}
          </Box>

          {data.pendingCerts.length > 0 && (
            <Box>
              <Text weight={700} size="lg" mb="md">
                Belum didapat
              </Text>
              <Stack spacing="sm">
                {data.pendingCerts.map((c) => (
                  <Paper key={`${c.enrollmentId}-${c.type}`} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
                    <Group noWrap spacing="md">
                      <IconLock size={20} color="#98A2B3" />
                      <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
                        <Text size="sm" weight={600}>
                          {CERT_TYPES[c.type].label} · {c.courseTitle}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {c.reason}
                        </Text>
                      </Box>
                      <Button size="xs" variant="default" onClick={() => navigate(`/belajar/kelas/${c.enrollmentId}`)}>
                        Buka kelas
                      </Button>
                    </Group>
                  </Paper>
                ))}
              </Stack>
            </Box>
          )}

          <Box>
            <Text weight={700} size="lg" mb="md">
              Riwayat Learning Hours
            </Text>
            <Surface p={0} sx={{ overflow: 'hidden' }}>
              <Table verticalSpacing={12} horizontalSpacing={18} sx={{ '& thead th': { background: '#F8FAFC' } }}>
                <thead>
                  <tr>
                    <th>Kelas</th>
                    <th>Chapter selesai</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Learning Hours</th>
                  </tr>
                </thead>
                <tbody>
                  {data.history.map((h) => (
                    <tr key={h.enrollmentId} style={{ cursor: 'pointer' }} onClick={() => navigate(`/belajar/kelas/${h.enrollmentId}`)}>
                      <td>
                        <Text size="sm" weight={600}>
                          {h.courseTitle}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {h.className}
                        </Text>
                      </td>
                      <td>
                        {h.chaptersDone} dari {h.chaptersTotal}
                      </td>
                      <td>
                        <Badge color={ENROLLMENT_STATUS[h.status].color} variant="light" sx={{ textTransform: 'none' }}>
                          {ENROLLMENT_STATUS[h.status].label}
                        </Badge>
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>{formatLH(h.seconds)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Surface>
          </Box>
        </Stack>

        <Surface sx={{ position: 'sticky', top: 92 }}>
          <Text weight={700}>Peringkat Learning Hours</Text>
          <Text size="xs" color="dimmed" mb="md">
            Tahun 2026 · direset setiap awal tahun
          </Text>
          <Stack spacing={6}>
            {data.ranking.map((r) => (
              <Group
                key={r.name}
                noWrap
                spacing={10}
                p={8}
                sx={(t) => ({
                  borderRadius: 10,
                  background: r.me ? t.colors.pelindo[0] : 'transparent',
                  border: r.me ? `1px solid ${t.colors.pelindo[3]}` : '1px solid transparent',
                })}
              >
                <Text weight={700} size="sm" sx={{ width: 24 }} color={r.rank <= 3 ? 'yellow.8' : 'dimmed'}>
                  {r.rank}
                </Text>
                <Avatar size={32} radius="xl" color={r.me ? 'pelindo' : 'gray'}>
                  {initials(r.name)}
                </Avatar>
                <Box sx={{ flex: 1, flexGrow: '1 !important', minWidth: 0 }}>
                  <Text size="sm" weight={r.me ? 700 : 500} lineClamp={1}>
                    {r.me ? `${r.name} (Anda)` : r.name}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={1}>
                    {r.org}
                  </Text>
                </Box>
                <Text size="xs" weight={600}>
                  {formatLH(r.seconds)}
                </Text>
              </Group>
            ))}
          </Stack>
        </Surface>
      </Box>

      <CertDetailModal id={preview} onClose={() => setPreview(null)} />
    </Container>
  );
}
