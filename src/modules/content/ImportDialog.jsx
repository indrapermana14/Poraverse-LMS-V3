import { useEffect, useRef, useState } from 'react';
import { Alert, Badge, Box, Button, FileButton, Group, List, Modal, Radio, ScrollArea, Stack, Table, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconAlertTriangle, IconDownload, IconFileSpreadsheet, IconInfoCircle, IconUpload } from '@tabler/icons-react';
import { IMPORT_STATUS, downloadChapterTemplate, downloadQuestionTemplate, importChapters, importQuestions } from './contentImport';

const ACCEPT = '.csv,text/csv,.txt,text/plain';

// Impor chapter (`kind="chapter"`) atau soal (`kind="question"`) dari berkas CSV.
// Tidak ada yang berubah sampai pengguna menekan tombol impor di pratinjau;
// hasilnya dikirim lewat onApply({ values, replace }) ke draft editor.
export default function ImportDialog({ opened, onClose, kind = 'chapter', scoring = false, allowed, existingCount = 0, onApply, zIndex = 300 }) {
  const isChapter = kind === 'chapter';
  const noun = isChapter ? 'chapter' : 'soal';
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [reading, setReading] = useState(false);
  const [mode, setMode] = useState('append');
  const [confirming, setConfirming] = useState(false);
  const resetPicker = useRef(null);

  useEffect(() => {
    if (opened) {
      setFile(null);
      setResult(null);
      setMode('append');
      setConfirming(false);
    }
  }, [opened]);

  const read = async (f) => {
    if (!f) return;
    setFile(f);
    setReading(true);
    setConfirming(false);
    try {
      setResult(isChapter ? await importChapters(f) : await importQuestions(f, { scoring, allowed }));
    } catch {
      setResult({ fatal: 'Berkas tidak bisa dibaca. Pastikan berkasnya CSV dari templat halaman ini.', items: [], count: { ready: 0, error: 0, skip: 0 } });
    }
    setReading(false);
    // supaya berkas bernama sama bisa dipilih lagi setelah diperbaiki di Excel
    resetPicker.current?.();
  };

  const ready = result?.count.ready || 0;
  const errors = result?.count.error || 0;
  const skipped = result?.count.skip || 0;
  const replace = mode === 'replace' && existingCount > 0;
  const apply = () => {
    const values = result.items.filter((x) => x.value).map((x) => x.value);
    onApply({ values, replace });
    showNotification({
      color: 'teal',
      title: `${values.length} ${noun} diimpor`,
      message: replace ? `Menggantikan ${existingCount} ${noun} sebelumnya. Periksa dan lengkapi bila perlu.` : 'Ditambahkan di urutan paling akhir. Periksa dan lengkapi bila perlu.',
    });
    onClose();
  };

  return (
    <Modal opened={opened} onClose={onClose} centered size="xl" zIndex={zIndex} closeOnClickOutside={false} title={<Text weight={700}>{isChapter ? 'Impor chapter dari berkas' : 'Impor soal dari berkas'}</Text>}>
      {confirming ? (
        <Stack spacing="md">
          <Alert color="red" icon={<IconAlertTriangle size={18} />} radius="md" title={`Ganti semua ${noun}?`}>
            <Text size="sm">
              {existingCount} {noun} yang sekarang ada akan dihapus dan diganti {ready} {noun} dari berkas <b>{file?.name}</b>. Isi yang dihapus tidak bisa dikembalikan.
            </Text>
          </Alert>
          <Group position="right">
            <Button variant="default" onClick={() => setConfirming(false)}>
              Kembali
            </Button>
            <Button color="red" onClick={apply}>
              Ya, ganti semua
            </Button>
          </Group>
        </Stack>
      ) : (
        <Stack spacing="md">
          <Box sx={{ background: '#F8FAFC', borderRadius: 12, padding: 14 }}>
            <List type="ordered" size="sm" spacing={4}>
              <List.Item>Unduh templat, lalu buka di Excel.</List.Item>
              <List.Item>Isi satu baris untuk satu {noun}. Jangan ubah judul kolomnya.</List.Item>
              <List.Item>Simpan sebagai CSV (File &gt; Save As &gt; “CSV UTF-8”), lalu pilih berkasnya di sini.</List.Item>
            </List>
            <Group spacing="sm" mt="sm">
              <Button variant="default" leftIcon={<IconDownload size={16} />} onClick={() => (isChapter ? downloadChapterTemplate() : downloadQuestionTemplate({ scoring, allowed }))}>
                Unduh templat
              </Button>
              <FileButton onChange={read} accept={ACCEPT} resetRef={resetPicker}>
                {(props) => (
                  <Button {...props} loading={reading} leftIcon={<IconUpload size={16} />} variant={result ? 'default' : 'filled'}>
                    {result ? 'Pilih berkas lain' : 'Pilih berkas CSV'}
                  </Button>
                )}
              </FileButton>
              {file && (
                <Group spacing={6} noWrap>
                  <IconFileSpreadsheet size={16} color="#667085" />
                  <Text size="sm" color="dimmed" lineClamp={1}>
                    {file.name}
                  </Text>
                </Group>
              )}
            </Group>
          </Box>

          {!result && (
            <Group spacing={8} noWrap align="flex-start">
              <IconInfoCircle size={16} color="#667085" style={{ marginTop: 2, flexShrink: 0 }} />
              <Text size="sm" color="dimmed">
                {isChapter
                  ? 'Artikel dan Link diimpor lengkap. Video, Dokumen, dan Kuis hanya diimpor kerangkanya (nama, Learning Hours, ringkasan); berkas dan soalnya Anda lengkapi di halaman ini setelah impor. Video tidak bisa diimpor lewat tautan karena harus diunggah dari perangkat.'
                  : scoring
                    ? 'Semua tipe soal bisa diimpor. Jawaban benar ditulis dengan huruf pilihannya, dan poin diberikan ke pilihan yang benar.'
                    : 'Jawaban benar ditulis dengan huruf pilihannya. Kuis chapter hanya menerima soal pilihan ganda.'}{' '}
                Anda akan melihat pratinjau dulu; belum ada yang berubah sampai Anda menekan tombol impor.
              </Text>
            </Group>
          )}

          {result?.fatal && (
            <Alert color="red" icon={<IconAlertTriangle size={18} />} radius="md" title="Berkas belum bisa dipakai">
              <Text size="sm">{result.fatal}</Text>
            </Alert>
          )}

          {result && !result.fatal && (
            <>
              <Group spacing={8}>
                <Badge color="teal" variant="light" size="lg" sx={{ textTransform: 'none' }}>
                  {ready} siap diimpor
                </Badge>
                {errors > 0 && (
                  <Badge color="red" variant="light" size="lg" sx={{ textTransform: 'none' }}>
                    {errors} perlu diperbaiki
                  </Badge>
                )}
                {skipped > 0 && (
                  <Badge color="gray" variant="light" size="lg" sx={{ textTransform: 'none' }}>
                    {skipped} baris contoh dilewati
                  </Badge>
                )}
              </Group>
              <ScrollArea.Autosize maxHeight={320} sx={{ border: '1px solid #E4E8EE', borderRadius: 12 }}>
                <Table verticalSpacing={8} horizontalSpacing="sm" fontSize="sm">
                  <thead>
                    <tr>
                      <th>{isChapter ? 'Chapter' : 'Soal'}</th>
                      <th>Tipe</th>
                      <th>Status</th>
                      <th>Keterangan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.items.map((it) => (
                      <tr key={it.line}>
                        <td>
                          <Text size="xs" color="dimmed">
                            Baris {it.line}
                          </Text>
                          <Text size="sm" weight={600} lineClamp={2}>
                            {it.title || (isChapter ? 'Tanpa nama' : 'Tanpa pertanyaan')}
                          </Text>
                        </td>
                        <td>
                          <Text size="sm">{it.typeLabel || '-'}</Text>
                          {it.detail && (
                            <Text size="xs" color="dimmed">
                              {it.detail}
                            </Text>
                          )}
                        </td>
                        <td>
                          <Badge color={IMPORT_STATUS[it.status].color} variant="light" sx={{ textTransform: 'none' }}>
                            {IMPORT_STATUS[it.status].label}
                          </Badge>
                        </td>
                        <td>
                          {it.messages.length ? (
                            it.messages.map((m, i) => (
                              <Text key={i} size="xs" color={it.status === 'error' ? 'red' : 'dimmed'}>
                                {m}
                              </Text>
                            ))
                          ) : (
                            <Text size="xs" color="dimmed">
                              Lengkap
                            </Text>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </ScrollArea.Autosize>
              {errors > 0 && (
                <Text size="sm" color="dimmed">
                  Baris yang perlu diperbaiki tidak ikut diimpor. Perbaiki di Excel lalu pilih berkasnya lagi, atau lanjutkan dengan {ready} baris yang siap.
                </Text>
              )}
              {existingCount > 0 && ready > 0 && (
                <Radio.Group value={mode} onChange={setMode} label={`Kelas ini sudah punya ${existingCount} ${noun}`} orientation="vertical" spacing={6}>
                  <Radio value="append" label={`Tambahkan ke yang ada (di urutan paling akhir)`} />
                  <Radio value="replace" label={`Ganti semua: ${existingCount} ${noun} yang ada dihapus`} />
                </Radio.Group>
              )}
            </>
          )}

          <Group position="right">
            <Button variant="default" onClick={onClose}>
              Batal
            </Button>
            <Button color={replace ? 'red' : undefined} disabled={!ready} onClick={() => (replace ? setConfirming(true) : apply())}>
              {ready ? `${replace ? 'Ganti dengan' : 'Impor'} ${ready} ${noun}` : `Impor ${noun}`}
            </Button>
          </Group>
        </Stack>
      )}
    </Modal>
  );
}
