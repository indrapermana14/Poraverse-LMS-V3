// Halaman kelas Qubisa untuk peserta. Tidak ada ruang belajar di LMS: peserta
// diarahkan ke situs Qubisa, lalu sertifikat dan LH masuk dari Qubisa.
import { Alert, Box, Button, Container, Group, Stack, Text, ThemeIcon, Timeline } from '@mantine/core';
import { IconArrowLeft, IconCertificate, IconCheck, IconExternalLink, IconInfoCircle, IconUserCheck, IconWorldShare } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { formatDate, formatDateRange, formatDateTime } from '@/data/format';
import { isEval3Class } from '@/data/eval3Data';
import { CoverArt, Surface } from '@/components/ui';
import { QubisaTag } from './QubisaBits';

export default function QubisaClassStatus({ enr }) {
  const navigate = useNavigate();
  const cls = enr.cls;
  const done = enr.status === 'COMPLETED';
  const ended = ['CANCELLED', 'REJECTED'].includes(enr.status);
  const cert = (enr.certificates || []).find((c) => c.type === 'qubisa');
  const hours = enr.learningSeconds ? Math.round(enr.learningSeconds / 360) / 10 : null;
  const step = done ? 3 : 1;

  return (
    <Container size={820} px={0}>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate('/belajar')}>
        Beranda
      </Button>
      <Surface mb="lg" p={0} sx={{ overflow: 'hidden' }}>
        <Group noWrap align="stretch" spacing={0}>
          <Box sx={{ width: 220, flexShrink: 0, '@media (max-width: 640px)': { display: 'none' } }}>
            <CoverArt cover={enr.course.cover} height={124} radius={0} label="Qubisa" />
          </Box>
          <Box p="lg" sx={{ minWidth: 0 }}>
            <QubisaTag />
            <Text weight={700} size="xl" mt={6}>
              {enr.course.title}
            </Text>
            <Text size="sm" color="dimmed">
              {cls.name} · {formatDateRange(cls.startDate, cls.endDate)}
            </Text>
          </Box>
        </Group>
      </Surface>

      {ended ? (
        <Surface p="xl" sx={{ textAlign: 'center' }}>
          <Text weight={700} size="lg">
            Pendaftaran tidak berlaku lagi
          </Text>
          <Text color="dimmed" mt={6}>
            {enr.cancelReason || 'Pendaftaran Anda dibatalkan.'} Pendaftaran Anda di Qubisa juga dibatalkan.
          </Text>
        </Surface>
      ) : (
        <Stack spacing="lg">
          <Surface>
            {done ? (
              <Group noWrap align="flex-start" spacing="md">
                <ThemeIcon size={48} radius={48} color="teal" variant="light">
                  <IconCertificate size={26} />
                </ThemeIcon>
                <Box sx={{ minWidth: 0 }}>
                  <Text weight={700} size="lg">
                    Selesai. Sertifikat dari Qubisa sudah diterima
                  </Text>
                  <Text size="sm" color="dimmed" mt={2}>
                    {cert ? `${cert.number} · diterima ${formatDateTime(cert.issuedAt)}` : ''}
                    {hours ? ` · ${hours} jam learning hour tercatat` : ''}
                  </Text>
                  <Group spacing="sm" mt="md">
                    <Button onClick={() => navigate('/belajar/perkembangan?tab=sertifikat')}>Lihat di Sertifikat Saya</Button>
                  </Group>
                </Box>
              </Group>
            ) : (
              <Group noWrap align="flex-start" spacing="md">
                <ThemeIcon size={48} radius={48} color="violet" variant="light">
                  <IconWorldShare size={26} />
                </ThemeIcon>
                <Box sx={{ minWidth: 0 }}>
                  <Text weight={700} size="lg">
                    Materi dan tes ada di situs Qubisa
                  </Text>
                  <Text size="sm" color="dimmed" mt={2}>
                    Portaverse sudah mendaftarkan Anda ke Qubisa, jadi tidak perlu mendaftar ulang. Kelas berlangsung {formatDateRange(cls.startDate, cls.endDate)}.
                  </Text>
                  <Button mt="md" size="md" color="violet" rightIcon={<IconExternalLink size={16} />} onClick={() => navigate(`/simulasi/qubisa/${enr.id}`)}>
                    Belajar di Qubisa
                  </Button>
                  <Text size="xs" color="dimmed" mt={6}>
                    Di prototype, tombol ini membuka halaman simulasi situs Qubisa.
                  </Text>
                </Box>
              </Group>
            )}
          </Surface>

          <Surface>
            <Timeline active={step} bulletSize={26} lineWidth={2}>
              <Timeline.Item bullet={<IconUserCheck size={14} />} title="Terdaftar">
                <Text size="xs" color="dimmed">
                  {formatDate(enr.enrolledAt)} · terdaftar juga di Qubisa
                </Text>
              </Timeline.Item>
              <Timeline.Item bullet={<IconWorldShare size={14} />} title="Belajar di Qubisa">
                <Text size="xs" color="dimmed">
                  Kerjakan semua materi dan tes sampai selesai di situs Qubisa.
                </Text>
              </Timeline.Item>
              <Timeline.Item bullet={<IconCheck size={14} />} title="Sertifikat dan learning hour diterima">
                <Text size="xs" color="dimmed">
                  {done ? `Diterima ${formatDate(enr.completedAt)}` : 'Otomatis masuk dari Qubisa setelah Anda selesai.'}
                </Text>
              </Timeline.Item>
            </Timeline>
          </Surface>

          {isEval3Class(cls) && (
            <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />} title="Kelas ini memakai Evaluasi Level 3">
              Setelah sertifikat diterima, atasan Anda akan menilai penerapan hasil belajar di pekerjaan sesuai jadwal yang diatur. Anda tidak perlu mengisi apa pun.
            </Alert>
          )}
        </Stack>
      )}
    </Container>
  );
}
