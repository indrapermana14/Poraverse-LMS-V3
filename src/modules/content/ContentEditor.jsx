import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Button,
  Group,
  Loader,
  Menu,
  Modal,
  NumberInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Timeline,
  UnstyledButton,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { showNotification } from '@mantine/notifications';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconCheck,
  IconCircleCheck,
  IconCloudCheck,
  IconCopy,
  IconFileExport,
  IconFileImport,
  IconGripVertical,
  IconInfoCircle,
  IconListNumbers,
  IconLock,
  IconPencil,
  IconPlus,
  IconSend,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';
import dayjs from 'dayjs';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { getContentCopy } from '@/data/api';
import { uid } from '@/data/db';
import { useConfirmContent, useContentClass, useSaveContent, useSubmitContent, useTrainers } from '@/data/hooks';
import {
  CHAPTER_TYPES,
  CONTENT_STATUS,
  canEditContent,
  classTrainerIds,
  contentProgress,
  contentSections,
  missingChapter,
  missingTest,
} from '@/data/rules';
import { formatDate, formatDateTime, formatMinutes, historyActor } from '@/data/format';
import { PageLoader, SectionLabel, Surface } from '@/components/ui';
import QuestionsEditor from './QuestionsEditor';
import ImportDialog from './ImportDialog';
import CopyToClassDialog from './CopyToClassDialog';
import { cloneChapter } from './contentImport';
import TrainerPicker from '@/modules/trainer/components/TrainerPicker';
import VideoUpload, { VideoJobsContext, useLessonVideoJobs, withVideo } from './VideoUpload';

export function newChapter() {
  return { id: uid('ch'), title: '', type: 'video', minutes: '', url: '', summary: '', points: [] };
}

export function VendorEditNote({ item }) {
  if (!item?.editedByVendor) return null;
  return (
    <Group
      spacing={8}
      noWrap
      mb="md"
      p={10}
      sx={{ background: '#FFFAEB', border: '1px solid #FEDF89', borderRadius: 10, color: '#B54708' }}
    >
      <IconPencil size={16} />
      <Text size="sm">
        Diubah {item.editedByVendor.by || 'Vendor'} {formatDateTime(item.editedByVendor.at)}: {item.editedByVendor.fields.join(', ')}
      </Text>
    </Group>
  );
}

