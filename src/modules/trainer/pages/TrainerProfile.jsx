import { useState } from 'react';
import { Avatar, Badge, Box, Button, Group, Paper, SimpleGrid, Stack, Table, Text } from '@mantine/core';
import { IconArrowLeft, IconMail, IconPhone, IconStarFilled } from '@tabler/icons-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useScope, useSetTrainerActive, useTrainer } from '@/data/hooks';
import { METHODS } from '@/data/rules';
import { formatDateRange, formatMinutes, initials } from '@/data/format';
import { EmptyState, PageLoader, SectionLabel, StatCard, Surface } from '@/components/ui';
import { TrainerStatusBadge } from '../components/TrainerBits';
import { SkillBars } from '../components/SkillEditor';
import EditTrainerModal from '../components/EditTrainerModal';

const PHASE_COLOR = { Selesai: 'gray', Berjalan: 'teal', 'Akan datang': 'blue', Mandiri: 'grape' };

// Profil trainer: keahlian, jam mengajar, riwayat kelas, dan ulasan peserta.
export default function TrainerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const root = `/${pathname.split('/')[1]}`;
  const scope = useScope();
  const { data: t, isLoading, error } = useTrainer(id);
  const setActive = useSetTrainerActive();
  const [editing, setEditing] = useState(false);
  if (isLoading) return <PageLoader />;
  if (error || !t) {
    return (
      <Surface>
        <EmptyState title="Trainer tidak ditemukan" action={<Button onClick={() => navigate(`${root}/trainer`)}>Kembali ke daftar</Button>} />
      </Surface>
    );
  }

  const admin = scope.kind === 'admin';
  const myVendor = scope.kind === 'vendor' ? scope.vendorId : null;
  const canEdit = admin || (t.kind === 'external' && myVendor && t.ownerVendorId === myVendor) || (scope.kind === 'subcon' && t.kind === 'external' && t.addedBy === 'Subcon');
  const participants = t.classes.reduce((s, k) => s + k.participants, 0);

  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate(`${root}/trainer`)}>
        Trainer
      </Button>
      <Surface mb="lg">
        <Group position="apart" align="flex-start">
          <Group spacing="lg" noWrap align="flex-start">
            <Avatar size={72} radius={36} color={t.kind === 'internal' ? 'pelindo' : 'violet'}>
              {initials(t.name)}
            </Avatar>
            <Box>
              <Group spacing={8}>
                <Text weight={800} sx={{ fontSize: 24 }}>
                  {t.name}
                </Text>
                <Badge variant="outline" sx={{ textTransform: 'none' }}>
                  {t.kind === 'internal' ? 'Internal' : 'Eksternal'}
                </Badge>
                <TrainerStatusBadge trainer={t} />
              </Group>
              <Text size="sm" color="dimmed">
                {t.kind === 'internal' ? `${t.position || t.expertise} · ${t.unit} · NIPP ${t.nipp}` : `${t.company || 'Trainer eksternal'}${t.ownerVendorName ? ` · didaftarkan oleh ${t.ownerVendorName}` : ''}`}
              </Text>
              <Group spacing="lg" mt={8}>
                {t.email && (
                  <Group spacing={6}>
                    <IconMail size={16} color="#667085" />
                    <Text size="sm">{t.email}</Text>
                  </Group>
                )}
                {t.phone && (
                  <Group spacing={6}>
                    <IconPhone size={16} color="#667085" />
                    <Text size="sm">{t.phone}</Text>
                  </Group>
                )}
                <Text size="sm" color="dimmed">
                  Entitas: {t.entityName}
                </Text>
              </Group>
            </Box>
          </Group>
          <Group spacing="sm">
            {canEdit && (
              <Button variant="default" onClick={() => setEditing(true)}>
                Ubah profil
              </Button>
            )}
            {admin && t.status !== 'PENDING' && t.status !== 'REJECTED' && (
              <Button variant="default" color={t.status === 'INACTIVE' ? 'teal' : 'red'} loading={setActive.isLoading} onClick={() => setActive.mutate({ id: t.id, active: t.status === 'INACTIVE' })}>
                {t.status === 'INACTIVE' ? 'Aktifkan kembali' : 'Nonaktifkan'}
              </Button>
            )}
          </Group>
        </Group>
      </Surface>

      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Kelas diajar" value={t.classes.length} color="blue" />
        <StatCard label="Total jam mengajar" value={t.teachingMinutes ? formatMinutes(t.teachingMinutes) : '-'} color="gray" />
        <StatCard label="Rata-rata rating" value={t.rating || '-'} foot={`${t.ratingCount} penilaian peserta`} color="yellow" />
        <StatCard label="Peserta diajar" value={participants} color="teal" />
      </SimpleGrid>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 360px', gap: 20, alignItems: 'start', '@media (max-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Stack spacing="lg">
          <Surface>
            <SectionLabel>Tentang trainer</SectionLabel>
            <Text size="sm" color={t.about ? undefined : 'dimmed'}>
              {t.about || 'Belum ada keterangan.'}
            </Text>
          </Surface>
          <Surface p={0} sx={{ overflow: 'hidden' }}>
            <Box p="lg" pb="sm">
              <SectionLabel>Riwayat mengajar</SectionLabel>
            </Box>
            {t.classes.length === 0 ? (
              <EmptyState title="Belum pernah mengajar" body="Trainer muncul di sini setelah dipilih di kelas." />
            ) : (
              <Table verticalSpacing={10} horizontalSpacing={18} highlightOnHover>
                <thead>
                  <tr>
                    <th>Kursus dan kelas</th>
                    <th>Jadwal</th>
                    <th>Peserta</th>
                    <th>Rating</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {t.classes.map((k) => (
                    <tr key={k.id} style={{ cursor: admin ? 'pointer' : 'default' }} onClick={() => admin && navigate(`/crpu/kursus/${k.courseId}`)}>
                      <td>
                        <Text size="sm" weight={600} lineClamp={1}>
                          {k.courseTitle}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {k.name} · {METHODS[k.method]?.label || '-'} · {k.minutes ? formatMinutes(k.minutes) : 'durasi menyusul'}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm">{k.startDate ? formatDateRange(k.startDate, k.endDate) : 'Mandiri'}</Text>
                      </td>
                      <td>{k.participants}</td>
                      <td>
                        {k.rating ? (
                          <Group spacing={4}>
                            <IconStarFilled size={14} color="#F79009" />
                            <Text size="sm">{k.rating}</Text>
                          </Group>
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        <Badge size="sm" variant="light" color={PHASE_COLOR[k.phase]} sx={{ textTransform: 'none' }}>
                          {k.phase}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Surface>
        </Stack>
        <Stack spacing="lg">
          <Surface>
            <SectionLabel>Keahlian (skala 1–10)</SectionLabel>
            {t.skills.length ? <SkillBars skills={t.skills} /> : <Text size="sm" color="dimmed">Belum diisi.</Text>}
          </Surface>
          <Surface>
            <SectionLabel>Ulasan peserta</SectionLabel>
            {t.reviews.length === 0 ? (
              <Text size="sm" color="dimmed">
                Belum ada ulasan.
              </Text>
            ) : (
              <Stack spacing="xs">
                {t.reviews.slice(0, 6).map((r, i) => (
                  <Paper key={i} p="sm" sx={{ background: '#F8FAFC', borderRadius: 10 }}>
                    <Text size="sm">“{r}”</Text>
                  </Paper>
                ))}
              </Stack>
            )}
          </Surface>
          {(admin || canEdit) && t.payment && (t.payment.npwp || t.payment.bank) && (
            <Surface>
              <SectionLabel>Data pembayaran</SectionLabel>
              <Text size="sm">NPWP {t.payment.npwp || '-'}</Text>
              <Text size="sm">
                {t.payment.bank || '-'} · {t.payment.account || '-'}
              </Text>
            </Surface>
          )}
        </Stack>
      </Box>
      <EditTrainerModal trainer={editing ? t : null} onClose={() => setEditing(false)} />
    </>
  );
}
