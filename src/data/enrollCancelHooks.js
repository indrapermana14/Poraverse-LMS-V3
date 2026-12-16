// Hook pembatalan dan penolakan kursus oleh peserta (lihat enrollCancelApi.js).
import { useQuery } from '@tanstack/react-query';
import { useApiMutation, useCurrentUser, useScope } from './hooks';
import { rupiah } from './format';
import * as api from './enrollCancelApi';

// Awalan kunci yang sama dengan hooks.js, jadi setiap perubahan data ikut menyegarkan layar ini.
const k = (...parts) => ['db', ...parts];

export const useCancelMyEnrollment = () =>
  useApiMutation(api.cancelMyEnrollment, { refetchOnError: true, success: (r) => `Pendaftaran dibatalkan${r.refund ? `. Saldo ${rupiah(r.refund)} dikembalikan ke Individual Wallet.` : '.'}` });
export const useRequestDecline = () => useApiMutation(api.requestDecline, { refetchOnError: true, success: 'Pengajuan penolakan terkirim ke Admin Corpu' });

export const useDeclineRequests = () => {
  const scope = useScope();
  return useQuery(k('declineRequests', scope.role), () => api.getDeclineRequests({ scope }));
};
export const useDecideDecline = () => {
  const scope = useScope();
  const user = useCurrentUser();
  return useApiMutation((v) => api.decideDecline({ scope, by: user?.name || null, ...v }), {
    refetchOnError: true,
    success: (r) => (r.approved ? `Penolakan disetujui${r.refund ? `, saldo ${rupiah(r.refund)} dikembalikan` : ''}. Peserta sudah diberi tahu.` : 'Penolakan tidak disetujui. Peserta sudah diberi tahu beserta alasannya.'),
  });
};