// onDuplicate: salinan tepat di bawah chapter ini. onCopyTo: salin ke kelas lain
// (hanya di editor materi kelas terbit; di dalam pengajuan tidak ada).
export function ChapterForm({ chapter, index, onChange, onRemove, onDuplicate, onCopyTo, showErrors, serverItem, notesSlot }) {
  const missing = showErrors ? missingChapter(chapter) : [];
  const has = (label) => missing.includes(label);
  const type = CHAPTER_TYPES[chapter.type];
  const fileRef = useRef(null);

  return (
    <Surface>
      {notesSlot}
      <VendorEditNote item={serverItem} />
      <Group position="apart" mb="md" align="flex-start">
        <Box>
          <SectionLabel>Chapter {index + 1}</SectionLabel>
          <Text weight={700} size="lg" mt={-4}>
            {chapter.title || 'Chapter tanpa nama'}
          </Text>
        </Box>
        <Group spacing={4}>
          {onDuplicate && (
            <Button variant="subtle" size="xs" leftIcon={<IconCopy size={14} />} onClick={onDuplicate}>
              Duplikat
            </Button>
          )}
          {onCopyTo && (
            <Button variant="subtle" size="xs" leftIcon={<IconFileExport size={14} />} onClick={onCopyTo}>
              Salin ke kelas lain
            </Button>
          )}
          <Button variant="subtle" color="red" size="xs" leftIcon={<IconTrash size={14} />} onClick={onRemove}>
            Hapus chapter
          </Button>
        </Group>
      </Group>
      <Stack spacing="md">
        <Box>
          <Text size="sm" weight={500} mb={6}>
            Tipe chapter
          </Text>
          <SegmentedControl
            value={chapter.type || 'video'}
            onChange={(t) => onChange({ ...chapter, type: t })}
            data={Object.entries(CHAPTER_TYPES).map(([value, t]) => ({ value, label: t.label }))}
          />
        </Box>
        <Group grow align="flex-start">
          <TextInput
            label="Nama chapter"
            placeholder="Contoh: Penanganan luka ringan"
            value={chapter.title}
            onChange={(e) => onChange({ ...chapter, title: e.currentTarget.value })}
            error={has('Nama chapter') ? 'Wajib diisi' : null}
            sx={{ flex: 3 }}
          />
          <NumberInput
            label="Learning Hours (menit)"
            description="Dicatat ke peserta saat chapter selesai."
            min={1}
            max={600}
            hideControls
            value={chapter.minutes === '' ? undefined : Number(chapter.minutes)}
            onChange={(v) => onChange({ ...chapter, minutes: v ?? '' })}
            error={has('Learning Hours') ? 'Wajib diisi' : null}
            sx={{ maxWidth: 220 }}
          />
        </Group>

        {chapter.type === 'video' && (
          <VideoUpload
            jobKey={chapter.id}
            video={chapter.video || null}
            error={has(type.fieldLabel) ? 'Unggah video materi' : null}
            onChange={(video) => onChange(withVideo(chapter, video))}
          />
        )}
        {chapter.type === 'link' && (
          <TextInput
            label="Tautan materi"
            description="Halaman di luar Portaverse yang dibuka peserta."
            placeholder="https://"
            value={chapter.url || ''}
            onChange={(e) => onChange({ ...chapter, url: e.currentTarget.value })}
            error={has(type.fieldLabel) ? 'Wajib diisi' : null}
          />
        )}
        {chapter.type === 'artikel' && (
          <Textarea
            label="Isi artikel"
            placeholder="Tulis isi materi"
            autosize
            minRows={8}
            value={chapter.body || ''}
            onChange={(e) => onChange({ ...chapter, body: e.currentTarget.value })}
            error={has(type.fieldLabel) ? 'Wajib diisi' : null}
          />
        )}
        {chapter.type === 'dokumen' && (
          <Box>
            <Text size="sm" weight={500} mb={6}>
              Berkas dokumen
            </Text>
            <Group spacing="sm">
              <input
                ref={fileRef}
                type="file"
                accept=".pdf,.pptx,.docx"
                hidden
                onChange={(e) => {
                  const f = e.currentTarget.files?.[0];
                  if (f) onChange({ ...chapter, fileName: f.name });
                }}
              />
              <Button variant="default" leftIcon={<IconUpload size={16} />} onClick={() => fileRef.current?.click()}>
                {chapter.fileName ? 'Ganti berkas' : 'Pilih berkas'}
              </Button>
              <Text size="sm" color={chapter.fileName ? undefined : has(type.fieldLabel) ? 'red' : 'dimmed'}>
                {chapter.fileName || 'PDF, PPTX, atau DOCX. Belum ada berkas.'}
              </Text>
            </Group>
          </Box>
        )}
        {chapter.type === 'kuis' && (
          <Box>
            <Text size="sm" weight={500} mb={6}>
              Soal kuis
            </Text>
            <QuestionsEditor
              types={['mc']}
              questions={chapter.questions || []}
              onChange={(questions) => onChange({ ...chapter, questions })}
              showErrors={showErrors}
            />
          </Box>
        )}

        <Textarea
          label="Ringkasan (opsional)"
          placeholder="Satu atau dua kalimat tentang isi chapter"
          autosize
          minRows={2}
          value={chapter.summary || ''}
          onChange={(e) => onChange({ ...chapter, summary: e.currentTarget.value })}
        />
        <Textarea
          label="Poin penting (opsional)"
          description="Satu poin per baris. Tampil di bawah materi untuk peserta."
          autosize
          minRows={2}
          value={(chapter.points || []).join('\n')}
          onChange={(e) => onChange({ ...chapter, points: e.currentTarget.value.split('\n') })}
        />
      </Stack>
    </Surface>
  );
}

