// Jadwal Tutup Buku (catatan user 2026-12-22): tanggal terakhir transaksi tiap wallet dan
// pembelian kursus per tahun, beserta histori perubahannya. Diatur Admin Corpu Pusat dan
// Superadmin untuk semua entitas; Admin Corpu Entitas hanya melihat.
import { useEffect, useState } from 'react';
import { Alert, Badge, Box, Button, Checkbox, Group, List, Modal, ScrollArea, SegmentedControl, SimpleGrid, Stack, Table, Text, Textarea, UnstyledButton } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { useMediaQuery } from '@mantine/hooks';
import { IconCalendarEvent, IconChevronDown, IconChevronRight, IconDownload, IconInfoCircle, IconLock, IconLockOpen } from '@tabler/icons-react';
import { useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { useBookClosing, useSaveBookClosing, useScope } from '@/data/hooks';
import { CLOSING_ITEMS, CLOSING_KEYS, CLOSING_STATUS, closingProblems, closingState } from '@/data/bookClosing';
import { MIN_REASON } from '@/data/notify';
import { formatDate, formatDateTime } from '@/data/format';
import { exportSheets } from '@/data/exportTable';
import { PageHeader, PageLoader, Surface } from '@/components/ui';

const isoOf = (d) => (d ? dayjs(d).format('YYYY-MM-DD') : null);
const leftText = (s) => (s.closed ? `${-s.daysLeft} hari lalu` : s.daysLeft === 0 ? 'Hari terakhir' : `${s.daysLeft} hari lagi`);

function DateField({ year, value, onChange, error, ...rest }) {
  const first = dayjs(`${year}-01-01`);
  const today = dayjs().startOf('day');
  return (
    <DatePicker
      withAsterisk
      clearable={false}
      locale="id"
      inputFormat="D MMM YYYY"
      minDate={(today.isAfter(first) ? today : first).toDate()}
      maxDate={dayjs(`${year}-12-31`).toDate()}
      value={value ? dayjs(value).toDate() : null}
      onChange={(d) => onChange(isoOf(d))}
      error={error}
      zIndex={400}
      {...rest}
    />
  );
}

// ---------- Form ----------
function ScheduleModal({ row, onClose }) {
  const scope = useScope();
  const save = useSaveBookClosing();
  const [dates, setDates] = useState(row.dates);
  const [same, setSame] = useState(CLOSING_KEYS.every((k) => row.dates[k] === row.dates.IW));
  const [reason, setReason] = useState('');
  const errors = closingProblems(row.year, dates, row.dates);
  const changed = CLOSING_KEYS.filter((k) => dates[k] !== row.dates[k]);
  const ready = !Object.keys(errors).length && (!row.set || (changed.length > 0 && reason.trim().length >= MIN_REASON));
  const setAll = (d) => setDates(Object.fromEntries(CLOSING_KEYS.map((k) => [k, d])));
  const today = dayjs().format('YYYY-MM-DD');
  const lastDay = changed.filter((k) => dates[k] === today);
  return (
    <Modal opened onClose={onClose} centered radius="md" size="lg" title={<Text weight={700}>{row.set ? 'Ubah' : 'Atur'} jadwal tutup buku {row.year}</Text>}>
      <Text size="sm" color="dimmed" mb="md">
        Isi hari terakhir transaksi masih bisa dilakukan. Mulai hari berikutnya transaksinya terkunci. Berlaku untuk semua entitas.
      </Text>
      <Checkbox
        label="Samakan semua tanggal"
        checked={same}
        onChange={(e) => {
          setSame(e.currentTarget.checked);
          if (e.currentTarget.checked) setAll(dates.IW);
        }}
        mb="md"
      />
      {same ? (
        <DateField year={row.year} label="Semua wallet dan pembelian kursus" value={dates.IW} onChange={setAll} error={Object.values(errors)[0]} />
      ) : (
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
          {CLOSING_KEYS.map((k) => (
            <DateField key={k} year={row.year} label={CLOSING_ITEMS[k].label} value={dates[k]} onChange={(d) => setDates((x) => ({ ...x, [k]: d }))} error={errors[k]} />
          ))}
        </SimpleGrid>
      )}
      <Textarea
        mt="md"
        label={row.set ? 'Alasan perubahan' : 'Catatan (opsional)'}
        withAsterisk={row.set}
        description={`${row.set ? `Minimal ${MIN_REASON} huruf. ` : ''}Dikirim ke semua Admin Corpu dan pegawai yang terdampak, serta disimpan di histori.`}
        placeholder="Mis. mengikuti jadwal tutup buku Direktorat Keuangan"
        autosize
        minRows={2}
        value={reason}
        onChange={(e) => setReason(e.currentTarget.value)}
      />
      {lastDay.length > 0 && (
        <Alert color="orange" radius="md" mt="md">
          Hari ini menjadi hari terakhir untuk {lastDay.map((k) => CLOSING_ITEMS[k].label).join(', ')}. Mulai besok transaksinya terkunci.
        </Alert>
      )}
      <Group position="right" mt="lg">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button disabled={!ready} loading={save.isLoading} onClick={() => save.mutate({ scope, year: row.year, dates, reason }, { onSuccess: onClose })}>
          Simpan jadwal
        </Button>
      </Group>
    </Modal>
  );
}

// ---------- Histori ----------
function Changes({ h }) {
  return (
    <Box sx={{ borderLeft: '2px solid #D0D9E4', paddingLeft: 14 }}>
      <Group spacing={8}>
        <Text size="sm" weight={600}>
          {h.before ? 'Jadwal diubah' : 'Jadwal ditetapkan'}
        </Text>
        <Text size="xs" color="dimmed">
          {formatDateTime(h.at)} · {h.by}
        </Text>
      </Group>
      <Stack spacing={2} mt={4}>
        {CLOSING_KEYS.filter((k) => h.after[k]).map((k) => (
          <Text key={k} size="sm">
            {CLOSING_ITEMS[k].label}: {h.before ? `${formatDate(h.before[k])} → ` : ''}
            <b>{formatDate(h.after[k])}</b>
          </Text>
        ))}
      </Stack>
      {h.reason && (
        <Text size="sm" color="dimmed" mt={4}>
          {h.before ? 'Alasan' : 'Catatan'}: {h.reason}
        </Text>
      )}
    </Box>
  );
}

function History({ rows, current, initial }) {
  const [open, setOpen] = useState(initial);
  useEffect(() => setOpen(initial), [initial]);
  return (
    <Surface p={0}>
      <ScrollArea>
        <Table verticalSpacing="sm" horizontalSpacing="md" sx={{ minWidth: 980 }}>
          <thead>
            <tr>
              <th>Tahun</th>
              {CLOSING_KEYS.map((k) => (
                <th key={k}>{CLOSING_ITEMS[k].label}</th>
              ))}
              <th>Perubahan</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const on = open === r.year;
              const changes = r.history.filter((h) => h.before).length;
              return [
                <tr key={r.year}>
                  <td>
                    <UnstyledButton onClick={() => setOpen(on ? null : r.year)} aria-expanded={on} aria-label={`${on ? 'Tutup' : 'Buka'} rincian ${r.year}`}>
                      <Group spacing={6} noWrap>
                        {on ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
                        <Text weight={700}>{r.year}</Text>
                        {r.year === current && (
                          <Badge size="sm" variant="light" sx={{ textTransform: 'none' }}>
                            Berjalan
                          </Badge>
                        )}
                      </Group>
                    </UnstyledButton>
                  </td>
                  {CLOSING_KEYS.map((k) => (
                    <td key={k} style={{ whiteSpace: 'nowrap' }}>
                      {formatDate(r.dates[k])}
                    </td>
                  ))}
                  <td>{changes ? `${changes} kali` : 'Tidak ada'}</td>
                </tr>,
                on && (
                  <tr key={`${r.year}-detail`}>
                    <td colSpan={CLOSING_KEYS.length + 2} style={{ background: '#F8FAFC' }}>
                      <Stack spacing="md" py="xs" px="sm">
                        {r.history.map((h) => (
                          <Changes key={h.id} h={h} />
                        ))}
                      </Stack>
                    </td>
                  </tr>
                ),
              ];
            })}
          </tbody>
        </Table>
      </ScrollArea>
    </Surface>
  );
}

