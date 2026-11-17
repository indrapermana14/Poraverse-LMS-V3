import { useMemo, useState } from 'react';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  Container,
  Group,
  Paper,
  Radio,
  ScrollArea,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  ThemeIcon,
  UnstyledButton,
} from '@mantine/core';
import { IconCircleCheck, IconCircleX, IconHourglassHigh, IconMessagePlus, IconSearch, IconThumbUp, IconThumbUpFilled } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES } from '@/data/seed';
import { useCourseRequests, useToggleSupportRequest } from '@/data/hooks';
import { formatDate, initials } from '@/data/format';
import { EmptyState, PageLoader, SegmentTabs } from '@/components/ui';
import CourseRequestDrawer, { REQUEST_STATUS } from '../components/CourseRequestDrawer';

const TABS = [
  { value: 'open', label: 'Sedang dibuka', match: (r) => r.status === 'OPEN' },
  { value: 'mine', label: 'Usulan saya', match: (r) => r.mine },
  { value: 'planned', label: 'Masuk rencana', match: (r) => r.status === 'PLANNED' },
  { value: 'declined', label: 'Ditolak', match: (r) => r.status === 'DECLINED' },
];
const SORTS = {
  newest: { label: 'Terbaru', fn: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  support: { label: 'Dukungan terbanyak', fn: (a, b) => b.supportCount - a.supportCount },
};
const STATUS_ICON = { OPEN: IconHourglassHigh, PLANNED: IconCircleCheck, DECLINED: IconCircleX };

// Tahapan usulan: diajukan → ditinjau Corpu → diputuskan.
function Progress3({ r }) {
  const decided = r.status !== 'OPEN';
  const steps = [
    { label: 'Diajukan', date: r.createdAt, done: true },
    { label: 'Ditinjau Corpu', date: null, done: true, current: !decided },
    { label: decided ? (r.status === 'PLANNED' ? 'Masuk rencana' : 'Ditolak') : 'Keputusan', date: r.decidedAt, done: decided },
  ];
  return (
    <Group spacing={0} noWrap mt="sm">
      {steps.map((s, i) => (
        <Group key={s.label} spacing={0} noWrap sx={{ flex: i < 2 ? 1 : 'none' }}>
          <Stack spacing={2} align="center" sx={{ minWidth: 84 }}>
            <Box
              sx={{
                width: 14,
                height: 14,
                borderRadius: '50%',
                background: s.done ? (i === 2 && r.status === 'DECLINED' ? '#E03131' : '#12B886') : '#fff',
                border: `2px solid ${s.done ? 'transparent' : s.current ? '#F59F00' : '#CED4DA'}`,
                boxShadow: s.current ? '0 0 0 3px #FFF3BF' : 'none',
              }}
            />
            <Text size="xs" weight={s.current || (i === 2 && s.done) ? 700 : 500} align="center">
              {s.label}
            </Text>
            <Text size="xs" color="dimmed">
              {s.date ? formatDate(s.date) : s.current ? 'sedang berjalan' : '-'}
            </Text>
          </Stack>
          {i < 2 && <Box sx={{ flex: 1, height: 2, background: steps[i + 1].done || steps[i + 1].current ? '#12B886' : '#E4E8EE', marginBottom: 34 }} />}
        </Group>
      ))}
    </Group>
  );
}

function RequestCard({ r, onSupport, busy, showProgress }) {
  const st = REQUEST_STATUS[r.status];
  const Icon = STATUS_ICON[r.status];
  return (
    <Paper sx={{ border: `1px solid ${r.mine ? '#A8CDEC' : '#E4E8EE'}`, borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      <Stack spacing={8} p="lg" sx={{ flex: 1 }}>
        <Group position="apart" noWrap align="flex-start">
          <Text weight={700} size="lg" lineClamp={2} sx={{ lineHeight: 1.3 }}>
            {r.title}
          </Text>
          <Badge color={st.color} variant="light" leftSection={<Icon size={12} style={{ marginTop: 4 }} />} sx={{ textTransform: 'none', flexShrink: 0 }}>
            {st.label}
          </Badge>
        </Group>
        <Text size="sm" color="dimmed" lineClamp={3}>
          {r.reason}
        </Text>
        <Group spacing={8} noWrap mt={2}>
          <Avatar size={28} radius="xl" color={r.requesterRole === 'admin' ? 'grape' : 'pelindo'}>
            {initials(r.requesterName)}
          </Avatar>
          <Text size="sm" lineClamp={1}>
            <b>{r.requesterName}</b>
            <Text component="span" color="dimmed">
              {' '}
              · {r.requesterNipp} · {r.requesterOrg}
            </Text>
          </Text>
        </Group>
        <Group spacing={6}>
          <Badge color={r.requesterRole === 'admin' ? 'grape' : 'cyan'} variant="light" sx={{ textTransform: 'none' }}>
            {r.requesterRole === 'admin' ? 'Admin' : 'Pegawai'}
          </Badge>
          <Badge color="gray" variant="outline" sx={{ textTransform: 'none' }}>
            {r.category}
          </Badge>
          {r.mine && (
            <Badge color="pelindo" variant="filled" sx={{ textTransform: 'none' }}>
              Usulan Anda
            </Badge>
          )}
          <Text size="xs" color="dimmed">
            Diajukan {formatDate(r.createdAt)}
          </Text>
        </Group>
        {showProgress && <Progress3 r={r} />}
        {r.adminNote && (
          <Paper p="sm" mt={4} sx={{ background: r.status === 'DECLINED' ? '#FFF5F5' : '#EBFBEE', borderRadius: 10 }}>
            <Text size="xs" weight={600} color={r.status === 'DECLINED' ? 'red.8' : 'teal.8'}>
              Catatan Corpu{r.decidedAt ? ` · ${formatDate(r.decidedAt)}` : ''}
            </Text>
            <Text size="sm">{r.adminNote}</Text>
          </Paper>
        )}
      </Stack>
      <Group position="apart" px="lg" py="sm" sx={{ background: '#F8FAFC', borderTop: '1px solid #EEF1F5' }}>
        <Box>
          <Text size="xs" color="dimmed">
            Total pendukung
          </Text>
          <Text weight={700}>{r.supportCount + 1} orang</Text>
        </Box>
        {r.mine ? (
          <Text size="sm" color="dimmed">
            Bagikan ke rekan agar didukung
          </Text>
        ) : r.status !== 'OPEN' ? (
          <Text size="sm" color="dimmed">
            Usulan sudah diputuskan
          </Text>
        ) : (
          <Button
            variant={r.supported ? 'light' : 'filled'}
            leftIcon={r.supported ? <IconThumbUpFilled size={16} /> : <IconThumbUp size={16} />}
            loading={busy}
            onClick={() => onSupport(r.id)}
          >
            {r.supported ? 'Didukung · batalkan' : 'Dukung usulan'}
          </Button>
        )}
      </Group>
    </Paper>
  );
}

function FilterGroup({ label, value, onChange, options }) {
  return (
    <Box>
      <Text weight={600} size="sm" mb={6}>
        {label}
      </Text>
      <Radio.Group value={value} onChange={onChange} orientation="vertical" spacing={6}>
        {options.map(([v, l]) => (
          <Radio key={v} value={v} label={l} />
        ))}
      </Radio.Group>
    </Box>
  );
}

// Halaman usulan kursus peserta: cari, dukung, dan pantau keputusan Corpu.
export default function CourseRequestsPage() {
  const { data, isLoading } = useCourseRequests();
  const support = useToggleSupportRequest();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('ALL');
  const [requester, setRequester] = useState('ALL');
  const [backing, setBacking] = useState('ALL');
  const [sort, setSort] = useState('newest');
  const [formOpen, setFormOpen] = useState(false);
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'open';
  const setTab = (v) => setParams({ tab: v }, { replace: true });

  const rows = useMemo(() => {
    const current = TABS.find((t) => t.value === tab);
    const term = q.trim().toLowerCase();
    return (data || [])
      .filter(current.match)
      .filter((r) => !term || `${r.title} ${r.requesterName} ${r.reason}`.toLowerCase().includes(term))
      .filter((r) => cat === 'ALL' || r.category === cat)
      .filter((r) => requester === 'ALL' || r.requesterRole === requester)
      .filter((r) => backing === 'ALL' || (backing === 'YES' ? r.supported : !r.supported && !r.mine))
      .sort(SORTS[sort].fn);
  }, [data, tab, q, cat, requester, backing, sort]);

  if (isLoading) return <PageLoader />;
  const mine = data.filter((r) => r.mine);
  const count = (st) => mine.filter((r) => r.status === st).length;
  const filtersOn = requester !== 'ALL' || backing !== 'ALL' || cat !== 'ALL' || q;

  return (
    <Container size={1280}>
      <Group position="apart" align="flex-end" mb="lg">
        <Box>
          <Text weight={700} sx={{ fontSize: 28 }}>
            Usulan kursus
          </Text>
          <Text color="dimmed">Usulkan kursus yang belum ada di Portaverse, dukung usulan rekan, dan pantau keputusan Corpu.</Text>
        </Box>
        <Button size="md" leftIcon={<IconMessagePlus size={18} />} onClick={() => setFormOpen(true)}>
          Usulkan kursus baru
        </Button>
      </Group>

      {mine.length > 0 && (
        <SimpleGrid cols={4} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
          {[
            { label: 'Usulan Anda', value: mine.length, color: 'pelindo', icon: IconMessagePlus, tab: 'mine' },
            { label: 'Menunggu tinjauan', value: count('OPEN'), color: 'yellow', icon: IconHourglassHigh, tab: 'mine' },
            { label: 'Masuk rencana', value: count('PLANNED'), color: 'teal', icon: IconCircleCheck, tab: 'mine' },
            { label: 'Ditolak', value: count('DECLINED'), color: 'red', icon: IconCircleX, tab: 'mine' },
          ].map((s) => (
            <UnstyledButton key={s.label} onClick={() => setTab(s.tab)}>
              <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 14, '&:hover': { borderColor: '#A8CDEC' } }}>
                <Group spacing="sm" noWrap>
                  <ThemeIcon size={40} radius="md" variant="light" color={s.color}>
                    <s.icon size={20} />
                  </ThemeIcon>
                  <Box>
                    <Text size="xs" color="dimmed">
                      {s.label}
                    </Text>
                    <Text weight={800} size="xl" sx={{ lineHeight: 1.1 }}>
                      {s.value}
                    </Text>
                  </Box>
                </Group>
              </Paper>
            </UnstyledButton>
          ))}
        </SimpleGrid>
      )}

      <Box mb="md">
        <SegmentTabs value={tab} onChange={setTab} items={TABS.map((t) => ({ value: t.value, label: t.label, count: data.filter(t.match).length }))} />
      </Box>

      <Group spacing="sm" mb="sm" noWrap>
        <TextInput icon={<IconSearch size={16} />} placeholder="Cari judul kursus atau nama pengusul" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flex: 1 }} />
        <Select value={sort} onChange={setSort} data={Object.entries(SORTS).map(([value, s]) => ({ value, label: s.label }))} sx={{ width: 210 }} aria-label="Urutkan" />
      </Group>
      <ScrollArea type="auto" offsetScrollbars mb="md">
        <Chip.Group value={cat} onChange={setCat} spacing={8} noWrap sx={{ flexWrap: 'nowrap' }}>
          <Chip value="ALL" radius="md" variant="filled">
            Semua kategori
          </Chip>
          {CATEGORIES.map((c) => (
            <Chip key={c} value={c} radius="md" variant="filled">
              {c}
            </Chip>
          ))}
        </Chip.Group>
      </ScrollArea>

      <Box sx={{ display: 'grid', gridTemplateColumns: '240px minmax(0, 1fr)', gap: 20, alignItems: 'start', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Paper p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 16, position: 'sticky', top: 90, '@media (max-width: 900px)': { position: 'static' } }}>
          <Group position="apart" mb="sm">
            <Text weight={700}>Filter</Text>
            {filtersOn && (
              <Button
                variant="subtle"
                size="xs"
                compact
                onClick={() => {
                  setRequester('ALL');
                  setBacking('ALL');
                  setCat('ALL');
                  setQ('');
                }}
              >
                Hapus filter
              </Button>
            )}
          </Group>
          <Stack spacing="md">
            <FilterGroup
              label="Pengusul"
              value={requester}
              onChange={setRequester}
              options={[
                ['ALL', 'Semua'],
                ['admin', 'Admin'],
                ['peserta', 'Pegawai'],
              ]}
            />
            <FilterGroup
              label="Dukungan saya"
              value={backing}
              onChange={setBacking}
              options={[
                ['ALL', 'Semua'],
                ['YES', 'Sudah saya dukung'],
                ['NO', 'Belum saya dukung'],
              ]}
            />
          </Stack>
        </Paper>

        <Box>
          <Text size="sm" color="dimmed" mb="sm">
            Menampilkan {rows.length} usulan
          </Text>
          {rows.length === 0 ? (
            <Paper sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
              <EmptyState
                title={tab === 'mine' ? 'Anda belum mengusulkan kursus' : 'Tidak ada usulan yang cocok'}
                body={tab === 'mine' ? 'Usulkan kursus yang Anda butuhkan. Statusnya bisa dipantau di sini.' : 'Ubah kata kunci atau filter.'}
                action={
                  tab === 'mine' ? (
                    <Button leftIcon={<IconMessagePlus size={16} />} onClick={() => setFormOpen(true)}>
                      Usulkan kursus baru
                    </Button>
                  ) : null
                }
              />
            </Paper>
          ) : (
            <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 1 }]}>
              {rows.map((r) => (
                <RequestCard key={r.id} r={r} showProgress={tab === 'mine'} busy={support.isLoading && support.variables?.id === r.id} onSupport={(id) => support.mutate({ id })} />
              ))}
            </SimpleGrid>
          )}
        </Box>
      </Box>

      <CourseRequestDrawer
        opened={formOpen}
        onClose={() => setFormOpen(false)}
        onCreated={() => {
          setFormOpen(false);
          setTab('mine');
        }}
      />
    </Container>
  );
}
