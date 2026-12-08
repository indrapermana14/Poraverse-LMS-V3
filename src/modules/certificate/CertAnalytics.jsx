// Analitik sertifikat (disusun ulang 2026-12-08): kartu ringkas, status masa berlaku
// (donat), jadwal kadaluarsa per tahun (batang) atau 12 bulan ke depan (garis), tren
// terbit per sumber (garis), sumber (donat), jenis (pai), sebaran per entitas /
// organisasi / rumpun / fungsi dan per kursus (batang bertumpuk menurut status).
import { useMemo, useState } from 'react';
import { Alert, Box, Group, Modal, Paper, ScrollArea, SegmentedControl, SimpleGrid, Table, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { IconAlertTriangle, IconCalendarDue, IconInfoCircle, IconShieldCheck, IconShieldHalf } from '@tabler/icons-react';
import { LineChart, PieChart } from '@/components/charts';
import { StatCard } from '@/components/ui';
import { CERT_STATES, certAnalytics } from '@/data/certAnalytics';
import { formatDate } from '@/data/format';
import { ChannelBadge, RecordStatusBadge } from './CertDialogs';
import DataDownload from '@/components/DataDownload';
import { CERT_CHANNELS } from '@/data/seedExtra';
import { certListColumns } from './certDownloads';

const card = { border: '1px solid #E4E8EE', borderRadius: 16 };
const BAR = '#2F6FB2';
const BAR_PAST = '#E5484D';
const BAR_NOW = '#F2A93B';
// Angka sumbu: bulat apa adanya, pecahan satu desimal (mis. 1,5), supaya skala tidak menyesatkan.
const count = (v) => (Number.isInteger(v) ? v : v.toFixed(1).replace('.', ','));
const KIND_COLORS = ['#0B5FA5', '#12B886', '#FD7E14', '#7048E8', '#15AABF', '#868E96'];

// right: isian kanan judul (mis. pilihan tampilan); wide: memakai dua kolom di grid tiga kolom.
export function Panel({ title, desc, children, right, wide }) {
  return (
    <Paper p="md" sx={{ ...card, display: 'flex', flexDirection: 'column', ...(wide ? { gridColumn: 'span 2', '@media (max-width: 992px)': { gridColumn: 'auto' } } : {}) }}>
      <Group position="apart" align="flex-start" spacing="sm" mb="sm">
        <Box sx={{ minWidth: 0, flex: '1 1 220px' }}>
          <Text weight={700}>{title}</Text>
          {desc && (
            <Text size="xs" color="dimmed">
              {desc}
            </Text>
          )}
        </Box>
        {right}
      </Group>
      {children}
    </Paper>
  );
}

// Batang horizontal: label, panjang sebanding jumlah, angka dan persen di kanan.
export function HBars({ data, total, onOpen }) {
  if (!data.length) return <Empty />;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <Box sx={{ display: 'grid', gap: 8 }}>
      {data.map((d) => (
        <Tooltip key={d.label} label={`${d.label}: ${d.value} sertifikat (${Math.round((d.value / total) * 100)}%). Klik untuk melihat daftarnya.`} withArrow position="top-start" openDelay={150}>
          <UnstyledButton
            onClick={() => onOpen(d)}
            aria-label={`${d.label}: ${d.value} sertifikat, lihat daftar`}
            sx={{
              width: '100%',
              borderRadius: 8,
              padding: '2px 4px',
              '&:hover': { background: '#F1F5F9' },
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 38%) minmax(0, 1fr) 64px',
              alignItems: 'center',
              gap: 10,
              // Layar sempit: label penuh di atas batang supaya tidak terpotong.
              '@media (max-width: 600px)': { gridTemplateColumns: 'minmax(0, 1fr) 64px', rowGap: 2, '& > :first-of-type': { gridColumn: '1 / -1' } },
            }}
          >
            <Text size="sm" lineClamp={1} color={d.other ? 'dimmed' : undefined}>
              {d.label}
            </Text>
            <Box sx={{ height: 12, background: '#F1F3F5', borderRadius: 6, overflow: 'hidden' }}>
              <Box sx={{ width: `${(d.value / max) * 100}%`, height: '100%', background: d.other ? '#ADB5BD' : BAR, borderRadius: '0 4px 4px 0', minWidth: d.value ? 4 : 0 }} />
            </Box>
            <Text size="sm" weight={600} align="right">
              {d.value}{' '}
              <Text component="span" size="xs" color="dimmed" weight={400}>
                {Math.round((d.value / total) * 100)}%
              </Text>
            </Text>
          </UnstyledButton>
        </Tooltip>
      ))}
    </Box>
  );
}

