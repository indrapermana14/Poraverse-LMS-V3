// Halaman masuk Portaverse (pengganti /login lama). Semua tahap di satu kartu:
// email + kata sandi → kode OTP; lupa kata sandi → kata sandi baru; status
// pendaftaran yang masih ditinjau atau ditolak. SSO disimulasikan.
import { useState } from 'react';
import { Alert, Anchor, Badge, Box, Button, Checkbox, Collapse, Divider, Group, Loader, Paper, PasswordInput, Stack, Text, TextInput, UnstyledButton } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMutation, useQuery } from '@tanstack/react-query';
import { IconAlertCircle, IconArrowLeft, IconChevronDown, IconCircleCheck, IconKey, IconMailOpened, IconUserPlus, IconUsers } from '@tabler/icons-react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setRole } from '@/app/sessionSlice';
import { ROLE_HOME } from '@/components/RoleSwitcher';
import { ROLE_LABELS, USERS } from '@/data/seed';
import * as auth from '@/data/authApi';
import AuthLayout, { Brand } from './AuthLayout';
import { Heading, mmss, NewPasswordFields, OtpInput, ReviewTimeline, SimulatedMail, useCountdown, usePageTitle } from './authBits';

const REMEMBER_KEY = 'lms-proto-login-email';
const DEMO_PASSWORD = 'Contoh#Portaverse1';
const homeOf = (persona) => (persona === 'peserta' || persona === 'atasan' ? '/' : ROLE_HOME[persona]);
const readRemember = () => {
  try {
    return localStorage.getItem(REMEMBER_KEY) || '';
  } catch {
    return '';
  }
};

function useSignedIn() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return ({ persona, name, note, userId, accountId }) => {
    if (userId) auth.completeSignIn({ userId });
    dispatch(setRole({ role: persona, accountId }));
    showNotification({ title: `Selamat datang, ${name}`, message: note || `Masuk sebagai ${ROLE_LABELS[persona]}.`, color: 'teal' });
    navigate(homeOf(persona));
  };
}

const errText = (m) => m.error?.userMessage || (m.error ? 'Terjadi kesalahan. Coba lagi.' : null);

function DemoAccounts({ onPick }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { data = [] } = useQuery(['db', 'auth', 'demo'], auth.getDemoAccounts);
  const invite = useMutation(auth.demoInvitation, { onSuccess: (id) => navigate(`/undangan/${id}`) });
  return (
    <Paper radius="md" p="sm" sx={{ background: '#F6F8FB', border: '1px dashed #C9D1DB' }}>
      <UnstyledButton onClick={() => setOpen((v) => !v)} sx={{ width: '100%' }} aria-expanded={open}>
        <Group position="apart" noWrap>
          <Group spacing={8} noWrap>
            <IconUsers size={16} />
            <Text size="sm" weight={600}>
              Akun contoh prototype
            </Text>
          </Group>
          <IconChevronDown size={16} style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 150ms' }} />
        </Group>
      </UnstyledButton>
      <Collapse in={open}>
        <Text size="xs" color="dimmed" mt={6} mb={8}>
          Klik akun untuk mengisi email dan kata sandi. Di prototype, kode verifikasi ditampilkan di layar.
        </Text>
        <Stack spacing={4}>
          {data.map((a) => (
            <UnstyledButton key={a.email} onClick={() => onPick(a)} sx={(t) => ({ padding: '6px 8px', borderRadius: 8, '&:hover': { background: t.colors.pelindo[0] } })}>
              <Group position="apart" noWrap spacing={8}>
                <Box sx={{ minWidth: 0 }}>
                  <Text size="sm" weight={500} lineClamp={1}>
                    {a.name}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={1}>
                    {a.email}
                  </Text>
                </Box>
                <Badge size="sm" variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                  {ROLE_LABELS[a.persona]}
                  {a.tag ? ` · ${a.tag}` : ''}
                </Badge>
              </Group>
            </UnstyledButton>
          ))}
        </Stack>
        <Divider my="xs" />
        <Group spacing="md">
          <Anchor size="xs" component="button" type="button" onClick={() => invite.mutate()}>
            Coba registrasi undangan
          </Anchor>
          <Anchor size="xs" component="button" type="button" onClick={() => navigate('/masuk/peran')}>
            Pilih peran tanpa masuk
          </Anchor>
        </Group>
      </Collapse>
    </Paper>
  );
}

