import dayjs from 'dayjs';
import 'dayjs/locale/id';

dayjs.locale('id');

export function rupiah(value) {
  const n = Number(value) || 0;
  if (n === 0) return 'Gratis';
  return `Rp ${n.toLocaleString('id-ID')}`;
}

export function rupiahPlain(value) {
  return `Rp ${(Number(value) || 0).toLocaleString('id-ID')}`;
}

// Learning Hours ditampilkan sebagai jam belajar: "4 jam 30 menit"
export function formatMinutes(minutes) {
  const m = Math.round(Number(minutes) || 0);
  const h = Math.floor(m / 60);
  const rest = m % 60;
  if (h === 0) return `${rest} menit`;
  if (rest === 0) return `${h} jam`;
  return `${h} jam ${rest} menit`;
}

export function formatLH(seconds) {
  return formatMinutes((Number(seconds) || 0) / 60);
}

export function formatDate(value) {
  if (!value) return '-';
  return dayjs(value).format('D MMM YYYY');
}

export function formatDateTime(value) {
  if (!value) return '-';
  return dayjs(value).format('D MMM YYYY, HH.mm');
}

export function formatDateRange(start, end) {
  if (!start && !end) return 'Jadwal belum diisi';
  if (!start || !end) return formatDate(start || end);
  const s = dayjs(start);
  const e = dayjs(end);
  if (s.isSame(e, 'day')) return s.format('D MMM YYYY');
  if (s.isSame(e, 'month')) return `${s.format('D')} – ${e.format('D MMM YYYY')}`;
  if (s.isSame(e, 'year')) return `${s.format('D MMM')} – ${e.format('D MMM YYYY')}`;
  return `${s.format('D MMM YYYY')} – ${e.format('D MMM YYYY')}`;
}

export function relativeDays(value, today = dayjs()) {
  if (!value) return '';
  const diff = dayjs(today).startOf('day').diff(dayjs(value).startOf('day'), 'day');
  if (diff <= 0) return 'hari ini';
  if (diff === 1) return 'kemarin';
  return `${diff} hari lalu`;
}

export const toDateString = (date) => (date ? dayjs(date).format('YYYY-MM-DD') : null);
export const toDate = (str) => (str ? dayjs(str).toDate() : null);

export function initials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

// Rentang bawaan isian Periode kelas: tahun berjalan (1 Jan–31 Des).
export const yearRange = () => [dayjs().startOf('year').toDate(), dayjs().endOf('year').startOf('day').toDate()];
