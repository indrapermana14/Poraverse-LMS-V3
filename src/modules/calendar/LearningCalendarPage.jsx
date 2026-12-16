// Kalender Pembelajaran (catatan user 2026-12-09) untuk Admin Corpu
// (/crpu/kalender) dan Vendor (/vendor/kalender). Satu kalender bulanan berisi
// kelas mulai, kelas selesai, tutup pendaftaran, tenggat Evaluasi Level 3, dan
// kontrak Vendor berakhir, sesuai cakupan pengguna.
import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Link } from 'react-router-dom';
import { ActionIcon, Badge, Box, Button, Group, Modal, ScrollArea, Select, Stack, Text, TextInput, Tooltip, UnstyledButton } from '@mantine/core';
import { IconBellRinging, IconCalendarEvent, IconCalendarOff, IconChevronLeft, IconChevronRight, IconExternalLink, IconSearch, IconX } from '@tabler/icons-react';
import { EmptyState, PageHeader, PageLoader, Surface } from '@/components/ui';
import { CALENDAR_TYPES, CALENDAR_UPCOMING_DAYS } from '@/data/calendarApi';
import { useLearningCalendar } from '@/data/calendarHooks';
import ReminderSettingsModal from './ReminderSettingsModal';

const TYPE_KEYS = Object.keys(CALENDAR_TYPES);
const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const CELL_LABELS = 3;
const iso = (d) => d.format('YYYY-MM-DD');
const mobile = '@media (max-width: 768px)';

const inDays = (date, today) => {
  const n = dayjs(date).diff(dayjs(today), 'day');
  return n === 0 ? 'Hari ini' : n === 1 ? 'Besok' : `${n} hari lagi`;
};
const eventTitle = (e) => (e.className ? `${e.courseTitle} · ${e.className}` : e.courseTitle);

function Dot({ type, size = 8 }) {
  return <Box sx={{ width: size, height: size, borderRadius: size / 2, background: CALENDAR_TYPES[type].color, flexShrink: 0 }} />;
}

// Legenda sekaligus filter jenis: klik untuk menyembunyikan atau menampilkan.
function TypeFilter({ hidden, onToggle, counts }) {
  return (
    <Group spacing={6} role="group" aria-label="Jenis agenda yang ditampilkan">
      {TYPE_KEYS.map((key) => {
        const t = CALENDAR_TYPES[key];
        const off = !!hidden[key];
        return (
          <Badge
            key={key}
            component="button"
            type="button"
            onClick={() => onToggle(key)}
            aria-pressed={!off}
            title={off ? `Tampilkan ${t.label}` : `Sembunyikan ${t.label}`}
            variant="outline"
            color="gray"
            size="lg"
            leftSection={<Box sx={{ width: 9, height: 9, borderRadius: 5, background: off ? '#D0D5DD' : t.color }} />}
            sx={{ textTransform: 'none', cursor: 'pointer', fontWeight: 600, background: off ? '#F8FAFC' : '#fff', opacity: off ? 0.6 : 1, textDecoration: off ? 'line-through' : 'none', color: '#344054' }}
          >
            {t.label} · {counts[key] || 0}
          </Badge>
        );
      })}
    </Group>
  );
}

