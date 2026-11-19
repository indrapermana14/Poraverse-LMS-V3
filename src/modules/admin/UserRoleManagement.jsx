// User & Role Management (Superadmin). Tiga tab seperti aplikasi Portaverse
// yang berjalan: Dashboard User & Role, Role Management, User Management.
import { useSearchParams } from 'react-router-dom';
import { useUserRoleData } from '@/data/hooks';
import { PageHeader, PageLoader, SegmentTabs } from '@/components/ui';
import DashboardTab from './userRole/DashboardTab';
import RoleTab from './userRole/RoleTab';
import UserTab from './userRole/UserTab';

export default function UserRoleManagement() {
  const { data, isLoading } = useUserRoleData();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'dashboard';
  if (isLoading) return <PageLoader />;
  const roleBadge = data.requests.filter((r) => r.status === 'WAITING').length;
  const userBadge = data.signups.filter((s) => s.approval === 'WAITING').length;

  return (
    <>
      <PageHeader title="User & Role Management" subtitle="Kelola user dan role dengan terpusat, aman, dan efisien" />
      <SegmentTabs
        value={tab}
        onChange={(v) => setParams({ tab: v }, { replace: true })}
        items={[
          { value: 'dashboard', label: 'Dashboard User & Role' },
          { value: 'role', label: 'Role Management', count: roleBadge },
          { value: 'user', label: 'User Management', count: userBadge },
        ]}
      />
      <div style={{ marginTop: 20 }}>
        {tab === 'dashboard' && <DashboardTab data={data} />}
        {tab === 'role' && <RoleTab data={data} />}
        {tab === 'user' && <UserTab data={data} />}
      </div>
    </>
  );
}
