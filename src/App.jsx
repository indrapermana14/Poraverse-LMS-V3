import { useEffect, useMemo } from 'react';
import { SpotlightProvider } from '@mantine/spotlight';
import { IconBook2, IconFileDescription, IconSearch } from '@tabler/icons-react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { setRole } from '@/app/sessionSlice';
import AdminLayout from '@/layouts/AdminLayout';
import LearnerLayout from '@/layouts/LearnerLayout';
import { ADMIN_NAV, LEARNER_NAV } from '@/layouts/navConfig';
import { useCourses, useSubmissions } from '@/data/hooks';
import { STATUS } from '@/data/rules';
import Landing from '@/modules/Landing';
import VendorHome from '@/modules/vendor/pages/VendorHome';
import SubmissionList from '@/modules/vendor/pages/SubmissionList';
import SubmissionEditor from '@/modules/vendor/pages/SubmissionEditor';
import SubmissionDetail from '@/modules/vendor/pages/SubmissionDetail';
import NewCourseStart from '@/modules/vendor/pages/NewCourseStart';
import NewClassStart from '@/modules/vendor/pages/NewClassStart';
import VendorCourses from '@/modules/vendor/pages/VendorCourses';
import CrpuHome from '@/modules/crpu/pages/CrpuHome';
import ReviewQueue from '@/modules/crpu/pages/ReviewQueue';
import ReviewPage from '@/modules/crpu/pages/ReviewPage';
import AdminCourses from '@/modules/crpu/pages/AdminCourses';
import AdminCourseDetail from '@/modules/crpu/pages/AdminCourseDetail';
import AdminNewCourse from '@/modules/crpu/pages/AdminNewCourse';
import Partners from '@/modules/partners/Partners';
import Approvals from '@/modules/crpu/pages/Approvals';
import LearnerHome from '@/modules/learner/pages/LearnerHome';
import Explore from '@/modules/learner/pages/Explore';
import CourseRequestsPage from '@/modules/learner/pages/CourseRequestsPage';
import CourseRequests from '@/modules/crpu/pages/CourseRequests';
import { CertificatesPage, LearnerCertificatesPage } from '@/modules/certificate/CertificatesPage';
import TemplateEditorPage from '@/modules/certificate/TemplateEditorPage';
import WalletPage from '@/modules/wallet/WalletPage';
import AnalyticsPage from '@/modules/analytics/AnalyticsPage';
import DownloadPage from '@/modules/downloads/DownloadPage';
import { MySignaturePage, SignatureManagementPage } from '@/modules/signature/SignaturePages';
import TrainerProfile from '@/modules/trainer/pages/TrainerProfile';
import AssessmentList from '@/modules/assessment/AssessmentList';
import AssessmentBuilder from '@/modules/assessment/AssessmentBuilder';
import AssessmentResult from '@/modules/assessment/AssessmentResult';
import { FillAssessment, MyAssessments } from '@/modules/assessment/RespondentPages';
import CourseDetail from '@/modules/learner/pages/CourseDetail';
import MyCourses from '@/modules/learner/pages/MyCourses';
import Classroom from '@/modules/learner/pages/Classroom';
import Achievements from '@/modules/learner/pages/Achievements';
import SubconTasks from '@/modules/subcon/pages/SubconTasks';
import ContentEditor from '@/modules/content/ContentEditor';
import ContentReviewList from '@/modules/vendor/pages/ContentReviewList';
import Trainers from '@/modules/trainer/pages/Trainers';
import TrainerDirectory from '@/modules/trainer/pages/TrainerDirectory';

// Menyelaraskan peran dengan area yang dibuka lewat URL langsung.
function RoleGate({ role, roles, children }) {
  const current = useSelector((s) => s.session.role);
  const dispatch = useDispatch();
  const allowed = roles || [role];
  useEffect(() => {
    if (!allowed.includes(current)) dispatch(setRole(allowed[0]));
  }, [current, allowed, dispatch]);
  return children;
}

