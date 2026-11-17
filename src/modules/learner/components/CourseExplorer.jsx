import { useMemo, useState } from 'react';
import { Badge, Box, Button, Checkbox, CloseButton, Group, Indicator, Popover, Radio, Select, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { IconAdjustmentsHorizontal, IconSearch } from '@tabler/icons-react';
import { CATEGORIES } from '@/data/seed';
import { METHODS } from '@/data/rules';
import { EmptyState } from '@/components/ui';
import { CourseCard, courseFacts } from './LearnerUI';

const SORTS = [
  { value: 'newest', label: 'Terbaru' },
  { value: 'rating', label: 'Rating tertinggi' },
  { value: 'popular', label: 'Paling banyak diikuti' },
  { value: 'cheap', label: 'Harga termurah' },
  { value: 'expensive', label: 'Harga termahal' },
];
const PRICES = { all: 'Semua harga', free: 'Gratis', paid: 'Berbayar' };
const PAGE = 8;

// Pencarian dan filter katalog. Dipakai di beranda (Learning Explore) dan di
// halaman Jelajah, supaya perilakunya sama di kedua tempat.
export default function CourseExplorer({ courses = [], pageSize = PAGE }) {
  const [q, setQ] = useState('');
  const [cats, setCats] = useState([]);
  const [methods, setMethods] = useState([]);
  const [price, setPrice] = useState('all');
  const [sort, setSort] = useState('newest');
  const [shown, setShown] = useState(pageSize);
  const [filterOpen, setFilterOpen] = useState(false);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = courses.filter((c) => {
      const f = courseFacts(c);
      const hay = `${c.title} ${c.vendorName || ''} ${(c.subconNames || []).join(' ')}`.toLowerCase();
      if (term && !hay.includes(term)) return false;
      if (cats.length && !cats.includes(c.category)) return false;
      if (methods.length && !methods.some((m) => f.methods.includes(m))) return false;
      if (price === 'free' && f.minPrice > 0) return false;
      if (price === 'paid' && f.minPrice === 0) return false;
      return true;
    });
    const price0 = (c) => courseFacts(c).minPrice;
    const sorters = {
      newest: (a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''),
      rating: (a, b) => (b.rating || 0) - (a.rating || 0),
      popular: (a, b) => (b.enrolledCount || 0) - (a.enrolledCount || 0),
      cheap: (a, b) => price0(a) - price0(b),
      expensive: (a, b) => price0(b) - price0(a),
    };
    return [...list].sort(sorters[sort]);
  }, [courses, q, cats, methods, price, sort]);

  const activeCount = cats.length + methods.length + (price !== 'all' ? 1 : 0);
  const reset = () => {
    setCats([]);
    setMethods([]);
    setPrice('all');
  };
  const chips = [
    ...cats.map((c) => ({ key: `c-${c}`, label: c, clear: () => setCats(cats.filter((x) => x !== c)) })),
    ...methods.map((m) => ({ key: `m-${m}`, label: METHODS[m]?.label, clear: () => setMethods(methods.filter((x) => x !== m)) })),
    ...(price !== 'all' ? [{ key: 'p', label: PRICES[price], clear: () => setPrice('all') }] : []),
  ];

  return (
    <Box>
      <Group spacing="sm" noWrap align="flex-start" sx={{ '@media (max-width: 768px)': { flexWrap: 'wrap' } }}>
        <TextInput
          icon={<IconSearch size={18} />}
          placeholder="Cari kursus berdasarkan judul, Vendor, atau Subcon"
          value={q}
          onChange={(e) => {
            setQ(e.currentTarget.value);
            setShown(pageSize);
          }}
          sx={{ flex: 1, flexGrow: '1 !important', minWidth: 240 }}
        />
        <Popover opened={filterOpen} onChange={setFilterOpen} position="bottom-end" width={320} shadow="md" withinPortal zIndex={150} middlewares={{ flip: false, shift: true }}>
          <Popover.Target>
            <Indicator label={activeCount} size={18} disabled={!activeCount} inline offset={4}>
              <Button variant="default" leftIcon={<IconAdjustmentsHorizontal size={16} />} onClick={() => setFilterOpen((o) => !o)}>
                Filter kursus
              </Button>
            </Indicator>
          </Popover.Target>
          <Popover.Dropdown>
            <Stack spacing="md">
              <Checkbox.Group label="Kategori" value={cats} onChange={setCats} orientation="vertical" spacing={6}>
                {CATEGORIES.map((c) => (
                  <Checkbox key={c} value={c} label={c} />
                ))}
              </Checkbox.Group>
              <Checkbox.Group label="Metode belajar" value={methods} onChange={setMethods} orientation="vertical" spacing={6}>
                {Object.entries(METHODS).map(([v, m]) => (
                  <Checkbox key={v} value={v} label={m.label} />
                ))}
              </Checkbox.Group>
              <Radio.Group label="Harga" value={price} onChange={setPrice} orientation="vertical" spacing={6}>
                {Object.entries(PRICES).map(([v, l]) => (
                  <Radio key={v} value={v} label={l} />
                ))}
              </Radio.Group>
              <Group position="apart">
                <Button variant="subtle" size="xs" onClick={reset} disabled={!activeCount}>
                  Hapus filter
                </Button>
                <Button size="xs" onClick={() => setFilterOpen(false)}>
                  Tampilkan {rows.length} kursus
                </Button>
              </Group>
            </Stack>
          </Popover.Dropdown>
        </Popover>
        <Select data={SORTS} value={sort} onChange={setSort} aria-label="Urutkan" sx={{ width: 200 }} />
      </Group>

      <Group spacing={8} mt="sm" mb="md">
        <Text size="sm" color="dimmed">
          Menampilkan {Math.min(shown, rows.length)} dari {rows.length} kursus
          {rows.length !== courses.length ? ` (total katalog ${courses.length})` : ''}
        </Text>
        {chips.map((c) => (
          <Badge key={c.key} variant="light" sx={{ textTransform: 'none' }} pr={3} rightSection={<CloseButton size="xs" aria-label={`Hapus filter ${c.label}`} onClick={c.clear} />}>
            {c.label}
          </Badge>
        ))}
      </Group>

      {rows.length ? (
        <>
          <SimpleGrid cols={4} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            {rows.slice(0, shown).map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </SimpleGrid>
          {shown < rows.length && (
            <Group position="center" mt="lg">
              <Button variant="default" onClick={() => setShown((s) => s + pageSize)}>
                Muat lebih banyak
              </Button>
            </Group>
          )}
        </>
      ) : (
        <Box sx={{ background: '#fff', borderRadius: 16, border: '1px solid #E4E8EE' }}>
          <EmptyState
            title="Tidak ada kursus yang cocok"
            body="Coba kata kunci lain atau hapus beberapa filter."
            action={
              activeCount || q ? (
                <Button
                  variant="light"
                  onClick={() => {
                    reset();
                    setQ('');
                  }}
                >
                  Hapus pencarian dan filter
                </Button>
              ) : null
            }
          />
        </Box>
      )}
    </Box>
  );
}
