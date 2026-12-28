import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Box, Button, FileButton, Group, Loader, Menu, Modal, SegmentedControl, Select, SimpleGrid, Stack, Text, TextInput, ThemeIcon } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import dayjs from 'dayjs';
import { IconAlertTriangle, IconChevronDown, IconCircleCheck, IconCirclePlus, IconClock, IconCloudUpload, IconFileUpload, IconPencil, IconScan } from '@tabler/icons-react';
import StepBar from '@/components/StepBar.jsx';
import { ClaimFormModal } from './ClaimLH';
import { formatDate, toDate, toDateString } from '@/data/format';
import { useCertPeople, useCurrentUser, useScope, useUploadCompetencyCertificate, useUploadTargets } from '@/data/hooks';

// Langkah 1 (pemilik) hanya untuk Vendor/Admin. Pegawai mulai dari berkas.
const STEPS = [
  { n: 1, label: 'Pilih pemilik' },
  { n: 2, label: 'Unggah berkas' },
  { n: 3, label: 'Periksa data' },
];
const SELF_STEPS = [
  { n: 2, label: 'Unggah berkas' },
  { n: 3, label: 'Periksa data' },
];
const KINDS = [
  { value: 'Keahlian', label: 'Keahlian (BNSP/LSP)' },
  ...['Pelatihan', 'Uji kompetensi', 'Kehadiran', 'Webinar'].map((x) => ({ value: x, label: x })),
];
const EMPTY = { linked: 'class', kind: 'Keahlian', classId: null, participantId: null, fileName: '', name: '', number: '', title: '', issuer: '', issuedAt: null, years: '3', expiresAt: null };
const MAX_BYTES = 5 * 1024 * 1024;

// Tanda kecil di samping label untuk isian yang diisi otomatis dari berkas.
const fromFile = (label, on) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
    {label}
    {on && (
      <Badge size="xs" color="violet" variant="light" leftSection={<IconScan size={10} style={{ marginTop: 3 }} />}>
        dibaca dari berkas
      </Badge>
    )}
  </span>
);

const sameName = (a, b) => (a || '').trim().toLowerCase().replace(/\s+/g, ' ') === (b || '').trim().toLowerCase().replace(/\s+/g, ' ');

// Simulasi OCR: nama sertifikasi ditebak dari nama berkas.
const titleFromFile = (name) => {
  const t = name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').replace(/\b(sertifikat|certificate|scan)\b/gi, '').replace(/\s+/g, ' ').trim();
  return t ? t[0].toUpperCase() + t.slice(1) : '';
};

