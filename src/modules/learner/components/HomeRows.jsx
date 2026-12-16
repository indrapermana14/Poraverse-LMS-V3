// Baris beranda peserta bergaya katalog streaming (catatan user 2026-11-18):
// satu judul, kartu yang bisa digeser, dan "Lihat semua" ke Jelajah.
import CancelEnrollment from './CancelEnrollment';
import { Badge, Box, Button, Group, Paper, Stack, Text } from '@mantine/core';
import { IconCalendar, IconCertificate, IconChevronRight, IconPlayerPlay } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';
import { LEVELS } from '@/data/seed';
import { useLearnerCourses, useMyEnrollments } from '@/data/hooks';
import { ENROLLMENT_STATUS, buildSteps, enrollmentWaitingStart } from '@/data/rules';
import { formatDate, formatDateRange } from '@/data/format';
import { CoverArt } from '@/components/ui';
import { CourseCard } from './LearnerUI';
import { QubisaTag } from '@/modules/qubisa/QubisaBits';

export function Scroller({ children, width = 280 }) {
  return (
    <Box
      sx={{
        display: 'grid',
        gridAutoFlow: 'column',
        // Lebar tetap (¼ baris, minimal `width`): minmax hanya melebar bila ada sisa
        // ruang, jadi baris berisi sedikit kartu dulu tampil lebih lebar dari baris penuh.
        gridAutoColumns: `max(${width}px, calc((100% - 48px) / 4))`,
        gap: 16,
        overflowX: 'auto',
        scrollSnapType: 'x mandatory',
        paddingBottom: 8,
        '& > *': { scrollSnapAlign: 'start' },
        '@media (max-width: 768px)': { gridAutoColumns: '78%' },
      }}
    >
      {children}
    </Box>
  );
}

export function RowHeader({ title, subtitle, to, right }) {
  const navigate = useNavigate();
  return (
    <Group position="apart" align="flex-end" mb="sm" spacing="sm" noWrap={!right}>
      {/* Judul minimal 360px; bila tidak cukup, dropdown turun ke baris berikutnya (judul tidak terhimpit). */}
      <Box sx={{ minWidth: 0, flex: '1 1 360px', flexGrow: '1 !important', flexShrink: '1 !important' }}>
        <Text weight={700} sx={{ fontSize: 19 }}>
          {title}
        </Text>
        {subtitle && (
          <Text size="sm" color="dimmed">
            {subtitle}
          </Text>
        )}
      </Box>
      <Group spacing="sm" sx={{ flexWrap: 'wrap' }}>
        {right}
        {to && (
          <Button variant="subtle" size="sm" px={6} rightIcon={<IconChevronRight size={16} />} onClick={() => navigate(to)} sx={{ flexShrink: 0 }}>
            Lihat semua
          </Button>
        )}
      </Group>
    </Group>
  );
}

// items: [{ course, note, status }]
export function CourseRow({ title, subtitle, to, items, right, empty }) {
  if (!items.length && !empty) return null;
  return (
    <Box>
      <RowHeader title={title} subtitle={subtitle} to={to} right={right} />
      {items.length ? (
        <Scroller>
          {items.map((it) => (
            <CourseCard key={it.course.id} course={it.course} note={it.note} status={it.status} compact />
          ))}
        </Scroller>
      ) : (
        empty
      )}
    </Box>
  );
}

