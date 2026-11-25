# Use case dan activity diagram: Manajemen Sertifikat

Lingkup: perilaku modul Sertifikat di prototype LMS v2 per 2026-11-23.
Sumber: `src/data/certApi.js`, `src/data/templateVersions.js`, `finishIfReady` di `src/data/api.js`, `src/modules/certificate/`, `src/modules/signature/`.
Keputusan terkait: [[2026-11-16-sertifikat-trainer-assessment]], [[2026-11-16-editor-template-sertifikat-komponen]], [[2026-11-17-wallet-analytics-unduhan-tanda-tangan]], [[2026-11-18-catatan-user-dan-fase-1]].

Gambar tersedia sebagai PNG dan SVG di folder ini. Setiap gambar disertai versi Mermaid dengan isi yang sama. Untuk draw.io, pakai `diagram-sertifikat.drawio` (satu halaman per diagram), bukan kode Mermaid: draw.io menggambar titik belok Mermaid terlalu besar. Mermaid memakai `block-beta` supaya posisinya mengikuti gambar. Keputusan digambar sebagai segi enam karena garis ke belah ketupat gagal dirender di Mermaid 12.1. Ubah isi diagram di `generate.py`.

## Aktor

| Aktor                         | Yang bisa dilakukan                                                                                                                   |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Admin Corpu (Pusat / Entitas) | Template Corpu, tanda tangan, penerbitan manual, verifikasi, rekap. Data dibatasi cakupan entitasnya. Juga punya tab Sertifikat saya. |
| Superadmin                    | Semua akses Admin Corpu, ditambah sinkronisasi SAP.                                                                                   |
| Vendor                        | Template miliknya, penerbitan manual, dan sertifikat dari kelas yang ia selenggarakan.                                                |
| Subcon                        | Melihat dan mengunduh sertifikat dari kelas yang materinya ia susun.                                                                  |
| Peserta                       | Memperoleh sertifikat kelas, mengunduh, menambah sertifikat luar LMS.                                                                 |
| Pemilik Tanda Tangan          | Pegawai yang diundang untuk mengisi tanda tangan dan PIN.                                                                             |
| SAP                           | Sistem kepegawaian, sumber sertifikat yang ditarik.                                                                                   |

## Use case diagram

### UC 1. Gambaran umum

Hubungan semua aktor dengan fungsi utama modul.

<!-- UC1 -->
![UC 1. Gambaran Umum Manajemen Sertifikat](UC-1-gambaran-umum.png)

```mermaid
block-beta
  columns 5
  block:LEFT:1
    columns 1
    space
    space
    VND["👤 Vendor"]
    space
    space
    space
    ADM["👤 Admin Corpu"]
    space
    space
    space
    SUPER["👤 Superadmin"]
    space
  end
  space
  block:SYS:1
    columns 1
    SYSTITLE["Sistem LMS: Manajemen Sertifikat"]:1
    UC_A(["Kelola template sertifikat"])
    UC_B(["Pilih template untuk kelas"])
    UC_C(["Terbitkan sertifikat manual"])
    UC_D(["Lihat dan unduh sertifikat terbit"])
    UC_E(["Kelola tanda tangan"])
    UC_F(["Isi tanda tangan dan PIN"])
    UC_G(["Verifikasi sertifikat luar LMS"])
    UC_H(["Rekap sertifikat kadaluarsa"])
    UC_I(["Tambah sertifikat luar LMS"])
    UC_J(["Lihat sertifikat saya"])
    UC_K(["Sinkronisasi sertifikat dengan SAP"])
  end
  space
  block:RIGHT:1
    columns 1
    space
    space
    space
    space
    SBC["👤 Subcon"]
    space
    OWN["👤 Pemilik Tanda Tangan"]
    space
    space
    PST["👤 Peserta"]
    space
    SAP["👤 SAP"]
  end
  VND --- UC_A
  VND --- UC_B
  VND --- UC_C
  VND --- UC_D
  ADM --- UC_A
  ADM --- UC_B
  ADM --- UC_C
  ADM --- UC_D
  ADM --- UC_E
  ADM --- UC_G
  ADM --- UC_H
  ADM --- UC_I
  ADM --- UC_J
  SUPER --- UC_K
  SAP --- UC_K
  SBC --- UC_D
  OWN --- UC_F
  PST --- UC_I
  PST --- UC_J
  SUPER --> ADM
  classDef actor fill:#fff,stroke:#fff,color:#1D2939
  classDef uc fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef side fill:#fff,stroke:#fff
  classDef sys fill:#FCFCFD,stroke:#475467
  class VND,ADM,SUPER,SBC,OWN,PST,SAP actor
  class UC_A,UC_B,UC_C,UC_D,UC_E,UC_F,UC_G,UC_H,UC_I,UC_J,UC_K uc
  class LEFT,RIGHT,SYSTITLE side
  class SYS sys
```
<!-- /UC1 -->

### UC 2. Template dan tanda tangan

Admin hanya mengubah template Corpu dalam cakupan entitasnya; Vendor hanya template miliknya. Template lain bisa disalin, dan salinannya berstatus Nonaktif.

<!-- UC2 -->
![UC 2. Template Sertifikat dan Tanda Tangan](UC-2-template-dan-tanda-tangan.png)

