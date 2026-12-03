// Tugas Saya: satu tempat untuk pekerjaan yang menunggu pengguna. Menggabungkan
// Permintaan Kursus, Review Materi, dan Tugas Materi (catatan user 2026-11-19).
// Dipakai Vendor (/vendor/tugas) dan Admin Corpu Pusat, Entitas, Superadmin
// (/crpu/tugas); isi tiap jenis tugas mengikuti peran.
import { useMemo, useState } from 'react';
import { Badge, Box, Button, Group, Paper, Progress, SimpleGrid, Text, TextInput, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconBulb, IconChevronRight, IconFileCheck, IconPencil, IconPlus, IconSearch } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useContentClasses, useCourseRequests, useScope } from '@/data/hooks';
import { CONTENT_STATUS, entityName } from '@/data/rules';
import { formatDate } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, Surface } from '@/components/ui';
import EntityFilter, { matchesEntity } from '@/components/EntityFilter';
import { CreateModal, DeclineModal, DetailDrawer } from '@/modules/requests/CourseRequestsPage';

const LOOK = {
  permintaan: { icon: IconBulb, ink: '#6741D9', soft: '#F3F0FF', bg: 'linear-gradient(135deg,#F3F0FF,#E5DBFF)' },
  review: { icon: IconFileCheck, ink: '#1971C2', soft: '#E7F5FF', bg: 'linear-gradient(135deg,#E7F5FF,#D0EBFF)' },
  sendiri: { icon: IconPencil, ink: '#0C8599', soft: '#E3FAFC', bg: 'linear-gradient(135deg,#E3FAFC,#C5F6FA)' },
};

// Materi kelas dianggap perlu perhatian Admin bila kelas mulai dalam 14 hari
// (atau sudah lewat) dan materinya belum siap.
const SOON = 14;

const ROLE = {
  vendor: {
    base: '/vendor',
    kinds: {
      permintaan: { label: 'Permintaan kursus', card: 'Permintaan kursus perlu tindakan', hint: 'Jawab, atau lanjutkan pengajuannya' },
      review: { label: 'Review materi', card: 'Materi Subcon perlu dikonfirmasi', hint: 'Periksa, ubah bila perlu, konfirmasi' },
      sendiri: { label: 'Kerjakan sendiri', card: 'Materi yang Anda kerjakan', hint: 'Tanpa Subcon, langsung siap' },
    },
    subtitle: (n) =>
      n
        ? `${n} pekerjaan menunggu Anda: permintaan kursus, materi dari Subcon, dan materi yang Anda kerjakan sendiri`
        : 'Semua pekerjaan sudah beres. Permintaan dan materi baru akan muncul di sini.',
    emptyBody: 'Permintaan kursus dari Admin Corpu, materi kiriman Subcon, dan materi yang Anda kerjakan sendiri akan muncul di sini.',
  },
  admin: {
    base: '/crpu',
    kinds: {
      permintaan: { label: 'Permintaan kursus', card: 'Permintaan kursus perlu tindakan', hint: 'Ditolak Vendor, atau pengajuannya perlu direview' },
      review: { label: 'Materi Subcon', card: 'Materi Subcon mendekati jadwal', hint: `Kelas mulai ≤ ${SOON} hari, materi belum siap` },
      sendiri: { label: 'Materi Vendor', card: 'Materi Vendor mendekati jadwal', hint: `Disusun Vendor sendiri, mulai ≤ ${SOON} hari` },
    },
    subtitle: (n) =>
      n
        ? `${n} hal perlu tindakan: permintaan kursus ke Vendor dan materi kelas yang mendekati jadwal`
        : 'Tidak ada yang menunggu Anda. Pantau permintaan kursus dan materi kelas dari sini.',
    emptyBody: 'Permintaan yang ditolak Vendor, pengajuan dari permintaan yang perlu direview, dan materi kelas yang mendekati jadwal akan muncul di sini.',
  },
};

const TABS = [
  { value: 'aksi', label: 'Perlu tindakan' },
  { value: 'berjalan', label: 'Sedang berjalan' },
  { value: 'selesai', label: 'Selesai' },
];

const FAR = '9999-12-31';
const daysTo = (d) => (d ? dayjs(d).startOf('day').diff(dayjs().startOf('day'), 'day') : null);

const REQUEST_GROUP = {
  // Vendor: menunggu Vendor = dijawab, atau pengajuannya disusun/direvisi.
  vendor: (st) => (['SENT', 'DRAFTING', 'REVISION'].includes(st) ? 'aksi' : st === 'IN_REVIEW' ? 'berjalan' : 'selesai'),
  // Admin: ditolak Vendor (minta ke Vendor lain) atau pengajuan menunggu review.
  admin: (st) => (['DECLINED', 'IN_REVIEW'].includes(st) ? 'aksi' : ['SENT', 'DRAFTING', 'REVISION'].includes(st) ? 'berjalan' : 'selesai'),
};

