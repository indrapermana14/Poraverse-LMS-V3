// Form video singkat, satu layar untuk tiga pengirim:
// - admin: Admin Corpu (Pusat bebas memilih sasaran; Entitas hanya entitasnya dan turunannya)
// - vendor: Vendor (sasaran bebas, kursus terkait hanya kursus miliknya)
// - peserta: ulasan kelas yang sudah selesai; sasaran dan masa tayang ditetapkan sistem
// Durasi, ukuran, dan format diperiksa di browser, lalu video dikompres di browser sebelum dikirim.
import { useEffect, useState } from 'react';
import { Alert, Box, Button, Checkbox, FileButton, Group, Modal, MultiSelect, Select, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconInfoCircle, IconMovie, IconUpload } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { uid } from '@/data/db';
import { useCurrentUser, useSaveShortVideo, useScope } from '@/data/hooks';
import { RUMPUN_NAMES } from '@/data/orgData';
import { entityName, entityTree, isPusatRole } from '@/data/rules';
import { VIDEO_ACCEPT, VIDEO_KINDS, VIDEO_LIMITS, needsReapproval } from '@/data/shortVideoData';
import { putVideo } from '@/data/videoStore';
import { SectionLabel } from '@/components/ui';
import { CompressStatus, useVideoCompress, videoFileLine, videoMeta } from '@/components/VideoCompress';
import { Poster, capturePoster } from './videoBits';

const iso = (d) => (d ? dayjs(d).format('YYYY-MM-DD') : null);
const toDate = (s) => (s ? dayjs(s).toDate() : null);
const MAX_MB = Math.round(VIDEO_LIMITS.bytes / 1024 / 1024);
const SOURCE_GB = Math.round(VIDEO_LIMITS.sourceBytes / 1024 ** 3);
const LIMIT_TEXT = `MP4, WEBM, atau MOV · maksimal ${VIDEO_LIMITS.seconds / 60} menit · berkas sampai ${SOURCE_GB} GB · disarankan tegak (9:16)`;
const COMPRESS_HINT = `Video dikompres otomatis di perangkat Anda menjadi maksimal ${MAX_MB} MB tanpa mengubah resolusi.`;
const pick = { searchable: true, clearable: true, withinPortal: true, zIndex: 400 };

function ClipUpload({ value, onChange }) {
  const { job, problem, run, cancel } = useVideoCompress({ profile: 'short', sourceBytes: VIDEO_LIMITS.sourceBytes, maxSeconds: VIDEO_LIMITS.seconds });
  const upload = (file) =>
    run(file, async (r) => {
      const id = uid('svf');
      const [poster] = await Promise.all([capturePoster(r.blob), putVideo(id, r.blob)]);
      onChange({ file: videoMeta(id, r), poster, sample: false });
    });

  const has = value.file || value.sample;
  return (
    <Box>
      <Text size="sm" weight={500} mb={6}>
        Berkas video <span style={{ color: '#fa5252' }}>*</span>
      </Text>
      {/* Flex biasa, bukan Group: aturan flex-grow:0 milik Group membuat kolom teks selebar nol. */}
      <Box
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          upload(e.dataTransfer.files?.[0]);
        }}
        sx={{ display: 'flex', alignItems: 'center', gap: 16, border: `2px dashed ${problem ? '#FA5252' : '#A8CDEC'}`, background: '#F7FBFE', borderRadius: 14, padding: 14 }}
      >
        <Box sx={{ width: 72, flexShrink: 0 }}>
          <Poster video={{ cover: value.cover || 0, poster: value.poster }} radius={10}>
            {!has && (
              <Box sx={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#E7F1FA', color: '#0B5FA5' }}>
                <IconMovie size={26} />
              </Box>
            )}
          </Poster>
        </Box>
        <Box sx={{ minWidth: 0, flex: '1 1 auto' }}>
          {job ? (
            <CompressStatus job={job} onCancel={cancel} />
          ) : (
            <>
              <Text size="sm" weight={600} lineClamp={1}>
                {value.file ? value.file.name : value.sample ? 'Video contoh prototype' : 'Seret video ke sini atau pilih berkas'}
              </Text>
              <Text size="xs" color="dimmed">
                {value.file ? videoFileLine(value.file) : LIMIT_TEXT}
              </Text>
              {!value.file && (
                <Text size="xs" color="dimmed">
                  {COMPRESS_HINT}
                </Text>
              )}
              <FileButton accept={VIDEO_ACCEPT} onChange={upload}>
                {(props) => (
                  <Button {...props} size="xs" mt={8} variant={has ? 'default' : 'filled'} leftIcon={<IconUpload size={14} />}>
                    {has ? 'Ganti video' : 'Pilih video'}
                  </Button>
                )}
              </FileButton>
            </>
          )}
        </Box>
      </Box>
      {problem && (
        <Text size="xs" color="red" mt={4} role="alert">
          {problem}
        </Text>
      )}
    </Box>
  );
}

