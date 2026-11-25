// Aturan tiket bantuan: status, SLA jam kerja, dan data contoh. Tanpa impor api/db
// supaya bisa dipakai seed.
import dayjs from 'dayjs';

export const TICKET_CATEGORIES = {
  QUESTION: { label: 'Pertanyaan', desc: 'Cara memakai fitur atau aturan LMS' },
  APP: { label: 'Kendala Aplikasi', desc: 'Error, tombol tidak berfungsi, halaman tidak tampil' },
  DATA: { label: 'Koreksi Data', desc: 'Peserta, kelas, nilai, atau sertifikat yang tidak sesuai' },
};
// Sama dengan pengelompokan menu dan Panduan LMS.
export const TICKET_MODULES = ['Kursus dan belajar', 'Pengajuan dan review', 'Materi dan tes', 'Sertifikat', 'Wallet dan pembayaran', 'Perjalanan dinas', 'Evaluasi Level 3', 'Lainnya'];
export const TICKET_STATUS = {
  SUBMITTED: { label: 'Diajukan', color: 'gray', dot: '#868E96' },
  PROCESS: { label: 'Diproses', color: 'orange', dot: '#F08C00' },
  INFO: { label: 'Butuh Info', color: 'yellow', dot: '#FAB005' },
  DONE: { label: 'Selesai', color: 'teal', dot: '#12B886' },
  VERIFIED: { label: 'Terverifikasi', color: 'green', dot: '#2B8A3E' },
  CANCELLED: { label: 'Dibatalkan', color: 'red', dot: '#E03131' },
};
export const TICKET_TABS = [
  ['backlog', 'Backlog', ['SUBMITTED']],
  ['work', 'Dikerjakan', ['PROCESS', 'INFO']],
  ['done', 'Selesai (admin)', ['DONE']],
  ['verified', 'Terverifikasi (user)', ['VERIFIED']],
  ['closed', 'Ditutup', ['CANCELLED']],
  ['all', 'Semua', Object.keys(TICKET_STATUS)],
];
export const OPEN_STATUS = ['SUBMITTED', 'PROCESS', 'INFO'];
export const PRIORITIES = { HIGH: 'Tinggi', MEDIUM: 'Sedang', LOW: 'Rendah' };
export const DEFAULT_SLA = { HIGH: 1, MEDIUM: 3, LOW: 5 }; // hari kerja
export const VERIFY_DAYS = 3; // hari kerja sebelum terverifikasi otomatis
export const TITLE_LEN = [10, 150];
export const DESC_LEN = [40, 2000];
export const FILE_MAX = 10;
export const FILE_TOTAL = 50 * 1024 * 1024;
export const FILE_ACCEPT = '.jpg,.jpeg,.png,.webp,.heic,.gif,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.csv,.txt,.zip,.mp4,.mov';

// ---- Jam kerja Senin–Jumat 09.00–17.00 ----
// shortcut: hari libur nasional tidak dihitung, tambahkan saat ada sumber kalendernya.
const OPEN = 9;
const CLOSE = 17;
const DAY_MIN = (CLOSE - OPEN) * 60;
const at = (d, h) => d.startOf('day').add(h, 'hour');
const isWork = (d) => d.day() !== 0 && d.day() !== 6;
export function workMinutes(from, to) {
  const a = dayjs(from);
  const b = dayjs(to);
  if (!b.isAfter(a)) return 0;
  let sum = 0;
  for (let d = a.startOf('day'); !d.isAfter(b); d = d.add(1, 'day')) {
    if (!isWork(d)) continue;
    const s = Math.max(at(d, OPEN).valueOf(), a.valueOf());
    const e = Math.min(at(d, CLOSE).valueOf(), b.valueOf());
    if (e > s) sum += (e - s) / 60000;
  }
  return Math.round(sum);
}
export function addWorkMinutes(from, minutes) {
  let d = dayjs(from);
  let rest = minutes;
  for (;;) {
    if (!isWork(d) || d.valueOf() >= at(d, CLOSE).valueOf()) {
      d = at(d.add(1, 'day'), OPEN);
      continue;
    }
    if (d.valueOf() < at(d, OPEN).valueOf()) d = at(d, OPEN);
    const room = at(d, CLOSE).diff(d, 'minute', true);
    if (rest <= room) return d.add(rest, 'minute').format('YYYY-MM-DDTHH:mm:ss');
    rest -= room;
    d = at(d.add(1, 'day'), OPEN);
  }
}
export const workText = (min) => {
  const d = Math.floor(min / DAY_MIN);
  const h = Math.floor((min % DAY_MIN) / 60);
  const m = Math.round(min % 60);
  return [d && `${d} hari`, h && `${h} jam`, !d && m && `${m} menit`].filter(Boolean).join(' ') || '0 menit';
};

