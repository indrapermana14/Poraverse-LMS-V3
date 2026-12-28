// Perhitungan perkembangan diri peserta dari data belajar yang ada di LMS:
// LH per bulan, peningkatan nilai pre/post-test, kompetensi dari kelas yang
// diselesaikan, dan rekomendasi berdasarkan rumpun/fungsi jabatan
// (tb_lms_class_job_family, tb_lms_class_job_function). Tidak ada perkiraan
// level keahlian atau kesiapan jabatan (catatan user 2026-11-19).
import dayjs from 'dayjs';
import { isLhClaim } from '@/data/certApi';
import { courseFunctions, courseRumpun } from '@/data/orgData';
import { LEVELS } from '@/data/seed';
import { courseFacts } from './components/LearnerUI';

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

const active = (enrollments) => enrollments.filter((e) => !['REJECTED', 'CANCELLED'].includes(e.status));

// LH per bulan tahun berjalan: menit chapter dihitung pada bulan chapter selesai.
// Sertifikat luar LMS yang disetujui dihitung di bulan terbitnya.
export const approvedExternal = (certs) => (certs || []).filter((c) => c.source === 'EKSTERNAL' && c.verification === 'VERIFIED' && c.learningHours > 0);

export function lhByMonth(enrollments, certs = [], year = dayjs().year()) {
  const out = Array(12).fill(0);
  approvedExternal(certs).forEach((c) => {
    if (dayjs(c.issuedAt).year() === year) out[dayjs(c.issuedAt).month()] += c.learningHours * 3600;
  });
  active(enrollments).forEach((e) => {
    let counted = 0;
    Object.entries(e.progress?.chapters || {}).forEach(([id, v]) => {
      const ch = (e.cls?.chapters || []).find((c) => c.id === id);
      if (!ch || !v?.at || dayjs(v.at).year() !== year) return;
      out[dayjs(v.at).month()] += ch.minutes * 60;
      counted += ch.minutes * 60;
    });
    // Sisa waktu belajar (mis. tes) dihitung di bulan pendaftaran.
    const rest = (e.learningSeconds || 0) - counted;
    if (rest > 0 && dayjs(e.enrolledAt).year() === year) out[dayjs(e.enrolledAt).month()] += rest;
  });
  return out;
}

// Kompetensi dari kelas yang sudah diselesaikan (tb_lms_class_competency).
export function competenciesFromCourses(enrollments) {
  const map = new Map();
  active(enrollments)
    .filter((e) => e.status === 'COMPLETED')
    .forEach((e) =>
      (e.cls?.competencies || []).forEach((name) => {
        if (!map.has(name)) map.set(name, []);
        map.get(name).push(e.course.title);
      }),
    );
  return [...map.entries()].map(([name, courses]) => ({ name, courses }));
}

