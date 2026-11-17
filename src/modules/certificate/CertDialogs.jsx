import { useEffect, useRef, useState } from 'react';
import { getCertRecord } from '@/data/certApi';
import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  FileButton,
  Group,
  Loader,
  Modal,
  Paper,
  Progress,
  Select,
  SimpleGrid,
  Stack,
  Table,
  Text,
  TextInput,
  Textarea,
  ThemeIcon,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconCircleCheck, IconDownload, IconFileUpload, IconRefresh, IconShieldCheck } from '@tabler/icons-react';
import { CERT_CHANNELS } from '@/data/seedExtra';
import { CERT_RECORD_STATUS } from '@/data/rules';
import { formatDate, formatDateTime, toDate, toDateString } from '@/data/format';
import { useAddExternalCertificate, useCertRecord, useSyncCertificates, useVerifyExternalCertificate } from '@/data/hooks';
import CertificateStage, { certVars, channelTemplate, downloadStage } from './certRender';

export const VERIFICATION = {
  PENDING: { label: 'Menunggu verifikasi Corpu', color: 'yellow' },
  VERIFIED: { label: 'Terverifikasi Corpu', color: 'teal' },
  REJECTED: { label: 'Ditolak Corpu', color: 'red' },
};

export function RecordStatusBadge({ r }) {
  if (r.verification && r.verification !== 'VERIFIED') {
    const v = VERIFICATION[r.verification];
    return (
      <Badge color={v.color} variant="light" sx={{ textTransform: 'none' }}>
        {v.label}
      </Badge>
    );
  }
  const s = CERT_RECORD_STATUS[r.status || 'ACTIVE'];
  return (
    <Badge color={s.color} variant="light" sx={{ textTransform: 'none' }}>
      {s.label}
    </Badge>
  );
}

export function ChannelBadge({ source }) {
  const c = CERT_CHANNELS[source];
  return (
    <Badge color={c?.color || 'gray'} variant="outline" sx={{ textTransform: 'none' }}>
      {c?.label || source}
    </Badge>
  );
}

