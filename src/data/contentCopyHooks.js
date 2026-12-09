import { useQuery } from '@tanstack/react-query';
import { useApiMutation, useScope } from './hooks';
import * as api from './contentCopyApi';

// Kelas tujuan untuk "Salin ke kelas lain" di editor materi.
export const useCopyTargets = ({ classId, role, kind, enabled = true }) => {
  const scope = useScope();
  return useQuery(['db', 'copyTargets', classId, role, kind, scope.role], () => api.getCopyTargets({ classId, role, scope, kind }), { enabled: enabled && !!classId });
};
// Hasilnya daftar per kelas; pesannya ditampilkan dialog, bukan notifikasi.
export const useCopyContent = () => {
  const scope = useScope();
  return useApiMutation((v) => api.copyContentToClasses({ scope, ...v }));
};
