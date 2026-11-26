// Portofolio Subcon: kursus terbit, kelas portofolio, dan usulan kursus ke Vendor induk.
// Komponen PortfolioView juga dipakai Vendor dan Admin (lihat saja; Vendor bisa memilih kelas).
import { useRef, useState } from 'react';
import { ActionIcon, Alert, Badge, Box, Button, Checkbox, Group, Modal, NumberInput, Select, SimpleGrid, Stack, Table, Text, TextInput, Textarea, Timeline } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { showNotification } from '@mantine/notifications';
import { IconBook, IconBulb, IconFolders, IconPencil, IconPhoto, IconPlus, IconSend, IconTrash } from '@tabler/icons-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useCancelProposal, useDeletePortfolioItem, useSavePortfolioItem, useSaveProposal, useSubconPortfolio, useSubmissionFromPortfolio } from '@/data/hooks';
import { PORTFOLIO_LIMIT, portfolioProblems, proposalProblems } from '@/data/subconApi';
import { CATEGORIES } from '@/data/seed';
import { CONTENT_STATUS, METHODS, PARTNER_STATUS } from '@/data/rules';
import { MIN_REASON } from '@/data/notify';
import { uid } from '@/data/db';
import { putVideo } from '@/data/videoStore';
import { formatDate, formatDateRange, formatDateTime, rupiah, toDate, toDateString } from '@/data/format';
import BlobImage from '@/components/BlobImage';
import { CoverArt, EmptyState, PageHeader, PageLoader, SegmentTabs, StatCard, Surface } from '@/components/ui';

const EMPTY_ITEM = { className: '', description: '', info: '', goal: '', price: '', image: null };
const EMPTY_PROPOSAL = { title: '', category: null, need: '', objective: '', targetNote: '', expectedDate: null };

function ItemModal({ item, onClose }) {
  const save = useSavePortfolioItem();
  const [v, setV] = useState(() => ({ ...EMPTY_ITEM, ...item }));
  const [show, setShow] = useState(false);
  const input = useRef(null);
  const p = portfolioProblems(v);
  const err = (k) => (show ? p[k] : null);
  const set = (x) => setV((o) => ({ ...o, ...x }));
  const pick = async (f) => {
    if (!f) return;
    const bad = !/^image\/(png|jpeg|webp)$/.test(f.type) ? 'Gambar harus PNG, JPG, atau WEBP.' : f.size > PORTFOLIO_LIMIT.image ? 'Ukuran gambar maksimal 2 MB.' : '';
    if (bad) return showNotification({ color: 'red', title: 'Gambar tidak bisa dipakai', message: bad });
    const id = uid('img');
    await putVideo(id, f).catch((e) => showNotification({ color: 'red', title: 'Gambar gagal disimpan', message: e.message }));
    set({ image: { id, name: f.name } });
    return null;
  };
  return (
    <Modal opened onClose={onClose} centered size={640} title={<Text weight={700}>{item?.id ? 'Ubah' : 'Tambah'} kelas portofolio</Text>}>
      <Stack spacing="md">
        <TextInput label="Nama kelas" withAsterisk maxLength={PORTFOLIO_LIMIT.name[1]} value={v.className} onChange={(e) => set({ className: e.currentTarget.value })} error={err('className')} data-autofocus />
        <Box>
          <Text size="sm" weight={500} mb={4}>
            Gambar kelas
          </Text>
          <input ref={input} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
          <Group spacing="xs">
            <Button size="xs" variant="default" leftIcon={<IconPhoto size={14} />} onClick={() => input.current.click()}>
              {v.image ? 'Ganti gambar' : 'Pilih gambar'}
            </Button>
            {v.image && (
              <Button size="xs" variant="subtle" color="red" onClick={() => set({ image: null })}>
                Hapus gambar
              </Button>
            )}
            <Text size="xs" color="dimmed">
              Opsional. PNG, JPG, atau WEBP, maksimal 2 MB
            </Text>
          </Group>
          {v.image && <BlobImage id={v.image.id} alt={`Gambar ${v.className}`} />}
        </Box>
        <Textarea label="Deskripsi kelas" withAsterisk autosize minRows={3} maxLength={PORTFOLIO_LIMIT.description[1]} value={v.description} onChange={(e) => set({ description: e.currentTarget.value })} error={err('description')} />
        <Textarea label="Keterangan spesifik kelas" autosize minRows={2} maxLength={PORTFOLIO_LIMIT.text} value={v.info} onChange={(e) => set({ info: e.currentTarget.value })} error={err('info')} />
        <Textarea label="Tujuan spesifik kelas" autosize minRows={2} maxLength={PORTFOLIO_LIMIT.text} value={v.goal} onChange={(e) => set({ goal: e.currentTarget.value })} error={err('goal')} />
        <NumberInput label="Harga Subcon (Rp)" withAsterisk description="Per kelas. Terisi otomatis bila Vendor memakai kelas ini." min={0} max={PORTFOLIO_LIMIT.price} step={50000} hideControls parser={(x) => x.replace(/\D/g, '')} formatter={(x) => (x ? Number(x).toLocaleString('id-ID') : '')} value={v.price === '' ? undefined : Number(v.price)} onChange={(n) => set({ price: n ?? '' })} error={err('price')} />
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          loading={save.isLoading}
          onClick={() => {
            setShow(true);
            if (Object.keys(p).length) return;
            save.mutate({ id: item?.id, values: v }, { onSuccess: onClose });
          }}
        >
          Simpan
        </Button>
      </Group>
    </Modal>
  );
}

