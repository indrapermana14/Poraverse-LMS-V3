// Tutorial singkat per peran (2026-12-02). Setiap topik berisi langkah yang
// membuka halaman terkait dan menyorot bagian layar.
// Langkah: { path, target, title, body }
// - path: string, atau fungsi (ctx) => string | null. null = langkah dilewati
//   karena datanya tidak ada (mis. belum ada kelas yang diikuti).
// - target: { text } teks persis, { prefix } awal teks, { placeholder },
//   atau { sel } selector CSS. Tanpa target / tidak ketemu: kartu di tengah.
// - body: **teks** dicetak tebal.

const userEnrollments = ({ db, user }) => (db.enrollments || []).filter((e) => e.userId === user.id);

// Kursus berbayar Individual Wallet yang terbuka dan belum diikuti pengguna.
function buyCoursePath(ctx) {
  const { db } = ctx;
  const owned = new Set(userEnrollments(ctx).map((e) => e.courseId));
  const course = (db.courses || []).find(
    (c) =>
      c.status === 'PUBLISHED' &&
      !c.archived &&
      !owned.has(c.id) &&
      (db.classes || []).some((k) => k.courseId === c.id && !k.archived && k.isPublic !== false && !['CW', 'GW'].includes(k.paymentMethod) && Number(k.price) > 0),
  );
  const fallback = (db.courses || []).find((c) => c.status === 'PUBLISHED' && !c.archived);
  return course || fallback ? `/belajar/kursus/${(course || fallback).id}` : null;
}

function classroomPath(ctx) {
  const e = userEnrollments(ctx).find((x) => x.status === 'ONGOING' && (ctx.db.classes || []).find((k) => k.id === x.classId)?.chapters?.length);
  return e ? `/belajar/kelas/${e.id}` : null;
}

function materialPath({ db, user }) {
  const k = (db.classes || []).find((x) => x.subconId === user.subconId && ['IN_PROGRESS', 'NOT_STARTED'].includes(x.contentStatus));
  return k ? `/subcon/materi/${k.id}` : null;
}

// ---------- Peserta dan Atasan ----------
const BUY = {
  id: 'beli',
  title: 'Membeli kursus',
  desc: 'Mencari kursus, memilih batch, dan membayar dengan wallet.',
  steps: [
    { path: '/belajar', target: { placeholder: 'Cari kursus, topik, atau penyelenggara' }, title: 'Cari kursus', body: 'Ketik nama kursus, topik, atau penyelenggara, lalu tekan **Cari**.' },
    { path: '/belajar', target: { text: 'Kursus dan kelas pilihan' }, title: 'Atau pilih dari beranda', body: 'Kursus pilihan, wajib untuk jabatan Anda, dan yang populer tampil di beranda. Klik kartunya untuk membuka detail.' },
    { path: buyCoursePath, target: { text: 'Pilih batch' }, title: 'Pilih batch', body: 'Pilih jadwal kelas yang cocok. Tanggal, cara belajar, harga, dan sisa kursi terlihat di sini.' },
    { path: buyCoursePath, target: { text: 'Bayar dengan' }, title: 'Cara bayar', body: 'Kursus berbayar memakai **Individual Wallet** Anda. Kelas yang dibayar perusahaan (Corporate/Group Wallet) tidak memotong saldo Anda.' },
    { path: buyCoursePath, target: { text: 'Daftar dan bayar' }, title: 'Daftar dan bayar', body: 'Klik untuk mendaftar. Ringkasan harga muncul dulu sebelum saldo dipotong. Beberapa kelas perlu persetujuan Admin atau izin atasan.' },
    { path: '/belajar/perkembangan', target: { text: 'Individual Wallet' }, title: 'Saldo dan top up', body: 'Cek saldo wallet di sini. Bila kurang, ajukan **Minta top up** ke Admin Corpu.' },
  ],
};

