// Form "Buat Agenda" Beranda Portaverse. Isian mengikuti form portal lama:
// nama, jenis (Pribadi/Learning), tanggal + waktu, pekerja yang diundang,
// tipe (Offline + lokasi / Online + tautan), dan deskripsi.
import { forwardRef, useEffect, useState } from 'react';
import { Box, Button, Group, Modal, MultiSelect, SegmentedControl, SimpleGrid, Stack, Text, TextInput, Textarea, UnstyledButton } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconCalendar, IconLink, IconMapPin, IconSearch } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { EMPLOYEES } from '@/data/seed';

export const FORM_TYPES = {
  pribadi: { label: 'Agenda Pribadi', color: '#0B5FA5' },
  learning: { label: 'Agenda Learning', color: '#12B76A' },
};

const EMPTY = { title: '', type: 'pribadi', date: null, start: '', end: '', people: [], mode: 'offline', location: '', desc: '' };

const PEOPLE = EMPLOYEES.map((e) => ({ value: e.nipp, label: e.name, description: `${e.nipp} · ${e.position}` }));

// Mantine butuh ref di itemComponent untuk navigasi keyboard.
const PersonItem = forwardRef(function PersonItem({ label, description, ...rest }, ref) {
  return (
    <div ref={ref} {...rest}>
      <Text size="sm">{label}</Text>
      <Text size="xs" color="dimmed">
        {description}
      </Text>
    </div>
  );
});


export default function AgendaForm({ opened, onClose, onSave, defaultDate, selfNipp }) {
  const [f, setF] = useState(EMPTY);
  const [touched, setTouched] = useState(false);
  const set = (patch) => setF((x) => ({ ...x, ...patch }));

  useEffect(() => {
    if (opened) {
      setF({ ...EMPTY, date: defaultDate ? dayjs(defaultDate).toDate() : new Date() });
      setTouched(false);
    }
  }, [opened, defaultDate]);

  // Isian jam memakai input waktu bawaan browser (nilai "HH:mm"), seperti form lama.
  const endBeforeStart = f.start && f.end && f.end <= f.start;
  const missing = [
    !f.title.trim() && 'Nama Agenda',
    !f.date && 'Tanggal Mulai',
    !f.start && 'Waktu Mulai',
    !f.desc.trim() && 'Deskripsi Agenda',
  ].filter(Boolean);
  const err = (cond) => (touched && cond ? 'Wajib diisi' : null);

  const submit = () => {
    setTouched(true);
    if (missing.length || endBeforeStart) return;
    onSave({
      id: `ag-${Date.now()}`,
      title: f.title.trim(),
      type: f.type,
      date: dayjs(f.date).format('YYYY-MM-DD'),
      start: f.start,
      end: f.end,
      people: f.people,
      mode: f.mode,
      location: f.location.trim(),
      desc: f.desc.trim(),
    });
  };

  return (
    <Modal opened={opened} onClose={onClose} title={<Text weight={700}>Buat Agenda</Text>} size={720} centered radius="lg" padding="lg">
      <Stack spacing="md">
        <TextInput
          label="Nama Agenda"
          withAsterisk
          placeholder="Masukkan nama agenda"
          value={f.title}
          onChange={(e) => set({ title: e.currentTarget.value })}
          error={err(!f.title.trim())}
          data-autofocus
        />

        <Box>
          <Text size="sm" weight={500} mb={6}>
            Jenis agenda
          </Text>
          <Group spacing="sm">
            {Object.entries(FORM_TYPES).map(([k, t]) => {
              const on = f.type === k;
              return (
                <UnstyledButton
                  key={k}
                  onClick={() => set({ type: k })}
                  aria-pressed={on}
                  sx={(th) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '10px 16px',
                    borderRadius: 10,
                    border: `1px solid ${on ? th.colors.pelindo[6] : '#D0D5DD'}`,
                    background: on ? th.colors.pelindo[0] : '#fff',
                    color: on ? th.colors.pelindo[7] : th.colors.gray[7],
                    fontWeight: on ? 600 : 400,
                    fontSize: 14,
                    '&:hover': { borderColor: th.colors.pelindo[4] },
                  })}
                >
                  <Box sx={{ width: 8, height: 8, borderRadius: 4, background: t.color }} />
                  {t.label}
                </UnstyledButton>
              );
            })}
          </Group>
        </Box>

        <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <DatePicker
            label="Tanggal Mulai"
            withAsterisk
            placeholder="Pilih tanggal"
            locale="id"
            inputFormat="D MMM YYYY"
            icon={<IconCalendar size={16} />}
            value={f.date}
            onChange={(v) => set({ date: v })}
            error={err(!f.date)}
          />
          <TextInput type="time" label="Waktu Mulai" withAsterisk value={f.start} onChange={(e) => set({ start: e.currentTarget.value })} error={err(!f.start)} />
          <TextInput
            type="time"
            label="Waktu Selesai"
           
            value={f.end}
            onChange={(e) => set({ end: e.currentTarget.value })}
            error={endBeforeStart ? 'Harus setelah waktu mulai' : null}
          />
        </SimpleGrid>

        <MultiSelect
          label="Nama Pekerja"
          description="Pekerja terpilih akan mendapat notifikasi dan agenda ini di kalendernya."
          placeholder={f.people.length ? '' : 'Cari nama atau NIPP pekerja'}
          icon={<IconSearch size={16} />}
          data={PEOPLE.filter((p) => p.value !== selfNipp)}
          itemComponent={PersonItem}
          value={f.people}
          onChange={(v) => set({ people: v })}
          filter={(q, selected, item) => !selected && `${item.label} ${item.description}`.toLowerCase().includes(q.toLowerCase().trim())}
          searchable
          clearable
          nothingFound="Pekerja tidak ditemukan"
          maxDropdownHeight={240}
        />

        <Box>
          <Group spacing={4} mb={6}>
            <Text size="sm" weight={500}>
              Tipe Agenda
            </Text>
            <Text size="sm" color="red">
              *
            </Text>
          </Group>
          <SegmentedControl
            value={f.mode}
            onChange={(v) => set({ mode: v, location: '' })}
            data={[
              { value: 'offline', label: 'Offline' },
              { value: 'online', label: 'Online' },
            ]}
            mb="xs"
          />
          <TextInput
            placeholder={f.mode === 'offline' ? 'Masukkan lokasi agenda, mis. Ruang Rapat Lt. 3' : 'Tempel tautan rapat, mis. https://meet…'}
            icon={f.mode === 'offline' ? <IconMapPin size={16} /> : <IconLink size={16} />}
            value={f.location}
            onChange={(e) => set({ location: e.currentTarget.value })}
            aria-label={f.mode === 'offline' ? 'Lokasi agenda' : 'Tautan rapat'}
          />
        </Box>

        <Textarea
          label="Deskripsi Agenda"
          withAsterisk
          placeholder="Masukkan deskripsi agenda…"
          autosize
          minRows={3}
          maxRows={6}
          value={f.desc}
          onChange={(e) => set({ desc: e.currentTarget.value })}
          error={err(!f.desc.trim())}
        />

        <Group position="apart" pt="md" sx={{ borderTop: '1px solid #EEF1F5' }}>
          <Button variant="default" onClick={onClose}>
            Kembali
          </Button>
          <Group spacing="sm">
            <Text size="xs" color="dimmed">
              {missing.length ? `${missing.length} isian wajib belum diisi` : 'Semua isian wajib lengkap'}
            </Text>
            <Button onClick={submit}>Buat Agenda</Button>
          </Group>
        </Group>
      </Stack>
    </Modal>
  );
}
