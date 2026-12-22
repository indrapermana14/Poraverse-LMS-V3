import {
  IconBook2,
  IconCertificate,
  IconChecklist,
  IconFilePlus,
  IconBriefcase,
  IconHelpCircle,
  IconHome,
  IconInbox,
  IconListDetails,
  IconSchool,
  IconUserCheck,
  IconListCheck as IconTasks,
  IconUsersGroup,
  IconBuildingStore,
  IconUsers,
  IconWallet,
  IconChartBar,
  IconDownload,
  IconSignature,
  IconShieldLock,
  IconRefresh,
  IconTrendingUp,
  IconVideo,
  IconTargetArrow,
  IconCalendarEvent,
  IconClipboardCheck,
  IconId,
  IconLayoutDashboard,
  IconPlugConnected,
  IconWorldShare,
  IconSpeakerphone,
  IconMessageCircle,
} from '@tabler/icons-react';

// Menu sidebar per peran. Item dengan `children` menjadi grup yang bisa dibuka.
export const ADMIN_NAV = {
  vendor: [
    {
      label: 'Dashboard',
      description: 'Ringkasan kursus dan kelas Anda',
      icon: IconChartBar,
      to: '/vendor',
      exact: true,
    },
    {
      label: 'Tugas Saya',
      description: 'Permintaan kursus dan materi',
      icon: IconTasks,
      to: '/vendor/tugas',
      badgeKey: 'vendorTasks',
    },
    {
      label: 'Pengajuan Saya',
      description: 'Status dan tindak lanjut',
      icon: IconListDetails,
      to: '/vendor/pengajuan',
      perm: 'course.submission',
    },
    {
      label: 'Kursus Saya',
      description: 'Kursus yang sudah terbit',
      icon: IconBook2,
      to: '/vendor/kursus',
      perm: 'course.manage',
    },
    {
      label: 'Penilaian Tes',
      description: 'Jawaban essay dan unggah file',
      icon: IconClipboardCheck,
      to: '/vendor/penilaian',
      perm: 'grading',
    },
    {
      label: 'Kalender',
      description: 'Jadwal kelas dan tenggat',
      icon: IconCalendarEvent,
      to: '/vendor/kalender',
      perm: 'calendar',
    },
    {
      label: 'Ajukan Kursus Baru',
      perm: 'course.submission',
      description: 'Kelas baru diajukan dari Kursus Saya',
      icon: IconFilePlus,
      to: '/vendor/ajukan/kursus',
    },
    {
      label: 'Katalog Qubisa',
      description: 'Kursus Qubisa untuk diterbitkan',
      icon: IconWorldShare,
      to: '/vendor/qubisa',
      perm: 'qubisa',
    },
    {
      label: 'Video Singkat',
      description: 'Video Anda di Beranda peserta',
      icon: IconVideo,
      to: '/vendor/video-singkat',
      perm: 'shortvideo',
    },
    {
      label: 'Profil Vendor',
      description: 'Profil, galeri, dan hasil evaluasi',
      icon: IconId,
      to: '/vendor/profil',
      perm: 'partner.profile',
    },
    {
      label: 'Subcon Saya',
      description: 'Subcon di bawah Vendor Anda',
      icon: IconUsers,
      to: '/vendor/subcon',
      perm: 'partner.subcon',
    },
    {
      label: 'Trainer',
      description: 'Pengajar internal dan eksternal',
      icon: IconUsersGroup,
      to: '/vendor/trainer',
      perm: 'trainer',
    },
    {
      label: 'Sertifikat',
      description: 'Sertifikat peserta dan template',
      icon: IconCertificate,
      to: '/vendor/sertifikat',
      perm: 'certificate',
    },
    {
      label: 'Laporan',
      description: 'Pegawai, sertifikasi, rekap entitas',
      icon: IconDownload,
      to: '/vendor/laporan',
      perm: 'download',
    },
  ],
  subcon: [
    {
      label: 'Tugas Saya',
      description: 'Kelas yang perlu disusun materinya',
      icon: IconTasks,
      to: '/subcon',
      exact: true,
      perm: 'content.material',
    },
    {
      label: 'Dashboard',
      description: 'Pemasukan dan kursus diajukan',
      icon: IconLayoutDashboard,
      to: '/subcon/dashboard',
      perm: 'partner.dashboard',
    },
    {
      label: 'Portofolio',
      description: 'Kursus, kelas portofolio, dan usulan',
      icon: IconBriefcase,
      to: '/subcon/portofolio',
      perm: 'content.material',
    },
    {
      label: 'Trainer',
      description: 'Pengajar internal dan eksternal',
      icon: IconUsersGroup,
      to: '/subcon/trainer',
      perm: 'trainer',
    },
    {
      label: 'Profil Subcon',
      description: 'Profil, galeri, dan hasil evaluasi',
      icon: IconId,
      to: '/subcon/profil',
      perm: 'partner.profile',
    },
    {
      label: 'Sertifikat',
      description: 'Sertifikat peserta kelas Anda',
      icon: IconCertificate,
      to: '/subcon/sertifikat',
      perm: 'certificate',
    },
  ],
  // Panel Trainer (catatan user 2026-12-22): hanya data trainer yang masuk.
  trainer: [
    { label: 'Dashboard', description: 'Jam mengajar, kelas, dan nilai', icon: IconLayoutDashboard, to: '/trainer', exact: true },
    { label: 'Jadwal Mengajar', description: 'Kelas, materi, dan peserta Anda', icon: IconCalendarEvent, to: '/trainer/jadwal', perm: 'teach.class' },
    { label: 'Ulasan Peserta', description: 'Nilai dan komentar tanpa nama', icon: IconMessageCircle, to: '/trainer/ulasan', perm: 'teach.review' },
    { label: 'Profil Saya', description: 'Data diri dan keahlian', icon: IconId, to: '/trainer/profil', perm: 'teach.profile' },
  ],
  crpu: [
    {
      label: 'Dashboard',
      description: 'Ringkasan seluruh pembelajaran',
      icon: IconChartBar,
      to: '/crpu',
      exact: true,
    },
    {
      label: 'Tugas Saya',
      description: 'Permintaan kursus dan materi kelas',
      icon: IconTasks,
      to: '/crpu/tugas',
      badgeKey: 'adminTasks',
    },
    {
      label: 'Antrean Review',
      description: 'Pengajuan menunggu keputusan',
      icon: IconInbox,
      to: '/crpu/review',
      perm: 'course.review',
      badgeKey: 'review',
    },
    {
      label: 'Kursus dan Kelas',
      perm: 'course.manage',
      description: 'Buat, ubah, arsipkan',
      icon: IconSchool,
      children: [
        { label: 'Semua Kursus', to: '/crpu/kursus' },
        { label: 'Buat Kursus', to: '/crpu/buat' },
        { label: 'Katalog Qubisa', to: '/crpu/qubisa', perm: 'qubisa' },
        { label: 'Atur Rekomendasi', to: '/crpu/rekomendasi' },
        { label: 'Video Singkat', to: '/crpu/video-singkat', perm: 'shortvideo' },
        { label: 'Penilaian Tes', to: '/crpu/penilaian', perm: 'grading' },
        { label: 'Kalender Pembelajaran', to: '/crpu/kalender', perm: 'calendar' },
      ],
    },
    {
      label: 'Kompetensi',
      description: 'Kamus kompetensi dan fungsi jabatan',
      icon: IconTargetArrow,
      to: '/crpu/kompetensi',
      perm: 'competency',
    },
    {
      label: 'Mitra',
      perm: 'partner.vendor',
      description: 'Vendor dan Subcon',
      icon: IconBuildingStore,
      children: [
        { label: 'Vendor', to: '/crpu/vendor' },
        { label: 'Subcon', to: '/crpu/subcon' },
      ],
    },
    {
      label: 'Trainer',
      description: 'Pengajar internal dan eksternal',
      icon: IconUsersGroup,
      to: '/crpu/trainer',
      perm: 'trainer',
    },
    {
      label: 'Sertifikat',
      description: 'Terbit dan template',
      icon: IconCertificate,
      to: '/crpu/sertifikat',
      perm: 'certificate',
    },
    {
      label: 'Wallet',
      description: 'Saldo, anggaran, dan tutup buku',
      icon: IconWallet,
      perm: 'wallet',
      children: [
        { label: 'Manajemen Wallet', to: '/crpu/wallet' },
        { label: 'Jadwal Tutup Buku', to: '/crpu/tutup-buku' },
      ],
    },
    {
      label: 'Penandatangan',
      description: 'Pejabat penandatangan sertifikat',
      icon: IconSignature,
      to: '/crpu/tanda-tangan',
      perm: 'signature',
    },
    {
      label: 'Laporan',
      description: 'Pegawai, sertifikasi, rekap entitas',
      icon: IconDownload,
      to: '/crpu/laporan',
      perm: 'download',
    },
    {
      label: 'Persetujuan',
      description: 'Peserta, sertifikat, top up, trainer',
      icon: IconUserCheck,
      to: '/crpu/persetujuan',
      perm: 'approval',
      badgeKey: 'approvals',
    },
    {
      label: 'Banner Portaverse',
      description: 'Event, lomba, dan job bidding',
      icon: IconSpeakerphone,
      to: '/crpu/banner',
      perm: 'portal.banner',
    },
    {
      label: 'Bantuan',
      description: 'Tutorial, tanya jawab, dan tiket',
      icon: IconHelpCircle,
      children: [
        { label: 'Kelola Tutorial', to: '/crpu/tutorial', perm: 'help.content' },
        { label: 'Kelola Tanya Jawab', to: '/crpu/tanya-jawab', perm: 'help.ticket' },
        { label: 'Dashboard Tiket', to: '/crpu/dashboard-tiket', perm: 'help.ticket' },
      ],
    },
  ],
};