const CONTINUE = {
  id: 'lanjut',
  title: 'Melanjutkan kursus',
  desc: 'Kembali ke kursus yang sedang diikuti dan menyelesaikannya.',
  steps: [
    { path: '/belajar', target: { text: 'Lanjutkan belajar' }, title: 'Kursus yang sedang diikuti', body: 'Kursus yang belum selesai tampil paling atas di beranda. Klik **Lanjutkan** untuk kembali ke materi terakhir.' },
    { path: classroomPath, target: { prefix: 'Progres ' }, title: 'Progres Anda', body: 'Jumlah langkah yang sudah selesai: pre-test, chapter, post-test, penilaian kelas, sampai sertifikat.' },
    { path: classroomPath, target: { text: 'Pre-test', sel: 'button, a' }, title: 'Urutan belajar', body: 'Kerjakan berurutan dari atas. Langkah berikutnya terbuka setelah langkah sebelumnya selesai.' },
    { path: classroomPath, target: { text: 'Tandai selesai', sel: 'button' }, title: 'Tandai selesai', body: 'Setelah mempelajari chapter, klik **Tandai selesai**. Jam belajar (LH) Anda bertambah otomatis.' },
    { path: '/belajar/perkembangan', target: { text: 'Riwayat kursus' }, title: 'Semua kursus Anda', body: 'Semua kursus ada di Riwayat kursus, termasuk yang menunggu persetujuan. Saring per status dan klik **Lanjutkan**.' },
  ],
};

const GROWTH = {
  id: 'kembang',
  title: 'Pengembangan diri',
  desc: 'Jam belajar, hal yang perlu perhatian, jabatan, kompetensi, dan sertifikat.',
  steps: [
    { path: '/belajar/perkembangan', target: { text: 'Jam belajar tahun ini' }, title: 'Jam belajar', body: 'Total Learning Hours tahun ini dari kursus dan sertifikat. Klik kartunya untuk rincian per bulan.' },
    { path: '/belajar/perkembangan', target: { text: 'Perlu perhatian' }, title: 'Perlu perhatian', body: 'Kursus wajib, sertifikat yang segera berakhir, pendaftaran, dan wallet yang perlu Anda tindak lanjuti.' },
    { path: '/belajar/perkembangan', target: { text: 'Jabatan', sel: '[role=tab], button' }, title: 'Jabatan', body: 'Lihat jabatan Anda sekarang, jabatan berikutnya, dan kursus yang mendukung.' },
    { path: '/belajar/perkembangan', target: { text: 'Kompetensi', sel: '[role=tab], button' }, title: 'Kompetensi', body: 'Lihat kompetensi Anda dan kursus yang disarankan untuk meningkatkannya.' },
    { path: '/belajar/perkembangan', target: { text: 'Sertifikat', sel: '[role=tab], button' }, title: 'Sertifikat', body: 'Semua sertifikat Anda. Unduh, atau unggah sertifikat dari luar LMS untuk diverifikasi Admin.' },
  ],
};

const TEAM = {
  id: 'tim',
  title: 'Tim Saya',
  desc: 'Menilai bawahan, menyetujui SPPD dan permintaan role.',
  steps: [
    { path: '/tim', target: { prefix: 'Evaluasi Level 3', sel: '[role=tab]' }, title: 'Evaluasi Level 3', body: 'Penilaian untuk bawahan yang sudah menyelesaikan kelas, pada periode yang ditentukan pembuat kelas.' },
    { path: '/tim', target: { text: 'Nilai', sel: 'button' }, title: 'Isi penilaian', body: 'Klik **Nilai** untuk membuka form. Jawaban tersimpan otomatis sampai Anda kirim.' },
    { path: '/tim', target: { prefix: 'SPPD', sel: '[role=tab]' }, title: 'SPPD', body: 'Izin perjalanan dinas bawahan untuk kelas tatap muka di luar kota. Setujui atau tolak di sini.' },
    { path: '/tim', target: { prefix: 'Permintaan role', sel: '[role=tab]' }, title: 'Permintaan role', body: 'Permintaan akses peran dari bawahan yang menunggu persetujuan Anda.' },
    { path: '/tim', target: { prefix: 'Bawahan', sel: '[role=tab]' }, title: 'Bawahan', body: 'Daftar bawahan beserta kursus dan perkembangannya.' },
  ],
};