```mermaid
block-beta
  columns 7
  block:LEFT:1
    columns 1
    space
    space
    space
    VND["👤 Vendor"]
    space
    space
    space
    space
    space
    ADM["👤 Admin Corpu"]
    space
    space
    space
  end
  space
  block:SYS:3
    columns 3
    SYSTITLE["Sistem LMS: Manajemen Sertifikat"]:3
    UC_A(["Lihat daftar dan pratinjau template"]) space UC_DSN(["Desain di kanvas"])
    UC_B(["Buat template"]) space space
    space space UC_SIG(["Pakai tanda tangan tersimpan"])
    UC_C(["Ubah template milik sendiri"]) space space
    space space UC_PIN(["Verifikasi PIN pemilik"])
    UC_D(["Salin template"]) space space
    space space UC_S(["Simpan versi template"])
    UC_E(["Aktifkan / nonaktifkan template milik sendiri"]) space space
    UC_F(["Hapus template milik sendiri"]) space UC_CEK(["Cek pemakaian di kelas"])
    UC_T(["Tambah atau ubah tanda tangan"]) space space
    UC_U(["Undang / undang ulang pemilik"]) space UC_W(["Isi tanda tangan dan buat PIN"])
    UC_V(["Aktifkan / nonaktifkan tanda tangan"]) space space
  end
  space
  block:RIGHT:1
    columns 1
    space
    space
    space
    space
    space
    space
    space
    space
    space
    space
    space
    OWN["👤 Pemilik Tanda Tangan"]
    space
  end
  VND --- UC_A
  VND --- UC_B
  VND --- UC_C
  VND --- UC_D
  VND --- UC_E
  VND --- UC_F
  ADM --- UC_A
  ADM --- UC_B
  ADM --- UC_C
  ADM --- UC_D
  ADM --- UC_E
  ADM --- UC_F
  ADM --- UC_T
  ADM --- UC_U
  ADM --- UC_V
  OWN --- UC_W
  UC_B -- "«include»" --> UC_DSN
  UC_SIG -- "«extend»" --> UC_B
  UC_SIG -- "«include»" --> UC_PIN
  UC_B -- "«include»" --> UC_S
  UC_C -- "«include»" --> UC_S
  UC_D -- "«include»" --> UC_S
  UC_F -- "«include»" --> UC_CEK
  classDef actor fill:#fff,stroke:#fff,color:#1D2939
  classDef uc fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef side fill:#fff,stroke:#fff
  classDef sys fill:#FCFCFD,stroke:#475467
  class VND,ADM,OWN actor
  class UC_A,UC_B,UC_C,UC_D,UC_E,UC_F,UC_DSN,UC_SIG,UC_PIN,UC_S,UC_CEK,UC_T,UC_U,UC_V,UC_W uc
  class LEFT,RIGHT,SYSTITLE side
  class SYS sys
```
<!-- /UC2 -->

### UC 3. Penerbitan dan pemantauan

Penerbitan otomatis dipicu saat peserta menyelesaikan kelas.

<!-- UC3 -->
![UC 3. Penerbitan dan Pemantauan Sertifikat](UC-3-penerbitan-dan-pemantauan.png)

```mermaid
block-beta
  columns 7
  block:LEFT:1
    columns 1
    space
    space
    VND["👤 Vendor"]
    space
    space
    ADM["👤 Admin Corpu"]
    space
    space
    space
    SBC["👤 Subcon"]
  end
  space
  block:SYS:3
    columns 3
    SYSTITLE["Sistem LMS: Manajemen Sertifikat"]:3
    UC_A(["Pilih jenis dan template sertifikat kelas"]) space space
    space space UC_SEL(["Selesaikan kelas"])
    UC_B(["Terbitkan sertifikat manual"]) space space
    space space UC_OTO(["Terbitkan sertifikat otomatis"])
    UC_R(["Lihat rekap kadaluarsa Desember"]) space UC_LOCK(["Beri nomor dan kunci versi desain"])
    space space UC_RX(["Unduh rekap CSV"])
    UC_D(["Lihat dan filter sertifikat terbit"]) space space
    space space UC_DT(["Lihat detail sertifikat"])
    space space UC_F(["Unduh sertifikat PNG"])
  end
  space
  block:RIGHT:1
    columns 1
    space
    space
    PST["👤 Peserta"]
    space
    space
    space
    space
    space
    space
    space
  end
  VND --- UC_A
  VND --- UC_B
  VND --- UC_D
  ADM --- UC_A
  ADM --- UC_B
  ADM --- UC_R
  ADM --- UC_D
  SBC --- UC_D
  PST --- UC_SEL
  UC_SEL -- "«include»" --> UC_OTO
  UC_OTO -- "«include»" --> UC_LOCK
  UC_B -- "«include»" --> UC_LOCK
  UC_RX -- "«extend»" --> UC_R
  UC_DT -- "«extend»" --> UC_D
  UC_F -- "«extend»" --> UC_D
  classDef actor fill:#fff,stroke:#fff,color:#1D2939
  classDef uc fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef side fill:#fff,stroke:#fff
  classDef sys fill:#FCFCFD,stroke:#475467
  class VND,ADM,SBC,PST actor
  class UC_A,UC_B,UC_SEL,UC_OTO,UC_LOCK,UC_R,UC_RX,UC_D,UC_DT,UC_F uc
  class LEFT,RIGHT,SYSTITLE side
  class SYS sys
```
<!-- /UC3 -->

### UC 4. Sertifikat saya, sertifikat luar LMS, dan SAP

Sinkronisasi hanya dengan SAP dan hanya dijalankan Superadmin.

<!-- UC4 -->
![UC 4. Sertifikat Saya, Sertifikat Luar LMS, dan SAP](UC-4-luar-lms-dan-sap.png)

