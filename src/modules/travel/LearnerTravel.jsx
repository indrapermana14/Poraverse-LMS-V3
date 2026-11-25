// Sisi peserta: menunggu izin atasan, dan bilah surat setelah diizinkan.
import { Alert, Button, Container, Group, Text, ThemeIcon } from '@mantine/core';
import { IconFileText, IconHourglass } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { formatDateRange } from '@/data/format';
import { supervisorOf } from '@/data/eval3Data';
import { Surface } from '@/components/ui';

export default function TravelWait({ enr }) {
  const navigate = useNavigate();
  const boss = supervisorOf(enr.userId);
  return (
    <Container size={720}>
      <Surface p="xl" sx={{ textAlign: 'center' }}>
        <ThemeIcon size={60} radius={60} color="yellow" variant="light" mx="auto">
          <IconHourglass size={30} />
        </ThemeIcon>
        <Text weight={700} size="xl" mt="md">
          Menunggu izin atasan
        </Text>
        <Text color="dimmed" mt={6}>
          {enr.course.title} diadakan di {enr.travel.to}, {formatDateRange(enr.cls.startDate, enr.cls.endDate, enr.cls.noEndDate)}. Kursi Anda ditahan.{' '}
          {boss ? `${boss.name} perlu mengizinkan perjalanan dinas Anda lebih dulu.` : 'Data atasan Anda belum tercatat di TMS, hubungi Admin Corpu.'}
        </Text>
        <Button mt="lg" variant="default" onClick={() => navigate('/belajar')}>
          Kembali ke beranda
        </Button>
      </Surface>
    </Container>
  );
}

export function TravelLetterBar({ enr }) {
  if (enr.travel?.status !== 'APPROVED' || enr.status === 'REJECTED') return null;
  return (
    <Alert color="blue" radius="md" mb="md" icon={<IconFileText size={18} />}>
      <Group position="apart">
        <Text size="sm">
          Perjalanan dinas ke {enr.travel.to} diizinkan {enr.travel.decidedBy}. {enr.travel.letter ? 'Surat Anda sudah terbit.' : 'Surat sedang diproses Admin Corpu.'}
        </Text>
        {enr.travel.letter && (
          <Button size="xs" component="a" href={`/surat/${enr.id}`} target="_blank" rel="noreferrer">
            Lihat surat
          </Button>
        )}
      </Group>
    </Alert>
  );
}
