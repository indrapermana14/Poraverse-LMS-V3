// Dashboard Subcon (fitur v1 "Analisis Pengadaan & Pemasukan Subcon" dan "Kursus Diajukan",
// dibangun ulang 2026-12-09). Satu filter periode (tahun dan rentang bulan) berlaku untuk
// semua kartu, grafik, corong, dan tabel. Aturan pemasukan ada di classIncome (subconDashApi).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import dayjs from 'dayjs';
import { Alert, Anchor, Badge, Box, Button, Group, ScrollArea, Select, SimpleGrid, Table, Text } from '@mantine/core';
import { IconCalendarEvent, IconCash, IconChartBar, IconClockHour4, IconCircleX, IconInfoCircle, IconRefresh, IconSchool, IconUsers } from '@tabler/icons-react';
import { useSubconDashboard } from '@/data/subconDashHooks';
import { INCOME_BUCKET, MONTH_NAMES } from '@/data/subconDashApi';
import { formatDate } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, StatCard, Surface } from '@/components/ui';
import { LineChart, PieChart } from '@/components/charts';
import DataDownload, { col } from '@/components/DataDownload';
import ReportTable from '@/modules/downloads/ReportTable';
import { MoneyBars, RequestFunnel, Section, num, rp, shortRp } from './subconDashBits';

const MONTH_OPTIONS = MONTH_NAMES.map((label, i) => ({ value: String(i + 1), label }));
const defaults = () => ({ year: String(dayjs().year()), monthFrom: '1', monthTo: '12' });
const grid2 = (left = 1.6) => ({ display: 'grid', gridTemplateColumns: `minmax(0, ${left}fr) minmax(0, 1fr)`, gap: 20, marginBottom: 20, '@media (max-width: 1200px)': { gridTemplateColumns: 'minmax(0,1fr)' } });
const priceText = (r) => `${rp(r.unit)}${r.lumpsum ? ' (lumpsum)' : ' / peserta'}${r.estimated ? ', perkiraan' : ''}`;
const REQUEST_ROWS = 6;

function FilterBar({ f, set, reset, years, dirty }) {
  return (
    <Surface p="md" mb="lg">
      <Group spacing="md" align="flex-end">
        <Select label="Tahun" aria-label="Tahun" data={years.map((y) => ({ value: String(y), label: String(y) }))} value={f.year} onChange={(v) => v && set({ year: v })} sx={{ width: 120 }} />
        <Select
          label="Dari bulan"
          data={MONTH_OPTIONS}
          value={f.monthFrom}
          // Bulan awal melewati bulan akhir: bulan akhir ikut digeser supaya rentang tetap sah.
          onChange={(v) => v && set({ monthFrom: v, monthTo: Number(v) > Number(f.monthTo) ? v : f.monthTo })}
          sx={{ width: 170 }}
        />
        <Select label="Sampai bulan" data={MONTH_OPTIONS} value={f.monthTo} onChange={(v) => v && set({ monthTo: v, monthFrom: Number(v) < Number(f.monthFrom) ? v : f.monthFrom })} sx={{ width: 170 }} />
        {dirty && (
          <Button variant="subtle" leftIcon={<IconRefresh size={16} />} onClick={reset}>
            Kembalikan ke tahun ini
          </Button>
        )}
      </Group>
      <Text size="xs" color="dimmed" mt={8}>
        Kelas dihitung menurut bulan mulainya; pengajuan menurut tanggal dibuat.
      </Text>
    </Surface>
  );
}

