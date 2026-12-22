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
      (db.classes || []).some((k) => k.courseId === c.id && !k.archived && k.isPublic !== false && !['CW', 'GW', 'EW'].includes(k.paymentMethod) && Number(k.price) > 0),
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

// Kursus terbit yang punya peserta, untuk tur kelas berjalan Admin. Admin Entitas
// diarahkan ke kursus entitasnya bila ada; bila tidak, langkah dilewati.
function adminCoursePath(tab) {
  return ({ db, user }) => {
    const live = (db.courses || []).filter((c) => c.status === 'PUBLISHED' && !c.archived && (db.enrollments || []).some((e) => e.courseId === c.id));
    const pick = user?.role === 'entitas' ? live.find((c) => c.entityId === user.entityId) : live.find((c) => c.id === 'c6') || live[0];
    return pick ? `/crpu/kursus/${pick.id}?tab=${tab}` : null;
  };
}
// Atur pengingat hanya untuk Admin Corpu Pusat dan Superadmin.
const pusatOnly = (path) => ({ user }) => (user?.role === 'entitas' ? null : path);

// ---------- Peserta dan Atasan ----------
const BUY = {
  id: 'beli',
  title: 'Membeli kursus',
  desc: 'Mencari kursus, memilih batch, dan membayar dengan wallet.',
  steps: [
    { path: '/belajar', target: { text: 'Jelajah per rumpun jabatan' }, title: 'Pilih dari beranda', body: 'Pilih rumpun jabatan untuk melihat semua kursusnya, atau klik kartu kursus di baris kursus baru dan populer untuk membuka detail.' },
    { path: buyCoursePath, target: { text: 'Pilih batch' }, title: 'Pilih batch', body: 'Pilih jadwal kelas yang cocok. Tanggal, cara belajar, harga, dan sisa kursi terlihat di sini.' },
    { path: buyCoursePath, target: { text: 'Bayar dengan' }, title: 'Cara bayar', body: 'Kursus berbayar memakai **Individual Wallet** Anda. Kelas yang dibayar perusahaan (Corporate, Group, atau Entitas Wallet) tidak memotong saldo Anda.' },
    { path: buyCoursePath, target: { text: 'Daftar dan bayar' }, title: 'Daftar dan bayar', body: 'Klik untuk mendaftar. Ringkasan harga muncul dulu sebelum saldo dipotong. Beberapa kelas perlu persetujuan Admin atau izin atasan. Berubah pikiran? Sebelum kelas mulai, klik **Batalkan pendaftaran** di halaman ini; saldo Individual Wallet kembali penuh.' },
    { path: buyCoursePath, target: { text: 'Ulasan peserta' }, title: 'Ulasan peserta', body: 'Baca pengalaman peserta yang sudah menyelesaikan kelas. Urutkan **Terbaru** atau **Terlama**, atau klik baris bintang untuk menyaring.' },
    { path: buyCoursePath, target: { text: 'Forum kursus' }, title: 'Forum kursus', body: 'Tanya jawab peserta semua batch dengan penyelenggara. Bisa dibaca sebelum mendaftar; menulis setelah Anda terdaftar dan kelas berjalan.' },
    { path: '/belajar/perkembangan', target: { text: 'Individual Wallet' }, title: 'Saldo dan top up', body: 'Cek saldo wallet di sini. Bila kurang, ajukan **Minta top up**. Disetujui DH/GH atau atasan Anda, lalu Admin Corpu.' },
  ],
};

