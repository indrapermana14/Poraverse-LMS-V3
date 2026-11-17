import { useState } from 'react';
import { Badge, Box, Chip, Group, SimpleGrid, Tabs, Text } from '@mantine/core';
import { useHomeCatalog } from '@/data/hooks';
import { EmptyState } from '@/components/ui';
import { CourseCard } from './LearnerUI';

// Kategori sama dengan LMS lama (General, Mandatory, Fundamental, Recommended),
// dengan label Bahasa Indonesia.
export const CURATED_TABS = [
  {
    value: 'umum',
    label: 'Umum',
    subs: [
      { value: 'highlight', label: 'Pilihan Pelindo', desc: 'Kursus dan kelas yang dipilih Corporate University untuk pekerja Pelindo Group.' },
      { value: 'popular', label: 'Terpopuler', desc: 'Kursus dengan rating tertinggi dari peserta lain.' },
      { value: 'newest', label: 'Terbaru', desc: 'Kursus yang baru diterbitkan.' },
      { value: 'soon', label: 'Segera mulai', desc: 'Kelas yang akan dimulai dalam waktu dekat. Daftar sebelum kuota habis.' },
    ],
  },
  {
    value: 'wajib',
    label: 'Wajib',
    subs: [
      { value: 'assignment', label: 'Penugasan', desc: 'Kelas yang ditugaskan atasan atau Admin Corpu kepada Anda. Perhatikan batas waktunya.' },
      { value: 'pica', label: 'PICA', desc: 'Kursus wajib untuk menindaklanjuti temuan audit atau evaluasi kerja (Problem Identification and Corrective Action).' },
      { value: 'current', label: 'Kemampuan saat ini', desc: 'Kursus wajib untuk memenuhi standar kompetensi jabatan Anda sekarang.' },
    ],
  },
  {
    value: 'fundamental',
    label: 'Fundamental',
    subs: [{ value: 'fundamental', label: null, desc: 'Kursus dasar yang harus diselesaikan semua pekerja sesuai bidangnya.' }],
  },
  {
    value: 'rekomendasi',
    label: 'Rekomendasi',
    subs: [
      { value: 'competency', label: 'Kompetensi Anda', desc: 'Kursus yang sesuai dengan hasil pemetaan kompetensi Anda.' },
      { value: 'future', label: 'Kemampuan masa depan', desc: 'Persiapan untuk jabatan berikutnya, berdasarkan pemetaan ECA, SUCA, dan MACA.' },
    ],
  },
];

const ENR_BADGE = {
  ONGOING: { label: 'Sedang Anda ikuti', color: 'blue' },
  COMPLETED: { label: 'Sudah selesai', color: 'teal' },
  PENDING_APPROVAL: { label: 'Menunggu persetujuan', color: 'yellow' },
};

export default function CuratedCourses({ enrollments = [] }) {
  const { data, isLoading } = useHomeCatalog();
  const [tab, setTab] = useState('umum');
  const [sub, setSub] = useState('highlight');

  const enrStatus = {};
  enrollments
    .filter((e) => e.status !== 'REJECTED')
    .forEach((e) => {
      // Satu kursus bisa punya beberapa kelas; status "selesai" menang.
      if (enrStatus[e.courseId] !== 'COMPLETED') enrStatus[e.courseId] = e.status;
    });

  // Jumlah kursus wajib yang belum selesai, ditampilkan di tab Wajib.
  const mandatoryOpen = new Set(
    ['assignment', 'pica', 'current']
      .flatMap((k) => data?.[k] || [])
      .map((r) => r.course.id)
      .filter((id) => enrStatus[id] !== 'COMPLETED'),
  ).size;

  const tabDef = CURATED_TABS.find((t) => t.value === tab);
  const subDef = tabDef.subs.find((s) => s.value === sub) || tabDef.subs[0];
  const rows = data?.[subDef.value] || [];

  const changeTab = (v) => {
    setTab(v);
    setSub(CURATED_TABS.find((t) => t.value === v).subs[0].value);
  };

  return (
    <Box>
      <Text weight={700} sx={{ fontSize: 20 }} mb="sm">
        Kursus dan kelas pilihan
      </Text>
      <Tabs value={tab} onTabChange={changeTab}>
        <Tabs.List>
          {CURATED_TABS.map((t) => (
            <Tabs.Tab
              key={t.value}
              value={t.value}
              rightSection={
                t.value === 'wajib' && mandatoryOpen > 0 ? (
                  <Badge size="xs" color="red" variant="filled" sx={{ width: 18, height: 18, padding: 0 }}>
                    {mandatoryOpen}
                  </Badge>
                ) : null
              }
            >
              {t.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs>
      {tabDef.subs.length > 1 && (
        <Chip.Group value={subDef.value} onChange={setSub} spacing={8} mt="md">
          {tabDef.subs.map((s) => (
            <Chip key={s.value} value={s.value} radius="md" variant="filled">
              {s.label}
            </Chip>
          ))}
        </Chip.Group>
      )}
      <Text size="sm" color="dimmed" mt="sm" mb="md">
        {subDef.desc}
      </Text>
      {isLoading ? null : rows.length ? (
        <SimpleGrid cols={4} spacing="lg" breakpoints={[{ maxWidth: 'lg', cols: 3 }, { maxWidth: 'md', cols: 2 }, { maxWidth: 'xs', cols: 1 }]}>
          {rows.map((r) => (
            <CourseCard key={r.course.id} course={r.course} note={r.note} status={ENR_BADGE[enrStatus[r.course.id]]} />
          ))}
        </SimpleGrid>
      ) : (
        <Box sx={{ background: '#fff', borderRadius: 16, border: '1px solid #E4E8EE' }}>
          <EmptyState title="Belum ada kursus di kategori ini" body="Kursus akan muncul di sini setelah diatur Admin Corpu." />
        </Box>
      )}
    </Box>
  );
}
