// Aktivasi akun pegawai baru (ranah TMS; alur sama dengan /activate-account lama):
// 1 Data pekerja (NIPP dicek ke MDM) → 2 Verifikasi email → 3 Buat kata sandi →
// 4 Unggah dokumen → ditinjau Superadmin di Review Signup. Hanya tampilannya baru.
import { useEffect, useState } from 'react';
import { Alert, Anchor, Box, Button, Checkbox, Group, Paper, SimpleGrid, Stack, Text, TextInput } from '@mantine/core';
import { useMutation } from '@tanstack/react-query';
import { IconAlertCircle, IconArrowLeft, IconArrowRight, IconCircleCheck, IconSearch } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import * as auth from '@/data/authApi';
import AuthLayout, { Brand } from './AuthLayout';
import { FilePick, Heading, mmss, NewPasswordFields, OtpInput, ReviewTimeline, SimulatedMail, useCountdown, usePageTitle } from './authBits';

const STEPS = ['Data pekerja', 'Verifikasi email', 'Kata sandi', 'Dokumen'];
const errText = (m) => m.error?.userMessage || (m.error ? 'Terjadi kesalahan. Coba lagi.' : null);

function Progress({ step }) {
  return (
    <Box mb="xl">
      <Group spacing={6} noWrap>
        {STEPS.map((s, i) => (
          <Box key={s} sx={(t) => ({ flex: 1, height: 6, borderRadius: 6, background: i <= step ? t.colors.pelindo[7] : '#E4E8EE', transition: 'background 200ms' })} />
        ))}
      </Group>
      <Group position="apart" mt={8} noWrap>
        <Text size="xs" weight={700} color="pelindo">
          Langkah {step + 1} dari {STEPS.length} · {STEPS[step]}
        </Text>
        {step < STEPS.length - 1 && (
          <Text size="xs" color="dimmed">
            Berikutnya: {STEPS[step + 1]}
          </Text>
        )}
      </Group>
    </Box>
  );
}

function Field({ label, value }) {
  return (
    <Box>
      <Text size="xs" color="dimmed">
        {label}
      </Text>
      <Text size="sm" weight={500}>
        {value || '-'}
      </Text>
    </Box>
  );
}

function StepNipp({ person, setPerson, email, setEmail, next }) {
  const [nipp, setNipp] = useState(person?.nipp || '');
  const [show, setShow] = useState(false);
  const check = useMutation(auth.checkNipp, {
    onSuccess: (p) => {
      setPerson(p);
      setEmail(p.email || '');
    },
    onError: () => setPerson(null),
  });
  const send = useMutation(auth.sendEmailCode, { onSuccess: (r) => next(r.code) });
  const manualEmail = person && !person.email;
  return (
    <Stack spacing="md">
      <Heading title="Masukkan NIPP Anda" desc="Nomor pekerja/NIPP dipakai untuk menemukan data Anda yang terdaftar di MDM." />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          setShow(true);
          if (nipp.trim()) check.mutate({ nipp });
        }}
      >
        <Group spacing="sm" align="flex-start" noWrap>
          <TextInput
            label="Nomor Pekerja/NIPP"
            placeholder="Tulis NIPP"
            withAsterisk
            size="md"
            value={nipp}
            onChange={(e) => {
              setNipp(e.currentTarget.value);
              if (person) setPerson(null);
            }}
            error={show && !nipp.trim() ? 'NIPP harus diisi' : errText(check)}
            sx={{ flex: 1 }}
          />
          <Button type="submit" size="md" mt={27} variant="light" leftIcon={<IconSearch size={16} />} loading={check.isLoading}>
            Cek data
          </Button>
        </Group>
      </form>
      {!person && (
        <Text size="xs" color="dimmed">
          Contoh NIPP di prototype: {auth.DEMO_NIPP.join(', ')}
        </Text>
      )}
      {person && (
        <Paper withBorder radius="md" p="md">
          <Group spacing={8} mb="sm">
            <IconCircleCheck size={18} color="#12B76A" />
            <Text size="sm" weight={700}>
              Data pekerja ditemukan
            </Text>
          </Group>
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 480, cols: 1 }]}>
            <Field label="Nama pekerja" value={person.name} />
            <Field label="Unit kerja" value={person.unit} />
            <Field label="Jabatan" value={person.position} />
            <Field label="Status pekerja" value={person.employeeStatus} />
            <Field label="Atasan langsung" value={person.boss} />
            <Field label="Jabatan atasan langsung" value={person.bossTitle} />
            {!manualEmail && <Field label="Email" value={person.email} />}
          </SimpleGrid>
          {manualEmail && (
            <TextInput
              mt="md"
              label="Email"
              withAsterisk
              placeholder="nama@pelindo.co.id"
              description="Email Anda belum terdaftar di MDM. Isi email yang aktif untuk menerima kode verifikasi."
              value={email}
              onChange={(e) => setEmail(e.currentTarget.value)}
              error={email && !auth.isEmail(email) ? 'Format email tidak valid' : null}
            />
          )}
          <Text size="xs" color="dimmed" mt="sm">
            Data tidak sesuai? Hubungi admin SDM entitas Anda untuk memperbaiki data di MDM.
          </Text>
        </Paper>
      )}
      {errText(send) && (
        <Alert icon={<IconAlertCircle size={18} />} color="red" radius="md">
          {errText(send)}
        </Alert>
      )}
      <Button size="md" fullWidth rightIcon={<IconArrowRight size={18} />} disabled={!person || !auth.isEmail(email)} loading={send.isLoading} onClick={() => send.mutate({ email })}>
        Lanjut ke verifikasi email
      </Button>
    </Stack>
  );
}

