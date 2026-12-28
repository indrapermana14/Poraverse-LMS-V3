// Klaim Learning Hour kursus eksternal (catatan user 2026-12-09): form pegawai,
// dokumen klaim, dan panel keputusan Admin Corpu. Satu alur dengan sertifikat
// luar LMS, jadi satu pelatihan tidak bisa menambah Learning Hour dua kali.
import { useEffect, useState } from 'react';
import { Alert, Badge, Box, Button, Checkbox, CloseButton, FileButton, Group, Modal, MultiSelect, NumberInput, Paper, Select, SimpleGrid, Stack, Text, TextInput, Textarea, ThemeIcon, UnstyledButton } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconCircleCheck, IconFileText, IconFileUpload, IconShieldCheck, IconZoomIn } from '@tabler/icons-react';
import { CLAIM_KIND, TRAINING_SOURCES, TRAINING_TYPES, sourceAllowed, trainingSourceLabel } from '@/data/certApi';
import { useDecideClaim, useSubmitClaim } from '@/data/claimHooks';
import { useCompetencyOptions } from '@/data/hooks';
import { formatDateRange, formatDateTime, formatDetik, toDate, toDateString } from '@/data/format';
import { compressImage } from '@/components/imageTools';
import { SectionLabel } from '@/components/ui';

// LH yang diajukan pegawai. claimedHours = ajuan sebelum isian diubah ke menit.
export const claimedMinutes = (r) => r?.claimedMinutes ?? (r?.claimedHours ? Math.round(r.claimedHours * 60) : undefined);
// Data lama belum punya tanggal kursus.
export const claimPeriod = (r) => (r?.startDate ? formatDateRange(r.startDate, r.endDate || r.startDate, false) : '-');

const MAX_FILE = 5 * 1024 * 1024;
// Gambar diperkecil supaya bisa ditampilkan ke Admin; berkas PDF hanya dicatat namanya.
async function readDocument(file) {
  if (!/^(application\/pdf|image\/(png|jpe?g))$/.test(file.type)) throw new Error('Berkas harus PDF, PNG, atau JPG');
  if (file.size > MAX_FILE) throw new Error('Berkas lebih dari 5 MB');
  if (file.type === 'application/pdf') return { name: file.name, preview: null };
  try {
    const img = await compressImage(file, { maxWidth: 900, maxHeight: 900, maxBytes: MAX_FILE, quality: 0.6 });
    return { name: file.name, preview: img.dataUrl };
  } catch {
    return { name: file.name, preview: null };
  }
}

function DocumentPicker({ label, required, hint, name, preview, error, onPick, onClear }) {
  const [busy, setBusy] = useState(false);
  const pick = async (file) => {
    if (!file) return;
    setBusy(true);
    try {
      onPick(await readDocument(file), null);
    } catch (e) {
      onPick(null, e.message);
    }
    setBusy(false);
  };
  return (
    <Box>
      <Text size="sm" weight={500}>
        {label} {required && <span style={{ color: '#fa5252' }}>*</span>}
      </Text>
      <Group spacing="sm" mt={4} noWrap align="center">
        {preview && <img src={preview} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 6, border: '1px solid #E4E8EE', flexShrink: 0 }} />}
        <FileButton accept="application/pdf,image/png,image/jpeg" onChange={pick}>
          {(props) => (
            <Button {...props} variant="default" size="xs" loading={busy} leftIcon={<IconFileUpload size={14} />} sx={{ flexShrink: 0 }}>
              {name ? 'Ganti berkas' : 'Pilih berkas'}
            </Button>
          )}
        </FileButton>
        <Text size="xs" color={error ? 'red' : 'dimmed'} sx={{ minWidth: 0, wordBreak: 'break-word' }}>
          {error || name || hint}
        </Text>
        {name && onClear && <CloseButton size="sm" aria-label={`Hapus ${label.toLowerCase()}`} onClick={onClear} />}
      </Group>
    </Box>
  );
}