const CONTINUE = {
  id: 'lanjut',
  title: 'Melanjutkan kursus',
  desc: 'Kembali ke kursus yang sedang diikuti dan menyelesaikannya.',
  steps: [
    { path: '/belajar', target: { text: 'Lanjutkan belajar' }, title: 'Kursus yang sedang diikuti', body: 'Kursus yang belum selesai tampil paling atas di beranda. Klik **Lanjutkan** untuk kembali ke materi terakhir. Kelas bertanda **Belum dimulai** baru bisa dibuka pada tanggal mulainya; klik kartunya untuk melihat detail kursus.' },
    { path: classroomPath, target: { prefix: 'Progres ' }, title: 'Progres Anda', body: 'Jumlah langkah yang sudah selesai: pre-test, chapter, post-test, penilaian kelas, sampai sertifikat.' },
    { path: classroomPath, target: { text: 'Pre-test', sel: 'button, a' }, title: 'Urutan belajar', body: 'Kerjakan berurutan dari atas. Langkah berikutnya terbuka setelah langkah sebelumnya selesai.' },
    { path: classroomPath, target: { text: 'Tandai selesai', sel: 'button' }, title: 'Tandai selesai', body: 'Setelah mempelajari chapter, klik **Tandai selesai**. Jam belajar (LH) Anda bertambah otomatis.' },
    { path: classroomPath, target: { text: 'Forum chapter' }, title: 'Forum chapter dan kelas', body: 'Ada yang belum jelas? Tulis di **Forum chapter** untuk materi ini, atau **Forum kelas** untuk semua peserta kelas Anda. Penyelenggara ikut menjawab dan Anda diberi tahu bila dibalas.' },
    { path: classroomPath, target: { text: 'Post-test', sel: 'button, a' }, title: 'Menunggu penilaian', body: 'Tes yang berisi soal essay atau unggah file berstatus **Menunggu penilaian** setelah dikirim. Nilai akhir keluar setelah dinilai Vendor atau Admin Corpu, dan Anda diberi tahu.' },
    { path: '/belajar/perkembangan', target: { text: 'Riwayat kursus' }, title: 'Semua kursus Anda', body: 'Semua kursus ada di Riwayat kursus, termasuk yang menunggu persetujuan. Saring per status dan klik **Lanjutkan**.' },
  ],
};

const GROWTH = {
  id: 'kembang',
  title: 'Pengembangan diri',
  desc: 'Jam belajar, hal yang perlu perhatian, kursus mandatori, fundamental, rekomendasi, general, dan sertifikat.',
  steps: [
    { path: '/belajar/perkembangan', target: { text: 'Jam belajar tahun ini' }, title: 'Jam belajar', body: 'Total Learning Hours tahun ini dari kursus dan sertifikat. Klik kartunya untuk rincian per bulan.' },
    { path: '/belajar/perkembangan', target: { text: 'Perlu perhatian' }, title: 'Perlu perhatian', body: 'Kursus mandatori, sertifikat yang segera berakhir, pendaftaran, dan wallet yang perlu Anda tindak lanjuti.' },
    { path: '/belajar/perkembangan', target: { text: 'Mandatori', sel: '[role=tab], button' }, title: 'Mandatori', body: 'Kursus sesuai rumpun dan fungsi jabatan Anda, PICA, dan kursus yang ditugaskan kepada Anda.' },
    { path: '/belajar/perkembangan', target: { text: 'Fundamental', sel: '[role=tab], button' }, title: 'Fundamental', body: 'Pelatihan dasar untuk seluruh pekerja yang ditetapkan Admin Corpu.' },
    { path: '/belajar/perkembangan', target: { text: 'Rekomendasi', sel: '[role=tab], button' }, title: 'Rekomendasi', body: 'Kursus sesuai aspirasi karier Anda (IPD) dan kursus satu rumpun dengan fungsi berbeda.' },
    { path: '/belajar/perkembangan', target: { text: 'Sertifikat', sel: '[role=tab], button' }, title: 'Sertifikat', body: 'Riwayat kursus beserta sertifikatnya, termasuk sertifikat dari luar Portaverse.' },
    { path: '/belajar/perkembangan?tab=sertifikat', target: { text: 'Tambah sertifikat', sel: 'button' }, title: 'Klaim Learning Hour', body: 'Ikut kursus di luar Portaverse? Klik **Tambah sertifikat**, pilih **Klaim Learning Hour**, isi data kursus, sertifikat, dan menit LH. LH bertambah setelah disetujui Admin Corpu.' },
  ],
};

