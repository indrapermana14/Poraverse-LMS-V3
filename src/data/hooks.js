import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showNotification } from '@mantine/notifications';
import { useSelector } from 'react-redux';
import * as api from './api';
import * as partnerAccounts from './partnerAccountApi';
import * as trainerAccounts from './trainerAccountApi';
import * as trainerSkills from './trainerSkillApi';
import { learner } from './learner';
import { activeUser } from './activeAccount';
import { scopeFor } from './rules';

// Semua data tiruan berbagi satu awalan kunci, jadi setiap perubahan cukup
// membatalkan ['db'] supaya layar lain ikut segar.
const k = (...parts) => ['db', ...parts];

// Cakupan data pengguna yang sedang aktif (dari pemilih peran).
export function useScope() {
  return scopeFor(useCurrentUser());
}
// Pengguna untuk satu peran; Vendor dan Subcon memakai akun yang sedang masuk.
export function useUserFor(role) {
  const accounts = useSelector((st) => st.session.accounts);
  return activeUser(role, accounts);
}
export function useCurrentUser() {
  return useUserFor(useSelector((st) => st.session.role));
}

// ---------- Bantuan: tiket, tutorial, tanya jawab ----------
export const useMyTickets = () => {
  const user = useCurrentUser();
  return useQuery(k('myTickets', user?.id), () => api.getMyTickets({ user }), { enabled: !!user });
};
export const useTickets = (enabled = true) => {
  const user = useCurrentUser();
  return useQuery(k('tickets', user?.id), () => api.getTickets({ user }), { enabled: enabled && scopeFor(user).kind === 'admin' });
};
const useAsUser = (fn, opts) => {
  const user = useCurrentUser();
  return useApiMutation((v) => fn({ user, ...v }), { refetchOnError: true, ...opts });
};
export const useCreateTicket = () => useAsUser(api.createTicket, { success: (no) => `Tiket ${no} terkirim` });
export const useReplyMyTicket = () => useAsUser(api.replyMyTicket, { success: 'Balasan terkirim' });
export const useVerifyTicket = () => useAsUser(api.verifyTicket, { success: 'Terima kasih, tiket terverifikasi' });
export const useReopenTicket = () => useAsUser(api.reopenTicket, { success: 'Tiket dibuka kembali' });
export const useAnswerTicket = () => useAsUser(api.answerTicket, { success: (_, v) => (v.internal ? 'Catatan internal tersimpan' : 'Balasan terkirim ke pelapor') });
export const useMoveTicket = () => useAsUser(api.moveTicket, { success: 'Status tiket diperbarui' });
export const usePatchTicket = () => useAsUser(api.patchTicket, { success: 'Data tiket tersimpan' });
export const useSaveTicketSla = () => useAsUser(api.saveTicketSla, { success: 'SLA tersimpan' });
export const useHelpAdmin = () => useQuery(k('helpAdmin'), api.getHelpAdmin);
export const useSaveTutorial = () => useAsUser(api.saveTutorial, { success: (r, v) => (v.publish ? 'Tutorial terbit' : v.silent ? null : 'Draf tersimpan') });
export const useTutorialState = () => useAsUser(api.setTutorialState, { success: (m) => m });
export const useSaveFaq = () => useAsUser(api.saveFaq, { success: (_, v) => (v.publish ? 'Tanya jawab terbit' : 'Draf tersimpan') });
export const useFaqState = () => useAsUser(api.setFaqState, { success: (m) => m });
export const useMoveHelp = () => useAsUser(api.moveHelp);

// ---------- Portofolio Subcon ----------
export const useSubconPortfolio = (subconId) => {
  const scope = useScope();
  return useQuery(k('subconPortfolio', subconId || scope.subconId, scope.role), () => api.getSubconPortfolio({ scope, subconId }), { enabled: !!(subconId || scope.subconId), retry: false });
};
const useScoped = (fn, opts) => {
  const scope = useScope();
  return useUserMutation((v) => fn({ scope, ...v }), opts);
};
export const useSaveSubconRequest = () => useScoped(api.saveSubconRequest, { success: (_, v) => (v.submit ? 'Pengajuan dikirim ke Vendor' : v.silent ? null : 'Draft tersimpan') });
export const useDeleteSubconRequest = () => useScoped(api.deleteSubconRequest, { success: 'Draft dihapus' });
export const useCancelProposal = () => useScoped(api.cancelProposal, { success: 'Pengajuan dibatalkan' });