// ---------- Admin Corpu Pusat dan Entitas ----------
const ADMIN_CREATE = {
  id: 'buat',
  title: 'Pembuatan kursus',
  desc: 'Membuat kursus sendiri dan mengelola kursus yang terbit.',
  steps: [
    { path: '/crpu/buat', target: { text: 'Buat kursus' }, title: 'Buat kursus', body: 'Admin bisa membuat kursus sendiri tanpa menunggu pengajuan Vendor.' },
    { path: '/crpu/buat', target: { text: 'Tentang kursus' }, title: 'Empat tahap', body: '**Tentang kursus**, **Kelas dan jadwal**, **Materi**, lalu **Periksa dan terbitkan**. Draft tersimpan otomatis.' },
    { path: '/crpu/buat', target: { text: 'Perlu diketahui' }, title: 'Perlu diketahui', body: 'Bila penyelenggaranya Vendor, kursus dikirim sebagai permintaan ke Vendor dan Vendor boleh melengkapinya.' },
    { path: '/crpu/buat', target: { text: 'Mulai mengisi', sel: 'button' }, title: 'Mulai mengisi', body: 'Klik untuk mulai. Anda bisa berhenti kapan saja dan melanjutkan dari draft.' },
    { path: '/crpu/kursus', target: { prefix: 'Terbit (' }, title: 'Semua Kursus', body: 'Kursus yang sudah terbit dikelola di **Semua Kursus**: ubah, tambah kelas, lihat peserta, atau arsipkan.' },
  ],
};

const ADMIN_APPROVAL = {
  id: 'approval',
  title: 'Persetujuan',
  desc: 'Review pengajuan Vendor, pendaftaran peserta, sertifikat, dan top up.',
  steps: [
    { path: '/crpu', target: { text: 'Perlu tindakan' }, title: 'Perlu tindakan', body: 'Semua yang menunggu Anda: review pengajuan, pendaftaran peserta, top up, dan pembayaran wallet. Klik kartunya untuk membuka.' },
    { path: '/crpu/review', target: { prefix: 'Menunggu review', sel: '[role=tab]' }, title: 'Antrean Review', body: 'Pengajuan kursus dan kelas dari Vendor yang menunggu review Anda.' },
    { path: '/crpu/review', target: { text: 'Review', sel: 'button, a' }, title: 'Review pengajuan', body: 'Buka pengajuan, beri catatan per bagian, lalu **Setujui dan terbitkan** atau minta revisi ke Vendor.' },
    { path: '/crpu/persetujuan', target: { text: 'Pendaftaran menunggu persetujuan' }, title: 'Pendaftaran peserta', body: 'Pegawai di luar target kelas yang ingin ikut. Kelas Corporate Wallet diputuskan Admin Corpu Pusat.' },
    { path: '/crpu/persetujuan', target: { text: 'Sertifikat luar LMS' }, title: 'Sertifikat luar LMS', body: 'Sertifikat unggahan pegawai. Klik **Periksa**, sesuaikan Learning Hour bila perlu, lalu setujui atau tolak.' },
    { path: '/crpu/persetujuan', target: { text: 'Permintaan top up wallet' }, title: 'Top up wallet', body: 'Permintaan tambah saldo Individual Wallet dari peserta.' },
  ],
};

