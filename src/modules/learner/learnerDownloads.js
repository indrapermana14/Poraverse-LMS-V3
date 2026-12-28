// Data yang bisa diunduh peserta dari Beranda (Analitik Anda) dan Pengembangan Saya
// (tab Dashboard): kursus, jam belajar, transaksi Individual Wallet, dan sertifikat.
import dayjs from 'dayjs';
import { col } from '@/components/DataDownload';
import { CERT_STATES, certStateOf } from '@/data/certAnalytics';
import { formatDate } from '@/data/format';
import { METHODS } from '@/data/rules';
import { categoryLabel } from '@/data/classOptions';
import { MONTHS, SOURCE, lhByMonth } from './growth';

const STATUS = { COMPLETED: 'Selesai', ONGOING: 'Berjalan', PENDING_APPROVAL: 'Menunggu persetujuan', PENDING_TRAVEL: 'Menunggu izin atasan', REJECTED: 'Ditolak', CANCELLED: 'Dibatalkan' };
const CERT_LABEL = Object.fromEntries(CERT_STATES.map((s) => [s.key, s.label]));
const date = (v) => (v ? formatDate(v) : '');

export function learnerDatasets({ enrollments = [], wallets, certs = [], catalog }) {
  // Asal: kursus yang ditugaskan (Target Wajib Kelas, Penugasan, PICA) atau didaftari sendiri.
  const assigned = new Set(['assignment', 'pica'].flatMap((key) => (catalog?.[key] || []).map((x) => x.course.id)));
  const year = dayjs().year();
  const hours = lhByMonth(enrollments, certs, year).map((s, i) => ({ label: `${MONTHS[i]} ${year}`, hours: Math.round((s / 3600) * 10) / 10 }));
  const tx = (wallets?.transactions || []).filter((t) => t.wallet === 'personal');
  return [
    {
      key: 'courses',
      label: 'Kursus saya',
      rows: enrollments,
      columns: [
        col('Kursus', (e) => e.course?.title),
        col('Kelas', (e) => e.cls?.name),
        col('Kategori', (e) => categoryLabel(e.cls?.category)),
        col('Asal', (e) => SOURCE[assigned.has(e.courseId) ? 'ASSIGNMENT' : 'SELF'].label),
        col('Rumpun', (e) => e.course?.category),
        col('Metode', (e) => METHODS[e.cls?.method]?.label),
        col('Mulai kelas', (e) => date(e.cls?.startDate)),
        col('Selesai kelas', (e) => date(e.cls?.endDate)),
        col('Tanggal daftar', (e) => date(e.enrolledAt)),
        col('Status', (e) => STATUS[e.status] || e.status),
        col('Tanggal selesai', (e) => date(e.completedAt)),
        col('Nilai post-test', (e) => e.progress?.postTest?.score),
      ],
    },
    { key: 'hours', label: `Jam belajar per bulan ${year}`, rows: hours.some((h) => h.hours > 0) ? hours : [], columns: [col('Bulan', 'label'), col('Jam belajar', 'hours')] },
    {
      key: 'wallet',
      label: 'Transaksi Individual Wallet',
      rows: tx,
      columns: [
        col('Tanggal', (t) => date(t.at)),
        col('Jenis', (t) => (t.action === 'addition' ? 'Saldo masuk' : 'Pemakaian')),
        col('Keterangan', (t) => [t.courseTitle, t.className].filter(Boolean).join(' · ') || t.note),
        col('Jumlah (Rp)', (t) => (t.action === 'addition' ? t.amount : -t.amount)),
      ],
    },
    {
      key: 'certs',
      label: 'Sertifikat saya',
      rows: certs,
      columns: [
        col('Sertifikat', 'title'),
        col('Jenis', 'kind'),
        col('Tanggal terbit', (c) => date(c.issuedAt)),
        col('Berlaku sampai', (c) => (c.expiresAt ? formatDate(c.expiresAt) : 'Seumur hidup')),
        col('Status', (c) => CERT_LABEL[certStateOf(c)]),
      ],
    },
  ];
}