// ---------- Perjalanan dinas ----------
export const useTeamTravel = () => {
  const user = useCurrentUser();
  return useQuery(k('travelTeam', user?.id), () => api.getTeamTravel({ userId: user?.id }), { enabled: !!user });
};
export const useDecideTravel = () => {
  const user = useCurrentUser();
  return useApiMutation((v) => api.decideTravel({ userId: user?.id, ...v }), { refetchOnError: true, success: (n, v) => `${n} perjalanan dinas ${v.approve ? 'diizinkan' : 'ditolak'}` });
};
export const useTeamMembers = () => {
  const user = useCurrentUser();
  return useQuery(
    k('teamMembers', user?.id),
    async () => {
      const list = await api.getTeamMembers({ userId: user?.id });
      // LH, sertifikat, dan kategori kursus memakai perhitungan yang sama dengan Pengembangan Saya.
      return Promise.all(
        list.map(async (m) => {
          const [ach, certs, categories] = await Promise.all([api.getAchievements(m.id), api.getMyCertificates({ userId: m.id }), api.getCourseCategories({ userId: m.id, courseIds: m.courses.map((c) => c.courseId) })]);
          return { ...m, courses: m.courses.map((c) => ({ ...c, category: categories[c.courseId] || 'none' })), lhSeconds: ach.totalSeconds, certificates: certs.filter((c) => !c.verification || c.verification === 'VERIFIED').length };
        }),
      );
    },
    { enabled: !!user },
  );
};
export const useClassTravel = (id) => {
  const scope = useScope();
  return useQuery(k('travelClass', id, scope.role), () => api.getClassTravel({ scope, id }), { enabled: !!id });
};
export const useIssueLetters = () => useUserMutation(api.issueLetters, { success: (n) => `${n} surat perjalanan dinas terbit` });
export const useSubmitLetters = () => useUserMutation(api.submitLetters, { success: (n) => `${n} surat diajukan ke Admin Corpu` });
export const useReturnLetters = () => useUserMutation(api.returnLetters, { success: 'Surat dikembalikan ke Vendor' });
export const useFixCity = () => useUserMutation(api.fixCity, { success: (c) => `Kota kantor menjadi ${c}` });
export const useSaveTravelBA = () => useUserMutation(api.saveTravelBA, { success: (n) => `Berita acara ${n} tersimpan` });
export const useTravelBA = (id) => {
  const user = useCurrentUser();
  return useQuery(k('travelBA', id, user?.id), () => api.getTravelBA({ user, id }), { enabled: !!id && !!user, retry: false });
};
export const useSaveTrip = () => useUserMutation(api.saveTrip, { success: (n) => `Transportasi dan hotel ${n} peserta disimpan` });
export const useSendTravel = () => useUserMutation(api.sendTravel, { success: (n) => `${n} peserta masuk antrean Pelindo Travel` });
export const useLetter = (id) => {
  const user = useCurrentUser();
  return useQuery(k('travelLetter', id, user?.id), () => api.getLetter({ user, id }), { enabled: !!id && !!user, retry: false });
};

// ---------- Evaluasi Level 3 ----------
export const useTeamEval3 = () => {
  const user = useCurrentUser();
  return useQuery(k('eval3Team', user?.id), () => api.getTeamEval3({ userId: user?.id }), { enabled: !!user });
};
export const useEval3Form = (id) => {
  const user = useCurrentUser();
  return useQuery(k('eval3Form', id, user?.id), () => api.getEval3Form({ userId: user?.id, id }), { enabled: !!id && !!user, refetchOnWindowFocus: false, retry: false });
};
// Draft tidak memuat ulang data lain supaya isian tidak berkedip.
export const useSaveEval3Draft = () => useMutation(api.saveEval3);
export const useSubmitEval3 = () => useApiMutation(api.saveEval3, { success: 'Penilaian terkirim' });
export const useCourseEval3 = (id) => {
  const scope = useScope();
  return useQuery(k('eval3Course', id, scope.role), () => api.getCourseEval3({ scope, id }), { enabled: !!id });
};
export const useClassEval3 = (id) => {
  const scope = useScope();
  return useQuery(k('eval3Class', id, scope.role), () => api.getClassEval3({ scope, id }), { enabled: !!id });
};
export const useTrainerClassEval3 = (trainerId, classId) => {
  const scope = useScope();
  return useQuery(k('eval3TrainerClass', trainerId, classId, scope.role), () => api.getTrainerClassEval3({ scope, trainerId, classId }), { enabled: !!(trainerId && classId), retry: false });
};
export const useMyEval3 = () => useQuery(k('eval3Mine'), () => api.getMyEval3({ userId: learner().id }));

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
// Pendaftaran milik satu user, termasuk user di luar portal peserta (mis. Admin Corpu).
export const useUserEnrollments = (userId) => useQuery(k('enrollments', userId), () => api.getMyEnrollments(userId), { enabled: !!userId });
export const useEnrollment = (id) =>
  useQuery(k('enrollment', id), () => api.getEnrollment(id), { enabled: !!id });
