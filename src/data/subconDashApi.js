// Dashboard Subcon: pemasukan dari kelas yang materinya disusun Subcon, ringkasan
// pengadaan (pengajuan ke Vendor sampai terbit), dan daftar "Kursus Diajukan".
// Hanya untuk Subcon yang sedang masuk. Tidak menulis ke data kelas; riwayat
// contoh disimpan terpisah di db.subconIncomeSample.
import dayjs from 'dayjs';
import { loadDb, mutate } from './db';
import { METHODS } from './rules';
import { PAYMENT_METHODS } from './classOptions';
import { classPhase } from './opsApi';
import { getSubconPortfolio, requestLink, SUBCON_KIND } from './subconApi';

const clone = (x) => JSON.parse(JSON.stringify(x));
const fail = (m) => {
  const e = new Error(m);
  e.userMessage = m;
  throw e;
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export const INCOME_BUCKET = {
  JALAN: { label: 'Berjalan atau selesai', color: 'teal', hex: '#12B886' },
  MENUNGGU: { label: 'Belum berjalan', color: 'yellow', hex: '#F59F00' },
  BATAL: { label: 'Batal', color: 'red', hex: '#E03131' },
};
const PAY_COLORS = { IW: '#0B5FA5', GW: '#15AABF', CW: '#7048E8', EW: '#0E9384' };
const METHOD_COLORS = { osl: '#0B5FA5', olv: '#15AABF', off: '#FD7E14', hyb: '#7048E8' };
const TOP_COLORS = ['#0B5FA5', '#15AABF', '#F59F00', '#ADB5BD'];

// ---------- Aturan pemasukan (satu-satunya tempat) ----------
// Tafsiran prototype, perlu dikonfirmasi (definisi di LMS lama tidak terlihat di kode):
// - Kelas yang jadi berjalan (hasil tutup penjualan "berjalan", atau sudah mulai/selesai
//   menurut tanggal): pemasukan = Harga Subcon × jumlah peserta.
// - Harga Subcon lumpsum: dihitung satu kali per kelas, berapa pun pesertanya.
// - Kelas belum mulai: masuk "menunggu" dengan peserta yang sudah terdaftar.
// - Kelas batal (peserta kurang dari minimum): masuk "batal", tidak menambah pemasukan.
// - Kelas Corporate Wallet: Harga Subcon Rp 0 menurut aturan kelas, jadi pemasukannya Rp 0.
// - Dicatat pada bulan kelas mulai.
// Harga Subcon yang belum diisi di data contoh diperkirakan 70% harga katalog
// (aturan yang sama dengan isian contoh di seed) dan ditandai `estimated`.
export function classIncome(k, today) {
  const payment = k.paymentMethod || 'IW';
  const filled = !(k.priceSubcon === '' || k.priceSubcon === null || k.priceSubcon === undefined);
  const estimated = !filled && payment !== 'CW' && Number(k.price) > 0;
  const unit = payment === 'CW' ? 0 : filled ? Number(k.priceSubcon) || 0 : Math.round((Number(k.price) || 0) * 0.7);
  const lumpsum = !!k.subconLumpsum && payment !== 'CW';
  const cancelled = k.salesResult?.result === 'CANCELLED';
  const bucket = cancelled ? 'BATAL' : k.salesResult?.result === 'RUN' || classPhase(k, today) !== 'UPCOMING' ? 'JALAN' : 'MENUNGGU';
  const participants = cancelled ? Number(k.salesResult.count) || 0 : Number(k.seatsTaken) || 0;
  const amount = lumpsum ? unit : unit * participants;
  return { payment, unit, lumpsum, estimated, bucket, participants, amount };
}

// ---------- Riwayat contoh (sekali) ----------
// Data contoh Subcon baru punya sedikit kelas berbayar, jadi grafik akan kosong.
// Riwayat ini hanya dibaca dashboard dan selalu ditandai "contoh".
const SAMPLE_COURSES = ['Keselamatan Kerja di Area Terminal', 'Layanan Pelanggan Terminal', 'Pengoperasian Alat Bongkar Muat', 'Orientasi Pekerja Baru'];
const SAMPLE_ROWS = [
  ['2025-09-15', '2025-09-17', 0, 'Batch 1 — September', 'off', 'GW', 1200000, false, 18, 'RUN'],
  ['2025-11-10', '2025-11-11', 1, 'Batch 1 — November', 'olv', 'IW', 650000, false, 22, 'RUN'],
  ['2026-01-20', '2026-01-22', 0, 'Batch 2 — Januari', 'off', 'GW', 1250000, false, 20, 'RUN'],
  ['2026-02-09', '2026-02-10', 1, 'Batch 2 — Februari', 'olv', 'IW', 700000, false, 26, 'RUN'],
  ['2026-03-16', '2026-03-18', 2, 'Batch 1 — Maret', 'off', 'GW', 30000000, true, 15, 'RUN'],
  ['2026-04-06', '2026-04-08', 0, 'Batch 3 — April', 'hyb', 'IW', 900000, false, 14, 'RUN'],
  ['2026-05-18', '2026-05-19', 1, 'Batch 3 — Mei', 'olv', 'IW', 700000, false, 3, 'CANCELLED'],
  ['2026-06-08', '2026-06-30', 3, 'Kelas mandiri — Juni', 'osl', 'CW', 0, false, 120, 'RUN'],
  ['2026-07-13', '2026-07-15', 2, 'Batch 2 — Juli', 'off', 'GW', 1500000, false, 16, 'RUN'],
  ['2026-08-24', '2026-08-25', 0, 'Batch 4 — Agustus', 'olv', 'IW', 650000, false, 31, 'RUN'],
  ['2026-09-21', '2026-09-23', 1, 'Batch 4 — September', 'hyb', 'GW', 1100000, false, 19, 'RUN'],
  ['2026-10-19', '2026-10-21', 2, 'Batch 3 — Oktober', 'off', 'IW', 1500000, false, 12, 'RUN'],
];
function ensureSample() {
  if (loadDb().sampleFlags?.subconIncomeSample) return;
  mutate((db) => {
    db.sampleFlags = { ...(db.sampleFlags || {}), subconIncomeSample: true };
    db.subconIncomeSample = (db.subcons || []).flatMap((s, si) =>
      SAMPLE_ROWS.map(([startDate, endDate, c, name, method, paymentMethod, priceSubcon, subconLumpsum, seats, result], i) => {
        // Sedikit berbeda antar-Subcon supaya angkanya tidak kembar.
        const seatsTaken = result === 'CANCELLED' ? seats : seats + si * 2;
        return { id: `si-${s.id}-${i + 1}`, subconId: s.id, sample: true, courseId: `si-course-${c}`, courseTitle: SAMPLE_COURSES[c], name, method, paymentMethod, priceSubcon, subconLumpsum, price: 0, startDate, endDate, seatsTaken, minParticipants: 10, salesResult: { result, count: seatsTaken, min: 10 } };
      }),
    );
  });
}

const inPeriod = (date, f) => {
  if (!date) return false;
  const d = dayjs(date);
  return d.year() === f.year && d.month() + 1 >= f.monthFrom && d.month() + 1 <= f.monthTo;
};
const sum = (rows, pick) => rows.reduce((s, r) => s + pick(r), 0);
const group = (rows, key, meta, colors) =>
  Object.keys(meta)
    .map((v) => {
      const own = rows.filter((r) => r[key] === v);
      return { key: v, label: meta[v].label, color: colors[v], value: sum(own, (r) => r.amount), classes: own.length, participants: sum(own, (r) => r.participants) };
    })
    .filter((x) => x.classes > 0);

// year: angka tahun; monthFrom/monthTo: 1 sampai 12 (termasuk).
export async function getSubconDashboard({ scope, year, monthFrom = 1, monthTo = 12 }) {
  if (scope?.kind !== 'subcon' || !scope.subconId) fail('Dashboard ini hanya untuk Subcon.');
  ensureSample();
  // Pengajuan dan tahapnya dihitung di satu tempat (portofolio), supaya statusnya selalu sama.
  const portfolio = await getSubconPortfolio({ scope });
  const db = loadDb();
  const today = dayjs().format('YYYY-MM-DD');
  const from = Math.min(Number(monthFrom) || 1, Number(monthTo) || 12);
  const to = Math.max(Number(monthFrom) || 1, Number(monthTo) || 12);
  const f = { year: Number(year) || dayjs().year(), monthFrom: from, monthTo: to };

  // Kelas kursus terbit yang materinya disusun Subcon ini. Kelas yang diarsipkan
  // tetap dihitung bila sudah selesai (pemasukannya sudah terjadi).
  const real = (db.classes || [])
    .filter((k) => k.subconId === scope.subconId && k.startDate)
    .map((k) => ({ k, course: (db.courses || []).find((c) => c.id === k.courseId) }))
    .filter(({ k, course }) => course && course.status === 'PUBLISHED' && (!(k.archived || course.archived) || classPhase(k, today) === 'DONE'))
    .map(({ k, course }) => ({ ...k, courseTitle: course.title, sample: false }));
  const history = (db.subconIncomeSample || []).filter((k) => k.subconId === scope.subconId);
  const all = [...real, ...history].map((k) => {
    const inc = classIncome(k, today);
    return {
      id: k.id,
      courseId: k.courseId,
      courseTitle: k.courseTitle,
      className: k.name,
      method: k.method,
      methodLabel: METHODS[k.method]?.label || '-',
      paymentLabel: PAYMENT_METHODS[inc.payment]?.label || inc.payment,
      startDate: k.startDate,
      endDate: k.noEndDate ? null : k.endDate,
      noEndDate: !!k.noEndDate,
      month: dayjs(k.startDate).month() + 1,
      sample: !!k.sample,
      bucketLabel: INCOME_BUCKET[inc.bucket].label,
      ...inc,
    };
  });

  const rows = all.filter((r) => inPeriod(r.startDate, f)).sort((a, b) => b.startDate.localeCompare(a.startDate));
  const of = (bucket) => rows.filter((r) => r.bucket === bucket);
  const earned = of('JALAN');
  const kpi = {
    earned: sum(earned, (r) => r.amount),
    earnedClasses: earned.length,
    waiting: sum(of('MENUNGGU'), (r) => r.amount),
    waitingClasses: of('MENUNGGU').length,
    cancelled: sum(of('BATAL'), (r) => r.amount),
    cancelledClasses: of('BATAL').length,
    classes: rows.length,
    participants: sum(earned, (r) => r.participants),
    participantsWaiting: sum(of('MENUNGGU'), (r) => r.participants),
  };
  const byMonth = Array.from({ length: f.monthTo - f.monthFrom + 1 }, (_, i) => {
    const m = f.monthFrom + i;
    const own = rows.filter((r) => r.month === m);
    const amt = (b) => sum(own.filter((r) => r.bucket === b), (r) => r.amount);
    return { month: m, label: MONTHS[m - 1], name: `${MONTH_NAMES[m - 1]} ${f.year}`, earned: amt('JALAN'), waiting: amt('MENUNGGU'), cancelled: amt('BATAL'), classes: own.length };
  });
  // Tiga kursus dengan pemasukan terbesar; sisanya digabung.
  const perCourse = [...new Set(earned.map((r) => r.courseId))]
    .map((id) => {
      const own = earned.filter((r) => r.courseId === id);
      return { label: own[0].courseTitle, value: sum(own, (r) => r.amount), classes: own.length };
    })
    .filter((x) => x.value > 0)
    .sort((a, b) => b.value - a.value);
  const rest = perCourse.slice(3);
  const topCourses = [...perCourse.slice(0, 3), ...(rest.length ? [{ label: `${rest.length} kursus lainnya`, value: sum(rest, (x) => x.value), classes: sum(rest, (x) => x.classes), other: true }] : [])].map((x, i) => ({ ...x, color: x.other ? TOP_COLORS[3] : TOP_COLORS[i] }));

  // ---------- Pengadaan dan Kursus Diajukan ----------
  const date = (r) => (r.createdAt || r.updatedAt || '').slice(0, 10);
  const requestsAll = portfolio.requests.map((r) => ({
    id: r.id,
    title: r.title || '(Belum diberi judul)',
    kind: r.kind,
    kindLabel: SUBCON_KIND[r.kind] || SUBCON_KIND.COURSE,
    classCount: (r.subconClasses || []).length,
    date: date(r),
    updatedAt: (r.updatedAt || r.createdAt || '').slice(0, 10),
    stage: r.stage,
    stageLabel: r.stageInfo.label,
    stageColor: r.stageInfo.color,
    waiting: r.stageInfo.waiting,
    next: r.stageInfo.next,
    link: requestLink(r),
  }));
  const requests = requestsAll.filter((r) => inPeriod(r.date, f));
  const reach = (stages) => requests.filter((r) => stages.includes(r.stage)).length;
  // Corong bertingkat: tiap tahap memuat pengajuan yang sudah melewati tahap itu.
  // Review dan terbit digabung di prototype, jadi "disetujui Admin Corpu" = terbit.
  const sent = requests.filter((r) => r.stage !== 'DRAFT').length;
  const funnel = [
    { label: 'Diajukan ke Vendor', value: sent },
    { label: 'Diterima Vendor', value: reach(['DRAFTING', 'IN_REVIEW', 'REVISION', 'FULFILLED', 'SUB_REJECTED']) },
    { label: 'Direview Admin Corpu', value: reach(['IN_REVIEW', 'REVISION', 'FULFILLED', 'SUB_REJECTED']) },
    { label: 'Disetujui dan terbit', value: reach(['FULFILLED']) },
  ];
  const outcomes = [
    { key: 'DRAFT', label: 'Masih draft', value: reach(['DRAFT']), color: 'gray' },
    { key: 'DECLINED', label: 'Dikembalikan Vendor', value: reach(['DECLINED']), color: 'orange' },
    { key: 'SUB_REJECTED', label: 'Ditolak Admin Corpu', value: reach(['SUB_REJECTED']), color: 'red' },
    { key: 'CANCELLED', label: 'Dibatalkan', value: reach(['CANCELLED']), color: 'gray' },
  ];

  const years = [...new Set([dayjs().year(), f.year, ...all.map((r) => dayjs(r.startDate).year()), ...requestsAll.filter((r) => r.date).map((r) => dayjs(r.date).year())])].sort((a, b) => b - a);
  return clone({
    subcon: portfolio.subcon,
    filter: f,
    years,
    kpi,
    byMonth,
    byPayment: group(earned, 'payment', PAYMENT_METHODS, PAY_COLORS),
    byMethod: group(earned, 'method', METHODS, METHOD_COLORS),
    topCourses,
    classes: rows,
    funnel,
    outcomes,
    requests,
    requestsOutside: requestsAll.length - requests.length,
    hasSample: rows.some((r) => r.sample),
    hasEstimate: rows.some((r) => r.estimated),
    hasCorporate: rows.some((r) => r.payment === 'CW'),
  });
}
