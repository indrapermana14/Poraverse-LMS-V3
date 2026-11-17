import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showNotification } from '@mantine/notifications';
import { useSelector } from 'react-redux';
import * as api from './api';
import { USERS } from './seed';
import { scopeFor } from './rules';

// Semua data tiruan berbagi satu awalan kunci, jadi setiap perubahan cukup
// membatalkan ['db'] supaya layar lain ikut segar.
const k = (...parts) => ['db', ...parts];

// Cakupan data pengguna yang sedang aktif (dari pemilih peran).
export function useScope() {
  const role = useSelector((st) => st.session.role);
  return scopeFor(USERS[role]);
}
export function useCurrentUser() {
  const role = useSelector((st) => st.session.role);
  return USERS[role] || null;
}

export const useCourses = () => useQuery(k('courses'), () => api.getCourses());
// Katalog peserta: kelas tanpa akses publik hanya muncul untuk pegawai yang ditargetkan.
export const useLearnerCourses = () => useQuery(k('courses', 'learner'), () => api.getCourses({ learner: true }));
export const useCourse = (id) => useQuery(k('course', id), () => api.getCourse(id), { enabled: !!id });
export const useSubmissions = () => {
  const scope = useScope();
  return useQuery(k('submissions', scope.role), () => api.getSubmissions({ scope }));
};
export const useSubmission = (id) =>
  useQuery(k('submission', id), () => api.getSubmission(id), { enabled: !!id });
export const useAdminStats = () => {
  const scope = useScope();
  return useQuery(k('stats', scope.role), () => api.getAdminStats({ scope }));
};
export const useMyEnrollments = () => useQuery(k('enrollments'), () => api.getMyEnrollments());
export const useEnrollment = (id) =>
  useQuery(k('enrollment', id), () => api.getEnrollment(id), { enabled: !!id });
export const useWallets = () => useQuery(k('wallets'), () => api.getWallets());
export const useAchievements = () => useQuery(k('achievements'), () => api.getAchievements());
export const useHomeCatalog = () => useQuery(k('homeCatalog'), () => api.getHomeCatalog());
export const useCourseRequests = () => {
  const scope = useScope();
  return useQuery(k('courseRequests', scope.role), () => api.getCourseRequests({ scope }));
};
export const useApprovals = () => {
  const scope = useScope();
  return useQuery(k('approvals', scope.role), () => api.getApprovals({ scope }));
};

function useApiMutation(fn, { success, silent } = {}) {
  const qc = useQueryClient();
  return useMutation(fn, {
    onSuccess: (data, vars) => {
      qc.invalidateQueries(['db']);
      const msg = typeof success === 'function' ? success(data, vars) : success;
      if (msg) showNotification({ message: msg, color: 'teal' });
    },
    onError: (err) => {
      if (silent) return;
      showNotification({
        title: 'Tidak bisa diproses',
        message: err.userMessage || 'Terjadi kesalahan. Coba lagi.',
        color: 'red',
      });
    },
  });
}

export const useCreateSubmission = () => useApiMutation(api.createSubmission);
export const useSaveDraft = () => {
  // Simpan otomatis tidak membatalkan semua query supaya form tidak berkedip.
  const qc = useQueryClient();
  return useMutation(api.saveSubmissionDraft, {
    onSuccess: () => qc.invalidateQueries(k('submissions')),
  });
};
export const useSubmitSubmission = () => useApiMutation(api.submitSubmission);
export const useDeleteDraft = () => useApiMutation(api.deleteDraft, { success: 'Draft dihapus' });
export const useReviewDecision = () => useApiMutation(api.reviewDecision);
export const useEnroll = () => useApiMutation(api.enroll);
export const useRequestTopup = () =>
  useApiMutation(api.requestTopup, { success: 'Permintaan top up terkirim ke Admin CRPU' });
export const useSubmitPreTest = () => useApiMutation(api.submitPreTest);
export const useCompleteChapter = () => useApiMutation(api.completeChapter);
export const useSubmitPostTest = () => useApiMutation(api.submitPostTest);
export const useSubmitEvaluation = () => useApiMutation(api.submitEvaluation);
export const useDecideEnrollment = () =>
  useApiMutation(api.decideEnrollment, {
    success: (_, v) => (v.approve ? 'Pendaftaran disetujui' : 'Pendaftaran ditolak; dana dikembalikan'),
  });
