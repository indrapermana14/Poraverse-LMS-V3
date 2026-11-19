// Download Management (Admin Corpu dan Vendor). Acuan: DownloadManager
// lms-v2-frontend — kartu laporan dengan filter (periode, entitas, individu),
// dibatasi ke laporan LMS sesuai keputusan pemilik proyek.
import { useState } from 'react';
import { Badge, Box, Button, Group, Modal, MultiSelect, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, ThemeIcon } from '@mantine/core';
import { DateRangePicker } from '@mantine/dates';
import { IconBook2, IconCertificate, IconClock, IconDownload, IconListDetails, IconSchool, IconStar, IconUsers, IconWallet } from '@tabler/icons-react';
import dayjs from 'dayjs';
import { useDownloadLogs, useDownloadReports, useRunDownload, useScope } from '@/data/hooks';
import { RESPONDENT_DIRECTORY } from '@/data/seedExtra';
import { entityTree } from '@/data/rules';
import { formatDateTime } from '@/data/format';
import { EmptyState, PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import { downloadCsv, downloadXls } from '@/components/download';

const ICONS = { book: IconBook2, school: IconSchool, users: IconUsers, star: IconStar, list: IconListDetails, clock: IconClock, certificate: IconCertificate, wallet: IconWallet };
const PEOPLE = RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta');

function FilterModal({ report, onClose, scope }) {
  const run = useRunDownload();
  const [range, setRange] = useState([dayjs().subtract(6, 'month').toDate(), dayjs().add(3, 'month').toDate()]);
  const [entityId, setEntityId] = useState(null);
  const [who, setWho] = useState('all');
  const [nipps, setNipps] = useState([]);
  const [format, setFormat] = useState('xls');
  const has = (f) => report.filters.includes(f);
  const entities = scope.kind === 'admin' ? entityTree(scope.entityId).map((e) => ({ value: e.id, label: `${'— '.repeat(e.depth)}${e.name}` })) : [];
  const submit = () => {
    const filters = {
      from: range[0] ? dayjs(range[0]).format('YYYY-MM-DD') : null,
      to: range[1] ? dayjs(range[1]).format('YYYY-MM-DD') : null,
      entityId: entityId || null,
      nipps: who === 'some' ? nipps : [],
    };
    run.mutate(
      { scope, reportId: report.id, filters, format },
      {
        onSuccess: (res) => {
          const name = `${report.label} ${filters.from || ''} ${filters.to || ''}`;
          if (format === 'csv') downloadCsv(res.head, res.rows, name);
          else downloadXls(res.head, res.rows, name, `${report.label}${filters.from ? ` (${filters.from} s.d. ${filters.to})` : ''}`);
          onClose(res.rows.length);
        },
      },
    );
  };
  return (
    <Modal opened onClose={() => onClose()} centered radius="md" size="lg" title={<Text weight={700}>Filter data {report.label}</Text>}>
      <Stack spacing="md">
        <Text size="sm" color="dimmed">
          {report.desc}
        </Text>
        {has('period') && (
          <DateRangePicker label="Periode" description="Kelas yang berlangsung dalam rentang tanggal ini." placeholder="Pilih range tanggal" locale="id" inputFormat="D MMMM YYYY" value={range} onChange={setRange} clearable />
        )}
        {has('entity') && scope.kind === 'admin' && (
          <Select label="Entitas peserta" placeholder="Semua entitas" data={entities} value={entityId} onChange={setEntityId} clearable withinPortal />
        )}
        {has('people') && (
          <Box>
            <SegmentedControl
              size="xs"
              value={who}
              onChange={setWho}
              data={[
                { value: 'all', label: 'Semua individu' },
                { value: 'some', label: 'Individu tertentu' },
              ]}
              mb="xs"
            />
            {who === 'some' && (
              <MultiSelect
                placeholder="Cari nama atau NIPP"
                data={PEOPLE.map((p) => ({ value: p.nipp, label: `${p.name} · ${p.nipp}` }))}
                value={nipps}
                onChange={setNipps}
                searchable
                withinPortal
                error={who === 'some' && !nipps.length ? 'Pilih minimal satu pegawai' : null}
              />
            )}
          </Box>
        )}
        <Box>
          <Text size="sm" weight={500} mb={6}>
            Format
          </Text>
          <SegmentedControl
            value={format}
            onChange={setFormat}
            data={[
              { value: 'xls', label: 'Excel (.xls)' },
              { value: 'csv', label: 'CSV' },
            ]}
          />
        </Box>
      </Stack>
      <Group position="right" mt="lg">
        <Button variant="default" onClick={() => onClose()}>
          Batal
        </Button>
        <Button leftIcon={<IconDownload size={16} />} loading={run.isLoading} disabled={who === 'some' && !nipps.length} onClick={submit}>
          Unduh
        </Button>
      </Group>
    </Modal>
  );
}

export default function DownloadPage({ embedded = false }) {
  const scope = useScope();
  const { data: reports, isLoading } = useDownloadReports();
  const logs = useDownloadLogs();
  const [open, setOpen] = useState(null);
  const [notice, setNotice] = useState(null);
  if (isLoading) return <PageLoader />;
  return (
    <>
      {!embedded && <PageHeader title="Download Management" subtitle={scope.kind === 'vendor' ? 'Unduh data kursus dan kelas yang Anda selenggarakan' : 'Unduh data pembelajaran dalam cakupan entitas Anda'} />}
      {notice && (
        <Surface mb="lg" p="sm" sx={{ background: '#ECFDF5', borderColor: '#A7F3D0' }}>
          <Text size="sm" color="teal">
            {notice}
          </Text>
        </Surface>
      )}
      <SimpleGrid cols={3} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 2 }, { maxWidth: 'sm', cols: 1 }]}>
        {reports.map((r) => {
          const Icon = ICONS[r.icon] || IconListDetails;
          return (
            <Surface key={r.id} sx={{ display: 'flex', flexDirection: 'column' }}>
              <Group spacing="sm" noWrap align="flex-start" mb="xs">
                <ThemeIcon size={44} radius="md" variant="light">
                  <Icon size={24} />
                </ThemeIcon>
                <Box>
                  <Text weight={700}>{r.label}</Text>
                  <Group spacing={4} mt={2}>
                    {r.filters.map((f) => (
                      <Badge key={f} size="xs" variant="outline" color="gray" sx={{ textTransform: 'none' }}>
                        {{ period: 'Periode', entity: 'Entitas', people: 'Individu' }[f]}
                      </Badge>
                    ))}
                  </Group>
                </Box>
              </Group>
              <Text size="sm" color="dimmed" sx={{ flex: 1, flexGrow: '1 !important' }}>
                {r.desc}
              </Text>
              <Button mt="md" variant="light" leftIcon={<IconDownload size={16} />} onClick={() => setOpen(r)}>
                Unduh data
              </Button>
            </Surface>
          );
        })}
      </SimpleGrid>

      <Surface mt="lg" p={0}>
        <Box p="md" pb={0}>
          <SectionLabel>Riwayat unduhan</SectionLabel>
        </Box>
        {logs.data?.length ? (
          <ScrollArea>
            <Table verticalSpacing={8} horizontalSpacing={16} fontSize="sm" sx={{ minWidth: 640 }}>
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Laporan</th>
                  <th>Periode</th>
                  <th>Baris</th>
                  <th>Format</th>
                  <th>Oleh</th>
                </tr>
              </thead>
              <tbody>
                {logs.data.map((l) => (
                  <tr key={l.id}>
                    <td>{formatDateTime(l.at)}</td>
                    <td>{l.label}</td>
                    <td>{l.filters?.from ? `${dayjs(l.filters.from).format('D MMM YYYY')} – ${dayjs(l.filters.to).format('D MMM YYYY')}` : 'Semua'}</td>
                    <td>{l.rows}</td>
                    <td>{l.format === 'csv' ? 'CSV' : 'Excel'}</td>
                    <td>{l.by}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea>
        ) : (
          <EmptyState icon={<IconDownload size={26} />} title="Belum ada unduhan" body="Laporan yang Anda unduh tercatat di sini." />
        )}
      </Surface>

      {open && (
        <FilterModal
          report={open}
          scope={scope}
          onClose={(rows) => {
            if (rows !== undefined) setNotice(`${open.label}: ${rows} baris diunduh.`);
            setOpen(null);
          }}
        />
      )}
    </>
  );
}