```mermaid
block-beta
  columns 7
  block:LEFT:1
    columns 1
    space
    PST["👤 Peserta"]
    space
    space
    ADM["👤 Admin Corpu"]
    space
    space
    SUPER["👤 Superadmin"]
    space
    space
  end
  space
  block:SYS:3
    columns 3
    SYSTITLE["Sistem LMS: Manajemen Sertifikat"]:3
    UC_J(["Lihat sertifikat saya"]) space UC_X(["Unduh sertifikat PNG"])
    UC_I(["Tambah sertifikat luar LMS"]) space UC_UP(["Unggah berkas PDF / gambar"])
    space space UC_OK(["Setujui (terverifikasi)"])
    UC_G(["Periksa sertifikat luar LMS"]) space space
    space space UC_NO(["Tolak dengan alasan"])
    space space UC_P(["Tarik sertifikat dari SAP"])
    UC_K(["Sinkronisasi SAP"]) space space
    space space UC_Q(["Antrekan sertifikat Portaverse ke SAP"])
    UC_LG(["Lihat riwayat sinkronisasi"]) space space
  end
  space
  block:RIGHT:1
    columns 1
    space
    space
    space
    space
    space
    space
    SAP["👤 SAP"]
    space
    space
    space
  end
  PST --- UC_J
  PST --- UC_I
  ADM --- UC_J
  ADM --- UC_I
  ADM --- UC_G
  SUPER --- UC_K
  SUPER --- UC_LG
  SAP --- UC_P
  UC_X -- "«extend»" --> UC_J
  UC_I -- "«include»" --> UC_UP
  UC_OK -- "«extend»" --> UC_G
  UC_NO -- "«extend»" --> UC_G
  UC_K -- "«include»" --> UC_P
  UC_K -- "«include»" --> UC_Q
  SUPER --> ADM
  classDef actor fill:#fff,stroke:#fff,color:#1D2939
  classDef uc fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef side fill:#fff,stroke:#fff
  classDef sys fill:#FCFCFD,stroke:#475467
  class PST,ADM,SUPER,SAP actor
  class UC_J,UC_X,UC_I,UC_UP,UC_G,UC_OK,UC_NO,UC_K,UC_P,UC_Q,UC_LG uc
  class LEFT,RIGHT,SYSTITLE side
  class SYS sys
```
<!-- /UC4 -->

## Activity diagram

### AD 1. Membuat dan mengubah template

Sertifikat yang sudah terbit tetap memakai versi desain saat terbit. Template yang dipakai kelas aktif tidak bisa dihapus, hanya dinonaktifkan.

<!-- AD1 -->
![AD 1. Membuat dan Mengubah Template Sertifikat](AD-1-kelola-template.png)

```mermaid
%%{init: {"block": {"padding": 4}}}%%
block-beta
  columns 25
  space H0["Admin Corpu / Vendor"]:10 space H1["Sistem"]:12 space
  F0_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F1_0([" "]) space:1 space:3 space:1 space:1 space:3 space:3 F2_0([" "])
  space space:1 n_s(["●"]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_a("Buka menu Sertifikat, tab<br/>Template"):3 space:1 space:1 space:3 space:1 space space:1 n_b("Tampilkan template sesuai<br/>hak akses"):3 space:1 space:1 space:3 space:3 space
  space space:1 W_2_3([" "]):3 space:1 space:1 space:3 space:1 space space:1 W_12_3([" "]):3 space:1 space:1 space:3 space:3 space
  space space:1 n_d{{"Buat baru atau<br/>ubah?"}}:3 space:1 space:1 W_7_4([" "]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_n("Klik Buat template"):3 space:1 space:1 n_u("Pilih template, klik Ubah"):3 space:1 space space:1 n_h{{"Template milik<br/>sendiri?"}}:3 space:1 space:1 n_x("Tidak bisa diubah;<br/>sarankan Salin template"):3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 W_2_8([" "]):3 space:1 space:1 space:3 space:1 space space:1 n_i("Buka editor: desain awal<br/>PMLI atau desain<br/>tersimpan"):3 space:1 space:1 n_xe(["◉"]):3 space:3 space
  space space:1 W_2_9([" "]):3 space:1 space:1 space:3 space:1 space space:1 W_12_9([" "]):3 space:1 space:1 space:3 space:3 space
  space space:1 n_f("Isi nama, kategori,<br/>status, dan masa aktif"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:2 W_19_10([" "]) space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_g("Atur komponen dan data<br/>dinamis di kanvas"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_q{{"Pakai tanda<br/>tangan tersimpan?"}}:3 space:1 space:1 n_m("Isi penandatangan secara<br/>manual"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_p("Pilih penandatangan,<br/>masukkan PIN pemilik"):3 space:1 space:1 space:3 space:1 space space:1 n_v{{"PIN sesuai?"}}:3 space:1 space:1 n_w("Tampilkan pesan PIN tidak<br/>sesuai"):3 space:3 space
  space space:1 W_2_17([" "]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 W_17_17([" "]):3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 n_z("Pasang nama, jabatan, dan<br/>tanda tangan"):3 space:1 space:1 space:3 space:3 space
  space space:1 W_2_19([" "]):3 space:1 space:1 W_7_19([" "]):3 space:1 space space:1 W_12_19([" "]):3 space:1 space:1 space:3 space:3 space
  space space:1 n_sv("Klik Simpan"):3 space:1 space:1 space:3 space:1 space space:1 n_c{{"Isian lengkap?"}}:3 space:1 space:1 n_er("Tampilkan isian yang<br/>kurang"):3 space:2 W_19_20([" "]) space
  space space:1 W_2_21([" "]):3 space:1 space:1 space:3 space:1 space space:1 W_12_21([" "]):3 space:1 space:1 space:3 space:3 space
  space space:1 n_k("Konfirmasi penyimpanan"):3 space:1 space:1 space:3 space:1 space space:1 n_st("Simpan; buat versi baru<br/>bila tampilan berubah"):3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 n_e(["◉"]):3 space:1 space:1 space:3 space:3 space
  F0_26([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F1_26([" "]) space:1 space:3 space:1 space:1 space:3 space:3 F2_26([" "])
  F0_0 --- F0_26
  F1_0 --- F1_26
  F2_0 --- F2_26
  F0_0 --- F1_0
  F1_0 --- F2_0
  F0_26 --- F1_26
  F1_26 --- F2_26
  n_s --> n_a
  n_a --> n_b
  n_b --- W_12_3
  W_12_3 --- W_2_3
  W_2_3 --> n_d
  n_d -- "Buat baru" --> n_n
  n_d -- "Ubah" --- W_7_4
  W_7_4 --> n_u
  n_u --> n_h
  n_h -- "Tidak" --> n_x
  n_x --> n_xe
  n_h -- "Ya" --> n_i
  n_n --- W_2_8
  W_2_8 --> n_i
  n_i --- W_12_9
  W_12_9 --- W_2_9
  W_2_9 --> n_f
  n_f --> n_g
  n_g --> n_q
  n_q -- "Tidak" --> n_m
  n_q -- "Ya" --> n_p
  n_p --> n_v
  n_v -- "Tidak" --> n_w
  n_w --- W_17_17
  W_17_17 --- W_2_17
  W_2_17 --> n_p
  n_v -- "Ya" --> n_z
  n_z --- W_12_19
  W_12_19 --- W_2_19
  W_2_19 --> n_sv
  n_m --- W_7_19
  W_7_19 --- W_2_19
  n_sv --> n_c
  n_c -- "Tidak" --> n_er
  n_er --- W_19_20
  W_19_20 --- W_19_10
  W_19_10 --> n_f
  n_c --- W_12_21
  W_12_21 -- "Ya" --- W_2_21
  W_2_21 --> n_k
  n_k --> n_st
  n_st --> n_e
  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939
  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px
  classDef way fill:#475467,stroke:#475467
  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939
  classDef frame fill:#98A2B3,stroke:#98A2B3
  class n_a,n_b,n_n,n_u,n_x,n_i,n_f,n_g,n_m,n_p,n_w,n_z,n_sv,n_er,n_k,n_st act
  class n_s,n_xe,n_e dot
  class H0,H1 head
  class F0_0,F0_26,F1_0,F1_26,F2_0,F2_26 frame
  class n_d,n_h,n_q,n_v,n_c dec
  class W_12_3,W_2_3,W_7_4,W_2_8,W_12_9,W_2_9,W_17_17,W_2_17,W_12_19,W_2_19,W_7_19,W_19_20,W_19_10,W_12_21,W_2_21 way
```
<!-- /AD1 -->