function StepEmail({ email, code, setCode, verified, setVerified, next }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(null);
  const [until, setUntil] = useState(() => Date.now() + auth.OTP_SECONDS * 1000);
  const seconds = useCountdown(until);
  const resend = useMutation(auth.sendEmailCode, {
    onSuccess: (r) => {
      setCode(r.code);
      setValue('');
      setError(null);
      setUntil(Date.now() + auth.OTP_SECONDS * 1000);
    },
  });
  const check = (v) => {
    if (v === code) {
      setVerified(true);
      setError(null);
    } else {
      setError('Kode yang Anda tulis tidak tepat.');
      setValue('');
    }
  };
  return (
    <Stack spacing="md">
      <Heading title="Verifikasi email" desc={`Kami mengirim 6 digit kode verifikasi ke ${email}. Masukkan kode itu untuk mengonfirmasi email Anda.`} />
      <SimulatedMail>
        Kode verifikasi aktivasi akun Anda:{' '}
        <Text span weight={700} sx={{ letterSpacing: 2 }}>
          {code}
        </Text>
      </SimulatedMail>
      {verified ? (
        <Alert icon={<IconCircleCheck size={18} />} color="teal" radius="md">
          Email {email} sudah terverifikasi.
        </Alert>
      ) : (
        <>
          <OtpInput value={value} onChange={(v) => { setValue(v); setError(null); }} onComplete={check} error={!!error} />
          {error && (
            <Text size="sm" color="red" align="center">
              {error}
            </Text>
          )}
          <Text size="sm" align="center" color="dimmed">
            {seconds ? (
              `Kirim ulang kode dalam ${mmss(seconds)}`
            ) : (
              <Anchor component="button" type="button" weight={600} onClick={() => resend.mutate({ email })}>
                Kirim ulang kode
              </Anchor>
            )}
          </Text>
        </>
      )}
      <Button size="md" fullWidth rightIcon={<IconArrowRight size={18} />} disabled={!verified} onClick={next}>
        Lanjut ke buat kata sandi
      </Button>
    </Stack>
  );
}

function StepPassword({ pw, setPw, confirm, setConfirm, next }) {
  const [show, setShow] = useState(false);
  return (
    <Stack spacing="md">
      <Heading title="Buat kata sandi" desc="Kata sandi ini dipakai untuk masuk ke semua modul Portaverse." />
      <NewPasswordFields pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} show={show} />
      {show && pw && !auth.passwordOk(pw) && (
        <Text size="xs" color="red">
          Kata sandi belum memenuhi semua syarat di atas.
        </Text>
      )}
      <Button
        size="md"
        fullWidth
        rightIcon={<IconArrowRight size={18} />}
        onClick={() => {
          setShow(true);
          if (auth.passwordOk(pw) && pw === confirm) next();
        }}
      >
        Lanjut ke unggah dokumen
      </Button>
    </Stack>
  );
}