// Unggah sertifikat (UAT sertifikat 1 Des 2026) dan tambah sertifikat isi manual
// (`manual`). Peserta menambah miliknya sendiri lalu disetujui Admin Corpu;
// Vendor/Admin mengunggah untuk peserta dan langsung tercatat. Tidak menambah LH.
// Tidak harus terkait kelas Portaverse (catatan user 2026-12-10); hanya Vendor
// yang wajib memilih kelasnya.
// Pembacaan berkas (OCR) masih simulasi: isian terisi contoh yang bisa diubah.
export function UploadCertificateModal({ opened, onClose, selfOnly = false, manual = false }) {
  const scope = useScope();
  const user = useCurrentUser();
  const self = selfOnly || scope.kind === 'peserta';
  const { data: targets = [], isLoading } = useUploadTargets(opened, self);
  const { data: people = [] } = useCertPeople(opened && !self && scope.kind === 'admin');
  const upload = useUploadCompetencyCertificate();
  const [step, setStep] = useState(2);
  const [v, setV] = useState(EMPTY);
  const [read, setRead] = useState([]);
  const [reading, setReading] = useState(false);
  const [errors, setErrors] = useState({});
  const [doneId, setDoneId] = useState(null);

  const firstStep = manual ? 3 : self ? 2 : 1;
  useEffect(() => {
    if (opened) setStep(firstStep);
  }, [opened, firstStep]);

  const free = !self && scope.kind === 'admin' && v.linked === 'none';
  const target = free ? null : targets.find((t) => t.classId === v.classId);
  const candidates = free ? people : target?.participants || [];
  const participant = self ? { userId: user?.id, name: user?.name } : candidates.find((p) => p.userId === v.participantId);
  const set = (k) => (val) => {
    setV((x) => ({ ...x, [k]: val }));
    setErrors((e) => ({ ...e, [k]: null }));
  };

  // Hanya sertifikat keahlian yang lazim berlaku 3 atau 5 tahun.
  // Jenis lain umumnya tidak punya masa berlaku; uji kompetensi punya, tetapi lamanya beragam.
  const setKind = (kind) => setV((x) => ({ ...x, kind, ...(kind === 'Keahlian' ? { years: '3' } : { years: kind === 'Uji kompetensi' ? 'lain' : 'tanpa', expiresAt: null }) }));

  // Berlaku sampai dihitung otomatis dari tanggal terbit + masa berlaku.
  useEffect(() => {
    if (v.years === 'tanpa') {
      setV((x) => (x.expiresAt ? { ...x, expiresAt: null } : x));
      return;
    }
    if (v.years === 'lain' || !v.issuedAt) return;
    setV((x) => ({ ...x, expiresAt: dayjs(x.issuedAt).add(Number(x.years), 'year').subtract(1, 'day').format('YYYY-MM-DD') }));
  }, [v.issuedAt, v.years]);

  const close = () => {
    onClose();
    setTimeout(() => {
      setV(EMPTY);
      setRead([]);
      setErrors({});
      setDoneId(null);
    }, 200);
  };

  const pickFile = (f) => {
    if (!f) return;
    if (!/^(application\/pdf|image\/(png|jpe?g))$/.test(f.type)) {
      setErrors({ fileName: 'Berkas harus PDF, PNG, atau JPG' });
      return;
    }
    if (f.size > MAX_BYTES) {
      setErrors({ fileName: 'Berkas lebih dari 5 MB' });
      return;
    }
    set('fileName')(f.name);
    if (manual) return;
    setReading(true);
    setTimeout(() => {
      // Simulasi OCR: nama dari peserta terpilih, judul dari kursus, nomor dan tanggal contoh.
      const issued = dayjs().subtract(7, 'day').format('YYYY-MM-DD');
      setV((x) => ({
        ...x,
        name: participant?.name || '',
        number: `BNSP-${dayjs().year()}-${String(Math.floor(Math.random() * 90000) + 10000)}`,
        title: target?.courseTitle || titleFromFile(f.name),
        issuer: 'BNSP',
        issuedAt: issued,
        years: '3',
      }));
      setRead(['name', 'number', 'title', 'issuer', 'issuedAt', 'years']);
      setReading(false);
      setStep(3);
    }, 1200);
  };

  const next1 = () => {
    const e = {};
    if (!free && !v.classId) e.classId = 'Pilih kelas';
    if (!v.participantId) e.participantId = free ? 'Pilih pegawai' : 'Pilih peserta';
    setErrors(e);
    if (!Object.keys(e).length) setStep(2);
  };

  const save = () => {
    const e = {};
    if (!v.fileName) e.fileName = 'Unggah berkas sertifikat';
    if (!v.title.trim()) e.title = 'Isi nama sertifikat';
    if (!v.issuer.trim()) e.issuer = 'Isi lembaga penerbit';
    if (!v.issuedAt) e.issuedAt = 'Isi tanggal terbit';
    if (v.years === 'lain' && !v.expiresAt) e.expiresAt = 'Isi tanggal berlaku, atau pilih Tanpa masa berlaku';
    if (v.expiresAt && v.issuedAt && v.expiresAt < v.issuedAt) e.expiresAt = 'Tidak boleh sebelum tanggal terbit';
    setErrors(e);
    if (Object.keys(e).length) return;
    upload.mutate(
      {
        scope: self ? { kind: 'peserta' } : scope,
        uploaderId: user?.id,
        classId: free ? null : v.classId,
        participantId: v.participantId,
        kind: v.kind,
        title: v.title,
        issuer: v.issuer,
        number: v.number,
        issuedAt: v.issuedAt,
        expiresAt: v.expiresAt,
        fileName: v.fileName,
        readFromFile: read,
      },
      { onSuccess: (id) => setDoneId(id) },
    );
  };

  const classOptions = useMemo(() => targets.map((t) => ({ value: t.classId, label: `${t.courseTitle} · ${t.className}` })), [targets]);
  const peopleOptions = candidates.map((p) => ({ value: p.userId, label: p.nipp ? `${p.name} · ${p.nipp}` : p.name }));
  const nameMismatch = step === 3 && !manual && v.name && participant?.name && !sameName(v.name, participant.name);
  const done = { 1: !!participant, 2: !!v.fileName && !reading };

  return (
    <Modal opened={opened} onClose={close} size={640} centered zIndex={300} title={<Text weight={700}>{manual ? 'Tambah sertifikat' : 'Unggah sertifikat'}</Text>}>
      {doneId ? (
        <Stack spacing="sm" align="center" py="md">
          <ThemeIcon color="teal" variant="light" size={48} radius="xl">
            <IconCircleCheck size={26} />
          </ThemeIcon>
          <Text weight={700}>Sertifikat tersimpan</Text>
          <Text size="sm" color="dimmed" align="center">
            {self ? 'Menunggu persetujuan Admin Corpu. Anda mendapat notifikasi setelah diputuskan.' : `Langsung tercatat di sertifikat milik ${participant?.name}. Peserta mendapat notifikasi.`}
          </Text>
          <Button onClick={close}>Selesai</Button>
        </Stack>
      ) : (
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            {self
              ? 'Untuk sertifikat dari mana pun, termasuk di luar Portaverse. Learning Hour tidak bertambah; untuk sertifikasi, pakai Klaim Learning Hour supaya jam belajar bertambah.'
              : 'Untuk sertifikat dari lembaga luar (mis. BNSP/LSP) milik peserta. Learning Hour tidak bertambah.'}
          </Text>
          {!manual && (
            <Box sx={{ overflowX: 'auto' }}>
              <StepBar steps={self ? SELF_STEPS.map((s, i) => ({ ...s, text: i + 1 })) : STEPS} step={step} done={done} onStep={(n) => (n < step || done[n - 1]) && !reading && setStep(n)} />
            </Box>
          )}

          {step === 1 && (
            <>
              {scope.kind === 'admin' && (
                <SegmentedControl
                  size="xs"
                  value={v.linked}
                  onChange={(val) => {
                    set('linked')(val);
                    set('participantId')(null);
                  }}
                  data={[
                    { value: 'class', label: 'Dari kelas Portaverse' },
                    { value: 'none', label: 'Tidak terkait kelas' },
                  ]}
                />
              )}
              {isLoading ? (
                <Loader size="sm" />
              ) : !free && !targets.length ? (
                <Alert color="gray">Belum ada kelas dengan peserta di cakupan Anda.</Alert>
              ) : (
                <>
                  {!free && (
                    <Select
                      label="Kelas Portaverse"
                      placeholder="Cari kursus atau kelas"
                      searchable
                      withAsterisk
                      data={classOptions}
                      value={v.classId}
                      onChange={(val) => {
                        set('classId')(val);
                        set('participantId')(null);
                      }}
                      error={errors.classId}
                      withinPortal
                      zIndex={400}
                      nothingFound="Tidak ada kelas yang cocok"
                    />
                  )}
                  <Select
                    label={free ? 'Pegawai' : 'Peserta'}
                    placeholder={free || v.classId ? 'Cari nama atau NIPP' : 'Pilih kelas dulu'}
                    searchable
                    withAsterisk
                    disabled={!free && !v.classId}
                    data={peopleOptions}
                    value={v.participantId}
                    onChange={set('participantId')}
                    error={errors.participantId}
                    withinPortal
                    zIndex={400}
                    nothingFound="Tidak ada yang cocok"
                  />
                </>
              )}
              <Group position="right" mt="sm">
                <Button variant="default" onClick={close}>
                  Batal
                </Button>
                <Button onClick={next1} disabled={!free && !targets.length}>
                  Lanjut
                </Button>
              </Group>
            </>
          )}

          {step === 2 && (
            <>
              <Box sx={{ border: `1px dashed ${errors.fileName ? '#fa5252' : '#C9D1DC'}`, borderRadius: 8, padding: 24, textAlign: 'center', background: '#F8FAFC' }}>
                {reading ? (
                  <Stack align="center" spacing={6}>
                    <Loader size="sm" />
                    <Text size="sm">Membaca berkas {v.fileName}…</Text>
                    <Text size="xs" color="dimmed">
                      Nama, nomor, dan tanggal diisi otomatis. Anda bisa memeriksanya di langkah berikutnya.
                    </Text>
                  </Stack>
                ) : (
                  <Stack align="center" spacing={6}>
                    <IconFileUpload size={28} color="#5C6B7F" />
                    <FileButton accept="application/pdf,image/png,image/jpeg" onChange={pickFile}>
                      {(props) => <Button {...props}>{v.fileName ? 'Ganti berkas' : 'Pilih berkas sertifikat'}</Button>}
                    </FileButton>
                    <Text size="xs" color={errors.fileName ? 'red' : 'dimmed'}>
                      {errors.fileName || v.fileName || 'PDF, PNG, atau JPG, maksimal 5 MB'}
                    </Text>
                  </Stack>
                )}
              </Box>
              <Group position="right" mt="sm">
                <Button variant="default" onClick={self ? close : () => setStep(1)} disabled={reading}>
                  {self ? 'Batal' : 'Kembali'}
                </Button>
                {v.fileName && !reading && <Button onClick={() => setStep(3)}>Lanjut</Button>}
              </Group>
            </>
          )}

          {step === 3 && (
            <>
              {manual ? (
                <Box>
                  <Text size="sm" weight={500}>
                    Berkas sertifikat <span style={{ color: '#fa5252' }}>*</span>
                  </Text>
                  <Group spacing="sm" mt={4}>
                    <FileButton accept="application/pdf,image/png,image/jpeg" onChange={pickFile}>
                      {(props) => (
                        <Button {...props} variant="default" size="xs" leftIcon={<IconFileUpload size={14} />}>
                          {v.fileName ? 'Ganti berkas' : 'Pilih berkas'}
                        </Button>
                      )}
                    </FileButton>
                    <Text size="xs" color={errors.fileName ? 'red' : 'dimmed'}>
                      {errors.fileName || v.fileName || 'PDF, PNG, atau JPG, maksimal 5 MB'}
                    </Text>
                  </Group>
                </Box>
              ) : (
                <Text size="xs" color="dimmed">
                  Berkas: {v.fileName}. Periksa isian yang dibaca dari berkas sebelum menyimpan.
                </Text>
              )}
              <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
                {manual ? (
                  <Select label="Jenis sertifikat" data={KINDS} value={v.kind} onChange={setKind} withinPortal zIndex={400} />
                ) : (
                  <TextInput label={fromFile('Nama di sertifikat', read.includes('name'))} value={v.name} onChange={(e) => set('name')(e.currentTarget.value)} />
                )}
                <TextInput label={fromFile('Nomor sertifikat', read.includes('number'))} placeholder="Kosongkan bila tidak ada" value={v.number} onChange={(e) => set('number')(e.currentTarget.value)} />
              </SimpleGrid>
              {nameMismatch && (
                <Alert color="yellow" icon={<IconAlertTriangle size={16} />} py={8}>
                  Nama di sertifikat berbeda dengan nama peserta ({participant.name}). Periksa kembali; sertifikat tetap bisa disimpan.
                </Alert>
              )}
              <TextInput label={fromFile('Nama sertifikat atau pelatihan', read.includes('title'))} withAsterisk value={v.title} onChange={(e) => set('title')(e.currentTarget.value)} error={errors.title} />
              <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
                <TextInput label={fromFile('Lembaga penerbit', read.includes('issuer'))} withAsterisk value={v.issuer} onChange={(e) => set('issuer')(e.currentTarget.value)} error={errors.issuer} />
                <DatePicker
                  label={fromFile('Tanggal terbit', read.includes('issuedAt'))}
                  withAsterisk
                  locale="id"
                  inputFormat="D MMMM YYYY"
                  value={toDate(v.issuedAt)}
                  onChange={(d) => set('issuedAt')(toDateString(d))}
                  error={errors.issuedAt}
                  maxDate={new Date()}
                  zIndex={400}
                />
              </SimpleGrid>
              <Box>
                <Text size="sm" weight={500} mb={4} component="div">
                  {fromFile('Masa berlaku', read.includes('years'))}
                </Text>
                <SegmentedControl
                  size="xs"
                  value={v.years}
                  onChange={set('years')}
                  data={[
                    { value: '3', label: '3 tahun' },
                    { value: '5', label: '5 tahun' },
                    { value: 'lain', label: 'Lainnya' },
                    { value: 'tanpa', label: 'Tanpa masa berlaku' },
                  ]}
                  sx={{ maxWidth: '100%', overflowX: 'auto' }}
                />
              </Box>
              {v.years === 'lain' ? (
                <DatePicker
                  label="Berlaku sampai"
                  withAsterisk
                  placeholder="Pilih tanggal"
                  locale="id"
                  inputFormat="D MMMM YYYY"
                  value={toDate(v.expiresAt)}
                  onChange={(d) => set('expiresAt')(toDateString(d))}
                  error={errors.expiresAt}
                  clearable
                  zIndex={400}
                />
              ) : v.years === 'tanpa' ? (
                <Text size="sm" color="dimmed">
                  Sertifikat ini tidak punya tanggal kadaluarsa.
                </Text>
              ) : (
                <Text size="sm">
                  Berlaku sampai: <b>{v.expiresAt ? formatDate(v.expiresAt) : '-'}</b>{' '}
                  <Text span size="xs" color="dimmed">
                    (dihitung otomatis)
                  </Text>
                </Text>
              )}
              {!manual && <Select label="Jenis sertifikat" data={KINDS} value={v.kind} onChange={setKind} withinPortal zIndex={400} />}
              {self && targets.length > 0 && (
                <Select
                  label="Kelas Portaverse terkait"
                  description="Opsional. Isi bila sertifikat ini hasil kelas yang Anda selesaikan di Portaverse."
                  placeholder="Tidak terkait kelas"
                  searchable
                  clearable
                  data={classOptions}
                  value={v.classId}
                  onChange={set('classId')}
                  withinPortal
                  zIndex={400}
                  nothingFound="Tidak ada kelas yang cocok"
                />
              )}
              <Alert color={self ? 'blue' : 'teal'} py={8}>
                {self ? 'Setelah disimpan, Admin Corpu memeriksa berkas Anda sebelum sertifikat tercatat.' : `Sertifikat langsung tercatat untuk ${participant?.name}.`}
              </Alert>
              <Group position="right" mt="sm">
                <Button variant="default" onClick={manual ? close : () => setStep(2)}>
                  {manual ? 'Batal' : 'Kembali'}
                </Button>
                <Button loading={upload.isLoading} onClick={save}>
                  Simpan sertifikat
                </Button>
              </Group>
            </>
          )}
        </Stack>
      )}
    </Modal>
  );
}

