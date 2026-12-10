---
type: keputusan
tanggal: 2026-12-10
---

# Status kursus "Materi belum siap"

> Melengkapi status di [[2026-12-09-freeze-dan-dashboard-semua-kursus]].

## Konteks

Di Semua Kursus, kursus yang disetujui tetapi materinya belum dibuat (mis.
Komunikasi Radio Operasional, 0 chapter) berstatus Terbit. Absensinya juga
kosong karena belum ada chapter. Catatan user: "status kursus tersebut bukan
terbit tapi materi belum siap".

## Pilihan yang dipertimbangkan

1. Semua kelas harus siap supaya kursus Terbit. Menambah batch baru akan
   menurunkan status kursus yang sedang berjalan.
2. Minimal satu kelas siap. **Dipilih (tafsiran, belum dikonfirmasi user).**

## Keputusan

- Kursus: **Materi belum siap** bila tidak ada kelas berjalan/akan datang yang
  materinya `READY`. Kelas Freeze, arsip, dan batal otomatis tidak dihitung.
  Semua kelas sudah lewat: dilihat dari kelas lampau.
- Kelas: **Materi belum siap** bila materinya belum `READY` dan kelasnya belum
  lewat.
- Freeze dan Diarsipkan tetap didahulukan. Aksi di kursus belum siap sama
  dengan kursus Terbit (Freeze, Arsipkan).
- Kursus Qubisa selalu siap (materi di Qubisa).
- Hanya mengubah status yang tampil: katalog dan pendaftaran peserta **tidak**
  berubah, status tersimpan tetap `PUBLISHED`. Kursus ini tetap tampil di katalog
  (dikonfirmasi user 2026-12-10).

## Kode

`displayState`, `classContentReady`, `courseContentReady`, `PUBLISH_STATE.NOT_READY`
di `src/data/rules.js`; `getAdminCourses` (`state`, `contentReady`) di
`src/data/api.js`; `PublishStatus` di `src/components/CourseFacts.jsx`.
