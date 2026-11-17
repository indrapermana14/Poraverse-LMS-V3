# Atribut kelas mengikuti LMS lama (validasi dan kondisi)

Tanggal: 2026-11-16 · Terkait: [[2026-11-13-alur-subcon-dan-trainer]], [[2026-11-16-sertifikat-trainer-assessment]]

## Konteks

Pemilik proyek meminta seluruh kolom langkah Atribut Kelas LMS lama ada di prototype beserta validasi dan kondisinya. Sumber aturannya: `lms-v2-frontend`, yaitu `PengajuanKursusLayout/index.jsx` (skema yup dan blokir tombol Selanjutnya) dan `FormPengajuanKursus/Table/TableItems.jsx` beserta modalnya.

## Pilihan yang dipertimbangkan dan keputusan

| Hal | Pilihan | Keputusan |
|---|---|---|
| Nama Subcon | Wajib di semua kelas (lama) / wajib bila materi diserahkan | **Wajib bila diserahkan.** Pilihan "Tanpa Subcon" tetap ada, trainer bisa dipilih tanpa Subcon. |
| Kuota | Satu kuota / peserta minimum dan maksimum | **Minimum dan maksimum.** Maksimum dipakai sebagai kursi peserta. |
| Target Wajib Kelas dan wallet | Hanya di form / juga di sisi peserta | **Juga di sisi peserta.** |
| Harga Subcon | Isian angka / dialog margin dan lumpsum | **Dialog margin dan lumpsum** seperti lama. Total (harga + margin) masuk ke Harga Vendor. |

## Aturan yang diterapkan

Kode ada di `rules.js` (`applyClassRules`, `missingClassAttributes`) dan `classOptions.js`.

**Wajib di pengajuan:** gambar kelas, kategori, tipe kelas, tingkat kesulitan, metode, tanggal dan waktu mulai/selesai, peserta minimum dan maksimum, harga katalog, akses publik, persetujuan admin, metode pembayaran, dan minimal satu sertifikat.

**Batas isian:**
- Gambar: maksimal 3, JPG/PNG, ≤ 2 MB.
- Dokumen pendukung: maksimal 3, JPG/PNG/PDF/DOC/DOCX, ≤ 10 MB.
- Tanggal mulai tidak boleh sebelum hari ini. Tanggal selesai tidak boleh sebelum tanggal mulai dan terkunci sampai tanggal mulai diisi.
- Bila mulai dan selesai di hari yang sama, waktu selesai harus setelah waktu mulai.

**Metode dan lokasi:**
- Ditambah metode **Hybrid**.
- Lokasi/link wajib untuk Online tatap maya dan Tatap muka.
- Lokasi/link terkunci dan kosong untuk Belajar mandiri dan Hybrid, mengikuti LMS lama.

**Target Wajib Kelas** (individu, grup, jabatan; jumlah pegawai grup/jabatan memakai data contoh):
- Akses publik dan persetujuan admin otomatis Tidak.
- Harga Subcon dan harga katalog otomatis 0.
- Harga Vendor diisi langsung.
- Peserta minimum dan maksimum tidak boleh kurang dari jumlah target.

**Pembayaran:**
- Corporate/Group Wallet wajib memiliki target.
- Individual Wallet tidak boleh dipakai bila ada target.

**Level evaluasi:**
- Level 1: pre-test dan post-test dipaksa Tidak.
- Level 2–4: pre-test dan post-test dipaksa Ya.
- Level 3: tahapan (1–3) dan periode (1–4 bulan) wajib.
- Level 1 bersama Sertifikat Kelulusan diblokir, karena Sertifikat Kelulusan butuh post-test. Ini tambahan prototype; di LMS lama keduanya tidak dicek bersama.

**BAST:** bila ada kelas dalam satu batch yang memakai BAST, kelas terakhir batch itu wajib memakai BAST. Ini tafsiran prototype atas "setiap kelas terakhir wajib memiliki BAST".

**Contact person:**
- Pegawai internal dipilih dari direktori.
- Pihak eksternal mengisi nama, email, dan telepon. Format email dan nomor telepon (8–15 digit) dicek.

**Sisi peserta:**
- Kelas dengan akses publik Tidak hanya terlihat oleh pegawai target.
- Kelas target muncul paling depan di beranda tab Wajib → Penugasan.
- Kelas target yang dibayar Corporate/Group Wallet tampil "Ditanggung perusahaan". Pendaftarannya gratis bagi peserta dan langsung aktif tanpa persetujuan.

## Alasan

- Pemilik proyek ingin form setara dengan LMS lama supaya validasi produk utama bisa diuji di prototype.
- Aturan atribut hanya dicek di pengajuan, tidak saat Admin mengubah kelas yang sudah terbit, supaya kelas lama yang belum punya atribut ini tetap bisa diubah.

## Perubahan 2026-11-16: pre-test dan post-test untuk Level 2 dan 3

Atas permintaan pemilik proyek, pre-test dan post-test **bisa dipilih** pada Level evaluasi 2 dan 3. Bawaannya Ya, diisi saat level dipilih.

- Level 1 tetap terkunci Tidak.
- Level 4 tetap terkunci Ya.
- Kode lama hanya membuka pilihan di Level 2, jadi aturan ini menggantikan aturan "Level 2–4 dipaksa Ya" di atas.
- Implementasi: `evalLocksTests` dan `evalLevelPatch` di `rules.js`.
- Sertifikat Kelulusan tetap mewajibkan post-test.

## Perubahan 2026-11-16: Harga Vendor aktif saat Corporate/Group Wallet

Atas permintaan pemilik proyek, Harga Vendor bisa diisi saat metode pembayaran **bukan** Individual Wallet (Corporate atau Group Wallet), seperti dialog Harga Vendor di LMS lama (`ModalHargaVendor`, `ModalHargaVendorImport`, `ModalHargaVendorManual`). Ini menggantikan aturan "Harga Vendor diisi langsung bila ada Target Wajib Kelas".

**Import:**
- Unduh template, lalu unggah berkas .xls/.xlsx/.csv (≤ 10 MB, wajib) dan isi total pembulatan harga (≥ 1, wajib).
- Selalu lumpsum.
- Total terisi otomatis dari kolom "Total Harga RAB" bila berkasnya CSV. Excel tidak dibaca karena tidak ada library.

**Manual:**
- Tabel item dengan kolom nama item, kategori (Akademik/Pendukung/Akomodasi), jumlah batch, satuan pertama dan kedua beserta jumlahnya, pajak (%), dan harga satuan.
- Total per baris = batch × satuan 1 × satuan 2 × harga × (1 + pajak).
- Baris Management Fee (%) dihitung dari total akademik.
- Ada pilihan lumpsum.
- Setiap baris wajib berisi nama item, kategori, dan harga satuan.

**Individual Wallet:** Harga Vendor kembali dihitung otomatis dari Harga Subcon + margin dan tidak bisa diisi.

Katalog item dan kategori adalah data contoh (`VENDOR_PRICE_ITEMS` di `classOptions.js`). Komponennya ada di `VendorPriceField.jsx`.

## Perubahan 2026-11-16: Target Wajib Kelas wajib saat Corporate/Group Wallet

Target Wajib Kelas wajib diisi bila metode pembayaran bukan Individual Wallet. Validasinya sudah ada sejak awal. Kini tanda wajib dan peringatannya tampil langsung saat Corporate/Group Wallet dipilih, supaya pengguna tidak baru tahu ketika mengirim.