export default function ShortVideoForm({ mode, value, courses = [], classes = [], reviewable = [], viewer, onClose }) {
  const scope = useScope();
  const user = useCurrentUser();
  const save = useSaveShortVideo();
  const [f, setF] = useState(null);
  useEffect(() => {
    setF(value && { title: '', caption: '', kind: mode === 'peserta' ? 'REVIEW' : 'CLASS_INFO', courseId: null, classId: null, from: iso(new Date()), until: null, file: null, poster: null, sample: false, consent: false, ...value, audience: { entityIds: [], rumpun: [], ...(value.audience || {}) } });
  }, [value, mode]);
  if (!f) return null;

  const set = (k) => (v) => setF((x) => ({ ...x, [k]: v }));
  const learner = mode === 'peserta';
  const published = f.status === 'PUBLISHED';
  const rejected = f.status === 'REJECTED';
  // Video Admin langsung tayang; video peserta dan Vendor disetujui Admin Corpu lebih dulu.
  const moderated = mode !== 'admin';
  const again = published && needsReapproval(value, f);
  const sendLabel = rejected ? 'Kirim ulang untuk disetujui' : moderated ? 'Kirim untuk disetujui' : 'Terbitkan';
  const freeAudience = mode === 'vendor' || isPusatRole(scope.role);
  const root = freeAudience ? 'e0' : scope.entityId;
  const entities = entityTree(root).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));
  // Pilihan hanya membawa value dan label; kolom lain tidak diteruskan ke elemen pilihan.
  const option = ({ value: v, label }) => ({ value: v, label });
  const open = reviewable.filter((r) => !r.reviewed || r.value === value?.classId).map(option);
  const submit = (publish) => save.mutate({ id: f.id, data: f, publish }, { onSuccess: onClose });
  const who = [user?.name, mode === 'admin' ? user?.title : mode === 'vendor' ? 'Vendor' : 'Peserta', mode === 'admin' ? entityName(scope.entityId) : user?.org].filter(Boolean).join(' · ');

  return (
    <Modal opened onClose={onClose} closeOnClickOutside={false} centered size={640} zIndex={300} title={<Text weight={700}>{rejected ? 'Perbaiki dan kirim ulang' : learner ? 'Buat video ulasan' : f.id ? 'Ubah video singkat' : 'Tambah video singkat'}</Text>}>
      <Stack spacing="md">
        {learner && !open.length ? (
          <Alert icon={<IconInfoCircle size={18} />} color="blue">
            {reviewable.length ? 'Semua kelas yang Anda selesaikan sudah Anda ulas.' : 'Video ulasan bisa dibuat setelah Anda menyelesaikan sebuah kelas.'}
          </Alert>
        ) : (
          <>
            {rejected && f.rejection && (
              <Alert icon={<IconInfoCircle size={18} />} color="red" title="Alasan ditolak">
                {f.rejection.reason}
              </Alert>
            )}
            {again && (
              <Alert icon={<IconInfoCircle size={18} />} color="yellow">
                Judul, keterangan, atau berkas berubah. Setelah disimpan, video berhenti tayang dan menunggu persetujuan Admin Corpu lagi.
              </Alert>
            )}
            <ClipUpload value={f} onChange={(v) => setF((x) => ({ ...x, ...v }))} />
            {learner && (
              <Select label="Kelas yang diulas" withAsterisk description="Hanya kelas yang sudah Anda selesaikan." placeholder="Pilih kelas" data={open} value={f.classId} onChange={set('classId')} {...pick} />
            )}
            <TextInput label="Judul" withAsterisk placeholder={learner ? 'Contoh: Ulasan saya tentang kelas ini' : 'Contoh: Sekilas kelas Keselamatan Kerja'} maxLength={VIDEO_LIMITS.title} value={f.title} onChange={(e) => set('title')(e.currentTarget.value)} />
            <Textarea label="Keterangan singkat" description={`${f.caption.length} dari ${VIDEO_LIMITS.caption} karakter`} minRows={2} autosize maxLength={VIDEO_LIMITS.caption} value={f.caption} onChange={(e) => set('caption')(e.currentTarget.value)} />

            {!learner && (
              <>
                <Select label="Jenis video" withAsterisk data={Object.entries(VIDEO_KINDS).map(([k, v]) => ({ value: k, label: v.label }))} value={f.kind} onChange={set('kind')} withinPortal zIndex={400} />
                <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                  <Select label="Kursus terkait" description={mode === 'vendor' ? 'Kursus milik Vendor Anda.' : 'Boleh kosong.'} placeholder="Tanpa kursus" data={courses.map(option)} value={f.courseId} onChange={(courseId) => setF((x) => ({ ...x, courseId, classId: null }))} {...pick} />
                  <Select label="Kelas" description="Boleh kosong." placeholder={f.courseId ? 'Semua kelas' : 'Pilih kursus dulu'} data={classes.filter((k) => k.courseId === f.courseId).map(option)} value={f.classId} onChange={set('classId')} disabled={!f.courseId} {...pick} />
                </SimpleGrid>
                <Box>
                  <SectionLabel>Tampil untuk siapa ({freeAudience ? 'kosong berarti semua pegawai' : `kosong berarti semua di ${entityName(root)} dan turunannya`})</SectionLabel>
                  <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                    <MultiSelect label="Entitas" description="Termasuk turunannya." placeholder="Semua" data={entities} value={f.audience.entityIds} onChange={(entityIds) => setF((x) => ({ ...x, audience: { ...x.audience, entityIds } }))} {...pick} />
                    <MultiSelect label="Rumpun jabatan" description="Boleh lebih dari satu." placeholder="Semua" data={RUMPUN_NAMES} value={f.audience.rumpun} onChange={(rumpun) => setF((x) => ({ ...x, audience: { ...x.audience, rumpun } }))} {...pick} />
                  </SimpleGrid>
                </Box>
                <SimpleGrid cols={2} breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                  <DatePicker label="Mulai tayang" withAsterisk clearable={false} locale="id" inputFormat="D MMM YYYY" value={toDate(f.from)} onChange={(d) => set('from')(iso(d))} zIndex={400} withinPortal />
                  <DatePicker label="Berakhir" placeholder="Tanpa akhir" locale="id" inputFormat="D MMM YYYY" value={toDate(f.until)} onChange={(d) => set('until')(iso(d))} minDate={toDate(f.from)} zIndex={400} withinPortal />
                </SimpleGrid>
              </>
            )}

            {learner && viewer && (
              <Alert icon={<IconInfoCircle size={18} />} color="blue">
                Video diperiksa Admin Corpu lebih dulu. Setelah disetujui, video tayang {VIDEO_LIMITS.learnerMonths} bulan untuk pegawai {viewer.entityName} di rumpun jabatan {viewer.rumpun}. Video yang sudah dikirim tidak bisa diubah, kecuali bila ditolak.
              </Alert>
            )}

            <Box sx={{ background: '#F8FAFC', borderRadius: 10, padding: 12 }}>
              <Checkbox
                checked={f.consent}
                onChange={(e) => set('consent')(e.currentTarget.checked)}
                disabled={published}
                label="Saya menyatakan semua orang yang tampil di video ini sudah memberi izin."
              />
              <Text size="xs" color="dimmed" mt={6} ml={32}>
                Dicatat sebagai pengunggah: {f.createdBy ? [f.createdBy.name, f.createdBy.role, f.createdBy.org].join(' · ') : who}
              </Text>
            </Box>
          </>
        )}

        <Group position="right">
          <Button variant="default" onClick={onClose}>
            {learner && !open.length ? 'Tutup' : 'Batal'}
          </Button>
          {(!learner || open.length > 0) &&
            (published ? (
              <Button loading={save.isLoading} onClick={() => submit(false)}>
                {again ? 'Simpan dan kirim untuk disetujui' : 'Simpan perubahan'}
              </Button>
            ) : (
              <>
                {!learner && (!f.status || f.status === 'DRAFT') && (
                  <Button variant="default" loading={save.isLoading && save.variables?.publish === false} onClick={() => submit(false)}>
                    Simpan draft
                  </Button>
                )}
                <Button loading={save.isLoading && save.variables?.publish !== false} onClick={() => submit(true)}>
                  {sendLabel}
                </Button>
              </>
            ))}
        </Group>
      </Stack>
    </Modal>
  );
}
