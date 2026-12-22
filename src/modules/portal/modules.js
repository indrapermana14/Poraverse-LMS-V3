// Modul Portaverse untuk kartu modul dan label pemberitahuan di Beranda Portaverse.
// Hanya LMS yang ada di prototype ini (`to`). Ikonnya di art.jsx (ModuleArt).

export const MODULES = [
  { key: 'lms', code: 'LMS', name: 'Learning Management', color: '#0B5FA5', to: '/belajar' },
  { key: 'kms', code: 'KMS', name: 'Knowledge Management', color: '#0E9384' },
  { key: 'tms', code: 'TMS', name: 'Talent Management', color: '#7A5AF8' },
  { key: 'pms', code: 'PMS', name: 'Performance Management', color: '#D92D20' },
  { key: 'ims', code: 'IMS', name: 'Innovation Management', color: '#DC6803' },
  { key: 'cms', code: 'CMS', name: 'Culture Management', color: '#DD2590' },
  { key: 'em', code: 'EM', name: 'Employee Management', color: '#475467' },
];

export const moduleOf = (key) => MODULES.find((m) => m.key === key);
