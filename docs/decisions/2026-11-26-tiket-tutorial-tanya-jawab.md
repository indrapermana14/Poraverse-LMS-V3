---
type: decision
project: rebuild-lms-v2
---

# Tiket bantuan, Kelola Tutorial, Kelola Tanya Jawab

- **Permintaan user:** Management Tutorial dan Q&A; tab Pertanyaan masuk berisi tiket (acuan gambar Portaverse Performance), tanpa rekomendasi/draf AI.
- **Keputusan user:** SLA 1/3/5 hari kerja (Tinggi/Sedang/Rendah), bisa diubah Pusat; verifikasi otomatis 3 hari kerja; pengelola tiket: Superadmin, Admin Pusat, dan Admin Entitas (entitasnya dan turunannya, bukan tiketnya sendiri).
- **Tafsiran:** kategori Pertanyaan ditambahkan; Periode TW diganti Kursus terkait; modul memakai kelompok LMS; waktu Butuh Info tidak dihitung SLA; "hampir lewat" = sisa 25%; libur nasional belum dihitung; SLA respons tidak ada (tidak ada angkanya); kedua seri grafik pertumbuhan memakai satu sumbu.
- **Tutorial/tanya jawab:** hanya Superadmin dan Admin Pusat. Isi bawaan tetap di kode; perubahan disimpan terpisah (`db.help`) dan bisa dikembalikan. Isian form dan validasi terkunci.
- **Kode:** `data/ticketData.js`, `ticketApi.js`, `helpApi.js`; `modules/ticket/`; `modules/guide/resolve.js`, `QnaPage`, `TutorialPage`, `TutorialEditor`.
- **Notifikasi (user, 2026-11-26):** setiap tiket dikirim, dikonfirmasi, atau dijawab: lonceng dan email. Email dicatat di tiket (tab Email), alamat dari akun Portaverse, status Menunggu integrasi karena server email belum ada. Setelah ada PIC, kabar admin hanya ke PIC (tafsiran). Catatan Internal tidak dikirim.
- **Izin:** `help.ticket` dan `help.content` di Master Role; role lama mendapat izin bawaan sekali.