// Kursus yang sedang/sudah diikuti: ringkasan, bukan progress bar.
export function MyCourseCard({ enr }) {
  const navigate = useNavigate();
  const st = ENROLLMENT_STATUS[enr.status];
  const certs = (enr.certificates || []).length;
  // Sebelum tanggal mulai kelas ruang belajar masih terkunci.
  const waiting = enrollmentWaitingStart(enr);
  const open = (enr.status === 'ONGOING' && !waiting) || enr.status === 'COMPLETED';
  // Seperti "lanjutkan" di Coursera: tunjukkan materi berikutnya, tanpa progress bar.
  const next = enr.status === 'ONGOING' && !waiting && enr.cls ? buildSteps(enr, enr.cls).find((s) => s.status === 'current') : null;
  return (
    // Klik kartu membuka detail kursus; tombol di dalamnya menjalankan aksinya sendiri.
    <Paper
      role="link"
      tabIndex={0}
      aria-label={`Buka detail kursus ${enr.course.title}`}
      onClick={() => navigate(`/belajar/kursus/${enr.courseId}`)}
      onKeyDown={(e) => e.key === 'Enter' && e.target === e.currentTarget && navigate(`/belajar/kursus/${enr.courseId}`)}
      sx={{ border: '1px solid #E4E8EE', borderRadius: 16, overflow: 'hidden', display: 'flex', flexDirection: 'column', height: '100%', cursor: 'pointer', transition: 'box-shadow 150ms, border-color 150ms', '&:hover': { borderColor: '#C5D3E3', boxShadow: '0 4px 14px rgba(16, 24, 40, 0.08)' } }}
    >
      <CoverArt cover={enr.course.cover} image={enr.cls?.images?.[0]?.dataUrl} title={enr.cls?.images?.length ? undefined : enr.course.title} height={110} radius={0} label={enr.course.category} />
      <Stack spacing={6} p="md" sx={{ flex: 1, flexGrow: '1 !important' }}>
        <Group spacing={6}>
          <Badge size="sm" color={waiting ? 'cyan' : st.color} variant="light" sx={{ textTransform: 'none' }}>
            {waiting ? 'Belum dimulai' : enr.autoEnrolled && enr.status === 'ONGOING' ? 'Terdaftar otomatis' : st.label}
          </Badge>
          {enr.assigned && (
            <Badge size="sm" color="orange" variant="light" sx={{ textTransform: 'none' }}>
              Wajib
            </Badge>
          )}
          {enr.course.source === 'QUBISA' && <QubisaTag />}
        </Group>
        <Text weight={700} size="sm" lineClamp={2} sx={{ minHeight: 40 }}>
          {enr.course.title}
        </Text>
        <Group spacing={6} noWrap>
          <IconCalendar size={14} color="#667085" />
          <Text size="xs" color="dimmed" lineClamp={1}>
            {enr.cls.name} · {formatDateRange(enr.cls.startDate, enr.cls.endDate)}
          </Text>
        </Group>
        <Group spacing={6} noWrap>
          <IconCertificate size={14} color="#667085" />
          <Text size="xs" color="dimmed">
            {certs ? `${certs} sertifikat diperoleh` : enr.status === 'COMPLETED' ? 'Tanpa sertifikat' : enr.cls?.qubisa ? 'Sertifikat dari Qubisa' : `${enr.cls.certificates.length} sertifikat bisa diperoleh`}
          </Text>
        </Group>
        {next && (
          <Group spacing={6} noWrap>
            <IconPlayerPlay size={14} color="#0B5FA5" />
            <Text size="xs" weight={600} color="pelindo.7" lineClamp={1}>
              Berikutnya: {next.title}
            </Text>
          </Group>
        )}
        <Button mt="auto" size="xs" variant={open && enr.status === 'ONGOING' ? 'filled' : 'default'} disabled={!open} onClick={(e) => { e.stopPropagation(); navigate(`/belajar/kelas/${enr.id}`); }}>
          {enr.status === 'COMPLETED' ? 'Lihat hasil' : waiting ? `Dibuka ${formatDate(enr.cls.startDate)}` : enr.status === 'ONGOING' ? (next ? 'Lanjutkan' : 'Masuk ruang belajar') : 'Menunggu persetujuan'}
        </Button>
        {/* Klik di tombol dan dialog pembatalan tidak ikut membuka detail kursus. */}
        <Box onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()} sx={{ display: 'flex', flexDirection: 'column' }}>
          <CancelEnrollment enr={enr} compact />
        </Box>
      </Stack>
    </Paper>
  );
}

// Lanjutan dan kursus terkait (catatan user): tingkat berikutnya di kategori
// yang sama lebih dulu, lalu kursus lain di kategori yang sama, lalu kursus
// dari penyelenggara yang sama. Kursus yang sudah diikuti tidak ditampilkan.
export function relatedCourses(course, courses, takenIds = new Set()) {
  const level = LEVELS.indexOf(course.level);
  const pool = courses.filter((c) => c.id !== course.id && !takenIds.has(c.id));
  const out = [];
  const push = (list, note) => list.forEach((c) => !out.some((x) => x.course.id === c.id) && out.push({ course: c, note: note(c) }));
  push(
    pool.filter((c) => c.category === course.category && LEVELS.indexOf(c.level) > level).sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level)),
    (c) => `Lanjutan · tingkat ${c.level}`,
  );
  push(pool.filter((c) => c.category === course.category), () => `Rumpun ${course.category}`);
  push(pool.filter((c) => (c.vendorId && c.vendorId === course.vendorId) || (c.vendorName && c.vendorName === course.vendorName)), (c) => `Dari ${c.vendorName || 'penyelenggara yang sama'}`);
  return out;
}

export function RelatedCourses({ course, title = 'Lanjutkan ke kursus berikutnya' }) {
  const courses = useLearnerCourses();
  const enr = useMyEnrollments();
  if (!course || courses.isLoading || enr.isLoading) return null;
  const taken = new Set(enr.data.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status)).map((e) => e.courseId));
  const items = relatedCourses(course, courses.data, taken).slice(0, 8);
  return (
    <CourseRow
      title={title}
      subtitle={`Kursus lanjutan dan yang berkaitan dengan ${course.title}`}
      to={`/belajar/jelajah?kategori=${encodeURIComponent(course.category)}`}
      items={items}
      empty={
        <Paper p="lg" sx={{ border: '1px solid #E4E8EE', borderRadius: 16 }}>
          <Text size="sm" color="dimmed">
            Belum ada kursus lanjutan di rumpun {course.category}. Lihat kursus lain di Jelajah.
          </Text>
        </Paper>
      }
    />
  );
}
