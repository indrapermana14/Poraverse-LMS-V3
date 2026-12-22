// Diagram alur ujung-ke-ujung per modul (kategori Panduan, kunci sama dengan
// GROUPS di guideContent.js). Tiap langkah: [pelaku, langkah, artikel terkait,
// catatan cabang]. Artikel terkait dicoba berurutan; yang pertama ada untuk peran
// pembaca menjadi tujuan klik. Langkah tanpa artikel untuk peran itu tetap tampil.
export const MODULE_FLOWS = {
  mulai: {
    intro: 'Perjalanan sebuah kursus dari diajukan sampai peserta mendapat sertifikat dan atasan menilai hasilnya.',
    steps: [
      ['Vendor', 'Mengajukan kursus dan kelas', ['v-mulai', 'v-kursus', 'a-mulai'], 'Admin Corpu juga bisa membuat kursus sendiri'],
      ['Admin Corpu', 'Review dan terbitkan', ['a-review', 'v-status', 'a-mulai']],
      ['Sistem', 'Memberi tahu lewat lonceng di setiap tahap', ['n-peserta', 'n-vendor', 'n-subcon', 'n-trainer', 'n-atasan', 'n-crpu']],
      ['Subcon', 'Menyusun materi dan soal', ['s-tugas', 's-materi', 'v-materi']],
      ['Peserta', 'Memilih kursus di Beranda, lalu mendaftar', ['p-beranda', 'p-daftar'], 'Kelas wajib: terdaftar otomatis'],
      ['Peserta', 'Belajar, tes, dan penilaian kelas', ['p-belajar']],
      ['Sistem', 'Sertifikat dan Learning Hour terbit', ['p-sertifikat', 'a-sertifikat']],
      ['Atasan', 'Evaluasi Level 3 (bila diatur)', ['t-nilai', 'a-eval3', 'v-eval3']],
      ['Penyelenggara', 'Memantau dashboard dan laporan', ['a-mulai', 's-dashboard', 'v-laporan', 'a-laporan']],
    ],
  },
  kursus: {
    intro: 'Dari mencari kursus sampai sertifikat terbit, dilihat dari sisi peserta.',
    steps: [
      ['Peserta', 'Cari kursus di Beranda atau Jelajah', ['p-beranda', 'p-daftar']],
      ['Peserta', 'Pilih batch, lalu daftar', ['p-daftar'], 'Individual Wallet: saldo langsung dipotong. Kelas wajib: terdaftar otomatis.'],
      ['Admin Corpu', 'Menyetujui pendaftaran Group atau Entitas Wallet', ['a-setuju', 'p-daftar'], 'Entitas Wallet: atasan peserta menyetujui lebih dulu'],
      ['Peserta', 'Batalkan atau ajukan penolakan sebelum kelas mulai (bila perlu)', ['p-daftar'], 'Hanya kelas Individual Wallet. Saldo kembali penuh.'],
      ['Peserta', 'Belajar setelah kelas mulai', ['p-belajar', 'p-qubisa'], 'Kursus Qubisa: belajar di situs Qubisa'],
      ['Peserta', 'Bertanya di forum', ['p-forum']],
      ['Sistem', 'Sertifikat dan Learning Hour terbit', ['p-sertifikat', 'p-belajar']],
    ],
  },
  pengajuan: {
    intro: 'Vendor mengajukan kursus atau kelas, Admin Corpu memeriksa, lalu kursus terbit.',
    steps: [
      ['Admin Corpu', 'Mengirim permintaan kursus (bila ada)', ['v-permintaan', 'a-tugas', 'a-vendor']],
      ['Vendor', 'Mengajukan kursus baru atau kelas baru', ['v-kursus', 'v-kelas', 'v-qubisa'], 'Kursus Qubisa diajukan dari Katalog Qubisa'],
      ['Admin Corpu', 'Review: setujui, minta revisi, atau tolak', ['a-review', 'v-status']],
      ['Vendor', 'Revisi sesuai catatan', ['v-status'], 'Ditolak: pengajuan ditutup'],
      ['Sistem', 'Terbit, peserta wajib terdaftar', ['v-status', 'a-review']],
      ['Subcon', 'Menyiapkan materi (bila dipilih)', ['s-materi', 'v-materi']],
    ],
  },
  kelola: {
    intro: 'Admin Corpu membuat kursus sendiri atau menyerahkannya ke Vendor, lalu mengelolanya setelah terbit.',
    steps: [
      ['Admin Corpu', 'Membuat kursus sendiri', ['a-buat', 'f-kursus', 'a-qubisa'], 'Kursus Qubisa: terbitkan dari Katalog Qubisa'],
      ['Admin Corpu', 'Atau menyerahkan ke Vendor', ['a-vendor']],
      ['Vendor', 'Menerima dan melengkapi', ['a-vendor', 'v-permintaan'], 'Ditolak: minta ke Vendor lain'],
      ['Admin Corpu', 'Menerbitkan kursus', ['a-buat', 'a-review']],
      ['Admin Corpu', 'Menambah kelas di kursus terbit', ['a-kelas']],
      ['Admin Corpu', 'Mengatur rekomendasi beranda', ['a-rekomendasi']],
      ['Admin Corpu', 'Mengubah, Freeze, atau mengarsipkan', ['a-kursus']],
    ],
  },
  berjalan: {
    intro: 'Selama kelas berjalan: pengingat, peserta, forum, dan penilaian tes.',
    steps: [
      ['Sistem', 'Kelas mulai, pengingat terkirim', ['a-kalender', 'v-kalender']],
      ['Penyelenggara', 'Mengelola peserta dan absensi', ['a-peserta', 'v-peserta'], 'Keluarkan peserta Individual Wallet: saldo kembali penuh'],
      ['Peserta', 'Bertanya di forum', ['p-forum']],
      ['Trainer', 'Menjawab di forum kelas dan chapter', ['r-forum']],
      ['Penyelenggara', 'Menjawab dan memoderasi forum', ['a-forum', 'v-forum', 's-forum']],
      ['Peserta', 'Mengirim tes berisi essay atau unggah file', ['p-belajar']],
      ['Penyelenggara', 'Menilai jawaban', ['a-penilaian', 'v-penilaian']],
      ['Sistem', 'Nilai keluar, sertifikat terbit', ['p-belajar', 'a-penilaian']],
    ],
  },
  eval3: {
    intro: 'Atasan menilai peningkatan bawahan setelah pelatihan, pada waktu yang diatur saat kelas dibuat.',
    steps: [
      ['Penyelenggara', 'Mengaktifkan Evaluasi Level 3 di kelas', ['f-kelas', 'v-eval3', 'a-eval3']],
      ['Peserta', 'Menyelesaikan kelas', ['p-belajar']],
      ['Sistem', 'Membuka tahap penilaian', ['t-nilai', 'a-eval3']],
      ['Atasan', 'Menilai bawahan di Tim Saya', ['t-nilai']],
      ['Penyelenggara', 'Melihat dan mengunduh hasil', ['a-eval3', 'v-eval3']],
    ],
  },
  sppd: {
    intro: 'Kelas tatap muka di luar kota: izin atasan, surat perjalanan dinas, dan keberangkatan.',
    steps: [
      ['Vendor', 'Menerbitkan kelas offline', ['v-sppd']],
      ['Sistem', 'Meminta izin atasan peserta', ['t-sppd', 'p-sppd', 'a-sppd']],
      ['Atasan', 'Mengizinkan atau menolak', ['t-sppd'], 'Ditolak: peserta tidak berangkat'],
      ['Vendor', 'Mengajukan surat', ['v-sppd']],
      ['Admin Corpu', 'Menerbitkan surat', ['a-sppd']],
      ['Peserta', 'Mencetak surat dan berangkat', ['p-sppd']],
      ['Atasan', 'Memantau perkembangan bawahan', ['t-bawahan']],
    ],
  },
  review: {
    intro: 'Semua yang menunggu keputusan Admin Corpu: pengajuan kursus dan permintaan pegawai.',
    steps: [
      ['Admin Corpu', 'Mengirim permintaan kursus ke Vendor', ['a-tugas']],
      ['Vendor', 'Mengirim pengajuan', ['v-kursus', 'a-review']],
      ['Admin Corpu', 'Review: setujui, minta revisi, atau tolak', ['a-review'], 'Revisi: kembali ke Vendor dengan catatan per bagian'],
      ['Sistem', 'Terbit, pengaju diberi tahu', ['a-review']],
      ['Pegawai', 'Mengajukan klaim LH, top up, pendaftaran, atau penolakan kursus wajib', ['a-setuju', 'p-sertifikat', 'p-wallet']],
      ['Trainer', 'Mengajukan perubahan keahlian', ['r-profil'], 'Hanya diputuskan Admin Corpu Pusat'],
      ['Admin Corpu', 'Menyetujui atau menolak di Persetujuan', ['a-setuju'], 'Tolak: alasan minimal 10 huruf'],
    ],
  },
  materi: {
    intro: 'Subcon menyusun materi dan soal, Vendor memeriksa, lalu peserta bisa belajar.',
    steps: [
      ['Vendor', 'Memilih Subcon di kelas', ['v-materi', 'v-mitra'], 'Tanpa Subcon: Vendor menyusun sendiri'],
      ['Subcon', 'Menyusun pre-test, chapter, dan post-test', ['s-materi', 's-tugas']],
      ['Subcon', 'Mengirim ke Vendor', ['s-materi']],
      ['Vendor', 'Memeriksa, mengubah, dan mengonfirmasi', ['v-materi']],
      ['Peserta', 'Belajar saat kelas mulai', ['p-belajar']],
    ],
  },
  isian: {
    intro: 'Urutan isian saat membuat atau mengajukan kursus.',
    steps: [
      ['Anda', 'Data kursus', ['f-kursus']],
      ['Anda', 'Kelas dan jadwal', ['f-kelas']],
      ['Anda', 'Materi dan soal', ['f-materi'], 'Bisa diserahkan ke Subcon'],
      ['Admin Corpu', 'Review dan terbitkan', ['a-review', 'v-kursus', 'a-buat']],
    ],
  },
  mitra: {
    intro: 'Vendor dan Subcon beserta masa berlakunya, trainer, portofolio, dan evaluasi bulanan.',
    steps: [
      ['Admin Corpu', 'Menambah Vendor dan masa berlakunya', ['a-mitra']],
      ['Admin Corpu', 'Mengundang PIC utama Vendor', ['a-mitra']],
      ['Vendor', 'PIC utama mengundang rekannya', ['v-profil'], 'Akun langsung aktif setelah penerima mendaftar'],
      ['Vendor', 'Menambah Subcon dan masa berlakunya', ['v-mitra', 'a-mitra']],
      ['Subcon', 'Menambah trainer', ['s-trainer', 'v-mitra', 'a-mitra']],
      ['Subcon', 'Mengundang trainer eksternal ke LMS', ['s-trainer', 'v-mitra', 'a-mitra'], 'Trainer internal otomatis memakai akun pegawainya'],
      ['Trainer', 'Melengkapi profil dan melihat jadwalnya', ['r-profil', 'r-kelas']],
      ['Subcon', 'Mengajukan kursus dari portofolio', ['s-portofolio']],
      ['Sistem', 'Mengingatkan sebelum masa berlaku habis', ['a-mitra', 'v-mitra', 's-profil'], 'Habis: Vendor Freeze, Subcon Nonaktif. Aktifkan lagi lewat Ubah status.'],
      ['Admin Corpu', 'Memberi evaluasi bulanan di profil', ['a-mitra', 'v-profil', 's-profil']],
    ],
  },
  sertifikat: {
    intro: 'Sertifikat dari kelas LMS dan dari pelatihan luar (Klaim Learning Hour).',
    steps: [
      ['Admin Corpu', 'Menyiapkan penandatangan dan template', ['a-sertifikat']],
      ['Peserta', 'Menyelesaikan kelas', ['p-belajar']],
      ['Sistem', 'Sertifikat terbit dengan QR Code', ['p-sertifikat', 'a-sertifikat']],
      ['Pegawai', 'Mengajukan Klaim Learning Hour dari pelatihan luar', ['p-sertifikat']],
      ['Admin Corpu', 'Meninjau klaim dan menentukan LH', ['a-setuju'], 'Ditolak: pegawai bisa memperbaiki dan kirim ulang'],
      ['Superadmin', 'Sinkronisasi sertifikat dari SAP', ['x-sap']],
    ],
  },
  wallet: {
    intro: 'Anggaran wallet, pembayaran kelas, dan top up Individual Wallet.',
    steps: [
      ['Admin Pusat', 'Menyetel anggaran tahunan', ['a-wallet']],
      ['Admin Pusat', 'Mengatur jadwal tutup buku', ['a-tutupbuku']],
      ['Admin Corpu', 'Memilih wallet pembayar di kelas', ['a-wallet', 'f-kelas']],
      ['Sistem', 'Menahan saldo saat kelas terbit', ['a-wallet'], 'Saldo kurang: kelas tidak bisa terbit'],
      ['Approver', 'Menyetujui pembayaran kelas', ['a-setuju', 't-wallet', 'a-wallet']],
      ['Peserta', 'Meminta top up Individual Wallet', ['p-wallet']],
      ['DH/GH atau atasan', 'Menyetujui tahap 1', ['p-wallet']],
      ['Admin Corpu', 'Memutuskan tahap 2, saldo bertambah', ['a-setuju', 'p-wallet']],
      ['Sistem', 'Mengunci saldo dan pembelian setelah tutup buku', ['a-tutupbuku', 'p-wallet']],
    ],
  },
  laporan: {
    intro: 'Melihat dan mengunduh data pembelajaran.',
    steps: [
      ['Penyelenggara', 'Memilih jenis laporan', ['a-laporan', 'v-laporan']],
      ['Penyelenggara', 'Menyaring periode, entitas, atau kursus', ['a-laporan', 'v-laporan']],
      ['Penyelenggara', 'Melihat detail', ['a-laporan', 'v-laporan']],
      ['Penyelenggara', 'Mengunduh Excel', ['a-laporan', 'v-laporan']],
    ],
  },
  bantuan: {
    intro: 'Mencari jawaban, mengirim tiket, dan mengelola isi bantuan.',
    steps: [
      ['Pegawai', 'Mencari di Panduan dan Tanya Jawab', ['b-peserta', 'b-vendor', 'b-subcon', 'b-trainer', 'b-atasan', 'b-crpu']],
      ['Pegawai', 'Mengirim tiket', ['b-peserta', 'b-vendor', 'b-subcon', 'b-trainer', 'b-atasan', 'b-crpu']],
      ['Admin Corpu', 'Memproses dan menjawab tiket', ['a-tiket']],
      ['Pegawai', 'Memverifikasi dan memberi nilai', ['b-peserta', 'b-vendor', 'b-subcon', 'b-trainer', 'b-atasan', 'b-crpu'], 'Belum selesai: tiket dibuka kembali'],
      ['Admin Pusat', 'Memperbarui tutorial dan tanya jawab', ['a-bantuan']],
      ['Admin Pusat', 'Memasang banner Beranda Portaverse', ['a-banner']],
    ],
  },
  akses: {
    intro: 'Hak akses pengguna dan integrasi dengan sistem lain.',
    steps: [
      ['Pegawai', 'Mengajukan role', ['p-role', 'x-role']],
      ['Atasan', 'Menyetujui', ['p-role', 'x-role']],
      ['Superadmin', 'Menyetujui, role aktif', ['x-role'], 'Ditolak: pegawai diberi tahu'],
      ['Superadmin', 'Menjalankan sinkronisasi SAP', ['x-sap']],
      ['Superadmin', 'Mengatur integrasi Qubisa', ['x-qubisa']],
    ],
  },
};

// Langkah diagram modul untuk satu peran: tautan ke artikel yang ada, dan tanda
// pada langkah yang membahas artikel yang sedang dibuka: langkah yang tautannya
// ke artikel itu, atau bila tidak ada, langkah yang menyebut artikel itu.
export function moduleSteps(key, topics, href, currentId) {
  const steps = linkSteps(key, topics, href, currentId);
  if (!currentId || steps.some((x) => x.active)) return steps;
  return steps.map((x) => ({ ...x, active: x.refs.includes(currentId) }));
}

function linkSteps(key, topics, href, currentId) {
  const flow = MODULE_FLOWS[key];
  if (!flow) return [];
  const ids = new Set(topics.map((t) => t.id));
  return flow.steps.map(([who, label, refs = [], note]) => {
    const own = refs.find((id) => ids.has(id));
    return { who, label, note, refs, to: own ? href(own) : undefined, active: !!currentId && own === currentId };
  });
}