export const useWallets = () => useQuery(k('wallets'), () => api.getWallets());
export const useAchievements = () => useQuery(k('achievements'), () => api.getAchievements());
export const useCuration = () => {
  const scope = useScope();
  return useQuery(k('curation', scope.role), () => api.getCuration({ scope }));
};
export const useCurationPreview = (target, enabled) => {
  const scope = useScope();
  return useQuery(k('curationPreview', scope.role, JSON.stringify(target)), () => api.previewCuration({ scope, ...target }), { enabled, keepPreviousData: true });
};
export const useHomeCatalog = () => useQuery(k('homeCatalog'), () => api.getHomeCatalog());
// ---------- Manajemen Kompetensi ----------
export const useCompetencyAdmin = () => {
  const scope = useScope();
  return useQuery(k('competencyAdmin', scope.role), () => api.getCompetencyAdmin({ scope }));
};
export const useCompetencyOptions = () => useQuery(k('competencyOptions'), () => api.getCompetencyOptions());
const useAsScope = (fn, opts) => {
  const scope = useScope();
  return useApiMutation((v) => fn({ scope, ...v }), opts);
};
export const useSaveCompetency = () => useAsScope(api.saveCompetency, { success: (_, v) => (v.item.id ? 'Kompetensi disimpan' : 'Kompetensi ditambahkan') });
export const useImportCompetencies = () => useAsScope(api.importCompetencies, { success: (r) => `Unggahan disimpan: ${r.added} kompetensi ditambahkan, ${r.updated} diperbarui` });
export const useArchiveCompetency = () => useAsScope(api.setCompetencyArchived, { success: (_, v) => (v.archived ? 'Kompetensi diarsipkan' : 'Kompetensi dipulihkan') });
export const useSetFunctionCompetencies = () => useAsScope(api.setFunctionCompetencies, { success: (n) => (n ? 'Pemetaan fungsi jabatan disimpan' : 'Tidak ada perubahan') });
// ---------- Video singkat ----------
// Selama ada video yang "sedang diproses", daftar dimuat ulang supaya statusnya berganti sendiri.
const whileProcessing = (rows) => ((rows || []).some((r) => r.state === 'PROCESSING') ? 2000 : false);
export const useShortVideoFeed = () => {
  const user = useCurrentUser();
  return useQuery(k('shortVideoFeed', user?.id), () => api.getShortVideoFeed({ user }), { enabled: !!user, refetchInterval: (data) => whileProcessing(data?.mine) });
};
export const useShortVideoAdmin = () => {
  const scope = useScope();
  return useQuery(k('shortVideoAdmin', scope.role), () => api.getShortVideoAdmin({ scope }), { refetchInterval: (data) => whileProcessing(data?.rows) });
};
const useAsActor = (fn, opts) => {
  const user = useCurrentUser();
  const scope = useScope();
  return useApiMutation((v) => fn({ user, scope, ...v }), opts);
};
export const useSaveShortVideo = () => useAsActor(api.saveShortVideo, { success: (r) => (r === 'PENDING' ? 'Video dikirim, menunggu persetujuan Admin Corpu' : r === 'PUBLISHED' ? 'Video diterbitkan' : 'Video disimpan') });
export const useDecideShortVideo = () => useAsActor(api.decideShortVideo, { success: (r) => (r === 'PUBLISHED' ? 'Video disetujui' : 'Video ditolak, pengirim diberi tahu') });
export const useSetShortVideoActive = () => useAsActor(api.setShortVideoActive, { success: (_, v) => (v.active ? 'Video diaktifkan lagi' : 'Video dinonaktifkan') });
export const usePinShortVideo = () => useAsActor(api.pinShortVideo, { success: (_, v) => (v.pinned ? 'Video disematkan di depan' : 'Sematan dilepas') });
// Banner Beranda Portaverse.
export const usePortalBanners = () => {
  const user = useCurrentUser();
  return useQuery(k('portalBanners', user?.id), () => api.getPortalBanners({ user }), { enabled: !!user });
};
export const useBannerAdmin = () => {
  const scope = useScope();
  return useQuery(k('bannerAdmin', scope.role), () => api.getBannerAdmin({ scope }));
};
export const useSaveBanner = () => useAsActor(api.saveBanner, { success: (r) => ({ PUBLISHED: 'Banner diterbitkan', SAVED: 'Perubahan banner disimpan' }[r] || 'Banner disimpan sebagai draft') });
export const useSetBannerActive = () => useAsActor(api.setBannerActive, { success: (_, v) => (v.active ? 'Banner diaktifkan lagi' : 'Banner dinonaktifkan') });
export const useMoveBanner = () => useAsActor(api.moveBanner, { silent: false });
// Dashboard LMS: filter ikut kunci query supaya hasil per kombinasi filter tersimpan.
export const useDashboard = (filters) => {
  const scope = useScope();
  return useQuery(k('dashboard', scope.role, JSON.stringify(filters)), () => api.getDashboard({ scope, filters }), { keepPreviousData: true });
};
export const useCourseRequests = () => {
  const scope = useScope();
  return useQuery(k('courseRequests', scope.role), () => api.getCourseRequests({ scope }));
};
export const useApprovals = () => {
  const scope = useScope();
  return useQuery(k('approvals', scope.role), () => api.getApprovals({ scope }));
};

