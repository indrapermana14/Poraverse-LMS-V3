// Status dan saringan kelas yang dipakai bersama: Jadwal Mengajar (daftar dan kalender),
// Ulasan Peserta, dan Riwayat Mengajar.
import dayjs from 'dayjs';

export const PHASE = {
  Berjalan: { label: 'Sedang berjalan', color: 'teal', order: 0 },
  Mandiri: { label: 'Belajar mandiri', color: 'grape', order: 1 },
  'Akan datang': { label: 'Akan datang', color: 'blue', order: 2 },
  Selesai: { label: 'Selesai', color: 'gray', order: 3 },
  stopped: { label: 'Dibatalkan atau dihentikan', color: 'orange', order: 4 },
};
// Kelas batal, Freeze, atau diarsipkan tidak ikut dihitung sebagai kelas yang akan diajar.
export const phaseOf = (k) => (k.stopped && k.phase !== 'Selesai' ? 'stopped' : k.phase);

// Kelas yang jadwalnya bersinggungan dengan periode; kelas mandiri tanpa tanggal selalu ikut.
export const inPeriod = (k, [from, to]) => {
  if (!from || !to) return true;
  return (k.noEndDate || !k.endDate || k.endDate >= dayjs(from).format('YYYY-MM-DD')) && (!k.startDate || k.startDate <= dayjs(to).format('YYYY-MM-DD'));
};

const RATING_BANDS = [['5', '5'], ['4', '4 – 4.9'], ['3', '3 – 3.9'], ['2', '2 – 2.9'], ['1', '1 – 1.9'], ['none', 'Tanpa nilai']];
export const bandOf = (r) => (r.rating ? String(Math.floor(r.rating)) : 'none');
// Hanya kelompok nilai yang ada datanya.
export const bandOptions = (rows) => RATING_BANDS.filter(([key]) => rows.some((r) => bandOf(r) === key)).map(([value, label]) => ({ value, label }));

// Empat isian: sebaris di layar lebar, dua-dua di layar sedang, satu per baris di HP.
export const fit = (w) => ({ flex: `1 1 ${w}px`, '@media (max-width: 1180px)': { flex: '1 1 calc(50% - 6px)' }, '@media (max-width: 576px)': { flex: '1 1 100%' } });