// Superadmin (catatan user 2026-11-18): analytics, user, role, sinkronisasi SAP;
// sejak 2026-11-19 juga semua menu Admin Corpu.
ADMIN_NAV.superadmin = [
  {
    label: 'Dashboard',
    description: 'Ringkasan LMS semua entitas',
    icon: IconChartBar,
    to: '/admin',
    exact: true,
    perm: 'analytics',
  },
  // Superadmin bisa melakukan semua hal di LMS (catatan user 2026-11-19):
  // semua menu Admin Corpu (rute /crpu), tanpa menu analytics dan laporan ganda.
  ...ADMIN_NAV.crpu.filter((item) => !['/crpu', '/crpu/laporan'].includes(item.to)),
  {
    label: 'User & Role Management',
    description: 'User, Master Role, permintaan role',
    icon: IconShieldLock,
    to: '/admin/user-role',
    perm: 'admin.userrole',
  },
  {
    label: 'Sinkronisasi SAP',
    description: 'Tarik dan kirim sertifikat',
    icon: IconRefresh,
    to: '/admin/sinkronisasi',
    perm: 'admin.sync',
  },
  {
    label: 'Integrasi Qubisa',
    description: 'Koneksi dan pengiriman gagal',
    icon: IconPlugConnected,
    to: '/admin/integrasi-qubisa',
    perm: 'admin.qubisa',
  },
  {
    label: 'Laporan',
    description: 'Pegawai, sertifikasi, rekap entitas',
    icon: IconDownload,
    to: '/admin/laporan',
    perm: 'download',
  },
];

