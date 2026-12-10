// Hook integrasi Qubisa. Kunci berawalan ['db'] supaya ikut segar bersama data lain.
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { showNotification } from '@mantine/notifications';
import * as q from './qubisaApi';
import { getQubisaAnalytics } from './qubisaAnalytics';
import { useCurrentUser, useScope } from './hooks';

const k = (...parts) => ['db', 'qubisa', ...parts];

function useQubisaMutation(fn, success, { quietError = false } = {}) {
  const qc = useQueryClient();
  const user = useCurrentUser();
  const scope = useScope();
  return useMutation((v) => fn({ scope, by: user?.name || null, ...v }), {
    onSuccess: (data, vars) => {
      qc.invalidateQueries(['db']);
      const msg = typeof success === 'function' ? success(data, vars) : success;
      if (msg) showNotification({ message: msg, color: 'teal' });
    },
    onError: (err) => {
      qc.invalidateQueries(['db']);
      if (!quietError) showNotification({ title: 'Tidak bisa diproses', message: err.userMessage || 'Terjadi kesalahan. Coba lagi.', color: 'red' });
    },
  });
}

export const useQubisaCatalog = () => {
  const scope = useScope();
  return useQuery(k('catalog', scope.role, scope.vendorId || scope.entityId || null), () => q.getQubisaCatalog({ scope }));
};
export const useQubisaAnalytics = (enabled = true) => {
  const scope = useScope();
  return useQuery(k('analytics', scope.role, scope.vendorId || scope.entityId || null), () => getQubisaAnalytics({ scope }), { enabled });
};
export const useQubisaDraft = (id) => {
  const scope = useScope();
  return useQuery(k('draft', id, scope.role), () => q.getQubisaDraft({ scope, id }), { enabled: !!id, retry: false });
};
export const useQubisaReviews = () => {
  const scope = useScope();
  return useQuery(k('reviews', scope.role, scope.entityId || null), () => q.getQubisaReviews({ scope }), { enabled: scope.kind === 'admin' });
};
export const useQubisaCourse = (courseId, enabled = true) => {
  const scope = useScope();
  return useQuery(k('course', courseId, scope.role), () => q.getQubisaCourse({ scope, courseId }), { enabled: !!courseId && enabled, retry: false });
};
export const useQubisaIntegration = () => useQuery(k('integration'), q.getQubisaIntegration);

export const useRefreshQubisa = () => useQubisaMutation(q.refreshQubisaCatalog, 'Katalog Qubisa diperbarui');
export const useStartQubisaDraft = () => useQubisaMutation(q.startQubisaDraft);
export const useSaveQubisaDraft = () => useQubisaMutation(q.saveQubisaDraft, null, { quietError: true });
export const useDeleteQubisaDraft = () => useQubisaMutation(q.deleteQubisaDraft, 'Draft dihapus');
export const usePublishQubisaDraft = () => useQubisaMutation(q.publishQubisaDraft, 'Kursus Qubisa terbit dan tampil di katalog peserta');
export const useSubmitQubisaDraft = () => useQubisaMutation(q.submitQubisaDraft, 'Terkirim ke Admin Corpu untuk direview');
export const useReviewQubisaDraft = () =>
  useQubisaMutation(q.reviewQubisaDraft, (_, v) => ({ publish: 'Disetujui dan terbit', revise: 'Catatan revisi terkirim ke Vendor', reject: 'Ditolak, Vendor sudah diberi tahu' })[v.action]);
export const useApplyQubisaChanges = () => useQubisaMutation(q.applyQubisaChanges, (n) => `${n} perubahan dari Qubisa diterapkan`);
export const useUpdateQubisaClass = () => useQubisaMutation(q.updateQubisaClass, (sched) => (sched ? 'Kelas diubah. Peserta terdaftar diberi tahu jadwal baru.' : 'Kelas diubah'));
export const useUploadQubisaCertificate = () => useQubisaMutation(q.uploadQubisaCertificate, 'Sertifikat tersimpan dan learning hour tercatat');
export const useSimulateQubisaResult = () => useQubisaMutation(q.simulateQubisaResult);
export const useSaveQubisaConnection = () => useQubisaMutation(q.saveQubisaConnection, 'Pengaturan tersimpan. Tes koneksi untuk memastikan.');
export const useTestQubisaConnection = () => useQubisaMutation(q.testQubisaConnection, 'Qubisa tersambung');
export const useRetryQubisaLog = () => useQubisaMutation(q.retryQubisaLog, 'Berhasil dikirim ulang');
export const useSimulateQubisaChange = () => useQubisaMutation(q.simulateQubisaChange, (title, v) => (v.kind === 'hapus' ? `Simulasi: "${title}" dihapus di Qubisa` : `Simulasi: "${title}" berubah di Qubisa`));
