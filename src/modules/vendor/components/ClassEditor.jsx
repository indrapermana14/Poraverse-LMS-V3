import { useEffect } from 'react';
import {
  ActionIcon,
  Box,
  Button,
  Checkbox,
  Group,
  Menu,
  MultiSelect,
  NumberInput,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
  Textarea,
  Tooltip,
  UnstyledButton,
} from '@mantine/core';
import { DatePicker } from '@mantine/dates';
import { IconCopy, IconInfoCircle, IconTrash } from '@tabler/icons-react';
import {
  CERT_TYPES,
  METHODS,
  applyClassRules,
  approvalEditable,
  classDisplayName,
  evalLevelPatch,
  evalLocksTests,
  classTrainerIds,
  defaultClassName,
  missingClassAttributes,
  missingClassDetail,
  missingClassFields,
  paymentPatch,
  salesCloseApplies,
  unlimitedAllowed,
} from '@/data/rules';
import {
  CLASS_CATEGORIES,
  CLASS_KINDS,
  CLASS_TYPES,
  DIFFICULTIES,
  EVAL_LEVELS,
  EVAL_PERIODS,
  EVAL_STAGES,
  JOB_FAMILIES,
  JOB_FUNCTIONS,
  PAYMENT_METHODS,
  hasTarget,
  vendorPriceEditable,
  targetCount,
} from '@/data/classOptions';
import { useScope } from '@/data/hooks';
import { QUBISA_CLASS_EDITABLE } from '@/data/qubisaApi';
import { toDate, toDateString } from '@/data/format';
import { CITIES, isOffline } from '@/data/travelData';
import Eval3QuestionsEditor from '@/modules/eval3/Eval3QuestionsEditor';
import CertTemplatePicker from '@/modules/certificate/CertTemplatePicker';
import TrainerPicker from '@/modules/trainer/components/TrainerPicker';
import QubisaPeople from '@/modules/qubisa/QubisaPeople';
import RevisionNotes from '@/components/RevisionNotes';
import { SectionLabel, Surface } from '@/components/ui';
import VendorPriceField from './VendorPriceField';
import CompetencyField from './CompetencyField';
import { rumpunOfFunction } from '@/data/orgData';
import { ClassImages, ContactPersonField, SubconPriceField, SubconSelect, SupportDocuments, TargetField, WalletPicker, formatRupiah } from './ClassAttributeInputs';

const COPY_SKIP = ['key', 'name', 'batch'];
const YES_NO = [
  { value: 'yes', label: 'Ya' },
  { value: 'no', label: 'Tidak' },
];
const yn = (v) => (v === true ? 'yes' : v === false ? 'no' : null);

