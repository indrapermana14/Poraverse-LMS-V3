// Form pengajuan Subcon: kursus baru (data inti + minimal satu kelas) atau kelas
// baru untuk kursus terbit milik Subcon. Draft tersimpan otomatis; hanya bisa
// diubah saat Draft atau Perlu perbaikan.
import { useEffect, useRef, useState } from 'react';
import { ActionIcon, Alert, Badge, Box, Button, Group, NumberInput, Select, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconArrowLeft, IconPhoto, IconPlus, IconSend, IconTrash } from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSaveSubconRequest, useSubconPortfolio } from '@/data/hooks';
import { PORTFOLIO_LIMIT, SUBCON_KIND, subconRequestProblems } from '@/data/subconApi';
import { COURSE_RUMPUN_OPTIONS } from '@/data/orgData';
import { uid } from '@/data/db';
import { putVideo } from '@/data/videoStore';
import { formatDateTime, rupiah } from '@/data/format';
import BlobImage from '@/components/BlobImage';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { EMPTY_CLASS } from './SubconPortfolio';

const fromRequest = (r) => ({
  kind: r.kind || 'COURSE',
  courseId: r.courseId || null,
  title: r.title || '',
  category: r.category || null,
  description: r.description || '',
  objective: r.objective || '',
  classes: (r.subconClasses || []).map((x) => ({ ...x, key: x.id || uid('pf') })),
});

function ClassCard({ index, value, err, readOnly, onChange, onRemove }) {
  const input = useRef(null);
  const set = (x) => onChange({ ...value, ...x });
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
    <Box p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12, background: '#fff' }}>
      <Group position="apart" mb="sm">
        <Text weight={700}>Kelas {index + 1}</Text>
        {!readOnly && (
          <ActionIcon color="red" aria-label={`Hapus kelas ${index + 1}`} onClick={onRemove}>
            <IconTrash size={16} />
          </ActionIcon>
        )}
      </Group>
      <Stack spacing="sm">
        <TextInput label="Nama kelas" withAsterisk placeholder="mis. Kelas praktik — Tanjung Perak" maxLength={PORTFOLIO_LIMIT.name[1]} value={value.className} onChange={(e) => set({ className: e.currentTarget.value })} error={err.className} readOnly={readOnly} />
        <Box>
          <Text size="sm" weight={500}>
            Gambar kelas
          </Text>
          <Text size="xs" color="dimmed" mb={4}>
            Opsional. PNG, JPG, atau WEBP, maks. 2 MB. Disarankan 1600 × 800 piksel.
          </Text>
          <input ref={input} type="file" hidden accept="image/png,image/jpeg,image/webp" onChange={(e) => { pick(e.target.files[0]); e.target.value = ''; }} />
          {!readOnly && (
            <Group spacing="xs">
              <Button size="xs" variant="default" leftIcon={<IconPhoto size={14} />} onClick={() => input.current.click()}>
                {value.image ? 'Ganti gambar' : 'Pilih gambar'}
              </Button>
              {value.image && (
                <Button size="xs" variant="subtle" color="red" onClick={() => set({ image: null })}>
                  Hapus gambar
                </Button>
              )}
            </Group>
          )}
          {value.image && (
            <Box mt="xs" sx={{ maxWidth: 320 }}>
              <BlobImage id={value.image.id} alt={`Gambar ${value.className}`} />
            </Box>
          )}
        </Box>
        <Textarea label="Deskripsi kelas" withAsterisk description="Minimal 20 karakter." autosize minRows={3} maxLength={PORTFOLIO_LIMIT.description[1]} value={value.description} onChange={(e) => set({ description: e.currentTarget.value })} error={err.description} readOnly={readOnly} />
        <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <Textarea label="Keterangan spesifik kelas" autosize minRows={2} maxLength={PORTFOLIO_LIMIT.text} value={value.info} onChange={(e) => set({ info: e.currentTarget.value })} error={err.info} readOnly={readOnly} />
          <Textarea label="Tujuan spesifik kelas" autosize minRows={2} maxLength={PORTFOLIO_LIMIT.text} value={value.goal} onChange={(e) => set({ goal: e.currentTarget.value })} error={err.goal} readOnly={readOnly} />
        </SimpleGrid>
        <NumberInput
          label="Harga Subcon (Rp)"
          withAsterisk
          description="Per kelas, yang Anda tagihkan ke Vendor. Harga Vendor dan katalog dilengkapi Vendor."
          min={0}
          max={PORTFOLIO_LIMIT.price}
          step={50000}
          hideControls
          parser={(x) => x.replace(/\D/g, '')}
          formatter={(x) => (x ? Number(x).toLocaleString('id-ID') : '')}
          value={value.price === '' || value.price === null ? undefined : Number(value.price)}
          onChange={(n) => set({ price: n ?? '' })}
          error={err.price}
          readOnly={readOnly}
          sx={{ maxWidth: 320 }}
        />
      </Stack>
    </Box>
  );
}