### AD 2. Mengelola tanda tangan

Undangan hanya untuk pegawai terdaftar dan bisa dikirim ulang.

<!-- AD2 -->
![AD 2. Mengelola Tanda Tangan](AD-2-kelola-tanda-tangan.png)

```mermaid
%%{init: {"block": {"padding": 4}}}%%
block-beta
  columns 29
  space H0["Admin Corpu"]:10 space H1["Sistem"]:10 space H2["Pemilik Tanda Tangan"]:5 space
  F0_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F1_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_0([" "]) space:1 space:3 space:1 F3_0([" "])
  space space:1 n_s(["●"]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_a("Buka Manajemen Tanda<br/>Tangan, klik Tambah"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_f("Isi pemilik, jabatan, dan<br/>instansi"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_d{{"Diisi langsung<br/>atau undang?"}}:3 space:1 space:1 n_i("Pilih Undang pemilik<br/>(pegawai terdaftar)"):3 space:1 space space:1 n_w("Status Menunggu pemilik;<br/>kirim undangan"):3 space:1 space:1 space:3 space:1 space space:1 n_o("Buka undangan dari<br/>beranda"):3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_l("Unggah / gambar tanda<br/>tangan, buat PIN 6 angka"):3 space:1 space:1 space:3 space:1 space space:1 n_v{{"Isian valid?"}}:3 space:1 space:1 n_er("Tampilkan isian yang<br/>perlu diperbaiki"):3 space:1 space space:1 space:3 space:1 space
  space space:1 W_2_9([" "]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 W_17_9([" "]):3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 W_12_10([" "]):3 space:1 space:1 n_v2{{"Isian valid?"}}:3 space:1 space space:1 n_o2("Isi tanda tangan dan buat<br/>PIN 6 angka"):3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 W_17_11([" "]):3 space:1 space space:1 W_22_11([" "]):3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 n_sv("Simpan, status Aktif,<br/>catat riwayat"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 n_t("Tanda tangan bisa dipakai<br/>di template dengan PIN"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 n_e(["◉"]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  F0_18([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F1_18([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_18([" "]) space:1 space:3 space:1 F3_18([" "])
  F0_0 --- F0_18
  F1_0 --- F1_18
  F2_0 --- F2_18
  F3_0 --- F3_18
  F0_0 --- F1_0
  F1_0 --- F2_0
  F2_0 --- F3_0
  F0_18 --- F1_18
  F1_18 --- F2_18
  F2_18 --- F3_18
  n_s --> n_a
  n_a --> n_f
  n_f --> n_d
  n_d -- "Undang" --> n_i
  n_d -- "Langsung" --> n_l
  n_i --> n_w
  n_w --> n_o
  n_o --> n_o2
  n_l --> n_v
  n_v -- "Tidak" --> n_er
  n_er --- W_17_9
  W_17_9 --- W_2_9
  W_2_9 --> n_l
  n_v -- "Ya" --> n_sv
  n_o2 --> n_v2
  n_v2 --- W_17_11
  W_17_11 -- "Tidak" --- W_22_11
  W_22_11 --> n_o2
  n_v2 -- "Ya" --- W_12_10
  W_12_10 --> n_sv
  n_sv --> n_t
  n_t --> n_e
  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939
  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px
  classDef way fill:#475467,stroke:#475467
  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939
  classDef frame fill:#98A2B3,stroke:#98A2B3
  class n_a,n_f,n_i,n_w,n_o,n_l,n_er,n_o2,n_sv,n_t act
  class n_s,n_e dot
  class H0,H1,H2 head
  class F0_0,F0_18,F1_0,F1_18,F2_0,F2_18,F3_0,F3_18 frame
  class n_d,n_v,n_v2 dec
  class W_17_9,W_2_9,W_17_11,W_22_11,W_12_10 way
```
<!-- /AD2 -->