// refetchOnError: muat ulang data bila ditolak (layar mungkin sudah usang). Tidak untuk form yang isiannya diambil dari data.
export function useApiMutation(fn, { success, silent, refetchOnError } = {}) {
  const qc = useQueryClient();
  return useMutation(fn, {
    onSuccess: (data, vars) => {
      qc.invalidateQueries(['db']);
      const msg = typeof success === 'function' ? success(data, vars) : success;
      if (msg) showNotification({ message: msg, color: 'teal' });
    },
    onError: (err) => {
      if (refetchOnError) qc.invalidateQueries(['db']);
      if (silent) return;
      showNotification({
        title: 'Tidak bisa diproses',
        message: err.userMessage || 'Terjadi kesalahan. Coba lagi.',
        color: 'red',
      });
    },
  });
}

// Menyertakan nama pengguna (by) supaya riwayat mencatat siapa pelakunya.
function useUserMutation(fn, opts) {
  const user = useCurrentUser();
  return useApiMutation((v) => fn({ ...v, by: user?.name || null }), opts);
}
export const useCreateSubmission = () => useUserMutation(api.createSubmission);
export const useSaveDraft = () => {
  // Simpan otomatis tidak membatalkan semua query supaya form tidak berkedip.
  const qc = useQueryClient();
  return useMutation(api.saveSubmissionDraft, {
    onSuccess: () => qc.invalidateQueries(k('submissions')),
  });
};
export const useSubmitSubmission = () => useApiMutation(api.submitSubmission);
export const useDeleteDraft = () => useApiMutation(api.deleteDraft, { success: 'Draft dihapus' });
export const useNotifications = () => {
  const user = useCurrentUser();
  return useQuery(k('notifications', user?.id), () => api.getNotifications({ user }));
};
export const useUpdateNotifications = () => {
  const user = useCurrentUser();
  return useApiMutation((v) => api.updateNotifications({ user, ...v }));
};
export const useExitSubmission = () =>
  useApiMutation(api.exitSubmission, {
    success: (_, v) => ({ withdraw: 'Pengajuan ditarik kembali menjadi draft', cancel: 'Pengajuan dibatalkan', return: 'Permintaan ditolak. Admin yang mengajukan sudah diberi tahu.' })[v.action],
  });
export const useReviewDecision = () => useUserMutation(api.reviewDecision);
export const useEnroll = () => useApiMutation(api.enroll, { refetchOnError: true });
export const useRequestTopup = () =>
  useApiMutation(api.requestTopup, { success: (t) => `Permintaan top up terkirim ke ${t.approval?.label || 'Admin Corpu'}` });
export const useSubmitPreTest = () => useApiMutation(api.submitPreTest);
export const useCompleteChapter = () => useApiMutation(api.completeChapter);
export const useSubmitPostTest = () => useApiMutation(api.submitPostTest);
export const useSubmitEvaluation = () => useApiMutation(api.submitEvaluation);
export const useDecideEnrollment = () =>
  useScoped(api.decideEnrollment, {
    success: (r, v) => (r === 'NEXT' ? 'Tahap 1 disetujui, diteruskan ke Admin Corpu' : v.approve ? 'Pendaftaran disetujui' : 'Pendaftaran ditolak. Peserta sudah diberi tahu beserta alasannya.'),
  });
export const useDecideTopup = () =>
  useApiMutation(api.decideTopup, {
    refetchOnError: true,
    success: (r) => ({ NEXT: 'Disetujui, diteruskan ke Admin Corpu Pusat', APPROVED: 'Top up disetujui; saldo bertambah' }[r] || 'Top up ditolak. Pegawai sudah diberi tahu beserta alasannya.'),
  });
