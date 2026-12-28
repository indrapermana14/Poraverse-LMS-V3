// Lampiran penagihan per kelas (usulan layar Tahap 2, 2026-12-28): satu berkas Excel
// berisi Ringkasan, Peserta, Kehadiran, dan Penyelesaian, untuk Admin Corpu dan Vendor
// penyelenggara.
// - Total biaya = harga kelas × peserta berstatus Sedang berjalan atau Selesai.
// - Peserta yang menunggu persetujuan atau izin atasan, ditolak, dibatalkan, dikeluarkan,
//   atau dipindahkan tetap tercantum di lembar Peserta, tetapi tidak dihitung.
// - Isi lembar masih bahan diskusi: dokumen yang benar-benar diminta P2P menunggu BPO.
import dayjs from 'dayjs';
import { CERT_TYPES, ENDED_ENROLLMENT, ENROLLMENT_STATUS, METHODS, entityName, todayIso } from './rules';
import { PAYMENT_METHODS } from './classOptions';
import { classParticipants } from './opsApi';
import { formatDate, formatDateRange } from './format';
import { attendanceColumns, attendanceRows, classAccess, classWallet, enrolledHow, ensureAttendance } from './classOpsApi';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};

// Status pendaftaran yang ikut dihitung dalam Total biaya.
export const BILLED_STATUS = ['ONGOING', 'COMPLETED'];
const COMPANY_PAID = ['CW', 'GW', 'EW'];
const REMOVAL_LABEL = { REMOVED: 'Dikeluarkan dari kelas', MOVED: 'Dipindahkan ke kelas lain' };
const SAMPLE_NOTE = 'Data contoh prototype, tanpa data pendaftaran';

// Status dalam bahasa pengguna dan keterangannya (tahap persetujuan atau alasan).
function statusOf(p) {
  const e = p.enr;
  if (p.status === 'PENDING_APPROVAL') return { label: 'Menunggu persetujuan', note: e?.approval?.label || '' };
  if (p.status === 'REJECTED') return { label: ENROLLMENT_STATUS.REJECTED.label, note: e?.rejectReason || '' };
  if (p.status === 'CANCELLED') return { label: REMOVAL_LABEL[e?.removal?.kind] || (e?.removal ? 'Pendaftaran dibatalkan' : ENROLLMENT_STATUS.CANCELLED.label), note: e?.cancelReason || '' };
  return { label: ENROLLMENT_STATUS[p.status]?.label || p.status, note: '' };
}

const certLabel = (type) => CERT_TYPES[type]?.short || (type === 'qubisa' ? 'Qubisa' : type);
function certText(p) {
  const list = p.enr ? (p.enr.certificates || []).map((c) => `${certLabel(c.type)}${c.number ? ` ${c.number}` : ''}`) : (p.certificates || []).map(certLabel);
  return list.length ? list.join('; ') : 'Belum ada';
}

function passText(p, cls) {
  if (p.passed === true) return 'Lulus';
  if (p.passed === false) return 'Tidak lulus';
  if (p.enr?.progress?.postTest?.review === 'WAITING') return 'Menunggu penilaian';
  if (!cls.postTest) return 'Tanpa post-test';
  return 'Belum mengerjakan post-test';
}

const score = (v) => (v === null || v === undefined ? '-' : v);
const sheetOf = (name, columns, rows, extra = {}) => ({ name, head: columns.map((c) => c.label), rows: rows.map((r) => columns.map((c) => c.value(r))), ...extra });

