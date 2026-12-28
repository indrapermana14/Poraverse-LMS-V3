// Kelola Video Singkat (Admin Corpu) dan Video Singkat (Vendor).
// Admin Pusat melihat semua video; Admin Entitas video entitasnya dan turunannya;
// Vendor hanya videonya sendiri. Video Vendor dan peserta ditinjau Admin sebelum
// tayang (keputusan user 2026-12-28, ShortVideoReview.jsx). Tidak ada hapus: berkas tetap tersimpan, video hanya dinonaktifkan atau berakhir.
import { useState } from 'react';
import { ActionIcon, Box, Button, Group, Modal, Pagination, Select, SimpleGrid, Table, Text, TextInput, Textarea, Tooltip, UnstyledButton } from '@mantine/core';
import { IconEye, IconEyeOff, IconPencil, IconPin, IconPinnedOff, IconPlayerPlay, IconPlus, IconSearch, IconVideo } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { usePinShortVideo, useScope, useSetShortVideoActive, useShortVideoAdmin } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { entityTree } from '@/data/rules';
import { VIDEO_KINDS, VIDEO_LIMITS, VIDEO_SOURCES, VIDEO_STATE } from '@/data/shortVideoData';
import { formatDuration, formatSize } from '@/data/videoStore';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import ShortVideoForm from './ShortVideoForm';
import ShortVideoPlayer from './ShortVideoPlayer';
import ShortVideoReview from './ShortVideoReview';
import { KindBadge, Poster, StateBadge } from './videoBits';

const PAGE = 10;
const STATES = ['PENDING', 'LIVE', 'PROCESSING', 'SCHEDULED', 'REJECTED', 'DRAFT', 'ENDED', 'INACTIVE'];

function period(v) {
  if (!v.publishedAt || v.state === 'PENDING') return v.state === 'PENDING' ? `Dikirim ${formatDate(v.submittedAt)}` : 'Belum terbit';
  const start = formatDate(v.from || v.publishedAt);
  return `${start} – ${v.endsAt ? formatDate(v.endsAt) : 'tanpa akhir'}`;
}