export const useDecideTopup = () =>
  useApiMutation(api.decideTopup, {
    success: (_, v) => (v.approve ? 'Top up disetujui; saldo bertambah' : 'Top up ditolak'),
  });
export const useResetData = () => useApiMutation(api.resetData, { success: 'Data contoh dipulihkan' });

// ---------- Materi kelas dan trainer ----------
export const useContentClasses = () => {
  const scope = useScope();
  return useQuery(k('content', scope.role), () => api.listContentClasses({ scope }));
};
export const useContentClass = (id) =>
  useQuery(k('contentClass', id), () => api.getContentClass(id), { enabled: !!id });
export const useSaveContent = () => {
  const qc = useQueryClient();
  return useMutation(api.saveContent, {
    onSuccess: (_, v) => {
      qc.invalidateQueries(k('content'));
      qc.invalidateQueries(k('contentClass', v.classId));
    },
  });
};
export const useSubmitContent = () => useApiMutation(api.submitContent);
export const useConfirmContent = () => {
  const scope = useScope();
  return useApiMutation((classId) => api.confirmContent(classId, scope.role));
};
export const useTrainers = () => {
  const scope = useScope();
  return useQuery(k('trainers', scope.role), () => api.getTrainers({ scope }));
};
export const useAddTrainer = () => {
  const scope = useScope();
  return useApiMutation((v) => api.addTrainer({ ...v, scope }), {
    success: (t) =>
      t.status === 'PENDING'
        ? 'Trainer eksternal ditambahkan dan menunggu verifikasi Admin Corpu'
        : 'Trainer ditambahkan dan langsung bisa ditugaskan',
  });
};
export const useDecideTrainer = () =>
  useApiMutation(api.decideTrainer, {
    success: (_, v) => (v.approve ? 'Trainer diverifikasi' : 'Trainer ditolak'),
  });

// ---------- Kelola kursus, mitra, trainer (Admin Corpu) ----------
export const usePublishDirect = () => useApiMutation(api.publishDirect);
export const useAdminCourses = () => {
  const scope = useScope();
  return useQuery(k('adminCourses', scope.role), () => api.getAdminCourses({ scope }));
};
export const useAdminCourse = (id) => useQuery(k('adminCourse', id), () => api.getAdminCourse(id), { enabled: !!id });
export const useUpdateCourse = () => useApiMutation(api.updateCourse, { success: 'Perubahan kursus disimpan' });
export const useUpdateClass = () => useApiMutation(api.updateClass, { success: 'Perubahan kelas disimpan' });
export const useSetArchived = () =>
  useApiMutation(api.setArchived, {
    success: (_, v) =>
      `${v.kind === 'course' ? 'Kursus' : 'Kelas'} ${v.archived ? 'diarsipkan dan tidak tampil di katalog' : 'dipulihkan ke katalog'}`,
  });
export const usePartners = () => {
  const scope = useScope();
  return useQuery(k('partners', scope.role), () => api.getPartners({ scope }));
};
// Semua Subcon aktif (untuk pilihan di form kelas), tanpa batas cakupan pengguna.
export const useAllSubcons = () => useQuery(k('partners', 'all'), () => api.getPartners({}));
export const useSavePartner = () =>
  useApiMutation(api.savePartner, { success: (_, v) => (v.id ? 'Perubahan disimpan' : `${v.kind === 'vendor' ? 'Vendor' : 'Subcon'} ditambahkan`) });
export const useSetPartnerStatus = () =>
  useApiMutation(api.setPartnerStatus, { success: (_, v) => (v.active ? 'Diaktifkan kembali' : 'Dinonaktifkan') });
export const useUpdateTrainer = () => useApiMutation(api.updateTrainer, { success: 'Data trainer disimpan' });
export const useSetTrainerActive = () =>
  useApiMutation(api.setTrainerActive, { success: (_, v) => (v.active ? 'Trainer diaktifkan kembali' : 'Trainer dinonaktifkan') });
export const useCreateCourseRequest = () => useApiMutation(api.createCourseRequest, { success: 'Usulan kursus terkirim ke Admin Corpu' });
export const useToggleSupportRequest = () =>
  useApiMutation(api.toggleSupportRequest, { success: (on) => (on ? 'Anda mendukung usulan ini' : 'Dukungan dibatalkan') });
