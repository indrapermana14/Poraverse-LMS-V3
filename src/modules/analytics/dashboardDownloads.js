// Data yang bisa diunduh dari Dashboard LMS (tombol "Unduh data"): tiap grafik dan
// tabel menjadi satu kumpulan data, mengikuti filter yang sedang dipakai.
import { col } from '@/components/DataDownload';
import { formatDate } from '@/data/format';

const PHASE = { UPCOMING: 'Akan datang', RUNNING: 'Berjalan', DONE: 'Selesai' };
const SUB = { DRAFT: 'Draft', IN_REVIEW: 'Direview', REVISION: 'Revisi', PUBLISHED: 'Terbit', REJECTED: 'Ditolak', CANCELLED: 'Dibatalkan' };
const spreadCols = (first) => [col(first, 'label'), col('Peserta', 'learners'), col('Pendaftaran', 'enrollments'), col('Selesai (%)', 'completionRate'), col('Learning Hours (jam)', 'learningHours')];
const metricCols = [col('Ukuran', 'label'), col('Nilai', 'value')];

export function dashboardDatasets(data, admin) {
  const k = data.kpi;
  const p = data.kpiPrev;
  const q = data.quality;
  const o = data.operations;
  const e = data.eval3;
  const top = data.funnel[0]?.value || 0;
  const kpi = [
    ['Peserta aktif', k.learners, p.learners],
    ['Pendaftaran', k.enrollments, p.enrollments],
    ...(admin ? [['Jangkauan pegawai (%)', k.reach, p.reach]] : []),
    ['Tingkat penyelesaian (%)', k.completionRate, p.completionRate],
    ['Pendaftaran selesai', k.completed, p.completed],
    ['Learning Hours (jam)', k.learningHours, p.learningHours],
    ['Learning Hours per peserta (jam)', k.lhPerLearner, p.lhPerLearner],
    ['Sertifikat terbit', k.certificates, p.certificates],
    ['Kepuasan Evaluasi Level 1 (skala 1–5)', k.satisfaction, p.satisfaction],
  ].map(([label, now, prev]) => ({ label, now, prev }));
  const quality = [
    ['Rata-rata post-test', q.avgPost],
    ['Peserta dengan nilai post-test', q.tested],
    ['Lulus post-test', q.passed],
    ['Belum lulus post-test', q.tested - q.passed],
    ['Rata-rata pre-test (peserta dengan dua nilai)', q.avgPre],
    ['Rata-rata post-test (peserta dengan dua nilai)', q.avgPostPaired],
    ['Peserta dengan nilai pre-test dan post-test', q.paired],
    ...(q.l1
      ? [
          ['Kepuasan: materi (skala 1–5)', q.l1.materi],
          ['Kepuasan: trainer (skala 1–5)', q.l1.trainer],
          ['Kepuasan: penyelenggaraan (skala 1–5)', q.l1.penyelenggaraan],
          ['Responden Evaluasi Level 1', q.l1.responses],
        ]
      : []),
  ].map(([label, value]) => ({ label, value }));
  const ops = [
    ...o.byPhase.map((r) => ['Status kelas', PHASE[r.key], r.value]),
    ...o.byMethod.map((m) => ['Metode belajar', m.label, m.value]),
    ['Kesiapan', 'Kursi terisi', o.seats],
    ['Kesiapan', 'Kuota kursi', o.quota],
    ['Kesiapan', 'Kelas dengan materi siap', o.contentReady],
    ['Kesiapan', 'Kelas dengan materi belum siap', o.contentPending],
    ...o.submissions.map((s) => ['Alur pengajuan kursus', SUB[s.key], s.value]),
    ...o.requests.map((r) => ['Permintaan kursus', r.label, r.value]),
  ].map(([group, label, value]) => ({ group, label, value }));

  return [
    { key: 'kpi', label: 'Angka utama', rows: kpi, columns: [col('Ukuran', 'label'), col('Periode ini', 'now'), col('Periode sebelumnya', 'prev')] },
    { key: 'trend', label: 'Partisipasi per bulan', rows: data.trend, columns: [col('Bulan', 'label'), col('Pendaftaran', 'enrolled'), col('Selesai', 'completed'), col('Learning Hours (jam)', 'learningHours')] },
    { key: 'funnel', label: 'Corong pembelajaran', rows: data.funnel, columns: [col('Tahap', 'label'), col('Jumlah', 'value'), col('% dari terdaftar', (r) => (top ? Math.round((r.value / top) * 100) : 0))] },
    ...(admin ? [{ key: 'entities', label: 'Sebaran per entitas', rows: data.entities, columns: spreadCols('Entitas') }] : []),
    { key: 'rumpuns', label: 'Sebaran per rumpun pegawai', rows: data.rumpuns, columns: spreadCols('Rumpun jabatan') },
    { key: 'orgs', label: 'Sebaran per organisasi pegawai', rows: data.orgs, columns: spreadCols('Organisasi') },
    { key: 'quality', label: 'Kualitas pembelajaran', rows: quality, columns: metricCols },
    { key: 'e3stage', label: 'Evaluasi Level 3 per tahap', rows: e.stages, columns: [col('Tahap', 'stage'), col('Perlu dinilai', 'due'), col('Sudah dinilai', 'done'), col('Rata-rata nilai', 'average')] },
    { key: 'e3course', label: 'Evaluasi Level 3 per kursus', rows: e.courses, columns: [col('Kursus', 'title'), col('Perlu dinilai', 'due'), col('Sudah dinilai', 'done'), col('Terlambat', 'late'), col('Rata-rata nilai', 'average')] },
    { key: 'e3question', label: 'Evaluasi Level 3 per pernyataan', rows: e.questions, columns: [col('Pernyataan', 'text'), col('Rata-rata nilai', 'average'), col('Jumlah penilaian', 'count')] },
    { key: 'ops', label: 'Penyelenggaraan', rows: ops, columns: [col('Kelompok', 'group'), col('Keterangan', 'label'), col('Jumlah', 'value')] },
    ...(admin && data.cost
      ? [
          {
            key: 'cost',
            label: 'Biaya dan wallet',
            rows: [...data.cost.byWallet, { label: 'Total biaya', value: data.cost.total }, { label: 'Biaya per peserta', value: data.cost.perLearner }, { label: 'Biaya per jam belajar', value: data.cost.perHour }],
            columns: [col('Keterangan', 'label'), col('Jumlah (Rp)', 'value')],
          },
        ]
      : []),
    {
      key: 'courses',
      label: 'Data rinci kursus',
      rows: data.courses,
      columns: [col('Kursus', 'title'), col('Rumpun', 'rumpun'), col('Penyelenggara', 'organizer'), col('Entitas', 'entityName'), col('Kelas', 'classes'), col('Peserta', 'learners'), col('Selesai (%)', 'completionRate'), col('Learning Hours (jam)', 'learningHours'), col('Rata-rata post-test', 'avgScore'), col('Rating', 'rating')],
    },
    {
      key: 'classes',
      label: 'Data rinci kelas',
      rows: data.classes,
      columns: [
        col('Kursus', 'courseTitle'),
        col('Kelas', 'name'),
        col('Metode', 'method'),
        col('Mulai', (r) => formatDate(r.startDate)),
        col('Selesai', (r) => formatDate(r.endDate)),
        col('Status', (r) => PHASE[r.phase]),
        col('Peserta', 'learners'),
        col('Kuota', 'quota'),
        col('Selesai (%)', 'completionRate'),
        col('Materi', (r) => (r.contentReady ? 'Siap' : 'Belum siap')),
        col('Rata-rata post-test', 'avgScore'),
      ],
    },
  ];
}
