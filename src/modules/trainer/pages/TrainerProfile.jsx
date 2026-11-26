import { useState } from 'react';
import { Badge, Box, Button, Group, Paper, Progress, Select, SimpleGrid, Table, Text, TextInput, UnstyledButton } from '@mantine/core';
import { IconArrowsSort, IconMail, IconPencil, IconPhone, IconSearch, IconStarFilled } from '@tabler/icons-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useScope, useTrainer } from '@/data/hooks';
import { formatDateRange, formatMinutes } from '@/data/format';
import { canManageTrainer } from '@/data/api';
import { EmptyState, PageLoader, SectionLabel, StatCard, Surface } from '@/components/ui';
import { Crumbs, PagerBar, TrainerAvatar, TrainerStatusBadge, skillLevel } from '../components/TrainerBits';

// Profil trainer seperti acuan: identitas, tentang, katalog keahlian,
// ringkasan mengajar, dan riwayat mengajar yang bisa dibuka ke detail kursus.
export default function TrainerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const root = `/${useLocation().pathname.split('/')[1]}`;
  const scope = useScope();
  const { data: t, isLoading, error } = useTrainer(id);
  if (isLoading) return <PageLoader />;
  if (error || !t) {
    return (
      <Surface>
        <EmptyState title="Trainer tidak ditemukan" body={error?.userMessage} action={<Button onClick={() => navigate(`${root}/trainer`)}>Kembali ke daftar</Button>} />
      </Surface>
    );
  }
  const canEdit = canManageTrainer(scope);
  const hours = Math.round((t.teachingMinutes || 0) / 60);
  const top = [...t.skills].sort((a, b) => b.rate - a.rate)[0];
  const facts = [t.kind === 'internal' ? t.nipp : null, t.position, t.kind === 'internal' ? t.unit : t.company, top?.category].filter(Boolean);

  return (
    <>
      <Box mb="md">
        <Crumbs items={[['LMS', null], ['Manajemen Trainer', `${root}/trainer`], ['Trainer Profile', null]]} />
      </Box>
      <Surface mb="lg">
        <Group position="apart" align="flex-start">
          <Group spacing="lg" noWrap align="center">
            <TrainerAvatar trainer={t} size={80} />
            <Box>
              <Group spacing={8}>
                <Text weight={800} sx={{ fontSize: 24 }}>
                  {t.name}
                </Text>
                <Badge variant="outline" color={t.kind === 'internal' ? 'blue' : 'orange'} sx={{ textTransform: 'none' }}>
                  {t.kind === 'internal' ? 'Internal' : 'Eksternal'}
                </Badge>
                {t.status === 'INACTIVE' && <TrainerStatusBadge trainer={t} />}
              </Group>
              <Text size="sm" color="dimmed">
                {facts.join(' • ')}
                {t.subconName ? ` • Subcon ${t.subconName}` : ''}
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
              </Group>
            </Box>
          </Group>
          {canEdit && (
            <Button variant="default" leftIcon={<IconPencil size={16} />} onClick={() => navigate(`${root}/trainer/${t.id}/ubah`)}>
              Edit Profile
            </Button>
          )}
        </Group>
      </Surface>

      <Surface mb="lg">
        <SectionLabel>Tentang</SectionLabel>
        <Text size="sm" color={t.about ? undefined : 'dimmed'} sx={{ lineHeight: 1.7 }}>
          {t.about || 'Belum ada keterangan.'}
        </Text>
      </Surface>

      <Surface mb="lg">
        <Group position="apart" mb="md" align="flex-start">
          <Box>
            <Text weight={700}>Katalog & Rate Keahlian Trainer (Skala 1 - 10)</Text>
            <Text size="xs" color="dimmed">
              Penilaian tingkat penguasaan trainer per bidang kompetensi
            </Text>
          </Box>
          <Badge variant="light" sx={{ textTransform: 'none' }}>
            {t.skills.length} Katalog Keahlian Terdaftar
          </Badge>
        </Group>
        {t.skills.length === 0 ? (
          <Text size="sm" color="dimmed">
            Belum diisi.
          </Text>
        ) : (
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            {t.skills.map((s) => (
              <Paper key={s.category} p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
                <Group position="apart" noWrap>
                  <Text size="sm" weight={600} lineClamp={1}>
                    {s.category}
                  </Text>
                  <Text size="sm" weight={700}>
                    {s.rate} / 10
                  </Text>
                </Group>
                <Progress value={s.rate * 10} mt={8} color={s.rate >= 9 ? 'teal' : s.rate >= 7 ? 'pelindo' : 'orange'} />
                <Group position="apart" mt={6}>
                  <Text size="xs" color="dimmed">
                    Rate: {s.rate}/10
                  </Text>
                  <Text size="xs" weight={600} color={s.rate >= 9 ? 'teal' : 'pelindo'}>
                    {skillLevel(s.rate)}
                  </Text>
                </Group>
              </Paper>
            ))}
          </SimpleGrid>
        )}
      </Surface>

      <SimpleGrid cols={4} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Total Jam Mengajar" value={`${hours} Jam`} foot={`Setara ${Math.round(hours / 8)} hari`} color="blue" />
        <StatCard label="Total Materi/Kursus" value={t.classes.length} foot="Kelas" color="gray" />
        <StatCard label="Sesi Mengajar" value={t.sessions || 0} foot="Chapter" color="teal" />
        <StatCard label="Rata-rata Rating" value={t.ratingCount ? `${t.rating}/5` : '-'} foot={`Dari ${t.ratingCount} evaluasi`} color="yellow" />
      </SimpleGrid>

      <Surface p={0} sx={{ overflow: 'hidden' }}>
        <Box p="lg" pb="sm">
          <Text weight={700}>Riwayat Mengajar Terbaru</Text>
          <Text size="xs" color="dimmed">
            Klik baris kursus untuk melihat detail lengkap kursus, chapter, dan peserta.
          </Text>
        </Box>
        {t.classes.length === 0 ? (
          <EmptyState title="Belum pernah mengajar" body="Trainer muncul di sini setelah dipilih di kelas." />
        ) : (
          <TeachingHistory rows={t.classes} onOpen={(k) => navigate(`${root}/trainer/${t.id}/kelas/${k.id}`)} />
        )}
      </Surface>
    </>
  );
}