export function TestForm({ kind, test, cls, onChange, onCopyTo, showErrors, serverItem, notesSlot }) {
  const missing = showErrors ? missingTest(test) : [];
  const isPost = kind === 'post';
  return (
    <Surface>
      {notesSlot}
      <VendorEditNote item={serverItem} />
      <Group position="apart" mb="md" align="flex-start">
        <Box>
          <SectionLabel>{isPost ? 'Post-test' : 'Pre-test'}</SectionLabel>
          <Text weight={700} size="lg" mt={-4}>
            {isPost ? 'Post-test' : 'Pre-test'}
          </Text>
        </Box>
        {onCopyTo && (
          <Button variant="subtle" size="xs" leftIcon={<IconFileExport size={14} />} onClick={onCopyTo}>
            Salin ke kelas lain
          </Button>
        )}
      </Group>
      <Group align="flex-start" spacing="lg" mb="lg">
        <NumberInput
          label="Durasi (menit)"
          min={1}
          max={240}
          hideControls
          value={test.durationMinutes === '' ? undefined : Number(test.durationMinutes)}
          onChange={(v) => onChange({ ...test, durationMinutes: v ?? '' })}
          error={missing.includes('Durasi') ? 'Wajib diisi' : null}
          sx={{ width: 160, maxWidth: '100%' }}
        />
        <Box sx={{ background: '#F8FAFC', borderRadius: 10, padding: '8px 12px', flex: 1, flexGrow: '1 !important' }}>
          <Group spacing={6} noWrap>
            <IconInfoCircle size={16} color="#667085" />
            <Text size="sm" color="dimmed">
              {isPost
                ? cls.certificates?.includes('completion')
                  ? `Batas lulus ${cls.passingGrade} dan ${test.maxAttempts || 3} kesempatan diambil dari pengaturan kelas.`
                  : 'Kelas ini hanya memberi Sertifikat Kehadiran, jadi nilai post-test tidak menentukan sertifikat.'
                : 'Pre-test mengukur pengetahuan awal dan tidak menentukan kelulusan.'}
            </Text>
          </Group>
        </Box>
      </Group>
      <QuestionsEditor
        scoring
        questions={test.questions || []}
        onChange={(questions) => onChange({ ...test, questions })}
        showErrors={showErrors}
      />
    </Surface>
  );
}

// videoJobs: proses video per id chapter (lihat useLessonVideoJobs); barisnya diberi penanda.
export function Outline({ draft, selected, onSelect, onAdd, onImport, onReorder, canEdit, showErrors, noteKeys = [], videoJobs = {} }) {
  const sections = contentSections(draft);
  const byKey = Object.fromEntries(sections.map((s) => [s.key, s]));
  const [dragIndex, setDragIndex] = useState(null);
  const total = (draft.chapters || []).reduce((sum, c) => sum + (Number(c.minutes) || 0), 0);
  const pr = contentProgress(draft);

  const Row = ({ k, label, icon, draggableIndex, minutes }) => {
    const s = byKey[k];
    const ok = s && s.missing.length === 0;
    const active = selected === k;
    return (
      <UnstyledButton
        onClick={() => onSelect(k)}
        draggable={canEdit && draggableIndex !== undefined}
        onDragStart={() => setDragIndex(draggableIndex)}
        onDragOver={(e) => draggableIndex !== undefined && e.preventDefault()}
        onDrop={() => {
          if (dragIndex !== null && draggableIndex !== undefined && dragIndex !== draggableIndex) onReorder(dragIndex, draggableIndex);
          setDragIndex(null);
        }}
        sx={(t) => ({
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '9px 10px',
          borderRadius: 10,
          background: active ? t.colors.pelindo[0] : 'transparent',
          '&:hover': { background: active ? t.colors.pelindo[0] : t.colors.gray[0] },
        })}
      >
        {icon}
        <Text size="sm" weight={active ? 700 : 500} lineClamp={1} sx={{ flex: 1, flexGrow: '1 !important' }}>
          {label}
        </Text>
        {minutes ? (
          <Text size="xs" color="dimmed">
            {formatMinutes(minutes)}
          </Text>
        ) : null}
        {noteKeys.includes(k) && <Badge size="xs" color="orange" variant="filled">Catatan</Badge>}
        {videoJobs[k] ? (
          <Group spacing={4} noWrap title="Video sedang diproses">
            <Loader size={12} />
            <Text size="xs" color="pelindo" weight={600}>
              {videoJobs[k].phase === 'compress' ? `${videoJobs[k].pct}%` : videoJobs[k].phase === 'upload' ? 'Unggah' : 'Periksa'}
            </Text>
          </Group>
        ) : ok ? (
          <IconCheck size={16} color="#12B886" />
        ) : (
          <IconAlertTriangle size={16} color={showErrors ? '#D92D20' : '#F79009'} />
        )}
      </UnstyledButton>
    );
  };

  return (
    <Surface p="md">
      <SectionLabel>Kerangka kelas</SectionLabel>
      <Stack spacing={2}>
        {draft.preTest && <Row k="pre" label="Pre-test" icon={<IconListNumbers size={16} color="#667085" />} />}
        {(draft.chapters || []).map((c, i) => (
          <Row
            key={c.id}
            k={c.id}
            draggableIndex={i}
            label={`${i + 1}. ${c.title || 'Tanpa nama'}`}
            minutes={Number(c.minutes) || 0}
            icon={<IconGripVertical size={16} color="#98A2B3" style={{ cursor: canEdit ? 'grab' : 'default' }} />}
          />
        ))}
        {canEdit && (
          <Stack spacing={6} my={6}>
            <Button variant="default" size="xs" leftIcon={<IconPlus size={14} />} onClick={onAdd}>
              Tambah chapter
            </Button>
            {onImport && (
              <Button variant="subtle" size="xs" leftIcon={<IconFileImport size={14} />} onClick={onImport}>
                Impor chapter dari berkas
              </Button>
            )}
          </Stack>
        )}
        {draft.postTest && <Row k="post" label="Post-test" icon={<IconListNumbers size={16} color="#667085" />} />}
      </Stack>
      <Box mt="md" pt="sm" sx={{ borderTop: '1px solid #EEF1F5' }}>
        <Text size="sm">
          Total <b>{formatMinutes(total)}</b> Learning Hours
        </Text>
        <Text size="xs" color={pr.complete ? 'teal' : 'dimmed'} mt={2}>
          {pr.complete ? 'Semua bagian lengkap' : `${pr.missingCount} isian belum lengkap · ${pr.done} dari ${pr.total} bagian lengkap`}
        </Text>
        {canEdit && (draft.chapters || []).length > 1 && (
          <Text size="xs" color="dimmed" mt={6}>
            Geser chapter untuk mengubah urutan.
          </Text>
        )}
      </Box>
    </Surface>
  );
}

