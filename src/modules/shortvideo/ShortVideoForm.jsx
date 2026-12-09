// Form video singkat, satu layar untuk tiga pengirim:
// - admin: Admin Corpu (Pusat bebas memilih sasaran; Entitas hanya entitasnya dan turunannya)
// - vendor: Vendor (sasaran bebas, kursus terkait hanya kursus miliknya)
// - peserta: ulasan kelas yang sudah selesai; sasaran dan masa tayang ditetapkan sistem
// Durasi, ukuran, dan format diperiksa di browser, lalu video dikompres di browser sebelum dikirim.
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, Checkbox, FileButton, Group, Modal, MultiSelect, Progress, Select, SimpleGrid, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconInfoCircle, IconMovie, IconUpload } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { uid } from '@/data/db';
import { useCurrentUser, useSaveShortVideo, useScope } from '@/data/hooks';
import { RUMPUN_NAMES } from '@/data/orgData';
import { entityName, entityTree, isPusatRole } from '@/data/rules';
import { VIDEO_ACCEPT, VIDEO_KINDS, VIDEO_LIMITS } from '@/data/shortVideoData';
import { formatDuration, formatSize, putVideo } from '@/data/videoStore';
import { SectionLabel } from '@/components/ui';
import { Poster, capturePoster } from './videoBits';

const iso = (d) => (d ? dayjs(d).format('YYYY-MM-DD') : null);
const toDate = (s) => (s ? dayjs(s).toDate() : null);
const MAX_MB = Math.round(VIDEO_LIMITS.bytes / 1024 / 1024);
const SOURCE_GB = Math.round(VIDEO_LIMITS.sourceBytes / 1024 ** 3);
const LIMIT_TEXT = `MP4, WEBM, atau MOV · maksimal ${VIDEO_LIMITS.seconds / 60} menit · berkas sampai ${SOURCE_GB} GB · disarankan tegak (9:16)`;
const COMPRESS_HINT = `Video dikompres otomatis di perangkat Anda menjadi maksimal ${MAX_MB} MB tanpa mengubah resolusi.`;
const pick = { searchable: true, clearable: true, withinPortal: true, zIndex: 400 };
const secs = (n) => (n < 60 ? `${Math.max(1, Math.round(n))} detik` : `${Math.ceil(n / 60)} menit`);

// Alur: periksa berkas → kompres di browser (bila perlu) → unggah. Kompres
// berjalan di perangkat pengguna, jadi tidak ada request server yang menunggu
// lama. Di produk, unggahan dipecah per bagian (resumable) supaya koneksi putus
// tidak mengulang dari awal; prototype hanya menirukan kemajuannya.
const fileLine = (f) =>
  [
    f.compressed ? `${formatSize(f.originalSize)} → ${formatSize(f.size)}` : formatSize(f.size),
    `durasi ${formatDuration(f.duration)}`,
    f.width && `${f.width}×${f.height}`,
    f.compressed ? 'dikompres' : f.originalSize && 'tanpa kompres',
  ]
    .filter(Boolean)
    .join(' · ');