function download(rows) {
  exportSheets({
    title: 'Histori jadwal tutup buku',
    sheets: [
      { title: 'Jadwal per tahun', columns: [{ label: 'Tahun', value: (r) => r.year }, ...CLOSING_KEYS.map((k) => ({ label: CLOSING_ITEMS[k].label, value: (r) => formatDate(r.dates[k]) }))], rows },
      {
        title: 'Riwayat perubahan',
        columns: [
          { label: 'Tahun', value: (r) => r.year },
          { label: 'Waktu', value: (r) => formatDateTime(r.at) },
          { label: 'Diubah oleh', value: (r) => r.by },
          { label: 'Jenis transaksi', value: (r) => CLOSING_ITEMS[r.key].label },
          { label: 'Tanggal lama', value: (r) => (r.before ? formatDate(r.before[r.key]) : '-') },
          { label: 'Tanggal baru', value: (r) => formatDate(r.after[r.key]) },
          { label: 'Alasan', value: (r) => r.reason || '-' },
        ],
        rows: rows.flatMap((r) => r.history.flatMap((h) => CLOSING_KEYS.filter((k) => h.after[k]).map((key) => ({ ...h, year: r.year, key })))),
      },
    ],
  });
}

export default function BookClosingPage() {
  const { data, isLoading } = useBookClosing();
  const [params] = useSearchParams();
  const asked = Number(params.get('tahun')) || null;
  const [picked, setPicked] = useState(null);
  const [editing, setEditing] = useState(false);
  const phone = useMediaQuery('(max-width: 768px)');
  if (isLoading || !data) return <PageLoader />;
  const tabs = [data.current, data.current + 1];
  const year = picked || (tabs.includes(asked) ? asked : data.current);
  const row = data.years.find((r) => r.year === year);
  const saved = data.years.filter((r) => r.set);
  return (
    <>
      <PageHeader title="Jadwal Tutup Buku" subtitle="Hari terakhir transaksi tiap wallet dan pembelian kursus di setiap tahun anggaran" />
      <Surface p={0} mb="lg">
        <Group position="apart" p="md">
          <SegmentedControl id="pilih-tahun-tutup-buku" value={String(year)} onChange={(v) => setPicked(Number(v))} data={tabs.map((y) => ({ value: String(y), label: y === data.current ? `${y} · berjalan` : `${y} · berikutnya` }))} />
          {data.canEdit && (
            <Button leftIcon={<IconCalendarEvent size={16} />} onClick={() => setEditing(true)}>
              {row.set ? 'Ubah jadwal' : 'Atur jadwal'} {year}
            </Button>
          )}
        </Group>
        {!row.set && (
          <Alert color="blue" radius="md" mx="md" mb="md" icon={<IconInfoCircle size={18} />}>
            Jadwal {year} belum diatur. Selama belum diatur, semua transaksi terbuka sampai {formatDate(`${year}-12-31`)}.
          </Alert>
        )}
        <ScrollArea>
          <Table verticalSpacing="sm" horizontalSpacing="md" sx={{ minWidth: phone ? 0 : 760 }}>
            <thead>
              <tr>
                <th>Jenis transaksi</th>
                {!phone && <th>Yang ditutup</th>}
                <th>Hari terakhir</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {CLOSING_KEYS.map((k) => {
                const s = closingState(row.dates[k]);
                return (
                  <tr key={k}>
                    <td>
                      <Text size="sm" weight={600}>
                        {CLOSING_ITEMS[k].label}
                      </Text>
                    </td>
                    {!phone && (
                      <td>
                        <Text size="sm" color="dimmed">
                          {CLOSING_ITEMS[k].effect}
                        </Text>
                      </td>
                    )}
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <Text size="sm" weight={600}>
                        {formatDate(s.date)}
                      </Text>
                      <Text size="xs" color="dimmed">
                        {leftText(s)}
                      </Text>
                    </td>
                    <td>
                      <Badge color={CLOSING_STATUS[s.status].color} variant="light" sx={{ textTransform: 'none' }}>
                        {CLOSING_STATUS[s.status].label}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </ScrollArea>
        {!data.canEdit && (
          <Text size="xs" color="dimmed" p="md">
            Jadwal ini berlaku untuk semua entitas dan diatur Admin Corpu Pusat. Anda hanya bisa melihatnya.
          </Text>
        )}
      </Surface>

      <SimpleGrid cols={2} spacing="lg" mb="lg" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
        <Surface>
          <Group spacing={8} mb="xs">
            <IconLock size={18} color="#B42318" />
            <Text weight={700}>Setelah tutup buku</Text>
          </Group>
          <List size="sm" spacing={4} styles={{ itemWrapper: { display: 'inline' } }}>
            <List.Item>Saldo tetap terlihat, tetapi tidak bisa dipakai, ditambah, atau dikurangi.</List.Item>
            <List.Item>Top up dan pendaftaran ke kelas berbayar tidak bisa diajukan lagi.</List.Item>
            <List.Item>Permintaan top up yang belum diputuskan ditolak otomatis.</List.Item>
            <List.Item>Sisa saldo ditutup pada 1 Januari saat pergantian tahun.</List.Item>
          </List>
        </Surface>
        <Surface>
          <Group spacing={8} mb="xs">
            <IconLockOpen size={18} color="#0E7C66" />
            <Text weight={700}>Yang tetap berjalan</Text>
          </Group>
          <List size="sm" spacing={4} styles={{ itemWrapper: { display: 'inline' } }}>
            <List.Item>Kursus gratis dan kelas yang sudah diikuti peserta.</List.Item>
            <List.Item>Pengembalian saldo dari pembatalan.</List.Item>
            <List.Item>Keputusan atas pembayaran kelas dan pendaftaran peserta yang masuk sebelum tanggal tutup, sampai 31 Desember.</List.Item>
          </List>
        </Surface>
      </SimpleGrid>

      <Group position="apart" mb="sm">
        <Text weight={700} size="lg">
          Histori per tahun
        </Text>
        <Button variant="default" leftIcon={<IconDownload size={16} />} disabled={!saved.length} onClick={() => download(saved)}>
          Unduh histori
        </Button>
      </Group>
      <History rows={saved} current={data.current} initial={saved.some((r) => r.year === asked) ? asked : null} />
      {editing && <ScheduleModal row={row} onClose={() => setEditing(false)} />}
    </>
  );
}
