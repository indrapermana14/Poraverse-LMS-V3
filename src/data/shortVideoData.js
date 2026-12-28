// Video singkat di Beranda peserta (catatan user 2026-12-09, jawaban BPO):
// menggantikan baris "Belajar singkat". Admin Corpu, Vendor, dan peserta bisa
// mengirim. Video Admin langsung tayang; video peserta dan Vendor disetujui Admin Corpu
// lebih dulu (keputusan user 2026-12-28). Berkas tidak pernah dihapus:
// video hanya dinonaktifkan Admin atau berakhir sendiri saat masa tayangnya habis.
// Keputusan: docs/decisions/2026-12-09-video-singkat.md dan 2026-12-28-jawaban-mom-23-desember.md.
import dayjs from 'dayjs';

export const VIDEO_KINDS = {
  REVIEW: { label: 'Ulasan peserta', color: 'teal' },
  CLASS_INFO: { label: 'Info kelas', color: 'blue' },
  ANNOUNCEMENT: { label: 'Pengumuman', color: 'orange' },
  OTHER: { label: 'Lainnya', color: 'gray' },
};
export const VIDEO_SOURCES = { ADMIN: 'Admin Corpu', VENDOR: 'Vendor', PESERTA: 'Peserta' };
// Batas diperiksa di browser sebelum berkas dikirim, supaya berkas yang tidak
// memenuhi syarat tidak pernah sampai ke server.
// seconds dan bytes = batas video yang diunggah; sourceBytes = batas berkas asli sebelum dikompres di browser.
export const VIDEO_LIMITS = { seconds: 60, bytes: 50 * 1024 * 1024, sourceBytes: 1024 * 1024 * 1024, learnerMonths: 6, pinned: 3, title: 80, caption: 200 };
export const VIDEO_ACCEPT = 'video/mp4,video/webm,video/quicktime';
// Di produk nyata video diolah ke beberapa kualitas setelah diunggah; prototype
// hanya menirukan jedanya.
export const PROCESS_SECONDS = 6;

export const VIDEO_STATE = {
  PENDING: { label: 'Menunggu persetujuan', color: 'yellow', hint: 'Menunggu persetujuan Admin Corpu' },
  REJECTED: { label: 'Ditolak', color: 'red', hint: 'Ditolak Admin Corpu, bisa diperbaiki dan dikirim ulang' },
  DRAFT: { label: 'Draft', color: 'gray', hint: 'Belum diterbitkan' },
  PROCESSING: { label: 'Sedang diproses', color: 'yellow', hint: 'Video sedang diolah, sebentar lagi tayang' },
  SCHEDULED: { label: 'Terjadwal', color: 'blue', hint: 'Menunggu tanggal mulai tayang' },
  LIVE: { label: 'Tayang', color: 'teal', hint: 'Tampil di Beranda peserta' },
  ENDED: { label: 'Berakhir', color: 'gray', hint: 'Masa tayang habis' },
  INACTIVE: { label: 'Nonaktif', color: 'red', hint: 'Dinonaktifkan Admin Corpu' },
};

// Judul, keterangan, atau berkas video Vendor yang sudah terbit diganti: perlu disetujui lagi.
export const needsReapproval = (row, data) =>
  row?.source === 'VENDOR' && row.status === 'PUBLISHED' && ((data.title || '').trim() !== row.title || (data.caption || '').trim() !== row.caption || (!!data.file && data.file.id !== row.file?.id));

// Tanggal terakhir tayang. Video peserta: 6 bulan sejak disetujui; lainnya memakai
// tanggal berakhir yang diisi pengunggah (boleh kosong = tanpa akhir).
export function videoEnd(v) {
  if (v.source === 'PESERTA') return v.publishedAt ? dayjs(v.publishedAt).add(VIDEO_LIMITS.learnerMonths, 'month').format('YYYY-MM-DD') : null;
  return v.until || null;
}

export function videoState(v, now = dayjs()) {
  if (v.status === 'INACTIVE') return 'INACTIVE';
  if (v.status === 'PENDING' || v.status === 'REJECTED') return v.status;
  if (v.status !== 'PUBLISHED') return 'DRAFT';
  const today = now.format('YYYY-MM-DD');
  const end = videoEnd(v);
  if (end && end < today) return 'ENDED';
  if (v.readyAt && dayjs(v.readyAt).isAfter(now)) return 'PROCESSING';
  if (v.from && v.from > today) return 'SCHEDULED';
  return 'LIVE';
}