// Tim Saya → Top up wallet: DH/GH atau atasan memutuskan tahap pertama top up Individual Wallet.
export const useTeamTopups = () => {
  const user = useCurrentUser();
  return useQuery(k('teamTopups', user?.id), () => api.getTeamTopups({ userId: user?.id }), { enabled: !!user });
};
export const useDecideTeamTopup = () => {
  const user = useCurrentUser();
  return useApiMutation((v) => api.decideTopup({ userId: user?.id, ...v }), {
    refetchOnError: true,
    success: (r) => ({ NEXT: 'Disetujui, diteruskan ke Admin Corpu Pusat', APPROVED: 'Top up disetujui; saldo bertambah' }[r] || 'Top up ditolak. Bawahan Anda sudah diberi tahu beserta alasannya.'),
  });
};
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
export const useTrainers = (manage = false) => {
  const scope = useScope();
  return useQuery(k('trainers', scope.role, manage ? 'manage' : 'pick'), () => api.getTrainers({ scope, manage }));
};
export const useAddTrainer = () => {
  const scope = useScope();
  return useApiMutation((v) => api.addTrainer({ ...v, scope }), { success: 'Trainer ditambahkan dan langsung bisa ditugaskan' });
};
export const useRemindParticipant = () => useScoped(api.remindParticipant, { success: 'Notifikasi terkirim ke peserta' });
export const useTrainerClass = (trainerId, classId) => {
  const scope = useScope();
  return useQuery(k('trainerClass', trainerId, classId, scope.role), () => api.getTrainerClass({ scope, trainerId, classId }), { enabled: !!(trainerId && classId), retry: false });
};
export const useDecideTrainer = () =>
  useApiMutation(api.decideTrainer, {
    success: (_, v) => (v.approve ? 'Trainer diverifikasi' : 'Trainer ditolak'),
  });

// ---------- Kelola kursus, mitra, trainer (Admin Corpu) ----------
export const usePublishDirect = () => useUserMutation(api.publishDirect);
export const useAdminCourses = () => {
  const scope = useScope();
  return useQuery(k('adminCourses', scope.role), () => api.getAdminCourses({ scope }));
};
// Cakupan entitas ikut dikirim: Admin Corpu Entitas hanya kursus entitasnya dan turunannya.
export const useAdminCourse = (id) => {
  const scope = useScope();
  return useQuery(k('adminCourse', id, scope.role), () => api.getAdminCourse(id, scope), { enabled: !!id });
};
export const useUpdateCourse = () => useScoped(api.updateCourse, { success: 'Perubahan kursus disimpan' });
export const useUpdateClass = () => useScoped(api.updateClass, { success: 'Perubahan kelas disimpan' });
export const useSetArchived = () =>
  useScoped(api.setArchived, {
    success: (_, v) =>
      `${v.kind === 'course' ? 'Kursus' : 'Kelas'} ${v.archived ? 'diarsipkan dan tidak tampil di katalog' : 'dipulihkan ke katalog'}`,
  });
