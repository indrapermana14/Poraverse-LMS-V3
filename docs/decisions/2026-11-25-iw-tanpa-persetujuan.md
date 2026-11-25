---
type: decision
project: rebuild-lms-v2
---

# Individual Wallet tanpa persetujuan

- **Keputusan (user):** kelas Individual Wallet tidak memerlukan persetujuan apa pun selama saldo peserta cukup; langsung terdaftar.
- **Akibat:** Persetujuan admin hanya ada untuk peserta di luar wajib kelas pada kelas CW/GW. Isian Persetujuan admin terkunci Tidak untuk IW. Kelas lama tanpa metode pembayaran diperlakukan seperti IW.
- Top up saat saldo kurang tetap diputuskan Admin Corpu.
- **Kode:** `applyClassRules`, `enroll`, `alignApproval` (`targets.js`), `ClassEditor`, `CourseDetail`.

Terkait: [[2026-11-25-aturan-cw-gw]]
