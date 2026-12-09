// Hook penilaian essay dan unggah file. Dipisah dari hooks.js; kuncinya tetap
// berawalan ['db'] supaya ikut segar setiap ada perubahan data.
import { useQuery } from '@tanstack/react-query';
import * as api from './gradingApi';
import { useApiMutation, useCurrentUser, useScope } from './hooks';

const k = (...parts) => ['db', ...parts];

export const useGradingQueue = () => {
  const scope = useScope();
  return useQuery(k('gradingQueue', scope.role), () => api.getGradingQueue({ scope }), { enabled: ['vendor', 'admin'].includes(scope.kind), retry: false });
};
export const useGradingDetail = (id) => {
  const scope = useScope();
  return useQuery(k('gradingDetail', id, scope.role), () => api.getGradingDetail({ scope, id }), { enabled: !!id, retry: false });
};
export const useGradeSubmission = () => {
  const scope = useScope();
  const user = useCurrentUser();
  return useApiMutation((v) => api.gradeSubmission({ scope, user, ...v }), { refetchOnError: true, success: (r) => (r.changed ? `Nilai diubah menjadi ${r.score}` : `Nilai ${r.score} tersimpan dan dikirim ke peserta`) });
};
// Hasil tes peserta (lembar terakhir pre-test dan post-test) untuk ruang belajar.
export const useMyTestResults = (enrollmentId) =>
  useQuery(k('myTestResults', enrollmentId), () => api.getMyTestResults({ enrollmentId }), { enabled: !!enrollmentId });
