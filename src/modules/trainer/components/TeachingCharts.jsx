// Grafik analitik mengajar di Dashboard Panel Trainer (catatan user 2026-12-22).
import { useState } from 'react';
import { Anchor, Badge, Box, Button, Group, Modal, Pagination, SegmentedControl, Select, Table, Text, TextInput, Tooltip, UnstyledButton } from '@mantine/core';
import { IconArrowLeft, IconChartBar, IconChevronRight, IconSearch } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useNavigate } from 'react-router-dom';
import { useMyTeachingAnalytics } from '@/data/hooks';
import { formatDateRange, formatMinutes } from '@/data/format';
import { PieChart } from '@/components/charts';
import DataDownload, { col } from '@/components/DataDownload';
import { EmptyState, Surface } from '@/components/ui';

const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const num = (v) => v.toLocaleString('id-ID', { maximumFractionDigits: 1 });
const MEASURES = {
  minutes: { label: 'Jam', short: (v) => num(v / 60), full: formatMinutes },
  classes: { label: 'Kelas', short: num, full: (v) => `${num(v)} kelas` },
  participants: { label: 'Peserta', short: num, full: (v) => `${num(v)} peserta` },
};
const SERIES = [
  { key: 'done', label: 'Sudah selesai', color: '#0B5FA5' },
  { key: 'planned', label: 'Berjalan atau terjadwal', color: '#5AA5E8' },
];
// [status, label, warna grafik, warna label]
const LEARNERS = [
  ['COMPLETED', 'Selesai', '#0CA678', 'teal'],
  ['ONGOING', 'Sedang belajar', '#1C7ED6', 'blue'],
  ['NOT_STARTED', 'Belum mulai', '#ADB5BD', 'gray'],
  ['PENDING_APPROVAL', 'Menunggu persetujuan', '#F59F00', 'yellow'],
];
const PLOT = 150;
const grid = (columns) => ({ display: 'grid', gridTemplateColumns: columns, gap: 20, marginBottom: 20, '@media (max-width: 1180px)': { gridTemplateColumns: 'minmax(0, 1fr)' } });

function Card({ title, desc, right, children }) {
  return (
    <Surface>
      <Group position="apart" align="flex-start" noWrap mb="md">
        <Box sx={{ minWidth: 0 }}>
          <Text weight={700}>{title}</Text>
          <Text size="xs" color="dimmed">
            {desc}
          </Text>
        </Box>
        {right}
      </Group>
      {children}
    </Surface>
  );
}

