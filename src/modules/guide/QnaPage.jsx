// Kelola Tanya Jawab: daftar tanya jawab (Superadmin, Admin Pusat) dan pertanyaan masuk (tiket).
import { useState } from 'react';
import { Autocomplete, Box, Button, Group, Modal, MultiSelect, Select, Stack, Table, Text, TextInput, Textarea } from '@mantine/core';
import { IconDownload, IconMessageQuestion, IconPlus, IconSearch } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import { useCurrentUser, useFaqState, useHelpAdmin, useMoveHelp, useSaveFaq, useTickets } from '@/data/hooks';
import { HELP_ROLES, HELP_STATUS, emptyFaq, faqProblems } from '@/data/helpApi';
import { OPEN_STATUS } from '@/data/ticketData';
import { ROLE_LABELS } from '@/data/seed';
import { formatDate } from '@/data/format';
import { isPusatRole } from '@/data/rules';
import { downloadExcel } from '@/components/download';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, Surface } from '@/components/ui';
import TicketInbox from '@/modules/ticket/TicketInbox';
import { ConfirmModal, HelpStatus, MoveButtons, RowMenu, roleText } from './HelpListBits';

function FaqModal({ row, start, tutorials, groups, onClose }) {
  const save = useSaveFaq();
  const [c, setC] = useState({ ...emptyFaq(), ...(row?.work || start) });
  const [show, setShow] = useState(false);
  const p = faqProblems(c);
  const err = (k) => (show ? p[k] : null);
  const set = (x) => setC((o) => ({ ...o, ...x }));
  const submit = (publish) => {
    setShow(publish);
    if (publish && Object.keys(p).length) return;
    save.mutate({ id: row?.id, content: { ...c, topic: c.topic || '', page: c.page || '' }, publish }, { onSuccess: onClose });
  };
  return (
    <Modal opened onClose={onClose} centered size={680} title={<Text weight={700}>{row ? 'Ubah' : 'Tambah'} tanya jawab</Text>}>
      <Stack spacing="md">
        <Textarea label="Pertanyaan" withAsterisk autosize minRows={2} value={c.q} onChange={(e) => set({ q: e.currentTarget.value })} error={err('q')} data-autofocus />
        <Textarea label="Jawaban" withAsterisk autosize minRows={4} value={c.a} onChange={(e) => set({ a: e.currentTarget.value })} error={err('a')} />
        <Autocomplete label="Kategori" withAsterisk disabled={row?.base} placeholder="Pilih atau tulis kategori baru" data={groups} limit={30} value={c.group} onChange={(group) => set({ group })} error={err('group')} withinPortal />
        <MultiSelect label="Peran" withAsterisk disabled={row?.base} placeholder="Pilih peran" data={HELP_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))} value={c.roles} onChange={(roles) => set({ roles })} error={err('roles')} withinPortal />
        {row?.base && (
          <Text size="xs" color="dimmed">
            Kategori dan peran bawaan mengikuti sistem.
          </Text>
        )}
        <Select label="Tutorial terkait" placeholder="Opsional" clearable searchable data={tutorials} value={c.topic || null} onChange={(topic) => set({ topic: topic || '' })} withinPortal />
        <TextInput label="Halaman tujuan" placeholder="Opsional, mis. /belajar" description="Tombol Buka halaman di jawaban." value={c.page} onChange={(e) => set({ page: e.currentTarget.value.trim() })} error={err('page')} />
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button variant="light" loading={save.isLoading} disabled={!c.q.trim()} onClick={() => submit(false)}>
          Simpan draf
        </Button>
        <Button loading={save.isLoading} onClick={() => submit(true)}>
          Terbitkan
        </Button>
      </Group>
    </Modal>
  );
}

