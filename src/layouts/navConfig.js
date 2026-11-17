import {
  IconBook2,
  IconBulb,
  IconCertificate,
  IconClipboardList,
  IconChecklist,
  IconFilePlus,
  IconHome,
  IconInbox,
  IconLayoutDashboard,
  IconListDetails,
  IconSchool,
  IconUserCheck,
  IconListCheck as IconTasks,
  IconFileCheck,
  IconUsersGroup,
  IconBuildingStore,
  IconUsers,
  IconWallet,
  IconChartBar,
  IconDownload,
  IconSignature,
} from '@tabler/icons-react';

// Menu sidebar per peran. Item dengan `children` menjadi grup yang bisa dibuka.
export const ADMIN_NAV = {
  vendor: [
    {
      label: 'Beranda',
      description: 'Ringkasan pengajuan Anda',
      icon: IconLayoutDashboard,
      to: '/vendor',
      exact: true,
    },
    {
      label: 'Pengajuan Saya',
      description: 'Status dan tindak lanjut',
      icon: IconListDetails,
      to: '/vendor/pengajuan',
    },
    {
      label: 'Kursus Saya',
      description: 'Kursus yang sudah terbit',
      icon: IconBook2,
      to: '/vendor/kursus',
    },
    {
      label: 'Ajukan Baru',
      description: 'Kursus atau kelas baru',
      icon: IconFilePlus,
      children: [
        { label: 'Kursus baru', to: '/vendor/ajukan/kursus' },
        { label: 'Kelas di kursus terbit', to: '/vendor/ajukan/kelas' },
      ],
    },
    {
      label: 'Review Materi',
      description: 'Materi kelas dari Subcon',
      icon: IconFileCheck,
      to: '/vendor/review-materi',
      badgeKey: 'contentReview',
    },
    {
      label: 'Subcon Saya',
      description: 'Subcon di bawah Vendor Anda',
      icon: IconUsers,
      to: '/vendor/subcon',
    },
    {
      label: 'Trainer',
      description: 'Pengajar internal dan eksternal',
      icon: IconUsersGroup,
      to: '/vendor/trainer',
    },
    {
      label: 'Sertifikat',
      description: 'Sertifikat peserta dan template',
      icon: IconCertificate,
      to: '/vendor/sertifikat',
    },
    {
      label: 'Asesmen',
      description: 'Survei yang ditugaskan ke Anda',
      icon: IconClipboardList,
      to: '/vendor/asesmen',
    },
    {
      label: 'Learning Analytics',
      description: 'Kinerja kursus dan kelas Anda',
      icon: IconChartBar,
      to: '/vendor/analytics',
    },
    {
      label: 'Unduhan',
      description: 'Unduh data kursus dan peserta',
      icon: IconDownload,
      to: '/vendor/unduhan',
    },
  ],
  subcon: [
    {
      label: 'Tugas Saya',
      description: 'Kelas yang perlu disusun materinya',
      icon: IconTasks,
      to: '/subcon',
      exact: true,
    },
    {
      label: 'Trainer',
      description: 'Pengajar internal dan eksternal',
      icon: IconUsersGroup,
      to: '/subcon/trainer',
    },
    {
      label: 'Sertifikat',
      description: 'Sertifikat peserta kelas Anda',
      icon: IconCertificate,
      to: '/subcon/sertifikat',
    },
    {
      label: 'Asesmen',
      description: 'Survei yang ditugaskan ke Anda',
      icon: IconClipboardList,
      to: '/subcon/asesmen',
    },
  ],
  crpu: [
    {
      label: 'Beranda',
      description: 'Ringkasan pekerjaan Anda',
      icon: IconLayoutDashboard,
      to: '/crpu',
      exact: true,
    },
    {
      label: 'Antrean Review',
      description: 'Pengajuan menunggu keputusan',
      icon: IconInbox,
      to: '/crpu/review',
      badgeKey: 'review',
    },
    {
      label: 'Kursus dan Kelas',
      description: 'Buat, ubah, arsipkan, materi',
      icon: IconSchool,
      children: [
        { label: 'Semua Kursus', to: '/crpu/kursus' },
        { label: 'Buat Kursus', to: '/crpu/buat' },
        { label: 'Materi Kelas', to: '/crpu/materi' },
      ],
    },
    {
      label: 'Mitra',
      description: 'Vendor dan Subcon',
      icon: IconBuildingStore,
      children: [
        { label: 'Vendor', to: '/crpu/vendor' },
        { label: 'Subcon', to: '/crpu/subcon' },
      ],
    },
    {
      label: 'Trainer',
      description: 'Jam mengajar dan rating',
      icon: IconUsersGroup,
      to: '/crpu/trainer',
    },
    {
      label: 'Sertifikat',
      description: 'Terbit, template, sinkronisasi',
      icon: IconCertificate,
      to: '/crpu/sertifikat',
    },
    {
      label: 'Assessment',
      description: 'Survei, asesmen, dan hasilnya',
      icon: IconClipboardList,
      to: '/crpu/assessment',
    },
    {
      label: 'Wallet',
      description: 'Corporate, Group, Individual',
      icon: IconWallet,
      to: '/crpu/wallet',
    },
    {
      label: 'Tanda Tangan',
      description: 'Penandatangan sertifikat',
      icon: IconSignature,
      to: '/crpu/tanda-tangan',
    },
    {
      label: 'Learning Analytics',
      description: 'Kinerja pembelajaran',
      icon: IconChartBar,
      to: '/crpu/analytics',
    },
    {
      label: 'Unduhan',
      description: 'Download Management',
      icon: IconDownload,
      to: '/crpu/unduhan',
    },
    {
      label: 'Persetujuan',
      description: 'Peserta, top up, trainer',
      icon: IconUserCheck,
      to: '/crpu/persetujuan',
      badgeKey: 'approvals',
    },
    {
      label: 'Usulan Kursus',
      description: 'Kebutuhan belajar dari peserta',
      icon: IconBulb,
      to: '/crpu/usulan',
      badgeKey: 'requests',
    },
  ],
};

// Admin Corpu Entitas memakai menu yang sama; cakupan datanya yang berbeda.
ADMIN_NAV.entitas = ADMIN_NAV.crpu;

export const ADMIN_FOOTER_LINK = {
  label: 'Portal Peserta',
  description: 'Lihat tampilan peserta',
  icon: IconHome,
};

export const LEARNER_NAV = [
  { label: 'Beranda', to: '/belajar', exact: true },
  { label: 'Jelajah', to: '/belajar/jelajah' },
  { label: 'Kursus Saya', to: '/belajar/kursus-saya' },
  { label: 'Sertifikat', to: '/belajar/sertifikat' },
  { label: 'Asesmen', to: '/belajar/asesmen' },
  { label: 'Usulan', to: '/belajar/usulan' },
  { label: 'Pencapaian', to: '/belajar/pencapaian' },
];

export const PORTAVERSE_APPS = [
  { name: 'Portaverse Learning', description: 'Kursus, kelas, dan sertifikat', icon: IconCertificate, active: true },
  { name: 'Portaverse Performance', description: 'Kelola dan monitor kinerja individu', icon: IconChecklist },
  { name: 'Portaverse Knowledge', description: 'Media bersosialisasi antar sesama portizen', icon: IconBook2 },
  { name: 'Portaverse Talent', description: 'Kelola rencana karir Anda', icon: IconUserCheck },
];
