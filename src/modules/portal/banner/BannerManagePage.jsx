// Kelola Banner Beranda Portaverse. Superadmin dan Admin Corpu Pusat menambah,
// mengubah, mengurutkan, dan menonaktifkan banner; Admin Corpu Entitas hanya
// melihat. Tidak ada hapus: banner dinonaktifkan, atau berakhir saat masa
// tayangnya habis.
import { useState } from 'react';
import { ActionIcon, Alert, Badge, Box, Button, Group, Modal, SimpleGrid, Table, Text, TextInput, Textarea, Tooltip, UnstyledButton } from '@mantine/core';
import { IconArrowDown, IconArrowUp, IconEye, IconEyeOff, IconInfoCircle, IconPencil, IconPlus, IconSearch, IconSpeakerphone } from '@tabler/icons-react';
import { BANNER_LIMITS, BANNER_STATE, formatBytes } from '@/data/bannerData';
import { formatDate } from '@/data/format';
import { useBannerAdmin, useMoveBanner, useSetBannerActive } from '@/data/hooks';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { MediaImage } from '@/modules/partnerProfile/media';
import BannerForm from './BannerForm';
import { SampleImage } from './BannerSlide';

const STATES = ['LIVE', 'SCHEDULED', 'ENDED', 'INACTIVE'];

function Thumb({ b }) {
  return (
    <Box sx={{ position: 'relative', width: 96, height: 32, borderRadius: 6, overflow: 'hidden', flexShrink: 0, background: '#F2F4F7' }}>
      {b.image?.id ? <MediaImage id={b.image.id} /> : <SampleImage kind={b.sample} artSize={40} />}
    </Box>
  );
}

