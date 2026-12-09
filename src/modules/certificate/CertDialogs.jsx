import { useEffect, useRef, useState } from 'react';
import { getCertRecord, verifyPath } from '@/data/certApi';
import {
  Alert,
  Badge,
  Box,
  Button,
  FileButton,
  Group,
  Loader,
  Modal,
  NumberInput,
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
import { useElementSize, useViewportSize } from '@mantine/hooks';
import { IconCircleCheck, IconDownload, IconFileUpload, IconQrcode, IconRefresh, IconShieldCheck } from '@tabler/icons-react';
import { CERT_CHANNELS } from '@/data/seedExtra';
import { CERT_RECORD_STATUS } from '@/data/rules';
import { formatDate, formatDateTime, formatDetik, toDate, toDateString } from '@/data/format';
import { useAddExternalCertificate, useCertRecord, useScope, useSyncCertificates, useVerifyExternalCertificate } from '@/data/hooks';
import CertificateStage, { certVars, channelTemplate, downloadStage } from './certRender';

export const VERIFICATION = {
  PENDING: { label: 'Menunggu persetujuan Admin', color: 'yellow' },
  VERIFIED: { label: 'Disetujui Admin', color: 'teal' },
  REJECTED: { label: 'Ditolak Admin', color: 'red' },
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

// LH sertifikat luar LMS: yang diajukan selama menunggu, yang disetujui setelahnya.
// claimedHours = ajuan sebelum isian diubah ke menit.
export const claimedMinutes = (r) => r?.claimedMinutes ?? (r?.claimedHours ? Math.round(r.claimedHours * 60) : undefined);
export const hoursLabel = (r) => {
  const claimed = claimedMinutes(r);
  if (r.verification === 'PENDING') return claimed ? `${formatDetik(claimed * 60)} diajukan, belum ditambahkan` : 'Belum diisi';
  if (r.verification === 'REJECTED') return 'Tidak ditambahkan';
  const sec = r.learningSeconds || (r.learningMinutes || 0) * 60 || (r.learningHours || 0) * 3600;
  return sec ? formatDetik(sec) : '-';
};

const fileSlug = (r) => `${r.name}-${r.title}`.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);

// Detail sertifikat: pratinjau, data, unduh PNG, dan verifikasi untuk unggahan pegawai.
export function CertDetailModal({ id, onClose, canVerify = false }) {
  const { data: r, isLoading } = useCertRecord(id);
  const verify = useVerifyExternalCertificate();
  const scope = useScope();
  const [minutes, setMinutes] = useState();
  const claimed = claimedMinutes(r);
  useEffect(() => setMinutes(claimed), [r?.id, claimed]);
  const stage = useRef(null);
  // Ponsel: pratinjau mengikuti lebar layar supaya dialog tidak melebar.
  const { width: vw } = useViewportSize();
  const stageWidth = Math.min(700, Math.max(220, (vw || 800) - 90));
  const [note, setNote] = useState('');
  const [error, setError] = useState(null);
  const tpl = r ? r.template || channelTemplate(r) : null;
  const keahlian = r?.source === 'KEAHLIAN';

  const decide = (approve) => {
    if (!approve && note.trim().length < 10) {
      setError('Tuliskan alasan penolakan, minimal 10 huruf');
      return;
    }
    verify.mutate({ scope, id: r.id, approve, note, minutes, keahlian }, { onSuccess: () => setNote('') });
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
            <CertificateStage template={tpl} data={certVars(r, tpl)} width={stageWidth} stageRef={stage} />
          </Box>
          {r.designChanged && (
            <Text size="xs" color="dimmed">
              Ditampilkan dengan desain saat sertifikat terbit (versi {formatDate(r.designFrozenAt)}). Template sudah diperbarui sejak itu, tetapi sertifikat ini tidak ikut berubah.
            </Text>
          )}
          {!r.template && (
            <Text size="xs" color="dimmed">
              {r.source === 'EKSTERNAL' || r.source === 'KEAHLIAN'
                ? `Pratinjau disusun dari data ${r.uploadedBy && r.uploadedBy !== 'Peserta' ? `yang diunggah ${r.uploadedBy}` : 'yang diisi pegawai'}. Berkas asli: ${r.fileName || '-'}.`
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
              ['Learning Hour', hoursLabel(r)],
              ...(r.uploadedBy ? [['Diunggah oleh', r.uploadedBy]] : []),
              ...(r.verifiedAt ? [['Diputuskan oleh', `${r.verifiedBy || 'Admin Corpu'} · ${formatDateTime(r.verifiedAt)}`]] : []),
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
              {r.verification === 'REJECTED' ? 'Alasan penolakan' : 'Catatan Admin'}: {r.verificationNote}
            </Alert>
          )}
          {canVerify && r.verification === 'PENDING' && (
            <Paper p="md" sx={{ border: '1px solid #F3D9A4', borderRadius: 12, background: '#FFFBF2' }}>
              <Text weight={600} size="sm">
                {keahlian ? 'Persetujuan sertifikat keahlian' : 'Persetujuan sertifikat pelatihan mandiri'}
              </Text>
              <Text size="xs" color="dimmed" mb="sm">
                {keahlian
                  ? `Periksa berkas ${r.fileName}. Setelah disetujui, sertifikat tercatat di portofolio pegawai. Learning Hour tidak bertambah karena sudah dihitung dari kelasnya.`
                  : `Periksa berkas ${r.fileName}. Setelah disetujui, Learning Hour di bawah ditambahkan ke pegawai dan sertifikat ikut dihitung di portofolionya. Anda boleh mengoreksi jumlahnya.`}
              </Text>
              {!keahlian && <NumberInput
                label="Learning Hour disetujui (menit)"
                description={claimed ? `Diajukan pegawai: ${claimed} menit (${formatDetik(claimed * 60)})` : 'Pegawai belum mengisi jumlah menit.'}
                withAsterisk
                min={1}
                max={30000}
                step={15}
                value={minutes}
                onChange={setMinutes}
                mb="sm"
                sx={{ maxWidth: 280 }}
              />}
              <Textarea
                placeholder="Catatan untuk pegawai (wajib minimal 10 huruf bila ditolak)"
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
                <Button leftIcon={<IconShieldCheck size={16} />} loading={verify.isLoading} disabled={!keahlian && !(minutes >= 1)} onClick={() => decide(true)}>
                  {keahlian ? 'Setujui' : 'Setujui dan tambahkan LH'}
                </Button>
              </Group>
            </Paper>
          )}
          <Group position="right">
            <Button variant="default" onClick={onClose}>
              Tutup
            </Button>
            {r.source === 'LMS' && r.number && (
              <Button variant="default" component="a" href={verifyPath(r.number)} target="_blank" rel="noreferrer" leftIcon={<IconQrcode size={16} />} title="Halaman yang terbuka saat QR Code di sertifikat dipindai">
                Buka halaman verifikasi
              </Button>
            )}
            <Button leftIcon={<IconDownload size={16} />} onClick={() => downloadStage(stage.current, tpl, fileSlug(r))}>
              Unduh PNG
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}


// Sinkronisasi SAP (khusus Superadmin): konfirmasi → proses → hasil.
export function SyncModal({ opened, onClose }) {
  const sync = useSyncCertificates();
  const scope = useScope();
  const channels = ['SAP'];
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
      { scope },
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
    <Modal opened={opened} onClose={close} size={step === 'done' ? 760 : 520} centered zIndex={300} title={<Text weight={700}>Sinkronisasi SAP</Text>}>
      {step === 'pick' && (
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            Tarik data sertifikat terbaru dari SAP (kepegawaian). Data yang sudah ada tidak digandakan. Sertifikat terbitan Portaverse ikut diantrekan untuk dikirim ke SAP.
          </Text>
          <Group position="right" mt="sm">
            <Button variant="default" onClick={close}>
              Batal
            </Button>
            <Button leftIcon={<IconRefresh size={16} />} onClick={() => setStep('confirm')}>
              Lanjut
            </Button>
          </Group>
        </Stack>
      )}
      {step === 'confirm' && (
        <Stack spacing="sm">
          <Text size="sm">
            Jalankan sinkronisasi dengan <b>SAP</b> sekarang? Proses berjalan beberapa detik.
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
          <Text size="sm">Mengambil data dari SAP…</Text>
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
                sx={{ width: 200, maxWidth: '100%' }}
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
const EMPTY_EXT = { title: '', issuer: '', kind: 'Pelatihan', issuedAt: null, expiresAt: null, number: '', fileName: '', learningMinutes: undefined };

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
    if (!(v.learningMinutes >= 1 && v.learningMinutes <= 30000)) e.learningMinutes = 'Isi 1 sampai 30.000 menit';
    if (!v.fileName) e.fileName = 'Unggah berkas sertifikat';
    setErrors(e);
    if (!Object.keys(e).length) setStep('confirm');
  };
  const submit = () => add.mutate({ userId, ...v }, { onSuccess: () => setStep('done'), onError: () => setStep('form') });

  return (
    <Modal opened={opened} onClose={close} size={560} centered zIndex={300} title={<Text weight={700}>Tambah sertifikat</Text>}>
      {step === 'form' && (
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            Untuk pelatihan mandiri di luar Portaverse. LH dihitung di tahun sertifikat terbit. Admin Corpu memeriksa berkasnya lebih dulu; Learning Hour bertambah setelah disetujui.
          </Text>
          <TextInput label="Nama pelatihan atau sertifikasi" withAsterisk value={v.title} onChange={(e) => set('title')(e.currentTarget.value)} error={errors.title} />
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="Lembaga penerbit" placeholder="Contoh: BNSP" withAsterisk value={v.issuer} onChange={(e) => set('issuer')(e.currentTarget.value)} error={errors.issuer} />
            <Select label="Jenis" data={KINDS} value={v.kind} onChange={set('kind')} withinPortal />
            <DatePicker label="Tanggal terbit" withAsterisk locale="id" inputFormat="D MMMM YYYY" value={toDate(v.issuedAt)} onChange={(d) => set('issuedAt')(toDateString(d))} error={errors.issuedAt} maxDate={new Date()} zIndex={400} />
            <DatePicker label="Berlaku hingga" placeholder="Kosongkan bila seumur hidup" locale="id" inputFormat="D MMMM YYYY" value={toDate(v.expiresAt)} onChange={(d) => set('expiresAt')(toDateString(d))} error={errors.expiresAt} clearable zIndex={400} />
          </SimpleGrid>
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
            <NumberInput label="Jumlah Learning Hour (menit)" withAsterisk placeholder="Contoh: 90" min={1} max={30000} step={15} value={v.learningMinutes} onChange={set('learningMinutes')} error={errors.learningMinutes} />
            <TextInput label="Nomor sertifikat" placeholder="Opsional" value={v.number} onChange={(e) => set('number')(e.currentTarget.value)} />
          </SimpleGrid>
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
            Tambahkan <b>{v.title}</b> dari {v.issuer}? LH {v.learningMinutes} menit ditambahkan setelah Admin menyetujui.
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
            Menunggu persetujuan Admin Corpu. Anda mendapat notifikasi setelah diputuskan.
          </Text>
          <Button onClick={close}>Selesai</Button>
        </Stack>
      )}
    </Modal>
  );
}

export const lastSyncText = (at) => (at ? `Sinkronisasi terakhir ${formatDateTime(at)}` : 'Belum pernah disinkronkan');

// Sertifikat kelas LMS milik peserta, digambar dengan template yang dipilih kelas.
// `width` adalah lebar paling besar: di kartu yang lebih sempit sertifikat
// mengecil mengikuti kartunya supaya tidak keluar dari kartu.
export function EarnedCertificate({ enrollmentId, type, width = 320 }) {
  const { data: r } = useCertRecord(`lms-${enrollmentId}-${type}`);
  const { ref, width: room } = useElementSize();
  const w = room ? Math.min(width, Math.floor(room) - 2) : 0; // 2 = garis tepi kiri dan kanan
  const tpl = r ? r.template || channelTemplate(r) : null;
  return (
    <Box ref={ref} sx={{ width: '100%', textAlign: 'center', lineHeight: 0 }}>
      {!r && <Box sx={{ height: (w || width) * 0.7, maxWidth: width, margin: '0 auto', background: '#F1F4F8', borderRadius: 8 }} />}
      {r && w > 0 && (
        <Box sx={{ border: '1px solid #E4E8EE', display: 'inline-block', lineHeight: 0 }}>
          <CertificateStage template={tpl} data={certVars(r, tpl)} width={w} />
        </Box>
      )}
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
