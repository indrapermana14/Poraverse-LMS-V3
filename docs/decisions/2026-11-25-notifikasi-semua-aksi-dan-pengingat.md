---
type: decision
project: rebuild-lms-v2
---

# Notifikasi semua aksi, pengingat, dan responsif

- **Keputusan (user):** semua aksi yang berdampak ke pengguna lain mengirim notifikasi; ada pengingat otomatis.
- **Kategori tambahan:** Trainer, Mitra, Tanda tangan, Akses, dan chip Pengingat.
- **Pengingat** (`data/reminders.js`, muncul sekali per tahap): kelas mulai/berakhir H-7 dan H-1; penilaian belum diisi; sertifikat segera kadaluarsa; saldo IW hangus; batas kursus wajib H-30/7/1; materi belum siap H-14/7/1; kontrak Vendor H-30/7; keputusan menunggu ≥ 3 hari (review, revisi, permintaan, pendaftaran, top up, sertifikat, trainer, pembayaran, role, tanda tangan).
- **Tafsiran:** ambang 3 hari, H-7/H-1, H-30/7 dipilih sendiri, perlu dikonfirmasi.
- **Tanpa notifikasi:** aksi yang hanya menyangkut pelakunya (simpan draft, template, kurasi diubah/diurutkan, unduhan, minat).
- **Responsif:** sidebar admin menjadi laci sampai 1024 px; panel samping review/detail pindah ke atas/bawah sampai 1280 px; grid dan isian lebar tetap diperbaiki.

Memperluas [[2026-11-25-notifikasi-per-kategori]].