export const useSetFrozen = () =>
  useScoped(api.setFrozen, {
    success: (_, v) => `${v.kind === 'course' ? 'Kursus' : 'Kelas'} ${v.frozen ? 'di-freeze: tidak tampil di katalog, datanya bisa diubah' : 'diaktifkan kembali dan tampil di katalog'}`,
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
  useApiMutation(api.setPartnerStatus, {
    success: (st, v) => `Status ${v.kind === 'vendor' ? 'Vendor' : 'Subcon'} diubah menjadi ${{ ACTIVE: 'Aktif', FREEZE: 'Freeze', INACTIVE: 'Nonaktif' }[st]}`,
  });
// Status akses Vendor untuk akun Vendor atau Subcon yang sedang login.
export const useVendorAccess = () => {
  const scope = useScope();
  return useQuery(k('vendorAccess', scope.role, scope.vendorId || scope.subconId), () => api.getMyVendorAccess({ scope }), {
    enabled: scope.kind === 'vendor' || scope.kind === 'subcon',
  });
};
export const useUpdateTrainer = () => {
  const scope = useScope();
  return useApiMutation((v) => api.updateTrainer({ ...v, scope }), { success: 'Data trainer disimpan' });
};
export const useSetTrainerActive = () => {
  const scope = useScope();
  return useApiMutation((v) => api.setTrainerActive({ ...v, scope }), { success: (_, v) => (v.active ? 'Trainer diaktifkan kembali' : 'Trainer dinonaktifkan') });
};
export const useCreateCourseRequest = () => useApiMutation(api.createCourseRequest, { success: 'Permintaan kursus terkirim ke Vendor' });
export const useSendDraftAsRequest = () => useApiMutation(api.sendDraftAsRequest);
export const useReopenRequest = () => useUserMutation(api.reopenRequestAsDraft);
export const useCancelCourseRequest = () => useApiMutation(api.cancelCourseRequest, { success: 'Permintaan dibatalkan' });
export const useRespondCourseRequest = () =>
  useUserMutation(api.respondCourseRequest, { success: (_, v) => (v.accept ? 'Permintaan diterima. Draft pengajuan sudah dibuat.' : 'Permintaan ditolak. Admin yang mengajukan sudah diberi tahu.') });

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
export const useVerifyCertificate = (number) => useQuery(k('certVerify', number), () => api.verifyCertificate({ number }), { enabled: !!number });
export const useSyncCertificates = () => useApiMutation(api.syncCertificates);
export const useIssueCertificates = () => useApiMutation(api.issueCertificates, { success: (n) => `${n} sertifikat diterbitkan` });
export const useAddExternalCertificate = () => useApiMutation(api.addExternalCertificate);
// self = unggah untuk diri sendiri (peserta, atau Admin di "Sertifikat saya").
export const useUploadTargets = (enabled = true, self = false) => {
  const scope = useScope();
  const user = useCurrentUser();
  const sc = self ? { kind: 'peserta' } : scope;
  return useQuery(k('uploadTargets', scope.role, user?.id, self), () => api.getUploadTargets({ scope: sc, userId: user?.id }), { enabled: enabled && !!user });
};
export const useCertPeople = (enabled = true) => {
  const scope = useScope();
  return useQuery(k('certPeople', scope.role), () => api.getCertPeople({ scope }), { enabled });
};
export const useUploadCompetencyCertificate = () => useApiMutation(api.uploadCompetencyCertificate, { success: 'Sertifikat disimpan' });
export const useVerifyExternalCertificate = () =>
  useUserMutation(api.verifyExternalCertificate, { success: (_, v) => (v.approve ? (v.keahlian ? 'Sertifikat disetujui' : 'Sertifikat disetujui dan LH ditambahkan') : 'Sertifikat ditolak. Pegawai sudah diberi tahu.') });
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
export const useAdjustLmsWalletBalance = () =>
  useApiMutation(api.adjustLmsWalletBalance, { success: (_, v) => ({ ADD: 'Saldo wallet ditambahkan', REDUCE: 'Saldo wallet dikurangi', TRANSFER: 'Saldo dipindahkan' })[v.mode] });
export const useWalletBudget = () => {
  const scope = useScope();
  return useQuery(k('walletBudget', scope.role), () => api.getWalletBudget({ scope }));
};
export const useSaveWalletBudget = () =>
  useApiMutation(api.saveWalletBudget, { success: (r) => `Anggaran ${r.year} diterapkan` });
export const useWalletAudit = () => {
  const scope = useScope();
  return useQuery(k('walletAudit', scope.role), () => api.getWalletAudit({ scope }));
};
export const useWalletYearBalances = (year) => {
  const scope = useScope();
  return useQuery(k('walletYearBalances', scope.role, year), () => api.getWalletYearBalances({ scope, year }), { enabled: !!year });
};
export const useWalletAnalytics = () => {
  const scope = useScope();
  return useQuery(k('walletAnalytics', scope.role), () => api.getWalletAnalytics({ scope }));
};
export const useSetLmsWalletStatus = () =>
  useApiMutation(api.setLmsWalletStatus, { success: (_, v) => (v.active ? 'Wallet diaktifkan' : 'Wallet dinonaktifkan') });
export const useSetIndividualBalances = () => useApiMutation(api.setIndividualBalances, { success: (n) => `Saldo ${n} pegawai diperbarui` });
// Jadwal tutup buku: tanggal tahun berjalan dan histori per tahun.
export const useBookClosing = () => {
  const scope = useScope();
  return useQuery(k('bookClosing', scope.role), () => api.getBookClosing({ scope }));
};
export const useSaveBookClosing = () => useUserMutation(api.saveBookClosing, { success: (y) => `Jadwal tutup buku ${y} tersimpan` });
export const useIwPolicy = () => useQuery(k('iwPolicy'), () => api.getIwPolicy());
export const useSetIwInitialBalance = () => useApiMutation(api.setIwInitialBalance, { success: 'Nominal per orang diperbarui untuk semua pegawai' });
export const useSimulateIwRollover = () => useApiMutation(api.simulateIwRollover, { success: (y) => `Pergantian tahun disimulasikan: periode ${y} dimulai` });

// ---------- Penandatangan sertifikat ----------
export const useSignatures = (opts = {}) => {
  const scope = useScope();
  return useQuery(k('signatures', scope.role, opts.activeOnly ? 'active' : 'all'), () => api.getSignatures({ scope, ...opts }));
};
export const useSaveSignature = () => useApiMutation(api.saveSignature, { success: 'Penandatangan disimpan' });
export const useSetSignatureStatus = () =>
  useApiMutation(api.setSignatureStatus, { success: (_, v) => (v.active ? 'Penandatangan diaktifkan' : 'Penandatangan dinonaktifkan') });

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
    success: (r) => (r === 'APPROVED' ? 'Pembayaran disetujui dan saldo dipotong' : r === 'NEXT' ? 'Disetujui, lanjut ke approver berikutnya' : 'Pembayaran ditolak, saldo yang ditahan dilepas'),
  });

