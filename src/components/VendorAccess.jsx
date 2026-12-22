// Akibat status Vendor di dashboard Vendor dan Subcon (Fase 4):
// Freeze → banner kuning, pekerjaan baru dinonaktifkan; Nonaktif → akses ditutup.
import { Alert, Box, Button, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconLock, IconSnowflake } from '@tabler/icons-react';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useCurrentUser, useScope, useVendorAccess } from '@/data/hooks';
import { formatDate } from '@/data/format';
import { PARTNER_STATUS, SUBCON_STATUS_EFFECT } from '@/data/rules';
import { setRole } from '@/app/sessionSlice';
import { Surface } from './ui';

// true bila boleh mulai pekerjaan baru (bukan Vendor/Subcon, atau Vendor aktif).
export function useCanStartNew() {
  const scope = useScope();
  const { data } = useVendorAccess();
  if (scope.kind !== 'vendor' && scope.kind !== 'subcon') return true;
  return !data || data.status === 'ACTIVE';
}

export const FREEZE_HINT = 'Akun Vendor sedang dibekukan (Freeze). Hubungi Admin Corpu.';

// Ditaruh di halaman mulai pengajuan saat Vendor dibekukan.
export function StartBlocked() {
  return (
    <Alert color="yellow" mb="lg" radius="md" title="Belum bisa mengajukan">
      Akun Vendor sedang dibekukan (Freeze). Draft yang sudah ada tetap tersimpan, tetapi pengajuan baru dan pengiriman ke Admin Corpu dibuka kembali setelah Admin Corpu mengaktifkan Vendor.
    </Alert>
  );
}

function Expiring({ a }) {
  if (a.daysLeft === null || a.daysLeft > 30 || a.daysLeft < 0) return null;
  return (
    <Alert color="blue" mb="lg" radius="md">
      Masa berlaku Vendor {a.name} berakhir {formatDate(a.validUntil)} ({a.daysLeft === 0 ? 'hari ini' : `${a.daysLeft} hari lagi`}). Setelah itu akun otomatis dibekukan. Hubungi Admin Corpu untuk memperpanjang kontrak.
    </Alert>
  );
}

// Status Subcon sendiri (catatan user 2026-12-22), terpisah dari status Vendor induknya.
function SubconNotice({ a }) {
  const s = a.subcon;
  if (!s || s.status === 'ACTIVE') return null;
  return (
    <Alert color={PARTNER_STATUS[s.status].color} mb="lg" radius="md" icon={<IconSnowflake size={18} />} title={`Status Subcon ${s.name}: ${PARTNER_STATUS[s.status].label}`}>
      <Text size="sm">
        {SUBCON_STATUS_EFFECT[s.status]}
        {s.reason ? ` Alasan: ${s.reason.replace(/\.$/, '')}.` : ''}
      </Text>
      <Text size="sm" mt={4}>
        Hubungi {a.name} atau Admin Corpu untuk mengaktifkannya kembali.
      </Text>
    </Alert>
  );
}

// Halaman pengganti saat Vendor atau akunnya dinonaktifkan.
function Closed({ children }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  return (
    <Surface sx={{ maxWidth: 560, margin: '60px auto', textAlign: 'center' }}>
      <Stack align="center" spacing="sm">
        <ThemeIcon size={56} radius="xl" color="gray" variant="light">
          <IconLock size={28} />
        </ThemeIcon>
        <Text weight={800} size="lg">
          Akses ditutup
        </Text>
        {children}
        <Button
          variant="default"
          mt="sm"
          onClick={() => {
            dispatch(setRole('crpu'));
            navigate('/crpu');
          }}
        >
          Keluar dari akun ini (prototype: masuk sebagai Admin Corpu)
        </Button>
      </Stack>
    </Surface>
  );
}

export default function VendorAccessGate({ children }) {
  const scope = useScope();
  const user = useCurrentUser();
  const { data: a } = useVendorAccess();
  if (scope.kind === 'trainer' && user?.accountDisabled) {
    return (
      <Closed>
        <Text size="sm" color="dimmed">
          Akun trainer Anda sudah dinonaktifkan. Hubungi pengelola trainer Anda atau Admin Corpu bila ini keliru.
        </Text>
      </Closed>
    );
  }
  if ((scope.kind !== 'vendor' && scope.kind !== 'subcon') || !a) return children;
  const who = scope.kind === 'subcon' ? `Vendor induk Anda (${a.name})` : `Vendor ${a.name}`;

  if (a.status === 'INACTIVE') {
    return (
      <Closed>
        <Text size="sm" color="dimmed">
          {who} dinonaktifkan oleh Admin Corpu, sehingga akun ini tidak bisa masuk ke Portaverse.
          {a.reason ? ` Alasan: ${a.reason}.` : ''}
        </Text>
        <Text size="sm" color="dimmed">
          Hubungi Admin Corpu di entitas tempat Vendor terdaftar bila ini keliru.
        </Text>
      </Closed>
    );
  }
  // Akun orang ini dinonaktifkan selagi ia masih masuk.
  if (user?.accountDisabled) {
    return (
      <Closed>
        <Text size="sm" color="dimmed">
          Akun Anda di {user.org} sudah dinonaktifkan. Hubungi PIC utama perusahaan Anda atau Admin Corpu bila ini keliru.
        </Text>
      </Closed>
    );
  }

  return (
    <>
      {a.status === 'FREEZE' && (
        <Alert color="yellow" mb="lg" radius="md" icon={<IconSnowflake size={18} />} title={`${who} sedang dibekukan (Freeze)`}>
          <Box>
            <Text size="sm">
              {a.frozenBySystem ? `Masa berlaku berakhir ${formatDate(a.validUntil)}.` : a.reason ? `Alasan: ${a.reason}.` : ''} Anda masih bisa login dan menyelesaikan kelas yang
              sedang berjalan, tetapi belum bisa mengajukan kursus atau kelas baru, menerima permintaan kursus, atau menambah Subcon.
            </Text>
            <Text size="sm" mt={4}>
              Hubungi Admin Corpu untuk {a.frozenBySystem ? 'memperpanjang kontrak' : 'membuka pembekuan'}.
            </Text>
          </Box>
        </Alert>
      )}
      {a.status === 'ACTIVE' && <Expiring a={a} />}
      <SubconNotice a={a} />
      {children}
    </>
  );
}
