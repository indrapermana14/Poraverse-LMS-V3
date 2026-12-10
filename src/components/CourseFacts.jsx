// Fakta kursus/kelas terbit: status, periode, Learning Hour, pelaku, dan tanggal.
// Data dari course.facts / cls.facts (recordFacts di api.js); tanpa sumber = "-".
import { Badge, Box, Group, SimpleGrid, Text } from '@mantine/core';
import { formatDate, formatDateRange, formatDateTime, formatMinutes } from '@/data/format';
import { PUBLISH_STATE, displayState } from '@/data/rules';

const OUTCOMES = { knowledge: 'Pengetahuan', skill: 'Keterampilan', behaviour: 'Perilaku' };
export const outcomeText = (o) =>
  Object.keys(OUTCOMES)
    .filter((k) => o?.[k])
    .map((k) => OUTCOMES[k])
    .join(', ') || '-';

const PHASE = { SOON: 'Akan dimulai', RUNNING: 'Sedang berjalan', DONE: 'Sudah selesai' };
export function PublishStatus({ archived, frozen, contentReady, facts }) {
  const st = PUBLISH_STATE[displayState({ archived, frozen, contentReady })];
  return (
    <Box>
      <Badge color={st.color} variant="light" sx={{ textTransform: 'none' }} title={st.hint}>
        {st.label}
      </Badge>
      {PHASE[facts.phase] && (
        <Text size="xs" color="dimmed" mt={2}>
          {PHASE[facts.phase]}
        </Text>
      )}
    </Box>
  );
}

export const periodText = (f) => (f.startDate ? formatDateRange(f.startDate, f.endDate, !!f.noEndDate) : '-');
export const hoursText = (f) => (f.minutes ? formatMinutes(f.minutes) : '-');

export default function CourseFacts({ archived, frozen, contentReady, facts: f }) {
  const items = [
    ['Periode pelaksanaan', periodText(f)],
    ['Total Learning Hour', hoursText(f)],
    ['Dibuat oleh', f.createdBy, f.createdAt && formatDateTime(f.createdAt)],
    ['Diupdate oleh', f.updatedBy, f.updatedAt && formatDateTime(f.updatedAt)],
    ['Diterima oleh', f.acceptedBy],
    ['Tanggal diterima', f.acceptedAt ? formatDateTime(f.acceptedAt) : '-'],
    ['Tanggal publikasi', formatDate(f.publishedAt)],
  ];
  return (
    <SimpleGrid cols={4} spacing="md" breakpoints={[{ maxWidth: 'md', cols: 2 }]}>
      <Box>
        <Text size="xs" color="dimmed" weight={500} mb={2}>
          Status
        </Text>
        <Group spacing={6}>
          <PublishStatus archived={archived} frozen={frozen} contentReady={contentReady} facts={f} />
        </Group>
      </Box>
      {items.map(([label, value, sub]) => (
        <Box key={label}>
          <Text size="xs" color="dimmed" weight={500} mb={2}>
            {label}
          </Text>
          <Text size="sm">{value || '-'}</Text>
          {sub && (
            <Text size="xs" color="dimmed">
              {sub}
            </Text>
          )}
        </Box>
      ))}
    </SimpleGrid>
  );
}
