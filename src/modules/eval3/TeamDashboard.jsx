// Tim Saya, tab Dashboard (catatan user 2026-12-08): perkembangan bawahan dari Evaluasi
// Level 3, kursus yang diikuti, jam belajar, dan sertifikat. Semua angka dari data yang
// sama dengan tab Evaluasi Level 3 dan tab Bawahan.
import { useState } from 'react';
import dayjs from 'dayjs';
import { Badge, Box, Button, Group, Modal, Paper, ScrollArea, Select, SimpleGrid, Stack, Text, Tooltip } from '@mantine/core';
import { IconAlertCircle, IconAlertTriangle, IconChartLine, IconCircleCheck, IconClipboardCheck, IconClock, IconUsers, IconX } from '@tabler/icons-react';
import { LineChart, PieChart } from '@/components/charts';
import { EmptyState, PageLoader, StatCard } from '@/components/ui';
import { EVAL3_STATUS } from '@/data/eval3Data';
import { formatDate, formatDateRange, formatLH } from '@/data/format';
import { useTeamEval3, useTeamMembers } from '@/data/hooks';
import { Columns, Legend } from '@/modules/learner/components/HomeAnalytics';
import { CATEGORY_COLOR, CATEGORY_LABEL } from '@/modules/learner/components/CoursesForYou';
import DataDownload, { col } from '@/components/DataDownload';
import { MONTHS } from '@/modules/learner/growth';

const card = { border: '1px solid #E4E8EE', borderRadius: 16, display: 'flex', flexDirection: 'column', height: '100%' };
const wide = { ...card, gridColumn: 'span 2', '@media (max-width: 992px)': { gridColumn: 'auto' } };
const PEOPLE = ['#0B5FA5', '#12B886', '#FD7E14', '#7048E8', '#E03131', '#15AABF'];
const HEX = { gray: '#98A2B3', blue: '#0B5FA5', yellow: '#F59F00', red: '#E03131', teal: '#12B886' };
const GROUPS = [
  { key: 'done', label: 'Selesai', color: '#12B886', match: (s) => s === 'COMPLETED' },
  { key: 'running', label: 'Sedang berjalan', color: '#0B5FA5', match: (s) => s === 'ONGOING' },
  { key: 'pending', label: 'Menunggu persetujuan', color: '#F59F00', match: (s) => s.startsWith('PENDING') },
];
const countBy = (courses) => Object.fromEntries(GROUPS.map((g) => [g.key, courses.filter((c) => g.match(c.status)).length]));
const COURSE_STATUS = { COMPLETED: 'Selesai', ONGOING: 'Sedang berjalan', PENDING_APPROVAL: 'Menunggu persetujuan', PENDING_TRAVEL: 'Menunggu izin atasan', REJECTED: 'Ditolak', CANCELLED: 'Dibatalkan' };
const day = (v) => (v ? formatDate(v) : '');
// Data unduhan: ringkasan tiap bawahan, kursus yang diikuti, dan penilaian Evaluasi Level 3.
const teamDatasets = (team, rows) => [
  {
    key: 'team',
    label: 'Ringkasan bawahan',
    rows: team,
    columns: [
      col('Nama', (m) => m.person.name),
      col('NIPP', (m) => m.person.nipp),
      col('Kursus selesai', 'completed'),
      col('Kursus sedang berjalan', 'ongoing'),
      col('Jam belajar tahun ini', (m) => Math.round(((m.lhSeconds || 0) / 3600) * 10) / 10),
      col('Sertifikat', 'certificates'),
      col('Penilaian menunggu atasan', 'pendingEval'),
    ],
  },
  {
    key: 'courses',
    label: 'Kursus bawahan',
    rows: team.flatMap((m) => m.courses.map((c) => ({ ...c, name: m.person.name, nipp: m.person.nipp }))),
    columns: [
      col('Nama', 'name'),
      col('NIPP', 'nipp'),
      col('Kursus', 'title'),
      col('Kategori', (c) => CATEGORY_LABEL[c.category]),
      col('Kelas', 'className'),
      col('Mulai', (c) => day(c.startDate)),
      col('Selesai', (c) => (c.noEndDate ? 'Tanpa batas waktu' : day(c.endDate))),
      col('Status', (c) => COURSE_STATUS[c.status] || c.status),
      col('Penugasan', (c) => (c.assigned ? 'Ya' : 'Tidak')),
      col('Progres (%)', 'progress'),
      col('Nilai post-test', 'postTest'),
    ],
  },
  {
    key: 'eval3',
    label: 'Evaluasi Level 3',
    rows,
    columns: [
      col('Nama', (r) => r.person?.name),
      col('NIPP', (r) => r.person?.nipp),
      col('Kursus', 'courseTitle'),
      col('Kelas', 'className'),
      col('Tahap', (r) => `${r.stage} dari ${r.stages}`),
      col('Dibuka', (r) => day(r.openAt)),
      col('Batas waktu', (r) => day(r.lateAt)),
      col('Status', (r) => EVAL3_STATUS[r.status]?.label || r.status),
      col('Nilai (0–100)', 'score'),
    ],
  },
];
const avg = (list) => (list.length ? Math.round(list.reduce((s, v) => s + v, 0) / list.length) : null);