// Data tersimpan sebelum moderasi mendapat contoh video menunggu dan ditolak sekali.
export function seedVideoModeration(db) {
  if (db.sampleFlags?.videoModerationV1) return false;
  db.sampleFlags = { ...(db.sampleFlags || {}), videoModerationV1: true };
  const have = new Set(db.shortVideos.map((v) => v.id));
  db.shortVideos.push(...buildShortVideos().filter((v) => ['PENDING', 'REJECTED'].includes(v.status) && !have.has(v.id)));
  return true;
}

// Contoh video (data karangan prototype, tanpa berkas): pemutar menampilkan
// sampul bergerak sebagai pengganti video.
export function buildShortVideos() {
  const ago = (n, unit = 'day') => dayjs().subtract(n, unit);
  const at = (d) => d.format('YYYY-MM-DDTHH:mm:ss');
  const day = (d) => d.format('YYYY-MM-DD');
  const admin = (entityId, id, name, title, org) => ({ source: 'ADMIN', ownerEntityId: entityId, vendorId: null, createdBy: { id, name, role: title, org } });
  const pusat = admin('e0', 'u-crpu', 'Bagus Prasetyo', 'Admin Corpu Pusat', 'PT Pelabuhan Indonesia (Persero)');
  const spmt = admin('e1', 'u-entitas', 'Sari Indrawati', 'Admin Corpu Entitas', 'PT Pelindo Multi Terminal');
  const vendor = { source: 'VENDOR', ownerEntityId: 'e1', vendorId: 'v1', createdBy: { id: 'u-vendor', name: 'Rina Kartika', role: 'Vendor', org: 'PMLI' } };
  const peserta = (id, name, org, entityId, rumpun) => ({ source: 'PESERTA', kind: 'REVIEW', ownerEntityId: entityId, vendorId: null, createdBy: { id, name, role: 'Peserta', org }, audience: { entityIds: [entityId], rumpun: [rumpun] } });
  const everyone = { entityIds: [], rumpun: [] };
  const row = (id, base, data, published, stats = [0, 0, 0]) => ({
    id,
    caption: '',
    courseId: null,
    classId: null,
    audience: everyone,
    cover: 0,
    poster: null,
    file: null,
    sample: true,
    seconds: 45,
    pinned: false,
    from: published ? day(published) : null,
    until: null,
    status: published ? 'PUBLISHED' : 'DRAFT',
    publishedAt: published ? at(published) : null,
    readyAt: published ? at(published) : null,
    createdAt: at(published || ago(1)),
    updatedAt: at(published || ago(1)),
    consent: true,
    inactive: null,
    views: stats[0],
    completes: stats[1],
    courseClicks: stats[2],
    submittedAt: null,
    rejections: [],
    ...base,
    ...data,
  });
  return [
    row('sv1', pusat, { kind: 'ANNOUNCEMENT', title: 'Cara mendaftar kelas dengan Individual Wallet', caption: 'Tiga langkah: pilih kelas, cek saldo, lalu daftar. Tanpa menunggu persetujuan.', cover: 1, seconds: 48, pinned: true }, ago(12), [412, 301, 0]),
    row('sv2', pusat, { kind: 'CLASS_INFO', title: 'Sekilas Dasar Keselamatan Kerja Pelabuhan', caption: 'Apa saja yang dipelajari, dan mengapa kursus ini wajib untuk petugas lapangan.', courseId: 'c6', classId: 'k7', cover: 2, seconds: 55 }, ago(9), [287, 190, 64]),
    row('sv3', vendor, { kind: 'CLASS_INFO', title: 'Praktik di kelas Operasional Terminal Peti Kemas', caption: 'Cuplikan sesi simulasi bongkar muat bersama trainer.', courseId: 'c19', classId: 'k20', audience: { entityIds: [], rumpun: ['Operasi Terminal'] }, cover: 3, seconds: 57 }, ago(6), [164, 97, 41]),
    row('sv4', peserta('p3', 'Rizky Pratama', 'Regional 2 Tanjung Priok', 'e0', 'Operasi Terminal'), { title: 'Ulasan: Layanan Pelanggan Kepelabuhanan', caption: 'Materi keluhan pengguna jasa langsung saya pakai di loket.', courseId: 'c66', classId: 'k67', cover: 4, seconds: 40 }, ago(2, 'month'), [98, 71, 22]),
    row('sv5', peserta('d4', 'Sinta Maharani', 'Kantor Pusat', 'e0', 'Teknologi Informasi dan ICT'), { title: 'Ulasan: Analisis Data untuk Pengambilan Keputusan', caption: 'Latihan dashboardnya membantu saya menyusun laporan bulanan.', courseId: 'c55', classId: 'k56', cover: 5, seconds: 52 }, ago(20), [37, 25, 9]),
    row('sv6', spmt, { kind: 'ANNOUNCEMENT', title: 'Jadwal pelatihan SPMT triwulan I 2027', caption: 'Daftar kelas yang dibuka untuk pegawai SPMT dan anak perusahaannya.', audience: { entityIds: ['e1'], rumpun: [] }, cover: 6, seconds: 35, until: day(dayjs().add(3, 'month')) }, ago(4), [58, 40, 0]),
    row('sv7', peserta('u-peserta', 'Dewi Anggraini', 'Regional 2 Tanjung Priok', 'e0', 'Operasi Terminal'), { title: 'Ulasan saya: Penanganan Keluhan Pengguna Jasa', caption: 'Contoh kasusnya dekat dengan pekerjaan sehari-hari di terminal.', courseId: 'c-h-keluhan', classId: 'k-h-keluhan', cover: 7, seconds: 44 }, ago(7, 'month'), [120, 88, 15]),
    row('sv8', vendor, { kind: 'OTHER', title: 'Di balik layar pembuatan materi K3', caption: 'Proses pengambilan gambar di area pelabuhan.', cover: 0, seconds: 50, status: 'INACTIVE', inactive: { at: at(ago(3)), by: 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)', reason: 'Memperlihatkan area terbatas tanpa izin pengelola terminal.' } }, ago(15), [43, 12, 0]),
    row('sv9', pusat, { kind: 'ANNOUNCEMENT', title: 'Pembukaan pendaftaran kelas Corporate Foundation 2027', caption: 'Draft: menunggu jadwal kelas final.', cover: 1, seconds: 30 }, null),
    row('sv10', peserta('p-fajar', 'Fajar Nugroho', 'Regional 2 Tanjung Priok', 'e0', 'Operasi Terminal'), { title: 'Ulasan: Dasar Keselamatan Kerja Pelabuhan', caption: 'Simulasi APD-nya jelas dan mudah diikuti.', courseId: 'c6', classId: 'k7', cover: 2, seconds: 38 }, ago(5), [76, 59, 18]),
    row('sv11', pusat, { kind: 'CLASS_INFO', title: 'Cerita dari kelas Kepemimpinan Lini Pertama', caption: 'Peserta batch sebelumnya berbagi pengalaman memimpin regu.', courseId: 'c43', classId: 'k44', cover: 3, seconds: 58 }, ago(3), [133, 84, 37]),
    // Contoh moderasi (keputusan user 2026-12-28).
    row('sv12', peserta('u-peserta', 'Dewi Anggraini', 'Regional 2 Tanjung Priok', 'e0', 'Operasi Terminal'), { title: 'Ulasan: Layanan Pelanggan Kepelabuhanan', caption: 'Cara menjawab keluhan di loket jadi lebih tenang dan runtut.', courseId: 'c66', classId: 'k67', cover: 5, seconds: 48, status: 'PENDING', submittedAt: at(ago(1)) }, null),
    row('sv13', vendor, { kind: 'CLASS_INFO', title: 'Mengenal trainer kelas Operasional Terminal', caption: 'Perkenalan singkat trainer dan cara belajar di kelas ini.', courseId: 'c19', classId: 'k20', cover: 6, seconds: 53, from: day(ago(2)), status: 'PENDING', submittedAt: at(ago(2)) }, null),
    row('sv14', peserta('u-peserta', 'Dewi Anggraini', 'Regional 2 Tanjung Priok', 'e0', 'Operasi Terminal'), { title: 'Ulasan: Dasar Administrasi Bongkar Muat', caption: 'Ringkasan materi dokumen bongkar muat.', courseId: 'c-h-bongkar', classId: 'k-h-bongkar', cover: 1, seconds: 36, status: 'REJECTED', submittedAt: at(ago(6)), rejections: [{ at: at(ago(4)), by: 'Admin Corpu Pusat · PT Pelabuhan Indonesia (Persero)', reason: 'Layar komputer yang terlihat memuat data muatan pelanggan. Rekam ulang tanpa menampilkan data itu.' }] }, null),
  ];
}
