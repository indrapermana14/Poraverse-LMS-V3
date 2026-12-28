// Permintaan Kursus (Fase 3, catatan user no. 11): Admin Corpu (pengelola unit)
// meminta kursus ke Vendor; Vendor menerima (draft pengajuan otomatis terisi)
// atau menolak dengan alasan. Sejak 2026-11-19 halamannya digabung ke Tugas Saya
// (modules/tasks/TaskCenter.jsx); file ini menyimpan form, dialog, dan laci detail.
import { RichTextView } from '@/components/RichText';
import { useEffect, useState } from 'react';
import { Badge, Box, Button, Drawer, Group, Modal, Select, SimpleGrid, Stack, Text, TextInput, Textarea, Timeline } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconCheck, IconPlus, IconX } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { useCancelCourseRequest, useCreateCourseRequest, usePartners, useReopenRequest, useRespondCourseRequest } from '@/data/hooks';
import { CLASS_CATEGORIES, CLASS_KINDS, CLASS_TYPES, DIFFICULTIES, PAYMENT_METHODS, hasTarget, labelOf, targetCount } from '@/data/classOptions';
import { COURSE_RUMPUN_OPTIONS, courseFunctions } from '@/data/orgData';
import { METHODS, placeLabel, classDisplayName, quotaText } from '@/data/rules';
import { formatDate, formatDateRange, formatDateTime, rupiah, historyActor } from '@/data/format';
import { FREEZE_HINT, useCanStartNew } from '@/components/VendorAccess';

export function CreateModal({ opened, onClose, scope, initial = null }) {
  const partners = usePartners();
  const create = useCreateCourseRequest();
  const empty = { title: '', category: null, need: '', objective: '', targetNote: '', expectedDate: null, vendorId: null };
  const [f, setF] = useState(empty);
  // Isian awal (mis. "Minta ke Vendor lain" dari permintaan yang ditolak).
  useEffect(() => {
    if (opened) setF({ ...empty, ...(initial || {}), vendorId: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opened, initial]);
  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v?.currentTarget ? v.currentTarget.value : v }));
  const vendors = (partners.data?.vendors || []).filter((v) => v.status === 'ACTIVE' && v.id !== initial?.excludeVendorId).map((v) => ({ value: v.id, label: v.name }));
  const submit = () =>
    create.mutate(
      { scope, ...f, expectedDate: f.expectedDate ? dayjs(f.expectedDate).format('YYYY-MM-DD') : null },
      {
        onSuccess: () => {
          setF(empty);
          onClose();
        },
      },
    );
  return (
    <Modal opened={opened} onClose={onClose} size="lg" centered radius="md" title={<Text weight={700}>Buat permintaan kursus</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Permintaan dikirim ke Vendor. Bila Vendor menerima, draft pengajuan otomatis terisi dari permintaan ini lalu tetap direview Admin Corpu sebelum terbit.
      </Text>
      <Stack spacing="sm">
        <TextInput label="Judul kursus" withAsterisk placeholder="Mis. Pengoperasian STS Crane untuk Operator Baru" value={f.title} onChange={set('title')} />
        <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          <Select label="Rumpun jabatan" withAsterisk placeholder="Pilih rumpun" data={COURSE_RUMPUN_OPTIONS} value={f.category} onChange={set('category')} searchable withinPortal />
          <Select label="Vendor tujuan" withAsterisk placeholder="Pilih Vendor" data={vendors} value={f.vendorId} onChange={set('vendorId')} searchable withinPortal />
        </SimpleGrid>
        <Textarea label="Kebutuhan dan alasan" withAsterisk autosize minRows={2} placeholder="Masalah atau kebutuhan di unit Anda" value={f.need} onChange={set('need')} />
        <Textarea label="Tujuan kursus" withAsterisk autosize minRows={2} placeholder="Apa yang harus bisa dilakukan peserta setelah kursus" value={f.objective} onChange={set('objective')} />
        <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          <TextInput label="Perkiraan peserta" placeholder="Mis. 25 operator Regional 1" value={f.targetNote} onChange={set('targetNote')} />
          <DatePicker label="Tanggal yang diharapkan" placeholder="Pilih tanggal" locale="id" inputFormat="D MMM YYYY" value={f.expectedDate} onChange={set('expectedDate')} minDate={new Date()} clearable />
        </SimpleGrid>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button loading={create.isLoading} onClick={submit}>
          Kirim ke Vendor
        </Button>
      </Group>
    </Modal>
  );
}

