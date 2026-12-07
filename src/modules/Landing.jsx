import { Anchor, Badge, Box, Container, Group, SimpleGrid, Stack, Text, ThemeIcon, Title, UnstyledButton } from '@mantine/core';
import { IconArrowLeft, IconArrowRight, IconBooks, IconBuildingStore, IconSchool, IconShieldCheck, IconSitemap, IconUserCheck, IconUserShield } from '@tabler/icons-react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setRole } from '@/app/sessionSlice';
import { ROLE_HOME } from '@/components/RoleSwitcher';
import { USERS } from '@/data/seed';

const OPTIONS = [
  {
    role: 'superadmin',
    icon: IconUserShield,
    title: 'Superadmin',
    body: 'Dashboard LMS semua entitas, manajemen user dan role (hak akses per menu), serta sinkronisasi sertifikat dengan SAP.',
  },
  {
    role: 'vendor',
    icon: IconBuildingStore,
    title: 'Vendor',
    body: 'Ajukan kursus baru atau kelas baru, pantau statusnya, dan perbaiki bila diminta revisi.',
  },
  {
    role: 'crpu',
    icon: IconShieldCheck,
    title: 'Admin Corpu Pusat',
    body: 'PT Pelabuhan Indonesia. Melihat dan mengatur semua entitas: kursus, pengajuan, materi, Vendor, Subcon, trainer.',
  },
  {
    role: 'entitas',
    icon: IconSitemap,
    title: 'Admin Corpu Entitas',
    body: 'PT Pelindo Multi Terminal. Akses admin yang sama, terbatas pada entitasnya dan PT Prima Multi Terminal di bawahnya.',
  },
  {
    role: 'subcon',
    icon: IconBooks,
    title: 'Subcon',
    body: 'Susun chapter, pre-test, dan post-test kelas yang ditugaskan, lalu kirim ke Vendor. Kelola trainer.',
  },
  {
    role: 'atasan',
    icon: IconUserCheck,
    title: 'Atasan',
    body: 'Menilai penerapan hasil pelatihan bawahan (Evaluasi Level 3) sesuai tahap yang dibuka.',
  },
  {
    role: 'peserta',
    icon: IconSchool,
    title: 'Peserta',
    body: 'Cari kursus, daftar dan bayar, belajar per chapter, kumpulkan Learning Hours dan sertifikat.',
  },
];

// Halaman masuk prototype: pengganti login, memilih peran yang ingin dicoba.
export default function Landing() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  return (
    <Box sx={{ minHeight: '100vh', background: '#F3F5F8', display: 'flex', alignItems: 'center' }}>
      <Container size={1040} py={48}>
        <Anchor component="button" size="sm" mb="md" onClick={() => navigate('/')} sx={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <IconArrowLeft size={16} /> Kembali ke Beranda Portaverse
        </Anchor>
        <Stack spacing={6} mb={36}>
          <Group spacing={10}>
            <Box
              sx={(t) => ({
                width: 40,
                height: 40,
                borderRadius: 12,
                background: t.colors.pelindo[7],
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 800,
                fontSize: 22,
              })}
            >
              p
            </Box>
            <Text weight={700} size="xl">
              Portaverse Learning
            </Text>
            <Badge color="gray" variant="outline">
              Prototype
            </Badge>
          </Group>
          <Title order={1} mt="lg" sx={{ fontSize: 34, letterSpacing: -0.4 }}>
            Coba prototype sebagai siapa?
          </Title>
          <Text color="dimmed" size="lg">
            Semua peran memakai data contoh yang sama. Kursus yang diterbitkan Admin CRPU langsung muncul di katalog
            peserta. Peran bisa diganti kapan saja dari bilah atas.
          </Text>
        </Stack>
        <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
          {OPTIONS.map((o) => {
            const Icon = o.icon;
            const user = USERS[o.role];
            return (
              <UnstyledButton
                key={o.role}
                onClick={() => {
                  dispatch(setRole(o.role));
                  navigate(ROLE_HOME[o.role]);
                }}
                sx={(t) => ({
                  background: '#fff',
                  border: '1px solid #E4E8EE',
                  borderRadius: 18,
                  padding: 24,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                  transition: 'border-color 120ms ease, transform 120ms ease',
                  '&:hover': { borderColor: t.colors.pelindo[5], transform: 'translateY(-2px)' },
                })}
              >
                <ThemeIcon size={48} radius="md" variant="light" color="pelindo">
                  <Icon size={26} />
                </ThemeIcon>
                <Box>
                  <Text weight={700} size="lg">
                    {o.title}
                  </Text>
                  <Text size="sm" color="dimmed" mt={4}>
                    {o.body}
                  </Text>
                </Box>
                <Group position="apart" mt="auto" pt={6} sx={{ borderTop: '1px solid #EEF1F5' }}>
                  <Text size="xs" color="dimmed">
                    Masuk sebagai {user.name}
                  </Text>
                  <IconArrowRight size={18} />
                </Group>
              </UnstyledButton>
            );
          })}
        </SimpleGrid>
      </Container>
    </Box>
  );
}
