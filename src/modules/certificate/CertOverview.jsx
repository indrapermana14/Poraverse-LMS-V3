// Ringkasan sertifikat (UAT sertifikat): halaman awal berisi kartu ringkasan dan
// analitik saja. Daftar pegawai, template, dan sertifikat milik sendiri dibuka
// lewat kartu "Buka" di bawah analitik.
import { useMemo, useState } from 'react';
import { Alert, Anchor, Box, Button, Group, Modal, Paper, Select, SimpleGrid, Stack, Table, Text, ThemeIcon, UnstyledButton } from '@mantine/core';
import { DateRangePicker } from '@mantine/dates';
import { IconCalendarDue, IconCertificate, IconChevronRight, IconClockExclamation, IconFileSpreadsheet, IconLayoutGrid, IconListDetails, IconShieldCheck, IconUserCircle, IconX } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { ENTITIES } from '@/data/seed';
import { CERT_CHANNELS } from '@/data/seedExtra';
import { csvCell } from '@/data/sheetSafe';
import { useCertRecords, useExpiryRecap, useScope } from '@/data/hooks';
import { formatDate, toDateString } from '@/data/format';
import { certBreakdown } from '@/data/certAnalytics';
import { PageLoader } from '@/components/ui';
import CertAnalytics, { DetailModal, HBars, Panel } from './CertAnalytics';
import DataDownload from '@/components/DataDownload';
import { certDatasets } from './certDownloads';
import { ChannelBadge } from './CertDialogs';

const card = { border: '1px solid #E4E8EE', borderRadius: 16 };

