import { useState } from 'react';
import { Box, Button, Group, Modal, Paper, Select, Stack, Text } from '@mantine/core';
import { IconEye } from '@tabler/icons-react';
import { CERT_TYPES, resolveTemplate, templatesForCertType, validityLabel } from '@/data/rules';
import { useCertTemplates } from '@/data/hooks';
import CertificateStage, { sampleVars } from './certRender';

// Pemilih template untuk satu jenis sertifikat di form kelas. Bawaannya template
// Corpu aktif, jadi pengguna boleh tidak mengubahnya.
export default function CertTemplatePicker({ certType, cls, vendorId, onChange, disabled }) {
  const templates = useCertTemplates();
  const [preview, setPreview] = useState(false);
  const list = templatesForCertType(templates.data || [], certType, vendorId);
  const current = resolveTemplate(templates.data || [], cls, certType, vendorId);
  if (templates.isLoading) return null;

  if (!list.length) {
    return (
      <Text size="xs" color="orange.8" ml={32}>
        Belum ada template {CERT_TYPES[certType].label.toLowerCase()} yang aktif. Minta Admin Corpu mengaktifkan template di menu Sertifikat.
      </Text>
    );
  }

  return (
    <Paper p="sm" sx={{ marginLeft: 32, '@media (max-width: 600px)': { marginLeft: 0 }, border: '1px solid #E4E8EE', borderRadius: 12, background: '#FAFBFC' }}>
      <Group spacing="sm" align="flex-end">
        <Box sx={{ width: 120, flexShrink: 0, cursor: 'pointer' }} onClick={() => setPreview(true)}>
          {current && <CertificateStage template={current} data={sampleVars(current, { nama_kelas: cls.name || 'Kelas baru' })} width={120} />}
        </Box>
        <Select
          label={`Template ${CERT_TYPES[certType].short.toLowerCase()}`}
          data={list.map((t) => ({ value: t.id, label: t.ownerType === 'vendor' ? `${t.title} (template Vendor)` : t.title }))}
          value={current?.id || null}
          onChange={(v) => onChange({ ...(cls.certTemplates || {}), [certType]: v })}
          disabled={disabled}
          withinPortal
          sx={{ flex: '1 1 200px', flexGrow: '1 !important', minWidth: 0 }}
          description={current ? `Masa aktif ${validityLabel(current.validity).toLowerCase()} · ditandatangani ${current.signer?.name || '-'}` : null}
        />
        <Button variant="subtle" size="xs" leftIcon={<IconEye size={14} />} onClick={() => setPreview(true)}>
          Pratinjau
        </Button>
      </Group>
      <Modal opened={preview} onClose={() => setPreview(false)} size={820} centered zIndex={300} title={<Text weight={700}>{current?.title}</Text>}>
        {current && (
          <Stack spacing="xs">
            <Box sx={{ border: '1px solid #E4E8EE', alignSelf: 'center' }}>
              <CertificateStage template={current} data={sampleVars(current, { nama_kelas: cls.name || 'Kelas baru' })} width={current.orientation === 'PORTRAIT' ? 520 : 760} />
            </Box>
            <Text size="xs" color="dimmed">
              Nama peserta, kursus, nomor, dan tanggal terisi otomatis saat sertifikat terbit.
            </Text>
          </Stack>
        )}
      </Modal>
    </Paper>
  );
}
