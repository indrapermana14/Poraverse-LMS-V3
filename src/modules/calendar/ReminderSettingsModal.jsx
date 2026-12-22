// Atur pengingat (catatan user 2026-12-09): hari pengingat otomatis yang dulu
// tertanam di kode. Admin Corpu Pusat dan Superadmin mengubah; Admin Corpu
// Entitas hanya melihat nilainya.
import { useState } from 'react';
import { ActionIcon, Alert, Badge, Box, Button, Group, Modal, NumberInput, Stack, Switch, Text, Tooltip } from '@mantine/core';
import { IconBellRinging, IconInfoCircle, IconPlus, IconRestore, IconX } from '@tabler/icons-react';
import { PageLoader, SectionLabel } from '@/components/ui';
import { useReminderSettings, useSaveReminderSettings } from '@/data/calendarHooks';
import { formatDateTime } from '@/data/format';
import { REMINDER_DAY_MAX, REMINDER_DAY_MIN, REMINDER_DEFS, REMINDER_STAGE_MAX, defaultReminderItems, reminderIsDefault, reminderProblems } from '@/data/reminderSettings';

const GROUPS = [...new Set(REMINDER_DEFS.map((d) => d.group))];
const dayText = (d, n) => (d.prefix ? `${d.prefix}${n}` : `${n} ${d.suffix}`);
const listText = (d, days) => d.text || days.map((n) => dayText(d, n)).join(d.prefix ? ', ' : ' ');

function DayInput({ def, value, onChange, onRemove, error, label }) {
  return (
    <Group spacing={4} noWrap>
      <NumberInput
        aria-label={label}
        value={value === '' || value === null || value === undefined ? '' : value}
        onChange={(n) => onChange(n === '' || n === undefined ? '' : n)}
        min={REMINDER_DAY_MIN}
        max={REMINDER_DAY_MAX}
        precision={0}
        hideControls
        size="xs"
        error={!!error}
        icon={
          def.prefix ? (
            <Text size="xs" color="dimmed">
              {def.prefix}
            </Text>
          ) : null
        }
        sx={{ width: def.prefix ? 76 : 64 }}
      />
      {onRemove && (
        <Tooltip label="Hapus hari ini" withArrow>
          <ActionIcon size="sm" variant="subtle" color="gray" onClick={onRemove} aria-label={`Hapus ${label}`}>
            <IconX size={14} />
          </ActionIcon>
        </Tooltip>
      )}
    </Group>
  );
}

function Row({ def, item, error, canEdit, onChange }) {
  const isDefault = reminderIsDefault(def.key, item);
  const setDay = (i, n) => onChange({ ...item, days: item.days.map((x, k) => (k === i ? n : x)) });
  return (
    <Box data-reminder={def.key} sx={{ border: '1px solid #E4E8EE', borderRadius: 12, padding: '12px 14px', background: item.on ? '#fff' : '#F8FAFC' }}>
      <Group position="apart" align="flex-start" noWrap spacing="sm">
        <Box sx={{ minWidth: 0 }}>
          <Group spacing={8}>
            <Text weight={700} size="sm">
              {def.label}
            </Text>
            {!item.on && (
              <Badge size="sm" color="gray" variant="light" sx={{ textTransform: 'none' }}>
                Dimatikan
              </Badge>
            )}
            {item.on && !isDefault && (
              <Badge size="sm" color="blue" variant="light" sx={{ textTransform: 'none' }}>
                Diubah dari bawaan
              </Badge>
            )}
          </Group>
          <Text size="xs" color="dimmed" mt={2}>
            {def.hint}
          </Text>
        </Box>
        {canEdit && <Switch checked={item.on} onChange={(e) => onChange({ ...item, on: e.currentTarget.checked })} aria-label={`${item.on ? 'Matikan' : 'Nyalakan'} pengingat ${def.label}`} sx={{ flexShrink: 0 }} />}
      </Group>

      {item.on && (
        <Box mt="sm">
          {canEdit && def.kind !== 'weekly' ? (
            <Group spacing="sm" align="center">
              {item.days.map((n, i) => (
                <DayInput key={i} def={def} value={n} error={error} label={`${def.label}, hari ke-${i + 1}`} onChange={(v) => setDay(i, v)} onRemove={def.kind === 'stages' && item.days.length > 1 ? () => onChange({ ...item, days: item.days.filter((_, k) => k !== i) }) : null} />
              ))}
              {def.suffix && (
                <Text size="xs" color="dimmed">
                  {def.suffix}
                </Text>
              )}
              {def.kind === 'stages' && item.days.length < REMINDER_STAGE_MAX && (
                <Button size="xs" variant="subtle" compact leftIcon={<IconPlus size={14} />} onClick={() => onChange({ ...item, days: [...item.days, ''] })}>
                  Tambah hari
                </Button>
              )}
              {!isDefault && (
                <Button size="xs" variant="subtle" color="gray" compact leftIcon={<IconRestore size={14} />} onClick={() => onChange({ on: true, days: [...def.defaults] })}>
                  Kembalikan ke bawaan
                </Button>
              )}
            </Group>
          ) : (
            <Text size="sm" weight={600}>
              {listText(def, item.days)}
            </Text>
          )}
          {error && (
            <Text size="xs" color="red" mt={4} role="alert">
              {error}
            </Text>
          )}
        </Box>
      )}
      {!item.on && canEdit && (
        <Button mt={6} size="xs" variant="subtle" color="gray" compact leftIcon={<IconRestore size={14} />} onClick={() => onChange({ on: true, days: [...def.defaults] })}>
          {def.kind === 'weekly' ? 'Nyalakan' : 'Nyalakan dengan nilai bawaan'} ({listText(def, def.defaults)})
        </Button>
      )}
      <Text size="xs" color="dimmed" mt={8}>
        Diterima oleh: {def.recipients}
      </Text>
    </Box>
  );
}

