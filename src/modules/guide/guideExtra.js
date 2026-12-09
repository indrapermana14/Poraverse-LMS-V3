// Isian, gambar form, dan validasi semua fitur di luar pembuatan kursus dan kelas.
// Cermin validasi di api.js, certApi.js, opsApi.js, accessApi.js, dan form layarnya.
// shot: gambar dialog diambil scripts/panduan-gambar.mjs (dipotong sebatas dialog).
import { MATERIAL_CHECKS, MATERIAL_FORMS, TRAINER_FORM } from './guideForms.js';

const REASON = (who) => ({ fields: [['Alasan', 'W', 'Tulis alasannya dengan jelas.', `Minimal 10 huruf. ${who}`, '']] });
const trainerForms = (path, id) => [
  { ...TRAINER_FORM, title: 'Form: Tambah trainer', shot: { path: `${path}/baru/eksternal` } },
  { title: 'Form: Ubah profil trainer', shot: { path: `${path}/${id}/ubah` }, fields: [
    ['Isian sama dengan Tambah trainer', 'W', 'Semua isian bisa diubah kecuali nama dan perusahaan trainer internal.', 'Corpu Entitas hanya melihat, tidak bisa mengubah.', ''],
  ] },
];
const TRAINER_CHECKS = { title: 'Validasi trainer', rows: [
  ['Pekerja', 'Internal, belum dipilih', 'Pilih pekerja dari daftar.'],
  ['Pekerja', 'Sudah pernah didaftarkan', 'Pekerja ini sudah terdaftar sebagai trainer.'],
  ['Nama, jabatan', 'Kosong', 'Nama wajib diisi / Jabatan wajib diisi'],
  ['Email, telepon', 'Kosong', 'Email wajib diisi / Nomor telepon wajib diisi'],
  ['Foto', 'Bukan PNG/JPG atau lebih dari 2 MB', 'Foto harus PNG atau JPG. / Ukuran foto maksimal 2 MB.'],
  ['Keahlian', 'Kurang dari tiga kategori', 'Isi minimal 3 kategori keahlian.'],
  ['Keahlian', 'Kategori dipilih dua kali', 'Kategori keahlian tidak boleh sama.'],
  ['Keahlian', 'Nilai di luar 1–10', 'Nilai keahlian harus 1 sampai 10.'],
  ['Email (ubah profil)', 'Formatnya salah', 'Format email belum benar'],
] };
const materialParts = { forms: [
  { ...MATERIAL_FORMS[0], title: 'Form: Chapter', shot: { topic: 'f-materi', n: 2 } },
  { ...MATERIAL_FORMS[1], title: 'Form: Pre-test, post-test, dan soal', shot: { topic: 'f-materi', n: 1 } },
] };
const MATERIAL_ROWS = MATERIAL_CHECKS.rows.slice(2);
const subconForm = (path, admin) => ({ title: 'Form: Subcon', shot: { path, prep: ['Tambah Subcon'] }, fields: [
  ['Nama Subcon', 'W', 'Nama lembaga.', '', 'CV Mitra Materi Edukasi'],
  ['Vendor induk', admin ? 'W' : 'A', 'Vendor yang membawahi Subcon.', admin ? 'Status Vendor ikut berlaku untuk Subcon di bawahnya.' : 'Otomatis Vendor Anda.', ''],
  ['PIC dan bidang', 'O', 'Kontak Subcon.', '', ''],
  ['Email', 'O', 'Email kontak.', 'Format harus benar bila diisi.', 'nama@contoh.id'],
] });
const LEARN = { title: 'Validasi saat belajar', rows: [
  ['Pre-test', 'Belum dikerjakan', 'Kerjakan pre-test terlebih dulu.'],
  ['Pre-test', 'Sudah pernah dikerjakan', 'Pre-test sudah dikerjakan.'],
  ['Chapter', 'Chapter sebelumnya belum selesai', 'Selesaikan chapter sebelumnya terlebih dulu.'],
  ['Post-test', 'Masih ada chapter yang belum selesai', 'Selesaikan semua chapter terlebih dulu.'],
  ['Post-test', 'Sudah lulus', 'Post-test sudah lulus.'],
  ['Post-test', 'Sudah tiga kali mencoba', 'Kesempatan mengerjakan post-test sudah habis.'],
  ['Penilaian', 'Bintang kosong', 'Beri rating bintang terlebih dulu.'],
  ['Penilaian', 'Ada pertanyaan kosong', 'Lengkapi semua pertanyaan evaluasi.'],
] };
const WALLET_FILTER = ['Periode, entitas, jenis wallet, transaksi, dan cari', 'O', 'Saring transaksi.', 'Tab Wallet, hanya Admin.', ''];
const reportForms = (path, admin) => [{ title: 'Form: Saringan laporan', shot: { path }, fields: [
  ['Pegawai: periode, entitas, rumpun, kursus, status, cari', 'O', 'Persempit data pegawai.', 'Semua kosong = semua data dalam cakupan Anda.', ''],
  ['Sertifikat: tanggal terbit, entitas, asal, status, cari', 'O', 'Persempit data sertifikat.', '', ''],
  ['Kelas: periode, rumpun, status, cari', 'O', 'Persempit data kelas.', '', ''],
  ...(admin ? [WALLET_FILTER] : []),
  ['Kolom', 'O', 'Pilih kolom yang tampil.', 'Kolom yang disembunyikan tidak ikut terunduh.', ''],
  ['Baris tercentang', 'O', 'Centang baris tertentu.', 'Pilihan unduh baris terpilih aktif setelah ada yang dicentang.', ''],
  ['Format unduhan', 'W', 'Excel atau CSV.', 'Tombol Unduh mati bila tidak ada data.', 'Excel'],
] }];

// Status penilaian Evaluasi Level 3 (EVAL3_STATUS dan EVAL3_LATE_DAYS di eval3Data.js).
const EVAL3_TABLE = ['Arti status penilaian', [
  ['Belum selesai kelas', 'Peserta masih belajar, jadi tanggal buka tiap tahap belum bisa dihitung. Belum bisa dinilai.'],
  ['Akan datang', 'Peserta sudah selesai kelas, tetapi tanggal buka tahap ini belum tiba. Belum bisa dinilai.'],
  ['Perlu dinilai', 'Tahap sudah dibuka dan atasan belum mengirim penilaian. Bisa dinilai, sebaiknya dalam 30 hari.'],
  ['Terlambat', 'Sudah lebih dari 30 hari sejak tahap dibuka dan atasan belum mengirim. Tetap bisa dinilai; atasan diingatkan dan Admin diberi tahu.'],
  ['Selesai', 'Atasan sudah mengirim penilaian. Tidak bisa diubah lagi.'],
]];
const EVAL3_FAQ = [
  ['Status ini milik kelas atau peserta?', 'Milik satu penilaian: satu peserta pada satu tahap. Satu peserta bisa punya status berbeda di tiap tahap.'],
  ['Bagaimana tanggal buka dihitung?', 'Tanggal peserta selesai kelas ditambah tahap dikali periode. Contoh: selesai 6 Agustus, 3 tahap tiap 1 bulan. Tahap 1 dibuka 6 September, tahap 2 dibuka 6 Oktober, tahap 3 dibuka 6 November.'],
  ['Contoh statusnya?', 'Pada 25 November, dengan jadwal di atas: tahap 1 yang sudah dikirim berstatus Selesai, tahap 2 yang belum dikirim berstatus Terlambat (batas 5 November), dan tahap 3 berstatus Perlu dinilai (batas 6 Desember).'],
];