function useSpotlightActions(role) {
  const navigate = useNavigate();
  const courses = useCourses();
  const subs = useSubmissions();
  const admin = role === 'crpu' || role === 'entitas';

  return useMemo(() => {
    const actions = [];
    if (role === 'vendor' || admin || role === 'subcon') {
      ADMIN_NAV[role].forEach((item) => {
        const entries = item.children ? item.children.map((c) => ({ ...c, description: item.label })) : [item];
        entries.forEach((e) =>
          actions.push({ title: e.label, description: e.description, group: 'Menu', onTrigger: () => navigate(e.to) }),
        );
      });
      (role === 'subcon' ? [] : subs.data || []).forEach((s) => {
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
      LEARNER_NAV.forEach((item) =>
        actions.push({ title: item.label, group: 'Menu', onTrigger: () => navigate(item.to) }),
      );
    }
    (courses.data || []).forEach((c) =>
      actions.push({
        title: c.title,
        description: `${c.category} · ${c.level}`,
        group: 'Kursus',
        icon: <IconBook2 size={18} />,
        onTrigger: () => navigate(role === 'peserta' ? `/belajar/kursus/${c.id}` : admin ? `/crpu/kursus/${c.id}` : `/vendor/kursus`),
      }),
    );
    return actions;
  }, [role, admin, courses.data, subs.data, navigate]);
}

export default function App() {
  const role = useSelector((s) => s.session.role);
  const { pathname } = useLocation();
  const areaRole = pathname.startsWith('/vendor')
    ? 'vendor'
    : pathname.startsWith('/subcon')
      ? 'subcon'
      : pathname.startsWith('/crpu')
      ? 'crpu'
      : pathname.startsWith('/belajar')
        ? 'peserta'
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
        <Route path="/" element={<Landing />} />

        <Route
          path="/vendor"
          element={
            <RoleGate role="vendor">
              <AdminLayout role="vendor" />
            </RoleGate>
          }
        >
          <Route index element={<VendorHome />} />
          <Route path="pengajuan" element={<SubmissionList />} />
          <Route path="pengajuan/:id" element={<SubmissionDetail />} />
          <Route path="pengajuan/:id/ubah" element={<SubmissionEditor />} />
          <Route path="kursus" element={<VendorCourses />} />
          <Route path="ajukan/kursus" element={<NewCourseStart />} />
          <Route path="ajukan/kelas" element={<NewClassStart />} />
          <Route path="review-materi" element={<ContentReviewList />} />
          <Route path="review-materi/:classId" element={<ContentEditor role="vendor" />} />
          <Route path="trainer" element={<Trainers role="vendor" />} />
          <Route path="trainer/:id" element={<TrainerProfile />} />
          <Route path="subcon" element={<Partners kind="subcon" mode="vendor" />} />
          <Route path="sertifikat" element={<CertificatesPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="unduhan" element={<DownloadPage />} />
          <Route path="sertifikat/template/:id" element={<TemplateEditorPage />} />
          <Route path="asesmen" element={<MyAssessments />} />
          <Route path="asesmen/:id" element={<FillAssessment />} />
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
          <Route path="materi/:classId" element={<ContentEditor role="subcon" />} />
          <Route path="trainer" element={<Trainers role="subcon" />} />
          <Route path="trainer/:id" element={<TrainerProfile />} />
          <Route path="sertifikat" element={<CertificatesPage />} />
          <Route path="asesmen" element={<MyAssessments />} />
          <Route path="asesmen/:id" element={<FillAssessment />} />
        </Route>

        <Route
          path="/crpu"
          element={
            <RoleGate roles={['crpu', 'entitas']}>
              <AdminLayout role="crpu" />
            </RoleGate>
          }
        >
          <Route index element={<CrpuHome />} />
          <Route path="review" element={<ReviewQueue />} />
          <Route path="review/:id" element={<ReviewPage />} />
          <Route path="kursus" element={<AdminCourses />} />
          <Route path="kursus/:id" element={<AdminCourseDetail />} />
          <Route path="buat" element={<AdminNewCourse />} />
          <Route path="buat/:id" element={<SubmissionEditor />} />
          <Route path="materi" element={<ContentReviewList role="admin" />} />
          <Route path="materi/:classId" element={<ContentEditor role="admin" />} />
          <Route path="vendor" element={<Partners kind="vendor" />} />
          <Route path="subcon" element={<Partners kind="subcon" />} />
          <Route path="persetujuan" element={<Approvals />} />
          <Route path="usulan" element={<CourseRequests />} />
          <Route path="wallet" element={<WalletPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="unduhan" element={<DownloadPage />} />
          <Route path="tanda-tangan" element={<SignatureManagementPage />} />
          <Route path="assessment" element={<AssessmentList />} />
          <Route path="assessment/baru" element={<AssessmentBuilder />} />
          <Route path="assessment/:id" element={<AssessmentResult />} />
          <Route path="assessment/:id/ubah" element={<AssessmentBuilder />} />
          <Route path="sertifikat" element={<CertificatesPage />} />
          <Route path="sertifikat/template/:id" element={<TemplateEditorPage />} />
          <Route path="trainer" element={<TrainerDirectory />} />
          <Route path="trainer/:id" element={<TrainerProfile />} />
        </Route>

        <Route
          path="/belajar"
          element={
            <RoleGate role="peserta">
              <LearnerLayout />
            </RoleGate>
          }
        >
          <Route index element={<LearnerHome />} />
          <Route path="jelajah" element={<Explore />} />
          <Route path="kursus/:id" element={<CourseDetail />} />
          <Route path="kursus-saya" element={<MyCourses />} />
          <Route path="kelas/:enrollmentId" element={<Classroom />} />
          <Route path="pencapaian" element={<Achievements />} />
          <Route path="sertifikat" element={<LearnerCertificatesPage />} />
          <Route path="usulan" element={<CourseRequestsPage />} />
          <Route path="tanda-tangan" element={<MySignaturePage />} />
          <Route path="asesmen" element={<MyAssessments />} />
          <Route path="asesmen/:id" element={<FillAssessment />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </SpotlightProvider>
  );
}
