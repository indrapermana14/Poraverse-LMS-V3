// Karyawan internal yang juga menjadi akun Vendor atau Subcon tetap punya akses
// karyawannya (keputusan user 2026-12-28). Menu akun menampilkan pintu ke sisi lainnya.
import { useQuery } from '@tanstack/react-query';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setRole } from '@/app/sessionSlice';
import { loadDb } from '@/data/db';
import { useCurrentUser } from '@/data/hooks';
import { partnerAccountOff } from '@/data/rules';
import { USERS } from '@/data/seed';
import { ROLE_HOME } from './RoleSwitcher';

export function usePartnerSwitch() {
  const user = useCurrentUser();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  // Lewat query supaya menu ikut berubah begitu undangan diterima atau akun dilepas.
  const { data } = useQuery(['db', 'partnerSwitch', user?.id], () => {
    const db = loadDb();
    const me = (db.users || []).find((x) => x.id === user.id);
    const list = me?.vendorId ? db.vendors : db.subcons;
    return { me: me ? { ...me } : null, partner: (list || []).find((x) => x.id === (me?.vendorId || me?.subconId))?.name || null };
  }, { enabled: !!user });
  const u = data?.me;
  if (u?.kind !== 'INTERNAL' || !(u.vendorId || u.subconId)) return null;
  const go = (role, accountId) => () => {
    dispatch(setRole({ role, accountId }));
    navigate(ROLE_HOME[role]);
  };
  if (['vendor', 'subcon'].includes(user.role)) {
    const own = Object.values(USERS).find((x) => x.id === u.id);
    // Di luar akun contoh, prototype memakai data peserta contoh (sama seperti saat masuk).
    return { label: 'Kembali ke akses karyawan', onClick: go(own?.role || 'peserta') };
  }
  if (partnerAccountOff(u)) return null;
  const role = u.vendorId ? 'vendor' : 'subcon';
  return data.partner ? { label: `Panel ${u.vendorId ? 'Vendor' : 'Subcon'} ${data.partner}`, onClick: go(role, u.id) } : null;
}