### AD 3. Penerbitan otomatis dari kelas

Kehadiran terbit saat kelas selesai. Kelulusan terbit bila semua tes yang punya batas nilai lulus.

<!-- AD3 -->
![AD 3. Penerbitan Sertifikat Otomatis dari Kelas](AD-3-penerbitan-otomatis.png)

```mermaid
%%{init: {"block": {"padding": 4}}}%%
block-beta
  columns 24
  space H0["Vendor / Admin Corpu"]:5 space H1["Peserta"]:5 space H2["Sistem"]:10 space
  F0_0([" "]) space:1 space:3 space:1 F1_0([" "]) space:1 space:3 space:1 F2_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F3_0([" "])
  space space:1 n_s(["●"]):3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 n_a("Pilih jenis sertifikat di<br/>form kelas"):3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 n_b("Pilih template (bawaan<br/>Corpu sudah terisi)"):3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 n_c("Kelas disetujui Corpu /<br/>diterbitkan"):3 space:1 space space:1 space:3 space:1 space space:1 n_k("Simpan template terpilih<br/>di kelas"):3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 W_7_7([" "]):3 space:1 space space:1 W_12_7([" "]):3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 n_l("Selesaikan semua chapter<br/>dan tes"):3 space:1 space space:1 space:3 space:1 space:1 W_17_8([" "]):3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 n_ev("Isi rating dan evaluasi"):3 space:1 space space:1 n_q{{"Semua syarat<br/>selesai?"}}:3 space:1 space:1 n_n("Tampilkan syarat yang<br/>tersisa"):3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 n_dn("Tandai kelas selesai"):3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 n_h{{"Ada Sertifikat<br/>Kehadiran?"}}:3 space:1 space:1 n_h1("Terbitkan Kehadiran:<br/>nomor KH, kunci versi<br/>desain"):3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 W_12_15([" "]):3 space:1 space:1 W_17_15([" "]):3 space:1 space
  space space:1 space:3 space:1 space space:1 W_7_16([" "]):3 space:1 space space:1 n_g{{"Ada Sertifikat<br/>Kelulusan?"}}:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 W_7_18([" "]):3 space:1 space space:1 n_p{{"Lulus semua tes<br/>berbatas nilai?"}}:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 n_g1("Terbitkan Kelulusan:<br/>nomor KL, kunci versi<br/>desain"):3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 W_7_21([" "]):3 space:1 space space:1 W_12_21([" "]):3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 n_v("Lihat dan unduh<br/>sertifikat yang terbit"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 n_e(["◉"]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  F0_26([" "]) space:1 space:3 space:1 F1_26([" "]) space:1 space:3 space:1 F2_26([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F3_26([" "])
  F0_0 --- F0_26
  F1_0 --- F1_26
  F2_0 --- F2_26
  F3_0 --- F3_26
  F0_0 --- F1_0
  F1_0 --- F2_0
  F2_0 --- F3_0
  F0_26 --- F1_26
  F1_26 --- F2_26
  F2_26 --- F3_26
  n_s --> n_a
  n_a --> n_b
  n_b --> n_c
  n_c --> n_k
  n_k --- W_12_7
  W_12_7 --- W_7_7
  W_7_7 --> n_l
  n_l --> n_ev
  n_ev --> n_q
  n_q -- "Tidak" --> n_n
  n_n --- W_17_8
  W_17_8 --> n_l
  n_q -- "Ya" --> n_dn
  n_dn --> n_h
  n_h -- "Ya" --> n_h1
  n_h -- "Tidak" --> n_g
  n_h1 --- W_17_15
  W_17_15 --- W_12_15
  W_12_15 --> n_g
  n_g -- "Ya" --> n_p
  n_g -- "Tidak" --- W_7_16
  W_7_16 --> n_v
  n_p -- "Ya" --> n_g1
  n_p -- "Tidak" --- W_7_18
  W_7_18 --> n_v
  n_g1 --- W_12_21
  W_12_21 --- W_7_21
  W_7_21 --> n_v
  n_v --> n_e
  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939
  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px
  classDef way fill:#475467,stroke:#475467
  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939
  classDef frame fill:#98A2B3,stroke:#98A2B3
  class n_a,n_b,n_c,n_k,n_l,n_ev,n_n,n_dn,n_h1,n_g1,n_v act
  class n_s,n_e dot
  class H0,H1,H2 head
  class F0_0,F0_26,F1_0,F1_26,F2_0,F2_26,F3_0,F3_26 frame
  class n_q,n_h,n_g,n_p dec
  class W_12_7,W_7_7,W_17_8,W_17_15,W_12_15,W_7_16,W_7_18,W_12_21,W_7_21 way
```
<!-- /AD3 -->

