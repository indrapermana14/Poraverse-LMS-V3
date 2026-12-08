// Analitik halaman Semua sertifikat (2026-12-01): dihitung dari baris yang sedang
// tersaring, sehingga filter status, kanal, entitas, dan periode ikut berlaku.
// Organisasi, rumpun, dan fungsi jabatan: data contoh per NIPP seperti Dashboard LMS
// (di produk dari data pegawai, tb_employee).
import dayjs from 'dayjs';
import { employeeDims, employeeProfile } from './dashboardApi';
import { CERT_CHANNELS } from './seedExtra';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// Keadaan satu sertifikat untuk analitik (catatan user 2026-12-08): unggahan yang belum
// disetujui dipisah dari masa berlaku, dan yang tanpa tanggal berakhir = seumur hidup.
export const CERT_STATES = [
  { key: 'valid', label: 'Berlaku', color: '#12B886' },
  { key: 'lifetime', label: 'Berlaku seumur hidup', color: '#15AABF' },
  { key: 'soon', label: 'Segera kadaluarsa', color: '#FD7E14' },
  { key: 'expired', label: 'Kadaluarsa', color: '#E03131' },
  { key: 'pending', label: 'Menunggu persetujuan', color: '#FAB005' },
  { key: 'rejected', label: 'Ditolak', color: '#868E96' },
];
export const certStateOf = (r) =>
  r.verification === 'PENDING' ? 'pending' : r.verification === 'REJECTED' ? 'rejected' : r.status === 'EXPIRED' ? 'expired' : r.status === 'EXPIRING' ? 'soon' : r.expiresAt ? 'valid' : 'lifetime';
const SOURCE_COLOR = { LMS: '#0B5FA5', SAP: '#AE3EC9', EKSTERNAL: '#868E96', KEAHLIAN: '#FD7E14' };
// Jenis yang sama ditulis berbeda antar kanal ("Sertifikat Kelulusan", "Kelulusan kursus").
const kindOf = (r) => (r.kind || '').replace(/^Sertifikat\s+/i, '').replace(/\s+kursus$/i, '').trim();

// Hitung per kunci, urut terbanyak; sisanya digabung "Lainnya" bila lebih dari `top`.
// Setiap batang membawa `rows`-nya untuk daftar rincian saat diklik, dan `parts` =
// jumlah per keadaan sertifikat untuk batang bertumpuk.
function tally(rows, keyOf, top = 8) {
  const map = new Map();
  rows.forEach((r) => {
    const k = keyOf(r) || 'Tidak diketahui';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(r);
  });
  const item = (label, rs, extra) => ({ label, value: rs.length, rows: rs, parts: Object.fromEntries(CERT_STATES.map((s) => [s.key, rs.filter((r) => r.state === s.key).length])), ...extra });
  const list = [...map.entries()].map(([label, rs]) => item(label, rs)).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label, 'id'));
  if (list.length <= top) return list;
  const rest = list.slice(top - 1);
  return [...list.slice(0, top - 1), item(`Lainnya (${rest.length})`, rest.flatMap((x) => x.rows), { other: true })];
}

