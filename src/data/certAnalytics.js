// Analitik halaman Semua sertifikat (2026-12-01): dihitung dari baris yang sedang
// tersaring, sehingga filter status, kanal, entitas, dan periode ikut berlaku.
// Organisasi, rumpun, dan fungsi jabatan: data contoh per NIPP seperti Dashboard LMS
// (di produk dari data pegawai, tb_employee).
import dayjs from 'dayjs';
import { employeeDims, employeeProfile } from './dashboardApi';
import { CERT_CHANNELS } from './seedExtra';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// Hitung per kunci, urut terbanyak; sisanya digabung "Lainnya" bila lebih dari `top`.
// Setiap batang membawa `rows`-nya untuk daftar rincian saat diklik.
function tally(rows, keyOf, top = 8) {
  const map = new Map();
  rows.forEach((r) => {
    const k = keyOf(r) || 'Tidak diketahui';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(r);
  });
  const list = [...map.entries()].map(([label, rs]) => ({ label, value: rs.length, rows: rs })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'id'));
  if (list.length <= top) return list;
  const rest = list.slice(top - 1);
  return [...list.slice(0, top - 1), { label: `Lainnya (${rest.length})`, value: rest.reduce((s, x) => s + x.value, 0), rows: rest.flatMap((x) => x.rows), other: true }];
}

export function certAnalytics(rows, today = dayjs()) {
  const year = today.year();
  const withDims = rows.map((r) => ({ ...r, ...employeeDims(r.nipp) }));
  const valid = withDims.filter((r) => r.verification !== 'PENDING' && r.verification !== 'REJECTED');

  // Kadaluarsa per tahun: dari tahun berakhir paling awal sampai paling akhir, tanpa celah.
  const years = valid.filter((r) => r.expiresAt).map((r) => Number(r.expiresAt.slice(0, 4)));
  const expiryByYear = [];
  if (years.length) {
    for (let y = Math.min(...years); y <= Math.max(...years); y += 1) {
      const list = valid.filter((r) => r.expiresAt?.startsWith(String(y)));
      expiryByYear.push({ label: String(y), value: list.length, rows: list, past: y < year, current: y === year });
    }
  }

  // Terbit per bulan: 12 bulan terakhir sampai bulan ini.
  const issuedByMonth = Array.from({ length: 12 }, (_, i) => {
    const m = today.subtract(11 - i, 'month');
    const key = m.format('YYYY-MM');
    const list = valid.filter((r) => (r.issuedAt || '').startsWith(key));
    return { label: `${MONTHS[m.month()]} ${m.format('YY')}`, value: list.length, rows: list };
  });

  const expiringThisYear = valid.filter((r) => r.expiresAt?.startsWith(String(year)) && r.expiresAt >= today.format('YYYY-MM-DD')).length;
  return {
    total: rows.length,
    people: new Set(rows.map((r) => r.nipp)).size,
    lifetime: valid.filter((r) => !r.expiresAt).length,
    expired: valid.filter((r) => r.status === 'EXPIRED').length,
    expiringSoon: valid.filter((r) => r.status === 'EXPIRING').length,
    expiringThisYear,
    year,
    expiryByYear,
    issuedByMonth,
    byEntity: tally(withDims, (r) => r.entityName),
    byOrg: tally(withDims, (r) => r.org),
    byRumpun: tally(withDims, (r) => r.rumpun),
    byFungsi: tally(withDims, (r) => r.fungsi),
    byChannel: tally(withDims, (r) => CERT_CHANNELS[r.source]?.label || r.source),
    byKind: tally(withDims, (r) => r.kind),
    byCourse: tally(withDims, (r) => r.title, 6),
  };
}

// Rincian kartu Total / Segera kadaluarsa di Ringkasan (UAT sertifikat): per nama
// sertifikat atau pelatihan, lalu per status pekerja (data contoh per NIPP).
export function certBreakdown(rows) {
  const withDims = rows.map((r) => ({ ...r, ...employeeDims(r.nipp), ...employeeProfile(r.nipp) }));
  return {
    byCourse: tally(withDims, (r) => r.title, 10),
    byWorkerStatus: tally(withDims, (r) => r.workerStatus),
  };
}