### AD 4. Penerbitan manual

Untuk pelatihan di luar kelas LMS. Hanya template aktif yang bisa dipilih.

<!-- AD4 -->
![AD 4. Penerbitan Sertifikat Manual](AD-4-penerbitan-manual.png)

```mermaid
%%{init: {"block": {"padding": 4}}}%%
block-beta
  columns 20
  space H0["Admin Corpu / Vendor"]:7 space H1["Sistem"]:10 space
  F0_0([" "]) space:3 space:3 space:1 F1_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_0([" "])
  space space:3 n_s(["●"]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:3 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:3 n_a("Klik Buat sertifikat"):3 space:1 space space:1 n_o("Tampilkan template aktif<br/>yang boleh dipakai"):3 space:1 space:1 space:3 space:1 space
  space space:3 W_2_3([" "]):3 space:1 space space:1 W_7_3([" "]):3 space:1 space:1 space:3 space:1 space
  space space:3 n_b("Isi nama pelatihan,<br/>kelas, dan tanggal terbit"):3 space:1 space space:1 space:3 space:1 space:1 W_12_4([" "]):3 space:1 space
  space space:3 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space W_0_6([" "]) space:2 n_c("Pilih template dan<br/>peserta"):3 space:1 space space:1 n_v{{"Isian lengkap?"}}:3 space:1 space:1 n_er("Tampilkan isian yang<br/>kurang"):3 space:1 space
  space space:3 W_2_7([" "]):3 space:1 space space:1 W_7_7([" "]):3 space:1 space:1 space:3 space:1 space
  space W_0_8([" "]) space:2 n_k{{"Yakin terbitkan?"}}:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:3 W_2_9([" "]):3 space:1 space space:1 W_7_9([" "]):3 space:1 space:1 space:3 space:1 space
  space space:3 space:3 space:1 space space:1 n_i("Beri nomor MN, hitung<br/>masa berlaku, kunci versi<br/>desain"):3 space:1 space:1 space:3 space:1 space
  space space:3 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:3 space:3 space:1 space space:1 n_sv("Simpan sertifikat tiap<br/>peserta"):3 space:1 space:1 space:3 space:1 space
  space space:3 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space
  space space:3 space:3 space:1 space space:1 n_e(["◉"]):3 space:1 space:1 space:3 space:1 space
  F0_16([" "]) space:3 space:3 space:1 F1_16([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_16([" "])
  F0_0 --- F0_16
  F1_0 --- F1_16
  F2_0 --- F2_16
  F0_0 --- F1_0
  F1_0 --- F2_0
  F0_16 --- F1_16
  F1_16 --- F2_16
  n_s --> n_a
  n_a --> n_o
  n_o --- W_7_3
  W_7_3 --- W_2_3
  W_2_3 --> n_b
  n_b --> n_c
  n_c --> n_v
  n_v -- "Tidak" --> n_er
  n_er --- W_12_4
  W_12_4 --> n_b
  n_v --- W_7_7
  W_7_7 -- "Ya" --- W_2_7
  W_2_7 --> n_k
  n_k --- W_0_8
  W_0_8 -- "Tidak" --- W_0_6
  W_0_6 --> n_c
  n_k --- W_2_9
  W_2_9 -- "Ya" --- W_7_9
  W_7_9 --> n_i
  n_i --> n_sv
  n_sv --> n_e
  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939
  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px
  classDef way fill:#475467,stroke:#475467
  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939
  classDef frame fill:#98A2B3,stroke:#98A2B3
  class n_a,n_o,n_b,n_c,n_er,n_i,n_sv act
  class n_s,n_e dot
  class H0,H1 head
  class F0_0,F0_16,F1_0,F1_16,F2_0,F2_16 frame
  class n_v,n_k dec
  class W_7_3,W_2_3,W_12_4,W_7_7,W_2_7,W_0_8,W_0_6,W_2_9,W_7_9 way
```
<!-- /AD4 -->

### AD 5. Pengajuan dan verifikasi sertifikat luar LMS

Alasan wajib saat menolak. Pegawai mengajukan sertifikat baru bila ditolak; belum ada alur kirim ulang.

<!-- AD5 -->
![AD 5. Pengajuan dan Verifikasi Sertifikat Luar LMS](AD-5-verifikasi-luar-lms.png)

