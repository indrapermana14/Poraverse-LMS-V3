// Penerima Individual Wallet di form Setel anggaran (catatan user 2026-12-15): dipilih
// manual lewat combo box, atau diunggah dari Excel. Hasil unggahan tampil sebagai
// pratinjau yang masih bisa dikurangi atau ditambah sebelum anggaran diterapkan.
import { useState } from 'react';
import { ActionIcon, Box, Button, FileButton, Group, ScrollArea, SegmentedControl, Select, Table, Text } from '@mantine/core';
import { IconDownload, IconFileUpload, IconTrash } from '@tabler/icons-react';
import { parseNippList } from '@/data/walletBudget';

export default function IwRecipientPicker({ staff, value, onChange }) {
  const [mode, setMode] = useState('MANUAL');
  const [upload, setUpload] = useState(null);
  const chosen = value.map((id) => staff.find((p) => p.id === id)).filter(Boolean);
  // Library Excel dimuat saat dipakai saja, supaya halaman lain tidak ikut berat.
  const pickFile = async (file) => {
    if (!file) return;
    try {
      const { readSheet } = await import('read-excel-file/browser');
      const { ids, unknown } = parseNippList(await readSheet(file), staff);
      setUpload({ file: file.name, found: ids.length, unknown });
      if (ids.length) onChange(ids);
    } catch {
      setUpload({ file: file.name, failed: true });
    }
  };
  const downloadFormat = async () => {
    const { default: writeExcelFile } = await import('write-excel-file/browser');
    const sample = staff[0] || { nipp: '118734', name: 'Nama pegawai' };
    await writeExcelFile([
      ['NIPP', 'Nama'],
      [String(sample.nipp), sample.name],
    ]).toFile('format-penerima-individual-wallet.xlsx');
  };
  const adding = mode === 'MANUAL' || !!upload?.found;
  return (
    <Box>
      <Text size="sm" weight={500}>
        Pegawai penerima Individual Wallet{' '}
        <Text component="span" color="red">
          *
        </Text>
      </Text>
      <Text size="xs" color="dimmed" mb={6}>
        {chosen.length.toLocaleString('id-ID')} dari {staff.length.toLocaleString('id-ID')} pegawai dipilih (data contoh prototype). Hanya pegawai terpilih yang menerima saldo.
      </Text>
      <SegmentedControl
        fullWidth
        size="xs"
        mb={8}
        value={mode}
        onChange={setMode}
        data={[
          { value: 'MANUAL', label: 'Pilih manual' },
          { value: 'UPLOAD', label: 'Unggah Excel' },
        ]}
      />
      {mode === 'UPLOAD' && (
        <>
          <Group spacing="xs">
            <FileButton accept=".xlsx" onChange={pickFile}>
              {(props) => (
                <Button {...props} size="xs" leftIcon={<IconFileUpload size={14} />}>
                  {upload ? 'Ganti berkas' : 'Unggah Excel'}
                </Button>
              )}
            </FileButton>
            <Button size="xs" variant="default" leftIcon={<IconDownload size={14} />} onClick={downloadFormat}>
              Unduh format Excel
            </Button>
          </Group>
          <Text size="xs" color={upload && (upload.failed || !upload.found || upload.unknown.length) ? 'orange' : 'dimmed'} mt={4} mb={8}>
            {!upload
              ? 'Berkas .xlsx, NIPP di kolom pertama. Isi berkas menggantikan daftar penerima; hasilnya tampil sebagai pratinjau di bawah.'
              : upload.failed
                ? `${upload.file}: berkas tidak bisa dibaca. Pakai format Excel (.xlsx) yang diunduh dari sini.`
                : !upload.found
                  ? `${upload.file}: tidak ada NIPP yang dikenali, daftar penerima tidak diubah.`
                  : `${upload.file}: ${upload.found} NIPP dipakai.${upload.unknown.length ? ` ${upload.unknown.length} tidak ditemukan: ${upload.unknown.slice(0, 5).join(', ')}${upload.unknown.length > 5 ? ', …' : ''}.` : ''} Periksa pratinjau di bawah; penerima masih bisa dihapus atau ditambah.`}
          </Text>
        </>
      )}
      {adding && (
        <Group spacing="xs" noWrap align="flex-start">
          <Select
            // Dipasang ulang setelah memilih supaya kotak cari kembali kosong.
            key={value.length}
            aria-label="Tambah pegawai penerima"
            placeholder="Cari NIPP atau nama, lalu pilih untuk menambahkan"
            nothingFound="Pegawai tidak ditemukan atau sudah dipilih"
            searchable
            withinPortal
            limit={50}
            maxDropdownHeight={220}
            data={staff.filter((p) => !value.includes(p.id)).map((p) => ({ value: p.id, label: `${p.nipp} · ${p.name} · ${p.entityName}` }))}
            value={null}
            onChange={(id) => id && onChange([...value, id])}
            sx={{ flex: 1 }}
          />
          {mode === 'MANUAL' && chosen.length !== staff.length && (
            <Button size="xs" variant="subtle" mt={3} onClick={() => onChange(staff.map((p) => p.id))}>
              Pilih semua
            </Button>
          )}
        </Group>
      )}
      {chosen.length > 0 && (
        <>
          <Group position="apart" mt={8} mb={4}>
            <Text size="xs" weight={600}>
              {mode === 'UPLOAD' && upload?.found ? 'Pratinjau penerima' : 'Daftar penerima'}
            </Text>
            <Button size="xs" variant="subtle" color="red" compact onClick={() => onChange([])}>
              Kosongkan
            </Button>
          </Group>
          <ScrollArea.Autosize maxHeight={220} sx={{ border: '1px solid #EAECF0', borderRadius: 8 }}>
            {/* Kolom mengikuti lebar panel, bukan lebar minimum tabel bawaan. */}
            <Table verticalSpacing={4} horizontalSpacing={10} fontSize="xs" sx={{ '& tr td:not(#x)': { minWidth: '0 !important' } }}>
              <thead>
                <tr>
                  <th>NIPP</th>
                  <th>Nama</th>
                  <th>Entitas</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {chosen.map((p) => (
                  <tr key={p.id}>
                    <td style={{ whiteSpace: 'nowrap' }}>{p.nipp}</td>
                    <td>{p.name}</td>
                    <td>{p.entityName}</td>
                    <td style={{ width: 32 }}>
                      <ActionIcon size="sm" color="red" variant="subtle" aria-label={`Hapus ${p.name} dari penerima`} onClick={() => onChange(value.filter((id) => id !== p.id))}>
                        <IconTrash size={14} />
                      </ActionIcon>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </ScrollArea.Autosize>
        </>
      )}
    </Box>
  );
}
