// Pengganti situs Qubisa di prototype. Sengaja polos dan diberi label
// "Simulasi" supaya tidak dikira tampilan Qubisa yang sebenarnya.
import { useState } from 'react';
import { Alert, Badge, Box, Button, Container, Group, NumberInput, Paper, Stack, Text } from '@mantine/core';
import { IconArrowLeft, IconFlask } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useEnrollment } from '@/data/hooks';
import { useSimulateQubisaResult } from '@/data/qubisaHooks';
import { PageLoader } from '@/components/ui';

export default function QubisaSimulationPage() {
  const { enrollmentId } = useParams();
  const navigate = useNavigate();
  const { data: enr, isLoading } = useEnrollment(enrollmentId);
  const sim = useSimulateQubisaResult();
  const [hours, setHours] = useState(8);
  const [result, setResult] = useState(null);
  if (isLoading) return <PageLoader />;
  const back = () => navigate(`/belajar/kelas/${enrollmentId}`);
  const send = (failed) => sim.mutate({ enrollmentId, hours, fail: failed }, { onSuccess: (r) => setResult(r) });

  return (
    <Box sx={{ minHeight: '100vh', background: '#F1F3F5', padding: '40px 16px' }}>
      <Container size={640}>
        <Group spacing={8} mb="md">
          <IconFlask size={20} color="#7048E8" />
          <Badge color="violet" variant="filled" sx={{ textTransform: 'none' }}>
            Simulasi situs Qubisa
          </Badge>
        </Group>
        <Paper p="xl" radius="md" withBorder>
          {!enr?.cls?.qubisa ? (
            <Text>Pendaftaran kelas Qubisa tidak ditemukan.</Text>
          ) : (
            <Stack spacing="md">
              <Box>
                <Text size="xs" color="dimmed">
                  Kursus
                </Text>
                <Text weight={700} size="lg">
                  {enr.course.title}
                </Text>
                <Text size="sm" color="dimmed">
                  {enr.cls.name} · order {enr.qubisa?.orderId}
                </Text>
              </Box>
              <Text size="sm">
                Di sistem sebenarnya, peserta belajar dan mengerjakan tes di Qubisa. Setelah selesai, Qubisa mengirim sertifikat dan learning hour ke Portaverse. Halaman ini meniru pengiriman itu.
              </Text>
              {enr.status === 'COMPLETED' ? (
                <Alert color="teal" radius="md">
                  Kursus sudah selesai dan hasilnya sudah diterima Portaverse.
                </Alert>
              ) : (
                <>
                  <NumberInput label="Learning hour yang dikirim Qubisa (jam)" min={0.5} step={0.5} precision={1} value={hours} onChange={(v) => setHours(v ?? '')} sx={{ maxWidth: 260 }} />
                  <Group spacing="sm">
                    <Button loading={sim.isLoading && !sim.variables?.fail} onClick={() => send(false)}>
                      Selesaikan kursus dan kirim hasil
                    </Button>
                    <Button variant="default" color="red" loading={sim.isLoading && sim.variables?.fail} onClick={() => send(true)}>
                      Kirim hasil tapi gagal
                    </Button>
                  </Group>
                  {result === 'GAGAL' && (
                    <Alert color="red" radius="md">
                      Pengiriman gagal. Superadmin melihatnya di Integrasi Qubisa dan bisa mengirim ulang, atau pengelola kursus mengunggah sertifikat secara manual.
                    </Alert>
                  )}
                </>
              )}
              <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} onClick={back} sx={{ alignSelf: 'flex-start' }}>
                Kembali ke Portaverse
              </Button>
            </Stack>
          )}
        </Paper>
      </Container>
    </Box>
  );
}
