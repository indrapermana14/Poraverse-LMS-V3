// Keahlian trainer dan lama mengajarnya (catatan user 2026-12-22, menggantikan nilai 1–10).
// Jam mengajar tidak diisi siapa pun: dihitung dari kelas yang sudah selesai di LMS.
// Sebuah kelas masuk ke keahlian bila kompetensi atau fungsi jabatan kelas/kursusnya
// sesuai, atau nama keahlian itu ada di judul kursus. Satu kelas bisa masuk ke beberapa
// keahlian, jadi jumlah jam per keahlian tidak harus sama dengan Total Jam Mengajar.
import dayjs from 'dayjs';
import { classTotalMinutes, classTrainerIds } from './rules';
import { notify } from './notify';

export const MIN_SKILLS = 3;

const MATCH = {
  'Keselamatan dan Kesehatan Kerja': ['Health and Safety Management System', 'International Safety Management', 'Pengelolaan K3L'],
  'Operasi Terminal': ['Container Loading and Unloading Administration', 'Material Handling Equipment', 'Logistik', 'Pelayanan Terminal Peti kemas', 'Pelayanan Terminal Penumpang', 'Pelayanan Terminal Non Peti kemas'],
  'Manajemen Risiko': ['Operational Risk Management'],
  Kepemimpinan: ['Empowering & Developing Others', 'Managing Change', 'Achievement Orientation'],
  Komunikasi: ['Relationship Building', 'Komunikasi Perusahaan', 'Hubungan Masyarakat'],
  'Data dan Analitik': ['Pengelolaan Business Intelligence', 'Technology Literacy'],
  'Layanan Pelanggan': ['Customer Service Orientation', 'Hubungan Pelanggan'],
  'Lingkungan dan Limbah B3': ['International Safety Management'],
  Kemaritiman: ['Pelayanan Kapal', 'Penundaan', 'Pemanduan'],
  'Coaching dan Fasilitasi': ['Empowering & Developing Others'],
  Digitalisasi: ['Technology Literacy', 'Sistem Informasi dan Komunikasi', 'Pengembangan teknologi sistem informasi'],
};
const low = (v) => String(v || '').trim().toLowerCase();

// Kelas yang jam mengajarnya dihitung: materi siap, periodenya sudah lewat, dan tidak batal.
export const isTaught = (k, today = dayjs().format('YYYY-MM-DD')) => k.contentStatus === 'READY' && !!k.endDate && k.endDate < today && k.salesResult?.result !== 'CANCELLED';

function matches(category, k, course) {
  const name = low(category);
  const tags = [...(k.competencies || []), ...(k.jobFunctions || []), ...(course?.jobFunctions || [])].map(low);
  return low(course?.title).includes(name) || [name, ...(MATCH[category] || []).map(low)].some((x) => tags.includes(x));
}

// Kelas selesai yang membentuk jam satu keahlian, termasuk riwayat sebelum LMS ini
// (baseHistory; past: true, tidak punya halaman kelas).
export function skillClasses(db, t, category) {
  const taught = (db.classes || [])
    .filter((k) => classTrainerIds(k).includes(t.id) && isTaught(k))
    .map((k) => ({ k, course: (db.courses || []).find((c) => c.id === k.courseId) }))
    .filter((x) => matches(category, x.k, x.course))
    .map(({ k, course }) => ({ id: k.id, courseTitle: course?.title || k.name, name: k.name, startDate: k.startDate, endDate: k.endDate, minutes: classTotalMinutes(k), past: false }));
  return [...taught, ...(t.baseHistory || []).filter((h) => h.category === category).map((h) => ({ ...h, past: true }))];
}

// Jam dan jumlah kelas per keahlian, terbanyak dulu.
export function skillHours(db, t, categories = (t.skills || []).map((s) => s.category)) {
  return categories
    .map((category) => {
      const list = skillClasses(db, t, category);
      const auto = (t.autoSkills || []).find((a) => a.category === category);
      return { category, from: auto?.courseTitle || '', minutes: list.reduce((n, k) => n + k.minutes, 0), classes: list.length };
    })
    .sort((a, b) => b.minutes - a.minutes);
}