function SignInForm({ go, notice, setNotice }) {
  const navigate = useNavigate();
  const signedIn = useSignedIn();
  const [email, setEmail] = useState(readRemember);
  const [pw, setPw] = useState('');
  const [remember, setRemember] = useState(!!readRemember());
  const [show, setShow] = useState(false);
  const [sso, setSso] = useState(false);
  const m = useMutation(auth.signIn, {
    onSuccess: (r) => {
      try {
        if (remember) localStorage.setItem(REMEMBER_KEY, email.trim());
        else localStorage.removeItem(REMEMBER_KEY);
      } catch {
        // abaikan
      }
      go(r.kind, r);
    },
  });
  const submit = (e) => {
    e.preventDefault();
    setShow(true);
    setNotice(null);
    if (!email.trim() || !auth.isEmail(email) || !pw) return;
    m.mutate({ email, password: pw });
  };
  const startSso = () => {
    setSso(true);
    setTimeout(() => signedIn({ persona: 'peserta', name: USERS.peserta.name, note: 'Masuk lewat SSO Pelindo (simulasi).' }), 1200);
  };
  if (sso)
    return (
      <Stack align="center" spacing="sm" py={40}>
        <Loader />
        <Text weight={600}>Menghubungkan ke SSO Pelindo…</Text>
        <Text size="sm" color="dimmed" align="center">
          Prototype: masuk otomatis sebagai {USERS.peserta.name}.
        </Text>
      </Stack>
    );

  return (
    <form onSubmit={submit} noValidate>
      <Heading title="Masuk ke Portaverse" desc="Gunakan email dan kata sandi akun Portaverse Anda." />
      <Stack spacing="md">
        {notice && (
          <Alert icon={<IconCircleCheck size={18} />} color="teal" radius="md">
            {notice}
          </Alert>
        )}
        {errText(m) && (
          <Alert icon={<IconAlertCircle size={18} />} color="red" radius="md">
            {errText(m)}
          </Alert>
        )}
        <TextInput
          label="Email"
          placeholder="nama@pelindo.co.id"
          type="email"
          autoComplete="username"
          size="md"
          value={email}
          onChange={(e) => setEmail(e.currentTarget.value)}
          error={show && !email.trim() ? 'Email harus diisi' : show && !auth.isEmail(email) ? 'Format email tidak valid' : null}
        />
        <PasswordInput
          label="Kata sandi"
          placeholder="Masukkan kata sandi"
          autoComplete="current-password"
          size="md"
          value={pw}
          onChange={(e) => setPw(e.currentTarget.value)}
          error={show && !pw ? 'Kata sandi harus diisi' : null}
        />
        <Group position="apart">
          <Checkbox label="Ingat saya" checked={remember} onChange={(e) => setRemember(e.currentTarget.checked)} />
          <Anchor size="sm" weight={600} component="button" type="button" onClick={() => go('forgot', { email })}>
            Lupa kata sandi?
          </Anchor>
        </Group>
        <Button type="submit" size="md" fullWidth loading={m.isLoading}>
          Masuk
        </Button>
        <Divider label="atau" labelPosition="center" />
        <Button variant="default" size="md" fullWidth leftIcon={<IconKey size={18} />} onClick={startSso}>
          Masuk dengan SSO Pelindo
        </Button>
        <Paper radius="md" p="sm" withBorder>
          <Group position="apart" noWrap spacing="sm">
            <Box>
              <Text size="sm" weight={600}>
                Pegawai baru?
              </Text>
              <Text size="xs" color="dimmed">
                Aktifkan akun Portaverse dengan NIPP Anda.
              </Text>
            </Box>
            <Button variant="light" leftIcon={<IconUserPlus size={16} />} onClick={() => navigate('/aktivasi')} sx={{ flexShrink: 0 }}>
              Aktivasi akun
            </Button>
          </Group>
        </Paper>
        <DemoAccounts
          onPick={(a) => {
            setEmail(a.email);
            setPw(DEMO_PASSWORD);
            setShow(false);
          }}
        />
      </Stack>
    </form>
  );
}

