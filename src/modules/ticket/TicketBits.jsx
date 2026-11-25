// Potongan bersama halaman tiket: lencana, lampiran, percakapan, dan progres.
import { useRef, useState } from 'react';
import { Accordion, ActionIcon, Badge, Box, Button, Group, Progress, Stack, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconDownload, IconPaperclip, IconX } from '@tabler/icons-react';
import { uid } from '@/data/db';
import { formatDateTime } from '@/data/format';
import { FILE_ACCEPT, TICKET_STATUS, fileProblem, workText } from '@/data/ticketData';
import { formatSize, getVideo, putVideo } from '@/data/videoStore';

export const TicketStatus = ({ status, ...rest }) => (
  <Badge color={TICKET_STATUS[status].color} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }} {...rest}>
    {TICKET_STATUS[status].label}
  </Badge>
);

export function slaText(t) {
  if (t.sla.paused) return 'Menunggu info pelapor';
  return t.sla.late ? `Lewat ${workText(-t.sla.left)}` : `Sisa ${workText(t.sla.left)}`;
}
const slaColor = (s) => (s.late ? '#C92A2A' : s.near ? '#B26A00' : '#2B8A3E');
export function SlaBar({ t, width }) {
  return (
    <Box sx={{ width: width || '100%', flexShrink: 0 }}>
      <Progress value={t.sla.late ? 100 : t.sla.pct} color={t.sla.late ? 'red' : t.sla.near ? 'orange' : 'teal'} size="sm" aria-label={slaText(t)} />
      <Text size="xs" weight={600} align="right" mt={4} sx={{ color: slaColor(t.sla) }}>
        {slaText(t)}
      </Text>
    </Box>
  );
}

