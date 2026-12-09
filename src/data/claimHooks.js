// Hook Klaim Learning Hour kursus eksternal (satu alur dengan sertifikat luar LMS).
import { addExternalCertificate, verifyExternalCertificate } from './certApi';
import { useApiMutation, useCurrentUser, useScope } from './hooks';

// Pegawai mengirim klaim baru, atau memperbaiki klaim yang ditolak (v.id terisi).
export const useSubmitClaim = () => {
  const user = useCurrentUser();
  return useApiMutation((v) => addExternalCertificate({ userId: user?.id, ...v }));
};

// Admin Corpu menerima atau menolak klaim.
export const useDecideClaim = () => {
  const user = useCurrentUser();
  const scope = useScope();
  return useApiMutation((v) => verifyExternalCertificate({ scope, by: user?.name || null, ...v }), {
    refetchOnError: true,
    success: (_, v) => (v.approve ? 'Klaim diterima dan Learning Hour ditambahkan' : 'Klaim ditolak. Pegawai sudah diberi tahu dan bisa memperbaikinya.'),
  });
};