export const skillNames = (skills) => (skills || []).map((s) => String(s.category || '').trim()).filter(Boolean);

// Pesan bila daftar keahlian belum benar; dipakai form dan pemeriksaan data.
export function skillError(skills) {
  const names = skillNames(skills);
  if (names.length < MIN_SKILLS) return `Isi minimal ${MIN_SKILLS} keahlian`;
  if (new Set(names.map(low)).size !== names.length) return 'Keahlian tidak boleh sama';
  return null;
}
// Urutan tidak dianggap perubahan.
export const sameSkills = (a, b) => {
  const [x, y] = [skillNames(a), skillNames(b)];
  return x.length === y.length && x.every((n) => y.includes(n));
};
export const skillSummary = (skills) => skillNames(skills).slice(0, 2).join(', ');

// Satu-satunya cara mengganti daftar keahlian yang tersimpan.
export function setSkills(t, names) {
  t.skills = names.map((category) => ({ category }));
  t.expertise = skillSummary(t.skills);
  t.autoSkills = (t.autoSkills || []).filter((a) => names.includes(a.category));
}

// ---------- Keahlian bertambah dari kelas (catatan user 2026-12-22) ----------
// Setelah kelas selesai, keahlian kelas yang belum dimiliki trainernya masuk ke profil tanpa
// persetujuan, karena Admin atau Vendor sudah memilih trainer itu untuk mengajarkannya.

const covers = (skill, tag) => low(skill) === low(tag) || (MATCH[skill] || []).some((x) => low(x) === low(tag));
const skillFor = (tag) => Object.keys(MATCH).find((s) => covers(s, tag));

// Keahlian kelas yang belum tercakup keahlian trainer. Dari kompetensi kelas; bila kosong,
// dari fungsi jabatannya, lalu dari nama keahlian yang ada di judul kursus.
export function missingClassSkills(names, k, course) {
  const fresh = (tags, name) => [...new Set(tags.filter((tag) => !names.some((n) => covers(n, tag))).map(name).filter(Boolean))];
  if (k.competencies?.length) return fresh(k.competencies, (c) => skillFor(c) || c);
  const functions = [...(k.jobFunctions || []), ...(course?.jobFunctions || [])].filter(skillFor);
  if (functions.length) return fresh(functions, skillFor);
  return fresh(Object.keys(MATCH).filter((s) => low(course?.title).includes(low(s))), (s) => s);
}

// Tiap kelas diproses sekali per trainer (t.skillClasses), jadi keahlian yang kemudian
// dihapus tidak muncul lagi dari kelas yang sama.
export function addFinishedClassSkills(db) {
  db.sampleFlags = db.sampleFlags || {};
  const quiet = !db.sampleFlags.classSkills; // kelas lama saat fitur ini pertama dipakai: tanpa kabar
  let changed = quiet;
  db.sampleFlags.classSkills = true;
  const taught = (db.classes || []).filter((k) => isTaught(k)).sort((a, b) => a.endDate.localeCompare(b.endDate));
  (db.trainers || []).forEach((t) => {
    taught.filter((k) => classTrainerIds(k).includes(t.id) && !(t.skillClasses || []).includes(k.id)).forEach((k) => {
      changed = true;
      t.skillClasses = [...(t.skillClasses || []), k.id];
      const course = (db.courses || []).find((c) => c.id === k.courseId);
      const names = skillNames(t.skills);
      const added = missingClassSkills(names, k, course);
      if (!added.length) return;
      setSkills(t, [...names, ...added]);
      t.autoSkills = [...t.autoSkills, ...added.map((category) => ({ category, classId: k.id, courseTitle: course?.title || k.name }))];
      mergeIntoRequests(db, t.id, added);
      if (!quiet) notify(db, { category: 'TRAINER', to: `trainer:${t.id}`, title: 'Keahlian baru ditambahkan ke profil Anda', subject: `${added.join(', ')} · dari kelas ${course?.title || k.name}`, link: '/trainer/profil#keahlian' });
    });
  });
  return changed;
}

