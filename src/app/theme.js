// Tema mengikuti kerangka Portaverse Performance: biru Pelindo, latar abu muda,
// kartu putih bergaris tipis, sudut membulat.
export const BRAND = '#0B5FA5';

export const theme = {
  fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  headings: { fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' },
  primaryColor: 'pelindo',
  primaryShade: 7,
  defaultRadius: 'md',
  colors: {
    pelindo: [
      '#EAF3FB',
      '#D3E6F6',
      '#A8CDEC',
      '#78B1E0',
      '#4C95D3',
      '#2B7DC4',
      '#156BB3',
      '#0B5FA5',
      '#094C85',
      '#063A66',
    ],
  },
  globalStyles: (t) => ({
    body: { backgroundColor: '#F3F5F8', color: t.colors.gray[9] },
    // Tabel: judul kolom tidak patah baris, sel punya lebar minimum supaya teks
    // pendek (tanggal, entitas, durasi) tidak patah per kata di layar sempit.
    // Tabel yang lebih lebar dari layar digulir ke samping oleh pembungkusnya.
    // Pilihan bersegmen yang lebih lebar dari layar digulir, tidak melebarkan halaman.
    '.mantine-SegmentedControl-root': { maxWidth: '100%', overflowX: 'auto' },
    '.mantine-Table-root thead th': { whiteSpace: 'nowrap' },
    '.mantine-Table-root td:not(:has(input[type="checkbox"])):not(:has(> .mantine-ActionIcon-root:only-child))': { minWidth: 130 },
    // Kolom pertama (atau sesudah kotak centang) biasanya judul/nama: beri ruang lebih.
    '.mantine-Table-root td:first-child:not(:has(input[type="checkbox"])), .mantine-Table-root td:has(input[type="checkbox"]) + td': { minWidth: '200px !important' },
    // Panel samping yang terbuka dicetak sebagai halaman biasa.
    '@media print': { body: { background: '#fff !important' }, '.mantine-Notification-root': { display: 'none' },
      'body:has(.mantine-Drawer-drawer) #root, .mantine-Drawer-overlay, .mantine-Drawer-closeButton': { display: 'none' },
      'body:has(.mantine-Drawer-drawer)': { overflow: 'visible !important' },
      '.mantine-Drawer-root, .mantine-Drawer-drawer': { position: 'static !important', width: '100% !important', height: 'auto !important', maxWidth: 'none !important', overflow: 'visible !important', transform: 'none !important', transition: 'none !important', opacity: '1 !important', boxShadow: 'none !important' },
      '.mantine-Table-root': { minWidth: '0 !important' },
      'html body .mantine-Table-root tr td:not(#x)': { minWidth: '0 !important' },
      '.mantine-Table-root thead th': { whiteSpace: 'normal' },
      '.mantine-Table-root tr': { breakInside: 'avoid' },
    },
  }),
};

export const ui = {
  pageBg: '#F3F5F8',
  card: {
    backgroundColor: '#fff',
    border: '1px solid #E4E8EE',
    borderRadius: 16,
  },
  border: '#E4E8EE',
  muted: '#6B7280',
};
