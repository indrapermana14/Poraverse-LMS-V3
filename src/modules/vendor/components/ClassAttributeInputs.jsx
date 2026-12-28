// Isian atribut kelas yang perlu dialog atau unggahan (mengikuti LMS lama):
// gambar kelas, Target Wajib Kelas, harga Subcon (margin/lumpsum), dokumen
// pendukung, Subcon penyusun materi, dan contact person.
import { useEffect, useState } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Checkbox,
  FileButton,
  Group,
  Image,
  Modal,
  MultiSelect,
  NumberInput,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
} from '@mantine/core';
import { IconDownload, IconFileText, IconFileUpload, IconPencil, IconPhotoPlus, IconTargetArrow, IconTrash, IconUpload, IconX } from '@tabler/icons-react';
import { useAllSubcons, useLmsWallets, useScope, useVendorContacts } from '@/data/hooks';
import ContactBookModal from './ContactBookModal';
import { entityName, inScope, makerName } from '@/data/rules';
import { uid } from '@/data/db';
import { RESPONDENT_DIRECTORY } from '@/data/seedExtra';
import { parseNippList } from '@/data/walletBudget';
import { DOC_LIMIT, IMAGE_LIMIT, PAYMENT_METHODS, TARGET_GROUPS, TARGET_POSITIONS, emptyTarget, targetCount } from '@/data/classOptions';
import { compressImage } from '@/components/imageTools';
import { formatSize, putVideo } from '@/data/videoStore';

const MODAL_Z = 300; // di atas Drawer (z 200)
const rupiah = (v) => {
  const d = String(v ?? '').replace(/\D/g, '');
  return d ? `Rp ${d.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}` : '';
};
const digits = (v) => String(v ?? '').replace(/\D/g, '');
export const formatRupiah = (n) => (n === '' || n === null || n === undefined ? '-' : `Rp ${Number(n).toLocaleString('id-ID')}`);

function FieldLabel({ children, required, description }) {
  return (
    <Box mb={6}>
      <Text size="sm" weight={500}>
        {children}
        {required && <span style={{ color: '#fa5252' }}> *</span>}
      </Text>
      {description && (
        <Text size="xs" color="dimmed">
          {description}
        </Text>
      )}
    </Box>
  );
}

const ErrorText = ({ children }) =>
  children ? (
    <Text size="xs" color="red" mt={4}>
      {children}
    </Text>
  ) : null;

