import { Badge } from '@mantine/core';
import { IconWorldShare } from '@tabler/icons-react';
import { QUBISA_STATUS } from '@/data/qubisaApi';

// Label yang sama di semua tempat peserta dan admin melihat kursus Qubisa
// (koreksi user 2026-12-10: kursus Qubisa berbaur, dibedakan dengan label).
export function QubisaTag({ size = 'sm', sx }) {
  return (
    <Badge size={size} color="violet" variant="light" leftSection={<IconWorldShare size={12} style={{ display: 'block' }} />} sx={{ textTransform: 'none', ...sx }}>
      Dibuat oleh Qubisa
    </Badge>
  );
}

export function QubisaStatusBadge({ status, size = 'sm' }) {
  const s = QUBISA_STATUS[status] || { label: status, color: 'gray' };
  return (
    <Badge size={size} color={s.color} variant="light" sx={{ textTransform: 'none' }}>
      {s.label}
    </Badge>
  );
}

export const basePath = (scope) => (scope?.kind === 'vendor' ? '/vendor' : '/crpu');
