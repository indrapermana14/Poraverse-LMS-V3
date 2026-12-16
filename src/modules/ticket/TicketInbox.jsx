// Kelola Tiket: daftar di kiri, percakapan di tengah, data penanganan di kanan.
import { useEffect, useState } from 'react';
import { ActionIcon, Alert, Badge, Box, Button, CopyButton, Group, Modal, NumberInput, Popover, Select, Stack, Switch, Tabs, Text, TextInput, Textarea, Tooltip, UnstyledButton } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconArrowLeft, IconCheck, IconChartBar, IconCircleX, IconClock, IconCopy, IconDownload, IconFilter, IconInbox, IconMessageQuestion, IconPlayerPlay, IconPlus, IconQuestionMark, IconSearch } from '@tabler/icons-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAnswerTicket, useCurrentUser, useMoveTicket, usePatchTicket, useSaveTicketSla, useTickets } from '@/data/hooks';
import { canPic, nextStatus, ticketStatusLabel } from '@/data/ticketApi';
import { OPEN_STATUS, PRIORITIES, TICKET_CATEGORIES, TICKET_MODULES, TICKET_STATUS, TICKET_TABS } from '@/data/ticketData';
import { formatDateTime } from '@/data/format';
import { entityName, isPusatRole } from '@/data/rules';
import { MIN_REASON } from '@/data/notify';
import { downloadExcel } from '@/components/download';
import { EmptyState, InfoRow, PageLoader, Surface } from '@/components/ui';
import { AttachButton, Conversation, EmailList, FileList, SlaBar, TicketProgress, TicketStatus, slaText } from './TicketBits';

const ACTION = {
  PROCESS: { label: 'Diproses', color: 'orange', icon: IconPlayerPlay },
  INFO: { label: 'Butuh Info', color: 'yellow', icon: IconQuestionMark, title: 'Minta info ke pelapor', field: 'Info yang dibutuhkan' },
  DONE: { label: 'Selesai', color: 'teal', icon: IconCheck, title: 'Tandai selesai', field: 'Jawaban atau penyelesaian' },
  CANCELLED: { label: 'Batalkan', color: 'red', icon: IconCircleX, title: 'Batalkan tiket', field: 'Alasan' },
};
const opts = (o) => Object.entries(o).map(([value, x]) => ({ value, label: x.label || x }));
const Stat = ({ n, label, color }) => (
  <Text size="sm" color="dimmed">
    <Text span weight={800} size="xl" sx={{ color: color || '#101828' }}>
      {n}
    </Text>{' '}
    {label}
  </Text>
);