// Waktu saat menunggu jawaban pelapor (Butuh Info) tidak dihitung.
export function slaOf(t, sla = DEFAULT_SLA, now = dayjs()) {
  const total = (sla[t.priority || 'MEDIUM'] || DEFAULT_SLA.MEDIUM) * DAY_MIN;
  const due = addWorkMinutes(t.createdAt, total + (t.pausedMinutes || 0));
  const end = t.doneAt || t.closedAt || (t.status === 'INFO' ? t.infoSince : now);
  const used = Math.max(0, workMinutes(t.createdAt, end) - (t.pausedMinutes || 0));
  const left = total - used;
  const open = OPEN_STATUS.includes(t.status);
  return { due, total, used, left, late: left < 0, near: open && left >= 0 && left <= total * 0.25, paused: t.status === 'INFO', pct: Math.min(100, Math.round((used / total) * 100)) };
}

export function ticketProblems(v) {
  const p = {};
  if (!TICKET_CATEGORIES[v.category]) p.category = 'Pilih kategori.';
  if (!TICKET_MODULES.includes(v.module)) p.module = 'Pilih modul.';
  const title = (v.title || '').trim().length;
  if (title < TITLE_LEN[0] || title > TITLE_LEN[1]) p.title = `Judul ${TITLE_LEN[0]} sampai ${TITLE_LEN[1]} karakter.`;
  const desc = (v.desc || '').trim().length;
  if (desc < DESC_LEN[0] || desc > DESC_LEN[1]) p.desc = `Deskripsi ${DESC_LEN[0]} sampai ${DESC_LEN[1]} karakter.`;
  const f = fileProblem(v.files);
  if (f) p.files = f;
  return p;
}
export function fileProblem(files = []) {
  if (files.length > FILE_MAX) return `Maksimal ${FILE_MAX} file.`;
  if (files.reduce((n, f) => n + f.size, 0) > FILE_TOTAL) return 'Total ukuran file maksimal 50 MB.';
  const bad = files.find((f) => !FILE_ACCEPT.split(',').some((x) => f.name.toLowerCase().endsWith(x)));
  return bad ? `Jenis file ${bad.name} tidak didukung.` : '';
}