const reportSteps = (root, withWallet) => [
  { path: root, target: { text: 'Periode kelas' }, title: 'Dashboard', body: 'Atur periode, entitas, dan kursus untuk melihat angka utama dan perbandingannya dengan periode sebelumnya.' },
  { path: `${root}/laporan`, target: { text: 'Pegawai', sel: '[role=tab]' }, title: 'Laporan', body: `Laporan per pegawai, sertifikasi, kursus dan kelas${withWallet ? ', wallet' : ''}, dan rekap entitas.` },
  { path: `${root}/laporan`, target: { prefix: 'Kolom (', sel: 'button' }, title: 'Pilih kolom', body: 'Tampilkan atau sembunyikan kolom sesuai kebutuhan.' },
  { path: `${root}/laporan`, target: { text: 'Unduh', sel: 'button' }, title: 'Unduh Excel', body: 'Unduh laporan sesuai filter dan kolom yang dipilih.' },
  { path: `${root}/sertifikat`, target: { text: 'Analitik sertifikat' }, title: 'Analitik sertifikat', body: 'Grafik sertifikat per tahun kadaluarsa, entitas, organisasi, dan jabatan. Klik batang grafik untuk melihat daftarnya.' },
];

const ADMIN_REPORT = { id: 'laporan', title: 'Laporan', desc: 'Dashboard LMS, laporan, dan analitik sertifikat.', steps: reportSteps('/crpu', true) };

// ---------- Vendor ----------
const VENDOR_SUBMIT = {
  id: 'ajukan',
  title: 'Pengajuan kursus',
  desc: 'Mengajukan kursus atau kelas baru dan memantau statusnya.',
  steps: [
    { path: '/vendor/ajukan/kursus', target: { text: 'Ajukan kursus baru' }, title: 'Ajukan kursus baru', body: 'Kursus baru diajukan ke Admin Corpu untuk direview dan diterbitkan.' },
    { path: '/vendor/ajukan/kursus', target: { text: 'Tentang kursus' }, title: 'Empat tahap', body: '**Tentang kursus**, **Kelas dan jadwal**, **Materi**, lalu **Periksa dan kirim**. Draft tersimpan otomatis.' },
    { path: '/vendor/ajukan/kursus', target: { text: 'Yang perlu disiapkan' }, title: 'Siapkan datanya', body: 'Siapkan data ini dulu supaya pengisian cepat.' },
    { path: '/vendor/ajukan/kursus', target: { text: 'Mulai mengisi', sel: 'button' }, title: 'Mulai mengisi', body: 'Klik untuk mulai, atau lanjutkan draft yang ada di bawahnya.' },
    { path: '/vendor/kursus', target: { text: 'Ajukan kelas baru', sel: 'button' }, title: 'Kelas baru', body: 'Kelas baru untuk kursus yang sudah terbit diajukan dari **Kursus Saya**. Isian kelas terakhir disalin, cukup ubah yang berbeda.' },
    { path: '/vendor/pengajuan', target: { prefix: 'Semua', sel: '[role=tab]' }, title: 'Pantau status', body: 'Semua pengajuan dan tahapnya: draft, menunggu review, perlu revisi, terbit, atau ditolak.' },
  ],
};

const VENDOR_RECEIVE = {
  id: 'terima',
  title: 'Menerima kursus',
  desc: 'Menanggapi permintaan kursus dari Admin Corpu.',
  steps: [
    { path: '/vendor/tugas', target: { prefix: 'Permintaan kursus perlu tindakan' }, title: 'Permintaan masuk', body: 'Permintaan kursus dari Admin Corpu (dan usulan dari Subcon Anda) masuk ke **Tugas Saya**.' },
    { path: '/vendor/tugas', target: { text: 'Lanjutkan pengajuan', sel: 'button, a' }, title: 'Terima dan lengkapi', body: 'Terima dengan melengkapi pengajuan yang sudah terisi dari permintaan, atau tolak dengan alasan.' },
    { path: '/vendor/pengajuan', target: { text: 'Permintaan dari Admin Corpu' }, title: 'Status permintaan', body: 'Permintaan yang sedang berjalan juga terlihat di **Pengajuan Saya**, lengkap dengan tahapnya.' },
  ],
};

