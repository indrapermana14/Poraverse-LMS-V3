import { useState } from 'react';
import { Alert, Badge, Box, Button, FileInput, Group, Modal, NumberInput, ScrollArea, Select, SimpleGrid, Stack, Table, Text } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconAlertTriangle, IconCloudUpload, IconPencil, IconPlus, IconRefreshAlert } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { PAYMENT_METHODS } from '@/data/classOptions';
import { ENROLLMENT_STATUS } from '@/data/rules';
import { formatDate, formatDateRange, formatDateTime, rupiah, toDate, toDateString } from '@/data/format';
import { useScope } from '@/data/hooks';
import { useApplyQubisaChanges, useQubisaCourse, useStartQubisaDraft, useUpdateQubisaClass, useUploadQubisaCertificate } from '@/data/qubisaHooks';
import { RichTextView } from '@/components/RichText';
import { EmptyState, PageLoader, Surface } from '@/components/ui';
import { basePath } from './QubisaBits';

const plain = (html = '') => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

function ChangesModal({ data, opened, onClose }) {
  const apply = useApplyQubisaChanges();
  return (
    <Modal opened={opened} onClose={onClose} size="xl" title={<Text weight={700}>Perubahan dari Qubisa</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Bandingkan data di LMS dengan data terbaru dari Qubisa. Jadwal kelas diatur di LMS, jadi tidak ikut berubah.
      </Text>
      <ScrollArea>
        <Table verticalSpacing={10} sx={{ minWidth: 640 }}>
          <thead>
            <tr>
              <th style={{ width: 160 }}>Bagian</th>
              <th>Sekarang di LMS</th>
              <th>Dari Qubisa</th>
            </tr>
          </thead>
          <tbody>
            {data.changes.map((c) => (
              <tr key={c.key}>
                <td>
                  <Text size="sm" weight={600}>
                    {c.label}
                  </Text>
                </td>
                <td>{c.kind === 'PRICE' ? <Text size="sm">{rupiah(c.from)}</Text> : <RichTextView value={c.from} size="sm" />}</td>
                <td style={{ background: '#F3F0FF' }}>{c.kind === 'PRICE' ? <Text size="sm" weight={600}>{rupiah(c.to)}</Text> : <RichTextView value={c.to} size="sm" />}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      {data.changes.some((c) => c.kind === 'PRICE') && (
        <Text size="xs" color="dimmed" mt="sm">
          Harga Qubisa adalah tagihan Qubisa ke Pelindo. Harga yang dibayar peserta tidak ikut berubah; ubah di tab Kelas bila perlu.
        </Text>
      )}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Nanti saja
        </Button>
        <Button loading={apply.isLoading} onClick={() => apply.mutate({ courseId: data.course.id }, { onSuccess: onClose })}>
          Terapkan {data.changes.length} perubahan
        </Button>
      </Group>
    </Modal>
  );
}

// Spanduk di detail kursus: perubahan, kelas baru, atau kursus dihapus di Qubisa.
export function QubisaChangesPanel({ courseId }) {
  const scope = useScope();
  const navigate = useNavigate();
  const { data } = useQubisaCourse(courseId);
  const start = useStartQubisaDraft();
  const [open, setOpen] = useState(false);
  if (!data) return null;
  const base = basePath(scope);
  const manage = data.canManage && !data.course.archived;
  const items = [];
  if (data.removed)
    items.push(
      <Alert key="removed" color="red" radius="md" icon={<IconAlertTriangle size={18} />} title="Kursus ini sudah dihapus di Qubisa">
        Peserta yang sudah terdaftar tetap bisa menyelesaikan kelasnya di Qubisa. Supaya tidak ada pendaftaran baru, gunakan Freeze atau Arsipkan{scope.kind === 'vendor' ? ' (minta Admin Corpu)' : ' di atas'}.
      </Alert>,
    );
  if (data.changes.length)
    items.push(
      <Alert key="changes" color="violet" radius="md" icon={<IconRefreshAlert size={18} />} title={`Ada ${data.changes.length} perubahan dari Qubisa`}>
        <Group position="apart" spacing="sm">
          <Text size="sm">{data.changes.map((c) => c.label).join(', ')}.</Text>
          {manage && (
            <Button size="xs" variant="light" color="violet" onClick={() => setOpen(true)}>
              Tinjau
            </Button>
          )}
        </Group>
      </Alert>,
    );
  if (data.newClasses.length && !data.removed)
    items.push(
      <Alert key="new" color="blue" radius="md" icon={<IconPlus size={18} />} title={`${data.newClasses.length} kelas Qubisa belum dibuka di LMS`}>
        <Group position="apart" spacing="sm">
          <Text size="sm">
            {data.newClasses.map((k) => `${k.name} (${formatDateRange(k.startDate, k.endDate)})`).join(', ')}.{scope.kind === 'vendor' ? ' Kelas baru direview Admin Corpu.' : ''}
          </Text>
          {manage && !data.course.frozen && (
            <Button size="xs" variant="light" loading={start.isLoading} onClick={() => start.mutate({ qid: data.course.qubisa.courseId, courseId }, { onSuccess: (id) => navigate(`${base}/qubisa/draft/${id}`) })}>
              Tambahkan
            </Button>
          )}
        </Group>
      </Alert>,
    );
  if (data.pendingClassDraft)
    items.push(
      <Alert key="pending" color="gray" radius="md" title={data.pendingClassDraft.status === 'IN_REVIEW' ? 'Kelas baru menunggu review Admin Corpu' : 'Kelas baru sedang disiapkan'}>
        <Group position="apart" spacing="sm">
          <Text size="sm">{data.pendingClassDraft.classes.filter((x) => x.selected).length} kelas dari Qubisa.</Text>
          <Button size="xs" variant="default" onClick={() => navigate(`${base}/qubisa/draft/${data.pendingClassDraft.id}`)}>
            Buka
          </Button>
        </Group>
      </Alert>,
    );
  if (!items.length) return null;
  return (
    <Stack spacing="sm" mb="lg">
      {items}
      {data.changes.length > 0 && <ChangesModal data={data} opened={open} onClose={() => setOpen(false)} />}
    </Stack>
  );
}

function EditClassModal({ cls, onClose }) {
  const update = useUpdateQubisaClass();
  const [v, setV] = useState(() => ({ startDate: cls.startDate, endDate: cls.endDate, quota: cls.quota, price: cls.price }));
  const iw = cls.paymentMethod === 'IW';
  const scheduleChanged = v.startDate !== cls.startDate || v.endDate !== cls.endDate;
  return (
    <Modal opened onClose={onClose} title={<Text weight={700}>Ubah kelas · {cls.name}</Text>} size="lg">
      <Stack spacing="md">
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <DatePicker label="Tanggal mulai" locale="id" inputFormat="D MMMM YYYY" value={toDate(v.startDate)} onChange={(d) => setV({ ...v, startDate: toDateString(d) })} withinPortal zIndex={500} />
          <DatePicker label="Tanggal selesai" locale="id" inputFormat="D MMMM YYYY" minDate={toDate(v.startDate) || undefined} value={toDate(v.endDate)} onChange={(d) => setV({ ...v, endDate: toDateString(d) })} withinPortal zIndex={500} />
          <NumberInput label="Kuota peserta" min={cls.seatsTaken || 1} value={Number(v.quota)} onChange={(q) => setV({ ...v, quota: q ?? '' })} description={`${cls.seatsTaken || 0} peserta terdaftar`} />
          {iw ? (
            <NumberInput label="Harga peserta" min={0} step={25000} parser={(x) => x.replace(/\D/g, '')} formatter={(x) => (x ? `Rp ${Number(x).toLocaleString('id-ID')}` : '')} value={Number(v.price)} onChange={(p) => setV({ ...v, price: p ?? 0 })} description={`Harga Qubisa ${rupiah(cls.qubisa.price)} per peserta`} />
          ) : (
            <Box>
              <Text size="sm" weight={500}>
                Pembayaran
              </Text>
              <Text size="sm" mt={6}>
                {PAYMENT_METHODS[cls.paymentMethod]?.label}: peserta tidak membayar.
              </Text>
            </Box>
          )}
        </SimpleGrid>
        {scheduleChanged && (
          <Alert color="blue" radius="md">
            Jadwal baru dikirim ke Qubisa (menunggu integrasi) dan {cls.participants.filter((p) => ['ONGOING', 'PENDING_APPROVAL'].includes(p.status)).length} peserta terdaftar diberi tahu.
          </Alert>
        )}
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button loading={update.isLoading} onClick={() => update.mutate({ classId: cls.id, patch: v }, { onSuccess: onClose })}>
            Simpan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

// Tab Kelas: jadwal, kuota, harga peserta diatur di LMS; materi di Qubisa.
export function QubisaClassTable({ courseId }) {
  const { data, isLoading } = useQubisaCourse(courseId);
  const [edit, setEdit] = useState(null);
  if (isLoading) return <PageLoader />;
  if (!data) return null;
  const rows = data.classes;
  if (!rows.length)
    return (
      <Surface>
        <EmptyState title="Belum ada kelas" />
      </Surface>
    );
  return (
    <Surface p={0}>
      <ScrollArea>
        <Table verticalSpacing={12} horizontalSpacing={16} sx={{ minWidth: 860 }}>
          <thead>
            <tr>
              <th>Kelas</th>
              <th>Jadwal (diatur LMS)</th>
              <th>Peserta</th>
              <th>Pembayaran</th>
              <th>Harga peserta</th>
              <th>Harga Qubisa</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((k) => (
              <tr key={k.id}>
                <td>
                  <Text size="sm" weight={600}>
                    {k.name}
                  </Text>
                  <Text size="xs" color="dimmed">
                    Kode Qubisa {k.qubisa.classId}
                    {k.archived ? ' · diarsipkan' : k.frozen ? ' · freeze' : ''}
                  </Text>
                </td>
                <td>
                  <Text size="sm">{formatDateRange(k.startDate, k.endDate)}</Text>
                  {k.qubisa.scheduleSent === 'WAITING' && (
                    <Badge size="xs" color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                      Kirim ke Qubisa: menunggu integrasi
                    </Badge>
                  )}
                </td>
                <td>
                  <Text size="sm">
                    {k.seatsTaken || 0}/{k.quota}
                  </Text>
                </td>
                <td>
                  <Text size="sm">{PAYMENT_METHODS[k.paymentMethod]?.label || '-'}</Text>
                  {k.evaluationLevel === '3' && (
                    <Text size="xs" color="dimmed">
                      Evaluasi Level 3
                    </Text>
                  )}
                </td>
                <td>
                  <Text size="sm">{k.paymentMethod === 'IW' ? rupiah(k.price) : 'Ditanggung wallet'}</Text>
                </td>
                <td>
                  <Text size="sm">{rupiah(k.qubisa.price)}</Text>
                </td>
                <td>
                  {data.canManage && !k.archived && (
                    <Button size="xs" variant="light" leftIcon={<IconPencil size={14} />} onClick={() => setEdit(k)}>
                      Ubah
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      {edit && <EditClassModal cls={edit} onClose={() => setEdit(null)} />}
    </Surface>
  );
}

function UploadModal({ row, onClose }) {
  const upload = useUploadQubisaCertificate();
  const [hours, setHours] = useState(row.hours || '');
  const [file, setFile] = useState(null);
  return (
    <Modal opened onClose={onClose} title={<Text weight={700}>Unggah sertifikat manual · {row.name}</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Pakai bila hasil belajar dari Qubisa tidak masuk. Peserta ditandai selesai, learning hour tercatat, dan tercatat siapa yang mengunggah.
      </Text>
      <Stack spacing="md">
        <FileInput label="Berkas sertifikat dari Qubisa" withAsterisk placeholder="Pilih PDF atau gambar" accept="application/pdf,image/*" value={file} onChange={setFile} icon={<IconCloudUpload size={16} />} />
        <NumberInput label="Learning hour (jam)" withAsterisk min={0.5} step={0.5} precision={1} value={hours === '' ? undefined : Number(hours)} onChange={(v) => setHours(v ?? '')} />
        <Group position="right">
          <Button variant="default" onClick={onClose}>
            Batal
          </Button>
          <Button loading={upload.isLoading} onClick={() => upload.mutate({ enrollmentId: row.enrollmentId, hours, fileName: file?.name || '' }, { onSuccess: onClose })}>
            Simpan
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}

const QUBISA_ENR = {
  REGISTERED: 'Terdaftar di Qubisa',
  CANCEL_WAITING: 'Pembatalan ke Qubisa menunggu integrasi',
  COMPLETED: 'Selesai di Qubisa',
};

// Tab Peserta: status di Qubisa dan sertifikat; jalan cadangan unggah manual.
export function QubisaParticipants({ courseId, classId: initial = null }) {
  const { data, isLoading } = useQubisaCourse(courseId);
  const [classId, setClassId] = useState(initial);
  const [upload, setUpload] = useState(null);
  if (isLoading) return <PageLoader />;
  if (!data) return null;
  const cls = data.classes.find((k) => k.id === classId) || data.classes[0];
  if (!cls)
    return (
      <Surface>
        <EmptyState title="Belum ada kelas" />
      </Surface>
    );
  const done = cls.participants.filter((p) => p.certificate).length;
  return (
    <>
      <Group mb="md" spacing="sm" position="apart">
        <Select aria-label="Kelas" data={data.classes.map((k) => ({ value: k.id, label: `${k.name} (${k.participants.length} peserta)` }))} value={cls.id} onChange={(v) => v && setClassId(v)} sx={{ width: 380, maxWidth: '100%' }} />
        <Text size="sm" color="dimmed">
          {done} dari {cls.participants.length} peserta sudah punya sertifikat dari Qubisa
        </Text>
      </Group>
      <Surface p={0}>
        {cls.participants.length === 0 ? (
          <EmptyState title="Belum ada peserta di kelas ini" />
        ) : (
          <ScrollArea>
            <Table verticalSpacing={12} horizontalSpacing={16} sx={{ minWidth: 860 }}>
              <thead>
                <tr>
                  <th>Peserta</th>
                  <th>Pendaftaran</th>
                  <th>Di Qubisa</th>
                  <th>Sertifikat dari Qubisa</th>
                  <th>LH</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {cls.participants.map((p) => (
                  <tr key={p.enrollmentId}>
                    <td>
                      <Text size="sm" weight={600}>
                        {p.name}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {p.nipp} · {p.entityName}
                      </Text>
                    </td>
                    <td>
                      <Badge size="sm" color={ENROLLMENT_STATUS[p.status]?.color} variant="light" sx={{ textTransform: 'none' }}>
                        {ENROLLMENT_STATUS[p.status]?.label}
                      </Badge>
                      <Text size="xs" color="dimmed">
                        {formatDate(p.enrolledAt)}
                      </Text>
                    </td>
                    <td>
                      <Text size="xs">{QUBISA_ENR[p.qubisaStatus] || '-'}</Text>
                      {p.orderId && (
                        <Text size="xs" color="dimmed">
                          Order {p.orderId}
                        </Text>
                      )}
                    </td>
                    <td>
                      {p.certificate ? (
                        <>
                          <Text size="sm">{p.certificate.manualBy ? `Diunggah manual oleh ${p.certificate.manualBy}` : `Masuk ${formatDateTime(p.certificate.issuedAt)}`}</Text>
                          <Text size="xs" color="dimmed">
                            {p.certificate.number} · {p.certificate.fileName}
                          </Text>
                        </>
                      ) : (
                        <Text size="sm" color="dimmed">
                          Belum
                        </Text>
                      )}
                    </td>
                    <td>
                      <Text size="sm">{p.hours ? `${p.hours} jam` : '-'}</Text>
                    </td>
                    <td>
                      {['ONGOING', 'COMPLETED'].includes(p.status) && !data.course.archived && (
                        <Button size="xs" variant="light" leftIcon={<IconCloudUpload size={14} />} onClick={() => setUpload(p)}>
                          {p.certificate ? 'Ganti' : 'Unggah manual'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
        )}
      </Surface>
      {upload && <UploadModal row={upload} onClose={() => setUpload(null)} />}
    </>
  );
}

export { plain };
