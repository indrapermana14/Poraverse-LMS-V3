// Tanya jawab tombol (?) per peran. Isi: [pertanyaan, jawaban, id artikel panduan, halaman].
// Jawaban mengikuti aturan yang sama dengan Panduan; perbarui bila aturan berubah.
import { FAQ_QUBISA, FAQ_QUBISA_SUPER } from './guideQubisa.js';

const LOGIN = { name: 'Umum', items: [
  ['Apa bedanya ikon buku dan ikon tanda tanya?', 'Ikon buku membuka Panduan lengkap bergambar di tab baru. Ikon tanda tanya membuka menu bantuan: Tanya Jawab, Submit Ticket, dan WhatsApp Helpdesk.', '', ''],
  ['Di mana melihat semua pemberitahuan?', 'Klik lonceng di kanan atas. Pilih kategori, lalu klik satu notifikasi untuk langsung membuka halamannya. Lihat semua membuka halaman lengkap dengan grafik.', 'n-', ''],
  ['Bagaimana menandai banyak notifikasi sebagai dibaca?', 'Di panel lonceng atau halaman Notifikasi, centang Pilih semua, lalu pilih tindakannya.', 'n-', ''],
  ['Apakah isian saya hilang bila halaman ditutup?', 'Pengajuan kursus, kelas, dan materi tersimpan otomatis. Form kecil di jendela (misalnya top up) belum tersimpan sebelum dikirim.', '', ''],
] };

const TICKET = { name: 'Bantuan dan tiket', items: [
  ['Jawaban saya tidak ada, harus bagaimana?', 'Klik ikon tanda tanya, lalu Submit Ticket. Tiket mendapat nomor yang bisa dipantau di Tiket Saya.', 'b-', ''],
  ['Apakah saya diberi tahu bila tiket dijawab?', 'Ya. Setiap tiket diterima, diproses, dibalas, selesai, atau dibatalkan, Anda mendapat notifikasi di lonceng dan email. Pengiriman email masih menunggu integrasi.', 'b-', ''],
  ['Apa arti Butuh Info?', 'Admin memerlukan keterangan tambahan. Balas tiketnya supaya dilanjutkan. Waktu menunggu balasan Anda tidak dihitung ke target selesai.', 'b-', ''],
  ['Tiket sudah selesai tetapi masalah masih ada?', 'Klik Buka kembali di tiket dan tulis alasannya. Tanpa tanggapan 3 hari kerja, tiket terverifikasi otomatis.', 'b-', ''],
  ['Apa saja yang bisa dilampirkan?', 'Gambar, PDF, Word, Excel, PowerPoint, CSV, TXT, ZIP, dan video MP4/MOV. Maksimal 10 file, total 50 MB.', 'b-', ''],
] };
const TICKET_ADMIN = { name: 'Mengelola bantuan', items: [
  ['Tiket mana yang saya tangani?', 'Superadmin dan Admin Corpu Pusat: semua tiket. Admin Corpu Entitas: tiket entitasnya dan turunannya, kecuali tiketnya sendiri.', 'a-tiket', '/crpu/tanya-jawab?tab=tiket'],
  ['Berapa target penyelesaian tiket?', 'Tinggi 1, Sedang 3, dan Rendah 5 hari kerja, Senin sampai Jumat pukul 09.00–17.00. Bisa diubah Superadmin atau Admin Corpu Pusat lewat Atur SLA.', 'a-tiket', ''],
  ['Apakah pelapor melihat Catatan Internal?', 'Tidak. Catatan Internal hanya untuk sesama admin dan tidak dikirim lewat lonceng atau email.', 'a-tiket', ''],
  ['Siapa yang diberi tahu saat ada tiket baru?', 'Semua admin yang cakupannya memuat pelapor, lewat lonceng dan email. Setelah ada PIC, kabar berikutnya hanya ke PIC.', 'a-tiket', ''],
  ['Bagaimana mengubah isi Panduan atau Tanya Jawab?', 'Buka Kelola Tutorial atau Kelola Tanya Jawab di menu Bantuan. Hanya Superadmin dan Admin Corpu Pusat.', 'a-bantuan', ''],
] };

