// Portofolio Subcon: kursus terbit yang materinya disusun Subcon, dan pengajuan
// kursus baru (minimal satu kelas) atau kelas baru untuk kursus terbit ke Vendor
// induk. Komponen PortfolioView juga dipakai Vendor dan Admin (lihat saja).
import { useState } from 'react';
import { Alert, Badge, Box, Button, Group, Modal, SimpleGrid, Stack, Table, Text, Textarea, Timeline } from '@mantine/core';
import { IconBook, IconFileText, IconPlus, IconSend } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCancelProposal, useDeleteSubconRequest, useSaveSubconRequest, useSubconPortfolio } from '@/data/hooks';
import { OPEN_STAGES, SUBCON_KIND } from '@/data/subconApi';
import { CONTENT_STATUS, METHODS, PARTNER_STATUS } from '@/data/rules';
import { MIN_REASON } from '@/data/notify';
import { formatDate, formatDateRange, formatDateTime, historyActor } from '@/data/format';
import { CoverArt, EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';

export const EMPTY_CLASS = { className: '', description: '', info: '', goal: '', price: '', image: null };

function Courses({ courses, onAddClass }) {
  if (!courses.length) return <EmptyState icon={<IconBook size={26} />} title="Belum ada kursus terbit" body="Kursus yang materinya Anda susun akan tampil di sini setelah terbit, termasuk dari usulan Anda." />;
  return (
    <Stack spacing="md">
      {courses.map((c) => (
        <Surface key={c.id}>
          <Group noWrap align="flex-start" spacing="md" sx={{ '@media (max-width: 600px)': { flexDirection: 'column' } }}>
            <Box sx={{ width: 180, flexShrink: 0, '@media (max-width: 600px)': { width: '100%' } }}>
              <CoverArt cover={c.cover} title={c.title} label={c.category} height={100} />
            </Box>
            <Box sx={{ minWidth: 0, flexGrow: '1 !important', '@media (max-width: 600px)': { width: '100%' } }}>
              <Group spacing="xs">
                <Text weight={700} size="lg">
                  {c.title}
                </Text>
                {c.fromProposal && (
                  <Badge color="grape" variant="light" sx={{ textTransform: 'none' }}>
                    Dari pengajuan Anda
                  </Badge>
                )}
                {onAddClass?.(c) && (
                  <Button size="xs" variant="light" leftIcon={<IconPlus size={14} />} ml="auto" onClick={onAddClass(c)}>
                    Ajukan kelas baru
                  </Button>
                )}
              </Group>
              <Text size="sm" color="dimmed" mb="sm">
                {c.category} · {c.organizer} · {c.entityName}
              </Text>
              <Box sx={{ overflowX: 'auto' }}>
                <Table fontSize="sm" verticalSpacing={6} sx={{ minWidth: 640, '& td:not(:first-of-type)': { minWidth: '0 !important' } }}>
                  <thead>
                    <tr>
                      <th>Kelas</th>
                      <th>Metode</th>
                      <th>Jadwal</th>
                      <th>Peserta</th>
                      <th>Nilai peserta</th>
                      <th>Materi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {c.classes.map((k) => (
                      <tr key={k.id}>
                        <td>
                          {k.name}
                          <Text size="xs" color="dimmed">
                            Batch {k.batch}
                          </Text>
                        </td>
                        <td>{METHODS[k.method]?.label || '-'}</td>
                        <td>{formatDateRange(k.startDate, k.endDate, k.noEndDate)}</td>
                        <td>{k.participants}</td>
                        <td>{k.rating === null ? '-' : `${k.rating.toLocaleString('id-ID')} dari 5 (${k.ratingCount})`}</td>
                        <td>
                          <Badge color={CONTENT_STATUS[k.contentStatus]?.color || 'gray'} variant="light" sx={{ textTransform: 'none' }}>
                            {CONTENT_STATUS[k.contentStatus]?.label || '-'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </Box>
            </Box>
          </Group>
        </Surface>
      ))}
    </Stack>
  );
}

function Requests({ list, focus, onOpen, onDelete, onCancel }) {
  if (!list.length) return <EmptyState icon={<IconFileText size={26} />} title="Belum ada pengajuan" body="Ajukan kursus baru beserta kelasnya, atau kelas baru untuk kursus terbit Anda. Pengajuan dikirim ke Vendor induk Anda." />;
  return (
    <Stack spacing="md">
      {list.map((r) => {
        const editable = ['DRAFT', 'DECLINED'].includes(r.stage);
        const classes = r.subconClasses || [];
        return (
          <Surface key={r.id} sx={{ outline: r.id === focus ? '2px solid #0B5FA5' : 'none' }}>
            <Group position="apart" align="flex-start">
              <Box sx={{ minWidth: 0, flex: '1 1 280px' }}>
                <Group spacing={6} mb={4}>
                  <Badge color={r.kind === 'CLASS' ? 'violet' : 'pelindo'} variant="outline" radius="sm" sx={{ textTransform: 'none' }}>
                    {SUBCON_KIND[r.kind] || 'Kursus baru'}
                  </Badge>
                </Group>
                <Text weight={700}>{r.title || 'Kursus tanpa judul'}</Text>
                <Text size="sm" color="dimmed">
                  {[r.category, `${classes.length} kelas`, `ke ${r.vendorName}`, `diubah ${formatDate(r.updatedAt || r.createdAt)}`].filter(Boolean).join(' · ')}
                </Text>
                {!!classes.length && (
                  <Text size="xs" color="dimmed" mt={2} lineClamp={1}>
                    Kelas: {classes.map((k) => k.className || 'Kelas tanpa nama').join(', ')}
                  </Text>
                )}
              </Box>
              <Badge color={r.stageInfo.color} variant="light" size="lg" sx={{ textTransform: 'none' }}>
                {r.stageInfo.label}
              </Badge>
            </Group>
            <SimpleGrid cols={2} spacing="md" mt="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <Box>
                <Text size="xs" color="dimmed">
                  Menunggu
                </Text>
                <Text size="sm" weight={600}>
                  {r.stageInfo.waiting}
                </Text>
                <Text size="xs" color="dimmed" mt={6}>
                  Berikutnya
                </Text>
                <Text size="sm">{r.stageInfo.next}</Text>
                {r.declineReason && r.stage === 'DECLINED' && (
                  <Alert color="orange" radius="md" mt="sm" p="xs">
                    Catatan Vendor: {r.declineReason}
                  </Alert>
                )}
                {r.rejectReason && (
                  <Alert color="red" radius="md" mt="sm" p="xs">
                    Alasan penolakan: {r.rejectReason}
                  </Alert>
                )}
              </Box>
              <Timeline active={r.history.length - 1} bulletSize={12} lineWidth={2}>
                {r.history.slice(-4).map((h, i) => (
                  <Timeline.Item key={i} title={<Text size="sm" weight={600}>{h.action}</Text>}>
                    <Text size="xs" color="dimmed">
                      {formatDateTime(h.at)} · {historyActor(h)}
                    </Text>
                    {h.note && <Text size="xs">{h.note}</Text>}
                  </Timeline.Item>
                ))}
              </Timeline>
            </SimpleGrid>
            <Group mt="sm" spacing="sm">
              <Button size="xs" variant={editable ? 'filled' : 'default'} onClick={() => onOpen(r)}>
                {r.stage === 'DRAFT' ? 'Lanjutkan mengisi' : r.stage === 'DECLINED' ? 'Perbaiki' : 'Lihat'}
              </Button>
              {r.stage === 'DRAFT' && (
                <Button size="xs" variant="default" color="red" onClick={() => onDelete(r)}>
                  Hapus draft
                </Button>
              )}
              {['SENT', 'DECLINED'].includes(r.stage) && (
                <Button size="xs" variant="default" color="red" onClick={() => onCancel(r)}>
                  Batalkan pengajuan
                </Button>
              )}
            </Group>
          </Surface>
        );
      })}
    </Stack>
  );
}

const TABS = [
  ['kursus', 'Kursus terbit'],
  ['pengajuan', 'Pengajuan'],
];
// mode: 'subcon' (kelola), 'vendor' dan 'admin' (lihat kursus terbit saja).
export function PortfolioView({ data, mode, tab, onTab, focus }) {
  const navigate = useNavigate();
  const create = useSaveSubconRequest();
  const del = useDeleteSubconRequest();
  const cancel = useCancelProposal();
  const [ask, setAsk] = useState(null);
  const [reason, setReason] = useState('');
  const own = mode === 'subcon';
  const active = data.subcon.status === 'ACTIVE';
  const canSend = own && active;
  const eligible = data.courses.filter((c) => c.vendorId === data.subcon.vendorId);
  const open = data.requests.filter((r) => OPEN_STAGES.includes(r.stage)).length;
  const shownTab = own ? tab : 'kursus';
  const start = (kind, courseId = null) =>
    create.mutate({ values: { kind, courseId, classes: [EMPTY_CLASS] }, silent: true }, { onSuccess: (id) => navigate(`/subcon/portofolio/pengajuan/${id}`) });
  const close = () => {
    setAsk(null);
    setReason('');
  };
  return (
    <>
      {own && (
        <Box mb="lg">
          <SegmentTabs value={shownTab} onChange={onTab} items={TABS.map(([value, label]) => ({ value, label, count: value === 'kursus' ? data.courses.length : open }))} />
        </Box>
      )}
      {own && !active && (
        <Alert color="orange" radius="md" mb="md">
          Status Subcon Anda {PARTNER_STATUS[data.subcon.status]?.label}. Portofolio tetap bisa dilihat, tetapi belum bisa membuat pengajuan.
        </Alert>
      )}
      {shownTab === 'kursus' && <Courses courses={data.courses} onAddClass={canSend ? (c) => (c.vendorId === data.subcon.vendorId ? () => start('CLASS', c.id) : null) : null} />}
      {shownTab === 'pengajuan' && own && (
        <>
          <Group position="apart" mb="md">
            <Text size="sm" color="dimmed" sx={{ flex: '1 1 320px' }}>
              Pengajuan dikirim ke {data.subcon.vendorName}. Vendor melengkapi harga dan jadwal, lalu Admin Corpu mereview sebelum terbit.
            </Text>
            <Group spacing="sm">
              <Button variant="default" leftIcon={<IconPlus size={16} />} disabled={!canSend || !eligible.length} title={!eligible.length ? 'Belum ada kursus terbit milik Anda' : undefined} loading={create.isLoading && create.variables?.values.kind === 'CLASS'} onClick={() => start('CLASS')}>
                Ajukan kelas baru
              </Button>
              <Button leftIcon={<IconPlus size={16} />} disabled={!canSend} loading={create.isLoading && create.variables?.values.kind === 'COURSE'} onClick={() => start('COURSE')}>
                Ajukan kursus baru
              </Button>
            </Group>
          </Group>
          {active && data.subcon.vendorStatus !== 'ACTIVE' && (
            <Alert color="orange" radius="md" mb="md">
              Vendor induk Anda sedang tidak aktif. Draft tetap bisa disusun, tetapi belum bisa diajukan.
            </Alert>
          )}
          <Requests list={data.requests} focus={focus} onOpen={(r) => navigate(`/subcon/portofolio/pengajuan/${r.id}`)} onDelete={(r) => setAsk({ kind: 'draft', x: r })} onCancel={(r) => setAsk({ kind: 'cancel', x: r })} />
        </>
      )}
      <Modal opened={!!ask} onClose={close} centered title={<Text weight={700}>{ask?.kind === 'draft' ? 'Hapus draft?' : 'Batalkan pengajuan?'}</Text>}>
        {ask?.kind === 'draft' ? (
          <Text size="sm">
            Draft <b>{ask.x.title || 'tanpa judul'}</b> akan dihapus dan tidak bisa dikembalikan.
          </Text>
        ) : (
          <Textarea label={`Alasan membatalkan "${ask?.x.title}"`} withAsterisk description={`Minimal ${MIN_REASON} huruf, dikirim ke Vendor.`} minRows={3} value={reason} onChange={(e) => setReason(e.currentTarget.value)} data-autofocus />
        )}
        <Group position="right" mt="lg">
          <Button variant="default" onClick={close}>
            Kembali
          </Button>
          <Button
            color="red"
            loading={del.isLoading || cancel.isLoading}
            disabled={ask?.kind === 'cancel' && reason.trim().length < MIN_REASON}
            onClick={() => (ask.kind === 'draft' ? del.mutate({ id: ask.x.id }, { onSuccess: close }) : cancel.mutate({ id: ask.x.id, reason }, { onSuccess: close }))}
          >
            {ask?.kind === 'draft' ? 'Hapus draft' : 'Batalkan pengajuan'}
          </Button>
        </Group>
      </Modal>
    </>
  );
}

export default function SubconPortfolio() {
  const { data, isLoading, error } = useSubconPortfolio();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : params.get('pengajuan') ? 'pengajuan' : 'kursus';
  if (isLoading) return <PageLoader />;
  if (error) return <EmptyState title="Portofolio tidak tersedia" body={error.userMessage || 'Muat ulang halaman.'} />;
  const classes = data.courses.reduce((n, c) => n + c.classes.length, 0);
  const open = data.requests.filter((r) => OPEN_STAGES.includes(r.stage));
  return (
    <>
      <PageHeader title="Portofolio" subtitle={`Kursus dan kelas ${data.subcon.name}, serta pengajuan kursus dan kelas baru ke ${data.subcon.vendorName}`} />
      <SimpleGrid cols={3} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        <StatCard label="Kursus terbit" value={data.courses.length} foot={`${classes} kelas yang materinya Anda susun`} color="blue" icon={<IconBook size={20} />} onClick={() => setParams({ tab: 'kursus' })} />
        <StatCard label="Pengajuan berjalan" value={open.length} foot={`${open.filter((r) => ['DRAFT', 'DECLINED'].includes(r.stage)).length} menunggu Anda`} color="yellow" icon={<IconSend size={20} />} onClick={() => setParams({ tab: 'pengajuan' })} />
        <StatCard label="Terbit dari pengajuan" value={data.requests.filter((r) => r.stage === 'FULFILLED').length} foot="Masuk Kursus terbit" color="teal" icon={<IconFileText size={20} />} onClick={() => setParams({ tab: 'pengajuan' })} />
      </SimpleGrid>
      <PortfolioView data={data} mode="subcon" tab={tab} onTab={(t) => setParams({ tab: t })} focus={params.get('pengajuan')} />
    </>
  );
}