// ---- Gambar kelas: maks. 3, JPG/PNG, ≤ 2 MB ----
// Kartu kursus menampilkan gambar 2:1 (mis. 280 × 140), banner detail kursus
// lebih lebar; jadi disarankan 1600 × 800 dengan isi penting di tengah.
const IMAGE_SIZE = { width: 1600, height: 800, minWidth: 800, minRatio: 1.6, maxRatio: 2.4 };
const sizeWarning = (img) => {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  if (!w || !h) return null;
  const ratio = w / h;
  if (ratio >= IMAGE_SIZE.minRatio && ratio <= IMAGE_SIZE.maxRatio && w >= IMAGE_SIZE.minWidth) return null;
  const why = w < IMAGE_SIZE.minWidth ? 'terlalu kecil sehingga bisa buram' : ratio < IMAGE_SIZE.minRatio ? 'terlalu tinggi sehingga bagian atas dan bawah terpotong' : 'terlalu lebar sehingga bagian kiri dan kanan terpotong';
  return `${img.name} berukuran ${w} × ${h} piksel, ${why}.`;
};
export function ClassImages({ value = [], onChange, error }) {
  const [problem, setProblem] = useState(null);
  const [warnings, setWarnings] = useState([]);
  const add = async (files) => {
    setProblem(null);
    setWarnings([]);
    const list = Array.isArray(files) ? files : [files].filter(Boolean);
    const room = IMAGE_LIMIT.count - value.length;
    if (list.length > room) setProblem(`Maksimal ${IMAGE_LIMIT.count} gambar per kelas.`);
    const out = [];
    for (const f of list.slice(0, room)) {
      try {
        // eslint-disable-next-line no-await-in-loop
        const img = await compressImage(f, { maxWidth: 900, maxHeight: 520, maxBytes: IMAGE_LIMIT.bytes, quality: 0.78 });
        out.push({ id: uid('img'), name: f.name, dataUrl: img.dataUrl });
        const warn = sizeWarning(img);
        if (warn) setWarnings((x) => [...x, warn]);
      } catch (e) {
        setProblem(e.message);
      }
    }
    if (out.length) onChange([...value, ...out]);
  };
  return (
    <Box id="field-images">
      <FieldLabel required description={`JPG atau PNG, maks. 2 MB per gambar, hingga 3 gambar. Ukuran disarankan ${IMAGE_SIZE.width} × ${IMAGE_SIZE.height} piksel (rasio 2:1, minimal ${IMAGE_SIZE.minWidth} × ${IMAGE_SIZE.minWidth / 2}). Letakkan teks atau logo di tengah: banner di detail kursus lebih lebar, jadi tepi atas dan bawah sedikit terpotong. Gambar pertama dipakai di kartu kursus.`}>
        Gambar kelas
      </FieldLabel>
      <Group spacing="sm" align="stretch">
        {value.map((img) => (
          <Box key={img.id} sx={{ position: 'relative', width: 150, borderRadius: 10, overflow: 'hidden', border: '1px solid #E4E8EE' }}>
            <Image src={img.dataUrl} height={75} fit="cover" alt={img.name} />
            <Text size="xs" px={6} py={4} lineClamp={1}>
              {img.name}
            </Text>
            <ActionIcon
              size="sm"
              radius="xl"
              variant="filled"
              color="red"
              sx={{ position: 'absolute', top: 6, right: 6 }}
              onClick={() => {
                onChange(value.filter((x) => x.id !== img.id));
                setWarnings((ws) => ws.filter((w) => !w.startsWith(`${img.name} `)));
              }}
              aria-label={`Hapus ${img.name}`}
            >
              <IconX size={12} />
            </ActionIcon>
          </Box>
        ))}
        {value.length < IMAGE_LIMIT.count && (
          <FileButton accept="image/png,image/jpeg" multiple onChange={add}>
            {(props) => (
              <Box
                component="button"
                type="button"
                {...props}
                sx={{
                  width: 150,
                  minHeight: 116,
                  borderRadius: 10,
                  border: `2px dashed ${error || problem ? '#FA5252' : '#A8CDEC'}`,
                  background: '#F7FBFE',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 4,
                  color: '#0B5FA5',
                }}
              >
                <IconPhotoPlus size={22} />
                <Text size="xs" weight={600}>
                  Unggah gambar
                </Text>
                <Text size="xs" color="dimmed">
                  {value.length}/{IMAGE_LIMIT.count}
                </Text>
              </Box>
            )}
          </FileButton>
        )}
      </Group>
      <ErrorText>{problem || error}</ErrorText>
      {warnings.map((w) => (
        <Text key={w} size="xs" color="orange.8" mt={4}>
          {w} Disarankan {IMAGE_SIZE.width} × {IMAGE_SIZE.height} piksel.
        </Text>
      ))}
    </Box>
  );
}