function requestItem(r, role) {
  const group = REQUEST_GROUP[role](r.stage);
  const age = -daysTo(r.createdAt);
  const action =
    role === 'vendor'
      ? r.stage === 'SENT' ? 'Jawab' : group === 'aksi' ? 'Lanjutkan pengajuan' : 'Lihat'
      : r.stage === 'DECLINED' ? 'Minta ke Vendor lain' : r.stage === 'IN_REVIEW' ? 'Review pengajuan' : 'Lihat';
  return {
    key: `rq-${r.id}`,
    kind: 'permintaan',
    group,
    title: r.title,
    sub: role === 'vendor' ? (r.fromSubcon ? `${r.kind === 'CLASS' ? 'Kelas baru' : 'Kursus baru'} dari Subcon ${r.fromSubcon.name}` : `Dari ${r.requesterName || 'Admin Corpu'} · ${entityName(r.entityId)}`) : `Ke ${r.vendorName} · ${entityName(r.entityId)}`,
    entityId: r.entityId,
    status: r.stageInfo,
    due: r.expectedDate && group !== 'selesai' ? { date: r.expectedDate, label: 'Dibutuhkan' } : null,
    note:
      role === 'vendor' && r.stage === 'SENT'
        ? age <= 0 ? 'Masuk hari ini' : `Masuk ${age} hari lalu`
        : role === 'admin' && r.stage === 'DECLINED' && r.declineReason
          ? `Alasan: ${r.declineReason}`
          : null,
    action,
    sort: r.expectedDate || FAR,
    search: `${r.title} ${r.requesterName || ''} ${r.vendorName || ''} ${r.category || ''}`,
    request: r,
  };
}

function contentItem(k, role) {
  const self = !k.subconId;
  const ready = k.contentStatus === 'READY';
  const d = daysTo(k.startDate);
  const group =
    role === 'vendor'
      ? ready ? 'selesai' : self || k.contentStatus === 'WAITING_VENDOR' ? 'aksi' : 'berjalan'
      : ready ? 'selesai' : d !== null && d <= SOON ? 'aksi' : 'berjalan';
  const st = CONTENT_STATUS[k.contentStatus];
  const maker = self ? 'Dikerjakan Vendor' : `Disusun ${k.subconName}`;
  return {
    key: `k-${k.id}`,
    kind: self ? 'sendiri' : 'review',
    group,
    title: k.course.title,
    sub: role === 'vendor' ? `${k.name} · ${maker}` : `${k.name} · ${k.course.vendorName || 'Corpu'} · ${maker}`,
    entityId: k.course.entityId,
    status: { label: self && !ready ? (k.contentStatus === 'NOT_STARTED' ? 'Belum dimulai' : 'Sedang dikerjakan') : st.label, color: st.color },
    due: !ready && k.startDate ? { date: k.startDate, label: 'Kelas mulai' } : null,
    progress: k.progress,
    chapters: (k.chapters || []).length,
    action:
      group !== 'aksi'
        ? 'Lihat'
        : role === 'admin'
          ? 'Buka materi'
          : self ? (k.contentStatus === 'NOT_STARTED' ? 'Mulai kerjakan' : 'Lanjutkan') : 'Periksa',
    sort: k.startDate || FAR,
    search: `${k.course.title} ${k.name} ${k.subconName || ''} ${k.course.vendorName || ''}`,
    classId: k.id,
  };
}

function KindCard({ K, count, active, onClick }) {
  const Icon = K.icon;
  return (
    <UnstyledButton
      onClick={onClick}
      aria-pressed={active}
      sx={{
        padding: '16px 18px',
        borderRadius: 16,
        background: K.bg,
        outline: active ? `2px solid ${K.ink}` : 'none',
        transition: 'transform 120ms ease',
        '&:hover': { transform: 'translateY(-1px)' },
      }}
    >
      <Group position="apart" noWrap align="flex-start">
        <Box sx={{ minWidth: 0 }}>
          <Text size="xs" weight={700} sx={{ color: K.ink }}>
            {K.card}
          </Text>
          <Text weight={800} sx={{ fontSize: 30, lineHeight: 1.15, color: '#101828' }}>
            {count}
          </Text>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {active ? 'Klik lagi untuk semua jenis' : K.hint}
          </Text>
        </Box>
        <ThemeIcon size={40} radius="xl" sx={{ background: '#fff', color: K.ink, flexShrink: 0 }}>
          <Icon size={20} />
        </ThemeIcon>
      </Group>
    </UnstyledButton>
  );
}

