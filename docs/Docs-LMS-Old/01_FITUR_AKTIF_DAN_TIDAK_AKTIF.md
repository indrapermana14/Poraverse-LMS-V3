# 🔍 Pemetaan Fitur Aktif vs Tidak Aktif (Audit Codebase LMS V2)

Dokumen ini memetakan seluruh modul, sub-fitur, dan berkas di dalam `src/Modules/` serta routing di [App.jsx](file:///Users/muhammadindrapermana/Documents/src/ilcs/portaverse/FE/lms-v2-frontend/src/App.jsx) untuk membedakan dengan jelas mana fitur yang **Aktif & Digunakan di Production**, mana fitur **Deprecated / Dead Code**, mana fitur **Placeholder / Stub**, dan mana fitur yang **Hidden / Disembunyikan**.

---

## 📊 Ringkasan Status Modul

```mermaid
pie title Distribusi Status Modul & Fitur
    "Fitur Aktif & Terintegrasi" : 70
    "Fitur Deprecated / Tergantikan" : 12
    "Stub / Placeholder (<div />)" : 8
    "Hidden Route / Menu Commented" : 10
```

---

## 📋 Tabel Audit Modul & Komponen

| No | Modul / Fitur | Status | Lokasi Berkas Utama | Catatan & Analisis Teknis |
|---|---|---|---|---|
| 1 | **Home** | ✅ **AKTIF** | `src/Modules/Home/` | Halaman utama portal (`NewHome.jsx`), rekomendasi kursus, pencarian banner, dan formulir permintaan kelas (`RequestClass.jsx`). |
| 2 | **Explore (Katalog & Checkout)** | ✅ **AKTIF** | `src/Modules/Explore/` | Katalog pembelajaran, filter pencarian (`SearchPage.jsx`), pengajuan kursus (`NewRequestCourse.jsx`, `CreateRequestCourse.jsx`), detail kursus learner (`CourseDetailV2.jsx`), dan alur checkout (`CheckoutV2.jsx`, `CheckoutSuccess.jsx`). |
| 3 | **Dashboard (Legacy)** | ❌ **TIDAK AKTIF (DEPRECATED)** | `src/Modules/Dashboard/` | **Dead code**. Seluruh routing di `App.jsx` (`lines 200-214`) telah di-comment out dan digantikan sepenuhnya oleh `NewDashboard`. |
| 4 | **NewDashboard (Learner)** | ✅ **AKTIF** | `src/Modules/NewDashboard/` | Dashboard utama pegawai (`NewDashboardV3.jsx`), player materi pembelajaran LMS (`ClassActivity.jsx`), Pre-Test (`ClassPreTest.jsx`), Post-Test (`ClassPostTest.jsx`), Rating (`MyClassRating.jsx`), Evaluasi Level 1 (`MyClassEvaluateLevel1.jsx`), Evaluasi Level 3 (`MyClassEvaluateLevel3.jsx`, `EntryEvaluationLevelThree.jsx`), Inventory sertifikat (`Inventory.jsx`), dan ulasan testimoni (`Testimonial.jsx`, `CreateTestimonial.jsx`). |
| 5 | **ClassEvaluation (Popup)** | ✅ **AKTIF (POPUP/MODAL)** | `src/Modules/ClassEvaluation/` | Komponen popup `ModalClassEvaluationList.jsx` dipanggil di `ModalPortal.jsx` & interceptor `DailyQuiz/Route.jsx` untuk mendeteksi kelas yang membutuhkan evaluasi peserta. |
| 6 | **CoursePool (Corpu Portal)** | ⚠️ **SEBAGIAN AKTIF, SEBAGIAN STUB** | `src/Modules/CoursePool/` | • **Aktif**: `Courses.jsx`, `ListOfRequester.jsx`, `ListBastInformation.jsx`, `ClaimExtCourse.jsx`, `NewCalendar.jsx`, `CreateBASTCorpu.jsx`, `ReviewTest.jsx`, `ReviewQuiz.jsx`, serta 17 sub-halaman detail di `NewCoursePoolDetailOutlet.jsx` (Attribute, Chapter Info, Admin Requirement, SPPD, dll).<br>• **Stub/Empty**: `Monitoring.jsx` (berisi `<div />`), `RequestLearning.jsx` (berisi `<div />`).<br>• **Deprecated**: `Calendar.jsx` (digantikan `NewCalendar.jsx`), `CoursePoolDetailOutlet.jsx` lama (di-comment out di `App.jsx`). |
| 7 | **Common (BAST & Course Management)** | ✅ **AKTIF** | `src/Modules/Common/` | Komponen inti bersama: Alur BAST V2 (`BastV2Approval.jsx`, `BastV2EditDraft.jsx`, `BastV2Result.jsx`), authoring kursus (`CourseInformation.jsx`, `ClassInformation.jsx`, `CreateChapterPage.jsx`), dan review procurement managerial. |
| 8 | **Competency & CompetencyManagement** | ✅ **AKTIF** | `src/Modules/Competency/`, `src/Modules/CompetencyManagement/` | Kamus kompetensi jabatan (`CompetencyLanding.jsx`, `CompetencyDetail.jsx`), pembuatan kompetensi (`CreateCompetency.jsx`), dan grup kompetensi (`CreateCompetencyGroup.jsx`). |
| 9 | **Certificate** | ✅ **AKTIF** | `src/Modules/Certificate/` | Pengelolaan template sertifikat kelulusan peserta (`CertificateLanding.jsx`, `CertificateCreation.jsx`). |
| 10 | **SignatureManagement** | ✅ **AKTIF (DENGAN SMS AUTH)** | `src/Modules/SignatureManagement/` | Pengelolaan tanda tangan digital pejabat berwenang dengan validasi OTP SMS (`PrivateSMSAuthChecker.jsx`, `SignatureManagementLanding.jsx`, `CreateSignature.jsx`). |
| 11 | **DailyQuiz** | ✅ **AKTIF** | `src/Modules/DailyQuiz/` | • **Peserta**: Interceptor popup soal kuis harian di `DailyQuizRoute.jsx`.<br>• **Admin**: CMS Bank Soal (`QuizManagementLanding.jsx`, `QuestionDetail.jsx`, `CreateCollection.jsx`). |
| 12 | **CourseRecommendation** | ✅ **AKTIF** | `src/Modules/CourseRecommendation/` | Halaman konfigurasi bobot rekomendasi kursus (`CourseRecommendationSetting.jsx`). |
| 13 | **Wallet** | ✅ **AKTIF** | `src/Modules/Wallet/` | Manajemen alokasi anggaran pelatihan per divisi/entitas (`Wallet.jsx`, `WalletCreation.jsx`, `WalletDetail.jsx`). |
| 14 | **Analytics** | ✅ **AKTIF** | `src/Modules/Analytics/` | Dashboard analitik (`AnalyticsLanding.jsx`), analitik kursus/kelas (`AnalyticsCourseDetail.jsx`, `AnalyticsClassDetail.jsx`), analitik pegawai (`AnalyticsDetailEmployee.jsx`), dan template cetak laporan (`PrintableAnalyticsCourseDetail.jsx`). |
| 15 | **Trainer** | ✅ **AKTIF** | `src/Modules/Trainer/` | Master data instruktur / pengajar (`Trainer.jsx`, `TrainerOutlet.jsx`). |
| 16 | **Vendor** | ✅ **AKTIF** | `src/Modules/Vendor/` | Manajemen Lembaga Vendor (`Vendor.jsx`, `VendorDetail.jsx`, `VendorProfile.jsx`), Pengajuan Kursus (`PengajuanKursus.jsx`), Revisi Kursus (`RevisionCourse.jsx`), BAST Vendor (`BastVendor.jsx`, `BastV2Pengajuan.jsx`, `UploadBastDocuments.jsx`), Migrasi Kursus (`CourseMigration.jsx`, `CourseMigrationRevert.jsx`, `CourseMigrationTransfer.jsx`), dan Preview RAB (`PreviewRAB.jsx`). |
| 17 | **Subcon** | ✅ **AKTIF** | `src/Modules/Subcon/` | Manajemen Subkontraktor (`Subcon.jsx`, `SubconDetail.jsx`, `SubconProfile.jsx`), Portofolio (`CreatePortfolio.jsx`, `PortfolioDetail.jsx`), Authoring Tes & Evaluasi Level 3 (`CreateTestPage.jsx`, `CreateEvaluationLevelThreePage.jsx`, `ArticleForm.jsx`). |
| 18 | **DownloadManager** | ✅ **AKTIF** | `src/Modules/DownloadManager/` | Manajemen antrean pengunduhan asinkron laporan dan berkas (`DownloadManager.jsx`). |
| 19 | **ExternalCourse** | ⚠️ **SEBAGIAN AKTIF, SEBAGIAN MOCK/STAGING** | `src/Modules/ExternalCourse/` | • **Aktif**: `NewExternalCourse.jsx`, `SyncTab.jsx`, `NewCourseTab.jsx`, `LogExternalCourse.jsx`, `ListKursusDiajukan.jsx`, `DetailKursusPage.jsx`.<br>• **Mock/Staging Lama**: `DetailKursus2.jsx` s/d `DetailKursus5.jsx` (halaman duplikasi untuk variasi staging), `OldCourseTab.jsx`. |
| 20 | **GamificationCentre** | ⚠️ **AKTIF TERBATAS** | `src/Modules/GamificationCentre/` | Leaderboard dan poin gamifikasi (`GamificationLanding.jsx`). Menu di sidebar aktif untuk role `CRPU` dan `SA`. |
| 21 | **HQ** | ⛔ **HIDDEN / NON-AKTIF** | `src/Modules/HQ/` | Route `/hq` dan `/hq/:courseId` terdaftar di `App.jsx`, namun menu pada sidebar di-comment out (`NewSidebar.jsx`). |

---

## 🗑️ Analisis Dead Code & Rekomendasi Pembersihan

### 1. Modul `src/Modules/Dashboard/`
- **Temuan**: Folder ini berisi versi awal Dashboard sebelum direfaktor ke `NewDashboard`.
- **Rekomendasi**: Folder `src/Modules/Dashboard/` dapat dihapus atau diarsipkan karena tidak ada berkas aktif yang mengimpornya.

### 2. Berkas Halaman Dummy pada `CoursePool`
- **Temuan**:
  - `src/Modules/CoursePool/Pages/Monitoring.jsx` (hanya merender `<div />`).
  - `src/Modules/CoursePool/Pages/RequestLearning.jsx` (hanya merender `<div />`).
  - `src/Modules/CoursePool/Pages/Calendar.jsx` (telah digantikan oleh `NewCalendar.jsx`).
- **Rekomendasi**: Hapus route placeholder tersebut dari `App.jsx` atau tambahkan komponen UI penjelas (Under Construction).

### 3. Berkas Duplikasi pada `ExternalCourse`
- **Temuan**: `DetailKursus2.jsx`, `DetailKursus3.jsx`, `DetailKursus4.jsx`, `DetailKursus5.jsx` merupakan salinan variasi tampilan eksplorasi yang tidak lagi menjadi alur utama setelah `DetailKursusPage.jsx` dirilis.
- **Rekomendasi**: Mengarahkan seluruh detail kursus eksternal ke `DetailKursusPage.jsx` dan membersihkan berkas 2 s/d 5.

### 4. Menu Tersembunyi (HQ)
- **Temuan**: Menu HQ di `src/Components/Navigation/NewSidebar/NewSidebar.jsx` dinonaktifkan dengan komentar `// shown: user?.role_code !== "SA"`.
- **Rekomendasi**: Jika modul HQ sudah tidak direncanakan untuk dirilis, hapus route `/hq` dari `App.jsx`.