export function DeclineModal({ request, onClose, scope }) {
  const respond = useRespondCourseRequest();
  const [reason, setReason] = useState('');
  useEffect(() => setReason(''), [request?.id]);
  const sub = !!request?.fromSubcon;
  return (
    <Modal opened={!!request} onClose={onClose} centered radius="md" title={<Text weight={700}>{sub ? 'Kembalikan ke Subcon' : 'Tolak permintaan'}</Text>}>
      <Text size="sm" mb="sm">
        {request?.title}
      </Text>
      <Textarea label={sub ? 'Catatan perbaikan' : 'Alasan'} withAsterisk autosize minRows={3} placeholder={sub ? 'Mis. Harga Subcon kelas daring terlalu tinggi, mohon disesuaikan' : 'Mis. belum ada trainer bersertifikat untuk topik ini'} value={reason} onChange={(e) => setReason(e.currentTarget.value)} />
      <Text size="xs" color="dimmed" mt={4}>
        {sub ? 'Minimal 10 huruf. Subcon memperbaiki pengajuan lalu mengajukan lagi.' : 'Minimal 10 huruf. Dikirim sebagai notifikasi ke admin yang mengajukan, supaya bisa meminta ke Vendor lain.'}
      </Text>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button color="red" loading={respond.isLoading} disabled={reason.trim().length < 10} onClick={() => respond.mutate({ scope, id: request.id, accept: false, reason }, { onSuccess: onClose })}>
          {sub ? 'Kembalikan' : 'Tolak permintaan'}
        </Button>
      </Group>
    </Modal>
  );
}

