// Tampilan Kalender di Jadwal Mengajar: satu bulan, tiap kelas berupa bilah dari tanggal mulai
// sampai selesai dengan warna statusnya. rows sudah disaring halaman Jadwal Mengajar.
import { useState } from 'react';
import dayjs from 'dayjs';
import { ActionIcon, Anchor, Box, Button, Group, Modal, Stack, Text, UnstyledButton } from '@mantine/core';
import { IconCalendarEvent, IconChevronLeft, IconChevronRight } from '@tabler/icons-react';
import { Surface } from '@/components/ui';
import { PHASE, phaseOf } from '../filters';
import { PhaseBadges } from './TrainerBits';

const WEEKDAYS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
const LANES = 3;
const PHONE = '@media (max-width: 768px)';
const iso = (d) => d.format('YYYY-MM-DD');
// Kelas tanpa tanggal selesai hanya ditandai di hari mulainya, supaya tidak memenuhi semua bulan.
const lastDay = (k) => (k.noEndDate || !k.endDate ? k.startDate : k.endDate);
const onDay = (k, day) => k.startDate <= day && lastDay(k) >= day;
const label = (k) => `${k.courseTitle} · ${k.name}`;
const span = (k) => dayjs(lastDay(k)).diff(k.startDate, 'day');

// Kelas pendek didahulukan supaya tidak tertutup kelas mandiri yang berbulan-bulan.
function layWeek(days, rows) {
  const lanes = [];
  const [from, to] = [days[0], days[6]];
  const bars = [];
  rows
    .filter((k) => k.startDate <= to && lastDay(k) >= from)
    .sort((a, b) => span(a) - span(b) || a.startDate.localeCompare(b.startDate))
    .forEach((k) => {
      const a = Math.max(0, days.indexOf(k.startDate));
      const end = days.indexOf(lastDay(k));
      const b = end < 0 ? 6 : end;
      let lane = lanes.findIndex((used) => used.every(([x, y]) => b < x || a > y));
      if (lane < 0) lane = lanes.push([]) - 1;
      lanes[lane].push([a, b]);
      bars.push({ k, a, b, lane, starts: k.startDate >= from, ends: end >= 0 });
    });
  return bars;
}

