// Kolom tabel Atribut Kelas, urutannya mengikuti tabel LMS lama. Isian
// sederhana diisi langsung; isian yang butuh dialog membuka form kelas.
import { Button, Checkbox, Group, NumberInput, Select, Switch, Text, TextInput } from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { CERT_TYPES, METHODS, classTrainerIds, evalLevelPatch, evalLocksTests, paymentPatch, salesCloseApplies, unlimitedAllowed } from '@/data/rules';
import {
  CLASS_CATEGORIES,
  CLASS_TYPES,
  DIFFICULTIES,
  EVAL_LEVELS,
  EVAL_PERIODS,
  EVAL_STAGES,
  PAYMENT_METHODS,
  hasTarget,
  vendorPriceEditable,
} from '@/data/classOptions';
import { toDate, toDateString } from '@/data/format';
import VendorPriceField from './VendorPriceField';
import { SubconPriceField, SubconSelect, TargetField, WalletPicker, formatRupiah } from './ClassAttributeInputs';

const YES_NO = [
  { value: 'yes', label: 'Ya' },
  { value: 'no', label: 'Tidak' },
];
const yn = (v) => (v === true ? 'yes' : v === false ? 'no' : null);
const num = (v) => (v === '' || v === null || v === undefined ? undefined : Number(v));
const rupiah = (v) => {
  const d = String(v ?? '').replace(/\D/g, '');
  return d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : '';
};
const digits = (v) => String(v ?? '').replace(/\D/g, '');
const today = () => new Date(new Date().toDateString());

