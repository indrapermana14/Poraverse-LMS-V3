// Data contoh profil sosial dan komunitas pegawai dari Portaverse Knowledge (KMS)
// untuk Beranda Portaverse (catatan user 2026-12-15). Di Portaverse asli datanya
// dari layanan sosial KMS: profil (pengikut, mengikuti, kiriman), Communities of
// Practice (CoP), dan Communities of Interest (CoI).
import dayjs from 'dayjs';

export const COMMUNITY_TYPES = {
  COP: { short: 'CoP', label: 'Community of Practice', hint: 'Komunitas keahlian kerja: berbagi praktik dan pengetahuan sesuai bidang tugas.', color: '#0E9384', bg: '#E6F6F4' },
  COI: { short: 'CoI', label: 'Community of Interest', hint: 'Komunitas minat dan hobi di luar pekerjaan.', color: '#DD2590', bg: '#FDEEF6' },
};

// Anggota contoh untuk tumpukan avatar.
const PEOPLE = ['Rudi Hartono', 'Sinta Maharani', 'Rizky Pratama', 'Ayu Lestari', 'Hendra Wijaya', 'Fajar Nugraha', 'Maya Sari', 'Dimas Saputra'];

const COMMUNITIES = [
  { id: 'cop-k3', type: 'COP', name: 'K3 Pelabuhan', topic: 'Keselamatan dan kesehatan kerja di area pelabuhan', members: 1284, newPosts: 5, activity: { who: 'Rudi Hartono', what: 'membagikan "Checklist inspeksi crane harian"', days: -1 }, agenda: { title: 'Sharing session K3 pelabuhan', days: 9 }, people: [0, 1, 4, 6] },
  { id: 'cop-ops', type: 'COP', name: 'Operasi Terminal Petikemas', topic: 'Produktivitas bongkar muat dan perencanaan kapal', members: 642, newPosts: 2, activity: { who: 'Hendra Wijaya', what: 'bertanya soal standar BSH untuk kapal feeder', days: 0 }, agenda: { title: 'Diskusi bulanan Operasi Terminal', days: 3 }, people: [4, 2, 7] },
  { id: 'cop-data', type: 'COP', name: 'Analitik Data SDM', topic: 'Dashboard, survei, dan analisis data pegawai', members: 218, newPosts: 0, activity: { who: 'Maya Sari', what: 'mengunggah templat dashboard turnover', days: -4 }, agenda: null, people: [6, 3, 5] },
  { id: 'coi-foto', type: 'COI', name: 'Fotografi Pelabuhan', topic: 'Berbagi foto kegiatan dan sudut pelabuhan', members: 935, newPosts: 12, activity: { who: 'Ayu Lestari', what: 'mengunggah 8 foto senja di Tanjung Perak', days: -1 }, agenda: { title: 'Hunting foto Sunda Kelapa', days: 12 }, people: [3, 1, 5, 7] },
  { id: 'coi-lari', type: 'COI', name: 'Pelindo Runners', topic: 'Lari bersama dan persiapan lomba lari', members: 1610, newPosts: 3, activity: { who: 'Fajar Nugraha', what: 'membuat rute lari pagi Priok 5 km', days: -2 }, agenda: { title: 'Fun run Regional 2', days: 17 }, people: [5, 2, 0, 1] },
  { id: 'coi-baca', type: 'COI', name: 'Klub Buku Portizen', topic: 'Membaca dan membahas satu buku tiap bulan', members: 304, newPosts: 1, activity: { who: 'Sinta Maharani', what: 'mengumumkan buku bulan Januari', days: -3 }, agenda: { title: 'Bedah buku bulanan', days: 6 }, people: [1, 6] },
];

// Profil sosial dan komunitas yang diikuti tiap pegawai contoh.
const PROFILES = {
  'u-peserta': { followers: 248, following: 131, posts: 36, roles: { 'cop-k3': 'Anggota', 'cop-ops': 'Pengurus', 'coi-foto': 'Anggota', 'coi-lari': 'Anggota' } },
  'u-atasan': { followers: 612, following: 204, posts: 58, roles: { 'cop-ops': 'Ketua', 'cop-data': 'Anggota', 'coi-baca': 'Anggota' } },
};

const date = (days) => dayjs().add(days, 'day').format('YYYY-MM-DD');

export function socialOf(userId) {
  const p = PROFILES[userId] || PROFILES['u-peserta'];
  const communities = COMMUNITIES.filter((c) => p.roles[c.id]).map((c) => ({
    ...c,
    role: p.roles[c.id],
    people: c.people.map((i) => PEOPLE[i]),
    activity: c.activity && { ...c.activity, date: date(c.activity.days) },
    agenda: c.agenda && { ...c.agenda, date: date(c.agenda.days) },
  }));
  return {
    followers: p.followers,
    following: p.following,
    posts: p.posts,
    communities,
    cop: communities.filter((c) => c.type === 'COP').length,
    coi: communities.filter((c) => c.type === 'COI').length,
  };
}

// Agenda komunitas untuk kalender Agenda di Beranda Portaverse.
export const communityAgenda = (social) =>
  social.communities.filter((c) => c.agenda).map((c) => ({ id: `com-${c.id}`, date: c.agenda.date, title: `${c.agenda.title} · ${COMMUNITY_TYPES[c.type].short} ${c.name}`, type: 'komunitas' }));
