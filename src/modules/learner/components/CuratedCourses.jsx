import { useState } from 'react';
import dayjs from 'dayjs';
import { Box, Group, Select } from '@mantine/core';
import { useHomeCatalog } from '@/data/hooks';
import { MANDATORY_KEYS } from '@/data/curationApi';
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
      { value: 'assignment', label: 'Penugasan', desc: 'Kelas target wajib Anda dan kursus yang ditugaskan Admin Corpu. Perhatikan batas waktunya.' },
      { value: 'mandatory', label: 'Sesuai jabatan', desc: 'Kursus dengan rumpun dan fungsi jabatan yang sama dengan posisi Anda. Dihitung otomatis.' },
      { value: 'pica', label: 'PICA', desc: 'Kursus PICA (Problem Identification and Corrective Action) yang dipilih Admin Corpu.' },
    ],
  },
  {
    value: 'fundamental',
    label: 'Fundamental',
    subs: [{ value: 'fundamental', label: 'Fundamental', desc: 'Pelatihan dasar untuk seluruh pekerja (K3, regulasi, onboarding, tematik), ditetapkan Admin Corpu per periode.' }],
  },
  {
    value: 'rekomendasi',
    label: 'Rekomendasi',
    subs: [{ value: 'recommended', label: 'Rekomendasi', desc: 'Kursus sesuai aspirasi karier Anda di profil Talent, lalu kursus di rumpun jabatan Anda dengan fungsi yang berbeda. Dihitung otomatis.' }],
  },
];

export const ENR_BADGE = {
  ONGOING: { label: 'Sedang Anda ikuti', color: 'blue' },
  COMPLETED: { label: 'Sudah selesai', color: 'teal' },
  PENDING_APPROVAL: { label: 'Menunggu persetujuan', color: 'yellow' },
  PENDING_TRAVEL: { label: 'Menunggu izin atasan', color: 'yellow' },
  MISSED: { label: 'Terlewat', color: 'red' },
};

// Kelas yang sudah berakhir tanpa diselesaikan = Terlewat, sama dengan Riwayat
// kursus (timelineOf di growth.js).
const RANK = { COMPLETED: 4, ONGOING: 3, PENDING_APPROVAL: 2, PENDING_TRAVEL: 2, MISSED: 1 };
const statusOf = (e) => (e.status === 'ONGOING' && e.cls?.endDate && dayjs().isAfter(dayjs(e.cls.endDate), 'day') ? 'MISSED' : e.status);

export function enrollmentStatusByCourse(enrollments = []) {
  const out = {};
  enrollments
    .filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status))
    .forEach((e) => {
      // Satu kursus bisa punya beberapa batch: selesai menang, lalu yang masih
      // berjalan, lalu yang menunggu persetujuan, terakhir yang terlewat.
      const s = statusOf(e);
      if (!out[e.courseId] || (RANK[s] || 0) > (RANK[out[e.courseId]] || 0)) out[e.courseId] = s;
    });
  return out;
}

// Badge kartu: kursus Wajib yang lewat batas dan belum selesai ditandai Terlewat.
export const rowBadge = (r, enrStatus) =>
  r.due && r.due < dayjs().format('YYYY-MM-DD') && enrStatus[r.course.id] !== 'COMPLETED' ? { label: 'Terlewat', color: 'red' } : ENR_BADGE[enrStatus[r.course.id]];

export default function CuratedCourses({ enrollments = [] }) {
  const { data, isLoading } = useHomeCatalog();
  const [tab, setTab] = useState('umum');
  const [sub, setSub] = useState('highlight');
  const enrStatus = enrollmentStatusByCourse(enrollments);

  // Jumlah kursus wajib yang belum selesai, ditandai di pilihan Wajib.
  const mandatoryOpen = new Set(
    MANDATORY_KEYS
      .flatMap((k) => data?.[k] || [])
      .map((r) => r.course.id)
      .filter((id) => enrStatus[id] !== 'COMPLETED'),
  ).size;

  const tabDef = CURATED_TABS.find((t) => t.value === tab);
  const subDef = tabDef.subs.find((s) => s.value === sub) || tabDef.subs[0];
  const rows = (data?.[subDef.value] || []).map((r) => ({ ...r, status: rowBadge(r, enrStatus) }));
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
            sx={{ width: 230, maxWidth: '100%' }}
          />
          {tabDef.subs.length > 1 && <Select size="sm" aria-label="Sub kategori" data={tabDef.subs.map((x) => ({ value: x.value, label: x.label }))} value={subDef.value} onChange={setSub} withinPortal sx={{ width: 200, maxWidth: '100%' }} />}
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
