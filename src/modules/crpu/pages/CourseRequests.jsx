import { useState } from 'react';
import { Badge, Box, Button, Group, Modal, Stack, Table, Text, Textarea } from '@mantine/core';
import { IconThumbUp } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { useCourseRequests, useCreateSubmission, useCurrentUser, useDecideCourseRequest } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SegmentTabs, Surface } from '@/components/ui';

const tableSx = {
  '& thead tr th': { background: '#F8FAFC', color: '#344054', fontWeight: 600, borderBottom: '1px solid #E4E8EE' },
};

const ADMIN_TABS = { OPEN: 'Perlu ditinjau', PLANNED: 'Masuk rencana', DECLINED: 'Ditolak' };

const DECISION = {
  PLANNED: {
    title: 'Masukkan ke rencana kursus?',
    body: 'Pengusul dan pendukung melihat status "Masuk rencana" beserta catatan Anda.',
    placeholder: 'Contoh: Dijadwalkan masuk rencana kursus Januari 2027.',
    button: 'Masukkan ke rencana',
  },
  DECLINED: {
    title: 'Tolak usulan?',
    body: 'Tuliskan alasannya supaya pengusul memahami keputusan Anda.',
    placeholder: 'Contoh: Materi ini sudah tercakup di kursus Dasar Keselamatan Kerja Pelabuhan.',
    button: 'Tolak usulan',
  },
  OPEN: {
    title: 'Buka kembali usulan?',
    body: 'Usulan kembali menunggu tinjauan dan bisa didukung pekerja lain.',
    placeholder: 'Catatan (boleh dikosongkan)',
    button: 'Buka kembali',
  },
};

// Usulan kursus dari peserta. Admin Corpu memutuskan: buat kursus langsung,
// masukkan ke rencana, atau tolak dengan alasan.
export default function CourseRequests() {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const { data, isLoading } = useCourseRequests();
  const decide = useDecideCourseRequest();
  const create = useCreateSubmission();
  const [tab, setTab] = useState('OPEN');
  const [pending, setPending] = useState(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState(null);
  if (isLoading) return <PageLoader />;

  const rows = data.filter((r) => r.status === tab);
  const count = (st) => data.filter((r) => r.status === st).length;

  const ask = (r, status) => {
    setPending({ r, status });
    setNote(status === 'OPEN' ? '' : r.adminNote || '');
    setError(null);
  };
  const confirm = () => {
    if (pending.status === 'DECLINED' && !note.trim()) {
      setError('Alasan wajib diisi');
      return;
    }
    decide.mutate({ id: pending.r.id, status: pending.status, note }, { onSuccess: () => setPending(null) });
  };
  const buildCourse = (r) =>
    create.mutate(
      { type: 'COURSE', actor: 'admin', adminRole: user.role, entityId: user.entityId, prefill: { title: r.title, category: r.category }, requestId: r.id },
      { onSuccess: (id) => navigate(`/crpu/buat/${id}?langkah=1`) },
    );

  const d = pending ? DECISION[pending.status] : null;

  return (
    <>
      <PageHeader title="Usulan Kursus" subtitle="Kebutuhan belajar yang diusulkan peserta, diurutkan dari yang paling banyak didukung" />
      <Box mb="lg">
        <SegmentTabs
          value={tab}
          onChange={setTab}
          items={Object.entries(ADMIN_TABS).map(([value, label]) => ({ value, label, count: count(value) }))}
        />
      </Box>
      <Surface p={0} sx={{ overflow: 'hidden' }}>
        {rows.length === 0 ? (
          <EmptyState title="Tidak ada usulan di sini" />
        ) : (
          <Table verticalSpacing={14} horizontalSpacing={20} sx={tableSx}>
            <thead>
              <tr>
                <th>Usulan</th>
                <th>Pengusul</th>
                <th style={{ width: 110 }}>Dukungan</th>
                <th style={{ width: 300 }} />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.title}
                    </Text>
                    <Badge size="xs" variant="light" color="gray" sx={{ textTransform: 'none' }}>
                      {r.category}
                    </Badge>
                    <Text size="xs" color="dimmed" mt={4} lineClamp={2}>
                      {r.reason}
                    </Text>
                    {r.adminNote && (
                      <Text size="xs" mt={4}>
                        Catatan: {r.adminNote}
                      </Text>
                    )}
                  </td>
                  <td>
                    <Text size="sm">{r.requesterName}</Text>
                    <Text size="xs" color="dimmed">
                      {r.requesterOrg} · {formatDate(r.createdAt)}
                    </Text>
                  </td>
                  <td>
                    <Group spacing={6}>
                      <IconThumbUp size={16} color="#0B5FA5" />
                      <Text size="sm" weight={600}>
                        {r.supportCount + 1}
                      </Text>
                    </Group>
                    <Text size="xs" color="dimmed">
                      termasuk pengusul
                    </Text>
                  </td>
                  <td>
                    <Group spacing={8} position="right">
                      {r.status === 'OPEN' && (
                        <>
                          <Button size="xs" variant="default" onClick={() => ask(r, 'DECLINED')}>
                            Tolak
                          </Button>
                          <Button size="xs" variant="light" onClick={() => ask(r, 'PLANNED')}>
                            Masuk rencana
                          </Button>
                          <Button size="xs" loading={create.isLoading && create.variables?.requestId === r.id} onClick={() => buildCourse(r)}>
                            Buat kursus
                          </Button>
                        </>
                      )}
                      {r.status === 'PLANNED' &&
                        (r.submissionId ? (
                          <Button size="xs" variant="light" onClick={() => navigate(`/crpu/buat/${r.submissionId}`)}>
                            Buka draft {r.submissionId}
                          </Button>
                        ) : (
                          <Button size="xs" loading={create.isLoading && create.variables?.requestId === r.id} onClick={() => buildCourse(r)}>
                            Buat kursus
                          </Button>
                        ))}
                      {r.status === 'DECLINED' && (
                        <Button size="xs" variant="default" onClick={() => ask(r, 'OPEN')}>
                          Buka kembali
                        </Button>
                      )}
                    </Group>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Surface>

      <Modal opened={!!pending} onClose={() => setPending(null)} centered title={<Text weight={700}>{d?.title}</Text>}>
        {pending && (
          <Stack spacing="sm">
            <Text size="sm">
              <b>{pending.r.title}</b>
            </Text>
            <Text size="sm" color="dimmed">
              {d.body}
            </Text>
            <Textarea
              label={pending.status === 'DECLINED' ? 'Alasan' : 'Catatan untuk pengusul'}
              withAsterisk={pending.status === 'DECLINED'}
              placeholder={d.placeholder}
              autosize
              minRows={3}
              value={note}
              onChange={(e) => {
                setNote(e.currentTarget.value);
                setError(null);
              }}
              error={error}
            />
            <Group position="right" mt="sm">
              <Button variant="default" onClick={() => setPending(null)}>
                Batal
              </Button>
              <Button color={pending.status === 'DECLINED' ? 'red' : undefined} loading={decide.isLoading} onClick={confirm}>
                {d.button}
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </>
  );
}
