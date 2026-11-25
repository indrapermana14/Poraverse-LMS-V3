// Admin/Vendor: transportasi dan hotel (per peserta atau sekaligus), dan kirim ke Pelindo Travel.
import { useState } from 'react';
import { Alert, Box, Button, FileButton, Group, Modal, Select, SimpleGrid, Stack, Switch, Text, TextInput } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconFileUpload, IconSend } from '@tabler/icons-react';
import { useSaveTrip, useScope, useSendTravel } from '@/data/hooks';
import { BED_TYPES, TRIP_FILE_MAX, TRIP_MODES, tripProblems } from '@/data/travelData';
import { toDate, toDateString } from '@/data/format';

const LEG = { date: '', time: '', mode: '', name: '' };
const Title = ({ children }) => (
  <Text weight={700} size="sm">
    {children}
  </Text>
);

export function TripModal({ rows, data, mates, onClose }) {
  const scope = useScope();
  const save = useSaveTrip();
  const one = rows.length === 1 ? rows[0] : null;
  const letter = rows[0].letter;
  const [f, setF] = useState(
    () =>
      one?.trip || {
        transport: true,
        go: { ...LEG, date: letter.depart },
        back: { ...LEG, date: letter.back },
        agent: '',
        hotel: letter.back > letter.depart,
        hotelName: '',
        bed: 'single',
        mateId: null,
        checkin: letter.depart,
        checkout: letter.back,
      },
  );
  const [show, setShow] = useState(false);
  const set = (p) => setF((x) => ({ ...x, ...p }));
  const leg = (k, p) => set({ [k]: { ...f[k], ...p } });
  const problems = tripProblems(f, rows);
  const err = (k) => (show ? problems[k] : null);
  const dateProps = { locale: 'id', inputFormat: 'D MMMM YYYY', zIndex: 500, withinPortal: true };
  const Leg = (k, title) => (
    <Box>
      <Title>{title}</Title>
      <SimpleGrid cols={4} spacing="sm" mt={4} breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
        <DatePicker label="Tanggal" withAsterisk value={toDate(f[k].date)} onChange={(d) => leg(k, { date: toDateString(d) })} error={err(`${k}.date`)} {...dateProps} />
        <TextInput type="time" label="Waktu" value={f[k].time} onChange={(e) => leg(k, { time: e.currentTarget.value })} />
        <Select label="Moda" withAsterisk placeholder="Pilih moda" data={TRIP_MODES} value={f[k].mode || null} onChange={(mode) => leg(k, { mode: mode || '' })} error={err(`${k}.mode`)} withinPortal zIndex={500} />
        <TextInput label="Nama transportasi" placeholder="Mis. nomor penerbangan" value={f[k].name} onChange={(e) => leg(k, { name: e.currentTarget.value })} />
      </SimpleGrid>
    </Box>
  );
  return (
    <Modal opened onClose={onClose} centered size={860} zIndex={400} title={<Text weight={700}>Transportasi dan hotel ({rows.length} peserta)</Text>}>
      <Stack spacing="md">
        <Text size="sm" color="dimmed">
          {rows.map((r) => r.person.name).join(', ')} · {one?.from || 'kota masing-masing'} ke {data.city}
        </Text>
        <Switch label="Perlu transportasi" checked={f.transport} onChange={(e) => set({ transport: e.currentTarget.checked })} />
        {f.transport && (
          <>
            {Leg('go', 'Berangkat')}
            {Leg('back', 'Pulang')}
          </>
        )}
        <Switch label="Perlu hotel" checked={f.hotel} onChange={(e) => set({ hotel: e.currentTarget.checked })} />
        {f.hotel && (
          <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
            <TextInput label="Nama hotel" withAsterisk value={f.hotelName} onChange={(e) => set({ hotelName: e.currentTarget.value })} error={err('hotelName')} />
            <Select label="Jenis tempat tidur" data={Object.entries(BED_TYPES).map(([value, label]) => ({ value, label }))} value={f.bed} onChange={(bed) => set({ bed, mateId: bed === 'double' ? f.mateId : null })} withinPortal zIndex={500} />
            {f.bed === 'double' && (
              <Select label="Teman sekamar" placeholder="Opsional" description={one ? null : 'Atur satu per satu. Pasangan yang sama-sama dipilih tetap sekamar.'} disabled={!one} data={mates.filter((m) => m.id !== one?.id).map((m) => ({ value: m.id, label: m.person.name }))} value={f.mateId} onChange={(mateId) => set({ mateId })} clearable withinPortal zIndex={500} />
            )}
            <DatePicker label="Check-in" withAsterisk value={toDate(f.checkin)} onChange={(d) => set({ checkin: toDateString(d) })} error={err('checkin')} {...dateProps} />
            <DatePicker label="Check-out" withAsterisk value={toDate(f.checkout)} onChange={(d) => set({ checkout: toDateString(d) })} error={err('checkout')} {...dateProps} />
          </SimpleGrid>
        )}
        <TextInput label="Travel agent" description="Daftar aslinya dari Pelindo Travel; di prototype diisi manual." placeholder="Opsional" value={f.agent} onChange={(e) => set({ agent: e.currentTarget.value })} />
        {show && problems.empty && (
          <Text size="sm" color="red">
            {problems.empty}
          </Text>
        )}
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button
          loading={save.isLoading}
          onClick={() => {
            setShow(true);
            if (Object.keys(problems).length) return;
            save.mutate({ scope, ids: rows.map((r) => r.id), trip: f }, { onSuccess: onClose });
          }}
        >
          Simpan
        </Button>
      </Group>
    </Modal>
  );
}

export function SendModal({ rows, onClose }) {
  const scope = useScope();
  const send = useSendTravel();
  const [file, setFile] = useState(null);
  const [problem, setProblem] = useState('');
  const pick = (x) => {
    if (!x) return;
    if (x.size > TRIP_FILE_MAX) return setProblem('Ukuran berkas maksimal 10 MB.');
    setProblem('');
    setFile(x);
  };
  return (
    <Modal opened onClose={onClose} centered size={560} zIndex={400} title={<Text weight={700}>Kirim ke Pelindo Travel ({rows.length} peserta)</Text>}>
      <Stack spacing="md">
        <Text size="sm">{rows.map((r) => `${r.person.name} (${r.letter.number})`).join(', ')}</Text>
        <Box>
          <Text size="sm" weight={500} mb={4}>
            Dokumen dasar SPPD <span style={{ color: '#fa5252' }}>*</span>
          </Text>
          <Group spacing="sm">
            <FileButton accept="application/pdf,image/png,image/jpeg" onChange={pick}>
              {(p) => (
                <Button {...p} size="xs" variant="default" leftIcon={<IconFileUpload size={14} />}>
                  {file ? 'Ganti berkas' : 'Pilih berkas'}
                </Button>
              )}
            </FileButton>
            <Text size="sm" color={problem ? 'red' : 'dimmed'}>
              {problem || file?.name || 'PDF, PNG, atau JPG, maksimal 10 MB'}
            </Text>
          </Group>
        </Box>
        <Alert color="yellow" radius="md">
          Integrasi Pelindo Travel belum tersedia. Data masuk antrean dengan status Menunggu integrasi, dan transportasi serta hotel tidak bisa diubah lagi.
        </Alert>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button leftIcon={<IconSend size={16} />} disabled={!file} loading={send.isLoading} onClick={() => send.mutate({ scope, ids: rows.map((r) => r.id), fileName: file.name }, { onSuccess: onClose })}>
          Kirim
        </Button>
      </Group>
    </Modal>
  );
}