function FaqList({ edit, setEdit }) {
  const { data, isLoading } = useHelpAdmin();
  const state = useFaqState();
  const move = useMoveHelp();
  const [q, setQ] = useState('');
  const [group, setGroup] = useState(null);
  const [role, setRole] = useState(null);
  const [status, setStatus] = useState(null);
  const [ask, setAsk] = useState(null);
  if (isLoading) return <PageLoader />;
  const names = [...new Set(data.faqs.map((r) => r.content.group).filter(Boolean))];
  const titleOf = (id) => data.tutorials.find((t) => t.id === id)?.content.title || '';
  const ordered = (name) => {
    const list = data.faqs.filter((r) => r.content.group === name);
    const ids = data.order[`faq:${name}`] || [];
    const at = (r) => (ids.includes(r.id) ? ids.indexOf(r.id) : ids.length + list.indexOf(r));
    return [...list].sort((a, b) => at(a) - at(b));
  };
  const match = (r) => (!role || r.content.roles.includes(role)) && (!status || r.status === status) && (!q || `${r.content.q} ${r.content.a}`.toLowerCase().includes(q.toLowerCase()));
  const shown = [...names, ''].filter((n) => !group || n === group).map((name) => {
    const all = ordered(name);
    return { name, all, rows: all.filter(match) };
  }).filter((g) => g.rows.length);
  const rows = shown.flatMap((g) => g.rows);
  const xls = () => downloadExcel(['Kategori', 'Pertanyaan', 'Jawaban', 'Peran', 'Tutorial terkait', 'Halaman tujuan', 'Status', 'Sumber', 'Terakhir diubah'], rows.map((r) => [r.content.group || '-', r.content.q, r.content.a, roleText(r.content.roles), titleOf(r.content.topic) || '-', r.content.page || '-', HELP_STATUS[r.status].label, r.base ? (r.edited ? 'Bawaan, diubah' : 'Bawaan') : 'Buatan admin', r.updatedAt ? `${formatDate(r.updatedAt)} · ${r.by}` : '-']), 'Tanya jawab LMS', 'Tanya jawab LMS');
  return (
    <Surface p={0} sx={{ overflow: 'hidden' }}>
      <Group p="md" spacing="sm">
        <TextInput icon={<IconSearch size={16} />} placeholder="Cari pertanyaan atau jawaban" aria-label="Cari tanya jawab" value={q} onChange={(e) => setQ(e.currentTarget.value)} sx={{ flexGrow: '1 !important', minWidth: 200 }} />
        <Select placeholder="Semua kategori" aria-label="Kategori" clearable searchable data={names} value={group} onChange={setGroup} withinPortal />
        <Select placeholder="Semua peran" aria-label="Peran" clearable data={HELP_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] }))} value={role} onChange={setRole} withinPortal />
        <Select placeholder="Semua status" aria-label="Status" clearable data={Object.entries(HELP_STATUS).map(([value, s]) => ({ value, label: s.label }))} value={status} onChange={setStatus} withinPortal sx={{ width: 160 }} />
        <Button variant="default" leftIcon={<IconDownload size={16} />} disabled={!rows.length} onClick={xls}>
          Unduh Excel
        </Button>
      </Group>
      <Text size="sm" color="dimmed" px="md" pb="sm">
        {rows.length} tanya jawab. Pertanyaan tentang pesan kesalahan diambil otomatis dari tutorial.
      </Text>
      <Box sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing={10} horizontalSpacing="md" fontSize="sm" sx={{ minWidth: 1060, '& td:not(:first-of-type)': { minWidth: '0 !important' } }}>
          <thead>
            <tr>
              <th style={{ width: '42%' }}>Pertanyaan dan jawaban</th>
              <th>Peran</th>
              <th>Status</th>
              <th>Terakhir diubah</th>
              <th>Urutan</th>
              <th aria-label="Aksi" />
            </tr>
          </thead>
          {shown.map((g) => (
            <tbody key={g.name || 'none'}>
              <tr>
                <td colSpan={6} style={{ background: '#F8FAFC', fontWeight: 700 }}>
                  {g.name || 'Belum dikategorikan'} ({g.rows.length})
                </td>
              </tr>
              {g.rows.map((r) => {
                const i = g.all.indexOf(r);
                return (
                  <tr key={r.id}>
                    <td>
                      <Text size="sm" weight={600}>
                        {r.content.q}
                      </Text>
                      <Text size="xs" color="dimmed" lineClamp={2}>
                        {r.content.a}
                      </Text>
                      {titleOf(r.content.topic) && (
                        <Text size="xs" color="pelindo">
                          Tutorial: {titleOf(r.content.topic)}
                        </Text>
                      )}
                    </td>
                    <td>
                      <Text size="xs">{roleText(r.content.roles) || '-'}</Text>
                    </td>
                    <td>
                      <HelpStatus r={r} />
                    </td>
                    <td>
                      <Text size="xs">{r.updatedAt ? `${formatDate(r.updatedAt)} · ${r.by}` : '-'}</Text>
                    </td>
                    <td>{g.name && <MoveButtons name={r.content.q} first={i === 0} last={i === g.all.length - 1} onMove={(dir) => move.mutate({ key: `faq:${g.name}`, ids: g.all.map((x) => x.id), id: r.id, dir })} />}</td>
                    <td>
                      <RowMenu r={r} name={r.content.q} onEdit={() => setEdit({ row: r })} onAction={(action) => state.mutate({ id: r.id, action })} onConfirm={(action) => setAsk({ id: r.id, name: r.content.q, action })} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          ))}
        </Table>
      </Box>
      {!rows.length && <EmptyState icon={<IconMessageQuestion size={26} />} title="Tidak ada tanya jawab" body="Ubah pencarian atau saringan." />}
      {edit && <FaqModal row={edit.row} start={edit.start} groups={names} tutorials={data.tutorials.map((t) => ({ value: t.id, label: `${t.content.title} (${roleText(t.content.roles)})` }))} onClose={() => setEdit(null)} />}
      <ConfirmModal ask={ask} loading={state.isLoading} onClose={() => setAsk(null)} onYes={() => state.mutate({ id: ask.id, action: ask.action }, { onSuccess: () => setAsk(null) })} />
    </Surface>
  );
}

// Tiket yang dijawab menjadi bahan tanya jawab: jawaban admin terakhir disalin.
const fromTicket = (t) => ({ q: t.title, a: [...t.messages].reverse().find((m) => m.kind === 'admin')?.text || '', roles: [t.reporter.role] });

export default function QnaPage() {
  const user = useCurrentUser();
  const pusat = isPusatRole(user?.role);
  const tickets = useTickets();
  const [params, setParams] = useSearchParams();
  const [edit, setEdit] = useState(null);
  const tab = !pusat || params.get('tab') === 'tiket' ? 'tiket' : 'daftar';
  const open = (tickets.data?.list || []).filter((t) => OPEN_STATUS.includes(t.status)).length;
  return (
    <>
      <PageHeader title={pusat ? 'Kelola Tanya Jawab' : 'Kelola Tiket'} subtitle={pusat ? 'Jawaban di ikon (?) dan pertanyaan yang masuk dari pengguna' : 'Pertanyaan, kendala, dan koreksi data dari entitas Anda'} actions={tab === 'daftar' && <Button leftIcon={<IconPlus size={16} />} onClick={() => setEdit({})}>Tambah tanya jawab</Button>} />
      {pusat && (
        <Box mb="lg">
          <SegmentTabs value={tab} onChange={(v) => setParams(v === 'tiket' ? { tab: 'tiket' } : {})} items={[{ value: 'daftar', label: 'Daftar tanya jawab' }, { value: 'tiket', label: 'Pertanyaan masuk', count: open }]} />
        </Box>
      )}
      {tab === 'daftar' ? <FaqList edit={edit} setEdit={setEdit} /> : <TicketInbox onFaq={pusat ? (t) => { setEdit({ start: fromTicket(t) }); setParams({}); } : null} />}
    </>
  );
}
