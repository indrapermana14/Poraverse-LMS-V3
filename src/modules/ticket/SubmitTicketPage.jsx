// Submit Ticket: buat tiket dan pantau tiket sendiri. Dipakai semua peran.
import { useState } from 'react';
import { Alert, Box, Button, Group, Modal, Rating, Select, SimpleGrid, Stack, Text, TextInput, Textarea, UnstyledButton } from '@mantine/core';
import { IconArrowLeft, IconSend, IconTicket } from '@tabler/icons-react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { useCreateTicket, useCurrentUser, useCourses, useMyTickets, useReopenTicket, useReplyMyTicket, useVerifyTicket } from '@/data/hooks';
import { DESC_LEN, OPEN_STATUS, TICKET_CATEGORIES, TICKET_MODULES, TITLE_LEN, ticketProblems } from '@/data/ticketData';
import { formatDateTime } from '@/data/format';
import { entityName } from '@/data/rules';
import { MIN_REASON } from '@/data/notify';
import { EmptyState, InfoRow, PageHeader, PageLoader, SegmentTabs, Surface } from '@/components/ui';
import { AttachButton, Conversation, EmailList, FileList, SlaBar, TicketProgress, TicketStatus } from './TicketBits';

const EMPTY = { category: '', module: null, courseId: null, title: '', desc: '', files: [] };
const SIDE = { display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 20, alignItems: 'start', '@media (max-width: 900px)': { gridTemplateColumns: 'minmax(0, 1fr)' } };

function Form({ onDone }) {
  const user = useCurrentUser();
  const { state } = useLocation();
  const courses = useCourses();
  const create = useCreateTicket();
  const [v, setV] = useState({ ...EMPTY, title: state?.title || '', category: state?.title ? 'QUESTION' : '' });
  const [show, setShow] = useState(false);
  const p = ticketProblems(v);
  const err = (k) => (show ? p[k] : null);
  const set = (x) => setV((o) => ({ ...o, ...x }));
  return (
    <Box sx={SIDE}>
      <Surface p="xl">
        <Stack spacing="lg">
          <Box>
            <Text weight={600} size="sm" mb={6}>
              Kategori <span style={{ color: '#e03131' }}>*</span>
            </Text>
            <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]} role="radiogroup" aria-label="Kategori">
              {Object.entries(TICKET_CATEGORIES).map(([key, c]) => (
                <UnstyledButton key={key} role="radio" aria-checked={v.category === key} onClick={() => set({ category: key })} p="sm" sx={{ border: `1px solid ${v.category === key ? '#0B5FA5' : '#CED4DA'}`, background: v.category === key ? '#EAF3FB' : '#fff', borderRadius: 10 }}>
                  <Text weight={700} size="sm">
                    {c.label}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {c.desc}
                  </Text>
                </UnstyledButton>
              ))}
            </SimpleGrid>
            {err('category') && <Text size="xs" color="red" mt={4}>{p.category}</Text>}
          </Box>
          <Select label="Modul" withAsterisk placeholder="Pilih modul" data={TICKET_MODULES} value={v.module} onChange={(module) => set({ module })} error={err('module')} />
          <Select label="Kursus terkait" description="Kosongkan bila tidak terkait kursus tertentu." placeholder="Opsional" searchable clearable nothingFound="Tidak ada" data={(courses.data || []).map((c) => ({ value: c.id, label: c.title }))} value={v.courseId} onChange={(courseId) => set({ courseId })} />
          <TextInput label="Judul" withAsterisk placeholder="Contoh: Kursus yang sudah selesai belum tercatat" description={`${TITLE_LEN[0]} sampai ${TITLE_LEN[1]} karakter`} inputWrapperOrder={['label', 'input', 'description', 'error']} maxLength={TITLE_LEN[1]} value={v.title} onChange={(e) => set({ title: e.currentTarget.value })} error={err('title')} />
          <Textarea label="Deskripsi" withAsterisk minRows={6} autosize placeholder="Ceritakan apa yang terjadi, kapan, dan seharusnya bagaimana." description={`Minimal ${DESC_LEN[0]} karakter · ${v.desc.length} / ${DESC_LEN[1].toLocaleString('id-ID')}`} inputWrapperOrder={['label', 'input', 'description', 'error']} maxLength={DESC_LEN[1]} value={v.desc} onChange={(e) => set({ desc: e.currentTarget.value })} error={err('desc')} />
          <Box>
            <Text weight={600} size="sm" mb={6}>
              Lampiran
            </Text>
            <AttachButton big files={v.files} onChange={(files) => set({ files })} />
          </Box>
          <Group position="right">
            <Button
              leftIcon={<IconSend size={16} />}
              loading={create.isLoading}
              onClick={() => {
                setShow(true);
                if (Object.keys(p).length) return;
                create.mutate({ values: v, page: state?.from || '' }, { onSuccess: (no) => onDone(no) });
              }}
            >
              Kirim Tiket
            </Button>
          </Group>
        </Stack>
      </Surface>
      <Surface>
        <Text weight={700} mb="sm">
          Identitas pelapor
        </Text>
        <Stack spacing="xs">
          <InfoRow label="Nama">{user.name}</InfoRow>
          <InfoRow label="NIPP/ID">{user.nipp}</InfoRow>
          <InfoRow label="Posisi">{user.title}</InfoRow>
          <InfoRow label="Unit/perusahaan">{user.org}</InfoRow>
          {user.entityId && <InfoRow label="Company">{entityName(user.entityId)}</InfoRow>}
        </Stack>
        <Text size="xs" color="dimmed" mt="md">
          Terisi otomatis dari akun Portaverse. Kabar tiket dikirim ke lonceng dan email akun Anda.
        </Text>
      </Surface>
    </Box>
  );
}

