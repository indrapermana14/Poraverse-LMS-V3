// Data yang bisa diunduh dari analitik sertifikat (tombol "Unduh data"): daftar
// sertifikat dan angka di balik tiap grafik, mengikuti filter yang sedang dipakai.
import { col } from '@/components/DataDownload';
import { CERT_STATES, certAnalytics, certStateOf } from '@/data/certAnalytics';
import { formatDate } from '@/data/format';

const STATE_LABEL = Object.fromEntries(CERT_STATES.map((s) => [s.key, s.label]));
const countCols = (first) => [col(first, 'label'), col('Jumlah sertifikat', 'value')];
// Jumlah per kelompok beserta rincian status masa berlakunya.
const stateCols = (first) => [col(first, 'label'), col('Jumlah sertifikat', 'value'), ...CERT_STATES.map((s) => col(s.label, (r) => r.parts?.[s.key] || 0))];
// Daftar lengkap per kelompok (grafik hanya menampilkan beberapa teratas).
function countBy(rows, keyOf) {
  const map = new Map();
  rows.forEach((r) => {
    const key = keyOf(r) || 'Lainnya';
    const g = map.get(key) || { label: key, value: 0, parts: {} };
    g.value += 1;
    g.parts[r.state] = (g.parts[r.state] || 0) + 1;
    map.set(key, g);
  });
  return [...map.values()].sort((a, b) => b.value - a.value);
}

// Kolom daftar sertifikat; dipakai juga oleh daftar rincian saat grafik diklik.
export const certListColumns = (sourceLabel = {}) => [
  col('Nama pegawai', 'name'),
  col('NIPP', 'nipp'),
  col('Entitas', 'entityName'),
  col('Organisasi', 'org'),
  col('Rumpun jabatan', 'rumpun'),
  col('Fungsi jabatan', 'fungsi'),
  col('Kursus atau pelatihan', 'title'),
  col('Kelas', 'className'),
  col('Jenis sertifikat', 'kind'),
  col('Sumber', (r) => sourceLabel[r.source] || r.source),
  col('Tanggal terbit', (r) => formatDate(r.issuedAt)),
  col('Berlaku sampai', (r) => (r.expiresAt ? formatDate(r.expiresAt) : 'Seumur hidup')),
  col('Status', (r) => STATE_LABEL[r.state || certStateOf(r)]),
];

export function certDatasets(rows) {
  const a = certAnalytics(rows);
  const all = a.byState.flatMap((s) => s.rows);
  const sourceLabel = Object.fromEntries(a.sources.map((s) => [s.key, s.label]));
  const sources = a.sources.filter((s) => s.value > 0);
  return [
    { key: 'list', label: 'Daftar sertifikat', rows: [...all].sort((x, y) => x.name.localeCompare(y.name, 'id')), columns: certListColumns(sourceLabel) },
    { key: 'state', label: 'Status masa berlaku', rows: a.byState, columns: countCols('Status') },
    { key: 'year', label: 'Kadaluarsa per tahun', rows: a.expiryByYear, columns: countCols('Tahun berakhir') },
    { key: 'next12', label: 'Kadaluarsa 12 bulan ke depan', rows: a.expiryNext12, columns: countCols('Bulan') },
    { key: 'issued', label: 'Terbit per bulan', rows: a.issuedByMonth, columns: [col('Bulan', 'label'), col('Semua sumber', 'value'), ...sources.map((s) => col(s.label, (r) => r.bySource[s.key] || 0))] },
    { key: 'source', label: 'Sumber sertifikat', rows: sources, columns: countCols('Sumber') },
    { key: 'kind', label: 'Jenis sertifikat', rows: a.byKind, columns: countCols('Jenis') },
    { key: 'entity', label: 'Sebaran per entitas', rows: a.byEntity, columns: stateCols('Entitas') },
    { key: 'org', label: 'Sebaran per organisasi', rows: a.byOrg, columns: stateCols('Organisasi') },
    { key: 'rumpun', label: 'Sebaran per rumpun jabatan', rows: a.byRumpun, columns: stateCols('Rumpun jabatan') },
    { key: 'fungsi', label: 'Sebaran per fungsi jabatan', rows: a.byFungsi, columns: stateCols('Fungsi jabatan') },
    { key: 'course', label: 'Per kursus atau pelatihan', rows: countBy(all, (r) => r.title), columns: stateCols('Kursus atau pelatihan') },
  ];
}
