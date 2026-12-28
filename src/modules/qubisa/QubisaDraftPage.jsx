// Pilih dan terbitkan kursus Qubisa. Langkahnya sama dengan Buat kursus, tanpa langkah
// Materi; isian yang datanya dari Qubisa dikunci (permintaan user 2026-12-10). Kelas baru
// di kursus terbit: satu layar, seperti Tambah kelas.
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Badge, Box, Button, Grid, Group, Modal, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconAlertCircle, IconAlertTriangle, IconArrowLeft, IconArrowRight, IconCheck, IconCircleCheck, IconSend, IconTrash, IconWorldUpload } from '@tabler/icons-react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { formatDateTime, historyActor } from '@/data/format';
import { useScope } from '@/data/hooks';
import { missingQubisa, missingQubisaClass, qubisaClassForm } from '@/data/qubisaApi';
import { useDeleteQubisaDraft, usePublishQubisaDraft, useQubisaDraft, useReviewQubisaDraft, useSaveQubisaDraft, useSubmitQubisaDraft } from '@/data/qubisaHooks';
import StepBar from '@/components/StepBar';
import SubmissionSummary, { CourseSummary } from '@/components/SubmissionSummary';
import { EmptyState, PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import BatchStep from '@/modules/vendor/components/BatchStep';
import CourseForm from '@/modules/vendor/components/CourseForm';
import { BAR_ACTIONS_SX, BAR_SX, SaveDraftButton } from '@/modules/vendor/pages/SubmissionEditor';
import { QubisaStatusBadge, basePath } from './QubisaBits';
import { isAllRumpun } from '@/data/orgData';

function ReviewBox({ d }) {
  const review = useReviewQubisaDraft();
  const navigate = useNavigate();
  const [mode, setMode] = useState(null); // 'revise' | 'reject'
  const [note, setNote] = useState('');
  const go = (action) => review.mutate({ id: d.id, action, note }, { onSuccess: () => navigate('/crpu/review') });
  return (
    <Stack spacing="sm">
      <Button leftIcon={<IconCheck size={16} />} loading={review.isLoading && review.variables?.action === 'publish'} onClick={() => go('publish')}>
        Setujui dan terbitkan
      </Button>
      {!mode ? (
        <Group grow spacing="xs">
          <Button variant="default" onClick={() => setMode('revise')}>
            Minta revisi
          </Button>
          <Button variant="default" color="red" onClick={() => setMode('reject')}>
            Tolak
          </Button>
        </Group>
      ) : (
        <>
          <Textarea autosize minRows={3} label={mode === 'revise' ? 'Catatan revisi untuk Vendor' : 'Alasan penolakan'} placeholder="Minimal 10 huruf" value={note} onChange={(e) => setNote(e.currentTarget.value)} />
          <Group grow spacing="xs">
            <Button variant="default" onClick={() => setMode(null)}>
              Batal
            </Button>
            <Button color={mode === 'reject' ? 'red' : undefined} loading={review.isLoading} onClick={() => go(mode)}>
              {mode === 'revise' ? 'Kirim catatan' : 'Tolak'}
            </Button>
          </Group>
        </>
      )}
    </Stack>
  );
}

// Isian terkunci tetap harus terbaca: teksnya digelapkan dari bawaan Mantine.
const LOCKED = { '& input:disabled, & textarea:disabled': { opacity: 1, color: '#495057', WebkitTextFillColor: '#495057' } };

function Missing({ m, total, sendLabel, onJump }) {
  if (!total)
    return (
      <Alert color="teal" radius="md" icon={<IconCircleCheck size={20} />} title="Semua isian wajib sudah lengkap">
        Periksa ringkasan di bawah, lalu klik {sendLabel}.
      </Alert>
    );
  const rows = [
    ...m.course.map((f) => ({ key: f.field, text: `Tentang kursus · ${f.label}`, to: { step: 1, field: f.field } })),
    ...(m.noClass ? [{ key: 'kelas', text: 'Pilih minimal satu kelas yang dibuka', to: { step: 2 } }] : []),
    ...m.classes.flatMap((c) => c.missing.map((f) => ({ key: `${c.qid}-${f.field}`, text: `${c.name} · ${f.label}`, to: { step: 2, index: c.index, field: f.field } }))),
  ];
  return (
    <Alert color="yellow" radius="md" icon={<IconAlertTriangle size={20} />} title={`${total} isian wajib belum lengkap`}>
      <Stack spacing={6} mt={4}>
        {rows.map((r) => (
          <Group key={r.key} position="apart" noWrap>
            <Text size="sm">{r.text}</Text>
            <Button size="xs" variant="white" onClick={() => onJump(r.to)}>
              Lengkapi
            </Button>
          </Group>
        ))}
      </Stack>
    </Alert>
  );
}

function Ownership({ rows }) {
  return (
    <Surface sx={LOCKED}>
      <SectionLabel>Kepemilikan</SectionLabel>
      <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        {rows.map((r) => (
          <TextInput key={r.label} label={r.label} value={r.value || ''} disabled />
        ))}
      </SimpleGrid>
    </Surface>
  );
}

function History({ items = [] }) {
  if (!items.length) return null;
  return (
    <Surface>
      <SectionLabel>Riwayat</SectionLabel>
      <Stack spacing={6}>
        {[...items].reverse().slice(0, 6).map((h, i) => (
          <Box key={i}>
            <Text size="sm" weight={600}>
              {h.action}
            </Text>
            <Text size="xs" color="dimmed">
              {formatDateTime(h.at)} · {historyActor(h)}
              {h.note ? ` · ${h.note}` : ''}
            </Text>
          </Box>
        ))}
      </Stack>
    </Surface>
  );
}

export default function QubisaDraftPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const scope = useScope();
  const [params, setParams] = useSearchParams();
  const { data, isLoading, error } = useQubisaDraft(id);
  const save = useSaveQubisaDraft();
  const publish = usePublishQubisaDraft();
  const submit = useSubmitQubisaDraft();
  const del = useDeleteQubisaDraft();
  const [form, setForm] = useState(null);
  const [savingDraft, setSavingDraft] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [selected, setSelected] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const timer = useRef(null);
  const base = basePath(scope);

  useEffect(() => {
    if (data && (!form || form.id !== data.id)) {
      setForm({ id: data.id, course: data.course, classes: data.classes });
    }
  }, [data]); // eslint-disable-line react-hooks/exhaustive-deps

  const m = useMemo(() => (data && form ? missingQubisa({ ...data, ...form }) : null), [data, form]);

  if (isLoading || (data && !form)) return <PageLoader />;
  if (error)
    return (
      <Surface>
        <EmptyState title="Draft tidak bisa dibuka" body={error.userMessage || error.message} action={<Button variant="default" onClick={() => navigate(`${base}/qubisa`)}>Kembali ke Katalog Qubisa</Button>} />
      </Surface>
    );

  const editable = data.canEdit;
  const isVendor = data.createdBy === 'vendor';
  const isClass = data.type === 'CLASS';
  const isRevision = data.status === 'REVISION';
  const chosen = form.classes.filter((x) => x.selected);
  const ownership = [
    { label: isVendor ? 'Diajukan ke entitas' : 'Entitas pemilik', value: data.entityName },
    { label: 'Penyelenggara', value: isVendor ? `${data.vendorName} (materi dari Qubisa)` : 'Qubisa' },
  ];
  const summary = {
    type: data.type,
    course: form.course,
    classes: chosen,
    organizerType: isVendor ? 'vendor' : 'corpu',
    createdBy: data.createdBy,
    vendorId: data.vendorId,
  };

  const steps = [
    { n: 1, label: 'Tentang kursus' },
    { n: 2, label: 'Kelas dan jadwal' },
    { n: 3, label: isVendor ? 'Periksa dan ajukan' : 'Periksa dan terbitkan' },
  ];
  const step = Math.min(Math.max(Number(params.get('langkah')) || 1, 1), 3);
  const setStep = (n) => {
    setParams({ langkah: String(n) }, { replace: true });
    window.scrollTo({ top: 0 });
  };
  const classMissing = m.classes.reduce((n, c) => n + c.missing.length, 0) + (m.noClass ? 1 : 0);
  const done = { 1: m.course.length === 0, 2: classMissing === 0, 3: false };
  const stepMissing = { 1: m.course.length, 2: classMissing, 3: m.total }[isClass ? 3 : step];

  const persist = (next, opts) => save.mutate({ id, course: next.course, classes: next.classes }, opts);
  const update = (patch) => {
    const next = { ...form, ...patch };
    setForm(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => persist(next), 500);
  };
  // Isian terkunci selalu dikembalikan ke data Qubisa.
  const setClasses = (list) => update({ classes: list.map((x, i) => qubisaClassForm(data.catalog, x, data.batchStart + i + 1)).filter(Boolean) });
  const flushThen = (fn) => {
    clearTimeout(timer.current);
    persist(form, { onSuccess: fn });
  };
  const saveNow = async () => {
    clearTimeout(timer.current);
    setSavingDraft(true);
    try {
      await save.mutateAsync({ id, course: form.course, classes: form.classes });
      showNotification({ color: 'teal', title: 'Draft disimpan', message: 'Anda bisa melanjutkan kapan saja.' });
    } catch {
      showNotification({ color: 'red', title: 'Draft belum tersimpan', message: 'Coba klik Simpan draft lagi.' });
    } finally {
      setSavingDraft(false);
    }
  };
  const jump = ({ step: s, index, field }) => {
    setShowErrors(true);
    if (typeof index === 'number') setSelected(index);
    if (!isClass) setStep(s);
    if (field) setTimeout(() => document.getElementById(`field-${field}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 450);
  };
  const sendLabel = isVendor ? 'Ajukan ke Corpu' : 'Terbitkan';
  const SendIcon = isVendor ? IconSend : IconWorldUpload;
  const tryConfirm = () => {
    if (m.total) {
      setShowErrors(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setConfirmOpen(true);
  };
  const send = () =>
    flushThen(() =>
      isVendor
        ? submit.mutate({ id }, { onSuccess: () => navigate('/vendor/qubisa'), onError: () => setConfirmOpen(false) })
        : publish.mutate({ id }, { onSuccess: (courseId) => navigate(`/crpu/kursus/${courseId}?tab=${isClass ? 'kelas' : 'info'}`), onError: () => setConfirmOpen(false) }),
    );
  const nextText = isVendor
    ? 'Setelah diajukan, isian terkunci sampai Admin Corpu menyetujui, meminta revisi, atau menolak.'
    : chosen.some((x) => x.paymentMethod === 'CW')
      ? 'Langsung tampil di katalog. Peserta wajib terdaftar otomatis dan langsung didaftarkan ke Qubisa. Biaya Corporate Wallet menunggu persetujuan Admin Corpu Pusat.'
      : 'Langsung tampil di katalog peserta. Peserta yang mendaftar langsung didaftarkan ke Qubisa.';
  const lastNote = [...(data.history || [])].reverse().find((h) => h.note)?.note || '';

  const header = (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => navigate(data.canReview ? '/crpu/review' : `${base}/qubisa`)}>
        {data.canReview ? 'Antrean Review' : 'Katalog Qubisa'}
      </Button>
      <PageHeader
        title={isClass ? `Kelas baru · ${data.catalog.title}` : data.catalog.title}
        subtitle={editable ? `Kursus Qubisa ${data.qid} · data dari Qubisa sudah terisi dan terkunci` : `Kursus Qubisa ${data.qid}`}
        actions={
          editable ? (
            <>
              {data.status === 'DRAFT' && (
                <Button
                  variant="subtle"
                  color="red"
                  leftIcon={<IconTrash size={16} />}
                  onClick={() => window.confirm('Hapus draft ini? Kursus kembali ke daftar Baru di katalog.') && del.mutate({ id }, { onSuccess: () => navigate(`${base}/qubisa`) })}
                >
                  Hapus draft
                </Button>
              )}
            </>
          ) : (
            <QubisaStatusBadge status={data.status} size="lg" />
          )
        }
      />
    </>
  );

  // ---- Hanya baca: review Admin Corpu, atau pengajuan yang sedang/sudah diputuskan ----
  if (!editable)
    return (
      <>
        {header}
        <Grid gutter="lg">
          <Grid.Col md={8}>
            <Stack spacing="lg">
              <Ownership rows={ownership} />
              <SubmissionSummary sub={summary} />
            </Stack>
          </Grid.Col>
          <Grid.Col md={4}>
            <Stack spacing="md" sx={{ position: 'sticky', top: 84 }}>
              <Surface>
                {data.canReview ? (
                  <>
                    <SectionLabel>Keputusan Anda</SectionLabel>
                    <Text size="sm" color="dimmed" mb="md">
                      Diajukan {data.ownerLabel} {formatDateTime(data.submittedAt || data.updatedAt)}. Data dari Qubisa tidak perlu diperiksa; cukup isian LMS dan kelasnya.
                    </Text>
                    <ReviewBox d={data} />
                  </>
                ) : (
                  <>
                    <SectionLabel>Status</SectionLabel>
                    <Text size="sm">
                      {{
                        IN_REVIEW: 'Menunggu review Admin Corpu. Anda diberi tahu hasilnya.',
                        REVISION: 'Dikembalikan ke Vendor untuk direvisi. Muncul lagi di antrean setelah Vendor mengirim ulang.',
                        PUBLISHED: 'Sudah terbit.',
                        REJECTED: `Ditolak Admin Corpu.${lastNote ? ` Alasan: ${lastNote}` : ''}`,
                      }[data.status] || ''}
                    </Text>
                  </>
                )}
              </Surface>
              <History items={data.history} />
            </Stack>
          </Grid.Col>
        </Grid>
      </>
    );

  const revisionBanner = isRevision && data.notes?.length > 0 && (
    <Alert mb="lg" color="orange" radius="md" icon={<IconAlertCircle size={18} />} title="Catatan revisi dari Admin Corpu">
      {data.notes.map((n) => n.text).join(' · ')}
    </Alert>
  );
  const batchStep = (
    <BatchStep
      classes={form.classes}
      onChange={setClasses}
      selected={selected}
      onSelect={setSelected}
      showErrors={showErrors}
      vendorId={isVendor ? data.vendorId : null}
      organizerType={summary.organizerType}
      courseFunctions={form.course.jobFunctions || []}
      allRumpun={isAllRumpun(form.course)}
      qubisa={{ missingOf: missingQubisaClass }}
    />
  );
  const bottomBar = (
    <Surface mt="lg" sx={{ position: 'sticky', bottom: 16, zIndex: 10, '@media (max-width: 768px)': { padding: 10, bottom: 8 }, '& button': { flexShrink: 0 } }}>
      <Group position="apart" noWrap spacing="sm" sx={BAR_SX}>
        {!isClass && (
          <Button variant="default" leftIcon={<IconArrowLeft size={16} />} onClick={() => setStep(step - 1)} disabled={step === 1}>
            Kembali
          </Button>
        )}
        <Text size="sm" color="dimmed" align="center" sx={{ minWidth: 0, '@media (max-width: 768px)': { fontSize: 12 }, '@media (max-width: 600px)': { order: -1, width: '100%', maxWidth: '100% !important' } }}>
          {isClass ? '' : `Langkah ${step} dari 3 · `}
          {stepMissing ? `${stepMissing} isian wajib ${isClass || step === 3 ? 'belum lengkap' : 'lagi di langkah ini'}` : isClass || step === 3 ? 'semua isian wajib lengkap' : 'langkah ini sudah lengkap'}
        </Text>
        <Group spacing="sm" noWrap sx={BAR_ACTIONS_SX}>
          <SaveDraftButton loading={savingDraft} onClick={saveNow} />
          {!isClass && step < 3 ? (
            <Button rightIcon={<IconArrowRight size={16} />} onClick={() => setStep(step + 1)}>
              Lanjut
            </Button>
          ) : (
            <Button leftIcon={<SendIcon size={16} />} onClick={tryConfirm}>
              {sendLabel}
            </Button>
          )}
        </Group>
      </Group>
    </Surface>
  );

  return (
    <Box sx={LOCKED}>
      {header}
      {revisionBanner}
      {isClass ? (
        <Stack spacing="lg">
          <Surface>
            <Group position="apart" mb="md">
              <SectionLabel>Kursus</SectionLabel>
              <Badge color="teal" variant="light" size="lg" sx={{ textTransform: 'none' }}>
                Data kursus diwarisi, tidak perlu diisi ulang
              </Badge>
            </Group>
            <CourseSummary course={form.course} compact />
          </Surface>
          {showErrors && m.total > 0 && <Missing m={m} total={m.total} sendLabel={sendLabel} onJump={jump} />}
          {batchStep}
        </Stack>
      ) : (
        <>
          <StepBar steps={steps} step={step} onStep={setStep} done={done} />
          {step === 1 && (
            <Stack spacing="lg">
              <Ownership rows={ownership} />
              <CourseForm qubisa value={form.course} classes={chosen} onChange={(course) => update({ course })} showErrors={showErrors} />
            </Stack>
          )}
          {step === 2 && batchStep}
          {step === 3 && (
            <Stack spacing="lg">
              <Missing m={m} total={m.total} sendLabel={sendLabel} onJump={jump} />
              <Ownership rows={ownership} />
              <SubmissionSummary sub={summary} />
              <History items={data.history} />
            </Stack>
          )}
        </>
      )}
      {bottomBar}

      <Modal opened={confirmOpen} onClose={() => setConfirmOpen(false)} title={<Text weight={700}>{isVendor ? 'Ajukan ke Admin Corpu?' : 'Terbitkan sekarang?'}</Text>} centered radius="md">
        <Text size="sm">
          <b>{chosen.length} kelas</b> dari {data.catalog.title}. {nextText}
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirmOpen(false)}>
            Batal
          </Button>
          <Button leftIcon={<SendIcon size={16} />} loading={save.isLoading || publish.isLoading || submit.isLoading} onClick={send}>
            {isVendor ? 'Ajukan' : 'Terbitkan'}
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}