const TRAVEL_TABLE = ['Arti status perjalanan dinas', [
  ['Menunggu izin', 'Atasan belum memutuskan. Kursi peserta ditahan.'],
  ['Diizinkan', 'Peserta resmi terdaftar. Surat belum dibuat.'],
  ['Menunggu Admin', 'Vendor sudah mengajukan isian surat. Admin Corpu menerbitkan atau mengembalikan.'],
  ['Surat terbit', 'Surat perjalanan dinas sudah terbit dan bisa dicetak. Tanda tangan menunggu integrasi PEO.'],
  ['Ditolak', 'Atasan menolak dengan alasan. Kursi dilepas.'],
  ['Lewat jadwal', 'Kelas sudah dimulai sebelum atasan memutuskan. Tidak bisa diputuskan lagi.'],
  ['Tidak perlu SPPD', 'Kota kantor peserta sama dengan kota kelas (hanya di layar Admin dan Vendor).'],
]];
const TRAVEL_RULES = [
  ['Kelas Tatap muka atau Hybrid, Corporate/Group Wallet, kota berbeda', 'Peserta wajib perlu izin atasan sebelum resmi terdaftar.'],
  ['Kota kantor sama dengan kota kelas', 'Langsung terdaftar, tidak perlu SPPD.'],
  ['Kota kantor belum diketahui', 'Tetap minta izin atasan.'],
  ['Kota kantor salah', 'Sumbernya TMS. Admin Corpu bisa membetulkan selama kelas belum mulai dan surat belum terbit; izin dihitung ulang.'],
  ['Atasan menolak', 'Kursi dilepas. Harga Vendor dihitung per kelas, jadi biayanya tidak berubah.'],
  ['Menerbitkan surat', 'Hanya Admin Corpu. Vendor mengisi dan mengajukan.'],
  ['Berita acara', 'Satu per kelas, berisi peserta dengan surat terbit. Dibuat Admin atau Vendor, bisa diperbarui bila ada surat baru.'],
  ['Peserta di luar wajib kelas', 'Tidak bisa ikut kelas penugasan; pengajuan lama tetap minta izin atasan setelah disetujui Admin.'],
  ['Peserta membayar sendiri (Individual Wallet)', 'Tidak memakai izin perjalanan dinas.'],
  ['Data atasan belum ada', 'Tidak ada yang bisa mengizinkan. Data atasan diatur di TMS.'],
];
const LETTER = (shot) => ({ title: 'Form: Surat perjalanan dinas', shot, fields: [
  ['Tanggal berangkat', 'W', 'Terisi tanggal mulai kelas.', 'Tidak boleh setelah kelas dimulai.', ''],
  ['Tanggal kembali', 'W', 'Terisi tanggal selesai kelas.', 'Tidak boleh sebelum kelas selesai atau sebelum berangkat.', ''],
  ['Keperluan', 'W', 'Terisi nama kursus, boleh diubah.', '', ''],
  ['Beban biaya', 'W', 'Unit kerja sendiri atau unit kerja lain.', '', ''],
  ['Pemilik anggaran', 'K', 'Nama unit.', 'Wajib bila unit kerja lain.', ''],
  ['Nomor surat', 'A', 'Dibuat sistem saat diterbitkan Admin Corpu.', '', 'SPPD/2026/0001'],
] });
const TRIP_FORMS = (shot) => [
  { title: 'Form: Transportasi dan hotel', shot, fields: [
    ['Perlu transportasi / Perlu hotel', 'W', 'Nyalakan yang diperlukan.', 'Minimal salah satu. Bisa diatur untuk beberapa peserta sekaligus.', ''],
    ['Tanggal berangkat dan pulang', 'K', 'Terisi dari surat.', 'Wajib bila perlu transportasi. Berangkat paling lambat saat kelas mulai, pulang paling cepat saat kelas selesai.', ''],
    ['Moda', 'K', 'Pesawat, Kereta api, Kapal laut, Bus, atau Mobil.', 'Wajib bila perlu transportasi. Daftar aslinya dari Pelindo Travel.', 'Pesawat'],
    ['Waktu dan nama transportasi', 'O', 'Jam dan nomor penerbangan, misalnya.', '', ''],
    ['Nama hotel, check-in, check-out', 'K', 'Data hotel.', 'Wajib bila perlu hotel. Check-out harus setelah check-in.', ''],
    ['Jenis tempat tidur', 'W', 'Single atau Double.', '', 'Single'],
    ['Teman sekamar', 'O', 'Peserta lain dengan surat terbit di kelas yang sama.', 'Hanya Double dan saat mengatur satu peserta; pasangannya ikut terisi.', ''],
    ['Travel agent', 'O', 'Nama agen.', '', ''],
  ] },
  { title: 'Form: Kirim ke Pelindo Travel', fields: [['Dokumen dasar SPPD', 'W', 'Unggah berkas.', 'PDF, PNG, atau JPG, maksimal 10 MB. Setelah dikirim, transportasi dan hotel terkunci. Statusnya Menunggu integrasi.', '']] },
];
const TRIP_CHECKS = { title: 'Validasi transportasi, hotel, dan pengiriman', rows: [['Isi', 'Transportasi dan hotel tidak dinyalakan', 'Pilih minimal transportasi atau hotel.'], ['Transportasi', 'Tanggal atau moda kosong', 'Isi tanggal / Pilih moda'], ['Pulang', 'Sebelum kelas selesai', 'Paling cepat tanggal selesai kelas'], ['Hotel', 'Nama kosong', 'Isi nama hotel'], ['Check-out', 'Tidak setelah check-in', 'Harus setelah check-in'], ['Transportasi dan hotel', 'Surat belum dibuat', 'Buat surat perjalanan dinas lebih dulu.'], ['Kirim', 'Dokumen dasar kosong', 'Tombol Kirim tidak bisa diklik'], ['Kirim', 'Teman sekamar tidak ikut dikirim', 'Kirim … bersama teman sekamarnya, ….'], ['Ubah', 'Sudah dikirim', 'Data peserta ini sudah dikirim ke Pelindo Travel.']] };
const TRAVEL_PROCESS = [
  ['Vendor / Admin', 'Membuat kelas offline, kota, dan target wajib', 'Kelas terbit', ''],
  ['Sistem', 'Memeriksa kota kantor peserta', 'Berbeda kota: menunggu izin atasan', 'Sekota: langsung terdaftar'],
  ['Atasan', 'Mengizinkan atau menolak', 'Diizinkan: resmi terdaftar', 'Ditolak: kursi dilepas, alasan dikirim'],
  ['Vendor', 'Mengisi dan mengajukan surat', 'Menunggu Admin', 'Hanya setelah diizinkan'],
  ['Admin Corpu', 'Menerbitkan surat', 'Nomor dibuat otomatis; tanda tangan lewat PEO (menunggu integrasi)', 'Dikembalikan ke Vendor dengan alasan'],
  ['Admin / Vendor', 'Membuat berita acara kelas', 'Berisi peserta dengan surat terbit', ''],
  ['Admin / Vendor', 'Mengatur transportasi dan hotel', 'Tampil di surat peserta', 'Opsional'],
  ['Admin / Vendor', 'Mengirim ke Pelindo Travel', 'Menunggu integrasi', 'Dokumen dasar SPPD wajib'],
  ['Peserta', 'Melihat dan mencetak surat', '', ''],
];
const LETTER_CHECKS = [{ title: 'Validasi surat', rows: [['Tanggal berangkat', 'Kosong atau setelah kelas dimulai', 'Isi tanggal berangkat / Paling lambat tanggal mulai kelas'], ['Tanggal kembali', 'Kosong, sebelum berangkat, atau sebelum kelas selesai', 'Isi tanggal kembali / Paling cepat tanggal selesai kelas'], ['Keperluan', 'Kosong', 'Isi keperluan perjalanan'], ['Pemilik anggaran', 'Unit kerja lain, tetapi kosong', 'Isi pemilik anggaran'], ['Peserta', 'Belum diizinkan atasan', 'Surat hanya bisa dibuat setelah atasan mengizinkan.'], ['Alasan dikembalikan', 'Kurang dari 10 huruf', 'Tombol Kembalikan ke Vendor tidak bisa diklik'], ['Berita acara', 'Belum ada surat terbit', 'Tombol Buat berita acara tidak bisa diklik']] }];