// Berkas disimpan di browser; data tiket hanya menyimpan nama, ukuran, dan id.
async function store(list) {
  const out = [];
  for (const f of list) {
    const id = uid('tf');
    await putVideo(id, f);
    out.push({ id, name: f.name, size: f.size });
  }
  return out;
}
export function AttachButton({ files, onChange, big }) {
  const input = useRef(null);
  const [busy, setBusy] = useState(false);
  const [over, setOver] = useState(false);
  const add = async (list) => {
    const picked = [...(list || [])];
    if (!picked.length) return;
    const bad = fileProblem([...files, ...picked]);
    if (bad) {
      showNotification({ color: 'red', title: 'Tidak bisa dilampirkan', message: bad });
      return;
    }
    setBusy(true);
    try {
      onChange([...files, ...(await store(picked))]);
    } catch (e) {
      showNotification({ color: 'red', title: 'Tidak bisa dilampirkan', message: e.message });
    }
    setBusy(false);
  };
  const button = (
    <Button variant="default" size={big ? 'sm' : 'xs'} loading={busy} leftIcon={big ? null : <IconPaperclip size={14} />} onClick={() => input.current.click()}>
      {big ? 'Pilih file' : 'Lampirkan'}
    </Button>
  );
  return (
    <Box>
      <input ref={input} type="file" multiple hidden accept={FILE_ACCEPT} onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
      {big ? (
        <Box
          onDragOver={(e) => { e.preventDefault(); setOver(true); }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); }}
          p="md"
          sx={{ border: `1px dashed ${over ? '#0B5FA5' : '#CED4DA'}`, borderRadius: 10, textAlign: 'center', background: over ? '#EAF3FB' : '#F8FAFC' }}
        >
          <Group position="center" spacing="sm">
            <IconPaperclip size={18} />
            <Text size="sm">Seret file ke sini atau</Text>
            {button}
          </Group>
          <Text size="xs" color="dimmed" mt={8}>
            Gambar (JPG, PNG, WEBP, HEIC, GIF), PDF, Word, Excel, PowerPoint, CSV, TXT, ZIP, video MP4/MOV. Maksimal 10 file, total 50 MB.
          </Text>
        </Box>
      ) : (
        button
      )}
      {files.length > 0 && (
        <Stack spacing={6} mt="sm">
          {files.map((f) => (
            <Group key={f.id} spacing={8} noWrap>
              <Text size="sm" lineClamp={1}>
                {f.name}
              </Text>
              <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                {formatSize(f.size)}
              </Text>
              <ActionIcon size="sm" aria-label={`Hapus ${f.name}`} onClick={() => onChange(files.filter((x) => x.id !== f.id))}>
                <IconX size={14} />
              </ActionIcon>
            </Group>
          ))}
        </Stack>
      )}
    </Box>
  );
}
export function FileList({ files = [] }) {
  const open = async (f) => {
    const blob = await getVideo(f.id).catch(() => null);
    if (!blob) {
      showNotification({ color: 'red', title: 'File tidak tersedia', message: 'Di prototype, file hanya ada di browser tempat diunggah.' });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = f.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  if (!files.length) return null;
  return (
    <Group spacing="xs" mt="xs">
      {files.map((f) => (
        <Button key={f.id} size="xs" variant="default" rightIcon={<IconDownload size={14} />} onClick={() => open(f)} sx={{ maxWidth: '100%' }}>
          {f.name} · {formatSize(f.size)}
        </Button>
      ))}
    </Group>
  );
}

const LOOK = { admin: ['#EAF3FB', 'Admin'], user: ['#F1F3F5', 'Pelapor'], note: ['#FFF4D6', 'Catatan internal'] };
export function Conversation({ t }) {
  return (
    <Stack spacing="sm">
      <Text size="sm" color="dimmed">
        Tiket dibuat oleh {t.reporter.name} · {formatDateTime(t.createdAt)}
      </Text>
      {t.messages.map((m) =>
        m.kind === 'system' ? (
          <Text key={m.id} size="sm" color="dimmed">
            {m.text} · {m.by} · {formatDateTime(m.at)}
          </Text>
        ) : (
          <Box key={m.id} p="sm" sx={{ background: LOOK[m.kind][0], borderRadius: 10 }}>
            <Group spacing={8}>
              <Text size="sm" weight={700}>
                {m.by}
              </Text>
              <Text size="xs" color="dimmed">
                {LOOK[m.kind][1]} · {formatDateTime(m.at)}
              </Text>
            </Group>
            <Text size="sm" mt={4} sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {m.text}
            </Text>
            <FileList files={m.files} />
          </Box>
        ),
      )}
    </Stack>
  );
}

const STEPS = [['SUBMITTED', 'Diajukan'], ['PROCESS', 'Diproses'], ['DONE', 'Selesai'], ['VERIFIED', 'Terverifikasi']];
export function TicketProgress({ t }) {
  const at = (s) => [...t.log].reverse().find((x) => x.status === s)?.at;
  const now = t.status === 'INFO' ? 'PROCESS' : t.status;
  const cur = STEPS.findIndex(([s]) => s === now);
  return (
    <Stack spacing={10}>
      {STEPS.map(([s, label], i) => {
        const reached = t.status === 'CANCELLED' ? i === 0 : i <= cur;
        return (
          <Group key={s} spacing="sm" noWrap aria-current={i === cur ? 'step' : undefined}>
            <Box sx={{ width: 28, height: 28, borderRadius: 28, flexShrink: 0, textAlign: 'center', lineHeight: '28px', fontWeight: 700, fontSize: 13, background: reached ? '#0B5FA5' : '#E9ECEF', color: reached ? '#fff' : '#495057' }}>{i + 1}</Box>
            <Box>
              <Text size="sm" weight={i === cur ? 700 : 500}>
                {label}
                {t.status === 'INFO' && s === 'PROCESS' ? ' (butuh info)' : ''}
              </Text>
              {reached && at(s) && (
                <Text size="xs" color="dimmed">
                  {formatDateTime(at(s))}
                </Text>
              )}
            </Box>
          </Group>
        );
      })}
      {t.status === 'CANCELLED' && (
        <Text size="sm" color="red">
          Dibatalkan {formatDateTime(t.closedAt)}: {t.cancelReason}
        </Text>
      )}
    </Stack>
  );
}

export function EmailList({ emails = [] }) {
  if (!emails.length)
    return (
      <Text size="sm" color="dimmed">
        Belum ada email.
      </Text>
    );
  return (
    <>
      <Text size="sm" color="dimmed" mb="sm">
        Server email belum terhubung. Email di bawah menunggu integrasi.
      </Text>
      <Accordion variant="contained">
        {[...emails].reverse().map((m) => (
          <Accordion.Item key={m.id} value={m.id}>
            <Accordion.Control>
              <Group position="apart" noWrap>
                <Box sx={{ minWidth: 0 }}>
                  <Text size="sm" weight={600} lineClamp={1}>
                    {m.subject.replace(/^\[.*?\] /, '')}
                  </Text>
                  <Text size="xs" color="dimmed" sx={{ overflowWrap: 'anywhere' }}>
                    Ke {m.name} ({m.address || 'alamat belum ada'}) · {formatDateTime(m.at)}
                  </Text>
                </Box>
                <Badge color="yellow" variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                  Menunggu integrasi
                </Badge>
              </Group>
            </Accordion.Control>
            <Accordion.Panel>
              <Text size="sm" sx={{ whiteSpace: 'pre-wrap' }}>
                <b>{m.subject}</b>
                {'\n\n'}
                {m.body}
              </Text>
            </Accordion.Panel>
          </Accordion.Item>
        ))}
      </Accordion>
    </>
  );
}