export default function BannerManagePage() {
  const { data, isLoading } = useBannerAdmin();
  const toggle = useSetBannerActive();
  const move = useMoveBanner();
  const [filter, setFilter] = useState({ q: '', state: null });
  const [form, setForm] = useState(null);
  const [off, setOff] = useState(null);
  const [reason, setReason] = useState('');
  if (isLoading || !data) return <PageLoader />;

  const manage = data.canManage;
  const q = filter.q.trim().toLowerCase();
  const rows = data.rows.filter((b) => (!filter.state || b.state === filter.state) && (!q || [b.title, b.organizer, b.description].some((t) => (t || '').toLowerCase().includes(q))));
  const count = (s) => data.rows.filter((b) => b.state === s).length;
  const live = data.rows.filter((b) => b.state === 'LIVE');
  // Hanya banner tayang yang bisa digeser urutannya.
  const sortable = manage && !q && (!filter.state || filter.state === 'LIVE');
  const closeOff = () => {
    setOff(null);
    setReason('');
  };

  return (
    <>
      <PageHeader
        title="Banner Beranda Portaverse"
        subtitle="Iklan event pembelajaran, lomba, job bidding, dan pengumuman untuk semua pegawai, tampil di Beranda Portaverse di bawah kartu modul."
        actions={
          manage && (
            <Button leftIcon={<IconPlus size={16} />} onClick={() => setForm({})}>
              Tambah banner
            </Button>
          )
        }
      />

      {!manage && (
        <Alert icon={<IconInfoCircle size={18} />} color="pelindo" mb="md" variant="light">
          Banner dikelola Superadmin dan Admin Corpu Pusat. Hubungi Admin Corpu Pusat untuk memasang banner.
        </Alert>
      )}

      <SimpleGrid cols={4} spacing="sm" mb="md" breakpoints={[{ maxWidth: 'xs', cols: 2 }]}>
        {STATES.map((s) => {
          const on = filter.state === s;
          return (
            <UnstyledButton key={s} aria-pressed={on} onClick={() => setFilter((f) => ({ ...f, state: on ? null : s }))} sx={(t) => ({ padding: '12px 14px', borderRadius: 12, border: `1px solid ${on ? t.colors.pelindo[5] : '#E4E8EE'}`, background: on ? t.colors.pelindo[0] : '#fff' })}>
              <Text size="xs" color="dimmed">
                {BANNER_STATE[s].label}
              </Text>
              <Text weight={700} sx={{ fontSize: 22, lineHeight: 1.2 }}>
                {count(s)}
              </Text>
            </UnstyledButton>
          );
        })}
      </SimpleGrid>

      <Surface>
        <TextInput label="Cari" placeholder="Judul, penyelenggara, atau keterangan" icon={<IconSearch size={16} />} value={filter.q} onChange={(e) => setFilter((f) => ({ ...f, q: e.currentTarget.value }))} mb="xs" />
        <Text size="xs" color="dimmed" mb="md">
          {rows.length} banner · {Math.min(live.length, BANNER_LIMITS.live)} dari paling banyak {BANNER_LIMITS.live} tampil bergantian di Beranda Portaverse
          {live.length > BANNER_LIMITS.live ? ` (${live.length - BANNER_LIMITS.live} banner tayang paling belakang belum tampil)` : ''}.
        </Text>

        {rows.length === 0 ? (
          <EmptyState icon={<IconSpeakerphone size={26} />} title={data.rows.length ? 'Tidak ada banner yang cocok' : 'Belum ada banner'} body={data.rows.length ? 'Ubah kata kunci atau saringan di atas.' : manage ? 'Tambahkan banner supaya tampil di Beranda Portaverse.' : 'Belum ada banner.'} />
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table verticalSpacing={10} horizontalSpacing="xs" sx={{ minWidth: 880 }}>
              <thead>
                <tr>
                  {sortable && <th style={{ width: 64 }}>Urutan</th>}
                  <th>Banner</th>
                  <th>Gambar</th>
                  <th>Masa tayang</th>
                  <th>Dilihat</th>
                  <th>Status</th>
                  {manage && <th>Aksi</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => {
                  const pos = live.findIndex((x) => x.id === b.id);
                  return (
                    <tr key={b.id}>
                      {sortable && (
                        <td>
                          {b.state === 'LIVE' ? (
                            <Group spacing={2} noWrap>
                              <ActionIcon size="sm" aria-label={`Majukan ${b.title}`} disabled={pos === 0} loading={move.isLoading && move.variables?.id === b.id && move.variables?.dir < 0} onClick={() => move.mutate({ id: b.id, dir: -1 })}>
                                <IconArrowUp size={14} />
                              </ActionIcon>
                              <ActionIcon size="sm" aria-label={`Mundurkan ${b.title}`} disabled={pos === live.length - 1} loading={move.isLoading && move.variables?.id === b.id && move.variables?.dir > 0} onClick={() => move.mutate({ id: b.id, dir: 1 })}>
                                <IconArrowDown size={14} />
                              </ActionIcon>
                            </Group>
                          ) : (
                            <Text size="xs" color="dimmed">
                              –
                            </Text>
                          )}
                        </td>
                      )}
                      <td style={{ minWidth: 260, maxWidth: 380 }}>
                        <Group noWrap spacing="sm" align="flex-start">
                          <Thumb b={b} />
                          <Box sx={{ minWidth: 0 }}>
                            <Text size="sm" weight={600} lineClamp={2}>
                              {b.title}
                            </Text>
                            <Text size="xs" color="dimmed" lineClamp={1}>
                              {b.organizer}
                            </Text>
                          </Box>
                        </Group>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <Text size="xs" color="dimmed">
                          {b.image?.id ? `${b.image.width} × ${b.image.height} px · ${formatBytes(b.image.bytes)}` : 'Gambar contoh'}
                        </Text>
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        <Text size="sm">
                          {formatDate(b.from)} – {formatDate(b.until)}
                        </Text>
                      </td>
                      <td>
                        <Text size="sm">{(b.views || 0).toLocaleString('id-ID')}</Text>
                      </td>
                      <td style={{ maxWidth: 200 }}>
                        <Badge color={BANNER_STATE[b.state].color} variant="light">
                          {BANNER_STATE[b.state].label}
                        </Badge>
                        {b.inactive && (
                          <Text size="xs" color="dimmed" mt={4} lineClamp={3}>
                            {b.inactive.reason} ({formatDate(b.inactive.at)}, {b.inactive.by})
                          </Text>
                        )}
                      </td>
                      {manage && (
                        <td>
                          <Group spacing={4} noWrap>
                            {b.state !== 'INACTIVE' && (
                              <Tooltip label="Ubah" withinPortal>
                                <ActionIcon aria-label={`Ubah ${b.title}`} onClick={() => setForm(b)}>
                                  <IconPencil size={16} />
                                </ActionIcon>
                              </Tooltip>
                            )}
                            {b.state === 'INACTIVE' ? (
                              <Tooltip label="Aktifkan lagi" withinPortal>
                                <ActionIcon color="teal" aria-label={`Aktifkan lagi ${b.title}`} loading={toggle.isLoading && toggle.variables?.id === b.id} onClick={() => toggle.mutate({ id: b.id, active: true })}>
                                  <IconEye size={16} />
                                </ActionIcon>
                              </Tooltip>
                            ) : (
                              <Tooltip label="Nonaktifkan" withinPortal>
                                <ActionIcon color="red" aria-label={`Nonaktifkan ${b.title}`} onClick={() => setOff(b)}>
                                  <IconEyeOff size={16} />
                                </ActionIcon>
                              </Tooltip>
                            )}
                          </Group>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </Box>
        )}
      </Surface>

      {form && <BannerForm value={form} onClose={() => setForm(null)} />}
      <Modal opened={!!off} onClose={closeOff} centered title={<Text weight={700}>Nonaktifkan banner?</Text>}>
        <Text size="sm">“{off?.title}” langsung hilang dari Beranda Portaverse. Data dan hitungannya tetap tersimpan, dan banner bisa diaktifkan lagi.</Text>
        <Textarea mt="md" label="Alasan" withAsterisk description="Minimal 10 karakter. Tercatat di tabel." minRows={2} autosize value={reason} onChange={(e) => setReason(e.currentTarget.value)} />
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
