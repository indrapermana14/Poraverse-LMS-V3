// Registrasi undangan user eksternal (pengganti /sign-up-user-external/:kode lama).
// Isian sama dengan yang lama: foto profil (opsional), nama dan email dari
// undangan, tanggal lahir, alamat, kata sandi. Setelah dikirim, pendaftaran masuk
// Review Signup Superadmin; undangan berstatus "Sudah registrasi". Undangan Vendor dan
// Subcon langsung mengaktifkan akun tanpa review (catatan user 2026-12-22).
import { useEffect, useState } from 'react';
import { Alert, Avatar, Box, Button, FileButton, Group, Loader, Paper, Stack, Text, Textarea, TextInput, ThemeIcon } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { useMutation, useQuery } from '@tanstack/react-query';
import { IconAlertCircle, IconCamera, IconClockX, IconLinkOff, IconMailCheck, IconUserCheck } from '@tabler/icons-react';
import dayjs from 'dayjs';
import 'dayjs/locale/id';
import { useNavigate, useParams } from 'react-router-dom';
import * as auth from '@/data/authApi';
import { useAcceptPartnerInvitation, useCurrentUser } from '@/data/hooks';
import { usePartnerSwitch } from '@/components/partnerSwitch';
import { initials } from '@/data/format';
import AuthLayout, { Brand } from './AuthLayout';
import { Heading, NewPasswordFields, ReviewTimeline, usePageTitle } from './authBits';

const errText = (m) => m.error?.userMessage || (m.error ? 'Terjadi kesalahan. Coba lagi.' : null);

function Dead({ icon: Icon, color = 'gray', title, desc, action }) {
  const navigate = useNavigate();
  return (
    <Stack spacing="md">
      <ThemeIcon size={52} radius="xl" color={color} variant="light">
        <Icon size={26} />
      </ThemeIcon>
      <Heading title={title} desc={desc} />
      {action}
      <Button variant="default" size="md" fullWidth onClick={() => navigate('/masuk')}>
        Ke halaman masuk
      </Button>
    </Stack>
  );
}