// ---------- User & Role Management (Superadmin) ----------
export const useAccessMatrix = () => useQuery(k('access'), () => api.getAccessMatrix());
// Hak akses persona yang sedang aktif (gabungan Master Role-nya). Selama dimuat,
// menu dianggap boleh supaya tidak berkedip.
export function usePermissions(persona) {
  const { data } = useAccessMatrix();
  const perms = data?.perms?.[persona];
  // Superadmin bisa melakukan semua hal di LMS.
  return (feature, action = 'view') => persona === 'superadmin' || !feature || !perms || (perms[feature] || []).includes(action);
}
export const useUserRoleData = () => useQuery(k('userRole'), () => api.getUserRoleData());
export const useSaveMasterRole = () => useApiMutation(api.saveMasterRole, { success: (_, v) => (v.role.id ? 'Role disimpan' : 'Role ditambahkan') });
export const useAssignRoles = () => useApiMutation(api.assignRoles, { success: 'Role user disimpan' });
export const useSetUserArchived = () => useApiMutation(api.setUserArchived, { success: (_, v) => (v.archived ? 'User diarsipkan' : 'User dipulihkan') });
// Akun Vendor dan Subcon (beberapa akun per mitra).
export const usePartnerAccounts = (kind, id) => {
  const scope = useScope();
  return useQuery(k('partnerAccounts', kind, id, scope.role, scope.userId), () => partnerAccounts.getPartnerAccounts({ scope, kind, id }), { enabled: !!id, retry: false });
};
export const usePartnerOptions = () => useQuery(k('partnerOptions'), partnerAccounts.getPartnerOptions);
const useAccountMutation = (fn, success) => {
  const scope = useScope();
  return useApiMutation((v) => fn({ scope, ...v }), { success, refetchOnError: true });
};
export const useInvitePartnerAccount = () => useAccountMutation(partnerAccounts.invitePartnerAccount, (_, v) => `Undangan dikirim ke ${v.email}`);
export const useAcceptPartnerInvitation = () => {
  const user = useCurrentUser();
  return useApiMutation((v) => partnerAccounts.acceptPartnerInvitation({ userId: user?.id, ...v }), { refetchOnError: true, success: (r) => `Anda sekarang akun ${r.org}.${r.internal ? ` Buka lewat menu akun: Panel ${partnerAccounts.PARTNER_LABEL[r.kind]}.` : ''}` });
};
// Daftar user untuk PIC dan undangan akun mitra.
export const usePeople = ({ kind, q, partner }) => {
  const scope = useScope();
  return useQuery(k('people', kind, q, partner?.kind, partner?.id, scope.role, scope.userId), () => partnerAccounts.getPeople({ scope, kind, q, partner }), { keepPreviousData: true });
};
export const useResendPartnerInvitation = () => useAccountMutation(partnerAccounts.resendPartnerInvitation, 'Undangan dikirim ulang');
export const useCancelPartnerInvitation = () => useAccountMutation(partnerAccounts.cancelPartnerInvitation, 'Undangan dibatalkan');
export const useSetPartnerAccountRole = () => useAccountMutation(partnerAccounts.setPartnerAccountRole, (role) => (role === 'PIC' ? 'Akun menjadi PIC utama' : 'Akun menjadi Anggota'));
export const useSetPartnerAccountActive = () => useAccountMutation(partnerAccounts.setPartnerAccountActive, (active) => (active ? 'Akun diaktifkan kembali' : 'Akun dinonaktifkan'));
export const useLinkPartnerAccount = () => useAccountMutation(partnerAccounts.linkPartnerAccount, 'Akun terhubung dan bisa dipakai masuk');
// Akun trainer eksternal dan Panel Trainer.
export const useTrainerAccount = (trainerId) => {
  const scope = useScope();
  return useQuery(k('trainerAccount', trainerId, scope.role), () => trainerAccounts.getTrainerAccount({ scope, trainerId }), { enabled: !!trainerId, retry: false });
};
export const useInviteTrainer = () => useAccountMutation(trainerAccounts.inviteTrainer, (email) => `Undangan dikirim ke ${email}`);
export const useResendTrainerInvitation = () => useAccountMutation(trainerAccounts.resendTrainerInvitation, (email) => `Undangan dikirim ulang ke ${email}`);
export const useCancelTrainerInvitation = () => useAccountMutation(trainerAccounts.cancelTrainerInvitation, 'Undangan dibatalkan');
export const useMyReviews = () => {
  const scope = useScope();
  return useQuery(k('trainerReviews', scope.trainerId), () => trainerAccounts.getMyReviews({ scope }), { enabled: !!scope.trainerId });
};
export const useMyTeachingAnalytics = () => {
  const scope = useScope();
  return useQuery(k('trainerAnalytics', scope.trainerId), () => trainerAccounts.getMyTeachingAnalytics({ scope }), { enabled: !!scope.trainerId });
};
export const useUpdateMyTrainerProfile = () => {
  const scope = useScope();
  return useApiMutation((v) => trainerAccounts.updateMyTrainerProfile({ scope, ...v }), { success: 'Profil disimpan' });
};
// Perubahan keahlian oleh trainer, diputuskan Admin Corpu Pusat (trainerSkillApi.js).
export const useRequestSkillChange = () => useAccountMutation(trainerSkills.requestSkillChange, 'Perubahan keahlian dikirim ke Admin Corpu Pusat');
export const useCancelSkillChange = () => useAccountMutation(trainerSkills.cancelSkillChange, 'Pengajuan dibatalkan');
export const useDecideSkillChange = () => useAccountMutation(trainerSkills.decideSkillChange, (ok) => (ok ? 'Perubahan keahlian disetujui. Trainer sudah diberi tahu.' : 'Perubahan keahlian ditolak. Trainer sudah diberi tahu beserta alasannya.'));
export const useSkillRequests = () => {
  const scope = useScope();
  return useQuery(k('skillRequests', scope.role), () => trainerSkills.getSkillRequests({ scope }));
};
export const useInviteUser = () => useApiMutation(api.inviteUser, { success: 'Undangan dikirim' });
export const useResendInvitation = () => useApiMutation(api.resendInvitation, { success: 'Undangan dikirim ulang' });
export const useDecideSignup = () => useApiMutation(api.decideSignup, { success: (_, v) => (v.approve ? 'Pendaftaran disetujui, email aktivasi dikirim' : 'Pendaftaran ditolak') });
export const useDecideRoleRequest = () =>
  useApiMutation(api.decideRoleRequest, { success: (r) => (r === 'APPROVED' ? 'Permintaan disetujui, role ditambahkan' : r === 'NEXT' ? 'Disetujui, lanjut ke Superadmin' : 'Permintaan ditolak') });
