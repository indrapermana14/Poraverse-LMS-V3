# Plugin daterangepicker untuk isian Periode kelas

Tanggal: 2026-11-20.

## Konteks

User meminta isian Periode kelas memakai plugin Date Range Picker
(`daterangepicker` v4.0.2, Dan Grossman, MIT) seperti pada contoh, bukan
`DateRangePicker` Mantine.

## Pilihan

| Pilihan | Catatan |
|---|---|
| Mantine `DateRangePicker` + `amountOfMonths={2}` | Tanpa dependensi baru, tema otomatis |
| Plugin `daterangepicker` v4.0.2 | Dua kalender, pilihan cepat bawaan, tanpa jQuery/moment; perlu pembungkus React dan CSS tema |

## Keputusan

Memakai plugin `daterangepicker@4.0.2` (versi dikunci). User mengizinkan
dependensi baru (2026-11-20).

- Pembungkus `src/components/PeriodPicker.jsx`: input tetap `TextInput` Mantine;
  plugin dibuat di `useEffect` dan dilepas dengan `picker.remove()`; nilai
  `[Date, Date]`; pilihan cepat Bulan ini, Triwulan ini, Tahun ini, 12 bulan
  terakhir, Tahun lalu; bahasa Indonesia, Senin hari pertama; `clearable`
  untuk "Semua periode".
- Tema Pelindo di `src/components/periodPicker.css`.
- Dipakai di Dashboard, Laporan > Pegawai, Laporan lain (Unduhan). Isian
  Tanggal terbit sertifikat tetap Mantine (bukan periode kelas).
- Bawaan: tahun berjalan (`yearRange()` di `src/data/format.js`).

## Catatan risiko

- Versi 4.0.2 terbit 2026-11-08 (masih baru); tidak ada skrip instalasi dan
  tanpa dependensi runtime.
- Bundle bertambah ±90 kB (belum di-gzip).