function ClipUpload({ value, onChange }) {
  const [job, setJob] = useState(null); // { phase: 'check' | 'compress' | 'upload', pct, eta, pass, size }
  const [problem, setProblem] = useState(null);
  const ctrl = useRef(null);

  // Batalkan kompres bila form ditutup; cegah tab tertutup tanpa sengaja selama proses.
  useEffect(() => () => ctrl.current?.abort(), []);
  useEffect(() => {
    if (!job) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [!!job]);

  const fail = (msg) => {
    setJob(null);
    setProblem(msg);
  };

  const upload = async (file) => {
    setProblem(null);
    if (!file || job) return;
    if (!/^video\/(mp4|webm|quicktime)$/.test(file.type) && !/\.(mp4|webm|mov)$/i.test(file.name)) return fail('Format video harus MP4, WEBM, atau MOV.');
    if (file.size > VIDEO_LIMITS.sourceBytes) return fail(`Ukuran video ${formatSize(file.size)}. Berkas asli maksimal ${SOURCE_GB} GB.`);
    setJob({ phase: 'check', pct: 0 });
    let info;
    let mod;
    try {
      // Dimuat saat dibutuhkan supaya library kompres tidak menambah muatan awal aplikasi.
      mod = await import('./compressVideo');
      info = await mod.inspectVideo(file);
    } catch {
      return fail('Video tidak bisa dibaca. Coba berkas lain.');
    }
    if (info.duration > VIDEO_LIMITS.seconds + 0.5) return fail(`Durasi video ${formatDuration(Math.round(info.duration))}. Maksimal ${VIDEO_LIMITS.seconds / 60} menit.`);

    const abort = new AbortController();
    ctrl.current = abort;
    const started = Date.now();
    let result;
    try {
      result = await mod.compressVideo(file, info, {
        signal: abort.signal,
        onProgress: (p, pass) => {
          const spent = (Date.now() - started) / 1000;
          setJob({ phase: 'compress', pass, size: file.size, pct: Math.floor(p * 100), eta: p > 0.03 ? (spent / p) * (1 - p) : null });
        },
      });
    } catch (e) {
      ctrl.current = null;
      return e instanceof mod.CompressCanceled ? setJob(null) : fail(e.message || 'Video gagal dikompres.');
    }
    ctrl.current = null;

    // Kemajuan unggah tiruan; prototype menyimpan berkas di browser (IndexedDB).
    setJob({ phase: 'upload', pct: 5 });
    const timer = setInterval(() => setJob((j) => (j?.phase === 'upload' && j.pct < 90 ? { ...j, pct: j.pct + 9 } : j)), 120);
    try {
      const { blob, compressed } = result;
      const id = uid('svf');
      const [poster] = await Promise.all([capturePoster(blob), putVideo(id, blob)]);
      onChange({
        file: { id, name: file.name, size: blob.size, type: blob.type || file.type, duration: Math.round(info.duration), width: info.width, height: info.height, originalSize: file.size, compressed },
        poster,
        sample: false,
      });
      setJob(null);
    } catch (e) {
      fail(e.message || 'Video gagal diunggah.');
    } finally {
      clearInterval(timer);
    }
  };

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
            <>
              <Group position="apart" noWrap spacing="xs">
                <Text size="sm" weight={600}>
                  {job.phase === 'check' ? 'Memeriksa video…' : job.phase === 'compress' ? (job.pass === 2 ? 'Menyesuaikan ukuran…' : 'Mengompres video…') : 'Mengunggah video…'}
                  {job.phase !== 'check' && ` ${job.pct}%`}
                </Text>
                {job.phase === 'compress' && (
                  <Button size="xs" variant="subtle" color="gray" compact onClick={() => ctrl.current?.abort()}>
                    Batal
                  </Button>
                )}
              </Group>
              <Progress value={job.phase === 'check' ? 100 : job.pct} mt={6} animate={job.phase !== 'compress'} striped={job.phase === 'check'} />
              <Text size="xs" color="dimmed" mt={4}>
                {job.phase === 'compress'
                  ? `Resolusi tetap. ${job.eta != null ? `Sekitar ${secs(job.eta)} lagi. ` : ''}Jangan tutup halaman ini.`
                  : job.phase === 'check'
                    ? 'Membaca durasi dan resolusi.'
                    : 'Menyimpan video.'}
              </Text>
            </>
          ) : (
            <>
              <Text size="sm" weight={600} lineClamp={1}>
                {value.file ? value.file.name : value.sample ? 'Video contoh prototype' : 'Seret video ke sini atau pilih berkas'}
              </Text>
              <Text size="xs" color="dimmed">
                {value.file ? fileLine(value.file) : LIMIT_TEXT}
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
  const freeAudience = mode === 'vendor' || isPusatRole(scope.role);
  const root = freeAudience ? 'e0' : scope.entityId;
  const entities = entityTree(root).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` }));
  // Pilihan hanya membawa value dan label; kolom lain tidak diteruskan ke elemen pilihan.
  const option = ({ value: v, label }) => ({ value: v, label });
  const open = reviewable.filter((r) => !r.reviewed).map(option);
  const submit = (publish) => save.mutate({ id: f.id, data: f, publish }, { onSuccess: onClose });
  const who = [user?.name, mode === 'admin' ? user?.title : mode === 'vendor' ? 'Vendor' : 'Peserta', mode === 'admin' ? entityName(scope.entityId) : user?.org].filter(Boolean).join(' · ');

  return (
    <Modal opened onClose={onClose} closeOnClickOutside={false} centered size={640} zIndex={300} title={<Text weight={700}>{learner ? 'Buat video ulasan' : f.id ? 'Ubah video singkat' : 'Tambah video singkat'}</Text>}>
      <Stack spacing="md">
        {learner && !open.length ? (
          <Alert icon={<IconInfoCircle size={18} />} color="blue">
            {reviewable.length ? 'Semua kelas yang Anda selesaikan sudah Anda ulas.' : 'Video ulasan bisa dibuat setelah Anda menyelesaikan sebuah kelas.'}
          </Alert>
        ) : (
          <>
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
                Video langsung tayang untuk pegawai {viewer.entityName} di rumpun jabatan {viewer.rumpun}, selama {VIDEO_LIMITS.learnerMonths} bulan sejak diterbitkan. Setelah terbit video tidak bisa diubah; hanya Admin Corpu yang bisa menonaktifkannya.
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
                Simpan perubahan
              </Button>
            ) : (
              <>
                {!learner && (
                  <Button variant="default" loading={save.isLoading && save.variables?.publish === false} onClick={() => submit(false)}>
                    Simpan draft
                  </Button>
                )}
                <Button loading={save.isLoading && save.variables?.publish !== false} onClick={() => submit(true)}>
                  Terbitkan
                </Button>
              </>
            ))}
        </Group>
      </Stack>
    </Modal>
  );
}