function StepDocs({ person, email, docs, setDocs, done }) {
  const [agree, setAgree] = useState(false);
  const [show, setShow] = useState(false);
  const submit = useMutation(auth.submitActivation, { onSuccess: done });
  const set = (k) => (v) => setDocs((d) => ({ ...d, [k]: v }));
  const missing = !docs.photo || !docs.ktp || !docs.sk;
  return (
    <Stack spacing="md">
      <Heading title="Unggah foto dan dokumen" desc="Dokumen dipakai Superadmin untuk memverifikasi data Anda sebelum akun diaktifkan." />
      <FilePick label="Foto profil pekerja" hint="PNG/JPG, maks. 10 MB · hitam putih, memakai kemeja putih, 500 × 500 px" accept="image/png,image/jpeg" maxMb={10} value={docs.photo} onChange={set('photo')} error={show && !docs.photo ? 'Foto profil harus diunggah' : null} />
      <FilePick label="Foto KTP" hint="PNG/JPG, maks. 10 MB" accept="image/png,image/jpeg" maxMb={10} value={docs.ktp} onChange={set('ktp')} error={show && !docs.ktp ? 'Foto KTP harus diunggah' : null} />
      <FilePick label="SK Pengangkatan (PKWTT) atau Kontrak (PKWT)" hint="PDF, maks. 100 MB" accept="application/pdf" maxMb={100} value={docs.sk} onChange={set('sk')} error={show && !docs.sk ? 'File SK harus diunggah' : null} />
      <Checkbox
        checked={agree}
        onChange={(e) => setAgree(e.currentTarget.checked)}
        label="Saya menyatakan bahwa seluruh data dan dokumen yang saya isi dan unggah benar serta dapat dipertanggungjawabkan."
        error={show && !agree ? 'Centang pernyataan ini untuk melanjutkan' : null}
      />
      {errText(submit) && (
        <Alert icon={<IconAlertCircle size={18} />} color="red" radius="md">
          {errText(submit)}
        </Alert>
      )}
      <Button
        size="md"
        fullWidth
        loading={submit.isLoading}
        onClick={() => {
          setShow(true);
          if (!missing && agree) submit.mutate({ person, email, docs });
        }}
      >
        Ajukan aktivasi akun
      </Button>
    </Stack>
  );
}

export default function ActivationPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [person, setPerson] = useState(null);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(null);
  const [verified, setVerified] = useState(false);
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [docs, setDocs] = useState({ photo: null, ktp: null, sk: null });
  const [signup, setSignup] = useState(null);
  usePageTitle('Aktivasi akun');
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step, signup]);

  const back = () => {
    if (step === 0) return navigate('/masuk');
    if (step === 1) setVerified(false);
    setStep(step - 1);
  };

  let body;
  if (signup)
    body = (
      <Stack spacing="md">
        <Heading eyebrow="Aktivasi akun" title="Pengajuan aktivasi terkirim" desc={`Superadmin akan memeriksa data dan dokumen Anda. Hasilnya dikirim ke ${signup.email}; Anda juga bisa melihat statusnya dengan masuk memakai email ini.`} />
        <Paper withBorder radius="md" p="md">
          <ReviewTimeline signup={signup} />
        </Paper>
        <Button size="md" fullWidth onClick={() => navigate('/masuk')}>
          Kembali ke halaman masuk
        </Button>
      </Stack>
    );
  else
    body = (
      <>
        <Anchor component="button" type="button" size="sm" onClick={back} mb="lg" sx={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <IconArrowLeft size={16} /> {step === 0 ? 'Kembali ke halaman masuk' : `Kembali ke ${STEPS[step - 1].toLowerCase()}`}
        </Anchor>
        <Progress step={step} />
        {step === 0 && (
          <StepNipp
            person={person}
            setPerson={setPerson}
            email={email}
            setEmail={setEmail}
            next={(c) => {
              setCode(c);
              setVerified(false);
              setStep(1);
            }}
          />
        )}
        {step === 1 && <StepEmail email={email} code={code} setCode={setCode} verified={verified} setVerified={setVerified} next={() => setStep(2)} />}
        {step === 2 && <StepPassword pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} next={() => setStep(3)} />}
        {step === 3 && <StepDocs person={person} email={email} docs={docs} setDocs={setDocs} done={setSignup} />}
      </>
    );

  return (
    <AuthLayout width={520} wide>
      <Box mb={32}>
        <Brand size={36} />
      </Box>
      {body}
    </AuthLayout>
  );
}