const VENDOR_APPROVAL = {
  id: 'approval',
  title: 'Persetujuan',
  desc: 'Mengonfirmasi materi Subcon dan memperbaiki pengajuan yang direvisi.',
  steps: [
    { path: '/vendor/tugas', target: { prefix: 'Materi Subcon perlu dikonfirmasi' }, title: 'Materi dari Subcon', body: 'Materi yang dikirim Subcon menunggu konfirmasi Anda.' },
    { path: '/vendor/tugas', target: { text: 'Periksa', sel: 'button, a' }, title: 'Periksa materi', body: 'Periksa chapter dan tes, ubah langsung bila perlu, lalu konfirmasi atau kembalikan ke Subcon.' },
    { path: '/vendor/pengajuan', target: { prefix: 'Perlu tindakan', sel: '[role=tab]' }, title: 'Perlu tindakan', body: 'Pengajuan yang dikembalikan Admin Corpu untuk revisi, dan draft yang belum dikirim.' },
    { path: '/vendor/pengajuan', target: { text: 'Perbaiki', sel: 'button, a' }, title: 'Perbaiki dan kirim ulang', body: 'Perbaiki sesuai catatan Admin per bagian, lalu kirim ulang.' },
  ],
};

const VENDOR_REPORT = { id: 'laporan', title: 'Laporan', desc: 'Dashboard, laporan kelas Anda, dan analitik sertifikat.', steps: reportSteps('/vendor', false) };

// ---------- Subcon ----------
const SUBCON_MATERIAL = {
  id: 'materi',
  title: 'Mengisi materi',
  desc: 'Menyusun chapter, pre-test, dan post-test lalu mengirim ke Vendor.',
  steps: [
    { path: '/subcon', target: { prefix: 'Perlu dikerjakan', sel: '[role=tab]' }, title: 'Tugas materi', body: 'Kelas yang materinya ditugaskan Vendor kepada Anda.' },
    { path: materialPath, target: { text: 'Kerangka kelas' }, title: 'Kerangka kelas', body: 'Susun pre-test, chapter, dan post-test berurutan. Tanda di setiap bagian menunjukkan yang belum lengkap.' },
    { path: materialPath, target: { text: 'Tambah chapter', sel: 'button' }, title: 'Tambah chapter', body: 'Chapter bisa berupa video, artikel, dokumen, tautan, atau kuis.' },
    { path: materialPath, target: { text: 'Salin dari kelas lain', sel: 'button' }, title: 'Salin dari kelas lain', body: 'Pakai ulang materi dari kelas lain supaya tidak menyusun dari awal.' },
    { path: materialPath, target: { text: 'Kirim ke Vendor', sel: 'button' }, title: 'Kirim ke Vendor', body: 'Setelah lengkap, kirim ke Vendor untuk dikonfirmasi. Materi terkunci selama ditinjau.' },
  ],
};

const SUBCON_CLASS = {
  id: 'kelas',
  title: 'Mengajukan kelas',
  desc: 'Menambah kelas portofolio yang bisa dipilih Vendor untuk pengajuan.',
  steps: [
    { path: '/subcon/portofolio?tab=kelas', target: { prefix: 'Kelas Portofolio', sel: '[role=tab]' }, title: 'Kelas portofolio', body: 'Kelas yang Anda tawarkan ke Vendor: nama, gambar, deskripsi, tujuan, dan harga Subcon.' },
    { path: '/subcon/portofolio?tab=kelas', target: { text: 'Tambah kelas', sel: 'button' }, title: 'Tambah kelas', body: 'Klik untuk menambah kelas. Vendor memilihnya di langkah **Kelas dan jadwal** saat mengajukan kursus.' },
  ],
};

const SUBCON_COURSE = {
  id: 'kursus',
  title: 'Mengajukan kursus',
  desc: 'Mengusulkan kursus baru ke Vendor induk.',
  steps: [
    { path: '/subcon/portofolio?tab=usulan', target: { prefix: 'Usulan Kursus', sel: '[role=tab]' }, title: 'Usulan kursus', body: 'Usulan kursus dikirim ke Vendor induk Anda. Statusnya terlihat di sini.' },
    { path: '/subcon/portofolio?tab=usulan', target: { text: 'Ajukan kursus baru', sel: 'button' }, title: 'Ajukan kursus baru', body: 'Isi usulan lalu kirim. Bila diterima, Vendor membuat pengajuan dan Anda otomatis menjadi penyusun materinya.' },
  ],
};