function ProposalModal({ start, vendorName, onClose }) {
  const save = useSaveProposal();
  const [v, setV] = useState(() => ({ ...EMPTY_PROPOSAL, ...start }));
  const [show, setShow] = useState(false);
  const p = proposalProblems(v);
  const err = (k) => (show ? p[k] : null);
  const set = (x) => setV((o) => ({ ...o, ...x }));
  return (
    <Modal opened onClose={onClose} centered size={640} title={<Text weight={700}>{start?.id ? 'Perbaiki dan kirim lagi' : 'Ajukan kursus baru'}</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Usulan dikirim ke {vendorName}. Bila diterima, Vendor melengkapi pengajuan dengan Anda sebagai penyusun materi, lalu Admin Corpu mereview.
      </Text>
      {start?.declineReason && (
        <Alert color="red" radius="md" mb="md">
          Ditolak Vendor: {start.declineReason}
        </Alert>
      )}
      <Stack spacing="md">
        <TextInput label="Judul kursus" withAsterisk maxLength={150} value={v.title} onChange={(e) => set({ title: e.currentTarget.value })} error={err('title')} data-autofocus />
        <Select label="Rumpun jabatan" withAsterisk searchable placeholder="Pilih rumpun" data={CATEGORIES} value={v.category} onChange={(category) => set({ category })} error={err('category')} withinPortal />
        <Textarea label="Kebutuhan dan alasan" withAsterisk autosize minRows={3} value={v.need} onChange={(e) => set({ need: e.currentTarget.value })} error={err('need')} />
        <Textarea label="Tujuan kursus" withAsterisk autosize minRows={2} value={v.objective} onChange={(e) => set({ objective: e.currentTarget.value })} error={err('objective')} />
        <TextInput label="Sasaran peserta" placeholder="Opsional, mis. operator alat bongkar muat" value={v.targetNote} onChange={(e) => set({ targetNote: e.currentTarget.value })} />
        <DatePicker label="Perkiraan jadwal mulai" placeholder="Opsional" locale="id" inputFormat="D MMMM YYYY" clearable minDate={new Date()} value={toDate(v.expectedDate)} onChange={(d) => set({ expectedDate: toDateString(d) })} error={err('expectedDate')} withinPortal />
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          leftIcon={<IconSend size={16} />}
          loading={save.isLoading}
          onClick={() => {
            setShow(true);
            if (Object.keys(p).length) return;
            save.mutate({ id: start?.id, values: v }, { onSuccess: onClose });
          }}
        >
          Kirim ke Vendor
        </Button>
      </Group>
    </Modal>
  );
}

function Courses({ courses }) {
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
                    Dari usulan Anda
                  </Badge>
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

function Items({ items, editable, picked, onPick, onEdit, onDelete }) {
  if (!items.length) return <EmptyState icon={<IconFolders size={26} />} title="Belum ada kelas portofolio" body={editable ? 'Tambahkan kelas yang bisa Anda tawarkan. Vendor dapat memakainya untuk membuat pengajuan kursus.' : 'Subcon ini belum menambahkan kelas portofolio.'} />;
  return (
    <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
      {items.map((x) => (
        <Surface key={x.id} p="md" sx={{ outline: picked?.includes(x.id) ? '2px solid #0B5FA5' : 'none' }}>
          {x.image ? <BlobImage id={x.image.id} alt={`Gambar ${x.className}`} /> : <CoverArt cover={x.className.length} title={x.className} height={90} />}
          <Group position="apart" noWrap mt="sm" align="flex-start">
            <Text weight={700} sx={{ overflowWrap: 'anywhere' }}>
              {x.className}
            </Text>
            {onPick && <Checkbox aria-label={`Pilih ${x.className}`} checked={picked.includes(x.id)} onChange={(e) => onPick(x.id, e.currentTarget.checked)} />}
          </Group>
          <Text size="sm" weight={600} color="pelindo">
            {rupiah(x.price)} per kelas
          </Text>
          <Text size="sm" mt={6} lineClamp={4}>
            {x.description}
          </Text>
          {x.info && (
            <Text size="xs" color="dimmed" mt={6} lineClamp={2}>
              Keterangan: {x.info}
            </Text>
          )}
          {x.goal && (
            <Text size="xs" color="dimmed" lineClamp={2}>
              Tujuan: {x.goal}
            </Text>
          )}
          <Group position="apart" mt="sm">
            <Text size="xs" color="dimmed">
              Diubah {formatDate(x.updatedAt)}
            </Text>
            {editable && (
              <Group spacing={4}>
                <ActionIcon aria-label={`Ubah ${x.className}`} onClick={() => onEdit(x)}>
                  <IconPencil size={16} />
                </ActionIcon>
                <ActionIcon color="red" aria-label={`Hapus ${x.className}`} onClick={() => onDelete(x)}>
                  <IconTrash size={16} />
                </ActionIcon>
              </Group>
            )}
          </Group>
        </Surface>
      ))}
    </SimpleGrid>
  );
}

function Proposals({ list, focus, onFix, onCancel }) {
  if (!list.length) return <EmptyState icon={<IconBulb size={26} />} title="Belum ada usulan" body="Usulkan kursus yang bisa Anda susun materinya. Usulan dikirim ke Vendor induk Anda." />;
  return (
    <Stack spacing="md">
      {list.map((r) => (
        <Surface key={r.id} sx={{ outline: r.id === focus ? '2px solid #0B5FA5' : 'none' }}>
          <Group position="apart" align="flex-start">
            <Box sx={{ minWidth: 0, flex: '1 1 280px' }}>
              <Text weight={700}>{r.title}</Text>
              <Text size="sm" color="dimmed">
                {r.category} · dikirim {formatDate(r.createdAt)} ke {r.vendorName}
              </Text>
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
                {r.stage === 'DECLINED' ? 'Anda' : r.stageInfo.waiting}
              </Text>
              <Text size="xs" color="dimmed" mt={6}>
                Berikutnya
              </Text>
              <Text size="sm">{r.stage === 'DECLINED' ? 'Perbaiki usulan lalu kirim lagi, atau batalkan.' : r.stage === 'SENT' ? 'Vendor menerima atau menolak usulan Anda.' : r.stageInfo.next}</Text>
              {r.declineReason && r.stage === 'DECLINED' && (
                <Alert color="red" radius="md" mt="sm" p="xs">
                  Alasan: {r.declineReason}
                </Alert>
              )}
            </Box>
            <Timeline active={r.history.length - 1} bulletSize={12} lineWidth={2}>
              {r.history.map((h, i) => (
                <Timeline.Item key={i} title={<Text size="sm" weight={600}>{h.action}</Text>}>
                  <Text size="xs" color="dimmed">
                    {formatDateTime(h.at)} · {h.actor}
                  </Text>
                  {h.note && <Text size="xs">{h.note}</Text>}
                </Timeline.Item>
              ))}
            </Timeline>
          </SimpleGrid>
          {['SENT', 'DECLINED'].includes(r.stage) && (
            <Group mt="sm" spacing="sm">
              {r.stage === 'DECLINED' && (
                <Button size="xs" onClick={() => onFix(r)}>
                  Perbaiki dan kirim lagi
                </Button>
              )}
              <Button size="xs" variant="default" color="red" onClick={() => onCancel(r)}>
                Batalkan usulan
              </Button>
            </Group>
          )}
        </Surface>
      ))}
    </Stack>
  );
}

const TABS = [
  ['kursus', 'Kursus Saya'],
  ['kelas', 'Kelas Portofolio'],
  ['usulan', 'Usulan Kursus'],
];
// mode: 'subcon' (kelola), 'vendor' (pilih kelas untuk pengajuan), 'admin' (lihat saja).
export function PortfolioView({ data, mode, tab, onTab, focus }) {
  const navigate = useNavigate();
  const del = useDeletePortfolioItem();
  const cancel = useCancelProposal();
  const fromPortfolio = useSubmissionFromPortfolio();
  const [item, setItem] = useState(null);
  const [proposal, setProposal] = useState(null);
  const [ask, setAsk] = useState(null);
  const [reason, setReason] = useState('');
  const [picked, setPicked] = useState([]);
  const own = mode === 'subcon';
  const active = data.subcon.status === 'ACTIVE';
  const tabs = TABS.filter(([k]) => own || k !== 'usulan');
  const open = data.requests.filter((r) => ['SENT', 'DECLINED', 'DRAFTING', 'IN_REVIEW', 'REVISION'].includes(r.stage)).length;
  return (
    <>
      <Box mb="lg">
        <SegmentTabs value={tab} onChange={onTab} items={tabs.map(([value, label]) => ({ value, label, count: value === 'kursus' ? data.courses.length : value === 'kelas' ? data.items.length : open }))} />
      </Box>
      {own && !active && (
        <Alert color="orange" radius="md" mb="md">
          Akun Subcon Anda {PARTNER_STATUS[data.subcon.status]?.label.toLowerCase()}. Portofolio tetap bisa dilihat, tetapi belum bisa diubah atau mengusulkan kursus.
        </Alert>
      )}
      {tab === 'kursus' && <Courses courses={data.courses} />}
      {tab === 'kelas' && (
        <>
          <Group position="apart" mb="md">
            <Text size="sm" color="dimmed">
              {own ? 'Kelas yang bisa Anda tawarkan. Vendor dapat memilihnya untuk membuat pengajuan kursus.' : mode === 'vendor' ? 'Pilih satu atau beberapa kelas. Setiap kelas menjadi satu batch di draft pengajuan Anda.' : 'Kelas yang ditawarkan Subcon ini.'}
            </Text>
            {own && (
              <Button leftIcon={<IconPlus size={16} />} disabled={!active} onClick={() => setItem({})}>
                Tambah kelas
              </Button>
            )}
            {mode === 'vendor' && (
              <Button disabled={!picked.length || !active} loading={fromPortfolio.isLoading} onClick={() => fromPortfolio.mutate({ subconId: data.subcon.id, ids: picked }, { onSuccess: (id) => navigate(`/vendor/pengajuan/${id}/ubah`) })}>
                Buat pengajuan ({picked.length})
              </Button>
            )}
          </Group>
          {mode === 'vendor' && !active && (
            <Alert color="orange" radius="md" mb="md">
              Subcon ini tidak aktif, jadi portofolionya belum bisa dipakai.
            </Alert>
          )}
          <Items items={data.items} editable={own && active} picked={picked} onPick={mode === 'vendor' ? (id, on) => setPicked(on ? [...picked, id] : picked.filter((x) => x !== id)) : null} onEdit={setItem} onDelete={(x) => setAsk({ kind: 'item', x })} />
        </>
      )}
      {tab === 'usulan' && own && (
        <>
          <Group position="apart" mb="md">
            <Text size="sm" color="dimmed">
              Usulan dikirim ke {data.subcon.vendorName}. Kursus yang terbit masuk ke Kursus Saya.
            </Text>
            <Button leftIcon={<IconPlus size={16} />} disabled={!active || data.subcon.vendorStatus !== 'ACTIVE'} onClick={() => setProposal({})}>
              Ajukan kursus baru
            </Button>
          </Group>
          {active && data.subcon.vendorStatus !== 'ACTIVE' && (
            <Alert color="orange" radius="md" mb="md">
              Vendor induk Anda sedang tidak aktif, jadi belum bisa menerima usulan.
            </Alert>
          )}
          <Proposals list={data.requests} focus={focus} onFix={setProposal} onCancel={(r) => setAsk({ kind: 'proposal', x: r })} />
        </>
      )}
      {item && <ItemModal item={item} onClose={() => setItem(null)} />}
      {proposal && <ProposalModal start={proposal} vendorName={data.subcon.vendorName} onClose={() => setProposal(null)} />}
      <Modal opened={!!ask} onClose={() => { setAsk(null); setReason(''); }} centered title={<Text weight={700}>{ask?.kind === 'item' ? 'Hapus kelas portofolio?' : 'Batalkan usulan?'}</Text>}>
        {ask?.kind === 'item' ? (
          <Text size="sm">
            <b>{ask.x.className}</b> akan dihapus dari portofolio. Pengajuan yang sudah dibuat Vendor dari kelas ini tidak berubah.
          </Text>
        ) : (
          <Textarea label={`Alasan membatalkan "${ask?.x.title}"`} withAsterisk description={`Minimal ${MIN_REASON} huruf, dikirim ke Vendor.`} minRows={3} value={reason} onChange={(e) => setReason(e.currentTarget.value)} data-autofocus />
        )}
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => { setAsk(null); setReason(''); }}>
            Kembali
          </Button>
          <Button
            color="red"
            loading={del.isLoading || cancel.isLoading}
            disabled={ask?.kind === 'proposal' && reason.trim().length < MIN_REASON}
            onClick={() => {
              const done = { onSuccess: () => { setAsk(null); setReason(''); } };
              if (ask.kind === 'item') del.mutate({ id: ask.x.id }, done);
              else cancel.mutate({ id: ask.x.id, reason }, done);
            }}
          >
            {ask?.kind === 'item' ? 'Hapus' : 'Batalkan usulan'}
          </Button>
        </Group>
      </Modal>
    </>
  );
}

export default function SubconPortfolio() {
  const { data, isLoading, error } = useSubconPortfolio();
  const [params, setParams] = useSearchParams();
  const tab = TABS.some(([k]) => k === params.get('tab')) ? params.get('tab') : 'kursus';
  if (isLoading) return <PageLoader />;
  if (error) return <EmptyState title="Portofolio tidak tersedia" body={error.userMessage || 'Muat ulang halaman.'} />;
  const classes = data.courses.reduce((n, c) => n + c.classes.length, 0);
  return (
    <>
      <PageHeader title="Portofolio" subtitle={`Rekam jejak kursus dan kelas ${data.subcon.name}, serta usulan kursus ke ${data.subcon.vendorName}`} />
      <SimpleGrid cols={3} spacing="md" mb="lg" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        <StatCard label="Kursus terbit" value={data.courses.length} foot={`${classes} kelas yang materinya Anda susun`} color="blue" icon={<IconBook size={20} />} onClick={() => setParams({ tab: 'kursus' })} />
        <StatCard label="Kelas portofolio" value={data.items.length} foot="Ditawarkan ke Vendor" color="teal" icon={<IconFolders size={20} />} onClick={() => setParams({ tab: 'kelas' })} />
        <StatCard label="Usulan berjalan" value={data.requests.filter((r) => ['SENT', 'DECLINED', 'DRAFTING', 'IN_REVIEW', 'REVISION'].includes(r.stage)).length} foot={`${data.requests.filter((r) => r.stage === 'FULFILLED').length} sudah terbit`} color="yellow" icon={<IconBulb size={20} />} onClick={() => setParams({ tab: 'usulan' })} />
      </SimpleGrid>
      <PortfolioView data={data} mode="subcon" tab={tab} onTab={(t) => setParams({ tab: t })} focus={params.get('usulan')} />
    </>
  );
}