function Detail({ t, onBack }) {
  const reply = useReplyMyTicket();
  const verify = useVerifyTicket();
  const reopen = useReopenTicket();
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [rating, setRating] = useState(0);
  const [reason, setReason] = useState(null);
  return (
    <>
      <Button variant="subtle" px={0} mb="sm" leftIcon={<IconArrowLeft size={16} />} onClick={onBack}>
        Tiket Saya
      </Button>
      <Box sx={SIDE}>
        <Surface>
          <Group spacing="sm">
            <Text size="sm" weight={700} color="pelindo">
              {t.no}
            </Text>
            <TicketStatus status={t.status} />
          </Group>
          <Text weight={700} size="xl" mt={4}>
            {t.title}
          </Text>
          <Text size="xs" color="dimmed" mb="md">
            {TICKET_CATEGORIES[t.category].label} · {t.module}
          </Text>
          <Text size="sm" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {t.desc}
          </Text>
          <FileList files={t.files} />
          <Text weight={700} mt="lg" mb="xs">
            Percakapan
          </Text>
          <Conversation t={t} />
          {t.status === 'INFO' && (
            <Alert color="yellow" mt="md" radius="md">
              Admin membutuhkan info tambahan. Balas supaya tiket dilanjutkan.
            </Alert>
          )}
          {OPEN_STATUS.includes(t.status) && (
            <Box mt="md">
              <Textarea aria-label="Tulis balasan" placeholder="Tulis balasan" minRows={3} autosize value={text} onChange={(e) => setText(e.currentTarget.value)} />
              <Group position="apart" mt="sm" align="flex-start">
                <AttachButton files={files} onChange={setFiles} />
                <Button loading={reply.isLoading} disabled={!text.trim() && !files.length} onClick={() => reply.mutate({ id: t.id, text, files }, { onSuccess: () => { setText(''); setFiles([]); } })}>
                  Kirim balasan
                </Button>
              </Group>
            </Box>
          )}
          {t.status === 'DONE' && (
            <Box mt="md" p="md" sx={{ border: '1px solid #B5E3D3', borderRadius: 12 }}>
              <Text weight={700}>Apakah sudah selesai?</Text>
              <Text size="sm" color="dimmed">
                Beri nilai lalu verifikasi, atau buka kembali bila masih ada kendala. Tanpa tanggapan sampai {formatDateTime(t.verifyDue)}, tiket terverifikasi otomatis.
              </Text>
              <Group mt="sm" position="apart">
                <Rating value={rating} onChange={setRating} size="lg" getSymbolLabel={(n) => `Nilai ${n} dari 5`} />
                <Group spacing="sm">
                  <Button variant="default" onClick={() => setReason('')}>
                    Buka kembali
                  </Button>
                  <Button disabled={!rating} loading={verify.isLoading} onClick={() => verify.mutate({ id: t.id, rating })}>
                    Verifikasi selesai
                  </Button>
                </Group>
              </Group>
            </Box>
          )}
        </Surface>
        <Surface>
          <Text weight={700} mb="sm">
            Progres
          </Text>
          <TicketProgress t={t} />
          {OPEN_STATUS.includes(t.status) && (
            <Box mt="lg">
              <Text size="sm" weight={600} mb={4}>
                Target selesai {formatDateTime(t.sla.due)}
              </Text>
              <SlaBar t={t} />
              <Text size="xs" color="dimmed">
                Dihitung jam kerja, Senin–Jumat 09.00–17.00.
              </Text>
            </Box>
          )}
          <Stack spacing="xs" mt="lg">
            <InfoRow label="PIC">{t.pic?.name || 'Belum ada'}</InfoRow>
            {t.rating && <InfoRow label="Nilai Anda">{t.rating} dari 5</InfoRow>}
          </Stack>
          <Text weight={700} mt="lg" mb="xs">
            Email untuk Anda ({(t.emails || []).length})
          </Text>
          <EmailList emails={t.emails} />
        </Surface>
      </Box>
      <Modal opened={reason !== null} onClose={() => setReason(null)} centered title={<Text weight={700}>Buka kembali tiket</Text>}>
        <Textarea label="Apa yang belum selesai?" withAsterisk description={`Minimal ${MIN_REASON} huruf`} minRows={3} value={reason || ''} onChange={(e) => setReason(e.currentTarget.value)} data-autofocus />
        <Group position="right" mt="md">
          <Button variant="default" onClick={() => setReason(null)}>
            Batal
          </Button>
          <Button disabled={(reason || '').trim().length < MIN_REASON} loading={reopen.isLoading} onClick={() => reopen.mutate({ id: t.id, reason }, { onSuccess: () => setReason(null) })}>
            Buka kembali
          </Button>
        </Group>
      </Modal>
    </>
  );
}