function RequestTable({ rows, outside }) {
  if (!rows.length) {
    return (
      <Text size="sm" color="dimmed">
        Belum ada pengajuan yang dibuat pada periode ini. Pengajuan kursus baru atau kelas baru yang Anda buat di menu Portofolio akan tampil di sini beserta statusnya.
        {outside > 0 ? ` Ada ${num(outside)} pengajuan di luar periode ini.` : ''}
      </Text>
    );
  }
  return (
    <>
      <ScrollArea>
        <Table verticalSpacing={10} horizontalSpacing="xs" fontSize="sm" sx={{ minWidth: 560 }}>
          <thead>
            <tr>
              <th>Pengajuan</th>
              <th>Dibuat</th>
              <th>Status</th>
              <th>Menunggu siapa</th>
            </tr>
          </thead>
          <tbody>
            {rows.slice(0, REQUEST_ROWS).map((r) => (
              <tr key={r.id}>
                <td>
                  <Anchor component={Link} to={r.link} size="sm" weight={600} lineClamp={2}>
                    {r.title}
                  </Anchor>
                  <Text size="xs" color="dimmed">
                    {r.kindLabel} · {num(r.classCount)} kelas
                  </Text>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>{r.date ? formatDate(r.date) : '-'}</td>
                <td>
                  <Badge color={r.stageColor} variant="light" radius="sm">
                    {r.stageLabel}
                  </Badge>
                </td>
                <td>
                  <Text size="sm" weight={600}>
                    {r.waiting}
                  </Text>
                  <Text size="xs" color="dimmed" lineClamp={2}>
                    {r.next}
                  </Text>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      {(rows.length > REQUEST_ROWS || outside > 0) && (
        <Text size="xs" color="dimmed" mt="sm">
          {rows.length > REQUEST_ROWS ? `Menampilkan ${REQUEST_ROWS} pengajuan terbaru dari ${num(rows.length)}. ` : ''}
          {outside > 0 ? `${num(outside)} pengajuan lain dibuat di luar periode ini. ` : ''}
        </Text>
      )}
    </>
  );
}

export default function SubconDashboard() {
  const [f, setF] = useState(defaults);
  const set = (patch) => setF((x) => ({ ...x, ...patch }));
  const filters = { year: Number(f.year), monthFrom: Number(f.monthFrom), monthTo: Number(f.monthTo) };
  const { data, isLoading, isFetching, error } = useSubconDashboard(filters);

  if (error) return <EmptyState icon={<IconChartBar size={28} />} title="Dashboard belum bisa dibuka" body={error.userMessage || 'Coba muat ulang halaman.'} />;
  if (isLoading || !data) return <PageLoader />;

  const k = data.kpi;
  const d0 = defaults();
  const dirty = f.year !== d0.year || f.monthFrom !== d0.monthFrom || f.monthTo !== d0.monthTo;
  const period = `${MONTH_NAMES[filters.monthFrom - 1]}${filters.monthFrom === filters.monthTo ? '' : ` – ${MONTH_NAMES[filters.monthTo - 1]}`} ${f.year}`;
  const nothing = !data.classes.length && !data.requests.length;
  const anyIncome = data.byMonth.some((m) => m.earned || m.waiting || m.cancelled);

  const classCols = [
    {
      key: 'courseTitle',
      label: 'Kursus dan kelas',
      value: (r) => `${r.courseTitle} — ${r.className}${r.sample ? ' (contoh)' : ''}`,
      render: (r) => (
        <Box sx={{ minWidth: 220 }}>
          <Group spacing={6} noWrap>
            <Text size="sm" weight={600} lineClamp={1}>
              {r.courseTitle}
            </Text>
            {r.sample && (
              <Badge size="xs" color="gray" variant="outline" radius="sm" sx={{ flexShrink: 0 }}>
                contoh
              </Badge>
            )}
          </Group>
          <Text size="xs" color="dimmed" lineClamp={1}>
            {r.className}
          </Text>
        </Box>
      ),
    },
    { key: 'startDate', label: 'Mulai', value: (r) => formatDate(r.startDate) },
    { key: 'participants', label: 'Peserta', align: 'right', value: (r) => num(r.participants) },
    { key: 'unit', label: 'Harga Subcon', value: priceText },
    { key: 'amount', label: 'Pemasukan', align: 'right', value: (r) => rp(r.amount), render: (r) => <b>{rp(r.amount)}</b> },
    {
      key: 'bucket',
      label: 'Status',
      value: (r) => r.bucketLabel,
      render: (r) => (
        <Badge color={INCOME_BUCKET[r.bucket].color} variant="light" radius="sm">
          {r.bucketLabel}
        </Badge>
      ),
    },
    { key: 'methodLabel', label: 'Metode kelas', defaultHidden: true },
    { key: 'paymentLabel', label: 'Metode pembayaran', defaultHidden: true },
  ];

  const datasets = [
    {
      key: 'ringkasan',
      label: 'Ringkasan pemasukan',
      columns: [col('Keterangan', 'label'), col('Nilai', 'value')],
      rows: [
        { label: 'Pemasukan dari kelas berjalan atau selesai', value: rp(k.earned) },
        { label: 'Pemasukan menunggu (kelas belum berjalan)', value: rp(k.waiting) },
        { label: 'Pemasukan batal (kelas batal)', value: rp(k.cancelled) },
        { label: 'Jumlah kelas', value: k.classes },
        { label: 'Jumlah peserta kelas berjalan atau selesai', value: k.participants },
      ],
    },
    { key: 'bulan', label: 'Pemasukan per bulan', columns: [col('Bulan', 'name'), col('Kelas', 'classes'), col('Berjalan atau selesai (Rp)', 'earned'), col('Menunggu (Rp)', 'waiting'), col('Batal (Rp)', 'cancelled')], rows: anyIncome ? data.byMonth : [] },
    { key: 'bayar', label: 'Pemasukan per metode pembayaran', columns: [col('Metode pembayaran', 'label'), col('Kelas', 'classes'), col('Peserta', 'participants'), col('Pemasukan (Rp)', 'value')], rows: data.byPayment },
    { key: 'metode', label: 'Pemasukan per metode kelas', columns: [col('Metode kelas', 'label'), col('Kelas', 'classes'), col('Peserta', 'participants'), col('Pemasukan (Rp)', 'value')], rows: data.byMethod },
    { key: 'kursus', label: 'Kursus dengan pemasukan terbesar', columns: [col('Kursus', 'label'), col('Kelas', 'classes'), col('Pemasukan (Rp)', 'value')], rows: data.topCourses },
    {
      key: 'kelas',
      label: 'Rincian kelas',
      columns: [col('Kursus', 'courseTitle'), col('Kelas', 'className'), col('Data contoh', (r) => (r.sample ? 'Ya' : 'Tidak')), col('Mulai', 'startDate'), col('Metode kelas', 'methodLabel'), col('Metode pembayaran', 'paymentLabel'), col('Peserta', 'participants'), col('Harga Subcon', priceText), col('Pemasukan (Rp)', 'amount'), col('Status', 'bucketLabel')],
      rows: data.classes,
    },
    { key: 'pengadaan', label: 'Pengadaan per tahap', columns: [col('Tahap', 'label'), col('Pengajuan', 'value')], rows: data.requests.length ? [...data.funnel, ...data.outcomes] : [] },
    { key: 'pengajuan', label: 'Kursus Diajukan', columns: [col('Pengajuan', 'title'), col('Jenis', 'kindLabel'), col('Kelas', 'classCount'), col('Dibuat', 'date'), col('Status', 'stageLabel'), col('Menunggu siapa', 'waiting'), col('Langkah berikutnya', 'next')], rows: data.requests },
  ];

  const inset = data.byMonth.length <= 3 ? 90 : 0;
  const sent = data.funnel[0].value;

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Pemasukan dan pengajuan ${data.subcon.name}`} actions={<DataDownload title={`Dashboard Subcon ${data.subcon.name}`} note={`Periode ${period}`} datasets={datasets} />} />
      <FilterBar f={f} set={set} reset={() => setF(defaults())} years={data.years} dirty={dirty} />

      {(data.hasSample || data.hasEstimate) && (
        <Alert color="blue" radius="md" mb="lg" icon={<IconInfoCircle size={18} />}>
          Prototype: {data.hasSample ? 'baris bertanda "contoh" adalah riwayat kelas contoh supaya grafik terisi. ' : ''}
          {data.hasEstimate ? 'Harga Subcon bertanda "perkiraan" belum diisi di data kelas, jadi diperkirakan 70% dari harga katalog. ' : ''}
          Di produk, angkanya diambil dari data kelas dan pembayaran yang sebenarnya.
        </Alert>
      )}

      {nothing ? (
        <EmptyState
          icon={<IconChartBar size={28} />}
          title={`Belum ada data pada ${period}`}
          body="Dashboard ini menampilkan pemasukan dari kelas yang materinya Anda susun, serta status pengajuan kursus dan kelas Anda. Pilih periode lain, atau tunggu sampai ada kelas terbit atau pengajuan baru."
          action={
            dirty ? (
              <Button variant="default" onClick={() => setF(defaults())}>
                Kembalikan ke tahun ini
              </Button>
            ) : (
              <Button component={Link} to="/subcon/portofolio?tab=pengajuan">
                Buka Portofolio
              </Button>
            )
          }
        />
      ) : (
        <Box sx={{ opacity: isFetching ? 0.6 : 1, transition: 'opacity 150ms' }}>
          <SimpleGrid cols={5} spacing="md" mb="lg" breakpoints={[{ maxWidth: 1500, cols: 3 }, { maxWidth: 'sm', cols: 1 }]}>
            <StatCard label="Pemasukan" value={shortRp(k.earned)} foot={`${rp(k.earned)} · ${num(k.earnedClasses)} kelas berjalan atau selesai`} color="teal" icon={<IconCash size={20} />} />
            <StatCard label="Pemasukan menunggu" value={shortRp(k.waiting)} foot={`${num(k.waitingClasses)} kelas belum berjalan`} color="yellow" icon={<IconClockHour4 size={20} />} />
            <StatCard label="Pemasukan batal" value={shortRp(k.cancelled)} foot={`${num(k.cancelledClasses)} kelas batal`} color={k.cancelledClasses ? 'red' : 'gray'} icon={<IconCircleX size={20} />} />
            <StatCard label="Jumlah kelas" value={num(k.classes)} foot={`Mulai pada ${period}`} color="blue" icon={<IconSchool size={20} />} />
            <StatCard label="Jumlah peserta" value={num(k.participants)} foot={k.participantsWaiting ? `+${num(k.participantsWaiting)} terdaftar di kelas mendatang` : 'Di kelas berjalan atau selesai'} color="gray" icon={<IconUsers size={20} />} />
          </SimpleGrid>

          <Box sx={grid2()}>
            <Section title="Pemasukan per bulan" desc="Dalam rupiah, menurut bulan kelas mulai. Arahkan kursor ke titik untuk melihat nilainya.">
              {anyIncome ? (
                <LineChart
                  key={`${f.year}-${f.monthFrom}-${f.monthTo}`}
                  labels={data.byMonth.map((m) => m.label)}
                  height={240}
                  left={74}
                  inset={inset}
                  format={shortRp}
                  series={[
                    { key: 'earned', label: 'Berjalan atau selesai', color: INCOME_BUCKET.JALAN.hex, area: true, values: data.byMonth.map((m) => m.earned) },
                    { key: 'waiting', label: 'Menunggu', color: INCOME_BUCKET.MENUNGGU.hex, dashed: true, values: data.byMonth.map((m) => m.waiting) },
                    { key: 'cancelled', label: 'Batal', color: INCOME_BUCKET.BATAL.hex, dashed: true, values: data.byMonth.map((m) => m.cancelled) },
                  ]}
                />
              ) : (
                <Text size="sm" color="dimmed">
                  Belum ada kelas berbayar yang mulai pada periode ini.
                </Text>
              )}
            </Section>
            <Section title="Pemasukan per metode pembayaran" desc="Dari kelas yang berjalan atau selesai.">
              <PieChart donut data={data.byPayment} format={shortRp} centerLabel="pemasukan" emptyText="Belum ada pemasukan pada periode ini." legend="bottom" />
              {data.hasCorporate && (
                <Text size="xs" color="dimmed" mt="sm">
                  Kelas Corporate Wallet: Harga Subcon Rp 0 menurut aturan kelas saat ini, jadi tidak menambah pemasukan.
                </Text>
              )}
            </Section>
          </Box>

          <Box sx={grid2(1)}>
            <Section title="Pemasukan per metode kelas" desc="Dari kelas yang berjalan atau selesai.">
              <MoneyBars data={data.byMethod} empty="Belum ada pemasukan pada periode ini." />
            </Section>
            <Section title="Kursus dengan pemasukan terbesar" desc="Tiga kursus teratas; kursus lain digabung.">
              <PieChart data={data.topCourses} format={shortRp} emptyText="Belum ada pemasukan pada periode ini." legend="bottom" />
            </Section>
          </Box>

          <Box sx={grid2(1)}>
            <Section title="Pengadaan" desc={`Perjalanan pengajuan yang Anda buat pada ${period}, dari diajukan ke Vendor sampai terbit.`}>
              {sent > 0 ? (
                <RequestFunnel steps={data.funnel} />
              ) : (
                <Text size="sm" color="dimmed">
                  Belum ada pengajuan yang dikirim ke Vendor pada periode ini.
                </Text>
              )}
              {data.outcomes.some((o) => o.value > 0) && (
                <Group spacing={8} mt="md">
                  {data.outcomes
                    .filter((o) => o.value > 0)
                    .map((o) => (
                      <Badge key={o.key} color={o.color} variant="light" radius="sm" size="lg" sx={{ textTransform: 'none', fontWeight: 600 }}>
                        {o.label}: {num(o.value)}
                      </Badge>
                    ))}
                </Group>
              )}
            </Section>
            <Section
              title="Kursus Diajukan"
              desc="Pengajuan kursus baru dan kelas baru Anda, beserta siapa yang sedang ditunggu."
              right={
                <Button component={Link} to="/subcon/portofolio?tab=pengajuan" size="xs" variant="default">
                  Lihat semua di Portofolio
                </Button>
              }
            >
              <RequestTable rows={data.requests} outside={data.requestsOutside} />
            </Section>
          </Box>

          <Surface mb="lg">
            <Group spacing={8} mb={4}>
              <IconCalendarEvent size={18} color="#475467" />
              <Text weight={700}>Rincian kelas</Text>
            </Group>
            <Text size="xs" color="dimmed" mb="sm">
              Kelas yang materinya Anda susun dan mulai pada {period}.
            </Text>
            {data.classes.length ? (
              <ReportTable title="Dashboard Subcon - Rincian kelas" columns={classCols} rows={data.classes} />
            ) : (
              <Text size="sm" color="dimmed">
                Belum ada kelas yang mulai pada periode ini.
              </Text>
            )}
          </Surface>
        </Box>
      )}

      <Text size="xs" color="dimmed" sx={{ maxWidth: 900 }}>
        Cara menghitung pemasukan (tafsiran prototype, belum dikonfirmasi): Harga Subcon × jumlah peserta untuk kelas yang jadi berjalan atau sudah selesai. Harga lumpsum dihitung satu kali per kelas. Kelas yang belum mulai masuk "menunggu" dengan peserta yang sudah terdaftar, dan kelas yang batal masuk "batal". Pemasukan dicatat pada bulan kelas mulai.
      </Text>
    </>
  );
}