function DueText({ due }) {
  if (!due) return null;
  const d = daysTo(due.date);
  const urgent = d !== null && d <= 14;
  return (
    <Box sx={{ textAlign: 'right' }}>
      <Text size="xs" color="dimmed">
        {due.label} {formatDate(due.date)}
      </Text>
      <Text size="sm" weight={700} color={d < 0 ? 'red' : urgent ? 'orange' : 'dark'}>
        {d < 0 ? `Lewat ${Math.abs(d)} hari` : d === 0 ? 'Hari ini' : `${d} hari lagi`}
      </Text>
    </Box>
  );
}

function TaskRow({ item, K, onOpen, onDecline }) {
  const Icon = K.icon;
  const pct = item.progress ? Math.round((item.progress.done / item.progress.total) * 100) : null;
  const primary = item.group === 'aksi';
  return (
    <Paper
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && onOpen()}
      sx={{
        cursor: 'pointer',
        borderRadius: 14,
        border: '1px solid #E4E8EE',
        borderLeft: `4px solid ${K.ink}`,
        padding: '14px 18px',
        '&:hover': { boxShadow: '0 4px 14px rgba(16,24,40,0.08)' },
        '&:focus-visible': { outline: `2px solid ${K.ink}` },
      }}
    >
      {/* Membungkus mengikuti lebar kartu: tenggat dan tombol turun ke bawah bila sempit. */}
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
        <ThemeIcon size={40} radius="md" sx={{ background: K.soft, color: K.ink, flexShrink: 0 }}>
          <Icon size={20} />
        </ThemeIcon>
        <Box sx={{ flex: '1 1 320px', minWidth: 0 }}>
          <Group spacing={6} mb={2}>
            <Text size="xs" weight={700} sx={{ color: K.ink, textTransform: 'uppercase', letterSpacing: 0.4 }}>
              {K.label}
            </Text>
            <Badge size="sm" color={item.status.color} variant="light" sx={{ textTransform: 'none' }}>
              {item.status.label}
            </Badge>
          </Group>
          <Text weight={700} lineClamp={2}>
            {item.title}
          </Text>
          <Text size="sm" color="dimmed" lineClamp={1}>
            {item.sub}
            {item.note ? ` · ${item.note}` : ''}
          </Text>
          {pct !== null && item.group !== 'selesai' && (
            <Group spacing={8} mt={6} noWrap sx={{ maxWidth: 360 }}>
              <Progress value={pct} radius="xl" size="sm" color={item.progress.complete ? 'teal' : 'pelindo'} sx={{ flex: 1, flexGrow: '1 !important' }} />
              <Text size="xs" color="dimmed" sx={{ whiteSpace: 'nowrap' }}>
                {item.progress.done}/{item.progress.total} bagian · {item.chapters} chapter
              </Text>
            </Group>
          )}
        </Box>
        <Group spacing="md" position="right" sx={{ flex: '1 0 auto', justifyContent: 'flex-end', flexWrap: 'wrap', maxWidth: '100%' }}>
          <DueText due={item.due} />
          {onDecline && (
            <Button
              size="sm"
              variant="outline"
              color="red"
              onClick={(e) => {
                e.stopPropagation();
                onDecline();
              }}
            >
              {item.request?.fromSubcon ? 'Kembalikan' : 'Tolak'}
            </Button>
          )}
          <Button
            size="sm"
            variant={primary ? 'filled' : 'default'}
            rightIcon={<IconChevronRight size={16} />}
            onClick={(e) => {
              e.stopPropagation();
              onOpen();
            }}
          >
            {item.action}
          </Button>
        </Group>
      </Box>
    </Paper>
  );
}