function OtpStep({ data, back }) {
  const signedIn = useSignedIn();
  const [sent, setSent] = useState({ code: data.code, expiresAt: data.expiresAt });
  const [value, setValue] = useState('');
  const [left, setLeft] = useState(auth.OTP_ATTEMPTS);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);
  const seconds = useCountdown(sent.expiresAt);
  const resend = useMutation(auth.resendLoginCode, {
    onSuccess: (r) => {
      setSent(r);
      setValue('');
      setError(null);
      showNotification({ message: `Kode baru dikirim ke ${data.email}`, color: 'teal' });
    },
  });
  const check = (v) => {
    if (ok) return;
    if (seconds === 0) {
      setError('Kode sudah kedaluwarsa. Kirim ulang kode.');
      return;
    }
    if (v === sent.code) {
      setOk(true);
      setTimeout(() => signedIn(data), 700);
      return;
    }
    const rest = left - 1;
    setLeft(rest);
    setValue('');
    if (rest <= 0) back('Percobaan kode habis. Silakan masuk ulang.', true);
    else setError(`Kode salah. Sisa percobaan ${rest} kali.`);
  };
  return (
    <Stack spacing="md">
      <Heading title="Verifikasi kode" desc={`Masukkan 6 digit kode yang kami kirim ke ${data.email}.`} />
      <SimulatedMail>
        Kode masuk Portaverse Anda:{' '}
        <Text span weight={700} sx={{ letterSpacing: 2 }}>
          {sent.code}
        </Text>
      </SimulatedMail>
      <OtpInput value={value} onChange={(v) => { setValue(v); setError(null); }} onComplete={check} error={!!error} disabled={ok} />
      {ok ? (
        <Alert icon={<IconCircleCheck size={18} />} color="teal" radius="md">
          Kode benar. Mengarahkan Anda…
        </Alert>
      ) : (
        error && (
          <Text size="sm" color="red" align="center">
            {error}
          </Text>
        )
      )}
      <Group position="apart">
        <Text size="sm" color={seconds ? 'dimmed' : 'red'}>
          {seconds ? `Kode berlaku ${mmss(seconds)}` : 'Kode sudah kedaluwarsa'}
        </Text>
        <Text size="sm" color="dimmed">
          Sisa percobaan: {left}
        </Text>
      </Group>
      <Button fullWidth size="md" disabled={value.length < 6 || ok} onClick={() => check(value)}>
        Verifikasi
      </Button>
      <Text size="sm" align="center" color="dimmed">
        Tidak menerima kode?{' '}
        <Anchor component="button" type="button" weight={600} disabled={seconds > 0 || resend.isLoading} onClick={() => resend.mutate()} sx={{ opacity: seconds > 0 ? 0.5 : 1, cursor: seconds > 0 ? 'not-allowed' : 'pointer' }}>
          Kirim ulang kode
        </Anchor>
      </Text>
      <BackLink onClick={() => back()} />
    </Stack>
  );
}

function BackLink({ onClick, label = 'Kembali ke halaman masuk' }) {
  return (
    <Anchor component="button" type="button" size="sm" onClick={onClick} sx={{ display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'center' }}>
      <IconArrowLeft size={16} /> {label}
    </Anchor>
  );
}