export default function SubmitTicketPage() {
  const { data, isLoading } = useMyTickets();
  const [params, setParams] = useSearchParams();
  const id = params.get('id');
  const tab = id || params.get('tab') === 'saya' ? 'saya' : 'buat';
  const list = data || [];
  const t = list.find((x) => x.id === id);
  return (
    <>
      <PageHeader title="Submit Ticket" subtitle="Sampaikan pertanyaan, kendala aplikasi, atau data LMS yang tidak sesuai. Setiap tiket punya nomor yang bisa Anda pantau." />
      <Box mb="lg">
        <SegmentTabs value={tab} onChange={(v) => setParams(v === 'saya' ? { tab: 'saya' } : {})} items={[{ value: 'buat', label: 'Buat Tiket' }, { value: 'saya', label: 'Tiket Saya', count: list.length }]} />
      </Box>
      {tab === 'buat' && <Form onDone={(no) => setParams({ id: no })} />}
      {tab === 'saya' && isLoading && <PageLoader />}
      {tab === 'saya' && t && <Detail key={t.id} t={t} onBack={() => setParams({ tab: 'saya' })} />}
      {tab === 'saya' && !t && !isLoading && (
        <Surface p={0}>
          {id && <Alert color="orange" m="md">Tiket {id} tidak ditemukan di akun ini.</Alert>}
          {list.map((x) => (
            <UnstyledButton key={x.id} onClick={() => setParams({ id: x.id })} p="md" sx={{ display: 'block', width: '100%', borderBottom: '1px solid #E4E8EE', '&:hover': { background: '#F8FAFC' } }}>
              <Group position="apart" noWrap align="flex-start">
                <Box sx={{ minWidth: 0 }}>
                  <Text size="xs" weight={700} color="pelindo">
                    {x.no}
                  </Text>
                  <Text weight={600} lineClamp={2}>
                    {x.title}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {TICKET_CATEGORIES[x.category].label} · {x.module} · {formatDateTime(x.createdAt)}
                  </Text>
                </Box>
                <TicketStatus status={x.status} />
              </Group>
            </UnstyledButton>
          ))}
          {!list.length && <EmptyState icon={<IconTicket size={26} />} title="Belum ada tiket" body="Tiket yang Anda kirim tampil di sini." />}
        </Surface>
      )}
    </>
  );
}