// Isi lampiran penagihan sebuah kelas, tanpa memeriksa hak akses (lihat `getBillingAttachment`).
// Mengembalikan { fileName, summary, sheets } dengan `sheets` siap untuk `downloadWorkbook`,
// atau null bila kelasnya tidak ada.
export function billingAttachment(db, classId, today = todayIso()) {
  const cls = (db.classes || []).find((k) => k.id === classId);
  if (!cls) return null;
  const course = (db.courses || []).find((c) => c.id === cls.courseId) || {};
  const method = cls.paymentMethod || 'IW';
  const companyPaid = COMPANY_PAID.includes(method);
  const price = Number(cls.price) || 0;
  const wallet = classWallet(db, cls);
  const paymentLabel = `${PAYMENT_METHODS[method]?.label || method}${companyPaid && wallet?.name ? ` (${wallet.name})` : ''}`;
  const organizer = course.organizerType === 'vendor' ? (db.vendors || []).find((v) => v.id === course.vendorId)?.name || course.vendorName || 'Vendor' : `Corpu ${entityName(course.entityId)}`;
  const schedule = formatDateRange(cls.startDate, cls.endDate, !!cls.noEndDate);
  const fromQubisa = !!cls.qubisa || course.source === 'QUBISA';

  const enrollments = new Map((db.enrollments || []).filter((e) => e.classId === cls.id).map((e) => [e.id, e]));
  // Pendaftaran nyata dan peserta contoh pengisi kursi, sama dengan absensi dan laporan.
  const people = classParticipants(db, cls, today)
    .map((p) => ({ ...p, enr: enrollments.get(p.id) || null, counted: BILLED_STATUS.includes(p.status) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  const active = people.filter((p) => !ENDED_ENROLLMENT.includes(p.status));
  const counted = people.filter((p) => p.counted).length;
  const sample = people.filter((p) => p.sample).length;
  const total = price * counted;

  // Harga yang dibayar peserta sendiri dan wallet pembayarnya, dari data pendaftaran. Peserta contoh
  // tidak punya data pendaftaran, jadi mengikuti aturan pendaftaran biasa (`enroll` di api.js):
  // kelas yang ditanggung perusahaan Rp 0, selain itu harga kelas dari Individual Wallet.
  const payment = (p) => {
    const e = p.enr;
    if (!e) return { paid: companyPaid ? 0 : price, wallet: companyPaid ? paymentLabel : price > 0 ? PAYMENT_METHODS.IW.label : '-' };
    const paid = Number(e.pricePaid) || 0;
    if (COMPANY_PAID.includes(e.paidWith)) return { paid, wallet: e.paidWith === method ? paymentLabel : PAYMENT_METHODS[e.paidWith].label };
    if (e.paidWith) return { paid, wallet: e.paidWith === 'personal' ? PAYMENT_METHODS.IW.label : db.wallets?.[e.userId]?.[e.paidWith]?.label || e.paidWith };
    return { paid, wallet: '-' };
  };
  const how = (p) => (p.enr ? enrolledHow({ movedFrom: p.enr.transferredFrom?.className || '', addedBy: p.enr.addedBy || null, autoEnrolled: !!p.enr.autoEnrolled }) : SAMPLE_NOTE);

  const countNote = `Total biaya = harga kelas × peserta berstatus ${ENROLLMENT_STATUS.ONGOING.label} atau ${ENROLLMENT_STATUS.COMPLETED.label}. Peserta yang menunggu persetujuan atau izin atasan, ditolak, dibatalkan, dikeluarkan, atau dipindahkan tercantum di lembar Peserta tetapi tidak dihitung.`;
  const title = `${course.title || '-'} · ${cls.name}`;
  const summaryRows = [
    ['Kursus', course.title || '-'],
    ['Kelas', cls.name],
    ['Jadwal', schedule],
    ['Metode', METHODS[cls.method]?.label || '-'],
    ['Penyelenggara', organizer],
    ['Metode pembayaran', paymentLabel],
    ['Harga kelas (Rp)', price],
    ['Jumlah peserta', people.length],
    ['Peserta dihitung', counted],
    ['Peserta tidak dihitung', people.length - counted],
    ['Total biaya (Rp)', total],
    ['Cara menghitung', countNote],
    ...(sample ? [['Catatan prototype', `${sample} dari ${people.length} peserta adalah data contoh pengisi kursi, tanpa data pendaftaran.`]] : []),
    ['Tanggal unduh', formatDate(today)],
  ];

  const peopleColumns = [
    { label: 'Nama', value: (p) => p.name },
    { label: 'NIPP', value: (p) => p.nipp },
    { label: 'Entitas', value: (p) => entityName(p.entityId) },
    { label: 'Tanggal daftar', value: (p) => formatDate(p.enrolledAt) },
    { label: 'Status', value: (p) => statusOf(p).label },
    { label: 'Keterangan status', value: (p) => statusOf(p).note },
    { label: 'Dihitung dalam total biaya', value: (p) => (p.counted ? 'Ya' : 'Tidak') },
    { label: 'Cara terdaftar', value: how },
    { label: 'Harga dibayar (Rp)', value: (p) => payment(p).paid },
    { label: 'Wallet pembayar', value: (p) => payment(p).wallet },
  ];

  const attendance = attendanceRows(db, cls, today);
  const attendanceSheet = attendance.chapters.length
    ? sheetOf('Kehadiran', attendanceColumns(attendance.chapters), attendance.participants, { title: `Kehadiran · ${title}`, note: 'Absensi yang sudah disimpan. Chapter yang sudah diselesaikan peserta dihitung Hadir otomatis. Peserta yang ditolak, dibatalkan, atau dikeluarkan tidak dimuat.' })
    : {
        name: 'Kehadiran',
        title: `Kehadiran · ${title}`,
        head: ['Keterangan'],
        rows: [[fromQubisa ? 'Kelas ini berasal dari Qubisa. Peserta belajar di situs Qubisa, jadi tidak ada chapter maupun absensi di LMS.' : 'Kelas ini belum punya chapter. Absensi dicatat per chapter, jadi belum ada kehadiran yang bisa dimuat.']],
      };

  const doneColumns = [
    { label: 'Nama', value: (p) => p.name },
    { label: 'NIPP', value: (p) => p.nipp },
    { label: 'Entitas', value: (p) => entityName(p.entityId) },
    { label: 'Status', value: (p) => statusOf(p).label },
    { label: 'Progres (%)', value: (p) => p.progress },
    { label: 'Nilai pre-test', value: (p) => score(p.preTest) },
    { label: 'Nilai post-test', value: (p) => score(p.postTest) },
    { label: 'Kelulusan', value: (p) => passText(p, cls) },
    { label: 'Sertifikat', value: certText },
    { label: 'Tanggal selesai', value: (p) => formatDate(p.completedAt) },
  ];

  return {
    // Nama kelas dipotong supaya tanggal unduh tidak terpotong batas panjang nama berkas (60 huruf).
    fileName: `Lampiran penagihan ${String(cls.name || 'kelas').replace(/[^A-Za-z0-9]+/g, ' ').trim().slice(0, 29)} ${dayjs(today).format('YYYY-MM-DD')}`,
    summary: { course: course.title || '-', className: cls.name, schedule, method: METHODS[cls.method]?.label || '-', organizer, paymentLabel, price, participants: people.length, counted, notCounted: people.length - counted, total, sample },
    sheets: [
      { name: 'Ringkasan', title: `Lampiran penagihan · ${title}`, head: ['Keterangan', 'Isi'], rows: summaryRows },
      sheetOf('Peserta', peopleColumns, people, { title: `Peserta · ${title}`, note: countNote }),
      attendanceSheet,
      sheetOf('Penyelesaian', doneColumns, active, { title: `Penyelesaian · ${title}`, note: 'Peserta yang ditolak, dibatalkan, atau dikeluarkan tidak dimuat.' }),
    ],
  };
}

// Lampiran penagihan untuk layar: Admin Corpu dalam cakupan entitas kursus dan Vendor penyelenggara.
export async function getBillingAttachment({ scope, classId }) {
  await wait();
  const db = ensureAttendance();
  const cls = (db.classes || []).find((k) => k.id === classId) || fail('Kelas tidak ditemukan.');
  if (classAccess(db, cls, scope).mode !== 'manage') fail('Lampiran penagihan hanya bisa diunduh Admin Corpu dan Vendor penyelenggara.');
  return billingAttachment(db, classId);
}
