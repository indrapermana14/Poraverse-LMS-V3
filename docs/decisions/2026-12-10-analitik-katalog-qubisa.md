---
type: keputusan
tanggal: 2026-12-10
---

# Analitik di Katalog Qubisa

Terkait: [[2026-12-10-integrasi-qubisa]], [[2026-12-08-analitik-grafik-dan-unduh-data]].

## Konteks

User meminta grafik analitik di Katalog Qubisa: kursus yang dipakai, total dan
pertumbuhan penagihan dan pendapatan, pertumbuhan peserta, dan analitik lain yang
sesuai dengan data Qubisa.

## Keputusan (jawaban user)

| Hal | Keputusan |
|---|---|
| Letak | Di atas daftar kursus, bisa diciutkan (bukan tab atau menu sendiri) |
| Penagihan | Individual Wallet: harga Qubisa × peserta terdaftar. Corporate/Group Wallet: harga Qubisa × kuota (sama dengan saldo wallet yang ditahan). Pendaftaran batal tidak ditagih |
| Pendapatan | Yang dibayar peserta Individual Wallet + harga katalog peserta Group Wallet. Corporate Wallet Rp 0 |
| Isi tambahan | Keterisian kelas, hasil belajar, sebaran peserta, kondisi katalog dan integrasi |
| Data contoh | Riwayat khusus analitik; Dashboard LMS dan daftar kursus peserta tidak ikut berubah |

Cara hitung penagihan dan pendapatan di atas dikonfirmasi user pada 2026-12-10. Sebelumnya user
mencentang ketiga perubahan sekaligus "Tetap seperti usulan", sehingga perlu dipastikan.

## Tafsiran (belum dikonfirmasi)

- Penagihan Corporate/Group Wallet dicatat di bulan kelas terbit; Individual Wallet di bulan
  peserta mendaftar.
- Saringan entitas mengikuti entitas pemilik kursus; sebaran entitas mengikuti entitas peserta.
- Pembanding = rentang sama panjang tepat sebelumnya, dihitung sampai hari ini saja.

## Alasan

- Grafik dibagi empat kelompok (Keuangan, Peserta dan hasil, Kursus dan kelas, Kondisi katalog)
  supaya daftar kursus tidak terdorong terlalu jauh ke bawah.
- Penagihan naik tidak diwarnai hijau atau merah, karena naik tidak berarti baik atau buruk.

## Penerapan

- `src/data/qubisaAnalytics.js` (hitungan), `src/data/qubisaSample.js` (riwayat contoh
  Januari–November 2026, tidak disimpan di db), `src/modules/qubisa/QubisaAnalytics.jsx`.
- Harga Qubisa saat mendaftar kini disimpan di `enrollment.qubisa.price`, supaya perubahan harga
  tidak mengubah tagihan lama.