function StatusBanner({ cls, role, canEdit }) {
  if (role === 'admin') {
    const ready = cls.contentStatus === 'READY';
    return (
      <Alert color={ready ? 'orange' : 'blue'} icon={<IconInfoCircle size={18} />} radius="md" mb="lg">
        <Text size="sm">
          {ready
            ? 'Materi ini sudah dipakai peserta. Ubahan Anda langsung berlaku dan ditandai "Diubah Admin Corpu".'
            : `Status: ${CONTENT_STATUS[cls.contentStatus].label}. Sebagai Admin Corpu Anda bisa mengubah dan mengonfirmasi materi kapan pun.`}
        </Text>
      </Alert>
    );
  }
  const vendorEdited = [cls.preTest, ...(cls.chapters || []), cls.postTest].filter((x) => x?.editedByVendor).length;
  let color = 'blue';
  let icon = <IconInfoCircle size={18} />;
  let text = null;
  if (role === 'subcon') {
    if (cls.contentStatus === 'WAITING_VENDOR') {
      color = 'yellow';
      icon = <IconLock size={18} />;
      text = `Dikirim ke Vendor ${formatDateTime(cls.contentSubmittedAt)}. Materi terkunci; Vendor bisa mengubah langsung lalu mengonfirmasi, dan setiap ubahan akan ditandai di sini.`;
    } else if (cls.contentStatus === 'READY') {
      color = 'teal';
      icon = <IconCircleCheck size={18} />;
      text = `Materi dikonfirmasi Vendor ${formatDateTime(cls.contentConfirmedAt)} dan dipakai peserta.${vendorEdited ? ` ${vendorEdited} bagian diubah Vendor (ditandai kuning).` : ''}`;
    }
  } else if (role === 'vendor') {
    if (cls.contentStatus === 'WAITING_VENDOR') {
      color = 'yellow';
      icon = <IconPencil size={18} />;
      text = `Dikirim ${cls.subconName} ${formatDateTime(cls.contentSubmittedAt)}. Anda bisa mengubah langsung; setiap ubahan dicatat dan terlihat oleh Subcon. Tekan Konfirmasi materi bila sudah sesuai.`;
    } else if (!cls.subconId && canEdit) {
      text = 'Anda mengerjakan materi kelas ini sendiri (tanpa Subcon). Susun chapter dan tes di sini, lalu tekan Tandai materi siap. Tidak perlu langkah konfirmasi lagi.';
    } else if (cls.contentStatus === 'READY') {
      color = 'teal';
      icon = <IconCircleCheck size={18} />;
      text = `Materi sudah dikonfirmasi ${formatDateTime(cls.contentConfirmedAt)} dan dipakai peserta.`;
    } else {
      icon = <IconLock size={18} />;
      text = `${cls.subconName} sedang menyusun materi. Anda bisa memeriksa dan mengubahnya setelah dikirim.`;
    }
  }
  if (!text) return null;
  return (
    <Alert color={color} icon={icon} radius="md" mb="lg">
      <Text size="sm">{text}</Text>
    </Alert>
  );
}

