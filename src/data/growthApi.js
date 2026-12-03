// Pengembangan diri peserta. Catatan user 2026-11-19: hanya data yang ada di
// Portaverse; data yang belum ada tidak dikarang, layar menampilkan catatan
// "menunggu sumber data". Isi di bawah adalah contoh dengan BENTUK tabel asli:
// - position, positionHistory: tb_employee, tb_position_master_v2,
//   tb_job_function_position_master, tb_employee_definitive_position_history
// - education: tb_employee_education_v2
// - competencyAssessments: tb_competency_assessment_result (staging: 3 pegawai)
// - kpis: kpi_v3 + kpi_target_v3 + kpi_realization_v3 (pms-service)
// - aspiration: tb_employee_aspiration_data + tb_employee_aspiration_jobfam
//   (rumpun yang diminati) dan tb_career_aspiration (ECA/SUCA/MACA, per
//   jabatan → rumpun lewat job function). Dipakai sebagai isian awal minat.
// - interests: pilihan akhir peserta; disimpan LMS (tabel baru, lihat docs).
// Tidak ada sumber: jalur karier/jabatan berikutnya, level keahlian pegawai,
// hubungan KPI ↔ kursus. Lihat docs/analisis-data-staging-perkembangan.md.
import { loadDb, mutate } from './db';
import { learner } from './learner';
import { USERS } from './seed';
import { RUMPUN_JABATAN } from './orgData';

const wait = (ms = 120) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));
const fail = (message) => {
  const err = new Error(message);
  err.userMessage = message;
  throw err;
};

// Topik minat = rumpun jabatan (tb_jobfam), dengan contoh fungsinya.
export const INTEREST_TOPICS = RUMPUN_JABATAN.map((r) => ({ value: r.name, desc: r.functions.slice(0, 3).join(', ') }));
export const MAX_INTERESTS = 5;

// Fitur yang datanya belum ada di Portaverse (ditampilkan sebagai catatan).
export const PENDING_SOURCES = {
  career: 'Jalur karier dan jabatan berikutnya belum tersedia: kolom jalur karier di master jabatan masih kosong.',
  skills: 'Level keahlian pegawai belum tersedia: hasil asesmen kompetensi baru ada untuk sebagian kecil pegawai.',
  kpiCourses: 'Hubungan KPI dengan kursus belum tersedia, sehingga LMS belum bisa menyarankan kursus per KPI.',
};

export const POSITION = {
  title: USERS.peserta.title,
  classLevel: 12,
  rumpun: 'Operasi Terminal',
  fungsi: 'Pelayanan Terminal Peti kemas',
  unit: 'Regional 2 Tanjung Priok',
  since: '2023-03-01',
};

// Contoh atasan: hanya jabatan dan unit yang sudah ada di data pegawai; rumpun dari
// fungsi Manajemen Risiko (orgData). Riwayat, pendidikan, dan aspirasi tidak dikarang.
const POSITION_ATASAN = { title: USERS.atasan.title, classLevel: null, rumpun: 'Kepatuhan', fungsi: 'Manajemen Risiko', unit: 'Kantor Pusat', since: null };
export const positionOf = (userId) => (userId === USERS.atasan.id ? POSITION_ATASAN : POSITION);

const POSITION_HISTORY = [
  { title: USERS.peserta.title, unit: 'Regional 2 Tanjung Priok', classLevel: 12, from: '2023-03-01', to: null, type: 'Promosi' },
  { title: 'Pelaksana Lapangan', unit: 'Regional 2 Tanjung Priok', classLevel: 13, from: '2019-08-01', to: '2023-02-28', type: 'Pengangkatan' },
];

const EDUCATION = [{ level: 'S1', major: 'Teknik Industri' }];

// polarity: MAXIMIZE (makin besar makin baik) atau MINIMIZE, seperti kpi_v3.
const KPIS = {
  period: 'Semester 2 2026',
  items: [
    { key: 'bsh', name: 'Produktivitas bongkar muat', unit: 'box/crane/jam', target: 28, actual: 25, polarity: 'MAXIMIZE' },
    { key: 'acc', name: 'Kecelakaan kerja di area tugas', unit: 'kejadian', target: 0, actual: 0, polarity: 'MINIMIZE' },
    { key: 'csi', name: 'Indeks kepuasan pengguna jasa', unit: 'skala 5', target: 4.5, actual: 4.6, polarity: 'MAXIMIZE' },
    { key: 'rep', name: 'Ketepatan laporan shift', unit: '%', target: 100, actual: 92, polarity: 'MAXIMIZE' },
  ],
};

// Aspirasi karyawan (contoh berbentuk tabel asli). Rumpun dari aspirasi
// jabatan diturunkan lewat tb_job_function_position_master → tb_job_function.
const ASPIRATION = {
  jobfams: ['Operasi Terminal'],
  positions: [{ type: 'ECA', title: 'Supervisor Pelayanan Terminal Peti Kemas', rumpun: 'Operasi Terminal' }, { type: 'SUCA', title: 'Officer Manajemen Risiko', rumpun: 'Kepatuhan' }],
};
// Aspirasi karier dari profil TMS (talent-portaverse /my-profile/career-aspiration).
export const aspirationOf = (userId) => (userId === USERS.atasan.id ? { jobfams: [], positions: [] } : ASPIRATION);
export const aspirationRumpun = (a) => [...new Set([...(a?.jobfams || []), ...(a?.positions || []).map((p) => p.rumpun)])];

function profileOf(db, userId) {
  if (!db.learnerProfiles) db.learnerProfiles = {};
  return db.learnerProfiles[userId] || { interests: [], onboarded: false };
}

export async function getGrowthProfile(userId = learner().id) {
  await wait();
  const db = loadDb();
  if (userId === USERS.atasan.id) {
    return clone({ ...profileOf(db, userId), joinedAt: null, position: POSITION_ATASAN, positionHistory: [], education: [], competencyAssessments: [], aspiration: { jobfams: [], positions: [] }, kpis: { period: KPIS.period, items: [] } });
  }
  return clone({
    ...profileOf(db, userId),
    joinedAt: '2019-08-01',
    position: POSITION,
    positionHistory: POSITION_HISTORY,
    education: EDUCATION,
    competencyAssessments: [],
    aspiration: aspirationOf(userId),
    kpis: KPIS,
  });
}

export async function saveInterests({ interests = [], skipped = false, userId = learner().id }) {
  await wait();
  const valid = interests.filter((v) => INTEREST_TOPICS.some((t) => t.value === v));
  if (!skipped && !valid.length) fail('Pilih minimal satu rumpun, atau klik Lewati.');
  if (valid.length > MAX_INTERESTS) fail(`Pilih paling banyak ${MAX_INTERESTS} rumpun.`);
  return mutate((db) => {
    const prev = profileOf(db, userId);
    db.learnerProfiles[userId] = { ...prev, interests: skipped ? prev.interests : valid, onboarded: true };
    return clone(db.learnerProfiles[userId]);
  });
}
