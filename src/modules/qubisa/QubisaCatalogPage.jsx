import { useMemo, useRef, useState } from 'react';
import { Alert, Box, Button, Group, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { IconAlertTriangle, IconCalendar, IconRefresh, IconSearch, IconUsers, IconWorldShare } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { formatDateRange, formatDateTime, rupiah } from '@/data/format';
import { isPusatRole } from '@/data/rules';
import { useScope } from '@/data/hooks';
import { useQubisaCatalog, useRefreshQubisa, useStartQubisaDraft } from '@/data/qubisaHooks';
import { CoverArt, EmptyState, PageHeader, PageLoader, SegmentTabs, Surface } from '@/components/ui';
import { QubisaStatusBadge, basePath } from './QubisaBits';
import QubisaAnalytics from './QubisaAnalytics';
import QubisaFailures from './QubisaFailures';

const TABS = [
  { value: 'semua', label: 'Semua', match: () => true },
  { value: 'baru', label: 'Baru', match: (r) => r.status === 'NEW' },
  { value: 'disiapkan', label: 'Sedang disiapkan', match: (r) => ['DRAFT', 'IN_REVIEW', 'REVISION'].includes(r.status) },
  { value: 'berubah', label: 'Ada perubahan', match: (r) => r.status === 'CHANGED' },
  { value: 'terbit', label: 'Sudah terbit', match: (r) => r.status === 'PUBLISHED' },
  { value: 'dihapus', label: 'Dihapus di Qubisa', match: (r) => r.status === 'REMOVED' },
];

function priceText(r) {
  return r.priceMin === r.priceMax ? rupiah(r.priceMin) : `${rupiah(r.priceMin)} – ${rupiah(r.priceMax)}`;
}

function CardAction({ r, scope, canUse }) {
  const navigate = useNavigate();
  const start = useStartQubisaDraft();
  const base = basePath(scope);
  const vendor = scope.kind === 'vendor';
  const openCourse = () => navigate(vendor ? `/vendor/qubisa/kursus/${r.course.id}` : `/crpu/kursus/${r.course.id}?tab=info`);

  if (r.course) {
    if (r.course.canManage)
      return (
        <Button fullWidth variant={r.status === 'PUBLISHED' ? 'default' : 'filled'} color={r.status === 'REMOVED' ? 'red' : undefined} onClick={openCourse}>
          {r.status === 'CHANGED' ? 'Tinjau perubahan' : r.status === 'REMOVED' ? 'Buka dan tindak lanjuti' : 'Buka kursus'}
        </Button>
      );
    return (
      <Button fullWidth variant="default" onClick={() => navigate(`/belajar/kursus/${r.course.id}`)}>
        Lihat di katalog peserta
      </Button>
    );
  }
  if (r.draft) {
    if (!r.draft.mine)
      return (
        <Button fullWidth variant="default" disabled>
          Sedang disiapkan {r.draft.owner}
        </Button>
      );
    return (
      <Button fullWidth variant={r.draft.status === 'IN_REVIEW' ? 'default' : 'filled'} onClick={() => navigate(`${base}/qubisa/draft/${r.draft.id}`)}>
        {r.draft.status === 'IN_REVIEW' ? 'Lihat pengajuan' : r.draft.status === 'REVISION' ? 'Perbaiki' : 'Lanjutkan mengisi'}
      </Button>
    );
  }
  return (
    <Button
      fullWidth
      disabled={!canUse}
      loading={start.isLoading && start.variables?.qid === r.qid}
      onClick={() => start.mutate({ qid: r.qid }, { onSuccess: (id) => navigate(`${base}/qubisa/draft/${id}`) })}
    >
      {vendor ? 'Pilih dan ajukan' : 'Pilih dan terbitkan'}
    </Button>
  );
}

function CatalogCard({ r, scope, canUse }) {
  return (
    <Surface p={0} sx={{ overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <CoverArt cover={r.cover} title={r.title} height={110} radius={0} label="Qubisa" />
      <Stack spacing={8} p="md" sx={{ flex: 1, flexGrow: '1 !important' }}>
        <Group spacing={6}>
          <QubisaStatusBadge status={r.status} />
          {r.info?.changes > 0 && (
            <Text size="xs" color="violet.7" weight={600}>
              {r.info.changes} perubahan
            </Text>
          )}
          {r.info?.newClasses > 0 && (
            <Text size="xs" color="violet.7" weight={600}>
              {r.info.newClasses} kelas belum dibuka
            </Text>
          )}
        </Group>
        <Text weight={700} lineClamp={2} sx={{ minHeight: 44 }}>
          {r.title}
        </Text>
        <Text size="xs" color="dimmed" lineClamp={2}>
          {r.objective}
        </Text>
        <Group spacing={6} noWrap>
          <IconUsers size={14} color="#667085" />
          <Text size="xs" color="dimmed">
            {r.level} · {r.classCount} kelas
          </Text>
        </Group>
        <Group spacing={6} noWrap>
          <IconCalendar size={14} color="#667085" />
          <Text size="xs" color="dimmed">
            {formatDateRange(r.startMin, r.endMax)}
          </Text>
        </Group>
        <Text size="sm" weight={700}>
          {priceText(r)}{' '}
          <Text span size="xs" color="dimmed" weight={400}>
            harga Qubisa per peserta
          </Text>
        </Text>
        {(r.course || r.draft) && (
          <Text size="xs" color="dimmed">
            {r.course ? `Diterbitkan oleh ${r.course.owner}` : `Disiapkan oleh ${r.draft.owner}`}
          </Text>
        )}
        <Box mt="auto" pt={4}>
          <CardAction r={r} scope={scope} canUse={canUse} />
        </Box>
      </Stack>
    </Surface>
  );
}

export default function QubisaCatalogPage() {
  const scope = useScope();
  const { data, isLoading } = useQubisaCatalog();
  const refresh = useRefreshQubisa();
  const [tab, setTab] = useState('semua');
  const [q, setQ] = useState('');
  const listRef = useRef(null);
  const pusat = scope.kind === 'admin' && isPusatRole(scope.role);

  const rows = useMemo(() => {
    const t = TABS.find((x) => x.value === tab) || TABS[0];
    const needle = q.trim().toLowerCase();
    return (data?.rows || []).filter((r) => t.match(r) && (!needle || r.title.toLowerCase().includes(needle)));
  }, [data, tab, q]);

  if (isLoading) return <PageLoader />;
  const all = data?.rows || [];
  const connected = data?.connection?.status === 'CONNECTED';
  // Klik status di grafik: saring daftar kursus lalu gulir ke sana.
  const showTab = (value) => {
    setTab(value);
    listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <PageHeader
        title="Katalog Qubisa"
        subtitle={scope.kind === 'vendor' ? 'Pilih kursus Qubisa, atur kelas dan harganya, lalu ajukan ke Admin Corpu.' : 'Pilih kursus Qubisa, atur kelas dan harganya, lalu terbitkan ke katalog peserta.'}
      />

      <Surface mb="md" p="md">
        <Group position="apart" spacing="sm">
          <Group spacing="sm" noWrap>
            <IconWorldShare size={20} color="#7048E8" />
            <Box>
              <Text size="sm" weight={600}>
                Peserta belajar di situs Qubisa
              </Text>
              <Text size="xs" color="dimmed">
                LMS mengatur kursus, jadwal, harga, dan pembayaran, lalu menerima sertifikat dan learning hour dari Qubisa. Katalog diperbarui otomatis tiap hari · terakhir {formatDateTime(data?.refreshedAt)}.
              </Text>
            </Box>
          </Group>
          <Button variant="default" leftIcon={<IconRefresh size={16} />} loading={refresh.isLoading} disabled={!data?.canUse} onClick={() => refresh.mutate({})}>
            Perbarui sekarang
          </Button>
        </Group>
      </Surface>

      {!connected && (
        <Alert mb="md" color="red" radius="md" icon={<IconAlertTriangle size={18} />} title="Qubisa belum tersambung">
          Katalog tidak bisa diperbarui. Minta Superadmin memeriksa menu Integrasi Qubisa.
        </Alert>
      )}
      {!data?.canUse && (
        <Alert mb="md" color="yellow" radius="md" icon={<IconAlertTriangle size={18} />} title="Anda hanya bisa melihat">
          {data?.reason}
        </Alert>
      )}

      {data?.canUse && <QubisaAnalytics rows={all} tabs={TABS.slice(1)} onTab={showTab} pusat={pusat} />}

      <Box mb="md" ref={listRef} sx={{ scrollMarginTop: 90 }}>
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={[
            ...TABS.map((t) => ({ value: t.value, label: t.label, count: all.filter(t.match).length })),
            ...(pusat ? [{ value: 'gagal', label: 'Pengiriman gagal', count: data?.failed || undefined }] : []),
          ]}
        />
      </Box>

      {tab === 'gagal' ? (
        <QubisaFailures />
      ) : (
        <>
          <TextInput icon={<IconSearch size={16} />} placeholder="Cari judul kursus" value={q} onChange={(e) => setQ(e.currentTarget.value)} mb="md" sx={{ maxWidth: 360 }} />
          {rows.length === 0 ? (
            <Surface>
              <EmptyState title="Tidak ada kursus di sini" body="Coba tab lain atau ubah kata pencarian." />
            </Surface>
          ) : (
            <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
              {rows.map((r) => (
                <CatalogCard key={r.qid} r={r} scope={scope} canUse={!!data?.canUse} />
              ))}
            </SimpleGrid>
          )}
        </>
      )}
    </>
  );
}
