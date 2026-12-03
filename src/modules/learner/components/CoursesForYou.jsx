// Kursus untuk Anda di tab Kompetensi Pengembangan Saya (MOM rapat 2026-12-01): kursus Wajib
// (Penugasan, Sesuai jabatan, PICA) dan Fundamental dipindah dari beranda ke sini.
// Wajib sesuai jabatan dihitung otomatis (rumpun dan fungsi sama); Penugasan,
// PICA, dan Fundamental diatur Admin Corpu.
import { useState } from 'react';
import dayjs from 'dayjs';
import { Badge, Box, Group, Paper, SegmentedControl, Stack, Text, UnstyledButton } from '@mantine/core';
import { IconChevronRight } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '@/components/ui';
import { formatDate } from '@/data/format';
import { ENR_BADGE, enrollmentStatusByCourse } from './CuratedCourses';

const SOURCES = {
  assignment: { label: 'Penugasan', color: 'orange' },
  mandatory: { label: 'Sesuai jabatan', color: 'blue' },
  pica: { label: 'PICA', color: 'grape' },
  fundamental: { label: 'Fundamental', color: 'teal' },
};
const GROUPS = { wajib: ['assignment', 'mandatory', 'pica'], fundamental: ['fundamental'] };
const DESC = {
  wajib: 'Kelas target wajib Anda, kursus yang rumpun dan fungsinya sama dengan jabatan Anda, dan kursus PICA dari Admin Corpu.',
  fundamental: 'Pelatihan dasar untuk seluruh pekerja (K3, regulasi, onboarding, tematik) yang ditetapkan Admin Corpu per periode.',
};

// Satu baris per kursus; kursus yang muncul di beberapa daftar mengambil sumber pertama.
export function forYouRows(catalog, group, enrollments = []) {
  const status = enrollmentStatusByCourse(enrollments);
  const today = dayjs().format('YYYY-MM-DD');
  const seen = new Set();
  return GROUPS[group]
    .flatMap((key) => (catalog?.[key] || []).map((r) => ({ ...r, key })))
    .filter((r) => !seen.has(r.course.id) && seen.add(r.course.id))
    .map((r) => ({ ...r, status: status[r.course.id] || null, late: !!r.due && r.due < today && status[r.course.id] !== 'COMPLETED' }))
    .sort((a, b) => (a.status === 'COMPLETED') - (b.status === 'COMPLETED') || (a.due || '9999').localeCompare(b.due || '9999'));
}

export const openCount = (rows) => rows.filter((r) => r.status !== 'COMPLETED').length;

export default function CoursesForYou({ catalog, enrollments }) {
  const navigate = useNavigate();
  const [group, setGroup] = useState('wajib');
  const lists = { wajib: forYouRows(catalog, 'wajib', enrollments), fundamental: forYouRows(catalog, 'fundamental', enrollments) };
  const rows = lists[group];

  return (
    <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
      <Group position="apart" align="flex-start" mb="xs" spacing="sm">
        <Box sx={{ minWidth: 0, flex: '1 1 260px' }}>
          <Text weight={700}>Kursus untuk Anda</Text>
          <Text size="sm" color="dimmed">
            {DESC[group]}
          </Text>
        </Box>
        <SegmentedControl
          value={group}
          onChange={setGroup}
          data={[
            { value: 'wajib', label: `Wajib (${openCount(lists.wajib)})` },
            { value: 'fundamental', label: `Fundamental (${openCount(lists.fundamental)})` },
          ]}
        />
      </Group>
      <Text size="xs" color="dimmed" mb="sm">
        Angka di tombol = kursus yang belum selesai.
      </Text>
      {rows.length ? (
        <Stack spacing={6}>
          {rows.map((r) => {
            const badge = r.late ? { label: 'Terlewat', color: 'red' } : r.status ? ENR_BADGE[r.status] : { label: 'Belum mulai', color: 'gray' };
            return (
              <UnstyledButton key={r.course.id} onClick={() => navigate(`/belajar/kursus/${r.course.id}`)} sx={{ borderRadius: 10, padding: '10px 12px', border: '1px solid #EEF1F5', '&:hover': { background: '#F8FAFC' } }}>
                <Group position="apart" noWrap>
                  <Box sx={{ minWidth: 0 }}>
                    <Group spacing={6} mb={2}>
                      <Badge size="xs" variant="light" color={SOURCES[r.key].color} sx={{ textTransform: 'none' }}>
                        {SOURCES[r.key].label}
                      </Badge>
                      {badge && (
                        <Badge size="xs" variant="filled" color={badge.color} sx={{ textTransform: 'none' }}>
                          {badge.label}
                        </Badge>
                      )}
                    </Group>
                    <Text size="sm" weight={600} lineClamp={1}>
                      {r.course.title}
                    </Text>
                    <Text size="xs" color={r.late ? 'red' : 'dimmed'} lineClamp={1}>
                      {[r.note, r.due && !String(r.note || '').includes('batas') ? `batas ${formatDate(r.due)}` : null].filter(Boolean).join(' · ') || r.course.category}
                    </Text>
                  </Box>
                  <IconChevronRight size={16} color="#98A2B3" style={{ flexShrink: 0 }} />
                </Group>
              </UnstyledButton>
            );
          })}
        </Stack>
      ) : (
        <EmptyState title={group === 'wajib' ? 'Belum ada kursus wajib' : 'Belum ada kursus fundamental'} body={group === 'wajib' ? 'Kursus wajib muncul bila Anda ditugaskan atau ada kursus untuk rumpun dan fungsi jabatan Anda.' : 'Kursus fundamental ditetapkan Admin Corpu per periode.'} />
      )}
    </Paper>
  );
}