function Form({ inv, code, done }) {
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const [birthDate, setBirthDate] = useState(null);
  const [address, setAddress] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const submit = useMutation(auth.submitInvitationSignup, { onSuccess: done });
  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);
  const ready = birthDate && address.trim() && auth.passwordOk(pw) && pw === confirm;

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setShow(true);
        if (ready) submit.mutate({ code, birthDate, address, password: pw, confirm, photo });
      }}
    >
      <Heading eyebrow="Undangan Portaverse" title={`Halo, ${inv.name}`} desc={inv.partner?.trainer ? `Anda diundang ke Portaverse sebagai Trainer${inv.org && inv.org !== '-' ? ` dari ${inv.org}` : ''}. Lengkapi data di bawah untuk membuat akun.` : `Anda diundang bergabung ke Portaverse${inv.org ? ` ${inv.partner ? `untuk ${inv.partner.label}` : 'sebagai perwakilan'} ${inv.org}${inv.partner ? ` sebagai ${inv.partner.role}` : ''}` : ''}. Lengkapi data di bawah untuk membuat akun.`} />
      <Stack spacing="md">
        <Group spacing="md" noWrap>
          <Avatar src={preview} size={72} radius={72} color="pelindo">
            {initials(inv.name)}
          </Avatar>
          <Box>
            <Text size="sm" weight={500}>
              Foto profil{' '}
              <Text span size="xs" color="dimmed">
                (opsional)
              </Text>
            </Text>
            <Text size="xs" color="dimmed" mb={6}>
              PNG/JPG, maks. 10 MB
            </Text>
            <FileButton
              accept="image/png,image/jpeg"
              onChange={(f) => {
                if (!f) return;
                if (f.size > 10 * 1024 * 1024) return;
                setPhoto(f.name);
                setPreview(URL.createObjectURL(f));
              }}
            >
              {(props) => (
                <Button {...props} size="xs" variant="default" leftIcon={<IconCamera size={14} />}>
                  {photo ? 'Ganti foto' : 'Pilih foto'}
                </Button>
              )}
            </FileButton>
          </Box>
        </Group>
        <TextInput label="Nama" value={inv.name} disabled description="Dari undangan" />
        <TextInput label="Email" value={inv.email} disabled description="Dari undangan, dipakai untuk masuk" />
        <DatePicker
          label="Tanggal lahir"
          withAsterisk
          placeholder="Pilih tanggal lahir"
          locale="id"
          inputFormat="D MMMM YYYY"
          initialLevel="year"
          maxDate={dayjs().subtract(17, 'year').toDate()}
          initialMonth={dayjs().subtract(30, 'year').toDate()}
          value={birthDate}
          onChange={setBirthDate}
          error={show && !birthDate ? 'Tanggal lahir harus diisi' : null}
        />
        <Textarea label="Alamat" withAsterisk placeholder="Alamat tempat tinggal" autosize minRows={2} value={address} onChange={(e) => setAddress(e.currentTarget.value)} error={show && !address.trim() ? 'Alamat harus diisi' : null} />
        <NewPasswordFields pw={pw} setPw={setPw} confirm={confirm} setConfirm={setConfirm} show={show} />
        {show && pw && !auth.passwordOk(pw) && (
          <Text size="xs" color="red">
            Kata sandi belum memenuhi semua syarat di atas.
          </Text>
        )}
        {errText(submit) && (
          <Alert icon={<IconAlertCircle size={18} />} color="red" radius="md">
            {errText(submit)}
          </Alert>
        )}
        <Button type="submit" size="md" fullWidth loading={submit.isLoading}>
          {inv.partner ? 'Buat akun' : 'Kirim registrasi'}
        </Button>
        <Text size="xs" color="dimmed" align="center">
          Undangan berlaku sampai {dayjs(inv.expiresAt).locale('id').format('D MMMM YYYY, HH:mm')}. {inv.partner ? 'Akun langsung aktif setelah Anda mengirim data ini.' : 'Setelah dikirim, Superadmin meninjau data Anda sebelum akun aktif.'}
        </Text>
      </Stack>
    </form>
  );
}

// Undangan untuk user yang sudah punya akun Portaverse: cukup Terima.
function Accept({ inv, code }) {
  const navigate = useNavigate();
  const user = useCurrentUser();
  const panel = usePartnerSwitch();
  const accept = useAcceptPartnerInvitation();
  if (accept.isSuccess)
    return (
      <Stack spacing="md">
        <ThemeIcon size={52} radius="xl" color="teal" variant="light">
          <IconUserCheck size={26} />
        </ThemeIcon>
        <Heading title={`Anda sekarang akun ${inv.org}`} desc={inv.internal ? 'Akses karyawan Anda tetap ada. Panel mitra bisa dibuka dari menu akun di kanan atas.' : `Masuk memakai ${inv.email} dan kata sandi Anda yang sekarang.`} />
        {user?.id === inv.userId && panel ? (
          <Button size="md" fullWidth onClick={panel.onClick}>
            Buka {panel.label}
          </Button>
        ) : (
          <Button size="md" fullWidth onClick={() => navigate('/masuk')}>
            Masuk
          </Button>
        )}
      </Stack>
    );
  return (
    <Stack spacing="md">
      <Heading eyebrow="Undangan Portaverse" title={`Halo, ${inv.name}`} desc={`${inv.partner.invitedBy} mengundang Anda menjadi akun ${inv.partner.label} ${inv.org} sebagai ${inv.partner.role}.`} />
      <Text size="sm" color="dimmed">
        Anda memakai akun Portaverse yang sekarang ({inv.email}), tanpa membuat kata sandi baru.{inv.internal ? ' Akses karyawan Anda tidak berubah.' : ''}
      </Text>
      {errText(accept) && (
        <Alert icon={<IconAlertCircle size={18} />} color="red" radius="md">
          {errText(accept)}
        </Alert>
      )}
      <Button size="md" fullWidth loading={accept.isLoading} onClick={() => accept.mutate({ id: code, userId: inv.userId })}>
        Terima
      </Button>
      <Text size="xs" color="dimmed" align="center">
        Undangan berlaku sampai {dayjs(inv.expiresAt).locale('id').format('D MMMM YYYY, HH:mm')}.
      </Text>
    </Stack>
  );
}

