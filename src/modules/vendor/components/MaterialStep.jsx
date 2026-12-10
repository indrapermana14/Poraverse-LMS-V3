import { Alert, Badge, Box, Group, SegmentedControl, Select, Stack, Text, UnstyledButton } from '@mantine/core';
import { IconInfoCircle } from '@tabler/icons-react';
import { useAllSubcons, useScope } from '@/data/hooks';
import { draftContent, inScope, makerName, missingClassMaterial, classDisplayName } from '@/data/rules';
import RevisionNotes from '@/components/RevisionNotes';
import { SectionLabel, Surface } from '@/components/ui';
import MaterialWorkspace from '@/modules/content/MaterialWorkspace';

function modeLabel(cls, maker) {
  if (cls.materialMode === 'self') return `Dikerjakan ${maker} · ${(cls.chapters || []).length} chapter`;
  if (cls.materialMode === 'subcon') return 'Diserahkan ke Subcon';
  return 'Belum dipilih';
}

// Satu kelas: pilih cara penyusunan materi, lalu susun atau pilih Subcon.
export function ClassMaterial({ cls, index, classes, onChange, sub, notes, showErrors, copySources = [], canEdit = true }) {
  const scope = useScope();
  const subcons = useAllSubcons();
  const options = (subcons.data?.subcons || [])
    .filter((x) => x.status === 'ACTIVE' || x.id === cls.subconId)
    .filter((x) =>
      sub.organizerType === 'vendor' && sub.vendorId
        ? x.vendorId === sub.vendorId
        : scope.kind !== 'admin' || inScope(scope, x.entityId),
    )
    .map((x) => ({ value: x.id, label: `${x.name} · ${x.vendorName}` }));
  const missing = showErrors ? missingClassMaterial(cls) : [];

  return (
    <Stack spacing="md">
      <RevisionNotes notes={notes} section={`class:${index}:materi`} />
      <Surface>
        <SectionLabel>Materi · {classes ? classDisplayName(classes, index) : cls.name || 'Kelas'}</SectionLabel>
        <Text size="sm" color="dimmed" mb="sm">
          Susun chapter, pre-test, dan post-test sekarang, atau serahkan ke Subcon untuk disusun setelah kursus terbit.
        </Text>
        <SegmentedControl
          value={cls.materialMode || ''}
          onChange={(v) => onChange({ ...cls, materialMode: v, subconId: v === 'self' ? '' : cls.subconId })}
          data={[
            { value: 'self', label: `Kerjakan sendiri (${makerName(scope)})` },
            { value: 'subcon', label: 'Serahkan ke Subcon' },
          ]}
          disabled={!canEdit}
        />
        {missing.some((m) => m.field === 'materialMode') && (
          <Text size="xs" color="red" mt={6}>
            Pilih cara penyusunan materi
          </Text>
        )}
        {cls.materialMode === 'subcon' && (
          <Box mt="md">
            <Select
              label="Subcon penyusun materi"
              placeholder="Pilih Subcon"
              data={options}
              value={cls.subconId || null}
              onChange={(v) => onChange({ ...cls, subconId: v || '' })}
              error={missing.some((m) => m.field === 'subconId') ? 'Pilih Subcon' : null}
              nothingFound="Tidak ada Subcon aktif"
              disabled={!canEdit}
              sx={{ maxWidth: 420 }}
            />
            <Alert color="blue" radius="md" mt="md" icon={<IconInfoCircle size={18} />}>
              <Text size="sm">
                Setelah kursus terbit, kelas ini masuk Tugas Saya milik Subcon. Peserta tetap bisa mendaftar; ruang belajar
                terbuka setelah materi dikonfirmasi.
              </Text>
            </Alert>
          </Box>
        )}
      </Surface>
      {cls.materialMode === 'self' && (
        <MaterialWorkspace
          content={draftContent(cls)}
          onChange={(c) => onChange({ ...cls, chapters: c.chapters, preTest: c.preTest, postTest: c.postTest })}
          cls={cls}
          canEdit={canEdit}
          showErrors={showErrors}
          notes={notes}
          notePrefix={`class:${index}`}
          copySources={copySources}
        />
      )}
    </Stack>
  );
}

// Langkah "Materi" di pengajuan kursus: daftar kelas di kiri, materi kelas terpilih di kanan.
export default function MaterialStep({ classes, selected, onSelect, onChangeClass, sub, notes, showErrors }) {
  const cls = classes[selected];
  const maker = makerName(useScope());
  const sources = (i) =>
    classes
      .map((c, j) => ({ key: c.key, name: classDisplayName(classes, j), content: draftContent(c), mode: c.materialMode, j }))
      .filter((c) => c.j !== i && c.mode === 'self' && c.content.chapters.length);

  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: '260px minmax(0, 1fr)', gap: 20, alignItems: 'start', '@media (max-width: 1280px)': { gridTemplateColumns: 'minmax(0, 1fr)' } }}>
      <Stack spacing={8} sx={{ position: 'sticky', top: 112, '@media (max-width: 1280px)': { position: 'static' } }}>
        {classes.map((c, i) => {
          const miss = missingClassMaterial(c).length;
          const active = i === selected;
          const noteCount = (notes || []).filter((n) => n.section.startsWith(`class:${i}:`) && !n.resolved).length;
          return (
            <UnstyledButton
              key={c.key}
              onClick={() => onSelect(i)}
              sx={(t) => ({
                background: '#fff',
                border: `${active ? 2 : 1}px solid ${active ? t.colors.pelindo[7] : '#E4E8EE'}`,
                borderRadius: 12,
                padding: active ? '11px 13px' : '12px 14px',
              })}
            >
              <Text size="sm" weight={600} lineClamp={1}>
                {classDisplayName(classes, i)}
              </Text>
              <Text size="xs" color="dimmed">
                {modeLabel(c, maker)}
              </Text>
              <Group spacing={6} mt={6}>
                {miss === 0 ? (
                  <Badge size="xs" color="teal" variant="light" sx={{ textTransform: 'none' }}>
                    Lengkap
                  </Badge>
                ) : (
                  <Badge size="xs" color="yellow" variant="light" sx={{ textTransform: 'none' }}>
                    {miss} isian belum lengkap
                  </Badge>
                )}
                {noteCount > 0 && (
                  <Badge size="xs" color="orange" variant="filled" sx={{ textTransform: 'none' }}>
                    {noteCount} catatan
                  </Badge>
                )}
              </Group>
            </UnstyledButton>
          );
        })}
      </Stack>
      {cls && (
        <ClassMaterial
          classes={classes}
          key={cls.key}
          cls={cls}
          index={selected}
          onChange={(next) => onChangeClass(selected, next)}
          sub={sub}
          notes={notes}
          showErrors={showErrors}
          copySources={sources(selected)}
        />
      )}
    </Box>
  );
}
