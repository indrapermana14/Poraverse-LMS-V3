# Modul Manajemen Wallet, Learning Analytics, Download Management, Manajemen Tanda Tangan

Tanggal: 2026-11-17 · Terkait: [[2026-11-16-atribut-kelas-lms-lama]], [[2026-11-16-editor-template-sertifikat-komponen]]

## Konteks

Pemilik proyek meminta empat modul:
- Manajemen wallet, dipakai saat membuat kelas.
- Learning analytics.
- Download management.
- Manajemen tanda tangan, dipakai saat membuat template sertifikat.

Acuannya modul di `lms-v2-frontend`: `Modules/Wallet`, `Modules/Analytics`, `Modules/DownloadManager`, dan `Modules/SignatureManagement`. Proyek acuan Next.js hanya memuat nama menunya.

## Pilihan dan keputusan

| Hal | Pilihan | Keputusan |
|---|---|---|
| Kapan saldo wallet dipotong | Saat kelas terbit / per peserta / hanya dicek | **Saat kelas terbit**, sebesar Harga Vendor; ditolak bila saldo kurang |
| Akses Analytics & Unduhan | Admin Corpu saja / Admin Corpu + Vendor | **Admin Corpu + Vendor** (Vendor hanya kursus yang ia selenggarakan; laporan wallet hanya Admin) |
| Alur tanda tangan | Undang + PIN / tanpa PIN / admin saja | **Undang + PIN**: admin bisa isi langsung (unggah/gambar) atau undang pemilik; PIN diminta saat dipakai di template |
| Laporan unduhan | LMS saja / semua seperti lama | **LMS saja** (tanpa Aktivasi & Gamification, User & Last Login, Jabatan Unit & Atasan, Post Article SME/Hashtag) |

## Hasil

**Wallet** (`/crpu/wallet`)
- Kartu total saldo.
- Tab Wadah Wallet (Corporate/Group) dan Individual Wallet, termasuk ganti saldo massal.
- Buat wallet dengan validasi seperti lama: nama, group pemegang, minimal satu group pengguna, saldo awal, minimal satu Admin Wallet, dan approver GH/DH.
- Detail wallet: top up, ubah admin, riwayat transaksi, aktif/nonaktif.
- Unduh e-statement.

**Kelas**
- Bila metode pembayaran Corporate/Group Wallet, isian **Wallet pembayar** wajib diisi.
- Pilihannya wallet aktif berjenis sama, lengkap dengan saldo dan peringatan saldo kurang.
- Saat terbit, `precheckWallets` mengecek semua saldo sebelum ada perubahan data. Setelah itu `chargeClassWallet` mencatat transaksi "Pembayaran kelas".

**Tanda tangan** (`/crpu/tanda-tangan`, pemilik: `/belajar/tanda-tangan`)
- Pemilik bisa pegawai terdaftar atau diisi manual.
- Tanda tangan diunggah (PNG/JPG ≤ 1 MB) atau digambar di kanvas.
- PIN 6 angka. Saat mengubah data, PIN boleh dikosongkan agar tetap memakai PIN lama.
- Undang dan undang ulang pemilik, aktif/nonaktif, riwayat perubahan.
- Banner undangan muncul di beranda peserta.
- Di template sertifikat, "Pilih dari data penandatangan" memakai data ini (menggantikan daftar tetap `SIGNER_PRESETS`) dan meminta PIN pemilik.

**Learning Analytics** (`/crpu/analytics`, `/vendor/analytics`)
- Kartu ringkasan: kursus, peserta, penyelesaian, Learning Hours, sertifikat, nilai, Evaluasi Level 1, pegawai yang pernah ikut kursus.
- Grafik: tren 6 bulan, status kelas, per kategori, per metode.
- Tabel kursus dan kelas, filter periode, dan detail peserta per kelas.

**Download Management** (`/crpu/unduhan`, `/vendor/unduhan`)
- 8 laporan dengan filter periode, entitas, dan individu, dalam format Excel/CSV.
- Riwayat unduhan.

## Batasan prototype

- Peserta tiap kelas dilengkapi **data contoh deterministik** (`classParticipants` di `opsApi.js`) sampai sejumlah kursi terisi, supaya analytics dan unduhan bermakna. Data ini tidak disimpan dan ditandai "contoh".
- PIN disimpan apa adanya di localStorage (data tiruan). PIN data contoh penandatangan awal adalah 123456 dan ditampilkan sebagai petunjuk di dialog PIN.
- Belum ada persetujuan approver GH/DH untuk pemotongan saldo; approver hanya dicatat di transaksi.