// Pengajuan yang menunggu atau baru ditolak ikut memuat keahlian otomatis, supaya tidak
// terhapus saat disetujui atau diajukan lagi. Bila tidak ada lagi bedanya, pengajuan ditutup.
function mergeIntoRequests(db, trainerId, added) {
  (db.skillRequests || []).filter((r) => r.trainerId === trainerId && ['PENDING', 'REJECTED'].includes(r.status)).forEach((r) => {
    r.before = [...new Set([...r.before, ...added])];
    r.after = [...new Set([...r.after, ...added])];
    if (r.before.length !== r.after.length || r.before.some((c) => !r.after.includes(c))) return;
    r.status = 'CANCELLED';
    withdrawSkillNotice(db, r.id);
  });
}
// Kabar ke Admin yang belum dibaca ditarik bila pengajuannya sudah selesai.
export const withdrawSkillNotice = (db, id) => {
  db.notifications = (db.notifications || []).filter((n) => n.skillRequestId !== id || Object.values(n.state || {}).some((s) => s.read));
};

// Pengajuan perubahan keahlian yang sedang menunggu Admin Corpu Pusat.
export const pendingSkillRequest = (db, trainerId) => (db.skillRequests || []).find((r) => r.trainerId === trainerId && r.status === 'PENDING') || null;

// Riwayat contoh sebelum LMS ini: baseMinutes dirinci menjadi kelas bernama dan bertanggal
// per keahlian (baseSkills) untuk grafik Dashboard trainer dan daftar kelas tiap keahlian.
const HISTORY_MONTHS = ['2024-03', '2024-07', '2024-10', '2025-02', '2025-05', '2025-08', '2025-11', '2026-02', '2026-04', '2026-06'];
const HISTORY_WEIGHTS = [1, 1.4, 0.8, 1.2, 0.6];
const HISTORY_TITLES = {
  'Keselamatan dan Kesehatan Kerja': ['K3 Umum di Area Pelabuhan', 'Penyelidikan Kecelakaan Kerja', 'Tanggap Darurat Kebakaran', 'Bekerja di Ketinggian', 'Penggunaan Alat Pelindung Diri'],
  'Operasi Terminal': ['Bongkar Muat Peti Kemas', 'Perencanaan Lapangan Penumpukan', 'Pengendalian Gate Terminal', 'Produktivitas Dermaga'],
  'Manajemen Risiko': ['Penyusunan Daftar Risiko', 'Risiko Operasional Terminal', 'Mitigasi dan Pemantauan Risiko'],
  Kepemimpinan: ['Kepemimpinan Supervisor Baru', 'Memimpin Perubahan', 'Delegasi dan Umpan Balik'],
  Komunikasi: ['Komunikasi Efektif di Tempat Kerja', 'Presentasi untuk Supervisor', 'Komunikasi Lintas Unit', 'Menulis Laporan yang Jelas', 'Negosiasi Dasar'],
  'Data dan Analitik': ['Dasar Analisis Data', 'Membaca Dashboard Operasional'],
  'Layanan Pelanggan': ['Standar Layanan Pelanggan', 'Menangani Keluhan Pengguna Jasa', 'Layanan Prima Terminal Penumpang'],
  'Lingkungan dan Limbah B3': ['Pengelolaan Limbah B3 Pelabuhan', 'Penyimpanan Sementara Limbah B3', 'Tanggap Tumpahan Minyak', 'Dasar AMDAL Kawasan Pelabuhan', 'Pelabelan dan Simbol Limbah B3', 'Pemantauan Kualitas Air Laut'],
  Kemaritiman: ['Dasar Pelayanan Kapal', 'Koordinasi Pemanduan dan Penundaan'],
  'Coaching dan Fasilitasi': ['Teknik Fasilitasi Kelas', 'Coaching untuk Atasan', 'Merancang Sesi Praktik'],
  Digitalisasi: ['Pengenalan Sistem Terminal Digital', 'Otomasi Proses Kerja'],
};
export function upgradeTeachingHistory(db) {
  let changed = false;
  (db.trainers || []).forEach((t, n) => {
    if (t.baseHistory?.every((h) => h.category)) return;
    changed = true;
    const base = t.baseMinutes ? t.baseSkills || [] : [];
    // Pembulatan per keahlian: selisihnya masuk ke keahlian teratas supaya jumlahnya tetap baseMinutes.
    if (base.length) base[0].minutes += t.baseMinutes - base.reduce((sum, b) => sum + b.minutes, 0);
    const rows = base.flatMap((b, s) => {
      const weights = Array.from({ length: b.classes }, (_, i) => HISTORY_WEIGHTS[(i + n + s) % HISTORY_WEIGHTS.length]);
      const total = weights.reduce((a, w) => a + w, 0);
      const titles = HISTORY_TITLES[b.category] || [b.category];
      let left = b.minutes;
      return weights.map((w, i) => {
        const minutes = i === b.classes - 1 ? left : Math.floor((b.minutes * w) / total / 30) * 30;
        left -= minutes;
        return { category: b.category, courseTitle: titles[i % titles.length], minutes, at: (i + 0.5) / b.classes };
      });
    });
    t.baseHistory = rows
      .sort((a, b) => a.at - b.at)
      .map(({ at, ...h }, i) => {
        const month = HISTORY_MONTHS[Math.floor((i * HISTORY_MONTHS.length) / rows.length)];
        const day = 4 + ((i * 7 + n * 3) % 20);
        const date = (d) => `${month}-${String(d).padStart(2, '0')}`;
        return { id: `${t.id}-h${i + 1}`, ...h, name: `Angkatan ${dayjs(date(day)).locale('id').format('MMMM YYYY')}`, month, startDate: date(day), endDate: date(day + (h.minutes > 240 ? 1 : 0)), participants: 14 + ((i * 5 + n * 3) % 13) };
      });
  });
  return changed;
}

