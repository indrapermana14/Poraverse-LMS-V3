import SubmitTicketPage from './modules/ticket/SubmitTicketPage';
import TicketDashboard from './modules/ticket/TicketDashboard';
import QnaPage from './modules/guide/QnaPage';
import TutorialPage from './modules/guide/TutorialPage';
import TutorialEditor from './modules/guide/TutorialEditor';
import LetterPage from './modules/travel/LetterPage';
import TravelBAPage from './modules/travel/TravelBAPage';
import { useQueryClient } from '@tanstack/react-query';
import TeamPage from './modules/eval3/TeamPage';
import Eval3FormPage from './modules/eval3/Eval3FormPage';
import TourHost from './modules/tour/TourHost';
import ShortVideoManagePage from './modules/shortvideo/ShortVideoManagePage';
import BannerManagePage from './modules/portal/banner/BannerManagePage';
import ShortVideoPage from './modules/shortvideo/ShortVideoPage';
import { Container } from '@mantine/core';
import { useEffect, useMemo } from 'react';
import { SpotlightProvider } from '@mantine/spotlight';
import { IconBook2, IconFileDescription, IconSearch } from '@tabler/icons-react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useNavTrail } from '@/components/BackLink';
import { setRole } from '@/app/sessionSlice';
import AdminLayout from '@/layouts/AdminLayout';
import LearnerLayout from '@/layouts/LearnerLayout';
import { ADMIN_NAV, LEARNER_NAV, TEAM_NAV } from '@/layouts/navConfig';
import { useCourses, useCurrentUser, useSubmissions } from '@/data/hooks';
import { roleFor } from '@/data/activeAccount';
import { STATUS } from '@/data/rules';
import Landing from '@/modules/Landing';
import LoginPage from '@/modules/auth/LoginPage';
import ActivationPage from '@/modules/auth/ActivationPage';
import InvitationSignupPage from '@/modules/auth/InvitationSignupPage';
import PortalHome from '@/modules/portal/PortalHome';
import SubmissionList from '@/modules/vendor/pages/SubmissionList';
import SubmissionEditor from '@/modules/vendor/pages/SubmissionEditor';
import SubmissionDetail from '@/modules/vendor/pages/SubmissionDetail';
import NewCourseStart from '@/modules/vendor/pages/NewCourseStart';
import VendorCourses from '@/modules/vendor/pages/VendorCourses';
import ReviewQueue from '@/modules/crpu/pages/ReviewQueue';
import ReviewPage from '@/modules/crpu/pages/ReviewPage';
import AdminCourses from '@/modules/crpu/pages/AdminCourses';
import AdminCourseDetail from '@/modules/crpu/pages/AdminCourseDetail';
import Recommendations from '@/modules/crpu/pages/Recommendations';
import CompetencyPage from '@/modules/competency/CompetencyPage';
import AdminNewCourse from '@/modules/crpu/pages/AdminNewCourse';
import Partners from '@/modules/partners/Partners';
import Approvals from '@/modules/crpu/pages/Approvals';
import LearnerHome from '@/modules/learner/pages/LearnerHome';
import GuidePage from '@/modules/guide/GuidePage';
import NotificationPage from '@/components/NotificationPage';
import Explore from '@/modules/learner/pages/Explore';
import { CertificatesPage } from '@/modules/certificate/CertificatesPage';
import MyGrowth from '@/modules/learner/pages/MyGrowth';
import TemplateEditorPage from '@/modules/certificate/TemplateEditorPage';
import WalletPage from '@/modules/wallet/WalletPage';
import BookClosingPage from '@/modules/wallet/BookClosingPage';
import AdminHome from '@/modules/analytics/AdminHome';
import ReportsPage from '@/modules/downloads/ReportsPage';
import { SignatureManagementPage } from '@/modules/signature/SignaturePages';
import VerifyPage from '@/modules/certificate/VerifyPage';
import TrainerProfile from '@/modules/trainer/pages/TrainerProfile';
import CourseDetail from '@/modules/learner/pages/CourseDetail';
import Classroom from '@/modules/learner/pages/Classroom';
import SubconTasks from '@/modules/subcon/pages/SubconTasks';
import SubconPortfolio from '@/modules/subcon/pages/SubconPortfolio';
import SubconDashboard from '@/modules/subcon/pages/SubconDashboard';
import LearningCalendarPage from '@/modules/calendar/LearningCalendarPage';
import GradingPage from '@/modules/grading/GradingPage';
import PartnerProfilePage from '@/modules/partnerProfile/PartnerProfilePage';
import SubconRequestForm from '@/modules/subcon/pages/SubconRequestForm';
import ContentEditor from '@/modules/content/ContentEditor';
import TaskCenter from '@/modules/tasks/TaskCenter';