export const useTeamRoleRequests = () => {
  const user = useCurrentUser();
  return useQuery(k('teamRoleRequests', user?.id), () => api.getTeamRoleRequests({ userId: user?.id }), { enabled: !!user });
};
export const useDecideTeamRoleRequest = () => {
  const user = useCurrentUser();
  return useApiMutation((v) => api.decideRoleRequest({ scope: { role: user?.role }, userId: user?.id, ...v }), { refetchOnError: true, success: (r) => (r === 'NEXT' ? 'Disetujui, diteruskan ke Superadmin' : 'Permintaan ditolak') });
};
// Tim Saya → Pendaftaran kelas: atasan memutuskan tahap pertama pendaftaran kelas Entitas Wallet.
export const useTeamEnrollments = () => {
  const user = useCurrentUser();
  return useQuery(k('teamEnrollments', user?.id), () => api.getTeamEnrollments({ userId: user?.id }), { enabled: !!user });
};
export const useDecideTeamEnrollment = () => {
  const user = useCurrentUser();
  return useApiMutation((v) => api.decideEnrollment({ userId: user?.id, by: user?.name, ...v }), {
    refetchOnError: true,
    success: (r, v) => (r === 'NEXT' ? 'Disetujui, diteruskan ke Admin Corpu entitas' : v.approve ? 'Pendaftaran disetujui' : 'Pendaftaran ditolak. Bawahan Anda sudah diberi tahu beserta alasannya.'),
  });
};
export const useMyRoleAccess = (userId) => useQuery(k('myRoleAccess', userId), () => api.getMyRoleAccess({ userId }), { enabled: !!userId });
export const useRequestRole = () => useApiMutation(api.requestRole, { success: 'Permintaan role dikirim ke atasan' });
export const useSapSync = () => useQuery(k('sapSync'), () => api.getSapSyncOverview());
export const useGrowthProfile = () => useQuery(k('growth'), () => api.getGrowthProfile());
export const useSaveInterests = () => useApiMutation(api.saveInterests, { success: (_, v) => (v.skipped ? null : 'Minat disimpan. Rekomendasi di beranda sudah disesuaikan.') });

// Dashboard laporan (Fase 3).
export const useReportDashboard = () => {
  const scope = useScope();
  return useQuery(k('reports', scope.role), () => api.getReportDashboard({ scope }));
};

// ---------- Master contact person Vendor ----------
export const useVendorContacts = () => {
  const scope = useScope();
  return useQuery(k('vendorContacts', scope.vendorId), () => api.getVendorContacts({ scope }), { enabled: scope.kind === 'vendor' });
};
export const useSaveVendorContact = () => useScoped(api.saveVendorContact, { success: (_, v) => (v.id ? 'Contact person diperbarui' : 'Contact person ditambahkan') });
export const useDeleteVendorContact = () => useScoped(api.deleteVendorContact, { success: 'Contact person dihapus' });

// ---------- Atur Rekomendasi ----------
export const useSaveCurationItem = () => useApiMutation(api.saveCurationItem, { success: 'Daftar rekomendasi disimpan' });
export const useRemoveCurationItem = () => useApiMutation(api.removeCurationItem, { success: 'Kursus dihapus dari daftar' });
export const useMoveCurationItem = () => useApiMutation(api.moveCurationItem);
