// Banner Beranda Portaverse (catatan user 2026-12-15): iklan event pembelajaran,
// lomba dari SDM, job bidding, dan pengumuman. Dikelola Superadmin dan Admin Corpu
// Pusat; Admin Corpu Entitas hanya melihat.
// Revisi user 2026-12-15: banner berupa gambar wajib + judul, keterangan,
// penyelenggara, dan masa tayang. Tanpa jenis, tombol, sasaran entitas, tanggal
// acara, batas daftar, dan draft; tampil untuk semua pegawai.
import dayjs from 'dayjs';

export const BANNER_LIMITS = { title: 70, description: 160, organizer: 60, live: 8 };

// Syarat gambar. Ruang banner lebar (±3 : 1); gambar diperkecil ke 1600 × 520 bila lebih besar.
export const BANNER_IMAGE = {
  accept: 'image/png,image/jpeg',
  formats: 'PNG atau JPG',
  maxBytes: 5 * 1024 * 1024,
  minWidth: 1200,
  minHeight: 390,
  width: 1600,
  height: 520,
};

export const BANNER_STATE = {
  LIVE: { label: 'Tayang', color: 'teal' },
  SCHEDULED: { label: 'Terjadwal', color: 'blue' },
  ENDED: { label: 'Berakhir', color: 'dark' },
  INACTIVE: { label: 'Nonaktif', color: 'red' },
};

// Warna dan gambar bawaan untuk banner contoh (data contoh belum punya berkas gambar).
export const SAMPLE_ART = {
  EVENT: { from: '#063A66', to: '#0B5FA5', accent: '#7CC4FA' },
  LOMBA: { from: '#7A2E0E', to: '#DC6803', accent: '#FEC84B' },
  JOB: { from: '#42307D', to: '#7A5AF8', accent: '#D9D6FE' },
  INFO: { from: '#134E48', to: '#0E9384', accent: '#99F6E0' },
};

// Status dihitung dari masa tayang.
export function bannerState(b, today = dayjs().format('YYYY-MM-DD')) {
  if (b.status === 'INACTIVE') return 'INACTIVE';
  if (b.until && b.until < today) return 'ENDED';
  if (b.from && b.from > today) return 'SCHEDULED';
  return 'LIVE';
}

export const formatBytes = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace(/\.0$/, '').replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

const day = (n) => dayjs().add(n, 'day').format('YYYY-MM-DD');
const at = (n) => dayjs().add(n, 'day').format('YYYY-MM-DDT09:00:00');
const admin = { id: 'u-crpu', name: 'Bagus Prasetyo', role: 'Admin Corpu Pusat', org: 'PT Pelabuhan Indonesia (Persero)' };
const sa = { id: 'u-sa', name: 'Arif Nugroho', role: 'Superadmin', org: 'PT Pelabuhan Indonesia (Persero)' };

// Contoh banner; tanggal relatif terhadap hari ini supaya selalu ada yang tayang.
// `sample` = jenis gambar bawaan untuk contoh; banner unggahan memakai `image`.
export function buildBanners() {
  const base = { status: 'PUBLISHED', image: null, views: 0, inactive: null };
  const rows = [
    ['bn-1', 'EVENT', 'Pelindo Learning Festival 2027', 'Tiga hari kelas terbuka, talkshow bersama praktisi, dan pameran kursus untuk seluruh pegawai Pelindo Group.', 'Corporate University', -6, 26, 1840, admin],
    ['bn-2', 'LOMBA', 'Lomba Inovasi Pelabuhan 2027', 'Ajukan ide perbaikan layanan dan operasional pelabuhan. Tim terbaik dibina sampai uji coba di terminal.', 'Divisi Pengembangan SDM', -3, 30, 1205, sa],
    ['bn-3', 'JOB', 'Job bidding: Manajer Operasi Terminal', 'Dibuka untuk pegawai setingkat Asisten Manajer. Kirim lamaran dan dokumen pendukung lewat Portaverse Talent.', 'Divisi Manajemen Talenta', -2, 16, 960, sa],
    ['bn-4', 'EVENT', 'Webinar K3: Belajar dari Kejadian Nyata', 'Sesi daring satu jam bersama tim HSSE. Rekamannya tersedia di kursus Dasar Keselamatan Kerja Pelabuhan.', 'Corporate University', -1, 8, 410, admin],
    ['bn-5', 'INFO', 'Pendaftaran Beasiswa S2 Pelindo 2027', 'Beasiswa magister dalam dan luar negeri untuk pegawai berprestasi. Cek syarat lengkapnya di Portaverse Talent.', 'Divisi Pengembangan SDM', -1, 21, 132, admin],
    ['bn-6', 'LOMBA', 'Lomba Video Budaya AKHLAK', 'Rekam praktik budaya AKHLAK di unit Anda dalam video satu menit. Pemenang diumumkan di Hari Pelabuhan.', 'Divisi Budaya Perusahaan', 5, 45, 0, sa],
    ['bn-7', 'EVENT', 'Bulan K3 Nasional 2026', 'Rangkaian kelas dan kuis keselamatan kerja sepanjang bulan.', 'Corporate University', -60, -15, 3020, admin],
  ];
  return rows.map(([id, sample, title, description, organizer, from, until, views, by], i) => ({
    ...base,
    id,
    order: i + 1,
    sample,
    title,
    description,
    organizer,
    from: day(from),
    until: day(until),
    views,
    createdBy: by,
    createdAt: at(Math.min(from, 0) - 1),
    updatedAt: at(Math.min(from, 0)),
  }));
}
