// Tabel laporan (Fase 3, catatan user no. 15): kolom bisa dipilih, baris bisa
// dicentang, paginasi, dan unduh Excel/CSV untuk baris terpilih atau semua
// hasil filter.
import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { Box, Button, Checkbox, Group, Menu, Pagination, ScrollArea, Stack, Table, Text } from '@mantine/core';
import { IconColumns, IconDownload } from '@tabler/icons-react';
import { exportTable } from '@/data/exportTable';

const PAGE = 15;
// Kolom judul (kursus/kelas/pelatihan) diberi ruang lebih supaya tidak patah per kata.
const wide = (c) => c.wide || /kursus|kelas|pelatihan|judul/i.test(c.label);

// columns: [{ key, label, value?: (row) => any, render?: (row) => node, defaultHidden?, align?, noExport? }]
export default function ReportTable({ title, columns, rows }) {
  const [hidden, setHidden] = useState(() => columns.filter((c) => c.defaultHidden).map((c) => c.key));
  const [picked, setPicked] = useState([]);
  const [page, setPage] = useState(1);
  const visible = columns.filter((c) => !hidden.includes(c.key));
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const shown = rows.slice((page - 1) * PAGE, page * PAGE);
  const rowIds = useMemo(() => new Set(rows.map((r) => r.id)), [rows]);

  // Filter berubah: kembali ke halaman 1 dan buang pilihan yang tidak tampil lagi.
  useEffect(() => {
    setPage(1);
    setPicked((p) => p.filter((id) => rowIds.has(id)));
  }, [rowIds]);

  const allOnPage = shown.length > 0 && shown.every((r) => picked.includes(r.id));
  const togglePage = (on) => setPicked((p) => (on ? [...new Set([...p, ...shown.map((r) => r.id)])] : p.filter((id) => !shown.some((r) => r.id === id))));
  const value = (c, r) => (c.value ? c.value(r) : r[c.key]);
  const download = (format, onlyPicked) =>
    exportTable({
      // Tanggal lokal (WIB), bukan UTC.
      title: `${title} ${dayjs().format('YYYY-MM-DD')}`,
      // Kolom aksi (tombol) tidak ikut diunduh.
      columns: visible.filter((c) => !c.noExport).map((c) => ({ key: c.key, label: c.label, value: (r) => value(c, r) })),
      rows: onlyPicked ? rows.filter((r) => picked.includes(r.id)) : rows,
      format,
    });

  return (
    <Box>
      <Group position="apart" mb="sm">
        <Text size="sm" color="dimmed">
          {rows.length.toLocaleString('id-ID')} baris{picked.length ? ` · ${picked.length} dipilih` : ''}
        </Text>
        <Group spacing="sm">
          <Menu position="bottom-end" closeOnItemClick={false} withinPortal>
            <Menu.Target>
              <Button size="xs" variant="default" leftIcon={<IconColumns size={14} />}>
                Kolom ({visible.length}/{columns.length})
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>Kolom yang ditampilkan dan diunduh</Menu.Label>
              {columns.map((c) => (
                <Menu.Item key={c.key} onClick={() => setHidden((h) => (h.includes(c.key) ? h.filter((x) => x !== c.key) : visible.length > 1 ? [...h, c.key] : h))}>
                  <Checkbox size="xs" label={c.label} checked={!hidden.includes(c.key)} readOnly />
                </Menu.Item>
              ))}
            </Menu.Dropdown>
          </Menu>
          <Menu position="bottom-end" withinPortal>
            <Menu.Target>
              <Button size="xs" leftIcon={<IconDownload size={14} />} disabled={!rows.length}>
                Unduh
              </Button>
            </Menu.Target>
            <Menu.Dropdown>
              <Menu.Label>{picked.length ? `${picked.length} baris dipilih` : 'Belum ada baris dipilih'}</Menu.Label>
              <Menu.Item disabled={!picked.length} onClick={() => download('xls', true)}>
                Excel · baris dipilih
              </Menu.Item>
              <Menu.Item disabled={!picked.length} onClick={() => download('csv', true)}>
                CSV · baris dipilih
              </Menu.Item>
              <Menu.Divider />
              <Menu.Label>Semua hasil filter ({rows.length})</Menu.Label>
              <Menu.Item onClick={() => download('xls', false)}>Excel · semua</Menu.Item>
              <Menu.Item onClick={() => download('csv', false)}>CSV · semua</Menu.Item>
            </Menu.Dropdown>
          </Menu>
        </Group>
      </Group>
      <ScrollArea>
        <Table verticalSpacing={8} horizontalSpacing={14} highlightOnHover fontSize="sm" sx={{ minWidth: Math.max(720, visible.length * 120) }}>
          <thead>
            <tr>
              <th style={{ width: 36 }}>
                <Checkbox size="xs" checked={allOnPage} indeterminate={!allOnPage && shown.some((r) => picked.includes(r.id))} onChange={(e) => togglePage(e.currentTarget.checked)} aria-label="Pilih semua baris di halaman ini" />
              </th>
              {visible.map((c) => (
                <th key={c.key} style={{ textAlign: c.align || 'left', whiteSpace: 'nowrap' }}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id}>
                <td>
                  <Checkbox size="xs" checked={picked.includes(r.id)} onChange={(e) => setPicked((p) => (e.currentTarget.checked ? [...p, r.id] : p.filter((x) => x !== r.id)))} aria-label="Pilih baris" />
                </td>
                {visible.map((c) => (
                  <td key={c.key} style={{ textAlign: c.align || 'left', minWidth: wide(c) ? 220 : undefined }}>
                    {c.render ? c.render(r) : value(c, r) ?? '-'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </ScrollArea>
      {!rows.length && (
        <Text size="sm" color="dimmed" align="center" py="lg">
          Tidak ada data untuk filter ini.
        </Text>
      )}
      {pages > 1 && (
        <Stack align="center" mt="md">
          <Pagination page={page} onChange={setPage} total={pages} size="sm" />
        </Stack>
      )}
    </Box>
  );
}