## Perubahan 2026-11-17: persetujuan approver sebelum saldo dipotong

Menggantikan aturan "saldo dipotong saat kelas terbit" di atas.

| Hal | Keputusan |
|---|---|
| Status kelas selama menunggu | **Terbit, saldo ditahan.** Harga Vendor ditahan (saldo tersedia = saldo − ditahan). |
| Group Wallet | **Cukup salah satu approver** (GH atau DH), lalu saldo langsung dipotong (permintaan pemilik proyek). |
| Corporate Wallet | **Berjenjang GH lalu DH**. Ini tafsiran: jawaban pemilik proyek hanya menyebut aturan untuk Group Wallet. Wallet yang hanya punya salah satu cukup dengan approver itu. Wallet tanpa GH/DH disetujui Admin Wallet. |
| Ditolak | Tahanan dilepas, kelas ditandai **"Pembayaran ditolak"** dengan alasan (wajib), dan pendaftaran peserta target (dibayar wallet) ditutup. Admin mengganti/memilih ulang wallet pembayar di Ubah kelas, lalu permintaan baru dikirim. |

**Implementasi**
- `opsApi.js`: `approvalSteps`, `walletHeld`/`walletAvailable`, `chargeClassWallet` (membuat transaksi `PENDING` + `cls.walletPayment`), `cancelClassWalletRequest`, `getWalletPayments`, `decideWalletPayment`.
- `api.js`: `precheckWallets` memakai saldo tersedia; `updateClass` mengajukan ulang bila wallet diganti; `getAdminStats.pendingWalletPayments` masuk badge Persetujuan; `enroll` diblokir bila pembayaran ditolak.
- UI:
  - `WalletPayments.jsx` dipakai di halaman Persetujuan dan detail wallet.
  - Kartu Tersedia/Ditahan/Terpakai, serta status per transaksi.
  - Badge status pembayaran di detail kursus Admin, dan peringatan di Ubah kelas.
  - Pesan di detail kursus peserta.

**Batasan:** peran GH/DH tidak ada di pemilih peran prototype; Admin Corpu memutuskan atas nama approver yang dipilih di dialog.

## Perubahan 2026-11-17: Corporate Wallet cukup satu approver

Pemilik proyek mengonfirmasi bahwa Corporate Wallet **cukup satu approver** (GH atau DH), sama seperti Group Wallet. Ini menggantikan tafsiran "berjenjang GH lalu DH" di atas. `approvalSteps` kini mengembalikan satu langkah (`ANY`) untuk semua jenis wallet. Permintaan lama yang sudah menyimpan langkah berjenjang tetap mengikuti langkahnya.

## Perubahan 2026-11-17: Corporate Wallet disetujui Admin Corpu Pusat

Pemilik proyek menetapkan bahwa pembayaran kelas dari **Corporate Wallet** cukup disetujui **Admin Corpu Pusat**, tanpa approver GH/DH. Ini menggantikan perubahan "Corporate Wallet cukup satu approver (GH atau DH)" di atas. **Group Wallet** tetap cukup salah satu approver GH atau DH.

- `approvalSteps`: CW → langkah `CORPU`; GW → `ANY` (atau `ADMIN` bila tanpa GH/DH).
- `canDecideStep`: langkah `CORPU` hanya untuk peran `crpu` (Corpu Pusat). Admin Corpu Entitas melihat status "Menunggu keputusan Admin Corpu Pusat" tanpa tombol, dan API menolak keputusannya.

Alasan: Corporate Wallet adalah anggaran pusat, sehingga keputusannya ada di Corpu Pusat.

## Perubahan 2026-11-17: entitas Corporate Wallet = PT Pelabuhan Indonesia (Persero)

Saat membuat atau mengubah wallet berjenis **Corporate Wallet**, entitas otomatis menjadi **PT Pelabuhan Indonesia (Persero)** (`e0`) dan isiannya dikunci.

- Aturan ini dipaksakan di API (`walletEntityId`) maupun di form.
- Corporate Wallet hanya bisa dibuat/diubah **Admin Corpu Pusat**. Alasannya: entitas Pelindo pusat berada di luar cakupan Admin Corpu Entitas, dan Corporate Wallet disetujui Corpu Pusat.
- Ditambah **Ubah wallet** (`updateLmsWallet`, form bersama `WalletFormDrawer`): nama, jenis, entitas, group, dan admin. Saldo tetap lewat top up.
- Jenis wallet tidak bisa diganti bila wallet sudah dipakai membayar kelas.