// ---- Dokumen pendukung: maks. 3, JPG/PNG/PDF/DOC/DOCX, ≤ 10 MB ----
export function SupportDocuments({ value = [], onChange }) {
  const [problem, setProblem] = useState(null);
  const [busy, setBusy] = useState(false);
  const add = async (files) => {
    setProblem(null);
    const list = Array.isArray(files) ? files : [files].filter(Boolean);
    const room = DOC_LIMIT.count - value.length;
    if (list.length > room) setProblem(`Maksimal ${DOC_LIMIT.count} dokumen per kelas.`);
    setBusy(true);
    const out = [];
    for (const f of list.slice(0, room)) {
      if (!DOC_LIMIT.types.includes(f.type)) {
        setProblem(`${f.name}: format harus JPG, PNG, PDF, DOC, atau DOCX.`);
      } else if (f.size > DOC_LIMIT.bytes) {
        setProblem(`${f.name}: ukuran maksimal 10 MB.`);
      } else {
        const id = uid('doc');
        // eslint-disable-next-line no-await-in-loop
        await putVideo(id, f).catch(() => setProblem('Dokumen gagal disimpan di browser.'));
        out.push({ id, name: f.name, size: f.size, type: f.type });
      }
    }
    setBusy(false);
    if (out.length) onChange([...value, ...out]);
  };
  return (
    <Box id="field-documents">
      <FieldLabel description="Opsional. JPG, PNG, PDF, DOC, atau DOCX, maks. 10 MB per berkas, hingga 3 berkas.">Dokumen pendukung</FieldLabel>
      <Stack spacing={6}>
        {value.map((d) => (
          <Group key={d.id} position="apart" noWrap sx={{ border: '1px solid #E4E8EE', borderRadius: 8, padding: '6px 10px' }}>
            <Group spacing={8} noWrap sx={{ minWidth: 0 }}>
              <IconFileText size={18} color="#0B5FA5" />
              <Text size="sm" lineClamp={1}>
                {d.name}
              </Text>
              <Text size="xs" color="dimmed">
                {formatSize(d.size)}
              </Text>
            </Group>
            <ActionIcon size="sm" color="red" onClick={() => onChange(value.filter((x) => x.id !== d.id))} aria-label={`Hapus ${d.name}`}>
              <IconTrash size={14} />
            </ActionIcon>
          </Group>
        ))}
        {value.length < DOC_LIMIT.count && (
          <FileButton accept={DOC_LIMIT.types.join(',')} multiple onChange={add}>
            {(props) => (
              <Button {...props} variant="outline" leftIcon={<IconUpload size={16} />} loading={busy} sx={{ alignSelf: 'flex-start' }}>
                Unggah dokumen ({value.length}/{DOC_LIMIT.count})
              </Button>
            )}
          </FileButton>
        )}
      </Stack>
      <ErrorText>{problem}</ErrorText>
    </Box>
  );
}

// ---- Target Wajib Kelas ----
const PEOPLE = RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta');

export function targetSummary(target) {
  const t = target || emptyTarget();
  const parts = [
    t.individuals?.length ? `${t.individuals.length} individu` : null,
    t.groups?.length ? `${t.groups.length} grup` : null,
    t.positions?.length ? `${t.positions.length} jabatan` : null,
  ].filter(Boolean);
  return parts.length ? `${parts.join(' · ')} (${targetCount(t)} orang)` : '';
}

// Individu dari berkas Excel (permintaan user 2026-12-28): NIPP di kolom pertama. Isi berkas
// ditambahkan ke pilihan yang sudah ada, tidak menggantikannya, karena grup dan jabatan
// diisi di dialog yang sama. Pola dan pembaca NIPP sama dengan penerima Individual Wallet.
function TargetUpload({ value, onChange }) {
  const [upload, setUpload] = useState(null);
  // Library Excel dimuat saat dipakai saja, supaya halaman lain tidak ikut berat.
  const pickFile = async (file) => {
    if (!file) return;
    try {
      const { readSheet } = await import('read-excel-file/browser');
      const { ids, unknown } = parseNippList(await readSheet(file), PEOPLE);
      const added = ids.filter((id) => !value.includes(id));
      setUpload({ file: file.name, found: ids.length, added: added.length, unknown, n: (upload?.n || 0) + 1 });
      if (added.length) onChange([...value, ...added]);
    } catch {
      setUpload({ file: file.name, failed: true, n: (upload?.n || 0) + 1 });
    }
  };
  const downloadFormat = async () => {
    const { default: writeExcelFile } = await import('write-excel-file/browser');
    await writeExcelFile([
      ['NIPP', 'Nama'],
      ...PEOPLE.slice(0, 2).map((p) => [String(p.nipp), p.name]),
    ]).toFile('format-target-wajib-kelas.xlsx');
  };
  const known = upload && !upload.failed ? upload.found - upload.added : 0;
  const warn = upload && (upload.failed || !upload.found || upload.unknown.length > 0);
  return (
    <Box mt={-6}>
      <Group spacing="xs">
        {/* key: berkas yang sama bisa dipilih lagi setelah diperbaiki. */}
        <FileButton key={upload?.n || 0} accept=".xlsx" onChange={pickFile}>
          {(props) => (
            <Button {...props} size="xs" variant="default" leftIcon={<IconFileUpload size={14} />}>
              Unggah Excel
            </Button>
          )}
        </FileButton>
        <Button size="xs" variant="subtle" leftIcon={<IconDownload size={14} />} onClick={downloadFormat}>
          Unduh format Excel
        </Button>
      </Group>
      <Text size="xs" color={warn ? 'orange.8' : 'dimmed'} mt={4}>
        {!upload
          ? 'Untuk banyak pegawai sekaligus: berkas .xlsx dengan NIPP di kolom pertama. Isi berkas ditambahkan ke daftar Individu di atas.'
          : upload.failed
            ? `${upload.file}: berkas tidak bisa dibaca. Pakai format Excel (.xlsx) yang diunduh dari sini.`
            : !upload.found
              ? `${upload.file}: tidak ada NIPP yang dikenali, daftar Individu tidak diubah.`
              : `${upload.file}: ${upload.added} pegawai ditambahkan.${known ? ` ${known} sudah ada di daftar.` : ''}${upload.unknown.length ? ` ${upload.unknown.length} NIPP tidak ditemukan: ${upload.unknown.slice(0, 5).join(', ')}${upload.unknown.length > 5 ? ', …' : ''}.` : ''}`}
      </Text>
    </Box>
  );
}