// Admin Corpu Entitas memakai menu yang sama; cakupan datanya yang berbeda.
// Isi bantuan sama untuk semua entitas, jadi Admin Entitas hanya menangani tiket.
ADMIN_NAV.entitas = ADMIN_NAV.crpu.map((item) => (item.label !== 'Bantuan' ? item : { ...item, description: 'Tiket entitas Anda', children: [{ label: 'Kelola Tiket', to: '/crpu/tanya-jawab', perm: 'help.ticket' }, item.children[2]] }));

export const ADMIN_FOOTER_LINK = {
  label: 'Portal Peserta',
  description: 'Lihat tampilan peserta',
  icon: IconHome,
};

// Catatan user 2026-11-18: Kursus Saya masuk ke Jelajah (dibuka dari "Lihat semua" di beranda,
// bukan dari menu), Pencapaian ke Beranda,
// Usulan dan Asesmen dihapus.
export const LEARNER_NAV = [
  { label: 'Beranda', to: '/belajar', exact: true, perm: 'learn.explore', icon: IconHome },
  // Catatan user 2026-11-18 (putaran 2): Sertifikat digabung ke Pengembangan Saya.
  { label: 'Pengembangan Saya', to: '/belajar/perkembangan', perm: 'learn.certificate', icon: IconTrendingUp },
];

export const TEAM_NAV = [{ label: 'Tim Saya', to: '/tim', icon: IconUserCheck }];

export const PORTAVERSE_APPS = [
  { name: 'Portaverse Learning', description: 'Kursus, kelas, dan sertifikat', icon: IconCertificate, active: true },
  { name: 'Portaverse Performance', description: 'Kelola dan monitor kinerja individu', icon: IconChecklist },
  { name: 'Portaverse Knowledge', description: 'Media bersosialisasi antar sesama portizen', icon: IconBook2 },
  { name: 'Portaverse Talent', description: 'Kelola rencana karir Anda', icon: IconUserCheck },
];
