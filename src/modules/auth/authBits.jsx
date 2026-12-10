// Komponen kecil yang dipakai bersama halaman masuk, aktivasi, dan undangan.
import { useEffect, useRef, useState } from 'react';
import { Alert, Box, Button, FileButton, Group, PasswordInput, Stack, Text, ThemeIcon, Title } from '@mantine/core';
import { IconCheck, IconCircle, IconClockHour4, IconFileUpload, IconMailFast, IconPaperclip, IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { passwordChecks } from '@/data/authApi';

export function Heading({ title, desc, eyebrow }) {
  return (
    <Stack spacing={6} mb="lg">
      {eyebrow && (
        <Text size="xs" weight={700} color="pelindo" sx={{ letterSpacing: 1, textTransform: 'uppercase' }}>
          {eyebrow}
        </Text>
      )}
      <Title order={2} sx={{ fontSize: 26, letterSpacing: -0.3 }}>
        {title}
      </Title>
      {desc && (
        <Text size="sm" color="dimmed">
          {desc}
        </Text>
      )}
    </Stack>
  );
}

// Detik tersisa sampai `until` (ms).
export function useCountdown(until) {
  const [left, setLeft] = useState(() => Math.max(0, Math.ceil((until - Date.now()) / 1000)));
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, Math.ceil((until - Date.now()) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [until]);
  return left;
}
// Judul tab selama halaman terbuka; dikembalikan saat keluar.
export function usePageTitle(title) {
  useEffect(() => {
    const prev = document.title;
    document.title = `${title} · Portaverse`;
    return () => {
      document.title = prev;
    };
  }, [title]);
}

export const mmss = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

// Enam kotak angka; selesai diisi → onComplete. Bisa tempel kode utuh.
export function OtpInput({ value, onChange, onComplete, error, disabled }) {
  const refs = useRef([]);
  const digits = Array.from({ length: 6 }, (_, i) => value[i] || '');
  // Kode dikosongkan (salah/kirim ulang) → kursor kembali ke kotak pertama.
  useEffect(() => {
    if (!value && refs.current.includes(document.activeElement)) refs.current[0]?.focus();
  }, [value]);
  const set = (next) => {
    const v = next.replace(/\D/g, '').slice(0, 6);
    onChange(v);
    if (v.length === 6) onComplete?.(v);
    return v;
  };
  return (
    <Group spacing={8} noWrap position="center">
      {digits.map((d, i) => (
        <Box
          key={i}
          component="input"
          ref={(el) => (refs.current[i] = el)}
          value={d}
          disabled={disabled}
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Angka ke-${i + 1}`}
          onChange={(e) => {
            const typed = e.target.value.replace(/\D/g, '');
            if (!typed) return;
            const v = set((value.slice(0, i) + typed).slice(0, 6));
            refs.current[Math.min(v.length, 5)]?.focus();
          }}
          onKeyDown={(e) => {
            if (e.key === 'Backspace') {
              e.preventDefault();
              const cut = d ? i : Math.max(0, i - 1);
              set(value.slice(0, cut));
              refs.current[cut]?.focus();
            }
          }}
          onPaste={(e) => {
            e.preventDefault();
            const v = set(e.clipboardData.getData('text'));
            refs.current[Math.min(v.length, 5)]?.focus();
          }}
          sx={(t) => ({
            width: 48,
            height: 56,
            textAlign: 'center',
            fontSize: 22,
            fontWeight: 600,
            fontFamily: 'inherit',
            borderRadius: 10,
            border: `1px solid ${error ? t.colors.red[6] : '#D0D5DD'}`,
            outline: 'none',
            background: disabled ? '#F3F5F8' : '#fff',
            '&:focus': { borderColor: t.colors.pelindo[7], boxShadow: `0 0 0 3px ${t.colors.pelindo[1]}` },
            '@media (max-width: 400px)': { width: 40, height: 50 },
          })}
        />
      ))}
    </Group>
  );
}

// Email tiruan: prototype tidak mengirim email, kodenya ditampilkan di sini.
export function SimulatedMail({ children }) {
  return (
    <Alert icon={<IconMailFast size={18} />} color="gray" variant="light" radius="md" title="Email simulasi (prototype)">
      <Text size="sm">{children}</Text>
    </Alert>
  );
}

export function PasswordChecklist({ value }) {
  return (
    <Stack spacing={4}>
      {passwordChecks(value).map((c) => (
        <Group key={c.label} spacing={6} noWrap>
          <ThemeIcon size={16} radius="xl" color={c.ok ? 'teal' : 'gray'} variant={c.ok ? 'filled' : 'light'}>
            {c.ok ? <IconCheck size={11} /> : <IconCircle size={8} />}
          </ThemeIcon>
          <Text size="xs" color={c.ok ? 'teal.8' : 'dimmed'}>
            {c.label}
          </Text>
        </Group>
      ))}
    </Stack>
  );
}

export function NewPasswordFields({ pw, setPw, confirm, setConfirm, show, labels = ['Kata sandi', 'Konfirmasi kata sandi'] }) {
  const mismatch = confirm && pw !== confirm;
  return (
    <Stack spacing="sm">
      <PasswordInput label={labels[0]} withAsterisk placeholder="Buat kata sandi" value={pw} onChange={(e) => setPw(e.currentTarget.value)} autoComplete="new-password" error={show && !pw ? 'Kata sandi harus diisi' : null} />
      <PasswordChecklist value={pw} />
      <PasswordInput
        label={labels[1]}
        withAsterisk
        placeholder="Tulis ulang kata sandi"
        value={confirm}
        onChange={(e) => setConfirm(e.currentTarget.value)}
        autoComplete="new-password"
        error={mismatch ? 'Kata sandi yang Anda tulis tidak sama' : show && !confirm ? 'Konfirmasi kata sandi harus diisi' : null}
      />
    </Stack>
  );
}

// Unggah satu file (nama file saja yang disimpan di prototype).
export function FilePick({ label, hint, accept, maxMb, value, onChange, error }) {
  const [err, setErr] = useState(null);
  return (
    <Stack spacing={6}>
      <Text size="sm" weight={500}>
        {label}{' '}
        <Text span color="red">
          *
        </Text>
      </Text>
      <Box
        sx={(t) => ({
          border: `1px dashed ${error || err ? t.colors.red[5] : '#C9D1DB'}`,
          borderRadius: 12,
          padding: '12px 14px',
          background: value ? t.colors.pelindo[0] : '#FAFBFC',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          flexWrap: 'wrap',
        })}
      >
        <ThemeIcon size={36} radius="md" variant="light" color={value ? 'pelindo' : 'gray'}>
          {value ? <IconPaperclip size={18} /> : <IconFileUpload size={18} />}
        </ThemeIcon>
        <Box sx={{ flex: 1, minWidth: 160 }}>
          <Text size="sm" weight={value ? 600 : 400} lineClamp={1}>
            {value || 'Belum ada file'}
          </Text>
          <Text size="xs" color="dimmed">
            {hint}
          </Text>
        </Box>
        <Group spacing={6}>
          {value && (
            <Button variant="subtle" color="gray" size="xs" leftIcon={<IconX size={14} />} onClick={() => onChange(null)}>
              Hapus
            </Button>
          )}
          <FileButton
            accept={accept}
            onChange={(f) => {
              if (!f) return;
              if (f.size > maxMb * 1024 * 1024) {
                setErr(`Ukuran file maksimal ${maxMb} MB`);
                return;
              }
              setErr(null);
              onChange(f.name);
            }}
          >
            {(props) => (
              <Button {...props} variant="default" size="xs">
                {value ? 'Ganti' : 'Pilih file'}
              </Button>
            )}
          </FileButton>
        </Group>
      </Box>
      {(err || error) && (
        <Text size="xs" color="red">
          {err || error}
        </Text>
      )}
    </Stack>
  );
}

// Tahapan pendaftaran yang menunggu review: selalu terlihat tahap, siapa, dan berikutnya.
export function ReviewTimeline({ signup }) {
  const rejected = signup.approval === 'REJECTED';
  const steps = [
    { title: signup.source === 'UNDANGAN' ? 'Registrasi dikirim' : 'Pengajuan aktivasi dikirim', sub: dayjs(signup.registeredAt).format('D MMM YYYY, HH:mm'), state: 'done' },
    rejected
      ? { title: 'Ditolak Superadmin', sub: signup.rejectNote || 'Tanpa alasan', state: 'fail' }
      : { title: 'Review data oleh Superadmin', sub: 'Sedang berjalan · Superadmin memeriksa data dan dokumen Anda', state: 'now' },
    { title: 'Akun aktif', sub: rejected ? '-' : `Pemberitahuan dikirim ke ${signup.email}`, state: rejected ? 'skip' : 'next' },
  ];
  const tone = { done: ['teal', IconCheck], now: ['pelindo', IconClockHour4], fail: ['red', IconX], next: ['gray', IconCircle], skip: ['gray', IconCircle] };
  return (
    <Stack spacing={0}>
      {steps.map((s, i) => {
        const [color, Icon] = tone[s.state];
        return (
          <Group key={s.title} spacing={12} noWrap align="flex-start">
            <Stack spacing={0} align="center" sx={{ alignSelf: 'stretch' }}>
              <ThemeIcon size={28} radius="xl" color={color} variant={s.state === 'next' || s.state === 'skip' ? 'light' : 'filled'}>
                <Icon size={15} />
              </ThemeIcon>
              {i < steps.length - 1 && <Box sx={{ width: 2, flex: 1, minHeight: 18, background: '#E4E8EE', margin: '4px 0' }} />}
            </Stack>
            <Box pb={i < steps.length - 1 ? 14 : 0} pt={3}>
              <Text size="sm" weight={600} color={s.state === 'skip' ? 'dimmed' : undefined}>
                {s.title}
              </Text>
              <Text size="xs" color={s.state === 'fail' ? 'red.7' : 'dimmed'}>
                {s.sub}
              </Text>
            </Box>
          </Group>
        );
      })}
    </Stack>
  );
}