const byLevel = (a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || (b.rating || 0) - (a.rating || 0);

// Kursus untuk jabatan: fungsi jabatan sama lebih dulu, lalu rumpun yang sama.
export function coursesForPosition(position, courses, takenIds, limit = 8) {
  const pool = courses.filter((c) => !takenIds.has(c.id));
  const fn = pool.filter((c) => courseFunctions(c).includes(position.fungsi)).sort(byLevel);
  const rm = pool.filter((c) => !fn.includes(c) && courseRumpun(c).includes(position.rumpun)).sort(byLevel);
  return [...fn.map((c) => ({ course: c, note: `Fungsi ${position.fungsi}` })), ...rm.map((c) => ({ course: c, note: `Rumpun ${position.rumpun}` }))].slice(0, limit);
}

// Kursus yang belum diikuti di rumpun tertentu, tingkat terendah lebih dulu.
export function coursesFor(rumpun, courses, takenIds, limit = 8) {
  return courses
    .filter((c) => courseRumpun(c).includes(rumpun) && !takenIds.has(c.id))
    .sort(byLevel)
    .slice(0, limit);
}

export function takenIds(enrollments) {
  return new Set(active(enrollments).map((e) => e.courseId));
}

export function kpiStatus(k) {
  const met = k.polarity === 'MINIMIZE' ? k.actual <= k.target : k.actual >= k.target;
  return { ...k, met };
}

export const isShort = (course) => {
  const m = courseFacts(course).maxMinutes;
  return m > 0 && m <= 120;
};

// ---------------------------------------------------------------------------
// Riwayat kursus detail (catatan user 2026-11-19): asal kursus dan status
// waktu. Asal: undangan Target Wajib Kelas (diatur Admin Corpu atau Vendor
// saat membuat kelas; tb_lms_class_target_participant), penugasan kurasi
// Wajib, atau daftar sendiri.
export const SOON_DAYS = 14;

export const TIMELINE = {
  SOON: { label: 'Segera dimulai', color: 'cyan', order: 1 },
  UPCOMING: { label: 'Terjadwal', color: 'gray', order: 2 },
  RUNNING: { label: 'Sedang berlangsung', color: 'blue', order: 3 },
  IN_PROGRESS: { label: 'Sedang dikerjakan', color: 'indigo', order: 4 },
  INVITED: { label: 'Undangan, belum terdaftar', color: 'grape', order: 5 },
  PENDING: { label: 'Menunggu persetujuan', color: 'yellow', order: 6 },
  DONE: { label: 'Selesai', color: 'teal', order: 7 },
  MISSED: { label: 'Terlewat', color: 'red', order: 8 },
  REJECTED: { label: 'Ditolak', color: 'gray', order: 9 },
};

// Asal kursus: tiga kelompok (MoM 23 Des 2026 butir 2.1). Undangan Target Wajib Kelas dan
// penugasan Admin Corpu sama-sama Penugasan; data SAP masuk Pelatihan luar LMS. Rinciannya
// tetap tertulis di `source.detail` tiap baris.
export const SOURCE = {
  ASSIGNMENT: { label: 'Penugasan', color: 'orange' },
  SELF: { label: 'Pendaftaran mandiri', color: 'gray' },
  EXTERNAL: { label: 'Pelatihan luar LMS', color: 'cyan' },
};

// Jadwal kelas, atau tanggal terbit untuk baris sertifikat di luar LMS.
export const rowStart = (r) => r.cls?.startDate || r.startDate || null;
export const rowEnd = (r) => (r.cls ? (r.cls.noEndDate ? null : r.cls.endDate) : r.startDate || null);
// Jadwalnya beririsan dengan rentang. Kelas tanpa tanggal selesai dianggap terus berjalan.
export const rowOverlaps = (r, from, to) => {
  const start = rowStart(r);
  const end = rowEnd(r);
  return (!start || !dayjs(start).isAfter(to, 'day')) && (!end || !dayjs(end).isBefore(from, 'day'));
};

const dayDiff = (from, to) => dayjs(to).startOf('day').diff(dayjs(from).startOf('day'), 'day');
const organizerOf = (course) => (course?.organizerType === 'corpu' ? 'Admin Corpu' : `Vendor ${course?.vendorName || ''}`.trim());

function sourceOf({ course, assigned, assignment }) {
  if (assigned) return { key: 'ASSIGNMENT', detail: `Target Wajib Kelas dari ${organizerOf(course)}` };
  if (assignment) return { key: 'ASSIGNMENT', detail: assignment.note };
  return { key: 'SELF', detail: 'Mendaftar sendiri' };
}

function timelineOf({ status, cls, done, total, today }) {
  const start = cls?.startDate;
  const end = cls?.endDate;
  if (status === 'REJECTED') return { key: 'REJECTED', note: 'Pendaftaran ditolak' };
  if (status === 'PENDING_APPROVAL') return { key: 'PENDING', note: 'Menunggu persetujuan Admin Corpu' };
  if (status === 'PENDING_TRAVEL') return { key: 'PENDING', note: 'Menunggu izin atasan' };
  if (status === 'COMPLETED') return { key: 'DONE', note: 'Kelas sudah diselesaikan' };
  if (status === 'INVITED') {
    if (end && dayDiff(end, today) > 0) return { key: 'MISSED', note: `Undangan berakhir ${dayDiff(end, today)} hari lalu tanpa terdaftar` };
    return { key: 'INVITED', note: start ? `Kelas mulai ${formatShort(start)}` : 'Menunggu jadwal' };
  }
  if (start && dayDiff(today, start) > 0) {
    const days = dayDiff(today, start);
    return { key: days <= SOON_DAYS ? 'SOON' : 'UPCOMING', note: `Mulai ${days} hari lagi (${formatShort(start)})` };
  }
  if (end && dayDiff(end, today) > 0) return { key: 'MISSED', note: `Berakhir ${dayDiff(end, today)} hari lalu · ${done}/${total} materi` };
  if (done > 0) return { key: 'IN_PROGRESS', note: `${done}/${total} materi selesai${end ? ` · sampai ${formatShort(end)}` : ''}` };
  return { key: 'RUNNING', note: `Belum mulai belajar${end ? ` · sampai ${formatShort(end)}` : ''}` };
}

const formatShort = (d) => dayjs(d).format('D MMM YYYY');

// enrollments: dari useMyEnrollments (berisi course dan cls).
// courses: katalog peserta (kelas berisi assignedToMe).
// assignments: kurasi "Penugasan" ({ course, note }).
export function courseHistory({ enrollments, courses = [], assignments = [], today = dayjs() }) {
  const assignmentOf = (courseId) => assignments.find((a) => a.course.id === courseId);
  const rows = enrollments.map((e) => {
    const total = (e.cls?.chapters || []).length;
    const done = Object.keys(e.progress?.chapters || {}).length;
    const assignment = assignmentOf(e.courseId);
    return {
      id: e.id,
      enrollmentId: e.id,
      course: e.course,
      cls: e.cls,
      status: e.status,
      autoEnrolled: !!e.autoEnrolled,
      source: sourceOf({ course: e.course, assigned: e.assigned, assignment }),
      deadline: assignment?.note || null,
      timeline: timelineOf({ status: e.status, cls: e.cls, done, total, today }),
      done,
      total,
      learningSeconds: e.learningSeconds || 0,
      pre: e.progress?.preTest?.score ?? null,
      post: e.progress?.postTest?.score ?? null,
      certificates: (e.certificates || []).length,
      pricePaid: e.pricePaid || 0,
      paidWith: e.paidWith,
      enrolledAt: e.enrolledAt,
      completedAt: e.completedAt,
    };
  });
  // Undangan Target Wajib Kelas yang belum menjadi pendaftaran.
  const enrolledClassIds = new Set(enrollments.map((e) => e.classId));
  courses.forEach((c) =>
    (c.classes || [])
      .filter((k) => k.assignedToMe && !enrolledClassIds.has(k.id))
      .forEach((k) => {
        rows.push({
          id: `inv-${k.id}`,
          enrollmentId: null,
          course: c,
          cls: k,
          status: 'INVITED',
          source: sourceOf({ course: c, assigned: true }),
          deadline: assignmentOf(c.id)?.note || null,
          timeline: timelineOf({ status: 'INVITED', cls: k, done: 0, total: (k.chapters || []).length, today }),
          done: 0,
          total: (k.chapters || []).length,
          learningSeconds: 0,
          pre: null,
          post: null,
          certificates: 0,
          pricePaid: 0,
          paidWith: null,
          enrolledAt: null,
          completedAt: null,
          walletPayment: k.walletPayment?.status || null,
        });
      }),
  );
  return rows.sort((a, b) => TIMELINE[a.timeline.key].order - TIMELINE[b.timeline.key].order || (a.cls?.startDate || '').localeCompare(b.cls?.startDate || ''));
}

// Riwayat kursus + sertifikat (catatan user 2026-12-08): sertifikat LMS dan
// sertifikat keahlian (unggahan BNSP/LSP) menempel ke baris kelas Portaverse-nya;
// pelatihan dan sertifikat luar LMS serta data SAP menjadi baris sendiri.
// Sertifikat Portaverse yang kelasnya tidak ada di riwayat juga menjadi baris sendiri.
export function withCertificates(rows, certs = []) {
  const byEnrollment = {};
  const byClass = {};
  rows.forEach((r) => {
    if (r.enrollmentId) byEnrollment[r.enrollmentId] = r;
    if (r.cls?.id) byClass[r.cls.id] = r;
  });
  const owner = (c) =>
    (c.enrollmentId && byEnrollment[c.enrollmentId]) ||
    (c.classId && byClass[c.classId]) ||
    (c.source === 'KEAHLIAN' && rows.find((r) => r.course?.id === c.courseId && r.cls?.name === c.className)) ||
    null;
  const out = rows.map((r) => ({ ...r, certs: [] }));
  const index = Object.fromEntries(out.map((r, i) => [r.id, i]));
  certs.forEach((c) => {
    const r = owner(c);
    if (r) out[index[r.id]].certs.push(c);
    else out.push(certRow(c));
  });
  return out.sort((a, b) => TIMELINE[a.timeline.key].order - TIMELINE[b.timeline.key].order || (b.startDate || '').localeCompare(a.startDate || ''));
}

function certRow(c) {
  const sourceKey = c.source === 'SAP' || c.source === 'EKSTERNAL' ? 'EXTERNAL' : 'SELF';
  // Pelatihan luar LMS masuk lewat Klaim Learning Hour (catatan user 2026-12-09).
  const claim = isLhClaim(c);
  const detail = c.source === 'SAP' ? 'Dicatat di riwayat kepegawaian (SAP)' : claim ? (c.verification === 'REJECTED' ? 'Klaim Learning Hour, ditolak' : 'Klaim Learning Hour, diterima Admin Corpu') : c.source === 'EKSTERNAL' ? 'Sertifikat dari luar Portaverse' : 'Kelas LMS Portaverse';
  const timeline =
    c.verification === 'PENDING'
      ? { key: 'PENDING', note: claim ? 'Klaim Learning Hour menunggu peninjauan Admin Corpu' : 'Sertifikat menunggu persetujuan Admin Corpu' }
      : c.verification === 'REJECTED'
        ? { key: 'REJECTED', note: claim ? `Klaim ditolak: ${c.verificationNote || 'tanpa alasan'}. Buka sertifikatnya untuk memperbaiki dan mengirim ulang.` : c.verificationNote || 'Sertifikat ditolak Admin Corpu' }
        : { key: 'DONE', note: c.source === 'SAP' ? 'Tercatat dari SAP' : 'Selesai' };
  return {
    id: `cert-${c.id}`,
    enrollmentId: null,
    course: { id: c.courseId || null, title: c.title },
    cls: null,
    subtitle: [c.kind, c.className, c.issuer].filter(Boolean).join(' · '),
    startDate: c.issuedAt,
    status: 'CERT',
    source: { key: sourceKey, detail: claim && c.verification === 'PENDING' ? 'Klaim Learning Hour, menunggu peninjauan' : detail },
    timeline,
    done: 0,
    total: 0,
    learningSeconds: (c.learningMinutes || 0) * 60,
    claimedSeconds: c.verification === 'PENDING' ? (c.claimedMinutes || 0) * 60 : 0,
    pre: null,
    post: null,
    certificates: 1,
    pricePaid: 0,
    enrolledAt: null,
    completedAt: c.issuedAt,
    external: true,
    certs: [c],
  };
}
