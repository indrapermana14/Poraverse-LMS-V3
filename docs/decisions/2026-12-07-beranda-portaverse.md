---
type: decision
date: 2026-12-07
status: diterima
---

# Beranda Portaverse dengan kartu modul

## Konteks

Landing page Portaverse lama menampilkan menu tiap modul (mis. tab LMS berisi
Learning Explore, Dashboard Corpu, Manajemen Vendor, dan lainnya). Permintaan
user: tiap modul cukup satu kartu (ikon + nama) yang langsung membuka modul itu,
dan bagian lain dibuat lebih menarik dan interaktif. Halaman `/` prototype saat
itu adalah pemilih peran (pengganti login).

## Pilihan yang dipertimbangkan

1. Kartu LMS membuka pemilih peran (dipindah ke `/lms`).
2. Kartu LMS langsung membuka Beranda peserta; pemilih peran dipindah ke `/masuk`.

## Keputusan

Pilihan 2 (dipilih user).

- `/` = Beranda Portaverse (`src/modules/portal/PortalHome.jsx`), dibuka sebagai
  pegawai contoh (peserta; atasan bila sedang dipilih).
- `/masuk` = pemilih peran (`src/modules/Landing.jsx`), dibuka dari menu profil
  "Coba sebagai peran lain" dan tombol Keluar di portal, LMS peserta, dan admin.
- 7 modul: KMS Knowledge, LMS Learning, TMS Talent, IMS Innovation, CMS Culture,
  PMS Performance, EM Employee Management. Hanya LMS yang ada; modul lain
  membuka dialog "belum ada di prototype".
- Menu Portaverse Apps (`AppsPopover.jsx`) mendapat "Beranda Portaverse" untuk
  kembali ke portal.

## Alasan

- Pengguna portal adalah pegawai; peran admin/Vendor/Subcon tidak masuk lewat
  kartu modul, jadi kartu LMS mengikuti peran pegawai.
- Satu kartu per modul memenuhi permintaan user dan mengurangi pilihan di
  halaman awal; menu per peran sudah ada di dalam LMS.
- Pemilih peran tetap dibutuhkan untuk mencoba prototype, jadi dipindah, bukan
  dihapus.

## Catatan

- Nilai Kinerja, Portaverse Point, Batas Waktu KPI, dan agenda Komunitas masih
  data contoh (sumbernya modul lain). Learning Hours, wallet, agenda Learning,
  notifikasi, dan Proses Kursus memakai data LMS.
- Agenda pribadi disimpan di localStorage `portal-agenda`.
