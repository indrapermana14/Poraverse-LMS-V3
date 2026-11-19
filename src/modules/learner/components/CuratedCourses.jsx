import { useState } from 'react';
import { Box, Group, Select } from '@mantine/core';
import { useHomeCatalog } from '@/data/hooks';
import { EmptyState } from '@/components/ui';
import { CourseRow } from './HomeRows';

// Kategori sama dengan LMS lama (General, Mandatory, Fundamental, Recommended),
// dengan label Bahasa Indonesia. Catatan user 2026-11-18: tetap ada, dipilih
// lewat dropdown (bukan tab mendatar), kartu dalam satu baris yang bisa digeser.
export const CURATED_TABS = [
  {
    value: 'umum',
    label: 'Umum',
    subs: [
      { value: 'highlight', label: 'Pilihan Pelindo', desc: 'Kursus dan kelas yang dipilih Corporate University untuk pekerja Pelindo Group.' },
      { value: 'popular', label: 'Terpopuler', desc: 'Kursus dengan rating tertinggi dari peserta lain.' },
      { value: 'newest', label: 'Terbaru', desc: 'Kursus yang baru diterbitkan.' },
      { value: 'soon', label: 'Segera mulai', desc: 'Batch yang akan dimulai dalam waktu dekat. Daftar sebelum kuota habis.' },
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
    subs: [{ value: 'fundamental', label: 'Fundamental', desc: 'Kursus dasar yang harus diselesaikan semua pekerja sesuai bidangnya.' }],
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

export const ENR_BADGE = {
  ONGOING: { label: 'Sedang Anda ikuti', color: 'blue' },
  COMPLETED: { label: 'Sudah selesai', color: 'teal' },
  PENDING_APPROVAL: { label: 'Menunggu persetujuan', color: 'yellow' },
};

export function enrollmentStatusByCourse(enrollments = []) {
  const out = {};
  enrollments
    .filter((e) => e.status !== 'REJECTED')
    .forEach((e) => {
      // Satu kursus bisa punya beberapa batch; status "selesai" menang.
      if (out[e.courseId] !== 'COMPLETED') out[e.courseId] = e.status;
    });
  return out;
}

export default function CuratedCourses({ enrollments = [] }) {
  const { data, isLoading } = useHomeCatalog();
  const [tab, setTab] = useState('umum');
  const [sub, setSub] = useState('highlight');
  const enrStatus = enrollmentStatusByCourse(enrollments);

  // Jumlah kursus wajib yang belum selesai, ditandai di pilihan Wajib.
  const mandatoryOpen = new Set(
    ['assignment', 'pica', 'current']
      .flatMap((k) => data?.[k] || [])
      .map((r) => r.course.id)
      .filter((id) => enrStatus[id] !== 'COMPLETED'),
  ).size;

  const tabDef = CURATED_TABS.find((t) => t.value === tab);
  const subDef = tabDef.subs.find((s) => s.value === sub) || tabDef.subs[0];
  const rows = (data?.[subDef.value] || []).map((r) => ({ ...r, status: ENR_BADGE[enrStatus[r.course.id]] }));
  if (isLoading) return null;

  return (
    <CourseRow
      title="Kursus dan kelas pilihan"
      subtitle={subDef.desc}
      to={`/belajar/jelajah?pilihan=${subDef.value}`}
      items={rows}
      right={
        <Group spacing={8}>
          <Select
            size="sm"
            aria-label="Kategori pilihan"
            data={CURATED_TABS.map((t) => ({ value: t.value, label: t.value === 'wajib' && mandatoryOpen ? `${t.label} (${mandatoryOpen} belum selesai)` : t.label }))}
            value={tab}
            onChange={(v) => {
              setTab(v);
              setSub(CURATED_TABS.find((t) => t.value === v).subs[0].value);
            }}
            withinPortal
            sx={{ width: 230 }}
          />
          {tabDef.subs.length > 1 && <Select size="sm" aria-label="Sub kategori" data={tabDef.subs.map((x) => ({ value: x.value, label: x.label }))} value={subDef.value} onChange={setSub} withinPortal sx={{ width: 200 }} />}
        </Group>
      }
      empty={
        <Box sx={{ background: '#fff', borderRadius: 16, border: '1px solid #E4E8EE' }}>
          <EmptyState title="Belum ada kursus di kategori ini" body="Kursus akan muncul di sini setelah diatur Admin Corpu." />
        </Box>
      }
    />
  );
}

export const curatedLabel = (key) => CURATED_TABS.flatMap((t) => t.subs).find((s) => s.value === key)?.label || null;