function Head({ title, hint }) {
  return (
    <Box mb="md">
      <Text weight={700}>{title}</Text>
      <Text size="sm" color="dimmed">
        {hint}
      </Text>
    </Box>
  );
}
const Empty = ({ children }) => (
  <Text size="sm" color="dimmed" sx={{ margin: 'auto 0' }}>
    {children}
  </Text>
);

// Tahap yang menunggu kelas selesai dihitung sekali per kelas, sama seperti di daftar.
const statusRows = (rows) => rows.filter((r) => r.status !== 'WAITING' || r.stage === 1);
const EVAL_ORDER = ['OPEN', 'LATE', 'UPCOMING', 'DONE', 'WAITING'];
const courseList = (list) => [...new Set(list.map((r) => r.courseTitle))].join(', ');

// Baris Perlu perhatian untuk satu status penilaian (dipilih dari grafik Status penilaian).
function statusItems(team, rows, status) {
  const tag = EVAL3_STATUS[status];
  const list = statusRows(rows).filter((r) => r.status === status);
  return team.flatMap((m) => {
    const mine = list.filter((r) => r.userId === m.id);
    if (!mine.length) return [];
    const n = mine.length;
    const name = m.person.name;
    const base = { key: `${status}-${m.id}`, tag: tag.label, color: tag.color, action: 'Lihat', tab: 'evaluasi' };
    if (status === 'LATE') return [{ ...base, title: `${n} penilaian untuk ${name} sudah terlambat`, sub: 'Evaluasi Level 3 tetap bisa diisi walau sudah lewat 30 hari', action: 'Nilai' }];
    if (status === 'OPEN') return [{ ...base, title: `${n} penilaian untuk ${name} sudah dibuka`, sub: 'Isi Evaluasi Level 3 sebelum ditandai terlambat', action: 'Nilai' }];
    if (status === 'UPCOMING') {
      const first = mine.map((r) => r.openAt).sort()[0];
      return [{ ...base, title: `${n} penilaian untuk ${name} akan dibuka`, sub: `Paling awal dibuka ${formatDate(first)} · ${courseList(mine)}` }];
    }
    if (status === 'DONE') {
      const score = avg(mine.filter((r) => r.score != null).map((r) => r.score));
      return [{ ...base, title: `${n} penilaian untuk ${name} sudah Anda kirim`, sub: `${score != null ? `Nilai rata-rata ${score} · ` : ''}${courseList(mine)}` }];
    }
    return [{ ...base, title: `${name} belum menyelesaikan ${n} kelas dengan Evaluasi Level 3`, sub: `Penilaian dibuka setelah kelas selesai · ${courseList(mine)}`, tab: 'bawahan' }];
  });
}

// Hal yang perlu ditindaklanjuti atasan: penilaian yang menunggu dan kursus yang tertinggal.
function attentionItems(team, rows) {
  const today = dayjs().startOf('day');
  const out = [];
  team.forEach((m) => {
    const mine = rows.filter((r) => r.userId === m.id);
    const late = mine.filter((r) => r.status === 'LATE').length;
    const open = mine.filter((r) => r.status === 'OPEN').length;
    if (late) out.push({ key: `late-${m.id}`, tag: 'Evaluasi terlambat', color: 'red', title: `${late} penilaian untuk ${m.person.name} sudah terlambat`, sub: 'Evaluasi Level 3 tetap bisa diisi walau sudah lewat 30 hari', action: 'Nilai', tab: 'evaluasi' });
    if (open) out.push({ key: `open-${m.id}`, tag: 'Perlu dinilai', color: 'yellow', title: `${open} penilaian untuk ${m.person.name} sudah dibuka`, sub: 'Isi Evaluasi Level 3 sebelum ditandai terlambat', action: 'Nilai', tab: 'evaluasi' });
    m.courses.forEach((c) => {
      if (c.status !== 'ONGOING' || c.noEndDate || !c.endDate) return;
      const left = dayjs(c.endDate).diff(today, 'day');
      if (left < 0 && c.assigned) out.push({ key: c.id, tag: 'Kursus penugasan', color: 'orange', title: `${m.person.name} belum menyelesaikan ${c.title}`, sub: `${c.className} berakhir ${formatDate(c.endDate)} · progres ${c.progress}%`, action: 'Lihat', tab: 'bawahan' });
      else if (left >= 0 && left <= 14 && c.progress < 50) out.push({ key: c.id, tag: 'Segera berakhir', color: 'yellow', title: `${m.person.name}: ${c.title} berakhir ${left ? `${left} hari lagi` : 'hari ini'}`, sub: `${c.className} · progres baru ${c.progress}%`, action: 'Lihat', tab: 'bawahan' });
    });
  });
  return out;
}