export default function InvitationSignupPage() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [signup, setSignup] = useState(null);
  const { data, isLoading } = useQuery(['db', 'auth', 'invitation', code], () => auth.getInvitation({ code }), { enabled: !signup });
  // Setelah diterima, status di data berubah; layar hasilnya tetap ditampilkan.
  const [accepting, setAccepting] = useState(null);
  useEffect(() => {
    if (data?.status === 'ACCEPT') setAccepting(data.invitation);
  }, [data]);
  usePageTitle('Undangan');

  let body;
  if (signup?.active)
    body = (
      <Stack spacing="md">
        <ThemeIcon size={52} radius="xl" color="teal" variant="light">
          <IconUserCheck size={26} />
        </ThemeIcon>
        <Heading title="Akun Anda sudah aktif" desc={`Terima kasih, ${signup.name}. Akun ${signup.org} Anda siap dipakai. Masuk memakai ${signup.email} dan kata sandi yang baru dibuat.`} />
        <Button size="md" fullWidth onClick={() => navigate('/masuk')}>
          Masuk sekarang
        </Button>
      </Stack>
    );
  else if (signup)
    body = (
      <Stack spacing="md">
        <ThemeIcon size={52} radius="xl" color="teal" variant="light">
          <IconMailCheck size={26} />
        </ThemeIcon>
        <Heading title="Registrasi terkirim" desc={`Terima kasih, ${signup.name}. Superadmin akan meninjau data Anda. Hasilnya dikirim ke ${signup.email}; Anda juga bisa melihat statusnya dengan masuk memakai email ini.`} />
        <Paper withBorder radius="md" p="md">
          <ReviewTimeline signup={signup} />
        </Paper>
        <Button size="md" fullWidth onClick={() => navigate('/masuk')}>
          Ke halaman masuk
        </Button>
      </Stack>
    );
  else if (isLoading || !data)
    body = (
      <Group position="center" py={60}>
        <Loader />
      </Group>
    );
  else if (accepting || data.status === 'ACCEPT') body = <Accept inv={accepting || data.invitation} code={code} />;
  else if (data.status === 'VALID') body = <Form inv={data.invitation} code={code} done={setSignup} />;
  else if (data.status === 'EXPIRED')
    body = <Dead icon={IconClockX} color="orange" title="Undangan sudah kedaluwarsa" desc={`Undangan untuk ${data.invitation.email} berlaku 7 hari dan sudah lewat. Minta ${data.invitation.partner ? data.invitation.partner.invitedBy : 'Superadmin yang mengundang Anda'} untuk mengirim ulang undangan.`} />;
  else if (data.status === 'USED')
    body = <Dead icon={IconUserCheck} color="teal" title={data.invitation.partner ? 'Undangan sudah dipakai' : 'Registrasi sudah dikirim'} desc={`Undangan untuk ${data.invitation.email} sudah dipakai. Masuk memakai email ini${data.invitation.partner ? '.' : ' untuk melihat status review.'}`} />;
  else if (data.status === 'INTERNAL')
    body = (
      <Dead
        icon={IconUserCheck}
        color="pelindo"
        title="Undangan untuk pegawai Pelindo"
        desc={`Akun pegawai (NIPP ${data.invitation.nipp}) diaktifkan lewat Aktivasi akun, memakai data MDM Anda.`}
        action={
          <Button size="md" fullWidth onClick={() => navigate('/aktivasi')}>
            Aktivasi akun pegawai
          </Button>
        }
      />
    );
  else body = <Dead icon={IconLinkOff} title="Tautan undangan tidak valid" desc="Periksa kembali tautan di email undangan Anda, atau hubungi orang yang mengundang Anda. Undangan yang dibatalkan juga tidak bisa dipakai lagi." />;

  return (
    <AuthLayout width={480}>
      <Box mb={32}>
        <Brand size={36} />
      </Box>
      {body}
    </AuthLayout>
  );
}
