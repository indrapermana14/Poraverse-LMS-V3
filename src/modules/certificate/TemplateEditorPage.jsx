import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  FileButton,
  Group,
  Image,
  Modal,
  NumberInput,
  PasswordInput,
  Radio,
  SegmentedControl,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { IconArrowLeft, IconDeviceFloppy, IconInfoCircle, IconUpload } from '@tabler/icons-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import * as api from '@/data/api';
import { SAMPLE_SIGNATURE_PIN, TEMPLATE_CATEGORIES } from '@/data/seedExtra';
import { useCertTemplate, useSaveCertTemplate, useScope, useSignatures } from '@/data/hooks';
import { isPusatRole } from '@/data/rules';
import { PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import { applySignerToDesign, signerFromDesign } from '@/data/certDesign';
import CertificateEditor from './CertificateEditor';

export default function TemplateEditorPage() {
  const { id } = useParams();
  const isNew = !id || id === 'baru';
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const listPath = `/${pathname.split('/')[1]}/sertifikat?tab=template`;
  const scope = useScope();
  const pusat = scope.kind === 'admin' && isPusatRole(scope.role);
  const existing = useCertTemplate(isNew ? null : id);
  const save = useSaveCertTemplate();
  const [t, setT] = useState(null);
  const [errors, setErrors] = useState({});
  const [confirm, setConfirm] = useState(false);
  const signatures = useSignatures({ activeOnly: true });
  const [pinFor, setPinFor] = useState(null);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState(null);
  const [pinBusy, setPinBusy] = useState(false);

  // Komponen penandatangan di kanvas selalu mengikuti form Penandatangan.
  const withSigner = (x) => ({ ...x, design: applySignerToDesign(x.design, x.signer) });
  useEffect(() => {
    if (isNew && !t) setT(withSigner(api.newTemplateDraft({ scope })));
    if (!isNew && existing.data && !t) setT(withSigner(existing.data));
  }, [isNew, existing.data, t, scope]);

  if (!t) return <PageLoader />;
  if (!isNew && !t.canEdit) {
    return (
      <Surface>
        <Text>Template ini tidak bisa Anda ubah. Salin template dari daftar untuk membuat versi Anda sendiri.</Text>
        <Button mt="md" variant="default" onClick={() => navigate(listPath)}>
          Kembali
        </Button>
      </Surface>
    );
  }

  const set = (patch) => {
    setT((x) => ({ ...x, ...patch }));
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch))));
  };
  // Form Penandatangan → komponen kanvas.
  const setSigner = (patch) => setT((x) => withSigner({ ...x, signer: { ...x.signer, ...patch } }));
  // Kanvas → form Penandatangan (bila teks komponen penandatangan diubah di kanvas).
  const setDesign = (design) =>
    setT((x) => {
      const signer = signerFromDesign(design, x.signer);
      return { ...x, design, signer };
    });
  const onError = (message) => showNotification({ color: 'red', title: 'Tidak bisa diproses', message });
  const onNotify = (message) => showNotification({ color: 'teal', message });
  // Tanda tangan dari Manajemen Tanda Tangan dipakai setelah PIN pemilik benar.
  const applyPickedSignature = async () => {
    setPinBusy(true);
    setPinError(null);
    try {
      const s = await api.verifySignaturePin({ id: pinFor.id, pin });
      setSigner({ presetId: s.id, name: s.name, title: s.title, heading: s.heading, signatureImage: s.image });
      setErrors((e) => ({ ...e, signer: null }));
      showNotification({ color: 'teal', message: `Tanda tangan ${s.name} dipakai di template.` });
      setPinFor(null);
      setPin('');
    } catch (e) {
      setPinError(e.userMessage || 'PIN tidak sesuai.');
    } finally {
      setPinBusy(false);
    }
  };
  const goToSigner = () => document.getElementById('signer-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const check = () => {
    const e = {};
    if (!t.title.trim()) e.title = 'Isi nama template';
    if ((t.desc || '').length > 200) e.desc = 'Maksimal 200 karakter';
    if (!t.signer.name.trim()) e.signer = 'Isi nama penandatangan';
    if (!t.validity.lifetime && !(Number(t.validity.value) > 0)) e.validity = 'Isi masa aktif';
    setErrors(e);
    if (Object.keys(e).length) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setConfirm(true);
  };
  const doSave = () =>
    save.mutate(
      { scope, template: t },
      {
        onSuccess: () => {
          setConfirm(false);
          navigate(listPath);
        },
        onError: () => setConfirm(false),
      },
    );

  return (
    <>
      <PageHeader
        title={isNew ? 'Buat template sertifikat' : 'Ubah template sertifikat'}
        subtitle={scope.kind === 'vendor' ? 'Template Vendor hanya dipakai di kelas yang Anda selenggarakan' : 'Template aktif bisa dipilih saat membuat kelas'}
        actions={
          <Button variant="default" leftIcon={<IconArrowLeft size={16} />} onClick={() => navigate(listPath)}>
            Kembali
          </Button>
        }
      />
      <Stack spacing="lg">
        {t.issued > 0 && (
          <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
            {t.issued} sertifikat sudah terbit dengan template ini. Desain mereka tersimpan sesuai saat terbit, jadi perubahan di sini hanya berlaku untuk sertifikat berikutnya.
          </Alert>
        )}
        <SimpleGrid cols={2} spacing="lg" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
          <Surface>
            <SectionLabel>Informasi template</SectionLabel>
            <Stack spacing="sm">
              <TextInput label="Nama template" placeholder="Nama yang mudah dikenali, mis. Kelulusan K3 2026" withAsterisk value={t.title} onChange={(e) => set({ title: e.currentTarget.value })} error={errors.title} />
              <Textarea
                label="Deskripsi"
                description={`${(t.desc || '').length}/200 karakter`}
                autosize
                minRows={2}
                value={t.desc}
                onChange={(e) => set({ desc: e.currentTarget.value })}
                error={errors.desc}
              />
              <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
                <Select
                  label="Kategori"
                  data={Object.entries(TEMPLATE_CATEGORIES).map(([value, c]) => ({ value, label: c.label }))}
                  value={t.category}
                  onChange={(v) => set({ category: v })}
                  description={TEMPLATE_CATEGORIES[t.category]?.certType === 'completion' ? 'Dipakai untuk Sertifikat Kelulusan' : 'Dipakai untuk Sertifikat Kehadiran'}
                />
                <Box>
                  <Text size="sm" weight={500} mb={4}>
                    Status
                  </Text>
                  <SegmentedControl
                    fullWidth
                    value={t.status}
                    onChange={(v) => set({ status: v })}
                    data={[
                      { value: 'ACTIVE', label: 'Aktif' },
                      { value: 'INACTIVE', label: 'Nonaktif' },
                    ]}
                  />
                </Box>
              </SimpleGrid>
            </Stack>
          </Surface>
          <Surface>
            <SectionLabel>Masa aktif sertifikat (opsional)</SectionLabel>
            <Stack spacing="sm">
              <Box>
                <Text size="sm" color="dimmed" mb="xs">
                  Ukuran kertas A4 landscape. Pilih seumur hidup bila sertifikat tidak punya masa berlaku; bila ada, tanggal berakhir dihitung otomatis dari tanggal terbit.
                </Text>
                <Radio.Group value={t.validity.lifetime ? 'life' : 'limited'} onChange={(v) => set({ validity: { ...t.validity, lifetime: v === 'life' } })} orientation="vertical" spacing={6}>
                  <Radio value="limited" label="Berlaku dalam jangka waktu tertentu" />
                  <Radio value="life" label="Seumur hidup (tanpa tanggal berakhir)" />
                </Radio.Group>
                {!t.validity.lifetime && (
                  <Group spacing="xs" mt="xs" align="flex-start">
                    <NumberInput size="xs" min={1} max={50} value={t.validity.value} onChange={(v) => set({ validity: { ...t.validity, value: v ?? '' } })} sx={{ width: 90 }} error={errors.validity} />
                    <Select
                      size="xs"
                      data={[
                        { value: 'YEAR', label: 'Tahun' },
                        { value: 'MONTH', label: 'Bulan' },
                      ]}
                      value={t.validity.unit}
                      onChange={(v) => set({ validity: { ...t.validity, unit: v } })}
                      sx={{ width: 110, maxWidth: '100%' }}
                    />
                    <Text size="xs" color="dimmed" mt={6}>
                      sejak tanggal terbit. Tanggal berakhir dihitung otomatis.
                    </Text>
                  </Group>
                )}
              </Box>
            </Stack>
          </Surface>
        </SimpleGrid>

        <Surface>
          <SectionLabel>Desain sertifikat</SectionLabel>
          <Text size="sm" color="dimmed" mb="md">
            Tambahkan komponen siap pakai dari panel kiri, lalu atur posisinya di kanvas. Teks bertanda {'{{ }}'} diisi otomatis dari data sertifikat saat terbit; nyalakan ikon mata untuk melihat contoh hasilnya.
          </Text>
          {pusat ? (
            <Alert color="yellow" radius="md" icon={<IconInfoCircle size={18} />} mb="md">
              Anda mengubah desain resmi. Berlaku untuk sertifikat baru; sertifikat lama tetap.
            </Alert>
          ) : (
            <Alert color="gray" radius="md" icon={<IconInfoCircle size={18} />} mb="md">
              Anda dapat mengubah logo, penandatangan, dan footer. Bagian lain mengikuti desain resmi Admin Corpu Pusat.
            </Alert>
          )}
          <CertificateEditor template={t} onChange={setDesign} onError={onError} onNotify={onNotify} onEditSigner={goToSigner} restricted={!pusat} />
        </Surface>

        <Surface id="signer-form" sx={{ scrollMarginTop: 110 }}>
          <SectionLabel>Penandatangan</SectionLabel>
          <Text size="sm" color="dimmed" mb="sm">
            Terhubung dengan kanvas: nama, jabatan, instansi, dan tanda tangan di sini langsung tampil di desain.
          </Text>
          <SegmentedControl
            value={t.signer.mode}
            onChange={(mode) => setSigner({ mode })}
            data={[
              { value: 'manual', label: 'Isi manual' },
              { value: 'preset', label: 'Pilih dari data penandatangan' },
            ]}
            mb="md"
          />
          <SimpleGrid cols={2} spacing="sm" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            <Stack spacing="sm">
              {t.signer.mode === 'preset' && (
                <Select
                  label="Data penandatangan"
                  placeholder={signatures.data?.length ? 'Pilih penandatangan' : 'Belum ada tanda tangan aktif'}
                  data={(signatures.data || []).map((s) => ({ value: s.id, label: `${s.name} — ${s.title}` }))}
                  value={t.signer.presetId}
                  onChange={(v) => {
                    const s = (signatures.data || []).find((x) => x.id === v);
                    if (s) setPinFor(s);
                  }}
                  searchable
                  description="Dari Manajemen Tanda Tangan. PIN pemilik diminta sebelum tanda tangan dipakai."
                />
              )}
              <TextInput
                label="Nama penandatangan"
                withAsterisk
                value={t.signer.name}
                onChange={(e) => {
                  setSigner({ name: e.currentTarget.value });
                  setErrors((x) => ({ ...x, signer: null }));
                }}
                error={errors.signer}
              />
              <TextInput label="Jabatan" value={t.signer.title} onChange={(e) => setSigner({ title: e.currentTarget.value })} />
              <Textarea
                label="Instansi atau keterangan di atas tanda tangan"
                description="Satu baris per baris teks. Kosongkan bila tidak perlu."
                autosize
                minRows={2}
                value={t.signer.heading}
                onChange={(e) => setSigner({ heading: e.currentTarget.value })}
              />
            </Stack>
            <Box>
              <Text size="sm" weight={500}>
                Tanda tangan
              </Text>
              <Text size="xs" color="dimmed" mb="xs">
                PNG berlatar transparan agar menyatu dengan latar sertifikat. Maksimal 1,5 MB.
              </Text>
              <Box sx={{ border: '1px dashed #CBD5E1', borderRadius: 12, height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC' }}>
                {t.signer.signatureImage ? <Image src={t.signer.signatureImage} height={100} fit="contain" alt="Tanda tangan" /> : <Text size="sm" color="dimmed">Belum ada tanda tangan</Text>}
              </Box>
              <Group spacing="xs" mt="xs">
                <FileButton
                  accept="image/png,image/jpeg"
                  onChange={(f) => {
                    if (!f) return;
                    if (f.size > 1.5 * 1024 * 1024) return onError('Ukuran tanda tangan maksimal 1,5 MB.');
                    const r = new FileReader();
                    r.onload = () => setSigner({ signatureImage: r.result });
                    return r.readAsDataURL(f);
                  }}
                >
                  {(props) => (
                    <Button {...props} size="xs" variant="default" leftIcon={<IconUpload size={14} />}>
                      {t.signer.signatureImage ? 'Ganti tanda tangan' : 'Unggah tanda tangan'}
                    </Button>
                  )}
                </FileButton>
                {t.signer.signatureImage && (
                  <Button size="xs" variant="subtle" color="red" onClick={() => setSigner({ signatureImage: null })}>
                    Hapus
                  </Button>
                )}
              </Group>
            </Box>
          </SimpleGrid>
        </Surface>

        <Surface sx={{ position: 'sticky', bottom: 16, zIndex: 10 }}>
          <Group position="apart">
            <Text size="sm" color="dimmed">
              {Object.values(errors).some(Boolean) ? 'Periksa isian yang ditandai merah.' : 'Perubahan baru tersimpan setelah Anda menekan Simpan.'}
            </Text>
            <Group spacing="sm">
              <Button variant="default" onClick={() => navigate(listPath)}>
                Batal
              </Button>
              <Button leftIcon={<IconDeviceFloppy size={16} />} onClick={check}>
                Simpan template
              </Button>
            </Group>
          </Group>
        </Surface>
      </Stack>

      <Modal opened={confirm} onClose={() => setConfirm(false)} centered title={<Text weight={700}>Simpan template?</Text>}>
        <Text size="sm">
          {t.status === 'ACTIVE'
            ? `Template aktif langsung bisa dipilih saat membuat kelas.${t.issued ? ` ${t.issued} sertifikat yang sudah terbit tetap memakai desain lama.` : ''} Perubahan berlaku untuk sertifikat yang terbit setelah ini.`
            : 'Template nonaktif disimpan tetapi belum bisa dipilih di kelas.'}
        </Text>
        <Group position="right" mt="lg">
          <Button variant="default" onClick={() => setConfirm(false)}>
            Batal
          </Button>
          <Button loading={save.isLoading} onClick={doSave}>
            Simpan
          </Button>
        </Group>
      </Modal>
      <Modal
        opened={!!pinFor}
        onClose={() => {
          setPinFor(null);
          setPin('');
          setPinError(null);
        }}
        centered
        radius="md"
        title={<Text weight={700}>Masukkan PIN tanda tangan</Text>}
      >
        {pinFor && (
          <Stack spacing="sm">
            <Text size="sm">
              Tanda tangan <b>{pinFor.name}</b> ({pinFor.title}) akan dipakai di template ini. Masukkan PIN 6 angka milik pemilik tanda tangan.
            </Text>
            <Box sx={{ height: 90, borderRadius: 10, background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {pinFor.image && <Image src={pinFor.image} height={74} fit="contain" alt="Tanda tangan" />}
            </Box>
            <PasswordInput
              label="PIN"
              data-autofocus
              inputMode="numeric"
              value={pin}
              onChange={(e) => {
                setPin(e.currentTarget.value.replace(/\D/g, '').slice(0, 6));
                setPinError(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && pin.length === 6 && applyPickedSignature()}
              error={pinError}
              autoComplete="off"
            />
            <Text size="xs" color="dimmed">
              Prototype: PIN data contoh penandatangan awal adalah {SAMPLE_SIGNATURE_PIN}.
            </Text>
            <Group position="right">
              <Button variant="default" onClick={() => setPinFor(null)}>
                Batal
              </Button>
              <Button disabled={pin.length !== 6} loading={pinBusy} onClick={applyPickedSignature}>
                Pakai tanda tangan
              </Button>
            </Group>
          </Stack>
        )}
      </Modal>
    </>
  );
}