function EventRow({ e, today }) {
  const t = CALENDAR_TYPES[e.type];
  const meta = [e.time, e.methodLabel, e.place].filter(Boolean).join(' · ');
  return (
    <Box data-event={e.id} sx={{ background: '#fff', border: '1px solid #E4E8EE', borderLeft: `4px solid ${t.color}`, borderRadius: 10, padding: '10px 12px' }}>
      <Group position="apart" align="flex-start" noWrap spacing="sm" sx={{ '@media (max-width: 576px)': { flexWrap: 'wrap' } }}>
        <Box sx={{ minWidth: 0 }}>
          <Group spacing={6} mb={4}>
            <Badge size="sm" variant="filled" sx={{ textTransform: 'none', background: t.soft, color: t.color }}>
              {t.label}
            </Badge>
            {e.frozen && (
              <Tooltip withArrow multiline width={240} label="Kursus atau kelas sedang Freeze: pendaftaran ditutup sementara, peserta terdaftar tetap belajar.">
                <Badge size="sm" color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                  Freeze
                </Badge>
              </Tooltip>
            )}
            {e.cancelled && (
              <Badge size="sm" color="red" variant="light" sx={{ textTransform: 'none' }}>
                Kelas batal
              </Badge>
            )}
            <Text size="xs" color="dimmed">
              {e.date < today ? 'Sudah lewat' : inDays(e.date, today)}
            </Text>
          </Group>
          <Text size="sm" weight={700}>
            {e.courseTitle}
          </Text>
          {e.className && (
            <Text size="sm" color="dimmed">
              Kelas {e.className}
            </Text>
          )}
          {meta && (
            <Text size="xs" color="dimmed" mt={2}>
              {meta}
            </Text>
          )}
          {e.note && (
            <Text size="xs" color="dimmed" mt={2}>
              {e.note}
            </Text>
          )}
          {(e.organizer || e.entityName) && (
            <Text size="xs" color="dimmed" mt={2}>
              {[e.organizer, e.entityName].filter(Boolean).join(' · ')}
            </Text>
          )}
        </Box>
        <Button component={Link} to={e.link} size="xs" variant="light" rightIcon={<IconExternalLink size={14} />} sx={{ flexShrink: 0 }}>
          {e.type === 'CONTRACT' ? 'Buka data Vendor' : e.type === 'SUBCON_CONTRACT' ? 'Buka data Subcon' : e.type === 'EVAL3' ? 'Buka evaluasi' : 'Buka kursus'}
        </Button>
      </Group>
    </Box>
  );
}

function DayModal({ date, events, today, onClose }) {
  return (
    <Modal opened={!!date} onClose={onClose} size="lg" centered radius="md" title={<Text weight={700}>{date ? dayjs(date).format('dddd, D MMMM YYYY') : ''}</Text>}>
      {date && (
        <>
          <Text size="sm" color="dimmed" mb="md">
            {events.length ? `${events.length} agenda pada tanggal ini.` : 'Tidak ada agenda pada tanggal ini dengan filter yang dipilih.'}
          </Text>
          <Stack spacing="sm">
            {events.map((e) => (
              <EventRow key={e.id} e={e} today={today} />
            ))}
          </Stack>
          <Group position="right" mt="md">
            <Button variant="default" onClick={onClose}>
              Tutup
            </Button>
          </Group>
        </>
      )}
    </Modal>
  );
}

