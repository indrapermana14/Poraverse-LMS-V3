// Header tabel yang bisa diurutkan: naik, turun, lalu kembali ke urutan awal.
// columns: [kunci, label, ambilNilai]; nilai null selalu di bawah.
import { useState } from 'react';
import { UnstyledButton } from '@mantine/core';
import { IconArrowDown, IconArrowsSort, IconArrowUp } from '@tabler/icons-react';

const compare = (a, b) => (typeof a === 'number' ? a - b : String(a).localeCompare(String(b), 'id'));

export function sortRows(rows, columns, sort, tie = () => 0) {
  const get = columns.find(([key]) => key === sort.key)?.[2];
  if (!get) return rows;
  return [...rows].sort((x, y) => {
    const a = get(x);
    const b = get(y);
    if (a === null || b === null) return a === b ? 0 : a === null ? 1 : -1;
    return compare(a, b) * (sort.desc ? -1 : 1) || tie(x, y);
  });
}

export function useSort() {
  const [sort, setSort] = useState({ key: null, desc: false });
  const toggle = (key) => setSort((s) => (s.key !== key ? { key, desc: false } : s.desc ? { key: null, desc: false } : { key, desc: true }));
  return [sort, toggle];
}

export default function SortHead({ columns, sort, onToggle }) {
  return columns.map(([key, label]) => {
    const on = sort.key === key;
    const Icon = !on ? IconArrowsSort : sort.desc ? IconArrowDown : IconArrowUp;
    return (
      <th key={key} aria-sort={on ? (sort.desc ? 'descending' : 'ascending') : 'none'} style={{ padding: 0 }}>
        <UnstyledButton
          onClick={() => onToggle(key)}
          title={`Urutkan menurut ${label}`}
          sx={(t) => ({ display: 'flex', alignItems: 'center', gap: 6, width: '100%', padding: '10px 16px', font: 'inherit', fontWeight: 700, color: on ? t.colors.pelindo[7] : 'inherit', '&:hover': { color: t.colors.pelindo[7] }, '&:focus-visible': { outline: `2px solid ${t.colors.pelindo[4]}`, outlineOffset: -2 } })}
        >
          {label}
          <Icon size={14} opacity={on ? 1 : 0.4} />
        </UnstyledButton>
      </th>
    );
  });
}
