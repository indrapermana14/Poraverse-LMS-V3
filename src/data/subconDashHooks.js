// Hook Dashboard Subcon. Kunci berawalan ['db'] supaya ikut segar setiap ada perubahan data.
import { useQuery } from '@tanstack/react-query';
import { useScope } from './hooks';
import { getSubconDashboard } from './subconDashApi';

const k = (...parts) => ['db', ...parts];

// filters: { year, monthFrom, monthTo }
export const useSubconDashboard = (filters) => {
  const scope = useScope();
  return useQuery(k('subconDashboard', scope.subconId, filters.year, filters.monthFrom, filters.monthTo), () => getSubconDashboard({ scope, ...filters }), {
    enabled: scope.kind === 'subcon',
    keepPreviousData: true,
    retry: false,
  });
};
