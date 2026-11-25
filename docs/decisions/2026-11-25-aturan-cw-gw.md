---
type: decision
project: rebuild-lms-v2
---

# Aturan Corporate Wallet dan Group Wallet

- **Keputusan (user):**
  - CW = semua peserta ditanggung perusahaan induk, PT Pelabuhan Indonesia (Persero). GW = ditanggung anak perusahaan atau Regional pemilik wallet.
  - CW/GW wajib punya Target Wajib Kelas.
  - Peserta di luar wajib kelas selalu perlu persetujuan admin; bila disetujui, biayanya ikut ditanggung CW/GW.
  - Peserta maksimum bisa diisi, minimal sebanyak peserta wajib. Kursi luar = maksimum − peserta wajib, supaya kursi peserta wajib tidak terpakai.
  - Akses publik dipilih pengisi: Ya = semua pegawai bisa mengajukan, Tidak = hanya peserta wajib yang melihat.
- **Mengubah** aturan 2026-11-18 (maksimum = jumlah target; akses publik dan persetujuan otomatis Tidak).
- **Kode:** `payerOf`, `outsideSeats`, `enroll` (`api.js`), `applyClassRules`, `ClassEditor`, `CourseDetail`, `Approvals`, `targets.js`.

Terkait: [[2026-11-25-peserta-wajib-otomatis]]
