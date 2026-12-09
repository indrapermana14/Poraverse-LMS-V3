// Daftar ulasan peserta di halaman kursus (catatan user 2026-12-09, fitur 11).
// Sumber: penilaian yang diisi peserta di akhir kelas
// (enrollment.progress.evaluation = { rating, review, at }).
// Kursus contoh sudah punya angka rata-rata dan jumlah ulasan (course.rating,
// course.ratingCount) tanpa data per orangnya. Supaya daftar tidak kosong dan
// angkanya sama dengan yang tampil di katalog, kekurangannya diisi ulasan
// contoh yang tetap (deterministik) dan ditandai `sample: true`.
// Yang ditampilkan: nama dan entitas, tanpa NIPP.
import dayjs from 'dayjs';
import { loadDb } from './db';
import { entityName } from './rules';
import { PEOPLE, USERS } from './seed';
import { RESPONDENT_DIRECTORY } from './seedExtra';

const wait = () => new Promise((r) => setTimeout(r, 100));
const clone = (v) => JSON.parse(JSON.stringify(v));
const fail = (message) => {
  throw Object.assign(new Error(message), { userMessage: message });
};
const hash = (x) => [...String(x)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

export const REVIEW_SORTS = [
  { value: 'new', label: 'Terbaru' },
  { value: 'old', label: 'Terlama' },
];
export const REVIEW_PAGE = 5;

const SAMPLE_NAMES = [
  'Ahmad Fauzi', 'Siti Aminah', 'Budi Santoso', 'Rina Wulandari', 'Dimas Prakoso', 'Lestari Handayani', 'Fajar Nugroho', 'Intan Permata',
  'Yoga Pratama', 'Ayu Kartika', 'Hendri Gunawan', 'Putri Ramadhani', 'Eko Saputro', 'Nadia Safitri', 'Rudi Hartono', 'Wulan Puspita',
  'Arif Rahman', 'Dian Pertiwi', 'Taufik Hidayat', 'Maya Anggraini', 'Bayu Setiawan', 'Citra Lestari', 'Agus Salim', 'Fitri Handayani',
  'Irfan Maulana', 'Sari Rahmawati', 'Doni Kusuma', 'Lina Marlina', 'Reza Aditya', 'Novi Astuti', 'Wahyu Hidayat', 'Tika Amelia',
];
const SAMPLE_ENTITIES = ['e0', 'e1', 'e2', 'e4', 'e11', 'e21'];
const SAMPLE_TEXT = {
  5: [
    'Materinya runtut dan contohnya dekat dengan pekerjaan sehari-hari.',
    'Langsung bisa saya terapkan di unit kerja. Sangat membantu.',
    'Penyampaiannya jelas dan tidak membosankan. Terima kasih.',
    'Studi kasusnya sesuai dengan kondisi di lapangan.',
    'Trainer menjawab pertanyaan dengan sabar dan jelas.',
    'Sesi praktiknya paling bermanfaat untuk saya.',
    'Kursus terbaik yang saya ikuti tahun ini. Saya rekomendasikan ke rekan satu tim.',
    'Ringkas, padat, dan mudah diikuti di sela pekerjaan.',
    'Daftar periksanya sudah saya pakai di briefing pagi.',
    'Videonya singkat tetapi isinya lengkap.',
  ],
  4: [
    'Materinya bagus. Akan lebih baik kalau ada lebih banyak contoh kasus.',
    'Secara umum membantu, hanya waktunya terasa singkat.',
    'Isinya jelas. Semoga ada kursus lanjutannya.',
    'Bagus untuk penyegaran. Beberapa bagian sudah saya ketahui.',
    'Penjelasannya mudah dipahami, soal tesnya cukup menantang.',
    'Bermanfaat. Sarannya, tambahkan ringkasan yang bisa diunduh.',
    'Materi relevan dengan pekerjaan saya, penyampaiannya enak diikuti.',
    'Cukup lengkap. Suara di salah satu video kurang jelas.',
  ],
  3: [
    'Cukup membantu, tetapi sebagian materi terlalu umum.',
    'Isinya baik, hanya contohnya kurang sesuai dengan unit kerja saya.',
    'Lumayan. Berharap ada sesi tanya jawab yang lebih panjang.',
    'Materinya padat, perlu waktu lebih untuk memahaminya.',
    'Biasa saja, tetapi tetap ada hal baru yang saya pelajari.',
  ],
  2: [
    'Materinya terlalu dasar untuk yang sudah lama bekerja di lapangan.',
    'Beberapa bagian sulit diikuti karena penjelasannya terlalu cepat.',
    'Kurang contoh praktik. Sebagian besar hanya teori.',
  ],
  1: [
    'Tidak sesuai dengan harapan saya. Materinya perlu diperbarui.',
    'Sulit diikuti dan kurang relevan dengan pekerjaan saya.',
  ],
};

const personById = (id) => Object.values(USERS).find((u) => u.id === id) || PEOPLE.find((p) => p.id === id) || RESPONDENT_DIRECTORY.find((p) => p.id === id) || null;
const batchLabel = (k) => (k ? (Number(k.batch) > 0 ? `Batch ${k.batch}` : k.name || 'Kelas') : '');

// Membagi `n` ulasan contoh ke bintang 1–5 supaya jumlah bintangnya `sum`
// (rata-rata mengikuti angka kursus), dengan sedikit bintang rendah agar wajar.
function starCounts(n, sum) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  if (n <= 0) return counts;
  const total = Math.min(5 * n, Math.max(n, Math.round(sum)));
  const mean = total / n;
  const spread = Math.min(1, Math.max(0, (5 - mean) / 1.5));
  counts[3] = Math.round(n * 0.08 * spread);
  counts[2] = Math.round(n * 0.03 * spread);
  counts[1] = Math.round(n * 0.015 * spread);
  let rest = n - counts[1] - counts[2] - counts[3];
  let need = total - (counts[1] + 2 * counts[2] + 3 * counts[3]);
  if (need < 4 * rest || need > 5 * rest) {
    // Rata-rata rendah atau angka tidak pas: pakai dua bintang terdekat saja.
    const low = Math.min(4, Math.max(1, Math.floor(mean)));
    const high = total - low * n;
    return { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, [low + 1]: high, [low]: n - high };
  }
  counts[5] = need - 4 * rest;
  counts[4] = rest - counts[5];
  return counts;
}