```mermaid
%%{init: {"block": {"padding": 4}}}%%
block-beta
  columns 31
  space H0["Peserta / Pegawai"]:5 space H1["Sistem"]:10 space H2["Admin Corpu"]:12 space
  F0_0([" "]) space:1 space:3 space:1 F1_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_0([" "]) space:1 space:3 space:1 space:1 space:3 space:3 F3_0([" "])
  space space:1 n_s(["●"]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_a("Klik Tambah sertifikat<br/>luar LMS"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_b("Isi nama, penerbit,<br/>jenis, dan tanggal"):3 space:1 space space:1 space:3 space:1 space:1 W_12_4([" "]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_u("Unggah berkas PDF /<br/>gambar"):3 space:1 space space:1 n_v{{"Isian valid?"}}:3 space:1 space:1 n_er("Tampilkan isian yang<br/>perlu diperbaiki"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 W_2_7([" "]):3 space:1 space space:1 W_7_7([" "]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_k("Konfirmasi pengajuan"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 W_2_9([" "]):3 space:1 space space:1 W_7_9([" "]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 n_p("Simpan, status Menunggu<br/>verifikasi"):3 space:1 space:1 space:3 space:1 space space:1 n_ad("Buka sertifikat, periksa<br/>berkas"):3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 n_d{{"Sertifikat<br/>sesuai?"}}:3 space:1 space:1 n_rj("Tulis alasan, klik Tolak"):3 space:2 W_24_12([" "]) space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 W_2_14([" "]):3 space:1 space space:1 n_oks("Status Terverifikasi;<br/>dihitung di portofolio"):3 space:1 space:1 space:3 space:1 space space:1 n_ok("Klik Verifikasi"):3 space:1 space:1 n_w{{"Alasan diisi?"}}:3 space:2 W_24_14([" "]) space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 n_rjs("Status Ditolak; simpan<br/>alasan"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 W_22_16([" "]):3 space:3 space
  space space:1 W_2_17([" "]):3 space:1 space space:1 W_7_17([" "]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_l("Lihat status dan catatan<br/>Corpu"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  space space:1 n_e(["◉"]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:3 space
  F0_22([" "]) space:1 space:3 space:1 F1_22([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_22([" "]) space:1 space:3 space:1 space:1 space:3 space:3 F3_22([" "])
  F0_0 --- F0_22
  F1_0 --- F1_22
  F2_0 --- F2_22
  F3_0 --- F3_22
  F0_0 --- F1_0
  F1_0 --- F2_0
  F2_0 --- F3_0
  F0_22 --- F1_22
  F1_22 --- F2_22
  F2_22 --- F3_22
  n_s --> n_a
  n_a --> n_b
  n_b --> n_u
  n_u --> n_v
  n_v -- "Tidak" --> n_er
  n_er --- W_12_4
  W_12_4 --> n_b
  n_v --- W_7_7
  W_7_7 -- "Ya" --- W_2_7
  W_2_7 --> n_k
  n_k --- W_2_9
  W_2_9 --- W_7_9
  W_7_9 --> n_p
  n_p --> n_ad
  n_ad --> n_d
  n_d -- "Ya" --> n_ok
  n_d -- "Tidak" --> n_rj
  n_rj --> n_w
  n_w --- W_24_14
  W_24_14 -- "Tidak" --- W_24_12
  W_24_12 --> n_rj
  n_ok --> n_oks
  n_w -- "Ya" --- W_22_16
  W_22_16 --> n_rjs
  n_oks --- W_2_14
  W_2_14 --> n_l
  n_rjs --- W_7_17
  W_7_17 --- W_2_17
  W_2_17 --> n_l
  n_l --> n_e
  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939
  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px
  classDef way fill:#475467,stroke:#475467
  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939
  classDef frame fill:#98A2B3,stroke:#98A2B3
  class n_a,n_b,n_u,n_er,n_k,n_p,n_ad,n_ok,n_rj,n_oks,n_rjs,n_l act
  class n_s,n_e dot
  class H0,H1,H2 head
  class F0_0,F0_22,F1_0,F1_22,F2_0,F2_22,F3_0,F3_22 frame
  class n_v,n_d,n_w dec
  class W_12_4,W_7_7,W_2_7,W_2_9,W_7_9,W_24_14,W_24_12,W_22_16,W_2_14,W_7_17,W_2_17 way
```
<!-- /AD5 -->

### AD 6. Sinkronisasi SAP

Pemeriksaan data ganda berlaku untuk tiap sertifikat. Pengiriman ke SAP menunggu integrasi IT.

<!-- AD6 -->
![AD 6. Sinkronisasi Sertifikat dengan SAP](AD-6-sinkronisasi-sap.png)

```mermaid
%%{init: {"block": {"padding": 4}}}%%
block-beta
  columns 24
  space H0["Superadmin"]:5 space H1["Sistem"]:10 space H2["SAP"]:5 space
  F0_0([" "]) space:1 space:3 space:1 F1_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_0([" "]) space:1 space:3 space:1 F3_0([" "])
  space space:1 n_s(["●"]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_a("Buka menu Sinkronisasi<br/>SAP"):3 space:1 space space:1 n_o("Tampilkan ringkasan dan<br/>riwayat"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 W_2_3([" "]):3 space:1 space space:1 W_7_3([" "]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_b("Klik Sinkronisasi"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_d{{"Mulai sekarang?"}}:3 space:1 space space:1 n_r("Minta data sertifikat"):3 space:1 space:1 space:3 space:1 space space:1 n_sp("Kirim data sertifikat<br/>pegawai"):3 space:1 space
  space space:1 space:3 space:1 space space:1 W_7_7([" "]):3 space:1 space:1 space:3 space:1 space space:1 W_17_7([" "]):3 space:1 space
  space space:1 n_x(["◉"]):3 space:1 space space:1 n_q{{"Data sudah ada?"}}:3 space:1 space:1 n_sk("Lewati, tidak digandakan"):3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 n_i("Simpan sertifikat kanal<br/>SAP"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 W_7_11([" "]):3 space:1 space:1 W_12_11([" "]):3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 n_w("Antrekan sertifikat<br/>Portaverse: Menunggu<br/>integrasi"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 n_lg("Catat riwayat<br/>sinkronisasi"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 W_2_15([" "]):3 space:1 space space:1 W_7_15([" "]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_l("Lihat hasil sinkronisasi"):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_e(["◉"]):3 space:1 space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  F0_20([" "]) space:1 space:3 space:1 F1_20([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F2_20([" "]) space:1 space:3 space:1 F3_20([" "])
  F0_0 --- F0_20
  F1_0 --- F1_20
  F2_0 --- F2_20
  F3_0 --- F3_20
  F0_0 --- F1_0
  F1_0 --- F2_0
  F2_0 --- F3_0
  F0_20 --- F1_20
  F1_20 --- F2_20
  F2_20 --- F3_20
  n_s --> n_a
  n_a --> n_o
  n_o --- W_7_3
  W_7_3 --- W_2_3
  W_2_3 --> n_b
  n_b --> n_d
  n_d -- "Tidak" --> n_x
  n_d -- "Ya" --> n_r
  n_r --> n_sp
  n_sp --- W_17_7
  W_17_7 --- W_7_7
  W_7_7 --> n_q
  n_q -- "Ya" --> n_sk
  n_q -- "Tidak" --> n_i
  n_i --> n_w
  n_sk --- W_12_11
  W_12_11 --- W_7_11
  W_7_11 --> n_w
  n_w --> n_lg
  n_lg --- W_7_15
  W_7_15 --- W_2_15
  W_2_15 --> n_l
  n_l --> n_e
  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939
  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px
  classDef way fill:#475467,stroke:#475467
  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939
  classDef frame fill:#98A2B3,stroke:#98A2B3
  class n_a,n_o,n_b,n_r,n_sp,n_sk,n_i,n_w,n_lg,n_l act
  class n_s,n_x,n_e dot
  class H0,H1,H2 head
  class F0_0,F0_20,F1_0,F1_20,F2_0,F2_20,F3_0,F3_20 frame
  class n_d,n_q dec
  class W_7_3,W_2_3,W_17_7,W_7_7,W_12_11,W_7_11,W_7_15,W_2_15 way
```
<!-- /AD6 -->