function MonthGrid({ month, byDay, today, onOpen }) {
  const start = month.startOf('month');
  const offset = (start.day() + 6) % 7; // Senin di kolom pertama
  // Baris keenam hanya dipakai bila bulannya memang memanjang ke sana.
  const rows = Math.ceil((offset + month.daysInMonth()) / 7);
  const cells = Array.from({ length: rows * 7 }, (_, i) => start.add(i - offset, 'day'));
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 4 }}>
      {WEEKDAYS.map((d) => (
        <Text key={d} size="xs" color="dimmed" weight={700} align="center" py={4}>
          {d}
        </Text>
      ))}
      {cells.map((d) => {
        const key = iso(d);
        const items = byDay[key] || [];
        const inMonth = d.isSame(month, 'month');
        const isToday = key === today;
        const more = items.length - CELL_LABELS;
        return (
          <UnstyledButton
            key={key}
            onClick={() => onOpen(key)}
            aria-label={`${d.format('D MMMM YYYY')}${items.length ? `, ${items.length} agenda` : ', tidak ada agenda'}`}
            data-day={key}
            sx={(t) => ({
              minHeight: 104,
              borderRadius: 10,
              border: `1px solid ${isToday ? t.colors.pelindo[5] : '#EEF2F6'}`,
              background: isToday ? t.colors.pelindo[0] : inMonth ? '#fff' : '#F8FAFC',
              padding: 6,
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              alignItems: 'stretch',
              opacity: inMonth ? 1 : 0.55,
              '&:hover': { borderColor: t.colors.pelindo[4], background: isToday ? t.colors.pelindo[0] : '#F5F9FD' },
              [mobile]: { minHeight: 52, padding: 4, alignItems: 'center' },
            })}
          >
            <Text size="sm" weight={isToday ? 800 : 600} sx={(t) => ({ color: isToday ? t.colors.pelindo[7] : '#344054', lineHeight: 1.2 })}>
              {d.date()}
            </Text>
            {/* Layar lebar: label berwarna. Layar sempit: titik warna per jenis. */}
            <Stack spacing={3} sx={{ [mobile]: { display: 'none' } }}>
              {items.slice(0, CELL_LABELS).map((e) => (
                <Box key={e.id} title={`${CALENDAR_TYPES[e.type].label}: ${eventTitle(e)}`} sx={{ background: CALENDAR_TYPES[e.type].soft, borderLeft: `3px solid ${CALENDAR_TYPES[e.type].color}`, borderRadius: 4, padding: '1px 5px', overflow: 'hidden' }}>
                  <Text size={11} weight={600} lineClamp={1} sx={{ color: '#1D2939', lineHeight: 1.45 }}>
                    {e.courseTitle}
                  </Text>
                </Box>
              ))}
              {more > 0 && (
                <Text size={11} color="dimmed" weight={600}>
                  +{more} lainnya
                </Text>
              )}
            </Stack>
            <Group spacing={3} position="center" sx={{ display: 'none', [mobile]: { display: 'flex' } }}>
              {[...new Set(items.map((e) => e.type))].map((ty) => (
                <Dot key={ty} type={ty} size={6} />
              ))}
            </Group>
          </UnstyledButton>
        );
      })}
    </Box>
  );
}

function Upcoming({ events, today, onOpen }) {
  const until = iso(dayjs(today).add(CALENDAR_UPCOMING_DAYS, 'day'));
  const list = events.filter((e) => e.date >= today && e.date <= until);
  const days = [...new Set(list.map((e) => e.date))];
  return (
    <Surface p="md" sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      <Text weight={700}>Mendatang {CALENDAR_UPCOMING_DAYS} hari</Text>
      <Text size="xs" color="dimmed" mb="sm">
        {list.length ? `${list.length} agenda sampai ${dayjs(until).format('D MMM YYYY')}` : `Sampai ${dayjs(until).format('D MMM YYYY')}`}
      </Text>
      {!list.length ? (
        <Stack align="center" spacing={6} py="lg">
          <IconCalendarOff size={28} color="#98A2B3" />
          <Text size="sm" color="dimmed" align="center">
            Tidak ada agenda dalam {CALENDAR_UPCOMING_DAYS} hari ke depan.
          </Text>
        </Stack>
      ) : (
        <ScrollArea.Autosize maxHeight={620} offsetScrollbars>
          <Stack spacing="md">
            {days.map((d) => (
              <Box key={d}>
                <Group position="apart" spacing={6} mb={6} noWrap>
                  <Text size="xs" weight={700} sx={{ textTransform: 'uppercase', letterSpacing: 0.3, color: '#475467' }}>
                    {dayjs(d).format('ddd, D MMM')}
                  </Text>
                  <Text size="xs" color="dimmed">
                    {inDays(d, today)}
                  </Text>
                </Group>
                <Stack spacing={6}>
                  {list
                    .filter((e) => e.date === d)
                    .map((e) => (
                      <UnstyledButton
                        key={e.id}
                        onClick={() => onOpen(d)}
                        aria-label={`${CALENDAR_TYPES[e.type].label}: ${eventTitle(e)}, ${dayjs(d).format('D MMMM YYYY')}`}
                        sx={{ borderRadius: 8, border: '1px solid #EEF2F6', borderLeft: `4px solid ${CALENDAR_TYPES[e.type].color}`, padding: '6px 10px', '&:hover': { background: '#F8FAFC' } }}
                      >
                        <Text size={11} weight={700} sx={{ color: CALENDAR_TYPES[e.type].color }}>
                          {CALENDAR_TYPES[e.type].label}
                          {e.frozen ? ' · Freeze' : ''}
                        </Text>
                        <Text size="sm" weight={600} lineClamp={2}>
                          {e.courseTitle}
                        </Text>
                        {(e.className || e.time) && (
                          <Text size="xs" color="dimmed" lineClamp={1}>
                            {[e.className, e.time].filter(Boolean).join(' · ')}
                          </Text>
                        )}
                      </UnstyledButton>
                    ))}
                </Stack>
              </Box>
            ))}
          </Stack>
        </ScrollArea.Autosize>
      )}
    </Surface>
  );
}