const TEAM = {
  id: 'tim',
  title: 'Tim Saya',
  desc: 'Menilai bawahan dan melihat perkembangan mereka.',
  steps: [
    { path: '/tim', target: { prefix: 'Dashboard', sel: '[role=tab]' }, title: 'Dashboard tim', body: 'Ringkasan perkembangan bawahan: nilai Evaluasi Level 3, kursus yang diikuti, jam belajar, dan hal yang perlu perhatian.' },
    { path: '/tim?tab=evaluasi', target: { prefix: 'Evaluasi Level 3', sel: '[role=tab]' }, title: 'Evaluasi Level 3', body: 'Penilaian untuk bawahan yang sudah menyelesaikan kelas, pada periode yang ditentukan pembuat kelas.' },
    { path: '/tim?tab=evaluasi', target: { text: 'Nilai', sel: 'button' }, title: 'Isi penilaian', body: 'Klik **Nilai** untuk membuka form. Jawaban tersimpan otomatis sampai Anda kirim.' },
    { path: '/tim?tab=evaluasi', target: { prefix: 'Bawahan', sel: '[role=tab]' }, title: 'Bawahan', body: 'Daftar bawahan beserta kursus dan perkembangannya.' },
    { path: '/tim', target: { text: 'Group Wallet' }, title: 'Group Wallet', body: 'Bila Anda admin atau approver Group Wallet, kartu ini menampilkan saldo, **dana ditahan**, **dana tersedia**, dan riwayat transaksi. Hanya untuk dilihat.' },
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
    { path: '/crpu/kursus', target: { sel: 'input[aria-label="Status kursus"]' }, title: 'Semua Kursus', body: 'Semua kursus dan kelas, termasuk yang masih pengajuan, ada di **Semua Kursus**: lihat ringkasannya, tambah kelas, lihat peserta, freeze sementara, atau arsipkan.' },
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
    { path: '/crpu/persetujuan', target: { text: 'Klaim Learning Hour dan sertifikat' }, title: 'Klaim Learning Hour', body: 'Kursus di luar Portaverse dan sertifikat dari pegawai. Klik **Periksa**, tentukan Learning Hour, kompetensi, tipe, dan sumber pelatihan, lalu **Setujui dan tambahkan LH** atau tolak dengan catatan.' },
    { path: '/crpu/persetujuan', target: { text: 'Penolakan kursus wajib' }, title: 'Penolakan kursus wajib', body: 'Peserta menolak kelas Individual Wallet yang wajib untuknya, sebelum kelas mulai. **Setujui**: pendaftaran batal dan saldo kembali penuh. **Tolak**: tulis alasan; peserta tetap terdaftar.' },
    { path: '/crpu/persetujuan', target: { text: 'Permintaan top up wallet' }, title: 'Top up wallet', body: 'Permintaan tambah saldo Individual Wallet dari peserta. Tombol keputusan muncul setelah DH/GH atau atasan peserta menyetujui.' },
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

const ADMIN_RUN = {
  id: 'berjalan',
  title: 'Kelas berjalan',
  desc: 'Peserta dan absensi, penilaian tes essay, forum, kalender, dan pengingat.',
  steps: [
    { path: adminCoursePath('peserta'), target: { text: 'Daftar peserta' }, title: 'Peserta kelas', body: 'Di tab **Peserta** detail kursus, pilih kelas lalu lihat status dan progres pesertanya. **Keluarkan** atau **Pindahkan** peserta dari baris tabel; alasan wajib saat mengeluarkan. Kelas Individual Wallet: pembayaran peserta yang dikeluarkan kembali penuh.' },
    { path: adminCoursePath('peserta'), target: { text: 'Tambah peserta', sel: 'button' }, title: 'Tambah peserta', body: 'Untuk kelas Corporate, Group, atau Entitas Wallet. Cari pegawai lalu centang. Kelas Individual Wallet diikuti lewat pendaftaran sendiri.' },
    { path: adminCoursePath('peserta'), target: { text: 'Absensi' }, title: 'Absensi', body: 'Isi Hadir atau Tidak hadir per chapter untuk peserta dan trainer. Chapter yang sudah diselesaikan peserta otomatis dihitung Hadir.' },
    { path: '/crpu/penilaian', target: { prefix: 'Perlu dinilai (', sel: '[role=tab], button' }, title: 'Penilaian Tes', body: 'Jawaban essay dan unggah file yang menunggu nilai. Soal pilihan sudah dinilai otomatis.' },
    { path: '/crpu/penilaian', target: { text: 'Nilai', sel: 'button' }, title: 'Beri nilai', body: 'Isi poin tiap jawaban, pilih **Trainer penilai**, lalu **Simpan nilai**. Peserta langsung diberi tahu nilainya.' },
    { path: adminCoursePath('forum'), target: { text: 'Forum', sel: 'button, [role=tab]' }, title: 'Forum kursus dan kelas', body: 'Jawab pertanyaan peserta sebagai Penyelenggara. Tulisan yang tidak pantas bisa **Sembunyikan** dengan alasan.' },
    { path: '/crpu/kalender', target: { text: 'Hari ini', sel: 'button' }, title: 'Kalender Pembelajaran', body: 'Jadwal kelas, tutup pendaftaran, tenggat Evaluasi Level 3, dan kontrak Vendor berakhir. Klik tanggal untuk rinciannya.' },
    { path: pusatOnly('/crpu/kalender'), target: { text: 'Atur pengingat', sel: 'button' }, title: 'Atur pengingat', body: 'Ubah berapa hari sebelumnya pengingat otomatis dikirim, matikan, atau kembalikan ke bawaan. Hanya Admin Corpu Pusat dan Superadmin.' },
  ],
};

const ADMIN_PARTNER = {
  id: 'mitra',
  title: 'Profil dan evaluasi mitra',
  desc: 'Membuka profil Vendor atau Subcon dan memberi evaluasi bulanan.',
  steps: [
    { path: '/crpu/vendor', target: { text: 'Tambah Vendor', sel: 'button' }, title: 'Daftar Vendor', body: 'Klik nama Vendor di tabel untuk membuka profilnya. Subcon dibuka dari menu Subcon dengan cara yang sama.' },
    { path: '/crpu/vendor', target: { placeholder: 'Semua periode' }, title: 'Saring menurut periode', body: 'Pilih rentang tanggal untuk menampilkan mitra yang masa berlakunya mencakup periode itu. Kolom **Aksi** di ujung kanan tabel berisi **Detail**, **Ubah data**, dan **Ubah status**; Vendor atau Subcon yang masa berlakunya habis diaktifkan kembali dari **Ubah status** dengan mengisi tanggal berakhir yang baru.' },
    { path: pusatOnly('/crpu/vendor/v1'), target: { text: 'Beri evaluasi', sel: 'button' }, title: 'Beri evaluasi', body: 'Satu evaluasi per bulan: 11 pertanyaan dalam 4 bagian (SLA, pelaporan, komunikasi, dokumen penagihan). Mitra diberi tahu hasilnya.' },
    { path: pusatOnly('/crpu/vendor/v1'), target: { prefix: 'Evaluasi', sel: '[role=tab]' }, title: 'Riwayat evaluasi', body: 'Rata-rata per bagian dan riwayat evaluasi per bulan. Klik **Ubah** untuk memperbarui evaluasi bulan itu.' },
  ],
};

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
    { path: '/vendor/tugas', target: { prefix: 'Permintaan kursus perlu tindakan' }, title: 'Permintaan masuk', body: 'Permintaan kursus dari Admin Corpu dan pengajuan dari Subcon Anda masuk ke **Tugas Saya**.' },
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

const VENDOR_RUN = {
  id: 'berjalan',
  title: 'Kelas berjalan',
  desc: 'Peserta dan absensi, penilaian tes essay, dan kalender.',
  steps: [
    { path: '/vendor/kursus', target: { text: 'Peserta dan absensi', sel: 'button' }, title: 'Peserta dan absensi', body: 'Buka daftar peserta kelas: tambah peserta kelas Corporate, Group, atau Entitas Wallet, keluarkan atau pindahkan peserta, dan isi absensi per chapter.' },
    { path: '/vendor/penilaian', target: { prefix: 'Perlu dinilai (', sel: '[role=tab], button' }, title: 'Penilaian Tes', body: 'Jawaban essay dan unggah file dari kelas Anda yang menunggu nilai. Soal pilihan sudah dinilai otomatis.' },
    { path: '/vendor/penilaian', target: { text: 'Nilai', sel: 'button' }, title: 'Beri nilai', body: 'Isi poin tiap jawaban, pilih **Trainer penilai**, lalu **Simpan nilai**. Nilai masih bisa diubah dari tab Sudah dinilai.' },
    { path: '/vendor/kalender', target: { text: 'Hari ini', sel: 'button' }, title: 'Kalender', body: 'Jadwal kelas Anda, tutup pendaftaran, tenggat Evaluasi Level 3, dan tanggal kontrak Anda berakhir. Klik tanggal untuk rinciannya.' },
  ],
};

const VENDOR_PROFILE = {
  id: 'profil',
  title: 'Profil dan evaluasi',
  desc: 'Mengisi profil Vendor, membaca evaluasi Admin Corpu, dan mengevaluasi Subcon.',
  steps: [
    { path: '/vendor/profil', target: { text: 'Ubah profil', sel: 'button' }, title: 'Profil Vendor', body: 'Lengkapi logo, sampul, tentang, alamat, situs web, rumpun jabatan, dan bidang. Profil ini dilihat Admin Corpu.' },
    { path: '/vendor/profil', target: { prefix: 'Galeri', sel: '[role=tab]' }, title: 'Galeri dan dokumen', body: 'Tambahkan foto kegiatan (maksimal 24) dan dokumen pendukung (maksimal 10 berkas, 10 MB).' },
    { path: '/vendor/profil', target: { prefix: 'Evaluasi', sel: '[role=tab]' }, title: 'Evaluasi dari Admin Corpu', body: 'Evaluasi bulanan Admin Corpu, rata-rata per bagian, dan jawaban per pertanyaan.' },
    { path: '/vendor/subcon/s1', target: { text: 'Beri evaluasi', sel: 'button' }, title: 'Evaluasi Subcon', body: 'Buka Subcon Saya, klik nama Subcon, lalu **Beri evaluasi**. Satu evaluasi per bulan.' },
  ],
};

// ---------- Subcon ----------
const SUBCON_MATERIAL = {
  id: 'materi',
  title: 'Mengisi materi',
  desc: 'Menyusun chapter, pre-test, dan post-test lalu mengirim ke Vendor.',
  steps: [
    { path: '/subcon', target: { prefix: 'Perlu dikerjakan', sel: '[role=tab]' }, title: 'Tugas materi', body: 'Kelas yang materinya ditugaskan Vendor kepada Anda.' },
    { path: materialPath, target: { text: 'Kerangka kelas' }, title: 'Kerangka kelas', body: 'Susun pre-test, chapter, dan post-test berurutan. Tanda di setiap bagian menunjukkan yang belum lengkap.' },
    { path: materialPath, target: { text: 'Tambah chapter', sel: 'button' }, title: 'Tambah chapter', body: 'Chapter bisa berupa video, artikel, dokumen, tautan, atau kuis.' },
    { path: materialPath, target: { text: 'Impor chapter dari berkas', sel: 'button' }, title: 'Impor dari berkas', body: 'Banyak chapter sekaligus: unduh templat, isi di Excel, simpan sebagai CSV UTF-8, lalu pilih berkasnya. Soal tes juga bisa diimpor lewat **Impor soal dari berkas**.' },
    { path: materialPath, target: { text: 'Salin dari kelas lain', sel: 'button' }, title: 'Salin dari kelas lain', body: 'Pakai ulang materi dari kelas lain supaya tidak menyusun dari awal. Satu chapter bisa juga **Duplikat** atau **Salin ke kelas lain** dari chapter itu.' },
    { path: materialPath, target: { text: 'Kirim ke Vendor', sel: 'button' }, title: 'Kirim ke Vendor', body: 'Setelah lengkap, kirim ke Vendor untuk dikonfirmasi. Materi terkunci selama ditinjau.' },
  ],
};

const SUBCON_CLASS = {
  id: 'kelas',
  title: 'Mengajukan kelas',
  desc: 'Mengajukan kelas baru untuk kursus terbit milik Anda.',
  steps: [
    { path: '/subcon/portofolio?tab=kursus', target: { text: 'Ajukan kelas baru', sel: 'button' }, title: 'Ajukan kelas baru', body: 'Klik di kursus terbit Anda. Data kursus diwariskan; cukup isi kelasnya lalu ajukan ke Vendor.' },
  ],
};

const SUBCON_COURSE = {
  id: 'kursus',
  title: 'Mengajukan kursus',
  desc: 'Mengajukan kursus baru beserta kelasnya ke Vendor induk.',
  steps: [
    { path: '/subcon/portofolio?tab=pengajuan', target: { prefix: 'Pengajuan', sel: '[role=tab]' }, title: 'Pengajuan', body: 'Semua pengajuan Anda: tahap sekarang, menunggu siapa, dan langkah berikutnya.' },
    { path: '/subcon/portofolio?tab=pengajuan', target: { text: 'Ajukan kursus baru', sel: 'button' }, title: 'Ajukan kursus baru', body: 'Isi data kursus dan minimal satu kelas. Draft tersimpan otomatis. Setelah diajukan, Vendor memproses lalu Admin Corpu mereview.' },
  ],
};

const SUBCON_PORTFOLIO = {
  id: 'portofolio',
  title: 'Portofolio',
  desc: 'Kursus terbit dan pengajuan Anda.',
  steps: [
    { path: '/subcon/portofolio', target: { text: 'Portofolio' }, title: 'Portofolio', body: 'Ringkasan karya Anda: kursus terbit dan pengajuan berjalan.' },
    { path: '/subcon/portofolio', target: { prefix: 'Kursus terbit', sel: '[role=tab]' }, title: 'Kursus terbit', body: 'Kursus terbit yang materinya Anda susun otomatis masuk portofolio.' },
    { path: '/subcon/portofolio', target: { prefix: 'Pengajuan', sel: '[role=tab]' }, title: 'Pengajuan', body: 'Pengajuan kursus baru dan kelas baru ke Vendor induk beserta statusnya.' },
  ],
};

const SUBCON_DASHBOARD = {
  id: 'dashboard',
  title: 'Dashboard dan profil',
  desc: 'Pemasukan, pengajuan, rincian kelas, dan profil Subcon.',
  steps: [
    { path: '/subcon/dashboard', target: { text: 'Unduh data', sel: 'button' }, title: 'Dashboard Subcon', body: 'Pemasukan dari kelas yang materinya Anda susun, per bulan, metode pembayaran, metode kelas, dan kursus. Atur tahun dan rentang bulan di atas.' },
    { path: '/subcon/dashboard', target: { text: 'Lihat semua di Portofolio' }, title: 'Kursus diajukan', body: 'Pengajuan Anda, statusnya, dan **siapa yang sedang ditunggu**.' },
    { path: '/subcon/profil', target: { text: 'Ubah profil', sel: 'button' }, title: 'Profil Subcon', body: 'Lengkapi profil, kontak, galeri, dan dokumen. Evaluasi bulanan dari Vendor induk atau Admin Corpu ada di tab **Evaluasi**.' },
  ],
};

// ---------- Trainer ----------
const TRAINER_CLASSES = {
  id: 'mengajar',
  title: 'Kelas yang Anda ajar',
  desc: 'Jadwal mengajar, materi, peserta, dan forum kelas.',
  steps: [
    { path: '/trainer', target: { text: 'Mengajar per tahun' }, title: 'Analitik mengajar', body: 'Jam, kelas, dan peserta Anda tiap tahun. **Klik satu tahun** untuk melihat rincian bulannya.' },
    { path: '/trainer', target: { prefix: 'Kelas berjalan dan akan datang' }, title: 'Kelas terdekat', body: 'Kelas yang sedang berjalan dan akan datang. Anda diberi tahu lewat lonceng setiap ditugaskan atau jadwalnya berubah.' },
    { path: '/trainer/jadwal', target: { prefix: 'Semua (', sel: 'button' }, title: 'Jadwal Mengajar', body: 'Cari atau saring kelas menurut kategori, periode, dan statusnya, lalu klik kelasnya untuk membuka **materi**, **daftar peserta**, dan **Forum** tempat berdiskusi.' },
  ],
};
const TRAINER_PROFILE = {
  id: 'profil',
  title: 'Ulasan dan profil',
  desc: 'Komentar peserta dan data diri Anda.',
  steps: [
    { path: '/trainer/ulasan', target: { text: 'Komentar peserta' }, title: 'Ulasan peserta', body: 'Nilai dan komentar peserta, tanpa nama.' },
    { path: '/trainer/profil', target: { text: 'Edit Profile', sel: 'button' }, title: 'Profil Saya', body: 'Ubah foto, nomor telepon, dan **Tentang**. Langsung tersimpan.' },
    { path: '/trainer/profil', target: { text: 'Keahlian dan Lama Mengajar' }, title: 'Keahlian Anda', body: 'Jam mengajar dihitung otomatis dari kelas yang sudah selesai. Klik **Ubah keahlian** untuk menambah atau mengganti; berlaku setelah disetujui Admin Corpu Pusat.' },
  ],
};

// ---------- Kursus Qubisa ----------
const myQubisaCourse = ({ db, user }) =>
  (db.courses || []).find((c) => c.source === 'QUBISA' && c.status === 'PUBLISHED' && !c.archived && (user.vendorId ? c.organizerType === 'vendor' && c.vendorId === user.vendorId : user.role !== 'entitas' || c.entityId === user.entityId));
// Draft yang sudah ada saja; tutorial tidak membuat draft baru.
const qubisaDraftPath = (step) => ({ db, user }) => {
  const d = (db.qubisa?.drafts || []).find((x) => ['DRAFT', 'REVISION'].includes(x.status) && (user.vendorId ? x.vendorId === user.vendorId : x.createdBy === 'admin' && (user.role !== 'entitas' || x.entityId === user.entityId)));
  return d ? `${user.vendorId ? '/vendor' : '/crpu'}/qubisa/draft/${d.id}?langkah=${step}` : null;
};
const qubisaCoursePath = (tab) => (ctx) => {
  const c = myQubisaCourse(ctx);
  return c ? `${ctx.user.vendorId ? '/vendor/qubisa/kursus' : '/crpu/kursus'}/${c.id}?tab=${tab}` : null;
};
const manageQubisa = (root, pick, send, after) => ({
  id: 'qubisa',
  title: 'Kursus Qubisa',
  desc: 'Memilih kursus dari Katalog Qubisa, mengatur kelas, dan memantau pesertanya.',
  steps: [
    { path: `${root}/qubisa`, target: { text: 'Katalog Qubisa', sel: 'a, button, h1, h2, .mantine-Title-root, .mantine-Text-root' }, title: 'Menu Katalog Qubisa', body: 'Kursus Qubisa diambil dari menu ini, tidak dibuat dari nol.' },
    { path: `${root}/qubisa`, target: { text: 'Perbarui sekarang', sel: 'button' }, title: 'Sinkronkan katalog', body: 'Katalog diperbarui otomatis tiap hari. Klik **Perbarui sekarang** bila ingin data terbaru saat ini juga.' },
    { path: `${root}/qubisa`, target: { prefix: 'Baru', sel: '[role=tab], button' }, title: 'Saring menurut status', body: '**Baru** berisi kursus yang belum dipilih siapa pun. **Ada perubahan** berisi kursus terbit yang datanya diubah Qubisa.' },
    { path: `${root}/qubisa`, target: { text: pick, sel: 'button' }, title: pick, body: `Klik tombol ini di kartu kursus. Isiannya tiga langkah: tentang kursus, kelas dan jadwal, lalu periksa. Data dari Qubisa sudah terisi; lengkapi rumpun jabatan, pembayaran, dan sertifikatnya. Lalu klik **${send}**.` },
    { path: qubisaDraftPath(2), target: { text: 'Kelas yang dibuka' }, title: 'Atur kelas', body: 'Ini draft yang sudah ada. Centang **Buka** di kelas yang dibuka untuk pegawai, lalu lengkapi isiannya. Isian abu-abu dari Qubisa. Tersimpan otomatis.' },
    { path: qubisaDraftPath(3), target: { text: send, sel: 'button' }, title: send, body: after },
    { path: qubisaCoursePath('kelas'), target: { text: 'Ubah', sel: 'button' }, title: 'Ubah kelas terbit', body: 'Di tab **Kelas**, ubah jadwal, kuota, dan harga peserta. Peserta diberi tahu bila jadwal berubah.' },
    { path: qubisaCoursePath('peserta'), target: { text: 'Sertifikat dari Qubisa' }, title: 'Peserta dan sertifikat', body: 'Sertifikat dan jam belajar masuk otomatis dari Qubisa. Bila tidak masuk, pakai **Unggah manual** di baris pesertanya.' },
    { path: `${root}/qubisa`, target: { text: pick, sel: 'button' }, title: 'Sekarang coba sendiri', body: `Klik **Selesai**, lalu klik **${pick}** di kursus yang Anda inginkan.` },
  ],
});
const ADMIN_QUBISA = manageQubisa('/crpu', 'Pilih dan terbitkan', 'Terbitkan', 'Kursus langsung terbit tanpa review. Tombol ini menolak bila masih ada isian wajib yang kosong; klik **Lengkapi** untuk membukanya.');
const VENDOR_QUBISA = manageQubisa('/vendor', 'Pilih dan ajukan', 'Ajukan ke Corpu', 'Admin Corpu mereview, lalu menyetujui, meminta revisi, atau menolak. Anda diberi tahu hasilnya.');

const qubisaCatalogCourse = ({ db }) => {
  const c = (db.courses || []).find((x) => x.source === 'QUBISA' && x.status === 'PUBLISHED' && !x.archived && !x.frozen);
  return c ? `/belajar/kursus/${c.id}` : null;
};
const qubisaClassPath = ({ db, user }) => {
  const e = (db.enrollments || []).find((x) => x.userId === user.id && x.status === 'ONGOING' && (db.courses || []).find((c) => c.id === x.courseId)?.source === 'QUBISA');
  return e ? `/belajar/kelas/${e.id}` : null;
};
const LEARN_QUBISA = {
  id: 'qubisa',
  title: 'Kursus Qubisa',
  desc: 'Mendaftar di sini, belajar di situs Qubisa.',
  steps: [
    { path: qubisaCatalogCourse, target: { text: 'Dibuat oleh Qubisa', area: false }, title: 'Kenali labelnya', body: 'Kursus berlabel **Dibuat oleh Qubisa** didaftar dan dibayar di sini seperti kursus lain, tetapi dipelajari di situs Qubisa.' },
    { path: qubisaCatalogCourse, target: { text: 'Pilih batch' }, title: 'Pilih batch lalu daftar', body: 'Pilih jadwal yang cocok, lalu daftar. Anda otomatis didaftarkan ke Qubisa.' },
    { path: qubisaClassPath, target: { text: 'Belajar di Qubisa', sel: 'button' }, title: 'Belajar di Qubisa', body: 'Membuka situs Qubisa. Kerjakan materi dan tesnya di sana sampai selesai.' },
    { path: qubisaClassPath, target: { text: 'Sertifikat dan learning hour diterima' }, title: 'Sertifikat masuk otomatis', body: 'Setelah Anda selesai di Qubisa, sertifikat dan jam belajar masuk ke **Sertifikat Saya**.' },
  ],
};

export const TOURS_BY_ROLE = {
  peserta: [BUY, CONTINUE, GROWTH, LEARN_QUBISA],
  atasan: [BUY, CONTINUE, GROWTH, TEAM, LEARN_QUBISA],
  crpu: [ADMIN_CREATE, ADMIN_QUBISA, ADMIN_APPROVAL, ADMIN_RUN, ADMIN_PARTNER, ADMIN_REPORT],
  entitas: [ADMIN_CREATE, ADMIN_QUBISA, ADMIN_APPROVAL, ADMIN_RUN, ADMIN_REPORT],
  vendor: [VENDOR_SUBMIT, VENDOR_QUBISA, VENDOR_RECEIVE, VENDOR_APPROVAL, VENDOR_RUN, VENDOR_PROFILE, VENDOR_REPORT],
  subcon: [SUBCON_MATERIAL, SUBCON_CLASS, SUBCON_COURSE, SUBCON_PORTFOLIO, SUBCON_DASHBOARD],
  trainer: [TRAINER_CLASSES, TRAINER_PROFILE],
};

// Langkah siap jalan: path dihitung dari data, langkah tanpa data dilewati.
export function resolveTour(tour, ctx) {
  return tour.steps
    .map((s) => ({ ...s, path: typeof s.path === 'function' ? s.path(ctx) : s.path }))
    .filter((s) => s.path !== null);
}

// Topik Panduan yang punya tutorial khusus. Topik lain memakai langkah dari
// artikelnya sendiri (guideTour.js).
export const GUIDE_TOURS = {
  'p-daftar': 'beli', 'p-belajar': 'lanjut', 'p-qubisa': 'qubisa',
  'v-kursus': 'ajukan', 'v-peserta': 'berjalan', 'v-profil': 'profil', 'v-laporan': 'laporan', 'v-qubisa': 'qubisa',
  's-tugas': 'materi', 's-materi': 'materi', 's-portofolio': 'portofolio', 's-dashboard': 'dashboard',
  'a-buat': 'buat', 'a-vendor': 'buat', 'a-peserta': 'berjalan', 'a-laporan': 'laporan', 'a-qubisa': 'qubisa',
  't-nilai': 'tim',
  'r-mulai': 'mengajar', 'r-kelas': 'mengajar', 'r-forum': 'mengajar', 'r-ulasan': 'profil', 'r-profil': 'profil',
  // Admin saja; Vendor tidak punya tutorial 'buat', jadi memakai langkah artikelnya.
  'f-kursus': 'buat', 'f-kelas': 'buat',
};

// Alamat aplikasi untuk "Coba langsung": tutorial topik itu, sebagai peran pembacanya.
export const withTutorial = (path, topicId, role) => {
  const [base, hash = ''] = String(path).split('#');
  return `${base}${base.includes('?') ? '&' : '?'}tutorial=${topicId}&peran=${role}${hash ? `#${hash}` : ''}`;
};
