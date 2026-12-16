// Harga Vendor (mengikuti LMS lama): aktif bila metode pembayaran Corporate
// atau Group Wallet. Dua cara: Import berkas RAB + total pembulatan (otomatis
// lumpsum), atau Manual lewat tabel item dengan pajak dan Management Fee.
import { useState } from 'react';
import {
  ActionIcon,
  Alert,
  Box,
  Button,
  Checkbox,
  FileButton,
  Group,
  Modal,
  NumberInput,
  Radio,
  ScrollArea,
  Select,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconDownload, IconFileSpreadsheet, IconPencil, IconPlus, IconTrash, IconUpload } from '@tabler/icons-react';
import { uid } from '@/data/db';
import { formatSize, putVideo } from '@/data/videoStore';
import { VENDOR_PRICE_CATEGORIES, VENDOR_PRICE_ITEMS, VENDOR_PRICE_UNITS, vendorItemTotal, vendorPriceTotals } from '@/data/classOptions';

const Z = 300;
const MAX_FILE = 10 * 1024 * 1024;
const rp = (n) => `Rp ${Math.round(Number(n) || 0).toLocaleString('id-ID')}`;
const fmt = (v) => {
  const d = String(v ?? '').replace(/\D/g, '');
  return d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
};
const digits = (v) => String(v ?? '').replace(/\D/g, '');
const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));

const newRow = (preset) => ({
  id: uid('vp'),
  item: preset?.item || '',
  category: preset?.category || '',
  batches: 1,
  unit1: preset?.unit1 || '',
  qty1: 1,
  unit2: preset?.unit2 || '',
  qty2: 1,
  tax: 0,
  unitPrice: preset?.unitPrice ?? '',
});

function downloadRabTemplate() {
  const head = ['Nama item', 'Kategori', 'Jumlah batch', 'Satuan pertama', 'Jumlah satuan pertama', 'Satuan kedua', 'Jumlah satuan kedua', 'Pajak (%)', 'Harga satuan (Rp)', 'Total Harga RAB'];
  const rows = VENDOR_PRICE_ITEMS.slice(0, 3).map((p) => [p.item, VENDOR_PRICE_CATEGORIES.find((c) => c.value === p.category)?.label, 1, p.unit1, 1, p.unit2, 1, 0, p.unitPrice, '']);
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const csv = [head, ...rows].map((r) => r.map(q).join(';')).join('\r\n');
  const el = document.createElement('a');
  el.href = URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv;charset=utf-8' }));
  el.download = 'template-harga-vendor-rab.csv';
  document.body.appendChild(el);
  el.click();
  el.remove();
  URL.revokeObjectURL(el.href);
}

// Baca kolom "Total Harga RAB" dari CSV (dijumlah). Berkas Excel tidak
// dibaca (tanpa library), totalnya diisi manual.
async function readRabTotal(file) {
  if (!/\.csv$/i.test(file.name)) return null;
  const lines = (await file.text()).replace(/^﻿/, '').split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) return null;
  const sep = lines[0].includes(';') ? ';' : ',';
  const cells = (l) => l.split(sep).map((c) => c.replace(/^"|"$/g, '').trim());
  const idx = cells(lines[0]).findIndex((h) => /total harga rab/i.test(h));
  if (idx < 0) return null;
  const sum = lines.slice(1).reduce((s, l) => s + (Number(String(cells(l)[idx] || '').replace(/\D/g, '')) || 0), 0);
  return sum || null;
}