// Tombol Tambah sertifikat dengan daftar pilihan; dipakai di Sertifikat saya dan Semua
// sertifikat. items: { icon, label, note, onClick }; props lain untuk tombolnya.
export function CertificateMenu({ items, ...rest }) {
  return (
    <Menu position="bottom-end" withinPortal width={320}>
      <Menu.Target>
        <Button leftIcon={<IconCirclePlus size={16} />} rightIcon={<IconChevronDown size={14} />} {...rest}>
          Tambah sertifikat
        </Button>
      </Menu.Target>
      <Menu.Dropdown>
        {items.map(({ icon: Icon, label, note, onClick }) => (
          <Menu.Item key={label} icon={<Icon size={18} />} onClick={onClick}>
            <Text size="sm" weight={600}>
              {label}
            </Text>
            <Text size="xs" color="dimmed">
              {note}
            </Text>
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

// Satu tombol "Tambah sertifikat" untuk pegawai (Pengembangan Saya dan Sertifikat saya).
export function AddCertificateMenu({ size }) {
  const user = useCurrentUser();
  const [mode, setMode] = useState(null); // 'upload' | 'claim'
  // Isi modal tetap sama selama animasi tutup.
  const [manual, setManual] = useState(false);
  const openUpload = (isManual) => {
    setManual(isManual);
    setMode('upload');
  };
  const items = [
    { icon: IconCloudUpload, label: 'Unggah sertifikat', note: 'Data dibaca otomatis dari berkasnya', onClick: () => openUpload(false) },
    { icon: IconPencil, label: 'Isi manual', note: 'Ketik sendiri data sertifikatnya', onClick: () => openUpload(true) },
    { icon: IconClock, label: 'Klaim Learning Hour', note: 'Khusus sertifikasi di luar Portaverse; jam belajar bertambah setelah diterima Admin Corpu', onClick: () => setMode('claim') },
  ];
  return (
    <>
      <CertificateMenu items={items} size={size} />
      <UploadCertificateModal opened={mode === 'upload'} onClose={() => setMode(null)} selfOnly manual={manual} />
      <ClaimFormModal opened={mode === 'claim'} onClose={() => setMode(null)} userId={user?.id} />
    </>
  );
}