function Week({ days, month, today, rows, onDay: openDay, onClass }) {
  const bars = layWeek(days, rows);
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
        gridTemplateRows: `28px repeat(${LANES}, 22px) 18px`,
        rowGap: 2,
        [PHONE]: { gridTemplateRows: `26px repeat(${LANES}, 6px) 16px` },
      }}
    >
      {days.map((d, i) => {
        const inMonth = d.slice(0, 7) === month;
        const count = rows.filter((k) => onDay(k, d)).length;
        const hidden = bars.filter((x) => x.lane >= LANES && x.a <= i && x.b >= i).length;
        return [
          <UnstyledButton
            key={d}
            data-day={d}
            onClick={() => openDay(d)}
            aria-label={`${dayjs(d).format('D MMMM YYYY')}, ${count ? `${count} kelas` : 'tidak ada kelas'}`}
            aria-current={d === today ? 'date' : undefined}
            sx={(t) => ({
              gridColumn: i + 1,
              gridRow: '1 / -1',
              padding: '5px 8px',
              display: 'flex',
              alignItems: 'flex-start',
              borderTop: '1px solid #E4E8EE',
              borderLeft: i ? '1px solid #EEF2F6' : 'none',
              background: inMonth ? '#fff' : '#F8FAFC',
              '&:hover': { background: '#F5F9FD' },
              '&:focus-visible': { outline: `2px solid ${t.colors.pelindo[5]}`, outlineOffset: -2 },
              [PHONE]: { padding: 3, justifyContent: 'center' },
            })}
          >
            <Text
              size="sm"
              weight={d === today ? 700 : 600}
              sx={(t) => ({ lineHeight: '20px', minWidth: 20, textAlign: 'center', borderRadius: 10, padding: '0 4px', color: d === today ? '#fff' : inMonth ? '#344054' : '#667085', background: d === today ? t.colors.pelindo[6] : 'transparent' })}
            >
              {Number(d.slice(8))}
            </Text>
          </UnstyledButton>,
          hidden > 0 && (
            <Text key={`more-${d}`} size={11} color="dimmed" weight={600} px={8} sx={{ gridColumn: i + 1, gridRow: LANES + 2, zIndex: 1, pointerEvents: 'none', whiteSpace: 'nowrap', [PHONE]: { padding: 0, textAlign: 'center' } }}>
              +{hidden}
              <Box component="span" sx={{ [PHONE]: { display: 'none' } }}>
                {' '}
                lainnya
              </Box>
            </Text>
          ),
        ];
      })}
      {bars
        .filter((x) => x.lane < LANES)
        .map(({ k, a, b, lane, starts, ends }) => {
          const phase = phaseOf(k);
          return (
            <UnstyledButton
              key={k.id}
              data-bar={k.id}
              onClick={() => onClass(k)}
              title={`${label(k)}\n${k.when} · ${phase === 'stopped' ? k.stopped : PHASE[phase].label}`}
              aria-label={`Buka kelas ${label(k)}, ${k.when}`}
              sx={(t) => {
                const c = t.colors[PHASE[phase].color];
                return {
                  gridColumn: `${a + 1} / ${b + 2}`,
                  gridRow: lane + 2,
                  zIndex: 1,
                  minWidth: 0,
                  overflow: 'hidden',
                  marginLeft: starts ? 4 : 0,
                  marginRight: ends ? 4 : 0,
                  padding: '0 8px',
                  background: c[1],
                  borderLeft: starts ? `3px solid ${c[6]}` : 'none',
                  borderRadius: `${starts ? 5 : 0}px ${ends ? 5 : 0}px ${ends ? 5 : 0}px ${starts ? 5 : 0}px`,
                  '&:hover': { background: c[2] },
                  '&:focus-visible': { outline: `2px solid ${t.colors.pelindo[5]}` },
                  // Di HP bilah terlalu tipis untuk ditekan: ketukan diteruskan ke tanggalnya.
                  [PHONE]: { pointerEvents: 'none', background: c[4], borderLeft: 'none', padding: 0, marginLeft: starts ? 2 : 0, marginRight: ends ? 2 : 0 },
                };
              }}
            >
              <Text size={12} weight={600} truncate sx={{ lineHeight: '22px', color: '#1D2939', textDecoration: phase === 'stopped' ? 'line-through' : 'none', [PHONE]: { display: 'none' } }}>
                {label(k)}
              </Text>
            </UnstyledButton>
          );
        })}
    </Box>
  );
}

function ClassRow({ k, onClass }) {
  return (
    <Group position="apart" noWrap align="flex-start" sx={{ border: '1px solid #E4E8EE', borderRadius: 10, padding: '10px 12px', '@media (max-width: 576px)': { flexWrap: 'wrap' } }}>
      <Box sx={{ minWidth: 0 }}>
        <PhaseBadges k={k} mb={6} />
        <Text size="sm" weight={700}>
          {k.courseTitle}
        </Text>
        <Text size="sm" color="dimmed">
          {k.name}
        </Text>
        <Text size="xs" color="dimmed" mt={2}>
          {[k.when, `${k.participants} peserta`].filter(Boolean).join(' · ')}
        </Text>
        {k.location && (
          <Text size="xs" color="dimmed">
            {k.location}
          </Text>
        )}
      </Box>
      <Button size="xs" variant="light" onClick={() => onClass(k)} aria-label={`Buka kelas ${label(k)}`} sx={{ flexShrink: 0 }}>
        Buka kelas
      </Button>
    </Group>
  );
}

