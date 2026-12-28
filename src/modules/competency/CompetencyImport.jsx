// Kompetensi lewat Excel (usulan layar tahap 2, 2026-12-28): Unduh format Excel,
// Unggah Excel, lalu pratinjau Baru / Berubah / Tidak berubah / Salah sebelum
// disimpan. Hanya untuk pengelola kamus (Admin Corpu Pusat dan Superadmin).
import { useRef, useState } from 'react';
import { Badge, Box, Button, FileButton, Group, Modal, Table, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconDownload, IconFileUpload } from '@tabler/icons-react';
import { useImportCompetencies } from '@/data/hooks';
import { IMPORT_STATUS, competencyFormatSheets, planCompetencyImport } from '@/data/competencyImport';
import { downloadWorkbook } from '@/components/download';

const STATUS_ORDER = ['NEW', 'CHANGED', 'SAME', 'ERROR'];

function PreviewModal({ upload, onClose }) {
  const save = useImportCompetencies();
  const [only, setOnly] = useState(null);
  const { rows, counts } = upload;
  const toSave = rows.filter((r) => r.status === 'NEW' || r.status === 'CHANGED');
  const shown = only ? rows.filter((r) => r.status === only) : rows;
  const submit = () => save.mutate({ rows: toSave.map((r) => ({ row: r.row, item: r.item, groupName: r.groupName })) }, { onSuccess: onClose });

  return (
    <Modal
      opened
      onClose={onClose}
      size="min(920px, 100%)"
      closeOnClickOutside={false}
      title={
        <Text weight={700} sx={{ wordBreak: 'break-word' }}>
          Pratinjau unggahan: {upload.file}
        </Text>
      }
    >
      <Group spacing={8} mb={6}>
        {STATUS_ORDER.map((s) => (
          <Badge
            key={s}
            component="button"
            type="button"
            size="lg"
            color={IMPORT_STATUS[s].color}
            variant={only === s ? 'filled' : 'light'}
            aria-pressed={only === s}
            onClick={() => setOnly(only === s ? null : s)}
            sx={{ textTransform: 'none', cursor: 'pointer' }}
          >
            {IMPORT_STATUS[s].label} {counts[s]}
          </Badge>
        ))}
      </Group>
      <Text size="xs" color="dimmed" mb="sm">
        Klik salah satu status untuk menyaring tabel. Baris Salah tidak ikut disimpan; perbaiki di berkas lalu unggah lagi. Kompetensi yang tidak ada di berkas tidak diubah, tidak diarsipkan, dan tidak dihapus.
      </Text>

      <Box sx={{ overflow: 'auto', maxHeight: '55vh', border: '1px solid #EAECF0', borderRadius: 8 }}>
        <Table verticalSpacing={6} fontSize="sm" sx={{ minWidth: 680, tableLayout: 'fixed', '& td': { wordBreak: 'break-word' }, '& thead th': { position: 'sticky', top: 0, background: '#fff', zIndex: 1 } }}>
          <thead>
            <tr>
              <th style={{ width: 60 }}>Baris</th>
              <th style={{ width: '28%' }}>Kompetensi</th>
              <th style={{ width: 140 }}>Klasifikasi</th>
              <th style={{ width: 120 }}>Status</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.row}>
                <td>{r.row}</td>
                <td>{r.name}</td>
                <td>{r.classification}</td>
                <td>
                  <Badge size="sm" variant="light" color={IMPORT_STATUS[r.status].color} sx={{ textTransform: 'none' }}>
                    {IMPORT_STATUS[r.status].label}
                  </Badge>
                </td>
                <td>
                  <Text size="sm" color={r.status === 'ERROR' ? 'red' : undefined}>
                    {r.note}
                  </Text>
                </td>
              </tr>
            ))}
            {!shown.length && (
              <tr>
                <td colSpan={5}>
                  <Text size="sm" color="dimmed" align="center" py="sm">
                    Tidak ada baris berstatus {IMPORT_STATUS[only].label}.
                  </Text>
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </Box>

      {!toSave.length && (
        <Text size="sm" color="dimmed" mt="sm">
          Tidak ada kompetensi baru atau berubah di berkas ini, jadi tidak ada yang perlu disimpan.
        </Text>
      )}
      <Group position="right" mt="md">
        <Button variant="default" onClick={onClose}>
          Batal
        </Button>
        <Button onClick={submit} disabled={!toSave.length} loading={save.isLoading}>
          Simpan {toSave.length} kompetensi
        </Button>
      </Group>
    </Modal>
  );
}

// data: { items, groups } dari useCompetencyAdmin.
export default function CompetencyImport({ data }) {
  const [upload, setUpload] = useState(null);
  const [reading, setReading] = useState(false);
  const resetRef = useRef(null);
  const reject = (message) => showNotification({ title: 'Berkas tidak bisa dipakai', message, color: 'red', autoClose: 8000 });
  // Library Excel dimuat saat dipakai saja, supaya halaman lain tidak ikut berat.
  const pickFile = async (file) => {
    // Berkas yang sama bisa dipilih lagi setelah diperbaiki.
    resetRef.current?.();
    if (!file) return;
    if (!/\.xlsx$/i.test(file.name)) return reject(`${file.name} bukan berkas Excel .xlsx. Pakai berkas dari tombol "Unduh format Excel".`);
    setReading(true);
    let sheet;
    try {
      const { readSheet } = await import('read-excel-file/browser');
      sheet = await readSheet(file);
    } catch {
      setReading(false);
      return reject(`${file.name} tidak bisa dibaca. Pakai berkas Excel (.xlsx) dari tombol "Unduh format Excel".`);
    }
    setReading(false);
    const plan = planCompetencyImport(sheet, data);
    if (plan.error) return reject(`${file.name}: ${plan.error}`);
    setUpload({ file: file.name, ...plan });
  };

  return (
    <>
      <Button variant="default" leftIcon={<IconDownload size={16} />} onClick={() => downloadWorkbook('format-unggah-kompetensi', competencyFormatSheets(data))}>
        Unduh format Excel
      </Button>
      <FileButton accept=".xlsx" onChange={pickFile} resetRef={resetRef}>
        {(props) => (
          <Button {...props} leftIcon={<IconFileUpload size={16} />} loading={reading}>
            Unggah Excel
          </Button>
        )}
      </FileButton>
      {upload && <PreviewModal upload={upload} onClose={() => setUpload(null)} />}
    </>
  );
}
