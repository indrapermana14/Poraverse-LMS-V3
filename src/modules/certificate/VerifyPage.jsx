// Halaman verifikasi sertifikat: tujuan QR tanda tangan di sertifikat. Berdiri
// sendiri (tanpa login) supaya siapa pun yang memindai QR bisa mengecek keaslian.
import { Badge, Box, Container, Divider, Group, Loader, Stack, Text, ThemeIcon } from '@mantine/core';
import { IconCircleCheck, IconClockExclamation, IconFileSearch } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { useVerifyCertificate } from '@/data/hooks';
import { formatDate, formatDateTime } from '@/data/format';

const VIEW = {
  VALID: { badge: 'Terverifikasi', color: 'teal', icon: IconCircleCheck, title: 'Sertifikat Valid', body: 'Sertifikat ini diterbitkan dan tercatat di Portaverse.' },
  EXPIRED: { badge: 'Kadaluarsa', color: 'orange', icon: IconClockExclamation, title: 'Sertifikat Sudah Kadaluarsa', body: 'Sertifikat ini asli dan tercatat di Portaverse, tetapi masa berlakunya sudah habis.' },
  MISSING: { badge: 'Tidak ditemukan', color: 'red', icon: IconFileSearch, title: 'Sertifikat Tidak Ditemukan', body: 'Nomor ini tidak tercatat sebagai sertifikat terbitan Portaverse.' },
};

function Rows({ rows }) {
  return (
    <Stack spacing={10}>
      {rows.map(([label, value]) => (
        <Group key={label} spacing="md" noWrap align="flex-start" sx={{ '@media (max-width: 480px)': { flexDirection: 'column', gap: 2 } }}>
          <Text size="sm" color="dimmed" sx={{ width: 170, flexShrink: 0 }}>
            {label}
          </Text>
          <Text size="sm" weight={600} sx={{ wordBreak: 'break-word' }}>
            {value || '-'}
          </Text>
        </Group>
      ))}
    </Stack>
  );
}

export default function VerifyPage() {
  const number = (useParams()['*'] || '').trim();
  const { data: r, isLoading } = useVerifyCertificate(number);
  const view = !r?.found ? VIEW.MISSING : r.status === 'EXPIRED' ? VIEW.EXPIRED : VIEW.VALID;
  const signedAt = r?.signedAt?.length > 10 ? formatDateTime(r.signedAt) : formatDate(r?.signedAt);

  return (
    <Box sx={{ background: '#EEF2F6', minHeight: '100vh', padding: '32px 0 48px' }}>
      <Container size={640}>
        <Group position="center" spacing={10} mb="lg">
          <Box
            sx={(t) => ({ width: 36, height: 36, borderRadius: 10, background: t.colors.pelindo[7], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20 })}
          >
            p
          </Box>
          <Text sx={(t) => ({ fontSize: 24, fontWeight: 700, color: t.colors.pelindo[7], letterSpacing: -0.3 })}>portaverse</Text>
        </Group>

        <Box sx={{ background: '#fff', borderRadius: 12, padding: '32px 36px', boxShadow: '0 2px 16px rgba(16,24,40,.08)', '@media (max-width: 600px)': { padding: '24px 18px' } }}>
          <Text align="center" sx={(t) => ({ fontSize: 22, fontWeight: 700, color: t.colors.pelindo[7] })}>
            Verifikasi Sertifikat
          </Text>

          {isLoading && number ? (
            <Group position="center" py={48}>
              <Loader />
            </Group>
          ) : (
            <>
              <Stack align="center" spacing={6} mt="md" mb="lg">
                <Badge color={view.color} variant="light" size="lg" leftSection={<view.icon size={14} style={{ display: 'block' }} />} sx={{ textTransform: 'none' }}>
                  {view.badge}
                </Badge>
                <ThemeIcon color={view.color} variant="light" size={64} radius={64} mt="sm">
                  <view.icon size={36} />
                </ThemeIcon>
                <Text align="center" weight={700} sx={{ fontSize: 20 }}>
                  {view.title}
                </Text>
                <Text align="center" size="sm" color="dimmed">
                  {view.body}
                </Text>
              </Stack>

              {r?.found ? (
                <>
                  <Divider mb="md" />
                  <Rows
                    rows={[
                      ['Nomor sertifikat', r.number],
                      ['Nama pemegang', r.name],
                      ['Kursus', [r.title, r.className].filter(Boolean).join(' · ')],
                      ['Jenis sertifikat', r.kind],
                      ['Tanggal terbit', formatDate(r.issuedAt)],
                      ['Berlaku hingga', r.expiresAt ? formatDate(r.expiresAt) : 'Seumur hidup'],
                    ]}
                  />
                  <Divider my="md" label={<Text size="sm" weight={700}>Ditandatangani oleh</Text>} labelPosition="left" />
                  <Rows
                    rows={[
                      ['Nama', r.signer.name],
                      ...(r.signer.nipp ? [['NIPP', r.signer.nipp]] : []),
                      ['Jabatan', r.signer.title],
                      ...(r.signer.heading ? [['Instansi', r.signer.heading.split('\n').filter(Boolean).join(', ')]] : []),
                      ['Tanggal tanda tangan', signedAt],
                    ]}
                  />
                  <Box mt="lg" p="md" sx={{ background: '#F2F4F7', borderRadius: 8 }}>
                    <Text size="sm" sx={{ lineHeight: 1.6 }}>
                      {r.qrSigned
                        ? 'Sertifikat ini ditandatangani secara elektronik melalui Portaverse. QR Code pada sertifikat menggantikan tanda tangan basah dan mengarah ke halaman ini.'
                        : 'Sertifikat ini terbit sebelum tanda tangan QR Code berlaku, jadi masih memakai gambar tanda tangan. Datanya tetap tercatat di Portaverse.'}
                    </Text>
                    <Text size="xs" color="dimmed" mt={6}>
                      Cocokkan nomor dan nama di halaman ini dengan yang tertulis di sertifikat.
                    </Text>
                  </Box>
                </>
              ) : (
                <Box p="md" sx={{ background: '#F2F4F7', borderRadius: 8 }}>
                  {number && (
                    <Text size="sm" mb={6}>
                      Nomor yang dicek: <b style={{ wordBreak: 'break-all' }}>{number}</b>
                    </Text>
                  )}
                  <Text size="sm" sx={{ lineHeight: 1.6 }}>
                    Periksa kembali nomornya, atau pindai ulang QR Code pada sertifikat. Bila sertifikat diterbitkan lembaga lain (misalnya BNSP atau data SAP), keasliannya dicek ke lembaga penerbitnya.
                  </Text>
                </Box>
              )}
            </>
          )}
        </Box>

        <Text align="center" size="xs" color="dimmed" mt="lg">
          Portaverse Learning · Pelindo Corporate University
        </Text>
      </Container>
    </Box>
  );
}