const EMPTY = { title: '', issuer: '', startDate: null, endDate: null, trainer: '', description: '', issuedAt: null, expiresAt: null, noExpiry: false, number: '', fileName: '', filePreview: null, flyerName: '', flyerPreview: null, learningMinutes: undefined };
const fromRecord = (r) => ({
  ...EMPTY,
  ...Object.fromEntries(Object.keys(EMPTY).map((key) => [key, r[key] ?? EMPTY[key]])),
  number: r.number && r.number !== '-' ? r.number : '',
  // Klaim lama tanpa tanggal berlaku = tanpa masa berlaku.
  noExpiry: !r.expiresAt,
  learningMinutes: claimedMinutes(r),
});

// Pegawai mengajukan klaim Learning Hour, atau memperbaiki klaim yang ditolak (`record`).
export function ClaimFormModal({ opened, onClose, userId, record = null }) {
  const submit = useSubmitClaim();
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('form');
  const fixing = !!record;
  useEffect(() => {
    if (!opened) return;
    setV(record ? fromRecord(record) : EMPTY);
    setErrors({});
    setStep('form');
  }, [opened, record?.id]);
  const set = (key) => (val) => {
    setV((x) => ({ ...x, [key]: val }));
    setErrors((e) => ({ ...e, [key]: null }));
  };
  const today = toDateString(new Date());
  const check = () => {
    const e = {};
    if (!v.title.trim()) e.title = 'Isi nama sertifikasi';
    if (!v.issuer.trim()) e.issuer = 'Isi penyelenggara';
    if (!v.startDate) e.startDate = 'Isi tanggal mulai';
    if (!v.endDate) e.endDate = 'Isi tanggal selesai';
    else if (v.startDate && v.endDate < v.startDate) e.endDate = 'Tidak boleh sebelum tanggal mulai';
    else if (v.endDate > today) e.endDate = 'Kursus harus sudah selesai';
    if (!v.description.trim()) e.description = 'Ceritakan singkat apa yang dipelajari';
    if (!v.issuedAt) e.issuedAt = 'Isi tanggal terbit sertifikat';
    else if (v.startDate && v.issuedAt < v.startDate) e.issuedAt = 'Tidak boleh sebelum kursus dimulai';
    if (!v.noExpiry && !v.expiresAt) e.expiresAt = 'Isi tanggal berlaku, atau centang Tanpa masa berlaku';
    else if (v.expiresAt && v.issuedAt && v.expiresAt < v.issuedAt) e.expiresAt = 'Tidak boleh sebelum tanggal terbit';
    if (!(v.learningMinutes >= 1 && v.learningMinutes <= 30000 && Number.isInteger(v.learningMinutes))) e.learningMinutes = 'Isi 1 sampai 30.000 menit, tanpa koma';
    if (!v.fileName) e.fileName = 'Unggah berkas sertifikat';
    setErrors(e);
    if (!Object.keys(e).length) setStep('confirm');
  };
  const send = () => submit.mutate({ userId, id: record?.id || null, ...v }, { onSuccess: () => setStep('done'), onError: () => setStep('form') });
  const lastReject = record?.verificationNote;

  return (
    <Modal opened={opened} onClose={onClose} size={640} centered zIndex={320} closeOnClickOutside={false} title={<Text weight={700}>{fixing ? 'Perbaiki klaim Learning Hour' : 'Klaim Learning Hour'}</Text>}>
      {step === 'form' && (
        <Stack spacing="sm">
          {fixing ? (
            <Alert color="red" radius="md" title="Klaim ini ditolak">
              {lastReject || 'Admin Corpu tidak menuliskan alasan.'} Perbaiki isian di bawah, lalu kirim ulang.
            </Alert>
          ) : (
            <Text size="sm" color="dimmed">
              Admin Corpu memeriksa dokumennya lebih dulu; Learning Hour bertambah setelah klaim diterima dan dihitung di tahun sertifikat terbit.
            </Text>
          )}
          <Alert color="blue" radius="md" title="Hanya untuk sertifikasi">
            Misalnya sertifikat keahlian, profesi, atau lisensi dari luar Portaverse. Pelatihan, webinar, dan seminar tidak menambah Learning Hour; sertifikatnya cukup disimpan lewat Unggah sertifikat atau Isi manual.
          </Alert>
          <SectionLabel mt={4}>Sertifikasi yang diikuti</SectionLabel>
          <TextInput label="Nama sertifikasi" withAsterisk value={v.title} onChange={(e) => set('title')(e.currentTarget.value)} error={errors.title} />
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="Penyelenggara" placeholder="Contoh: BNSP" withAsterisk value={v.issuer} onChange={(e) => set('issuer')(e.currentTarget.value)} error={errors.issuer} />
            <TextInput label="Trainer" placeholder="Opsional" value={v.trainer} onChange={(e) => set('trainer')(e.currentTarget.value)} />
            <DatePicker
              label="Tanggal mulai kursus"
              withAsterisk
              locale="id"
              inputFormat="D MMMM YYYY"
              value={toDate(v.startDate)}
              onChange={(d) => set('startDate')(toDateString(d))}
              error={errors.startDate}
              maxDate={new Date()}
              zIndex={400}
            />
            <DatePicker
              label="Tanggal selesai kursus"
              withAsterisk
              locale="id"
              inputFormat="D MMMM YYYY"
              value={toDate(v.endDate)}
              onChange={(d) => {
                const end = toDateString(d);
                set('endDate')(end);
                // Sertifikat biasanya terbit di hari terakhir kursus.
                if (end && !v.issuedAt) set('issuedAt')(end);
              }}
              error={errors.endDate}
              minDate={toDate(v.startDate) || undefined}
              maxDate={new Date()}
              zIndex={400}
            />
          </SimpleGrid>
          <Textarea
            label="Deskripsi kursus"
            description="Ceritakan singkat apa yang dipelajari. Ini membantu Admin memilih kompetensi terkait."
            withAsterisk
            autosize
            minRows={2}
            maxRows={5}
            value={v.description}
            onChange={(e) => set('description')(e.currentTarget.value)}
            error={errors.description}
          />
          <SectionLabel mt={4}>Sertifikat dan Learning Hour</SectionLabel>
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="Jenis sertifikat" value={CLAIM_KIND} readOnly disabled />
            <TextInput label="Nomor sertifikat" placeholder="Opsional" value={v.number} onChange={(e) => set('number')(e.currentTarget.value)} />
            <DatePicker label="Tanggal terbit sertifikat" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(v.issuedAt)} onChange={(d) => set('issuedAt')(toDateString(d))} error={errors.issuedAt} maxDate={new Date()} zIndex={400} />
            <Box>
              <DatePicker label="Berlaku hingga" withAsterisk={!v.noExpiry} disabled={v.noExpiry} placeholder={v.noExpiry ? 'Tanpa masa berlaku' : 'Pilih tanggal'} locale="id" inputFormat="D MMMM YYYY" value={toDate(v.expiresAt)} onChange={(d) => set('expiresAt')(toDateString(d))} error={errors.expiresAt} clearable zIndex={400} />
              <Checkbox
                mt={6}
                size="xs"
                label="Tanpa masa berlaku"
                checked={v.noExpiry}
                onChange={(e) => {
                  const noExpiry = e.currentTarget.checked;
                  setV((x) => ({ ...x, noExpiry, expiresAt: noExpiry ? null : x.expiresAt }));
                  setErrors((x) => ({ ...x, expiresAt: null }));
                }}
              />
            </Box>
            <NumberInput
              label="Jumlah Learning Hour (menit)"
              description={v.learningMinutes >= 1 ? `Setara ${formatDetik(v.learningMinutes * 60)}` : 'Contoh: 90 menit untuk 1,5 jam'}
              withAsterisk
              min={1}
              max={30000}
              step={15}
              value={v.learningMinutes}
              onChange={set('learningMinutes')}
              error={errors.learningMinutes}
            />
          </SimpleGrid>
          <SectionLabel mt={4}>Dokumen</SectionLabel>
          <DocumentPicker
            label="Sertifikat"
            required
            hint="PDF, PNG, atau JPG, maksimal 5 MB"
            name={v.fileName}
            preview={v.filePreview}
            error={errors.fileName}
            onPick={(doc, err) => {
              if (err) return setErrors((e) => ({ ...e, fileName: err }));
              setV((x) => ({ ...x, fileName: doc.name, filePreview: doc.preview }));
              return setErrors((e) => ({ ...e, fileName: null }));
            }}
          />
          <DocumentPicker
            label="Flyer atau bukti pendaftaran"
            hint="Opsional. PDF, PNG, atau JPG, maksimal 5 MB"
            name={v.flyerName}
            preview={v.flyerPreview}
            error={errors.flyerName}
            onPick={(doc, err) => {
              if (err) return setErrors((e) => ({ ...e, flyerName: err }));
              setV((x) => ({ ...x, flyerName: doc.name, flyerPreview: doc.preview }));
              return setErrors((e) => ({ ...e, flyerName: null }));
            }}
            onClear={() => setV((x) => ({ ...x, flyerName: '', flyerPreview: null }))}
          />
          <Group position="right" mt="sm">
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button onClick={check}>Lanjut</Button>
          </Group>
        </Stack>
      )}
      {step === 'confirm' && (
        <Stack spacing="sm">
          <Text size="sm">
            {fixing ? 'Kirim ulang' : 'Kirim'} klaim <b>{v.title}</b> dari {v.issuer} ({formatDateRange(v.startDate, v.endDate, false)})? Learning Hour <b>{formatDetik(v.learningMinutes * 60)}</b> ditambahkan setelah Admin Corpu menerimanya.
          </Text>
          <Group position="right">
            <Button variant="default" onClick={() => setStep('form')}>
              Kembali
            </Button>
            <Button loading={submit.isLoading} onClick={send}>
              {fixing ? 'Kirim ulang klaim' : 'Kirim klaim'}
            </Button>
          </Group>
        </Stack>
      )}
      {step === 'done' && (
        <Stack spacing="sm" align="center" py="md">
          <ThemeIcon color="teal" variant="light" size={48} radius="xl">
            <IconCircleCheck size={26} />
          </ThemeIcon>
          <Text weight={700}>{fixing ? 'Klaim dikirim ulang' : 'Klaim terkirim'}</Text>
          <Text size="sm" color="dimmed" align="center">
            Statusnya Menunggu peninjauan Admin Corpu. Anda mendapat notifikasi setelah diputuskan.
          </Text>
          <Button onClick={onClose}>Selesai</Button>
        </Stack>
      )}
    </Modal>
  );
}

