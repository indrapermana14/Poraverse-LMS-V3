import { useEffect, useState } from 'react';
import { Anchor, Avatar, Badge, Box, Button, Drawer, Divider, Group, Paper, Select, SimpleGrid, Stack, Text, UnstyledButton } from '@mantine/core';
import { useNavigate } from 'react-router-dom';
import { getVideo } from '@/data/videoStore';
import { IconCalendarEvent, IconChevronRight, IconClock, IconMapPin, IconStarFilled, IconUsers } from '@tabler/icons-react';
import { TRAINER_STATUS } from '@/data/rules';
import { formatDate, formatDateRange, formatMinutes, initials } from '@/data/format';
import { SectionLabel } from '@/components/ui';
import { PHASE, phaseOf } from '../filters';
import { skillTime } from './SkillEditor';

export function TrainerStatusBadge({ trainer }) {
  const st = TRAINER_STATUS[trainer.status];
  return (
    <Badge color={st.color} variant={trainer.status === 'ACTIVE' ? 'outline' : 'light'} sx={{ textTransform: 'none' }}>
      {st.label}
    </Badge>
  );
}

// Status kelas yang diajar, dilihat dari jadwalnya.
export function PhaseBadges({ k, ...props }) {
  const phase = phaseOf(k);
  const p = PHASE[phase];
  return (
    <Group spacing={6} {...props}>
      <Badge variant="light" color={p.color} sx={{ textTransform: 'none' }}>
        {phase === 'stopped' ? k.stopped : p.label}
      </Badge>
      {k.stopped && phase !== 'stopped' && (
        <Badge variant="outline" color="orange" sx={{ textTransform: 'none' }}>
          {k.stopped}
        </Badge>
      )}
      {!k.contentReady && !k.stopped && k.phase !== 'Selesai' && (
        <Badge variant="outline" color="yellow" sx={{ textTransform: 'none' }}>
          Materi belum siap
        </Badge>
      )}
    </Group>
  );
}

function Fact({ icon: Icon, color = '#667085', children }) {
  return (
    <Group spacing={6} noWrap>
      <Icon size={15} style={{ color, flexShrink: 0 }} />
      <Text size="sm" color="dimmed">
        {children}
      </Text>
    </Group>
  );
}

// Kelas sebagai kartu: di Dashboard, dan pengganti baris tabel saat tempatnya sempit.
export function ClassCard({ k, onOpen, showRating }) {
  return (
    <UnstyledButton
      onClick={() => onOpen(k)}
      sx={{ border: '1px solid #E4E8EE', borderRadius: 14, padding: 16, background: '#fff', width: '100%', '&:hover': { borderColor: '#A8CDEC', background: '#FAFCFF' } }}
    >
      <Group position="apart" noWrap align="center">
        <Box sx={{ minWidth: 0 }}>
          <PhaseBadges k={k} mb={6} />
          <Text weight={700} lineClamp={2}>
            {k.courseTitle}
          </Text>
          <Text size="sm" color="dimmed" lineClamp={1}>
            {k.name}
          </Text>
          <Group spacing="md" mt={8} sx={{ rowGap: 4 }}>
            <Fact icon={IconCalendarEvent}>{k.when}</Fact>
            <Fact icon={IconMapPin}>{k.location || '-'}</Fact>
            <Fact icon={IconUsers}>{k.participants} peserta</Fact>
            {k.minutes > 0 && (
              <Fact icon={IconClock}>
                {k.chapters} chapter · {formatMinutes(k.minutes)}
              </Fact>
            )}
            {showRating && k.rating && <Fact icon={IconStarFilled} color="#F79009">{k.rating}</Fact>}
          </Group>
        </Box>
        <IconChevronRight size={20} color="#0B5FA5" style={{ flexShrink: 0 }} />
      </Group>
    </UnstyledButton>
  );
}

