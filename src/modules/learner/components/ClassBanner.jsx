// Banner kelas di detail kursus: gambar kelas terpilih, bisa digeser bila lebih
// dari satu. Tanpa gambar memakai sampul kursus.
import { useRef, useState } from 'react';
import { ActionIcon, Box, Group } from '@mantine/core';
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { CoverArt } from '@/components/ui';

export default function ClassBanner({ course, cls, height = 220 }) {
  const images = cls?.images || [];
  const ref = useRef(null);
  const [at, setAt] = useState(0);
  const art = { cover: course.cover, title: course.title, label: course.category, height, radius: 0 };
  if (images.length < 2) return <CoverArt {...art} radius={20} image={images[0]?.dataUrl} />;
  const go = (i) => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: 'smooth' });
  const arrow = (side, i, label, Icon) => (
    <ActionIcon
      variant="filled"
      color="dark"
      radius="xl"
      size={36}
      disabled={i < 0 || i >= images.length}
      onClick={() => go(i)}
      aria-label={label}
      sx={{ position: 'absolute', top: 'calc(50% - 18px)', [side]: 12, opacity: 0.8, zIndex: 1 }}
    >
      <Icon size={20} />
    </ActionIcon>
  );
  return (
    <Box sx={{ position: 'relative', borderRadius: 20, overflow: 'hidden' }}>
      <Box
        ref={ref}
        onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        sx={{ display: 'flex', overflowX: 'auto', scrollSnapType: 'x mandatory', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' } }}
      >
        {images.map((img) => (
          <Box key={img.id} sx={{ flex: '0 0 100%', scrollSnapAlign: 'start' }}>
            <CoverArt {...art} image={img.dataUrl} />
          </Box>
        ))}
      </Box>
      {arrow('left', at - 1, 'Gambar sebelumnya', IconChevronLeft)}
      {arrow('right', at + 1, 'Gambar berikutnya', IconChevronRight)}
      <Group spacing={6} sx={{ position: 'absolute', top: 16, right: 16, pointerEvents: 'none' }}>
        {images.map((img, i) => (
          <Box key={img.id} sx={{ width: 8, height: 8, borderRadius: 8, background: '#fff', opacity: i === at ? 1 : 0.45 }} />
        ))}
      </Group>
    </Box>
  );
}