const TICKET_FORM = { title: 'Form: Submit Ticket', fields: [
  ['Kategori', 'W', 'Pertanyaan, Kendala Aplikasi, atau Koreksi Data.', '', 'Koreksi Data'],
  ['Modul', 'W', 'Bagian LMS yang dimaksud.', '', 'Sertifikat'],
  ['Kursus terkait', 'O', 'Pilih bila tiket tentang kursus tertentu.', '', ''],
  ['Judul', 'W', 'Ringkas masalahnya.', '10 sampai 150 karakter.', 'Nama di sertifikat salah eja'],
  ['Deskripsi', 'W', 'Apa yang terjadi, kapan, dan seharusnya bagaimana.', '40 sampai 2.000 karakter.', ''],
  ['Lampiran', 'O', 'Gambar, dokumen, atau video.', 'Maksimal 10 file, total 50 MB.', ''],
  ['Identitas pelapor', 'A', 'Dari akun Portaverse.', '', ''],
] };
const TICKET_TABLE = ['Arti status tiket', [
  ['Diajukan', 'Tiket terkirim, belum ditangani.'], ['Diproses', 'Admin sedang menangani.'], ['Butuh Info', 'Menunggu balasan pelapor.'], ['Selesai', 'Admin sudah menjawab, menunggu verifikasi pelapor.'], ['Terverifikasi', 'Pelapor menyatakan selesai, atau otomatis setelah 3 hari kerja.'], ['Dibatalkan', 'Dibatalkan admin dengan alasan.'],
]];
const TICKET_RULES = [
  ['Tiket diterima, diproses, dibalas, selesai, dibatalkan, atau terverifikasi', 'Pelapor mendapat notifikasi di lonceng dan email.'],
  ['Tiket baru, balasan pelapor, verifikasi, atau dibuka kembali', 'Admin mendapat notifikasi di lonceng dan email; setelah ada PIC, hanya PIC.'],
  ['Catatan Internal', 'Tidak dikirim ke siapa pun.'],
  ['Server email', 'Belum terhubung; email berstatus Menunggu integrasi.'],
];
const TICKET_CHECKS = [{ title: 'Validasi tiket', rows: [['Judul', 'Kurang dari 10 atau lebih dari 150 karakter', 'Judul 10 sampai 150 karakter.'], ['Deskripsi', 'Kurang dari 40 karakter', 'Deskripsi 40 sampai 2000 karakter.'], ['Lampiran', 'Lebih dari 10 file atau 50 MB', 'Maksimal 10 file. / Total ukuran file maksimal 50 MB.'], ['Verifikasi', 'Belum memberi nilai', 'Tombol Verifikasi selesai tidak bisa diklik']] }];
const TICKET_X = { forms: [TICKET_FORM], table: TICKET_TABLE, rules: TICKET_RULES, checks: TICKET_CHECKS };