export default function VendorPriceField({ cls, onChange, enabled, compact = false }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState('manual');
  const [rows, setRows] = useState([]);
  const [fee, setFee] = useState(0);
  const [lumpsum, setLumpsum] = useState(false);
  const [file, setFile] = useState(null);
  const [total, setTotal] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState({});
  const [pick, setPick] = useState(null);
  const [search, setSearch] = useState('');

  const start = () => {
    setMode(cls.vendorPriceMode || 'manual');
    setRows((cls.vendorPriceItems || []).map((r) => ({ ...r })));
    setFee(cls.vendorMgmtFee ?? 0);
    setLumpsum(!!cls.vendorLumpsum);
    setFile(cls.vendorPriceFile || null);
    setTotal(cls.vendorPriceMode === 'import' ? cls.priceVendor ?? '' : '');
    setNote('');
    setErrors({});
    setOpen(true);
  };

  const sums = vendorPriceTotals(rows, fee);
  const setRow = (id, patch) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const onFile = async (f) => {
    setErrors((e) => ({ ...e, file: null }));
    if (!f) return;
    if (!/\.(xls|xlsx|csv)$/i.test(f.name)) return setErrors((e) => ({ ...e, file: 'Format berkas harus .xls, .xlsx, atau .csv.' }));
    if (f.size > MAX_FILE) return setErrors((e) => ({ ...e, file: 'Ukuran berkas maksimal 10 MB.' }));
    const id = uid('rab');
    await putVideo(id, f).catch(() => null);
    setFile({ id, name: f.name, size: f.size });
    const auto = await readRabTotal(f).catch(() => null);
    if (auto) {
      setTotal(auto);
      setNote('Terisi otomatis dari kolom Total Harga RAB. Anda tetap dapat mengubahnya.');
    } else setNote('Kolom Total Harga RAB tidak terbaca dari berkas, silakan diisi manual.');
  };

  const save = () => {
    if (mode === 'import') {
      const e = { file: file ? null : 'File tidak boleh kosong', total: Number(total) >= 1 ? null : 'Total harga tidak boleh kosong' };
      setErrors(e);
      if (e.file || e.total) return;
      onChange({ vendorPriceMode: 'import', vendorPriceFile: file, vendorLumpsum: true, priceVendor: Number(total) });
    } else {
      const bad = rows.filter((r) => !r.item.trim() || !r.category || !(Number(r.unitPrice) > 0));
      const e = { rows: !rows.length ? 'Tambahkan minimal satu item.' : bad.length ? 'Lengkapi nama item, kategori, dan harga satuan setiap baris.' : null };
      setErrors(e);
      if (e.rows) return;
      onChange({ vendorPriceMode: 'manual', vendorPriceItems: rows, vendorMgmtFee: Number(fee) || 0, vendorLumpsum: lumpsum, priceVendor: Math.round(sums.grand) });
    }
    setOpen(false);
  };

  // RAB bisa dipakai di semua metode pembayaran (2026-11-30). Individual Wallet:
  // otomatis dari Subcon + margin sampai Vendor memilih mengisi lewat RAB.
  const rab = ['import', 'manual'].includes(cls.vendorPriceMode);
  const editable = enabled || rab;
  const shown =
    cls.priceVendor !== '' && cls.priceVendor !== null && cls.priceVendor !== undefined && Number(cls.priceVendor) > 0
      ? `${rp(cls.priceVendor)}${cls.vendorLumpsum || (!editable && cls.subconLumpsum) ? ' (lumpsum)' : editable ? '' : ' / peserta'}`
      : null;
  // Kembali ke harga otomatis (hanya untuk metode selain Corporate/Group Wallet).
  const clearRab = () => onChange({ vendorPriceMode: '', vendorPriceItems: [], vendorMgmtFee: 0, vendorLumpsum: false, vendorPriceFile: null, priceVendor: '' });

  return (
    <Box id="field-priceVendor">
      {!compact && (
        <Text size="sm" weight={500} mb={6}>
          Harga Vendor
        </Text>
      )}
      {editable ? (
        <Group spacing={6} noWrap>
          <Button variant="default" size={compact ? 'xs' : 'sm'} onClick={start} rightIcon={<IconPencil size={14} />}>
            {shown || 'Atur harga Vendor'}
          </Button>
          {rab && !enabled && (
            <Button variant="subtle" size="xs" onClick={clearRab}>
              Pakai otomatis
            </Button>
          )}
        </Group>
      ) : (
        <Group spacing={8} noWrap mt={compact ? 0 : 4}>
          <Text size="sm" color="dimmed">
            {shown || '-'}
          </Text>
          <Button variant="light" size="xs" onClick={start} leftIcon={<IconFileSpreadsheet size={14} />}>
            Isi dengan RAB
          </Button>
        </Group>
      )}
      {!compact && (
        <Text size="xs" color="dimmed" mt={4}>
          {enabled
            ? 'Diisi lewat import RAB atau tabel item (Corporate, Group, atau Entitas Wallet).'
            : rab
              ? 'Diisi lewat RAB. Pilih "Pakai otomatis" untuk kembali ke harga Subcon + margin.'
              : 'Otomatis dari harga Subcon + margin, atau isi lewat RAB (import atau tabel item).'}
        </Text>
      )}

      <Modal opened={open} onClose={() => setOpen(false)} zIndex={Z} size="90%" centered radius="md" title={<Text weight={700}>Harga Vendor</Text>}>
        <Radio.Group value={mode} onChange={setMode} label="Pilih harga Vendor" orientation="vertical" spacing="sm" mb="md">
          <Radio value="import" label={<Text size="sm"><b>Import</b> · unduh template, lalu unggah RAB dan isi total pembulatan harga.</Text>} />
          <Radio value="manual" label={<Text size="sm"><b>Manual</b> · pilih item Vendor dan hitung di tabel.</Text>} />
        </Radio.Group>

        {mode === 'import' ? (
          <Stack spacing="md" sx={{ maxWidth: 560 }}>
            <Button variant="subtle" leftIcon={<IconDownload size={16} />} onClick={downloadRabTemplate} sx={{ alignSelf: 'flex-start' }}>
              Unduh template
            </Button>
            <Box>
              <Text size="sm" weight={500}>
                Unggah berkas <span style={{ color: '#fa5252' }}>*</span>
              </Text>
              <Text size="xs" color="dimmed" mb={6}>
                .xls, .xlsx, atau .csv, maks. 10 MB.
              </Text>
              <Group spacing="sm">
                <FileButton accept=".xls,.xlsx,.csv" onChange={onFile}>
                  {(props) => (
                    <Button {...props} variant="outline" leftIcon={<IconUpload size={16} />}>
                      {file ? 'Ganti berkas' : 'Pilih berkas'}
                    </Button>
                  )}
                </FileButton>
                {file && (
                  <Group spacing={6}>
                    <IconFileSpreadsheet size={18} color="#0B5FA5" />
                    <Text size="sm">{file.name}</Text>
                    <Text size="xs" color="dimmed">
                      {formatSize(file.size)}
                    </Text>
                  </Group>
                )}
              </Group>
              {errors.file && (
                <Text size="xs" color="red" mt={4}>
                  {errors.file}
                </Text>
              )}
            </Box>
            <NumberInput
              label="Total pembulatan harga (Rp)"
              withAsterisk
              description={note || null}
              placeholder="Masukkan total harga"
              hideControls
              min={0}
              parser={digits}
              formatter={fmt}
              value={num(total)}
              onChange={(v) => setTotal(v ?? '')}
              error={errors.total}
            />
            <Checkbox label="Tetapkan harga lumpsum" checked disabled />
          </Stack>
        ) : (
          <Stack spacing="sm">
            <Group position="apart" align="flex-end">
              <Group spacing="sm" align="flex-end" sx={{ maxWidth: '100%' }}>
                <Select
                  label="Cari item Vendor"
                  placeholder="Ketik nama item"
                  data={VENDOR_PRICE_ITEMS.map((p) => ({ value: p.item, label: `${p.item} · ${rp(p.unitPrice)}` }))}
                  value={pick}
                  searchValue={search}
                  onSearchChange={setSearch}
                  onChange={(v) => {
                    const preset = VENDOR_PRICE_ITEMS.find((p) => p.item === v);
                    if (preset) setRows((rs) => [...rs, newRow(preset)]);
                    setPick(null);
                    setSearch('');
                  }}
                  searchable
                  clearable
                  withinPortal
                  zIndex={Z + 10}
                  sx={{ width: 360, maxWidth: '100%' }}
                />
                <Button variant="outline" leftIcon={<IconPlus size={16} />} onClick={() => setRows((rs) => [...rs, newRow()])}>
                  Tambah baris
                </Button>
              </Group>
              <Checkbox label="Tetapkan harga lumpsum" checked={lumpsum} onChange={(e) => setLumpsum(e.currentTarget.checked)} />
            </Group>
            <ScrollArea type="auto">
              <Box component="table" sx={{ borderCollapse: 'collapse', width: 'max-content', minWidth: '100%', fontSize: 13, '& th': { textAlign: 'left', fontSize: 11, fontWeight: 700, color: '#667085', textTransform: 'uppercase', padding: '10px 8px', background: '#F8FAFC', whiteSpace: 'nowrap' }, '& td': { padding: '6px 8px', borderBottom: '1px solid #F2F4F7', verticalAlign: 'middle' } }}>
                <thead>
                  <tr>
                    {['No.', 'Nama item', 'Kategori', 'Jumlah batch', 'Satuan pertama', 'Jumlah satuan pertama', 'Satuan kedua', 'Jumlah satuan kedua', 'Pajak (%)', 'Harga satuan', 'Total harga', 'Aksi'].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td>
                        <TextInput size="xs" w={220} value={r.item} onChange={(e) => setRow(r.id, { item: e.currentTarget.value })} error={errors.rows && !r.item.trim()} aria-label={`Nama item ${i + 1}`} />
                      </td>
                      <td>
                        <Select size="xs" w={210} data={VENDOR_PRICE_CATEGORIES} value={r.category || null} onChange={(v) => setRow(r.id, { category: v || '' })} error={errors.rows && !r.category} withinPortal zIndex={Z + 10} aria-label={`Kategori item ${i + 1}`} />
                      </td>
                      <td>
                        <NumberInput size="xs" w={80} min={0} hideControls value={num(r.batches)} onChange={(v) => setRow(r.id, { batches: v ?? 0 })} />
                      </td>
                      <td>
                        <Select size="xs" w={110} data={VENDOR_PRICE_UNITS} value={r.unit1 || null} onChange={(v) => setRow(r.id, { unit1: v || '' })} withinPortal zIndex={Z + 10} />
                      </td>
                      <td>
                        <NumberInput size="xs" w={90} min={0} hideControls value={num(r.qty1)} onChange={(v) => setRow(r.id, { qty1: v ?? 0 })} />
                      </td>
                      <td>
                        <Select size="xs" w={110} data={VENDOR_PRICE_UNITS} value={r.unit2 || null} onChange={(v) => setRow(r.id, { unit2: v || '' })} withinPortal zIndex={Z + 10} clearable />
                      </td>
                      <td>
                        <NumberInput size="xs" w={90} min={0} hideControls value={num(r.qty2)} onChange={(v) => setRow(r.id, { qty2: v ?? 0 })} />
                      </td>
                      <td>
                        <NumberInput size="xs" w={70} min={0} max={100} hideControls value={num(r.tax)} onChange={(v) => setRow(r.id, { tax: v ?? 0 })} />
                      </td>
                      <td>
                        <NumberInput size="xs" w={130} min={0} hideControls parser={digits} formatter={fmt} value={num(r.unitPrice)} onChange={(v) => setRow(r.id, { unitPrice: v ?? '' })} error={errors.rows && !(Number(r.unitPrice) > 0)} aria-label={`Harga satuan item ${i + 1}`} />
                      </td>
                      <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{rp(vendorItemTotal(r))}</td>
                      <td>
                        <ActionIcon color="red" size="sm" onClick={() => setRows((rs) => rs.filter((x) => x.id !== r.id))} aria-label={`Hapus item ${i + 1}`}>
                          <IconTrash size={14} />
                        </ActionIcon>
                      </td>
                    </tr>
                  ))}
                  {sums.academic > 0 && (
                    <tr style={{ background: '#F8FAFC' }}>
                      <td />
                      <td colSpan={7}>
                        <Text size="sm" weight={600}>
                          Management Fee (Akademik)
                        </Text>
                        <Text size="xs" color="dimmed">
                          Persentase dari total biaya akademik ({rp(sums.academic)}).
                        </Text>
                      </td>
                      <td>
                        <NumberInput size="xs" w={70} min={0} max={100} hideControls value={num(fee)} onChange={(v) => setFee(v ?? 0)} aria-label="Management fee persen" />
                      </td>
                      <td />
                      <td style={{ whiteSpace: 'nowrap', fontWeight: 600 }}>{rp(sums.fee)}</td>
                      <td />
                    </tr>
                  )}
                  {rows.length === 0 && (
                    <tr>
                      <td colSpan={12} style={{ textAlign: 'center', color: '#667085', padding: 24 }}>
                        Belum ada item. Cari item Vendor atau tambah baris.
                      </td>
                    </tr>
                  )}
                </tbody>
              </Box>
            </ScrollArea>
            {errors.rows && (
              <Alert color="red" radius="md">
                {errors.rows}
              </Alert>
            )}
            <Group position="right" spacing="xl">
              {[
                ['Akademik', sums.academic + sums.fee],
                ['Pendukung', sums.support],
                ['Akomodasi', sums.accommodation],
              ].map(([l, v]) => (
                <Box key={l} sx={{ textAlign: 'right' }}>
                  <Text size="xs" color="dimmed">
                    Total {l}
                  </Text>
                  <Text size="sm" weight={600}>
                    {rp(v)}
                  </Text>
                </Box>
              ))}
              <Box sx={{ textAlign: 'right' }}>
                <Text size="xs" color="dimmed">
                  Total harga Vendor
                </Text>
                <Text weight={800} color="pelindo">
                  {rp(sums.grand)}
                </Text>
              </Box>
            </Group>
          </Stack>
        )}

        <Group position="apart" mt="lg">
          <Button variant="default" onClick={() => setOpen(false)}>
            Kembali
          </Button>
          <Group spacing="sm">
            {mode === 'manual' && (
              <Button
                variant="outline"
                onClick={() => {
                  setRows([]);
                  setFee(0);
                  setErrors({});
                }}
              >
                Reset form
              </Button>
            )}
            <Button onClick={save}>Simpan</Button>
          </Group>
        </Group>
      </Modal>
    </Box>
  );
}