export default function SubconRequestForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, isFetching, error } = useSubconPortfolio();
  const save = useSaveSubconRequest();
  const r = data?.requests.find((x) => x.id === id);
  const [v, setV] = useState(null);
  const [show, setShow] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const first = useRef(true);
  useEffect(() => {
    if (r && !v) setV(fromRequest(r));
  }, [r, v]);
  const editable = r && ['DRAFT', 'DECLINED'].includes(r.stage) && data.subcon.status === 'ACTIVE';
  // Simpan otomatis 800 ms setelah berhenti mengetik.
  useEffect(() => {
    if (!v || !editable) return undefined;
    if (first.current) {
      first.current = false;
      return undefined;
    }
    const t = setTimeout(() => save.mutate({ id, values: v, silent: true }, { onSuccess: () => setSavedAt(new Date().toISOString()) }), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v]);

  if (isLoading || (r && !v) || (!r && isFetching)) return <PageLoader />;
  if (error || !r) return <EmptyState title="Pengajuan tidak ditemukan" body={error?.userMessage || 'Pengajuan mungkin sudah dihapus.'} />;

  const p = subconRequestProblems(v);
  const ce = show ? p.course : {};
  const set = (x) => setV((o) => ({ ...o, ...x }));
  const setClass = (i, next) => setV((o) => ({ ...o, classes: o.classes.map((c, j) => (j === i ? next : c)) }));
  const eligible = data.courses.filter((c) => c.vendorId === data.subcon.vendorId);
  const course = v.kind === 'CLASS' ? eligible.find((c) => c.id === v.courseId) : null;
  const back = () => navigate(`/subcon/portofolio?tab=pengajuan&pengajuan=${id}`);
  const submit = () => {
    setShow(true);
    if (p.count) {
      showNotification({ color: 'red', title: 'Belum bisa diajukan', message: p.noClass ? 'Tambahkan minimal satu kelas.' : `Masih ada ${p.count} isian yang perlu dilengkapi.` });
      return;
    }
    save.mutate({ id, values: v, submit: true }, { onSuccess: back });
  };

  return (
    <Box pb={96}>
      <Button variant="subtle" size="xs" leftIcon={<IconArrowLeft size={14} />} mb="xs" onClick={back}>
        Kembali ke Pengajuan
      </Button>
      <PageHeader
        title={v.kind === 'CLASS' ? 'Ajukan kelas baru' : 'Ajukan kursus baru'}
        subtitle={v.kind === 'CLASS' ? 'Kelas tambahan untuk kursus terbit milik Anda. Data kursus tidak perlu diisi ulang.' : 'Data inti kursus dan minimal satu kelas. Harga Vendor, jadwal, dan pembayaran dilengkapi Vendor.'}
        actions={
          <Group spacing={6}>
            <Badge color={v.kind === 'CLASS' ? 'violet' : 'pelindo'} variant="outline" radius="sm" sx={{ textTransform: 'none' }}>
              {SUBCON_KIND[v.kind]}
            </Badge>
            <Badge color={r.stageInfo.color} variant="light" sx={{ textTransform: 'none' }}>
              {r.stageInfo.label}
            </Badge>
          </Group>
        }
      />
      {r.stage === 'DECLINED' && r.declineReason && (
        <Alert color="orange" radius="md" mb="md" title="Dikembalikan Vendor untuk diperbaiki">
          {r.declineReason}
        </Alert>
      )}
      {r.rejectReason && (
        <Alert color="red" radius="md" mb="md" title="Alasan penolakan Admin Corpu">
          {r.rejectReason}
        </Alert>
      )}
      {!editable && (
        <Alert color="blue" radius="md" mb="md">
          Menunggu {r.stageInfo.waiting}. {r.stageInfo.next} Isian hanya bisa dilihat.
        </Alert>
      )}
      <Surface mb="md">
        <Text weight={700} size="lg" mb="sm">
          Kursus
        </Text>
        {v.kind === 'CLASS' ? (
          <Stack spacing="sm">
            <Select label="Kursus terbit" withAsterisk searchable placeholder="Pilih kursus" data={eligible.map((c) => ({ value: c.id, label: c.title }))} value={v.courseId} onChange={(courseId) => set({ courseId })} error={ce.courseId} readOnly={!editable} withinPortal nothingFound="Belum ada kursus terbit milik Anda" />
            {course && (
              <Box p="sm" sx={{ background: '#F7FBFE', borderRadius: 10, border: '1px solid #DCEBF7' }}>
                <Text size="sm" weight={600}>
                  {course.title}
                </Text>
                <Text size="xs" color="dimmed">
                  {course.category} · {course.organizer} · {course.entityName} · {course.classes.length} kelas yang materinya Anda susun
                </Text>
                <Text size="xs" color="dimmed" mt={4}>
                  Deskripsi, rumpun, dan tujuan kursus diwariskan. Isian kelas lain mengikuti kelas terakhir kursus ini.
                </Text>
              </Box>
            )}
          </Stack>
        ) : (
          <Stack spacing="sm">
            <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <TextInput label="Judul kursus" withAsterisk maxLength={150} value={v.title} onChange={(e) => set({ title: e.currentTarget.value })} error={ce.title} readOnly={!editable} />
              <Select label="Rumpun jabatan" withAsterisk searchable placeholder="Pilih rumpun" data={COURSE_RUMPUN_OPTIONS} value={v.category} onChange={(category) => set({ category })} error={ce.category} readOnly={!editable} withinPortal />
            </SimpleGrid>
            <Textarea label="Deskripsi kursus" withAsterisk description="Minimal 20 karakter. Tampil di halaman detail kursus." autosize minRows={3} value={v.description} onChange={(e) => set({ description: e.currentTarget.value })} error={ce.description} readOnly={!editable} />
            <Textarea label="Tujuan kursus" withAsterisk autosize minRows={2} value={v.objective} onChange={(e) => set({ objective: e.currentTarget.value })} error={ce.objective} readOnly={!editable} />
          </Stack>
        )}
      </Surface>
      <Surface>
        <Group position="apart" mb="sm">
          <Box>
            <Text weight={700} size="lg">
              Kelas ({v.classes.length})
            </Text>
            <Text size="xs" color="dimmed">
              Minimal satu kelas. Setiap kelas menjadi satu batch di pengajuan Vendor, dengan Anda sebagai penyusun materi.
            </Text>
          </Box>
          {editable && (
            <Button variant="light" size="xs" leftIcon={<IconPlus size={14} />} onClick={() => { const k = uid('pf'); set({ classes: [...v.classes, { ...EMPTY_CLASS, id: k, key: k }] }); }}>
              Tambah kelas
            </Button>
          )}
        </Group>
        {show && p.noClass && (
          <Alert color="red" radius="md" mb="sm">
            Tambahkan minimal satu kelas.
          </Alert>
        )}
        <Stack spacing="md">
          {v.classes.map((c, i) => (
            <ClassCard key={c.key} index={i} value={c} err={show ? p.classes[i] || {} : {}} readOnly={!editable} onChange={(next) => setClass(i, next)} onRemove={() => set({ classes: v.classes.filter((_, j) => j !== i) })} />
          ))}
        </Stack>
        {!!v.classes.length && (
          <Text size="xs" color="dimmed" mt="sm">
            Total Harga Subcon: {rupiah(v.classes.reduce((n, c) => n + (Number(c.price) || 0), 0))}
          </Text>
        )}
      </Surface>
      {editable && (
        <Surface p="md" sx={{ position: 'sticky', bottom: 16, zIndex: 10, marginTop: 16, boxShadow: '0 -4px 18px rgba(16,24,40,0.08)' }}>
          <Group position="apart">
            <Box>
              <Text size="sm" weight={600} color={p.count ? 'orange.8' : 'teal.8'}>
                {p.count ? `${p.count} isian wajib belum lengkap` : 'Semua isian wajib lengkap'}
              </Text>
              <Text size="xs" color="dimmed">
                {data.subcon.vendorStatus !== 'ACTIVE' ? 'Vendor induk sedang tidak aktif, jadi belum bisa diajukan. Draft tetap tersimpan otomatis.' : save.isLoading && !save.variables?.submit ? 'Menyimpan…' : savedAt ? `Tersimpan otomatis ${formatDateTime(savedAt)}` : 'Draft tersimpan otomatis'}
              </Text>
            </Box>
            <Button leftIcon={<IconSend size={16} />} loading={save.isLoading && save.variables?.submit} disabled={data.subcon.vendorStatus !== 'ACTIVE'} onClick={submit}>
              {r.stage === 'DECLINED' ? 'Ajukan lagi ke Vendor' : `Ajukan ke ${data.subcon.vendorName}`}
            </Button>
          </Group>
        </Surface>
      )}
    </Box>
  );
}
