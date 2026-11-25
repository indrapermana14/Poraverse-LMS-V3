import { Container } from '@mantine/core';
import { useLocation } from 'react-router-dom';
import { useNotifications } from '@/data/hooks';
import NotificationList, { useNotifFilter } from './NotificationList';
import NotificationStats from './NotificationStats';
import { PageHeader, Surface } from './ui';

export default function NotificationPage() {
  // Layout admin sudah punya jarak tepi; layout peserta belum.
  const learner = useLocation().pathname.startsWith('/belajar');
  const { data = [] } = useNotifications();
  const filter = useNotifFilter();
  return (
    <Container size={1100} px={learner ? 'md' : 0}>
      <PageHeader title="Notifikasi" subtitle="Klik counter atau kategori untuk memfilter, klik notifikasi untuk membuka halamannya" />
      <NotificationStats data={data} cat={filter.cat} onCat={filter.setCat} status={filter.status} onStatus={filter.setStatus} />
      <Surface p={0}>
        <NotificationList filter={filter} />
      </Surface>
    </Container>
  );
}