// Tautan lama ke penyusun materi Vendor dialihkan ke Tugas Saya.
function LegacyMaterialRedirect({ base = '/vendor' }) {
  const { classId } = useParams();
  return <Navigate to={`${base}/tugas/materi/${classId}`} replace />;
}
import Trainers from '@/modules/trainer/pages/Trainers';
import TrainerForm from '@/modules/trainer/pages/TrainerForm';
import TrainerClassPage from '@/modules/trainer/pages/TrainerClassPage';
import TrainerChapterPage from '@/modules/trainer/pages/TrainerChapterPage';
import { MyTrainerProfile, TeachingSchedule, TrainerHome, TrainerReviews } from '@/modules/trainer/pages/TrainerPanel';
import UserRoleManagement from '@/modules/admin/UserRoleManagement';
import MyRoleAccess from '@/modules/learner/pages/MyRoleAccess';
import SapSyncPage from '@/modules/admin/SapSyncPage';
import QubisaCatalogPage from '@/modules/qubisa/QubisaCatalogPage';
import QubisaDraftPage from '@/modules/qubisa/QubisaDraftPage';
import QubisaVendorCourse from '@/modules/qubisa/QubisaVendorCourse';
import QubisaIntegrationPage from '@/modules/qubisa/QubisaIntegrationPage';
import QubisaSimulationPage from '@/modules/qubisa/QubisaSimulationPage';

// Menyelaraskan peran dengan area yang dibuka lewat URL langsung.
function RoleGate({ role, roles, children }) {
  const current = useSelector((s) => s.session.role);
  const user = useCurrentUser();
  const dispatch = useDispatch();
  const allowed = roles || [role];
  useEffect(() => {
    if (!allowed.includes(current)) dispatch(setRole(roleFor(allowed, user)));
  }, [current, allowed, user, dispatch]);
  return children;
}

function useSpotlightActions(role) {
  const navigate = useNavigate();
  const courses = useCourses();
  const subs = useSubmissions();
  const admin = role === 'crpu' || role === 'entitas' || role === 'superadmin';
  const superadmin = role === 'superadmin';

  return useMemo(() => {
    const actions = [];
    if (role === 'vendor' || admin || role === 'subcon' || role === 'trainer' || superadmin) {
      ADMIN_NAV[role].forEach((item) => {
        const entries = item.children ? item.children.map((c) => ({ ...c, description: item.label })) : [item];
        entries.forEach((e) =>
          actions.push({ title: e.label, description: e.description, group: 'Menu', onTrigger: () => navigate(e.to) }),
        );
      });
      (role === 'subcon' || role === 'trainer' || superadmin ? [] : subs.data || []).forEach((s) => {
        const target =
          admin
            ? s.createdBy === 'vendor'
              ? `/crpu/review/${s.id}`
              : `/crpu/buat/${s.id}`
            : ['DRAFT', 'REVISION'].includes(s.status)
              ? `/vendor/pengajuan/${s.id}/ubah`
              : `/vendor/pengajuan/${s.id}`;
        actions.push({
          title: s.title,
          description: `${s.id} · ${STATUS[s.status].label}`,
          group: 'Pengajuan',
          icon: <IconFileDescription size={18} />,
          onTrigger: () => navigate(target),
        });
      });
    } else {
      [...LEARNER_NAV, ...(role === 'atasan' ? TEAM_NAV : [])].forEach((item) =>
        actions.push({ title: item.label, group: 'Menu', onTrigger: () => navigate(item.to) }),
      );
    }
    (superadmin || role === 'trainer' ? [] : courses.data || []).forEach((c) =>
      actions.push({
        title: c.title,
        description: `${c.category} · ${c.level}`,
        group: 'Kursus',
        icon: <IconBook2 size={18} />,
        onTrigger: () => navigate(['peserta', 'atasan'].includes(role) ? `/belajar/kursus/${c.id}` : admin ? `/crpu/kursus/${c.id}` : `/vendor/kursus`),
      }),
    );
    return actions;
  }, [role, admin, superadmin, courses.data, subs.data, navigate]);
}