// Daftar setinggi lima baris; sisanya digulir di dalam kartu supaya kartu ini dan
// kartu Status penilaian di sebelahnya tidak ikut memanjang saat datanya banyak.
const LIMIT = 5;
const ROW_H = 61.3;
function Attention({ team, rows, onTab, status, onClear }) {
  const items = status ? statusItems(team, rows, status) : attentionItems(team, rows);
  return (
    <Paper p="lg" sx={wide}>
      <Group spacing={8} mb="sm">
        <IconAlertCircle size={18} color="#D9480F" />
        <Text weight={700}>Perlu perhatian</Text>
        {items.length > 0 && (
          <Badge color="orange" variant="light">
            {items.length}
          </Badge>
        )}
        {status && (
          <Badge
            color={EVAL3_STATUS[status].color}
            variant="outline"
            sx={{ textTransform: 'none', marginLeft: 'auto' }}
            rightSection={
              <Box component="button" type="button" aria-label="Hapus saringan status" onClick={onClear} sx={{ all: 'unset', cursor: 'pointer', display: 'flex' }}>
                <IconX size={12} />
              </Box>
            }
          >
            Status: {EVAL3_STATUS[status].label}
          </Badge>
        )}
      </Group>
      {!items.length && (
        <Text size="sm" color="dimmed">
          {status ? `Tidak ada penilaian berstatus ${EVAL3_STATUS[status].label.toLowerCase()}.` : 'Tidak ada penilaian yang menunggu atau kursus bawahan yang tertinggal.'}
        </Text>
      )}
      <ScrollArea.Autosize maxHeight={Math.ceil(LIMIT * ROW_H)} offsetScrollbars type="auto">
        <Stack spacing={0}>
          {items.map((it) => (
            <Group key={it.key} position="apart" noWrap py={10} sx={{ borderTop: '1px solid #F2F4F7' }}>
              <Box sx={{ minWidth: 0 }}>
                <Group spacing={8} noWrap>
                  <Badge size="xs" color={it.color} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                    {it.tag}
                  </Badge>
                  <Text size="sm" weight={600} lineClamp={1}>
                    {it.title}
                  </Text>
                </Group>
                <Text size="xs" color="dimmed" lineClamp={1}>
                  {it.sub}
                </Text>
              </Box>
              <Button size="xs" variant="light" onClick={() => onTab(it.tab)} sx={{ flexShrink: 0 }}>
                {it.action}
              </Button>
            </Group>
          ))}
        </Stack>
      </ScrollArea.Autosize>
      {items.length > LIMIT && (
        <Text size="xs" color="dimmed" mt={8} sx={{ borderTop: '1px solid #F2F4F7', paddingTop: 8 }}>
          Gulir untuk melihat {items.length - LIMIT} lainnya
        </Text>
      )}
    </Paper>
  );
}

// Pelatihan di grafik = satu kelas dengan Evaluasi Level 3, karena jumlah tahap diatur per
// kelas. Nama kelas ikut ditulis hanya bila tim mengikuti satu kursus di lebih dari satu kelas.
const TRAINING_COLORS = ['#1C7ED6', '#F59F00', '#0CA678', '#AE3EC9', '#E8590C', '#5C7CFA', '#D6336C', '#74B816'];
function trainingsOf(rows) {
  const list = [...new Map(rows.map((r) => [r.classId, r])).values()].sort((x, y) => (x.courseTitle || '').localeCompare(y.courseTitle || '') || (x.className || '').localeCompare(y.className || ''));
  return list.map((r, i) => ({
    id: r.classId,
    title: r.courseTitle,
    className: r.className,
    label: list.filter((x) => x.courseId === r.courseId).length > 1 ? `${r.courseTitle} · ${r.className}` : r.courseTitle,
    color: TRAINING_COLORS[i % TRAINING_COLORS.length],
  }));
}
const scoredRows = (rows) => rows.filter((r) => r.status === 'DONE' && r.score != null);
// Tahap terakhir yang sudah dinilai untuk satu bawahan di satu pelatihan (null bila belum ada).
const lastScored = (rows, userId, classId) => scoredRows(rows).filter((r) => r.userId === userId && r.classId === classId).sort((x, y) => y.stage - x.stage)[0] || null;

