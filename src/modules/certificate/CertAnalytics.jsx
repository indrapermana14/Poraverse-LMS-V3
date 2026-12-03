// Analitik sertifikat: ringkasan, kadaluarsa per tahun, terbit per bulan, dan sebaran
// per entitas, organisasi, rumpun/fungsi jabatan, kanal, jenis, serta kursus.
import { useMemo, useState } from 'react';
import { Alert, Box, Group, Modal, Paper, ScrollArea, SimpleGrid, Table, Text, Tooltip, UnstyledButton } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { certAnalytics } from '@/data/certAnalytics';
import { formatDate } from '@/data/format';
import { ChannelBadge, RecordStatusBadge } from './CertDialogs';

const card = { border: '1px solid #E4E8EE', borderRadius: 16 };
const BAR = '#2F6FB2';
const BAR_PAST = '#E5484D';
const BAR_NOW = '#F2A93B';

export function Panel({ title, desc, children }) {
  return (
    <Paper p="md" sx={card}>
      <Text weight={700}>{title}</Text>
      {desc && (
        <Text size="xs" color="dimmed" mb="sm">
          {desc}
        </Text>
      )}
      {!desc && <Box mb="sm" />}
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

export default function CertAnalytics({ rows }) {
  const a = useMemo(() => certAnalytics(rows), [rows]);
  const [detail, setDetail] = useState(null);
  const open = (panel) => (d) => setDetail({ panel, label: d.label, rows: d.rows });
  if (!rows.length)
    return (
      <Paper p="md" sx={card}>
        <Empty />
      </Paper>
    );
  return (
    <Box sx={{ display: 'grid', gap: 16 }}>
      <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel title="Sertifikat kadaluarsa per tahun" desc="Jumlah sertifikat menurut tahun berakhirnya masa berlaku. Untuk perencanaan TNA dan uji kompetensi ulang.">
          <VBars onOpen={open('Kadaluarsa tahun')} data={a.expiryByYear} colorOf={(d) => (d.past ? BAR_PAST : d.current ? BAR_NOW : BAR)} />
          <Legend items={[[BAR_PAST, 'Sudah lewat'], [BAR_NOW, `Tahun ini (${a.year})`], [BAR, 'Tahun berikutnya']]} />
        </Panel>
        <Panel title="Sertifikat terbit per bulan" desc="12 bulan terakhir, menurut tanggal terbit.">
          <VBars onOpen={open('Terbit bulan')} data={a.issuedByMonth} />
        </Panel>
      </SimpleGrid>

      <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
        <Panel title="Per entitas" desc="Entitas tempat pegawai bekerja.">
          <HBars onOpen={open('Entitas')} data={a.byEntity} total={a.total} />
        </Panel>
        <Panel title="Per organisasi">
          <HBars onOpen={open('Organisasi')} data={a.byOrg} total={a.total} />
        </Panel>
        <Panel title="Per rumpun jabatan">
          <HBars onOpen={open('Rumpun jabatan')} data={a.byRumpun} total={a.total} />
        </Panel>
        <Panel title="Per fungsi jabatan">
          <HBars onOpen={open('Fungsi jabatan')} data={a.byFungsi} total={a.total} />
        </Panel>
        <Panel title="Per sumber sertifikat" desc="Kanal asal sertifikat: LMS, SAP, atau unggahan pegawai.">
          <HBars onOpen={open('Sumber')} data={a.byChannel} total={a.total} />
        </Panel>
        <Panel title="Per jenis sertifikat">
          <HBars onOpen={open('Jenis')} data={a.byKind} total={a.total} />
        </Panel>
      </SimpleGrid>

      <Panel title="Kursus atau pelatihan terbanyak">
        <HBars onOpen={open('Kursus')} data={a.byCourse} total={a.total} />
      </Panel>

      <Alert color="gray" radius="md" icon={<IconInfoCircle size={18} />}>
        <Text size="xs">
          Klik batang grafik untuk melihat daftar pegawai dan kursus/kelasnya. Prototype: organisasi, rumpun, dan fungsi jabatan memakai data contoh per pegawai seperti Dashboard LMS. Di produk, nilainya diambil dari data pegawai (tb_employee). Semua angka mengikuti filter di atas.
        </Text>
      </Alert>
      <DetailModal detail={detail} onClose={() => setDetail(null)} />
    </Box>
  );
}
