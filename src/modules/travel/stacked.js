// Layar sempit: tiap baris tabel menjadi kartu, header disembunyikan.
export const STACKED = {
  '& thead th': { background: '#F8FAFC' },
  '@media (max-width: 900px)': { '& thead': { display: 'none' }, '&, & tbody, & tr, & td': { display: 'block', width: '100%' }, '& tr': { borderTop: '1px solid #E4E8EE', padding: '12px 0' }, '& td': { border: '0 !important', padding: '4px 16px !important' }, '& td:empty': { display: 'none' } },
};