// Tiket contoh; pelapornya pengguna contoh yang sudah ada.
export function seedTickets(db) {
  if (db.sampleFlags?.tickets) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), tickets: true };
  const P = {
    dewi: { id: 'u-peserta', name: 'Dewi Anggraini', nipp: '118734', title: 'Staf Operasi Terminal', org: 'Regional 2 Tanjung Priok', entityId: 'e0', role: 'peserta' },
    bambang: { id: 'u-atasan', name: 'Bambang Sudarsono', nipp: '104410', title: 'Senior Manajer Manajemen Risiko', org: 'PT Pelabuhan Indonesia (Persero)', entityId: 'e0', role: 'atasan' },
    rina: { id: 'u-vendor', name: 'Rina Kartika', nipp: 'V-0142', title: 'PIC Pelatihan', org: 'PT Mitra Latih Nusantara', entityId: 'e1', role: 'vendor' },
    hendra: { id: 'u-subcon', name: 'Hendra Wijaya', nipp: 'S-0031', title: 'PIC Materi', org: 'CV Mitra Materi Edukasi', entityId: 'e1', role: 'subcon' },
    sari: { id: 'u-entitas', name: 'Sari Indrawati', nipp: '110288', title: 'Admin Corpu Entitas', org: 'PT Pelindo Multi Terminal', entityId: 'e1', role: 'entitas' },
    andi: { id: 'p1', name: 'Andi Saputra', nipp: '115320', title: 'Pegawai', org: 'PT Pelindo Multi Terminal', entityId: 'e1', role: 'peserta' },
  };
  const bagus = { id: 'u-crpu', name: 'Bagus Prasetyo' };
  const sariPic = { id: 'u-entitas', name: 'Sari Indrawati' };
  const mk = (n, reporter, category, module, title, desc, createdAt, rest = {}) => {
    const no = `TKT-2026-${String(n).padStart(6, '0')}`;
    const { steps = [], ...x } = rest;
    return { id: no, no, category, module, title, desc, files: [], reporter, page: '', courseId: null, status: 'SUBMITTED', priority: null, pic: null, createdAt, pausedMinutes: 0, rating: null, log: [{ status: 'SUBMITTED', at: createdAt }], messages: steps.map((m, i) => ({ id: `${no}-${i}`, files: [], ...m })), ...x };
  };
  db.tickets = [
    mk(1, P.dewi, 'QUESTION', 'Sertifikat', 'Kapan sertifikat kelulusan saya terbit', 'Saya sudah menyelesaikan semua materi dan post-test kursus Layanan Pelanggan Kepelabuhanan, tetapi ingin memastikan kapan sertifikat kelulusan terbit.', '2026-11-12T09:15:00', {
      status: 'VERIFIED', priority: 'LOW', pic: bagus, startedAt: '2026-11-12T10:00:00', doneAt: '2026-11-13T09:30:00', verifiedAt: '2026-11-13T11:00:00', rating: 5,
      log: [{ status: 'SUBMITTED', at: '2026-11-12T09:15:00' }, { status: 'PROCESS', at: '2026-11-12T10:00:00' }, { status: 'DONE', at: '2026-11-13T09:30:00' }, { status: 'VERIFIED', at: '2026-11-13T11:00:00' }],
      steps: [{ kind: 'admin', by: bagus.name, at: '2026-11-13T09:30:00', text: 'Sertifikat terbit otomatis setelah semua syarat kelas terpenuhi. Lihat di Perkembangan Saya, tab Sertifikat.' }],
    }),
    mk(2, P.rina, 'APP', 'Pengajuan dan review', 'Tombol kirim pengajuan tidak bisa diklik', 'Saat mengajukan kelas baru, tombol kirim tidak bisa diklik padahal semua isian sudah terisi. Seharusnya pengajuan bisa dikirim ke Admin Corpu.', '2026-11-16T10:20:00', {
      status: 'DONE', priority: 'HIGH', pic: sariPic, startedAt: '2026-11-16T11:00:00', doneAt: '2026-11-25T14:00:00',
      log: [{ status: 'SUBMITTED', at: '2026-11-16T10:20:00' }, { status: 'PROCESS', at: '2026-11-16T11:00:00' }, { status: 'DONE', at: '2026-11-25T14:00:00' }],
      steps: [{ kind: 'note', by: sariPic.name, at: '2026-11-16T11:05:00', text: 'Masa berlaku Vendor perlu dicek di Master Vendor.' }, { kind: 'admin', by: sariPic.name, at: '2026-11-25T14:00:00', text: 'Pengajuan sudah bisa dikirim. Mohon dicoba kembali dan konfirmasi.' }],
    }),
    mk(3, P.hendra, 'QUESTION', 'Materi dan tes', 'Apakah materi masih bisa diubah setelah dikirim', 'Materi kelas sudah saya kirim ke Vendor, tetapi ada satu dokumen yang perlu diganti. Apakah materi masih bisa diubah setelah dikirim?', '2026-11-20T10:27:00', { status: 'INFO', priority: 'MEDIUM', pic: sariPic, startedAt: '2026-11-23T09:10:00', infoSince: '2026-11-23T13:00:00',
      log: [{ status: 'SUBMITTED', at: '2026-11-20T10:27:00' }, { status: 'PROCESS', at: '2026-11-23T09:10:00' }, { status: 'INFO', at: '2026-11-23T13:00:00' }],
      steps: [{ kind: 'admin', by: sariPic.name, at: '2026-11-23T13:00:00', text: 'Mohon sebutkan nama kelas dan chapter yang perlu diganti.' }],
    }),
    mk(4, P.andi, 'DATA', 'Kursus dan belajar', 'Kursus yang sudah selesai belum tercatat', 'Saya sudah menyelesaikan kelas, tetapi di riwayat kursus statusnya masih sedang berlangsung. Seharusnya statusnya selesai.', '2026-11-20T15:40:00', {}),
    mk(5, P.bambang, 'QUESTION', 'Perjalanan dinas', 'Bawahan sekota tetap muncul di daftar izin', 'Ada bawahan yang kota kantornya sama dengan kota kelas tetapi tetap meminta izin perjalanan dinas. Apakah datanya perlu dibetulkan?', '2026-11-24T09:05:00', { status: 'PROCESS', priority: 'MEDIUM', pic: bagus, startedAt: '2026-11-24T13:00:00',
      log: [{ status: 'SUBMITTED', at: '2026-11-24T09:05:00' }, { status: 'PROCESS', at: '2026-11-24T13:00:00' }] }),
    mk(6, P.dewi, 'DATA', 'Wallet dan pembayaran', 'Permintaan top up masih menunggu persetujuan', 'Permintaan top up saya pada 15 November masih berstatus menunggu Admin Corpu. Mohon dibantu pengecekannya karena pendaftaran kelas segera ditutup.', '2026-11-25T10:10:00', {}),
    mk(7, P.sari, 'QUESTION', 'Evaluasi Level 3', 'Cara melihat atasan yang belum mengisi penilaian', 'Saya perlu daftar atasan di entitas saya yang belum mengisi Evaluasi Level 3 untuk diingatkan. Di mana daftar tersebut bisa diunduh?', '2026-11-25T14:30:00', {}),
    mk(8, P.rina, 'QUESTION', 'Lainnya', 'Pertanyaan ganda dengan tiket sebelumnya', 'Tiket ini sama dengan tiket sebelumnya mengenai tombol kirim pengajuan, mohon diabaikan saja. Terima kasih banyak.', '2026-11-17T09:00:00', { status: 'CANCELLED', pic: sariPic, closedAt: '2026-11-17T10:00:00', cancelReason: 'Sama dengan TKT-2026-000002.', log: [{ status: 'SUBMITTED', at: '2026-11-17T09:00:00' }, { status: 'CANCELLED', at: '2026-11-17T10:00:00' }], steps: [{ kind: 'system', by: sariPic.name, at: '2026-11-17T10:00:00', text: 'Tiket dibatalkan: Sama dengan TKT-2026-000002.' }] }),
  ];
  db.counters = { ...(db.counters || {}), ticket: 8 };
  return true;
}
