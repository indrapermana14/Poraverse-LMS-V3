import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Modal,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  ThemeIcon,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { showNotification } from '@mantine/notifications';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconCircleCheck,
  IconDeviceFloppy,
  IconPlus,
  IconSend,
  IconWorldUpload,
} from '@tabler/icons-react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { usePartners, usePublishDirect, useSaveDraft, useScope, useSendDraftAsRequest, useSubmission, useSubmitSubmission } from '@/data/hooks';
import {
  ancestorIds,
  emptyClass,
  entityById,
  entityTree,
  METHODS,
  missingClassDetail,
  missingClassFields,
  missingClassMaterial,
  missingCourseFields,
  missingForSubmission,
} from '@/data/rules';
import { formatDateRange } from '@/data/format';
import SubmissionSummary, { CourseSummary } from '@/components/SubmissionSummary';
import { PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import StepBar from '@/components/StepBar';
import ClassEditor from '../components/ClassEditor';
import BatchStep, { batchMissing } from '../components/BatchStep';
import CourseForm from '../components/CourseForm';
import MaterialStep, { ClassMaterial } from '../components/MaterialStep';
import { FREEZE_HINT, useCanStartNew } from '@/components/VendorAccess';
import { isAllRumpun } from '@/data/orgData';

// Bilah tombol bawah. Di ponsel: Kembali dan Simpan draft sebaris, tombol utama selebar layar.
export const BAR_SX = { '@media (max-width: 600px)': { flexWrap: 'wrap', '& > button': { flex: '1 1 40%' } } };
export const BAR_ACTIONS_SX = { flexShrink: 0, '@media (max-width: 600px)': { display: 'contents', '& > button': { flex: '1 1 40%' }, '& > button:last-of-type': { flex: '1 1 100%' } } };

// Simpan sekarang tanpa pindah halaman; isian tetap disimpan otomatis di belakang layar.
export function SaveDraftButton(props) {
  return (
    <Button variant="default" leftIcon={<IconDeviceFloppy size={16} />} {...props}>
      Simpan draft
    </Button>
  );
}

// Isian tambahan langkah 1: entitas tujuan (Vendor) atau entitas pemilik dan
// penyelenggara (Admin Corpu).
function MetaCard({ isAdmin, locked, meta, onChange, scope, partners, showErrors }) {
  if (isAdmin) {
    const tree = entityTree(scope.entityId).map((e) => ({
      value: e.id,
      label: `${'— '.repeat(e.depth)}${e.name}`,
    }));
    const vendors = (partners?.vendors || [])
      .filter((v) => v.status === 'ACTIVE')
      .map((v) => ({ value: v.id, label: `${v.name} · ${v.entityName}` }));
    return (
      <Surface mb="lg">
        <SectionLabel>Kepemilikan</SectionLabel>
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
          <Select
            label="Entitas pemilik"
            description="Kursus terlihat dan bisa diatur oleh admin entitas ini dan entitas di atasnya."
            data={tree}
            value={meta.targetEntityId || null}
            onChange={(v) => onChange({ ...meta, targetEntityId: v })}
            error={showErrors && !meta.targetEntityId ? 'Pilih entitas' : null}
          />
          <Box>
            <Text size="sm" weight={500} mb={4}>
              Penyelenggara
            </Text>
            <SegmentedControl
              value={meta.organizerType || 'corpu'}
              onChange={(v) => onChange({ ...meta, organizerType: v, vendorId: v === 'corpu' ? null : meta.vendorId })}
              data={[
                { value: 'corpu', label: 'Corpu (internal)' },
                { value: 'vendor', label: 'Vendor' },
              ]}
            />
            {meta.organizerType === 'vendor' && (
              <Select
                mt="sm"
                placeholder="Pilih Vendor"
                data={vendors}
                value={meta.vendorId || null}
                onChange={(v) => onChange({ ...meta, vendorId: v })}
                error={showErrors && !meta.vendorId ? 'Pilih Vendor' : null}
                searchable
                nothingFound="Tidak ada Vendor aktif dalam cakupan Anda"
              />
            )}
          </Box>
        </SimpleGrid>
        {meta.organizerType === 'vendor' && (
          <Alert color="blue" radius="md" mt="md" icon={<IconSend size={18} />}>
            Kursus ini dikirim sebagai permintaan ke Vendor. Anda cukup mengisi sampai langkah 2; harga, trainer, contact person, sertifikat, evaluasi, kompetensi, administrasi, dokumen, dan materi
            dilengkapi Vendor. Vendor boleh menyesuaikan isian Anda, lalu pengajuannya tetap Anda review sebelum terbit.
          </Alert>
        )}
      </Surface>
    );
  }
  if (locked) {
    return (
      <Surface mb="lg">
        <SectionLabel>Tujuan pengajuan</SectionLabel>
        <Text size="sm">
          Diajukan ke <b>{entityById(meta.targetEntityId)?.name}</b>, entitas pemilik kursus dari Admin Corpu.
        </Text>
      </Surface>
    );
  }
  const vendor = partners?.vendors?.[0];
  const options = vendor
    ? [vendor.entityId, ...ancestorIds(vendor.entityId)].map((id) => ({ value: id, label: entityById(id)?.name }))
    : [];
  return (
    <Surface mb="lg">
      <SectionLabel>Tujuan pengajuan</SectionLabel>
      <Select
        label="Ajukan ke entitas"
        description="Pengajuan diperiksa Admin Corpu entitas ini atau entitas di atasnya. Bawaannya entitas tempat Anda terdaftar."
        data={options}
        value={meta.targetEntityId || null}
        onChange={(v) => onChange({ ...meta, targetEntityId: v })}
        error={showErrors && !meta.targetEntityId ? 'Pilih entitas tujuan' : null}
        sx={{ maxWidth: 520 }}
      />
    </Surface>
  );
}

function MissingPanel({ check, onJump, isAdmin }) {
  const m = missingForSubmission(check);
  if (m.total === 0) {
    return (
      <Alert color="teal" radius="md" icon={<IconCircleCheck size={20} />} title="Semua isian wajib sudah lengkap">
        {isAdmin ? 'Periksa ringkasan di bawah, lalu terbitkan.' : 'Periksa ringkasan di bawah, lalu kirim ke Admin Corpu.'}
      </Alert>
    );
  }
  const row = (key, text, jump) => (
    <Group key={key} position="apart" noWrap>
      <Text size="sm">{text}</Text>
      <Button size="xs" variant="white" onClick={jump}>
        Lengkapi
      </Button>
    </Group>
  );
  return (
    <Alert color="yellow" radius="md" icon={<IconAlertTriangle size={20} />} title={`${m.total} isian wajib belum lengkap`}>
      <Stack spacing={6} mt={4}>
        {m.course.map((f) => row(f.field, `Tentang kursus · ${f.label}`, () => onJump({ step: 1, field: f.field })))}
        {m.noClass && row('no-class', 'Belum ada kelas', () => onJump({ step: 2, classIndex: 0 }))}
        {m.classes.flatMap((c) => [
          ...c.missing.map((f) =>
            row(`${c.key}-${f.field}-${f.label}`, `${c.name} · ${f.label}`, () => onJump({ step: 2, classIndex: c.index, field: f.field })),
          ),
          ...c.material.map((f) =>
            row(`${c.key}-${f.field}`, `${c.name} · ${f.label}`, () => onJump({ step: 3, classIndex: c.index })),
          ),
        ])}
      </Stack>
    </Alert>
  );
}

export default function SubmissionEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const scope = useScope();
  const isAdmin = scope.kind === 'admin';
  const partners = usePartners();
  const { data: sub, isLoading } = useSubmission(id);
  const saveDraft = useSaveDraft();
  const submit = useSubmitSubmission();
  const canStartNew = useCanStartNew();
  const publish = usePublishDirect();
  const sendRequest = useSendDraftAsRequest();

  const [draft, setDraft] = useState(null);
  const [selected, setSelected] = useState(0);
  const [showErrors, setShowErrors] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const loadedFor = useRef(null);
  const lastSaved = useRef(null);
  const [debounced] = useDebouncedValue(draft, 700);

  const isRequest = isAdmin && draft?.type === 'COURSE' && draft.meta.organizerType === 'vendor';
  const step = Math.min(Number(params.get('langkah')) || 1, isRequest ? 2 : 4);
  // Fase 3: langkah 2 satu halaman (daftar batch + form batch), tanpa sub-langkah.
  const setStep = (n) => {
    setParams({ langkah: String(n) }, { replace: true });
    window.scrollTo({ top: 0 });
  };
  const goNext = () => setStep(step + 1);
  const goBack = () => setStep(step - 1);

  useEffect(() => {
    if (sub && loadedFor.current !== sub.id) {
      loadedFor.current = sub.id;
      lastSaved.current = null;
      setDraft({
        type: sub.type,
        course: sub.course,
        classes: sub.classes,
        notes: sub.notes,
        meta: { targetEntityId: sub.targetEntityId, organizerType: sub.organizerType, vendorId: sub.vendorId },
      });
    }
  }, [sub]);

  // Simpan otomatis setiap ada perubahan (prinsip: tidak ada pekerjaan yang hilang).
  useEffect(() => {
    if (!debounced || !sub || !['DRAFT', 'REVISION'].includes(sub.status)) return;
    const snapshot = JSON.stringify([debounced.course, debounced.classes, debounced.meta]);
    if (lastSaved.current === null) {
      lastSaved.current = snapshot;
      return;
    }
    if (snapshot === lastSaved.current) return;
    lastSaved.current = snapshot;
    saveDraft.mutate({ id, course: debounced.course, classes: debounced.classes, meta: debounced.meta });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const check = useMemo(
    () => (draft ? { type: draft.type, course: draft.course, classes: draft.classes, ...draft.meta, createdBy: sub?.createdBy } : null),
    [draft, sub?.createdBy],
  );
  const done = useMemo(() => {
    if (!draft) return {};
    const courseOk = draft.type !== 'COURSE' || (missingCourseFields(draft.course).length === 0 && !!draft.meta.targetEntityId && (!isRequest || !!draft.meta.vendorId));
    const classesOk = draft.classes.length > 0 && draft.classes.every((c) => batchMissing(c, isRequest).length === 0);
    const materialOk = draft.classes.length > 0 && draft.classes.every((c) => missingClassMaterial(c).length === 0);
    return { 1: courseOk, 2: classesOk, 3: materialOk, 4: false };
  }, [draft, isRequest]);

  if (isLoading || (!draft && sub)) return <PageLoader />;
  if (!sub) return <Navigate to={isAdmin ? '/crpu/buat' : '/vendor/pengajuan'} replace />;
  if (isAdmin && sub.createdBy === 'vendor') return <Navigate to={`/crpu/review/${id}`} replace />;
  if (!['DRAFT', 'REVISION'].includes(sub.status)) {
    return <Navigate to={isAdmin ? `/crpu/kursus/${sub.courseId}` : `/vendor/pengajuan/${id}`} replace />;
  }

  const isRevision = sub.status === 'REVISION';
  const isClass = sub.type === 'CLASS';
  const missing = missingForSubmission(check);
  const openNotes = (sub.notes || []).filter((n) => !n.resolved);
  const steps = [
    { n: 1, label: 'Tentang kursus' },
    { n: 2, label: 'Kelas dan jadwal' },
    { n: 3, label: 'Materi' },
    { n: 4, label: isAdmin ? 'Periksa dan terbitkan' : 'Periksa dan kirim' },
  ].slice(0, isRequest ? 2 : 4);
  const lastStep = steps.length;
  // Temuan UX 2026-11-18: hitung isian kosong per langkah supaya angka di bawah
  // tidak terasa berat sejak langkah 1 (sisanya ditampilkan sebagai keterangan).
  const missingByStep = {
    1: missing.course.length,
    2: missing.classes.reduce((n, c) => n + c.missing.length, 0) + (missing.noClass ? 1 : 0),
    3: missing.classes.reduce((n, c) => n + c.material.length, 0),
  };
  const stepMissing = missingByStep[step];
  const subForMaterial = { organizerType: draft.meta.organizerType, vendorId: draft.meta.vendorId };
  // Vendor penyelenggara menentukan template Vendor mana yang boleh dipilih.
  const classVendorId = draft.meta.organizerType === 'vendor' ? draft.meta.vendorId || sub.vendorId : isAdmin ? null : sub.vendorId;
  // Kepemilikan ditampilkan di langkah 4 dan dialog konfirmasi supaya pengguna
  // tahu kursus akan masuk ke entitas mana sebelum terbit atau dikirim.
  const ownerEntityName = entityById(isClass ? sub.baseCourse?.entityId : draft.meta.targetEntityId)?.name;
  const organizerName = isClass
    ? null
    : draft.meta.organizerType === 'vendor'
      ? (partners.data?.vendors || []).find((v) => v.id === draft.meta.vendorId)?.name || 'Vendor belum dipilih'
      : 'Corpu (internal)';
  const ownership = [
    { label: isAdmin || isClass ? 'Entitas pemilik' : 'Diajukan ke entitas', value: ownerEntityName },
    ...(isAdmin && !isClass ? [{ label: 'Penyelenggara', value: organizerName }] : []),
  ];

  const updateClass = (i, next) => setDraft((d) => ({ ...d, classes: d.classes.map((c, j) => (j === i ? next : c)) }));
  // Tambah kelas ke batch tertentu (bawaan: batch terakhir).
  const addClass = () => {
    setDraft((d) => ({ ...d, classes: [...d.classes, emptyClass(d.classes.length + 1)] }));
    setSelected(draft.classes.length);
  };
  const jump = ({ step: s, classIndex, field }) => {
    setShowErrors(true);
    if (typeof classIndex === 'number') setSelected(classIndex);
    if (s === 2 && draft.classes.length === 0) addClass();
    if (!isClass) setStep(s);
    if (field) {
      setTimeout(() => {
        const el = document.getElementById(`field-${field}`);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          el.focus?.();
        }
      }, 450);
    }
  };

  const saveNow = async () => {
    setSavingDraft(true);
    try {
      await saveDraft.mutateAsync({ id, course: draft.course, classes: draft.classes, meta: draft.meta });
      lastSaved.current = JSON.stringify([draft.course, draft.classes, draft.meta]);
      showNotification({ color: 'teal', title: 'Draft disimpan', message: 'Anda bisa melanjutkan kapan saja.' });
    } catch {
      showNotification({ color: 'red', title: 'Draft belum tersimpan', message: 'Coba klik Simpan draft lagi.' });
    } finally {
      setSavingDraft(false);
    }
  };

  const doSubmit = async () => {
    try {
      await saveDraft.mutateAsync({ id, course: draft.course, classes: draft.classes, meta: draft.meta });
      if (isRequest) {
        await sendRequest.mutateAsync({ scope, id });
        setConfirmOpen(false);
        showNotification({ color: 'teal', title: 'Permintaan dikirim', message: `${organizerName} akan menerima atau menolak permintaan ini. Pantau di Tugas Saya.` });
        navigate('/crpu/tugas?tab=berjalan');
        return;
      }
      if (isAdmin) {
        const courseId = await publish.mutateAsync({ id });
        setConfirmOpen(false);
        showNotification({ color: 'teal', title: 'Diterbitkan', message: 'Kursus langsung tampil di katalog peserta.' });
        navigate(`/crpu/kursus/${courseId}`);
        return;
      }
      await submit.mutateAsync(id);
      setConfirmOpen(false);
      showNotification({
        color: 'teal',
        title: isRevision ? 'Revisi dikirim ulang' : 'Pengajuan dikirim',
        message: 'Admin Corpu akan memeriksa pengajuan Anda. Statusnya bisa dipantau di halaman ini.',
      });
      navigate(`/vendor/pengajuan/${id}`);
    } catch {
      setConfirmOpen(false);
    }
  };

  const tryOpenConfirm = () => {
    if (missing.total > 0) {
      setShowErrors(true);
      if (isRequest) {
        if (missing.course.length) setStep(1);
        else {
          // Buka batch pertama yang belum lengkap.
          setSelected(Math.max(0, missing.classes.findIndex((c) => c.missing.length)));
          setStep(2);
        }
      } else if (!isClass) setStep(lastStep);
      return;
    }
    setConfirmOpen(true);
  };

  const title = isAdmin
    ? isClass
      ? 'Tambah kelas'
      : 'Buat kursus'
    : isClass
      ? isRevision
        ? 'Perbaiki pengajuan kelas'
        : 'Ajukan kelas baru'
      : isRevision
        ? 'Perbaiki pengajuan kursus'
        : 'Ajukan kursus baru';
  const blocked = !isAdmin && !canStartNew;
  const primaryLabel = isRequest ? 'Kirim ke Vendor' : isAdmin ? 'Terbitkan' : isRevision ? 'Kirim ulang' : 'Kirim ke Admin Corpu';
  const PrimaryIcon = isAdmin && !isRequest ? IconWorldUpload : IconSend;

  const header = (
    <PageHeader
      title={title}
      subtitle={`${sub.id} · ${
        isRevision
          ? 'Perbaiki bagian yang diberi catatan, lalu kirim ulang'
          : isRequest
            ? 'Permintaan kursus ke Vendor, cukup dua langkah'
            : isAdmin
              ? 'Langsung terbit tanpa review karena dibuat Admin Corpu'
            : 'Simpan draft bila belum selesai, lalu lanjutkan kapan saja'
      }`}
    />
  );

  const revisionBanner = isRevision && openNotes.length > 0 && (
    <Alert color="orange" radius="md" icon={<IconAlertTriangle size={20} />} mb="lg" title={`${openNotes.length} catatan dari Admin Corpu`}>
      {openNotes.map((n) => (
        <Text size="sm" key={n.id}>
          • {n.sectionLabel || (n.section === 'course' ? 'Tentang kursus' : 'Kelas')}: {n.text}
        </Text>
      ))}
    </Alert>
  );

  const confirmModal = (
    <Modal
      opened={confirmOpen}
      onClose={() => setConfirmOpen(false)}
      title={<Text weight={700}>{isRequest ? 'Kirim permintaan ke Vendor?' : isAdmin ? 'Terbitkan sekarang?' : isRevision ? 'Kirim ulang ke Admin Corpu?' : 'Kirim ke Admin Corpu?'}</Text>}
      centered
      radius="md"
    >
      <Stack spacing={6} mb="md" p="sm" sx={(t) => ({ background: t.colors.gray[0], borderRadius: t.radius.md })}>
        {ownership.map((o) => (
          <Group key={o.label} position="apart" noWrap spacing="md">
            <Text size="sm" color="dimmed">
              {o.label}
            </Text>
            <Text size="sm" weight={600} align="right">
              {o.value || 'Belum dipilih'}
            </Text>
          </Group>
        ))}
      </Stack>
      <Text size="sm">
        {isRequest
          ? 'Vendor bisa menerima atau menolak. Bila diterima, Vendor melengkapi dan boleh menyesuaikan isian ini, lalu mengirimnya untuk Anda review sebelum terbit.'
          : isAdmin
          ? 'Kursus dan kelasnya langsung tampil di katalog peserta. Kelas yang materinya diserahkan ke Subcon masuk Tugas Saya Subcon.'
          : 'Setelah dikirim, pengajuan tidak bisa diubah sampai Admin Corpu memberi keputusan: terbitkan, minta revisi, atau tolak. Anda akan melihat statusnya di halaman pengajuan.'}
      </Text>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={() => setConfirmOpen(false)}>
          Batal
        </Button>
        <Button leftIcon={<PrimaryIcon size={16} />} loading={submit.isLoading || saveDraft.isLoading || publish.isLoading || sendRequest.isLoading} onClick={doSubmit}>
          {isAdmin && !isRequest ? 'Terbitkan' : 'Kirim'}
        </Button>
      </Group>
    </Modal>
  );

  const bottomBar = (content) => (
    <Surface mt="lg" sx={{ position: 'sticky', bottom: 16, zIndex: 10, '@media (max-width: 768px)': { padding: 10, bottom: 8 }, '& button': { flexShrink: 0 } }}>
      {content}
    </Surface>
  );

  // ---- Kelas baru di kursus terbit: satu layar ----
  if (isClass) {
    const base = sub.baseCourse;
    return (
      <>
        {header}
        {revisionBanner}
        <Stack spacing="lg">
          <Surface>
            <Group position="apart" mb="md">
              <Box>
                <SectionLabel>Kursus</SectionLabel>
                <Text weight={700} size="lg" mt={-4}>
                  {base?.title}
                </Text>
              </Box>
              <Badge color="teal" variant="light" size="lg" sx={{ textTransform: 'none' }}>
                Data kursus diwarisi, tidak perlu diisi ulang
              </Badge>
            </Group>
            {base && <CourseSummary course={base} compact />}
            {base?.classes?.length > 0 && (
              <Text size="sm" color="dimmed" mt="md">
                Kelas yang sudah ada: {base.classes.map((k) => `${k.name} (${formatDateRange(k.startDate, k.endDate)})`).join(' · ')}
              </Text>
            )}
          </Surface>
          <Text size="sm" color="dimmed">
            Isian dan materi di bawah disalin dari kelas terakhir kursus ini, termasuk peserta wajib dan wallet pembayarnya. Isi jadwal, periksa isian lainnya, lalu{' '}
            {isAdmin ? 'terbitkan' : 'kirim'}.
          </Text>
          {draft.classes[0] && (
            <>
              <ClassEditor
                value={draft.classes[0]}
                index={0}
                onChange={(next) => updateClass(0, next)}
                notes={sub.notes}
                showErrors={showErrors}
                canRemove={false}
                vendorId={classVendorId}
                organizerType={draft.meta.organizerType}
                courseFunctions={sub.baseCourse?.jobFunctions ?? [sub.baseCourse?.jobFunction].filter(Boolean)}
                allRumpun={isAllRumpun(sub.baseCourse)}
              />
              <ClassMaterial
                cls={draft.classes[0]}
                index={0}
                onChange={(next) => updateClass(0, next)}
                sub={subForMaterial}
                notes={sub.notes}
                showErrors={showErrors}
              />
            </>
          )}
          {bottomBar(
            <Group position="apart">
              {missing.total > 0 ? (
                <Group spacing={8}>
                  <IconAlertTriangle size={18} color="#B54708" />
                  <Text size="sm">
                    {missing.total} isian wajib belum lengkap:{' '}
                    {[...(missing.classes[0]?.missing || []), ...(missing.classes[0]?.material || [])]
                      .slice(0, 3)
                      .map((f) => f.label)
                      .join('; ')}
                  </Text>
                </Group>
              ) : (
                <Group spacing={8}>
                  <IconCircleCheck size={18} color="#12B886" />
                  <Text size="sm">Semua isian wajib lengkap.</Text>
                </Group>
              )}
              <Group spacing="sm">
                <SaveDraftButton loading={savingDraft} onClick={saveNow} />
                <Button leftIcon={<PrimaryIcon size={16} />} onClick={tryOpenConfirm} disabled={blocked} title={blocked ? FREEZE_HINT : undefined}>
                  {primaryLabel}
                </Button>
              </Group>
            </Group>,
          )}
        </Stack>
        {confirmModal}
      </>
    );
  }

  // ---- Kursus baru: empat langkah ----
  return (
    <>
      {header}
      {revisionBanner}
      {sub.entityLocked && !isRevision && (
        <Alert color="blue" radius="md" mb="lg" title="Dari permintaan Admin Corpu">
          Data kursus dan kelas sudah terisi dari permintaan. Ubah sesuai kebutuhan dan kondisi Anda, lalu lengkapi harga, trainer, sertifikat, dan materinya.
        </Alert>
      )}
      <StepBar steps={steps} step={step} onStep={setStep} done={done} />

      {step === 1 && (
        <>
          <MetaCard
            isAdmin={isAdmin}
            locked={!!sub.entityLocked}
            meta={draft.meta}
            onChange={(meta) => setDraft((d) => ({ ...d, meta }))}
            scope={scope}
            partners={partners.data}
            showErrors={showErrors}
          />
          <CourseForm classes={draft.classes} value={draft.course} onChange={(course) => setDraft((d) => ({ ...d, course }))} notes={sub.notes} showErrors={showErrors} />
        </>
      )}

      {step === 2 && (
        <>
          <BatchStep
            request={isRequest}
            classes={draft.classes}
            onChange={(classes) => setDraft((d) => ({ ...d, classes }))}
            selected={selected}
            onSelect={setSelected}
            showErrors={showErrors}
            notes={sub.notes}
            vendorId={classVendorId}
            organizerType={draft.meta.organizerType}
            courseFunctions={draft.course?.jobFunctions ?? [draft.course?.jobFunction].filter(Boolean)}
            allRumpun={isAllRumpun(draft.course)}
          />
        </>
      )}

      {step === 3 &&
        (draft.classes.length ? (
          <MaterialStep
            classes={draft.classes}
            selected={Math.min(selected, draft.classes.length - 1)}
            onSelect={setSelected}
            onChangeClass={updateClass}
            sub={subForMaterial}
            notes={sub.notes}
            showErrors={showErrors}
          />
        ) : (
          <Surface>
            <Text color="dimmed">Tambahkan kelas di langkah 2 terlebih dulu.</Text>
          </Surface>
        ))}

      {step === 4 && (
        <Stack spacing="lg">
          <MissingPanel check={check} onJump={jump} isAdmin={isAdmin} />
          <Surface>
            <Group position="apart" align="flex-start">
              <Box>
                <SectionLabel>Kepemilikan</SectionLabel>
                <SimpleGrid cols={ownership.length} spacing="xl" mt={4} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                  {ownership.map((o) => (
                    <Box key={o.label}>
                      <Text size="xs" color="dimmed" weight={500} mb={2}>
                        {o.label}
                      </Text>
                      <Text size="sm" weight={600} color={o.value ? undefined : 'dimmed'}>
                        {o.value || 'Belum dipilih'}
                      </Text>
                    </Box>
                  ))}
                </SimpleGrid>
              </Box>
              <Button size="xs" variant="subtle" onClick={() => setStep(1)}>
                Ubah
              </Button>
            </Group>
          </Surface>
          <SubmissionSummary sub={{ ...sub, course: draft.course, classes: draft.classes }} />
        </Stack>
      )}

      {bottomBar(
        <Group position="apart" noWrap spacing="sm" sx={BAR_SX}>
          <Button variant="default" leftIcon={<IconArrowLeft size={16} />} onClick={goBack} disabled={step === 1}>
            Kembali
          </Button>
          <Text size="sm" color="dimmed" align="center" sx={{ minWidth: 0, '@media (max-width: 768px)': { fontSize: 12 }, '@media (max-width: 600px)': { order: -1, width: '100%', maxWidth: '100% !important' } }}>
            Langkah {step} dari {lastStep}
            {stepMissing === undefined
              ? missing.total > 0
                ? ` · ${missing.total} isian wajib belum lengkap`
                : ' · semua isian wajib lengkap'
              : stepMissing > 0
                ? ` · ${stepMissing} isian wajib lagi di langkah ini`
                : ' · langkah ini sudah lengkap'}
          </Text>
          <Group spacing="sm" noWrap sx={BAR_ACTIONS_SX}>
            <SaveDraftButton loading={savingDraft} onClick={saveNow} />
            {step < lastStep ? (
              <Button rightIcon={<IconArrowRight size={16} />} onClick={goNext}>
                Lanjut
              </Button>
            ) : (
              <Button leftIcon={<PrimaryIcon size={16} />} onClick={tryOpenConfirm} disabled={blocked} title={blocked ? FREEZE_HINT : undefined}>
                {primaryLabel}
              </Button>
            )}
          </Group>
        </Group>,
      )}
      {confirmModal}
    </>
  );
}
