// Pilih orang dari daftar user Portaverse: karyawan internal atau user eksternal
// (keputusan user 2026-12-28). Dipakai PIC Vendor/Subcon dan undangan akun mitra.
// Untuk Vendor dan Subcon, daftar baru muncul setelah mengetik minimal 3 huruf.
import { forwardRef, useState } from 'react';
import { Box, Input, SegmentedControl, Select, Text } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { IconSearch } from '@tabler/icons-react';
import { usePeople, useScope } from '@/data/hooks';
import { PEOPLE_MIN_SEARCH } from '@/data/partnerAccountApi';

export const PEOPLE_KINDS = [
  { value: 'INTERNAL', label: 'Karyawan internal' },
  { value: 'EXTERNAL', label: 'User eksternal' },
];
const OLD = '__lama';

const Item = forwardRef(function Item({ label, hint, blocked, ...props }, ref) {
  return (
    <Box ref={ref} {...props}>
      <Text size="sm">{label}</Text>
      <Text size="xs" sx={{ opacity: 0.75 }}>
        {hint}
      </Text>
      {blocked && (
        <Text size="xs" weight={600}>
          {blocked}
        </Text>
      )}
    </Box>
  );
});

// value: { id, name, ... } atau { name } tanpa id untuk PIC lama yang tidak ada di daftar user.
// partner: { kind, id } menandai user yang tidak bisa diundang ke mitra itu.
export default function PersonPicker({ label, value, onChange, defaultKind = 'INTERNAL', partner, withAsterisk, clearable, error }) {
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const [picked, setPicked] = useState(null);
  const kind = picked || value?.kind || defaultKind;
  const [search, setSearch] = useState('');
  const typed = search === value?.name ? '' : search.trim();
  const [q] = useDebouncedValue(typed, 200);
  const { data = [], isFetching } = usePeople({ kind, q, partner });
  const short = !admin && typed.length < PEOPLE_MIN_SEARCH;
  const current = value?.name ? { value: value.id || OLD, label: value.name, hint: value.id ? [value.nipp, value.org].filter(Boolean).join(' · ') : 'Belum terhubung ke daftar user' } : null;
  const rows = data.map((p) => ({ value: p.id, label: p.name, hint: [p.nipp, p.position, p.org].filter(Boolean).join(' · '), blocked: p.blocked, disabled: !!p.blocked }));
  const items = current && !rows.some((r) => r.value === current.value) ? [current, ...rows] : rows;

  return (
    <Input.Wrapper label={label} withAsterisk={withAsterisk} labelElement="div">
      <SegmentedControl fullWidth size="sm" mb={8} data={PEOPLE_KINDS} value={kind} onChange={setPicked} aria-label={`Jenis user untuk ${label}`} />
      <Select
        aria-label={label}
        icon={<IconSearch size={16} />}
        placeholder="Cari nama, NIPP, atau email"
        searchable
        clearable={clearable}
        data={items}
        itemComponent={Item}
        filter={() => true}
        value={current?.value || null}
        searchValue={search}
        onSearchChange={setSearch}
        onChange={(id) => {
          if (id === OLD) return;
          onChange(id ? data.find((p) => p.id === id) || value : null);
        }}
        nothingFound={short ? `Ketik minimal ${PEOPLE_MIN_SEARCH} huruf` : isFetching ? 'Mencari…' : 'Tidak ditemukan'}
        maxDropdownHeight={260}
        withinPortal
        zIndex={450}
        error={error}
      />
    </Input.Wrapper>
  );
}
