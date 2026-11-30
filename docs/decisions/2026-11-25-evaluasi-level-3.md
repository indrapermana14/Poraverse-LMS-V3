---
type: decision
project: rebuild-lms-v2
---

# Evaluasi Level 3

- **Konteks:** form atasan, hasil, dan dashboard Level 3 belum ada. LMS lama: soal dibuat per kelas per tahap (5 pernyataan bawaan skala 5), atasan mengisi di Dashboard Tim, Admin melihat daftar.
- **Keputusan (user: "Setuju, bangun"):**
  - Pernyataan bawaan otomatis terpasang, sama untuk semua tahap, boleh diubah sebelum terbit. Alasan: tidak ada form kosong dan hasil antar tahap bisa dibandingkan.
  - Periode = jarak antar tahap sejak peserta selesai (3 tahap, 2 bulan: bulan ke-2, 4, 6).
  - Vendor melihat hasil per peserta tanpa catatan atasan; Admin melihat semuanya; peserta hanya rata-rata.
  - Peran contoh Atasan (Bambang Sudarsono; bawahan Dewi Anggraini, Rizky Pratama, Sinta Maharani). Aslinya dari struktur organisasi.
- **Tafsiran, perlu dikonfirmasi:** terlambat setelah 30 hari dan pengingat 14 hari; penilaian tidak bisa diubah setelah dikirim; satu atasan per peserta; tahap boleh diisi tidak berurutan.
- **Kode:** `data/eval3Data.js`, `data/eval3Api.js`, `modules/eval3/`; rute `/tim`; tab "Evaluasi Level 3" di detail kursus Admin, tombol di Kursus Saya Vendor, bagian "Dampak pelatihan" di Dashboard, kartu "Penilaian atasan" di Perkembangan Saya.
- Hanya pendaftaran tercatat yang dihitung; peserta pelengkap dashboard tidak.
- Terkait: [[2026-11-16-atribut-kelas-lms-lama]], [[2026-11-25-panduan-per-peran]].
- **Pembaruan (user, 2026-11-25):** peserta pelengkap diberi penilaian contoh bertanda "contoh" (menggantikan butir "hanya pendaftaran tercatat"); Admin bisa menetapkan/mengganti atasan (`setSupervisor`, `db.supervisors`); Excel: angka ditulis `x:num` dan NIPP sebagai teks (`download.js`, berlaku semua laporan). Kelas `k7` dijadikan Level 3 sebagai contoh peserta tanpa atasan.
- **Pembaruan (user, 2026-11-25):** kursus dengan beberapa kelas Level 3 menampilkan ringkasan per kelas dulu (`Eval3Course.jsx`), lalu rincian satu kelas. Alasan: peserta, tahap, dan pernyataan tiap kelas bisa berbeda, jadi rinciannya tidak digabung. Satu kelas: langsung ke hasilnya.
- **Pembaruan (user, 2026-11-25):** atasan adalah pegawai biasa: memakai portal peserta (Beranda, Perkembangan Saya) dengan datanya sendiri, ditambah menu Tim Saya. `data/learner.js` menentukan pemilik portal; Bambang Sudarsono ditambahkan ke direktori pegawai dan user. Riwayat jabatan, pendidikan, dan aspirasinya tidak dikarang (kosong).
- **Pembaruan (user, 2026-11-25):** "untuk mengganti nama atasan bukan ada di lms tapi ada di tms". Aksi Ganti/Tetapkan atasan dihapus (membatalkan butir `setSupervisor` di atas); LMS hanya membaca data atasan dari TMS dan menampilkan jumlah peserta tanpa atasan. Perlu dipastikan ke tim: cara LMS membaca data atasan TMS dan perlakuan draft bila atasan berganti.
- **Pembaruan (user, 2026-11-26):** jadwal tahap dihitung dari tanggal peserta menyelesaikan kelas, bukan tanggal kelas berakhir. Atasan tetap bisa menilai walau periode kelas/kursus sudah habis; lewat 30 hari sejak tahap dibuka ditandai Terlambat, tetap bisa diisi, tanpa batas tutup (mengonfirmasi tafsiran "terlambat setelah 30 hari", tanpa penutupan).
- **Pembaruan (user, 2026-11-30):** pertanyaan Level 3 memakai form seperti soal pre/post-test dengan tipe per soal: Skala setuju (bawaan, satu-satunya yang masuk rata-rata 1–5), Pilihan ganda dan Pilihan lebih dari satu (tanpa jawaban benar), Essay, Unggah file. Alasan: Corpu/Vendor butuh pertanyaan selain skala, sementara rata-rata tetap bisa dibandingkan antar tahap. Soal lama tanpa tipe dianggap Skala setuju. Unggah file di prototype hanya menyimpan nama berkas.
- **Pembaruan (user, 2026-11-30, lanjutan):** setiap soal bisa ditandai wajib atau tidak, setiap pilihan/jawaban berpoin, dan pilihan lebih dari satu punya batas minimal/maksimal. Nilai satu penilaian menjadi skor 0–100 = poin didapat ÷ poin maksimal × 100, menggantikan rata-rata 1–5 di semua tampilan (dipilih user dari: skor 0–100, total poin mentah, rata-rata tetap). Soal tidak wajib yang dikosongkan tetap dihitung ke poin maksimal (pilihan user), jadi skor turun bila dilewati. Alasan: semua tipe soal bisa ikut menentukan nilai, dan skor tetap bisa dibandingkan antar kelas yang jumlah soalnya berbeda. Mengganti butir "rata-rata hanya dari soal skala" di atas.
- **Pembaruan (user, 2026-11-30, pre/post-test):** bentuk soal yang sama dipakai di pre-test dan post-test: wajib/tidak, poin per pilihan, pilihan lebih dari satu dengan batas. Tanda jawaban benar diganti poin (pilihan berpoin = benar); nilai tes = poin ÷ poin maksimal × 100, dibandingkan dengan batas lulus seperti sebelumnya. Soal lama dibaca jawaban benar = 1 poin supaya nilai lama tidak berubah. Kuis chapter tetap satu jawaban benar tanpa poin (tidak diminta).