// Batang tegak untuk deret waktu (tahun atau bulan); angka di atas batang yang berisi.
function VBars({ data, colorOf = () => BAR, height = 150, unit = 'sertifikat', onOpen }) {
  if (!data.some((d) => d.value)) return <Empty />;
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Box sx={{ display: 'flex', alignItems: 'flex-end', gap: 6, minWidth: data.length * 34, height: height + 40 }}>
        {data.map((d) => (
          <Tooltip key={d.label} label={d.value ? `${d.label}: ${d.value} ${unit}. Klik untuk melihat daftarnya.` : `${d.label}: tidak ada`} withArrow openDelay={150}>
            <UnstyledButton
              onClick={() => d.value && onOpen(d)}
              disabled={!d.value}
              aria-label={`${d.label}: ${d.value} ${unit}${d.value ? ', lihat daftar' : ''}`}
              sx={{ flex: 1, minWidth: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%', borderRadius: 6, cursor: d.value ? 'pointer' : 'default', '&:hover': d.value ? { background: '#F1F5F9' } : undefined }}
            >
              <Text size="xs" weight={600} mb={2}>
                {d.value || ''}
              </Text>
              <Box sx={{ width: '70%', maxWidth: 36, height: Math.max((d.value / max) * height, d.value ? 4 : 1), background: d.value ? colorOf(d) : '#E9ECEF', borderRadius: '4px 4px 0 0' }} />
              <Text size="xs" color="dimmed" mt={4} sx={{ whiteSpace: 'nowrap' }}>
                {d.label}
              </Text>
            </UnstyledButton>
          </Tooltip>
        ))}
      </Box>
    </Box>
  );
}

// Daftar pegawai dan kursus/kelas di balik satu batang grafik.
export function DetailModal({ detail, onClose }) {
  const rows = [...(detail?.rows || [])].sort((a, b) => a.name.localeCompare(b.name, 'id'));
  return (
    <Modal
      opened={!!detail}
      onClose={onClose}
      size={960}
      centered
      radius="md"
      title={
        <Box>
          <Text weight={700}>
            {detail?.panel}: {detail?.label}
          </Text>
          <Text size="xs" color="dimmed">
            {rows.length} sertifikat · {new Set(rows.map((r) => r.nipp)).size} pegawai
          </Text>
        </Box>
      }
    >
      <Group position="right" mb="xs">
        <DataDownload
          size="xs"
          label="Unduh daftar ini"
          title={`Sertifikat ${detail?.panel || ''} ${detail?.label || ''}`}
          datasets={[{ key: 'list', label: `${detail?.panel}: ${detail?.label}`, rows, columns: certListColumns(Object.fromEntries(Object.entries(CERT_CHANNELS).map(([k, c]) => [k, c.label]))) }]}
        />
      </Group>
      <ScrollArea.Autosize maxHeight="65vh">
        <Box sx={{ overflowX: 'auto' }}>
          <Table verticalSpacing={8} fontSize="sm" sx={{ minWidth: 820, '& td': { minWidth: '0 !important' }, '& tbody tr td:first-of-type:not(#x)': { minWidth: '0 !important', width: 40 }, '& td:nth-of-type(2)': { minWidth: '160px !important' }, '& td:nth-of-type(5)': { minWidth: '130px !important', whiteSpace: 'nowrap' } }}>
            <thead>
              <tr>
                <th style={{ width: 40 }}>No</th>
                <th>Pegawai</th>
                <th>Entitas · Organisasi</th>
                <th>Kursus atau kelas</th>
                <th>Periode sertifikat</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.id}>
                  <td>{i + 1}</td>
                  <td>
                    <Text size="sm" weight={600}>
                      {r.name}
                    </Text>
                    <Text size="xs" color="dimmed">
                      NIPP {r.nipp}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm">{r.entityName}</Text>
                    <Text size="xs" color="dimmed">
                      {r.org} · {r.fungsi}
                    </Text>
                  </td>
                  <td>
                    <Text size="sm">{r.title}</Text>
                    <Text size="xs" color="dimmed">
                      {[r.className, r.kind].filter(Boolean).join(' · ')}
                    </Text>
                    <Box mt={2}>
                      <ChannelBadge source={r.source} />
                    </Box>
                  </td>
                  <td>
                    <Text size="sm">{formatDate(r.issuedAt)}</Text>
                    <Text size="xs" color="dimmed">
                      s.d. {r.expiresAt ? formatDate(r.expiresAt) : 'seumur hidup'}
                    </Text>
                  </td>
                  <td>
                    <RecordStatusBadge r={r} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Box>
      </ScrollArea.Autosize>
    </Modal>
  );
}

