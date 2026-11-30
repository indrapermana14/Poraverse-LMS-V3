---
type: decision
project: rebuild-lms-v2
---

# Catatan uji Vendor (form pengajuan kursus/kelas)

- **Konteks:** penguji dari sisi Vendor mencoba form pengajuan di prototype tayang dan membandingkannya dengan LMS v1/v2. Jawaban user (2026-11-30) atas tiap catatan menjadi keputusan berikut.
- **Keputusan dan alasan:**
  - **Deskripsi dan outline kursus = text editor** (tebal, miring, garis bawah, coret, bullet, penomoran, tautan), seperti LMS v2. Disimpan sebagai HTML; teks lama tetap terbaca (setiap baris jadi paragraf). Library: tiptap 2.10.3 (`@tiptap/react`, `starter-kit`, `extension-link`, `extension-underline`, `extension-placeholder`, `pm`), disetujui user. `@mantine/tiptap` tidak dipakai karena butuh `@tabler/icons` v1; toolbar dibuat sendiri dengan ikon yang sudah ada. Lockfile dibuat dengan `npm install` biasa dan lolos `npm ci` (penting untuk deploy Vercel).
  - **Akses publik:** Ya = semua pegawai bisa membeli/mengikuti; pada Corporate/Group Wallet pegawai di luar target perlu persetujuan. Tidak = hanya peserta yang ditugaskan yang melihat dan mengikuti (sudah begitu di prototype, keterangannya diperjelas).
  - **Penyetuju pegawai di luar target (CW/GW) mengikuti aturan wallet** ([[2026-11-19-keputusan-struktur-tabel-awal]]): Corporate Wallet → Admin Corpu Pusat; Group Wallet → salah satu approver GH/DH pemilik wallet (tanpa approver → Admin Wallet). Sebelumnya selalu Admin entitas kursus. GH/DH bukan akun login di prototype; Admin memutuskan atas nama approver.
  - **Peserta unlimited:** dicatat dulu, belum dibuat (lihat "Belum diputuskan" di [[context]]).
  - **Harga per peserta dan RAB ditambahkan:** Harga Subcon punya jenis harga Per peserta atau Lumpsum (total kelas); per peserta menampilkan perkiraan total untuk peserta maksimum. RAB (import/manual) bisa dipakai di semua metode pembayaran; Individual Wallet tetap otomatis (Subcon + margin) sampai Vendor memilih "Isi dengan RAB", dan bisa kembali lewat "Pakai otomatis". Alasan: LMS lama punya harga per peserta dan RAB; penguji mencarinya.
  - **Trainer bertanda Internal/Eksternal** di pemilih trainer kelas (pilihan, chip, dan kartu). Trainer eksternal (mis. associate trainer) dimasukkan lewat Manajemen Trainer, bukan migrasi khusus.
  - **Master contact person milik Vendor:** contact person pihak luar tersimpan otomatis ke daftar Vendor saat pengajuan dikirim (nama sama = diperbarui), dipilih lewat "Pilih dari daftar", dan dikelola (tambah/ubah/hapus) lewat "Kelola daftar". Pegawai internal tetap dari data pegawai. Alasan: Vendor tidak perlu mengetik nama, email, telepon berulang.
- **Implementasi:** `src/components/RichText.jsx`, `src/data/richText.js` (`toHtml`, `richPlain`, `richLines`), `CourseForm.jsx`, `CourseDetail.jsx`; `ClassAttributeInputs.jsx` (`SubconPriceField`, `ContactPersonField`), `VendorPriceField.jsx`, `rules.js` (`applyClassRules` menghormati RAB); `contactApi.js` (`db.vendorContacts`, `rememberContacts` di `submitSubmission`), `ContactBookModal.jsx`; `api.js` (`enrollApproval`, `enrollment.approval`, `decideEnrollment` cek Pusat), `Approvals.jsx` (baris "Penyetuju"); `TrainerPicker.jsx`.