export default function ContentEditor({ role }) {
  const { classId } = useParams();
  const navigate = useNavigate();
  const { data: cls, isLoading } = useContentClass(classId);
  const trainers = useTrainers();
  const save = useSaveContent();
  const submit = useSubmitContent();
  const confirm = useConfirmContent();

  const [draft, setDraft] = useState(null);
  const [selected, setSelected] = useState(null);
  const [showErrors, setShowErrors] = useState(false);
  const [modal, setModal] = useState(null); // 'send' | 'confirm' | 'leave' | 'import' | {copyFrom} | {removeId} | {copyTo}
  const [saveState, setSaveState] = useState('saved');
  const [savedAt, setSavedAt] = useState(null);
  const loadedFor = useRef(null);
  const lastSaved = useRef(null);
  const [debounced] = useDebouncedValue(draft, 700);
  const canEdit = canEditContent(cls, role);
  const chapterName = (id) => {
    const i = (draft?.chapters || []).findIndex((c) => c.id === id);
    return i < 0 ? 'Chapter' : `Chapter ${i + 1}${draft.chapters[i].title ? ` (${draft.chapters[i].title})` : ''}`;
  };
  // Kompres video dipegang di sini supaya tetap berjalan saat pindah chapter.
  const videoJobs = useLessonVideoJobs({
    onDone: (id, video) => {
      setDraft((d) => ({ ...d, chapters: d.chapters.map((c) => (c.id === id ? withVideo(c, video) : c)) }));
      if (selected !== id) showNotification({ color: 'teal', title: 'Video selesai diunggah', message: `${chapterName(id)} sudah berisi video.` });
    },
    onFail: (id, message) => selected !== id && showNotification({ color: 'red', title: `Video ${chapterName(id)} gagal diproses`, message, autoClose: false }),
  });
  const videoBusy = Object.keys(videoJobs.jobs).length > 0;
  const backTo = role === 'subcon' ? '/subcon' : role === 'admin' ? '/crpu/tugas' : '/vendor/tugas';

  useEffect(() => {
    if (cls && loadedFor.current !== cls.id) {
      loadedFor.current = cls.id;
      lastSaved.current = null;
      setDraft({ chapters: cls.chapters || [], preTest: cls.preTest, postTest: cls.postTest, trainerIds: classTrainerIds(cls) });
      setSelected(cls.preTest ? 'pre' : cls.chapters?.[0]?.id || 'post');
    }
  }, [cls]);

  // Simpan otomatis.
  useEffect(() => {
    if (!debounced || !canEdit) return;
    const snap = JSON.stringify(debounced);
    if (lastSaved.current === null) {
      lastSaved.current = snap;
      return;
    }
    if (snap === lastSaved.current) return;
    lastSaved.current = snap;
    setSaveState('saving');
    save.mutate(
      { classId, role, ...debounced },
      {
        onSuccess: (at) => {
          setSaveState('saved');
          setSavedAt(at);
        },
        onError: () => setSaveState('saved'),
      },
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  if (isLoading || (cls && !draft)) return <PageLoader />;
  if (!cls) return <Navigate to={backTo} replace />;
  // Vendor mengerjakan sendiri (kelas tanpa Subcon): langsung ditandai siap.
  const selfDone = role === 'vendor' && !cls.subconId;

  const pr = contentProgress(draft);
  const st = CONTENT_STATUS[cls.contentStatus];
  const daysLeft = cls.startDate ? dayjs(cls.startDate).startOf('day').diff(dayjs().startOf('day'), 'day') : null;
  const serverById = Object.fromEntries((cls.chapters || []).map((c) => [c.id, c]));
  const chapterIndex = draft.chapters.findIndex((c) => c.id === selected);

  const setChapters = (chapters) => setDraft((d) => ({ ...d, chapters }));
  const addChapter = () => {
    const c = newChapter();
    setChapters([...draft.chapters, c]);
    setSelected(c.id);
  };
  const reorder = (from, to) => {
    const next = [...draft.chapters];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setChapters(next);
  };
  const duplicateChapter = (id) => {
    const idx = draft.chapters.findIndex((c) => c.id === id);
    if (idx < 0) return;
    const copy = cloneChapter(draft.chapters[idx]);
    setChapters([...draft.chapters.slice(0, idx + 1), copy, ...draft.chapters.slice(idx + 1)]);
    setSelected(copy.id);
    showNotification({ color: 'teal', message: `Chapter diduplikat tepat di bawahnya${videoJobs.jobs[id] ? '. Video yang masih diproses tidak ikut tersalin' : ''}.` });
  };
  const importChapters = ({ values, replace }) => {
    if (replace) videoJobs.cancelAll(); // chapter lama diganti semuanya
    setChapters(replace ? values : [...draft.chapters, ...values]);
    if (values[0]) setSelected(values[0].id);
  };
  // Isi yang disalin ke kelas lain diambil dari draft saat dialog dibuka.
  const copyItem = !modal?.copyTo
    ? null
    : modal.copyTo === 'pre' || modal.copyTo === 'post'
      ? { kind: modal.copyTo, test: modal.copyTo === 'pre' ? draft.preTest : draft.postTest }
      : { kind: 'chapter', chapter: draft.chapters.find((c) => c.id === modal.copyTo) };
  const removeChapter = (id) => {
    const idx = draft.chapters.findIndex((c) => c.id === id);
    const next = draft.chapters.filter((c) => c.id !== id);
    videoJobs.cancel(id);
    setChapters(next);
    setSelected(next[Math.max(0, idx - 1)]?.id || (draft.preTest ? 'pre' : draft.postTest ? 'post' : null));
    setModal(null);
  };

  const flushThen = async (fn) => {
    try {
      if (canEdit) await save.mutateAsync({ classId, role, ...draft });
      await fn();
    } catch {
      // galat ditampilkan oleh hook
    }
  };

  const tryPrimary = () => {
    if (!pr.complete) {
      setShowErrors(true);
      const first = contentSections(draft).find((s) => s.missing.length);
      if (first && first.key !== 'no-chapter') setSelected(first.key);
      if (first?.key === 'no-chapter') addChapter();
      showNotification({
        color: 'yellow',
        title: `${pr.missingCount} isian belum lengkap`,
        message: 'Bagian yang belum lengkap ditandai di kerangka kelas.',
      });
      return;
    }
    setModal(role === 'subcon' ? 'send' : 'confirm');
  };

  const applyCopy = async (from) => {
    const copy = await getContentCopy(from.id);
    videoJobs.cancelAll(); // chapter lama diganti semuanya
    setDraft((d) => ({
      ...d,
      chapters: copy.chapters,
      preTest: d.preTest ? copy.preTest || d.preTest : null,
      postTest: d.postTest ? { ...(copy.postTest || d.postTest), maxAttempts: d.postTest.maxAttempts || 3 } : null,
    }));
    setSelected(d => (copy.chapters[0]?.id || d));
    setModal(null);
    showNotification({ color: 'teal', message: `Materi disalin dari ${from.name}. Periksa dan sesuaikan bila perlu.` });
  };

  const pendingTrainers = (trainers.data || []).filter((t) => (draft.trainerIds || []).includes(t.id) && t.status === 'PENDING');

  return (
    <>
      <Button variant="subtle" leftIcon={<IconArrowLeft size={16} />} px={0} mb="sm" onClick={() => (videoBusy ? setModal('leave') : navigate(backTo))}>
        {role === 'subcon' ? 'Tugas Saya' : 'Tugas Saya'}
      </Button>

      <Surface mb="lg">
        <Group position="apart" align="flex-start" spacing="md">
          <Box sx={{ minWidth: 0, flex: 1, flexGrow: '1 !important' }}>
            <Group spacing={8} mb={4}>
              <Badge color={st.color} variant="light" sx={{ textTransform: 'none' }}>
                {st.label}
              </Badge>
              <Text size="sm" color="dimmed">
                {cls.subconName ? `Subcon: ${cls.subconName}` : 'Tanpa Subcon'}
              </Text>
            </Group>
            <Text weight={700} sx={{ fontSize: 22 }} lineClamp={2}>
              {cls.course.title} · {cls.name}
            </Text>
            <Text size="sm" color="dimmed" mt={2}>
              Tenggat {formatDate(cls.startDate)}
              {daysLeft !== null && cls.contentStatus !== 'READY'
                ? daysLeft >= 0
                  ? ` · sisa ${daysLeft} hari`
                  : ` · lewat ${Math.abs(daysLeft)} hari`
                : ''}
            </Text>
          </Box>
        </Group>
        <Box mt="md" sx={{ maxWidth: 720 }}>
          <TrainerPicker
            label="Trainer kelas"
            value={draft.trainerIds || []}
            onChange={(ids) => setDraft((d) => ({ ...d, trainerIds: ids }))}
            disabled={!canEdit}
          />
        </Box>
        {pendingTrainers.length > 0 && (
          <Text size="xs" color="orange" mt={6}>
            {pendingTrainers.map((t) => t.name).join(', ')} masih menunggu verifikasi CRPU.
          </Text>
        )}
        {canEdit && (
          <Group position="apart" mt="md" pt="md" sx={{ borderTop: '1px solid #EEF1F5' }}>
            {saveState === 'saving' ? (
              <Group spacing={6}>
                <Loader size={14} />
                <Text size="sm" color="dimmed">
                  Menyimpan…
                </Text>
              </Group>
            ) : (
              <Group spacing={6}>
                <IconCloudCheck size={18} color="#12B886" />
                <Text size="sm" color="dimmed">
                  Tersimpan otomatis{savedAt ? ` · ${formatDateTime(savedAt).split(', ')[1]}` : ''}
                </Text>
              </Group>
            )}
            <Group spacing="sm">
              {cls.siblings.length > 0 && (
                <Menu position="bottom-end" width={280} shadow="md">
                  <Menu.Target>
                    <Button variant="default" leftIcon={<IconCopy size={16} />}>
                      Salin dari kelas lain
                    </Button>
                  </Menu.Target>
                  <Menu.Dropdown>
                    <Menu.Label>Kelas lain di kursus ini</Menu.Label>
                    {cls.siblings.map((s) => (
                      <Menu.Item key={s.id} onClick={() => setModal({ copyFrom: s })}>
                        {s.name} · {s.chapters} chapter
                      </Menu.Item>
                    ))}
                  </Menu.Dropdown>
                </Menu>
              )}
              {role === 'subcon' ? (
                <Button leftIcon={<IconSend size={16} />} onClick={tryPrimary}>
                  Kirim ke Vendor
                </Button>
              ) : role === 'admin' && cls.contentStatus === 'READY' ? null : (
                <Button leftIcon={<IconCircleCheck size={16} />} onClick={tryPrimary}>
                  {selfDone ? 'Tandai materi siap' : 'Konfirmasi materi'}
                </Button>
              )}
            </Group>
          </Group>
        )}
      </Surface>

      <StatusBanner cls={cls} role={role} canEdit={canEdit} />

      <Box sx={{ display: 'grid', gridTemplateColumns: '320px minmax(0, 1fr)', gap: 20, alignItems: 'start', '@media (max-width: 1000px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Box sx={{ position: 'sticky', top: 112, '@media (max-width: 1000px)': { position: 'static' } }}>
          <Stack spacing="md">
            <Outline
              draft={draft}
              selected={selected}
              onSelect={setSelected}
              onAdd={addChapter}
              onImport={() => setModal('import')}
              onReorder={reorder}
              canEdit={canEdit}
              showErrors={showErrors}
              videoJobs={videoJobs.jobs}
            />
            <Surface p="md">
              <SectionLabel>Riwayat</SectionLabel>
              <Timeline active={cls.contentHistory.length - 1} bulletSize={12} lineWidth={2}>
                {cls.contentHistory.map((h, i) => (
                  <Timeline.Item key={i} title={<Text size="xs" weight={600}>{h.action}</Text>}>
                    <Text size="xs" color="dimmed">
                      {historyActor(h)} · {formatDateTime(h.at)}
                    </Text>
                    {h.note && <Text size="xs">{h.note}</Text>}
                  </Timeline.Item>
                ))}
              </Timeline>
            </Surface>
          </Stack>
        </Box>

        <Box component="fieldset" disabled={!canEdit} sx={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}>
          {selected === 'pre' && draft.preTest && (
            <TestForm
              kind="pre"
              test={draft.preTest}
              cls={cls}
              onChange={(preTest) => setDraft((d) => ({ ...d, preTest }))}
              onCopyTo={canEdit ? () => setModal({ copyTo: 'pre' }) : undefined}
              showErrors={showErrors}
              serverItem={cls.preTest}
            />
          )}
          {selected === 'post' && draft.postTest && (
            <TestForm
              kind="post"
              test={draft.postTest}
              cls={cls}
              onChange={(postTest) => setDraft((d) => ({ ...d, postTest }))}
              onCopyTo={canEdit ? () => setModal({ copyTo: 'post' }) : undefined}
              showErrors={showErrors}
              serverItem={cls.postTest}
            />
          )}
          {chapterIndex >= 0 && (
            <VideoJobsContext.Provider value={videoJobs}>
              <ChapterForm
                key={selected}
                chapter={draft.chapters[chapterIndex]}
                index={chapterIndex}
                onChange={(c) => setChapters(draft.chapters.map((x, j) => (j === chapterIndex ? c : x)))}
                onRemove={() => setModal({ removeId: selected })}
                onDuplicate={canEdit ? () => duplicateChapter(selected) : undefined}
                onCopyTo={canEdit ? () => setModal({ copyTo: selected }) : undefined}
                showErrors={showErrors}
                serverItem={serverById[selected]}
              />
            </VideoJobsContext.Provider>
          )}
          {!draft.chapters.length && !['pre', 'post'].includes(selected) && (
            <Surface>
              <Stack align="center" py="xl" spacing="sm">
                <ThemeIcon size={48} radius="xl" variant="light">
                  <IconPlus size={24} />
                </ThemeIcon>
                <Text weight={600}>Belum ada chapter</Text>
                <Text size="sm" color="dimmed" align="center">
                  Tambahkan chapter pertama{cls.siblings.length ? ', atau salin materi dari kelas lain di kursus ini' : ''}.
                </Text>
                {canEdit && (
                  <Group spacing="sm">
                    <Button leftIcon={<IconPlus size={16} />} onClick={addChapter}>
                      Tambah chapter
                    </Button>
                    <Button variant="default" leftIcon={<IconFileImport size={16} />} onClick={() => setModal('import')}>
                      Impor dari berkas
                    </Button>
                  </Group>
                )}
              </Stack>
            </Surface>
          )}
        </Box>
      </Box>

      <ImportDialog opened={modal === 'import'} onClose={() => setModal(null)} kind="chapter" existingCount={draft.chapters.length} onApply={importChapters} />
      <CopyToClassDialog
        opened={!!copyItem && (copyItem.kind !== 'chapter' || !!copyItem.chapter)}
        onClose={() => setModal(null)}
        classId={classId}
        role={role}
        item={copyItem && (copyItem.kind !== 'chapter' || copyItem.chapter) ? copyItem : null}
        videoBusy={copyItem?.kind === 'chapter' && !!videoJobs.jobs[modal?.copyTo]}
      />

      <Modal opened={modal === 'leave'} onClose={() => setModal(null)} centered title={<Text weight={700}>Video masih diproses</Text>}>
        <Text size="sm">Kalau Anda keluar dari halaman ini, video yang sedang dikompres dibatalkan dan harus diunggah ulang. Isian lain sudah tersimpan.</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => navigate(backTo)}>
            Keluar dan batalkan
          </Button>
          <Button onClick={() => setModal(null)}>Tetap di sini</Button>
        </Group>
      </Modal>

      <Modal opened={modal === 'send'} onClose={() => setModal(null)} centered title={<Text weight={700}>Kirim materi ke Vendor?</Text>}>
        <Text size="sm">
          Setelah dikirim, materi terkunci untuk Anda. Vendor bisa mengubah langsung lalu mengonfirmasi; setiap ubahan Vendor
          akan ditandai di halaman ini.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setModal(null)}>
            Batal
          </Button>
          <Button
            leftIcon={<IconSend size={16} />}
            loading={submit.isLoading}
            onClick={() =>
              flushThen(async () => {
                await submit.mutateAsync(classId);
                setModal(null);
                showNotification({ color: 'teal', message: 'Materi dikirim ke Vendor.' });
                navigate('/subcon');
              })
            }
          >
            Kirim
          </Button>
        </Group>
      </Modal>

      <Modal opened={modal === 'confirm'} onClose={() => setModal(null)} centered title={<Text weight={700}>{selfDone ? 'Tandai materi siap?' : 'Konfirmasi materi?'}</Text>}>
        <Text size="sm">
          Materi langsung dipakai peserta yang sudah terdaftar. Ruang belajar mereka terbuka sesuai jadwal kelas.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setModal(null)}>
            Batal
          </Button>
          <Button
            loading={confirm.isLoading}
            onClick={() =>
              flushThen(async () => {
                await confirm.mutateAsync(classId);
                setModal(null);
                showNotification({ color: 'teal', message: selfDone ? 'Materi siap dipakai peserta.' : 'Materi dikonfirmasi dan siap dipakai peserta.' });
                navigate(backTo);
              })
            }
          >
            {selfDone ? 'Tandai siap' : 'Konfirmasi'}
          </Button>
        </Group>
      </Modal>

      <Modal opened={!!modal?.copyFrom} onClose={() => setModal(null)} centered title={<Text weight={700}>Salin materi?</Text>}>
        <Text size="sm">
          Semua chapter dan soal di kelas ini akan diganti dengan salinan dari <b>{modal?.copyFrom?.name}</b>. Anda tetap bisa
          mengubahnya setelah disalin.
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setModal(null)}>
            Batal
          </Button>
          <Button onClick={() => applyCopy(modal.copyFrom)}>Salin</Button>
        </Group>
      </Modal>

      <Modal opened={!!modal?.removeId} onClose={() => setModal(null)} centered title={<Text weight={700}>Hapus chapter ini?</Text>}>
        <Text size="sm">Chapter dan isinya akan dihapus dari kelas ini.</Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setModal(null)}>
            Batal
          </Button>
          <Button color="red" onClick={() => removeChapter(modal.removeId)}>
            Hapus
          </Button>
        </Group>
      </Modal>
    </>
  );
}