export default function App() {
  const role = useSelector((s) => s.session.role);
  const accounts = useSelector((s) => s.session.accounts);
  const { pathname } = useLocation();
  // Riwayat halaman untuk tombol kembali (BackLink).
  useNavTrail();
  // Portal peserta dipakai dua pegawai contoh, Vendor dan Subcon beberapa akun: data sebelumnya tidak boleh tersisa di cache.
  const qc = useQueryClient();
  useEffect(() => {
    qc.resetQueries(['db']);
  }, [role, accounts, qc]);
  const areaRole = pathname.startsWith('/vendor')
    ? 'vendor'
    : pathname.startsWith('/subcon')
      ? 'subcon'
      : pathname.startsWith('/trainer')
      ? 'trainer'
      : pathname.startsWith('/crpu')
      ? 'crpu'
      : pathname.startsWith('/admin')
      ? 'superadmin'
      : pathname.startsWith('/belajar')
        ? role === 'atasan' ? 'atasan' : 'peserta'
        : pathname.startsWith('/tim')
        ? 'atasan'
        : role;
  const actions = useSpotlightActions(areaRole);

  return (
    <SpotlightProvider
      actions={actions}
      searchIcon={<IconSearch size={18} />}
      searchPlaceholder="Ketik perintah atau cari…"
      shortcut={['mod + K']}
      nothingFoundMessage="Tidak ada yang cocok"
      highlightQuery
      limit={12}
    >
      <Routes>
        <Route path="/" element={<PortalHome />} />
        <Route path="/masuk" element={<LoginPage />} />
        <Route path="/masuk/peran" element={<Landing />} />
        <Route path="/aktivasi" element={<ActivationPage />} />
        <Route path="/undangan/:code" element={<InvitationSignupPage />} />
        {/* Dokumentasi berdiri sendiri, dibuka di tab baru. */}
        <Route path="/panduan" element={<GuidePage />} />
        <Route path="/surat/:id" element={<LetterPage />} />
        <Route path="/berita-acara/:id" element={<TravelBAPage />} />
        {/* Tujuan QR tanda tangan di sertifikat; nomor sertifikat memuat garis miring. */}
        <Route path="/verifikasi/*" element={<VerifyPage />} />
        {/* Pengganti situs Qubisa di prototype. */}
        <Route path="/simulasi/qubisa/:enrollmentId" element={<QubisaSimulationPage />} />

        <Route
          path="/vendor"
          element={
            <RoleGate role="vendor">
              <AdminLayout role="vendor" />
            </RoleGate>
          }
        >
          <Route index element={<AdminHome />} />
          <Route path="tiket" element={<SubmitTicketPage />} />
          <Route path="notifikasi" element={<NotificationPage />} />
          <Route path="pengajuan" element={<SubmissionList />} />
          <Route path="pengajuan/:id" element={<SubmissionDetail />} />
          <Route path="pengajuan/:id/ubah" element={<SubmissionEditor />} />
          <Route path="kursus" element={<VendorCourses />} />
          <Route path="video-singkat" element={<ShortVideoManagePage />} />
          <Route path="qubisa" element={<QubisaCatalogPage />} />
          <Route path="qubisa/draft/:id" element={<QubisaDraftPage />} />
          <Route path="qubisa/kursus/:id" element={<QubisaVendorCourse />} />
          <Route path="kalender" element={<LearningCalendarPage />} />
          <Route path="penilaian" element={<GradingPage />} />
          <Route path="ajukan/kursus" element={<NewCourseStart />} />
          {/* Digabung ke Kursus Saya; alamat lama tetap bisa dibuka. */}
          <Route path="ajukan/kelas" element={<Navigate to="/vendor/kursus" replace />} />
          <Route path="tugas" element={<TaskCenter />} />
          <Route path="tugas/materi/:classId" element={<ContentEditor role="vendor" />} />
          {/* Menu lama digabung ke Tugas Saya. */}
          <Route path="review-materi" element={<Navigate to="/vendor/tugas?jenis=review" replace />} />
          <Route path="review-materi/:classId" element={<LegacyMaterialRedirect />} />
          <Route path="tugas-materi" element={<Navigate to="/vendor/tugas?jenis=sendiri" replace />} />
          <Route path="tugas-materi/:classId" element={<LegacyMaterialRedirect />} />
          <Route path="trainer" element={<Trainers />} />
          <Route path="trainer/:id" element={<TrainerProfile />} />
          <Route path="trainer/baru/:kind" element={<TrainerForm />} />
          <Route path="trainer/:id/ubah" element={<TrainerForm />} />
          <Route path="trainer/:id/kelas/:classId" element={<TrainerClassPage />} />
          <Route path="trainer/:id/kelas/:classId/chapter/:no" element={<TrainerChapterPage />} />
          <Route path="subcon" element={<Partners kind="subcon" mode="vendor" />} />
          <Route path="subcon/:id" element={<PartnerProfilePage kind="subcon" />} />
          <Route path="profil" element={<PartnerProfilePage kind="vendor" />} />
          <Route path="sertifikat" element={<CertificatesPage />} />
          <Route path="analytics" element={<Navigate to="/vendor" replace />} />
          <Route path="permintaan" element={<Navigate to="/vendor/tugas?jenis=permintaan" replace />} />
          <Route path="laporan" element={<ReportsPage />} />
          <Route path="unduhan" element={<Navigate to="/vendor/laporan" replace />} />
          <Route path="sertifikat/template/:id" element={<TemplateEditorPage />} />
        </Route>

        <Route
          path="/subcon"
          element={
            <RoleGate role="subcon">
              <AdminLayout role="subcon" />
            </RoleGate>
          }
        >
          <Route index element={<SubconTasks />} />
          <Route path="dashboard" element={<SubconDashboard />} />
          <Route path="profil" element={<PartnerProfilePage kind="subcon" />} />
          <Route path="portofolio" element={<SubconPortfolio />} />
          <Route path="portofolio/pengajuan/:id" element={<SubconRequestForm />} />
          <Route path="tiket" element={<SubmitTicketPage />} />
          <Route path="notifikasi" element={<NotificationPage />} />
          <Route path="materi/:classId" element={<ContentEditor role="subcon" />} />
          <Route path="trainer" element={<Trainers />} />
          <Route path="trainer/:id" element={<TrainerProfile />} />
          <Route path="trainer/baru/:kind" element={<TrainerForm />} />
          <Route path="trainer/:id/ubah" element={<TrainerForm />} />
          <Route path="trainer/:id/kelas/:classId" element={<TrainerClassPage />} />
          <Route path="trainer/:id/kelas/:classId/chapter/:no" element={<TrainerChapterPage />} />
          <Route path="sertifikat" element={<CertificatesPage />} />
        </Route>

        <Route
          path="/trainer"
          element={
            <RoleGate role="trainer">
              <AdminLayout role="trainer" />
            </RoleGate>
          }
        >
          <Route index element={<TrainerHome />} />
          <Route path="jadwal" element={<TeachingSchedule />} />
          <Route path="kelas/:classId" element={<TrainerClassPage />} />
          <Route path="kelas/:classId/chapter/:no" element={<TrainerChapterPage />} />
          <Route path="ulasan" element={<TrainerReviews />} />
          <Route path="profil" element={<MyTrainerProfile />} />
          <Route path="tiket" element={<SubmitTicketPage />} />
          <Route path="notifikasi" element={<NotificationPage />} />
        </Route>

        <Route
          path="/crpu"
          element={
            <RoleGate roles={['crpu', 'entitas', 'superadmin']}>
              <AdminLayout role="crpu" />
            </RoleGate>
          }
        >
          <Route index element={<AdminHome />} />
          <Route path="notifikasi" element={<NotificationPage />} />
          <Route path="tiket" element={<SubmitTicketPage />} />
          <Route path="dashboard-tiket" element={<TicketDashboard />} />
          <Route path="tanya-jawab" element={<QnaPage />} />
          <Route path="tutorial" element={<TutorialPage />} />
          <Route path="tutorial/:id" element={<TutorialEditor />} />
          <Route path="review" element={<ReviewQueue />} />
          <Route path="review/:id" element={<ReviewPage />} />
          <Route path="kursus" element={<AdminCourses />} />
          <Route path="rekomendasi" element={<Recommendations />} />
          <Route path="qubisa" element={<QubisaCatalogPage />} />
          <Route path="qubisa/draft/:id" element={<QubisaDraftPage />} />
          <Route path="kompetensi" element={<CompetencyPage />} />
          <Route path="video-singkat" element={<ShortVideoManagePage />} />
          <Route path="banner" element={<BannerManagePage />} />
          <Route path="kalender" element={<LearningCalendarPage />} />
          <Route path="penilaian" element={<GradingPage />} />
          <Route path="kursus/:id" element={<AdminCourseDetail />} />
          <Route path="buat" element={<AdminNewCourse />} />
          <Route path="buat/:id" element={<SubmissionEditor />} />
          <Route path="tugas" element={<TaskCenter />} />
          <Route path="tugas/materi/:classId" element={<ContentEditor role="admin" />} />
          {/* Permintaan Kursus dan Materi Kelas digabung ke Tugas Saya. */}
          <Route path="materi" element={<Navigate to="/crpu/tugas?tab=berjalan" replace />} />
          <Route path="materi/:classId" element={<LegacyMaterialRedirect base="/crpu" />} />
          <Route path="vendor" element={<Partners kind="vendor" />} />
          <Route path="subcon" element={<Partners kind="subcon" />} />
          <Route path="vendor/:id" element={<PartnerProfilePage kind="vendor" />} />
          <Route path="subcon/:id" element={<PartnerProfilePage kind="subcon" />} />
          <Route path="persetujuan" element={<Approvals />} />
          <Route path="permintaan" element={<Navigate to="/crpu/tugas?jenis=permintaan" replace />} />
          <Route path="usulan" element={<Navigate to="/crpu/tugas?jenis=permintaan" replace />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="tutup-buku" element={<BookClosingPage />} />
          <Route path="analytics" element={<Navigate to="/crpu" replace />} />
          <Route path="laporan" element={<ReportsPage />} />
          <Route path="unduhan" element={<Navigate to="/crpu/laporan" replace />} />
          <Route path="tanda-tangan" element={<SignatureManagementPage />} />
          <Route path="sertifikat" element={<CertificatesPage />} />
          <Route path="sertifikat/template/:id" element={<TemplateEditorPage />} />
          <Route path="trainer" element={<Trainers />} />
          <Route path="trainer/:id" element={<TrainerProfile />} />
          <Route path="trainer/baru/:kind" element={<TrainerForm />} />
          <Route path="trainer/:id/ubah" element={<TrainerForm />} />
          <Route path="trainer/:id/kelas/:classId" element={<TrainerClassPage />} />
          <Route path="trainer/:id/kelas/:classId/chapter/:no" element={<TrainerChapterPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <RoleGate role="superadmin">
              <AdminLayout role="superadmin" />
            </RoleGate>
          }
        >
          <Route index element={<AdminHome />} />
          <Route path="user-role" element={<UserRoleManagement />} />
          <Route path="sinkronisasi" element={<SapSyncPage />} />
          <Route path="integrasi-qubisa" element={<QubisaIntegrationPage />} />
          <Route path="laporan" element={<ReportsPage />} />
          <Route path="unduhan" element={<Navigate to="/admin/laporan" replace />} />
        </Route>

        <Route
          path="/belajar"
          element={
            <RoleGate roles={['peserta', 'atasan']}>
              <LearnerLayout />
            </RoleGate>
          }
        >
          <Route index element={<LearnerHome />} />
          <Route path="notifikasi" element={<NotificationPage />} />
          <Route path="jelajah" element={<Explore />} />
          <Route path="video" element={<ShortVideoPage />} />
          <Route path="tiket" element={<Container size={1440}><SubmitTicketPage /></Container>} />
          <Route path="kursus/:id" element={<CourseDetail />} />
          <Route path="kursus-saya" element={<Navigate to="/belajar/jelajah?saya=1" replace />} />
          <Route path="kelas/:enrollmentId" element={<Classroom />} />
          <Route path="pencapaian" element={<Navigate to="/belajar" replace />} />
          <Route path="perkembangan" element={<MyGrowth />} />
          <Route path="sertifikat" element={<Navigate to="/belajar/perkembangan?tab=sertifikat" replace />} />
          <Route path="usulan" element={<Navigate to="/belajar" replace />} />
          <Route path="tanda-tangan" element={<Navigate to="/belajar" replace />} />
          <Route path="akses-role" element={<MyRoleAccess />} />
        </Route>

        <Route
          path="/tim"
          element={
            <RoleGate role="atasan">
              <LearnerLayout />
            </RoleGate>
          }
        >
          <Route index element={<TeamPage />} />
          <Route path="nilai/:id" element={<Eval3FormPage />} />
          <Route path="notifikasi" element={<NotificationPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <TourHost />
    </SpotlightProvider>
  );
}
