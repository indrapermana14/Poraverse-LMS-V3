import { useEffect, useRef, useState } from 'react';
import {
  ActionIcon,
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  ColorSwatch,
  FileButton,
  Group,
  Image,
  Modal,
  MultiSelect,
  NumberInput,
  Paper,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { useDebouncedValue } from '@mantine/hooks';
import { showNotification } from '@mantine/notifications';
import { useQueryClient } from '@tanstack/react-query';
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconChartBar,
  IconChartPie,
  IconCopy,
  IconEdit,
  IconPhoto,
  IconPlus,
  IconSend,
  IconStar,
  IconTable,
  IconTrash,
  IconX,
} from '@tabler/icons-react';
import { useNavigate, useParams } from 'react-router-dom';
import * as api from '@/data/api';
import { uid } from '@/data/db';
import { ENTITIES } from '@/data/seed';
import {
  ASSESSMENT_CATEGORIES,
  ASSESSMENT_MODULES,
  CHART_TYPES,
  ORGANIZATIONS,
  QUESTION_TYPES,
  RESPONDENT_DIRECTORY,
  RESPONDENT_ROLES,
  chartAllowed,
  defaultChart,
} from '@/data/seedExtra';
import { entityTree } from '@/data/rules';
import { useAssessment, useCurrentUser, useSaveAssessment, useScope } from '@/data/hooks';
import { formatDate, formatDateTime, toDate, toDateString } from '@/data/format';
import { PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import StepBar from '@/components/StepBar';
import RichTextEditor from '@/components/RichTextEditor';
import { compressImage } from '@/components/imageTools';
import { AssessmentBanner, BANNER_COLORS, QuestionInput } from './AssessmentBits';

const FIELDS = ['id', 'title', 'description', 'category', 'module', 'initiator', 'banner', 'color', 'anonymous', 'singleResponse', 'entityId', 'target', 'schedule', 'questions', 'published'];
const pick = (a) => Object.fromEntries(FIELDS.map((f) => [f, JSON.parse(JSON.stringify(a[f] ?? null))]));
const STEPS = [
  { n: 1, label: 'Informasi survey' },
  { n: 2, label: 'Daftar pertanyaan' },
  { n: 3, label: 'Target responden' },
  { n: 4, label: 'Pengaturan' },
  { n: 5, label: 'Review dan publish' },
];
const CHART_ICON = { pie: IconChartPie, bar: IconChartBar, likert: IconStar, table: IconTable };
const newOption = () => ({ id: uid('o'), label: '', points: 0, image: null });
const choiceType = (t) => t === 'single' || t === 'multi';
const notifyError = (e) => showNotification({ color: 'red', title: 'Tidak bisa diproses', message: e.message });

// Perkiraan jumlah responden (sama dengan perhitungan di assessmentApi).
function estimate(t) {
  let n = (t.userIds || []).length;
  if (t.roles.includes('peserta')) n += (t.orgs || []).length ? t.orgs.length * 7 : Math.max(1, t.entityIds.length) * 9;
  if (t.roles.includes('vendor')) n += 6;
  if (t.roles.includes('subcon')) n += 4;
  return n;
}

function ChartPicker({ q, onChange }) {
  return (
    <Box>
      <Group position="apart" mb={6}>
        <Text size="sm" weight={500}>
          Tampilan hasil evaluasi (visualisasi grafik)
        </Text>
        <Text size="xs" color="dimmed">
          Bentuk grafik di halaman analitik saat responden mulai mengisi
        </Text>
      </Group>
      <SimpleGrid cols={4} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        {Object.entries(CHART_TYPES).map(([key, c]) => {
          const allowed = chartAllowed(q.type, key);
          const active = q.chart === key;
          const Icon = CHART_ICON[key];
          return (
            <UnstyledButton
              key={key}
              disabled={!allowed}
              onClick={() => onChange(key)}
              aria-pressed={active}
              sx={(t) => ({
                border: `${active ? 2 : 1}px solid ${active ? t.colors.pelindo[6] : '#E4E8EE'}`,
                background: active ? t.colors.pelindo[0] : '#fff',
                borderRadius: 12,
                padding: active ? 11 : 12,
                opacity: allowed ? 1 : 0.45,
                cursor: allowed ? 'pointer' : 'not-allowed',
              })}
            >
              <ThemeIcon variant={active ? 'filled' : 'light'} size={30} radius="md">
                <Icon size={16} />
              </ThemeIcon>
              <Text size="sm" weight={600} mt={6} color={active ? 'pelindo.7' : undefined}>
                {c.label}
              </Text>
              <Text size="xs" color="dimmed">
                {c.desc}
              </Text>
            </UnstyledButton>
          );
        })}
      </SimpleGrid>
    </Box>
  );
}

function QuestionCard({ q, index, open, onToggle, onChange, onDuplicate, onRemove, locked, canRemove }) {
  const setType = (type) => {
    onChange({
      ...q,
      type,
      chart: chartAllowed(type, q.chart) ? q.chart : defaultChart(type),
      options: choiceType(type) ? (q.options.length ? q.options : [newOption(), newOption()]) : [],
      maxLength: type === 'short' || type === 'long' ? q.maxLength ?? 500 : null,
    });
  };
  const totalPoints = q.options.reduce((s, o) => s + (Number(o.points) || 0), 0);
  const uploadImage = (f) =>
    compressImage(f, { maxWidth: 900, maxHeight: 600, maxBytes: 10 * 1024 * 1024 })
      .then((img) => onChange({ ...q, image: { dataUrl: img.dataUrl, name: img.name } }))
      .catch(notifyError);

  return (
    <Paper sx={{ border: `1px solid ${open ? '#A8CDEC' : '#E4E8EE'}`, borderRadius: 14, overflow: 'hidden' }}>
      <Group position="apart" noWrap p="md" sx={{ background: open ? '#F7FAFD' : '#fff', borderBottom: open ? '1px solid #E4E8EE' : 'none' }}>
        <Group noWrap spacing="md" sx={{ minWidth: 0 }}>
          <ThemeIcon radius="xl" size={36} variant="outline">
            <Text weight={700}>{index + 1}</Text>
          </ThemeIcon>
          <Box sx={{ minWidth: 0 }}>
            <Text weight={700} lineClamp={1}>
              {q.text || 'Pertanyaan belum diisi'}
            </Text>
            <Group spacing={6} mt={4}>
              <Badge variant="outline" color="gray" sx={{ textTransform: 'none' }}>
                {QUESTION_TYPES[q.type].label}
              </Badge>
              <Badge variant={q.chart === 'table' ? 'light' : 'outline'} color={q.chart === 'table' ? 'gray' : 'pelindo'} sx={{ textTransform: 'none' }}>
                {q.chart === 'table' ? 'Format: Table' : `Grafik: ${CHART_TYPES[q.chart].label}`}
              </Badge>
              <Text size="xs" weight={600} color={q.required ? 'red' : 'dimmed'}>
                {q.required ? '*Wajib diisi' : 'Opsional'}
              </Text>
            </Group>
          </Box>
        </Group>
        <Group spacing={6} noWrap>
          <Button size="xs" variant={open ? 'filled' : 'default'} leftIcon={<IconEdit size={14} />} onClick={onToggle}>
            {open ? 'Tutup editor' : 'Edit soal dan jawaban'}
          </Button>
          <Tooltip label={locked ? 'Sudah ada jawaban; pertanyaan tidak bisa ditambah' : 'Gandakan'} withinPortal>
            <ActionIcon variant="default" size="lg" disabled={locked} onClick={onDuplicate} aria-label="Gandakan pertanyaan">
              <IconCopy size={16} />
            </ActionIcon>
          </Tooltip>
          <ActionIcon variant="default" size="lg" disabled={locked || !canRemove} onClick={onRemove} aria-label="Hapus pertanyaan">
            <IconTrash size={16} color="#E03131" />
          </ActionIcon>
        </Group>
      </Group>

      {open && (
        <Stack spacing="md" p="md">
          <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.6fr) minmax(0, 1fr) minmax(0, 1fr)', gap: 12, '@media (max-width: 992px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
            <Textarea label="Pertanyaan" withAsterisk autosize minRows={1} value={q.text} onChange={(e) => onChange({ ...q, text: e.currentTarget.value })} />
            <Select
              label="Jenis pertanyaan"
              withAsterisk
              data={Object.entries(QUESTION_TYPES).map(([value, t]) => ({ value, label: t.label }))}
              value={q.type}
              onChange={setType}
              disabled={locked}
              withinPortal
            />
            <Box>
              <Text size="sm" weight={500} mb={4}>
                Gambar pendukung
              </Text>
              <Group spacing={6} noWrap sx={{ border: '1px solid #DDE2E8', borderRadius: 8, padding: '4px 4px 4px 10px' }}>
                <Text size="sm" color={q.image ? undefined : 'dimmed'} lineClamp={1} sx={{ flex: 1, flexGrow: '1 !important' }}>
                  {q.image?.name || 'Belum ada gambar'}
                </Text>
                {q.image && (
                  <ActionIcon size="sm" onClick={() => onChange({ ...q, image: null })} aria-label="Hapus gambar">
                    <IconX size={14} />
                  </ActionIcon>
                )}
                <FileButton accept="image/png,image/jpeg" onChange={uploadImage}>
                  {(props) => (
                    <Button {...props} size="xs">
                      Unggah
                    </Button>
                  )}
                </FileButton>
              </Group>
              <Text size="xs" color="dimmed" mt={4}>
                Maks. 10 MB · PNG, JPG
              </Text>
            </Box>
          </Box>
          {q.image && <Image src={q.image.dataUrl} alt={q.image.name} height={140} fit="contain" radius="md" sx={{ background: '#F8FAFC' }} />}
          <Checkbox label="Wajib diisi" checked={q.required} onChange={(e) => onChange({ ...q, required: e.currentTarget.checked })} />
          <ChartPicker q={q} onChange={(chart) => onChange({ ...q, chart })} />

          {choiceType(q.type) ? (
            <Box sx={{ borderTop: '1px solid #EEF1F5', paddingTop: 12 }}>
              <Group position="apart" mb={6}>
                <Box>
                  <Text size="sm" weight={600}>
                    Opsi jawaban
                  </Text>
                  <Text size="xs" color="dimmed">
                    Poin dipakai untuk skor asesmen. Isi 0 bila hanya survei. Total poin: {totalPoints} pt.
                  </Text>
                </Box>
                <Button size="xs" variant="subtle" leftIcon={<IconPlus size={14} />} onClick={() => onChange({ ...q, options: [...q.options, newOption()] })}>
                  Tambah pilihan jawaban
                </Button>
              </Group>
              <Stack spacing={8}>
                {q.options.map((o, oi) => (
                  <Group key={o.id} spacing="sm" noWrap>
                    <Box sx={{ width: 16, height: 16, borderRadius: q.type === 'single' ? '50%' : 4, border: '2px solid #ADB5BD', flexShrink: 0 }} />
                    <TextInput
                      placeholder={`Pilihan ${oi + 1}`}
                      value={o.label}
                      onChange={(e) => onChange({ ...q, options: q.options.map((x) => (x.id === o.id ? { ...x, label: e.currentTarget.value } : x)) })}
                      sx={{ flex: 1, flexGrow: '1 !important' }}
                    />
                    <Group spacing={4} noWrap sx={{ border: '1px solid #A8CDEC', background: '#F5F9FE', borderRadius: 8, padding: '2px 8px' }}>
                      <Text size="xs" weight={600} color="pelindo.7">
                        Poin:
                      </Text>
                      <NumberInput
                        size="xs"
                        min={0}
                        max={100}
                        hideControls
                        value={o.points}
                        onChange={(v) => onChange({ ...q, options: q.options.map((x) => (x.id === o.id ? { ...x, points: v ?? 0 } : x)) })}
                        sx={{ width: 56 }}
                        aria-label={`Poin pilihan ${oi + 1}`}
                      />
                      <Text size="xs" weight={600} color="pelindo.7">
                        pt
                      </Text>
                    </Group>
                    {o.image?.dataUrl ? (
                      <Tooltip label="Hapus gambar pilihan" withinPortal>
                        <UnstyledButton
                          onClick={() => onChange({ ...q, options: q.options.map((x) => (x.id === o.id ? { ...x, image: null } : x)) })}
                          sx={{ width: 44, height: 34, borderRadius: 6, overflow: 'hidden', border: '1px solid #A8CDEC', flexShrink: 0 }}
                          aria-label="Hapus gambar pilihan"
                        >
                          <img src={o.image.dataUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </UnstyledButton>
                      </Tooltip>
                    ) : (
                      <FileButton
                        accept="image/png,image/jpeg"
                        onChange={(f) =>
                          compressImage(f, { maxWidth: 600, maxHeight: 400, maxBytes: 5 * 1024 * 1024 })
                            .then((img) => onChange({ ...q, options: q.options.map((x) => (x.id === o.id ? { ...x, image: { dataUrl: img.dataUrl, name: img.name } } : x)) }))
                            .catch(notifyError)
                        }
                      >
                        {(props) => (
                          <Tooltip label="Tambah gambar pilihan" withinPortal>
                            <ActionIcon {...props} variant="default" size="lg" aria-label="Tambah gambar pilihan">
                              <IconPhoto size={16} />
                            </ActionIcon>
                          </Tooltip>
                        )}
                      </FileButton>
                    )}
                    <ActionIcon variant="subtle" disabled={q.options.length <= 2} onClick={() => onChange({ ...q, options: q.options.filter((x) => x.id !== o.id) })} aria-label="Hapus pilihan">
                      <IconX size={16} />
                    </ActionIcon>
                  </Group>
                ))}
              </Stack>
              <Switch
                mt="sm"
                label="Tambahkan pilihan “Lainnya” dengan isian bebas"
                checked={!!q.allowOther}
                onChange={(e) => onChange({ ...q, allowOther: e.currentTarget.checked })}
              />
            </Box>
          ) : (
            <Box sx={{ borderTop: '1px solid #EEF1F5', paddingTop: 12 }}>
              {(q.type === 'short' || q.type === 'long') && (
                <NumberInput
                  label="Batas karakter jawaban"
                  description="Kosongkan bila tidak dibatasi."
                  min={10}
                  max={5000}
                  value={q.maxLength ?? undefined}
                  onChange={(v) => onChange({ ...q, maxLength: v || null })}
                  sx={{ maxWidth: 240 }}
                  mb="sm"
                />
              )}
              <Box sx={{ opacity: 0.75, pointerEvents: 'none' }}>
                <Text size="xs" color="dimmed" mb={6}>
                  Tampilan untuk responden
                </Text>
                <QuestionInput q={q} readOnly />
              </Box>
            </Box>
          )}
        </Stack>
      )}
    </Paper>
  );
}

function BannerUpload({ banner, onChange }) {
  const upload = (f) =>
    compressImage(f, { maxWidth: 1200, maxHeight: 400, maxBytes: 2 * 1024 * 1024 })
      .then((img) => onChange({ dataUrl: img.dataUrl, name: img.name }))
      .catch(notifyError);
  return (
    <Box>
      <Text size="sm" weight={500} mb={4}>
        Banner / gambar header survey
      </Text>
      <Group position="apart" noWrap sx={{ border: '2px dashed #8CC4EC', borderRadius: 14, padding: 16, background: '#F7FBFE' }}>
        <Group noWrap spacing="sm">
          <ThemeIcon size={44} radius="md" variant="light">
            <IconPhoto size={22} />
          </ThemeIcon>
          <Box>
            <Text size="sm" weight={600}>
              {banner?.name || 'Belum ada banner'}
            </Text>
            <Text size="xs" color="dimmed">
              Ukuran 1200 × 400 px (maks. 2 MB). Tanpa banner, header memakai warna pilihan.
            </Text>
          </Box>
        </Group>
        <Group spacing="xs" noWrap>
          {banner && (
            <Button variant="subtle" color="red" size="sm" onClick={() => onChange(null)}>
              Hapus
            </Button>
          )}
          <FileButton accept="image/png,image/jpeg" onChange={upload}>
            {(props) => (
              <Button {...props} variant="default" size="sm">
                {banner ? 'Ganti gambar' : 'Unggah gambar'}
              </Button>
            )}
          </FileButton>
        </Group>
      </Group>
    </Box>
  );
}

// Builder assessment 5 langkah. Draft tersimpan otomatis setelah judul diisi.
export default function AssessmentBuilder() {
  const { id: routeId } = useParams();
  const isNew = !routeId || routeId === 'baru';
  const navigate = useNavigate();
  const qc = useQueryClient();
  const scope = useScope();
  const user = useCurrentUser();
  const existing = useAssessment(isNew ? null : routeId);
  const save = useSaveAssessment();
  const [a, setA] = useState(null);
  const [step, setStep] = useState(1);
  const [openQ, setOpenQ] = useState(null);
  const [showErrors, setShowErrors] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const [saving, setSaving] = useState(false);
  const lastSaved = useRef(null);
  const [debounced] = useDebouncedValue(a, 900);

  useEffect(() => {
    if (a) return;
    if (isNew) {
      const d = api.newAssessmentDraft({ scope, user });
      setA(d);
      setOpenQ(d.questions[0].id);
    } else if (existing.data) {
      setA(pick(existing.data));
      lastSaved.current = JSON.stringify(pick(existing.data));
    }
  }, [isNew, existing.data, a, scope, user]);

  // Simpan otomatis untuk draft (assessment terbit disimpan lewat tombol).
  useEffect(() => {
    if (!debounced || debounced.published || !debounced.title?.trim()) return;
    const snap = JSON.stringify(debounced);
    if (snap === lastSaved.current) return;
    lastSaved.current = snap;
    setSaving(true);
    api
      .saveAssessment({ scope, data: debounced, publish: false })
      .then((newId) => {
        setSavedAt(new Date().toISOString());
        if (!debounced.id) {
          setA((x) => ({ ...x, id: newId }));
          lastSaved.current = JSON.stringify({ ...debounced, id: newId });
          navigate(`/crpu/assessment/${newId}/ubah`, { replace: true });
        }
        qc.invalidateQueries(['db', 'assessments']);
      })
      .catch(() => {})
      .finally(() => setSaving(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  if (!a) return <PageLoader />;

  const problems = api.assessmentProblems(a);
  const allProblems = Object.values(problems).flat();
  const done = { ...Object.fromEntries(STEPS.map((s) => [s.n, problems[s.n].length === 0])), 5: false };
  const locked = !!(existing.data?.responseCount > 0);
  const set = (patch) => setA((x) => ({ ...x, ...patch }));
  const setTarget = (patch) => setA((x) => ({ ...x, target: { ...x.target, ...patch } }));
  const setSchedule = (patch) => setA((x) => ({ ...x, schedule: { ...x.schedule, ...patch } }));
  const setQ = (i, q) => set({ questions: a.questions.map((x, j) => (j === i ? q : x)) });
  const tree = entityTree(scope.entityId || 'e0');
  const maxScore = api.maxScore(a);
  const stepProblems = showErrors ? problems[step] : [];
  const entityName = (id) => ENTITIES.find((e) => e.id === id)?.name || id;
  const directory = RESPONDENT_DIRECTORY.filter((u) => u.role !== 'peserta' || scope.entityIds?.includes(u.entityId));
  const est = estimate(a.target);

  const tryPublish = () => {
    setShowErrors(true);
    const first = STEPS.find((s) => problems[s.n].length);
    if (first) {
      setStep(first.n);
      return;
    }
    setConfirm(true);
  };
  const publish = () =>
    save.mutate(
      { scope, data: a, publish: true },
      {
        onSuccess: (newId) => {
          setConfirm(false);
          navigate(`/crpu/assessment/${newId}`);
        },
        onError: () => setConfirm(false),
      },
    );
  const saveDraftNow = () =>
    save.mutate(
      { scope, data: a, publish: false },
      {
        onSuccess: (newId) => {
          lastSaved.current = JSON.stringify({ ...a, id: newId });
          navigate('/crpu/assessment');
        },
      },
    );
  const addQuestion = () => {
    const q = { id: uid('q'), type: 'single', text: '', required: true, chart: 'pie', image: null, options: [newOption(), newOption()] };
    set({ questions: [...a.questions, q] });
    setOpenQ(q.id);
  };

  return (
    <>
      <PageHeader
        title={isNew && !a.id ? 'Buat assessment' : a.published ? 'Ubah assessment' : 'Lanjutkan draft assessment'}
        subtitle={
          a.published
            ? 'Assessment sudah terbit. Perubahan tersimpan setelah Anda menekan Simpan perubahan.'
            : saving
              ? 'Menyimpan draft…'
              : savedAt
                ? `Draft tersimpan otomatis ${formatDateTime(savedAt)}`
                : 'Draft tersimpan otomatis setelah judul diisi'
        }
        actions={
          <Button variant="default" leftIcon={<IconArrowLeft size={16} />} onClick={() => navigate('/crpu/assessment')}>
            Daftar assessment
          </Button>
        }
      />
      <StepBar steps={STEPS} step={step} onStep={setStep} done={done} />
      {locked && (
        <Alert color="blue" radius="md" mb="md" icon={<IconAlertTriangle size={18} />}>
          Assessment ini sudah punya {existing.data.responseCount} jawaban. Teks, grafik, jadwal, dan target masih bisa diubah; pertanyaan tidak bisa ditambah, dihapus, atau diganti jenisnya.
        </Alert>
      )}
      {stepProblems.length > 0 && (
        <Alert color="yellow" radius="md" mb="md" icon={<IconAlertTriangle size={18} />} title="Lengkapi dulu">
          {stepProblems.join(' · ')}
        </Alert>
      )}

      {step === 1 && (
        <Surface>
          <SectionLabel>Informasi survey</SectionLabel>
          <Stack spacing="md">
            <TextInput label="Judul survey" withAsterisk value={a.title} onChange={(e) => set({ title: e.currentTarget.value })} error={showErrors && !a.title.trim() ? 'Isi judul survey' : null} />
            <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
              <Select label="Kategori topik survey" withAsterisk data={ASSESSMENT_CATEGORIES} value={a.category} onChange={(v) => set({ category: v })} error={showErrors && !a.category ? 'Pilih kategori' : null} />
              <TextInput label="Inisiator survey" withAsterisk value={a.initiator || ''} readOnly disabled />
              <Select
                label="Pilih modul"
                withAsterisk
                data={Object.entries(ASSESSMENT_MODULES).map(([value, label]) => ({ value, label }))}
                value={a.module}
                onChange={(v) => set({ module: v })}
                error={showErrors && !a.module ? 'Pilih modul' : null}
              />
            </SimpleGrid>
            <BannerUpload banner={a.banner} onChange={(banner) => set({ banner })} />
            {!a.banner && (
              <Group spacing="xs">
                <Text size="sm" color="dimmed">
                  Warna header:
                </Text>
                {BANNER_COLORS.map((c, i) => (
                  <ColorSwatch key={c.bg} color={c.bg} component="button" type="button" onClick={() => set({ color: i })} sx={{ cursor: 'pointer', outline: a.color === i ? '3px solid #A8CDEC' : 'none', outlineOffset: 2 }} aria-label={`Warna ${i + 1}`} />
                ))}
              </Group>
            )}
            <Box>
              <Text size="sm" weight={500} mb={4}>
                Deskripsi survey
              </Text>
              <RichTextEditor value={a.description} onChange={(description) => set({ description })} placeholder="Jelaskan tujuan survey dan apa yang perlu disiapkan responden" onClear={() => set({ description: '' })} />
            </Box>
            <Box>
              <Text size="xs" color="dimmed" mb={4}>
                Pratinjau header
              </Text>
              <AssessmentBanner a={a} compact />
            </Box>
          </Stack>
        </Surface>
      )}

      {step === 2 && (
        <Stack spacing="md">
          <Surface>
            <Text weight={700}>2. Kelola daftar pertanyaan dan jawaban</Text>
            <Text size="sm" color="dimmed">
              Total {a.questions.length} butir pertanyaan{maxScore ? ` · skor maksimal ${maxScore} poin` : ''}. Anda dapat menambah, mengubah teks, menentukan opsi jawaban, jenis soal, dan bentuk grafik hasilnya.
            </Text>
          </Surface>
          {a.questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              q={q}
              index={i}
              open={openQ === q.id}
              onToggle={() => setOpenQ(openQ === q.id ? null : q.id)}
              locked={locked}
              canRemove={a.questions.length > 1}
              onChange={(nq) => setQ(i, nq)}
              onDuplicate={() => {
                const copy = { ...JSON.parse(JSON.stringify(q)), id: uid('q'), options: q.options.map((o) => ({ ...o, id: uid('o') })) };
                set({ questions: [...a.questions.slice(0, i + 1), copy, ...a.questions.slice(i + 1)] });
                setOpenQ(copy.id);
              }}
              onRemove={() => set({ questions: a.questions.filter((x) => x.id !== q.id) })}
            />
          ))}
          <Button variant="outline" size="md" leftIcon={<IconPlus size={18} />} disabled={locked} onClick={addQuestion} sx={{ borderStyle: 'dashed' }}>
            Tambah pertanyaan
          </Button>
        </Stack>
      )}

      {step === 3 && (
        <Surface>
          <SectionLabel>Target responding survey</SectionLabel>
          <Text size="sm" color="dimmed" mb="md">
            Pilih responden lewat role (disaring entitas dan organization), atau langsung per user. Entitas dan organization yang kosong berarti semua dalam cakupan Anda.
          </Text>
          <Stack spacing="md">
            <MultiSelect
              label="Pilih role"
              data={Object.entries(RESPONDENT_ROLES).map(([value, label]) => ({ value, label }))}
              value={a.target.roles}
              onChange={(roles) => setTarget({ roles })}
              placeholder="Pilih role"
              withinPortal
            />
            <MultiSelect
              label="Pilih entitas"
              description="Berlaku untuk role pegawai."
              data={tree.map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }))}
              value={a.target.entityIds}
              onChange={(entityIds) => setTarget({ entityIds })}
              placeholder="Semua entitas dalam cakupan"
              searchable
              clearable
              withinPortal
            />
            <MultiSelect
              label="Pilih organization"
              description="Unit kerja pegawai."
              data={ORGANIZATIONS}
              value={a.target.orgs || []}
              onChange={(orgs) => setTarget({ orgs })}
              placeholder="Semua unit kerja"
              searchable
              clearable
              withinPortal
            />
            <MultiSelect
              label="Pilih user"
              description="User yang dipilih langsung tetap menerima survey walau role-nya tidak dipilih."
              data={directory.map((u) => ({ value: u.id, label: `${u.name} · ${u.nipp}`, group: RESPONDENT_ROLES[u.role] }))}
              value={a.target.userIds || []}
              onChange={(userIds) => setTarget({ userIds })}
              placeholder="Cari nama atau NIPP"
              searchable
              clearable
              withinPortal
            />
            <Paper p="sm" sx={{ background: '#F8FAFC', borderRadius: 10 }}>
              <Text size="sm">
                Perkiraan responden: <b>{a.target.roles.length || (a.target.userIds || []).length ? `±${est} orang` : 'belum ada'}</b>
              </Text>
            </Paper>
          </Stack>
        </Surface>
      )}

      {step === 4 && (
        <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
          <Surface>
            <SectionLabel>Jadwal dan pengingat</SectionLabel>
            <Stack spacing="sm">
              <SimpleGrid cols={2} spacing="sm">
                <DatePicker label="Tanggal mulai" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(a.schedule.start)} onChange={(d) => setSchedule({ start: toDateString(d) })} />
                <DatePicker label="Batas akhir" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(a.schedule.end)} minDate={toDate(a.schedule.start) || undefined} onChange={(d) => setSchedule({ end: toDateString(d) })} />
              </SimpleGrid>
              <Switch label="Kirim pengingat otomatis ke responden yang belum mengisi" checked={a.schedule.reminder.enabled} onChange={(e) => setSchedule({ reminder: { ...a.schedule.reminder, enabled: e.currentTarget.checked } })} />
              {a.schedule.reminder.enabled && (
                <SimpleGrid cols={2} spacing="sm">
                  <Select
                    label="Mulai kirim"
                    data={[
                      { value: '1', label: 'H-1 sebelum batas akhir' },
                      { value: '3', label: 'H-3 sebelum batas akhir' },
                      { value: '7', label: 'H-7 sebelum batas akhir' },
                    ]}
                    value={String(a.schedule.reminder.startBefore)}
                    onChange={(v) => setSchedule({ reminder: { ...a.schedule.reminder, startBefore: Number(v) } })}
                  />
                  <Select
                    label="Frekuensi"
                    data={[
                      { value: '1', label: 'Setiap hari' },
                      { value: '3', label: 'Setiap 3 hari' },
                      { value: '5', label: 'Setiap 5 hari' },
                    ]}
                    value={String(a.schedule.reminder.everyDays)}
                    onChange={(v) => setSchedule({ reminder: { ...a.schedule.reminder, everyDays: Number(v) } })}
                  />
                </SimpleGrid>
              )}
            </Stack>
          </Surface>
          <Surface>
            <SectionLabel>Aturan pengisian</SectionLabel>
            <Stack spacing="sm">
              <Switch label="Wajib diisi (muncul sebagai pengingat di beranda responden)" checked={a.target.mandatory} onChange={(e) => setTarget({ mandatory: e.currentTarget.checked })} />
              <Switch label="Kuesioner anonim (nama dan NIPP disamarkan di laporan)" checked={a.anonymous} onChange={(e) => set({ anonymous: e.currentTarget.checked })} />
              <Switch label="Batasi satu kali pengisian per responden" checked={a.singleResponse} onChange={(e) => set({ singleResponse: e.currentTarget.checked })} />
            </Stack>
          </Surface>
        </SimpleGrid>
      )}

      {step === 5 && (
        <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 340px', gap: 20, alignItems: 'start', '@media (max-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
          <Stack spacing="md">
            <Text size="sm" color="dimmed">
              Pratinjau seperti yang dilihat responden.
            </Text>
            <AssessmentBanner a={a} />
            {a.questions.map((q, i) => (
              <Paper key={q.id} p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 14 }}>
                <Text weight={600} mb="sm">
                  {i + 1}. {q.text || '(pertanyaan belum diisi)'}
                  {q.required && <span style={{ color: '#fa5252' }}> *</span>}
                </Text>
                {q.image && <Image src={q.image.dataUrl} alt="" height={160} fit="contain" mb="sm" radius="md" />}
                <Box sx={{ pointerEvents: 'none' }}>
                  <QuestionInput q={q} readOnly />
                </Box>
              </Paper>
            ))}
          </Stack>
          <Surface sx={{ position: 'sticky', top: 90, '@media (max-width: 1100px)': { position: 'static' } }}>
            <SectionLabel>Ringkasan sebelum publish</SectionLabel>
            <Stack spacing={6}>
              {[
                ['Judul', a.title || '-'],
                ['Kategori', a.category || '-'],
                ['Modul', a.module || '-'],
                ['Inisiator', a.initiator || '-'],
                ['Pertanyaan', `${a.questions.length}${maxScore ? ` · skor maks. ${maxScore}` : ''}`],
                ['Role', a.target.roles.map((r) => RESPONDENT_ROLES[r]).join(', ') || '-'],
                ['Entitas', a.target.entityIds.length ? `${a.target.entityIds.length} entitas` : 'Semua dalam cakupan'],
                ['Organization', (a.target.orgs || []).length ? a.target.orgs.join(', ') : 'Semua unit'],
                ['User langsung', `${(a.target.userIds || []).length} orang`],
                ['Perkiraan responden', `±${est} orang`],
                ['Periode', `${formatDate(a.schedule.start)} – ${formatDate(a.schedule.end)}`],
                ['Sifat', [a.target.mandatory ? 'Wajib' : 'Opsional', a.anonymous ? 'anonim' : 'beridentitas', a.singleResponse ? 'satu kali isi' : 'boleh berulang'].join(', ')],
              ].map(([k, v]) => (
                <Group key={k} position="apart" noWrap align="flex-start">
                  <Text size="sm" color="dimmed">
                    {k}
                  </Text>
                  <Text size="sm" weight={500} align="right">
                    {v}
                  </Text>
                </Group>
              ))}
            </Stack>
            {a.target.entityIds.length > 0 && a.target.entityIds.length <= 3 && (
              <Text size="xs" color="dimmed" mt="xs">
                {a.target.entityIds.map(entityName).join(', ')}
              </Text>
            )}
            {allProblems.length > 0 ? (
              <Text size="xs" color="orange.8" mt="md">
                Belum bisa publish: {allProblems.join('; ')}.
              </Text>
            ) : (
              <Text size="xs" color="teal.8" mt="md">
                Semua isian lengkap. Assessment siap dipublish.
              </Text>
            )}
          </Surface>
        </Box>
      )}

      <Surface mt="lg" sx={{ position: 'sticky', bottom: 16, zIndex: 10 }}>
        <Group position="apart">
          <Button variant="default" leftIcon={<IconArrowLeft size={16} />} disabled={step === 1} onClick={() => setStep(step - 1)}>
            Kembali
          </Button>
          <Text size="sm" color="dimmed">
            Langkah {step} dari 5{allProblems.length ? ` · ${allProblems.length} isian belum lengkap` : ' · siap publish'}
          </Text>
          <Group spacing="sm">
            {!a.published && (
              <Button variant="default" loading={save.isLoading && !confirm} disabled={!a.title.trim()} onClick={saveDraftNow}>
                Simpan draft
              </Button>
            )}
            {step < 5 ? (
              <Button rightIcon={<IconArrowRight size={16} />} onClick={() => setStep(step + 1)}>
                Selanjutnya
              </Button>
            ) : (
              <Button leftIcon={<IconSend size={16} />} onClick={tryPublish}>
                {a.published ? 'Simpan perubahan' : 'Publish'}
              </Button>
            )}
          </Group>
        </Group>
      </Surface>

      <Modal opened={confirm} onClose={() => setConfirm(false)} centered title={<Text weight={700}>{a.published ? 'Simpan perubahan?' : 'Publish assessment?'}</Text>}>
        <Text size="sm">
          {a.published ? 'Perubahan langsung terlihat oleh responden.' : `Assessment tampil untuk responden terpilih mulai ${formatDate(a.schedule.start)} sampai ${formatDate(a.schedule.end)}.`}
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Batal
          </Button>
          <Button loading={save.isLoading} onClick={publish}>
            {a.published ? 'Simpan' : 'Publish'}
          </Button>
        </Group>
      </Modal>
    </>
  );
}