// Data lama: nilai 1–10 dihapus. Jam mengajar contoh dari sebelum LMS ini (baseMinutes)
// dibagi ke tiga keahlian teratas supaya contohnya tidak kosong.
export function upgradeSkillHours(db) {
  let changed = false;
  (db.trainers || []).forEach((t) => {
    if (t.baseSkills) return;
    const sorted = [...(t.skills || [])].sort((a, b) => (b.rate || 0) - (a.rate || 0));
    t.skills = sorted.map(({ category }) => ({ category }));
    t.baseSkills = t.baseMinutes
      ? sorted.slice(0, 3).map(({ category }, i) => {
          const minutes = Math.round((t.baseMinutes * [0.6, 0.25, 0.15][i]) / 60) * 60;
          return { category, minutes, classes: Math.max(1, Math.round(minutes / 240)) };
        })
      : [];
    changed = true;
  });
  db.sampleFlags = db.sampleFlags || {};
  // Satu contoh pengajuan supaya antrean Admin Corpu Pusat tidak kosong.
  if (!db.sampleFlags.skillRequest) {
    db.sampleFlags.skillRequest = true;
    changed = true;
    const t = (db.trainers || []).find((x) => x.id === 't6');
    db.skillRequests = db.skillRequests || [];
    if (t && !skillNames(t.skills).includes('Kepemimpinan'))
      db.skillRequests.push({ id: 'skr-1', trainerId: 't6', before: skillNames(t.skills), after: [...skillNames(t.skills), 'Kepemimpinan'], note: 'Sudah beberapa kali mengajar kelas kepemimpinan untuk supervisor baru.', status: 'PENDING', at: '2026-12-21T09:20:00' });
  }
  return changed;
}