export function attributeColumns({ classes, update, bad, onEdit, vendorId, organizerType }) {
  const sel = (field, data, placeholder, extra = {}) => (c, i) => (
    <Select
      size="xs"
      placeholder={placeholder}
      data={data}
      value={c[field] || null}
      onChange={(v) => update(i, field === 'paymentMethod' ? paymentPatch(c, v) : { [field]: v || '' })}
      error={bad(c, field)}
      withinPortal
      aria-label={`${placeholder} kelas ${i + 1}`}
      {...(typeof extra === 'function' ? extra(c) : extra)}
    />
  );
  const yesNo = (field, label, extra = () => ({})) => (c, i) => (
    <Select
      size="xs"
      placeholder="Pilih"
      data={YES_NO}
      value={yn(field === 'isPublic' ? c[field] : !!c[field])}
      onChange={(v) => update(i, { [field]: v === 'yes' ? true : v === 'no' ? false : null })}
      error={bad(c, field)}
      withinPortal
      aria-label={`${label} kelas ${i + 1}`}
      {...extra(c)}
    />
  );
  const opener = (labelFn) => (c, i) => (
    <Button size="xs" variant="subtle" compact color={labelFn(c).error ? 'red' : undefined} onClick={() => onEdit(i)}>
      {labelFn(c).text}
    </Button>
  );
  const count = (list, empty) => (c) => ({ text: (c[list] || []).length ? `${(c[list] || []).length} dipilih` : empty });

  return [
    { h: 'Gambar kelas', w: 140, req: true, cell: (c, i) => opener((x) => ({ text: (x.images || []).length ? `${x.images.length} gambar` : 'Unggah gambar', error: bad(x, 'images') }))(c, i) },
    { h: 'Kategori kelas', w: 160, req: true, cell: sel('category', CLASS_CATEGORIES, 'Pilih kategori') },
    { h: 'Tipe kelas', w: 140, req: true, cell: sel('classType', CLASS_TYPES, 'Pilih tipe') },
    { h: 'Kompetensi', w: 130, cell: opener(count('competencies', 'Pilih')) },
    { h: 'Rumpun jabatan', w: 140, cell: opener(count('jobFamilies', 'Pilih')) },
    { h: 'Fungsi jabatan', w: 140, cell: opener(count('jobFunctions', 'Pilih')) },
    {
      h: 'Target wajib kelas',
      w: 210,
      hint: 'Wajib bila metode pembayaran Corporate Wallet; opsional untuk Individual, Group, dan Entitas Wallet.',
      cell: (c, i) => <TargetField compact required={c.paymentMethod === 'CW'} value={c.target} onChange={(t) => update(i, { target: t })} error={bad(c, 'target') ? ' ' : null} />,
    },
    { h: 'Deskripsi kelas', w: 130, cell: opener((x) => ({ text: x.description ? 'Terisi' : 'Tambah' })) },
    {
      h: 'Metode pembelajaran',
      w: 180,
      req: true,
      cell: sel(
        'method',
        Object.entries(METHODS).map(([value, m]) => ({ value, label: m.label })),
        'Pilih metode',
      ),
    },
    {
      h: 'Lokasi atau link',
      w: 220,
      hint: 'Wajib diisi bila kelas memakai metode Online tatap maya atau Tatap muka.',
      cell: (c, i) => {
        const on = c.method === 'olv' || c.method === 'off';
        return (
          <TextInput
            size="xs"
            disabled={!on}
            placeholder={on ? (c.method === 'off' ? 'Lokasi pelatihan' : 'Link pembelajaran') : 'Tidak perlu'}
            value={on ? c.location || '' : ''}
            onChange={(e) => update(i, { location: e.currentTarget.value })}
            error={bad(c, 'location')}
            aria-label={`Lokasi kelas ${i + 1}`}
          />
        );
      },
    },
    {
      h: 'Tanggal mulai',
      w: 160,
      req: true,
      cell: (c, i) => (
        <DatePicker size="xs" placeholder="Pilih tanggal" locale="id" inputFormat="D MMM YYYY" minDate={today()} value={toDate(c.startDate)} onChange={(d) => update(i, { startDate: toDateString(d) })} error={bad(c, 'startDate')} withinPortal aria-label={`Tanggal mulai kelas ${i + 1}`} />
      ),
    },
    { h: 'Waktu mulai', w: 120, req: true, cell: (c, i) => <TextInput size="xs" type="time" value={c.startTime || ''} onChange={(e) => update(i, { startTime: e.currentTarget.value })} error={bad(c, 'startTime')} aria-label={`Waktu mulai kelas ${i + 1}`} /> },
    {
      h: 'Tanggal selesai',
      w: 160,
      req: true,
      hint: 'Tanggal administrasi dan BAST dihitung dari tanggal selesai kelas.',
      cell: (c, i) => (
        <DatePicker
          size="xs"
          placeholder={c.startDate ? 'Pilih tanggal' : 'Isi mulai dulu'}
          locale="id"
          inputFormat="D MMM YYYY"
          disabled={!c.startDate}
          minDate={toDate(c.startDate) || undefined}
          value={toDate(c.endDate)}
          onChange={(d) => update(i, { endDate: toDateString(d) })}
          error={bad(c, 'endDate')}
          withinPortal
          aria-label={`Tanggal selesai kelas ${i + 1}`}
        />
      ),
    },
    { h: 'Waktu selesai', w: 120, req: true, cell: (c, i) => <TextInput size="xs" type="time" value={c.endTime || ''} onChange={(e) => update(i, { endTime: e.currentTarget.value })} error={bad(c, 'endTime')} aria-label={`Waktu selesai kelas ${i + 1}`} /> },
    {
      h: 'Harga Subcon (Rp)',
      w: 190,
      hint: 'Wajib bila materi diserahkan ke Subcon. Total harga + margin masuk ke Harga Vendor.',
      cell: (c, i) => <SubconPriceField compact cls={c} disabled={c.paymentMethod === 'CW'} onChange={(p) => update(i, p)} error={bad(c, 'priceSubcon') ? ' ' : null} />,
    },
    {
      h: 'Harga Vendor (Rp)',
      w: 190,
      hint: 'Bisa diisi bila metode pembayaran Corporate, Group, atau Entitas Wallet (import RAB atau tabel item). Selain itu otomatis dari harga Subcon + margin.',
      cell: (c, i) => <VendorPriceField compact cls={c} enabled={vendorPriceEditable(c)} onChange={(p) => update(i, p)} />,
    },
    {
      h: 'Harga katalog (Rp)',
      w: 160,
      req: true,
      cell: (c, i) => (
        <NumberInput size="xs" min={0} hideControls placeholder="0" disabled={c.paymentMethod === 'CW'} parser={digits} formatter={rupiah} value={num(c.price)} onChange={(v) => update(i, { price: v ?? '' })} error={bad(c, 'price')} aria-label={`Harga katalog kelas ${i + 1}`} />
      ),
    },
    { h: 'Akses publik', w: 120, req: true, hint: 'Jika Anda memilih Ya, maka seluruh pekerja dapat mengakses kelas ini.', cell: yesNo('isPublic', 'Akses publik') },
    { h: 'Tingkat kesulitan', w: 160, req: true, cell: sel('difficulty', DIFFICULTIES, 'Pilih tingkat') },
    { h: 'Persetujuan admin', w: 130, req: true, hint: 'Otomatis dari metode pembayaran: Ya untuk Group Wallet (Admin Wallet Corpu Pusat lalu Admin Corpu) dan Entitas Wallet (atasan peserta lalu Admin Corpu entitas), Tidak untuk Individual dan Corporate Wallet.', cell: yesNo('needApproval', 'Persetujuan admin', () => ({ disabled: true })) },
    { h: 'Peserta minimum', w: 120, req: true, cell: (c, i) => <NumberInput size="xs" min={1} hideControls placeholder="10" disabled={c.paymentMethod === 'CW' && hasTarget(c)} value={num(c.minParticipants)} onChange={(v) => update(i, { minParticipants: v ?? '' })} error={bad(c, 'minParticipants')} aria-label={`Peserta minimum kelas ${i + 1}`} /> },
    { h: 'Peserta maksimum', w: 120, req: true, cell: (c, i) => <NumberInput size="xs" min={1} hideControls placeholder={c.unlimitedQuota ? 'Tanpa batas' : '40'} disabled={(c.paymentMethod === 'CW' && hasTarget(c)) || c.unlimitedQuota} value={num(c.quota)} onChange={(v) => update(i, { quota: v ?? '' })} error={bad(c, 'quota')} aria-label={`Peserta maksimum kelas ${i + 1}`} /> },
    { h: 'Tanpa batas peserta', w: 130, hint: 'Hanya untuk Individual Wallet. Peserta maksimum tidak dipakai; peserta minimum tetap.', cell: (c, i) => <Checkbox size="xs" label="Tanpa batas" disabled={!unlimitedAllowed(c)} checked={!!c.unlimitedQuota} onChange={(e) => update(i, { unlimitedQuota: e.currentTarget.checked })} aria-label={`Tanpa batas peserta kelas ${i + 1}`} /> },
    {
      h: 'Penjualan ditutup',
      w: 150,
      hint: 'Bawaan 7 hari sebelum mulai. Bila pendaftar kurang dari minimum, kelas batal otomatis.',
      cell: (c, i) =>
        salesCloseApplies(c) ? (
          <DatePicker size="xs" placeholder="Pilih tanggal" locale="id" inputFormat="D MMM YYYY" minDate={today()} value={toDate(c.salesCloseDate)} onChange={(d) => update(i, { salesCloseDate: toDateString(d) })} error={bad(c, 'salesCloseDate')} withinPortal aria-label={`Penjualan ditutup kelas ${i + 1}`} />
        ) : (
          <Text size="xs" color="dimmed">Tidak ada</Text>
        ),
    },
    { h: 'Catatan administrasi', w: 140, cell: opener((x) => ({ text: x.adminNote ? 'Terisi' : 'Tambah' })) },
    { h: 'Nama Subcon', w: 210, cell: (c, i) => <SubconSelect compact cls={c} vendorId={vendorId} organizerType={organizerType} onChange={(p) => update(i, p)} /> },
    { h: 'Trainer', w: 120, cell: opener((x) => ({ text: classTrainerIds(x).length ? `${classTrainerIds(x).length} trainer` : 'Pilih trainer' })) },
    { h: 'Contact person', w: 160, cell: opener((x) => ({ text: x.contactPerson || 'Pilih', error: bad(x, 'contactEmail') || bad(x, 'contactPhone') })) },
    { h: 'BAST', w: 100, hint: 'Jika Anda memilih Ya, maka kelas tersebut membutuhkan BAST, dan setiap kelas terakhir wajib memiliki BAST.', cell: yesNo('needBast', 'BAST') },
    {
      h: 'Level evaluasi',
      w: 130,
      hint: 'Level 1: tanpa pre-test dan post-test. Level 2 dan 3: pre-test dan post-test bisa dipilih. Level 4: wajib. Level 3: tahapan dan periode wajib.',
      cell: (c, i) => (
        <Select size="xs" data={EVAL_LEVELS} value={c.evaluationLevel || ''} onChange={(v) => update(i, evalLevelPatch(v))} error={bad(c, 'evaluationLevel')} withinPortal aria-label={`Level evaluasi kelas ${i + 1}`} />
      ),
    },
    { h: 'Tahapan', w: 120, cell: sel('evalStages', EVAL_STAGES, 'Tahapan', (c) => ({ disabled: c.evaluationLevel !== '3' })) },
    { h: 'Periode', w: 120, cell: sel('evalPeriod', EVAL_PERIODS, 'Periode', (c) => ({ disabled: c.evaluationLevel !== '3' })) },
    {
      h: 'Pre-test',
      w: 90,
      cell: (c, i) => <Switch size="sm" checked={!!c.hasPreTest} disabled={evalLocksTests(c.evaluationLevel)} onChange={(e) => update(i, { hasPreTest: e.currentTarget.checked })} aria-label={`Pre-test kelas ${i + 1}`} />,
    },
    {
      h: 'Post-test',
      w: 90,
      cell: (c, i) => (
        <Switch
          size="sm"
          checked={!!c.hasPostTest}
          disabled={evalLocksTests(c.evaluationLevel) || (c.certificates || []).includes('completion')}
          onChange={(e) => update(i, { hasPostTest: e.currentTarget.checked })}
          aria-label={`Post-test kelas ${i + 1}`}
        />
      ),
    },
    { h: 'Dokumen pendukung', w: 150, cell: opener((x) => ({ text: (x.documents || []).length ? `${x.documents.length} dokumen` : 'Unggah file' })) },
    {
      h: 'Sertifikat',
      w: 190,
      req: true,
      cell: (c, i) => (
        <Group spacing={10} noWrap>
          {Object.entries(CERT_TYPES).map(([key, ct]) => (
            <Checkbox
              key={key}
              size="xs"
              label={ct.short}
              checked={(c.certificates || []).includes(key)}
              error={bad(c, 'certificates')}
              onChange={(e) => {
                const on = e.currentTarget.checked;
                const v = on ? [...(c.certificates || []), key] : (c.certificates || []).filter((x) => x !== key);
                update(i, { certificates: v, hasPostTest: v.includes('completion') ? true : c.hasPostTest });
              }}
            />
          ))}
        </Group>
      ),
    },
    {
      h: 'Batas lulus',
      w: 110,
      cell: (c, i) => {
        const on = (c.certificates || []).includes('completion');
        return (
          <NumberInput size="xs" min={1} max={100} hideControls disabled={!on} placeholder={on ? '70' : '-'} value={on ? num(c.passingGrade) : undefined} onChange={(v) => update(i, { passingGrade: v ?? '' })} error={bad(c, 'passingGrade')} aria-label={`Batas lulus kelas ${i + 1}`} />
        );
      },
    },
    {
      h: 'Metode pembayaran',
      w: 180,
      req: true,
      hint: 'Corporate Wallet: Target Wajib Kelas wajib, harga Subcon dan katalog Rp 0. Individual, Group, dan Entitas Wallet: target opsional, harga wajib diisi. Group Wallet (grup di PT Pelabuhan Indonesia) dan Entitas Wallet (anak perusahaan): pendaftaran perlu persetujuan.',
      cell: sel(
        'paymentMethod',
        Object.entries(PAYMENT_METHODS).map(([value, p]) => ({ value, label: p.label })),
        'Pilih metode',
      ),
    },
    {
      h: 'Wallet pembayar',
      w: 220,
      hint: 'Wajib bila Corporate, Group, atau Entitas Wallet. Saldo dipotong sebesar Harga Vendor saat kelas diterbitkan.',
      cell: (c, i) =>
        ['CW', 'GW', 'EW'].includes(c.paymentMethod) ? (
          <WalletPicker compact cls={c} onChange={(p) => update(i, p)} error={bad(c, 'walletId')} />
        ) : (
          <Text size="xs" color="dimmed">
            Tidak perlu
          </Text>
        ),
    },
  ];
}
