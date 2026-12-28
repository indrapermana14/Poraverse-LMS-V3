import { useState } from 'react';
import {
  Box,
  Checkbox,
  Collapse,
  Group,
  MultiSelect,
  Select,
  SimpleGrid,
  Stack,
  Text,
  TextInput,
  Textarea,
  UnstyledButton,
} from '@mantine/core';
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react';
import { COVERS, LEVELS } from '@/data/seed';
import { COURSE_RUMPUN_OPTIONS, courseFunctions, functionsOf, isAllRumpun } from '@/data/orgData';
import { missingCourseFields } from '@/data/rules';
import ShownIn from '@/components/ShownIn';
import { RichTextField } from '@/components/RichText';
import RevisionNotes from '@/components/RevisionNotes';
import { CoverArt, SectionLabel, Surface } from '@/components/ui';

const OUTCOMES = [
  { key: 'skill', label: 'Keterampilan', hint: 'Peserta bisa melakukan sesuatu' },
  { key: 'knowledge', label: 'Pengetahuan', hint: 'Peserta memahami sesuatu' },
  { key: 'behaviour', label: 'Perilaku', hint: 'Cara kerja peserta berubah' },
];

// Langkah 1 "Tentang kursus": gabungan langkah lama Informasi Pengajuan dan
// Informasi Kursus. Isian opsional dilipat.
// qubisa: data kursus sudah ada dari Qubisa, jadi hanya rumpun, fungsi, dan catatan
// pengadaan yang bisa diisi (permintaan user 2026-12-10).
export default function CourseForm({ value, onChange, notes, showErrors, classes = value.classes, qubisa = false }) {
  const functions = courseFunctions({ ...value, classes: [] });
  const allRumpun = isAllRumpun(value);
  const [moreOpen, setMoreOpen] = useState(qubisa);
  const missing = showErrors ? missingCourseFields(value) : [];
  const err = (field) => (missing.some((m) => m.field === field) ? 'Wajib diisi' : null);
  const set = (field) => (v) => onChange({ ...value, [field]: v });
  const setInput = (field) => (e) => onChange({ ...value, [field]: e.currentTarget.value });

  return (
    <Stack spacing="lg">
      <RevisionNotes notes={notes} section="course" />

      <Surface>
        <SectionLabel>{qubisa ? 'Data dari Qubisa (tidak bisa diubah)' : 'Wajib diisi'}</SectionLabel>
        <Stack spacing="md">
          <TextInput
            id="field-title"
            disabled={qubisa}
            label="Nama kursus"
            description="Nama yang menggambarkan tema kursus dan kelas-kelas di dalamnya."
            placeholder="Contoh: Pengelolaan Limbah B3 di Area Pelabuhan"
            value={value.title}
            onChange={setInput('title')}
            error={err('title')}
            size="md"
          />
          <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            <Textarea
              id="field-fundamental"
              disabled={qubisa}
              label="Dasar pembuatan kursus"
              description="Kenapa kursus ini dibutuhkan."
              placeholder="Contoh: Hasil audit lingkungan merekomendasikan peningkatan kompetensi petugas…"
              autosize
              minRows={4}
              value={value.fundamental}
              onChange={setInput('fundamental')}
              error={err('fundamental')}
            />
            <Textarea
              id="field-objective"
              disabled={qubisa}
              label="Tujuan kursus"
              description="Apa yang bisa dilakukan peserta setelah selesai."
              placeholder="Contoh: Peserta mampu mengenali dan menyimpan limbah B3 sesuai prosedur."
              autosize
              minRows={4}
              value={value.objective}
              onChange={setInput('objective')}
              error={err('objective')}
            />
          </SimpleGrid>
          <Box id="field-outcomes">
            <Text size="sm" weight={500}>
              Hasil yang diharapkan
            </Text>
            <Text size="xs" color="dimmed" mb={8}>
              Pilih satu atau lebih.
            </Text>
            <SimpleGrid cols={3} spacing="sm" breakpoints={[{ maxWidth: 'sm', cols: 1 }]}>
              {OUTCOMES.map((o) => {
                const checked = !!value.outcomes?.[o.key];
                return (
                  <UnstyledButton
                    key={o.key}
                    disabled={qubisa}
                    onClick={() => onChange({ ...value, outcomes: { ...value.outcomes, [o.key]: !checked } })}
                    sx={(t) => ({
                      border: `1px solid ${checked ? t.colors.pelindo[6] : '#D0D5DD'}`,
                      background: checked ? t.colors.pelindo[0] : '#fff',
                      borderRadius: 12,
                      padding: '12px 14px',
                      '&:disabled': { opacity: 0.6, cursor: 'not-allowed' },
                    })}
                  >
                    <Group noWrap spacing={10} align="flex-start">
                      <Checkbox checked={checked} readOnly tabIndex={-1} mt={2} />
                      <Box>
                        <Text size="sm" weight={600}>
                          {o.label}
                        </Text>
                        <Text size="xs" color="dimmed">
                          {o.hint}
                        </Text>
                      </Box>
                    </Group>
                  </UnstyledButton>
                );
              })}
            </SimpleGrid>
            {err('outcomes') && (
              <Text size="xs" color="red" mt={6}>
                Pilih minimal satu hasil yang diharapkan
              </Text>
            )}
          </Box>
          <RichTextField
            id="field-description"
            disabled={qubisa}
            label="Deskripsi pembelajaran"
            description="Tampil di halaman kursus untuk peserta."
            placeholder="Ceritakan isi kursus, untuk siapa, dan cara belajarnya."
            value={value.description}
            onChange={(v) => onChange({ ...value, description: v })}
            error={err('description')}
          />
          <RichTextField
            id="field-outline"
            disabled={qubisa}
            label="Outline kursus"
            description="Satu topik per baris atau per poin bullet."
            placeholder="Contoh: Jenis dan ciri limbah B3"
            value={value.outline}
            onChange={(v) => onChange({ ...value, outline: v })}
            error={err('outline')}
          />
        </Stack>
      </Surface>

      <Surface>
        <SectionLabel>Tampil untuk siapa</SectionLabel>
        <Stack spacing="md">
          <SimpleGrid cols={2} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 1 }]}>
            <Select
              id="field-category"
              label="Rumpun jabatan"
              withAsterisk
              placeholder="Pilih rumpun jabatan"
              description="Pilih Semua rumpun jabatan bila kursus ini untuk semua pegawai."
              data={COURSE_RUMPUN_OPTIONS}
              value={value.category || null}
              // Fungsi dari rumpun lama tidak berlaku di rumpun baru.
              onChange={(category) => onChange({ ...value, category, jobFunctions: category === value.category ? functions : [] })}
              error={err('category')}
            />
            <MultiSelect
              label="Fungsi jabatan (opsional)"
              description={allRumpun ? 'Tidak perlu diisi untuk kursus semua rumpun.' : 'Kosongkan bila untuk semua fungsi di rumpun ini.'}
              placeholder={allRumpun ? 'Berlaku untuk semua fungsi jabatan' : value.category ? 'Pilih fungsi jabatan' : 'Pilih rumpun dulu'}
              data={[...new Set([...functionsOf(value.category), ...functions])]}
              value={functions}
              onChange={set('jobFunctions')}
              disabled={!value.category || allRumpun}
              searchable
              withinPortal
              zIndex={400}
            />
          </SimpleGrid>
          <ShownIn course={value} classes={classes} />
        </Stack>
      </Surface>

      <Surface p={0}>
        <UnstyledButton
          onClick={() => setMoreOpen((o) => !o)}
          sx={{ width: '100%', padding: '18px 24px', display: 'flex', alignItems: 'center', gap: 10 }}
        >
          {moreOpen ? <IconChevronDown size={18} /> : <IconChevronRight size={18} />}
          <Box sx={{ flex: 1, flexGrow: '1 !important' }}>
            <Text weight={600}>Lanjutan (opsional)</Text>
            <Text size="xs" color="dimmed">
              Tingkat, sampul, catatan pengadaan, kursus eksternal
            </Text>
          </Box>
        </UnstyledButton>
        <Collapse in={moreOpen}>
          <Stack spacing="md" px={24} pb={24}>
            <Select
              label="Tingkat"
              disabled={qubisa}
              placeholder="Pilih tingkat"
              data={LEVELS}
              value={value.level || null}
              onChange={set('level')}
              clearable
              sx={{ maxWidth: 300 }}
            />
            <Box>
              <Text size="sm" weight={500} mb={8}>
                Warna sampul
              </Text>
              <Group spacing="sm">
                {COVERS.map((c, i) => (
                  <UnstyledButton
                    key={c.bg}
                    disabled={qubisa}
                    onClick={() => onChange({ ...value, cover: i })}
                    aria-label={`Sampul ${i + 1}`}
                    sx={{
                      width: 120,
                      borderRadius: 12,
                      outline: value.cover === i ? '3px solid #0B5FA5' : 'none',
                      outlineOffset: 2,
                      '&:disabled': { opacity: value.cover === i ? 0.8 : 0.35, cursor: 'not-allowed' },
                    }}
                  >
                    <CoverArt cover={i} height={64} title={value.title ? '' : ''} />
                  </UnstyledButton>
                ))}
              </Group>
            </Box>
            <Textarea
              label="Catatan pengadaan"
              placeholder="Hal yang perlu diketahui tim pengadaan"
              autosize
              minRows={3}
              value={value.procurementNote}
              onChange={setInput('procurementNote')}
            />
            <Checkbox
              label="Ini kursus eksternal (berada di luar Portaverse, misalnya platform lain)"
              checked={!!value.isExternal}
              disabled={qubisa}
              onChange={(e) => onChange({ ...value, isExternal: e.currentTarget.checked })}
            />
          </Stack>
        </Collapse>
      </Surface>
    </Stack>
  );
}
