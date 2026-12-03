import { useEffect, useMemo, useState } from 'react';
import { Alert, Badge, Box, Button, FileButton, Group, Loader, Modal, SegmentedControl, Select, SimpleGrid, Stack, Text, TextInput, ThemeIcon } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import dayjs from 'dayjs';
import { IconAlertTriangle, IconCircleCheck, IconFileUpload, IconScan } from '@tabler/icons-react';
import StepBar from '@/components/StepBar.jsx';
import { formatDate, toDate, toDateString } from '@/data/format';
import { useCurrentUser, useScope, useUploadCompetencyCertificate, useUploadTargets } from '@/data/hooks';

const STEPS = [
  { n: 1, label: 'Pilih kelas' },
  { n: 2, label: 'Unggah berkas' },
  { n: 3, label: 'Periksa data' },
];
const EMPTY = { classId: null, participantId: null, fileName: '', name: '', number: '', title: '', issuer: '', issuedAt: null, years: '3', expiresAt: null };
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

// Unggah sertifikat keahlian (BNSP/LSP) hasil kelas Portaverse (UAT sertifikat 1 Des 2026).
// Peserta mengunggah miliknya sendiri lalu disetujui Admin Corpu; Vendor/Admin
// mengunggah untuk peserta kelasnya dan langsung tercatat. Tidak menambah LH.
// Pembacaan berkas (OCR) masih simulasi: isian terisi contoh yang bisa diubah.
export function UploadCertificateModal({ opened, onClose, selfOnly = false }) {
  const scope = useScope();
  const user = useCurrentUser();
  const self = selfOnly || scope.kind === 'peserta';
  const { data: targets = [], isLoading } = useUploadTargets(opened, self);
  const upload = useUploadCompetencyCertificate();
  const [step, setStep] = useState(1);
  const [v, setV] = useState(EMPTY);
  const [read, setRead] = useState([]);
  const [reading, setReading] = useState(false);
  const [errors, setErrors] = useState({});
  const [doneId, setDoneId] = useState(null);

  const target = targets.find((t) => t.classId === v.classId);
  const participant = self ? { userId: user?.id, name: user?.name } : target?.participants.find((p) => p.userId === v.participantId);
  const set = (k) => (val) => {
    setV((x) => ({ ...x, [k]: val }));
    setErrors((e) => ({ ...e, [k]: null }));
  };

  // Berlaku sampai dihitung otomatis dari tanggal terbit + masa berlaku.
  useEffect(() => {
    if (v.years === 'lain' || !v.issuedAt) return;
    setV((x) => ({ ...x, expiresAt: dayjs(x.issuedAt).add(Number(x.years), 'year').subtract(1, 'day').format('YYYY-MM-DD') }));
  }, [v.issuedAt, v.years]);

  const close = () => {
    onClose();
    setTimeout(() => {
      setStep(1);
      setV(EMPTY);
      setRead([]);
      setErrors({});
      setDoneId(null);
    }, 200);
  };

  const pickFile = (f) => {
    if (!f) return;
    if (f.size > MAX_BYTES) {
      setErrors({ fileName: 'Berkas lebih dari 5 MB' });
      return;
    }
    set('fileName')(f.name);
    setReading(true);
    setTimeout(() => {
      // Simulasi OCR: nama dari peserta terpilih, judul dari kursus, nomor dan tanggal contoh.
      const issued = dayjs().subtract(7, 'day').format('YYYY-MM-DD');
      setV((x) => ({
        ...x,
        name: participant?.name || '',
        number: `BNSP-${dayjs().year()}-${String(Math.floor(Math.random() * 90000) + 10000)}`,
        title: target?.courseTitle || '',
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
    if (!v.classId) e.classId = 'Pilih kelas';
    if (!self && !v.participantId) e.participantId = 'Pilih peserta';
    setErrors(e);
    if (!Object.keys(e).length) setStep(2);
  };

  const save = () => {
    const e = {};
    if (!v.title.trim()) e.title = 'Isi nama sertifikasi';
    if (!v.issuer.trim()) e.issuer = 'Isi lembaga penerbit';
    if (!v.number.trim()) e.number = 'Isi nomor sertifikat';
    if (!v.issuedAt) e.issuedAt = 'Isi tanggal terbit';
    if (v.expiresAt && v.issuedAt && v.expiresAt < v.issuedAt) e.expiresAt = 'Tidak boleh sebelum tanggal terbit';
    setErrors(e);
    if (Object.keys(e).length) return;
    upload.mutate(
      {
        scope: self ? { kind: 'peserta' } : scope,
        uploaderId: user?.id,
        classId: v.classId,
        participantId: v.participantId,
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
  const peopleOptions = (target?.participants || []).map((p) => ({ value: p.userId, label: p.nipp ? `${p.name} · ${p.nipp}` : p.name }));
  const nameMismatch = step === 3 && v.name && participant?.name && !sameName(v.name, participant.name);
  const done = { 1: !!v.classId && (self || !!v.participantId), 2: !!v.fileName && !reading };

  return (
    <Modal opened={opened} onClose={close} size={640} centered zIndex={300} title={<Text weight={700}>Unggah sertifikat keahlian</Text>}>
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
            Untuk sertifikat dari lembaga sertifikasi (mis. BNSP/LSP) setelah mengikuti kelas di Portaverse. Learning Hour tidak bertambah karena sudah dihitung dari kelasnya.
          </Text>
          <Box sx={{ overflowX: 'auto' }}>
            <StepBar steps={STEPS} step={step} done={done} onStep={(n) => (n < step || done[n - 1]) && !reading && setStep(n)} />
          </Box>

          {step === 1 && (
            <>
              {isLoading ? (
                <Loader size="sm" />
              ) : !targets.length ? (
                <Alert color="gray">{self ? 'Belum ada kelas Portaverse yang Anda selesaikan.' : 'Belum ada kelas dengan peserta di cakupan Anda.'}</Alert>
              ) : (
                <>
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
                  {!self && (
                    <Select
                      label="Peserta"
                      placeholder={v.classId ? 'Cari nama atau NIPP' : 'Pilih kelas dulu'}
                      searchable
                      withAsterisk
                      disabled={!v.classId}
                      data={peopleOptions}
                      value={v.participantId}
                      onChange={set('participantId')}
                      error={errors.participantId}
                      withinPortal
                      zIndex={400}
                      nothingFound="Tidak ada peserta yang cocok"
                    />
                  )}
                </>
              )}
              <Group position="right" mt="sm">
                <Button variant="default" onClick={close}>
                  Batal
                </Button>
                <Button onClick={next1} disabled={!targets.length}>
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
                <Button variant="default" onClick={() => setStep(1)} disabled={reading}>
                  Kembali
                </Button>
                {v.fileName && !reading && <Button onClick={() => setStep(3)}>Lanjut</Button>}
              </Group>
            </>
          )}

          {step === 3 && (
            <>
              <Text size="xs" color="dimmed">
                Berkas: {v.fileName}. Periksa isian yang dibaca dari berkas sebelum menyimpan.
              </Text>
              <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
                <TextInput label={fromFile('Nama di sertifikat', read.includes('name'))} value={v.name} onChange={(e) => set('name')(e.currentTarget.value)} />
                <TextInput label={fromFile('Nomor sertifikat', read.includes('number'))} withAsterisk value={v.number} onChange={(e) => set('number')(e.currentTarget.value)} error={errors.number} />
              </SimpleGrid>
              {nameMismatch && (
                <Alert color="yellow" icon={<IconAlertTriangle size={16} />} py={8}>
                  Nama di sertifikat berbeda dengan nama peserta ({participant.name}). Periksa kembali; sertifikat tetap bisa disimpan.
                </Alert>
              )}
              <TextInput label={fromFile('Nama sertifikasi', read.includes('title'))} withAsterisk value={v.title} onChange={(e) => set('title')(e.currentTarget.value)} error={errors.title} />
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
                  ]}
                />
              </Box>
              {v.years === 'lain' ? (
                <DatePicker
                  label="Berlaku sampai"
                  placeholder="Kosongkan bila seumur hidup"
                  locale="id"
                  inputFormat="D MMMM YYYY"
                  value={toDate(v.expiresAt)}
                  onChange={(d) => set('expiresAt')(toDateString(d))}
                  error={errors.expiresAt}
                  clearable
                  zIndex={400}
                />
              ) : (
                <Text size="sm">
                  Berlaku sampai: <b>{v.expiresAt ? formatDate(v.expiresAt) : '-'}</b>{' '}
                  <Text span size="xs" color="dimmed">
                    (dihitung otomatis)
                  </Text>
                </Text>
              )}
              <Alert color={self ? 'blue' : 'teal'} py={8}>
                {self ? 'Setelah disimpan, Admin Corpu memeriksa berkas Anda sebelum sertifikat tercatat.' : `Sertifikat langsung tercatat untuk ${participant?.name}.`}
              </Alert>
              <Group position="right" mt="sm">
                <Button variant="default" onClick={() => setStep(2)}>
                  Kembali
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
