// Ornamen batik mengikuti motif batik Pelindo: sel "daun" (tiga sudut bulat, satu
// sudut lancip) yang tersusun 2×2 membentuk bunga; sebagian sel penuh, sebagian
// garis. Dipakai di latar biru Beranda Portaverse, banner beranda peserta, dan
// sampul kursus/kelas tanpa gambar. Warnanya transparan supaya teks tetap terbaca.

// f = sel penuh, o = sel garis, . = kosong. Blok penuh selalu mulai di kolom/baris genap
// supaya empat selnya membentuk satu bunga.
const MAP = [
  '....oooo..',
  '....oooo..',
  'ffoooooo..',
  'ffoooooo..',
  'ooooffffoo',
  'ooooffffoo',
  '..ooffffff',
  '..ooffffff',
  '....ooooff',
  '....ooooff',
  '..ooffoooo',
  '..ooffoooo',
  'ffffffoo..',
  'ffffffoo..',
];

// Satu sel ukuran 20 dengan sudut lancip di kiri atas; busur berpusat di (10,10).
const leaf = (r) => `M${10 - r} ${10 - r}H10A${r} ${r} 0 0 1 ${10 + r} 10A${r} ${r} 0 0 1 10 ${10 + r}A${r} ${r} 0 0 1 ${10 - r} 10Z`;
const OUTER = leaf(10);
const OUTLINE = leaf(9.5);
const INNER = leaf(5.5);
const HOLE = leaf(4);

export default function BatikPattern({ cell = 32, flip = false, color = '#fff', fill = 0.16, stroke = 0.28, style }) {
  const rows = MAP.length;
  const cols = MAP[0].length;
  return (
    <svg
      width={cols * cell}
      height={rows * cell}
      viewBox={`0 0 ${cols * 20} ${rows * 20}`}
      aria-hidden="true"
      style={{ display: 'block', pointerEvents: 'none', transform: flip ? 'scaleX(-1)' : undefined, ...style }}
    >
      {MAP.flatMap((line, r) =>
        [...line].map((ch, c) => {
          if (ch === '.') return null;
          // Sudut lancip menghadap ke luar blok 2×2, sudut bulat bertemu di tengah.
          const sx = c % 2 ? -1 : 1;
          const sy = r % 2 ? -1 : 1;
          const tf = `translate(${c * 20 + (sx < 0 ? 20 : 0)} ${r * 20 + (sy < 0 ? 20 : 0)}) scale(${sx} ${sy})`;
          return ch === 'f' ? (
            <path key={`${r}-${c}`} transform={tf} d={`${OUTER}${HOLE}`} fillRule="evenodd" fill={color} fillOpacity={fill} />
          ) : (
            <g key={`${r}-${c}`} transform={tf} fill="none" stroke={color} strokeOpacity={stroke} strokeWidth="0.8">
              <path d={OUTLINE} />
              <path d={INNER} />
            </g>
          );
        }),
      )}
    </svg>
  );
}