// Batang berkelompok: sumbu datar = bawahan, satu batang per pelatihan, tinggi = nilai 0–100.
// Digulir mendatar di dalam kartu bila batangnya terlalu banyak untuk lebar layar.
const BAR_H = 190;
function Eval3Bars({ people }) {
  const shown = [...new Map(people.flatMap((p) => p.bars.map((b) => [b.t.id, b.t]))).values()];
  const minWidth = people.length * (Math.max(...people.map((p) => p.bars.length)) * 22 + 24);
  return (
    <Box>
      <Box mb="sm">
        <Legend items={shown} />
      </Box>
      <Box sx={{ display: 'flex', gap: 6 }}>
        <Box sx={{ position: 'relative', width: 20, height: BAR_H, marginTop: 16, flexShrink: 0 }}>
          {[0, 50, 100].map((v) => (
            <Text key={v} size={10} color="dimmed" sx={{ position: 'absolute', right: 0, bottom: `${v}%`, transform: 'translateY(50%)', lineHeight: 1 }}>
              {v}
            </Text>
          ))}
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, overflowX: 'auto' }}>
          <Box sx={{ minWidth, paddingTop: 16 }}>
            <Box role="group" aria-label="Grafik batang nilai Evaluasi Level 3 per bawahan dan pelatihan" sx={{ position: 'relative', display: 'flex', height: BAR_H, borderBottom: '1px solid #D0D5DD' }}>
              {[50, 100].map((v) => (
                <Box key={v} sx={{ position: 'absolute', left: 0, right: 0, bottom: `${v}%`, borderTop: '1px solid #EEF2F6' }} />
              ))}
              {people.map(({ m, bars }) => (
                <Box key={m.id} sx={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 4, padding: '0 10px' }}>
                  {bars.map(({ t, r }) => (
                    <Tooltip
                      key={t.id}
                      withArrow
                      withinPortal
                      multiline
                      width={230}
                      events={{ hover: true, focus: true, touch: true }}
                      label={
                        <Stack spacing={2}>
                          <Text size="xs" weight={700}>
                            {t.title}
                          </Text>
                          <Text size="xs">Kelas: {t.className}</Text>
                          <Text size="xs">
                            {m.person.name} · Tahap {r.stage} dari {r.stages}
                          </Text>
                          <Text size="xs">
                            Nilai {r.score} · dinilai {formatDate(r.at)}
                          </Text>
                        </Stack>
                      }
                    >
                      <Box
                        tabIndex={0}
                        role="img"
                        aria-label={`${m.person.name}, ${t.label}, tahap ${r.stage} dari ${r.stages}: nilai ${r.score}, dinilai ${formatDate(r.at)}`}
                        sx={{ position: 'relative', flex: 1, minWidth: 18, maxWidth: 28, height: `${r.score}%`, minHeight: 2, borderRadius: '4px 4px 0 0', background: t.color, '&:hover, &:focus-visible': { opacity: 0.85 } }}
                      >
                        <Text size={10} weight={600} sx={{ position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)', lineHeight: '14px' }}>
                          {r.score}
                        </Text>
                      </Box>
                    </Tooltip>
                  ))}
                </Box>
              ))}
            </Box>
            <Box sx={{ display: 'flex', marginTop: 6 }}>
              {people.map(({ m }) => (
                <Text key={m.id} size={11} color="dimmed" align="center" lineClamp={2} sx={{ flex: 1, minWidth: 0, padding: '0 4px' }}>
                  {m.person.name}
                </Text>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

// Nilai Evaluasi Level 3 (usulan layar tahap 2, 2026-12-28). Semua pelatihan: batang nilai
// tahap terakhir yang sudah dinilai. Satu pelatihan: garis per bawahan dari tahap ke tahap;
// garis naik = penerapan hasil pelatihan membaik.
// Saringan pelatihan ada di kartu ini karena hanya mengubah grafik ini; saringan bawahan
// di atas halaman berlaku untuk seluruh dashboard.
function Eval3Trend({ team, rows, color, trainings, training, onTraining }) {
  const picked = trainings.find((t) => t.id === training) || null;
  const list = picked ? rows.filter((r) => r.classId === picked.id) : rows;
  const done = scoredRows(list);
  // Bawahan yang ikut pelatihan ini tetapi belum punya nilai, supaya tidak dikira terlewat.
  const unrated = team.filter((m) => list.some((r) => r.userId === m.id) && !done.some((r) => r.userId === m.id));
  const stages = Math.max(0, ...list.map((r) => r.stages || 0));
  const labels = Array.from({ length: stages }, (_, i) => `Tahap ${i + 1}`);
  const at = (l, i) => avg(l.filter((r) => r.stage === i + 1).map((r) => r.score));
  const people = team
    .map((m) => ({ m, values: labels.map((_, i) => at(done.filter((r) => r.userId === m.id), i)) }))
    .filter((p) => p.values.some((v) => v != null));
  const series = people.map(({ m, values }) => ({ key: m.id, label: m.person.name, color: color[m.id], values }));
  if (series.length > 1) series.unshift({ key: 'team', label: 'Rata-rata tim', color: '#475467', dashed: true, values: labels.map((_, i) => at(done, i)) });
  const groups = team.map((m) => ({ m, bars: trainings.map((t) => ({ t, r: lastScored(rows, m.id, t.id) })).filter((x) => x.r) })).filter((p) => p.bars.length);
  const empty = picked ? !series.length : !groups.length;
  return (
    <Paper p="lg" sx={wide}>
      <Group position="apart" align="flex-start" spacing="sm" noWrap sx={{ '@media (max-width: 576px)': { flexWrap: 'wrap' } }}>
        <Head
          title="Nilai Evaluasi Level 3"
          hint={
            picked
              ? `${picked.label} · nilai 0–100 dari penilaian Anda di tiap tahap. Garis yang naik berarti penerapan hasil pelatihan membaik.`
              : 'Nilai 0–100 pada tahap terakhir yang sudah Anda nilai, per bawahan dan pelatihan. Pilih satu pelatihan untuk melihat perkembangan tiap tahap.'
          }
        />
        <Select
          aria-label="Pilih pelatihan untuk grafik Nilai Evaluasi Level 3"
          placeholder="Semua pelatihan"
          clearable
          disabled={!trainings.length}
          value={training}
          onChange={onTraining}
          data={trainings.map((t) => ({ value: t.id, label: t.label }))}
          sx={{ width: 260, flexShrink: 0, '@media (max-width: 576px)': { width: '100%', marginBottom: 12 } }}
          withinPortal
        />
      </Group>
      {empty ? (
        <Empty>
          {picked
            ? 'Belum ada penilaian yang dikirim untuk pelatihan ini. Grafik muncul setelah Anda menilai bawahan.'
            : rows.length
              ? 'Belum ada penilaian yang dikirim. Grafik muncul setelah Anda menilai bawahan.'
              : 'Belum ada bawahan di kelas dengan Evaluasi Level 3.'}
        </Empty>
      ) : picked ? (
        <>
          <LineChart labels={labels} series={series} max={100} height={210} inset={labels.length < 6 ? 60 : 0} />
          <Group spacing={8} mt="sm">
            {people.map(({ m, values }) => {
              const got = values.filter((v) => v != null);
              const diff = got[got.length - 1] - got[0];
              return (
                <Badge key={m.id} variant="outline" color="gray" size="lg" sx={{ textTransform: 'none', fontWeight: 500, maxWidth: '100%' }} leftSection={<Box sx={{ width: 8, height: 8, borderRadius: '50%', background: color[m.id] }} />}>
                  {m.person.name}: {got.join(' → ')}
                  {got.length > 1 ? ` (${diff > 0 ? 'naik' : diff < 0 ? 'turun' : 'tetap'}${diff ? ` ${Math.abs(diff)}` : ''})` : ''}
                </Badge>
              );
            })}
          </Group>
        </>
      ) : (
        <Eval3Bars people={groups} />
      )}
      {!empty && unrated.length > 0 && (
        <Text size="xs" color="dimmed" mt="sm">
          Belum ada nilai untuk {unrated.map((m) => m.person.name).join(', ')}.
        </Text>
      )}
    </Paper>
  );
}

// Klik irisan atau legenda untuk menyaring Perlu perhatian; klik lagi untuk melepas.
function Eval3Status({ rows, status, onStatus }) {
  const list = statusRows(rows);
  const data = EVAL_ORDER.map((k) => ({ key: k, label: EVAL3_STATUS[k].label, color: HEX[EVAL3_STATUS[k].color], value: list.filter((r) => r.status === k).length }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Status penilaian" hint="Klik status untuk menyaring daftar Perlu perhatian" />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart
          donut
          data={data}
          unit="penilaian"
          centerLabel=""
          legend="bottom"
          emptyText="Belum ada bawahan di kelas dengan Evaluasi Level 3"
          selected={status ? EVAL3_STATUS[status].label : null}
          onSelect={(d) => onStatus(d.key === status ? null : d.key)}
        />
      </Box>
    </Paper>
  );
}

function CoursesByMember({ team }) {
  const list = team.map((m) => ({ m, n: countBy(m.courses), total: m.courses.length, assigned: m.courses.filter((c) => c.assigned).length }));
  const max = Math.max(1, ...list.map((r) => r.total));
  return (
    <Paper p="lg" sx={wide}>
      <Head title="Kursus per bawahan" hint="Semua kursus yang diikuti tiap bawahan, menurut statusnya" />
      <Box mb="sm">
        <Legend items={GROUPS} />
      </Box>
      <Stack spacing="md" sx={{ margin: 'auto 0' }}>
        {list.map(({ m, n, total, assigned }) => (
          <Box key={m.id}>
            <Group position="apart" noWrap spacing="xs" mb={4}>
              <Text size="sm" weight={600} lineClamp={1}>
                {m.person.name}
              </Text>
              <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                {total} kursus · {assigned} wajib
              </Text>
            </Group>
            <Box sx={{ display: 'flex', height: 16, borderRadius: 8, overflow: 'hidden', background: '#EEF2F6', width: total ? `${Math.max(8, (total / max) * 100)}%` : '100%' }}>
              {GROUPS.filter((g) => n[g.key]).map((g) => (
                <Tooltip key={g.key} withArrow label={`${m.person.name} · ${g.label}: ${n[g.key]} kursus`}>
                  <Box sx={{ flex: n[g.key], background: g.color, color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', '&:hover': { opacity: 0.85 } }}>{n[g.key]}</Box>
                </Tooltip>
              ))}
            </Box>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}

function AssignedDonut({ team }) {
  const n = countBy(team.flatMap((m) => m.courses.filter((c) => c.assigned)));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Kursus penugasan tim" hint="Kursus yang ditugaskan ke bawahan Anda" />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart donut data={GROUPS.map((g) => ({ label: g.label, color: g.color, value: n[g.key] }))} unit="kursus" centerLabel="penugasan" legend="bottom" emptyText="Belum ada kursus penugasan untuk bawahan Anda" />
      </Box>
    </Paper>
  );
}

// Kursus yang pernah diambil bawahan menurut kategori (catatan user 2026-12-09), sama dengan
// grafik di Pengembangan Saya: satu kursus dihitung sekali per orang walau diikuti di beberapa
// kelas. Klik kategori membuka daftar kursus dan kelas yang diikuti tiap bawahan.
const uniqueCourses = (m) => [...new Map(m.courses.map((c) => [c.courseId, c])).values()];

function TeamCategoryModal({ group, team, onClose }) {
  const label = CATEGORY_LABEL[group] || '';
  const people = team.map((m) => ({ m, list: m.courses.filter((c) => c.category === group).sort((a, b) => a.title.localeCompare(b.title) || (a.startDate || '').localeCompare(b.startDate || '')) })).filter((p) => p.list.length);
  const courseCount = people.reduce((s, p) => s + new Set(p.list.map((c) => c.courseId)).size, 0);
  const classCount = people.reduce((s, p) => s + p.list.length, 0);
  return (
    <Modal opened={!!group} onClose={onClose} size="lg" centered radius="md" title={<Text weight={700}>Kursus {label} yang diikuti bawahan</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        {courseCount} kursus · {classCount} kelas · {people.length} orang. Termasuk yang sedang berjalan, menunggu persetujuan, dan sudah selesai.
      </Text>
      <Stack spacing="sm">
        {people.map(({ m, list }) => (
          <Box key={m.id} data-member={m.id} sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: '12px 14px' }}>
            <Group position="apart" noWrap spacing="sm" mb={4}>
              <Box sx={{ minWidth: 0 }}>
                <Text weight={700} lineClamp={1}>
                  {m.person.name}
                </Text>
                <Text size="xs" color="dimmed">
                  NIPP {m.person.nipp}
                </Text>
              </Box>
              <Text size="xs" color="dimmed" sx={{ flexShrink: 0 }}>
                {new Set(list.map((c) => c.courseId)).size} kursus
              </Text>
            </Group>
            <Stack spacing={8}>
              {list.map((c) => {
                const g = GROUPS.find((x) => x.match(c.status));
                return (
                  <Group key={c.id} position="apart" spacing="sm" noWrap align="flex-start" sx={{ borderTop: '1px solid #F1F3F5', paddingTop: 8, '@media (max-width: 576px)': { flexWrap: 'wrap' } }}>
                    <Box sx={{ minWidth: 0 }}>
                      <Text size="sm" weight={600}>
                        {c.title}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {[c.className, c.startDate ? formatDateRange(c.startDate, c.noEndDate ? null : c.endDate) : null, c.status === 'ONGOING' ? `progres ${c.progress}%` : null].filter(Boolean).join(' · ')}
                      </Text>
                    </Box>
                    <Badge size="sm" color={g?.key === 'done' ? 'teal' : g?.key === 'pending' ? 'yellow' : 'blue'} variant="light" sx={{ textTransform: 'none', flexShrink: 0 }}>
                      {COURSE_STATUS[c.status] || c.status}
                    </Badge>
                  </Group>
                );
              })}
            </Stack>
          </Box>
        ))}
      </Stack>
      <Group position="right" mt="md">
        <Button variant="default" onClick={onClose}>
          Tutup
        </Button>
      </Group>
    </Modal>
  );
}

function TeamCategoryPie({ team }) {
  const [open, setOpen] = useState(null);
  const taken = team.flatMap(uniqueCourses);
  const data = Object.keys(CATEGORY_LABEL)
    .map((key) => ({ key, label: CATEGORY_LABEL[key], color: CATEGORY_COLOR[key], value: taken.filter((c) => c.category === key).length }))
    .filter((d) => d.key !== 'none' || d.value > 0);
  return (
    <Paper p="lg" sx={card}>
      <Head title="Kursus per kategori" hint={taken.length ? `${taken.length} kursus yang pernah diambil ${team.length > 1 ? `${team.length} bawahan` : team[0].person.name} · klik kategori untuk melihat daftarnya` : 'Kursus yang pernah diambil bawahan menurut kategorinya'} />
      <Box sx={{ margin: 'auto 0' }}>
        <PieChart data={data} unit="kursus" legend="bottom" emptyText="Bawahan Anda belum mengambil kursus" selected={open ? CATEGORY_LABEL[open] : null} onSelect={(d) => setOpen(d.key)} />
      </Box>
      <TeamCategoryModal group={open} team={team} onClose={() => setOpen(null)} />
    </Paper>
  );
}

function CoursesByMonth({ team }) {
  const year = dayjs().year();
  const courses = team.flatMap((m) => m.courses).filter((c) => c.startDate && dayjs(c.startDate).year() === year);
  const months = MONTHS.map((label, i) => ({ label, title: `${label} ${year}`, values: countBy(courses.filter((c) => dayjs(c.startDate).month() === i)) }));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Kursus tim per bulan" hint={`${courses.length} kursus dimulai di ${year}, menurut bulan mulai kelas`} />
      <Box mb="sm">
        <Legend items={GROUPS} />
      </Box>
      <Columns months={months} series={GROUPS} highlight={dayjs().month()} height={170} />
    </Paper>
  );
}

function HoursByMember({ team, color }) {
  const max = Math.max(1, ...team.map((m) => m.lhSeconds || 0));
  return (
    <Paper p="lg" sx={card}>
      <Head title="Jam belajar dan sertifikat" hint={`Jam belajar ${dayjs().year()} dan sertifikat berlaku tiap bawahan`} />
      <Stack spacing="md" sx={{ margin: 'auto 0' }}>
        {team.map((m) => (
          <Box key={m.id}>
            <Group position="apart" noWrap spacing="xs" mb={4}>
              <Text size="sm" weight={600} lineClamp={1}>
                {m.person.name}
              </Text>
              <Text size="sm" weight={700} sx={{ flexShrink: 0 }}>
                {formatLH(m.lhSeconds)}
              </Text>
            </Group>
            <Tooltip withArrow label={`${m.person.name}: ${formatLH(m.lhSeconds)} di ${dayjs().year()}`}>
              <Box sx={{ height: 10, borderRadius: 5, background: '#EEF2F6' }}>
                <Box sx={{ height: '100%', borderRadius: 5, background: color[m.id], width: `${((m.lhSeconds || 0) / max) * 100}%`, minWidth: m.lhSeconds ? 6 : 0 }} />
              </Box>
            </Tooltip>
            <Text size="xs" color="dimmed" mt={4}>
              {m.certificates} sertifikat · {m.completed} kursus selesai
            </Text>
          </Box>
        ))}
      </Stack>
    </Paper>
  );
}

export default function TeamDashboard({ onTab }) {
  const members = useTeamMembers();
  const evals = useTeamEval3();
  const [who, setWho] = useState(null);
  const [training, setTraining] = useState(null);
  const [status, setStatus] = useState(null);
  if (members.isLoading || evals.isLoading) return <PageLoader />;
  const all = members.data || [];
  if (!all.length)
    return (
      <EmptyState icon={<IconUsers size={26} />} title="Belum ada bawahan" body="Data bawahan diatur di TMS." />
    );
  const color = Object.fromEntries(all.map((m, i) => [m.id, PEOPLE[i % PEOPLE.length]]));
  const team = all.filter((m) => !who || m.id === who);
  const rows = (evals.data || []).filter((r) => !who || r.userId === who);
  // Warna dan nama pelatihan dihitung dari seluruh tim supaya tetap sama saat bawahan disaring;
  // pilihannya hanya pelatihan yang diikuti bawahan yang sedang ditampilkan.
  const trainings = trainingsOf(evals.data || []).filter((t) => rows.some((r) => r.classId === t.id));
  const pickWho = (id) => {
    setWho(id);
    if (training && !(evals.data || []).some((r) => r.classId === training && (!id || r.userId === id))) setTraining(null);
  };
  const sum = (k) => team.reduce((s, m) => s + (m[k] || 0), 0);
  const scores = rows.filter((r) => r.status === 'DONE' && r.score != null).map((r) => r.score);
  const todo = rows.filter((r) => ['OPEN', 'LATE'].includes(r.status));
  const late = todo.filter((r) => r.status === 'LATE').length;
  return (
    <Stack spacing="lg">
      <Group position="apart" spacing="sm">
        <Text size="sm" color="dimmed">
          {who ? `Menampilkan perkembangan ${team[0].person.name}` : `Menampilkan perkembangan ${all.length} bawahan`}
        </Text>
        <Group spacing="sm" sx={{ '@media (max-width: 576px)': { width: '100%' } }}>
          <Select
            aria-label="Pilih bawahan"
            placeholder="Semua bawahan"
            clearable
            value={who}
            onChange={pickWho}
            data={all.map((m) => ({ value: m.id, label: m.person.name }))}
            sx={{ width: 240, '@media (max-width: 576px)': { width: '100%' } }}
            withinPortal
          />
          <DataDownload title="Dashboard Tim Saya" note={who ? `Bawahan: ${team[0].person.name}` : `Semua bawahan (${all.length} orang)`} datasets={teamDatasets(team, rows)} />
        </Group>
      </Group>
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Jam belajar tahun ini" value={formatLH(sum('lhSeconds'))} color="blue" icon={<IconClock size={20} />} foot={who ? `Tahun ${dayjs().year()}` : `Rata-rata ${formatLH(sum('lhSeconds') / team.length)} per orang`} />
        <StatCard label="Kursus selesai" value={sum('completed')} color="teal" icon={<IconCircleCheck size={20} />} foot={`${sum('ongoing')} sedang berjalan`} />
        <StatCard label="Nilai Evaluasi Level 3" value={scores.length ? avg(scores) : '-'} color="gray" icon={<IconChartLine size={20} />} foot={scores.length ? `Rata-rata dari ${scores.length} penilaian` : 'Belum ada penilaian'} />
        <StatCard
          label="Penilaian menunggu Anda"
          value={todo.length}
          color={late ? 'red' : 'yellow'}
          icon={late ? <IconAlertTriangle size={20} /> : <IconClipboardCheck size={20} />}
          foot={todo.length ? `${late} terlambat · klik untuk menilai` : 'Semua sudah dinilai'}
          onClick={() => onTab('evaluasi')}
        />
      </SimpleGrid>
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Attention key={status || 'all'} team={team} rows={rows} onTab={onTab} status={status} onClear={() => setStatus(null)} />
        <Eval3Status rows={rows} status={status} onStatus={setStatus} />
      </SimpleGrid>
      <Eval3Trend team={team} rows={rows} color={color} trainings={trainings} training={training} onTraining={setTraining} />
      <SimpleGrid cols={4} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'md', cols: 1 }]}>
        <CoursesByMember team={team} />
        <TeamCategoryPie team={team} />
        <AssignedDonut team={team} />
      </SimpleGrid>
      <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <CoursesByMonth team={team} />
        <HoursByMember team={team} color={color} />
      </SimpleGrid>
      <Text size="xs" color="dimmed">
        Prototype: hubungan atasan dan bawahan adalah data contoh. Di sistem asli diambil dari struktur organisasi.
      </Text>
    </Stack>
  );
}
