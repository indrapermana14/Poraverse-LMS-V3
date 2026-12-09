// Tombol "Unduh data" untuk halaman dashboard dan analitik (catatan user 2026-12-08):
// pengguna mencentang data yang ingin diunduh, memilih Excel atau CSV, lalu mendapat
// satu berkas berisi tabel tiap data yang dipilih. Isi berkas mengikuti filter halaman.
import { useState } from 'react';
import dayjs from 'dayjs';
import { Box, Button, Checkbox, Group, Popover, ScrollArea, SegmentedControl, Stack, Text } from '@mantine/core';
import { IconDownload } from '@tabler/icons-react';
import { exportSheets } from '@/data/exportTable';

// title: nama berkas dan judul di dalamnya. note: keterangan filter yang sedang dipakai.
// datasets: [{ key, label, columns: [{ label, value: (row) => any }], rows }]
export default function DataDownload({ title, note, datasets, label = 'Unduh data', size = 'sm', variant = 'default', position = 'bottom-end' }) {
  const [opened, setOpened] = useState(false);
  const [off, setOff] = useState([]);
  const [format, setFormat] = useState('xls');
  const filled = datasets.filter((d) => d.rows.length > 0);
  const picked = filled.filter((d) => !off.includes(d.key));
  const toggle = (key) => setOff((x) => (x.includes(key) ? x.filter((k) => k !== key) : [...x, key]));
  const download = () => {
    exportSheets({
      // Tanggal lokal (WIB), bukan UTC: unduhan pukul 00.00–07.00 tidak lagi bertanggal kemarin.
      title: `${title} ${dayjs().format('YYYY-MM-DD')}`,
      note,
      sheets: picked.map((d) => ({ title: d.label, columns: d.columns, rows: d.rows })),
      format,
    });
    setOpened(false);
  };
  return (
    <Popover opened={opened} onChange={setOpened} position={position} width={320} shadow="md" withinPortal>
      <Popover.Target>
        <Button size={size} variant={variant} leftIcon={<IconDownload size={16} />} onClick={() => setOpened((o) => !o)} disabled={!filled.length}>
          {label}
        </Button>
      </Popover.Target>
      <Popover.Dropdown>
        <Stack spacing="sm">
          <Box>
            <Text size="sm" weight={700}>
              Pilih data yang ingin diunduh
            </Text>
            <Text size="xs" color="dimmed">
              Isinya mengikuti filter yang sedang dipakai di halaman ini.
            </Text>
          </Box>
          {filled.length > 1 && (
            <Checkbox
              size="xs"
              label="Pilih semua"
              checked={picked.length === filled.length}
              indeterminate={picked.length > 0 && picked.length < filled.length}
              onChange={(e) => setOff(e.currentTarget.checked ? [] : filled.map((d) => d.key))}
            />
          )}
          <ScrollArea.Autosize maxHeight={260}>
            <Stack spacing={8}>
              {datasets.map((d) => (
                <Checkbox
                  key={d.key}
                  size="xs"
                  disabled={!d.rows.length}
                  checked={d.rows.length > 0 && !off.includes(d.key)}
                  onChange={() => toggle(d.key)}
                  label={
                    <Group spacing={6} noWrap>
                      <Text size="sm">{d.label}</Text>
                      <Text size="xs" color="dimmed" sx={{ whiteSpace: 'nowrap' }}>
                        {d.rows.length ? `${d.rows.length.toLocaleString('id-ID')} baris` : 'kosong'}
                      </Text>
                    </Group>
                  }
                />
              ))}
            </Stack>
          </ScrollArea.Autosize>
          <SegmentedControl
            size="xs"
            fullWidth
            aria-label="Format berkas"
            value={format}
            onChange={setFormat}
            data={[
              { value: 'xls', label: 'Excel (.xls)' },
              { value: 'csv', label: 'CSV' },
            ]}
          />
          <Button size="sm" leftIcon={<IconDownload size={16} />} disabled={!picked.length} onClick={download}>
            {picked.length ? `Unduh ${picked.length} data` : 'Pilih minimal satu data'}
          </Button>
        </Stack>
      </Popover.Dropdown>
    </Popover>
  );
}

// Pembantu menulis kolom: col('Judul', (r) => r.nilai) atau col('Judul', 'kunci').
export const col = (label, value) => ({ label, value: typeof value === 'function' ? value : (r) => r[value] });