// required: metode pembayaran Corporate Wallet mewajibkan target. Peringatan
// tampil langsung, tidak menunggu tombol kirim.
export function TargetField({ value, onChange, error, compact = false, required = false }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(emptyTarget());
  const summary = targetSummary(value);
  const missingRequired = required && !summary;
  const shownError = error?.trim() ? error : missingRequired ? 'Wajib diisi karena metode pembayaran Corporate Wallet.' : error;
  const start = () => {
    setDraft({ ...emptyTarget(), ...(value || {}) });
    setOpen(true);
  };
  const button = (
    <Button
      variant={summary ? 'light' : 'default'}
      leftIcon={summary ? <IconPencil size={14} /> : <IconTargetArrow size={16} />}
      onClick={start}
      size={compact ? 'xs' : 'sm'}
      color={shownError ? 'red' : undefined}
      sx={{ maxWidth: '100%' }}
    >
      <Text component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
        {summary || (missingRequired ? 'Atur target (wajib)' : 'Atur target')}
      </Text>
    </Button>
  );
  return (
    <Box id="field-target">
      {!compact && (
        <FieldLabel
          required={required}
          description={required ? 'Wajib diisi karena metode pembayaran Corporate Wallet. Peserta wajib terdaftar otomatis saat kelas terbit tanpa membayar; pegawai lain tidak bisa ikut.' : 'Opsional untuk Individual, Group, dan Entitas Wallet: peserta di daftar ini melihat kelas sebagai kelas wajib, lalu mendaftar sendiri. Wajib bila Corporate Wallet.'}
        >
          Target Wajib Kelas
        </FieldLabel>
      )}
      {button}
      {!compact && <ErrorText>{shownError}</ErrorText>}
      <Modal opened={open} onClose={() => setOpen(false)} zIndex={MODAL_Z} centered radius="md" size="lg" title={<Text weight={700}>Target Wajib Kelas</Text>}>
        <Stack spacing="md">
          <MultiSelect
            label="Individu"
            placeholder="Cari nama atau NIPP"
            data={PEOPLE.map((p) => ({ value: p.id, label: `${p.name} · ${p.nipp}` }))}
            value={draft.individuals}
            onChange={(v) => setDraft((d) => ({ ...d, individuals: v }))}
            searchable
            zIndex={MODAL_Z + 10}
          />
          {open && <TargetUpload value={draft.individuals || []} onChange={(v) => setDraft((d) => ({ ...d, individuals: v }))} />}
          <MultiSelect
            label="Grup (unit kerja)"
            placeholder="Pilih grup"
            data={TARGET_GROUPS.map((g) => ({ value: g.value, label: `${g.value} · ${g.count} pegawai` }))}
            value={draft.groups}
            onChange={(v) => setDraft((d) => ({ ...d, groups: v }))}
            zIndex={MODAL_Z + 10}
          />
          <MultiSelect
            label="Jabatan"
            placeholder="Pilih jabatan"
            data={TARGET_POSITIONS.map((g) => ({ value: g.value, label: `${g.value} · ${g.count} pegawai` }))}
            value={draft.positions}
            onChange={(v) => setDraft((d) => ({ ...d, positions: v }))}
            zIndex={MODAL_Z + 10}
          />
          <Group position="apart" sx={(t) => ({ background: t.colors.gray[0], borderRadius: 8, padding: '10px 12px' })}>
            <Text size="sm">Total target</Text>
            <Text size="sm" weight={700}>
              {targetCount(draft)} orang
            </Text>
          </Group>
        </Stack>
        <Group position="apart" mt="lg">
          <Button variant="subtle" color="red" onClick={() => setDraft(emptyTarget())}>
            Kosongkan target
          </Button>
          <Group spacing="sm">
            <Button variant="default" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={() => {
                onChange(draft);
                setOpen(false);
              }}
            >
              Simpan target
            </Button>
          </Group>
        </Group>
      </Modal>
    </Box>
  );
}