const MATERIAL = [
  ['Jenis materi apa saja yang bisa dibuat?', 'Video (MP4, WEBM, MOV, berkas sampai 2 GB dan dikompres otomatis di perangkat Anda), Artikel, Dokumen (PDF, PPTX, DOCX), Link, dan Kuis.', 'f-materi', ''],
  ['Apa yang harus diisi di setiap chapter?', 'Nama, tipe, Learning Hours lebih dari 0 menit, dan isi sesuai tipenya. Ringkasan dan poin penting opsional.', 'f-materi', ''],
  ['Bagaimana soal dinilai?', 'Pilihan ganda dan pilihan lebih dari satu dinilai otomatis. Essay dan unggah file dinilai Vendor penyelenggara atau Admin Corpu di menu Penilaian Tes, sampai Poin maksimal soal itu.', 'f-materi', ''],
  ['Kenapa soal pilihan ganda dianggap belum lengkap?', 'Pertanyaan harus terisi dan pilihan minimal dua. Di pre-test dan post-test minimal satu pilihan harus diberi poin; di kuis chapter satu jawaban benar harus ditandai.', 'f-materi', ''],
  ['Bagaimana mengisi banyak chapter atau soal sekaligus?', 'Klik Impor chapter dari berkas (di bawah daftar chapter) atau Impor soal dari berkas (di bawah daftar soal). Unduh templat, isi di Excel, simpan sebagai CSV UTF-8, lalu pilih berkasnya. Pratinjau tampil dulu sebelum diimpor.', 'f-materi', ''],
  ['Kenapa berkas impor saya ditolak?', 'Berkas masih .xlsx, atau judul kolom templat diubah. Simpan lewat File > Save As > CSV UTF-8. Baris yang salah disebut alasannya per baris dan tidak ikut diimpor.', 'f-materi', ''],
  ['Kenapa video dan dokumen hanya terimpor namanya?', 'Video, Dokumen, dan Kuis hanya diimpor kerangkanya. Unggah berkas atau susun soalnya di chapter itu setelah impor.', 'f-materi', ''],
  ['Bagaimana memakai chapter yang sama di kelas lain?', 'Buka chapter, klik Salin ke kelas lain, lalu pilih kelas tujuan di kursus yang sama. Untuk salinan di kelas yang sama, klik Duplikat.', 'f-materi', ''],
];
const GRADING = (topic, page) => [
  ['Di mana menilai jawaban essay dan unggah file?', 'Di menu Penilaian Tes, tab Perlu dinilai. Klik Nilai, isi poin tiap jawaban, pilih trainer penilai, lalu Simpan nilai.', topic, page],
  ['Siapa yang dicatat sebagai penilai?', 'Trainer yang Anda pilih di Trainer penilai, atau Anda sendiri bila memilih Dinilai langsung oleh saya. Hanya trainer kelas itu yang bisa dipilih.', topic, ''],
  ['Bisakah nilai diubah setelah disimpan?', 'Bisa, dari tab Sudah dinilai. Peserta diberi tahu nilainya diperbarui dan setiap perubahan tercatat.', topic, ''],
  ['Apa yang terjadi setelah nilai disimpan?', 'Nilai akhir dan status lulus keluar, peserta diberi tahu, dan bila semua langkah lain selesai, kelas selesai dan sertifikat terbit.', topic, ''],
  ['Apakah saya diberi tahu saat ada jawaban baru?', 'Tidak lewat lonceng. Pantau kartu Perlu dinilai dan Paling lama menunggu di halaman Penilaian Tes.', topic, page],
];
const PEOPLE = (topic) => [
  ['Bagaimana menambah peserta ke kelas?', 'Buka daftar peserta kelas, klik Tambah peserta, cari dan centang pegawai, lalu Tambahkan peserta. Hanya untuk kelas Corporate, Group, atau Entitas Wallet. Kelas Entitas Wallet hanya untuk pegawai entitas pemilik wallet.', topic, ''],
  ['Kenapa Tambah peserta tidak bisa diklik?', 'Kelas memakai Individual Wallet (peserta mendaftar sendiri), sudah selesai, sedang Freeze, atau dibatalkan. Alasannya tertulis di dekat tombol.', topic, ''],
  ['Bagaimana mengeluarkan peserta?', 'Klik Keluarkan di baris peserta dan tulis alasan minimal 10 huruf. Peserta yang sudah menyelesaikan kelas tidak bisa dikeluarkan.', topic, ''],
  ['Bagaimana memindahkan peserta ke kelas lain?', 'Centang pesertanya, klik Pindahkan, pilih kelas tujuan di kursus yang sama, lalu centang pernyataan bahwa progres dimulai dari awal.', topic, ''],
  ['Kenapa kelas tujuan tidak bisa dipilih?', 'Kelas itu diarsipkan, Freeze, sudah selesai, dibatalkan, kuotanya penuh, atau metode pembayarannya berbeda. Alasannya tertulis di samping nama kelas.', topic, ''],
  ['Bagaimana saldo wallet saat peserta dikeluarkan atau dipindahkan?', 'Prototype: kelas Individual Wallet yang belum selesai dikembalikan penuh; pindah kelas mengembalikan harga lama dan memotong harga tujuan. Aturan ini masih menunggu keputusan BPO.', topic, ''],
  ['Bagaimana mengisi absensi?', 'Pilih tampilan Absensi, pilih Peserta atau Trainer dan chapter-nya, isi Hadir, Izin, atau Tidak hadir, lalu Simpan absensi.', topic, ''],
  ['Apa arti tanda otomatis di absensi?', 'Peserta sudah menyelesaikan chapter itu, jadi dihitung Hadir. Isian yang Anda ubah sendiri lebih diutamakan.', topic, ''],
  ['Apakah absensi memengaruhi sertifikat?', 'Tidak. Kelulusan dan sertifikat mengikuti chapter, tes, dan penilaian kelas.', topic, ''],
];
const FORUM_MOD = (topic) => [
  ['Bagaimana menjawab pertanyaan peserta di forum?', 'Klik Balas di tulisan peserta. Balasan Anda bertanda Penyelenggara dan penulisnya diberi tahu.', topic, ''],
  ['Bagaimana menyembunyikan tulisan yang tidak pantas?', 'Klik Sembunyikan di tulisan itu dan tulis alasan minimal 10 karakter. Penulis tetap melihat tulisannya beserta alasan. Klik Tampilkan lagi untuk membatalkan.', topic, ''],
  ['Kenapa forum tidak bisa ditulisi?', 'Kelas belum dimulai, sudah selesai, atau sedang Freeze. Tulisan lama tetap bisa dibaca.', topic, ''],
];
const PROFILE = (topic, page) => [
  ['Apa yang bisa saya ubah di profil?', 'Logo, gambar sampul, tentang, alamat kantor, situs web, rumpun jabatan, bidang terkait, kontak (maksimal 10), galeri (maksimal 24 gambar), dan dokumen (maksimal 10 berkas, 10 MB).', topic, page],
  ['Kenapa nama dan PIC tidak bisa diubah di profil?', 'Data itu diatur Admin Corpu (untuk Vendor) atau Vendor induk dan Admin Corpu (untuk Subcon).', topic, ''],
  ['Di mana melihat evaluasi untuk saya?', 'Di profil, tab Evaluasi: rata-rata per bagian, riwayat per bulan, dan jawaban per pertanyaan. Anda diberi tahu setiap ada evaluasi baru.', topic, page ? `${page}?tab=evaluasi` : ''],
];
const TRAINER = [
  ['Apa bedanya trainer internal dan eksternal?', 'Internal dipilih dari data pegawai, eksternal diisi sendiri. Keduanya langsung aktif dan tercatat milik Subcon yang dipilih.', '', ''],
  ['Kenapa trainer harus punya tiga keahlian?', 'Sistem meminta minimal tiga kategori berbeda dengan nilai 1 sampai 10, supaya trainer mudah dicocokkan dengan kelas.', '', ''],
];
const CLASS_FORM = [
  ['Isian apa saja yang wajib saat membuat kursus?', 'Nama, dasar pembuatan, tujuan, hasil yang diharapkan (minimal satu), deskripsi, outline, dan rumpun jabatan, ditambah isian kelas dan materi. Daftar lengkapnya ada di Panduan.', 'f-kursus', ''],
  ['Apa beda Individual, Corporate, Group, dan Entitas Wallet?', 'Individual dibayar peserta sendiri. Corporate ditanggung PT Pelabuhan Indonesia (Persero). Group ditanggung Group di Kantor Pusat PT Pelabuhan Indonesia dan pendaftarannya disetujui Admin Wallet Corpu Pusat lalu Admin Corpu. Entitas ditanggung satu anak perusahaan, hanya untuk pegawainya, dan pendaftarannya disetujui atasan peserta lalu Admin Corpu entitas itu. Hanya Corporate yang wajib mengisi Target Wajib Kelas.', 'f-kelas', ''],
  ['Kenapa harga katalog terkunci Rp 0?', 'Kelas punya Target Wajib Kelas. Biayanya ditanggung wallet perusahaan, jadi peserta tidak membayar.', 'f-kelas', ''],
  ['Kenapa harga Subcon dan katalog terkunci Rp 0?', 'Kelas memakai Corporate Wallet (kelas penugasan yang tidak dijual). Pilih Individual, Group, atau Entitas Wallet bila kelas dijual.', 'f-kelas', ''],
  ['Berapa peserta minimum dan maksimum?', 'Minimum tidak boleh lebih besar dari maksimum. Kelas dengan Target Wajib Kelas (kelas penugasan): keduanya otomatis sama dengan jumlah peserta wajib.', 'f-kelas', ''],
  ['Apa arti Akses publik?', 'Ya: semua pegawai melihat kelas. Tidak: hanya peserta wajib yang melihat.', 'f-kelas', ''],
  ['Kapan lokasi atau tautan wajib diisi?', 'Saat metode Tatap muka atau Online tatap maya. Untuk Belajar mandiri dan Hybrid isian itu terkunci.', 'f-kelas', ''],
  ['Apa itu Berlaku selamanya?', 'Kelas tanpa tanggal selesai. Peserta bisa belajar kapan saja sejak tanggal mulai, dan kelas tidak bisa memakai BAST.', 'f-kelas', ''],
  ['Kenapa pre-test dan post-test terkunci?', 'Level evaluasi 1 mematikan tes, dan Level 4 mewajibkan keduanya. Pilih Level 2 atau 3 bila ingin mengatur sendiri.', 'f-kelas', ''],
  ['Apa syarat Sertifikat Kelulusan?', 'Post-test harus menyala, batas nilai lulus diisi 1 sampai 100, dan level evaluasi bukan 1.', 'f-kelas', ''],
  ['Berapa ukuran gambar kelas dan dokumen?', 'Gambar 1 sampai 3 buah, JPG atau PNG, maksimal 2 MB. Dokumen maksimal 3 berkas, masing-masing 10 MB.', 'f-kelas', ''],
  ['Apakah kelas terbit bisa diubah?', 'Vendor dan Subcon tidak bisa. Admin Corpu bisa mengubahnya lewat tombol Ubah di tab Kelas pada detail kursus, termasuk jadwal, trainer, harga, dan pembayaran.', 'f-kelas', ''],
];