const COLS = [
  { key: 'courseTitle', label: 'Materi/Kursus' },
  { key: 'category', label: 'Kategori' },
  { key: 'startDate', label: 'Tanggal Periode' },
  { key: 'minutes', label: 'Durasi' },
  { key: 'participants', label: 'Peserta' },
  { key: 'rating', label: 'Rating' },
];

// Riwayat mengajar: cari, filter kategori, urutkan kolom, halaman, buka detail kelas.
function TeachingHistory({ rows, onOpen }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState(null);
  const [sort, setSort] = useState({ key: 'startDate', dir: -1 });
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(8);
  const cats = [...new Set(rows.map((k) => k.category).filter(Boolean))].sort();
  const list = rows
    .filter((k) => !cat || k.category === cat)
    .filter((k) => !q || `${k.courseTitle} ${k.name} ${k.category}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => {
      const x = a[sort.key] ?? '';
      const y = b[sort.key] ?? '';
      return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort.dir;
    });
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const current = Math.min(page, pages);
  const toggle = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }));
  return (
    <>
      <Group px="lg" pb="sm" spacing="sm">
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder="Cari kursus atau kategori"
          value={q}
          onChange={(e) => {
            setQ(e.currentTarget.value);
            setPage(1);
          }}
          sx={{ width: 260, maxWidth: '100%' }}
        />
        <Select
          placeholder="Kategori: Semua"
          data={cats}
          value={cat}
          onChange={(v) => {
            setCat(v);
            setPage(1);
          }}
          clearable
          sx={{ width: 220, maxWidth: '100%' }}
        />
      </Group>
      <Box sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing={10} horizontalSpacing={18} highlightOnHover sx={{ '& td:not(:first-of-type)': { minWidth: '0 !important' }, '& td:first-of-type': { minWidth: '0 !important', width: 40 }, '& tbody tr': { cursor: 'pointer' } }}>
          <thead>
            <tr>
              <th>No</th>
              {COLS.map((c) => (
                <th key={c.key}>
                  <UnstyledButton onClick={() => toggle(c.key)} sx={{ fontWeight: 600, fontSize: 14, display: 'flex', alignItems: 'center', gap: 4 }}>
                    {c.label}
                    <IconArrowsSort size={13} color={sort.key === c.key ? '#0B5FA5' : '#98A2B3'} />
                  </UnstyledButton>
                </th>
              ))}
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr>
                <td colSpan={8}>
                  <Text size="sm" color="dimmed" align="center" py="md">
                    Tidak ada kelas yang cocok.
                  </Text>
                </td>
              </tr>
            )}
            {list.slice((current - 1) * perPage, current * perPage).map((k, i) => (
              <tr key={k.id} onClick={() => onOpen(k)}>
                <td>{(current - 1) * perPage + i + 1}</td>
                <td>
                  <Text size="sm" weight={600} lineClamp={1}>
                    {k.courseTitle}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={1}>
                    {k.name}
                  </Text>
                </td>
                <td>
                  <Text size="sm">{k.category || '-'}</Text>
                </td>
                <td>
                  <Text size="sm">{k.startDate ? formatDateRange(k.startDate, k.endDate) : 'Mandiri'}</Text>
                </td>
                <td>
                  <Text size="sm">{k.minutes ? formatMinutes(k.minutes) : '-'}</Text>
                </td>
                <td>
                  <Text size="sm">{k.participants} Peserta</Text>
                </td>
                <td>
                  {k.rating ? (
                    <Group spacing={4} noWrap>
                      <Text size="sm">{k.rating}</Text>
                      <IconStarFilled size={13} style={{ color: "#F79009" }} />
                    </Group>
                  ) : (
                    '-'
                  )}
                </td>
                <td>
                  <Button
                    size="xs"
                    variant="light"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpen(k);
                    }}
                  >
                    Buka Detail
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Box>
      <Box px="lg" pb="md">
        <PagerBar total={list.length} page={current} perPage={perPage} onPage={setPage} onPerPage={(v) => { setPerPage(v); setPage(1); }} />
      </Box>
    </>
  );
}