export const useDecideCourseRequest = () =>
  useApiMutation(api.decideCourseRequest, {
    success: (_, v) => (v.status === 'DECLINED' ? 'Usulan ditolak' : v.status === 'PLANNED' ? 'Usulan masuk rencana' : 'Usulan dibuka kembali'),
  });

// ---------- Sertifikat ----------
export const useCertTemplates = () => {
  const scope = useScope();
  return useQuery(k('certTemplates', scope.role), () => api.getCertTemplates({ scope }));
};
export const useCertTemplate = (id) => {
  const scope = useScope();
  return useQuery(k('certTemplate', id, scope.role), () => api.getCertTemplate({ id, scope }), { enabled: !!id });
};
export const useSaveCertTemplate = () => useApiMutation(api.saveCertTemplate, { success: 'Template sertifikat disimpan' });
export const useDuplicateCertTemplate = () => useApiMutation(api.duplicateCertTemplate, { success: 'Template disalin sebagai nonaktif' });
export const useSetCertTemplateStatus = () =>
  useApiMutation(api.setCertTemplateStatus, { success: (_, v) => (v.status === 'ACTIVE' ? 'Template diaktifkan' : 'Template dinonaktifkan') });
export const useDeleteCertTemplate = () => useApiMutation(api.deleteCertTemplate, { success: 'Template dihapus' });
export const useCertRecords = () => {
  const scope = useScope();
  return useQuery(k('certRecords', scope.role), () => api.getCertRecords({ scope }));
};
export const useMyCertificates = () => {
  const user = useCurrentUser();
  return useQuery(k('myCerts', user?.id), () => api.getMyCertificates({ userId: user?.id }), { enabled: !!user });
};
export const useCertRecord = (id) => useQuery(k('certRecord', id), () => api.getCertRecord({ id }), { enabled: !!id });
export const useSyncCertificates = () => useApiMutation(api.syncCertificates);
export const useIssueCertificates = () => useApiMutation(api.issueCertificates, { success: (n) => `${n} sertifikat diterbitkan` });
export const useAddExternalCertificate = () => useApiMutation(api.addExternalCertificate);
export const useVerifyExternalCertificate = () =>
  useApiMutation(api.verifyExternalCertificate, { success: (_, v) => (v.approve ? 'Sertifikat diverifikasi' : 'Sertifikat ditolak') });
export const useExpiryRecap = (opts = {}) => {
  const scope = useScope();
  return useQuery(k('expiryRecap', scope.role, opts.year, opts.month), () => api.getExpiryRecap({ scope, ...opts }));
};

// ---------- Trainer (profil) ----------
export const useTrainer = (id) => {
  const scope = useScope();
  return useQuery(k('trainer', id, scope.role), () => api.getTrainer({ id, scope }), { enabled: !!id });
};

// ---------- Assessment ----------
export const useAssessments = () => {
  const scope = useScope();
  return useQuery(k('assessments', scope.role), () => api.getAssessments({ scope }));
};
export const useAssessment = (id) => {
  const scope = useScope();
  return useQuery(k('assessment', id, scope.role), () => api.getAssessment({ id, scope }), { enabled: !!id });
};
export const useSaveAssessment = () =>
  useApiMutation(api.saveAssessment, { success: (_, v) => (v.publish ? 'Assessment diterbitkan' : 'Draft assessment disimpan') });
export const useSetAssessmentArchived = () =>
  useApiMutation(api.setAssessmentArchived, { success: (_, v) => (v.archived ? 'Assessment diarsipkan' : 'Assessment dipulihkan') });
export const useDeleteAssessment = () => useApiMutation(api.deleteAssessment, { success: 'Assessment dihapus' });
export const useDuplicateAssessment = () => useApiMutation(api.duplicateAssessment, { success: 'Assessment disalin sebagai draft' });
export const useMyAssessments = () => {
  const user = useCurrentUser();
  return useQuery(k('myAssessments', user?.role), () => api.getMyAssessments({ role: user?.role }), { enabled: !!user });
};
export const useAssessmentToFill = (id) => {
  const user = useCurrentUser();
  return useQuery(k('assessmentFill', id, user?.role), () => api.getAssessmentToFill({ id, role: user?.role }), { enabled: !!id && !!user });
};
// Simpan draft jawaban tanpa memuat ulang data lain supaya isian tidak berkedip.
export const useSaveAssessmentDraft = () => useMutation(api.saveAssessmentDraft);
export const useSubmitAssessment = () => useApiMutation(api.submitAssessment);

