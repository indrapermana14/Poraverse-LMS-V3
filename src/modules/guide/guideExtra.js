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
  ['Keahlian', 'Kurang dari tiga', 'Isi minimal 3 keahlian'],
  ['Keahlian', 'Dipilih dua kali', 'Keahlian tidak boleh sama'],
  ['Keahlian (ubah profil)', 'Trainer sedang mengajukan perubahan', 'Trainer sedang mengajukan perubahan keahlian, jadi keahliannya belum bisa diubah dari sini.'],
  ['Email (ubah profil)', 'Formatnya salah', 'Format email belum benar'],
] };
const materialParts = { forms: [
  { ...MATERIAL_FORMS[0], title: 'Form: Chapter', shot: { topic: 'f-materi', n: 2 } },
  { ...MATERIAL_FORMS[1], title: 'Form: Pre-test, post-test, dan soal', shot: { topic: 'f-materi', n: 1 } },
] };
const MATERIAL_ROWS = MATERIAL_CHECKS.rows.slice(2);
const subconForm = (path, admin) => ({ title: 'Form: Subcon', shot: { path, prep: ['Tambah Subcon'] }, fields: [
  ['Nama Subcon', 'W', 'Nama lembaga.', '', 'CV Mitra Materi Edukasi'],
  ['Tipe Subcon', 'W', 'Internal atau Eksternal.', 'Internal boleh beberapa akun; Eksternal hanya satu akun.', 'Eksternal'],
  ['Vendor induk', admin ? 'W' : 'A', 'Vendor yang membawahi Subcon.', admin ? 'Status Vendor ikut berlaku untuk Subcon di bawahnya.' : 'Otomatis Vendor Anda.', ''],
  ['PIC dan bidang', 'O', 'Kontak Subcon.', '', ''],
  ['Email', 'O', 'Email kontak.', 'Format harus benar bila diisi.', 'nama@contoh.id'],
  ['Berlaku mulai', 'W', 'Awal kontrak Subcon.', '', ''],
  ['Berlaku sampai', 'K', 'Akhir kontrak Subcon.', 'Wajib kecuali Berlaku selamanya dicentang. Tidak boleh sebelum mulai. Lewat tanggal ini Subcon otomatis Nonaktif.', ''],
  ['Berlaku selamanya', 'O', 'Kontrak tanpa tanggal berakhir.', 'Dicentang: Berlaku sampai dikosongkan dan Subcon tidak pernah dinonaktifkan otomatis.', ''],
] });
const subconStatusForm = (path, admin) => ({ title: 'Form: Ubah status Subcon', shot: { path, prep: ["js:document.querySelector('tbody tr').click()", 'Ubah status', 'Freeze'] }, fields: [
  ['Status baru', 'W', 'Aktif, Freeze, atau Nonaktif.', 'Harus beda dari status sekarang. Freeze dan Nonaktif: tidak bisa dipilih untuk kelas baru dan tidak bisa membuat pengajuan; tugas yang sudah ada tetap berjalan.', ''],
  ['Berlaku sampai', 'K', 'Tanggal berakhir yang baru.', 'Muncul dan wajib saat memilih Aktif untuk Subcon yang masa berlakunya habis. Minimal hari ini.', ''],
  ['Alasan', 'K', 'Kenapa diubah.', `Wajib minimal 5 huruf untuk Freeze dan Nonaktif. Dikirim ke Subcon${admin ? ', Vendor induknya,' : ''} dan Admin Corpu Pusat.`, 'Dokumen legal sedang diperbarui'],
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
  ['Format unduhan', 'W', 'Excel (.xlsx).', 'Tombol Unduh mati bila tidak ada data.', 'Excel'],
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
  ['Kelas Offline, Corporate/Group Wallet, kota berbeda', 'Peserta wajib perlu izin atasan sebelum resmi terdaftar.'],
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

// ---- Rilis 1.25.0: kelas berjalan, penilaian, forum, kalender, profil mitra, klaim LH ----
const GRADING = (who) => ({
  process: [
    ['Peserta', 'Mengirim pre-test atau post-test yang berisi soal essay atau unggah file', 'Status Menunggu penilaian; soal pilihan langsung dinilai', 'Nilai akhir dan kelulusan belum keluar'],
    ['Sistem', 'Memasukkan jawaban ke Penilaian Tes', 'Tampil di tab Perlu dinilai dan di kartu Perlu dinilai', ''],
    [who, 'Klik Nilai, baca jawaban, isi poin tiap soal essay dan unggah file', 'Hitungan nilai diperbarui langsung', 'Poin kosong atau di luar 0 sampai poin maksimal ditolak'],
    [who, 'Pilih trainer penilai, tulis catatan bila perlu, klik Simpan nilai', 'Nilai akhir dan Lulus/Belum lulus tersimpan, peserta diberi tahu', ''],
    ['Sistem', 'Melanjutkan kelas peserta', 'Post-test lulus: penilaian kelas terbuka; semua langkah selesai: kelas selesai dan sertifikat terbit', 'Belum lulus dan kesempatan masih ada: peserta boleh mengulang'],
    [who, 'Mengubah nilai dari tab Sudah dinilai (bila perlu)', 'Peserta diberi tahu nilainya diperbarui; perubahan tercatat di riwayat', ''],
  ],
  forms: [{ title: 'Form: Nilai jawaban', shot: { path: '/crpu/penilaian?buka=ts-sample-2' }, fields: [
    ['Jawaban soal pilihan', 'A', 'Sudah dinilai otomatis.', 'Tidak bisa diubah penilai.', ''],
    ['Poin untuk jawaban ini', 'W', 'Isi poin tiap soal essay dan unggah file.', 'Angka 0 sampai poin maksimal soal yang tertulis di sebelahnya.', '8 dari 10 poin'],
    ['Buka berkas', 'O', 'Membuka berkas jawaban unggah file.', 'Prototype: berkas contoh belum bisa dibuka.', ''],
    ['Hitungan nilai', 'A', 'Poin didapat dibagi poin maksimal, dikali 100.', 'Dibandingkan dengan batas lulus kelas.', '85 (lulus)'],
    ['Trainer penilai', 'W', 'Trainer kelas yang menilai, atau Dinilai langsung oleh saya.', 'Hanya trainer kelas ini yang bisa dipilih. Tercatat di riwayat penilaian.', ''],
    ['Catatan untuk peserta', 'O', 'Masukan untuk peserta.', 'Dibaca peserta bersama nilainya.', 'Jawaban sudah tepat, tambahkan contoh di lapangan.'],
  ] }],
  checks: [{ title: 'Validasi penilaian', rows: [
    ['Poin', 'Kosong', 'Isi poin untuk soal N.'],
    ['Poin', 'Kurang dari 0 atau lebih dari poin maksimal', 'Poin soal N harus antara 0 dan (poin maksimal).'],
    ['Trainer penilai', 'Belum dipilih', 'Pilih trainer penilai, atau pilih "Dinilai langsung oleh saya".'],
    ['Trainer penilai', 'Bukan trainer kelas ini', 'Trainer penilai harus trainer kelas ini.'],
    ['Jawaban', 'Di luar cakupan Anda', 'Jawaban tidak ditemukan atau di luar cakupan Anda.'],
  ] }],
  rules: [
    ['Soal pilihan ganda dan pilihan lebih dari satu', 'Dinilai otomatis saat tes dikirim. Tes yang hanya berisi soal pilihan tidak masuk Penilaian Tes.'],
    ['Nilai akhir', 'Poin didapat ÷ poin maksimal × 100, lalu dibandingkan dengan batas lulus kelas.'],
    ['Nilai sudah disimpan', 'Masih bisa diubah dari tab Sudah dinilai. Peserta diberi tahu; setiap perubahan tercatat.'],
    ['Siapa yang menilai', 'Vendor penyelenggara kursus dan Admin Corpu dalam cakupannya. Nama trainer penilai dipilih penilai.'],
    ['Cakupan Admin', 'Admin Corpu Pusat: semua kursus. Admin Corpu Entitas: kursus entitasnya dan entitas di bawahnya.'],
    ['Pemberitahuan', 'Penilai tidak mendapat notifikasi saat jawaban masuk; periksa kartu Perlu dinilai secara berkala. Peserta diberi tahu saat nilai keluar atau diperbarui.'],
    ['Peserta menunggu penilaian', 'Pre-test yang menunggu tidak mengunci chapter. Post-test yang menunggu belum bisa diulang sampai nilainya keluar.'],
  ],
  table: ['Yang dilihat peserta', [['Menunggu penilaian', 'Jawaban sudah terkirim, nilai belum keluar.'], ['Lulus', 'Nilai akhir mencapai batas lulus.'], ['Belum lulus', 'Nilai akhir di bawah batas lulus; boleh mengulang bila kesempatan masih ada.']]],
  faq: [['Siapa yang menilai essay dan unggah file?', 'Vendor penyelenggara atau Admin Corpu, di menu Penilaian Tes. Nama trainer penilai dipilih saat menyimpan nilai.'], ['Bisakah nilai diubah setelah disimpan?', 'Bisa, dari tab Sudah dinilai. Peserta diberi tahu dan perubahan tercatat.'], ['Kenapa trainer yang saya cari tidak ada?', 'Hanya trainer kelas itu yang bisa dipilih. Bila kelas belum punya trainer, pilih Dinilai langsung oleh saya.']],
});

const REMOVE_RULE = ['Keluarkan peserta', 'Alasan wajib, minimal 10 huruf; dikirim ke peserta dan tercatat di Riwayat kursus. Kelas Individual Wallet: pembayaran dikembalikan penuh ke Individual Wallet, juga bila kelas sudah berjalan atau selesai. Kelas Corporate, Group, dan Entitas Wallet: tidak ada pengembalian saldo, karena anggarannya dihitung untuk seluruh rangkaian kursus.'];
const MOVE_RULE = ['Pindahkan peserta', 'Hanya ke kelas lain di kursus yang sama dengan metode pembayaran yang sama. Progres belajar dimulai dari awal: chapter, nilai tes, dan absensi tidak ikut pindah. Kelas Individual Wallet: pembayaran lama dikembalikan, harga kelas tujuan dipotong; peserta yang saldonya kurang tetap di kelas asal.'];
const PEOPLE = (who, path) => ({
  process: [
    [who, 'Buka daftar peserta kelas', 'Status, progres chapter, waktu belajar, dan sertifikat tiap peserta', ''],
    [who, 'Tambah peserta: cari pegawai, centang, Tambahkan peserta', 'Corporate Wallet: langsung terdaftar tanpa bayar. Group dan Entitas Wallet: mengikuti alur persetujuan pendaftarannya', 'Kelas tatap muka di luar kota kantor: menunggu izin atasan lebih dulu'],
    [who, 'Keluarkan peserta dengan alasan', 'Peserta keluar dari kelas dan diberi tahu', 'Peserta yang sudah selesai kelas tidak bisa dikeluarkan'],
    [who, 'Centang peserta, Pindahkan, pilih kelas tujuan, centang persetujuan', 'Peserta pindah dan diberi tahu', 'Kelas tujuan yang tidak memenuhi syarat tidak bisa dipilih; alasannya tertulis'],
    [who, 'Absensi: isi Hadir/Tidak hadir di kolom tiap chapter, Simpan absensi', 'Absensi tersimpan; bisa diunduh', 'Chapter yang sudah diselesaikan peserta otomatis Hadir'],
  ],
  forms: [
    { title: 'Form: Tambah peserta', shot: { path, prep: ['Tambah peserta'] }, fields: [
      ['Cari nama, NIPP, atau unit kerja', 'O', 'Cari pegawai.', '', '118734'],
      ['Pegawai', 'W', 'Centang satu atau lebih pegawai.', 'Pegawai bertanda Sudah terdaftar tidak bisa dipilih. Jumlahnya tidak boleh melebihi sisa kuota.', ''],
    ] },
    { title: 'Form: Keluarkan peserta dari kelas', shot: { path, prep: ['Keluarkan'] }, fields: [
      ['Alasan mengeluarkan', 'W', 'Kenapa peserta dikeluarkan.', 'Minimal 10 huruf. Dikirim ke peserta dan tercatat di Riwayat kursus.', 'Peserta dimutasi ke unit lain'],
    ] },
    { title: 'Form: Pindahkan peserta ke kelas lain', fields: [
      ['Kelas tujuan (kursus yang sama)', 'W', 'Klik satu kelas.', 'Tidak bisa: kelas asal, diarsipkan, Freeze, sudah selesai, dibatalkan, metode pembayaran berbeda, atau kuota penuh.', 'Batch 2 — Surabaya'],
      ['Saya paham progres belajar peserta dimulai dari awal di kelas tujuan.', 'W', 'Centang.', 'Tombol Pindahkan N peserta aktif setelah dicentang.', ''],
    ] },
    { title: 'Isian: Absensi per chapter', fields: [
      ['Peserta / Trainer', 'W', 'Pilih absensi peserta atau trainer.', '', ''],
      ['Chapter', 'O', 'Semua chapter atau satu chapter.', 'Awalnya Semua chapter.', 'Semua chapter'],
      ['Kehadiran', 'W', 'Hadir atau Tidak hadir.', 'Kosong = belum diisi. Chapter yang selesai dihitung Hadir (otomatis); isian manual lebih diutamakan.', 'Hadir'],
      ['Keterangan', 'O', 'Catatan singkat, misalnya alasan tidak hadir.', 'Diisi di tampilan satu chapter. Maksimal 200 karakter.', 'Sakit, ada surat dokter'],
    ] },
  ],
  checks: [{ title: 'Validasi peserta dan absensi', rows: [
    ['Tambah peserta', 'Belum ada pegawai dipilih', 'Pilih minimal satu pegawai.'],
    ['Tambah peserta', 'Melebihi sisa kuota', 'Sisa kuota … kursi, sedangkan Anda memilih … pegawai baru. Kurangi pilihan.'],
    ['Tambah peserta', 'Semua sudah terdaftar', 'Semua pegawai yang dipilih sudah terdaftar di kelas ini.'],
    ['Keluarkan', 'Alasan kurang dari 10 huruf', 'Tuliskan alasan mengeluarkan peserta, minimal 10 huruf.'],
    ['Keluarkan', 'Peserta sudah selesai kelas', 'Peserta sudah menyelesaikan kelas. Sertifikat dan Learning Hour-nya tetap tercatat, jadi tidak bisa dikeluarkan.'],
    ['Pindahkan', 'Kelas tujuan belum dipilih', 'Pilih kelas tujuan.'],
    ['Pindahkan', 'Kelas tujuan tidak memenuhi syarat', 'Kelas tujuan tidak bisa dipilih: (alasannya).'],
    ['Pindahkan', 'Kursi tujuan kurang', 'Kelas tujuan hanya punya … kursi kosong, sedangkan Anda memilih … peserta.'],
    ['Simpan absensi', 'Tidak ada yang berubah', 'Belum ada perubahan absensi.'],
    ['Simpan absensi', 'Subcon', 'Anda hanya bisa melihat absensi.'],
  ] }],
  rules: [
    ['Tambah peserta', 'Hanya kelas Corporate, Group, atau Entitas Wallet yang belum selesai, tidak Freeze, dan tidak dibatalkan. Kelas Entitas Wallet hanya untuk pegawai entitas pemilik wallet. Kelas Individual Wallet: peserta mendaftar sendiri dari katalog.'],
    REMOVE_RULE, MOVE_RULE,
    ['Peserta membatalkan sendiri', 'Hanya kelas Individual Wallet, sebelum kelas mulai. Peserta yang mendaftar sendiri langsung batal; peserta wajib mengajukan penolakan ke Admin Corpu (menu Persetujuan). Saldo kembali penuh.'],
    ['Aturan saldo pindah kelas', 'Pengembalian dan pemotongan saldo saat memindahkan peserta masih menunggu keputusan BPO.'],
    ['Absensi', 'Tidak memengaruhi kelulusan atau sertifikat. Perubahan yang belum disimpan tetap ada saat pindah halaman, chapter, atau tampilan, sampai Anda klik Simpan absensi atau Batalkan.'],
    ['Siapa yang bisa mengubah', 'Admin Corpu dalam cakupannya dan Vendor penyelenggara. Subcon hanya melihat.'],
  ],
  faq: [['Kenapa tombol Tambah peserta tidak bisa diklik?', 'Kelas memakai Individual Wallet, sudah selesai, sedang Freeze, atau dibatalkan. Alasannya tertulis di dekat tombol.'], ['Apa yang terjadi pada progres peserta yang dipindahkan?', 'Dimulai dari awal di kelas tujuan. Chapter, nilai tes, dan absensi di kelas asal tidak ikut pindah.'], ['Apakah absensi menentukan kelulusan?', 'Tidak. Kelulusan dan sertifikat tetap mengikuti chapter, tes, dan penilaian kelas.']],
});

const FORUM_X = {
  rules: [['Panjang tulisan', 'Paling banyak 1.000 karakter.'], ['Balasan', 'Hanya satu tingkat: balasan tidak bisa dibalas lagi.'], ['Kapan bisa menulis', 'Forum kelas dan chapter: selama kelas berjalan. Forum kursus: selama ada kelas yang berjalan. Setelah itu atau selama Freeze, hanya bisa dibaca.'], ['Menyembunyikan', 'Hanya penyelenggara kursus (Admin Corpu dalam cakupan, Vendor penyelenggara, Subcon kelas itu). Alasan minimal 10 karakter, terlihat oleh penulis.'], ['Menghapus', 'Penulis bisa menghapus tulisannya sendiri selama forum masih terbuka.'], ['Trainer', 'Menulis dan membalas di forum kelas dan chapter yang ia ajar, tidak bisa menyembunyikan tulisan orang lain.']],
  checks: [{ title: 'Validasi forum', rows: [['Tulisan', 'Kosong', 'Tulis dulu pertanyaan atau tanggapan Anda.'], ['Tulisan', 'Lebih dari 1.000 karakter', 'Tulisan terlalu panjang. Maksimal 1000 karakter.'], ['Sembunyikan', 'Alasan kurang dari 10 karakter', 'Tulis alasan minimal 10 karakter supaya penulis tahu apa yang perlu diperbaiki.'], ['Sembunyikan', 'Bukan penyelenggara', 'Hanya penyelenggara kursus ini yang bisa menyembunyikan tulisan.'], ['Hapus', 'Tulisan orang lain', 'Anda hanya bisa menghapus tulisan Anda sendiri.'], ['Hapus', 'Forum sudah ditutup', 'Forum sudah ditutup, tulisan tidak bisa dihapus lagi.'], ['Balas', 'Tulisan yang dibalas sudah dihapus', 'Tulisan yang dibalas sudah tidak tersedia.']] }],
};
const FORUM_MOD = { ...FORUM_X, forms: [{ title: 'Form: Sembunyikan tulisan', fields: [['Alasan', 'W', 'Kenapa tulisan disembunyikan.', 'Minimal 10 karakter. Terlihat oleh penulis.', 'Berisi nomor telepon pribadi']] }] };

const CALENDAR_X = {
  rules: [['Cakupan', 'Admin Corpu Pusat dan Superadmin: semua entitas. Admin Corpu Entitas: entitasnya dan di bawahnya. Vendor: kelas kursus miliknya dan kontraknya sendiri.'], ['Kelas diarsipkan', 'Tidak tampil.'], ['Kelas Freeze', 'Tampil dengan tanda Freeze.'], ['Jenis agenda disembunyikan', 'Klik lagi untuk menampilkannya.']],
};
const REMINDER_FORM = { title: 'Form: Atur pengingat', shot: { path: '/crpu/kalender', prep: ['Atur pengingat'] }, fields: [
  ['Kelas akan dimulai', 'W', 'Hari sebelum kelas mulai.', 'Bawaan H-7 dan H-1, ke peserta terdaftar.', '7, 1'],
  ['Kelas akan berakhir', 'W', 'Hari sebelum kelas selesai.', 'Bawaan H-7 dan H-1.', '7, 1'],
  ['Batas kursus penugasan', 'W', 'Hari sebelum batas kursus penugasan.', 'Bawaan H-30, H-7, dan H-1.', '30, 7, 1'],
  ['Materi belum siap', 'W', 'Hari sebelum kelas mulai.', 'Bawaan H-14, H-7, dan H-1, ke Subcon, Vendor, dan Admin.', '14, 7, 1'],
  ['Surat perjalanan dinas belum terbit', 'W', 'Hari sebelum kelas mulai.', 'Bawaan H-7.', '7'],
  ['Menunggu keputusan', 'W', 'Hari sejak pengajuan menunggu.', 'Bawaan 3 hari. Hanya satu angka.', '3'],
  ['Evaluasi Level 3 belum diisi', 'W', 'Hari sejak tahap dibuka.', 'Bawaan 14 hari.', '14'],
  ['Masa berlaku Vendor berakhir', 'W', 'Hari sebelum kontrak berakhir.', 'Bawaan H-30 dan H-7.', '30, 7'],
  ['Masa berlaku Subcon berakhir', 'W', 'Hari sebelum kontrak Subcon berakhir.', 'Bawaan H-30 dan H-7.', '30, 7'],
  ['Tutup buku wallet dan pembelian kursus', 'W', 'Hari sebelum tanggal di Jadwal Tutup Buku.', 'Bawaan H-30, H-7, dan H-1, ke semua Admin Corpu dan pegawai. Tidak dikirim bila jadwal tahun itu belum diatur.', '30, 7, 1'],
  ['Vendor dan Subcon masih Freeze', 'O', 'Pengingat ke Admin Corpu Pusat dan Entitas.', 'Setiap Senin dan Rabu selama masih ada yang Freeze. Harinya tetap; hanya bisa dinyalakan atau dimatikan.', ''],
  ['Tambah hari / Hapus hari ini', 'O', 'Menambah atau menghapus satu batas hari.', 'Angka bulat 1 sampai 90, tidak boleh sama dua kali.', ''],
  ['Dimatikan', 'O', 'Matikan pengingat itu.', 'Pengingat yang dimatikan tidak dikirim.', ''],
  ['Kembalikan ke bawaan', 'O', 'Per pengingat atau Kembalikan semua ke bawaan.', 'Yang sudah diubah bertanda Diubah dari bawaan.', ''],
] };
const REMINDER_X = {
  forms: [REMINDER_FORM],
  checks: [{ title: 'Validasi pengingat', rows: [['Hari', 'Tidak ada satu pun', 'Isi minimal satu hari.'], ['Hari', 'Ada kotak kosong', 'Isi semua kotak hari atau hapus yang kosong.'], ['Hari', 'Bukan angka bulat 1 sampai 90', 'Isi angka bulat 1 sampai 90 hari.'], ['Hari', 'Sama dua kali', 'Hari yang sama tidak boleh diisi dua kali.'], ['Menunggu keputusan', 'Lebih dari satu hari', 'Pengingat ini hanya punya satu batas hari.'], ['Simpan', 'Bukan Admin Pusat atau Superadmin', 'Pengingat hanya bisa diatur Superadmin atau Admin Corpu Pusat.']] }],
  rules: [['Siapa yang mengatur', 'Hanya Admin Corpu Pusat dan Superadmin. Berlaku untuk semua entitas.'], ['Pengingat yang sudah terkirim', 'Tidak dikirim ulang setelah jadwal diubah.'], ['Yang tidak diatur di sini', 'Batas beli kelas dan aturan wallet.']],
};

const PROFILE_FORMS = (path, owner) => [
  { title: 'Form: Ubah profil', shot: { path, prep: ['Ubah profil'] }, fields: [
    ['Logo dan Gambar sampul', 'O', 'Unggah gambar.', 'PNG atau JPG, maksimal 5 MB.', ''],
    ['Tentang', 'O', 'Profil singkat.', 'Maksimal 2.000 karakter.', ''],
    ['Alamat kantor', 'O', 'Alamat lengkap.', 'Maksimal 200 karakter.', ''],
    ['Situs web', 'O', 'Alamat situs.', 'Maksimal 120 karakter.', 'https://…'],
    ['Rumpun jabatan dan Bidang terkait', 'O', 'Bidang keahlian Anda.', 'Pilih dari daftar.', 'Keselamatan Kerja'],
    ['Nama, PIC, email, telepon, tipe, masa berlaku', 'A', `Diatur ${owner}.`, 'Tidak bisa diubah di sini.', ''],
  ] },
  { title: 'Form: Tambah kontak', shot: { path, prep: ['Tambah kontak'] }, fields: [['Nama kontak', 'W', 'Nama orang yang bisa dihubungi.', '', 'Rina Kartika'], ['Email', 'O', 'Email kontak.', 'Format harus benar.', ''], ['Telepon', 'O', 'Nomor telepon.', '8 sampai 15 angka.', '081234567890']] },
  { title: 'Form: Tambah galeri', shot: { path: `${path}?tab=galeri`, prep: ['Tambah galeri'] }, fields: [['Gambar', 'W', 'Pilih satu gambar.', '', ''], ['Judul', 'W', 'Judul gambar.', '3 sampai 80 huruf.', 'Pelatihan K3 Regional 2'], ['Deskripsi', 'O', 'Keterangan.', 'Maksimal 300 huruf.', '']] },
  { title: 'Form: Unggah dokumen', shot: { path: `${path}?tab=dokumen`, prep: ['Unggah dokumen'] }, fields: [['Berkas', 'W', 'PDF, DOC, DOCX, JPG, atau PNG.', 'Maksimal 10 MB per berkas. Nama dokumen tidak boleh sama.', 'company-profile.pdf']] },
];
const PROFILE_CHECKS = { title: 'Validasi profil', rows: [['Ubah profil', 'Bukan pemilik profil', 'Profil hanya bisa diubah oleh pemiliknya.'], ['Kontak', 'Nama kosong', 'Nama kontak wajib diisi.'], ['Kontak', 'Email salah', 'Email kontak tidak valid.'], ['Kontak', 'Telepon bukan 8 sampai 15 angka', 'Nomor telepon kontak tidak valid.'], ['Kontak', 'Sudah 10', 'Maksimal 10 kontak.'], ['Galeri', 'Gambar belum dipilih', 'Pilih satu gambar untuk galeri.'], ['Galeri', 'Judul di luar 3 sampai 80 huruf', 'Judul galeri 3–80 huruf.'], ['Galeri', 'Deskripsi lebih dari 300 huruf', 'Deskripsi maksimal 300 huruf.'], ['Galeri', 'Sudah 24 gambar', 'Galeri maksimal 24 gambar. Hapus yang lama dulu.'], ['Dokumen', 'Sudah 10 dokumen', 'Maksimal 10 dokumen. Hapus yang lama dulu.'], ['Dokumen', 'Nama sudah ada', 'Dokumen dengan nama ini sudah ada.']] };
const EVAL_FORM = (path) => ({ title: 'Form: Evaluasi mitra', shot: { path, prep: ['Beri evaluasi'] }, fields: [
  ['Periode evaluasi', 'W', 'Bulan yang dinilai.', 'Bulan berjalan atau 11 bulan sebelumnya, tidak sebelum mitra terdaftar. Satu evaluasi per bulan; memilih bulan yang sudah dinilai berarti memperbarui.', 'Desember 2026'],
  ['11 pertanyaan', 'W', 'Pilih Sangat kurang sampai Sangat baik.', 'Empat bagian: SLA (3), Pelaporan (3), Komunikasi (3), Dokumen penagihan (2). Semua wajib dijawab.', 'Baik'],
  ['Catatan untuk mitra', 'O', 'Masukan untuk mitra.', 'Maksimal 1.000 huruf. Dibaca mitra.', ''],
] });
const EVAL_CHECKS = { title: 'Validasi evaluasi', rows: [['Pertanyaan', 'Ada yang belum dijawab', 'Jawab semua 11 pertanyaan dulu.'], ['Periode', 'Di luar 12 bulan terakhir', 'Periode evaluasi tidak tersedia. Pilih bulan berjalan atau 11 bulan sebelumnya.'], ['Periode', 'Sebelum mitra terdaftar', 'Periode ini sebelum mitra terdaftar.'], ['Catatan', 'Lebih dari 1.000 huruf', 'Catatan maksimal 1000 huruf.']] };
const EVAL_RULES = [['Siapa memberi evaluasi', 'Admin Corpu untuk Vendor dan Subcon dalam cakupannya; Vendor untuk Subcon-nya sendiri.'], ['Satu per bulan', 'Memilih bulan yang sudah dievaluasi akan memperbarui evaluasi itu. Klik Ubah di Riwayat evaluasi untuk membukanya.'], ['Nilai di ringkasan', 'Evaluasi Admin Corpu adalah rata-rata 12 bulan terakhir; Penilaian peserta dari penilaian kelas.']];

const ACCOUNT_FORM = (path) => ({ title: 'Form: Undang akun', shot: { path: `${path}?tab=akun`, prep: ['Undang akun'] }, fields: [
  ['Karyawan internal atau User eksternal', 'W', 'Pilih kelompok orangnya.', 'Karyawan internal: pegawai grup Pelindo. User eksternal: orang luar yang sudah terdaftar di Portaverse.', 'Karyawan internal'],
  ['Nama', 'W', 'Cari nama, NIPP, atau email, lalu pilih.', 'Vendor dan Subcon mengetik minimal 3 huruf. Orang yang sudah menjadi akun mitra lain tidak bisa dipilih.', 'Dewi Anggraini'],
  ['Email dan Jabatan', 'A', 'Terisi dari daftar user.', '', ''],
  ['Peran akun', 'K', 'PIC utama atau Anggota.', 'Hanya untuk Internal. Akun pertama harus PIC utama. Akun Eksternal selalu PIC utama.', 'Anggota'],
] });
const ACCOUNT_CHECKS = { title: 'Validasi akun', rows: [['Nama', 'Belum dipilih', 'Pilih orangnya dari daftar user'], ['Terima undangan', 'Lewat 7 hari', 'Undangan sudah kedaluwarsa. Minta pengundang mengirim ulang undangan.'], ['Terima undangan', 'Sudah terhubung ke mitra lain', 'Akun Anda sudah terhubung ke mitra lain.'], ['Peran akun', 'Belum ada PIC utama', 'Akun pertama harus PIC utama.'], ['Undang akun', 'Eksternal, masih ada undangan', 'Kirim ulang atau batalkan undangan itu.'], ['Aktifkan kembali', 'Eksternal, sudah ada akun aktif', 'Eksternal hanya boleh punya satu akun, dan sudah dipakai …'], ['Tipe', 'Menjadi Eksternal, akun lebih dari satu', 'Sisakan satu lewat tab Akun dulu.'], ['Vendor atau Subcon', 'Sedang Nonaktif', 'Aktifkan dulu sebelum menambah akun.'], ['Nonaktifkan', 'Akun sendiri', 'Akun Anda sendiri tidak bisa dinonaktifkan. Minta PIC utama lain atau Admin Corpu.']] };
const ACCOUNT_RULES = [['Internal: beberapa akun', 'Vendor atau Subcon di grup Pelindo. Satu orang satu akun, dengan peran PIC utama atau Anggota.'], ['Eksternal: satu akun', 'Vendor atau Subcon di luar grup Pelindo. Bila orangnya berganti, undang penggantinya; akun lama nonaktif otomatis setelah penggantinya menerima undangan.'], ['PIC utama', 'Mengerjakan semuanya dan mengelola akun. Minimal satu harus aktif; boleh lebih dari satu.'], ['Anggota', 'Mengerjakan semuanya, tanpa mengelola akun.'], ['Siapa mengelola akun Vendor', 'PIC utama Vendor itu, Admin Corpu dalam cakupannya, dan Superadmin.'], ['Siapa mengelola akun Subcon', 'PIC utama Subcon itu, PIC utama Vendor induknya, Admin Corpu dalam cakupannya, dan Superadmin.'], ['Undangan', 'Berlaku 7 hari dan bisa dikirim ulang atau dibatalkan. Akun langsung aktif setelah penerima menekan Terima di notifikasinya. Ia memakai akun Portaverse yang sekarang, tanpa kata sandi baru.'], ['Orang yang keluar', 'Akunnya dinonaktifkan, tidak dihapus. Ia tidak bisa membuka panel Vendor atau Subcon lagi, tetapi namanya tetap ada di riwayat pekerjaan. Akses karyawannya tidak berubah.']];

const CONTENT_TOOLS = {
  rules: [
    ['Impor chapter', 'Satu baris per chapter. Kolom: No, Nama chapter, Tipe chapter (Artikel / Link / Video / Dokumen / Kuis), Learning Hours (menit), Isi artikel atau tautan materi, Ringkasan, Poin penting (pisahkan dengan |).'],
    ['Video, Dokumen, Kuis lewat impor', 'Hanya kerangkanya (nama, Learning Hours, ringkasan). Berkas dan soalnya dilengkapi di halaman materi. Video tidak bisa diimpor lewat tautan.'],
    ['Impor soal', 'Satu baris per soal. Kolom: No, Tipe soal, Pertanyaan, Pilihan A sampai F, Jawaban benar (huruf, misalnya B atau A,C). Pre-test dan post-test juga punya kolom Poin (0 sampai 100) dan Wajib diisi (Ya/Tidak).'],
    ['Berkas impor', 'CSV dari Excel (File > Save As > CSV UTF-8). Berkas .xlsx ditolak dengan petunjuk cara menyimpannya. Jangan ubah judul kolom templat.'],
    ['Pratinjau impor', 'Baris yang siap dan baris yang perlu diperbaiki ditampilkan dulu. Baris contoh di templat dilewati. Baris yang salah tidak ikut diimpor.'],
    ['Bagian sudah berisi', 'Pilih Tambahkan ke yang ada (di urutan paling akhir) atau Ganti semua (yang lama dihapus, ada konfirmasi).'],
    ['Duplikat', 'Salinan chapter atau soal ditambahkan tepat di bawah aslinya.'],
    ['Salin ke kelas lain', 'Hanya ke kelas di kursus yang sama yang materinya masih bisa Anda ubah. Chapter ditambahkan di urutan paling akhir. Untuk soal tes, pilih soal di kelas tujuan tetap ada (soal salinan di bawahnya) atau diganti (durasi tes ikut disalin).'],
  ],
  checks: [{ title: 'Validasi impor', rows: [
    ['Tipe chapter', 'Tidak dikenali', 'Tipe chapter "…" tidak dikenali.'],
    ['Learning Hours', 'Bukan angka', 'Learning Hours "…" bukan angka menit. Tulis angkanya saja, misalnya 45.'],
    ['Pertanyaan', 'Kosong', 'Pertanyaan wajib diisi.'],
    ['Pilihan', 'Kurang dari 2', 'Isi minimal 2 pilihan jawaban.'],
    ['Jawaban benar', 'Kosong', 'Jawaban benar wajib diisi dengan huruf pilihan yang terisi.'],
    ['Jawaban benar', 'Bukan huruf A sampai F', 'Jawaban benar "…" bukan huruf pilihan. Tulis huruf A sampai F.'],
    ['Jawaban benar', 'Menunjuk pilihan kosong', 'Jawaban benar … menunjuk pilihan yang masih kosong.'],
    ['Tipe soal', 'Tidak dikenali', 'Tipe soal "…" tidak dikenali. Pilih salah satu: ….'],
    ['Poin', 'Bukan 0 sampai 100', 'Poin "…" harus angka bulat 0 sampai 100.'],
    ['Essay atau Unggah file', 'Kolom pilihan diisi', 'Kolom pilihan dan jawaban benar tidak dipakai untuk soal ….'],
    ['Berkas', 'Masih .xlsx', 'Berkas ini masih berformat Excel (.xlsx). … pilih jenis "CSV UTF-8 (Comma delimited)", lalu unggah berkas .csv-nya.'],
  ] }],
  forms: [{ title: 'Form: Impor chapter dari berkas', shot: { path: '/subcon/materi/k79', prep: ['Impor chapter dari berkas'] }, fields: [
    ['Unduh templat', 'O', 'Templat Excel berisi judul kolom dan baris contoh.', 'Isi satu baris untuk satu chapter.', ''],
    ['Pilih berkas CSV', 'W', 'Berkas yang sudah diisi.', 'Disimpan sebagai CSV UTF-8.', 'chapter.csv'],
    ['Tambahkan / Ganti semua', 'K', 'Cara memasukkan hasil impor.', 'Muncul bila bagian ini sudah berisi.', 'Tambahkan ke yang ada'],
  ] }, { title: 'Form: Salin chapter ke kelas lain', shot: { path: '/subcon/materi/k79', prep: ['1. Persiapan inspeksi', 'Salin ke kelas lain'] }, fields: [
    ['Yang disalin', 'A', 'Isi chapter seperti yang terlihat sekarang, termasuk ringkasan dan poin penting.', '', ''],
    ['Kelas tujuan di kursus ini', 'W', 'Klik satu kelas.', 'Hanya kelas yang materinya masih bisa Anda ubah.', 'Batch 3 — Januari'],
  ] }],
};

export const EXTRA = {
  'a-penilaian': GRADING('Admin Corpu'),
  'v-penilaian': { ...GRADING('Vendor'), forms: GRADING('Vendor').forms.map((f) => ({ ...f, shot: { topic: 'a-penilaian', n: 'isian-1' } })) },
  'a-peserta': PEOPLE('Admin', '/crpu/kursus/c43?tab=peserta'),
  'v-peserta': { ...PEOPLE('Vendor'), forms: PEOPLE('Vendor').forms.map((f, i) => ({ ...f, shot: i < 2 ? { topic: 'a-peserta', n: `isian-${i + 1}` } : undefined })) },
  'p-forum': { ...FORUM_X, faq: [['Siapa yang bisa membaca tulisan saya?', 'Forum chapter dan kelas: peserta kelas Anda, trainernya, dan penyelenggara. Forum kursus: peserta semua batch dan pegawai yang membuka halaman kursus.'], ['Kenapa tidak bisa menulis di forum?', 'Kelas belum dimulai, sudah selesai, atau sedang Freeze. Tulisan lama tetap bisa dibaca.'], ['Kenapa tulisan saya disembunyikan?', 'Penyelenggara menilainya tidak sesuai. Alasannya tampil di tulisan Anda.']] },
  'a-forum': FORUM_MOD, 'v-forum': FORUM_MOD, 's-forum': FORUM_MOD,
  'a-kalender': { ...CALENDAR_X, ...REMINDER_X, rules: [...CALENDAR_X.rules, ...REMINDER_X.rules] },
  'v-kalender': CALENDAR_X,
  'v-profil': { forms: [...PROFILE_FORMS('/vendor/profil', 'Admin Corpu'), EVAL_FORM('/vendor/subcon/s1'), ACCOUNT_FORM('/vendor/profil')], checks: [PROFILE_CHECKS, EVAL_CHECKS, ACCOUNT_CHECKS], rules: [...EVAL_RULES, ...ACCOUNT_RULES] },
  's-profil': { forms: PROFILE_FORMS('/subcon/profil', 'Vendor induk atau Admin Corpu').map((f) => ({ ...f, shot: undefined })).concat(ACCOUNT_FORM('/subcon/profil')), checks: [PROFILE_CHECKS, ACCOUNT_CHECKS], rules: [...EVAL_RULES, ...ACCOUNT_RULES] },
  's-dashboard': { rules: [['Periode', 'Kelas dihitung menurut bulan mulainya; pengajuan menurut tanggal dibuat.'], ['Unduh', 'Unduh data menyimpan angka dashboard; Unduh di Rincian kelas menyimpan tabelnya sesuai kolom yang dipilih.'], ['Grafik', 'Arahkan kursor ke titik atau bagian grafik untuk melihat nilainya.']] },
  'b-peserta': TICKET_X, 'b-vendor': TICKET_X, 'b-subcon': TICKET_X, 'b-trainer': TICKET_X, 'b-atasan': TICKET_X, 'b-crpu': TICKET_X,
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
    forms: [{ title: 'Konfirmasi pembayaran', shot: { path: '/belajar/kursus/c31', setup: "d.wallets['u-peserta'].personal.balance = 5000000", prep: ['Daftar dan bayar'] }, fields: [['Dibayar dari, saldo, harga, sisa saldo', 'A', 'Periksa sebelum membayar.', 'Hanya kursus Individual Wallet berbayar. Saldo dipotong setelah klik Ya, bayar.', '']] }, { title: 'Isian: Batalkan pendaftaran', fields: [['Alasan', 'O', 'Kenapa Anda batal ikut.', 'Boleh kosong. Dibaca penyelenggara. Saldo Individual Wallet langsung dikembalikan penuh.', 'Jadwal bentrok dengan tugas kantor']] }, { title: 'Isian: Ajukan penolakan kursus wajib', fields: [['Alasan penolakan', 'W', 'Kenapa Anda menolak kelas wajib ini.', 'Minimal 10 huruf. Dibaca Admin Corpu saat memutuskan.', 'Materi ini sudah saya ikuti tahun lalu']] }],
    checks: [{ title: 'Validasi saat mendaftar', rows: [
      ['Kelas', 'Kelas atau kursus diarsipkan', 'Kelas ini sudah tidak dibuka.'],
      ['Kelas', 'Kelas atau kursus sedang Freeze', 'Pendaftaran kelas ini sedang ditutup sementara.'],
      ['Peserta', 'Sudah terdaftar', 'Anda sudah terdaftar di kelas ini.'],
      ['Kursi', 'Kuota penuh', 'Kuota kelas sudah penuh.'],
      ['Kelas penugasan', 'Anda bukan peserta wajib', 'Kelas ini khusus peserta penugasan (Target Wajib Kelas), jadi tidak bisa dibeli atau diikuti pegawai lain.'],
      ['Akses publik', 'Tidak publik dan Anda bukan peserta wajib', 'Kelas ini hanya untuk pegawai yang termasuk Target Wajib Kelas.'],
      ['Pembayaran', 'Saldo Individual Wallet kurang', 'Saldo wallet tidak cukup.'],
    ] }, { title: 'Validasi saat membatalkan atau menolak', rows: [
      ['Batalkan pendaftaran', 'Kelas sudah mulai', 'Kelas sudah dimulai. Hubungi Admin Corpu atau Vendor penyelenggara bila perlu membatalkan.'],
      ['Batalkan pendaftaran', 'Kelas wajib untuk Anda', 'Kelas ini wajib untuk Anda. Ajukan penolakan ke Admin Corpu.'],
      ['Ajukan penolakan', 'Alasan kurang dari 10 huruf', 'Tuliskan alasan penolakan, minimal 10 huruf.'],
      ['Ajukan penolakan', 'Masih ada pengajuan yang menunggu', 'Pengajuan penolakan Anda masih menunggu keputusan Admin Corpu.'],
    ] }],
  },
  'p-belajar': { shotForms: { path: '/belajar/kelas/e1', setup: "const e = d.enrollments.find((x) => x.id === 'e1'); const k = d.classes.find((x) => x.id === e.classId); Object.assign(e.progress, { preTest: { score: 80 }, chapters: Object.fromEntries(k.chapters.map((c) => [c.id, '2026-11-20'])), postTest: { score: 90, passed: true, attempts: 1 }, evaluation: null })", clip: 'Kirim penilaian' }, checks: [LEARN] },
  'p-wallet': {
    forms: [{ title: 'Form: Minta top up', shot: { path: '/belajar/perkembangan', prep: ['Minta top up'] }, fields: [['Jumlah', 'W', 'Nominal yang diminta.', 'Lebih dari 0.', 'Rp 500.000'], ['Keperluan', 'O', 'Untuk apa saldo dipakai.', 'Membantu Admin memutuskan.', 'Kursus Manajemen Risiko']] }],
    checks: [{ title: 'Validasi top up', rows: [['Jumlah', 'Kosong atau 0', 'Isi jumlah top up.']] }],
  },
  'p-sertifikat': {
    shotForms: { path: '/belajar/perkembangan?tab=sertifikat', prep: ['Tambah sertifikat', 'Klaim Learning Hour'] },
    checks: [{ title: 'Validasi Klaim Learning Hour', rows: [
      ['Nama sertifikasi', 'Kosong', 'Isi nama sertifikasi.'], ['Penyelenggara', 'Kosong', 'Isi penyelenggara.'],
      ['Tanggal kursus', 'Tanggal mulai atau selesai kosong', 'Isi tanggal mulai dan tanggal selesai kursus.'],
      ['Tanggal selesai kursus', 'Sebelum tanggal mulai', 'Tanggal selesai tidak boleh sebelum tanggal mulai.'],
      ['Tanggal selesai kursus', 'Setelah hari ini', 'Klaim hanya untuk kursus yang sudah selesai.'],
      ['Deskripsi kursus', 'Kosong', 'Ceritakan singkat apa yang dipelajari di kursus ini.'],
      ['Tanggal terbit sertifikat', 'Kosong', 'Isi tanggal terbit sertifikat.'],
      ['Tanggal terbit sertifikat', 'Sebelum kursus dimulai', 'Tanggal terbit sertifikat tidak boleh sebelum kursus dimulai.'],
      ['Berlaku hingga', 'Sebelum tanggal terbit', 'Tanggal berakhir tidak boleh sebelum tanggal terbit.'],
      ['Jumlah Learning Hour', 'Kosong, kurang dari 1, atau lebih dari 30.000 menit', 'Isi jumlah Learning Hour, 1 sampai 30.000 menit.'],
      ['Sertifikat', 'Belum diunggah', 'Unggah berkas sertifikat (PDF atau gambar).'],
      ['Klaim', 'Nomor sertifikat sudah tercatat', 'Nomor sertifikat ini sudah tercatat atas nama Anda (…). Satu pelatihan hanya bisa menambah Learning Hour satu kali.'],
      ['Klaim', 'Nama sama dan tanggalnya bertumpuk dengan klaim lain', 'Pelatihan "…" pada tanggal yang sama sudah pernah Anda klaim. Satu pelatihan hanya bisa menambah Learning Hour satu kali.'],
      ['Perbaiki dan kirim ulang', 'Klaim tidak sedang ditolak', 'Hanya klaim yang ditolak yang bisa diperbaiki.'],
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
  'v-materi': { forms: [...materialParts.forms, ...CONTENT_TOOLS.forms.map((f, i) => ({ ...f, shot: { topic: 's-materi', n: `isian-${i + 3}` } }))], rules: CONTENT_TOOLS.rules, checks: [{ title: 'Validasi materi', rows: [...MATERIAL_ROWS, ['Konfirmasi', 'Masih ada bagian belum lengkap', 'Masih ada … isian materi yang belum lengkap.'], ['Konfirmasi', 'Belum dikirim Subcon atau sudah siap', 'Materi ini tidak sedang menunggu konfirmasi.'], ['Ubah materi', 'Materi sudah siap', 'Materi kelas ini sedang tidak bisa diubah.'], ['Video', 'Berkas asli lebih dari 2 GB', 'Ukuran video … Berkas asli maksimal 2 GB.']] }, ...CONTENT_TOOLS.checks] },
  's-materi': { forms: [...materialParts.forms, ...CONTENT_TOOLS.forms], rules: CONTENT_TOOLS.rules, checks: [{ title: 'Validasi materi', rows: [...MATERIAL_ROWS, ['Kirim ke Vendor', 'Masih ada bagian belum lengkap', 'Masih ada … isian materi yang belum lengkap.'], ['Ubah materi', 'Sudah dikirim', 'Materi kelas ini sedang tidak bisa diubah.'], ['Video', 'Berkas asli lebih dari 2 GB', 'Ukuran video … Berkas asli maksimal 2 GB.']] }, ...CONTENT_TOOLS.checks] },
  'v-mitra': { forms: [subconForm('/vendor/subcon'), subconStatusForm('/vendor/subcon'), ...trainerForms('/vendor/trainer', 't4')], checks: [{ title: 'Validasi Subcon', rows: [['Nama', 'Kosong', 'Nama wajib diisi.'], ['Email', 'Formatnya salah', 'Pesan format email di bawah isian'], ['Masa berlaku', 'Mulai kosong, atau sampai kosong tanpa Berlaku selamanya', 'Lengkapi masa berlaku Subcon.'], ['Masa berlaku', 'Sampai sebelum mulai', 'Tanggal berakhir harus sesudah tanggal mulai.'], ['Alasan status', 'Freeze atau Nonaktif dengan alasan kurang dari 5 huruf', 'Minimal 5 huruf'], ['Status Aktif', 'Masa berlaku habis dan tanggal berakhir baru belum diisi', 'Masa berlaku Subcon sudah habis. Isi tanggal berakhir yang baru.'], ['Tambah', 'Status Vendor bukan Aktif', 'Tombol Tambah Subcon tidak bisa diklik']] }, TRAINER_CHECKS] },
  's-trainer': { forms: trainerForms('/subcon/trainer', 't4'), checks: [TRAINER_CHECKS] },
  'r-forum': { ...FORUM_X, faq: [['Kenapa saya tidak bisa menulis?', 'Kelas belum dimulai, sudah selesai, atau sedang Freeze. Tulisan lama tetap bisa dibaca.'], ['Kenapa tulisan saya disembunyikan?', 'Penyelenggara menilainya tidak sesuai. Alasannya tampil di tulisan Anda dan di lonceng.']] },
  'r-profil': { forms: [{ title: 'Form: Edit Profile', shot: { path: '/trainer/profil', prep: ['Edit Profile'], role: 'trainer' }, fields: [
    ['Foto', 'O', 'Foto wajah yang jelas.', 'PNG atau JPG, maksimal 2 MB.', ''],
    ['Nomor telepon', 'W', 'Nomor yang bisa dihubungi pengelola trainer.', 'Angka, spasi, dan tanda hubung.', '0812-3344-5566'],
    ['Tentang', 'O', 'Pengalaman mengajar dan bidang yang dikuasai.', 'Maksimal 600 huruf.', ''],
  ] }, { title: 'Form: Ubah keahlian', shot: { path: '/trainer/profil', prep: ['Ubah keahlian'], role: 'trainer' }, fields: [
    ['Keahlian', 'W', 'Pilih dari daftar atau ketik keahlian baru.', 'Minimal tiga dan tidak boleh sama. Lama mengajar dihitung otomatis.', 'Manajemen Risiko'],
    ['Keterangan untuk Admin', 'O', 'Sertifikat atau pengalaman yang mendukung.', 'Maksimal 300 huruf.', 'Sudah memegang sertifikat manajemen risiko'],
  ] }], rules: [['Pengajuan masih menunggu', 'Profil memakai keahlian lama. Anda bisa membatalkan, tetapi tidak bisa mengajukan yang baru sebelum diputuskan.'], ['Pengajuan disetujui', 'Keahlian baru langsung tampil di profil dan saat memilih trainer kelas. Anda diberi tahu.'], ['Pengajuan ditolak', 'Keahlian tidak berubah. Alasannya tampil di profil selama 30 hari dan di lonceng.'], ['Kelas selesai', 'Jamnya masuk ke setiap keahlian yang sesuai dengan kompetensi, fungsi jabatan, atau judul kursusnya.'], ['Kelas selesai dan keahliannya belum ada di profil', 'Keahlian itu ditambahkan otomatis tanpa persetujuan dan Anda diberi tahu. Bila kemudian dihapus, tidak muncul lagi dari kelas yang sama.']],
  checks: [{ title: 'Validasi profil', rows: [['Keahlian', 'Kurang dari tiga', 'Isi minimal 3 keahlian'], ['Keahlian', 'Dipilih dua kali', 'Keahlian tidak boleh sama'], ['Keahlian', 'Tidak ada yang diubah', 'Belum ada keahlian yang diubah (tombol Kirim tidak bisa diklik)'], ['Foto', 'Bukan PNG/JPG atau lebih dari 2 MB', 'Foto harus PNG atau JPG. / Ukuran foto maksimal 2 MB.'], ['Nomor telepon', 'Kosong atau berisi huruf', 'Isi nomor telepon yang benar']] }] },
  'n-trainer': { rules: [['Keahlian baru masuk ke profil Anda dari kelas yang selesai', 'Diberi tahu beserta nama kursusnya.'], ['Perubahan keahlian Anda disetujui atau ditolak', 'Diberi tahu. Bila ditolak, alasannya ikut ditampilkan.'], ['Anda dipilih di sebuah kelas', 'Diberi tahu beserta jadwalnya, setelah kelas terbit.'], ['Jadwal atau lokasi kelas Anda berubah', 'Diberi tahu beserta jadwal atau lokasi barunya.'], ['Anda tidak lagi mengajar sebuah kelas', 'Diberi tahu.'], ['Peserta menulis topik baru di forum kelas atau chapter Anda', 'Diberi tahu. Klik untuk membuka forumnya. Balasan antar peserta tidak dikabarkan.'], ['Tulisan Anda di forum dibalas atau disembunyikan', 'Diberi tahu. Klik untuk membuka forumnya.'], ['Trainer internal', 'Kabar yang sama juga tampil di lonceng portal peserta.']] },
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
      { title: 'Form: Ubah info kursus', shot: { path: '/crpu/kursus/c88', prep: ['Ubah info'] }, fields: [['Data kursus', 'W', 'Isiannya sama dengan langkah 1 pembuatan kursus.', 'Semua isian wajib kursus harus tetap terisi. Vendor diberi tahu bagian yang diubah.', ''], ['Data kelas', 'A', 'Tidak diubah di sini.', 'Kelas terbit diubah lewat tombol Ubah di tab Kelas.', '']] },
      { title: 'Form: Ganti wallet pembayar', shot: { path: '/crpu/kursus/c88?tab=kelas', prep: ['Ganti wallet'], setup: "const k = d.classes.find((x) => x.courseId === 'c88'); Object.assign(k, { paymentMethod: 'GW', walletId: 'wl3', priceVendor: 1000000, walletPayment: { walletId: 'wl3', status: 'REJECTED', amount: 1000000, note: 'Anggaran dialihkan' } })" }, fields: [['Wallet pengganti', 'K', 'Pilih wallet lain.', 'Muncul hanya bila pembayaran kelas ditolak. Wallet harus aktif, sejenis, dan saldonya cukup.', '']] },
    ],
    checks: [{ title: 'Validasi kursus terbit', rows: [['Ubah info', 'Isian wajib kosong', 'Lengkapi dulu: (nama isian).'], ['Ubah kelas', 'Kelas diarsipkan', 'Tombol Ubah tidak ada; pulihkan kelas dulu.'],['Ganti wallet', 'Wallet belum dipilih', 'Tombol simpan tidak bisa diklik'], ['Ganti wallet', 'Saldo kurang', 'Saldo tersedia "…" tidak cukup untuk Harga Vendor'], ['Ganti wallet', 'Jenisnya berbeda dari metode kelas', 'Wallet "…" bukan Corporate/Group Wallet.']] }],
  },
  'a-setuju': {
    forms: [
      { title: 'Form: Peninjauan Klaim Learning Hour', shot: { path: '/crpu/persetujuan?sertifikat=contoh', setup: "d.certRecords.push({ ...d.certRecords[0], id: 'contoh', title: 'Sertifikasi K3 Umum', kind: 'Sertifikasi', source: 'EKSTERNAL', templateId: null, number: '-', className: '', issuer: 'BNSP', description: 'Pelatihan dan uji kompetensi K3 umum.', startDate: '2026-11-02', endDate: '2026-11-06', fileName: 'sertifikat-k3.pdf', claimedMinutes: 120, verification: 'PENDING', submittedAt: d.certRecords[0].issuedAt })" }, fields: [
        ['Data kursus, sertifikat, dan dokumen', 'A', 'Isian pegawai: nama, penyelenggara, tanggal, deskripsi, nomor, LH yang diklaim, berkas sertifikat, dan flyer.', 'Baca dan buka berkasnya sebelum memutuskan.', ''],
        ['Learning Hour disetujui (menit)', 'W', 'Terisi dari klaim, boleh dikoreksi.', '1 sampai 30.000 menit.', '120'],
        ['Kompetensi terkait', 'W', 'Pilih kompetensi yang dilatih.', 'Minimal satu.', 'Keselamatan Kerja'],
        ['Tipe pelatihan', 'A', 'Selalu Sertifikasi.', 'Klaim lama berjenis lain masih memilih tipenya.', 'Sertifikasi'],
        ['Sumber pelatihan', 'W', 'Pelindo atau Non-Pelindo.', '', 'Non-Pelindo'],
        ['Catatan untuk pegawai', 'K', 'Alasan atau masukan.', 'Wajib minimal 10 huruf bila ditolak. Pegawai bisa memperbaiki lalu kirim ulang.', ''],
      ] },
      { title: 'Form: Tolak pendaftaran', shot: { path: '/crpu/persetujuan', prep: ['Tolak', 'Tolak'] }, fields: [['Alasan penolakan', 'W', 'Kenapa ditolak.', 'Minimal 10 huruf, dikirim ke peserta. Kursi dan uang dikembalikan.', '']] },
      { title: 'Form: Tolak perubahan keahlian trainer', fields: [['Alasan penolakan', 'W', 'Kenapa belum disetujui.', 'Minimal 10 huruf, dikirim ke trainer. Keahlian di profilnya tidak berubah.', 'Lampirkan dulu sertifikat keahlian yang diajukan']] },
      { title: 'Form: Tolak pengajuan penolakan kursus wajib', fields: [['Alasan', 'W', 'Kenapa peserta tetap harus ikut.', 'Minimal 10 huruf, dikirim ke peserta. Peserta tetap terdaftar dan boleh mengajukan lagi sebelum kelas mulai.', 'Kursus ini wajib untuk semua petugas operasional tahun ini']] },
      { title: 'Form: Pembayaran kelas dari wallet', shot: { path: '/crpu/persetujuan', prep: ['Tolak'], setup: "d.lmsWallets.find((w) => w.id === 'wl2').transactions.push({ ...d.lmsWallets.find((w) => w.id === 'wl2').transactions[1], id: 'contoh', status: 'PENDING', steps: ['HO'], approvals: [], approver: '' })" }, fields: [['Diputuskan oleh', 'W', 'Pilih approver.', 'Corporate Wallet dan Group Wallet Kantor Pusat: Admin Corpu Pusat. Group Wallet anak usaha: satu GH atau DH.', ''], ['Alasan penolakan', 'K', 'Kenapa ditolak.', 'Wajib bila ditolak. Saldo yang ditahan dilepas; peserta wajib tetap terdaftar.', '']] },
      { title: 'Form: Top up', shot: { path: '/crpu/persetujuan', scroll: 'Permintaan top up wallet' }, fields: [['Setujui atau Tolak', 'W', 'Klik tombolnya.', 'Hanya Admin Corpu Pusat yang memutuskan; Admin Corpu entitas melihat antreannya. Tombol muncul setelah DH/GH atau atasan pegawai menyetujui (lihat kolom Tahap persetujuan). Tolak wajib diberi alasan, minimal 10 huruf. Saldo bertambah setelah disetujui. Top up diambil dari anggaran yang belum dibagi: bila kurang, tombol Setujui mati sampai pembagian anggaran disesuaikan di Manajemen Wallet. Pengajuan yang dibiarkan ditolak sistem saat Individual Wallet tutup buku atau tahun berganti.', '']] },
    ],
    checks: [{ title: 'Validasi persetujuan', rows: [['Klaim LH', 'Ditolak tanpa catatan 10 huruf', 'Tuliskan alasan penolakan, minimal 10 huruf.'], ['Klaim LH', 'Menit di luar 1–30.000', 'Isi Learning Hour yang disetujui, 1 sampai 30.000 menit.'], ['Klaim LH', 'Kompetensi belum dipilih', 'Pilih minimal satu kompetensi terkait.'], ['Klaim LH', 'Sumber pelatihan kosong', 'Pilih sumber pelatihan.'], ['Klaim LH', 'Sudah diputuskan orang lain', 'Sertifikat ini sudah diputuskan.'], ['Pendaftaran', 'Alasan kurang dari 10 huruf', 'Tombol tolak tidak bisa diklik'], ['Pembayaran', 'Ditolak tanpa alasan', 'Isi alasan penolakan'], ['Pembayaran', 'Corporate Wallet, bukan Admin Pusat', 'Pembayaran dari Corporate Wallet hanya bisa diputuskan Admin Corpu Pusat.'], ['Top up', 'Melebihi anggaran yang belum dibagi', 'Anggaran … yang belum dibagi tinggal Rp …, kurang Rp … untuk top up ini.'], ['Top up', 'Individual Wallet sudah tutup buku', 'Persetujuan top up dikunci sampai tahun anggaran berikutnya dibuka.'], ['Trainer', 'Sudah diputuskan', 'Trainer ini tidak menunggu verifikasi.']] }],
  },
  'a-rekomendasi': {
    shotForms: { path: '/crpu/rekomendasi', prep: ['Tambah kursus'] },
    checks: [{ title: 'Validasi rekomendasi', rows: [['Kursus', 'Kosong, belum terbit, atau diarsipkan', 'Pilih kursus yang sudah terbit.'], ['Kursus', 'Sudah ada di daftar', 'Kursus ini sudah ada di daftar.'], ['Daftar', 'Sudah 8 kursus aktif', 'Daftar sudah berisi 8 kursus. Hapus salah satu dulu.'], ['Alasan', 'Kosong', 'Tuliskan alasan yang tampil ke peserta.'], ['Mulai tampil', 'Kosong', 'Isi tanggal mulai tampil.'], ['Selesai tampil', 'Sebelum mulai', 'Tanggal selesai harus sesudah tanggal mulai.'], ['Batas waktu', 'Daftar Wajib, tetapi kosong', 'Isi batas waktu untuk daftar Wajib.'], ['Batas waktu', 'Sebelum mulai tampil', 'Batas waktu harus sesudah tanggal mulai.'], ['Fungsi', 'Bukan dari rumpun yang dipilih', 'Fungsi jabatan harus dari rumpun yang dipilih.'], ['Entitas', 'Di luar cakupan', 'Sasaran entitas di luar cakupan daftar ini.'], ['Ubah daftar', 'Daftar milik entitas di atas', 'Daftar ini diatur entitas di atas Anda.']] }],
  },
  'a-mitra': {
    forms: [
      { title: 'Form: Vendor', shot: { path: '/crpu/vendor', prep: ['Tambah Vendor'] }, fields: [['Nama Vendor', 'W', 'Nama perusahaan.', '', 'PMLI'], ['Terdaftar di entitas', 'W', 'Entitas pengelola.', 'Admin entitas ini dan di atasnya bisa mengatur.', ''], ['Tipe Vendor', 'W', 'Internal (grup Pelindo, mis. PMLI) atau Eksternal (mis. Qubisa, Ruang Guru).', 'Internal boleh beberapa akun; Eksternal hanya satu akun. Menjadi Eksternal hanya bisa bila akun dan undangannya tinggal satu.', 'Internal'], ['Berlaku mulai', 'W', 'Awal kontrak.', '', ''], ['Berlaku sampai', 'K', 'Akhir kontrak.', 'Wajib kecuali Berlaku selamanya dicentang. Tidak boleh sebelum mulai. Lewat tanggal ini otomatis Freeze.', ''], ['Berlaku selamanya', 'O', 'Kontrak tanpa tanggal berakhir.', 'Dicentang: Berlaku sampai dikosongkan dan Vendor tidak pernah Freeze otomatis.', ''], ['PIC', 'O', 'Pilih Karyawan internal atau User eksternal, lalu cari namanya.', 'Hanya orang yang ada di daftar user Portaverse.', 'Rina Kartika'], ['Email dan Telepon', 'A', 'Terisi dari data PIC.', '', ''], ['Bidang', 'O', 'Bidang keahlian perusahaan, diketik sendiri.', '', 'Materi K3']] },
      { title: 'Form: Ubah status Vendor', shot: { path: '/crpu/vendor', prep: ["js:document.querySelector('tbody tr').click()", 'Ubah status', 'Freeze'] }, fields: [['Status baru', 'W', 'Aktif, Freeze, atau Nonaktif.', 'Harus beda dari status sekarang. Berlaku juga untuk Subcon di bawahnya.', ''], ['Berlaku sampai', 'K', 'Tanggal berakhir yang baru.', 'Muncul dan wajib saat memilih Aktif untuk Vendor yang masa berlakunya habis. Minimal hari ini. Tombol menjadi Perpanjang dan aktifkan.', ''], ['Alasan', 'K', 'Kenapa diubah.', 'Wajib minimal 5 huruf untuk Freeze dan Nonaktif. Dikirim ke Vendor dan Admin Corpu Pusat.', '']] },
      subconForm('/crpu/subcon', true),
      subconStatusForm('/crpu/subcon', true),
      ...trainerForms('/crpu/trainer', 't4'),
      ACCOUNT_FORM('/crpu/vendor/v1'),
    ],
    checks: [{ title: 'Validasi Vendor dan Subcon', rows: [['Nama', 'Kosong', 'Nama wajib diisi.'], ['Entitas', 'Vendor tanpa entitas', 'Pilih entitas tempat Vendor terdaftar.'], ['Tipe dan masa berlaku', 'Salah satunya kosong', 'Pesan di bawah isian yang kosong'], ['Masa berlaku', 'Sampai sebelum mulai', 'Tanggal berakhir harus sesudah tanggal mulai.'], ['Vendor induk', 'Subcon tanpa Vendor', 'Pilih Vendor induk.'], ['Status', 'Alasan kurang dari 5 huruf', 'Minimal 5 huruf'], ['Masa berlaku Subcon', 'Mulai kosong, atau sampai kosong tanpa Berlaku selamanya', 'Lengkapi masa berlaku Subcon.'], ['Alasan status', 'Freeze atau Nonaktif dengan alasan kurang dari 5 huruf', 'Minimal 5 huruf'], ['Status Aktif', 'Masa berlaku habis dan tanggal berakhir baru belum diisi', 'Masa berlaku Vendor sudah habis. Isi tanggal berakhir yang baru. (Subcon: Masa berlaku Subcon sudah habis. Isi tanggal berakhir yang baru.)']] }, TRAINER_CHECKS],
  },
  'a-wallet': {
    forms: [
      { title: 'Form: Setel anggaran tahunan', shot: { path: '/crpu/wallet', prep: ['Setel anggaran'] }, fields: [['Tahun anggaran', 'A', 'Selalu tahun berjalan.', 'Tidak dipilih. Anggaran langsung berlaku. Disetel setelah SK anggaran pembelajaran turun, biasanya Februari sampai Maret; di awal tahun semua saldo wallet Rp 0.', ''], ['Total anggaran pembelajaran', 'W', 'Anggaran satu tahun.', 'Lebih dari 0. Hanya Admin Corpu Pusat dan Superadmin.', 'Rp 1.000.000.000.000'], ['Individual Wallet per orang', 'W', 'Saldo yang diterima setiap pegawai.', 'Dikali jumlah pegawai penerima, tidak boleh melebihi total anggaran.', 'Rp 2.500.000'], ['Pegawai penerima Individual Wallet', 'W', 'Pilih NIPP pegawai yang menerima saldo.', 'Minimal 1. Pilih manual: cari NIPP atau nama di kotak pilihan (tampil NIPP, nama, entitas). Unggah Excel: unduh format Excel, isi NIPP di kolom pertama, lalu unggah; hasilnya tampil sebagai pratinjau yang masih bisa dihapus atau ditambah. Hanya pegawai terpilih yang menerima saldo.', '118734'], ['Bagian Corporate Wallet', 'W', 'Bagian dari sisa anggaran setelah Individual Wallet, diisi dalam persentase atau nominal rupiah.', 'Persentase 0 sampai 100; nominal tidak boleh melebihi sisa anggaran. Sisanya menjadi bagian Group Wallet.', '50% atau Rp 500.000.000'], ['Jatah per Group Wallet', 'A', 'Dibagi rata ke semua Group di Kantor Pusat.', 'Bisa dikoreksi per baris. Jumlahnya tidak boleh melebihi bagian Group Wallet, dan tidak boleh lebih kecil dari yang sudah terpakai atau ditahan.', '']] },
      { title: 'Form: Buat wallet', shot: { path: '/crpu/wallet', prep: ['Wadah Wallet', 'Buat wallet'] }, fields: [['Nama wallet', 'A', 'Nama wallet.', 'Dibuat otomatis, tidak diketik: Corporate Wallet PT Pelabuhan Indonesia (Persero), Wallet Group [nama group], atau Wallet Entitas [nama entitas]. Tiap pemilik hanya punya satu wallet; yang membedakan anggarannya adalah tahun anggaran.', 'Wallet Group Keuangan Korporat'], ['Jenis wallet', 'W', 'Corporate, Group, atau Entitas.', 'Corporate dan Group hanya Admin Pusat; Admin Entitas hanya Entitas Wallet. Terkunci setelah dipakai membayar kelas.', ''], ['Entitas', 'A', 'Pemilik wallet.', 'Corporate dan Group otomatis PT Pelabuhan Indonesia (Persero).', ''], ['Entitas pemilik', 'K', 'Anak perusahaan pemilik Entitas Wallet.', 'Hanya untuk Entitas Wallet. Admin Entitas otomatis entitasnya; Admin Pusat memilih.', 'PT Pelindo Multi Terminal'], ['Group pemegang wallet', 'K', 'Pemilik anggaran.', 'Corporate dan Group saja. Group Wallet: Group di Kantor Pusat PT Pelabuhan Indonesia.', ''], ['Group pengguna wallet', 'K', 'Yang boleh memakai.', 'Corporate dan Group saja. Minimal satu. Terisi group pemegang lebih dulu.', ''], ['Saldo awal', 'W', 'Nominal awal.', 'Boleh 0. Corporate dan Group: dari anggaran Pusat yang belum dibagi. Entitas Wallet: tidak dibatasi, tercatat sebagai saldo masuk.', 'Rp 100.000.000'], ['Catatan', 'O', 'Misalnya sumber anggaran.', '', ''], ['Admin wallet', 'A', 'Tidak diisi di sini.', 'Semua jenis wallet: diatur di menu Role Management pada modul TMS.', '']] },
      { title: 'Form: Ubah saldo wallet', shot: { path: '/crpu/wallet', prep: ['Wadah Wallet', 'Detail'] }, fields: [['Jenis perubahan', 'W', 'Tambah, Kurangi, atau Pindahkan.', 'Corporate dan Group Wallet: Admin Corpu Pusat dan Superadmin. Entitas Wallet: juga Admin Corpu entitasnya.', ''], ['Anggaran tambahan', 'O', 'Centang bila saldo berasal dari anggaran tambahan di tahun berjalan.', 'Hanya untuk Tambah pada Corporate dan Group Wallet. Total anggaran tahun itu ikut naik sebesar jumlah yang ditambahkan dan tercatat di Log audit. Entitas Wallet tidak perlu: saldonya tidak dibatasi.', ''], ['Wallet tujuan', 'W', 'Wallet penerima.', 'Hanya untuk Pindahkan (Corporate dan Group Wallet). Wallet tujuan harus aktif.', ''], ['Jumlah', 'W', 'Nominal perubahan.', 'Lebih dari 0. Tambah pada Corporate dan Group Wallet paling banyak sebesar anggaran yang belum dibagi, kecuali Anggaran tambahan dicentang; Entitas Wallet tanpa batas. Kurangi dan Pindahkan paling banyak sebesar saldo tersedia.', ''], ['Alasan', 'W', 'Kenapa saldo diubah.', 'Minimal 5 huruf. Tercatat di log audit.', 'Tambahan triwulan IV']] },
      { title: 'Form: Nominal Individual Wallet per orang', shot: { path: '/crpu/wallet', prep: ['Individual Wallet', 'Ubah nominal per orang'] }, fields: [['Nominal per orang', 'W', 'Nominal untuk semua pegawai.', 'Hanya Admin Pusat dan Superadmin. Berlaku langsung: saldo setiap pegawai naik atau turun sebesar selisihnya, tidak pernah di bawah Rp 0.', 'Rp 2.500.000'], ['Alasan', 'W', 'Kenapa nominal diubah.', 'Minimal 5 huruf. Tercatat di log audit.', '']] },
      { title: 'Form: Ganti saldo pegawai', shot: { path: '/crpu/wallet', prep: ['Individual Wallet', "js:document.querySelector('tbody input[type=checkbox]').click()", 'Ganti saldo pegawai'] }, fields: [['Pegawai', 'W', 'Centang pegawai di tabel.', 'Tombol aktif setelah ada yang dicentang. Hanya Admin Pusat dan Superadmin.', ''], ['Saldo baru', 'W', 'Nominal baru.', 'Boleh 0. Menggantikan saldo lama.', ''], ['Anggaran tambahan', 'O', 'Centang bila tambahan saldo berasal dari anggaran tambahan di tahun berjalan.', 'Total anggaran tahun itu ikut naik sebesar tambahan saldo.', ''], ['Alasan', 'W', 'Kenapa saldo diganti.', 'Minimal 5 huruf. Tercatat di log audit.', '']] },
    ],
    checks: [{ title: 'Validasi wallet', rows: [['Nama', 'Group Wallet, kosong', 'Nama wallet tidak boleh kosong'], ['Nama', 'Sudah ada', 'Nama wallet sudah dipakai.'], ['Jenis', 'Corporate atau Group, bukan Admin Pusat', 'Corporate dan Group Wallet hanya bisa dibuat Admin Corpu Pusat.'], ['Entitas pemilik', 'Entitas Wallet tanpa anak perusahaan', 'Pilih anak perusahaan pemilik wallet'], ['Jenis', 'Diubah setelah dipakai', 'Jenis wallet tidak bisa diubah karena sudah dipakai membayar kelas.'], ['Group pemegang', 'Kosong', 'Harus memilih satu group pemegang wallet'], ['Group pengguna', 'Kosong', 'Harus memilih minimal satu group pengguna wallet'], ['Saldo awal', 'Kosong atau minus', 'Saldo awal tidak boleh kosong'], ['Anggaran', 'Total kosong', 'Isi total anggaran.'], ['Anggaran', 'Individual Wallet melebihi total', 'Individual Wallet melebihi total anggaran.'], ['Anggaran', 'Jatah Group Wallet melebihi bagiannya', 'Pembagian Group Wallet lebih dari bagiannya.'], ['Anggaran', 'Jatah di bawah yang sudah terpakai atau ditahan', 'Ada jatah Group Wallet yang lebih kecil dari saldo yang sudah terpakai atau ditahan.'], ['Ubah saldo', 'Jumlah kosong atau 0', 'Isi jumlah lebih dari Rp 0.'], ['Ubah saldo', 'Alasan kosong', 'Isi alasan perubahan saldo (minimal 5 huruf).'], ['Ubah saldo', 'Tambah melebihi anggaran', 'Bagian anggaran yang belum dibagi tinggal sekian. Naikkan total anggaran lewat Setel anggaran, atau kurangi saldo wallet lain lebih dulu.'], ['Ubah saldo', 'Tambah ke wallet nonaktif', 'Wallet nonaktif tidak bisa ditambah saldonya.'], ['Ubah saldo', 'Kurangi atau Pindahkan melebihi saldo tersedia', 'Saldo tersedia hanya sekian (sebagian sedang ditahan untuk kelas terbit).'], ['Ubah saldo', 'Corporate/Group oleh bukan Admin Pusat', 'Corporate dan Group Wallet hanya bisa dikelola Admin Corpu Pusat.'], ['Ubah saldo', 'Entitas Wallet entitas lain', 'Entitas Wallet ini hanya bisa dikelola Admin Corpu entitas pemiliknya atau Admin Corpu Pusat.'], ['Ubah saldo', 'Kurangi Entitas Wallet melebihi saldo tersedia', 'Saldo tersedia hanya sekian.'], ['Nominal per orang', 'Sama dengan sekarang', 'Nominal per orang tidak berubah.'], ['Ganti saldo', 'Saldo kosong', 'Isi saldo baru.']] }],
  },
  'a-tutupbuku': {
    forms: [
      { title: 'Form: Jadwal tutup buku', shot: { path: '/crpu/tutup-buku', prep: ['Ubah jadwal', 'Samakan semua tanggal'] }, fields: [['Samakan semua tanggal', 'O', 'Satu tanggal untuk semua transaksi.', 'Hilangkan centang untuk mengisi tanggal yang berbeda.', ''], ['Individual, Corporate, Group, Entitas Wallet', 'W', 'Hari terakhir saldo bisa dipakai dan diubah.', 'Di tahun yang dipilih, paling cepat hari ini.', '18 Des 2026'], ['Pembelian kursus dan kelas', 'W', 'Hari terakhir peserta mendaftar ke kelas berbayar.', 'Di tahun yang dipilih, paling cepat hari ini.', '18 Des 2026'], ['Alasan perubahan', 'K', 'Kenapa jadwal diubah.', 'Wajib minimal 10 huruf bila tahun itu sudah punya jadwal. Saat pertama kali diatur menjadi catatan opsional.', 'Mengikuti jadwal Direktorat Keuangan']] },
    ],
    checks: [{ title: 'Validasi jadwal', rows: [['Tanggal', 'Kosong', 'Isi tanggal tutup buku.'], ['Tanggal', 'Di luar tahun yang dipilih', 'Pilih tanggal di tahun itu.'], ['Tanggal', 'Diubah ke tanggal yang sudah lewat', 'Paling cepat hari ini.'], ['Alasan', 'Kurang dari 10 huruf', 'Tuliskan alasan perubahan, minimal 10 huruf.'], ['Tahun', 'Sudah lewat', 'Jadwal tahun itu sudah menjadi histori dan tidak bisa diubah.'], ['Pengatur', 'Bukan Admin Pusat atau Superadmin', 'Jadwal tutup buku hanya bisa diatur Admin Corpu Pusat atau Superadmin.']] }],
  },
  'a-sertifikat': {
    forms: [
      { title: 'Form: Buat sertifikat', shot: { path: '/crpu/sertifikat?tab=semua', prep: ['Tambah sertifikat', 'Buat sertifikat'] }, fields: [['Nama kursus atau pelatihan', 'W', 'Judul di sertifikat.', '', ''], ['Nama kelas atau angkatan', 'O', 'Keterangan tambahan.', '', ''], ['Tanggal terbit', 'W', 'Tanggal sertifikat.', '', ''], ['Template', 'W', 'Pilih template.', 'Hanya template aktif.', ''], ['Peserta', 'W', 'Cari nama atau NIPP.', 'Minimal satu.', '']] },
      { title: 'Form: Template sertifikat (Versi 2)', shot: { path: '/crpu/sertifikat/template/baru' }, fields: [['Nama template', 'W', 'Nama yang mudah dikenali.', '', 'Kelulusan K3 2026'], ['Deskripsi', 'O', 'Keterangan.', 'Maksimal 200 karakter.', ''], ['Kategori', 'W', 'Kehadiran, Kelulusan, atau Sertifikasi.', '', 'Kelulusan'], ['Masa aktif', 'W', 'Jangka waktu atau seumur hidup.', 'Lebih dari 0 bila berjangka.', '4 tahun'], ['Nama penandatangan', 'W', 'Pilih dari menu Penandatangan atau isi manual.', 'Hanya penandatangan aktif yang bisa dipilih.', ''], ['NIPP penandatangan', 'O', 'Tampil di halaman verifikasi.', '4 sampai 10 angka.', ''], ['Jabatan penandatangan', 'W', 'Tampil di sertifikat.', '', ''], ['Desain', 'W', 'Susun teks, gambar, dan data otomatis.', 'Tidak boleh kosong. Gambar maksimal 5 MB. Komponen Tanda Tangan QR wajib ada dan tidak bisa dihapus.', '']] },
      { title: 'Form: Penandatangan', shot: { path: '/crpu/tanda-tangan', prep: ['Tambah penandatangan'] }, fields: [['Penandatangan', 'W', 'Pegawai terdaftar, atau isi manual untuk pejabat eksternal.', '', ''], ['NIPP', 'K', 'Nomor pegawai penandatangan.', 'Terisi otomatis untuk pegawai terdaftar. Isi manual: boleh kosong, 4 sampai 10 angka.', ''], ['Jabatan', 'W', 'Tampil di sertifikat dan halaman verifikasi.', '', ''], ['Entitas', 'A', 'Entitas penandatangan.', 'Mengikuti pegawai, boleh diganti.', ''], ['Instansi atau keterangan di atas tanda tangan', 'O', 'Tampil di atas QR Code.', '', '']] },
      { title: 'Form: Template sertifikat (Versi 1)', fields: [['Versi form', 'O', 'Drop down di kanan atas: Versi 1 berupa form isian, Versi 2 berupa kanvas.', 'Isian tetap terbawa saat berpindah versi.', ''], ['Nama Template', 'W', 'Nama yang mudah dikenali.', '', 'Kelulusan K3 2026'], ['Deskripsi Template', 'O', 'Keterangan.', 'Maksimal 200 karakter.', ''], ['Kategori', 'W', 'Kehadiran, Kelulusan, atau Sertifikasi.', '', 'Kelulusan'], ['Status Template', 'W', 'Aktif atau Nonaktif.', '', ''], ['Masa Aktif Sertifikat', 'W', 'Jangka waktu tertentu atau seumur hidup.', 'Lebih dari 0 bila berjangka.', '4 tahun'], ['Background', 'W', 'Gunakan Template atau Upload Gambar.', 'Gambar png atau jpg, maksimal 5 MB. Hanya Admin Corpu Pusat.', ''], ['Logo kiri atas dan kanan atas', 'W', 'Logo di bagian atas sertifikat.', 'Gambar png atau jpg, maksimal 5 MB.', ''], ['Logo kiri bawah dan kanan bawah', 'O', 'Logo di bagian bawah sertifikat.', 'Gambar png atau jpg, maksimal 5 MB.', ''], ['Footer Data', 'O', 'Nama perusahaan, alamat, dan kontak.', '', ''], ['Company', 'W', 'Nama perusahaan di atas tanda tangan.', '', ''], ['Social Media Links', 'O', 'Nama akun media sosial dan alamat website.', '', ''], ['Nama Penandatangan', 'W', 'Input Manual: tulis sendiri. Atau pilih dari data penandatangan.', '', ''], ['NIPP', 'O', 'Nomor pegawai penandatangan.', 'Hanya Input Manual. Angka, 4 sampai 10 digit.', ''], ['Jabatan', 'W', 'Jabatan penandatangan.', 'Terisi otomatis bila dipilih dari data penandatangan.', ''], ['Instansi', 'W', 'Instansi penandatangan; sama dengan Company.', 'Terisi otomatis bila dipilih dari data penandatangan.', ''], ['Tanda tangan', 'A', 'Berupa QR Code yang dibuat saat sertifikat terbit.', '', '']] },
    ],
    checks: [{ title: 'Validasi sertifikat dan template', rows: [['Buat sertifikat', 'Nama kosong', 'Isi nama kursus atau pelatihan'], ['Buat sertifikat', 'Tanggal kosong', 'Isi tanggal terbit'], ['Buat sertifikat', 'Template kosong', 'Pilih template'], ['Buat sertifikat', 'Peserta kosong', 'Pilih minimal satu peserta'], ['Template', 'Nama kosong', 'Isi nama template'], ['Template Versi 1', 'Logo kiri atas atau kanan atas belum diunggah', 'Logo wajib diunggah'], ['Template Versi 1', 'Upload Gambar dipilih tanpa gambar', 'Unggah gambar background, atau pilih Gunakan Template'], ['Template', 'Deskripsi lebih dari 200', 'Maksimal 200 karakter'], ['Template', 'Penandatangan kosong', 'Isi nama penandatangan'], ['Template', 'Jabatan penandatangan kosong', 'Isi jabatan penandatangan'], ['Template', 'NIPP bukan 4 sampai 10 angka', 'NIPP hanya angka, 4 sampai 10 digit'], ['Template', 'Menghapus Tanda Tangan QR', 'Tanda Tangan QR wajib ada di sertifikat, jadi tidak bisa dihapus.'], ['Template', 'Masa aktif kosong atau 0', 'Isi masa aktif'], ['Template', 'Desain kosong', 'Desain sertifikat masih kosong.'], ['Hapus template', 'Dipakai kelas', 'Template dipakai di … kelas. Nonaktifkan saja supaya kelas baru tidak memakainya.']] }, { title: 'Validasi penandatangan', rows: [['Penandatangan', 'Kosong', 'Pilih pegawai penandatangan / Isi nama penandatangan'], ['NIPP', 'Bukan 4 sampai 10 angka', 'NIPP hanya angka, 4 sampai 10 digit'], ['Jabatan', 'Kosong', 'Isi jabatan']] }],
  },
  'x-role': {
    forms: [
      { title: 'Form: Tambah role', shot: { path: '/admin/user-role', prep: ['Role Management', 'Tambah Role'] }, fields: [['Tipe Role', 'W', 'Pilih tipe.', 'Menentukan Package Entitas. Tidak bisa diganti setelah dibuat.', ''], ['Package Entitas', 'K', 'Pilih entitas.', 'Hanya untuk tipe per entitas; lainnya otomatis.', ''], ['Nama Role', 'A', 'Dibuat sistem.', 'Dari entitas, tipe role, dan modul.', ''], ['Deskripsi', 'W', 'Penjelasan role.', 'Maksimal 150 karakter.', ''], ['List Akses Menu', 'W', 'Centang menu dan haknya.', 'Minimal satu menu, dan setiap menu punya minimal satu hak.', '']] },
      { title: 'Form: Undang user', shot: { path: '/admin/user-role', prep: ['User Management', 'User Invitation List', 'Kirim Invitation', 'External User'] }, fields: [['Tipe User', 'W', 'Internal atau External.', '', ''], ['NIPP', 'K', 'Nomor pegawai, lalu cek.', 'Internal; nama terisi dari data MDM.', ''], ['Bekerja di', 'K', 'Vendor, Subcon, atau Belum ditentukan.', 'Wajib untuk External. Vendor atau Subcon: pilih namanya, akun langsung aktif setelah registrasi. Belum ditentukan: orangnya masuk daftar user setelah disetujui di Review Signup, lalu bisa dipilih sebagai PIC atau diundang.', 'PMLI'], ['Peran akun', 'K', 'PIC utama atau Anggota.', 'Hanya untuk Vendor atau Subcon Internal. Yang Eksternal cukup satu akun; undangan baru berarti mengganti orangnya.', 'Anggota'], ['Nama', 'K', 'Nama lengkap.', 'External diisi sendiri.', ''], ['Jabatan', 'K', 'Jabatan di perusahaan.', 'Wajib untuk External.', 'Staf Pelatihan'], ['Email', 'W', 'Alamat email.', 'Format benar; belum punya akun atau undangan aktif.', '']] },
      { title: 'Form: Review pendaftaran user', shot: { path: '/admin/user-role', prep: ['User Management', 'Review Signup User', "js:[...document.querySelectorAll('tbody button')].find((b) => b.innerText.trim() === 'Review').click()", 'Approve'] }, fields: [['Keputusan', 'W', 'Approve atau Reject.', '', ''], ['Tanggal masa aktif SK Posisi Terakhir', 'K', 'Pilih tanggal.', 'Wajib bila menyetujui pegawai internal; mulai hari ini.', ''], ['Alasan Reject', 'K', 'Kenapa ditolak.', 'Wajib bila ditolak.', '']] },
      { title: 'Form: Assign role', shot: { path: '/admin/user-role', prep: ['User Management', 'User List', "js:document.querySelector('tbody [aria-label^=Aksi]').click()", 'Assign'] }, fields: [['Role', 'W', 'Pilih satu atau lebih.', 'Hanya untuk pegawai internal. Role akun Vendor dan Subcon mengikuti perusahaannya.', '']] },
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
    process: [['Superadmin', 'Klik Jalankan sinkronisasi', 'Sistem menarik sertifikat dari SAP', 'Admin Corpu juga bisa, dari Semua sertifikat'], ['Sistem', 'Menyimpan yang baru', 'Data yang sudah ada tidak digandakan', ''], ['Pegawai', 'Menerima notifikasi', 'Sertifikat terlihat di Pengembangan Saya', '']],
    checks: [{ title: 'Validasi sinkronisasi', rows: [['Jalankan', 'Bukan Superadmin atau Admin Corpu', 'Sinkronisasi hanya bisa dijalankan Superadmin dan Admin Corpu.']] }],
  },
};
