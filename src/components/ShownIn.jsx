// Pratinjau "kursus ini akan muncul di baris beranda mana", memakai aturan yang
// sama dengan beranda peserta (courseRumpun dan courseFunctions).
import { Alert, Box, Text } from '@mantine/core';
import { IconEye } from '@tabler/icons-react';
import { hasTarget, targetCount } from '@/data/classOptions';
import { courseFunctions, courseRumpun } from '@/data/orgData';

export default function ShownIn({ course, classes = [] }) {
  const all = { ...course, classes };
  const rumpun = courseRumpun(all);
  const functions = courseFunctions(all);
  const target = classes.filter(hasTarget).reduce((n, k) => n + targetCount(k.target), 0);
  const closed = classes.length > 0 && classes.every((k) => k.isPublic === false);
  return (
    <Alert color="blue" radius="md" icon={<IconEye size={18} />} title="Kursus ini akan muncul di beranda peserta">
      {rumpun.length === 0 ? (
        <Text size="sm">Pilih rumpun jabatan untuk melihat barisnya.</Text>
      ) : (
        <Box component="ul" sx={{ margin: 0, paddingLeft: 18, fontSize: 14, lineHeight: 1.55 }}>
          {functions.length > 0 && <li><b>Untuk jabatan Anda</b> (urutan depan): pegawai berfungsi {functions.join(', ')}</li>}
          <li><b>Untuk jabatan Anda</b>: pegawai di rumpun {rumpun.join(', ')}</li>
          {rumpun.map((r) => <li key={r}><b>Karena Anda tertarik pada {r}</b>: peserta yang memilih minat ini</li>)}
          {target > 0 && <li><b>Wajib untuk Anda</b>: {target} orang di Target Wajib Kelas</li>}
        </Box>
      )}
      {closed && <Text size="sm" mt={6} weight={600}>Semua kelasnya tidak publik, jadi hanya terlihat oleh pegawai target.</Text>}
      <Text size="xs" color="dimmed" mt={6}>
        Setiap baris menampilkan paling banyak 8 kursus yang belum diikuti. Baris lain (terbaru, populer, segera mulai) terisi otomatis.
      </Text>
    </Alert>
  );
}