const fileSlug = (r) => `${r.name}-${r.title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);

// Detail sertifikat: pratinjau, data, unduh PNG, dan verifikasi untuk unggahan pegawai.
export function CertDetailModal({ id, onClose, canVerify = false }) {
  const { data: r, isLoading } = useCertRecord(id);
  const verify = useVerifyExternalCertificate();
  const stage = useRef(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState(null);
  const tpl = r ? r.template || channelTemplate(r) : null;

  const decide = (approve) => {
    if (!approve && !note.trim()) {
      setError('Tuliskan alasan penolakan');
      return;
    }
    verify.mutate({ id: r.id, approve, note }, { onSuccess: () => setNote('') });
  };

  return (
    <Modal opened={!!id} onClose={onClose} size={760} centered zIndex={300} title={<Text weight={700}>Detail sertifikat</Text>}>
      {isLoading || !r ? (
        <Group position="center" py="xl">
          <Loader />
        </Group>
      ) : (
        <Stack spacing="md">
          <Box sx={{ border: '1px solid #E4E8EE', borderRadius: 8, overflow: 'hidden', alignSelf: 'center' }}>
            <CertificateStage template={tpl} data={certVars(r, tpl)} width={700} stageRef={stage} />
          </Box>
          {r.designChanged && (
            <Text size="xs" color="dimmed">
              Ditampilkan dengan desain saat sertifikat terbit (versi {formatDate(r.designFrozenAt)}). Template sudah diperbarui sejak itu, tetapi sertifikat ini tidak ikut berubah.
            </Text>
          )}
          {!r.template && (
            <Text size="xs" color="dimmed">
              {r.source === 'EKSTERNAL'
                ? `Pratinjau disusun dari data yang diisi pegawai. Berkas asli: ${r.fileName || '-'}.`
                : `Sertifikat dari ${CERT_CHANNELS[r.source]?.label}; pratinjau memakai desain umum karena tidak dibuat dari template LMS.`}
            </Text>
          )}
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            {[
              ['Pemilik', `${r.name} · NIPP ${r.nipp}`],
              ['Entitas', r.entityName],
              ['Kursus atau pelatihan', r.title],
              ['Kelas', r.className || '-'],
              ['Jenis', r.kind],
              ['Nomor', r.number],
              ['Tanggal terbit', formatDate(r.issuedAt)],
              ['Berlaku hingga', r.expiresAt ? formatDate(r.expiresAt) : 'Seumur hidup'],
              ['Penerbit', r.issuer || (r.source === 'LMS' ? 'LMS Portaverse' : CERT_CHANNELS[r.source]?.label)],
            ].map(([label, value]) => (
              <Box key={label}>
                <Text size="xs" color="dimmed">
                  {label}
                </Text>
                <Text size="sm">{value}</Text>
              </Box>
            ))}
            <Box>
              <Text size="xs" color="dimmed" mb={2}>
                Status dan sumber
              </Text>
              <Group spacing={6}>
                <RecordStatusBadge r={r} />
                <ChannelBadge source={r.source} />
              </Group>
            </Box>
          </SimpleGrid>
          {r.verificationNote && (
            <Alert color={r.verification === 'REJECTED' ? 'red' : 'teal'} radius="md">
              Catatan Corpu: {r.verificationNote}
            </Alert>
          )}
          {canVerify && r.verification === 'PENDING' && (
            <Paper p="md" sx={{ border: '1px solid #F3D9A4', borderRadius: 12, background: '#FFFBF2' }}>
              <Text weight={600} size="sm">
                Verifikasi sertifikat luar LMS
              </Text>
              <Text size="xs" color="dimmed" mb="sm">
                Periksa berkas {r.fileName}. Setelah diverifikasi, sertifikat ikut dihitung di portofolio pegawai dan Talent Management.
              </Text>
              <Textarea
                placeholder="Catatan untuk pegawai (wajib bila ditolak)"
                autosize
                minRows={2}
                value={note}
                onChange={(e) => {
                  setNote(e.currentTarget.value);
                  setError(null);
                }}
                error={error}
              />
              <Group position="right" mt="sm">
                <Button variant="default" color="red" loading={verify.isLoading} onClick={() => decide(false)}>
                  Tolak
                </Button>
                <Button leftIcon={<IconShieldCheck size={16} />} loading={verify.isLoading} onClick={() => decide(true)}>
                  Verifikasi
                </Button>
              </Group>
            </Paper>
          )}
          <Group position="right">
            <Button variant="default" onClick={onClose}>
              Tutup
            </Button>
            <Button leftIcon={<IconDownload size={16} />} onClick={() => downloadStage(stage.current, tpl, fileSlug(r))}>
              Unduh PNG
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

const SYNC_CHANNELS = ['SAP', 'THANOS', 'ISMA'];

// Sinkronisasi multi-kanal: pilih kanal → konfirmasi → proses → hasil.
export function SyncModal({ opened, onClose, userId = null }) {
  const sync = useSyncCertificates();
  const [channels, setChannels] = useState(SYNC_CHANNELS);
  const [step, setStep] = useState('pick');
  const [result, setResult] = useState(null);
  const [tab, setTab] = useState('ALL');

  const close = () => {
    onClose();
    setTimeout(() => {
      setStep('pick');
      setResult(null);
      setTab('ALL');
    }, 200);
  };
  const run = () => {
    setStep('running');
    sync.mutate(
      { channels, userId },
      {
        onSuccess: (res) => {
          setResult(res);
          setStep('done');
        },
        onError: () => setStep('pick'),
      },
    );
  };
  const rows = (result?.added || []).filter((r) => tab === 'ALL' || r.source === tab);

  return (
    <Modal opened={opened} onClose={close} size={step === 'done' ? 760 : 520} centered zIndex={300} title={<Text weight={700}>{userId ? 'Sinkronisasi sertifikat saya' : 'Sinkronisasi multi-kanal'}</Text>}>
      {step === 'pick' && (
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            {userId
              ? 'Ambil sertifikat Anda yang tercatat di sistem lain supaya portofolio lengkap.'
              : 'Tarik data sertifikat terbaru dari sistem kepegawaian. Data yang sudah ada tidak digandakan.'}
          </Text>
          <Checkbox.Group value={channels} onChange={setChannels} orientation="vertical" spacing="xs">
            {SYNC_CHANNELS.map((c) => (
              <Checkbox key={c} value={c} label={`${CERT_CHANNELS[c].label} — ${CERT_CHANNELS[c].note}`} />
            ))}
          </Checkbox.Group>
          <Group position="right" mt="sm">
            <Button variant="default" onClick={close}>
              Batal
            </Button>
            <Button leftIcon={<IconRefresh size={16} />} disabled={!channels.length} onClick={() => setStep('confirm')}>
              Lanjut
            </Button>
          </Group>
        </Stack>
      )}
      {step === 'confirm' && (
        <Stack spacing="sm">
          <Text size="sm">
            Sinkronkan data dari <b>{channels.map((c) => CERT_CHANNELS[c].label).join(', ')}</b>? Proses berjalan beberapa detik.
          </Text>
          <Group position="right">
            <Button variant="default" onClick={() => setStep('pick')}>
              Kembali
            </Button>
            <Button onClick={run}>Mulai sinkronisasi</Button>
          </Group>
        </Stack>
      )}
      {step === 'running' && (
        <Stack spacing="sm" py="md">
          <Text size="sm">Mengambil data dari {channels.length} kanal…</Text>
          <Progress value={100} animate striped />
        </Stack>
      )}
      {step === 'done' && result && (
        <Stack spacing="md">
          <Group spacing="sm">
            <ThemeIcon color="teal" variant="light" size={40} radius="xl">
              <IconCircleCheck size={22} />
            </ThemeIcon>
            <Box>
              <Text weight={700}>Sinkronisasi selesai</Text>
              <Text size="sm" color="dimmed">
                {result.added.length ? `${result.added.length} sertifikat baru masuk.` : 'Tidak ada data baru. Semua sertifikat sudah terbaru.'}
              </Text>
            </Box>
          </Group>
          <SimpleGrid cols={channels.length} spacing="sm">
            {channels.map((c) => (
              <Paper key={c} p="sm" sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
                <Text size="xs" color="dimmed">
                  {CERT_CHANNELS[c].label}
                </Text>
                <Text weight={700} size="lg">
                  +{result.byChannel[c] || 0}
                </Text>
              </Paper>
            ))}
          </SimpleGrid>
          {result.added.length > 0 && (
            <>
              <Select
                size="xs"
                value={tab}
                onChange={setTab}
                data={[{ value: 'ALL', label: 'Semua kanal' }, ...channels.map((c) => ({ value: c, label: CERT_CHANNELS[c].label }))]}
                sx={{ width: 200 }}
                withinPortal
              />
              <Table fontSize="xs" verticalSpacing={6}>
                <thead>
                  <tr>
                    <th>Pegawai</th>
                    <th>Sertifikat</th>
                    <th>Terbit</th>
                    <th>Kanal</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>
                        {r.name}
                        <Text size="xs" color="dimmed">
                          {r.nipp}
                        </Text>
                      </td>
                      <td>{r.title}</td>
                      <td>{formatDate(r.issuedAt)}</td>
                      <td>
                        <ChannelBadge source={r.source} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </>
          )}
          <Group position="right">
            <Button onClick={close}>Selesai</Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}

const KINDS = ['Pelatihan', 'Uji kompetensi', 'Kehadiran', 'Kelulusan kursus', 'Webinar'];
const EMPTY_EXT = { title: '', issuer: '', kind: 'Pelatihan', issuedAt: null, expiresAt: null, number: '', fileName: '' };

// Peserta menambah sertifikat dari luar LMS (perlu verifikasi Corpu).
export function AddExternalModal({ opened, onClose, userId }) {
  const add = useAddExternalCertificate();
  const [v, setV] = useState(EMPTY_EXT);
  const [errors, setErrors] = useState({});
  const [step, setStep] = useState('form');
  const set = (k) => (val) => {
    setV((x) => ({ ...x, [k]: val }));
    setErrors((e) => ({ ...e, [k]: null }));
  };
  const close = () => {
    onClose();
    setTimeout(() => {
      setV(EMPTY_EXT);
      setErrors({});
      setStep('form');
    }, 200);
  };
  const check = () => {
    const e = {};
    if (!v.title.trim()) e.title = 'Isi nama pelatihan atau sertifikasi';
    if (!v.issuer.trim()) e.issuer = 'Isi lembaga penerbit';
    if (!v.issuedAt) e.issuedAt = 'Isi tanggal terbit';
    if (v.expiresAt && v.issuedAt && v.expiresAt < v.issuedAt) e.expiresAt = 'Tidak boleh sebelum tanggal terbit';
    if (!v.fileName) e.fileName = 'Unggah berkas sertifikat';
    setErrors(e);
    if (!Object.keys(e).length) setStep('confirm');
  };
  const submit = () => add.mutate({ userId, ...v }, { onSuccess: () => setStep('done'), onError: () => setStep('form') });

  return (
    <Modal opened={opened} onClose={close} size={560} centered zIndex={300} title={<Text weight={700}>Tambah sertifikat dari luar LMS</Text>}>
      {step === 'form' && (
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            Contoh: sertifikasi BNSP, kursus lembaga lain, atau seminar. Admin Corpu memverifikasi berkasnya sebelum sertifikat dihitung.
          </Text>
          <TextInput label="Nama pelatihan atau sertifikasi" withAsterisk value={v.title} onChange={(e) => set('title')(e.currentTarget.value)} error={errors.title} />
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="Lembaga penerbit" placeholder="Contoh: BNSP" withAsterisk value={v.issuer} onChange={(e) => set('issuer')(e.currentTarget.value)} error={errors.issuer} />
            <Select label="Jenis" data={KINDS} value={v.kind} onChange={set('kind')} withinPortal />
            <DatePicker label="Tanggal terbit" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(v.issuedAt)} onChange={(d) => set('issuedAt')(toDateString(d))} error={errors.issuedAt} maxDate={new Date()} zIndex={400} />
            <DatePicker label="Berlaku hingga" placeholder="Kosongkan bila seumur hidup" locale="id" inputFormat="D MMMM YYYY" value={toDate(v.expiresAt)} onChange={(d) => set('expiresAt')(toDateString(d))} error={errors.expiresAt} clearable zIndex={400} />
          </SimpleGrid>
          <TextInput label="Nomor sertifikat" placeholder="Opsional" value={v.number} onChange={(e) => set('number')(e.currentTarget.value)} />
          <Box>
            <Text size="sm" weight={500}>
              Berkas sertifikat <span style={{ color: '#fa5252' }}>*</span>
            </Text>
            <Group spacing="sm" mt={4}>
              <FileButton accept="application/pdf,image/png,image/jpeg" onChange={(f) => f && set('fileName')(f.name)}>
                {(props) => (
                  <Button {...props} variant="default" size="xs" leftIcon={<IconFileUpload size={14} />}>
                    {v.fileName ? 'Ganti berkas' : 'Pilih berkas'}
                  </Button>
                )}
              </FileButton>
              <Text size="xs" color={errors.fileName ? 'red' : 'dimmed'}>
                {v.fileName || errors.fileName || 'PDF, PNG, atau JPG, maksimal 5 MB'}
              </Text>
            </Group>
          </Box>
          <Group position="right" mt="sm">
            <Button variant="default" onClick={close}>
              Batal
            </Button>
            <Button onClick={check}>Lanjut</Button>
          </Group>
        </Stack>
      )}
      {step === 'confirm' && (
        <Stack spacing="sm">
          <Text size="sm">
            Tambahkan <b>{v.title}</b> dari {v.issuer}? Sertifikat berstatus “Menunggu verifikasi Corpu” sampai diperiksa.
          </Text>
          <Group position="right">
            <Button variant="default" onClick={() => setStep('form')}>
              Kembali
            </Button>
            <Button loading={add.isLoading} onClick={submit}>
              Tambahkan
            </Button>
          </Group>
        </Stack>
      )}
      {step === 'done' && (
        <Stack spacing="sm" align="center" py="md">
          <ThemeIcon color="teal" variant="light" size={48} radius="xl">
            <IconCircleCheck size={26} />
          </ThemeIcon>
          <Text weight={700}>Sertifikat ditambahkan</Text>
          <Text size="sm" color="dimmed" align="center">
            Anda akan melihat statusnya berubah setelah Admin Corpu memverifikasi berkas.
          </Text>
          <Button onClick={close}>Selesai</Button>
        </Stack>
      )}
    </Modal>
  );
}

export const lastSyncText = (at) => (at ? `Sinkronisasi terakhir ${formatDateTime(at)}` : 'Belum pernah disinkronkan');

// Sertifikat kelas LMS milik peserta, digambar dengan template yang dipilih kelas.
export function EarnedCertificate({ enrollmentId, type, width = 320 }) {
  const { data: r } = useCertRecord(`lms-${enrollmentId}-${type}`);
  if (!r) return <Box sx={{ height: width * 0.7, background: '#F1F4F8', borderRadius: 8 }} />;
  const tpl = r.template || channelTemplate(r);
  return (
    <Box sx={{ border: '1px solid #E4E8EE', display: 'inline-block', lineHeight: 0 }}>
      <CertificateStage template={tpl} data={certVars(r, tpl)} width={width} />
    </Box>
  );
}

// Unduh satu sertifikat sebagai PNG langsung dari baris tabel: digambar di luar
// layar dengan desain versinya, lalu diunduh.
export function DownloadCertButton({ id, label = 'Unduh' }) {
  const [rec, setRec] = useState(null);
  const [busy, setBusy] = useState(false);
  const stage = useRef(null);
  const tpl = rec ? rec.template || channelTemplate(rec) : null;
  useEffect(() => {
    if (!rec) return undefined;
    // Beri waktu gambar (logo, tanda tangan, latar) selesai dimuat.
    const t = setTimeout(() => {
      downloadStage(stage.current, tpl, fileSlug(rec));
      setRec(null);
      setBusy(false);
    }, 450);
    return () => clearTimeout(t);
  }, [rec, tpl]);
  const start = async () => {
    setBusy(true);
    try {
      setRec(await getCertRecord({ id }));
    } catch {
      setBusy(false);
    }
  };
  return (
    <>
      <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} loading={busy} onClick={start}>
        {label}
      </Button>
      {rec && (
        <Box sx={{ position: 'fixed', left: -10000, top: 0 }} aria-hidden>
          <CertificateStage template={tpl} data={certVars(rec, tpl)} width={1123} stageRef={stage} />
        </Box>
      )}
    </>
  );
}
