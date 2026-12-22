// Jadwal tutup buku per tahun (catatan user 2026-12-22). Satu jadwal untuk semua
// entitas, diatur Admin Corpu Pusat dan Superadmin. Tanggalnya adalah hari terakhir
// transaksi masih bisa dilakukan; sesudahnya saldo terkunci (tidak bisa dipakai,
// ditambah, dikurangi, atau di-top up) dan ditutup saat pergantian tahun 1 Januari.
// Pembelian kursus dan pembelian kelas satu tanggal: peserta membeli kursus lewat kelasnya.
// Tahun tanpa jadwal memakai 31 Desember, sama dengan aturan sebelum fitur ini.
// Tanpa impor db.js/rules.js karena dipakai seed.js dan iwPolicy.js (impor melingkar).
import dayjs from 'dayjs';

export const CLOSING_ITEMS = {
  IW: { label: 'Individual Wallet', effect: 'Top up, perubahan saldo pegawai, dan pembelian kursus dari Individual Wallet' },
  CW: { label: 'Corporate Wallet', effect: 'Perubahan saldo dan penerbitan kelas yang dibayar Corporate Wallet' },
  GW: { label: 'Group Wallet', effect: 'Perubahan saldo dan penerbitan kelas yang dibayar Group Wallet' },
  EW: { label: 'Entitas Wallet', effect: 'Perubahan saldo dan penerbitan kelas yang dibayar Entitas Wallet' },
  PURCHASE: { label: 'Pembelian kursus dan kelas', effect: 'Pendaftaran peserta ke kelas berbayar, dari wallet mana pun biayanya' },
};
export const CLOSING_KEYS = Object.keys(CLOSING_ITEMS);
export const CLOSING_SOON_DAYS = 30;
export const CLOSING_STATUS = {
  OPEN: { label: 'Terbuka', color: 'teal' },
  SOON: { label: 'Segera tutup', color: 'yellow' },
  CLOSED: { label: 'Sudah tutup', color: 'red' },
};

const iso = (d) => dayjs(d).format('YYYY-MM-DD');
const text = (d) => dayjs(d).format('D MMM YYYY');
export const defaultClosing = (year) => Object.fromEntries(CLOSING_KEYS.map((k) => [k, `${year}-12-31`]));
export const closingYear = (db) => db.iwPolicy?.periodYear || dayjs().year();
export const closingDates = (db, year = closingYear(db)) => ({ ...defaultClosing(year), ...(db.bookClosing?.[year]?.dates || {}) });

export function closingState(date, today = dayjs()) {
  const daysLeft = dayjs(date).startOf('day').diff(dayjs(today).startOf('day'), 'day');
  return { date, daysLeft, closed: daysLeft < 0, status: daysLeft < 0 ? 'CLOSED' : daysLeft <= CLOSING_SOON_DAYS ? 'SOON' : 'OPEN' };
}

// Keadaan tahun anggaran berjalan: { IW: { date, daysLeft, closed, status }, ... }.
export function closingNow(db, today = dayjs()) {
  const dates = closingDates(db);
  return Object.fromEntries(CLOSING_KEYS.map((k) => [k, closingState(dates[k], today)]));
}

// Kalimat alasan bila salah satu jenis sudah tutup buku; null bila semuanya masih terbuka.
export function closingText(state, keys, what) {
  const shut = keys.filter((k) => state?.[k]?.closed);
  if (!shut.length) return null;
  // Tanggal yang sama digabung supaya kalimatnya pendek.
  const names = (d) => CLOSING_KEYS.filter((k) => shut.includes(k) && state[k].date === d).map((k) => (k === 'PURCHASE' ? 'pembelian kursus' : CLOSING_ITEMS[k].label)).join(' dan ');
  const parts = [...new Set(shut.map((k) => state[k].date))].sort().map((d) => `${names(d)} sudah tutup buku (terakhir ${text(d)})`);
  const line = parts.join('; ');
  return `${line[0].toUpperCase()}${line.slice(1)}. Karena itu ${what} dikunci sampai tahun anggaran berikutnya dibuka.`;
}
export const closingBlock = (db, keys, what) => closingText(closingNow(db), keys, what);
// Kelas yang biayanya ditahan dari Corporate/Group/Entitas Wallet saat terbit.
export const classPayBlock = (db, k) => (['CW', 'GW', 'EW'].includes(k.paymentMethod) && Number(k.priceVendor) > 0 ? closingBlock(db, [k.paymentMethod], `pembayaran kelas ${k.name || ''}`.trim()) : null);

// Tanggal terakhir saldo Individual Wallet bisa dipakai membeli kursus.
export function iwLastDate(db, year = closingYear(db)) {
  const d = closingDates(db, year);
  return d.IW < d.PURCHASE ? d.IW : d.PURCHASE;
}

// Pesan salah per isian; kosong bila semua benar. Tanggal yang diubah tidak boleh di masa lalu.
export function closingProblems(year, dates, before, today = iso(dayjs())) {
  const out = {};
  CLOSING_KEYS.forEach((k) => {
    const d = dates?.[k];
    if (!d) out[k] = 'Isi tanggal tutup buku.';
    else if (Number(String(d).slice(0, 4)) !== Number(year)) out[k] = `Pilih tanggal di tahun ${year}.`;
    else if (d !== before?.[k] && d < today) out[k] = 'Paling cepat hari ini.';
  });
  return out;
}

// Contoh histori: jadwal 2025 yang sudah lewat dan jadwal 2026. Tanggal 2026 sengaja
// 31 Desember supaya transaksi di prototype tidak terkunci oleh data contoh.
export function ensureBookClosing(db) {
  if (db.bookClosing) return false;
  const by = 'Admin Corpu Pusat';
  const all = (d) => Object.fromEntries(CLOSING_KEYS.map((k) => [k, d]));
  const last25 = { IW: '2025-12-19', CW: '2025-12-12', GW: '2025-12-12', EW: '2025-12-19', PURCHASE: '2025-12-19' };
  db.bookClosing = {
    2025: {
      dates: last25,
      history: [
        { id: 'bc-2025-2', at: '2025-11-24T10:15:00', by, before: { IW: '2025-12-12', EW: '2025-12-12', PURCHASE: '2025-12-12' }, after: { IW: '2025-12-19', EW: '2025-12-19', PURCHASE: '2025-12-19' }, reason: 'Memberi waktu tambahan bagi pegawai untuk memakai sisa saldo' },
        { id: 'bc-2025-1', at: '2025-02-17T09:00:00', by, before: null, after: all('2025-12-12'), reason: 'Jadwal awal tahun anggaran 2025' },
      ],
    },
    2026: {
      dates: all('2026-12-31'),
      history: [
        { id: 'bc-2026-2', at: '2026-11-16T14:30:00', by, before: { CW: '2026-12-18', GW: '2026-12-18' }, after: { CW: '2026-12-31', GW: '2026-12-31' }, reason: 'Masih ada kelas penugasan yang terbit di minggu terakhir Desember' },
        { id: 'bc-2026-1', at: '2026-02-16T09:00:00', by, before: null, after: { ...all('2026-12-31'), CW: '2026-12-18', GW: '2026-12-18' }, reason: 'Jadwal awal tahun anggaran 2026' },
      ],
    },
  };
  return true;
}
