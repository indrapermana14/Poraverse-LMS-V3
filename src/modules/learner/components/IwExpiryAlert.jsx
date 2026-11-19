// Peringatan saldo Individual Wallet yang akan hangus (catatan user
// 2026-11-19): tampil bila saldo masih ada dan masa berlaku sudah masuk
// 2 bulan terakhir. Dipakai di beranda dan Dashboard Perkembangan Saya.
import { Alert, Button, Group, Text } from '@mantine/core';
import { IconHourglassLow } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useWallets } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { iwExpiryWarning } from '@/data/iwPolicy';

const rupiah = (n) => `Rp ${Math.round(n || 0).toLocaleString('id-ID')}`;

export default function IwExpiryAlert({ showWalletLink = true, ...props }) {
  const navigate = useNavigate();
  const { data } = useWallets();
  const w = iwExpiryWarning(data?.policy, data?.wallets?.personal?.balance);
  if (!w) return null;
  return (
    <Alert
      icon={<IconHourglassLow size={20} />}
      color={w.urgent ? 'red' : 'orange'}
      radius="md"
      variant="light"
      title={
        w.urgent
          ? `${w.daysLeft === 0 ? 'Hari terakhir!' : `Tinggal ${w.daysLeft} hari!`} Saldo ${rupiah(w.balance)} Anda segera hangus`
          : `Manfaatkan saldo ${rupiah(w.balance)} Anda sebelum hangus`
      }
      {...props}
    >
      {/* Kalimat ajakan (catatan user 2026-11-19). */}
      <Text size="sm">
        {w.urgent
          ? `Segera daftar kursus sebelum ${formatDate(w.validUntil)}. Setelah itu sisa saldo tidak bisa dipakai lagi dan saldo Anda direset ke ${rupiah(w.initialBalance)}.`
          : `Saldo Individual Wallet Anda berlaku sampai ${formatDate(w.validUntil)}, tinggal ${w.daysLeft} hari lagi. Yuk, pakai untuk ikut kursus yang mendukung pekerjaan dan pengembangan diri Anda. Sisa saldo tidak terbawa ke tahun depan.`}
      </Text>
      <Group spacing="sm" mt="sm">
        <Button size="xs" color={w.urgent ? 'red' : 'orange'} onClick={() => navigate('/belajar/jelajah?harga=paid')}>
          Cari Kursus
        </Button>
        {showWalletLink && (
          <Button size="xs" variant="subtle" color={w.urgent ? 'red' : 'orange'} onClick={() => navigate('/belajar/perkembangan#individual-wallet')}>
            Lihat saldo dan riwayat
          </Button>
        )}
      </Group>
    </Alert>
  );
}