// ---- Harga Subcon: harga per peserta atau lumpsum (total kelas), margin (%). Total masuk ke Harga Vendor ----
export function SubconPriceField({ cls, onChange, error, disabled, compact = false }) {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState('');
  const [margin, setMargin] = useState('');
  const [lumpsum, setLumpsum] = useState(false);
  const total = price === '' ? null : Math.round(Number(price) * (1 + (Number(margin) || 0) / 100));
  const start = () => {
    setPrice(cls.priceSubcon ?? '');
    setMargin(cls.subconMargin ?? '');
    setLumpsum(!!cls.subconLumpsum);
    setOpen(true);
  };
  const shown = cls.priceSubcon === '' || cls.priceSubcon === null || cls.priceSubcon === undefined ? null : `${formatRupiah(cls.priceSubcon)}${cls.subconLumpsum ? ' (lumpsum)' : ' / peserta'}`;
  const seats = Number(cls.quota) || 0;
  return (
    <Box id="field-priceSubcon">
      {!compact && <FieldLabel required={!disabled}>Harga Subcon</FieldLabel>}
      <Button variant="default" size={compact ? 'xs' : 'sm'} onClick={start} disabled={disabled} color={error ? 'red' : undefined} rightIcon={<IconPencil size={14} />}>
        {disabled ? 'Rp 0 (Corporate Wallet)' : shown || 'Masukkan harga'}
      </Button>
      <ErrorText>{error}</ErrorText>
      <Modal opened={open} onClose={() => setOpen(false)} zIndex={MODAL_Z} centered radius="md" title={<Text weight={700}>Harga Subcon</Text>}>
        <Stack spacing="md">
          <NumberInput label="Harga Subcon (Rp)" placeholder="Masukkan harga" hideControls min={0} parser={digits} formatter={rupiah} value={price === '' ? undefined : Number(price)} onChange={(v) => setPrice(v ?? '')} />
          <NumberInput label="Margin (%)" placeholder="Masukkan margin" hideControls min={0} max={100} precision={1} value={margin === '' ? undefined : Number(margin)} onChange={(v) => setMargin(v ?? '')} />
          <Box>
            <Text size="sm" weight={500} mb={4}>
              Jenis harga
            </Text>
            <SegmentedControl
              fullWidth
              value={lumpsum ? 'lump' : 'per'}
              onChange={(v) => setLumpsum(v === 'lump')}
              data={[
                { value: 'per', label: 'Per peserta' },
                { value: 'lump', label: 'Lumpsum (total kelas)' },
              ]}
            />
          </Box>
          <Box sx={(t) => ({ background: t.colors.gray[0], borderRadius: 8, padding: 12 })}>
            <Text size="sm" weight={600}>
              {lumpsum ? 'Total harga kelas' : 'Total harga per peserta'}: {total === null ? '-' : formatRupiah(total)}
            </Text>
            {!lumpsum && total !== null && seats > 0 && (
              <Text size="sm">
                Perkiraan untuk {seats} peserta maksimum: {formatRupiah(total * seats)}
              </Text>
            )}
            <Text size="xs" color="dimmed">
              Total harga (harga Subcon + margin) masuk ke Harga Vendor{lumpsum ? '' : ' per peserta'}. Harga Subcon hanya berisi nilai harga Subcon.
            </Text>
          </Box>
        </Stack>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setOpen(false)}>
            Batal
          </Button>
          <Button
            disabled={price === ''}
            onClick={() => {
              onChange({ priceSubcon: price, subconMargin: margin, subconLumpsum: lumpsum });
              setOpen(false);
            }}
          >
            Simpan harga
          </Button>
        </Group>
      </Modal>
    </Box>
  );
}

