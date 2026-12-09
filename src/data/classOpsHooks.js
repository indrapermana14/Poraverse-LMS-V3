// Hook operasional kelas: absensi dan kelola peserta (lihat classOpsApi.js).
import { useQuery } from '@tanstack/react-query';
import { useApiMutation, useCurrentUser, useScope } from './hooks';
import * as ops from './classOpsApi';

// Awalan kunci yang sama dengan hooks.js, jadi setiap perubahan data ikut menyegarkan layar ini.
const k = (...parts) => ['db', ...parts];

export const useClassRoster = (classId) => {
  const scope = useScope();
  return useQuery(k('classRoster', classId, scope.role), () => ops.getClassRoster({ scope, classId }), { enabled: !!classId, retry: false });
};
export const useAttendance = (classId) => {
  const scope = useScope();
  return useQuery(k('attendance', classId, scope.role), () => ops.getAttendance({ scope, classId }), { enabled: !!classId, retry: false });
};

// Menyertakan cakupan dan nama pelaku supaya riwayat mencatat siapa yang mengubah.
const useAsActor = (fn, opts) => {
  const scope = useScope();
  const user = useCurrentUser();
  return useApiMutation((v) => fn({ scope, by: user?.name || null, ...v }), { refetchOnError: true, ...opts });
};

export const useAddParticipants = () =>
  useAsActor(ops.addParticipants, {
    success: (r) => `${r.added.length} peserta ${r.pending ? 'didaftarkan, menunggu persetujuan' : 'ditambahkan'}${r.skipped.length ? `, ${r.skipped.length} dilewati` : ''}`,
  });
export const useRemoveParticipant = () => useAsActor(ops.removeParticipant, { success: (r) => `${r.name} dikeluarkan dari kelas` });
// Hasil per orang ditampilkan di dialog, jadi tanpa pemberitahuan singkat.
export const useTransferParticipants = () => useAsActor(ops.transferParticipants);
export const useSaveAttendance = () => useAsActor(ops.saveAttendance, { success: (n) => `${n} tanda kehadiran disimpan` });
