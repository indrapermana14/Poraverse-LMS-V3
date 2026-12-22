// Pita di Manajemen Wallet: jenis yang sudah atau segera tutup buku.
import { Alert, Anchor, Text } from '@mantine/core';
import { IconCalendarEvent } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { useBookClosing } from '@/data/hooks';
import { CLOSING_ITEMS, CLOSING_KEYS } from '@/data/bookClosing';
import { formatDate } from '@/data/format';

export default function ClosingNotice() {
  const { data } = useBookClosing();
  // Jadwal bawaan (belum diatur) tidak perlu diumumkan.
  if (!data?.years.find((r) => r.year === data.current)?.set) return null;
  const pick = (status) => CLOSING_KEYS.filter((k) => data.now[k].status === status);
  const [shut, soon] = [pick('CLOSED'), pick('SOON')];
  if (!shut.length && !soon.length) return null;
  const list = (keys) => keys.map((k) => `${CLOSING_ITEMS[k].label} (${formatDate(data.now[k].date)})`).join(', ');
  return (
    <Alert color={shut.length ? 'orange' : 'yellow'} radius="md" mb="lg" icon={<IconCalendarEvent size={18} />} title={shut.length ? `Tutup buku ${data.current}: sebagian saldo terkunci` : `Tutup buku ${data.current} sudah dekat`}>
      {shut.length > 0 && <Text size="sm">Sudah tutup: {list(shut)}. Saldonya tidak bisa diubah atau dipakai sampai tahun anggaran berikutnya dibuka.</Text>}
      {soon.length > 0 && <Text size="sm">Segera tutup: {list(soon)}.</Text>}
      <Anchor component={Link} to="/crpu/tutup-buku" size="sm" weight={600}>
        Lihat jadwal tutup buku
      </Anchor>
    </Alert>
  );
}