// ---- Subcon penyusun materi (sinkron dengan langkah Materi) ----
// maker: pembuat kelas bila bukan akun yang sedang membuka (Admin mengubah kelas terbit milik Vendor).
export function SubconSelect({ cls, onChange, vendorId, organizerType, maker = null, compact = false, error }) {
  const scope = useScope();
  const subcons = useAllSubcons();
  const options = (subcons.data?.subcons || [])
    .filter((x) => x.status === 'ACTIVE' || x.id === cls.subconId)
    .filter((x) => (vendorId ? x.vendorId === vendorId : organizerType === 'vendor' ? true : scope.kind !== 'admin' || inScope(scope, x.entityId)))
    .map((x) => ({ value: x.id, label: compact ? x.name : `${x.name} · ${x.vendorName}` }));
  const value = cls.materialMode === 'self' ? 'self' : cls.subconId || null;
  return (
    <Select
      id="field-subconId"
      label={compact ? undefined : 'Nama Subcon'}
      description={compact ? undefined : 'Wajib bila materi diserahkan ke Subcon. Pilih "Kerjakan sendiri" bila materi disusun sendiri.'}
      placeholder="Pilih Subcon"
      size={compact ? 'xs' : 'sm'}
      data={[{ value: 'self', label: `Kerjakan sendiri (${maker || makerName(scope)})` }, ...options]}
      value={value}
      onChange={(v) =>
        onChange(v === 'self' ? { materialMode: 'self', subconId: '' } : v ? { materialMode: 'subcon', subconId: v } : { materialMode: '', subconId: '' })
      }
      error={error}
      clearable
      withinPortal
      zIndex={MODAL_Z + 10}
      aria-label="Nama Subcon"
    />
  );
}

// ---- Contact person: pegawai internal atau pihak eksternal ----
export function ContactPersonField({ cls, onChange, errors = {} }) {
  const kind = cls.contactKind || 'internal';
  const scope = useScope();
  const isVendor = scope.kind === 'vendor';
  const contacts = useVendorContacts();
  const [book, setBook] = useState(false);
  const saved = contacts.data || [];
  const picked = saved.find((c) => c.name === cls.contactPerson);
  return (
    <Box>
      <FieldLabel description="Opsional. Orang yang bisa dihubungi peserta tentang kelas ini.">Contact person</FieldLabel>
      <SegmentedControl
        size="xs"
        mb="sm"
        value={kind}
        onChange={(v) => onChange({ contactKind: v, contactPerson: '', contactEmail: '', contactPhone: '' })}
        data={[
          { value: 'internal', label: 'Pegawai internal' },
          { value: 'external', label: 'Eksternal' },
        ]}
      />
      {kind === 'internal' ? (
        <Select
          placeholder="Cari pegawai"
          data={RESPONDENT_DIRECTORY.filter((p) => p.role === 'peserta').map((p) => ({ value: p.name, label: `${p.name} · ${p.nipp}` }))}
          value={cls.contactPerson || null}
          onChange={(v) => onChange({ contactPerson: v || '' })}
          searchable
          clearable
          withinPortal
          zIndex={MODAL_Z + 10}
        />
      ) : (
        <>
        {isVendor && (
          <Group spacing="sm" mb="sm" align="flex-end" noWrap>
            <Select
              label="Pilih dari daftar"
              placeholder={saved.length ? 'Pilih contact person tersimpan' : 'Belum ada yang tersimpan'}
              data={saved.map((c) => ({ value: c.id, label: [c.name, c.email, c.phone].filter(Boolean).join(' · ') }))}
              value={picked?.id || null}
              onChange={(id) => {
                const c = saved.find((x) => x.id === id);
                onChange(c ? { contactPerson: c.name, contactEmail: c.email || '', contactPhone: c.phone || '' } : { contactPerson: '', contactEmail: '', contactPhone: '' });
              }}
              disabled={!saved.length}
              searchable
              clearable
              withinPortal
              zIndex={MODAL_Z + 10}
              sx={{ flex: 1, flexGrow: '1 !important' }}
            />
            <Button variant="subtle" onClick={() => setBook(true)}>
              Kelola daftar
            </Button>
          </Group>
        )}
        <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
          <TextInput placeholder="Nama" value={cls.contactPerson || ''} onChange={(e) => onChange({ contactPerson: e.currentTarget.value })} aria-label="Nama contact person" />
          <TextInput
            id="field-contactEmail"
            placeholder="Email"
            value={cls.contactEmail || ''}
            onChange={(e) => onChange({ contactEmail: e.currentTarget.value })}
            error={errors.contactEmail}
            aria-label="Email contact person"
          />
          <TextInput
            id="field-contactPhone"
            placeholder="Nomor telepon"
            value={cls.contactPhone || ''}
            onChange={(e) => onChange({ contactPhone: e.currentTarget.value })}
            error={errors.contactPhone}
            aria-label="Telepon contact person"
          />
        </SimpleGrid>
        {isVendor && (
          <Text size="xs" color="dimmed" mt={4}>
            Contact person baru tersimpan ke daftar Anda saat pengajuan dikirim.
          </Text>
        )}
        <ContactBookModal opened={book} onClose={() => setBook(false)} zIndex={MODAL_Z + 20} />
        </>
      )}
    </Box>
  );
}