function ForgotStep({ initial, back, sent }) {
  const [email, setEmail] = useState(auth.isEmail(initial) ? initial : '');
  const [show, setShow] = useState(false);
  const m = useMutation(auth.requestPasswordReset, { onSuccess: (r) => sent({ email: email.trim(), known: r.known }) });
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setShow(true);
        if (auth.isEmail(email)) m.mutate({ email });
      }}
    >
      <Heading title="Lupa kata sandi" desc="Masukkan email akun Anda. Kami kirim tautan untuk membuat kata sandi baru." />
      <Stack spacing="md">
        <TextInput label="Email" placeholder="nama@pelindo.co.id" size="md" value={email} onChange={(e) => setEmail(e.currentTarget.value)} error={show && !auth.isEmail(email) ? 'Format email tidak valid' : null} />
        <Button type="submit" size="md" fullWidth loading={m.isLoading}>
          Kirim tautan
        </Button>
        <BackLink onClick={() => back()} />
      </Stack>
    </form>
  );
}

function CheckMailStep({ data, back, open }) {
  const [until, setUntil] = useState(() => Date.now() + auth.RESEND_SECONDS * 1000);
  const seconds = useCountdown(until);
  return (
    <Stack spacing="md">
      <Heading title="Cek email Anda" desc={`Jika ${data.email} terdaftar, tautan untuk membuat kata sandi baru sudah dikirim ke email tersebut.`} />
      <SimulatedMail>
        {data.known ? (
          <>
            Tautan atur ulang kata sandi untuk {data.email}.{' '}
            <Anchor component="button" type="button" weight={600} onClick={open}>
              Buka tautan
            </Anchor>
          </>
        ) : (
          'Tidak ada email yang dikirim karena email ini tidak terdaftar di Portaverse.'
        )}
      </SimulatedMail>
      <Text size="sm" align="center" color="dimmed">
        Tidak menerima email?{' '}
        {seconds ? (
          `Kirim ulang dalam ${mmss(seconds)}`
        ) : (
          <Anchor component="button" type="button" weight={600} onClick={() => { setUntil(Date.now() + auth.RESEND_SECONDS * 1000); showNotification({ message: 'Tautan dikirim ulang', color: 'teal' }); }}>
            Kirim ulang
          </Anchor>
        )}
      </Text>
      <BackLink onClick={() => back()} />
    </Stack>
  );
}

function ResetStep({ back }) {
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const m = useMutation(auth.resetPassword, { onSuccess: () => back('Kata sandi berhasil diubah. Silakan masuk dengan kata sandi baru.') });
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setShow(true);
        if (auth.passwordOk(pw) && pw === confirm) m.mutate({ password: pw, confirm });
      }}
    >
      <Heading title="Buat kata sandi baru" desc="Kata sandi baru menggantikan kata sandi lama untuk semua modul Portaverse." />
      <Stack spacing="md">
        {errText(m) && (
          <Alert color="red" radius="md">
            {errText(m)}
          </Alert>
        )}
        <NewPasswordFields pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} show={show} labels={['Kata sandi baru', 'Konfirmasi kata sandi baru']} />
        {show && pw && !auth.passwordOk(pw) && (
          <Text size="xs" color="red">
            Kata sandi belum memenuhi semua syarat di atas.
          </Text>
        )}
        <Button type="submit" size="md" fullWidth loading={m.isLoading}>
          Simpan kata sandi
        </Button>
        <BackLink onClick={() => back()} />
      </Stack>
    </form>
  );
}

