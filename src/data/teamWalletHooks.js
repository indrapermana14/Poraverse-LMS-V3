// Hook kartu Group Wallet di Dashboard Tim Saya (baca saja).
import { useQuery } from '@tanstack/react-query';
import { useCurrentUser } from './hooks';
import { getTeamGroupWallets } from './teamWalletApi';

const k = (...parts) => ['db', ...parts];

export const useTeamGroupWallets = () => {
  const user = useCurrentUser();
  return useQuery(k('teamGroupWallets', user?.id), () => getTeamGroupWallets({ user }), { enabled: !!user });
};