// ---- Wallet pembayar (Corporate/Group/Entitas Wallet) ----
// payerEntityId: permintaan kursus Admin → Vendor. Tagihan mengikuti entitas
// peminta (MOM rapat 2026-12-01), jadi pilihan hanya wallet entitas itu dan
// Vendor tidak bisa menggantinya.
// costLabel: nama biaya yang ditahan (kelas Qubisa memakai "Biaya Qubisa").
export function WalletPicker({ cls, onChange, error, compact = false, payerEntityId = cls.payerEntityId || null, lockPayer = false, costLabel = 'Harga Vendor' }) {
  const wallets = useLmsWallets();
  const list = (wallets.data || []).filter((w) => w.status === 'ACTIVE' && w.type === cls.paymentMethod && (!payerEntityId || w.entityId === payerEntityId));
  const picked = list.find((w) => w.id === cls.walletId);
  const pick = (v) => onChange({ walletId: v || '', ...(payerEntityId ? { payerEntityId } : {}) });
  // Satu-satunya wallet entitas peminta langsung dipilih.
  useEffect(() => {
    if (payerEntityId && !wallets.isLoading && list.length === 1 && cls.walletId !== list[0].id) pick(list[0].id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [payerEntityId, wallets.isLoading, list.length, cls.paymentMethod]);
  const entityLabel = payerEntityId ? entityName(payerEntityId) : '';
  const need = Number(cls.priceVendor) || 0;
  const avail = (w) => (w.available ?? w.balance);
  const short = picked && need > avail(picked);
  return (
    <Box id="field-walletId">
      <Select
        label={compact ? undefined : 'Wallet pembayar'}
        withAsterisk={!compact}
        size={compact ? 'xs' : 'sm'}
        description={
          compact
            ? undefined
            : payerEntityId
              ? `Tagihan permintaan masuk ke wallet entitas ${lockPayer ? 'peminta' : 'Anda'} (${entityLabel}). Target Wajib Kelas boleh dari entitas lain.`
              : `${costLabel} ditahan saat kelas terbit, lalu dipotong setelah approver menyetujui.`
        }
        disabled={lockPayer && !!picked}
        placeholder={list.length ? 'Pilih wallet' : payerEntityId ? `Entitas ${entityLabel} belum punya ${PAYMENT_METHODS[cls.paymentMethod]?.label || 'wallet'} aktif` : `Belum ada ${PAYMENT_METHODS[cls.paymentMethod]?.label || 'wallet'} aktif`}
        // Entitas Wallet hanya berlaku untuk entitas pemiliknya, jadi nama entitasnya ikut ditampilkan.
        data={list.map((w) => ({ value: w.id, label: compact ? w.name : `${w.name}${w.type === 'EW' ? ` · ${w.entityName}` : ''} · tersedia ${formatRupiah(avail(w))}` }))}
        value={cls.walletId || null}
        onChange={pick}
        error={error || (short ? ' ' : null)}
        searchable
        withinPortal
        zIndex={MODAL_Z + 10}
        aria-label="Wallet pembayar"
      />
      {!compact && picked && (
        <Text size="xs" mt={4} color={short ? 'red' : 'dimmed'}>
          Tersedia {formatRupiah(avail(picked))} · {costLabel} {formatRupiah(need)}
          {short ? ` — saldo kurang ${formatRupiah(need - avail(picked))}, kelas tidak bisa diterbitkan.` : ' — ditahan saat terbit sampai approver menyetujui.'}
          {picked.type === 'EW' ? ` Hanya pegawai ${picked.entityName} yang bisa mendaftar.` : ''}
        </Text>
      )}
    </Box>
  );
}
