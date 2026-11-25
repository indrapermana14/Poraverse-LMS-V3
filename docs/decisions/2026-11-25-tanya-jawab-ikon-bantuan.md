---
type: decision
project: rebuild-lms-v2
---

# Tanya jawab di ikon (?)

- **Permintaan user:** ikon (?) berisi berbagai pertanyaan dan jawaban LMS.
- **Pilihan:** halaman FAQ di tab baru (seperti Panduan) atau panel samping.
- **Keputusan:** panel samping (`HelpButton.jsx`). Alasan: jawaban singkat tanpa meninggalkan pekerjaan; Panduan (ikon buku) tetap untuk penjelasan lengkap dan ditautkan dari tiap jawaban.
- **Isi:** `faqContent.js` per peran (peserta, Vendor, Subcon, Admin, Superadmin), ditambah pesan kesalahan dari artikel Panduan. Kategori "Halaman ini" menampilkan pertanyaan halaman yang sedang dibuka; pencarian mencakup semua kategori.
- **Ponsel:** dibuka dari menu akun, "Tanya jawab".
- Terkait: [[2026-11-25-panduan-per-peran]].