export function DetailDrawer({ request: r, onClose, vendor, scope, onDecline, onRequestAgain }) {
  const navigate = useNavigate();
  const respond = useRespondCourseRequest();
  const cancel = useCancelCourseRequest();
  const reopen = useReopenRequest();
  const canStartNew = useCanStartNew();
  if (!r) return null;
  const Field = ({ label, children }) => (
    <Box>
      <Text size="xs" color="dimmed">
        {label}
      </Text>
      <Text size="sm" sx={{ whiteSpace: 'pre-line' }}>
        {children || '-'}
      </Text>
    </Box>
  );
  return (
    <Drawer opened onClose={onClose} position="right" size={520} padding="lg" title={<Text weight={700}>{r.fromSubcon ? 'Detail pengajuan Subcon' : 'Detail permintaan'}</Text>} styles={{ drawer: { overflowY: 'auto' } }}>
      <Stack spacing="md">
        <Box>
          <Badge color={r.stageInfo.color} variant="light" sx={{ textTransform: 'none' }}>
            {r.stageInfo.label}
          </Badge>
          <Text weight={700} size="lg" mt={6}>
            {r.title}
          </Text>
          <Text size="sm" color="dimmed">
            Menunggu: {r.stageInfo.waiting} · {r.stageInfo.next}
          </Text>
        </Box>
        <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <Field label="Rumpun jabatan">{r.category}</Field>
          <Field label="Vendor tujuan">{r.vendorName}</Field>
          <Field label={r.fromSubcon ? 'Diusulkan oleh' : 'Diminta oleh'}>{`${r.requesterName}${r.fromSubcon ? ` (${r.fromSubcon.name})` : ''} · ${formatDate(r.createdAt)}`}</Field>
          <Field label="Tanggal yang diharapkan">{r.expectedDate ? formatDate(r.expectedDate) : ''}</Field>
        </SimpleGrid>
        {r.fromSubcon && r.kind ? (
          <>
            <Badge color={r.kind === 'CLASS' ? 'violet' : 'pelindo'} variant="outline" radius="sm" sx={{ textTransform: 'none', alignSelf: 'flex-start' }}>
              {r.kind === 'CLASS' ? 'Kelas baru untuk kursus terbit' : 'Kursus baru'}
            </Badge>
            <Text size="sm" color="dimmed">
              {r.kind === 'CLASS' ? 'Diproses menjadi pengajuan kelas baru; isian lain mengikuti kelas terakhir kursus ini.' : 'Diproses menjadi draft pengajuan kursus baru.'} Subcon ini menjadi penyusun materi. Harga Vendor, katalog, jadwal, dan pembayaran Anda lengkapi.
            </Text>
            {r.kind === 'COURSE' && (
              <>
                <Field label="Deskripsi kursus">{r.description}</Field>
                <Field label="Tujuan kursus">{r.objective}</Field>
              </>
            )}
            {(r.subconClasses || []).map((c, i) => (
              <Box key={c.id || i} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
                <Group position="apart" mb="xs">
                  <Text weight={700} size="sm">
                    Kelas {i + 1}: {c.className}
                  </Text>
                  <Text size="sm" weight={600} color="pelindo">
                    Harga Subcon {rupiah(c.price)}
                  </Text>
                </Group>
                <Field label="Deskripsi kelas">{c.description}</Field>
                {(c.info || c.goal) && (
                  <SimpleGrid cols={2} spacing="sm" mt="xs" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                    <Field label="Keterangan spesifik">{c.info}</Field>
                    <Field label="Tujuan spesifik">{c.goal}</Field>
                  </SimpleGrid>
                )}
              </Box>
            ))}
          </>
        ) : (
          <>
            {r.fromSubcon && <Text size="sm" color="dimmed">Bila diterima, Subcon ini otomatis menjadi penyusun materi di draft pengajuan.</Text>}
            <Field label="Kebutuhan dan alasan">{r.need}</Field>
            <Field label="Tujuan kursus">{r.objective}</Field>
            <Field label="Perkiraan peserta">{r.targetNote}</Field>
          </>
        )}
        {r.course && (
          <>
            <Field label="Fungsi jabatan">{courseFunctions({ ...r.course, classes: [] }).join(', ')}</Field>
            <Field label="Deskripsi pembelajaran"><RichTextView value={r.course.description} size="sm" /></Field>
            <Field label="Outline kursus"><RichTextView value={r.course.outline} size="sm" /></Field>
            {r.classes.map((c, i) => (
              <Box key={c.key} p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
                <Text weight={700} size="sm" mb="xs">
                  {classDisplayName(r.classes, i)}
                </Text>
                <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                  <Field label="Jadwal">{`${formatDateRange(c.startDate, c.endDate, !!c.noEndDate)} · ${c.noEndDate ? `mulai ${c.startTime}` : `${c.startTime}–${c.endTime}`}`}</Field>
                  <Field label="Metode">{METHODS[c.method]?.label}</Field>
                  <Field label="Kategori kelas">{labelOf(CLASS_CATEGORIES, c.category)}</Field>
                  <Field label="Jenis dan tipe">{[labelOf(CLASS_KINDS, c.classKind), labelOf(CLASS_TYPES, c.classType)].filter(Boolean).join(' · ')}</Field>
                  <Field label="Tingkat kesulitan">{labelOf(DIFFICULTIES, c.difficulty)}</Field>
                  <Field label="Peserta">{quotaText(c)}</Field>
                  <Field label="Target Wajib Kelas">{hasTarget(c) ? `${targetCount(c.target)} orang` : 'Tidak ada'}</Field>
                  <Field label="Akses publik">{c.isPublic ? 'Ya' : 'Tidak'}</Field>
                  <Field label="Metode pembayaran">{PAYMENT_METHODS[c.paymentMethod]?.label}</Field>
                  {c.payerLabel && <Field label="Tagihan ke">{c.payerLabel}</Field>}
                  {c.location && <Field label={placeLabel(c.method)}>{c.location}</Field>}
                </SimpleGrid>
                <Box mt="sm">
                  <Field label="Keterangan spesifik">{c.specificInfo}</Field>
                </Box>
                <Box mt="sm">
                  <Field label="Tujuan spesifik">{c.specificGoal}</Field>
                </Box>
              </Box>
            ))}
            {vendor && r.stage === 'SENT' && (
              <Text size="sm" color="dimmed">
                Setelah diterima, semua isian di atas bisa Anda ubah. Harga, trainer, contact person, sertifikat, evaluasi, kompetensi, administrasi, dokumen, dan materi Anda lengkapi sendiri.
              </Text>
            )}
          </>
        )}
        {r.declineReason && <Field label={r.fromSubcon ? 'Catatan perbaikan untuk Subcon' : 'Alasan penolakan Vendor'}>{r.declineReason}</Field>}
        <Box>
          <Text size="sm" weight={700} mb="xs">
            Riwayat
          </Text>
          <Timeline active={(r.history || []).length} bulletSize={14} lineWidth={2}>
            {(r.history || []).map((h, i) => (
              <Timeline.Item key={i} title={<Text size="sm">{h.action}</Text>}>
                <Text size="xs" color="dimmed">
                  {historyActor(h)} · {formatDateTime(h.at)}
                  {h.note ? ` · ${h.note}` : ''}
                </Text>
              </Timeline.Item>
            ))}
          </Timeline>
        </Box>
        <Group spacing="sm">
          {vendor && r.stage === 'SENT' && (
            <Button
              leftIcon={<IconCheck size={16} />}
              loading={respond.isLoading}
              disabled={!canStartNew}
              title={!canStartNew ? FREEZE_HINT : undefined}
              onClick={() => respond.mutate({ scope, id: r.id, accept: true }, { onSuccess: (subId) => navigate(`/vendor/pengajuan/${subId}/ubah`) })}
            >
              {r.fromSubcon && r.kind ? 'Proses jadi pengajuan' : 'Terima dan buat pengajuan'}
            </Button>
          )}
          {vendor && r.stage === 'SENT' && onDecline && (
            <Button variant="default" color="red" leftIcon={<IconX size={16} />} onClick={() => onDecline(r)}>
              {r.fromSubcon ? 'Kembalikan ke Subcon' : 'Tolak'}
            </Button>
          )}
          {!vendor && r.course && ['DECLINED', 'CANCELLED'].includes(r.stage) && (
            <Button
              leftIcon={<IconPlus size={16} />}
              loading={reopen.isLoading}
              onClick={() => reopen.mutate({ scope, id: r.id }, { onSuccess: (subId) => navigate(`/crpu/buat/${subId}?langkah=1`) })}
            >
              Minta ke Vendor lain
            </Button>
          )}
          {!vendor && !r.course && r.stage === 'DECLINED' && onRequestAgain && (
            <Button leftIcon={<IconPlus size={16} />} onClick={() => onRequestAgain(r)}>
              Minta ke Vendor lain
            </Button>
          )}
          {!vendor && r.stage === 'SENT' && (
            <Button variant="default" color="red" leftIcon={<IconX size={16} />} loading={cancel.isLoading} onClick={() => cancel.mutate({ scope, id: r.id }, { onSuccess: onClose })}>
              Batalkan permintaan
            </Button>
          )}
          {r.submissionId && (
            <Button variant="light" onClick={() => navigate(vendor ? `/vendor/pengajuan/${r.submissionId}` : `/crpu/review/${r.submissionId}`)}>
              Lihat pengajuan {r.submissionId}
            </Button>
          )}
        </Group>
      </Stack>
    </Drawer>
  );
}