export const EXTRA = {
  'b-peserta': TICKET_X, 'b-vendor': TICKET_X, 'b-subcon': TICKET_X, 'b-atasan': TICKET_X, 'b-crpu': TICKET_X,
  'a-tiket': { table: TICKET_TABLE, rules: [...TICKET_RULES, ['Prioritas belum diisi', 'Target selesai memakai Sedang (3 hari kerja).'], ['Status Butuh Info', 'Waktunya tidak dihitung ke target selesai.']] },
  'a-bantuan': { rules: [['Artikel atau tanya jawab bawaan', 'Bisa diubah, disembunyikan, diurutkan, dan dikembalikan ke aslinya; tidak bisa dihapus.'], ['Isian form, aturan, dan validasi artikel bawaan', 'Terkunci karena mengikuti sistem.'], ['Draf', 'Tidak tampil ke pengguna sampai diterbitkan.']] },
  't-sppd': { process: TRAVEL_PROCESS, rules: TRAVEL_RULES, table: TRAVEL_TABLE, forms: [{ title: 'Form: Tolak perjalanan dinas', shot: { path: '/tim?tab=sppd', prep: ['Tolak Dewi'], role: 'atasan' }, fields: [['Alasan', 'W', 'Kenapa ditolak.', 'Minimal 10 huruf; dikirim ke bawahan, Admin, dan Vendor.', 'Bertugas pada tanggal kelas']] }], checks: [{ title: 'Validasi izin', rows: [['Alasan', 'Kurang dari 10 huruf', 'Tombol Tolak tidak bisa diklik'], ['Keputusan', 'Sudah diputuskan', 'Pengajuan ini sudah diputuskan.'], ['Keputusan', 'Kelas sudah dimulai', 'Kelas sudah dimulai, izin tidak bisa diputuskan lagi.']] }] },
  't-bawahan': { rules: [['Data bawahan dan kota kantor', 'Berasal dari TMS. Di prototype memakai data contoh.'], ['LH, sertifikat, dan kursus', 'Angkanya sama dengan Pengembangan Saya milik bawahan.']] },
  'a-sppd': { process: TRAVEL_PROCESS, rules: TRAVEL_RULES, table: TRAVEL_TABLE, forms: [LETTER({ path: '/crpu/kursus/c88?tab=perjalanan', prep: ['Terbitkan surat Rizky'] }), ...TRIP_FORMS({ path: '/crpu/kursus/c88?tab=perjalanan', prep: ['Atur perjalanan Rizky'], setup: "d.enrollments.find((e) => e.id === 'e-k89-p3').travel.letter = { number: 'SPPD/2026/0001', depart: '2027-01-18', back: '2027-01-21', purpose: 'Mengikuti Komunikasi Radio Operasional', cost: 'uks', costOwner: '', issuedAt: '2026-11-24T09:00:00', issuedBy: 'Bagus Prasetyo' }" })], checks: [...LETTER_CHECKS, TRIP_CHECKS] },
  'v-sppd': { process: TRAVEL_PROCESS, rules: TRAVEL_RULES, table: TRAVEL_TABLE, forms: [LETTER({ topic: 'a-sppd', n: 'isian-1' }), ...TRIP_FORMS({ topic: 'a-sppd', n: 'isian-2' })], checks: [...LETTER_CHECKS, TRIP_CHECKS] },
  'p-sppd': { rules: TRAVEL_RULES, table: TRAVEL_TABLE },
  'p-beranda': {
    forms: [{ title: 'Form: Pilih minat', shot: { path: '/belajar?minat=1' }, fields: [['Rumpun jabatan', 'W', 'Klik satu sampai lima rumpun.', 'Bawaannya dari aspirasi karier. Layar ini hanya muncul saat Anda klik Pilih minat.', 'Kepatuhan']] }],
    checks: [{ title: 'Validasi minat', rows: [['Rumpun', 'Tidak ada yang dipilih dan tidak dilewati', 'Pilih minimal satu rumpun, atau klik Lewati.'], ['Rumpun', 'Lebih dari lima', 'Pilih paling banyak 5 rumpun.']] }],
  },
  'p-daftar': {
    forms: [{ title: 'Konfirmasi pembayaran', shot: { path: '/belajar/kursus/c31', setup: "d.wallets['u-peserta'].personal.balance = 5000000", prep: ['Daftar dan bayar'] }, fields: [['Dibayar dari, saldo, harga, sisa saldo', 'A', 'Periksa sebelum membayar.', 'Hanya kursus Individual Wallet berbayar. Saldo dipotong setelah klik Ya, bayar.', '']] }],
    checks: [{ title: 'Validasi saat mendaftar', rows: [
      ['Kelas', 'Kelas atau kursus diarsipkan', 'Kelas ini sudah tidak dibuka.'],
      ['Kelas', 'Kelas atau kursus sedang Freeze', 'Pendaftaran kelas ini sedang ditutup sementara.'],
      ['Peserta', 'Sudah terdaftar', 'Anda sudah terdaftar di kelas ini.'],
      ['Kursi', 'Kuota penuh', 'Kuota kelas sudah penuh.'],
      ['Kelas penugasan', 'Anda bukan peserta wajib', 'Kelas ini khusus peserta penugasan (Target Wajib Kelas), jadi tidak bisa dibeli atau diikuti pegawai lain.'],
      ['Akses publik', 'Tidak publik dan Anda bukan peserta wajib', 'Kelas ini hanya untuk pegawai yang termasuk Target Wajib Kelas.'],
      ['Pembayaran', 'Saldo Individual Wallet kurang', 'Saldo wallet tidak cukup.'],
    ] }],
  },
  'p-belajar': { shotForms: { path: '/belajar/kelas/e1', setup: "const e = d.enrollments.find((x) => x.id === 'e1'); const k = d.classes.find((x) => x.id === e.classId); Object.assign(e.progress, { preTest: { score: 80 }, chapters: Object.fromEntries(k.chapters.map((c) => [c.id, '2026-11-20'])), postTest: { score: 90, passed: true, attempts: 1 }, evaluation: null })", clip: 'Kirim penilaian' }, checks: [LEARN] },
  'p-wallet': {
    forms: [{ title: 'Form: Minta top up', shot: { path: '/belajar/perkembangan', prep: ['Minta top up'] }, fields: [['Jumlah', 'W', 'Nominal yang diminta.', 'Lebih dari 0.', 'Rp 500.000'], ['Keperluan', 'O', 'Untuk apa saldo dipakai.', 'Membantu Admin memutuskan.', 'Kursus Manajemen Risiko']] }],
    checks: [{ title: 'Validasi top up', rows: [['Jumlah', 'Kosong atau 0', 'Isi jumlah top up.']] }],
  },
  'p-sertifikat': {
    shotForms: { path: '/belajar/perkembangan?tab=sertifikat', prep: ['Tambah sertifikat', 'Tambah pelatihan luar LMS'] },
    checks: [{ title: 'Validasi sertifikat luar LMS', rows: [
      ['Nama pelatihan', 'Kosong', 'Isi nama pelatihan atau sertifikasi'], ['Lembaga penerbit', 'Kosong', 'Isi lembaga penerbit'], ['Tanggal terbit', 'Kosong', 'Isi tanggal terbit'],
      ['Berlaku hingga', 'Sebelum tanggal terbit', 'Tidak boleh sebelum tanggal terbit'], ['Learning Hour', 'Kosong, kurang dari 1, atau lebih dari 30.000 menit', 'Isi 1 sampai 30.000 menit'], ['Berkas', 'Belum diunggah', 'Unggah berkas sertifikat'],
    ] }],
  },
  'p-role': {
    process: [['Pegawai', 'Ajukan role dan alasan', 'Menunggu atasan', ''], ['Atasan', 'Memutuskan', 'Diteruskan ke Superadmin', 'Ditolak: alasan terlihat di riwayat'], ['Superadmin', 'Memutuskan', 'Role langsung aktif', '']],
    forms: [{ title: 'Form: Ajukan role', shot: { path: '/belajar/akses-role', prep: ['Ajukan role'] }, fields: [['Role yang diminta', 'W', 'Pilih satu atau lebih role.', 'Hanya role yang belum Anda miliki.', ''], ['Alasan', 'W', 'Jelaskan kebutuhan Anda.', 'Minimal 10 karakter.', 'Menjadi admin pelatihan unit']] }],
    checks: [{ title: 'Validasi permintaan role', rows: [['Role', 'Belum dipilih', 'Silakan pilih minimal 1 role.'], ['Alasan', 'Kurang dari 10 karakter', 'Alasan minimal 10 karakter.'], ['Permintaan', 'Masih ada yang menunggu', 'Masih ada permintaan role yang menunggu persetujuan.']] }],
  },
  'v-permintaan': {
    forms: [{ title: 'Form: Tolak permintaan', shot: { path: '/vendor/tugas?jenis=permintaan', prep: ['Tolak'] }, ...REASON('Dikirim ke Admin yang mengajukan.') }],
    checks: [{ title: 'Validasi permintaan', rows: [['Alasan', 'Kurang dari 10 huruf', 'Tombol tolak tidak bisa diklik'], ['Permintaan', 'Sudah dijawab atau dibatalkan Admin', 'Permintaan ini sudah dijawab.'], ['Terima', 'Vendor Freeze', 'Tombol Terima tidak bisa diklik']] }],
  },
  'v-status': {
    forms: [{ title: 'Form: Batalkan atau tolak permintaan', shot: { path: '/vendor/pengajuan/PGJ-2026-0038', prep: ['Batalkan pengajuan'] }, ...REASON('Dibaca Admin Corpu. Hapus draft dan Tarik kembali tidak meminta alasan.') }],
    checks: [{ title: 'Validasi pengajuan', rows: [['Alasan', 'Kurang dari 10 huruf', 'Tombol tidak bisa diklik'], ['Ubah isian', 'Sedang direview', 'Pengajuan ini sedang direview dan tidak bisa diubah.'], ['Tarik kembali', 'Admin sudah memutuskan', 'Tahap pengajuan ini sudah berubah. Muat ulang halaman.'], ['Hapus draft', 'Bukan draft', 'Hanya draft yang bisa dihapus.'], ['Kirim', 'Ada isian kosong', 'Masih ada … isian wajib yang belum lengkap.']] }],
  },
  'v-materi': { ...materialParts, checks: [{ title: 'Validasi materi', rows: [...MATERIAL_ROWS, ['Konfirmasi', 'Masih ada bagian belum lengkap', 'Masih ada … isian materi yang belum lengkap.'], ['Konfirmasi', 'Belum dikirim Subcon atau sudah siap', 'Materi ini tidak sedang menunggu konfirmasi.'], ['Ubah materi', 'Materi sudah siap', 'Materi kelas ini sedang tidak bisa diubah.'], ['Video', 'Berkas asli lebih dari 2 GB', 'Ukuran video … Berkas asli maksimal 2 GB.']] }] },
  's-materi': { ...materialParts, checks: [{ title: 'Validasi materi', rows: [...MATERIAL_ROWS, ['Kirim ke Vendor', 'Masih ada bagian belum lengkap', 'Masih ada … isian materi yang belum lengkap.'], ['Ubah materi', 'Sudah dikirim', 'Materi kelas ini sedang tidak bisa diubah.'], ['Video', 'Berkas asli lebih dari 2 GB', 'Ukuran video … Berkas asli maksimal 2 GB.']] }] },
  'v-mitra': { forms: [subconForm('/vendor/subcon'), ...trainerForms('/vendor/trainer', 't4')], checks: [{ title: 'Validasi Subcon', rows: [['Nama', 'Kosong', 'Nama wajib diisi.'], ['Email', 'Formatnya salah', 'Pesan format email di bawah isian'], ['Tambah', 'Status Vendor bukan Aktif', 'Tombol Tambah Subcon tidak bisa diklik']] }, TRAINER_CHECKS] },
  's-trainer': { forms: trainerForms('/subcon/trainer', 't4'), checks: [TRAINER_CHECKS] },
  'v-laporan': { forms: reportForms('/vendor/laporan'), checks: [{ title: 'Validasi unduhan', rows: [['Unduh', 'Tidak ada data', 'Tombol Unduh tidak bisa diklik'], ['Unduh baris terpilih', 'Tidak ada baris dicentang', 'Pilihannya tidak bisa diklik']] }] },
  'a-laporan': { forms: reportForms('/crpu/laporan', true), checks: [{ title: 'Validasi unduhan', rows: [['Unduh', 'Tidak ada data', 'Tombol Unduh tidak bisa diklik'], ['Unduh baris terpilih', 'Tidak ada baris dicentang', 'Pilihannya tidak bisa diklik'], ['Unduh laporan', 'Individu tertentu, tetapi pegawai kosong', 'Pilih minimal satu pegawai']] }] },
  'a-review': {
    forms: [
      { title: 'Form: Minta revisi', shot: { path: '/crpu/review/PGJ-2026-0041', prep: ['Beri catatan'] }, fields: [['Catatan per bagian', 'W', 'Klik Beri catatan di bagian yang kurang.', 'Minimal satu catatan. Vendor melihatnya di bagian yang sama.', 'Lengkapi lokasi kelas']] },
      { title: 'Form: Tolak pengajuan', shot: { path: '/crpu/review/PGJ-2026-0041', prep: ['Tolak'] }, ...REASON('Dikirim ke Vendor; pengajuan ditutup.') },
    ],
    checks: [{ title: 'Validasi review', rows: [['Revisi', 'Tidak ada catatan', 'Tulis minimal satu catatan revisi.'], ['Tolak', 'Alasan kurang dari 10 huruf', 'Tuliskan alasan penolakan, minimal 10 huruf.'], ['Keputusan', 'Vendor sudah menarik atau sudah diputuskan', 'Pengajuan ini tidak sedang menunggu review.'], ['Terbitkan', 'Saldo wallet kurang', 'Saldo tersedia "…" tidak cukup untuk Harga Vendor'], ['Terbitkan', 'Wallet nonaktif', 'Wallet "…" nonaktif. Pilih wallet lain.']] }],
  },
  'a-tugas': {
    shotForms: { path: '/crpu/tugas', prep: ['Buat permintaan kursus'] },
    checks: [{ title: 'Validasi permintaan kursus', rows: [['Judul', 'Kurang dari 5 huruf', 'Tulis judul kursus yang diminta, minimal 5 huruf.'], ['Rumpun', 'Kosong', 'Pilih rumpun jabatan.'], ['Kebutuhan', 'Kosong', 'Tuliskan kebutuhan dan alasan permintaan.'], ['Tujuan', 'Kosong', 'Tuliskan tujuan kursus.'], ['Vendor', 'Kosong', 'Pilih Vendor tujuan.'], ['Vendor', 'Freeze', 'Vendor ini sedang dibekukan (Freeze) dan belum bisa menerima permintaan.'], ['Batalkan', 'Vendor sudah menjawab', 'Hanya permintaan yang belum dijawab Vendor yang bisa dibatalkan.'], ['Minta ke Vendor lain', 'Permintaan masih berjalan', 'Permintaan ini masih berjalan.']] }],
  },
  'a-kursus': {
    forms: [
      { title: 'Form: Ubah info kursus', shot: { path: '/crpu/kursus/c88', prep: ['Ubah info'] }, fields: [['Data kursus', 'W', 'Isiannya sama dengan langkah 1 pembuatan kursus.', 'Semua isian wajib kursus harus tetap terisi. Vendor diberi tahu bagian yang diubah.', ''], ['Data kelas', 'A', 'Tidak bisa diubah di sini.', 'Kelas terbit terkunci.', '']] },
      { title: 'Form: Ganti wallet pembayar', shot: { path: '/crpu/kursus/c88?tab=kelas', prep: ['Ganti wallet'], setup: "const k = d.classes.find((x) => x.courseId === 'c88'); Object.assign(k, { paymentMethod: 'GW', walletId: 'wl3', priceVendor: 1000000, walletPayment: { walletId: 'wl3', status: 'REJECTED', amount: 1000000, note: 'Anggaran dialihkan' } })" }, fields: [['Wallet pengganti', 'K', 'Pilih wallet lain.', 'Muncul hanya bila pembayaran kelas ditolak. Wallet harus aktif, sejenis, dan saldonya cukup.', '']] },
    ],
    checks: [{ title: 'Validasi kursus terbit', rows: [['Ubah info', 'Isian wajib kosong', 'Lengkapi dulu: (nama isian).'], ['Ubah kelas', 'Kelas sudah terbit', 'Kelas sudah terbit dan tidak bisa diubah.'], ['Ganti wallet', 'Wallet belum dipilih', 'Tombol simpan tidak bisa diklik'], ['Ganti wallet', 'Saldo kurang', 'Saldo tersedia "…" tidak cukup untuk Harga Vendor'], ['Ganti wallet', 'Jenisnya berbeda dari metode kelas', 'Wallet "…" bukan Corporate/Group Wallet.']] }],
  },
  'a-setuju': {
    forms: [
      { title: 'Form: Persetujuan sertifikat luar LMS', shot: { path: '/crpu/persetujuan?sertifikat=contoh', clip: 'Setujui dan tambahkan', setup: "d.certRecords.push({ ...d.certRecords[0], id: 'contoh', title: 'Sertifikasi K3 Umum', kind: 'Pelatihan', source: 'EKSTERNAL', templateId: null, number: '-', className: '', fileName: 'sertifikat-k3.pdf', claimedMinutes: 120, verification: 'PENDING', submittedAt: d.certRecords[0].issuedAt })" }, fields: [['Learning Hour disetujui (menit)', 'W', 'Terisi dari pengajuan, boleh dikoreksi.', '1 sampai 30.000 menit.', '120'], ['Catatan', 'K', 'Catatan untuk pegawai.', 'Wajib minimal 10 huruf bila ditolak.', '']] },
      { title: 'Form: Tolak pendaftaran', shot: { path: '/crpu/persetujuan', prep: ['Tolak', 'Tolak'] }, fields: [['Alasan penolakan', 'W', 'Kenapa ditolak.', 'Minimal 10 huruf, dikirim ke peserta. Kursi dan uang dikembalikan.', '']] },
      { title: 'Form: Pembayaran kelas dari wallet', shot: { path: '/crpu/persetujuan', prep: ['Tolak'], setup: "d.lmsWallets.find((w) => w.id === 'wl2').transactions.push({ ...d.lmsWallets.find((w) => w.id === 'wl2').transactions[1], id: 'contoh', status: 'PENDING', steps: ['HO'], approvals: [], approver: '' })" }, fields: [['Diputuskan oleh', 'W', 'Pilih approver.', 'Corporate Wallet dan Group Wallet Kantor Pusat: Admin Corpu Pusat. Group Wallet anak usaha: satu GH atau DH.', ''], ['Alasan penolakan', 'K', 'Kenapa ditolak.', 'Wajib bila ditolak. Saldo yang ditahan dilepas; peserta wajib tetap terdaftar.', '']] },
      { title: 'Form: Top up', shot: { path: '/crpu/persetujuan', scroll: 'Permintaan top up wallet' }, fields: [['Setujui atau Tolak', 'W', 'Klik tombolnya.', 'Tidak meminta alasan. Saldo bertambah setelah disetujui.', '']] },
    ],
    checks: [{ title: 'Validasi persetujuan', rows: [['Sertifikat', 'Ditolak tanpa catatan 10 huruf', 'Tuliskan alasan penolakan, minimal 10 huruf.'], ['Sertifikat', 'Menit di luar 1–30.000', 'Isi Learning Hour yang disetujui, 1 sampai 30.000 menit.'], ['Sertifikat', 'Sudah diputuskan orang lain', 'Sertifikat ini sudah diputuskan.'], ['Pendaftaran', 'Alasan kurang dari 10 huruf', 'Tombol tolak tidak bisa diklik'], ['Pembayaran', 'Ditolak tanpa alasan', 'Isi alasan penolakan'], ['Pembayaran', 'Corporate Wallet, bukan Admin Pusat', 'Pembayaran dari Corporate Wallet hanya bisa diputuskan Admin Corpu Pusat.'], ['Trainer', 'Sudah diputuskan', 'Trainer ini tidak menunggu verifikasi.']] }],
  },
  'a-rekomendasi': {
    shotForms: { path: '/crpu/rekomendasi', prep: ['Tambah kursus'] },
    checks: [{ title: 'Validasi rekomendasi', rows: [['Kursus', 'Kosong, belum terbit, atau diarsipkan', 'Pilih kursus yang sudah terbit.'], ['Kursus', 'Sudah ada di daftar', 'Kursus ini sudah ada di daftar.'], ['Daftar', 'Sudah 8 kursus aktif', 'Daftar sudah berisi 8 kursus. Hapus salah satu dulu.'], ['Alasan', 'Kosong', 'Tuliskan alasan yang tampil ke peserta.'], ['Mulai tampil', 'Kosong', 'Isi tanggal mulai tampil.'], ['Selesai tampil', 'Sebelum mulai', 'Tanggal selesai harus sesudah tanggal mulai.'], ['Batas waktu', 'Daftar Wajib, tetapi kosong', 'Isi batas waktu untuk daftar Wajib.'], ['Batas waktu', 'Sebelum mulai tampil', 'Batas waktu harus sesudah tanggal mulai.'], ['Fungsi', 'Bukan dari rumpun yang dipilih', 'Fungsi jabatan harus dari rumpun yang dipilih.'], ['Entitas', 'Di luar cakupan', 'Sasaran entitas di luar cakupan daftar ini.'], ['Ubah daftar', 'Daftar milik entitas di atas', 'Daftar ini diatur entitas di atas Anda.']] }],
  },
  'a-mitra': {
    forms: [
      { title: 'Form: Vendor', shot: { path: '/crpu/vendor', prep: ['Tambah Vendor'] }, fields: [['Nama Vendor', 'W', 'Nama perusahaan.', '', 'PT Mitra Latih Nusantara'], ['Terdaftar di entitas', 'W', 'Entitas pengelola.', 'Admin entitas ini dan di atasnya bisa mengatur.', ''], ['Tipe Vendor', 'W', 'Internal atau Eksternal.', '', ''], ['Berlaku mulai', 'W', 'Awal kontrak.', '', ''], ['Berlaku sampai', 'W', 'Akhir kontrak.', 'Tidak boleh sebelum mulai. Lewat tanggal ini otomatis Freeze.', ''], ['PIC, telepon, bidang', 'O', 'Kontak.', '', ''], ['Email', 'O', 'Email kontak.', 'Format harus benar bila diisi.', '']] },
      { title: 'Form: Ubah status Vendor', shot: { path: '/crpu/vendor', prep: ["js:document.querySelector('tbody tr').click()", 'Ubah status', 'Freeze'] }, fields: [['Status baru', 'W', 'Aktif, Freeze, atau Nonaktif.', 'Harus beda dari status sekarang. Aktif tidak bisa dipilih bila masa berlaku habis. Berlaku juga untuk Subcon di bawahnya.', ''], ['Alasan', 'K', 'Kenapa diubah.', 'Wajib minimal 5 huruf untuk Freeze dan Nonaktif; dibaca Vendor.', '']] },
      subconForm('/crpu/subcon', true),
      ...trainerForms('/crpu/trainer', 't4'),
    ],
    checks: [{ title: 'Validasi Vendor dan Subcon', rows: [['Nama', 'Kosong', 'Nama wajib diisi.'], ['Entitas', 'Vendor tanpa entitas', 'Pilih entitas tempat Vendor terdaftar.'], ['Tipe dan masa berlaku', 'Salah satunya kosong', 'Pesan di bawah isian yang kosong'], ['Masa berlaku', 'Sampai sebelum mulai', 'Tanggal berakhir harus sesudah tanggal mulai.'], ['Vendor induk', 'Subcon tanpa Vendor', 'Pilih Vendor induk.'], ['Status', 'Alasan kurang dari 5 huruf', 'Minimal 5 huruf'], ['Status Aktif', 'Masa berlaku habis', 'Masa berlaku Vendor sudah habis. Perpanjang tanggal berakhir lewat Ubah data.']] }, TRAINER_CHECKS],
  },
  'a-wallet': {
    forms: [
      { title: 'Form: Setel anggaran tahunan', shot: { path: '/crpu/wallet', prep: ['Setel anggaran'] }, fields: [['Tahun anggaran', 'W', 'Tahun berjalan atau tahun depan.', 'Tahun berjalan berlaku langsung. Tahun depan disimpan sebagai rencana dan berlaku 1 Januari.', ''], ['Total anggaran pembelajaran', 'W', 'Anggaran satu tahun.', 'Lebih dari 0. Hanya Admin Corpu Pusat dan Superadmin.', 'Rp 1.000.000.000.000'], ['Individual Wallet per orang', 'W', 'Saldo yang diterima setiap pegawai.', 'Dikali jumlah pegawai, tidak boleh melebihi total anggaran.', 'Rp 2.500.000'], ['Jumlah pegawai', 'A', 'Terisi dari data pegawai.', 'Bisa dikoreksi. Minimal 1.', '5.000'], ['Bagian Corporate Wallet (%)', 'W', 'Bagian dari sisa anggaran setelah Individual Wallet.', '0 sampai 100. Sisanya menjadi bagian Group Wallet.', '50'], ['Jatah per Group Wallet', 'A', 'Dibagi rata ke semua group dan anak perusahaan.', 'Bisa dikoreksi per baris. Jumlahnya tidak boleh melebihi bagian Group Wallet, dan tidak boleh lebih kecil dari yang sudah terpakai atau ditahan.', '']] },
      { title: 'Form: Buat wallet', shot: { path: '/crpu/wallet', prep: ['Wadah Wallet', 'Buat wallet'] }, fields: [['Nama wallet', 'W', 'Nama unik.', 'Tidak boleh sama dengan wallet lain.', 'Group Wallet Regional 2'], ['Jenis wallet', 'W', 'Corporate atau Group.', 'Corporate hanya Admin Pusat. Terkunci setelah dipakai membayar kelas.', ''], ['Entitas', 'A', 'Pemilik wallet.', 'Corporate otomatis PT Pelabuhan Indonesia (Persero).', ''], ['Group pemegang wallet', 'W', 'Pemilik anggaran.', '', ''], ['Group pengguna wallet', 'W', 'Yang boleh memakai.', 'Minimal satu. Terisi group pemegang lebih dulu.', ''], ['Saldo awal', 'W', 'Nominal awal.', 'Hanya Admin Pusat. Boleh 0, diambil dari anggaran yang belum dibagi. Wallet buatan Admin Entitas mulai dari Rp 0.', 'Rp 100.000.000'], ['Catatan', 'O', 'Misalnya sumber anggaran.', '', ''], ['Admin wallet', 'W', 'Peran dan entitas.', 'Minimal satu Admin Wallet, dan setiap admin punya entitas.', '']] },
      { title: 'Form: Ubah saldo wallet', shot: { path: '/crpu/wallet', prep: ['Wadah Wallet', 'Detail'] }, fields: [['Jenis perubahan', 'W', 'Tambah, Kurangi, atau Pindahkan.', 'Hanya Admin Corpu Pusat dan Superadmin.', ''], ['Wallet tujuan', 'W', 'Wallet penerima.', 'Hanya untuk Pindahkan. Wallet tujuan harus aktif.', ''], ['Jumlah', 'W', 'Nominal perubahan.', 'Lebih dari 0. Tambah paling banyak sebesar anggaran yang belum dibagi; Kurangi dan Pindahkan paling banyak sebesar saldo tersedia.', ''], ['Alasan', 'W', 'Kenapa saldo diubah.', 'Minimal 5 huruf. Tercatat di log audit.', 'Tambahan triwulan IV']] },
      { title: 'Form: Nominal Individual Wallet per orang', shot: { path: '/crpu/wallet', prep: ['Individual Wallet', 'Ubah nominal per orang'] }, fields: [['Nominal per orang', 'W', 'Nominal untuk semua pegawai.', 'Hanya Admin Pusat dan Superadmin. Berlaku langsung: saldo setiap pegawai naik atau turun sebesar selisihnya, tidak pernah di bawah Rp 0.', 'Rp 2.500.000'], ['Alasan', 'W', 'Kenapa nominal diubah.', 'Minimal 5 huruf. Tercatat di log audit.', '']] },
      { title: 'Form: Ganti saldo pegawai', shot: { path: '/crpu/wallet', prep: ['Individual Wallet', "js:document.querySelector('tbody input[type=checkbox]').click()", 'Ganti saldo pegawai'] }, fields: [['Pegawai', 'W', 'Centang pegawai di tabel.', 'Tombol aktif setelah ada yang dicentang. Hanya Admin Pusat dan Superadmin.', ''], ['Saldo baru', 'W', 'Nominal baru.', 'Boleh 0. Menggantikan saldo lama.', ''], ['Alasan', 'W', 'Kenapa saldo diganti.', 'Minimal 5 huruf. Tercatat di log audit.', '']] },
    ],
    checks: [{ title: 'Validasi wallet', rows: [['Nama', 'Kosong', 'Nama wallet tidak boleh kosong'], ['Nama', 'Sudah ada', 'Nama wallet sudah dipakai.'], ['Jenis', 'Corporate, bukan Admin Pusat', 'Corporate Wallet hanya bisa dibuat Admin Corpu Pusat.'], ['Jenis', 'Diubah setelah dipakai', 'Jenis wallet tidak bisa diubah karena sudah dipakai membayar kelas.'], ['Group pemegang', 'Kosong', 'Harus memilih satu group pemegang wallet'], ['Group pengguna', 'Kosong', 'Harus memilih minimal satu group pengguna wallet'], ['Saldo awal', 'Kosong atau minus', 'Saldo awal tidak boleh kosong'], ['Admin', 'Tidak ada Admin Wallet', 'Harus memilih minimal satu Admin Wallet'], ['Admin', 'Entitas kosong', 'Pilih entitas untuk setiap admin wallet'], ['Anggaran', 'Total kosong', 'Isi total anggaran.'], ['Anggaran', 'Individual Wallet melebihi total', 'Individual Wallet melebihi total anggaran.'], ['Anggaran', 'Jatah Group Wallet melebihi bagiannya', 'Pembagian Group Wallet lebih dari bagiannya.'], ['Anggaran', 'Jatah di bawah yang sudah terpakai atau ditahan', 'Ada jatah Group Wallet yang lebih kecil dari saldo yang sudah terpakai atau ditahan.'], ['Ubah saldo', 'Jumlah kosong atau 0', 'Isi jumlah lebih dari Rp 0.'], ['Ubah saldo', 'Alasan kosong', 'Isi alasan perubahan saldo (minimal 5 huruf).'], ['Ubah saldo', 'Tambah melebihi anggaran', 'Bagian anggaran yang belum dibagi tinggal sekian. Naikkan total anggaran lewat Setel anggaran, atau kurangi saldo wallet lain lebih dulu.'], ['Ubah saldo', 'Tambah ke wallet nonaktif', 'Wallet nonaktif tidak bisa ditambah saldonya.'], ['Ubah saldo', 'Kurangi atau Pindahkan melebihi saldo tersedia', 'Saldo tersedia hanya sekian (sebagian sedang ditahan untuk kelas terbit).'], ['Ubah saldo', 'Bukan Admin Pusat', 'Perubahan saldo hanya bisa dilakukan Admin Corpu Pusat.'], ['Nominal per orang', 'Sama dengan sekarang', 'Nominal per orang tidak berubah.'], ['Ganti saldo', 'Saldo kosong', 'Isi saldo baru.']] }],
  },
  'a-sertifikat': {
    forms: [
      { title: 'Form: Buat sertifikat', shot: { path: '/crpu/sertifikat', prep: ['Buat sertifikat'] }, fields: [['Nama kursus atau pelatihan', 'W', 'Judul di sertifikat.', '', ''], ['Nama kelas atau angkatan', 'O', 'Keterangan tambahan.', '', ''], ['Tanggal terbit', 'W', 'Tanggal sertifikat.', '', ''], ['Template', 'W', 'Pilih template.', 'Hanya template aktif.', ''], ['Peserta', 'W', 'Cari nama atau NIPP.', 'Minimal satu.', '']] },
      { title: 'Form: Template sertifikat', shot: { path: '/crpu/sertifikat/template/baru' }, fields: [['Nama template', 'W', 'Nama yang mudah dikenali.', '', 'Kelulusan K3 2026'], ['Deskripsi', 'O', 'Keterangan.', 'Maksimal 200 karakter.', ''], ['Kategori', 'W', 'Jenis sertifikat.', '', ''], ['Masa aktif', 'W', 'Jangka waktu atau seumur hidup.', 'Lebih dari 0 bila berjangka.', '4 tahun'], ['Nama penandatangan', 'W', 'Pilih dari menu Penandatangan atau isi manual.', 'Hanya penandatangan aktif yang bisa dipilih.', ''], ['NIPP penandatangan', 'O', 'Tampil di halaman verifikasi.', '4 sampai 10 angka.', ''], ['Jabatan penandatangan', 'W', 'Tampil di sertifikat.', '', ''], ['Desain', 'W', 'Susun teks, gambar, dan data otomatis.', 'Tidak boleh kosong. Gambar maksimal 5 MB. Komponen Tanda Tangan QR wajib ada dan tidak bisa dihapus.', '']] },
      { title: 'Form: Penandatangan', shot: { path: '/crpu/tanda-tangan', prep: ['Tambah penandatangan'] }, fields: [['Penandatangan', 'W', 'Pegawai terdaftar, atau isi manual untuk pejabat eksternal.', '', ''], ['NIPP', 'K', 'Nomor pegawai penandatangan.', 'Terisi otomatis untuk pegawai terdaftar. Isi manual: boleh kosong, 4 sampai 10 angka.', ''], ['Jabatan', 'W', 'Tampil di sertifikat dan halaman verifikasi.', '', ''], ['Entitas', 'A', 'Entitas penandatangan.', 'Mengikuti pegawai, boleh diganti.', ''], ['Instansi atau keterangan di atas tanda tangan', 'O', 'Tampil di atas QR Code.', '', '']] },
    ],
    checks: [{ title: 'Validasi sertifikat dan template', rows: [['Buat sertifikat', 'Nama kosong', 'Isi nama kursus atau pelatihan'], ['Buat sertifikat', 'Tanggal kosong', 'Isi tanggal terbit'], ['Buat sertifikat', 'Template kosong', 'Pilih template'], ['Buat sertifikat', 'Peserta kosong', 'Pilih minimal satu peserta'], ['Template', 'Nama kosong', 'Isi nama template'], ['Template', 'Deskripsi lebih dari 200', 'Maksimal 200 karakter'], ['Template', 'Penandatangan kosong', 'Isi nama penandatangan'], ['Template', 'Jabatan penandatangan kosong', 'Isi jabatan penandatangan'], ['Template', 'NIPP bukan 4 sampai 10 angka', 'NIPP hanya angka, 4 sampai 10 digit'], ['Template', 'Menghapus Tanda Tangan QR', 'Tanda Tangan QR wajib ada di sertifikat, jadi tidak bisa dihapus.'], ['Template', 'Masa aktif kosong atau 0', 'Isi masa aktif'], ['Template', 'Desain kosong', 'Desain sertifikat masih kosong.'], ['Hapus template', 'Dipakai kelas', 'Template dipakai di … kelas. Nonaktifkan saja supaya kelas baru tidak memakainya.']] }, { title: 'Validasi penandatangan', rows: [['Penandatangan', 'Kosong', 'Pilih pegawai penandatangan / Isi nama penandatangan'], ['NIPP', 'Bukan 4 sampai 10 angka', 'NIPP hanya angka, 4 sampai 10 digit'], ['Jabatan', 'Kosong', 'Isi jabatan']] }],
  },
  'x-role': {
    forms: [
      { title: 'Form: Tambah role', shot: { path: '/admin/user-role', prep: ['Role Management', 'Tambah Role'] }, fields: [['Tipe Role', 'W', 'Pilih tipe.', 'Menentukan Package Entitas. Tidak bisa diganti setelah dibuat.', ''], ['Package Entitas', 'K', 'Pilih entitas.', 'Hanya untuk tipe per entitas; lainnya otomatis.', ''], ['Nama Role', 'A', 'Dibuat sistem.', 'Dari entitas, tipe role, dan modul.', ''], ['Deskripsi', 'W', 'Penjelasan role.', 'Maksimal 150 karakter.', ''], ['List Akses Menu', 'W', 'Centang menu dan haknya.', 'Minimal satu menu, dan setiap menu punya minimal satu hak.', '']] },
      { title: 'Form: Undang user', shot: { path: '/admin/user-role', prep: ['User Management', 'User Invitation List', 'Kirim Invitation'] }, fields: [['Tipe User', 'W', 'Internal atau External.', '', ''], ['NIPP', 'K', 'Nomor pegawai, lalu cek.', 'Internal; nama terisi dari data MDM.', ''], ['Nama', 'K', 'Nama lengkap.', 'External diisi sendiri.', ''], ['Email', 'W', 'Alamat email.', 'Format benar; belum punya akun atau undangan aktif.', '']] },
      { title: 'Form: Review pendaftaran user', shot: { path: '/admin/user-role', prep: ['User Management', 'Review Signup User', "js:[...document.querySelectorAll('tbody button')].find((b) => b.innerText.trim() === 'Review').click()", 'Approve'] }, fields: [['Keputusan', 'W', 'Approve atau Reject.', '', ''], ['Tanggal masa aktif SK Posisi Terakhir', 'K', 'Pilih tanggal.', 'Wajib bila menyetujui pegawai internal; mulai hari ini.', ''], ['Alasan Reject', 'K', 'Kenapa ditolak.', 'Wajib bila ditolak.', '']] },
      { title: 'Form: Assign role', shot: { path: '/admin/user-role', prep: ['User Management', 'User List', "js:document.querySelector('tbody [aria-label^=Aksi]').click()", 'Assign'] }, fields: [['Role', 'W', 'Pilih satu atau lebih.', 'User eksternal hanya bisa role mitra; pegawai internal tidak bisa role mitra.', '']] },
      { title: 'Form: Keputusan permintaan role', shot: { path: '/admin/user-role', prep: ['Role Management', 'Review Request Role', 'Reject'] }, fields: [['Catatan atau alasan reject', 'K', 'Tulis alasan.', 'Wajib 10 sampai 150 karakter bila ditolak.', '']] },
    ],
    checks: [{ title: 'Validasi role', rows: [['Tipe Role', 'Kosong', 'Tipe Role harus diisi'], ['Tipe Role', 'Role yang sama sudah ada', 'Role … sudah ada. Ubah role yang ada.'], ['Package Entitas', 'Kosong', 'Package Entitas harus diisi'], ['Deskripsi', 'Kosong', 'Deskripsi harus diisi'], ['Akses', 'Tidak ada yang dicentang', 'Minimal 1 Sub Menu dan 1 Permission harus dipilih'], ['Akses', 'Menu tanpa hak', 'Setiap Sub Menu yang dipilih harus punya minimal 1 Permission'], ['Super Admin', 'Akses User & Role dicabut', 'Akses User & Role Management pada role Super Admin tidak bisa dicabut.'], ['Permintaan role', 'Alasan reject kurang dari 10', 'Alasan reject minimal 10 karakter.']] }, { title: 'Validasi user', rows: [['NIPP', 'Tidak ada', 'Tidak ditemukan di MDM'], ['Email', 'Formatnya salah', 'Format email tidak valid'], ['Email', 'Sudah punya akun', 'User ini sudah punya akun Portaverse.'], ['Email', 'Undangan masih aktif', 'Undangan untuk email ini masih aktif.'], ['Pendaftaran', 'Disetujui tanpa tanggal SK', 'Tanggal masa aktif SK harus diisi'], ['Pendaftaran', 'Ditolak tanpa alasan', 'Alasan reject harus diisi'], ['Assign role', 'Tidak ada role', 'Pilih minimal satu role.'], ['Arsip', 'Akun Superadmin sendiri', 'Akun Superadmin Anda sendiri tidak bisa diarsipkan.']] }],
  },
  't-nilai': {
    table: EVAL3_TABLE,
    process: [['Sistem', 'Membuka tahap sesuai jadwal kelas', 'Notifikasi ke atasan', 'Jadwal dihitung sejak bawahan menyelesaikan kelas'], ['Atasan', 'Klik Nilai di Tim Saya', 'Form satu halaman', ''], ['Atasan', 'Jawab semua pernyataan', 'Draft tersimpan otomatis', 'Catatan opsional'], ['Atasan', 'Kirim penilaian', 'Tercatat dan tidak bisa diubah', 'Ditolak bila ada yang belum dijawab'], ['Sistem', 'Memberi tahu bawahan', 'Bawahan melihat rata-rata saja', '']],
    forms: [{ title: 'Form: Evaluasi Level 3', shot: { path: '/tim/nilai/e-l3-p3-3' }, fields: [['Pernyataan', 'W', 'Pilih Sangat setuju sampai Sangat tidak setuju.', 'Semua pernyataan wajib dijawab.', 'Setuju'], ['Catatan', 'O', 'Contoh perilaku dan dukungan yang diperlukan.', 'Dibaca Admin Corpu. Vendor dan bawahan tidak melihatnya.', '']] }],
    rules: [['Tahap belum dibuka', 'Tampil sebagai Akan datang dan belum bisa diisi.'], ['Lebih dari 30 hari sejak dibuka', 'Status Terlambat, tetapi tetap bisa diisi. Admin diberi tahu.'], ['14 hari belum diisi', 'Anda diingatkan.'], ['Bawahan belum selesai kelas', 'Jadwal tahap belum dihitung.']],
    checks: [{ title: 'Validasi penilaian', rows: [['Pernyataan', 'Ada yang belum dijawab', 'Pilih salah satu jawaban'], ['Penilaian', 'Sudah dikirim', 'Penilaian tahap ini sudah dikirim.'], ['Penilaian', 'Belum waktunya', 'Penilaian tahap ini belum dibuka.']] }],
    faq: [...EVAL3_FAQ, ['Bisa mengubah penilaian?', 'Tidak setelah dikirim. Sebelum itu tersimpan sebagai draft.'], ['Apakah bawahan melihat jawaban saya?', 'Tidak. Bawahan hanya melihat rata-rata nilainya.']],
  },
  'a-eval3': { table: EVAL3_TABLE, faq: EVAL3_FAQ, rules: [['Kursus punya lebih dari satu kelas Level 3', 'Ringkasan semua kelas tampil dulu; klik satu kelas untuk peserta dan jawabannya.'], ['Peserta belum punya data atasan', 'Penilaian belum bisa diisi; jumlahnya ditampilkan. Data atasan diatur di TMS, bukan di LMS.'], ['Tahap dibuka', 'Atasan diberi tahu, lalu diingatkan setelah 14 hari dan saat terlambat.'], ['Unduh Excel', 'Mengikuti saringan. Admin mendapat catatan atasan.']] },
  'v-eval3': { table: EVAL3_TABLE, faq: EVAL3_FAQ, rules: [['Kelas Level 3', 'Tombol Hasil Evaluasi Level 3 muncul di daftar kelas.'], ['Catatan atasan', 'Hanya dilihat Admin Corpu.'], ['Unduh Excel', 'Mengikuti saringan, tanpa catatan atasan.']] },
  'x-sap': {
    process: [['Superadmin', 'Klik Jalankan sinkronisasi', 'Sistem menarik sertifikat dari SAP', 'Selain Superadmin tidak bisa menjalankan'], ['Sistem', 'Menyimpan yang baru', 'Data yang sudah ada tidak digandakan', ''], ['Pegawai', 'Menerima notifikasi', 'Sertifikat terlihat di Pengembangan Saya', '']],
    checks: [{ title: 'Validasi sinkronisasi', rows: [['Jalankan', 'Bukan Superadmin', 'Sinkronisasi hanya bisa dijalankan Superadmin.']] }],
  },
};
