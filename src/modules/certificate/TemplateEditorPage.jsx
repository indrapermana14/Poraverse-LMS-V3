import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Group,
  Modal,
  NumberInput,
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
import { IconArrowLeft, IconDeviceFloppy, IconEye, IconInfoCircle, IconQrcode } from '@tabler/icons-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import * as api from '@/data/api';
import { TEMPLATE_CATEGORIES } from '@/data/seedExtra';
import { useCertTemplate, useSaveCertTemplate, useScope, useSignatures } from '@/data/hooks';
import { isPusatRole } from '@/data/rules';
import { PageHeader, PageLoader, SectionLabel, Surface } from '@/components/ui';
import { applySignerToDesign, signerFromDesign } from '@/data/certDesign';
import CertificateEditor from './CertificateEditor';
import TemplateFormV1, { formV1Problems } from './TemplateFormV1';
import CertificateStage, { sampleVars } from './certRender';

// Dua versi form untuk dibandingkan; pilihan terakhir diingat di browser.
const FORM_VERSIONS = [
  { value: '1', label: 'Versi 1' },
  { value: '2', label: 'Versi 2' },
];
const FORM_KEY = 'lms-proto-template-form';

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
  const [version, setVersion] = useState(() => (localStorage.getItem(FORM_KEY) === '2' ? '2' : '1'));
  const [bgChoice, setBgMode] = useState(null);
  const [preview, setPreview] = useState(false);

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
  // Versi 1: isian form → desain.
  const editDesign = (fn) => setT((x) => ({ ...x, design: fn(x.design) }));
  const clearError = (...keys) => setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !keys.includes(k))));
  const v1 = version === '1';
  const bgMode = bgChoice || (t.design.bgImage ? 'upload' : 'template');
  const changeVersion = (v) => {
    localStorage.setItem(FORM_KEY, v);
    setVersion(v);
    setBgMode(null);
    setErrors({});
  };
  const onError = (message) => showNotification({ color: 'red', title: 'Tidak bisa diproses', message });
  const onNotify = (message) => showNotification({ color: 'teal', message });
  // Penandatangan dari daftar langsung mengisi template. Tanda tangannya berupa
  // QR Code yang dibuat sistem, jadi tidak ada gambar atau PIN yang diminta.
  const pickSigner = (id) => {
    const p = (signatures.data || []).find((x) => x.id === id);
    if (!p) return;
    setSigner({ presetId: p.id, name: p.name, nipp: p.nipp || '', title: p.title, heading: p.heading });
    setErrors((e) => ({ ...e, signer: null }));
  };
  const goToSigner = () => document.getElementById('signer-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const check = () => {
    const e = {};
    if (!t.title.trim()) e.title = 'Isi nama template';
    if ((t.desc || '').length > 200) e.desc = 'Maksimal 200 karakter';
    if (!t.signer.name.trim()) e.signer = 'Isi nama penandatangan';
    if (t.signer.nipp && !/^\d{4,10}$/.test(String(t.signer.nipp))) e.signerNipp = 'NIPP hanya angka, 4 sampai 10 digit';
    if (!(t.signer.title || '').trim()) e.signerTitle = 'Isi jabatan penandatangan';
    if (!t.validity.lifetime && !(Number(t.validity.value) > 0)) e.validity = 'Isi masa aktif';
    if (v1) {
      if (e.signer && t.signer.mode === 'preset') {
        e.signer = 'Pilih penandatangan';
        delete e.signerTitle;
      }
      Object.assign(e, formV1Problems(t, { restricted: !pusat, bgMode }));
    }
    setErrors(e);
    if (Object.keys(e).length) {
      if (v1) {
        // Form panjang: gulir ke isian salah yang pertama.
        setTimeout(() => document.querySelector('.mantine-InputWrapper-error, .mantine-Select-error, .mantine-TextInput-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
        return;
      }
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
          <>
            <Select aria-label="Versi form" data={FORM_VERSIONS} value={version} onChange={changeVersion} sx={{ width: 120 }} />
            <Button variant="default" leftIcon={<IconArrowLeft size={16} />} onClick={() => navigate(listPath)}>
              Kembali
            </Button>
          </>
        }
      />
      <Stack spacing="lg">
        {t.issued > 0 && (
          <Alert color="blue" radius="md" icon={<IconInfoCircle size={18} />}>
            {t.issued} sertifikat sudah terbit dengan template ini. Desain mereka tersimpan sesuai saat terbit, jadi perubahan di sini hanya berlaku untuk sertifikat berikutnya.
          </Alert>
        )}
        {v1 ? (
          <TemplateFormV1
            t={t}
            set={set}
            setSigner={setSigner}
            setDesign={editDesign}
            errors={errors}
            clearError={clearError}
            signatures={signatures.data || []}
            restricted={!pusat}
            bgMode={bgMode}
            setBgMode={setBgMode}
            onError={onError}
          />
        ) : (
          <>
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
                Terhubung dengan kanvas: nama, jabatan, dan instansi di sini langsung tampil di desain. Tanda tangannya berupa QR Code.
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
                      placeholder={signatures.data?.length ? 'Pilih penandatangan' : 'Belum ada penandatangan aktif'}
                      data={(signatures.data || []).map((s) => ({ value: s.id, label: `${s.name} — ${s.title}` }))}
                      value={t.signer.presetId}
                      onChange={pickSigner}
                      searchable
                      description="Dari menu Penandatangan. Nama, NIPP, jabatan, dan instansi terisi otomatis."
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
                  <TextInput
                    label="NIPP"
                    description="Tampil di halaman verifikasi. Kosongkan bila penandatangan bukan pegawai."
                    value={t.signer.nipp || ''}
                    onChange={(e) => {
                      setSigner({ nipp: e.currentTarget.value.replace(/\D/g, '').slice(0, 10) });
                      setErrors((x) => ({ ...x, signerNipp: null }));
                    }}
                    error={errors.signerNipp}
                  />
                  <TextInput
                    label="Jabatan"
                    withAsterisk
                    value={t.signer.title}
                    onChange={(e) => {
                      setSigner({ title: e.currentTarget.value });
                      setErrors((x) => ({ ...x, signerTitle: null }));
                    }}
                    error={errors.signerTitle}
                  />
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
                    Berupa QR Code, menggantikan gambar tanda tangan.
                  </Text>
                  <Group spacing="md" noWrap align="center" p="md" sx={{ border: '1px solid #E4E8EE', borderRadius: 12, background: '#F8FAFC' }}>
                    <Box sx={{ background: '#fff', border: '1px solid #E4E8EE', borderRadius: 8, padding: 6, lineHeight: 0, flexShrink: 0 }}>
                      <IconQrcode size={72} stroke={1.2} color="#0f172a" />
                    </Box>
                    <Box>
                      <Text size="sm" weight={600}>
                        QR Code dibuat otomatis
                      </Text>
                      <Text size="xs" color="dimmed">
                        Dibuat saat sertifikat terbit dan unik untuk tiap sertifikat. Bila dipindai, QR membuka halaman verifikasi berisi data sertifikat dan penandatangan.
                      </Text>
                    </Box>
                  </Group>
                  <Text size="xs" color="dimmed" mt="xs">
                    Letak dan ukuran QR diatur di kanvas lewat komponen <b>Tanda Tangan QR</b>.
                  </Text>
                </Box>
              </SimpleGrid>
            </Surface>

          </>
        )}

        <Surface sx={{ position: 'sticky', bottom: 16, zIndex: 10 }}>
          <Group position="apart">
            <Text size="sm" color="dimmed" sx={v1 && !Object.values(errors).some(Boolean) ? { '@media (max-width: 600px)': { display: 'none' } } : undefined}>
              {Object.values(errors).some(Boolean) ? 'Periksa isian yang ditandai merah.' : 'Perubahan baru tersimpan setelah Anda menekan Simpan.'}
            </Text>
            <Group spacing="sm">
              <Button variant="default" onClick={() => navigate(listPath)}>
                Batal
              </Button>
              {v1 && (
                <Button variant="outline" leftIcon={<IconEye size={16} />} onClick={() => setPreview(true)}>
                  Pratinjau
                </Button>
              )}
              <Button leftIcon={<IconDeviceFloppy size={16} />} onClick={check}>
                Simpan template
              </Button>
            </Group>
          </Group>
        </Surface>
      </Stack>

      <Modal opened={preview} onClose={() => setPreview(false)} size={820} centered title={<Text weight={700}>Pratinjau sertifikat</Text>}>
        <Box sx={{ overflowX: 'auto' }}>
          <CertificateStage template={t} data={sampleVars(t)} width={760} />
        </Box>
        <Text size="xs" color="dimmed" mt="xs">
          Pratinjau memakai data contoh. Nama peserta, kursus, nomor, dan tanggal terisi otomatis saat sertifikat terbit.
        </Text>
      </Modal>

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
    </>
  );
}