const SUBCON_PORTFOLIO = {
  id: 'portofolio',
  title: 'Portofolio',
  desc: 'Kursus terbit, kelas portofolio, dan usulan Anda.',
  steps: [
    { path: '/subcon/portofolio', target: { text: 'Portofolio' }, title: 'Portofolio', body: 'Ringkasan karya Anda: kursus terbit, kelas portofolio, dan usulan berjalan.' },
    { path: '/subcon/portofolio', target: { prefix: 'Kursus Saya', sel: '[role=tab]' }, title: 'Kursus Saya', body: 'Kursus terbit yang materinya Anda susun otomatis masuk portofolio.' },
    { path: '/subcon/portofolio', target: { prefix: 'Kelas Portofolio', sel: '[role=tab]' }, title: 'Kelas portofolio', body: 'Kelas yang Anda tawarkan ke Vendor.' },
    { path: '/subcon/portofolio', target: { prefix: 'Usulan Kursus', sel: '[role=tab]' }, title: 'Usulan kursus', body: 'Usulan kursus ke Vendor induk beserta statusnya.' },
  ],
};

export const TOURS_BY_ROLE = {
  peserta: [BUY, CONTINUE, GROWTH],
  atasan: [BUY, CONTINUE, GROWTH, TEAM],
  crpu: [ADMIN_CREATE, ADMIN_APPROVAL, ADMIN_REPORT],
  entitas: [ADMIN_CREATE, ADMIN_APPROVAL, ADMIN_REPORT],
  vendor: [VENDOR_SUBMIT, VENDOR_RECEIVE, VENDOR_APPROVAL, VENDOR_REPORT],
  subcon: [SUBCON_MATERIAL, SUBCON_CLASS, SUBCON_COURSE, SUBCON_PORTFOLIO],
};

// Langkah siap jalan: path dihitung dari data, langkah tanpa data dilewati.
export function resolveTour(tour, ctx) {
  return tour.steps
    .map((s) => ({ ...s, path: typeof s.path === 'function' ? s.path(ctx) : s.path }))
    .filter((s) => s.path !== null);
}

// Topik Panduan → tutorial yang dijalankan saat "Coba langsung di aplikasi" diklik.
// Topik tanpa pasangan membuka daftar tutorial ('pilih').
const GUIDE_TOURS = {
  'p-beranda': 'beli', 'p-daftar': 'beli', 'p-wallet': 'beli', 'p-belajar': 'lanjut', 'p-sertifikat': 'kembang',
  'v-mulai': 'laporan', 'v-kursus': 'ajukan', 'v-kelas': 'ajukan', 'v-permintaan': 'terima', 'v-status': 'approval', 'v-materi': 'approval', 'v-laporan': 'laporan',
  's-tugas': 'materi', 's-materi': 'materi', 's-portofolio': 'portofolio',
  'a-mulai': 'approval', 'a-review': 'approval', 'a-setuju': 'approval', 'a-tugas': 'approval', 'a-buat': 'buat', 'a-vendor': 'buat', 'a-kelas': 'buat', 'a-kursus': 'buat', 'a-laporan': 'laporan',
  't-nilai': 'tim', 't-sppd': 'tim', 't-bawahan': 'tim',
};
export const guideTourFor = (topicId) => GUIDE_TOURS[topicId] || 'pilih';

// Tambahkan ?tutorial=<id> ke alamat halaman aplikasi.
export const withTutorial = (path, topicId) => {
  const [base, hash = ''] = String(path).split('#');
  return `${base}${base.includes('?') ? '&' : '?'}tutorial=${guideTourFor(topicId)}${hash ? `#${hash}` : ''}`;
};
