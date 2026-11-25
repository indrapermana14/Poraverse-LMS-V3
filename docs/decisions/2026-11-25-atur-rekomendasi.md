# Atur Rekomendasi (kurasi beranda peserta)

Tanggal: 2026-11-25. Keputusan dan layout disetujui user; sudah dibangun.

| Hal | Pilihan | Keputusan |
|---|---|---|
| Pengelola | Pusat saja; Pusat dan Entitas | **Pusat dan Entitas** (Entitas untuk entitasnya dan turunannya) |
| Arti Wajib | Hanya tampil; tampil + batas waktu; otomatis terdaftar | **Tampil + batas waktu**, peserta mendaftar sendiri. Otomatis terdaftar tetap lewat Target Wajib Kelas |
| Banner | Dikelola; tidak dipakai | **Tidak dipakai** |
| PICA, Kompetensi, Kemampuan masa depan | Sembunyikan; diatur manual | **Diatur manual Admin** (sumber data belum ada) |
| Aturan lain | - | Tanpa persetujuan, ada riwayat; sasaran entitas/rumpun/fungsi; tanggal mulai–selesai; maksimal 8 per daftar, urutan bisa diatur; daftar Pusat sebelum Entitas |

Alasan: Wajib tidak menduplikasi Target Wajib Kelas (batch, kuota, pembayaran); banner bertentangan dengan catatan user no. 4.

## Implementasi

- `src/data/curationApi.js`: aturan, hak, `curatedFor` (dipakai beranda dan pratinjau). Halaman `/crpu/rekomendasi` (`Recommendations.jsx`).
- Sasaran: entitas (termasuk turunan) DAN rumpun DAN fungsi. Batas 8 dihitung dari yang belum berakhir, per daftar per entitas pengelola. Admin di atas boleh mengubah daftar entitas di bawahnya.
- Kurasi lama menjadi milik Pusat; batas waktu yang sudah tertulis di catatan contoh (15 Des 2026, 31 Jan 2027) dipindah ke kolomnya; alasan yang menyebut audit/kompetensi/jabatan diganti "Dipilih Admin Corpu".
- Wajib lewat batas dan belum selesai ditandai "Terlewat". Target Wajib Kelas didahulukan bila kursusnya sama.