// ---------- Manajemen Wallet ----------
export const useLmsWallets = () => {
  const scope = useScope();
  return useQuery(k('lmsWallets', scope.role), () => api.getLmsWallets({ scope }));
};
export const useLmsWallet = (id) => useQuery(k('lmsWallet', id), () => api.getLmsWallet({ id }), { enabled: !!id });
export const useIndividualWallets = () => {
  const scope = useScope();
  return useQuery(k('individualWallets', scope.role), () => api.getIndividualWallets({ scope }));
};
export const useWalletSummary = () => {
  const scope = useScope();
  return useQuery(k('walletSummary', scope.role), () => api.walletSummary({ scope }));
};
export const useCreateLmsWallet = () => useApiMutation(api.createLmsWallet, { success: 'Wallet dibuat' });
export const useUpdateLmsWallet = () => useApiMutation(api.updateLmsWallet, { success: 'Wallet diperbarui' });
export const useTopUpLmsWallet = () => useApiMutation(api.topUpLmsWallet, { success: 'Saldo wallet ditambahkan' });
export const useSetLmsWalletStatus = () =>
  useApiMutation(api.setLmsWalletStatus, { success: (_, v) => (v.active ? 'Wallet diaktifkan' : 'Wallet dinonaktifkan') });
export const useUpdateLmsWalletAdmins = () => useApiMutation(api.updateLmsWalletAdmins, { success: 'Admin wallet diperbarui' });
export const useSetIndividualBalances = () => useApiMutation(api.setIndividualBalances, { success: (n) => `Saldo ${n} pegawai diperbarui` });

// ---------- Manajemen Tanda Tangan ----------
export const useSignatures = (opts = {}) => {
  const scope = useScope();
  return useQuery(k('signatures', scope.role, opts.activeOnly ? 'active' : 'all'), () => api.getSignatures({ scope, ...opts }));
};
export const useSaveSignature = () =>
  useApiMutation(api.saveSignature, { success: (_, v) => (v.method === 'invite' ? 'Undangan dikirim ke pemilik tanda tangan' : 'Tanda tangan disimpan') });
export const useReinviteSignature = () => useApiMutation(api.reinviteSignature, { success: 'Undangan dikirim ulang' });
export const useSetSignatureStatus = () =>
  useApiMutation(api.setSignatureStatus, { success: (_, v) => (v.active ? 'Tanda tangan diaktifkan' : 'Tanda tangan dinonaktifkan') });
export const useMySignature = () => {
  const user = useCurrentUser();
  return useQuery(k('mySignature', user?.id), () => api.getMySignature({ userId: user?.id }), { enabled: !!user });
};
export const useCompleteMySignature = () => useApiMutation(api.completeMySignature, { success: 'Tanda tangan dan PIN Anda tersimpan' });

// ---------- Learning Analytics & Download ----------
export const useLearningAnalytics = (period = {}) => {
  const scope = useScope();
  return useQuery(k('analytics', scope.role, period.from || '', period.to || ''), () => api.getLearningAnalytics({ scope, ...period }));
};
export const useClassAnalytics = (id) => {
  const scope = useScope();
  return useQuery(k('classAnalytics', id, scope.role), () => api.getClassAnalytics({ scope, id }), { enabled: !!id });
};
export const useDownloadReports = () => {
  const scope = useScope();
  return useQuery(k('downloadReports', scope.role), () => api.getDownloadReports({ scope }));
};
export const useDownloadLogs = () => {
  const scope = useScope();
  return useQuery(k('downloadLogs', scope.role), () => api.getDownloadLogs({ scope }));
};
export const useRunDownload = () => useApiMutation(api.runDownload);
export const useWalletPayments = () => {
  const scope = useScope();
  return useQuery(k('walletPayments', scope.role), () => api.getWalletPayments({ scope }));
};
export const useDecideWalletPayment = () =>
  useApiMutation(api.decideWalletPayment, {
    success: (r) => (r === 'APPROVED' ? 'Pembayaran disetujui, saldo wallet dipotong' : r === 'NEXT' ? 'Disetujui, lanjut ke approver berikutnya' : 'Pembayaran ditolak, saldo yang ditahan dilepas'),
  });