export function certAnalytics(rows, today = dayjs()) {
  const year = today.year();
  const withDims = rows.map((r) => ({ ...r, ...employeeDims(r.nipp), state: certStateOf(r) }));
  const valid = withDims.filter((r) => r.verification !== 'PENDING' && r.verification !== 'REJECTED');
  const todayStr = today.format('YYYY-MM-DD');

  // Kadaluarsa per tahun: dari tahun berakhir paling awal sampai paling akhir, tanpa celah.
  const years = valid.filter((r) => r.expiresAt).map((r) => Number(r.expiresAt.slice(0, 4)));
  const expiryByYear = [];
  if (years.length) {
    for (let y = Math.min(...years); y <= Math.max(...years); y += 1) {
      const list = valid.filter((r) => r.expiresAt?.startsWith(String(y)));
      expiryByYear.push({ label: String(y), value: list.length, rows: list, past: y < year, current: y === year });
    }
  }

  // Jadwal kadaluarsa 12 bulan ke depan (mulai bulan ini), untuk rencana perpanjangan.
  const expiryNext12 = Array.from({ length: 12 }, (_, i) => {
    const m = today.add(i, 'month');
    const key = m.format('YYYY-MM');
    const list = valid.filter((r) => (r.expiresAt || '').startsWith(key) && r.expiresAt >= todayStr);
    return { label: `${MONTHS[m.month()]} ${m.format('YY')}`, value: list.length, rows: list };
  });

  // Terbit per bulan: 12 bulan terakhir sampai bulan ini, dipecah per sumber.
  const issuedByMonth = Array.from({ length: 12 }, (_, i) => {
    const m = today.subtract(11 - i, 'month');
    const key = m.format('YYYY-MM');
    const list = valid.filter((r) => (r.issuedAt || '').startsWith(key));
    return { label: `${MONTHS[m.month()]} ${m.format('YY')}`, value: list.length, rows: list, bySource: Object.fromEntries(Object.keys(CERT_CHANNELS).map((k) => [k, list.filter((r) => r.source === k).length])) };
  });
  const sources = Object.entries(CERT_CHANNELS)
    .map(([key, c]) => ({ key, label: c.label, color: SOURCE_COLOR[key] || '#868E96', rows: withDims.filter((r) => r.source === key) }))
    .map((x) => ({ ...x, value: x.rows.length }));

  const inForce = valid.filter((r) => r.state !== 'expired');
  const renew = withDims.filter((r) => r.state === 'expired' || r.state === 'soon');
  const thisYear = valid.filter((r) => r.expiresAt?.startsWith(String(year)) && r.expiresAt >= todayStr);
  return {
    total: rows.length,
    people: new Set(rows.map((r) => r.nipp)).size,
    lifetime: valid.filter((r) => !r.expiresAt).length,
    expired: valid.filter((r) => r.status === 'EXPIRED').length,
    expiringSoon: valid.filter((r) => r.status === 'EXPIRING').length,
    expiringThisYear: thisYear.length,
    year,
    // Kartu ringkas: tiap kartu membawa barisnya untuk daftar rincian.
    kpi: {
      inForce: { rows: inForce, of: valid.length, pct: valid.length ? Math.round((inForce.length / valid.length) * 100) : 0 },
      expired: { rows: valid.filter((r) => r.state === 'expired') },
      thisYear: { rows: thisYear },
      pending: { rows: withDims.filter((r) => r.state === 'pending') },
    },
    byState: CERT_STATES.map((s) => ({ ...s, rows: withDims.filter((r) => r.state === s.key) })).map((s) => ({ ...s, value: s.rows.length })),
    expiryByYear,
    expiryNext12,
    issuedByMonth,
    sources,
    byEntity: tally(withDims, (r) => r.entityName),
    byOrg: tally(withDims, (r) => r.org),
    byRumpun: tally(withDims, (r) => r.rumpun),
    byFungsi: tally(withDims, (r) => r.fungsi),
    byChannel: tally(withDims, (r) => CERT_CHANNELS[r.source]?.label || r.source),
    byKind: tally(withDims, kindOf, 6),
    byCourse: tally(withDims, (r) => r.title, 6),
    renewByCourse: tally(renew, (r) => r.title, 6),
  };
}

// Rincian kartu Total / Segera kadaluarsa di Ringkasan (UAT sertifikat): per nama
// sertifikat atau pelatihan, lalu per status pekerja (data contoh per NIPP).
export function certBreakdown(rows) {
  const withDims = rows.map((r) => ({ ...r, ...employeeDims(r.nipp), ...employeeProfile(r.nipp), state: certStateOf(r) }));
  return {
    byCourse: tally(withDims, (r) => r.title, 10),
    byWorkerStatus: tally(withDims, (r) => r.workerStatus),
  };
}