function Legend({ items }) {
  return (
    <Group spacing="md" mt="xs">
      {items.map(([color, label]) => (
        <Group key={label} spacing={6}>
          <Box sx={{ width: 10, height: 10, borderRadius: 3, background: color }} />
          <Text size="xs" color="dimmed">
            {label}
          </Text>
        </Group>
      ))}
    </Group>
  );
}

const Empty = () => (
  <Text size="sm" color="dimmed" py="md" align="center">
    Belum ada data untuk filter ini.
  </Text>
);

// Batang horizontal bertumpuk menurut keadaan sertifikat; klik baris untuk daftarnya.
function StackBars({ data, onOpen, states = CERT_STATES }) {
  if (!data.length) return <Empty />;
  // Skala dari baris bernama; baris "Lainnya" (gabungan) tidak membuat yang lain mengecil.
  const max = Math.max(...data.filter((d) => !d.other).map((d) => d.value), 1);
  const used = states.filter((s) => data.some((d) => d.parts[s.key]));
  return (
    <Box>
      <Legend items={used.map((s) => [s.color, s.label])} />
      <Box sx={{ display: 'grid', gap: 8 }} mt="sm">
        {data.map((d) => (
          <UnstyledButton
            key={d.label}
            onClick={() => onOpen(d)}
            aria-label={`${d.label}: ${d.value} sertifikat, lihat daftar`}
            sx={{
              width: '100%',
              borderRadius: 8,
              padding: '2px 4px',
              '&:hover': { background: '#F1F5F9' },
              display: 'grid',
              gridTemplateColumns: 'minmax(0, 34%) minmax(0, 1fr) 36px',
              alignItems: 'center',
              gap: 10,
              '@media (max-width: 600px)': { gridTemplateColumns: 'minmax(0, 1fr) 36px', rowGap: 2, '& > :first-of-type': { gridColumn: '1 / -1' } },
            }}
          >
            <Text size="sm" lineClamp={1} color={d.other ? 'dimmed' : undefined}>
              {d.label}
            </Text>
            <Box sx={{ height: 16, background: '#F1F3F5', borderRadius: 6, overflow: 'hidden' }}>
              <Box sx={{ display: 'flex', height: '100%', width: `${Math.min(100, Math.max((d.value / max) * 100, 6))}%` }}>
                {used
                  .filter((s) => d.parts[s.key])
                  .map((s) => (
                    <Tooltip key={s.key} withArrow openDelay={100} label={`${d.label} · ${s.label}: ${d.parts[s.key]} sertifikat. Klik untuk melihat daftarnya.`}>
                      <Box sx={{ flex: d.parts[s.key], background: s.color, color: '#fff', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0, overflow: 'hidden' }}>{d.parts[s.key]}</Box>
                    </Tooltip>
                  ))}
              </Box>
            </Box>
            <Text size="sm" weight={600} align="right">
              {d.value}
            </Text>
          </UnstyledButton>
        ))}
      </Box>
    </Box>
  );
}