function SlaModal({ sla, onClose }) {
  const save = useSaveTicketSla();
  const [v, setV] = useState(sla);
  return (
    <Modal opened onClose={onClose} centered title={<Text weight={700}>Atur SLA penyelesaian</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Hari kerja Senin–Jumat, 09.00–17.00. Prioritas yang belum diisi memakai Sedang. Berlaku juga untuk tiket yang sudah ada.
      </Text>
      <Stack spacing="sm">
        {opts(PRIORITIES).map((p) => (
          <NumberInput key={p.value} label={`Prioritas ${p.label} (hari kerja)`} min={1} max={30} value={v[p.value]} onChange={(n) => setV({ ...v, [p.value]: n })} />
        ))}
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button loading={save.isLoading} onClick={() => save.mutate({ sla: v }, { onSuccess: onClose })}>
          Simpan
        </Button>
      </Group>
    </Modal>
  );
}

function Detail({ t, pics, onBack, onFaq }) {
  const move = useMoveTicket();
  const answer = useAnswerTicket();
  const patch = usePatchTicket();
  const [text, setText] = useState('');
  const [files, setFiles] = useState([]);
  const [act, setAct] = useState(null);
  const [msg, setMsg] = useState('');
  const closed = ['VERIFIED', 'CANCELLED'].includes(t.status);
  const send = (internal) => answer.mutate({ id: t.id, text, files, internal }, { onSuccess: () => { setText(''); setFiles([]); } });
  const save = (p) => patch.mutate({ id: t.id, patch: p });
  const empty = !text.trim() && !files.length;
  return (
    <Box sx={{ minWidth: 0, flex: 1, flexGrow: '1 !important' }}>
      <Box p="md" sx={{ borderBottom: '1px solid #E4E8EE' }}>
        {onBack && (
          <Button variant="subtle" size="xs" px={0} leftIcon={<IconArrowLeft size={14} />} onClick={onBack}>
            Daftar tiket
          </Button>
        )}
        <Group position="apart" align="flex-start">
          <Box sx={{ minWidth: 0, flex: '1 1 260px' }}>
            <Group spacing="xs">
              <Text size="sm" weight={700} color="pelindo">
                {t.no}
              </Text>
              <TicketStatus status={t.status} />
              <CopyButton value={t.no}>
                {({ copied, copy }) => (
                  <Tooltip label={copied ? 'Disalin' : 'Salin nomor'}>
                    <ActionIcon size="sm" aria-label="Salin nomor tiket" onClick={copy}>
                      {copied ? <IconCheck size={14} /> : <IconCopy size={14} />}
                    </ActionIcon>
                  </Tooltip>
                )}
              </CopyButton>
            </Group>
            <Text weight={700} size="lg" sx={{ overflowWrap: 'anywhere' }}>
              {t.title}
            </Text>
          </Box>
          <Group spacing="xs">
            {nextStatus(t.status).map((s) => {
              const a = ACTION[s];
              return (
                <Button key={s} size="xs" color={a.color} variant={['PROCESS', 'DONE'].includes(s) ? 'filled' : 'light'} leftIcon={<a.icon size={14} />} loading={move.isLoading} onClick={() => (a.field ? (setMsg(''), setAct(s)) : move.mutate({ id: t.id, status: s }))}>
                  {a.label}
                </Button>
              );
            })}
            {onFaq && (
              <Button size="xs" variant="default" leftIcon={<IconMessageQuestion size={14} />} onClick={() => onFaq(t)}>
                Jadikan tanya jawab
              </Button>
            )}
          </Group>
        </Group>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 280px', '@media (max-width: 1200px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Box p="md">
          <Text size="xs" color="dimmed" mb="xs">
            {TICKET_CATEGORIES[t.category].label} · {t.module}
            {t.courseTitle ? ` · ${t.courseTitle}` : ''}
            {t.page ? ` · dari halaman ${t.page}` : ''}
          </Text>
          <Text size="sm" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
            {t.desc}
          </Text>
          <FileList files={t.files} />
          <Tabs defaultValue="chat" mt="lg">
            <Tabs.List>
              <Tabs.Tab value="chat">Percakapan ({t.messages.length})</Tabs.Tab>
              <Tabs.Tab value="email">Email ({(t.emails || []).length})</Tabs.Tab>
            </Tabs.List>
            <Tabs.Panel value="chat" pt="md">
              <Conversation t={t} />
            </Tabs.Panel>
            <Tabs.Panel value="email" pt="md">
              <EmailList emails={t.emails} />
            </Tabs.Panel>
          </Tabs>
          {closed ? (
            <Text size="sm" color="dimmed" mt="md">
              Tiket sudah ditutup.{t.rating ? ` Nilai pelapor ${t.rating} dari 5.` : ''}
            </Text>
          ) : (
            <Box mt="lg">
              <Textarea aria-label="Tulis balasan atau catatan" placeholder="Tulis balasan ke pelapor, atau catatan internal untuk sesama admin" minRows={3} autosize value={text} onChange={(e) => setText(e.currentTarget.value)} />
              <Group position="apart" mt="sm" align="flex-start">
                <AttachButton files={files} onChange={setFiles} />
                <Group spacing="sm">
                  <Button size="sm" variant="default" disabled={empty} loading={answer.isLoading} onClick={() => send(true)}>
                    Catatan Internal
                  </Button>
                  <Button size="sm" disabled={empty} loading={answer.isLoading} onClick={() => send(false)}>
                    Balas ke Pelapor
                  </Button>
                </Group>
              </Group>
            </Box>
          )}
        </Box>
        <Stack p="md" spacing="md" sx={{ background: '#F8FAFC', borderLeft: '1px solid #E4E8EE' }}>
          <Box p="md" sx={{ background: '#fff', border: '1px solid #E4E8EE', borderRadius: 12 }}>
            <Text weight={700}>{t.reporter.name}</Text>
            <Text size="xs" color="dimmed" mb="sm">
              {t.reporter.nipp}
            </Text>
            <Stack spacing={6}>
              <InfoRow label="Posisi">{t.reporter.title}</InfoRow>
              <InfoRow label="Unit/perusahaan">{t.reporter.org}</InfoRow>
              <InfoRow label="Company">{entityName(t.reporter.entityId)}</InfoRow>
            </Stack>
          </Box>
          <Box>
            <Text weight={700} size="sm" mb="xs">
              Progres
            </Text>
            <TicketProgress t={t} />
          </Box>
          {OPEN_STATUS.includes(t.status) && (
            <Box>
              <SlaBar t={t} />
              <Text size="xs" color="dimmed">
                Tenggat {formatDateTime(t.sla.due)} · jam kerja · prioritas {t.priority ? PRIORITIES[t.priority] : 'belum diisi (Sedang)'}
              </Text>
            </Box>
          )}
          <Select label="Prioritas" placeholder="Belum diisi" clearable disabled={closed} data={opts(PRIORITIES)} value={t.priority} onChange={(priority) => save({ priority })} withinPortal />
          <Select label="PIC" placeholder="Belum ada" clearable disabled={closed} data={pics.filter((p) => canPic(p.id, t)).map((p) => ({ value: p.id, label: `${p.name} (${p.title})` }))} value={t.pic?.id || null} onChange={(picId) => save({ picId })} withinPortal />
          <Select label="Kategori" disabled={closed} data={opts(TICKET_CATEGORIES)} value={t.category} onChange={(category) => save({ category })} withinPortal />
          <Select label="Modul" disabled={closed} data={TICKET_MODULES} value={t.module} onChange={(module) => save({ module })} withinPortal />
        </Stack>
      </Box>
      {act && (
        <Modal opened onClose={() => setAct(null)} centered title={<Text weight={700}>{ACTION[act].title}</Text>}>
          <Textarea data-autofocus label={ACTION[act].field} withAsterisk description={`Minimal ${MIN_REASON} huruf, dikirim ke pelapor.`} minRows={4} autosize value={msg} onChange={(e) => setMsg(e.currentTarget.value)} />
          <Group position="right" mt="md">
            <Button variant="default" onClick={() => setAct(null)}>
              Kembali
            </Button>
            <Button color={ACTION[act].color} disabled={msg.trim().length < MIN_REASON} loading={move.isLoading} onClick={() => move.mutate({ id: t.id, status: act, text: msg }, { onSuccess: () => setAct(null) })}>
              {ACTION[act].label}
            </Button>
          </Group>
        </Modal>
      )}
    </Box>
  );
}

const NO_FILTER = { module: null, category: null, priority: null, company: null, late: false };
export default function TicketInbox({ onFaq }) {
  const user = useCurrentUser();
  const narrow = useMediaQuery('(max-width: 1000px)');
  const { data, isLoading } = useTickets();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [mine, setMine] = useState(false);
  const [f, setF] = useState(NO_FILTER);
  const [sla, setSla] = useState(false);
  const all = data?.list || [];
  const id = params.get('id');
  const linked = all.find((t) => t.id === id);
  // Tautan dari notifikasi membuka tab yang memuat tiketnya.
  const tab = params.get('status') || (linked ? TICKET_TABS.find(([, , s]) => s.includes(linked.status))[0] : 'backlog');
  const go = (next) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p, { replace: true });
  };
  const inTab = (key) => all.filter((t) => TICKET_TABS.find(([k]) => k === key)[2].includes(t.status));
  const list = inTab(tab).filter((t) => (!q || `${t.no} ${t.reporter.nipp} ${t.reporter.name} ${t.title}`.toLowerCase().includes(q.toLowerCase())) && (!mine || t.pic?.id === user.id) && (!f.module || t.module === f.module) && (!f.category || t.category === f.category) && (!f.priority || (t.priority || 'NONE') === f.priority) && (!f.company || t.reporter.entityId === f.company) && (!f.late || (OPEN_STATUS.includes(t.status) && t.sla.late)));
  // Tiket yang baru pindah status tetap terbuka walau sudah keluar dari tab ini.
  const missing = !!id && !linked;
  const current = linked || (narrow || missing ? null : list[0]);
  useEffect(() => {
    if (!narrow && !id && list[0]) go({ id: list[0].id });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrow, id, list[0]?.id]);
  if (isLoading) return <PageLoader />;
  const open = all.filter((t) => OPEN_STATUS.includes(t.status));
  const active = Object.values(f).filter(Boolean).length;
  const companies = [...new Set(all.map((t) => t.reporter.entityId))];
  const csv = () =>
    downloadExcel(
      ['Nomor', 'Status', 'Kategori', 'Modul', 'Judul', 'Deskripsi', 'Pelapor', 'NIPP/ID', 'Unit/perusahaan', 'Company', 'Prioritas', 'PIC', 'Dibuat', 'Tenggat', 'SLA', 'Selesai', 'Nilai'],
      list.map((t) => [t.no, ticketStatusLabel(t.status), TICKET_CATEGORIES[t.category].label, t.module, t.title, t.desc, t.reporter.name, t.reporter.nipp, t.reporter.org, entityName(t.reporter.entityId), PRIORITIES[t.priority] || '-', t.pic?.name || '-', formatDateTime(t.createdAt), formatDateTime(t.sla.due), OPEN_STATUS.includes(t.status) ? slaText(t) : t.sla.late ? 'Lewat SLA' : 'Sesuai SLA', t.doneAt ? formatDateTime(t.doneAt) : '-', t.rating || '-']),
      'Tiket bantuan LMS',
    );
  return (
    <Surface p={0} sx={{ overflow: 'hidden' }}>
      <Group position="apart" p="md" sx={{ borderBottom: '1px solid #E4E8EE' }}>
        <Group spacing="lg">
          <Badge size="lg" variant="light" sx={{ textTransform: 'none' }}>
            {isPusatRole(user.role) ? 'Semua company' : entityName(user.entityId)}
          </Badge>
          <Stat n={inTab('backlog').length} label="Diajukan" />
          <Stat n={open.filter((t) => t.sla.late).length} label="Lewat SLA" color="#C92A2A" />
          <Stat n={open.filter((t) => t.sla.near).length} label="Hampir lewat" color="#B26A00" />
          <Stat n={open.filter((t) => t.status === 'INFO').length} label="Butuh Info" />
        </Group>
        <Group spacing="sm">
          {isPusatRole(user.role) && (
            <Button variant="default" size="sm" leftIcon={<IconClock size={16} />} onClick={() => setSla(true)}>
              Atur SLA
            </Button>
          )}
          <Button variant="default" size="sm" leftIcon={<IconChartBar size={16} />} component={Link} to="/crpu/dashboard-tiket">
            Dashboard
          </Button>
          <Button variant="default" size="sm" leftIcon={<IconDownload size={16} />} disabled={!list.length} onClick={csv}>
            Unduh Excel
          </Button>
          <Button size="sm" leftIcon={<IconPlus size={16} />} component={Link} to="/crpu/tiket">
            Buat Tiket
          </Button>
        </Group>
      </Group>
      <Box sx={{ display: 'flex', alignItems: 'stretch' }}>
        {(!narrow || !current) && (
          <Box sx={{ width: narrow ? '100%' : 400, flexShrink: 0, borderRight: narrow ? 0 : '1px solid #E4E8EE' }}>
            {missing && narrow && <Alert color="orange" m="md">Tiket {id} tidak ditemukan atau di luar cakupan Anda.</Alert>}
            <Group spacing={6} p="md" pb="xs" role="tablist" aria-label="Status tiket">
              {TICKET_TABS.map(([key, label, s]) => (
                <UnstyledButton key={key} role="tab" aria-selected={tab === key} onClick={() => go({ status: key, id: null })} sx={{ padding: '4px 10px', borderRadius: 99, border: '1px solid #E4E8EE', background: tab === key ? '#101828' : '#fff', color: tab === key ? '#fff' : '#344054', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {key !== 'all' && <Box sx={{ width: 8, height: 8, borderRadius: 8, background: TICKET_STATUS[s[0]].dot }} />}
                  <Text size="xs" weight={600}>
                    {label} {inTab(key).length}
                  </Text>
                </UnstyledButton>
              ))}
            </Group>
            <Group p="md" pt={6} spacing="xs" noWrap sx={{ borderBottom: '1px solid #E4E8EE' }}>
              <TextInput icon={<IconSearch size={14} />} size="xs" placeholder="Nomor, NIPP, nama, judul" aria-label="Cari tiket" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flexGrow: '1 !important' }} />
              <Button size="xs" px={8} variant={mine ? 'light' : 'default'} aria-pressed={mine} onClick={() => setMine(!mine)}>
                PIC: saya
              </Button>
              <Popover width={260} position="bottom-end" shadow="md" withinPortal>
                <Popover.Target>
                  <Button size="xs" px={8} variant={active ? 'light' : 'default'} leftIcon={<IconFilter size={14} />}>
                    Filter{active ? ` (${active})` : ''}
                  </Button>
                </Popover.Target>
                <Popover.Dropdown>
                  <Stack spacing="xs">
                    <Select size="xs" label="Modul" clearable placeholder="Semua" data={TICKET_MODULES} value={f.module} onChange={(module) => setF({ ...f, module })} />
                    <Select size="xs" label="Kategori" clearable placeholder="Semua" data={opts(TICKET_CATEGORIES)} value={f.category} onChange={(category) => setF({ ...f, category })} />
                    <Select size="xs" label="Prioritas" clearable placeholder="Semua" data={[...opts(PRIORITIES), { value: 'NONE', label: 'Belum diisi' }]} value={f.priority} onChange={(priority) => setF({ ...f, priority })} />
                    <Select size="xs" label="Company" clearable placeholder="Semua" data={companies.map((c) => ({ value: c, label: entityName(c) }))} value={f.company} onChange={(company) => setF({ ...f, company })} />
                    <Switch size="xs" label="Hanya yang lewat SLA" checked={f.late} onChange={(e) => setF({ ...f, late: e.currentTarget.checked })} />
                    <Button size="xs" variant="subtle" disabled={!active} onClick={() => setF(NO_FILTER)}>
                      Hapus filter
                    </Button>
                  </Stack>
                </Popover.Dropdown>
              </Popover>
            </Group>
            <Box sx={{ maxHeight: narrow ? undefined : 900, overflowY: 'auto' }}>
              {list.map((t) => (
                <UnstyledButton key={t.id} aria-current={t.id === current?.id ? 'true' : undefined} onClick={() => go({ id: t.id, status: tab })} p="md" sx={{ display: 'block', width: '100%', borderBottom: '1px solid #E4E8EE', background: t.id === current?.id ? '#EAF3FB' : undefined, '&:hover': { background: t.id === current?.id ? undefined : '#F8FAFC' } }}>
                  <Group noWrap spacing="sm" align="flex-start" position="apart">
                    <Box sx={{ minWidth: 0 }}>
                      <Text size="xs" weight={700} color="pelindo" lineClamp={1}>
                        {t.no} · {entityName(t.reporter.entityId)}
                      </Text>
                      <Text size="sm" weight={700} lineClamp={1}>
                        {t.title}
                      </Text>
                      <Text size="xs" color="dimmed" lineClamp={1}>
                        {t.reporter.name} · {TICKET_CATEGORIES[t.category].label} · {t.priority ? `Prioritas ${PRIORITIES[t.priority]}` : 'Prioritas belum diisi'}
                      </Text>
                      <Text size="xs" color="dimmed" lineClamp={1}>
                        {formatDateTime(t.createdAt)} · {t.module} · {t.pic ? `PIC ${t.pic.name}` : 'PIC belum ada'}
                      </Text>
                    </Box>
                    {OPEN_STATUS.includes(t.status) ? <SlaBar t={t} width={110} /> : <TicketStatus status={t.status} size="sm" />}
                  </Group>
                </UnstyledButton>
              ))}
              {!list.length && <EmptyState icon={<IconInbox size={26} />} title="Tidak ada tiket" body={q || mine || active ? 'Tidak ada yang cocok dengan pencarian atau filter.' : 'Belum ada tiket pada status ini.'} />}
            </Box>
          </Box>
        )}
        {current ? (
          <Detail key={current.id} t={current} pics={data.pics} onBack={narrow ? () => go({ id: null }) : null} onFaq={onFaq} />
        ) : (
          !narrow && (
            <Box sx={{ flex: 1 }}>
              {missing && <Alert color="orange" m="md">Tiket {id} tidak ditemukan atau di luar cakupan Anda.</Alert>}
              <EmptyState icon={<IconInbox size={26} />} title="Pilih tiket" body="Klik tiket di daftar untuk membaca dan menjawab." />
            </Box>
          )
        )}
      </Box>
      {sla && <SlaModal sla={data.sla} onClose={() => setSla(false)} />}
    </Surface>
  );
}
