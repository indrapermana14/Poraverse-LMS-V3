// Modul Portaverse untuk kartu modul dan label pemberitahuan di Beranda Portaverse.
// Hanya LMS yang ada di prototype ini (`to`).
import { IconBook2, IconBulb, IconHeartHandshake, IconSchool, IconTargetArrow, IconUserCircle, IconUsersGroup } from '@tabler/icons-react';

export const MODULES = [
  { key: 'lms', code: 'LMS', name: 'Learning Management', icon: IconSchool, color: '#0B5FA5', bg: '#EAF3FB', tint: '#9CC8EC', to: '/belajar' },
  { key: 'kms', code: 'KMS', name: 'Knowledge Management', icon: IconBook2, color: '#0E9384', bg: '#E6F6F4', tint: '#8FD8CE' },
  { key: 'tms', code: 'TMS', name: 'Talent Management', icon: IconUsersGroup, color: '#7A5AF8', bg: '#F1EEFE', tint: '#C3B5FD' },
  { key: 'pms', code: 'PMS', name: 'Performance Management', icon: IconTargetArrow, color: '#D92D20', bg: '#FEEEEC', tint: '#FDB4AA' },
  { key: 'ims', code: 'IMS', name: 'Innovation Management', icon: IconBulb, color: '#DC6803', bg: '#FEF4E6', tint: '#FECD89' },
  { key: 'cms', code: 'CMS', name: 'Culture Management', icon: IconHeartHandshake, color: '#DD2590', bg: '#FDEEF6', tint: '#F9B4DA' },
  { key: 'em', code: 'EM', name: 'Employee Management', icon: IconUserCircle, color: '#475467', bg: '#F0F2F5', tint: '#B8C0CC' },
];

export const moduleOf = (key) => MODULES.find((m) => m.key === key);