const FAQ = {
  peserta: [
    { name: 'Kursus dan pendaftaran', items: [
      ['Bagaimana cara mendaftar kursus?', 'Buka Jelajah, pilih kursus, pilih batch, lalu klik tombol daftar di kanan halaman.', 'p-daftar', '/belajar/jelajah'],
      ['Kenapa saya sudah terdaftar tanpa mendaftar?', 'Anda termasuk Target Wajib Kelas. Peserta wajib terdaftar otomatis saat kelas terbit dan tidak membayar.', 'p-daftar', ''],
      ['Kenapa pendaftaran saya menunggu persetujuan?', 'Kelas dibayar Group Wallet atau Entitas Wallet. Group Wallet: disetujui Admin Wallet Corpu Pusat, lalu Admin Corpu. Entitas Wallet: disetujui atasan Anda, lalu Admin Corpu entitas pemilik wallet.', 'p-daftar', ''],
      ['Apakah membayar sendiri perlu persetujuan?', 'Tidak. Kelas Individual Wallet langsung terdaftar selama saldo cukup dan kuota masih ada.', 'p-daftar', ''],
      ['Apakah saldo langsung terpotong saat klik Daftar dan bayar?', 'Tidak. Muncul konfirmasi harga dan sisa saldo dulu. Saldo dipotong setelah Anda klik Ya, bayar.', 'p-daftar', ''],
      ['Pendaftaran saya ditolak, apa yang terjadi?', 'Alasannya masuk ke notifikasi, kursi dan uang dikembalikan, dan Anda boleh mendaftar lagi.', 'p-daftar', ''],
      ['Kenapa tombol daftar tidak bisa diklik?', 'Kuota penuh atau saldo kurang. Pilih batch lain atau minta top up.', 'p-daftar', ''],
      ['Kenapa kursus di beranda saya berbeda dengan teman?', 'Beranda mengikuti jabatan, minat, dan kursus yang diwajibkan untuk Anda.', 'p-beranda', '/belajar'],
      ['Bagaimana mengubah minat saya?', 'Buka menu foto di kanan atas, pilih Minat saya, lalu pilih satu sampai lima rumpun.', 'p-beranda', '/belajar?minat=1'],
    ] },
    { name: 'Belajar dan tes', items: [
      ['Di mana melanjutkan kursus saya?', 'Di beranda bagian Lanjutkan belajar, atau di Jelajah dengan saringan Kursus saya.', 'p-belajar', '/belajar/jelajah?saya=1'],
      ['Kenapa chapter berikutnya terkunci?', 'Chapter harus diselesaikan berurutan. Klik Tandai selesai di chapter sebelumnya, dan kerjakan pre-test bila ada.', 'p-belajar', ''],
      ['Berapa kali boleh mengerjakan post-test?', 'Maksimal tiga kali. Nilai terbaik yang dipakai.', 'p-belajar', ''],
      ['Tidak lulus post-test, apakah tetap dapat sertifikat?', 'Anda tetap bisa mendapat Sertifikat Kehadiran bila kelas menyediakannya, tetapi tidak Sertifikat Kelulusan.', 'p-belajar', ''],
      ['Kenapa kelas saya belum selesai padahal materi sudah habis?', 'Penilaian kelas belum diisi. Isi bintang dan semua pertanyaannya.', 'p-belajar', ''],
      ['Apa arti Materi sedang disiapkan?', 'Anda sudah terdaftar, tetapi materinya belum siap. Anda diberi tahu saat bisa dimulai.', 'p-belajar', ''],
      ['Apa arti Menunggu penilaian?', 'Tes Anda berisi soal essay atau unggah file. Jawaban sudah terkirim; nilai akhir dan kelulusan keluar setelah dinilai Vendor atau Admin Corpu, dan Anda diberi tahu lewat lonceng.', 'p-belajar', ''],
      ['Kenapa post-test belum bisa diulang?', 'Jawaban post-test sebelumnya masih menunggu penilaian. Tunggu nilainya keluar dulu.', 'p-belajar', ''],
      ['Apakah pre-test yang menunggu penilaian mengunci chapter?', 'Tidak. Anda tetap bisa mempelajari chapter.', 'p-belajar', ''],
    ] },
    FAQ_QUBISA.peserta,
    { name: 'Forum dan ulasan', items: [
      ['Di mana bertanya tentang materi?', 'Di ruang belajar, di bawah materi: Forum chapter untuk chapter itu, atau Forum kelas untuk semua peserta kelas Anda. Forum kursus ada di halaman kursus.', 'p-forum', '/belajar/jelajah?saya=1'],
      ['Siapa yang menjawab pertanyaan di forum?', 'Peserta lain dan penyelenggara (Vendor, Subcon, atau Admin Corpu). Jawaban penyelenggara bertanda Penyelenggara. Anda diberi tahu bila tulisan Anda dibalas.', 'p-forum', ''],
      ['Kenapa forum tidak bisa ditulisi?', 'Kelas belum dimulai, sudah selesai, atau sedang Freeze. Tulisan lama tetap bisa dibaca.', 'p-forum', ''],
      ['Berapa panjang tulisan di forum?', 'Paling banyak 1.000 karakter. Balasan hanya satu tingkat.', 'p-forum', ''],
      ['Bisakah menghapus tulisan saya?', 'Bisa, lewat Hapus di tulisan Anda, selama forum masih terbuka.', 'p-forum', ''],
      ['Di mana membaca ulasan kursus?', 'Di halaman kursus, bagian Ulasan peserta. Urutkan Terbaru atau Terlama, atau klik baris bintang untuk menyaring.', 'p-daftar', ''],
      ['Kapan ulasan saya tampil?', 'Setelah Anda menyelesaikan kelas dan mengisi penilaian kelas.', 'p-daftar', ''],
    ] },
    { name: 'Sertifikat dan Learning Hour', items: [
      ['Kapan Learning Hour bertambah?', 'Saat chapter ditandai selesai, dan saat Klaim Learning Hour disetujui Admin Corpu.', 'p-sertifikat', '/belajar/perkembangan'],
      ['Bagaimana mengklaim Learning Hour dari kursus di luar Portaverse?', 'Buka Pengembangan Saya, tab Sertifikat, klik Tambah sertifikat, pilih Klaim Learning Hour. Isi data kursus, sertifikat, menit LH, unggah sertifikat, klik Lanjut, lalu kirim.', 'p-sertifikat', '/belajar/perkembangan?tab=sertifikat'],
      ['Kursus apa saja yang bisa diklaim?', 'Kursus atau pelatihan di luar Portaverse yang sudah selesai dan punya sertifikat. Satu kursus hanya bisa diklaim sekali.', 'p-sertifikat', ''],
      ['Kenapa LH dari klaim saya belum bertambah?', 'Klaim masih Menunggu peninjauan Admin Corpu. LH ditambahkan setelah disetujui, dan Admin boleh mengoreksi menitnya.', 'p-sertifikat', ''],
      ['Klaim saya ditolak, apa yang bisa dilakukan?', 'Baca catatan Admin, klik Perbaiki dan kirim ulang, ubah isiannya, lalu kirim lagi. Riwayat penolakan tetap tersimpan.', 'p-sertifikat', ''],
      ['Learning Hour diisi dalam apa?', 'Menit, 1 sampai 30.000. Contoh: 2 jam ditulis 120.', 'p-sertifikat', ''],
      ['Sertifikat tahun lalu menambah LH tahun ini?', 'Tidak. LH dihitung pada tahun terbit sertifikat.', 'p-sertifikat', ''],
      ['Bagaimana mengecek keaslian sertifikat saya?', 'Sertifikat terbitan Portaverse ditandatangani dengan QR Code. Pindai QR di sertifikat, atau buka detail sertifikat lalu klik Buka halaman verifikasi. Halaman itu menampilkan data sertifikat dan penandatangannya.', 'p-sertifikat', '/belajar/perkembangan?tab=sertifikat'],
      ['Apa arti Segera kadaluarsa?', 'Masa berlakunya tinggal 60 hari atau kurang.', 'p-sertifikat', ''],
      ['Format berkas sertifikat apa yang diterima?', 'PDF, PNG, atau JPG.', 'p-sertifikat', ''],
    ] },
    { name: 'Perjalanan dinas', items: [
      ['Kenapa status saya Menunggu izin atasan?', 'Kelas diadakan di kota lain dan dibayar perusahaan. Kursi Anda ditahan sampai atasan mengizinkan.', 'p-sppd', ''],
      ['Di mana surat perjalanan dinas saya?', 'Di halaman kelas, klik Lihat surat. Anda juga mendapat notifikasi saat surat terbit.', 'p-sppd', ''],
      ['Atasan menolak, apakah saya bisa mendaftar lagi?', 'Bisa. Izin akan diminta ulang ke atasan.', 'p-sppd', ''],
    ] },
    { name: 'Penilaian atasan', items: [
      ['Di mana melihat penilaian atasan saya?', 'Di Pengembangan Saya, bagian Penilaian atasan. Yang tampil rata-ratanya.', 'p-beranda', '/belajar/perkembangan'],
      ['Kapan atasan menilai saya?', 'Pada tahap yang diatur kelas, setelah Anda menyelesaikannya. Hanya kelas dengan Evaluasi Level 3.', 'p-beranda', ''],
    ] },
    { name: 'Wallet', items: [
      ['Apa itu Individual Wallet?', 'Saldo pribadi untuk membayar kursus. Saldo awal diisi setiap tahun oleh perusahaan.', 'p-wallet', '/belajar/perkembangan#individual-wallet'],
      ['Bagaimana menambah saldo?', 'Klik Minta top up, isi jumlah dan keperluan. Persetujuannya dua tahap. Pegawai PT Pelabuhan Indonesia: DH/GH, lalu Admin Corpu Pusat. Pegawai anak perusahaan: atasan, lalu Admin Corpu entitas. Saldo bertambah setelah keduanya menyetujui.', 'p-wallet', '/belajar/perkembangan#individual-wallet'],
      ['Apakah saldo bisa hangus?', 'Ya. Sisa saldo hangus di akhir tahun, termasuk dari top up. Anda diingatkan mulai dua bulan sebelumnya.', 'p-wallet', ''],
    ] },
    { name: 'Akun dan role', items: [
      ['Bagaimana mengajukan role baru?', 'Buka Akses Role, klik Ajukan role, pilih role, dan tulis alasan minimal 10 karakter. Atasan Anda menyetujui lebih dulu di Tim Saya, lalu Superadmin. Anda mendapat notifikasi hasilnya.', 'p-role', '/belajar/akses-role'],
      ['Kenapa tidak bisa mengajukan role lagi?', 'Masih ada permintaan role yang menunggu persetujuan.', 'p-role', ''],
    ] },
  ],
  vendor: [
    { name: 'Pengajuan kursus dan kelas', items: [
      ['Bagaimana mengajukan kursus baru?', 'Buka Ajukan Baru, Kursus baru, lalu isi empat langkah: kursus, kelas, materi, dan periksa.', 'v-kursus', '/vendor/ajukan/kursus'],
      ['Bagaimana menambah kelas di kursus yang sudah ada?', 'Buka Kursus Saya, lalu klik Ajukan kelas baru pada kursusnya. Isian kelas terakhir disalin; cukup isi jadwal dan periksa sisanya.', 'v-kelas', '/vendor/kursus'],
      ['Kenapa tombolnya Buka, bukan Ajukan kelas baru?', 'Masih ada pengajuan kelas yang berjalan di kursus itu. Selesaikan dulu pengajuan tersebut.', 'v-kelas', '/vendor/kursus'],
      ['Siapa yang memeriksa pengajuan saya?', 'Admin Corpu entitas tujuan, atau admin entitas di atasnya.', 'v-status', ''],
      ['Di mana melihat semua pengajuan?', 'Di menu Pengajuan Saya, dikelompokkan menurut tahapnya.', 'v-status', '/vendor/pengajuan'],
      ['Bagaimana menarik kembali pengajuan?', 'Di Pengajuan Saya, menu titik tiga, pilih Tarik kembali. Bisa selama Admin belum memutuskan.', 'v-status', '/vendor/pengajuan'],
      ['Bagaimana membatalkan pengajuan?', 'Pengajuan buatan sendiri yang diminta revisi bisa dibatalkan dengan alasan minimal 10 huruf. Draft yang belum pernah dikirim bisa dihapus.', 'v-status', '/vendor/pengajuan'],
      ['Admin meminta revisi, apa yang harus dilakukan?', 'Buka pengajuannya, perbaiki bagian yang diberi catatan, lalu Kirim ulang.', 'v-status', '/vendor/pengajuan'],
      ['Kenapa saya tidak bisa mengirim pengajuan?', 'Masih ada isian wajib kosong, atau status Vendor Anda Freeze.', 'v-kursus', ''],
    ] },
    { name: 'Isian kursus dan kelas', items: CLASS_FORM },
    FAQ_QUBISA.vendor,
    { name: 'Permintaan dari Admin', items: [
      ['Di mana melihat permintaan Admin?', 'Di Tugas Saya, jenis Permintaan.', 'v-permintaan', '/vendor/tugas?jenis=permintaan'],
      ['Apakah isian dari Admin boleh diubah?', 'Boleh, kecuali entitas pemilik kursus. Hasilnya tetap direview Admin.', 'v-permintaan', ''],
      ['Bagaimana menolak permintaan?', 'Klik Tolak dan tulis alasan minimal 10 huruf. Admin yang mengajukan diberi tahu.', 'v-permintaan', '/vendor/tugas?jenis=permintaan'],
      ['Sudah menerima tetapi batal sanggup?', 'Selama masih draft atau revisi, pilih Tolak permintaan di menu titik tiga Pengajuan Saya.', 'v-permintaan', '/vendor/pengajuan'],
    ] },
    { name: 'Perjalanan dinas (SPPD)', items: [
      ['Siapa yang perlu SPPD?', 'Peserta kelas Tatap muka atau Hybrid yang dibayar Corporate/Group Wallet dan kota kantornya berbeda dari kota kelas.', 'v-sppd', ''],
      ['Siapa yang menerbitkan surat?', 'Setelah atasan mengizinkan, Anda mengisi dan mengajukan surat. Admin Corpu yang menerbitkan.', 'v-sppd', '/vendor/kursus'],
      ['Siapa penandatangan surat?', 'Tanda tangan lewat PEO. Integrasinya belum tersedia, jadi surat bertanda menunggu PEO.', 'v-sppd', ''],
      ['Apa isi berita acara?', 'Satu berita acara per kelas, berisi semua peserta dengan surat terbit. Klik Perbarui bila ada surat baru.', 'v-sppd', ''],
      ['Atasan menolak, apa yang terjadi?', 'Kursi peserta dilepas dan alasannya dikirim ke peserta, Admin, dan Vendor. Biaya kelas tidak berubah karena dihitung per kelas.', 'v-sppd', ''],
      ['Bagaimana mengatur transportasi dan hotel?', 'Setelah surat terbit, klik Atur pada peserta, atau centang beberapa lalu Atur transportasi dan hotel.', 'v-sppd', ''],
      ['Apakah sudah terkirim ke Pelindo Travel?', 'Belum. Integrasinya belum tersedia, jadi datanya menunggu di antrean.', 'v-sppd', ''],
      ['Kenapa peserta tidak punya atasan?', 'Data atasan diatur di TMS. Selama belum ada, izinnya belum bisa diputuskan.', 'v-sppd', ''],
    ] },
    { name: 'Evaluasi Level 3', items: [
      ['Apa itu Evaluasi Level 3?', 'Penilaian atasan atas perubahan perilaku peserta setelah pelatihan.', 'v-eval3', ''],
      ['Kapan atasan menilai?', 'Sesuai tahap dan periode kelas, dihitung sejak peserta selesai. Contoh 3 tahap, 2 bulan: bulan ke-2, 4, dan 6.', 'v-eval3', ''],
      ['Di mana melihat hasilnya?', 'Di Kursus Saya, tombol Hasil Evaluasi Level 3 pada kelas, dan di Dashboard bagian Dampak pelatihan.', 'v-eval3', '/vendor/kursus'],
      ['Apa arti status Akan datang dan Terlambat?', 'Akan datang: peserta sudah selesai kelas, tetapi tanggal buka tahap belum tiba. Terlambat: tahap sudah dibuka lebih dari 30 hari dan atasan belum mengirim; tetap bisa diisi.', 'v-eval3', ''],
      ['Siapa yang melihat catatan atasan?', 'Hanya Admin Corpu. Vendor melihat nilai tanpa catatan, dan peserta hanya melihat rata-ratanya.', 'v-eval3', ''],
    ] },
    { name: 'Materi', items: [
      ['Siapa yang menyusun materi?', 'Anda sendiri saat mengajukan, atau Subcon setelah kelas terbit.', 'v-materi', ''],
      ['Subcon sudah mengirim materi, lalu apa?', 'Periksa di Tugas Saya. Anda boleh langsung mengubah, lalu klik Konfirmasi.', 'v-materi', '/vendor/tugas?jenis=review'],
      ...MATERIAL,
    ] },
    { name: 'Subcon, trainer, dan status Vendor', items: [
      ['Bagaimana menambah Subcon?', 'Buka Subcon Saya, klik Tambah Subcon. Yang wajib hanya nama.', 'v-mitra', '/vendor/subcon'],
      ['Di mana pengajuan dari Subcon?', 'Di Tugas Saya, jenis Permintaan kursus, bertanda Kursus baru atau Kelas baru dari Subcon. Klik Proses jadi pengajuan untuk membuat draft (kelas, Harga Subcon, dan Subcon sebagai penyusun materi sudah terisi), atau Kembalikan ke Subcon dengan catatan perbaikan.', 'v-mitra', '/vendor/tugas?jenis=permintaan'],
      ['Apa yang saya lengkapi dari pengajuan Subcon?', 'Harga Vendor dan katalog, jadwal, metode pembayaran, serta isian kelas lain. Data kursus dan kelas dari Subcon boleh Anda ubah sebelum dikirim ke Admin Corpu.', 'v-mitra', '/vendor/tugas?jenis=permintaan'],
      ['Apa arti status Freeze?', 'Anda bisa masuk dan menyelesaikan kelas berjalan, tetapi tidak bisa mengajukan atau menerima pekerjaan baru.', 'v-mulai', ''],
      ['Masa berlaku Vendor habis, apa yang terjadi?', 'Status otomatis Freeze. Hubungi Admin Corpu untuk memperpanjang.', 'v-mulai', ''],
      ['Bagaimana memberi evaluasi Subcon?', 'Buka Subcon Saya, klik nama Subcon, lalu Beri evaluasi. Jawab 11 pertanyaan, satu evaluasi per bulan.', 'v-profil', '/vendor/subcon'],
      ...TRAINER,
    ] },
    { name: 'Peserta, absensi, dan penilaian tes', items: [...PEOPLE('v-peserta').map(([q, a, t]) => [q, a.replace('Buka daftar peserta kelas', 'Di Kursus Saya, klik Peserta dan absensi'), t, '/vendor/kursus']), ...GRADING('v-penilaian', '/vendor/penilaian')] },
    { name: 'Forum, kalender, dan profil', items: [
      ...FORUM_MOD('v-forum'),
      ['Apa isi Kalender?', 'Tanggal mulai dan selesai kelas Anda, tutup pendaftaran, tenggat Evaluasi Level 3, dan tanggal kontrak Anda berakhir.', 'v-kalender', '/vendor/kalender'],
      ['Bisakah Vendor mengatur jadwal pengingat?', 'Tidak. Pengingat diatur Admin Corpu Pusat dan Superadmin.', 'v-kalender', ''],
      ...PROFILE('v-profil', '/vendor/profil'),
    ] },
  ],
  atasan: [
    { name: 'SPPD dan bawahan', items: [
      ['Kenapa saya diminta mengizinkan SPPD?', 'Bawahan Anda peserta kelas offline di kota lain yang dibayar perusahaan. Mereka resmi terdaftar setelah Anda izinkan.', 't-sppd', '/tim?tab=sppd'],
      ['Bisakah memutuskan beberapa orang sekaligus?', 'Bisa. Centang bawahannya, lalu klik Izinkan terpilih atau Tolak terpilih.', 't-sppd', '/tim?tab=sppd'],
      ['Apakah keputusan bisa diubah?', 'Tidak. Periksa dulu sebelum memutuskan.', 't-sppd', ''],
      ['Di mana melihat kursus yang diikuti bawahan?', 'Di Tim Saya, tab Bawahan, lalu klik Detail.', 't-bawahan', '/tim?tab=bawahan'],
    ] },
    { name: 'Permintaan role', items: [
      ['Kenapa saya diminta menyetujui role bawahan?', 'Permintaan role pegawai disetujui atasan lebih dulu, lalu Superadmin. Buka Tim Saya, tab Permintaan role, lalu klik Setujui atau Tolak.', '', '/tim?tab=role'],
      ['Apa yang terjadi setelah saya menyetujui?', 'Permintaan diteruskan ke Superadmin untuk keputusan akhir. Bila Anda menolak, permintaan selesai dan alasan Anda dikirim ke bawahan.', '', '/tim?tab=role'],
    ] },
    { name: 'Evaluasi Level 3', items: [
      ['Siapa yang harus saya nilai?', 'Bawahan langsung yang sudah menyelesaikan kelas Level 3. Daftarnya ada di Tim Saya.', 't-nilai', '/tim?tab=evaluasi'],
      ['Kapan penilaian dibuka?', 'Sesuai tahap dan periode kelas, dihitung sejak bawahan menyelesaikan kelas. Anda mendapat notifikasi.', 't-nilai', '/tim?tab=evaluasi'],
      ['Apa arti status Akan datang dan Terlambat?', 'Akan datang: peserta sudah selesai kelas, tetapi tanggal buka tahap belum tiba. Terlambat: tahap sudah dibuka lebih dari 30 hari dan atasan belum mengirim; tetap bisa diisi.', 't-nilai', ''],
      ['Apakah penilaian yang terlambat masih bisa diisi?', 'Bisa. Setelah 30 hari hanya ditandai terlambat dan Admin diberi tahu.', 't-nilai', '/tim?tab=evaluasi'],
      ['Apakah isian saya tersimpan bila halaman ditutup?', 'Ya, sebagai draft. Buka lagi dengan tombol Lanjutkan.', 't-nilai', '/tim?tab=evaluasi'],
      ['Bisakah mengubah penilaian yang sudah dikirim?', 'Tidak. Periksa dulu sebelum mengirim.', 't-nilai', ''],
      ['Apakah bawahan melihat jawaban dan catatan saya?', 'Tidak. Bawahan hanya melihat rata-rata. Catatan dibaca Admin Corpu.', 't-nilai', ''],
      ['Kenapa bawahan saya tidak ada di daftar?', 'Belum mengikuti kelas Level 3, atau data atasannya belum tercatat di TMS.', 't-nilai', ''],
    ] },
    { name: 'Pendaftaran kelas bawahan', items: [
      ['Kenapa ada tab Top up wallet di Tim Saya?', 'Bawahan Anda mengajukan top up Individual Wallet. Anda menyetujui atau menolak lebih dulu (alasan wajib bila menolak), lalu Admin Corpu Pusat atau Admin Corpu entitas memberi keputusan akhir. Saldo baru bertambah setelah keputusan akhir.', 't-nilai', '/tim?tab=topup'],
      ['Kenapa ada tab Pendaftaran kelas di Tim Saya?', 'Bawahan Anda mendaftar ke kelas yang dibayar Entitas Wallet. Anda menyetujui atau menolak lebih dulu, lalu Admin Corpu entitas pemilik wallet memberi keputusan akhir.', 't-nilai', '/tim?tab=pendaftaran'],
      ['Apakah bawahan saya membayar kelas itu?', 'Tidak. Biaya kelas ditanggung Entitas Wallet anak perusahaannya.', 't-nilai', '/tim?tab=pendaftaran'],
      ['Apa yang terjadi bila saya menolak?', 'Pendaftaran dibatalkan, kursi dilepas, dan bawahan menerima alasan yang Anda tulis (minimal 10 huruf).', 't-nilai', '/tim?tab=pendaftaran'],
    ] },
    { name: 'Group Wallet', items: [
      ['Kenapa ada kartu Group Wallet di Tim Saya?', 'Anda ditetapkan sebagai admin atau approver Group Wallet. Kartu menampilkan saldo, dana ditahan, dana tersedia, dan riwayat transaksi.', 't-wallet', '/tim'],
      ['Apa arti dana ditahan?', 'Harga Vendor kelas terbit yang masih menunggu persetujuan pembayaran. Dipotong bila disetujui, dilepas bila ditolak.', 't-wallet', '/tim'],
      ['Bisakah saya mengubah saldo dari kartu ini?', 'Tidak. Kartu hanya untuk dilihat. Perubahan saldo dilakukan Admin Corpu Pusat di Manajemen Wallet.', 't-wallet', ''],
    ] },
  ],
  subcon: [
    { name: 'Tugas', items: [
      ['Dari mana tugas saya datang?', 'Vendor memilih Anda di kelasnya. Tugas muncul setelah kelas terbit.', 's-tugas', '/subcon'],
      ['Berapa lama waktu menyusun materi?', 'Sebaiknya sebelum kelas mulai. Anda diingatkan H-14, H-7, dan H-1.', 's-tugas', '/subcon'],
      ['Bisakah mengubah materi setelah dikirim?', 'Tidak, sampai Vendor memutuskan. Vendor boleh langsung mengubahnya.', 's-materi', ''],
      ['Kenapa tidak bisa mengirim materi?', 'Masih ada bagian yang belum bertanda centang. Buka bagian itu dan lengkapi.', 's-materi', '/subcon'],
      ['Bisakah memakai materi lama?', 'Bisa. Klik Salin dari kelas lain di penyusun materi.', 's-materi', ''],
    ] },
    { name: 'Portofolio dan pengajuan', items: [
      ['Kursus apa saja yang masuk portofolio?', 'Kursus terbit dengan kelas yang materinya Anda susun, termasuk kursus dari pengajuan Anda.', 's-portofolio', '/subcon/portofolio'],
      ['Apa yang bisa saya ajukan?', 'Kursus baru beserta minimal satu kelas, atau kelas baru untuk kursus terbit milik Anda (bersama Vendor induk Anda). Kelas baru mewarisi data kursusnya.', 's-portofolio', '/subcon/portofolio?tab=pengajuan'],
      ['Ke siapa pengajuan dikirim?', 'Ke Vendor induk Anda. Vendor memproses menjadi pengajuan dengan Anda sebagai penyusun materi, melengkapi harga dan jadwal, lalu Admin Corpu mereview.', 's-portofolio', '/subcon/portofolio?tab=pengajuan'],
      ['Pengajuan saya dikembalikan, apa yang bisa dilakukan?', 'Baca catatan Vendor, klik Perbaiki, ubah isiannya, lalu Ajukan lagi. Bisa juga Batalkan pengajuan. Pengajuan yang sudah diproses Vendor tidak bisa dibatalkan.', 's-portofolio', '/subcon/portofolio?tab=pengajuan'],
      ['Apa saja yang wajib diisi?', 'Kursus baru: judul, rumpun jabatan, deskripsi (minimal 20 karakter), dan tujuan. Setiap kelas: nama (5–120 karakter), deskripsi (minimal 20 karakter), dan Harga Subcon. Gambar, keterangan, dan tujuan spesifik opsional.', 's-portofolio', ''],
    ] },
    { name: 'Materi dan soal', items: MATERIAL },
    { name: 'Trainer', items: TRAINER.map(([q, a]) => [q, a, 's-trainer', '/subcon/trainer']) },
    { name: 'Dashboard, profil, dan forum', items: [
      ['Dari mana angka pemasukan di Dashboard?', 'Harga Subcon dikali peserta kelas yang berjalan atau selesai, dihitung menurut bulan kelas mulai. Kelas Corporate Wallet tidak menambah pemasukan karena Harga Subcon-nya Rp 0.', 's-dashboard', '/subcon/dashboard'],
      ['Apa arti Pemasukan menunggu dan Pemasukan batal?', 'Menunggu: kelas yang belum berjalan. Batal: kelas yang dibatalkan.', 's-dashboard', '/subcon/dashboard'],
      ['Apa arti baris bertanda contoh dan perkiraan?', 'Prototype: contoh adalah riwayat kelas contoh supaya grafik terisi; perkiraan berarti Harga Subcon belum diisi sehingga diperkirakan 70% dari harga katalog.', 's-dashboard', ''],
      ['Di mana melihat pengajuan saya sedang menunggu siapa?', 'Di Dashboard, bagian Kursus diajukan, kolom Menunggu siapa. Lihat semua di Portofolio.', 's-dashboard', '/subcon/dashboard'],
      ...PROFILE('s-profil', '/subcon/profil'),
      ['Bisakah Subcon mengubah absensi?', 'Tidak. Subcon hanya melihat absensi; yang mengisi Vendor dan Admin Corpu.', '', ''],
      ...FORUM_MOD('s-forum'),
    ] },
  ],
  crpu: [
    { name: 'Review dan persetujuan', items: [
      ['Di mana semua pengajuan kursus dan kelas?', 'Di Antrean Review, dikelompokkan menurut tahapnya.', 'a-review', '/crpu/review'],
      ['Apa bedanya Antrean Review dengan Tugas Saya?', 'Antrean Review berisi semua pengajuan kursus dan kelas yang butuh keputusan Anda, termasuk riwayatnya. Tugas Saya memantau permintaan yang Anda kirim ke Vendor dan materi kelas yang mendekati jadwal. Pengajuan dari permintaan Anda muncul di keduanya; keputusannya diambil di layar review yang sama.', 'a-review', '/crpu/review'],
      ['Bagaimana menyaring Antrean Review?', 'Pilih Kursus baru atau Kelas baru di Semua pengajuan, dan atur rentang di Semua tanggal dikirim. Tanggalnya tampil di kolom Dikirim. Angka di tab tidak ikut tersaring.', 'a-review', '/crpu/review'],
      ['Apa yang terjadi saat saya klik Setujui dan terbitkan?', 'Kelas langsung tampil, peserta wajib terdaftar otomatis, dan saldo wallet pembayar ditahan.', 'a-review', ''],
      ['Kenapa kursus gagal diterbitkan?', 'Saldo tersedia wallet kurang dari Harga Vendor, atau wallet pembayarnya nonaktif.', 'a-review', ''],
      ['Apa beda Minta revisi dan Tolak?', 'Revisi mengembalikan ke Vendor untuk diperbaiki, wajib satu catatan. Tolak menutup pengajuan, wajib alasan minimal 10 huruf.', 'a-review', ''],
      ['Siapa yang menyetujui pembayaran kelas?', 'Corporate Wallet dan Group Wallet: Admin Corpu Pusat. Entitas Wallet: Admin Corpu entitas pemilik wallet, atau Admin Corpu Pusat.', 'a-setuju', '/crpu/persetujuan'],
      ['Pembayaran wallet ditolak, bagaimana pesertanya?', 'Peserta wajib tetap terdaftar dan tidak membayar. Ganti wallet di detail kursus.', 'a-setuju', '/crpu/kursus'],
      ['Pendaftaran mana yang perlu saya setujui?', 'Pembayaran kelas dari wallet, Klaim Learning Hour dan sertifikat, dan top up. Kelas penugasan tidak menerima peserta di luar target; yang tersisa hanya pengajuan lama. Individual Wallet langsung terdaftar.', 'a-setuju', '/crpu/persetujuan'],
      ['Bolehkah mengoreksi LH klaim pegawai?', 'Boleh. Ubah menitnya saat meninjau, 1 sampai 30.000 menit.', 'a-setuju', '/crpu/persetujuan'],
      ['Apa yang diisi saat menyetujui Klaim Learning Hour?', 'Learning Hour disetujui (menit), Kompetensi terkait (minimal satu), Tipe pelatihan, dan Sumber pelatihan. Workshop selalu Non-Pelindo.', 'a-setuju', '/crpu/persetujuan'],
      ['Klaim saya tolak, apa yang terjadi?', 'Catatan Anda (minimal 10 huruf) dikirim ke pegawai. Pegawai bisa memperbaiki lalu kirim ulang; riwayat penolakan tetap tersimpan.', 'a-setuju', ''],
    ] },
    { name: 'Peserta, absensi, dan penilaian tes', items: [...PEOPLE('a-peserta').map(([q, a, t]) => [q, a.replace('Buka daftar peserta kelas', 'Buka detail kursus, tab Peserta, pilih kelas'), t, '']), ...GRADING('a-penilaian', '/crpu/penilaian')] },
    { name: 'Forum, kalender, dan pengingat', items: [
      ...FORUM_MOD('a-forum'),
      ['Di mana forum sebuah kursus?', 'Di detail kursus, tab Forum. Pilih Forum kursus atau forum salah satu kelas.', 'a-forum', '/crpu/kursus'],
      ['Apa isi Kalender Pembelajaran?', 'Kelas mulai, kelas selesai, tutup pendaftaran, tenggat Evaluasi Level 3, dan kontrak Vendor berakhir, dalam cakupan entitas Anda.', 'a-kalender', '/crpu/kalender'],
      ['Bagaimana mengubah jadwal pengingat otomatis?', 'Di Kalender Pembelajaran, klik Atur pengingat. Isi hari (angka bulat 1 sampai 90), matikan, atau kembalikan ke bawaan, lalu Simpan. Hanya Admin Corpu Pusat dan Superadmin.', 'a-kalender', '/crpu/kalender'],
      ['Apakah pengingat yang sudah terkirim dikirim ulang setelah jadwal diubah?', 'Tidak. Jadwal baru berlaku untuk pengingat berikutnya.', 'a-kalender', ''],
    ] },
    FAQ_QUBISA.crpu,
    { name: 'Membuat dan mengelola kursus', items: [
      ['Apakah kursus buatan Admin perlu direview?', 'Tidak, langsung terbit. Kecuali penyelenggaranya Vendor: dikirim sebagai permintaan dan direview setelah dilengkapi.', 'a-buat', '/crpu/buat'],
      ['Bagaimana menyerahkan kursus ke Vendor?', 'Saat membuat kursus, pilih Penyelenggara Vendor. Anda cukup mengisi langkah 1 dan 2, lalu Kirim ke Vendor.', 'a-vendor', '/crpu/buat'],
      ['Vendor menolak permintaan saya, lalu apa?', 'Alasannya masuk ke notifikasi. Di Tugas Saya klik Minta ke Vendor lain; datanya tidak perlu diisi ulang.', 'a-tugas', '/crpu/tugas'],
      ['Bagaimana membatalkan permintaan ke Vendor?', 'Bisa selama Vendor belum menjawab, dari Tugas Saya.', 'a-tugas', '/crpu/tugas'],
      ['Bagaimana menambah kelas baru?', 'Buka detail kursus, klik Tambah kelas. Isian kelas terakhir disalin, cukup isi jadwal dan periksa sisanya.', 'a-kelas', '/crpu/kursus'],
      ['Bagaimana mencari kursus dengan Evaluasi Level 3?', 'Di Semua Kursus, pilih filter Level evaluasi. Kursus tampil bila salah satu kelasnya memakai level itu.', 'a-kursus', '/crpu/kursus'],
      ['Apa yang terjadi bila kursus diarsipkan?', 'Hilang dari katalog dan tidak bisa didaftari. Peserta yang sudah terdaftar tetap bisa menyelesaikan. Data kelasnya tidak bisa diubah.', 'a-kursus', '/crpu/kursus'],
      ['Di mana melihat kursus atau kelas yang masih pengajuan?', 'Di Semua Kursus. Pilih Draft, Menunggu review, Perlu revisi, Ditolak, atau Dibatalkan di filter Status kursus. Untuk kelas baru di kursus yang sudah terbit, pakai filter Kelas.', 'a-kursus', '/crpu/kursus'],
      ['Kenapa draft Vendor tidak tampil di Semua Kursus?', 'Vendor belum mengirimnya. Draft tampil setelah dikirim untuk direview; yang berstatus Draft di Semua Kursus adalah draft buatan Admin Corpu.', 'a-kursus', '/crpu/kursus'],
      ['Kenapa status kursus Materi belum siap, bukan Terbit?', 'Kursusnya sudah disetujui, tetapi belum ada kelas berjalan atau akan datang yang materinya siap. Status berubah menjadi Terbit setelah materi minimal satu kelas dikonfirmasi.', 'a-kursus', '/crpu/kursus'],
      ['Apa bedanya Freeze dengan Arsipkan?', 'Freeze menutup sementara: kursus atau kelas hilang dari katalog dan tidak bisa didaftari, datanya tetap bisa diubah, lalu bisa diaktifkan kembali. Arsipkan menutup tetap dan datanya tidak bisa diubah sampai dipulihkan. Di keduanya, peserta yang sudah terdaftar tetap bisa belajar.', 'a-kursus', '/crpu/kursus'],
      ['Bagaimana mengubah jadwal atau trainer kelas yang sudah terbit?', 'Buka kursusnya dari Semua Kursus, klik Ubah di tab Kelas, lalu simpan. Tidak perlu Freeze; perubahan langsung berlaku dan Vendor penyelenggara diberi tahu. Bila jadwal atau lokasi berubah, peserta terdaftar juga mendapat notifikasi. Pakai Freeze hanya bila kelas perlu ditutup dulu dari pendaftaran.', 'a-kursus', '/crpu/kursus'],
      ['Bisakah Vendor mengajukan kelas baru di kursus yang sedang Freeze?', 'Tidak. Tombol Ajukan kelas baru di Kursus Saya nonaktif sampai kursus diaktifkan kembali, dan draft pengajuan kelas yang sudah ada belum bisa dikirim.', 'a-kursus', '/crpu/kursus'],
      ['Kenapa tombol Tambah kelas nonaktif atau pengajuan kelas tidak bisa disetujui?', 'Kursusnya sedang Freeze. Selama Freeze tidak ada kelas baru: Admin Corpu tidak bisa menambah atau menerbitkan kelas, dan pengajuan kelas dari Vendor belum bisa disetujui (revisi dan tolak tetap bisa). Aktifkan kembali kursusnya dulu.', 'a-kursus', '/crpu/kursus'],
      ['Kursus mana saja yang bisa saya ubah sebagai Admin Corpu?', 'Admin Corpu Pusat bisa mengubah semua kursus dan kelas terbit, termasuk yang dibuat Vendor. Admin Corpu Entitas hanya kursus dan kelas milik entitasnya dan anak perusahaannya (sampai cucu dan cicit). Kursus entitas lain tidak tampil di Semua Kursus dan tidak bisa dibuka lewat tautan langsung.', 'a-kursus', '/crpu/kursus'],
      ['Bisakah harga atau wallet pembayar kelas terbit diubah?', 'Bisa, lewat tombol Ubah di tab Kelas. Harga katalog baru hanya berlaku untuk pendaftar berikutnya. Bila wallet pembayar atau Harga Vendor diubah, permintaan pembayaran lama dibatalkan dan yang baru dikirim ke approver. Bila pembayaran lama sudah disetujui, saldo yang sudah dipotong dikembalikan ke wallet lama. Metode pembayaran tidak bisa diganti bila kelas sudah punya peserta.', 'a-kursus', '/crpu/kursus'],
      ['Kenapa jadwal, wallet pembayar, dan Harga Vendor sebuah kelas terkunci?', 'Kelasnya sudah selesai dan pembayarannya sudah dipotong dari wallet. Untuk kelas yang sudah selesai saldo tidak dikembalikan, jadi jadwal, metode pembayaran, wallet pembayar, dan Harga Vendor tidak bisa diubah. Data lain tetap bisa diubah.', 'a-kursus', '/crpu/kursus'],
      ['Bagaimana mengatur kursus di beranda peserta?', 'Buka Atur Rekomendasi. Satu daftar maksimal delapan kursus aktif; daftar Wajib butuh batas waktu.', 'a-rekomendasi', '/crpu/rekomendasi'],
    ] },
    { name: 'Isian kursus dan kelas', items: CLASS_FORM },
    { name: 'Perjalanan dinas (SPPD)', items: [
      ['Siapa yang perlu SPPD?', 'Peserta kelas Tatap muka atau Hybrid yang dibayar Corporate/Group Wallet dan kota kantornya berbeda dari kota kelas.', 'a-sppd', ''],
      ['Siapa yang menerbitkan surat?', 'Setelah atasan mengizinkan. Vendor bisa mengajukan isiannya, tetapi hanya Admin Corpu yang menerbitkan.', 'a-sppd', '/crpu/kursus'],
      ['Siapa penandatangan surat?', 'Tanda tangan lewat PEO. Integrasinya belum tersedia, jadi surat bertanda menunggu PEO.', 'a-sppd', ''],
      ['Apa isi berita acara?', 'Satu berita acara per kelas, berisi semua peserta dengan surat terbit. Klik Perbarui bila ada surat baru.', 'a-sppd', ''],
      ['Kota kantor peserta salah, bagaimana?', 'Klik Betulkan di kolom Kota kantor. Bisa selama kelas belum mulai dan surat belum terbit; kebutuhan izin dihitung ulang.', 'a-sppd', ''],
      ['Atasan menolak, apa yang terjadi?', 'Kursi peserta dilepas dan alasannya dikirim ke peserta, Admin, dan Vendor. Biaya kelas tidak berubah karena dihitung per kelas.', 'a-sppd', ''],
      ['Bagaimana mengatur transportasi dan hotel?', 'Setelah surat terbit, klik Atur pada peserta, atau centang beberapa lalu Atur transportasi dan hotel.', 'a-sppd', ''],
      ['Apakah sudah terkirim ke Pelindo Travel?', 'Belum. Integrasinya belum tersedia, jadi datanya menunggu di antrean.', 'a-sppd', ''],
      ['Kenapa peserta tidak punya atasan?', 'Data atasan diatur di TMS. Selama belum ada, izinnya belum bisa diputuskan.', 'a-sppd', ''],
    ] },
    { name: 'Evaluasi Level 3', items: [
      ['Apa itu Evaluasi Level 3?', 'Penilaian atasan atas perubahan perilaku peserta setelah pelatihan.', 'a-eval3', ''],
      ['Kapan atasan menilai?', 'Sesuai tahap dan periode kelas, dihitung sejak peserta selesai. Contoh 3 tahap, 2 bulan: bulan ke-2, 4, dan 6.', 'a-eval3', ''],
      ['Peserta belum punya data atasan, bagaimana?', 'Data atasan diatur di TMS, bukan di LMS. Setelah dilengkapi di TMS, atasannya bisa menilai.', 'a-eval3', ''],
      ['Di mana melihat hasilnya?', 'Di detail kursus tab Evaluasi Level 3, dan di Dashboard bagian Dampak pelatihan.', 'a-eval3', '/crpu/kursus'],
      ['Apa arti status Akan datang dan Terlambat?', 'Akan datang: peserta sudah selesai kelas, tetapi tanggal buka tahap belum tiba. Terlambat: tahap sudah dibuka lebih dari 30 hari dan atasan belum mengirim; tetap bisa diisi.', 'a-eval3', ''],
      ['Siapa yang melihat catatan atasan?', 'Hanya Admin Corpu. Vendor melihat nilai tanpa catatan, dan peserta hanya melihat rata-ratanya.', 'a-eval3', ''],
    ] },
    { name: 'Materi', items: MATERIAL },
    { name: 'Vendor, Subcon, dan trainer', items: [
      ['Apa beda Freeze dan Nonaktif?', 'Freeze masih bisa masuk tetapi tanpa pekerjaan baru. Nonaktif tidak bisa masuk. Berlaku juga untuk Subcon di bawahnya.', 'a-mitra', '/crpu/vendor'],
      ['Kenapa Vendor tidak bisa diaktifkan?', 'Masa berlakunya sudah habis. Perpanjang tanggal berakhir lewat Ubah data.', 'a-mitra', '/crpu/vendor'],
      ['Bagaimana memberi evaluasi Vendor atau Subcon?', 'Buka Vendor atau Subcon, klik namanya, lalu Beri evaluasi. Pilih periode (bulan ini atau 11 bulan sebelumnya), jawab 11 pertanyaan, tulis catatan bila perlu, lalu Simpan evaluasi.', 'a-mitra', '/crpu/vendor'],
      ['Bisakah mengevaluasi bulan yang sama dua kali?', 'Tidak. Satu evaluasi per bulan; memilih bulan yang sudah dievaluasi akan memperbarui isinya. Mitra diberi tahu.', 'a-mitra', ''],
      ['Apa arti angka Evaluasi Admin Corpu di profil mitra?', 'Rata-rata evaluasi 12 bulan terakhir, skala 1 sampai 5.', 'a-mitra', ''],
      ...TRAINER.map(([q, a]) => [q, a, 'a-mitra', '/crpu/trainer']),
    ] },
    { name: 'Wallet', items: [
      ['Siapa yang boleh membuat Corporate Wallet?', 'Hanya Admin Corpu Pusat. Pemiliknya otomatis PT Pelabuhan Indonesia (Persero).', 'a-wallet', '/crpu/wallet'],
      ['Apa itu saldo ditahan?', 'Harga Vendor kelas terbit yang menunggu persetujuan approver. Dipotong bila disetujui, dilepas bila ditolak.', 'a-wallet', '/crpu/wallet'],
      ['Kenapa jenis wallet tidak bisa diubah?', 'Wallet sudah pernah dipakai membayar kelas.', 'a-wallet', ''],
      ['Siapa yang mengatur saldo awal pegawai?', 'Admin Corpu Pusat atau Superadmin, lewat Setel anggaran atau Ubah nominal per orang. Perubahannya berlaku langsung untuk semua pegawai.', 'a-wallet', '/crpu/wallet'],
      ['Bagaimana anggaran pembelajaran dibagi?', 'Individual Wallet dihitung lebih dulu (nominal per orang kali jumlah pegawai penerima yang dipilih di Setel anggaran). Sisanya dibagi ke Corporate dan Group Wallet, bawaannya 50% dan 50%. Bagian Group Wallet dibagi rata ke semua Group di Kantor Pusat PT Pelabuhan Indonesia, dan bisa dikoreksi. Anak perusahaan tidak ikut dibagi: Entitas Wallet tidak dibatasi anggaran, saldonya ditambah dan dikurangi Admin Corpu entitasnya sendiri. Anggaran selalu untuk tahun berjalan: di awal tahun semua saldo wallet kembali Rp 0, lalu disetel lagi setelah SK anggaran pembelajaran turun (biasanya Februari sampai Maret). Saldo dan catatan tahun sebelumnya tetap bisa dilihat di Log audit lewat saringan Tahun anggaran.', 'a-wallet', '/crpu/wallet'],
      ['Di mana laporan saldo masuk dan keluar Entitas Wallet?', 'Di tab Saldo Entitas Wallet pada Manajemen Wallet: saldo masuk, saldo keluar, terpakai untuk kelas, dan sisa per anak perusahaan untuk tahun berjalan. Klik Unduh laporan untuk rincian tiap transaksi. Tahun sebelumnya ada di tab Log audit dengan saringan Tahun anggaran.', 'a-wallet', '/crpu/wallet'],
      ['Bagaimana menambah atau mengurangi saldo wallet?', 'Buka Detail wallet, lalu pakai Ubah saldo: Tambah, Kurangi, atau Pindahkan ke wallet lain. Corporate dan Group Wallet (Admin Corpu Pusat): Tambah mengambil dari anggaran yang belum dibagi; bila ada anggaran tambahan di tahun berjalan, centang Anggaran tambahan supaya total anggaran tahun itu ikut naik. Entitas Wallet (Admin Corpu entitasnya atau Pusat): Tambah dan Kurangi kapan saja di tahun berjalan tanpa batas anggaran. Alasan wajib diisi.', 'a-wallet', '/crpu/wallet'],
      ['Kenapa saldo wallet tidak bisa ditambah?', 'Tambahan diambil dari bagian anggaran yang belum dibagi. Bila sudah habis, naikkan total anggaran lewat Setel anggaran atau kurangi saldo wallet lain.', 'a-wallet', '/crpu/wallet'],
      ['Apa yang terjadi dengan sisa saldo di akhir tahun?', 'Sisa saldo Corporate, Group, Entitas, dan Individual Wallet tidak dibawa ke tahun berikutnya. Saldo yang sedang ditahan untuk kelas terbit tetap ada.', 'a-wallet', '/crpu/wallet'],
      ['Di mana melihat siapa yang mengubah saldo?', 'Di tab Log audit. Setiap pemakaian dan perubahan tercatat dengan waktu, pelaku, saldo sebelum dan sesudah, serta alasannya. Log tidak bisa diubah.', 'a-wallet', '/crpu/wallet'],
    ] },
    { name: 'Sertifikat dan penandatangan', items: [
      ['Kapan sertifikat kelas terbit?', 'Otomatis saat peserta menyelesaikan kelas, sesuai jenis dan syarat yang dipilih di kelas.', 'a-sertifikat', '/crpu/sertifikat'],
      ['Bagaimana menerbitkan sertifikat di luar kelas?', 'Di Semua sertifikat, klik Tambah sertifikat lalu Buat sertifikat. Pilih template aktif, isi nama dan tanggal, lalu pilih peserta.', 'a-sertifikat', '/crpu/sertifikat'],
      ['Kenapa template tidak bisa dihapus?', 'Template dipakai di kelas. Nonaktifkan saja supaya kelas baru tidak memakainya.', 'a-sertifikat', ''],
      ['Bagaimana sertifikat ditandatangani?', 'Dengan QR Code yang dibuat sistem saat sertifikat terbit. Anda cukup memilih penandatangan di template; tidak perlu gambar tanda tangan, PIN, atau persetujuan penandatangan.', 'a-sertifikat', '/crpu/tanda-tangan'],
      ['Apa yang muncul saat QR di sertifikat dipindai?', 'Halaman verifikasi berisi nomor sertifikat, nama pemegang, kursus, masa berlaku, dan penandatangan (nama, NIPP, jabatan). Dari detail sertifikat, klik Buka halaman verifikasi untuk melihatnya.', 'a-sertifikat', '/crpu/sertifikat'],
      ['Apakah sertifikat lama ikut berubah?', 'Tidak. Sertifikat yang terbit sebelum tanda tangan QR berlaku tetap memakai gambar tanda tangan.', 'a-sertifikat', ''],
    ] },
    { name: 'Laporan dan cakupan', items: [
      ['Kenapa saya tidak melihat data entitas lain?', 'Admin Entitas melihat entitasnya dan entitas di bawahnya. Admin Pusat dan Superadmin melihat semua.', 'a-mulai', ''],
      ['Bagaimana mengunduh sebagian data saja?', 'Pakai saringan, atau centang baris lalu pilih unduh baris terpilih. Kolom yang disembunyikan tidak ikut.', 'a-laporan', '/crpu/laporan'],
    ] },
  ],
};
const SUPER = { name: 'User dan hak akses', items: [
  FAQ_QUBISA_SUPER,
  ['Bagaimana mengundang user baru?', 'Di User Management, User Invitation List, klik Kirim Invitation. Internal memakai NIPP dari MDM, External memakai nama. Undangan berlaku 7 hari.', 'x-role', '/admin/user-role'],
  ['Apa syarat menyetujui pendaftaran pegawai internal?', 'Isi tanggal masa aktif SK Posisi Terakhir. Bila ditolak, alasannya wajib.', 'x-role', '/admin/user-role'],
  ['Kenapa role tidak bisa disimpan?', 'Deskripsi kosong, belum ada menu yang dicentang, ada menu tanpa hak, atau role yang sama sudah ada.', 'x-role', '/admin/user-role'],
  ['Bisakah mencabut role Super Admin saya sendiri?', 'Tidak. Akun Superadmin sendiri juga tidak bisa diarsipkan.', 'x-role', ''],
  ['Apakah sinkronisasi SAP menggandakan sertifikat?', 'Tidak. Data yang sudah ada dilewati. Pengiriman ke SAP masih menunggu integrasi.', 'x-sap', '/admin/sinkronisasi'],
] };
FAQ.entitas = FAQ.crpu;
// Atasan juga pegawai biasa.
FAQ.atasan = [...FAQ.atasan, ...FAQ.peserta];
FAQ.superadmin = [SUPER, ...FAQ.crpu];

// Isi mentah per peran; digabung dengan perubahan admin di resolve.js.
export const faqSource = (role) => [...FAQ[role], ...(['crpu', 'entitas', 'superadmin'].includes(role) ? [TICKET_ADMIN] : []), TICKET, LOGIN];
// Pesan kesalahan diambil dari artikel panduan.
export const errorFaq = (topics) => topics.flatMap((t) => (t.errors || []).map(([m, a]) => ({ id: `err-${t.id}-${m}`, q: `Muncul "${m}", apa artinya?`, a, topic: t.id, page: '' })));
