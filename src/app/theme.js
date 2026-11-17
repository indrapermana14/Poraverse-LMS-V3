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
