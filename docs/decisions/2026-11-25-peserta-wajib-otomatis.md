---
type: decision
project: rebuild-lms-v2
---

# Peserta Target Wajib Kelas terdaftar otomatis saat kelas terbit

- **Keputusan (user):** semua peserta wajib otomatis terdaftar begitu kelas terbit dan tidak membayar; biaya ditanggung CW/GW yang dipilih Vendor/Corpu di form kelas.
- **Mengubah** aturan 2026-11-18 ([[2026-11-18-catatan-user-dan-fase-1]]) yang menunggu persetujuan approver. Persetujuan wallet tetap ada, tetapi tidak memengaruhi peserta. Bila ditolak, peserta tetap terdaftar dan Admin mengganti wallet.
- **Data contoh:** kelas bertarget tanpa CW/GW diberi Corporate Wallet contoh, katalog Rp 0; Harga Vendor dibiarkan kosong.
- **Kode:** `data/targets.js` (`autoEnrollTargets`, `alignSampleTargets`), `publishSubmission`, `TargetPeople`, `CourseDetail`.
