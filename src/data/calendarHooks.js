// Hook Kalender Pembelajaran dan pengaturan pengingat. Kunci query berawalan
// ['db'] supaya ikut segar setiap ada perubahan data (lihat hooks.js).
import { useQuery } from '@tanstack/react-query';
import { getLearningCalendar } from './calendarApi';
import { useApiMutation, useCurrentUser, useScope } from './hooks';
import { getReminderSettings, saveReminderSettings } from './reminderSettings';

const k = (...parts) => ['db', ...parts];

export const useLearningCalendar = () => {
  const scope = useScope();
  return useQuery(k('learningCalendar', scope.role, scope.vendorId || scope.entityId), () => getLearningCalendar({ scope }), { enabled: scope.kind === 'admin' || scope.kind === 'vendor' });
};
export const useReminderSettings = (enabled = true) => {
  const scope = useScope();
  return useQuery(k('reminderSettings', scope.role), () => getReminderSettings({ scope }), { enabled });
};
export const useSaveReminderSettings = () => {
  const scope = useScope();
  const user = useCurrentUser();
  return useApiMutation((v) => saveReminderSettings({ scope, user, ...v }), { success: 'Pengaturan pengingat tersimpan' });
};