// Sertifikat dan flyer klaim. Gambar bisa diperbesar; PDF hanya tercatat namanya.
export function ClaimDocuments({ r, cols = 2 }) {
  const [zoom, setZoom] = useState(null);
  const docs = [
    { key: 'cert', label: 'Sertifikat', name: r.fileName, preview: r.filePreview },
    { key: 'flyer', label: 'Flyer atau bukti pendaftaran', name: r.flyerName, preview: r.flyerPreview },
  ];
  return (
    <>
      <SimpleGrid cols={cols} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
        {docs.map((d) => (
          <Box key={d.key} sx={{ border: '1px solid #E4E8EE', borderRadius: 10, background: '#fff', overflow: 'hidden' }}>
            {d.preview ? (
              <UnstyledButton onClick={() => setZoom(d)} aria-label={`Perbesar ${d.label.toLowerCase()}`} sx={{ display: 'block', width: '100%', position: 'relative', background: '#F1F4F8' }}>
                <img src={d.preview} alt={d.label} style={{ display: 'block', width: '100%', height: 170, objectFit: 'contain' }} />
                <ThemeIcon size={26} radius="xl" color="dark" sx={{ position: 'absolute', right: 8, bottom: 8, opacity: 0.8 }}>
                  <IconZoomIn size={15} />
                </ThemeIcon>
              </UnstyledButton>
            ) : (
              <Group position="center" sx={{ height: 170, background: '#F8FAFC' }}>
                <Stack spacing={4} align="center" px="sm">
                  <IconFileText size={30} color={d.name ? '#667085' : '#C9D1DC'} />
                  <Text size="xs" color="dimmed" align="center">
                    {d.name ? 'Pratinjau hanya untuk berkas gambar. Di prototype ini berkas PDF dicatat namanya saja.' : 'Tidak dilampirkan'}
                  </Text>
                </Stack>
              </Group>
            )}
            <Box px="sm" py={8} sx={{ borderTop: '1px solid #E4E8EE' }}>
              <Text size="xs" color="dimmed">
                {d.label}
              </Text>
              <Text size="sm" sx={{ wordBreak: 'break-word' }}>
                {d.name || '-'}
              </Text>
            </Box>
          </Box>
        ))}
      </SimpleGrid>
      <Modal opened={!!zoom} onClose={() => setZoom(null)} size={900} centered zIndex={500} title={<Text weight={700}>{zoom?.label}</Text>}>
        {zoom && <img src={zoom.preview} alt={zoom.label} style={{ display: 'block', maxWidth: '100%', margin: '0 auto' }} />}
      </Modal>
    </>
  );
}