function sampleReviews(course, classes, n, sum, today) {
  if (n <= 0) return [];
  const counts = starCounts(n, sum);
  const stars = [5, 4, 3, 2, 1].flatMap((s) => Array.from({ length: counts[s] || 0 }, () => s));
  // Urutan bintang diacak tetap, supaya ulasan terbaru tidak semuanya bintang 5.
  const order = stars.map((s, i) => ({ s, key: hash(`${course.id}:o:${i}`) })).sort((a, b) => a.key - b.key);
  const started = classes.filter((k) => !k.startDate || k.startDate <= today);
  const pool = started.length ? started : classes;
  const fallbackFrom = (course.publishedAt || '').slice(0, 10) || dayjs(today).subtract(90, 'day').format('YYYY-MM-DD');
  return order.map(({ s }, i) => {
    const id = `${course.id}:${i}`;
    const h = hash(id);
    const k = pool.length ? pool[h % pool.length] : null;
    let from = k?.startDate || fallbackFrom;
    let to = k?.endDate && !k.noEndDate ? dayjs(k.endDate).add(14, 'day').format('YYYY-MM-DD') : today;
    if (to > today) to = today;
    if (from > to) from = dayjs(to).subtract(30, 'day').format('YYYY-MM-DD');
    const span = Math.max(1, dayjs(to).diff(dayjs(from), 'day') + 1);
    const at = dayjs(from).add(hash(`${id}:d`) % span, 'day').hour(7 + (hash(`${id}:h`) % 14)).minute(hash(`${id}:m`) % 60).second(0);
    const texts = SAMPLE_TEXT[s];
    return {
      id: `rv-smp-${course.id}-${i}`,
      sample: true,
      mine: false,
      name: SAMPLE_NAMES[(h + i) % SAMPLE_NAMES.length],
      entityName: entityName(SAMPLE_ENTITIES[hash(`${id}:e`) % SAMPLE_ENTITIES.length]),
      rating: s,
      text: texts[hash(`${id}:t`) % texts.length],
      at: at.format('YYYY-MM-DDTHH:mm:ss'),
      classId: k?.id || null,
      batch: batchLabel(k),
    };
  });
}

function allReviews(db, course, userId) {
  const today = dayjs().format('YYYY-MM-DD');
  const classes = (db.classes || []).filter((k) => k.courseId === course.id);
  const real = (db.enrollments || [])
    .filter((e) => e.courseId === course.id && Number(e.progress?.evaluation?.rating) > 0)
    .map((e) => {
      const p = personById(e.userId) || {};
      const k = classes.find((x) => x.id === e.classId);
      return {
        id: `rv-${e.id}`,
        sample: false,
        mine: !!userId && e.userId === userId,
        name: p.name || 'Peserta',
        entityName: entityName(p.entityId || 'e0'),
        rating: Math.min(5, Math.max(1, Math.round(Number(e.progress.evaluation.rating)))),
        text: (e.progress.evaluation.review || '').trim(),
        at: e.progress.evaluation.at || e.completedAt || '',
        classId: e.classId,
        batch: batchLabel(k),
      };
    });
  // Kekurangan terhadap angka kursus diisi ulasan contoh.
  const target = Math.max(real.length, Number(course.ratingCount) || 0);
  const realSum = real.reduce((s, r) => s + r.rating, 0);
  const need = target - real.length;
  const sample = sampleReviews(course, classes, need, (Number(course.rating) || 0) * target - realSum, today);
  return { list: [...real, ...sample], multiBatch: classes.filter((k) => !k.archived).length > 1 };
}

function summarize(list) {
  const count = list.length;
  const average = count ? Math.round((list.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
  return { count, average, stars: [5, 4, 3, 2, 1].map((star) => ({ star, count: list.filter((r) => r.rating === star).length })) };
}

// star: 1–5 atau null (semua). sort: 'new' | 'old'. limit: jumlah yang dikirim
// (0 = ringkasan saja). userId menandai ulasan milik pembuka halaman.
export async function getCourseReviews({ courseId, userId = null, star = null, sort = 'new', limit = REVIEW_PAGE }) {
  await wait();
  const db = loadDb();
  const course = (db.courses || []).find((c) => c.id === courseId);
  if (!course) fail('Kursus tidak ditemukan.');
  const { list, multiBatch } = allReviews(db, course, userId);
  const filtered = list
    .filter((r) => !star || r.rating === Number(star))
    .sort((a, b) => (sort === 'old' ? (a.at || '').localeCompare(b.at || '') : (b.at || '').localeCompare(a.at || '')) || a.id.localeCompare(b.id));
  return clone({
    summary: summarize(list),
    total: filtered.length,
    items: filtered.slice(0, Math.max(0, limit)),
    multiBatch,
    hasSample: list.some((r) => r.sample),
  });
}