export default function TaskCenter() {
  const scope = useScope();
  const role = scope.kind === 'vendor' ? 'vendor' : 'admin';
  const cfg = ROLE[role];
  const KINDS = Object.fromEntries(Object.entries(cfg.kinds).map(([k, v]) => [k, { ...LOOK[k], ...v }]));
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const requests = useCourseRequests();
  const content = useContentClasses();
  const [q, setQ] = useState('');
  const [entity, setEntity] = useState('all');
  // ?permintaan=<id> dari notifikasi membuka detail permintaan.
  const detailId = params.get('permintaan');
  const setDetailId = (v) => setParam('permintaan', v);
  const [declining, setDeclining] = useState(null);
  const [creating, setCreating] = useState(null); // { initial } untuk admin
  const kind = KINDS[params.get('jenis')] ? params.get('jenis') : null;
  const tab = TABS.some((t) => t.value === params.get('tab')) ? params.get('tab') : 'aksi';
  const setParam = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const items = useMemo(
    () =>
      [...(requests.data || []).map((r) => requestItem(r, role)), ...(content.data || []).map((k) => contentItem(k, role))].filter(
        (i) => role === 'vendor' || matchesEntity(entity, i.entityId),
      ),
    [requests.data, content.data, role, entity],
  );
  if (requests.isLoading || content.isLoading) return <PageLoader />;

  const actionCount = (k) => items.filter((i) => i.kind === k && i.group === 'aksi').length;
  const totalAction = items.filter((i) => i.group === 'aksi').length;
  const byKind = items.filter((i) => !kind || i.kind === kind);
  const shown = byKind
    .filter((i) => i.group === tab)
    .filter((i) => !q || i.search.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => (tab === 'selesai' ? b.sort.localeCompare(a.sort) : a.sort.localeCompare(b.sort)));

  const open = (i) => {
    const r = i.request;
    if (!r) return navigate(`${cfg.base}/tugas/materi/${i.classId}`);
    if (role === 'vendor' && ['DRAFTING', 'REVISION'].includes(r.stage) && r.submissionId) return navigate(`/vendor/pengajuan/${r.submissionId}/ubah`);
    if (role === 'admin' && r.stage === 'IN_REVIEW' && r.submissionId) return navigate(`/crpu/review/${r.submissionId}`);
    return setDetailId(r.id);
  };

  return (
    <>
      <PageHeader
        title="Tugas Saya"
        subtitle={cfg.subtitle(totalAction)}
        actions={
          role === 'admin' && (
            <Group spacing="sm">
              <EntityFilter value={entity} onChange={setEntity} />
              <Button leftIcon={<IconPlus size={16} />} onClick={() => setCreating({ initial: null })}>
                Buat permintaan kursus
              </Button>
            </Group>
          )
        }
      />

      <SimpleGrid cols={3} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        {Object.keys(KINDS).map((k) => (
          <KindCard key={k} K={KINDS[k]} count={actionCount(k)} active={kind === k} onClick={() => setParam('jenis', kind === k ? null : k)} />
        ))}
      </SimpleGrid>

      <Group position="apart" mb="md" spacing="sm" align="flex-end">
        {/* Tab boleh menyusut dan digulir di layar sempit, tidak melebarkan halaman. */}
        <Box sx={{ minWidth: 0, maxWidth: '100%' }}>
          <SegmentTabs
            value={tab}
            onChange={(v) => setParam('tab', v === 'aksi' ? null : v)}
            items={TABS.map((t) => ({ value: t.value, label: t.label, count: byKind.filter((i) => i.group === t.value).length }))}
          />
        </Box>
        <TextInput
          icon={<IconSearch size={16} />}
          placeholder={role === 'vendor' ? 'Cari kursus, kelas, atau Subcon' : 'Cari kursus, kelas, Vendor, atau Subcon'}
          value={q}
          onChange={(e) => setQ(e.currentTarget.value)}
          sx={{ width: 300, '@media (max-width: 700px)': { width: '100%' } }}
        />
      </Group>

      {kind && (
        <Group spacing={6} mb="sm">
          <Text size="sm" color="dimmed">
            Menampilkan:
          </Text>
          <Badge variant="light" sx={{ textTransform: 'none', background: KINDS[kind].soft, color: KINDS[kind].ink }}>
            {KINDS[kind].label}
          </Badge>
          <Button variant="subtle" size="xs" compact onClick={() => setParam('jenis', null)}>
            Tampilkan semua jenis
          </Button>
        </Group>
      )}

      {shown.length ? (
        <Box sx={{ display: 'grid', gap: 10 }}>
          {shown.map((i) => (
            <TaskRow key={i.key} item={i} K={KINDS[i.kind]} onOpen={() => open(i)} onDecline={role === 'vendor' && i.request?.stage === 'SENT' ? () => setDeclining(i.request) : undefined} />
          ))}
        </Box>
      ) : (
        <Surface>
          <EmptyState
            title={q ? 'Tidak ada tugas yang cocok' : tab === 'aksi' ? 'Tidak ada yang menunggu Anda' : tab === 'berjalan' ? 'Tidak ada tugas yang sedang berjalan' : 'Belum ada tugas yang selesai'}
            body={tab === 'aksi' && !q ? cfg.emptyBody : undefined}
          />
        </Surface>
      )}

      <DeclineModal request={declining} onClose={() => setDeclining(null)} scope={scope} />
      <DetailDrawer
        request={(requests.data || []).find((r) => r.id === detailId)}
        onClose={() => setDetailId(null)}
        vendor={role === 'vendor'}
        scope={scope}
        onDecline={(r) => {
          setDetailId(null);
          setDeclining(r);
        }}
        onRequestAgain={(r) => {
          setDetailId(null);
          setCreating({ initial: { title: r.title, category: r.category, need: r.need, objective: r.objective, targetNote: r.targetNote || '', excludeVendorId: r.vendorId } });
        }}
      />
      {role === 'admin' && <CreateModal opened={!!creating} initial={creating?.initial} onClose={() => setCreating(null)} scope={scope} />}
    </>
  );
}