// month: 'YYYY-MM', disimpan di alamat halaman supaya tetap sama setelah membuka kelas.
export default function TeachingCalendar({ rows, month, onMonth, onClass }) {
  const [day, setDay] = useState(null);
  const today = iso(dayjs());
  const start = dayjs(`${month}-01`);
  const offset = (start.day() + 6) % 7; // Senin di kolom pertama
  const weeks = Array.from({ length: Math.ceil((offset + start.daysInMonth()) / 7) }, (_, w) => Array.from({ length: 7 }, (__, i) => iso(start.add(w * 7 + i - offset, 'day'))));
  const dated = rows.filter((k) => k.startDate);
  const endless = rows.filter((k) => !k.startDate || k.noEndDate || !k.endDate);
  const inMonth = dated.filter((k) => k.startDate <= iso(start.endOf('month')) && lastDay(k) >= iso(start));
  // Bulan kosong: tawarkan kelas terdekat sesudahnya, atau yang terakhir sebelumnya.
  const after = dated.filter((k) => k.startDate > iso(start)).sort((a, b) => a.startDate.localeCompare(b.startDate))[0];
  const nearest = after || [...dated].sort((a, b) => lastDay(b).localeCompare(lastDay(a)))[0];
  const nearestDay = nearest && (after ? nearest.startDate : lastDay(nearest));
  const phases = Object.keys(PHASE).filter((p) => inMonth.some((k) => phaseOf(k) === p));
  const dayRows = day ? dated.filter((k) => onDay(k, day)) : [];
  return (
    <Surface p="md">
      <Group position="apart" mb="sm" spacing="sm">
        <Group spacing={4} noWrap sx={{ '@media (max-width: 576px)': { width: '100%', justifyContent: 'space-between' } }}>
          <ActionIcon variant="default" size="lg" onClick={() => onMonth(start.subtract(1, 'month').format('YYYY-MM'))} aria-label="Bulan sebelumnya">
            <IconChevronLeft size={18} />
          </ActionIcon>
          <Box sx={{ minWidth: 160, textAlign: 'center' }} aria-live="polite">
            <Text weight={700} size="lg" sx={{ lineHeight: 1.2 }}>
              {start.format('MMMM YYYY')}
            </Text>
            <Text size="xs" color="dimmed">
              {inMonth.length ? `${inMonth.length} kelas` : 'Tidak ada kelas'}
            </Text>
          </Box>
          <ActionIcon variant="default" size="lg" onClick={() => onMonth(start.add(1, 'month').format('YYYY-MM'))} aria-label="Bulan berikutnya">
            <IconChevronRight size={18} />
          </ActionIcon>
        </Group>
        <Button variant="default" size="xs" leftIcon={<IconCalendarEvent size={16} />} disabled={month === today.slice(0, 7)} onClick={() => onMonth(today.slice(0, 7))} sx={{ '@media (max-width: 576px)': { width: '100%', '&:disabled': { display: 'none' } } }}>
          Bulan ini
        </Button>
      </Group>
      {phases.length > 0 && (
        <Group spacing="md" mb="sm" sx={{ rowGap: 4 }}>
          {phases.map((p) => (
            <Group key={p} spacing={6} noWrap>
              <Box sx={(t) => ({ width: 10, height: 10, borderRadius: 3, background: t.colors[PHASE[p].color][6] })} />
              <Text size="xs" color="dimmed">
                {PHASE[p].label}
              </Text>
            </Group>
          ))}
        </Group>
      )}
      {!inMonth.length && (
        <Text size="sm" color="dimmed" mb="sm">
          Tidak ada kelas di bulan ini.
          {nearest && (
            <>
              {' '}
              {after ? 'Kelas berikutnya' : 'Kelas terakhir'}: {label(nearest)}, {nearest.when}.{' '}
              <Anchor component="button" type="button" size="sm" onClick={() => onMonth(nearestDay.slice(0, 7))}>
                Lihat {dayjs(nearestDay).format('MMMM YYYY')}
              </Anchor>
            </>
          )}
        </Text>
      )}
      <Box sx={{ border: '1px solid #E4E8EE', borderRadius: 10, overflow: 'hidden' }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))' }}>
          {WEEKDAYS.map((d) => (
            <Text key={d} size="xs" color="dimmed" weight={700} align="center" py={6}>
              {d}
            </Text>
          ))}
        </Box>
        {weeks.map((days) => (
          <Week key={days[0]} days={days} month={month} today={today} rows={dated} onDay={setDay} onClass={onClass} />
        ))}
      </Box>
      {endless.length > 0 && (
        <Box mt="md">
          <Text size="sm" weight={700} mb={6}>
            Tanpa tanggal selesai
          </Text>
          <Stack spacing="xs">
            {endless.map((k) => (
              <ClassRow key={k.id} k={k} onClass={onClass} />
            ))}
          </Stack>
        </Box>
      )}
      <Modal opened={!!day} onClose={() => setDay(null)} size="lg" centered radius="md" title={<Text weight={700}>{day ? dayjs(day).format('dddd, D MMMM YYYY') : ''}</Text>}>
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            {dayRows.length ? `${dayRows.length} kelas pada tanggal ini.` : 'Tidak ada kelas pada tanggal ini.'}
          </Text>
          {dayRows.map((k) => (
            <ClassRow key={k.id} k={k} onClass={onClass} />
          ))}
        </Stack>
      </Modal>
    </Surface>
  );
}