const rupiahFormatter = (v) => {
  const digits = String(v ?? '').replace(/\D/g, '');
  if (!digits) return '';
  return `Rp ${digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;
};
const rupiahParser = (v) => String(v ?? '').replace(/\D/g, '');
const today = () => new Date(new Date().toDateString());

function Hint({ children }) {
  return (
    <Tooltip label={children} multiline width={260} withArrow withinPortal zIndex={400}>
      <Box component="span" sx={{ display: 'inline-flex', verticalAlign: 'middle', marginLeft: 4, color: '#667085', cursor: 'help' }}>
        <IconInfoCircle size={15} />
      </Box>
    </Tooltip>
  );
}

// Form satu kelas berisi seluruh atribut kelas LMS lama. Isian yang saling
// terkait dikunci otomatis lewat applyClassRules (mis. Target Wajib Kelas).
export default function ClassEditor({
  maker = null,
  value,
  index,
  onChange,
  onRemove,
  siblings = [],
  notes,
  showErrors,
  canRemove = true,
  lockBatch = false,
  // Kelas terbit yang sedang Freeze. 'method' = sudah punya peserta: metode pembayaran
  // terkunci. 'paid' = kelas sudah selesai dan pembayaran wallet sudah dipotong: jadwal,
  // metode, wallet pembayar, dan Harga Vendor terkunci (saldo tidak dikembalikan).
  lockPayment = false,
  vendorId = null,
  organizerType = null,
  showDetail = true,
  requireDetail = true,
  request = false, // permintaan Admin ke Vendor: bagian Vendor disembunyikan
  courseFunctions = [], // fungsi jabatan kursus, untuk menyaring saran kompetensi
  allRumpun = false, // kursus untuk semua rumpun jabatan: rumpun dan fungsi tambahan kelas tidak dipakai
  // Kelas Qubisa: hanya isian QUBISA_CLASS_EDITABLE (data/qubisaApi.js) yang bisa diisi,
  // sisanya terkunci karena datanya dari Qubisa. missingList: isian kurang versi Qubisa.
  qubisa = false,
  missingList = null,
}) {
  const scope = useScope();
  const change = (next) => onChange(applyClassRules(next));
  const patch = (p) => change({ ...value, ...p });
  // Draft lama kelas CW bertarget: peserta minimum disesuaikan ke 1 (catatan user 2026-12-03).
  const staleMin = value.paymentMethod === 'CW' && hasTarget(value) && Number(value.minParticipants) !== 1;
  useEffect(() => {
    if (staleMin) change(value);
  }, [staleMin]); // eslint-disable-line react-hooks/exhaustive-deps
  const all = siblings.length ? siblings.map((c) => (c.key === value.key ? value : c)) : [value];
  const missing = showErrors
    ? missingList || [...missingClassFields(value), ...(requireDetail ? [...missingClassDetail(value), ...missingClassAttributes(value)] : [])]
    : [];
  const err = (field) =>
    missing
      .filter((m) => m.field === field)
      .map((m) => m.label)
      .join('; ') || null;
  const setInput = (field) => (e) => patch({ [field]: e.currentTarget.value });
  // Kelas penugasan = Corporate Wallet: hanya peserta wajib, harga dikunci.
  const cw = value.paymentMethod === 'CW';
  // Kelas selesai yang sudah dibayar: jadwal, wallet pembayar, dan Harga Vendor tidak bisa disentuh.
  const paidLock = lockPayment === 'paid' ? { sx: { pointerEvents: 'none', opacity: 0.6 }, attrs: { inert: '', 'aria-disabled': true } } : { sx: {}, attrs: {} };
  // Komponen gabungan (gambar, trainer, dokumen, …) dikunci seluruhnya untuk kelas Qubisa.
  const qbLock = qubisa ? { sx: { pointerEvents: 'none', opacity: 0.6 }, inert: '', 'aria-disabled': true } : {};
  const wantsCompletion = value.certificates?.includes('completion');
  const levelLocksTests = evalLocksTests(value.evaluationLevel);
  const nameIdx = siblings.length ? index : 0;

  const copyFrom = (other) => {
    const next = { ...value };
    Object.keys(other).forEach((k) => {
      if (qubisa ? QUBISA_CLASS_EDITABLE.includes(k) : !COPY_SKIP.includes(k)) next[k] = other[k];
    });
    change(next);
  };
  const copyable = siblings.filter((s) => s.key !== value.key);

  return (
    <Stack spacing="lg">
      <RevisionNotes notes={notes} section={`class:${index}`} />

      <Surface>
        <Group position="apart" mb="md" align="flex-start">
          <Box>
            <SectionLabel>{defaultClassName(all, nameIdx, true)}</SectionLabel>
            <Text weight={700} size="lg" mt={-4}>
              {value.name || defaultClassName(all, nameIdx)}
            </Text>
          </Box>
          <Group spacing={6}>
            {copyable.length > 0 && (
              <Menu position="bottom-end" width={260} shadow="md" withinPortal zIndex={400}>
                <Menu.Target>
                  <Button variant="default" size="xs" leftIcon={<IconCopy size={14} />}>
                    Salin dari kelas lain
                  </Button>
                </Menu.Target>
                <Menu.Dropdown>
                  <Menu.Label>{qubisa ? 'Salin isian yang bisa diisi' : 'Salin semua isian kecuali nama dan batch'}</Menu.Label>
                  {copyable.map((s) => (
                    <Menu.Item key={s.key} onClick={() => copyFrom(s)}>
                      {classDisplayName(siblings, siblings.indexOf(s))}
                    </Menu.Item>
                  ))}
                </Menu.Dropdown>
              </Menu>
            )}
            {canRemove && (
              <Tooltip label="Hapus kelas ini" withArrow>
                <ActionIcon variant="default" size={30} onClick={onRemove} aria-label="Hapus kelas">
                  <IconTrash size={16} />
                </ActionIcon>
              </Tooltip>
            )}
          </Group>
        </Group>

        {/* ---- Identitas kelas ---- */}
        <SectionLabel id="sec-identitas">Identitas kelas</SectionLabel>
        <Stack spacing="md">
          <Group grow align="flex-start">
            <TextInput
              id="field-name"
              label="Nama kelas"
              disabled={qubisa}
              placeholder={`Otomatis: ${defaultClassName(all, nameIdx)}`}
              description="Opsional, mis. Kelas pagi atau Kelas Surabaya. Kosongkan untuk nama otomatis."
              value={value.name}
              onChange={setInput('name')}
              sx={{ flex: 3 }}
            />
            {/* Fase 3: satu batch = satu kelas; nomor batch otomatis mengikuti urutan. */}
            <TextInput label="Batch" value={`Batch ${Number(value.batch) || 1}`} readOnly disabled description="Otomatis" sx={{ maxWidth: 170 }} />
          </Group>
          <Box {...qbLock}>
            <ClassImages value={value.images || []} onChange={(images) => patch({ images })} error={err('images')} />
          </Box>
          {/* Kategori kelas lebih lebar: "Individual Development Program" harus terbaca utuh. */}
          <Box
            sx={(theme) => ({
              display: 'grid',
              gap: theme.spacing.md,
              gridTemplateColumns: 'minmax(0, 2.1fr) repeat(3, minmax(0, 1fr))',
              [theme.fn.smallerThan('md')]: { gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' },
              [theme.fn.smallerThan('xs')]: { gridTemplateColumns: 'minmax(0, 1fr)' },
            })}
          >
            <Select id="field-category" disabled={qubisa} label="Kategori kelas" withAsterisk placeholder="Pilih kategori" data={CLASS_CATEGORIES} value={value.category || null} onChange={(v) => patch({ category: v || '' })} error={err('category')} withinPortal zIndex={400} />
            <Select id="field-classKind" disabled={qubisa} label="Jenis kelas" withAsterisk placeholder="Pilih jenis" data={CLASS_KINDS} value={value.classKind || null} onChange={(v) => patch({ classKind: v || '' })} error={err('classKind')} withinPortal zIndex={400} />
            <Select id="field-classType" disabled={qubisa} label="Tipe kelas" withAsterisk placeholder="Pilih tipe" data={CLASS_TYPES} value={value.classType || null} onChange={(v) => patch({ classType: v || '' })} error={err('classType')} withinPortal zIndex={400} />
            <Select id="field-difficulty" disabled={qubisa} label="Tingkat kesulitan" withAsterisk placeholder="Pilih tingkat" data={DIFFICULTIES} value={value.difficulty || null} onChange={(v) => patch({ difficulty: v || '' })} error={err('difficulty')} withinPortal zIndex={400} />
          </Box>
          <Textarea label="Deskripsi kelas" disabled={qubisa} description="Opsional." placeholder="Hal khusus tentang kelas ini, misalnya jadwal harian" autosize minRows={2} value={value.description || ''} onChange={setInput('description')} />
          {showDetail && (
            <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              <Textarea id="field-specificInfo" disabled={qubisa} label="Keterangan spesifik" withAsterisk={requireDetail} placeholder="Hal khusus kelas ini, mis. untuk operator shift malam" autosize minRows={3} value={value.specificInfo || ''} onChange={setInput('specificInfo')} error={err('specificInfo')} />
              <Textarea id="field-specificGoal" disabled={qubisa} label="Tujuan spesifik" withAsterisk={requireDetail} placeholder="Hasil yang ingin dicapai peserta kelas ini" autosize minRows={3} value={value.specificGoal || ''} onChange={setInput('specificGoal')} error={err('specificGoal')} />
            </SimpleGrid>
          )}
        </Stack>

        {/* ---- Metode dan jadwal ---- */}
        <SectionLabel mt="xl" id="sec-jadwal">Metode dan jadwal</SectionLabel>
        <Stack spacing="md">
          <Box id="field-method">
            <Text size="sm" weight={500} mb={6}>
              Metode pembelajaran <span style={{ color: '#fa5252' }}>*</span>
            </Text>
            <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'xs', cols: 1 }]}>
              {Object.entries(METHODS).map(([key, m]) => {
                const active = value.method === key;
                return (
                  <UnstyledButton
                    key={key}
                    disabled={qubisa}
                    onClick={() => key !== value.method && patch({ method: key, location: '' })}
                    sx={(t) => ({
                      border: `1px solid ${active ? t.colors.pelindo[6] : err('method') ? t.colors.red[6] : '#D0D5DD'}`,
                      background: active ? t.colors.pelindo[0] : '#fff',
                      borderRadius: 12,
                      padding: '10px 14px',
                      '&:disabled': { opacity: 0.6, cursor: 'not-allowed' },
                    })}
                  >
                    <Text size="sm" weight={600} color={active ? 'pelindo' : undefined}>
                      {m.label}
                    </Text>
                    <Text size="xs" color="dimmed">
                      {m.hint}
                    </Text>
                  </UnstyledButton>
                );
              })}
            </SimpleGrid>
            {err('method') && (
              <Text size="xs" color="red" mt={6}>
                Pilih metode pembelajaran
              </Text>
            )}
          </Box>
          {value.method === 'olv' && (
            <TextInput
              id="field-location"
              label="Tautan pembelajaran"
              description="Opsional. Isi bila kelas memakai tatap maya; kosongkan bila hanya berisi materi."
              disabled={qubisa}
              placeholder="Contoh: tautan rapat daring"
              value={value.location || ''}
              onChange={setInput('location')}
            />
          )}
          {isOffline(value.method) && (
            <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <Select
              id="field-city"
              label={
                <>
                  Kota pelaksanaan
                  <Hint>Peserta Corporate, Group, atau Entitas Wallet yang kota kantornya berbeda perlu izin perjalanan dinas (SPPD) dari atasannya sebelum resmi terdaftar.</Hint>
                </>
              }
              withAsterisk
              placeholder="Pilih kota"
              data={CITIES}
              value={value.city || null}
              onChange={(v) => patch({ city: v || '' })}
              error={err('city')}
              searchable
              clearable
              withinPortal
              zIndex={400}
            />
            <TextInput id="field-location" label="Lokasi pembelajaran" withAsterisk placeholder="Contoh: Pelindo Learning Center, Surabaya" value={value.location || ''} onChange={setInput('location')} error={err('location')} />
            </SimpleGrid>
          )}
          <Stack spacing="md" sx={paidLock.sx} {...paidLock.attrs}>
            <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
              <DatePicker id="field-startDate" disabled={qubisa} label="Tanggal mulai kelas" withAsterisk placeholder="Pilih tanggal" locale="id" inputFormat="D MMMM YYYY" minDate={today()} value={toDate(value.startDate)} onChange={(d) => patch({ startDate: toDateString(d) })} error={err('startDate')} withinPortal zIndex={400} />
              <TextInput id="field-startTime" disabled={qubisa} type="time" label="Waktu mulai" withAsterisk value={value.startTime || ''} onChange={setInput('startTime')} error={err('startTime')} />
              <DatePicker
                id="field-endDate"
                label={
                  <>
                    Tanggal selesai kelas
                    <Hint>Tanggal administrasi dihitung dari tanggal selesai kelas.</Hint>
                  </>
                }
                withAsterisk={!value.noEndDate}
                placeholder={value.noEndDate ? 'Berlaku selamanya' : value.startDate ? 'Pilih tanggal' : 'Isi tanggal mulai dulu'}
                locale="id"
                inputFormat="D MMMM YYYY"
                disabled={qubisa || !value.startDate || value.noEndDate}
                minDate={toDate(value.startDate) || undefined}
                value={toDate(value.endDate)}
                onChange={(d) => patch({ endDate: toDateString(d) })}
                error={err('endDate')}
                withinPortal
                zIndex={400}
              />
              <TextInput id="field-endTime" type="time" label="Waktu selesai" withAsterisk={!value.noEndDate} disabled={qubisa || !!value.noEndDate} value={value.endTime || ''} onChange={setInput('endTime')} error={err('endTime')} />
            </SimpleGrid>
            <Checkbox
              label="Berlaku selamanya (tanpa tanggal selesai)"
              description="Peserta bisa belajar kapan saja sejak tanggal mulai."
              checked={!!value.noEndDate}
              disabled={qubisa}
              onChange={(e) => patch({ noEndDate: e.currentTarget.checked })}
            />
          </Stack>
          {lockPayment === 'paid' && (
            <Text size="xs" color="dimmed">
              Jadwal terkunci: kelas sudah selesai dan pembayarannya sudah dipotong dari wallet.
            </Text>
          )}
        </Stack>

        {/* ---- Peserta, akses, pembayaran ---- */}
        <SectionLabel mt="xl" id="sec-peserta">Peserta, akses, dan pembayaran</SectionLabel>
        <Stack spacing="md">
          <TargetField value={value.target} onChange={(t) => patch({ target: t, ...(targetCount(t) > Number(value.quota || 0) ? { quota: targetCount(t) } : {}) })} error={err('target')} required={cw} />
          <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <Select
              id="field-isPublic"
              label={
                <>
                  Akses publik
                  <Hint>Ya: seluruh pegawai dapat membeli dan mengikuti kelas ini. Tidak: hanya peserta yang ditugaskan.</Hint>
                </>
              }
              withAsterisk
              placeholder="Pilih akses"
              data={YES_NO}
              value={yn(value.isPublic)}
              onChange={(v) => patch({ isPublic: v === 'yes' ? true : v === 'no' ? false : null })}
              description={
                cw
                  ? 'Ya: semua pegawai bisa melihat kelas penugasan ini sebagai inspirasi, tetapi hanya peserta wajib yang ikut. Tidak: hanya peserta wajib yang bisa melihatnya.'
                  : 'Ya: semua pegawai bisa membeli dan mengikuti kelas ini. Tidak: hanya peserta yang ditugaskan yang bisa melihat dan mengikuti.'
              }
              error={err('isPublic')}
              inputWrapperOrder={['label', 'input', 'description', 'error']}
              withinPortal
              zIndex={400}
            />
            <Select
              label={
                <>
                  Persetujuan admin
                  <Hint>Jika Anda memilih Ya, maka Admin dapat menerima dan menolak peserta.</Hint>
                </>
              }
              withAsterisk
              data={YES_NO}
              value={yn(!!value.needApproval)}
              onChange={(v) => patch({ needApproval: v === 'yes' })}
              disabled={!approvalEditable(value)}
              description={approvalEditable(value) ? 'Ya: Admin Corpu menyetujui atau menolak pendaftar. Tidak: pendaftar langsung terdaftar selama saldonya cukup.' : cw ? 'Otomatis Tidak: kelas penugasan hanya untuk peserta wajib, yang terdaftar otomatis.' : value.paymentMethod === 'GW' ? 'Otomatis Ya: disetujui Admin Wallet Corpu Pusat, lalu Admin Corpu.' : value.paymentMethod === 'EW' ? 'Otomatis Ya: disetujui atasan peserta, lalu Admin Corpu entitas pemilik wallet.' : value.paymentMethod === 'IW' ? 'Otomatis Tidak: Individual Wallet tidak perlu persetujuan selama saldo cukup.' : 'Mengikuti metode pembayaran.'}
              inputWrapperOrder={['label', 'input', 'description', 'error']}
              withinPortal
              zIndex={400}
            />
            <NumberInput id="field-minParticipants" label="Peserta minimum" withAsterisk placeholder="Contoh: 10" min={1} hideControls disabled={qubisa || (cw && hasTarget(value))} description={cw && hasTarget(value) ? 'Otomatis 1 karena ada Target Wajib Kelas.' : undefined} inputWrapperOrder={['label', 'input', 'description', 'error']} value={value.minParticipants === '' || value.minParticipants == null ? undefined : Number(value.minParticipants)} onChange={(v) => patch({ minParticipants: v ?? '' })} error={err('minParticipants')} />
            <Stack spacing={8}>
            <NumberInput id="field-quota" label="Peserta maksimum" withAsterisk={!value.unlimitedQuota} disabled={qubisa || (cw && hasTarget(value)) || value.unlimitedQuota} description={cw && hasTarget(value) ? 'Sama dengan jumlah peserta wajib; kelas penugasan tidak dijual ke pegawai lain.' : value.unlimitedQuota ? 'Tanpa batas peserta.' : 'Jumlah kursi yang dibuka untuk peserta.'} placeholder="Contoh: 40" min={1} hideControls value={value.quota === '' || value.quota == null ? undefined : Number(value.quota)} onChange={(v) => patch({ quota: v ?? '' })} error={err('quota')} inputWrapperOrder={['label', 'input', 'description', 'error']} />
            {unlimitedAllowed(value) && (
              <Checkbox
                id="field-unlimitedQuota"
                label="Tanpa batas maksimum peserta"
                description="Kursi tidak dibatasi. Peserta minimum tetap berlaku."
                checked={!!value.unlimitedQuota}
                disabled={qubisa}
                onChange={(e) => patch({ unlimitedQuota: e.currentTarget.checked })}
                error={err('unlimitedQuota')}
              />
            )}
            </Stack>
          </SimpleGrid>
          {!qubisa && salesCloseApplies(value) && (
            <DatePicker
              id="field-salesCloseDate"
              label="Penjualan ditutup"
              withAsterisk
              placeholder="Pilih tanggal"
              locale="id"
              inputFormat="D MMMM YYYY"
              minDate={today()}
              maxDate={toDate(value.startDate) ? new Date(toDate(value.startDate).getTime() - 86400000) : undefined}
              value={toDate(value.salesCloseDate)}
              onChange={(d) => patch({ salesCloseDate: toDateString(d) })}
              description={value.paymentMethod === 'IW' ? 'Penjualan dibuka sejak kelas terbit sampai tanggal ini (bawaan 7 hari sebelum mulai). Pada H-1 sebelum mulai, bila pendaftar kurang dari peserta minimum, kelas batal otomatis dan saldo peserta dikembalikan.' : 'Penjualan dibuka sejak kelas terbit sampai tanggal ini (bawaan 7 hari sebelum mulai).'}
              inputWrapperOrder={['label', 'input', 'description', 'error']}
              error={err('salesCloseDate')}
              sx={{ maxWidth: 420 }}
              withinPortal
              zIndex={400}
            />
          )}
          <Select
            id="field-paymentMethod"
            label="Metode pembayaran"
            withAsterisk
            placeholder="Pilih metode pembayaran"
            data={Object.entries(PAYMENT_METHODS).map(([v, p]) => ({ value: v, label: p.label }))}
            value={value.paymentMethod || null}
            onChange={(v) => patch({ ...paymentPatch(value, v), ...(qubisa ? { walletId: '', needApproval: false } : {}) })}
            disabled={!!lockPayment}
            description={lockPayment === 'paid' ? 'Terkunci: kelas sudah selesai dan pembayarannya sudah dipotong dari wallet.' : lockPayment ? 'Terkunci: kelas ini sudah punya peserta.' : value.paymentMethod ? PAYMENT_METHODS[value.paymentMethod].hint : 'Corporate Wallet wajib mengisi Target Wajib Kelas; Individual, Group, dan Entitas Wallet boleh tanpa target.'}
            error={err('paymentMethod')}
            sx={{ maxWidth: 420 }}
            withinPortal
            zIndex={400}
          />
          {['CW', 'GW', 'EW'].includes(value.paymentMethod) && (
            <Box sx={{ maxWidth: 420, ...paidLock.sx }} {...paidLock.attrs}>
              <WalletPicker cls={value} onChange={(p) => patch(p)} error={err('walletId')} costLabel={qubisa ? 'Biaya Qubisa' : undefined} payerEntityId={request && scope.kind === 'admin' ? scope.entityId : value.payerEntityId || null} lockPayer={!request && !!value.payerEntityId} />
            </Box>
          )}
        </Stack>

        {!request && (
        <>
        {/* ---- Harga ---- */}
        <SectionLabel mt="xl" id="sec-harga">Harga</SectionLabel>
        <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'lg', cols: 1 }]}>
          {qubisa ? (
            <>
              <TextInput label="Harga Subcon" disabled value="Tidak ada" description="Materi disediakan Qubisa." />
              <TextInput label="Harga Vendor" disabled value={`${formatRupiah(value.qubisaPrice)} / peserta`} description="Harga Qubisa, tagihan ke Pelindo." />
            </>
          ) : (
            <>
              <SubconPriceField cls={value} onChange={(p) => patch(p)} disabled={cw} error={err('priceSubcon')} />
              <Box sx={paidLock.sx} {...paidLock.attrs}>
                <VendorPriceField cls={value} enabled={vendorPriceEditable(value)} onChange={(p) => patch(p)} />
              </Box>
            </>
          )}
          <NumberInput
            id="field-price"
            label="Harga katalog"
            withAsterisk
            description={cw ? 'Otomatis Rp 0: kelas Corporate Wallet tidak dijual.' : 'Harga yang dibayar peserta. Isi 0 bila gratis.'}
            placeholder="Rp 0"
            min={0}
            hideControls
            disabled={cw}
            parser={rupiahParser}
            formatter={rupiahFormatter}
            value={value.price === '' || value.price == null ? undefined : Number(value.price)}
            onChange={(v) => patch({ price: v ?? '' })}
            error={err('price')}
          />
        </SimpleGrid>

        {/* ---- Penyelenggara ---- */}
        <SectionLabel mt="xl" id="sec-kontak">{qubisa ? 'Trainer dan contact person' : 'Subcon, trainer, dan contact person'}</SectionLabel>
        {qubisa ? (
          <QubisaPeople cls={value} />
        ) : (
          <Stack spacing="md">
            <Box sx={{ maxWidth: 520 }}>
              <SubconSelect cls={value} onChange={(p) => patch(p)} vendorId={vendorId} organizerType={organizerType} maker={maker} />
            </Box>
            <TrainerPicker
              value={classTrainerIds(value)}
              onChange={(ids) => patch({ trainerIds: ids })}
              description="Opsional. Pilih dari menu Trainer, bisa lebih dari satu; tiap trainer bertanda Internal atau Eksternal."
            />
            <ContactPersonField cls={value} onChange={(p) => patch(p)} errors={{ contactEmail: err('contactEmail'), contactPhone: err('contactPhone') }} />
          </Stack>
        )}

        {/* ---- Evaluasi, sertifikat, tes ---- */}
        <SectionLabel mt="xl" id="sec-evaluasi">Evaluasi, sertifikat, dan tes</SectionLabel>
        <Stack spacing="md">
          <SimpleGrid cols={3} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
            <Select
              id="field-evaluationLevel"
              label={
                <>
                  Level evaluasi
                  <Hint>Level 1: tanpa pre-test dan post-test. Level 2 dan 3: pre-test dan post-test bisa dipilih. Level 4: pre-test dan post-test wajib. Level 3 dinilai atasan sesuai tahapan dan periode.</Hint>
                </>
              }
              data={EVAL_LEVELS}
              disabled={qubisa}
              value={value.evaluationLevel || ''}
              onChange={(v) => patch(evalLevelPatch(v))}
              error={err('evaluationLevel')}
              withinPortal
              zIndex={400}
            />
            {value.evaluationLevel === '3' && (
              <>
                <Select id="field-evalStages" label="Tahapan" withAsterisk placeholder="Pilih tahapan" data={EVAL_STAGES} value={value.evalStages || null} onChange={(v) => patch({ evalStages: v || '' })} error={err('evalStages')} withinPortal zIndex={400} />
                <Select id="field-evalPeriod" label="Periode" withAsterisk placeholder="Pilih periode" description="Jarak antar tahap sejak peserta selesai." data={EVAL_PERIODS} value={value.evalPeriod || null} onChange={(v) => patch({ evalPeriod: v || '' })} error={err('evalPeriod')} withinPortal zIndex={400} />
              </>
            )}
          </SimpleGrid>
          {value.evaluationLevel === '3' && <Eval3QuestionsEditor cls={value} onChange={patch} error={err('evalQuestions')} />}
          <Box id="field-certificates">
            <Text size="sm" weight={500} mb={6}>
              Sertifikat <span style={{ color: '#fa5252' }}>*</span>
            </Text>
            <Stack spacing="xs">
              {Object.entries(CERT_TYPES).map(([key, c]) => {
                const checked = (value.certificates || []).includes(key);
                return (
                  <Stack key={key} spacing={6}>
                    <Checkbox
                      checked={checked}
                      label={`${c.label} — ${qubisa && key === 'completion' ? 'didapat setelah Qubisa menyatakan peserta lulus.' : c.rule.toLowerCase()}`}
                      onChange={(e) => {
                        const on = e.currentTarget.checked;
                        const v = on ? [...(value.certificates || []), key] : (value.certificates || []).filter((x) => x !== key);
                        patch({ certificates: v, ...(qubisa ? {} : { hasPostTest: v.includes('completion') ? true : value.hasPostTest }) });
                      }}
                    />
                    {checked && <CertTemplatePicker certType={key} cls={value} vendorId={vendorId} onChange={(certTemplates) => patch({ certTemplates })} />}
                  </Stack>
                );
              })}
              {err('certificates') && (
                <Text size="xs" color="red">
                  {err('certificates')}
                </Text>
              )}
            </Stack>
          </Box>
          <Group spacing="xl">
            <Switch label="Ada pre-test" checked={!!value.hasPreTest} disabled={qubisa || levelLocksTests} onChange={(e) => patch({ hasPreTest: e.currentTarget.checked })} />
            <Switch id="field-hasPostTest" label="Ada post-test" checked={!!value.hasPostTest} disabled={qubisa || levelLocksTests} onChange={(e) => patch({ hasPostTest: e.currentTarget.checked })} error={err('hasPostTest')} />
          </Group>
          {levelLocksTests && (
            <Text size="xs" color="dimmed" mt={-8}>
              Pre-test dan post-test dikunci oleh level evaluasi yang dipilih.
            </Text>
          )}
          {wantsCompletion && !qubisa && (
            <NumberInput
              id="field-passingGrade"
              label="Batas nilai lulus"
              description="Nilai minimal post-test untuk mendapat Sertifikat Kelulusan."
              placeholder="Contoh: 70"
              min={1}
              max={100}
              hideControls
              value={value.passingGrade === '' || value.passingGrade == null ? undefined : Number(value.passingGrade)}
              onChange={(v) => patch({ passingGrade: v ?? '' })}
              error={err('passingGrade')}
              sx={{ maxWidth: 260 }}
            />
          )}
          <Text size="xs" color="dimmed">
            {qubisa ? 'Tes dan batas nilai lulus diatur Qubisa.' : 'Soal pre-test dan post-test disusun di langkah Materi, atau oleh Subcon bila materinya diserahkan.'}
          </Text>
        </Stack>

        {/* ---- Kompetensi dan jabatan ---- */}
        <SectionLabel mt="xl" id="sec-jabatan">Kompetensi dan jabatan (opsional)</SectionLabel>
        <Text size="xs" color="dimmed" mb="sm">
          {allRumpun ? 'Kursus ini untuk semua rumpun jabatan, jadi kelasnya berlaku untuk semua pegawai.' : 'Kelas mengikuti rumpun dan fungsi jabatan kursusnya. Isi di sini hanya bila kelas ini juga untuk jabatan lain.'}
        </Text>
        <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'sm', cols: 1 }]} sx={allRumpun ? { display: 'none' } : undefined}>
          <MultiSelect label="Rumpun jabatan tambahan" placeholder="Pilih rumpun jabatan" data={JOB_FAMILIES} value={value.jobFamilies || []} onChange={(v) => patch({ jobFamilies: v })} searchable withinPortal zIndex={400} />
          <MultiSelect label="Fungsi jabatan tambahan" placeholder="Pilih fungsi jabatan" data={JOB_FUNCTIONS} value={value.jobFunctions || []} onChange={(v) => patch({ jobFunctions: v })} searchable withinPortal zIndex={400} />
        </SimpleGrid>
        <Box mt="md">
          <CompetencyField
            value={value.competencies || []}
            classFunctions={[...new Set([...courseFunctions, ...(value.jobFunctions || [])])]}
            onChange={(v) => patch({ competencies: v })}
            onAddFunctions={(fns) => {
              const added = fns.filter((f) => !courseFunctions.includes(f));
              patch({
                jobFunctions: [...new Set([...(value.jobFunctions || []), ...added])],
                jobFamilies: [...new Set([...(value.jobFamilies || []), ...added.map(rumpunOfFunction).filter(Boolean)])],
              });
            }}
          />
        </Box>

        {/* ---- Administrasi ---- */}
        <SectionLabel mt="xl" id="sec-administrasi">Administrasi</SectionLabel>
        <Stack spacing="md">
          <Textarea label="Catatan administrasi" description="Opsional." autosize minRows={2} value={value.adminNote || ''} onChange={setInput('adminNote')} />
          <Box {...qbLock}>
            <SupportDocuments value={value.documents || []} onChange={(documents) => patch({ documents })} />
          </Box>
        </Stack>
        </>
        )}
      </Surface>
    </Stack>
  );
}