const Switch = ({ value, onChange, data, label }) => <SegmentedControl size="xs" aria-label={label} value={value} onChange={onChange} data={data} sx={{ flexShrink: 0, maxWidth: '100%' }} />;
const SPREAD = [
  ['byEntity', 'Entitas', 'Entitas tempat pegawai bekerja.'],
  ['byOrg', 'Organisasi', 'Unit organisasi pegawai.'],
  ['byRumpun', 'Rumpun', 'Rumpun jabatan pegawai.'],
  ['byFungsi', 'Fungsi', 'Fungsi jabatan pegawai.'],
];

export default function CertAnalytics({ rows }) {
  const a = useMemo(() => certAnalytics(rows), [rows]);
  const [detail, setDetail] = useState(null);
  const [expiryView, setExpiryView] = useState('year');
  const [spread, setSpread] = useState('byEntity');
  const [courseView, setCourseView] = useState('byCourse');
  const open = (panel) => (d) => d.rows?.length && setDetail({ panel, label: d.label, rows: d.rows });
  if (!rows.length)
    return (
      <Paper p="md" sx={card}>
        <Empty />
      </Paper>
    );
  const next12 = a.expiryNext12.reduce((s, m) => s + m.value, 0);
  const peak = a.expiryNext12.reduce((best, m) => (m.value > best.value ? m : best), a.expiryNext12[0]);
  const issued12 = a.issuedByMonth.reduce((s, m) => s + m.value, 0);
  const usedSources = a.sources.filter((x) => a.issuedByMonth.some((m) => m.bySource[x.key]));
  const spreadMeta = SPREAD.find((x) => x[0] === spread);
  const kpi = (key, label) => () => a.kpi[key].rows.length && setDetail({ panel: 'Ringkasan', label, rows: a.kpi[key].rows });
  return (
    <Box sx={{ display: 'grid', gap: 16 }}>
      <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
        <StatCard label="Masih berlaku" value={`${a.kpi.inForce.pct}%`} color="teal" icon={<IconShieldCheck size={20} />} foot={`${a.kpi.inForce.rows.length} dari ${a.kpi.inForce.of} sertifikat`} onClick={kpi('inForce', 'Masih berlaku')} />
        <StatCard label="Sudah kadaluarsa" value={a.kpi.expired.rows.length} color="red" icon={<IconAlertTriangle size={20} />} foot="Perlu uji ulang atau perpanjangan" onClick={kpi('expired', 'Sudah kadaluarsa')} />
        <StatCard label={`Berakhir sampai akhir ${a.year}`} value={a.kpi.thisYear.rows.length} color="yellow" icon={<IconCalendarDue size={20} />} foot="Mulai hari ini s.d. 31 Desember" onClick={kpi('thisYear', `Berakhir sampai akhir ${a.year}`)} />
        <StatCard label="Menunggu persetujuan" value={a.kpi.pending.rows.length} color="gray" icon={<IconShieldHalf size={20} />} foot="Unggahan pegawai yang belum diputuskan" onClick={kpi('pending', 'Menunggu persetujuan')} />
      </SimpleGrid>

      <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel title="Status masa berlaku" desc={`${a.total} sertifikat milik ${a.people} pegawai.`}>
          <Box sx={{ margin: 'auto 0' }}>
            <PieChart donut data={a.byState} unit="sertifikat" centerLabel="" legend="bottom" onSelect={open('Status')} />
          </Box>
        </Panel>
        <Panel
          wide
          title="Jadwal kadaluarsa"
          desc={expiryView === 'year' ? 'Menurut tahun berakhirnya masa berlaku. Untuk perencanaan TNA dan uji kompetensi ulang.' : next12 ? `${next12} sertifikat berakhir dalam 12 bulan ke depan, terbanyak di ${peak.label}.` : 'Tidak ada sertifikat yang berakhir dalam 12 bulan ke depan.'}
          right={<Switch label="Tampilan jadwal kadaluarsa" value={expiryView} onChange={setExpiryView} data={[{ value: 'year', label: 'Per tahun' }, { value: 'month', label: '12 bulan ke depan' }]} />}
        >
          {expiryView === 'year' ? (
            <>
              <VBars onOpen={open('Kadaluarsa tahun')} data={a.expiryByYear} colorOf={(d) => (d.past ? BAR_PAST : d.current ? BAR_NOW : BAR)} />
              <Legend items={[[BAR_PAST, 'Sudah lewat'], [BAR_NOW, `Tahun ini (${a.year})`], [BAR, 'Tahun berikutnya']]} />
            </>
          ) : (
            <LineChart
              labels={a.expiryNext12.map((m) => m.label)}
              series={[{ key: 'exp', label: 'Sertifikat berakhir', color: '#FD7E14', values: a.expiryNext12.map((m) => m.value), area: true }]}
              format={count}
              height={190}
              onPoint={(i) => open('Berakhir bulan')(a.expiryNext12[i])}
            />
          )}
        </Panel>
      </SimpleGrid>

      <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel wide title="Sertifikat terbit per bulan" desc={`${issued12} sertifikat terbit dalam 12 bulan terakhir, menurut sumbernya.`}>
          <LineChart
            labels={a.issuedByMonth.map((m) => m.label)}
            series={[
              { key: 'all', label: 'Semua sumber', color: '#475467', dashed: true, values: a.issuedByMonth.map((m) => m.value) },
              ...usedSources.map((x) => ({ key: x.key, label: x.label, color: x.color, values: a.issuedByMonth.map((m) => m.bySource[x.key]) })),
            ]}
            format={count}
            height={200}
            highlight={11}
            onPoint={(i) => open('Terbit bulan')(a.issuedByMonth[i])}
          />
        </Panel>
        <Panel title="Sumber sertifikat" desc="Kanal asal: LMS, SAP, unggahan pegawai, atau sertifikat keahlian.">
          <Box sx={{ margin: 'auto 0' }}>
            <PieChart donut data={a.sources} unit="sertifikat" centerLabel="" legend="bottom" onSelect={open('Sumber')} />
          </Box>
        </Panel>
      </SimpleGrid>

      <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel
          wide
          title={`Sebaran per ${spreadMeta[1].toLowerCase()}`}
          desc={`${spreadMeta[2]} Warna menunjukkan status masa berlakunya.`}
          right={<Switch label="Kelompokkan sebaran menurut" value={spread} onChange={setSpread} data={SPREAD.map(([value, label]) => ({ value, label }))} />}
        >
          <StackBars onOpen={open(spreadMeta[1])} data={a[spread]} />
        </Panel>
        <Panel title="Jenis sertifikat" desc="Kelulusan, kehadiran, uji kompetensi, dan pelatihan.">
          <Box sx={{ margin: 'auto 0' }}>
            <PieChart data={a.byKind.map((d, i) => ({ ...d, color: KIND_COLORS[i % KIND_COLORS.length] }))} unit="sertifikat" legend="bottom" onSelect={open('Jenis')} />
          </Box>
        </Panel>
      </SimpleGrid>

      <Panel
        title={courseView === 'byCourse' ? 'Kursus atau pelatihan terbanyak' : 'Kursus atau pelatihan yang perlu diperbarui'}
        desc={courseView === 'byCourse' ? 'Sertifikat terbanyak menurut nama kursus atau pelatihan.' : 'Sertifikat yang sudah atau segera kadaluarsa, sebagai bahan rencana uji ulang.'}
        right={<Switch label="Tampilan kursus" value={courseView} onChange={setCourseView} data={[{ value: 'byCourse', label: 'Terbanyak' }, { value: 'renewByCourse', label: 'Perlu diperbarui' }]} />}
      >
        {a[courseView].length ? <StackBars onOpen={open('Kursus')} data={a[courseView]} /> : <Text size="sm" color="dimmed" py="md" align="center">Tidak ada sertifikat yang sudah atau segera kadaluarsa.</Text>}
      </Panel>

      <Alert color="gray" radius="md" icon={<IconInfoCircle size={18} />}>
        <Text size="xs">
          Klik kartu, irisan, titik, atau batang grafik untuk melihat daftar pegawai dan kursus/kelasnya; klik legenda untuk menyembunyikan data. Prototype: organisasi, rumpun, dan fungsi jabatan memakai data contoh per pegawai seperti Dashboard LMS. Di produk, nilainya diambil dari data pegawai (tb_employee). Semua angka mengikuti filter di atas.
        </Text>
      </Alert>
      <DetailModal detail={detail} onClose={() => setDetail(null)} />
    </Box>
  );
}