function downloadCsv(rows, name) {
  const head = ['Nama', 'NIPP', 'Entitas', 'Sertifikat', 'Jenis', 'Nomor', 'Terbit', 'Berakhir', 'Sumber'];
  const body = rows.map((r) => [r.name, r.nipp, r.entityName, r.title, r.kind, r.number, r.issuedAt, r.expiresAt || 'Seumur hidup', CERT_CHANNELS[r.source]?.label].map(csvCell).join(','));
  const blob = new Blob([`﻿${[head.map(csvCell).join(','), ...body].join('\n')}`], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `${name}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// Kartu ringkasan yang bisa diklik untuk membuka rincian.
function SummaryCard({ icon: Icon, label, value, hint, color, onClick }) {
  return (
    <UnstyledButton onClick={onClick} aria-label={`${label}: ${value}, lihat rincian`}>
      <Paper p="lg" sx={{ ...card, height: '100%', transition: 'box-shadow 120ms ease', '&:hover': { boxShadow: '0 6px 16px rgba(16, 24, 40, 0.10)' } }}>
        <Group position="apart" align="flex-start" noWrap>
          <Box>
            <Text size="sm" color="dimmed" weight={600}>
              {label}
            </Text>
            <Text weight={800} sx={{ fontSize: 32, lineHeight: 1.15 }}>
              {value.toLocaleString('id-ID')}
            </Text>
            {hint && (
              <Text size="xs" color="dimmed">
                {hint}
              </Text>
            )}
          </Box>
          <ThemeIcon size={44} radius="md" variant="light" color={color}>
            <Icon size={22} />
          </ThemeIcon>
        </Group>
        <Group spacing={4} mt="sm" sx={{ color: '#0B5FA5' }}>
          <Text size="sm" weight={600}>
            Lihat rincian
          </Text>
          <IconChevronRight size={16} />
        </Group>
      </Paper>
    </UnstyledButton>
  );
}

// Kartu tujuan di bawah analitik.
function OpenCard({ icon: Icon, title, desc, onClick }) {
  return (
    <UnstyledButton onClick={onClick}>
      <Paper p="md" sx={{ ...card, height: '100%', '&:hover': { borderColor: '#0B5FA5', background: '#F5F9FE' } }}>
        <Group noWrap spacing="sm">
          <ThemeIcon size={40} radius="md" variant="light" color="pelindo">
            <Icon size={20} />
          </ThemeIcon>
          <Box sx={{ flex: 1, flexGrow: '1 !important' }}>
            <Text weight={700}>{title}</Text>
            <Text size="xs" color="dimmed">
              {desc}
            </Text>
          </Box>
          <IconChevronRight size={18} color="#98A2B3" />
        </Group>
      </Paper>
    </UnstyledButton>
  );
}

// Rincian kartu: per nama sertifikat/pelatihan dan per status pekerja; batang bisa
// diklik untuk melihat daftar pegawai.
function BreakdownModal({ open, onClose }) {
  const b = useMemo(() => (open ? certBreakdown(open.rows) : null), [open]);
  const [detail, setDetail] = useState(null);
  const show = (panel) => (d) => setDetail({ panel: `${open.label} · ${panel}`, label: d.label, rows: d.rows });
  return (
    <>
      <Modal opened={!!open && !detail} onClose={onClose} size={880} centered radius="md" title={<Text weight={700}>Rincian {open?.label?.toLowerCase()}</Text>}>
        {b && (
          <Stack spacing="md">
            <Text size="sm" color="dimmed">
              {open.rows.length.toLocaleString('id-ID')} sertifikat · {new Set(open.rows.map((r) => r.nipp)).size} pegawai. Klik batang untuk melihat daftar pegawainya.
            </Text>
            {open.rows.length === 0 ? (
              <Text size="sm" color="dimmed" align="center" py="lg">
                Belum ada sertifikat untuk filter ini.
              </Text>
            ) : (
              <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                <Panel title="Per sertifikat atau pelatihan" desc="Nama sertifikat terbanyak.">
                  <HBars data={b.byCourse} total={open.rows.length} onOpen={show('Sertifikat')} />
                </Panel>
                <Panel title="Per status pekerja" desc="Pegawai Pelindo, PKWT, PKWTT anak usaha, TAD.">
                  <HBars data={b.byWorkerStatus} total={open.rows.length} onOpen={show('Status pekerja')} />
                </Panel>
              </SimpleGrid>
            )}
            <Text size="xs" color="dimmed">
              Prototype: status pekerja memakai data contoh per pegawai. Di produk diambil dari data kepegawaian.
            </Text>
          </Stack>
        )}
      </Modal>
      <DetailModal detail={detail} onClose={() => setDetail(null)} />
    </>
  );
}

export default function CertOverview({ onOpen }) {
  const scope = useScope();
  const admin = scope.kind === 'admin';
  const { data, isLoading } = useCertRecords();
  const recap = useExpiryRecap();
  const [entity, setEntity] = useState('ALL');
  // Periode sertifikat: tanggal awal = batas terbit, tanggal akhir = batas berakhir
  // (sama dengan filter di Semua sertifikat, versi 1.12.1).
  const [range, setRange] = useState([null, null]);
  const [breakdown, setBreakdown] = useState(null);
  const [recapOpen, setRecapOpen] = useState(false);

  const rows = useMemo(() => {
    const start = toDateString(range[0]);
    const end = toDateString(range[1]);
    return (data?.rows || []).filter((r) => {
      if (entity !== 'ALL' && r.entityId !== entity) return false;
      if (start && (r.issuedAt || '') < start) return false;
      if (end && (!r.expiresAt || r.expiresAt > end)) return false;
      return true;
    });
  }, [data, entity, range]);

  if (isLoading) return <PageLoader />;

  const expiring = rows.filter((r) => r.status === 'EXPIRING');
  const pending = rows.filter((r) => r.verification === 'PENDING').length;
  const filtersOn = entity !== 'ALL' || range[0] || range[1];
  const periodNote = range[0] || range[1] ? `terbit sejak ${range[0] ? formatDate(toDateString(range[0])) : '-'}, berakhir paling lambat ${range[1] ? formatDate(toDateString(range[1])) : '-'}` : 'semua periode';
  const decemberYear = dayjs().year();
  const opens = [
    { tab: 'semua', icon: IconListDetails, title: 'Semua sertifikat', desc: 'Cari per pegawai atau kursus, filter, dan unduh Excel' },
    ...(scope.kind !== 'subcon' ? [{ tab: 'template', icon: IconLayoutGrid, title: 'Template', desc: 'Desain sertifikat untuk kelas' }] : []),
    ...(admin ? [{ tab: 'saya', icon: IconUserCircle, title: 'Sertifikat saya', desc: 'Sertifikat milik Anda sendiri' }] : []),
  ];

  return (
    <Stack spacing="md">
      <Group position="apart" spacing="sm" align="flex-end">
        <Group spacing="sm" align="flex-end">
          {admin && (
            <Select
              label="Entitas"
              value={entity}
              onChange={(v) => setEntity(v || 'ALL')}
              data={[{ value: 'ALL', label: 'Semua entitas' }, ...ENTITIES.filter((e) => scope.entityIds?.includes(e.id)).map((e) => ({ value: e.id, label: e.short }))]}
              sx={{ width: 190, maxWidth: '100%' }}
            />
          )}
          <DateRangePicker
            label="Periode sertifikat"
            placeholder="Semua periode"
            description="Tanggal awal = terbit, tanggal akhir = berakhir"
            locale="id"
            inputFormat="D MMM YYYY"
            labelSeparator="–"
            value={range}
            onChange={setRange}
            clearable
            allowSingleDateInRange
            sx={{ width: 260, maxWidth: '100%' }}
          />
          {filtersOn && (
            <Button
              variant="subtle"
              leftIcon={<IconX size={14} />}
              onClick={() => {
                setEntity('ALL');
                setRange([null, null]);
              }}
            >
              Hapus filter
            </Button>
          )}
        </Group>
        {admin && pending > 0 && (
          <Anchor component="button" type="button" size="sm" weight={600} onClick={() => onOpen('semua', { status: 'PENDING' })} sx={{ display: 'flex', alignItems: 'center', gap: 6, color: '#B54708' }}>
            <IconShieldCheck size={16} />
            {pending} menunggu persetujuan
            <IconChevronRight size={14} />
          </Anchor>
        )}
      </Group>

      {admin && (recap.data || []).length > 0 && (
        <Alert color="yellow" radius="md" icon={<IconCalendarDue size={20} />} title={`Rekap kadaluarsa Desember ${decemberYear}`}>
          <Group position="apart" spacing="sm">
            <Text size="sm">{recap.data.length} sertifikat berakhir bulan Desember. Gunakan rekap ini untuk perencanaan TNA dan uji kompetensi ulang.</Text>
            <Button size="xs" variant="white" leftIcon={<IconFileSpreadsheet size={14} />} onClick={() => setRecapOpen(true)}>
              Lihat rekap
            </Button>
          </Group>
        </Alert>
      )}

      <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
        <SummaryCard icon={IconCertificate} label="Total sertifikat" value={rows.length} hint={`${new Set(rows.map((r) => r.nipp)).size} pegawai`} color="pelindo" onClick={() => setBreakdown({ label: 'Total sertifikat', rows })} />
        <SummaryCard icon={IconClockExclamation} label="Segera kadaluarsa" value={expiring.length} hint="Berakhir dalam 60 hari" color="orange" onClick={() => setBreakdown({ label: 'Segera kadaluarsa', rows: expiring })} />
      </SimpleGrid>

      <Group position="apart" align="flex-end" spacing="sm" mt={4}>
        <Box>
          <Text weight={700} size="lg">
            Analitik sertifikat
          </Text>
          <Text size="xs" color="dimmed">
            Mengikuti filter di atas · {periodNote}
          </Text>
        </Box>
        <DataDownload title="Analitik sertifikat" note={`Sertifikat ${periodNote}`} datasets={certDatasets(rows)} />
      </Group>
      <CertAnalytics rows={rows} />

      <Text weight={700} size="lg" mt={4}>
        Buka
      </Text>
      <SimpleGrid cols={opens.length} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        {opens.map((o) => (
          <OpenCard key={o.tab} icon={o.icon} title={o.title} desc={o.desc} onClick={() => onOpen(o.tab)} />
        ))}
      </SimpleGrid>

      <BreakdownModal open={breakdown} onClose={() => setBreakdown(null)} />
      <Modal opened={recapOpen} onClose={() => setRecapOpen(false)} size={760} centered title={<Text weight={700}>Rekap kadaluarsa Desember {decemberYear}</Text>}>
        <Stack spacing="sm">
          <Text size="sm" color="dimmed">
            Sertifikat yang berakhir bulan Desember {decemberYear}. Unduh untuk dibagikan ke tim TNA dan perencanaan uji kompetensi ulang.
          </Text>
          <Table fontSize="xs" verticalSpacing={6}>
            <thead>
              <tr>
                <th>Pegawai</th>
                <th>Sertifikat</th>
                <th>Berakhir</th>
                <th>Sumber</th>
              </tr>
            </thead>
            <tbody>
              {(recap.data || []).map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.name} · {r.nipp}
                    <Text size="xs" color="dimmed">
                      {r.entityName}
                    </Text>
                  </td>
                  <td>{r.title}</td>
                  <td>{formatDate(r.expiresAt)}</td>
                  <td>
                    <ChannelBadge source={r.source} />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
          <Group position="right">
            <Button variant="default" onClick={() => setRecapOpen(false)}>
              Tutup
            </Button>
            <Button leftIcon={<IconFileSpreadsheet size={16} />} onClick={() => downloadCsv(recap.data || [], `rekap-kadaluarsa-desember-${decemberYear}`)}>
              Unduh rekap (CSV)
            </Button>
          </Group>
        </Stack>
      </Modal>
    </Stack>
  );
}
