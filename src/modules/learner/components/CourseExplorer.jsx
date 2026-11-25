import { useMemo, useState } from 'react';
import { Box, Button, Group, Select, SimpleGrid, Text, TextInput } from '@mantine/core';
import { IconSearch } from '@tabler/icons-react';
import { CATEGORIES } from '@/data/seed';
import { METHODS } from '@/data/rules';
import { EmptyState } from '@/components/ui';
import { ALL_FUNCTIONS, ORGANIZERS, functionsOf } from '@/data/orgData';
import { CourseCard, courseFacts } from './LearnerUI';
import { courseFunctions, courseRumpun } from '@/data/orgData';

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
// Catatan user 2026-11-18: filter memakai dropdown yang terlihat langsung,
// bukan deretan pilihan mendatar. Nilai awal bisa datang dari tautan beranda.
// Catatan user 2026-11-19: penggolongan memakai rumpun jabatan, fungsi
// jabatan, dan organisasi penyelenggara seperti data Portaverse.
export default function CourseExplorer({ courses = [], pageSize = PAGE, initialCategory = null, initialSort = 'newest', initialCert = null, initialQuery = '', initialPrice = 'all' }) {
  const [q, setQ] = useState(initialQuery);
  const [cat, setCat] = useState(initialCategory);
  const [fn, setFn] = useState(null);
  const [org, setOrg] = useState(null);
  const [method, setMethod] = useState(null);
  const [price, setPrice] = useState(PRICES[initialPrice] ? initialPrice : 'all');
  const [cert, setCert] = useState(initialCert);
  const [sort, setSort] = useState(initialSort);
  const [shown, setShown] = useState(pageSize);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = courses.filter((c) => {
      const f = courseFacts(c);
      const hay = `${c.title} ${courseRumpun(c).join(' ')} ${courseFunctions(c).join(' ')} ${c.organizer || ''} ${c.vendorName || ''} ${(c.subconNames || []).join(' ')}`.toLowerCase();
      if (term && !hay.includes(term)) return false;
      if (cat && !courseRumpun(c).includes(cat)) return false;
      if (fn && !courseFunctions(c).includes(fn)) return false;
      if (org && c.organizer !== org) return false;
      if (method && !f.methods.includes(method)) return false;
      if (cert && !f.certs.includes(cert)) return false;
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
  }, [courses, q, cat, fn, org, method, cert, price, sort]);

  const activeCount = (cat ? 1 : 0) + (fn ? 1 : 0) + (org ? 1 : 0) + (method ? 1 : 0) + (cert ? 1 : 0) + (price !== 'all' ? 1 : 0);
  const reset = () => {
    setCat(null);
    setFn(null);
    setOrg(null);
    setMethod(null);
    setCert(null);
    setPrice('all');
  };

  return (
    <Box>
      <TextInput
        icon={<IconSearch size={18} />}
        placeholder="Cari kursus berdasarkan judul, rumpun, fungsi, atau penyelenggara"
        value={q}
        onChange={(e) => {
          setQ(e.currentTarget.value);
          setShown(pageSize);
        }}
      />
      <SimpleGrid cols={4} spacing="sm" mt="sm" breakpoints={[{ maxWidth: 'md', cols: 3 }, { maxWidth: 'xs', cols: 2 }]}>
        <Select
          placeholder="Semua rumpun jabatan"
          aria-label="Rumpun jabatan"
          data={CATEGORIES}
          value={cat}
          onChange={(v) => {
            setCat(v);
            if (v && fn && !functionsOf(v).includes(fn)) setFn(null);
          }}
          clearable
          searchable
          withinPortal
        />
        <Select placeholder="Semua fungsi jabatan" aria-label="Fungsi jabatan" data={cat ? functionsOf(cat) : ALL_FUNCTIONS} value={fn} onChange={setFn} clearable searchable withinPortal />
        <Select placeholder="Semua organisasi" aria-label="Organisasi penyelenggara" data={ORGANIZERS} value={org} onChange={setOrg} clearable searchable withinPortal />
        <Select placeholder="Semua metode" aria-label="Metode belajar" data={Object.entries(METHODS).map(([value, m]) => ({ value, label: m.label }))} value={method} onChange={setMethod} clearable withinPortal />
        <Select aria-label="Harga" data={Object.entries(PRICES).map(([value, label]) => ({ value, label }))} value={price} onChange={setPrice} withinPortal />
        <Select placeholder="Semua sertifikat" aria-label="Sertifikat" data={[{ value: 'attendance', label: 'Sertifikat Kehadiran' }, { value: 'completion', label: 'Sertifikat Kelulusan' }]} value={cert} onChange={setCert} clearable withinPortal />
        <Select data={SORTS} value={sort} onChange={setSort} aria-label="Urutkan" withinPortal />
      </SimpleGrid>

      <Group spacing={8} mt="sm" mb="md">
        <Text size="sm" color="dimmed">
          Menampilkan {Math.min(shown, rows.length)} dari {rows.length} kursus
          {rows.length !== courses.length ? ` (total katalog ${courses.length})` : ''}
        </Text>
        {activeCount > 0 && (
          <Button variant="subtle" size="xs" onClick={reset}>
            Hapus filter
          </Button>
        )}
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