// Penolakan sebelumnya tetap terlihat setelah klaim dikirim ulang.
export function ClaimRejections({ r, skipLast = false }) {
  const list = (r.rejections || []).slice(0, skipLast ? -1 : undefined);
  if (!list.length) return null;
  return (
    <Box>
      <Text size="xs" color="dimmed" mb={4}>
        Riwayat penolakan sebelumnya
      </Text>
      <Stack spacing={6}>
        {list.map((x, i) => (
          <Box key={`${x.at}-${i}`} sx={{ borderLeft: '3px solid #F3B4B4', paddingLeft: 10 }}>
            <Text size="sm">{x.note || '-'}</Text>
            <Text size="xs" color="dimmed">
              {x.by || 'Admin Corpu'} · {formatDateTime(x.at)}
            </Text>
          </Box>
        ))}
      </Stack>
    </Box>
  );
}

const Fact = ({ label, children }) => (
  <Box>
    <Text size="xs" color="dimmed">
      {label}
    </Text>
    <Text size="sm" sx={{ wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
      {children}
    </Text>
  </Box>
);

// Panel keputusan Admin Corpu: dokumen di kiri, isian keputusan di kanan,
// satu konfirmasi sebelum disimpan.
export function ClaimReviewPanel({ r }) {
  const decide = useDecideClaim();
  const { data: options = [] } = useCompetencyOptions();
  const claimed = claimedMinutes(r);
  const [minutes, setMinutes] = useState(claimed);
  const [competencies, setCompetencies] = useState([]);
  // Klaim lama berjenis lain masih memilih tipe pelatihan sendiri.
  const fixedType = r.kind === CLAIM_KIND ? CLAIM_KIND : null;
  const [type, setType] = useState(fixedType);
  const [source, setSource] = useState(null);
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(null); // 'approve' | 'reject'
  useEffect(() => {
    setMinutes(claimed);
    setCompetencies([]);
    setType(fixedType);
    setSource(null);
    setNote('');
    setErrors({});
    setConfirm(null);
  }, [r.id, r.submittedAt]);
  const clear = (key) => setErrors((e) => ({ ...e, [key]: null }));
  const pickType = (t) => {
    setType(t);
    clear('type');
    // Workshop selalu dari luar Pelindo (aturan LMS lama).
    if (t === 'Workshop') {
      setSource('non-pelindo');
      clear('source');
    }
  };
  const ask = (approve) => {
    const e = {};
    if (approve) {
      if (!(minutes >= 1 && minutes <= 30000 && Number.isInteger(minutes))) e.minutes = 'Isi 1 sampai 30.000 menit, tanpa koma';
      if (!competencies.length) e.competencies = 'Pilih minimal satu kompetensi';
      if (!type) e.type = 'Pilih tipe pelatihan';
      if (!source) e.source = 'Pilih sumber pelatihan';
      else if (!sourceAllowed(type, source)) e.source = 'Workshop hanya dari Non-Pelindo';
    } else if (note.trim().length < 10) e.note = 'Tuliskan alasan penolakan, minimal 10 huruf';
    setErrors(e);
    if (!Object.keys(e).length) setConfirm(approve ? 'approve' : 'reject');
  };
  const save = () => decide.mutate({ id: r.id, approve: confirm === 'approve', note, minutes, competencies, trainingType: type, trainingSource: source }, { onError: () => setConfirm(null) });
  const data = [
    ...options.map((o) => ({ value: o.name, label: o.name, group: o.classification || 'Lainnya' })),
  ].sort((a, b) => a.group.localeCompare(b.group, 'id') || a.label.localeCompare(b.label, 'id'));
  const busy = decide.isLoading;

  return (
    <Paper p="md" sx={{ border: '1px solid #F3D9A4', borderRadius: 12, background: '#FFFBF2' }}>
      <Group position="apart" spacing="xs" mb={2}>
        <Text weight={600} size="sm">
          Peninjauan klaim Learning Hour
        </Text>
        {r.resubmitted > 0 && (
          <Badge color="orange" variant="light" sx={{ textTransform: 'none' }}>
            Kiriman ulang ke-{r.resubmitted}
          </Badge>
        )}
      </Group>
      <Text size="xs" color="dimmed" mb="md">
        Cocokkan dokumen dengan data klaim. Setelah diterima, Learning Hour ditambahkan ke pegawai dan sertifikat ikut dihitung di portofolionya. Anda boleh mengoreksi jumlahnya.
      </Text>
      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Stack spacing="sm">
          <SectionLabel>Dokumen dan data klaim</SectionLabel>
          <ClaimDocuments r={r} />
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <Fact label="Tanggal kursus">{claimPeriod(r)}</Fact>
            <Fact label="Penyelenggara">{r.issuer || '-'}</Fact>
            <Fact label="Trainer">{r.trainer || '-'}</Fact>
            <Fact label="Learning Hour diajukan">{claimed ? `${claimed} menit (${formatDetik(claimed * 60)})` : 'Belum diisi'}</Fact>
          </SimpleGrid>
          <Fact label="Deskripsi kursus">{r.description || '-'}</Fact>
          <ClaimRejections r={r} />
        </Stack>
        <Stack spacing="sm">
          <SectionLabel>Keputusan</SectionLabel>
          <NumberInput
            label="Learning Hour disetujui (menit)"
            description={claimed ? `Diajukan pegawai: ${claimed} menit (${formatDetik(claimed * 60)})` : 'Pegawai belum mengisi jumlah menit.'}
            withAsterisk
            min={1}
            max={30000}
            step={15}
            value={minutes}
            onChange={(val) => {
              setMinutes(val);
              clear('minutes');
            }}
            error={errors.minutes}
            disabled={!!confirm}
          />
          <MultiSelect
            label="Kompetensi terkait"
            description="Kompetensi yang bertambah dari pelatihan ini. Minimal satu."
            placeholder={competencies.length ? '' : 'Pilih kompetensi'}
            withAsterisk
            data={data}
            value={competencies}
            onChange={(val) => {
              setCompetencies(val);
              clear('competencies');
            }}
            error={errors.competencies}
            searchable
            nothingFound="Kompetensi tidak ditemukan"
            withinPortal
            zIndex={400}
            maxDropdownHeight={280}
            disabled={!!confirm}
          />
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <Select label="Tipe pelatihan" placeholder="Pilih tipe" withAsterisk data={TRAINING_TYPES} value={type} onChange={pickType} error={errors.type} withinPortal zIndex={400} disabled={!!confirm || !!fixedType} />
            <Select
              label="Sumber pelatihan"
              placeholder="Pilih sumber"
              withAsterisk
              data={TRAINING_SOURCES.map((s) => ({ ...s, disabled: !sourceAllowed(type, s.value) }))}
              value={source}
              onChange={(val) => {
                setSource(val);
                clear('source');
              }}
              error={errors.source}
              withinPortal
              zIndex={400}
              disabled={!!confirm}
            />
          </SimpleGrid>
          {type === 'Workshop' && (
            <Text size="xs" color="dimmed" mt={-4}>
              Workshop selalu bersumber dari Non-Pelindo.
            </Text>
          )}
          <Textarea
            label="Catatan untuk pegawai"
            placeholder="Wajib minimal 10 huruf bila ditolak"
            autosize
            minRows={2}
            value={note}
            onChange={(e) => {
              setNote(e.currentTarget.value);
              clear('note');
            }}
            error={errors.note}
            disabled={!!confirm}
          />
          {!confirm ? (
            <Group position="right" mt={4}>
              <Button variant="default" color="red" onClick={() => ask(false)}>
                Tolak
              </Button>
              <Button leftIcon={<IconShieldCheck size={16} />} onClick={() => ask(true)}>
                Setujui dan tambahkan LH
              </Button>
            </Group>
          ) : (
            <Alert
              // Kotak konfirmasi muncul di bawah tombol; digulir supaya tidak tersembunyi di layar pendek.
              ref={(el) => el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })}
              color={confirm === 'approve' ? 'teal' : 'red'}
              radius="md"
              title={confirm === 'approve' ? 'Terima klaim ini?' : 'Tolak klaim ini?'}
            >
              <Text size="sm">
                {confirm === 'approve'
                  ? `Learning Hour ${formatDetik(minutes * 60)} ditambahkan ke ${r.name}. Tipe ${type}, sumber ${trainingSourceLabel(source)}, ${competencies.length} kompetensi.`
                  : `${r.name} diberi tahu alasannya dan bisa memperbaiki lalu mengirim ulang klaim ini.`}
              </Text>
              <Group position="right" mt="sm" spacing="xs">
                <Button variant="default" size="xs" disabled={busy} onClick={() => setConfirm(null)}>
                  Kembali
                </Button>
                <Button size="xs" color={confirm === 'approve' ? 'teal' : 'red'} loading={busy} onClick={save}>
                  {confirm === 'approve' ? 'Ya, terima klaim' : 'Ya, tolak klaim'}
                </Button>
              </Group>
            </Alert>
          )}
        </Stack>
      </SimpleGrid>
    </Paper>
  );
}

// Keputusan Admin yang tersimpan di klaim yang sudah diterima.
export function ClaimDecisionFacts({ r }) {
  if (r.verification !== 'VERIFIED' || !(r.trainingType || r.competencies?.length)) return null;
  return (
    <Box>
      <Text size="xs" color="dimmed" mb={4}>
        Kompetensi terkait
      </Text>
      <Group spacing={6}>
        {(r.competencies || []).map((c) => (
          <Badge key={c} color="blue" variant="light" sx={{ textTransform: 'none' }}>
            {c}
          </Badge>
        ))}
        {!r.competencies?.length && <Text size="sm">-</Text>}
      </Group>
    </Box>
  );
}