### AD 7. Pemantauan dan rekap kadaluarsa

Rekap dan unduhan CSV hanya untuk Admin Corpu.

<!-- AD7 -->
![AD 7. Pemantauan dan Rekap Kadaluarsa](AD-7-pemantauan-dan-rekap.png)

```mermaid
%%{init: {"block": {"padding": 4}}}%%
block-beta
  columns 18
  space H0["Admin Corpu / Vendor / Subcon"]:10 space H1["Sistem"]:5 space
  F0_0([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F1_0([" "]) space:1 space:3 space:1 F2_0([" "])
  space space:1 n_s(["●"]):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_a("Buka menu Sertifikat"):3 space:1 space:1 space:3 space:1 space space:1 n_o("Tampilkan sertifikat<br/>sesuai cakupan dan status"):3 space:1 space
  space space:1 W_2_3([" "]):3 space:1 space:1 space:3 space:1 space space:1 W_12_3([" "]):3 space:1 space
  space space:1 n_f("Cari atau filter<br/>sertifikat"):3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_d{{"Detail atau<br/>rekap?"}}:3 space:1 space:1 n_r("Admin Corpu: buka rekap<br/>kadaluarsa Desember"):3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 n_dt("Buka detail sertifikat"):3 space:1 space:1 n_x("Unduh CSV"):3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 W_7_9([" "]):3 space:1 space space:1 W_12_9([" "]):3 space:1 space
  space space:1 n_u("Unduh PNG"):3 space:1 space:1 space:3 space:1 space space:1 n_g("Buat dan unduh berkas"):3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 space:3 space:1 space
  space space:1 space:3 space:1 space:1 space:3 space:1 space space:1 n_e(["◉"]):3 space:1 space
  F0_14([" "]) space:1 space:3 space:1 space:1 space:3 space:1 F1_14([" "]) space:1 space:3 space:1 F2_14([" "])
  F0_0 --- F0_14
  F1_0 --- F1_14
  F2_0 --- F2_14
  F0_0 --- F1_0
  F1_0 --- F2_0
  F0_14 --- F1_14
  F1_14 --- F2_14
  n_s --> n_a
  n_a --> n_o
  n_o --- W_12_3
  W_12_3 --- W_2_3
  W_2_3 --> n_f
  n_f --> n_d
  n_d -- "Rekap" --> n_r
  n_d -- "Detail" --> n_dt
  n_r --> n_x
  n_dt --> n_u
  n_x --- W_7_9
  W_7_9 --- W_12_9
  W_12_9 --> n_g
  n_u --> n_g
  n_g --> n_e
  classDef act fill:#F5F9FE,stroke:#0B5FA5,color:#1D2939
  classDef dec fill:#FFF8E6,stroke:#B54708,color:#1D2939
  classDef dot fill:#fff,stroke:#fff,color:#1D2939,font-size:28px
  classDef way fill:#475467,stroke:#475467
  classDef head fill:#E8F1FA,stroke:#98A2B3,color:#1D2939
  classDef frame fill:#98A2B3,stroke:#98A2B3
  class n_a,n_o,n_f,n_r,n_x,n_dt,n_u,n_g act
  class n_s,n_e dot
  class H0,H1 head
  class F0_0,F0_14,F1_0,F1_14,F2_0,F2_14 frame
  class n_d dec
  class W_12_3,W_2_3,W_7_9,W_12_9 way
```
<!-- /AD7 -->

## Status

| Objek | Status |
|---|---|
| Template | Aktif, Nonaktif |
| Tanda tangan | Menunggu pemilik, Aktif, Nonaktif |
| Sertifikat terbit | Diterbitkan, Segera kadaluarsa, Kadaluarsa |
| Sertifikat luar LMS | Menunggu verifikasi, Terverifikasi, Ditolak |

## Perlu dikonfirmasi

- Batas "Segera kadaluarsa": 60 hari di prototype (`certRecordStatus`), 30 hari di [[03-status-dan-aturan-bisnis]].
- Mekanisme kirim sertifikat Portaverse ke SAP (menunggu IT).
- Apakah pre-test ikut menentukan Sertifikat Kelulusan (prototype: hanya bila diberi batas nilai).