function Form({ data, onClose }) {
  const save = useSaveReminderSettings();
  const [items, setItems] = useState(data.items);
  const [touched, setTouched] = useState(false);
  const canEdit = data.canEdit;
  const errors = touched ? reminderProblems(items) : {};
  const allDefault = REMINDER_DEFS.every((d) => reminderIsDefault(d.key, items[d.key]));
  const dirty = JSON.stringify(items) !== JSON.stringify(data.items);
  const submit = () => {
    setTouched(true);
    if (Object.keys(reminderProblems(items)).length) return;
    save.mutate({ items }, { onSuccess: onClose });
  };
  return (
    <>
      <Text size="sm" color="dimmed" mb="md">
        {canEdit
          ? 'Tentukan kapan pengingat otomatis dikirim ke lonceng notifikasi. Berlaku untuk semua entitas.'
          : 'Jadwal pengingat otomatis yang berlaku untuk semua entitas. Hanya Admin Corpu Pusat dan Superadmin yang bisa mengubahnya.'}
      </Text>
      <Stack spacing="md">
        {GROUPS.map((g) => (
          <Box key={g}>
            <SectionLabel mb={8}>{g}</SectionLabel>
            <Stack spacing="sm">
              {REMINDER_DEFS.filter((d) => d.group === g).map((d) => (
                <Row key={d.key} def={d} item={items[d.key]} error={errors[d.key]} canEdit={canEdit} onChange={(it) => setItems({ ...items, [d.key]: it })} />
              ))}
            </Stack>
          </Box>
        ))}
      </Stack>
      {canEdit && (
        <Alert mt="md" color="blue" variant="light" icon={<IconInfoCircle size={18} />} radius="md">
          <Text size="sm">
            Isi angka bulat {REMINDER_DAY_MIN} sampai {REMINDER_DAY_MAX} hari. Pengingat yang sudah terkirim tidak dikirim ulang; perubahan berlaku untuk pengingat berikutnya. Batas beli kelas dan aturan wallet tidak diatur di sini.
          </Text>
        </Alert>
      )}
      <Text size="xs" color="dimmed" mt="md">
        {data.updatedAt ? `Terakhir diubah ${formatDateTime(data.updatedAt)} oleh ${data.updatedBy}.` : 'Belum pernah diubah; semua memakai nilai bawaan.'}
      </Text>
      <Group position="apart" mt="lg" spacing="sm">
        {canEdit ? (
          <Button variant="subtle" color="gray" leftIcon={<IconRestore size={16} />} disabled={allDefault} onClick={() => setItems(defaultReminderItems())}>
            Kembalikan semua ke bawaan
          </Button>
        ) : (
          <span />
        )}
        <Group spacing="sm">
          <Button variant="default" onClick={onClose}>
            {canEdit ? 'Batal' : 'Tutup'}
          </Button>
          {canEdit && (
            <Button loading={save.isLoading} disabled={!dirty} onClick={submit}>
              Simpan
            </Button>
          )}
        </Group>
      </Group>
    </>
  );
}

export default function ReminderSettingsModal({ opened, onClose }) {
  const settings = useReminderSettings(opened);
  return (
    <Modal
      opened={opened}
      onClose={onClose}
      size="lg"
      centered
      radius="md"
      closeOnClickOutside={false}
      title={
        <Group spacing={8}>
          <IconBellRinging size={20} />
          <Text weight={700}>{settings.data && !settings.data.canEdit ? 'Jadwal pengingat' : 'Atur pengingat'}</Text>
        </Group>
      }
    >
      {settings.isLoading || !settings.data ? <PageLoader /> : <Form key={settings.data.updatedAt || 'bawaan'} data={settings.data} onClose={onClose} />}
    </Modal>
  );
}
