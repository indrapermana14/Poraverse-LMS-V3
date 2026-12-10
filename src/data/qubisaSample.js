// Riwayat contoh Qubisa Januari–November 2026, HANYA untuk analitik di Katalog Qubisa
// (pilihan user 2026-12-10). Tidak disimpan di db, jadi Dashboard LMS, daftar kursus, dan
// data peserta lain tidak ikut berubah. Isinya tetap (acak berbenih).
import dayjs from 'dayjs';

// Peserta mendaftar selama ±5 minggu sejak kelas terbit. `n` = jumlah pendaftar.
const CLASSES = [
  { qid: 'QB-1002', name: 'Kelas Januari 2026', publishedAt: '2026-01-05', method: 'IW', quota: 40, n: 22, qubisaPrice: 325000, price: 375000, entityId: 'e0', rumpun: 'Sekertariat Perusahaan' },
  { qid: 'QB-1001', name: 'Kelas Februari 2026', publishedAt: '2026-02-02', method: 'CW', quota: 25, n: 21, qubisaPrice: 425000, price: 0, entityId: 'e0', rumpun: 'Keuangan' },
  { qid: 'QB-1002', name: 'Kelas April 2026', publishedAt: '2026-04-06', method: 'IW', quota: 50, n: 29, qubisaPrice: 350000, price: 400000, entityId: 'e1', vendorId: 'v1', rumpun: 'Operasi Terminal' },
  { qid: 'QB-1003', name: 'Kelas Mei 2026', publishedAt: '2026-05-04', method: 'GW', quota: 20, n: 16, qubisaPrice: 750000, price: 800000, entityId: 'e1', rumpun: 'Teknik' },
  { qid: 'QB-1001', name: 'Kelas Juni 2026', publishedAt: '2026-06-01', method: 'IW', quota: 45, n: 32, qubisaPrice: 450000, price: 500000, entityId: 'e0', rumpun: 'Keuangan' },
  { qid: 'QB-1002', name: 'Kelas Juli 2026', publishedAt: '2026-07-06', method: 'IW', quota: 60, n: 44, qubisaPrice: 350000, price: 400000, entityId: 'e0', rumpun: 'Sekertariat Perusahaan' },
  { qid: 'QB-1004', name: 'Kelas Agustus 2026', publishedAt: '2026-08-03', method: 'IW', quota: 50, n: 39, qubisaPrice: 500000, price: 575000, entityId: 'e1', vendorId: 'v1', rumpun: 'Strategi dan Bisnis' },
  { qid: 'QB-1003', name: 'Kelas September 2026', publishedAt: '2026-09-07', method: 'CW', quota: 25, n: 23, qubisaPrice: 750000, price: 0, entityId: 'e2', rumpun: 'Teknik' },
  { qid: 'QB-1001', name: 'Kelas Oktober 2026 A', publishedAt: '2026-10-05', method: 'GW', quota: 40, n: 34, qubisaPrice: 450000, price: 450000, entityId: 'e1', rumpun: 'Operasi Terminal' },
  { qid: 'QB-1004', name: 'Kelas Oktober 2026 B', publishedAt: '2026-10-12', method: 'IW', quota: 60, n: 51, qubisaPrice: 500000, price: 575000, entityId: 'e0', rumpun: 'Sumber Daya Manusia' },
  { qid: 'QB-1005', name: 'Kelas November 2026', publishedAt: '2026-11-02', method: 'IW', quota: 50, n: 18, qubisaPrice: 400000, price: 425000, entityId: 'e1', vendorId: 'v1', rumpun: 'Strategi dan Bisnis' },
  { qid: 'QB-1002', name: 'Kelas November 2026', publishedAt: '2026-11-03', method: 'IW', quota: 80, n: 56, qubisaPrice: 350000, price: 400000, entityId: 'e0', rumpun: 'Sekertariat Perusahaan' },
];
// Entitas peserta menurut entitas pemilik kelas.
const PEOPLE_FROM = { e0: ['e0', 'e0', 'e1', 'e2', 'e3', 'e4', 'e1', 'e21'], e1: ['e1', 'e1', 'e11'], e2: ['e2', 'e2', 'e21'] };
const FIRST = ['Agus', 'Ayu', 'Bagas', 'Citra', 'Dian', 'Eko', 'Fitri', 'Galih', 'Indah', 'Joko', 'Kartika', 'Lukman', 'Mega', 'Nanda', 'Putri', 'Rama', 'Sari', 'Teguh', 'Wulan', 'Yoga'];
const LAST = ['Pratama', 'Wibowo', 'Lestari', 'Santoso', 'Hidayat', 'Permata', 'Nugraha', 'Utami', 'Kusuma', 'Siregar', 'Handayani', 'Saputri', 'Firmansyah', 'Maulana', 'Rahayu', 'Simanjuntak', 'Purnomo'];
const LAST_DAY = '2026-12-09';

function build() {
  let seed = 20261210;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  let person = 0;
  const regs = [];
  const classes = CLASSES.map(({ n, ...c }, ci) => {
    const id = `qs-${ci + 1}`;
    for (let i = 0; i < n; i += 1) {
      const at = dayjs(c.publishedAt).add(Math.floor(((i + rnd()) / n) * 35), 'day').format('YYYY-MM-DD');
      const cancelled = c.method !== 'CW' && rnd() < 0.06;
      const doneAt = dayjs(at).add(18 + Math.floor(rnd() * 34), 'day').format('YYYY-MM-DD');
      const done = !cancelled && rnd() < 0.82 && doneAt <= LAST_DAY;
      const hours = 8 + Math.floor(rnd() * 9);
      const entityId = pick(PEOPLE_FROM[c.entityId]);
      regs.push({
        id: `${id}-${i + 1}`,
        sample: true,
        classId: id,
        at,
        name: `${FIRST[person % FIRST.length]} ${LAST[(person * 7) % LAST.length]}`,
        nipp: String(120100 + person),
        entityId,
        qubisaPrice: c.qubisaPrice,
        revenue: cancelled || c.method === 'CW' ? 0 : c.price,
        state: cancelled ? 'CANCELLED' : done ? 'DONE' : 'LEARNING',
        completedAt: done ? doneAt : null,
        hours: done ? hours : 0,
      });
      person += 1;
    }
    return { id, sample: true, vendorId: null, ...c };
  });
  return { classes, regs };
}

export const QUBISA_SAMPLE_HISTORY = build();