export default function ShortVideoManagePage() {
  const scope = useScope();
  const navigate = useNavigate();
  const admin = scope.kind === 'admin';
  const { data, isLoading } = useShortVideoAdmin();
  const toggle = useSetShortVideoActive();
  const pin = usePinShortVideo();
  const [params, setParams] = useSearchParams();
  const [filter, setFilter] = useState({ q: '', state: params.get('status') === 'menunggu' ? 'PENDING' : null, kind: null, source: null, entity: null });
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(null);
  const [preview, setPreview] = useState(null);
  const [off, setOff] = useState(null);
  const [reason, setReason] = useState('');
  // ?tinjau=id dari notifikasi membuka jendela peninjauan.
  const reviewing = data?.rows.find((v) => v.id === params.get('tinjau') && v.canDecide);
  const review = (id) => setParams(id ? { tinjau: id } : {}, { replace: true });
  if (isLoading || !data) return <PageLoader />;

  const change = (patch) => {
    setFilter((f) => ({ ...f, ...patch }));
    setPage(1);
  };
  const q = filter.q.trim().toLowerCase();
  const rows = data.rows.filter(
    (v) =>
      (!filter.state || v.state === filter.state) &&
      (!filter.kind || v.kind === filter.kind) &&
      (!filter.source || v.source === filter.source) &&
      (!filter.entity || v.ownerEntityId === filter.entity) &&
      (!q || [v.title, v.caption, v.createdBy?.name, v.courseTitle].some((t) => (t || '').toLowerCase().includes(q))),
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const shown = rows.slice((Math.min(page, pages) - 1) * PAGE, Math.min(page, pages) * PAGE);
  const count = (state) => data.rows.filter((v) => v.state === state).length;
  const pinned = data.rows.filter((v) => v.pinned && v.state === 'LIVE').length;
  const closeOff = () => {
    setOff(null);
    setReason('');
  };

  return (
    <>
      <PageHeader
        title={admin ? 'Kelola Video Singkat' : 'Video Singkat'}
        subtitle={admin ? 'Video di Beranda peserta dari Admin Corpu, Vendor, dan peserta. Video Vendor dan peserta tayang setelah Anda setujui.' : 'Video Anda di Beranda peserta. Video tayang setelah disetujui Admin Corpu.'}
        actions={
          <Button leftIcon={<IconPlus size={16} />} onClick={() => setForm({})}>
            Tambah video
          </Button>
        }
      />

      <SimpleGrid cols={4} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'xs', cols: 2 }]}>
        {STATES.filter((s) => admin || s !== 'PROCESSING').map((s) => {
          const on = filter.state === s;
          return (
            <UnstyledButton key={s} aria-pressed={on} onClick={() => change({ state: on ? null : s })} sx={(t) => ({ padding: '12px 14px', borderRadius: 12, border: `1px solid ${on ? t.colors.pelindo[5] : '#E4E8EE'}`, background: on ? t.colors.pelindo[0] : '#fff' })}>
              <Text size="xs" color="dimmed">
                {VIDEO_STATE[s].label}
              </Text>
              <Text weight={700} sx={{ fontSize: 22, lineHeight: 1.2 }}>
                {count(s)}
              </Text>
            </UnstyledButton>
          );
        })}
      </SimpleGrid>

      <Surface>
        <Group spacing="sm" mb="xs" align="flex-end">
          <TextInput label="Cari" placeholder="Judul, pengirim, atau kursus" icon={<IconSearch size={16} />} value={filter.q} onChange={(e) => change({ q: e.currentTarget.value })} sx={{ flex: '1 1 240px' }} />
          <Select label="Jenis" placeholder="Semua" clearable data={Object.entries(VIDEO_KINDS).map(([k, v]) => ({ value: k, label: v.label }))} value={filter.kind} onChange={(kind) => change({ kind })} sx={{ flex: '0 1 180px' }} />
          {admin && (
            <>
              <Select label="Pengirim" placeholder="Semua" clearable data={Object.entries(VIDEO_SOURCES).map(([k, label]) => ({ value: k, label }))} value={filter.source} onChange={(source) => change({ source })} sx={{ flex: '0 1 170px' }} />
              <Select label="Entitas pengirim" placeholder="Semua" clearable searchable data={entityTree(scope.entityId).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }))} value={filter.entity} onChange={(entity) => change({ entity })} sx={{ flex: '0 1 260px' }} />
            </>
          )}
        </Group>
        <Text size="xs" color="dimmed" mb="md">
          {rows.length} video
          {admin ? ` · ${pinned} dari ${VIDEO_LIMITS.pinned} disematkan di depan` : ''} · berkas tersimpan: {data.storage.files} berkas{data.storage.bytes ? `, ${formatSize(data.storage.bytes)}` : ''}. Berkas tidak pernah dihapus; video hanya dinonaktifkan Admin Corpu atau berakhir saat masa tayangnya habis.
        </Text>

        {rows.length === 0 ? (
          <EmptyState icon={<IconVideo size={26} />} title={data.rows.length ? 'Tidak ada video yang cocok' : 'Belum ada video'} body={data.rows.length ? 'Ubah kata kunci atau saringan di atas.' : 'Tambahkan video supaya tampil di Beranda peserta.'} />
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table verticalSpacing={10} horizontalSpacing="xs" sx={{ minWidth: 940 }}>
              <thead>
                <tr>
                  <th>Video</th>
                  <th>Pengirim</th>
                  <th>Tampil untuk</th>
                  <th>Masa tayang</th>
                  <th>Ditonton</th>
                  <th>Status</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((v) => (
                  <tr key={v.id}>
                    <td style={{ maxWidth: 300 }}>
                      <Group noWrap spacing="sm" align="flex-start">
                        <Box sx={{ width: 44, flexShrink: 0 }}>
                          <Poster video={v} radius={6} />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                          <Text size="sm" weight={600} lineClamp={2}>
                            {v.title}
                          </Text>
                          <Text size="xs" color="dimmed" lineClamp={1}>
                            {formatDuration(v.seconds)}
                            {v.courseTitle ? ` · ${v.courseTitle}${v.className ? ` · ${v.className}` : ''}` : ' · tanpa kursus'}
                          </Text>
                          <Group spacing={6} mt={4}>
                            <KindBadge kind={v.kind} />
                            {v.pinned && (
                              <Text size="xs" color="blue">
                                Disematkan di depan
                              </Text>
                            )}
                          </Group>
                        </Box>
                      </Group>
                    </td>
                    <td>
                      <Text size="sm">{v.createdBy?.name}</Text>
                      <Text size="xs" color="dimmed">
                        {VIDEO_SOURCES[v.source]} · {v.source === 'VENDOR' ? v.createdBy?.org : v.ownerName}
                      </Text>
                    </td>
                    <td style={{ maxWidth: 180 }}>
                      <Text size="sm" lineClamp={2}>
                        {v.audienceText}
                      </Text>
                    </td>
                    <td>
                      <Text size="sm">{period(v)}</Text>
                      {v.source === 'PESERTA' && (
                        <Text size="xs" color="dimmed">
                          {VIDEO_LIMITS.learnerMonths} bulan sejak disetujui
                        </Text>
                      )}
                    </td>
                    <td style={{ minWidth: 110 }}>
                      <Text size="sm">{(v.views || 0).toLocaleString('id-ID')}</Text>
                      <Text size="xs" color="dimmed">
                        {(v.completes || 0).toLocaleString('id-ID')} sampai selesai
                      </Text>
                    </td>
                    <td style={{ maxWidth: 200 }}>
                      <StateBadge state={v.state} />
                      {v.rejection && (
                        <Text size="xs" color="dimmed" mt={4} lineClamp={3} title={v.rejection.reason}>
                          {v.rejection.reason} ({formatDate(v.rejection.at)}, {v.rejection.by})
                        </Text>
                      )}
                      {v.inactive && (
                        <Text size="xs" color="dimmed" mt={4} lineClamp={3}>
                          {v.inactive.reason} ({formatDate(v.inactive.at)}, {v.inactive.by})
                        </Text>
                      )}
                    </td>
                    <td>
                      <Group spacing={4} noWrap>
                        {v.canDecide && (
                          <Button size="xs" compact onClick={() => review(v.id)}>
                            Tinjau
                          </Button>
                        )}
                        {v.editable && v.state === 'REJECTED' && (
                          <Button size="xs" compact onClick={() => setForm(v)}>
                            Perbaiki
                          </Button>
                        )}
                        <Tooltip label="Pratinjau" withinPortal>
                          <ActionIcon aria-label={`Pratinjau ${v.title}`} onClick={() => setPreview(v)}>
                            <IconPlayerPlay size={16} />
                          </ActionIcon>
                        </Tooltip>
                        {v.editable && v.state !== 'REJECTED' && (
                          <Tooltip label="Ubah" withinPortal>
                            <ActionIcon aria-label={`Ubah ${v.title}`} onClick={() => setForm(v)}>
                              <IconPencil size={16} />
                            </ActionIcon>
                          </Tooltip>
                        )}
                        {v.canToggle && v.state === 'LIVE' && (
                          <Tooltip label={v.pinned ? 'Lepas sematan' : 'Sematkan di depan'} withinPortal>
                            <ActionIcon aria-label={`${v.pinned ? 'Lepas sematan' : 'Sematkan'} ${v.title}`} loading={pin.isLoading && pin.variables?.id === v.id} onClick={() => pin.mutate({ id: v.id, pinned: !v.pinned })}>
                              {v.pinned ? <IconPinnedOff size={16} /> : <IconPin size={16} />}
                            </ActionIcon>
                          </Tooltip>
                        )}
                        {v.canToggle &&
                          (v.state === 'INACTIVE' ? (
                            <Tooltip label="Aktifkan lagi" withinPortal>
                              <ActionIcon color="teal" aria-label={`Aktifkan lagi ${v.title}`} loading={toggle.isLoading && toggle.variables?.id === v.id} onClick={() => toggle.mutate({ id: v.id, active: true })}>
                                <IconEye size={16} />
                              </ActionIcon>
                            </Tooltip>
                          ) : (
                            <Tooltip label="Nonaktifkan" withinPortal>
                              <ActionIcon color="red" aria-label={`Nonaktifkan ${v.title}`} onClick={() => setOff(v)}>
                                <IconEyeOff size={16} />
                              </ActionIcon>
                            </Tooltip>
                          ))}
                      </Group>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Box>
        )}
        {pages > 1 && (
          <Group position="right" mt="md">
            <Pagination page={Math.min(page, pages)} onChange={setPage} total={pages} size="sm" />
          </Group>
        )}
      </Surface>

      <ShortVideoForm mode={admin ? 'admin' : 'vendor'} value={form} courses={data.courses} classes={data.classes} onClose={() => setForm(null)} />
      {reviewing && <ShortVideoReview key={reviewing.id} video={reviewing} onClose={() => review(null)} />}
      {preview && <ShortVideoPlayer videos={[preview]} startId={preview.id} countViews={false} onClose={() => setPreview(null)} courseHref={admin ? (v) => `/crpu/kursus/${v.courseId}` : null} onOpenCourse={(href) => navigate(href)} />}
      <Modal opened={!!off} onClose={closeOff} centered title={<Text weight={700}>Nonaktifkan video?</Text>}>
        <Text size="sm">
          “{off?.title}” tidak lagi tampil di Beranda peserta. Berkas video tidak dihapus dan video bisa diaktifkan lagi. {off && off.source !== 'ADMIN' ? 'Pengirim diberi tahu beserta alasannya.' : ''}
        </Text>
        <Textarea mt="md" label="Alasan" withAsterisk description="Minimal 10 karakter." minRows={2} autosize value={reason} onChange={(e) => setReason(e.currentTarget.value)} />
        <Group position="right" mt="lg">
          <Button variant="default" onClick={closeOff}>
            Batal
          </Button>
          <Button color="red" disabled={reason.trim().length < 10} loading={toggle.isLoading} onClick={() => toggle.mutate({ id: off.id, active: false, reason }, { onSuccess: closeOff })}>
            Nonaktifkan
          </Button>
        </Group>
      </Modal>
    </>
  );
}