// Batang tegak bertumpuk. rows: [{ key, label, name, done, planned }]; onPick membuat batang bisa diklik.
function Columns({ rows, measure, selected, onPick }) {
  const m = MEASURES[measure];
  const total = (r) => r.done[measure] + r.planned[measure];
  const max = Math.max(1, ...rows.map(total));
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'stretch', minWidth: rows.length * 24 }}>
        {rows.map((r) => {
          const parts = SERIES.filter((s) => r[s.key][measure] > 0);
          const on = selected === r.key;
          const text = parts.length ? parts.map((s) => `${s.label}: ${m.full(r[s.key][measure])}`).join(' · ') : 'Tidak ada kelas';
          return (
            <Tooltip key={r.key} withArrow withinPortal multiline label={`${r.name}. ${text}`} events={{ hover: true, focus: true, touch: true }}>
              <UnstyledButton
                component={onPick ? 'button' : 'div'}
                role={onPick ? undefined : 'img'}
                aria-pressed={onPick ? on : undefined}
                aria-label={`${r.name}: ${text}`}
                onClick={onPick ? () => onPick(r.key) : undefined}
                sx={{ flex: 1, minWidth: 24, padding: '4px 0', textAlign: 'center', borderRadius: 8, cursor: onPick ? 'pointer' : 'default', background: on ? '#E7F1FA' : 'transparent', '&:hover': { background: on ? '#E7F1FA' : '#F2F4F7' } }}
              >
                <Box sx={{ height: PLOT + 20, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 2, borderBottom: '1px solid #D0D5DD' }}>
                  {total(r) > 0 && (
                    <Text size="xs" weight={600} sx={{ lineHeight: 1.3 }}>
                      {m.short(total(r))}
                    </Text>
                  )}
                  {[...parts].reverse().map((s, i) => (
                    <Box key={s.key} sx={{ width: '60%', maxWidth: 32, height: Math.max(3, (r[s.key][measure] / max) * PLOT), background: s.color, borderRadius: i ? 0 : '4px 4px 0 0' }} />
                  ))}
                </Box>
                <Text size="xs" mt={6} color={on ? undefined : 'dimmed'} weight={on ? 700 : 400}>
                  {r.label}
                </Text>
              </UnstyledButton>
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );
}

const Legend = () => (
  <Group spacing="md" mt="sm">
    {SERIES.map((s) => (
      <Group key={s.key} spacing={6} noWrap>
        <Box sx={{ width: 10, height: 10, borderRadius: 3, background: s.color }} />
        <Text size="xs" color="dimmed">
          {s.label}
        </Text>
      </Group>
    ))}
  </Group>
);

// rows: [{ key, label, value, text, note }]; onOpen membuat tiap baris bisa diklik.
function HBars({ rows, max, onOpen }) {
  const top = max || Math.max(1, ...rows.map((r) => r.value));
  return (
    <Box sx={{ display: 'grid', gap: onOpen ? 4 : 14, margin: onOpen ? '0 -8px' : 0 }}>
      {rows.map((r) => (
        <Box
          key={r.key}
          {...(onOpen ? { component: UnstyledButton, onClick: () => onOpen(r.key), 'aria-label': `${r.label}: ${r.text}, ${r.note}. Lihat daftar kelas` } : {})}
          sx={onOpen ? { display: 'block', width: '100%', padding: '6px 8px', borderRadius: 8, '&:hover': { background: '#F2F4F7' } } : undefined}
        >
          <Group position="apart" noWrap spacing="sm" mb={4}>
            <Text size="sm" lineClamp={1}>
              {r.label}
            </Text>
            <Text size="sm" weight={700} sx={{ whiteSpace: 'nowrap' }}>
              {r.text}
            </Text>
          </Group>
          <Box sx={{ height: 10, background: '#F1F3F5', borderRadius: 5, overflow: 'hidden' }}>
            <Box sx={{ width: `${(r.value / top) * 100}%`, minWidth: r.value ? 4 : 0, height: '100%', background: SERIES[0].color, borderRadius: '0 4px 4px 0' }} />
          </Box>
          <Group position="apart" noWrap spacing="sm" mt={2}>
            <Text size="xs" color="dimmed" lineClamp={1}>
              {r.note}
            </Text>
            {onOpen && (
              <Group spacing={2} noWrap sx={{ color: '#0B5FA5', flexShrink: 0 }}>
                <Text size="xs" weight={600}>
                  Lihat kelas
                </Text>
                <IconChevronRight size={14} />
              </Group>
            )}
          </Group>
        </Box>
      ))}
    </Box>
  );
}

// Kelas di balik jam satu keahlian: nama, waktu, dan lamanya. Di layar kecil waktu dan
// lamanya pindah ke bawah nama kelas supaya tidak perlu digeser ke samping.
const PEOPLE_PER_PAGE = 10;
const SMALL = '@media (max-width: 700px)';
const WIDE = '@media (min-width: 701px)';
function SkillClasses({ rows, onOpen, onDetail }) {
  const minutes = rows.reduce((n, k) => n + k.minutes, 0);
  return (
    <>
      <Text size="sm" color="dimmed" mb="sm">
        {rows.length} kelas yang sudah selesai, total {formatMinutes(minutes)}. Terbaru di atas.
      </Text>
      <Box sx={{ overflowX: 'auto' }}>
        <Table verticalSpacing={10} horizontalSpacing={12} sx={{ '& tbody tr td:not(#x)': { minWidth: '0 !important' }, [WIDE]: { '& tbody tr td:first-of-type:not(#x)': { minWidth: '220px !important' } }, [SMALL]: { '& .wide': { display: 'none' }, '& tbody tr td:first-of-type:not(#x)': { width: 'auto !important' } } }}>
          <thead>
            <tr>
              <th>Kelas</th>
              <th className="wide">Waktu</th>
              <th className="wide">Lama mengajar</th>
              <th className="wide">Peserta</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((k) => (
              <tr key={k.id}>
                <td>
                  <Text size="sm" weight={600} lineClamp={2}>
                    {k.courseTitle}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={1}>
                    {k.name}
                    {k.past && ' · Riwayat sebelumnya'}
                  </Text>
                  <Text size="xs" mt={4} sx={{ [WIDE]: { display: 'none' } }}>
                    {formatDateRange(k.startDate, k.endDate)}
                    <br />
                    {formatMinutes(k.minutes)} · {num(k.participants)} peserta
                  </Text>
                </td>
                <td className="wide">
                  <Text size="sm" sx={{ whiteSpace: 'nowrap' }}>
                    {formatDateRange(k.startDate, k.endDate)}
                  </Text>
                </td>
                <td className="wide">
                  <Text size="sm" sx={{ whiteSpace: 'nowrap' }}>
                    {formatMinutes(k.minutes)}
                  </Text>
                </td>
                <td className="wide">
                  <Text size="sm">{num(k.participants)}</Text>
                </td>
                <td>
                  {k.past ? (
                    <Button size="xs" variant="light" aria-label={`Lihat detail ${k.courseTitle}, ${k.name}`} onClick={() => onDetail(k)}>
                      Lihat detail
                    </Button>
                  ) : (
                    <Button size="xs" variant="light" aria-label={`Buka kelas ${k.courseTitle}, ${k.name}`} onClick={() => onOpen(k)}>
                      Buka kelas
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Box>
    </>
  );
}

// Detail kelas riwayat (sebelum dicatat di LMS ini): tidak punya halaman kelas sendiri.
function PastClass({ row: k, onBack }) {
  const [page, setPage] = useState(1);
  const facts = [
    ['Waktu', formatDateRange(k.startDate, k.endDate)],
    ['Lama mengajar', formatMinutes(k.minutes)],
    ['Peserta', `${num(k.participants)} orang, ${num(k.people.filter((p) => p.completed).length)} selesai`],
    ['Keahlian', k.category],
  ];
  return (
    <>
      <Button variant="subtle" size="xs" compact leftIcon={<IconArrowLeft size={14} />} onClick={onBack} mb="sm">
        Kembali ke daftar kelas
      </Button>
      <Text size="sm" color="dimmed">
        {k.name}. Catatan dari sebelum LMS ini, jadi tidak ada forum dan berkas materinya.
      </Text>
      <Box my="md" sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 12, [SMALL]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' } }}>
        {facts.map(([label, value]) => (
          <Box key={label}>
            <Text size="xs" color="dimmed">
              {label}
            </Text>
            <Text size="sm" weight={600}>
              {value}
            </Text>
          </Box>
        ))}
      </Box>
      <Text weight={700} size="sm" mb={4}>
        Materi yang diajarkan
      </Text>
      {k.chapters.map((c, i) => (
        <Group key={c.id} position="apart" noWrap py={8} sx={{ borderBottom: '1px solid #EEF1F5' }}>
          <Text size="sm">
            {i + 1}. {c.title}
          </Text>
          <Text size="sm" color="dimmed" sx={{ whiteSpace: 'nowrap' }}>
            {formatMinutes(c.minutes)}
          </Text>
        </Group>
      ))}
      <Text weight={700} size="sm" mt="lg" mb={4}>
        Daftar peserta
      </Text>
      {k.people.slice((page - 1) * PEOPLE_PER_PAGE, page * PEOPLE_PER_PAGE).map((p) => (
        <Group key={p.id} position="apart" noWrap py={8} sx={{ borderBottom: '1px solid #EEF1F5' }}>
          <Box sx={{ minWidth: 0 }}>
            <Text size="sm" weight={600} lineClamp={1}>
              {p.name}
            </Text>
            <Text size="xs" color="dimmed" lineClamp={1}>
              {p.nipp} · {p.entity}
            </Text>
          </Box>
          <Badge variant="light" color={p.completed ? 'teal' : 'gray'} sx={{ textTransform: 'none', flexShrink: 0 }}>
            {p.completed ? 'Selesai' : 'Tidak selesai'}
          </Badge>
        </Group>
      ))}
      {k.people.length > PEOPLE_PER_PAGE && <Pagination mt="md" size="sm" position="right" page={page} onChange={setPage} total={Math.ceil(k.people.length / PEOPLE_PER_PAGE)} />}
    </>
  );
}

const withCount = (x) => ({ value: x.value, label: `${x.label} (${num(x.count)})` });

// Peserta di balik donat Status belajar: saring per status, per kelas, dan cari nama.
function LearnerList({ rows, status, onStatus, onOpen }) {
  const [classId, setClassId] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const term = search.trim().toLowerCase();
  const inStatus = rows.filter((p) => status === 'all' || p.step === status);
  const classes = [...new Map(inStatus.map((p) => [p.classId, p])).values()].map((p) => ({ value: p.classId, label: `${p.courseTitle} · ${p.className}`, count: inStatus.filter((x) => x.classId === p.classId).length })).sort((a, b) => b.count - a.count);
  const shown = inStatus.filter((p) => (classId === 'all' || p.classId === classId) && (!term || `${p.name} ${p.nipp}`.toLowerCase().includes(term)));
  const pages = Math.ceil(shown.length / PEOPLE_PER_PAGE);
  const pickStatus = (v) => {
    // Kelas yang tidak punya peserta berstatus itu dilepas supaya daftarnya tidak kosong.
    if (!rows.some((p) => p.classId === classId && (v === 'all' || p.step === v))) setClassId('all');
    onStatus(v);
    setPage(1);
  };
  return (
    <>
      <Box mb="sm" sx={{ display: 'grid', gridTemplateColumns: '250px minmax(0, 1fr) 220px', gap: 12, [SMALL]: { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
        <Select
          label="Status"
          value={status}
          onChange={pickStatus}
          data={[{ value: 'all', label: 'Semua status', count: rows.length }, ...LEARNERS.map(([value, label]) => ({ value, label, count: rows.filter((p) => p.step === value).length })).filter((x) => x.count || x.value === status)].map(withCount)}
          withinPortal
        />
        <Select
          label="Kelas"
          value={classId}
          onChange={(v) => {
            setClassId(v);
            setPage(1);
          }}
          data={[{ value: 'all', label: 'Semua kelas', count: inStatus.length }, ...classes].map(withCount)}
          styles={{ item: { whiteSpace: 'normal' } }}
          withinPortal
        />
        <TextInput
          label="Cari peserta"
          placeholder="Nama atau NIPP"
          icon={<IconSearch size={16} />}
          value={search}
          onChange={(e) => {
            setSearch(e.currentTarget.value);
            setPage(1);
          }}
        />
      </Box>
      {shown.length === 0 ? (
        <Text size="sm" color="dimmed" align="center" py="lg">
          Tidak ada peserta yang cocok.
        </Text>
      ) : (
        <Table verticalSpacing={8} horizontalSpacing={12} sx={{ '& tbody tr td:not(#x)': { minWidth: '0 !important' }, '& tbody tr td:first-of-type:not(#x)': { width: 'auto !important' }, [SMALL]: { '& .wide': { display: 'none' } } }}>
          <thead>
            <tr>
              <th>Peserta</th>
              <th className="wide">Kelas</th>
              <th className="wide">Progres</th>
              <th>Status</th>
              <th className="wide">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {shown.slice((page - 1) * PEOPLE_PER_PAGE, page * PEOPLE_PER_PAGE).map((p) => {
              const [, label, , color] = LEARNERS.find(([key]) => key === p.step) || [null, p.step, null, 'gray'];
              const open = { onClick: () => onOpen(p), 'aria-label': `Buka kelas ${p.courseTitle}, ${p.className}` };
              return (
                <tr key={`${p.classId}-${p.id}`}>
                  <td>
                    <Text size="sm" weight={600} lineClamp={1}>
                      {p.name}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {p.nipp} · {p.entity}
                    </Text>
                    <Box mt={4} sx={{ [WIDE]: { display: 'none' } }}>
                      <Anchor component="button" size="xs" align="left" {...open}>
                        {p.courseTitle} · {p.className}
                      </Anchor>
                      <Text size="xs">Progres {p.progress}%</Text>
                    </Box>
                  </td>
                  <td className="wide">
                    <Text size="sm" lineClamp={1}>
                      {p.courseTitle}
                    </Text>
                    <Text size="xs" color="dimmed" lineClamp={1}>
                      {p.className}
                    </Text>
                  </td>
                  <td className="wide">
                    <Text size="sm">{p.progress}%</Text>
                  </td>
                  <td>
                    <Badge variant="light" color={color} sx={{ textTransform: 'none' }}>
                      {label}
                    </Badge>
                  </td>
                  <td className="wide">
                    <Button size="xs" variant="light" {...open}>
                      Buka kelas
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
      <Group position="apart" mt="md">
        <Text size="xs" color="dimmed">
          {num(shown.length)} peserta
        </Text>
        {pages > 1 && <Pagination size="sm" page={page} onChange={setPage} total={pages} />}
      </Group>
    </>
  );
}

const TOP = 5;
const timeColumns = (first) => [
  ...first,
  ...SERIES.flatMap((s) => [
    col(`Jam mengajar, ${s.label.toLowerCase()}`, (r) => Math.round((r[s.key].minutes / 60) * 10) / 10),
    col(`Jumlah kelas, ${s.label.toLowerCase()}`, (r) => r[s.key].classes),
    col(`Peserta, ${s.label.toLowerCase()}`, (r) => r[s.key].participants),
  ]),
];

export default function TeachingCharts({ trainer: t }) {
  const navigate = useNavigate();
  const { data } = useMyTeachingAnalytics();
  const [measure, setMeasure] = useState('minutes');
  const [year, setYear] = useState(dayjs().year());
  const [skill, setSkill] = useState(null);
  const [past, setPast] = useState(null);
  const [status, setStatus] = useState(null); // status peserta yang dibuka; 'all' = semua
  const closeSkill = () => {
    setSkill(null);
    setPast(null);
  };
  if (!data) return null;
  const learners = LEARNERS.map(([key, label, color]) => ({ key, label, color, value: data.learners.filter((p) => p.step === key).length }));
  const rated = t.classes.filter((k) => k.rating).sort((a, b) => b.rating - a.rating);
  if (data.empty && !learners.some((l) => l.value))
    return (
      <Surface mb="lg">
        <EmptyState icon={<IconChartBar size={28} />} title="Belum ada data mengajar" body="Grafik muncul setelah Anda ditugaskan ke kelas." />
      </Surface>
    );
  const skills = t.skills.filter((s) => s.minutes > 0);
  const current = data.years.find((y) => y.year === year) || data.years[0];
  const months = current.months.map((m, i) => ({ ...m, key: i, label: MONTHS[i].slice(0, 3), name: `${MONTHS[i]} ${current.year}` }));
  const notes = [
    'Kelas dihitung pada bulan selesainya.',
    data.earlier > 0 && `Termasuk ${data.earlier} kelas dari riwayat sebelumnya, yang tidak ada di Jadwal Mengajar.`,
    data.undated > 0 && `${data.undated} kelas tanpa tanggal selesai tidak masuk grafik waktu.`,
    data.notReady > 0 && `${data.notReady} kelas yang sudah lewat tidak dihitung karena materinya belum siap.`,
  ].filter(Boolean);
  const datasets = [
    { key: 'years', label: 'Per tahun', columns: timeColumns([col('Tahun', 'year')]), rows: data.years },
    { key: 'months', label: `Per bulan ${current.year}`, columns: timeColumns([col('Bulan', 'name')]), rows: months },
    { key: 'skills', label: 'Jam per keahlian', columns: [col('Keahlian', 'category'), col('Jam mengajar', (r) => Math.round((r.minutes / 60) * 10) / 10), col('Jumlah kelas', 'classes')], rows: t.skills },
    { key: 'skillClasses', label: 'Kelas per keahlian', columns: [col('Keahlian', 'category'), col('Kursus', 'courseTitle'), col('Kelas', 'name'), col('Mulai', 'startDate'), col('Selesai', 'endDate'), col('Jam mengajar', (r) => Math.round((r.minutes / 60) * 10) / 10), col('Peserta', 'participants')], rows: skills.flatMap((s) => data.skillClasses[s.category].map((k) => ({ ...k, category: s.category }))) },
    { key: 'learners', label: 'Status belajar peserta', columns: [col('Status', 'label'), col('Peserta', 'value')], rows: learners },
    { key: 'people', label: 'Daftar peserta', columns: [col('Nama', 'name'), col('NIPP', 'nipp'), col('Entitas', 'entity'), col('Kursus', 'courseTitle'), col('Kelas', 'className'), col('Progres (%)', 'progress'), col('Status', (p) => LEARNERS.find(([key]) => key === p.step)?.[1] || p.step)], rows: data.learners },
    { key: 'ratings', label: 'Nilai per kelas', columns: [col('Kursus', 'courseTitle'), col('Kelas', 'name'), col('Nilai', 'rating')], rows: rated },
  ];
  return (
    <>
      <Modal opened={!!skill} onClose={closeSkill} title={<Text weight={700}>{past?.courseTitle || skill}</Text>} size={820} centered styles={{ modal: { maxWidth: '100%', minWidth: 0 } }}>
        {past ? (
          <PastClass row={past} onBack={() => setPast(null)} />
        ) : (
          skill && <SkillClasses rows={data.skillClasses[skill] || []} onOpen={(k) => navigate(`/trainer/kelas/${k.id}`)} onDetail={setPast} />
        )}
      </Modal>
      {/* Tidak di tengah layar: tinggi daftarnya berubah saat disaring, combo box-nya tidak boleh ikut bergeser. */}
      <Modal opened={!!status} onClose={() => setStatus(null)} title={<Text weight={700}>Status belajar peserta</Text>} size={940} styles={{ modal: { maxWidth: '100%', minWidth: 0 } }}>
        {status && <LearnerList rows={data.learners} status={status} onStatus={setStatus} onOpen={(p) => navigate(`/trainer/kelas/${p.classId}?tab=peserta`)} />}
      </Modal>
      <Group position="apart" mb="sm" spacing="sm">
        <Box sx={{ flex: '1 1 300px', minWidth: 0 }}>
          <Text weight={700} size="lg">
            Analitik mengajar
          </Text>
          <Text size="xs" color="dimmed">
            {notes.join(' ')}
          </Text>
        </Box>
        <Group spacing="sm">
          <SegmentedControl aria-label="Data yang ditampilkan" size="sm" value={measure} onChange={setMeasure} data={Object.entries(MEASURES).map(([value, x]) => ({ value, label: x.label }))} />
          <DataDownload title="Analitik mengajar" note={t.name} datasets={datasets} />
        </Group>
      </Group>
      <Box sx={grid('minmax(0, 2fr) minmax(0, 3fr)')}>
        <Card title="Mengajar per tahun" desc="Klik satu tahun untuk melihat bulannya.">
          <Columns rows={data.years.map((y) => ({ ...y, key: y.year, label: y.year, name: `Tahun ${y.year}` }))} measure={measure} selected={current.year} onPick={setYear} />
          <Legend />
        </Card>
        <Card title={`Mengajar per bulan di ${current.year}`} desc={`${MEASURES[measure].full(current.done[measure])} sudah selesai${current.planned[measure] ? `, ${MEASURES[measure].full(current.planned[measure])} berjalan atau terjadwal` : ''}.`}>
          <Columns rows={months} measure={measure} />
          <Legend />
        </Card>
      </Box>
      <Box sx={grid(rated.length > 1 ? 'repeat(3, minmax(0, 1fr))' : 'repeat(2, minmax(0, 1fr))')}>
        <Card
          title="Jam mengajar per keahlian"
          desc="Klik satu keahlian untuk melihat kelasnya. Satu kelas bisa masuk ke beberapa keahlian."
          right={
            <Anchor size="sm" component="button" sx={{ whiteSpace: 'nowrap' }} onClick={() => navigate('/trainer/profil#keahlian')}>
              Lihat profil
            </Anchor>
          }
        >
          {skills.length ? (
            <HBars onOpen={setSkill} rows={skills.slice(0, TOP).map((s) => ({ key: s.category, label: s.category, value: s.minutes, text: formatMinutes(s.minutes), note: `${s.classes} kelas` }))} />
          ) : (
            <Text size="sm" color="dimmed">
              Belum ada kelas yang selesai.
            </Text>
          )}
        </Card>
        <Card
          title="Status belajar peserta"
          desc="Klik satu status untuk melihat pesertanya. Tanpa kelas yang dibatalkan atau dihentikan."
          right={
            data.learners.length > 0 && (
              <Anchor size="sm" component="button" sx={{ whiteSpace: 'nowrap' }} onClick={() => setStatus('all')}>
                Lihat peserta
              </Anchor>
            )
          }
        >
          <PieChart donut selected={null} onSelect={(s) => setStatus(s.key)} data={learners} centerLabel="peserta" format={num} legend={rated.length > 1 ? 'bottom' : 'right'} emptyText="Belum ada peserta di kelas Anda." />
        </Card>
        {rated.length > 1 && (
          <Card title="Nilai Anda per kelas" desc="Rata-rata nilai peserta untuk trainer, skala 5.">
            <HBars max={5} rows={rated.slice(0, TOP).map((k) => ({ key: k.id, label: k.courseTitle, value: k.rating, text: num(k.rating), note: k.name }))} />
          </Card>
        )}
      </Box>
    </>
  );
}
