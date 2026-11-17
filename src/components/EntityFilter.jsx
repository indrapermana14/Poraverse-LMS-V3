import { Select } from '@mantine/core';
import { IconSitemap } from '@tabler/icons-react';
import { useScope } from '@/data/hooks';
import { descendantIds, entityTree } from '@/data/rules';

// Filter entitas untuk daftar admin: hanya entitas dalam cakupan pengguna,
// ditampilkan berjenjang. Nilai 'all' = semua di bawah saya.
export default function EntityFilter({ value, onChange, width = 300 }) {
  const scope = useScope();
  if (scope.kind !== 'admin') return null;
  const data = [
    { value: 'all', label: 'Semua di bawah saya' },
    ...entityTree(scope.entityId).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` })),
  ];
  return (
    <Select
      icon={<IconSitemap size={16} />}
      data={data}
      value={value || 'all'}
      onChange={(v) => onChange(v || 'all')}
      sx={{ width }}
      aria-label="Filter entitas"
    />
  );
}

// true bila entityId termasuk entitas terpilih atau turunannya.
export function matchesEntity(filter, entityId) {
  if (!filter || filter === 'all') return true;
  return descendantIds(filter).includes(entityId);
}