function SignupStatus({ data, back }) {
  const navigate = useNavigate();
  const s = data.signup;
  const rejected = s.approval === 'REJECTED';
  return (
    <Stack spacing="md">
      <Heading
        title={rejected ? 'Pendaftaran belum disetujui' : 'Akun Anda sedang ditinjau'}
        desc={rejected ? `Superadmin menolak pendaftaran ${s.email}. Baca alasannya di bawah.` : `Pendaftaran ${s.email} sudah kami terima. Anda bisa masuk setelah Superadmin menyetujuinya.`}
      />
      <Paper withBorder radius="md" p="md">
        <ReviewTimeline signup={s} />
      </Paper>
      {rejected &&
        (s.kind === 'INTERNAL' ? (
          <Button size="md" fullWidth onClick={() => navigate('/aktivasi')}>
            Ajukan aktivasi ulang
          </Button>
        ) : (
          <Alert color="gray" radius="md">
            Minta Superadmin yang mengundang Anda untuk mengirim undangan baru.
          </Alert>
        ))}
      <BackLink onClick={() => back()} />
    </Stack>
  );
}

function InfoStep({ title, desc, action, back }) {
  return (
    <Stack spacing="md">
      <Heading title={title} desc={desc} />
      {action}
      <BackLink onClick={() => back()} />
    </Stack>
  );
}

export default function LoginPage() {
  const navigate = useNavigate();
  const [view, setView] = useState({ kind: 'login' });
  const [notice, setNotice] = useState(null);
  usePageTitle('Masuk');
  const go = (kind, data) => setView({ kind, data });
  const back = (message, isError) => {
    setNotice(message && !isError ? message : null);
    setView({ kind: 'login', error: isError ? message : null });
  };
  const v = view;

  let body;
  if (v.kind === 'OTP') body = <OtpStep data={v.data} back={back} />;
  else if (v.kind === 'forgot') body = <ForgotStep initial={v.data?.email} back={back} sent={(d) => go('mail', d)} />;
  else if (v.kind === 'mail') body = <CheckMailStep data={v.data} back={back} open={() => go('reset')} />;
  else if (v.kind === 'reset') body = <ResetStep back={back} />;
  else if (v.kind === 'REVIEW' || v.kind === 'REJECTED') body = <SignupStatus data={v.data} back={back} />;
  else if (v.kind === 'INVITED')
    body = (
      <InfoStep
        title={v.data.invitation.accept ? `Undangan dari ${v.data.invitation.org}` : 'Selesaikan registrasi Anda dulu'}
        desc={v.data.invitation.accept ? `Akun ${v.data.invitation.email} sudah aktif. Terima undangan ini supaya bisa masuk ke ${v.data.invitation.org}.` : `Undangan untuk ${v.data.invitation.email} belum diselesaikan. ${v.data.invitation.partner ? 'Lengkapi data Anda, lalu akun langsung bisa dipakai.' : 'Lengkapi data Anda supaya Superadmin bisa meninjaunya.'}`}
        action={
          <Button size="md" fullWidth leftIcon={<IconMailOpened size={18} />} onClick={() => navigate(`/undangan/${v.data.invitation.id}`)}>
            {v.data.invitation.accept ? 'Lihat undangan' : 'Lanjutkan registrasi'}
          </Button>
        }
        back={back}
      />
    );
  else if (v.kind === 'NO_ROLE')
    body = <InfoStep title="Akun Anda belum terhubung ke perusahaan" desc={`Akun ${v.data.email} sudah aktif, tetapi belum dihubungkan ke Vendor atau Subcon. Hubungi Superadmin atau admin yang mengundang Anda.`} back={back} />;
  else
    body = (
      <>
        {v.error && (
          <Alert icon={<IconAlertCircle size={18} />} color="red" radius="md" mb="md">
            {v.error}
          </Alert>
        )}
        <SignInForm
          go={go}
          notice={notice}
          setNotice={(n) => {
            setNotice(n);
            setView((x) => (x.error ? { ...x, error: null } : x));
          }}
        />
      </>
    );

  return (
    <AuthLayout>
      <Box mb={36}>
        <Brand />
      </Box>
      {body}
    </AuthLayout>
  );
}