export default function LearningCalendarPage() {
  const cal = useLearningCalendar();
  const [month, setMonth] = useState(dayjs().startOf('month'));
  const [day, setDay] = useState(null);
  const [hidden, setHidden] = useState({});
  const [vendor, setVendor] = useState(null);
  const [entity, setEntity] = useState(null);
  const [method, setMethod] = useState(null);
  const [q, setQ] = useState('');
  const [reminders, setReminders] = useState(false);

  const data = cal.data;
  const today = data?.today || iso(dayjs());
  // Filter selain jenis; hitungan pada legenda memakai daftar ini supaya jenis yang disembunyikan tetap terlihat jumlahnya.
  const scoped = useMemo(() => {
    const text = q.trim().toLowerCase();
    return (data?.events || []).filter(
      (e) =>
        (!vendor || e.vendorId === vendor) &&
        (!entity || e.entityId === entity) &&
        (!method || e.method === method) &&
        (!text || [e.courseTitle, e.className, e.organizer, e.vendorName, e.place].some((v) => (v || '').toLowerCase().includes(text))),
    );
  }, [data, vendor, entity, method, q]);
  const events = useMemo(() => scoped.filter((e) => !hidden[e.type]), [scoped, hidden]);
  const byDay = useMemo(() => {
    const map = {};
    events.forEach((e) => {
      (map[e.date] = map[e.date] || []).push(e);
    });
    return map;
  }, [events]);

  if (cal.isLoading) return <PageLoader />;
  if (cal.isError || !data) return <EmptyState icon={<IconCalendarOff size={26} />} title="Kalender tidak bisa dimuat" body={cal.error?.userMessage || 'Coba muat ulang halaman.'} />;

  const admin = data.role === 'admin';
  const inMonth = (e) => dayjs(e.date).isSame(month, 'month');
  const counts = Object.fromEntries(TYPE_KEYS.map((key) => [key, scoped.filter((e) => e.type === key && inMonth(e)).length]));
  const monthCount = events.filter(inMonth).length;
  const filtered = !!(vendor || entity || method || q.trim() || Object.values(hidden).some(Boolean));
  const reset = () => {
    setVendor(null);
    setEntity(null);
    setMethod(null);
    setQ('');
    setHidden({});
  };
  const open = (date) => {
    setDay(date);
    if (!dayjs(date).isSame(month, 'month')) setMonth(dayjs(date).startOf('month'));
  };

  return (
    <>
      <PageHeader
        title="Kalender Pembelajaran"
        subtitle={admin ? 'Jadwal kelas, tutup pendaftaran, tenggat Evaluasi Level 3, dan kontrak Vendor dalam cakupan Anda.' : 'Jadwal kelas Anda, tutup pendaftaran, tenggat Evaluasi Level 3, dan masa berlaku kontrak Anda.'}
        actions={
          admin ? (
            <Button variant="default" leftIcon={<IconBellRinging size={16} />} onClick={() => setReminders(true)}>
              {data.canSetReminders ? 'Atur pengingat' : 'Lihat jadwal pengingat'}
            </Button>
          ) : null
        }
      />

      <Surface p="md" mb="md">
        <Group spacing="sm" align="flex-end">
          <TextInput
            label="Cari"
            placeholder="Nama kursus, kelas, atau lokasi"
            icon={<IconSearch size={16} />}
            value={q}
            onChange={(e) => setQ(e.currentTarget.value)}
            rightSection={
              q ? (
                <ActionIcon size="sm" onClick={() => setQ('')} aria-label="Hapus pencarian">
                  <IconX size={14} />
                </ActionIcon>
              ) : null
            }
            sx={{ flex: '1 1 240px', minWidth: 200 }}
          />
          {admin && <Select label="Vendor" placeholder="Semua Vendor" clearable searchable data={data.vendors} value={vendor} onChange={setVendor} withinPortal nothingFound="Tidak ditemukan" sx={{ flex: '1 1 200px', maxWidth: 280 }} />}
          {data.pusat && <Select label="Entitas" placeholder="Semua entitas" clearable searchable data={data.entities} value={entity} onChange={setEntity} withinPortal nothingFound="Tidak ditemukan" sx={{ flex: '1 1 200px', maxWidth: 280 }} />}
          <Select label="Metode kelas" placeholder="Semua metode" clearable data={data.methods} value={method} onChange={setMethod} withinPortal sx={{ flex: '1 1 180px', maxWidth: 240 }} />
          {filtered && (
            <Button variant="subtle" color="gray" onClick={reset}>
              Hapus filter
            </Button>
          )}
        </Group>
      </Surface>

      <Box sx={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 16, alignItems: 'start', '@media (max-width: 1100px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Surface p="md">
          <Group position="apart" mb="sm" spacing="sm">
            <Group spacing={4}>
              <ActionIcon variant="default" size="lg" onClick={() => setMonth(month.subtract(1, 'month'))} aria-label="Bulan sebelumnya">
                <IconChevronLeft size={18} />
              </ActionIcon>
              <Box sx={{ minWidth: 170, textAlign: 'center' }}>
                <Text weight={700} size="lg" sx={{ lineHeight: 1.2, textTransform: 'capitalize' }}>
                  {month.format('MMMM YYYY')}
                </Text>
                <Text size="xs" color="dimmed">
                  {monthCount ? `${monthCount} agenda` : 'Tidak ada agenda'}
                </Text>
              </Box>
              <ActionIcon variant="default" size="lg" onClick={() => setMonth(month.add(1, 'month'))} aria-label="Bulan berikutnya">
                <IconChevronRight size={18} />
              </ActionIcon>
            </Group>
            <Button variant="default" size="xs" leftIcon={<IconCalendarEvent size={16} />} disabled={month.isSame(dayjs(today), 'month')} onClick={() => setMonth(dayjs(today).startOf('month'))}>
              Hari ini
            </Button>
          </Group>
          <Box mb="sm">
            <TypeFilter hidden={hidden} counts={counts} onToggle={(key) => setHidden((h) => ({ ...h, [key]: !h[key] }))} />
            <Text size="xs" color="dimmed" mt={6}>
              Angka = jumlah agenda di bulan ini. Klik jenis untuk menyembunyikan atau menampilkannya; klik tanggal untuk melihat rinciannya.
            </Text>
          </Box>
          <MonthGrid month={month} byDay={byDay} today={today} onOpen={open} />
          {!monthCount && (
            <Text size="sm" color="dimmed" align="center" mt="md">
              {filtered ? 'Tidak ada agenda di bulan ini yang cocok dengan filter.' : 'Belum ada agenda di bulan ini.'}
            </Text>
          )}
          <Text size="xs" color="dimmed" mt="md">
            Kursus dan kelas yang diarsipkan tidak ditampilkan. Kelas Freeze tetap tampil dengan tanda Freeze karena peserta terdaftar tetap belajar; tanggal tutup pendaftarannya tidak ditampilkan. Kelas yang berlaku selamanya tidak punya tanggal selesai.
          </Text>
        </Surface>
        <Upcoming events={events} today={today} onOpen={open} />
      </Box>

      <DayModal date={day} events={day ? byDay[day] || [] : []} today={today} onClose={() => setDay(null)} />
      {admin && <ReminderSettingsModal opened={reminders} onClose={() => setReminders(false)} />}
    </>
  );
}