// Foto trainer (unggahan di browser ini); inisial bila belum ada.
export function TrainerAvatar({ trainer, size = 44, photoKey }) {
  const key = photoKey !== undefined ? photoKey : trainer?.photoKey;
  const [src, setSrc] = useState(null);
  useEffect(() => {
    let url;
    let live = true;
    setSrc(null);
    if (key)
      getVideo(key)
        .then((b) => {
          if (live && b) setSrc((url = URL.createObjectURL(b)));
        })
        .catch(() => {});
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [key]);
  return (
    <Avatar src={src} radius={size / 2} size={size} color={trainer?.kind === 'internal' ? 'pelindo' : 'violet'}>
      {initials(trainer?.name || '')}
    </Avatar>
  );
}

export function RatingText({ trainer }) {
  if (!trainer.ratingCount) return <Text size="sm" color="dimmed">Belum ada rating</Text>;
  return (
    <Group spacing={4} noWrap>
      <IconStarFilled size={14} style={{ color: "#F79009" }} />
      <Text size="sm" weight={600}>
        {trainer.rating}
      </Text>
      <Text size="xs" color="dimmed">
        ({trainer.ratingCount})
      </Text>
    </Group>
  );
}

// Jejak halaman seperti acuan: item terakhir tidak bisa diklik.
export function Crumbs({ items }) {
  const navigate = useNavigate();
  return (
    <Group spacing={6} noWrap sx={{ minWidth: 0, overflow: 'hidden' }}>
      {items.map(([label, to], i) => (
        <Group key={i} spacing={6} noWrap sx={{ minWidth: 0 }}>
          {i > 0 && (
            <Text size="sm" color="dimmed">
              ›
            </Text>
          )}
          {to ? (
            <Anchor size="sm" color="dimmed" onClick={() => navigate(to)} lineClamp={1}>
              {label}
            </Anchor>
          ) : (
            <Text size="sm" weight={600} lineClamp={1}>
              {label}
            </Text>
          )}
        </Group>
      ))}
    </Group>
  );
}

// Bar halaman seperti acuan: Tampilkan N · a–b dari total · Sebelumnya/Berikutnya.
export function PagerBar({ total, page, perPage, onPage, onPerPage, sizes = ['8', '16'] }) {
  const pages = Math.max(1, Math.ceil(total / perPage));
  const from = total ? (page - 1) * perPage + 1 : 0;
  const to = Math.min(total, page * perPage);
  return (
    <Group position="apart" mt="lg" pt="md" sx={{ borderTop: '1px solid #E4E8EE' }}>
      <Group spacing="xs">
        <Text size="sm" color="dimmed">
          Tampilkan
        </Text>
        {onPerPage ? <Select data={sizes} value={String(perPage)} onChange={(v) => onPerPage(Number(v))} sx={{ width: 76 }} size="xs" /> : <Text size="sm">{perPage}</Text>}
      </Group>
      <Text size="sm" color="dimmed">
        {from}–{to} dari {total}
      </Text>
      <Group spacing="xs">
        <Button size="xs" variant="default" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          Sebelumnya
        </Button>
        <Button size="xs" variant="default" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          Berikutnya
        </Button>
      </Group>
    </Group>
  );
}

// Keahlian dengan lama mengajarnya di LMS (dihitung, lihat trainerSkills.js).
export function SkillGrid({ skills }) {
  return skills.length === 0 ? (
    <Text size="sm" color="dimmed">
      Belum diisi.
    </Text>
  ) : (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
      {skills.map((s) => (
        <Paper key={s.category} p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
          <Text size="sm" weight={600}>
            {s.category}
          </Text>
          <Text weight={800} mt={4} color={s.minutes ? undefined : 'dimmed'} sx={{ fontSize: 20 }}>
            {skillTime(s.minutes)}
          </Text>
          <Text size="xs" color="dimmed">
            {s.classes ? `Dari ${s.classes} kelas di LMS` : 'Belum ada kelas selesai di LMS'}
          </Text>
          {s.from && (
            <Text size="xs" color="teal" mt={4}>
              Ditambahkan otomatis dari kelas {s.from}
            </Text>
          )}
        </Paper>
      ))}
    </Box>
  );
}

export function TrainerCard({ trainer, onClick }) {
  const top = (trainer.skills || [])[0];
  return (
    <Paper
      p="md"
      onClick={onClick}
      sx={{ border: '1px solid #E4E8EE', borderRadius: 16, cursor: onClick ? 'pointer' : 'default', '&:hover': onClick ? { borderColor: '#A8CDEC', boxShadow: '0 2px 8px rgba(16,24,40,.06)' } : undefined }}
    >
      <Group noWrap spacing={12}>
        <TrainerAvatar trainer={trainer} size={48} />
        <Box sx={{ minWidth: 0 }}>
          <Text weight={700} size="sm" lineClamp={1}>
            {trainer.name}
          </Text>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {trainer.position || (trainer.kind === 'internal' ? trainer.unit : trainer.company) || ' '}
          </Text>
        </Box>
      </Group>
      <Group spacing={6} mt="sm">
        <Badge size="sm" variant="outline" color={trainer.kind === 'internal' ? 'blue' : 'orange'} sx={{ textTransform: 'none' }}>
          {trainer.kind === 'internal' ? 'Internal' : 'Eksternal'}
        </Badge>
        <Badge size="sm" variant="light" color="gray" sx={{ textTransform: 'none' }}>
          {Math.round((trainer.teachingMinutes || 0) / 60)} Jam
        </Badge>
        {trainer.ratingCount > 0 && (
          <Badge size="sm" variant="outline" color="teal" rightSection={<IconStarFilled size={10} />} sx={{ textTransform: 'none' }}>
            {trainer.rating}
          </Badge>
        )}
        {trainer.status === 'INACTIVE' && <TrainerStatusBadge trainer={trainer} />}
      </Group>
      <Divider my="sm" color="#EEF1F5" />
      <Group position="apart" noWrap>
        <Text size="xs" color="dimmed">
          Keahlian utama
        </Text>
        <Text size="xs" weight={600}>
          {(trainer.skills || []).length} keahlian
        </Text>
      </Group>
      <Text size="sm" weight={700} lineClamp={1}>
        {top?.category || trainer.expertise || '-'}
      </Text>
    </Paper>
  );
}

export function TrainerDrawer({ trainer, onClose, showPayment, actions }) {
  return (
    <Drawer
      opened={!!trainer}
      onClose={onClose}
      position="right"
      size={460}
      padding="lg"
      title={<Text weight={700}>Detail trainer</Text>}
    >
      {trainer && (
        <Stack spacing="lg">
          <Group noWrap spacing={14}>
            <Avatar radius="xl" size={56} color={trainer.kind === 'internal' ? 'pelindo' : 'violet'}>
              {initials(trainer.name)}
            </Avatar>
            <Box>
              <Text weight={700} size="lg">
                {trainer.name}
              </Text>
              <Text size="sm" color="dimmed">
                {trainer.kind === 'internal'
                  ? `Pekerja internal · ${trainer.nipp} · ${trainer.unit}`
                  : `Trainer eksternal · ${trainer.ownerVendorName || trainer.entityName || ''}`}
              </Text>
              <Box mt={6}>
                <TrainerStatusBadge trainer={trainer} />
              </Box>
            </Box>
          </Group>
          <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            <Paper p="sm" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
              <Text size="xs" color="dimmed">
                Rating
              </Text>
              <Text weight={700}>{trainer.ratingCount ? trainer.rating : '-'}</Text>
            </Paper>
            <Paper p="sm" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
              <Text size="xs" color="dimmed">
                Jam mengajar
              </Text>
              <Text weight={700}>{formatMinutes(trainer.teachingMinutes)}</Text>
            </Paper>
            <Paper p="sm" sx={{ background: '#F8FAFC', borderRadius: 12 }}>
              <Text size="xs" color="dimmed">
                Kelas
              </Text>
              <Text weight={700}>{trainer.classes.length}</Text>
            </Paper>
          </SimpleGrid>
          <Box>
            <SectionLabel>Keahlian</SectionLabel>
            <Text size="sm">{(trainer.skills || []).map((s) => `${s.category} (${skillTime(s.minutes)})`).join(', ') || trainer.expertise}</Text>
            {trainer.bio && (
              <Text size="sm" color="dimmed" mt={4}>
                {trainer.bio}
              </Text>
            )}
          </Box>
          {trainer.kind === 'external' && (
            <Box>
              <SectionLabel>Kontak</SectionLabel>
              <Text size="sm">
                {trainer.email} · {trainer.phone}
              </Text>
              {showPayment && (
                <Text size="sm" color="dimmed" mt={4}>
                  NPWP {trainer.payment?.npwp || '-'} · {trainer.payment?.bank || '-'} {trainer.payment?.account || ''}
                </Text>
              )}
            </Box>
          )}
          <Box>
            <SectionLabel>Kelas yang diajar</SectionLabel>
            {trainer.classes.length === 0 ? (
              <Text size="sm" color="dimmed">
                Belum ditugaskan ke kelas.
              </Text>
            ) : (
              <Stack spacing={6}>
                {trainer.classes.map((k) => (
                  <Box key={k.id}>
                    <Text size="sm" weight={500}>
                      {k.courseTitle}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {k.name} · {formatDateRange(k.startDate, k.endDate)}
                    </Text>
                  </Box>
                ))}
              </Stack>
            )}
          </Box>
          <Box>
            <SectionLabel>Ulasan peserta</SectionLabel>
            {trainer.reviews.length === 0 ? (
              <Text size="sm" color="dimmed">
                Belum ada ulasan.
              </Text>
            ) : (
              <Stack spacing={6}>
                {trainer.reviews.map((r, i) => (
                  <Text key={i} size="sm" sx={{ fontStyle: 'italic' }}>
                    “{r}”
                  </Text>
                ))}
              </Stack>
            )}
          </Box>
          {actions}
          <Text size="xs" color="dimmed">
            Ditambahkan {trainer.addedBy} · {formatDate(trainer.addedAt)}
            {trainer.verifiedAt ? ` · diputuskan CRPU ${formatDate(trainer.verifiedAt)}` : ''}
          </Text>
        </Stack>
      )}
    </Drawer>
  );
}
