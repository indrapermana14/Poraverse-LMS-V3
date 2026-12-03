// Daftar peserta Target Wajib Kelas di Detail kelas (data dari targetPeople di api.js).
import { useState } from 'react';
import { Avatar, Badge, Box, Group, Modal, Table, Text, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { ENROLLMENT_STATUS } from '@/data/rules';
import { PAYMENT_METHODS } from '@/data/classOptions';
import { initials } from '@/data/format';

export default function TargetPeople({ opened, onClose, cls }) {
  const [q, setQ] = useState('');
  const t = cls?.targetInfo;
  if (!t) return null;
  const rows = t.people.filter((p) => !q || `${p.name} ${p.nipp} ${p.org}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <Modal opened={opened} onClose={onClose} size={860} centered radius="md" zIndex={400} title={<Text weight={700}>Peserta wajib · {cls.name}</Text>}>
      <Group spacing={6} mb="sm">
        <Badge variant="light" sx={{ textTransform: 'none' }}>
          {t.total} orang ditargetkan
        </Badge>
        {t.sources.map((s) => (
          <Badge key={s} variant="outline" color="gray" sx={{ textTransform: 'none' }}>
            {s}
          </Badge>
        ))}
      </Group>
      <Text size="sm" mb="sm">
        {cls.paymentMethod === 'CW'
          ? `Semua peserta wajib terdaftar otomatis dan tidak membayar. Biaya ditanggung ${cls.payer || 'Corporate Wallet'} (Corporate Wallet).`
          : `Peserta wajib mendaftar sendiri lewat ${PAYMENT_METHODS[cls.paymentMethod]?.label || 'metode pembayaran kelas'}.`}
      </Text>
      {t.people.length < t.total && (
        <Text size="xs" color="dimmed" mb="sm">
          {t.people.length} dari {t.total} orang tampil. Nama pegawai lain di grup atau jabatan ini belum ada di data prototype.
        </Text>
      )}
      <TextInput icon={<IconSearch size={16} />} placeholder="Cari nama, NIPP, atau unit" value={q} onChange={(e) => setQ(e.currentTarget.value)} mb="sm" />
      <Box sx={{ maxHeight: '50vh', overflow: 'auto' }}>
        <Table verticalSpacing={10} sx={{ minWidth: 640, '& thead th': { position: 'sticky', top: 0, background: '#F8FAFC', zIndex: 1 } }}>
          <thead>
            <tr>
              <th>Peserta</th>
              <th>Entitas</th>
              <th>Status</th>
              <th>Progres</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <Group spacing="sm" noWrap>
                    <Avatar radius="xl" size={34} color="pelindo">
                      {initials(p.name)}
                    </Avatar>
                    <Box>
                      <Text size="sm" weight={600}>
                        {p.name}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {p.nipp}
                      </Text>
                    </Box>
                  </Group>
                </td>
                <td>
                  <Text size="sm">{p.entityName}</Text>
                  <Text size="xs" color="dimmed">
                    {p.org}
                  </Text>
                </td>
                <td>
                  <Badge color={ENROLLMENT_STATUS[p.status]?.color || 'gray'} variant="light" sx={{ textTransform: 'none' }}>
                    {ENROLLMENT_STATUS[p.status]?.label || 'Belum terdaftar'}
                  </Badge>
                </td>
                <td>{p.progress === null ? '-' : `${p.progress}%`}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        {!rows.length && (
          <Text size="sm" color="dimmed" align="center" py="lg">
            Tidak ada peserta yang cocok.
          </Text>
        )}
      </Box>
    </Modal>
  );
}
